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
  31: 'La estatua helada desciende del altar con los brazos extendidos',
  32: 'Tres Kalkoth salen de debajo de la cascada y se lanzan al ataque',
  33: 'El muchacho se arroja del trineo hacia un montón de nieve',
  34: 'La efigie resplandece y el monstruo pierde de vista a Vonotar',
  35: 'El viajero mira fuera de la tienda al sentir que alguien lo observa',
  36: 'Un velo de niebla gira bajo la arcada al final de la escalera',
  37: 'El viajero yace al fondo de la hendidura de hielo',
  38: 'Una mochila de piel y un rollo de cuerda aparecen entre los objetos del cuarto',
  39: 'El viajero esconde la escudilla detrás de una pilastra',
  40: 'El viajero aterriza sobre la nieve en una caverna de grandes carámbanos',
  41: 'El Triángulo Azul se ajusta al hueco de la puerta de granito',
  42: 'El filo de la Espada del Sol desprende chispas de la puerta',
  44: 'Loi-Kymar guía al viajero por los pasadizos de Ikaya',
  45: 'El rostro tallado en la tapa del cofre esconde una cerradura',
  46: 'Las mitades de la Esfera de Fuego mantienen a raya al Javek',
  47: 'El viajero abandona la cerradura y se dirige a la escalera',
  48: 'Un Bárbaro de los Hielos pasa junto al escondite del viajero',
  49: 'La cornisa cede y el viajero cae por una abertura oculta',
  50: 'El viajero se detiene ante una arcada del templo de Ikaya',
  78: 'El Baknar salta hacia el viajero junto a la tienda',
  91: 'El viajero se aplica aceite de Baknar antes de volver a la tienda',
  112: 'Fenor prepara una cena caliente dentro de la tienda',
  119: 'La grieta se abre junto al patín roto mientras Dyce se aferra al puente',
  134: 'Los perros kanu arrastran los trineos hacia la isla de Syem',
  162: 'Dyce se aferra al estrecho puente tras perder el trineo',
  204: 'El Baknar huye de la antorcha y los perros quedan a salvo',
  245: 'Irian enseña al viajero el aceite de Baknar',
  257: 'Los guías divisan dos guerreros más allá del desfiladero',
  291: 'La Roca da abrigo a los trineos y al campamento',
  318: 'El viajero protege a los perros con una antorcha',
  334: 'El panel del templo se abre y deja al descubierto la Piedra Centelleante',
};

const withoutEffect = new Set(['11', '13', '15', '27', '45', '50']);
const fenor = ['Fenor', '8-fenor'];
const dyce = ['Dyce', '12-dyce'];
const irian = ['Irian', '19-irian'];
const loi = ['Loi-Kymar', '44-loi'];
const dialogues = { 8: [fenor, dyce], 12: [dyce, dyce], 19: [irian, irian, fenor], 34: [loi, loi, loi, loi, loi],
  44: [loi, loi], 91: [irian], 119: [dyce], 160: [irian], 162: [irian, dyce], 245: [irian],
  257: [irian, fenor, irian], 273: [irian], 291: [irian, fenor, fenor] };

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
