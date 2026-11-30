const illustrations = [
  [/^en el pa[ií]s n[oó]rdico/iu, 'montana', 'Un monasterio corona una ladera boscosa al amanecer.'],
  [/^los monjes del kai/iu, 'entrenamiento', 'Varios aprendices practican con bastones en un patio de piedra.'],
  [/^en tiempos pasados/iu, 'memoria', 'Una luz estrecha ilumina los relieves de una sala antigua.'],
  [/^hoy es el d[ií]a de la fiesta/iu, 'fiesta', 'Las mesas y los faroles están preparados para la celebración.'],
  [/^de repente una gran nube negra/iu, 'alarma', 'El cielo se oscurece y el humo empieza a elevarse sobre el monasterio.'],
  [/^en esa ma[ñn]ana aciaga/iu, 'lena', 'Un haz de leña descansa al pie de un pino.'],
  [/^arrojas al suelo la carga de le[ñn]a/iu, 'desvanecimiento', 'Las ramas y la luz distante se desdibujan desde el suelo.'],
  [/^permaneces muchas horas/iu, 'ruinas', 'El humo del incendio persiste entre muros y techos derrumbados.']
];

export function illustrateHuidaIntro(paragraphs) {
  return paragraphs.flatMap(paragraph => paragraph.split(/(?<=\.)\s+(?=De repente una gran nube negra)/u)).map(text => {
    const image = illustrations.find(([start]) => start.test(text));
    return image ? { text, image: `media/intro/ls-1/${image[1]}.jpg`, alt: image[2] } : { text };
  });
}
