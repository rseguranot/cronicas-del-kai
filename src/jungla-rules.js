import { bowReady, spendArrow } from './magnakai-inventory.js';

export function isJungla(book) {
  return book.id === 'ls-8' && book.mode === 'manual';
}

export function junglaBrewCheck(book, section) {
  return isJungla(book) && section === '284' && book.scenes[section]?.choices.map(choice => choice.to).join(',') === '302,119' &&
    book.scenes[section].text.some(line => /rango de primado, suma 3/iu.test(line));
}

export function junglaScene(book, run, scene) {
  if (run.scene === '188' && scene.choices.map(choice => choice.to).join(',') === '145,232,26') {
    return { ...scene, choices: scene.choices.map(choice => choice.to === '145' ?
      { ...choice, label: 'Comprar comida y cerveza, paga 4 coronas' } : choice) };
  }
  if (run.scene === '95' && scene.choices.some(choice => choice.to === '196')) {
    return { ...scene, choices: scene.choices.filter(choice => choice.to !== '196' || bowReady(run)) };
  }
  if (junglaBrewCheck(book, run.scene)) {
    return { ...scene, text: scene.text.filter(line => !/^elige al azar/iu.test(line)) };
  }
  return scene;
}

export function applyJunglaEntry(book, run) {
  const text = book.scenes[run.scene]?.text ?? [];
  if (run.scene === '1' && text.some(line => /anota este pase.*como objeto especial/iu.test(line)) &&
      !run.inventory.some(item => /^pase$/iu.test(item.trim()))) {
    return { ...run, inventory: [...run.inventory, 'Pase'] };
  }
  if (run.scene === '196' && run.last?.from === '95' && text.some(line => /sacas una flecha del carcaj/iu.test(line))) {
    return spendArrow(run);
  }
  return run;
}
