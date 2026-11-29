const captions = {
  1: 'Un bote cruza el escudo verde del lago Khor rumbo a Kazan-Oud',
  45: 'Las ratas gigantes se abalanzan por la arena de la bahía',
  76: 'El Lekhor arroja veneno mientras el viajero se aferra a su cuerpo',
  57: 'El bote cabecea entre las cuerdas del malecón y las rocas del oeste',
  117: 'El bote escora al alejarse de la bahía con el casco roído',
  135: 'Las olas golpean el malecón bajo las gárgolas y sus cuerdas',
  288: 'Un enjambre de ratas avanza hacia el bote oculto entre las rocas',
  158: 'Un enorme ojo se abre entre los cantos rodados junto a la mochila mojada',
  203: 'El Lekhor emerge bajo las gárgolas y revela que la cuerda era su cuerpo',
  221: 'El Zagothal asoma en la playa con la lengua a punto de atacar',
  234: 'El viajero bucea por encima de las algas lacustres y las deja atrás',
  239: 'Dos escaleras se separan al fondo del malecón tras el naufragio',
  283: 'Las ratas retroceden por la playa y el bote sigue cerca de la orilla',
  336: 'El viajero corre por la arena negra mientras las ratas se detienen en las rocas',
  70: 'El viajero se escabulle hasta una fisura sin que el Zagothal lo perciba',
  229: 'El viajero llega sin aliento a una fisura tras correr por la playa',
  271: 'Una llave dorada reposa sobre la arena unida a una cadena negra',
  296: 'El viajero cae al lago junto al Lekhor vencido',
  325: 'Las algas se enrollan en las piernas del viajero bajo las aguas del lago',
  16: 'El pasadizo de la fisura se pierde en la penumbra sobre un suelo de lodo',
  30: 'Una hilera de piedras atraviesa la arena caliente al pie de la escalera',
  41: 'El viajero corre por la playa abrasadora hacia las piedras junto a la pared',
  61: 'La luz recorre las estalactitas antes de una puerta de piedra y una escalera',
  65: 'El viajero examina la entrada de la cueva y se detiene ante indicios de una trampa',
  82: 'Un relámpago ilumina la escalera mojada que sube a la boca de la cueva',
  104: 'Una esfera oscura surge del lago cuando el viajero llega a la fisura por la arena',
  108: 'La corriente arrastra al viajero desde la cascada hasta el lago',
  112: 'La esfera estalla en una llamarada amarilla frente a la fisura',
  121: 'Una espada caída queda en la arena húmeda entre los cantos rodados',
  173: 'Un puente natural de piedra cruza el torrente que nace de la cascada',
  177: 'El viajero alcanza la última piedra cuando una esfera oscura emerge del agua',
  190: 'El tentáculo afloja su presa y el viajero logra escapar hacia la playa',
  196: 'La flecha perdida flota entre ondas en la superficie del lago',
  225: 'Una esfera negra pasa a ras de arena bajo la luz verde del escudo',
  251: 'Desde el malecón se distingue un camino de piedras hasta la fisura',
  265: 'El ojo brilla entre el vapor mientras un tentáculo atrapa al viajero',
  277: 'El suelo cede y deja al descubierto un pozo entre salientes de roca',
  303: 'El viajero se refugia en la fisura mientras la esfera se acerca desde el lago'
};

export function castilloProduction(section) {
  const description = captions[section];
  if (!description) return null;
  const directory = 'media/scenes/ls-7';
  const base = `${directory}/${section}`;
  const speeches = section === '1' ? ['Rimoah', 'Paido', 'Paido', 'Paido', 'Ardan', 'Ardan'] : [];
  return {
    description, image: `${base}.jpg`, ambient: `${base}-ambient.mp3`,
    music: `${base}-music.mp3`, effect: `${base}-effect.mp3`,
    dialogue: speeches.map((speaker, index) => ({
      speaker, portrait: `${directory}/${speaker.toLowerCase()}-portrait.jpg`,
      voice: `${base}-voz-${index + 1}.mp3`
    }))
  };
}
