const pilot = [
  'Sendero entre pinos humeantes y brasas al amanecer',
  'Ramas bajas que atraviesan un sendero en un bosque espeso',
  'Escalones de piedra bajo el arco de un vestíbulo',
  'Tablas agrietadas y agua en el fondo de un bote de madera',
  'Un vado y un camino entre rocas junto al arroyo',
  'Un camino de tierra con huellas de cascos, visto desde detrás de un árbol',
  'Escalones de piedra junto a una calle concurrida',
  'Una bifurcación en el bosque frente a colinas con humo lejano',
  'Un pasaje subterráneo con un resplandor rojo al fondo',
  'Un grupo de cabañas de madera visto desde un sendero elevado'
];

export function sceneProduction(bookId, section) {
  if (bookId !== 'ls-1' || !/^(?:[1-9]|10)$/.test(section)) return null;
  const base = `media/scenes/${bookId}/${section}`;
  return {
    image: `${base}.jpg`, description: pilot[Number(section) - 1],
    ambient: `${base}-ambient.wav`, music: `${base}-music.wav`, effect: ['8', '10'].includes(section) ? null : `${base}-effect.wav`
  };
}
