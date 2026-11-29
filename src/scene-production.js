const pilot = [
  'Sendero entre pinos humeantes y brasas al amanecer',
  'Ramas bajas que atraviesan un sendero en un bosque espeso',
  'Escalones de piedra bajo el arco de un vestíbulo',
  'Tablas agrietadas y agua en el fondo de un bote de madera',
  'Un vado y un camino entre rocas junto al arroyo'
];

export function sceneProduction(bookId, section) {
  if (bookId !== 'ls-1' || !/^[1-5]$/.test(section)) return null;
  const base = `media/scenes/${bookId}/${section}`;
  return {
    image: `${base}.jpg`, description: pilot[Number(section) - 1],
    ambient: `${base}-ambient.wav`, music: `${base}-music.wav`, effect: `${base}-effect.wav`
  };
}
