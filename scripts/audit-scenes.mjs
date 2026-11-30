import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createInterface } from 'node:readline';
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { catalog } from '../src/catalog.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const sourceDir = resolve(process.argv[2] ?? join(root, '.private/books'));
const destination = resolve(process.argv[3] ?? join(root, '.private/scene-audit'));
const requestedVolumes = new Set(process.argv.slice(4));
const selectedVolumes = catalog.filter(book => !requestedVolumes.size || requestedVolumes.has(String(book.number)));
if (requestedVolumes.size && selectedVolumes.length !== requestedVolumes.size) {
  throw new Error('Indica los números de volumen del 1 al 12, separados por espacios.');
}
const routeKinds = ['linked', 'linked-special', 'manual', 'ending', 'unlinked'];
const counts = ['sections', 'editionArt', 'contextArt', 'settingArt', 'effects', 'combat', 'shouts', 'growls', 'quiet', 'dialogue', 'reportedSpeech',
  'directLines', 'pendingDirectLines', 'scoredEncounters', 'automaticEncounters', 'pendingEncounters',
  'secondaryCues', 'multiSignal', 'review', 'withoutLinks', 'outsideLinkGraph', 'outsideReaderGraph',
  'editorialDuplicatesOutsideReaderGraph', 'unexplainedOutsideReaderGraph', 'automaticRoll', 'assistedRoll', 'automaticOutcomesWithOriginalMedia',
  'originalArt', 'originalAudio', 'originalMedia', 'originalVoices', 'originalInlineOutcomes', 'pendingOriginalMedia', 'filteredWithEmptySheet', 'visiblePageDirections', ...routeKinds];
const seenAssets = new Set();
const originalHashes = new Map();
const torgarSpanishEdition = '50c3a20373ec35fc52332a9617114258709f55bfec4c2380f4363a817ae7cebb';

function serverAddress(server) {
  return new Promise((resolve, reject) => {
    const lines = createInterface({ input: server.stdout });
    const timer = setTimeout(() => reject(new Error('El servidor de auditoría no arrancó.')), 8000);
    const finish = () => { clearTimeout(timer); lines.close(); };
    lines.once('line', line => { finish(); resolve(line.trim()); });
    server.once('error', error => { finish(); reject(error); });
    server.once('exit', code => { finish(); reject(new Error(`El servidor de auditoría terminó con código ${code}.`)); });
  });
}

