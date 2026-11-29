const captions = {
  1: 'Un bote cruza el escudo verde del lago Khor rumbo a Kazan-Oud',
  45: 'Las ratas gigantes se abalanzan por la arena de la bahía',
  57: 'El bote cabecea entre las cuerdas del malecón y las rocas del oeste',
  117: 'El bote escora al alejarse de la bahía con el casco roído',
  135: 'Las olas golpean el malecón bajo las gárgolas y sus cuerdas',
  288: 'Un enjambre de ratas avanza hacia el bote oculto entre las rocas',
  325: 'Las algas se enrollan en las piernas del viajero bajo las aguas del lago'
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
