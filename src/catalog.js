const editions = ['01hdlo', '02fsea', '03lcdk', '04eam', '05eddls', '06lpdlc', '07meec', '08ljdlh', '09ecdm', '10lmdt', '11pdt', '12lsdlo'];

export const catalog = [
  ['Huida de la Oscuridad','HuidaDeLaOscuridad'], ['Fuego sobre el Agua','FuegoSobreElAgua'],
  ['Las Cavernas de Kalte','LasCavernasDeKalte'], ['El Abismo Maldito','ElAbismoMaldito'],
  ['El Desierto de las Sombras','ElDesiertoDeLasSombras'], ['La Piedra de la Ciencia','LaPiedraDeLaCiencia'],
  ['Muerte en el Castillo','MuerteEnElCastillo'], ['La Jungla de los Horrores','LaJunglaDeLosHorrores'],
  ['El Caldero del Miedo','ElCalderoDelMiedo'], ['Las Mazmorras de Torgar','LasMazmorrasDeTorgar'],
  ['Prisioneros del Tiempo','PrisionerosDelTiempo'], ['Los Señores de la Oscuridad','LosSe%f1oresDeLaOscuridad']
].map(([title, page], index) => ({
  id: `ls-${index + 1}`, title, number: index + 1, saga: index < 5 ? 'Kai' : 'Magnakai',
  image: `media/vol-${String(index + 1).padStart(2, '0')}.jpg`,
  backdrop: `media/setting-${String(index + 1).padStart(2, '0')}.jpg`,
  ambience: `media/ambient-${String(index + 1).padStart(2, '0')}.wav`,
  music: `media/theme-${String(index + 1).padStart(2, '0')}.wav`,
  source: `https://www.projectaon.org/es/Principal/${page}`,
  download: `https://www.projectaon.org/es/xhtml/ls/${editions[index]}/${editions[index]}.zip`
}));
