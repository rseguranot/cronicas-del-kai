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

async function pixels(asset) {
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
    return context.getImageData(0, 0, width, height).data;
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
      if (pixels[(line * width + pixel) * 4] < 110) mask |= 1 << (pixel - x - left);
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