await access(join(root, 'dist/src/import.js'));
await mkdir(destination, { recursive: true });
const server = spawn(process.execPath, [join(root, 'scripts/serve.mjs'), '0'], { stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true });
let browser;
try {
  const url = await serverAddress(server);
  const channel = process.env.KAI_BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chromium');
  browser = await chromium.launch({ channel });
  const page = await browser.newPage();
  await page.goto(url);
  const volumes = [];
  for (const slot of selectedVolumes) {
    const filename = slot.download.split('/').at(-1);
    const bytes = await readFile(join(sourceDir, filename));
    const sha256 = createHash('sha256').update(bytes).digest('hex');
    const { sections, setup } = await page.evaluate(async ({ slot, filename, encoded }) => {
      const { importBook } = await import('./src/import.js');
      const { sceneComposition, scenePresentation } = await import('./src/scene-effects.js');
      const { sceneProduction, sceneProductionVariants } = await import('./src/scene-production.js');
      const { characterGuide, startingEquipment } = await import('./src/character-setup.js');
      const { readerChoices, readingParagraph } = await import('./src/reader-choices.js');
      const { readingContent, mentionsSpeech } = await import('./src/conversation.js');
      const { reachableSections, readerPuzzle, routeStatus, routeTargets } = await import('./src/navigation.js');
      const { tableRule } = await import('./src/table-roll.js');
      const { completedVolume, sceneForRun } = await import('./src/scene-rules.js');
      const { scriptedChance, resolveScriptedRoll } = await import('./src/scene-chance.js');
      const { isDesiertoSpiderPassage } = await import('./src/desierto-wound.js');
      const { wheelOffer } = await import('./src/scene-wheel.js');
      const { portholesOffer } = await import('./src/scene-portholes.js');
      const { combatTable } = await import('./src/combat-table.js');
      const { combatEncounter } = await import('./src/book-combat.js');
      const { archeryContest } = await import('./src/archery-contest.js');
      const bytes = Uint8Array.from(atob(encoded), value => value.charCodeAt(0));
      const data = await importBook(new File([bytes], filename), slot);
      const { book } = data;
      const guide = characterGuide(book);
      const equipment = startingEquipment(book, guide);
      const reachedByLinks = reachableSections(book);
      const reachedByReader = reachableSections(book, { includePuzzles: true });
      const sections = Object.entries(book.scenes).map(([id, scene]) => {
        const profile = scenePresentation(book.id, scene);
        const production = sceneProduction(book.id, id);
        const variants = sceneProductionVariants(book.id, id).map(outcome => {
          const { image, effect } = sceneProduction(book.id, id, outcome);
          return { outcome, image, effect };
        });
        const equipmentImage = book.id === 'ls-1' && id === '170' ? sceneProduction(book.id, id, 'antorcha').image : null;
        const composition = scene.image ? null : sceneComposition(book.id, id, profile);
        const emptySheet = { scene: id, turn: 0, inventory: [], disciplines: [], gold: 0, endurance: 20 };
        const visible = sceneForRun(book, emptySheet);
        const visibleLines = readingContent(visible, true).lines;
        // An empty sheet hides some conversations. Count the dialogue from the edition as well.
        const editionLines = visible === scene ? visibleLines : readingContent(scene, true).lines;
        const spoken = visibleLines.map(line => line.text);
        const dialogue = Math.max(visibleLines.length, editionLines.length);
        const portraits = production?.dialogue?.slice(0, dialogue).map(line => line.portrait) ?? [];
        const recordings = production?.dialogue?.slice(0, dialogue).map(line => line.voice).filter(Boolean) ?? [];
        if (production?.dialogue?.length && portraits.length !== production.dialogue.length) {
          throw new Error(`Hay retratos sin intervención en la sección ${id}.`);
        }
        const reported = !dialogue && mentionsSpeech(scene);
        const illustrationCount = Number(Boolean(scene.image)) + (scene.gallery?.length ?? 0);
        const targets = routeTargets(scene);
        const quiet = production ? Boolean(production.quiet) : profile.quiet;
        const effectRequired = production ? Boolean(production.effect) : !quiet && profile.signals.length > 0;
        const scoredEncounter = Boolean(archeryContest(book, emptySheet)) || scene.text.some(text => /^.+?:{1,2}\s*destreza en el combate\s+\d+\s+resistencia\s+\d+$/iu.test(text));
        const puzzle = readerPuzzle(book, id, visible);
        const navigation = completedVolume(book, id) ? 'ending' :
          puzzle ? (visible.choices?.length ? 'linked-special' : 'manual') : routeStatus(scene);
        const rule = tableRule(visible);
        const rollSheet = book.id === 'ls-7' && id === '225' ?
          { ...emptySheet, inventory: ['Arco', 'Carcaj', '6 Flechas'] } : emptySheet;
        const conditionalRoll = isDesiertoSpiderPassage(book, id) ?
          scriptedChance(book, { ...emptySheet, desiertoGangrene: 2 }) : null;
        const scripted = scriptedChance(book, rollSheet) || conditionalRoll || wheelOffer(book, emptySheet) || portholesOffer(book, emptySheet);
        const preparatoryRoll = scripted?.kind === 'maaken-breath';
        const encounterSheet = preparatoryRoll ? resolveScriptedRoll(book, rollSheet, 0, () => 0)?.run : emptySheet;
        const automaticEncounter = Boolean(encounterSheet && combatEncounter(book, encounterSheet));
        const missingOutcomeMedia = preparatoryRoll ? null : rule?.routes || scripted ? targets.filter(target => !sceneProduction(book.id, target)) : null;
        const initial = readerChoices(visible.choices ?? [], emptySheet, guide.names);
        const visiblePageDirections = [...initial.map(choice => choice.label), ...[...visible.text, ...spoken].map(readingParagraph)]
          .filter(text => /\b(?:p[aá]gina|secci[oó]n|apartado)\b.{0,15}\d+|\b(?:vas|pasar|contin[uú][ae]|dir[ií]gete|pasa|ve|regresa|vuelve)\s+(?:a|al|por|en)\s+(?:(?:el|la)\s+)?\d+\b/iu.test(text)).length;
        if (!scene.image && !profile.image) throw new Error(`La sección ${id} carece de recursos visuales.`);
        if (!profile.quiet && (!profile.ambient || !profile.music)) throw new Error(`La sección ${id} carece de ambiente o música.`);
        return {
          section: id, setting: profile.setting,
          visual: { kind: scene.image ? 'edition' : profile.effect ? 'context' : 'setting', editionIllustrations: illustrationCount, fallback: profile.image, composition },
          sound: { quiet, ambient: quiet ? null : production?.ambient ?? profile.ambient,
            music: quiet ? null : production?.music ?? profile.music, primary: production ? production.effect : profile.effect,
            secondary: production ? null : profile.secondary, signals: profile.signals },
          production: { image: production?.image ?? null, ambience: production?.ambient ?? null, music: production?.music ?? null, effect: production?.effect ?? null,
            effectRequired, effectDecision: production ? (production.quiet ? 'silence' : effectRequired ? 'original' : 'ambient-only') : null, variants, equipmentImage },
          dialogue: { turns: dialogue, reported, portraits, recordings, voice: dialogue ? 'local-device' : null },
          navigation: { kind: navigation, targets, reachableByLinks: reachedByLinks.has(id), reachableByReaderRoutes: reachedByReader.has(id),
            roll: variants.length ? 'automatic-inline' :
            scripted ? 'automatic' : rule ? (rule.routes ? 'automatic' : 'assisted') : null,
            ...(conditionalRoll ? { rollCondition: 'brazo-inutilizado' } : {}),
            missingOutcomeMedia, puzzle: puzzle?.answers ? { outcomes: puzzle.answers, incorrectOutcome: puzzle.miss ?? null } : null },
          encounter: { scored: scoredEncounter, automatic: automaticEncounter,
            ...(conditionalRoll ? { condition: 'brazo-utilizable' } : {}) },
          decisions: { filteredWithEmptySheet: initial.filter(choice => !choice.available).length, visiblePageDirections },
          review: [
            !production?.image && 'arte-original-por-producir',
            !quiet && !production?.ambient && 'ambiente-original-por-producir',
            !quiet && !production?.music && 'musica-original-por-producir',
            effectRequired && !production?.effect && 'efecto-original-por-producir',
            dialogue > recordings.length && 'voces-por-producir',
            dialogue > portraits.length && 'retratos-por-producir',
            scoredEncounter && !automaticEncounter && 'reglas-de-combate-por-integrar',
            reported && 'habla-narrada',
            !quiet && profile.signals.length > 2 && 'mezcla-de-efectos',
            missingOutcomeMedia?.length > 0 && 'recursos-de-desenlaces-por-producir',
            !reachedByReader.has(id) && 'acceso-fuera-del-grafo',
            navigation === 'unlinked' && 'salida-por-verificar'
          ].filter(Boolean)
        };
      });
      return { sections, setup: { intro: guide.intro.length, disciplines: guide.names.length, selection: guide.count,
        equipmentOptions: equipment?.options.length ?? 0, equipmentLimit: equipment?.limit, randomEquipment: equipment?.randomItem,
        combatTable: Boolean(await combatTable(data)) } };
    }, { slot, filename, encoded: bytes.toString('base64') });
    if (sections.length !== (slot.number === 5 ? 400 : 350)) throw new Error(`Número inesperado de secciones en ${slot.title}.`);
    if (!setup.intro || !setup.disciplines || !setup.selection || !setup.equipmentOptions) throw new Error(`Preparación incompleta en ${slot.title}.`);
    if (!setup.combatTable) throw new Error(`No se reconoció la tabla de combate de ${slot.title}.`);
    const stats = Object.fromEntries(counts.map(name => [name, 0]));
    const torgarReachableDuplicate = slot.id === 'ls-10' && sha256 === torgarSpanishEdition &&
      sections.find(entry => entry.section === '299' && entry.navigation.reachableByReaderRoutes &&
        entry.navigation.targets.length === 1 && entry.navigation.targets[0] === '136');
    for (const entry of sections) {
      stats.sections++;
      stats[`${entry.visual.kind}Art`]++;
      stats.effects += Number(Boolean(entry.sound.primary));
      stats.combat += Number([entry.sound.primary, entry.sound.secondary].some(asset => /\/event-(?:swing|hit|damage|dodge|block)\.wav$/.test(asset ?? '')));
      stats.shouts += Number(entry.sound.primary?.endsWith('/event-shout.wav') ?? false);
      stats.growls += Number(entry.sound.primary?.endsWith('/event-growl.wav') ?? false);
      stats.quiet += Number(entry.sound.quiet);
      stats.dialogue += Number(entry.dialogue.turns > 0);
      stats.directLines += entry.dialogue.turns;
      stats.pendingDirectLines += Math.max(0, entry.dialogue.turns - entry.dialogue.recordings.length);
      stats.scoredEncounters += Number(entry.encounter.scored);
      stats.automaticEncounters += Number(entry.encounter.automatic);
      stats.pendingEncounters += Number(entry.encounter.scored && !entry.encounter.automatic);
      stats.reportedSpeech += Number(entry.dialogue.reported);
      stats.secondaryCues += Number(!entry.sound.quiet && entry.sound.signals.length > 1);
      stats.multiSignal += Number(!entry.sound.quiet && entry.sound.signals.length > 2);
      stats[entry.navigation.kind]++;
      stats.withoutLinks += Number(!entry.navigation.targets.length);
      stats.outsideLinkGraph += Number(!entry.navigation.reachableByLinks);
      stats.outsideReaderGraph += Number(!entry.navigation.reachableByReaderRoutes);
      if (!entry.navigation.reachableByReaderRoutes) {
        if (torgarReachableDuplicate && entry.section === '30' &&
            entry.navigation.targets.length === 1 && entry.navigation.targets[0] === '136') {
          entry.navigation.editorialDuplicate = { section: '299', note: 'footnotz.htm, nota 4' };
          stats.editorialDuplicatesOutsideReaderGraph++;
        } else {
          stats.unexplainedOutsideReaderGraph++;
        }
      }
      stats.filteredWithEmptySheet += entry.decisions.filteredWithEmptySheet;
      stats.visiblePageDirections += entry.decisions.visiblePageDirections;
      stats.automaticRoll += Number(entry.navigation.roll === 'automatic');
      stats.assistedRoll += Number(entry.navigation.roll === 'assisted');
      stats.automaticOutcomesWithOriginalMedia += Number(entry.navigation.missingOutcomeMedia?.length === 0);
      const produced = entry.production;
      const audioComplete = entry.sound.quiet || (produced.ambience && produced.music && (!produced.effectRequired || produced.effect));
      const mediaComplete = Boolean(produced.image && audioComplete);
      stats.originalArt += Number(Boolean(produced.image));
      stats.originalAudio += Number(Boolean(audioComplete && !entry.sound.quiet));
      stats.originalVoices += entry.dialogue.recordings.length;
      stats.originalMedia += Number(mediaComplete);
      stats.originalInlineOutcomes += produced.variants.length;
      stats.pendingOriginalMedia += Number(!mediaComplete);
      stats.review += Number(entry.review.length > 0);
      const original = [produced.image, produced.ambience, produced.music, produced.effect, produced.equipmentImage, ...entry.dialogue.portraits, ...entry.dialogue.recordings,
        ...produced.variants.flatMap(({ image, effect }) => [image, effect])];
      for (const asset of [entry.visual.fallback, entry.visual.composition?.wash, entry.sound.ambient, entry.sound.music, entry.sound.primary, entry.sound.secondary,
        ...original]) {
        if (!asset || seenAssets.has(asset)) continue;
        await access(join(root, 'dist', asset));
        seenAssets.add(asset);
      }
      for (const asset of original.filter(Boolean)) {
        const hash = createHash('sha256').update(await readFile(join(root, 'dist', asset))).digest('hex');
        const previous = originalHashes.get(hash);
        if (previous && previous !== asset) throw new Error(`Recursos originales idénticos: ${previous} y ${asset}.`);
        originalHashes.set(hash, asset);
      }
    }
    const report = { volume: slot.number, title: slot.title, source: { filename, sha256, download: slot.download }, totals: stats, setup };
    await writeFile(join(destination, `vol-${String(slot.number).padStart(2, '0')}.json`), JSON.stringify({ ...report, sections }, null, 2) + '\n');
    volumes.push(report);
    console.log(`${slot.number} ${slot.title}: ${stats.sections} secciones; ${stats.effects} con efecto; ${stats.dialogue} con diálogo; ${stats.quiet} en silencio.`);
  }
  const totals = Object.fromEntries(counts.map(field => [field, volumes.reduce((sum, volume) => sum + volume.totals[field], 0)]));
  await writeFile(join(destination, 'summary.json'), JSON.stringify({ version: 8, method: 'inventario de producción original, preparación, decisiones, enlaces, tiradas, acertijos y duplicados editoriales documentados', totals, volumes }, null, 2) + '\n');
  console.log(JSON.stringify(totals));
} finally {
  await browser?.close();
  server.kill();
}
