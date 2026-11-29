import { unzlibSync } from './vendor/fflate.js';

const width = 386;
const height = 472;
const expected = '5752c0a1069772dba77359818518ff7bcfbe46c86bb9f1f3935ef3b86346a936';
const cache = new WeakMap();

// Labeled patches for recognizing the two printings of the table supplied in the downloaded books.
const samples = [
  [2, 0], [17, 8], [33, 6], [35, 5], [54, 6], [65, 4], [66, 6], [75, 5], [76, 5],
  [79, 3], [82, 8], [85, 5], [95, 2], [100, 5], [106, 8], [137, 0], [142, 4], [144, 5],
  [146, 6], [152, 9], [162, 8], [165, 3], [185, 3], [188, 9], [196, 7], [202, 10],
  [206, 12], [212, 9], [219, 1], [226, 10], [231, 0], [234, 16], [238, 10], [240, 11],
  [242, 12], [246, 16], [248, 18], [260, 18], [262, null], [268, 14], [270, 16]
];

// Read the two PNG formats used by the editions when the canvas cannot expose pixels.
function pngTablePixels(bytes) {
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  const png = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const indexed = bytes[24] === 4 && bytes[25] === 3;
  const grayscale = bytes[24] === 8 && bytes[25] === 0;
  if (bytes.length < 33 || !signature.every((value, index) => bytes[index] === value) ||
      png.getUint32(8) !== 13 || png.getUint32(12) !== 0x49484452 ||
      png.getUint32(16) !== width || png.getUint32(20) !== height ||
      !(indexed || grayscale) || bytes[26] || bytes[27] || bytes[28]) return null;
  let palette;
  const parts = [];
  let size = 0;
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = png.getUint32(offset);
    const type = png.getUint32(offset + 4);
    const end = offset + length + 12;
    if (end > bytes.length) return null;
    const chunk = bytes.subarray(offset + 8, end - 4);
    if (type === 0x504c5445) palette = chunk; // PLTE
    if (type === 0x49444154) { // IDAT
      parts.push(chunk);
      size += chunk.length;
    }
    if (type === 0x49454e44) break; // IEND
    offset = end;
  }
  if (!size || (indexed && (!palette?.length || palette.length > 48 || palette.length % 3))) return null;
  const compressed = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    compressed.set(part, offset);
    offset += part.length;
  }

  const stride = indexed ? Math.ceil(width / 2) : width;
  const capacity = (stride + 1) * height;
  const filtered = unzlibSync(compressed, { out: new Uint8Array(capacity + 1) });
  if (filtered.length !== capacity) return null;
  const red = new Uint8Array(width * height);
  let previous = new Uint8Array(stride);
  for (let row = 0; row < height; row++) {
    const start = row * (stride + 1);
    const filter = filtered[start];
    if (filter > 4) return null;
    const samples = filtered.subarray(start + 1, start + 1 + stride);
    for (let column = 0; column < stride; column++) {
      const left = column ? samples[column - 1] : 0;
      const above = previous[column];
      const upperLeft = column ? previous[column - 1] : 0;
      if (filter === 1) samples[column] += left;
      if (filter === 2) samples[column] += above;
      if (filter === 3) samples[column] += (left + above) >>> 1;
      if (filter === 4) samples[column] += paeth(left, above, upperLeft);
    }
    previous = samples;
    if (grayscale) {
      red.set(samples, row * width);
    } else {
      for (let column = 0; column < stride; column++) {
        const first = (samples[column] >>> 4) * 3;
        const second = (samples[column] & 0x0f) * 3;
        if (first >= palette.length || second >= palette.length) return null;
        const pixel = row * width + column * 2;
        red[pixel] = palette[first];
        red[pixel + 1] = palette[second];
      }
    }
  }
  return red;
}

function paeth(left, above, upperLeft) {
  const estimate = left + above - upperLeft;
  const dl = Math.abs(estimate - left);
  const da = Math.abs(estimate - above);
  const du = Math.abs(estimate - upperLeft);
  if (dl <= da && dl <= du) return left;
  return da <= du ? above : upperLeft;
}

async function pixels(asset) {
  if (asset.type === 'image/png') {
    const decoded = pngTablePixels(asset.bytes);
    if (decoded) return decoded;
  }
  const image = new Image();
  const url = URL.createObjectURL(new Blob([asset.bytes], { type: asset.type }));
  try {
    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
      image.src = url;
    });
    if (image.width !== width || image.height !== height) return null;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(image, 0, 0);
    const rgba = context.getImageData(0, 0, width, height).data;
    return Uint8Array.from({ length: width * height }, (_, index) => rgba[index * 4]);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function glyph(pixels, row, column, lower) {
  const x = Math.round(38 + column * 347 / 7);
  const y = Math.round(53 + row * 379 / 10);
  // Each cell is split by a diagonal. The digits occupy opposite corners.
  const [left, top, right, bottom] = lower ? [24, 17, 49, 37] : [2, 1, 28, 16];
  const raster = [];
  for (let line = y + top; line < y + bottom; line++) {
    let mask = 0;
    for (let pixel = x + left; pixel < Math.min(x + right, width - 1); pixel++) {
      if (pixels[line * width + pixel] < 110) mask |= 1 << (pixel - x - left);
    }
    raster.push(mask);
  }
  const first = raster.findIndex(Boolean);
  if (first < 0) return [];
  const last = raster.findLastIndex(Boolean);
  const union = raster.reduce((all, mask) => all | mask, 0);
  const offset = 31 - Math.clz32(union & -union);
  return raster.slice(first, last + 1).map(mask => mask >>> offset);
}

function compare(a, b) {
  let best = Infinity;
  for (let dx = 0; dx < 5; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      let difference = 0;
      for (let y = -1; y <= Math.max(a.length, b.length); y++) {
        let bits = ((a[y + dy] ?? 0) << 2) ^ ((b[y] ?? 0) << dx);
        for (; bits; bits &= bits - 1) difference++;
      }
      best = Math.min(best, difference);
    }
  }
  return best;
}

async function readTable(data) {
  const reference = data.book.reference?.find(section => section.key === 'crtable');
  const assets = ['crtneg.png', 'crtpos.png'].map(name =>
    data.media[reference?.images.find(path => path.split('/').at(-1) === name)]);
  if (!assets.every(Boolean)) return null;
  const art = await Promise.all(assets.map(pixels));
  if (!art.every(Boolean)) return null;
  const tokens = art.flatMap(raster => Array.from({ length: 10 }, (_, row) =>
    Array.from({ length: 7 }, (_, column) => [glyph(raster, row, column, false), glyph(raster, row, column, true)])).flat(2));
  if (tokens.some(token => !token.length)) return null;
  const identified = tokens.map(token => {
    let best = Infinity;
    let value;
    for (const [index, label] of samples) {
      const score = compare(token, tokens[index]);
      if (score < best) { best = score; value = label; }
    }
    return value;
  });
  const table = Array.from({ length: 10 }, (_, roll) => {
    // The printed rows run from 1 to 9, then 0. Both halves include the zero column.
    const offset = ((roll + 9) % 10) * 14;
    const row = [...identified.slice(offset, offset + 14), ...identified.slice(offset + 142, offset + 154)];
    return Array.from({ length: 13 }, (_, column) => row.slice(column * 2, column * 2 + 2));
  });
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(table)));
  const actual = [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, '0')).join('');
  return actual === expected ? table : null;
}

export function combatTable(data) {
  if (!cache.has(data)) cache.set(data, readTable(data).catch(() => null));
  return cache.get(data);
}
