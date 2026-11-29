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
  'Una taza sobre la mesa de una cabaña desocupada',
  'Un sendero que se pierde entre las aguas someras de un pantano',
  'Un camino antiguo con huellas recientes en el polvo',
  'Una gran puerta oscura entre dos velas al pie de las escaleras',
  'Una cortina levantada por el viento en la ventana de un carruaje',
  'Tejados de teja sobre una calle estrecha con un portón al fondo',
  'Un corredor de piedra con luz verde más allá del recodo',
  'Un tronco caído que atraviesa el sendero entre helechos',
  'Dos caminos de tierra que se cruzan bajo árboles altos',
  'Una orilla de juncos inclinados por el viento junto a un lago oscuro',
  'Una rueda rota en el surco de un camino de tierra',
  'Una manta de lana junto a un sendero que se interna en el bosque',
  'Un sendero forestal que desciende hacia una pradera abierta',
  'Una bolsa de tela en una grieta polvorienta de la cueva',
  'Una ladera ventosa bajo un resplandor rojo entre las nubes',
  'Una abertura estrecha entre zarzas y helechos junto a la senda',
  'Una escalera de madera desgastada junto al muro de una torre',
  'Una entrada vigilada al pie de una muralla de piedra',
  'Un arroyo claro entre piedras cubiertas de musgo',
  'Un tronco caído frente a cabañas en ruinas al otro lado del bosque',
  'Cabañas en la niebla vistas por entre ramas y helechos',
  'Jinetes lejanos junto a la orilla escarpada de un río',
  'Una encrucijada bajo un dosel de árboles',
  'Un oso negro sale detrás de una roca cubierta de musgo',
  'Piedras sueltas en el borde de una pendiente pronunciada',
  'Figuras junto a un farol, vistas desde los árboles',
  'Una balsa amarrada junto a una choza a orillas del lago',
  'La sombra de un ave cruza una ladera expuesta al viento',
  'Una columna de viajeros entre niebla y reflejos violáceos',
  'Una sombra al otro lado de un biombo junto a una piedra grabada',
  'Nubes de polvo y siluetas lejanas vistas desde una pradera',
  'Una empalizada dañada al otro lado de una orilla arbolada',
  'La abertura oscura de un tronco caído entre hojas húmedas',
  'Una zanja de hierbas aplastadas al pie de una pendiente',
  'Una silla de montar y unas riendas caídas sobre la hierba',
  'Losas gastadas y polvo levantado junto a un fragmento de tela',
  'Una silueta alada vista por entre las zarzas',
  'Frascos de vidrio y una alfombra bordada dentro de una cabaña',
  'Un camino rocoso que baja hacia un valle cubierto de bruma',
  'Una cajita de plata al pie de unos escalones de tierra',
  'Un reflejo plateado que se desvanece al pie de un biombo',
  'Un arroyo poco profundo frente al portón abierto de una empalizada',
  'Unas monedas y bolsas de provisiones junto al camino',
  'Un banco y un bastón junto a una puerta de tablas gastadas',
  'Un camino al amanecer visto desde un carruaje, con lobos a lo lejos',
  'La luz exterior que perfila una puerta abierta desde un refugio oscuro'
];
const branches = {
  277: 'Una mochila junto a un bastón partido al pie de la pendiente',
  338: 'Una mochila y un bastón intacto visibles cuesta arriba',
  339: 'Fragmentos de cristal sobre el mostrador frente a un biombo'
};
const withoutEffect = new Set(['8', '10', '13', '15', '19', '20', '23', '26', '28', '31', '32', '35', '37', '40', '42', '45', '46', '48', '57', '60', '65']);

export function sceneProduction(bookId, section) {
  if (bookId !== 'ls-1' || !/^[1-9]\d*$/u.test(section)) return null;
  const description = pilot[Number(section) - 1] ?? branches[section];
  if (!description) return null;
  const base = `media/scenes/${bookId}/${section}`;
  return {
    image: `${base}.jpg`, description,
    ambient: `${base}-ambient.wav`, music: `${base}-music.wav`, effect: withoutEffect.has(section) ? null : `${base}-effect.wav`
  };
}
