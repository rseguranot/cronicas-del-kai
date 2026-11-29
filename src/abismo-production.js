const captions = {
  1: 'El camino sale de los campos de trigo hacia las montañas',
  25: 'Las ruinas de un templo se alzan bajo las nubes de tormenta',
  37: 'Un carromato de madera se detiene junto al puente',
  84: 'El fuego ilumina la mesa dentro de la cabaña',
  126: 'La hoguera arde junto al camino al anochecer',
  160: 'Un sendero rocoso sube hacia la cabaña',
  171: 'Una posada de piedra ofrece refugio al borde del camino',
  205: 'La luz revela una nube de polvo en el suelo de piedra',
  273: 'Varios carromatos avanzan por el valle',
  306: 'La puerta rota deja al descubierto el interior de la cabaña'
};

const speakers = {
  1: ['Tú'],
  37: ['Yesu', 'Juglaresa', 'Juglaresa', 'Juglaresa'],
  84: ['Tú', 'Anciano'],
  160: ['Voz de la cabaña'],
  205: ['Voz de la cabaña'],
  306: ['Explorador']
};

export function abismoProduction(section) {
  const description = captions[section];
  if (!description) return null;
  const base = `media/scenes/ls-4/${section}`;
  return {
    description, image: `${base}.jpg`,
    ambient: `${base}-ambient.mp3`, music: `${base}-music.mp3`,
    effect: section === '1' ? null : `${base}-effect.mp3`,
    dialogue: (speakers[section] ?? []).map(speaker => ({ speaker }))
  };
}
