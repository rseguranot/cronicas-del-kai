const captions = {
  1: 'El camino sale de los campos de trigo hacia las montañas',
  19: 'Una fogata arde bajo la cúpula del refugio',
  25: 'Las ruinas de un templo se alzan bajo las nubes de tormenta',
  37: 'Un carromato de madera se detiene junto al puente',
  44: 'Un frasco queda entre las piedras mojadas de las ruinas',
  58: 'Un pañuelo junto a la escalera distingue una carreta de la otra',
  63: 'La lluvia alcanza el portón y la campana de la posada',
  72: 'Dos rastros de cascos se separan hacia pasos distintos',
  78: 'Un frasco y dos amuletos de madera descansan sobre el mármol',
  84: 'El fuego ilumina la mesa dentro de la cabaña',
  95: 'Una ventana encendida da al camino junto al portón',
  102: 'El líquido del cuenco roto se extiende sobre las losas',
  126: 'La hoguera arde junto al camino al anochecer',
  135: 'La llanura abierta ofrece tres rumbos sin refugio',
  141: 'El aguacero convierte el camino en un lodazal',
  160: 'Un sendero rocoso sube hacia la cabaña',
  165: 'Un puchero humea junto al escenario de los juglares',
  171: 'Una posada de piedra ofrece refugio al borde del camino',
  182: 'Las luces del campamento iluminan el escenario entre los carromatos',
  195: 'La luz del hogar alcanza las rejas de la posada',
  205: 'La luz revela una nube de polvo en el suelo de piedra',
  222: 'Una empuñadura de bronce brilla dentro del carromato',
  233: 'Un farol caído ilumina las columnas bajo la lluvia',
  247: 'Una fogata ilumina las alforjas antes de reanudar la marcha',
  253: 'Una nube de polvo se levanta más allá de la llanura',
  259: 'El gran portón de la posada permanece cerrado',
  273: 'Varios carromatos avanzan por el valle',
  290: 'La lluvia cae más allá de la cúpula de mármol',
  306: 'La puerta rota deja al descubierto el interior de la cabaña',
  332: 'Una franja de luz marca la puerta trasera del carromato',
  339: 'Dos faroles alumbran la guardia nocturna entre los arcos'
};

const speakers = {
  1: ['Tú'],
  37: ['Yesu', 'Juglaresa', 'Juglaresa', 'Juglaresa'],
  63: ['Tú'],
  84: ['Tú', 'Anciano'],
  95: ['Posadero'],
  160: ['Voz de la cabaña'],
  195: ['Posadero', 'Posadero'],
  205: ['Voz de la cabaña'],
  222: ['Actor', 'Actor'],
  233: ['Vigía', 'Tú'],
  253: ['Explorador'],
  259: ['Primera voz de la posada', 'Segunda voz de la posada'],
  306: ['Explorador']
};

const portraits = {
  Anciano: '84-anciano',
  Explorador: '306-explorador',
  Juglaresa: '37-juglaresa',
  Yesu: '37-yesu'
};

export function abismoProduction(section) {
  const description = captions[section];
  if (!description) return null;
  const base = `media/scenes/ls-4/${section}`;
  return {
    description, image: `${base}.jpg`,
    ambient: `${base}-ambient.mp3`, music: `${base}-music.mp3`,
    effect: ['1', '95'].includes(section) ? null : `${base}-effect.mp3`,
    dialogue: (speakers[section] ?? []).map(speaker => ({
      speaker,
      portrait: portraits[speaker] ? `media/scenes/ls-4/${portraits[speaker]}-portrait.jpg` : null
    }))
  };
}
