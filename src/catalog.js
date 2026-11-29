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
  online: `https://www.projectaon.org/es/xhtml/ls/${editions[index]}/sect1.htm`,
  rules: `https://www.projectaon.org/es/xhtml/ls/${editions[index]}/gamerulz.htm`,
  download: `https://www.projectaon.org/es/xhtml/ls/${editions[index]}/${editions[index]}.zip`
}));

const wind = { src: 'media/wind.wav', category: 'ambiente', loop: true };
const score = { src: 'media/score.wav', category: 'musica', loop: true };

export const demo = {
  id: 'demo', title: 'El paso del viento', start: 'borde', original: true,
  scenes: {
    borde: {
      title: 'Al borde del barranco', image: 'media/hero.jpg', character: 'media/scout.jpg',
      text: ['El viento levanta la bruma del barranco. Mara, una guía que conoce los pasos altos, asegura el extremo de la soga a un saliente. El otro extremo viene hacia ti, a la altura de la mano.'],
      dialogue: [
        { speaker: 'Mara', text: 'Espera a que ceda el viento. Al próximo balanceo, ya.', audio: 'media/dialogo-barranco-1.wav' },
        { speaker: 'Viajero', text: 'Estoy listo. Sujeta bien el otro extremo.', image: 'media/traveler.jpg', side: 'right', audio: 'media/dialogo-barranco-2.wav' }
      ],
      audio: [wind, score],
      choices: [{ label: 'Intentar agarrar la soga', check: { sides: 10, threshold: 5, success: { to: 'sujeta', take: ['Soga de cáñamo'] }, failure: { to: 'pierdes', endurance: -2 } } }, { label: 'Buscar un camino por la ladera', to: 'sendero' }]
    },
    sujeta: {
      title: 'La soga aguanta', image: 'media/grip.jpg',
      text: ['Cierras los dedos alrededor del cáñamo. La sacudida te arranca el aire, pero mantienes el agarre. Mara recoge la holgura hasta que encuentras apoyo en la roca.'],
      audio: [wind, score, { src: 'media/grip.wav', category: 'efectos', frequency: 'entrada' }],
      choices: [{ label: 'Avanzar hasta el refugio', to: 'refugio' }]
    },
    pierdes: {
      title: 'La soga se escapa', image: 'media/miss.jpg',
      text: ['El cáñamo te roza los dedos y se pierde en la niebla. Resbalas sobre la grava antes de caer de rodillas junto a una raíz. Desde allí ves una senda estrecha bajo la cornisa.'],
      audio: [wind, { src: 'media/miss.wav', category: 'efectos', frequency: 'entrada' }],
      choices: [{ label: 'Bajar por la senda', to: 'sendero' }]
    },
    sendero: {
      title: 'Un desvío entre las rocas', image: 'media/vol-10.jpg',
      text: ['Bajas de lado, buscando grietas para apoyar los pies. Al otro extremo de la ladera, un farol oscila en la entrada de un refugio. Mara te espera en el umbral.'],
      audio: [wind], choices: [{ label: 'Entrar al refugio', to: 'refugio' }]
    },
    refugio: {
      title: 'Luz en el refugio', image: 'media/lantern.jpg', character: 'media/scout.jpg',
      text: ['La puerta se cierra y el viento queda del otro lado. Mara acerca el farol a la mesa. Afuera, la niebla vuelve a cubrir el paso.'],
      dialogue: [
        { speaker: 'Mara', text: 'Siéntate. El camino puede esperar a que salga el sol.', audio: 'media/dialogo-refugio-1.wav' },
        { speaker: 'Viajero', text: 'Gracias, Mara. Por un momento pensé que no llegaría.', image: 'media/traveler.jpg', side: 'right', audio: 'media/dialogo-refugio-2.wav' }
      ],
      audio: [score], choices: []
    }
  }
};
