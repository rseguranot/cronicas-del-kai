const cabin = /descubres una musgosa cabaña\b/iu;
const cabinDirection = /Mientras comes, observas que el camino comienza a torcer hacia el este\.\s*4?$/iu;
const cabinNote = /^\[4\] La formulaci[oó]n del texto de esta secci[oó]n/iu;

export function sceneForRun(book, run) {
  const scene = book.scenes[run.scene];
  if (book.id !== 'ls-1' || book.mode !== 'manual' || run.scene !== '147' ||
      scene?.choices?.[0]?.to !== '42' || scene.choices[1]?.to !== '28' ||
      !scene.text.some(text => cabin.test(text) && cabinDirection.test(text))) return scene;
  const returning = run.last?.from === '42';
  return {
    ...scene,
    text: scene.text.filter(text => !cabinNote.test(text)).map(text => cabin.test(text)
      ? text.replace(cabinDirection,
        `El camino se curva hacia el ${returning ? 'norte' : 'este'}.`) : text),
    choices: [
      { to: returning ? '28' : '42', label: 'Seguir el sendero' },
      { to: returning ? '42' : '28', label: 'Volver por donde vine' }
    ]
  };
}

const injuries = {
  144: { loss: 2, text: /caballo desbocado.*pierdes 2 puntos de resistencia/iu },
  146: { loss: 3, text: /derriba del caballo una flecha.*pierdes 3 puntos de resistencia/iu }
};

export function sceneInjury(book, id) {
  if (book.id !== 'ls-1' || book.mode !== 'manual' || !Object.hasOwn(injuries, id)) return 0;
  const { loss, text } = injuries[id];
  return book.scenes[id]?.text.some(line => text.test(line)) ? loss : 0;
}
