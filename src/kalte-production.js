const captions = {
  1: 'El Cardonal navega hacia los hielos de Kalte',
  2: 'Una palanca sobresale de los relieves de la puerta oculta',
  3: 'La serpiente de Cristal se deshace entre los bloques de hielo',
  4: 'El viajero examina la Espada de Hueso y el Disco Azul bajo la escalera',
  5: 'Dos desconocidos se agazapan junto al fuego de la cueva',
  6: 'El viajero avanza con la espada alzada por el corredor oscuro',
  7: 'El monolito negro estalla en una nube de fragmentos',
  8: 'El viajero se unta la grasa de Baknar en el brazo',
  9: 'El viajero se desploma ante el poder mental de Vonotar',
  10: 'Cuatro frascos de distinto color asoman de la mochila',
  11: 'El viajero interroga a Tyan sin romper el pentáculo',
  12: 'La expedición reparte cuerdas, mantas y provisiones',
  13: 'A través de la mirilla se ve al prisionero en el centro del pentáculo',
  14: 'Un Bárbaro de los Hielos se abalanza sobre el viajero junto al fuego',
  15: 'El viajero examina la cerradura de una puerta escarchada',
  16: 'La puerta de piedra está a punto de cerrarse sobre la mochila',
  17: 'El reflejo de la nieve obliga al viajero a cubrirse los ojos',
  18: 'El viajero se aparta del remolino sosteniéndose el brazo helado',
  19: 'La mano de Dyce se resbala segundos antes de que el viajero la alcance',
  20: 'Una nube verde emerge de la ropa del Helghast vencido',
  21: 'El viajero se recupera sobre un saliente dentro de la grieta',
  22: 'Un resplandor protege la cerradura del cofre junto a las escaleras',
  23: 'El viajero pasa en silencio junto al Baknar dormido',
  24: 'El destello del diamante distrae al guardia de la escalera',
  25: 'La cadena del Kalkoth sostiene un Triángulo Azul de Piedra',
  26: 'Un brazalete dorado destaca entre las armas de hueso',
  27: 'El viajero busca refugio junto a una pared azotada por el viento',
  28: 'El viajero se lava la cara antes de retomar la marcha por el corredor',
  29: 'La bota del viajero queda enredada en la cuerda del trineo junto a la grieta',
  30: 'Una palanca abre un pasadizo hacia el corredor iluminado',
  43: 'La Espada del Sol corta la cuerda que aprisiona el pie del viajero',
  121: 'El viajero afloja la cuerda con la mente mientras el trineo se inclina',
  160: 'Un Baknar acecha a los perros de la expedición junto al campamento',
  226: 'Fenor ayuda al viajero a alcanzar el borde antes de que ceda',
  266: 'El viajero cae solo por la grieta tras liberarse de la cuerda',
  273: 'Los dos trineos avanzan hacia el destello helado de la llanura de Hrod',
  312: 'El trineo y el viajero desaparecen en la profundidad de la grieta',
};

const withoutEffect = new Set(['11', '13', '15', '27']);
const fenor = ['Fenor', '8-fenor'];
const dyce = ['Dyce', '12-dyce'];
const irian = ['Irian', '19-irian'];
const dialogues = { 8: [fenor, dyce], 12: [dyce, dyce], 19: [irian, irian, fenor], 160: [irian], 273: [irian] };

export function kalteProduction(section) {
  const description = captions[section];
  if (!description) return null;
  const base = `media/scenes/ls-3/${section}`;
  return {
    description, image: `${base}.jpg`, ambient: `${base}-ambient.mp3`, music: `${base}-music.mp3`,
    effect: withoutEffect.has(section) ? null : `${base}-effect.mp3`,
    dialogue: (dialogues[section] ?? []).map(([speaker, portrait], index) => ({
      speaker, portrait: `media/scenes/ls-3/${portrait}-portrait.jpg`, voice: `${base}-voz-${index + 1}.mp3`
    }))
  };
}
