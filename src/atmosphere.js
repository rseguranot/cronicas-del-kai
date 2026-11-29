import { catalog } from './catalog.js';

const vocabulary = [
  'bosque arbol pino rama hojas arboles woods forest pine branch foliage',
  'barco navio cubierta tripulacion mar velero buque boat ship deck sailor sea hull',
  'hielo nieve helado glaciar escarcha nevada ice snow frost frozen glacier blizzard',
  'mina tunel cueva galeria veta minero cave mine cavern tunnel shaft mining',
  'desierto arena duna oasis abrasador arido desert sand dune scorching arid heat',
  'mercado calle plaza ciudad taberna gente market street inn crowds town stalls',
  'castillo salon corredor escalera pilares porton castle hallway stairs columns hall',
  'pantano selva lianas insectos cienaga jungle swamp marsh insects vines ferns',
  'acueducto alcantarilla canal cisterna subterraneo cloaca aqueduct sewer canal cistern waterworks',
  'mazmorra carcel rejas celdas cadenas prision dungeon prison chains cells bars',
  'espectral bruma espectro espejismo irreal niebla espectral apparition ghostly eerie mirage phantom fog',
  'oleaje costa acantilado roca litoral playa shoreline surf coast cliff waves beach'
].map(words => new Set(words.split(' ')));

export function atmosphere(bookId, scene) {
  const volume = catalog.findIndex(item => item.id === bookId);
  if (volume < 0) return undefined;
  const text = scene.text.join(' ').normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const words = new Set(text.match(/[a-z]+/g) ?? []);
  let selected = volume;
  let strongest = 1;
  for (const [index, candidates] of vocabulary.entries()) {
    const matches = [...candidates].filter(word => words.has(word)).length;
    const score = matches + (matches && index === volume ? 1 : 0);
    if (score > strongest) { strongest = score; selected = index; }
  }
  return catalog[selected];
}
