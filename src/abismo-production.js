const captions = {
  1: 'El camino sale de los campos de trigo hacia las montañas',
  7: 'Un cuerno de combate cuelga de la silla en la llanura',
  19: 'Una fogata arde bajo la cúpula del refugio',
  25: 'Las ruinas de un templo se alzan bajo las nubes de tormenta',
  30: 'Dos rastros se acercan en un valle iluminado por la luna',
  33: 'El camino se adentra en el valle arbolado al anochecer',
  37: 'Un carromato de madera se detiene junto al puente',
  44: 'Un frasco queda entre las piedras mojadas de las ruinas',
  51: 'Una bandada negra describe círculos sobre la colina',
  58: 'Un pañuelo junto a la escalera distingue una carreta de la otra',
  63: 'La lluvia alcanza el portón y la campana de la posada',
  72: 'Dos rastros de cascos se separan hacia pasos distintos',
  78: 'Un frasco y dos amuletos de madera descansan sobre el mármol',
  84: 'El fuego ilumina la mesa dentro de la cabaña',
  89: 'Las huellas suben por un repecho cubierto de barro',
  92: 'La calle de Eshnar se abre al pie de las montañas nevadas',
  95: 'Una ventana encendida da al camino junto al portón',
  102: 'El líquido del cuenco roto se extiende sobre las losas',
  114: 'La lluvia moja el umbral abierto de la posada',
  120: 'Un poste señala dos caminos entre las colinas',
  126: 'La hoguera arde junto al camino al anochecer',
  135: 'La llanura abierta ofrece tres rumbos sin refugio',
  141: 'El aguacero convierte el camino en un lodazal',
  154: 'Los rastros se alejan hacia el norte mientras amanece',
  160: 'Un sendero rocoso sube hacia la cabaña',
  165: 'Un puchero humea junto al escenario de los juglares',
  171: 'Una posada de piedra ofrece refugio al borde del camino',
  176: 'Una correa rota queda entre las huellas de los caballos',
  182: 'Las luces del campamento iluminan el escenario entre los carromatos',
  195: 'La luz del hogar alcanza las rejas de la posada',
  196: 'Un relámpago ilumina el heno bajo el techo roto',
  205: 'La luz revela una nube de polvo en el suelo de piedra',
  211: 'Los caminos divergen ante el bosque occidental',
  217: 'El agua cae sobre el heno por la abertura del techo',
  222: 'Una empuñadura de bronce brilla dentro del carromato',
  227: 'Los cuervos se posan en un espino sobre la llanura',
  233: 'Un farol caído ilumina las columnas bajo la lluvia',
  239: 'Un farol ilumina la tronera de la posada',
  247: 'Una fogata ilumina las alforjas antes de reanudar la marcha',
  253: 'Una nube de polvo se levanta más allá de la llanura',
  259: 'El gran portón de la posada permanece cerrado',
  266: 'Una vela ilumina las tazas junto al postigo',
  273: 'Varios carromatos avanzan por el valle',
  284: 'Las huellas de cascos se cruzan en la llanura',
  290: 'La lluvia cae más allá de la cúpula de mármol',
  295: 'Las puertas abiertas del establo dan al patio mojado',
  306: 'La puerta rota deja al descubierto el interior de la cabaña',
  312: 'Un farol arde junto al lugar donde ataron los caballos',
  324: 'La posada y el establo quedan separados por un patio oscuro',
  328: 'Las piedras recién apiladas sobresalen entre la hierba seca',
  332: 'Una franja de luz marca la puerta trasera del carromato',
  339: 'Dos faroles alumbran la guardia nocturna entre los arcos',
  345: 'La luz del amanecer entra por las puertas del establo',
  67: 'Una carreta ofrece refugio bajo los balcones del pueblo',
  106: 'Un caballo de poca alzada espera junto a la cerca',
  132: 'Varias jarras a medio beber quedaron en las mesas de la taberna',
  210: 'Las ventanas permanecen cerradas en la calle principal',
  236: 'El edificio contiguo al establo queda en penumbra',
  287: 'Una ventana abierta deja entrar la última luz en la taberna',
  301: 'Varios caballos ensillados esperan en el corral'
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
  239: ['Posadero'],
  253: ['Explorador'],
  259: ['Primera voz de la posada', 'Segunda voz de la posada'],
  266: ['Posadero'],
  287: ['Explorador'],
  295: ['Tú'],
  306: ['Explorador'],
  324: ['Posadero']
};

const portraits = {
  Anciano: '84-anciano',
  Explorador: '306-explorador',
  Juglaresa: '37-juglaresa',
  Posadero: '195-posadero',
  Yesu: '37-yesu'
};

export function abismoProduction(section) {
  const description = captions[section];
  if (!description) return null;
  const base = `media/scenes/ls-4/${section}`;
  return {
    description, image: `${base}.jpg`,
    ambient: `${base}-ambient.mp3`, music: `${base}-music.mp3`,
    effect: ['1', '95', '120', '210', '239', '266'].includes(section) ? null : `${base}-effect.mp3`,
    ...(section === '324' ? { effectAfterMeal: true } : {}),
    dialogue: (speakers[section] ?? []).map(speaker => ({
      speaker,
      portrait: portraits[speaker] ? `media/scenes/ls-4/${portraits[speaker]}-portrait.jpg` : null
    }))
  };
}
