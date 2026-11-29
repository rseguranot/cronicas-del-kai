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
  'Un grupo de cabañas de madera visto desde un sendero elevado',
  'Una cuadra de madera con paja iluminada junto a la entrada',
  'La puerta de un carruaje de roble con herrajes oscuros',
  'Un refugio entre las ramas de un roble en un claro',
  'Un círculo de piedras entre los árboles de una colina',
  'Un claro entre ramas colgantes con una roca cubierta de musgo',
  'Una rueda de carruaje y correas junto a un camino polvoriento',
  'Hojas y hierba sacudidas por el viento en una ladera',
  'Un lago al amanecer visto desde los juncos de la orilla',
  'Zarzas carmesí con espinas junto al sendero del bosque',
  'Una taza sobre la mesa de una cabaña desocupada'
];
const withoutEffect = new Set(['8', '10', '13', '15', '19', '20']);

export function sceneProduction(bookId, section) {
  if (bookId !== 'ls-1' || !/^[1-9]\d*$/u.test(section)) return null;
  const description = pilot[Number(section) - 1];
  if (!description) return null;
  const base = `media/scenes/${bookId}/${section}`;
  return {
    image: `${base}.jpg`, description,
    ambient: `${base}-ambient.wav`, music: `${base}-music.wav`, effect: withoutEffect.has(section) ? null : `${base}-effect.wav`
  };
}
