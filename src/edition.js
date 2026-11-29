const fingerprints = new WeakMap();

export function editionFingerprint(book) {
  if (!fingerprints.has(book)) {
    const scenes = Object.keys(book.scenes).sort().map(id => {
      const scene = book.scenes[id];
      const lines = Array.isArray(scene.dialogue) ? scene.dialogue : scene.dialogue ? [scene.dialogue] : [];
      return [id, scene.text, scene.choices ?? [], lines.map(({ speaker, text }) => [speaker, text])];
    });
    const identity = JSON.stringify([book.start, scenes, (book.reference ?? []).map(({ title, text }) => [title, text])]);
    fingerprints.set(book, crypto.subtle.digest('SHA-256', new TextEncoder().encode(identity)).then(buffer =>
      Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('')));
  }
  return fingerprints.get(book);
}
