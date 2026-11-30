import { catalog } from './catalog.js';
import { aletherFruitCount, aletherFruitName, backpackSlots, isDesiertoWeapon, isWeapon, specialObjects } from './magnakai-inventory.js';
import { categories, advance, applyCombatRound, newRun, validRun } from './engine.js';
import { collectionFile, importBook, unpackCollection } from './import.js';
import { bookCheckpoints, list, load, remove, restoreRecords, save, saveCheckpoint, savedRuns } from './storage.js';
import { playScene, playEffect, stopAudio, unlockAudio } from './audio.js';
import { narrate, stopNarration } from './narration.js';
import { sceneComposition, scenePresentation } from './scene-effects.js';
import { tableRule, rollTable } from './table-roll.js';
import { acceptJunglaReward, junglaReward, junglaRewardName } from './jungla-rules.js';
import { acceptCalderoInvitation, calderoInvitation, calderoWagerOptions } from './caldero-rules.js';
import { castilloWeaponChoices, leaveCastilloWeapon } from './castillo-labyrinth.js';
import { discardSoakedObject, soakedPackOptions } from './castillo-rules.js';
import { readingContent, visibleReadingParts } from './conversation.js';
import { combatAsset } from './combat-audio.js';
import { selectArcheryBow } from './archery-contest.js';
import { canUsePsychicSurge, combatDestination, combatEncounter, combatEscapeDestinations, combatStatus, drinkCombatLaumspur, finishCombatAdgana, prepareCombatAdgana, prepareCombatAlether, printedCombatants, resolveBookCombat, torchLit } from './book-combat.js';
import { combatTable } from './combat-table.js';
import { defaultPreferences, makeBackup, preferences, readBackup } from './backup.js';
import { editionFingerprint } from './edition.js';
import { addAttachment } from './personal-media.js';
import { answerPuzzle, readerPuzzle, routeStatus } from './navigation.js';
import { fetchBook, hasPersonalLibrary, validAccessKey, verifyAccess } from './private-library.js';
import { sceneProduction } from './scene-production.js';
import { abismoBackpackSlots, availableFinds, brokenWeaponOptions, collectFind, crushedKaltePackOptions, desiertoLossOptions, desiertoRemedyOptions, desiertoTollOptions, discardBrokenWeapon, discardCrushedKalteObject, discardDesiertoItem, discardMaakenItem, discardQuarlenItem, discardTiempoPackObject, discardTorgarFallObject, drinkHealingPotion, isDesiertoEquipmentRecovery, junglaRemedyOptions, kalteSledSuppliesPending, maakenLossOptions, piedraHealingPotion, quarlenLossOptions, tiempoPackLossOptions, tiempoSilverFlask, torgarFallOptions, useDesiertoRemedy, useJunglaRemedy } from './scene-finds.js';
import { consumeRestorativeMeal, eatYanisMeal, mealOptions, takeMeal } from './scene-meals.js';
import { desiertoArmPenalty, desiertoArmUnavailable, desiertoOedeOptions, useDesiertoOede } from './desierto-wound.js';
import { advanceDialogue, applySceneEntry, completedVolume, kalteDeflectsAltar, loseDesiertoCube, receivedCrystalStar, reconcileDesiertoSunSword, resolveSceneTrial, sceneForRun, sceneTrial, swampPhase, trialOutcome, trialValue } from './scene-rules.js';
import { resolveScriptedRoll, scriptedChance } from './scene-chance.js';
import { spinWheel, wheelOffer } from './scene-wheel.js';
import { playPortholes, portholesOffer } from './scene-portholes.js';
import { saveSceneMedia } from './offline-media.js';
import { characterGuide, continuingMagnakaiSheet, disciplineDescription, hasMagnakaiMastery, magnakaiBonuses, magnakaiCarryItems, magnakaiWeapons, startingEquipment, startingSheet, startingWeapon, weaponMasteryReady } from './character-setup.js';
import { illustrateHuidaIntro } from './huida-intro.js';
import { actionLabel, readerChoices, readingParagraph } from './reader-choices.js';
import { inventoryChanges, itemIllustration } from './reader-inventory.js';
import { visitedInvasionRoadCabin } from './varetta-observatory.js';

const main = document.querySelector('#main');
const dialog = document.querySelector('#dialog');
const dialogContent = document.querySelector('#dialog-content');
const status = document.querySelector('#status');
const installed = new Map();
let progress = new Map();
let onlineBook;
let accessKey;
let fetching = false;
let lastBook;
const objectUrls = new Map();
const combatTables = new WeakMap();
const mobileLayout = window.matchMedia('(max-width: 700px), (pointer: coarse)');
const names = { ambiente: 'Ambiente', musica: 'Música', efectos: 'Efectos', voces: 'Voces' };
const filePicker = document.createElement('input');
filePicker.type = 'file';
filePicker.accept = '.json,.zip,.xhtml,.htm,.html';
filePicker.hidden = true;
document.body.append(filePicker);
let settings = structuredClone(defaultPreferences);
let installPrompt;
let selectedSlot;
let active;
let run;
let viewRevision = 0;
let statusTimer;
let changing = false;
let importing = false;
let offlineReady = false;
let audioEnabled = false;
let saveQueue = Promise.resolve();
let inventoryNotice;

function element(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter(child => child != null && child !== false));
  return node;
}

const button = (label, handler, className = 'secondary', attrs = {}) => element('button', { type: 'button', class: className, onclick: handler, ...attrs }, label);
const cover = (source, attrs = {}) => source ? element('img', { src: source, alt: '', ...attrs }) : null;

function notify(message, { persistent = false } = {}) {
  clearTimeout(statusTimer);
  status.textContent = message;
  status.hidden = false;
  const dialogNote = dialogContent.querySelector('.dialog-note');
  if (dialog.open && dialogNote) { dialogNote.textContent = message; dialogNote.hidden = false; }
  if (!persistent) statusTimer = setTimeout(() => { status.hidden = true; }, 4300);
}

function report(error) {
  notify(error?.name === 'QuotaExceededError' ? 'No hay espacio suficiente en este dispositivo.' : error?.message || 'No se pudo completar la operación.');
}

function updateMode(page) {
  for (const id of ['start', 'library']) {
    const control = document.querySelector(`#${id}`);
    if (id === page) control.setAttribute('aria-current', 'page');
    else control.removeAttribute('aria-current');
  }
}

function pick(slot) {
  if (importing) return;
  selectedSlot = slot;
  filePicker.multiple = !slot;
  filePicker.value = '';
  filePicker.click();
}

function showDialog(title, ...children) {
  dialogContent.replaceChildren(element('div', { class: 'dialog-head' }, element('h2', { id: 'dialog-title' }, title), button('Cerrar', () => dialog.close(), 'quiet')),
    ...children.flat().filter(child => child != null && child !== false), element('p', { role: 'status', class: 'dialog-note', hidden: true }));
  dialog.setAttribute('aria-labelledby', 'dialog-title');
  if (!dialog.open) dialog.showModal();
}

const catalogIds = new Set(catalog.map(item => item.id));
const findBook = id => installed.get(id) ?? (onlineBook?.book.id === id ? onlineBook : null);

function showAccess(intro = 'Abre tu enlace personal en este dispositivo. Podrás iniciar, continuar y guardar tus libros directamente aquí.') {
  showDialog('Abrir mi biblioteca personal', element('p', {}, intro));
}

async function copyAccessLink() {
  const url = new URL('./', location.href);
  url.hash = `acceso=${accessKey}`;
  try {
    await navigator.clipboard.writeText(url.href);
    notify('Enlace personal copiado.');
  } catch {
    showDialog('Abrir en otro dispositivo', element('p', {}, 'Copia este enlace personal para abrirlo en el otro dispositivo.'),
      element('input', { type: 'text', value: url.href, readonly: true, 'aria-label': 'Enlace personal' }));
  }
}

async function activateAccess(key) {
  if (!validAccessKey(key)) throw new Error('Revisa tu clave personal e inténtalo de nuevo.');
  await verifyAccess(key);
  await save('settings', 'library-access', key);
  accessKey = key;
}

async function acquire(slot, persist = false, onProgress) {
  let data = findBook(slot.id);
  if (!data) {
    data = await fetchBook(slot, accessKey);
    onlineBook = data;
  } else if (Object.keys(characterGuide(data.book).details).length !== 10 && accessKey && navigator.onLine) {
    try {
      const fresh = await fetchBook(slot, accessKey);
      if (await editionFingerprint(fresh.book) === await editionFingerprint(data.book)) {
        const updated = { ...data, book: { ...data.book, reference: fresh.book.reference } };
        if (installed.has(slot.id)) {
          await save('books', slot.id, updated);
          installed.set(slot.id, updated);
        } else onlineBook = updated;
        data = updated;
      }
    } catch { /* Offline copies keep their existing rules and progress. */ }
  }
  if (persist) await saveSceneMedia(slot.id, onProgress);
  if (persist && !installed.has(slot.id)) {
    await save('books', slot.id, data);
    installed.set(slot.id, data);
    try { navigator.storage?.persist?.()?.catch(() => {}); } catch { /* Some browsers handle persistence automatically. */ }
  }
  return data;
}

async function prepare(slot, action) {
  if (fetching || changing) return;
  if (!findBook(slot.id) && !accessKey) return showAccess();
  fetching = true;
  const revision = viewRevision;
  try {
    const opensRemote = !findBook(slot.id);
    if (action === 'download') notify('Guardando el libro y sus recursos en este dispositivo…', { persistent: true });
    else if (opensRemote) notify('Abriendo el libro…');
    const data = await acquire(slot, action === 'download', ({ saved, total }) => {
      if (revision === viewRevision) notify(`Guardando recursos · ${Math.floor(saved / total * 100)} %`, { persistent: true });
    });
    if (revision !== viewRevision) return;
    if (opensRemote) status.hidden = true;
    if (action === 'download') {
      if (active) renderReader();
      else await openBook(slot.id);
      notify('Libro disponible sin conexión.');
      return;
    }
    if (action === 'rules') return showReference(data);
    if (action === 'restart' && progress.has(slot.id)) return confirmRestart(() => openBook(slot.id, true));
    await openBook(slot.id);
  } catch (error) { report(error); } finally {
    fetching = false;
    if (action === 'download' && status.textContent.startsWith('Guardando ')) status.hidden = true;
  }
}

function downloadOptions(slot) {
  const canSave = accessKey || findBook(slot.id);
  if (canSave) return prepare(slot, 'download');
  showAccess();
}

function readAction(slot, className = 'primary') {
  const available = findBook(slot.id) || accessKey;
  const saved = progress.has(slot.id);
  if (available) return button(saved ? 'Continuar' : 'Iniciar lectura', () => prepare(slot, 'read'), className);
  return button('Leer en línea', () => prepare(slot, 'read'), className);
}

function rulesAction(slot) {
  return button('Reglas', () => prepare(slot, 'rules'), 'quiet');
}

function showBook(slot) {
  const saved = progress.get(slot.id);
  const stored = installed.has(slot.id);
  showDialog(slot.title, cover(slot.backdrop, { class: 'source-art' }),
    element('p', {}, stored ? 'Disponible sin conexión' : 'Lectura en español'),
    saved ? element('p', {}, 'Partida guardada en este dispositivo.') : null,
    element('div', { class: 'actions' }, readAction(slot),
      stored ? button('Actualizar recursos sin conexión', () => downloadOptions(slot)) :
        button('Guardar sin conexión', () => downloadOptions(slot)), rulesAction(slot)),
    element('div', { class: 'actions' },
      saved && (findBook(slot.id) || accessKey) ? button('Nueva partida', () => prepare(slot, 'restart'), 'quiet') : null,
      button('Cargar partida', () => showLoad(slot), 'quiet')),
    element('p', { class: 'edition-credit' }, 'Edición en español de Proyecto Aon'));
}

function showNewGame() {
  showDialog('Nueva partida', element('div', { class: 'book-picker' },
    catalog.map(slot => button([slot.title, element('span', { 'aria-hidden': 'true' }, '›')], () => prepare(slot, 'restart')))));
}

async function showLoad(slot) {
  const snapshots = element('div', { 'aria-live': 'polite' }, element('p', {}, 'Buscando las partidas guardadas…'));
  const saved = progress.get(slot.id);
  showDialog('Cargar partida', saved && active?.book.id !== slot.id ?
    button('Continuar partida automática', () => prepare(slot, 'read')) : null, snapshots);
  try {
    const checkpoints = await bookCheckpoints(slot.id);
    snapshots.replaceChildren(checkpoints.length ? element('div', { class: 'checkpoint-list' }, checkpoints.map(checkpoint =>
      button([element('strong', {}, checkpoint.name), element('small', {}, new Date(checkpoint.savedAt).toLocaleString('es'))],
        () => restoreCheckpoint(slot, checkpoint), 'secondary', { 'aria-label': checkpoint.name }))) :
      element('p', {}, saved ? 'Todavía no hay copias con nombre.' : 'Todavía no hay partidas guardadas para este libro.'));
  } catch (error) { if (snapshots.isConnected) report(error); }
}

function showSaveCheckpoint() {
  if (changing || !active || !run) return;
  const bookId = active.book.id;
  const snapshot = run;
  showDialog('Guardar partida con nombre', element('form', { onsubmit: async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const label = String(new FormData(form).get('name')).trim();
    if (!label) return notify('Escribe un nombre para la partida.');
    const submit = form.querySelector('button');
    submit.disabled = true;
    try {
      await saveCheckpoint(bookId, label, snapshot);
      if (form.isConnected) {
        dialog.close();
        notify('Partida guardada en este dispositivo.');
      }
    } catch (error) { if (form.isConnected) report(error); }
    finally { submit.disabled = false; }
  } }, element('label', { class: 'field' }, 'Nombre de la partida',
    element('input', { name: 'name', maxlength: 60, required: true,
      value: `Copia · ${new Date().toLocaleString('es', { dateStyle: 'short', timeStyle: 'short' })}` })),
  element('button', { type: 'submit', class: 'primary' }, 'Guardar copia')));
}

function restoreCheckpoint(slot, checkpoint) {
  showDialog('¿Cargar partida guardada?', element('p', {}, `«${checkpoint.name}» reemplazará la partida activa de este libro. La copia seguirá guardada.`),
    button('Cargar copia', async event => {
      const submit = event.currentTarget;
      submit.disabled = true;
      const revision = viewRevision;
      try {
        if (!findBook(slot.id) && !accessKey) return showAccess();
        const { book } = await acquire(slot);
        const edition = await editionFingerprint(book);
        if (revision !== viewRevision || !submit.isConnected) return;
        if (!validRun(book, checkpoint.run) || checkpoint.run.edition !== edition) {
          throw new Error('La partida corresponde a otra edición del libro.');
        }
        await saveQueue;
        await save('runs', book.id, checkpoint.run);
        progress.set(book.id, checkpoint.run);
        await openBook(book.id);
      } catch (error) { if (submit.isConnected) report(error); }
      finally { submit.disabled = false; }
    }, 'primary'));
}

function card(item) {
  const stored = installed.has(item.id);
  const indicator = element('span', { class: `book-state${stored ? ' ready' : ''}` }, stored ? 'Sin conexión' : 'En línea');
  return element('article', { class: 'book-card' },
    element('button', { class: 'cover-button', type: 'button', onclick: () => showBook(item), 'aria-label': `Opciones de ${item.title}` },
      cover(item.image, { loading: 'lazy' }), element('span', { class: 'volume' }, `${item.saga} · ${String(item.number).padStart(2, '0')}`),
      element('span', { class: 'book-info' }, element('strong', {}, item.title), indicator)));
}

function renderLibrary(section = 'start') {
  viewRevision++;
  main.inert = false;
  document.querySelector('.dice-overlay')?.remove();
  stopAudio();
  stopNarration();
  active = undefined;
  run = undefined;
  inventoryNotice = undefined;
  for (const url of objectUrls.values()) URL.revokeObjectURL(url);
  objectUrls.clear();
  updateMode(section);
  const first = catalog.find(item => item.id === lastBook) ?? catalog[0];
  const current = progress.get(first.id);
  const stored = installed.has(first.id);
  const currentLabel = [current && (findBook(first.id) || accessKey) ? 'Partida guardada' : null,
    stored ? 'Disponible sin conexión' : 'Lectura en línea · Español'].filter(Boolean).join(' · ');
  const mobileHome = element('section', { class: 'mobile-home', 'aria-label': 'Tu lectura' },
    element('div', { class: 'mobile-resume' }, cover(first.backdrop, { fetchpriority: 'high' }),
      element('div', {}, element('h1', {}, first.title), readAction(first))),
    element('div', { class: 'mobile-home-actions' },
      button([element('span', { 'aria-hidden': 'true' }, '▤'), 'Iniciar', element('span', { 'aria-hidden': 'true' }, '›')], showNewGame, 'quiet'),
      button([element('span', { 'aria-hidden': 'true' }, '▱'), 'Cargar partida', element('span', { 'aria-hidden': 'true' }, '›')], () => showLoad(first), 'quiet')));
  const desktopHome = element('section', { class: 'hero', 'aria-labelledby': 'home-title' }, cover(first.backdrop, { class: 'hero-art', fetchpriority: 'high' }),
      element('div', { class: 'hero-content' },
        element('p', { class: 'eyebrow' }, `${first.saga} · Libro ${first.number}`), element('h1', { id: 'home-title' }, first.title),
        element('p', { class: 'hero-copy' }, currentLabel),
        element('div', { class: 'actions hero-primary' }, readAction(first), button('Nueva partida', showNewGame),
          button('Elegir libro', () => renderLibrary('library'))),
        element('div', { class: 'actions hero-tools' }, rulesAction(first),
          button('Cargar partida', () => showLoad(first), 'quiet'),
          stored ? button('Opciones del libro', () => showBook(first), 'quiet') :
            button('Guardar sin conexión', () => downloadOptions(first), 'quiet'),
          button('Instalar app', showInstall, 'quiet'))));
  main.replaceChildren(element('div', { class: 'library-layout' }, mobileLayout.matches ? mobileHome : desktopHome,
    element('section', { class: 'catalog-section', 'aria-labelledby': 'books-heading' },
      element('div', { class: 'section-head' }, element('div', {}, element('h2', { id: 'books-heading', tabindex: '-1' }, 'Biblioteca'),
        element('p', {}, `${catalog.filter(item => installed.has(item.id)).length} de 12 volúmenes guardados`))),
      element('div', { class: 'book-grid' }, catalog.map(card)),
      mobileLayout.matches ? null : element('div', { class: 'actions library-tools' }, button('Importar libros', () => pick(), 'quiet')))));
  if (section === 'library') document.querySelector('#books-heading').focus();
  else window.scrollTo(0, 0);
}

function resolveMedia(path, data = active) {
  if (!path || !data) return null;
  if (data.book.original) return path;
  if (!Object.hasOwn(data.media, path)) return null;
  const key = `${data.book.id}/${path}`;
  if (!objectUrls.has(key)) {
    const record = data.media[path];
    const media = record instanceof Blob ? record : new Blob([record.bytes], { type: record.type });
    objectUrls.set(key, URL.createObjectURL(media));
  }
  return objectUrls.get(key);
}

async function openBook(id, restart = false) {
  if (changing) return;
  const revision = ++viewRevision;
  try {
    const packageData = findBook(id);
    if (!packageData) return;
    const [saved, edition] = await Promise.all([load('runs', id), editionFingerprint(packageData.book)]);
    if (revision !== viewRevision) return;
    stopAudio();
    stopNarration();
    for (const url of objectUrls.values()) URL.revokeObjectURL(url);
    objectUrls.clear();
    active = packageData;
    inventoryNotice = undefined;
    const compatible = validRun(active.book, saved) && (!saved.edition || saved.edition === edition);
    run = { ...(!restart && compatible ? saved : newRun(active.book)), edition };
    const needsInitialSheet = id === 'ls-1' && run.phase === 'setup' && run.initialEndurance == null;
    if (needsInitialSheet) run = huidaInitialSheet(run, startingEquipment(active.book, characterGuide(active.book)));
    const rememberStar = id === 'ls-5' && !run.desiertoReceivedCrystalStar &&
      (receivedCrystalStar(run) || receivedCrystalStar(progress.get('ls-1')));
    const rememberCabin = id === 'ls-6' && (!run.phase || run.phase === 'story') && !run.visitedInvasionRoadCabin &&
      visitedInvasionRoadCabin(progress.get('ls-4'));
    if (rememberStar) run.desiertoReceivedCrystalStar = true;
    if (rememberCabin) run.visitedInvasionRoadCabin = true;
    const previousAdventureCompleted = (previous, sequel) => {
      const earlier = progress.get(previous);
      const earlierEdition = findBook(previous)?.book;
      return earlier?.scene === '350' && earlier.endurance > 0 &&
        (!earlierEdition || completedVolume(earlierEdition, earlier.scene) === sequel);
    };
    const rememberStornlands = id === 'ls-10' && run.torgarStornlands == null && previousAdventureCompleted('ls-6', 'ls-7');
    const finishedJungla = id === 'ls-10' && (run.torgarTalestria == null || run.torgarDanarg == null) &&
      previousAdventureCompleted('ls-8', 'ls-9');
    if (rememberStornlands) run.torgarStornlands = true;
    if (finishedJungla) {
      run.torgarTalestria ??= true;
      run.torgarDanarg ??= true;
    }
    const recoverLegacyEquipment = run.desiertoConfiscation && isDesiertoEquipmentRecovery(active.book, run);
    if (recoverLegacyEquipment) run = applySceneEntry(active.book, run);
    const reconciled = reconcileDesiertoSunSword(active.book, loseDesiertoCube(active.book, run));
    const reconciledGear = reconciled !== run;
    run = reconciled;
    updateMode('reader');
    if (catalog.some(item => item.id === id)) {
      lastBook = id;
      save('settings', 'last-book', id).catch(report);
      if (!saved || restart || (compatible && (rememberStar || rememberCabin || rememberStornlands ||
          finishedJungla || needsInitialSheet || recoverLegacyEquipment || reconciledGear))) await commit(run);
      if (revision !== viewRevision) return;
    }
    if (dialog.open) dialog.close();
    renderReader(true);
    updateAudio();
    if (installed.has(id) && navigator.onLine) saveSceneMedia(id).catch(() => {});
    if (!restart && saved?.edition && saved.edition !== edition) notify('Hay una partida guardada para otra edición de este libro.');
  } catch (error) { report(error); }
}

function commit(next) {
  const { book } = active;
  const id = book.id;
  const edition = next.edition ?? run.edition;
  const sequel = ['ls-7', 'ls-8', 'ls-9', 'ls-11'].includes(id) && next.endurance > 0 ? completedVolume(book, next.scene) : null;
  const stored = { ...next, edition, ...(sequel ? { magnakaiSequel: sequel } : {}) };
  const write = saveQueue.then(() => save('runs', id, stored)).then(() => { progress.set(id, stored); });
  saveQueue = write.catch(() => {});
  return write;
}

function showDesiertoToll(book, choiceIndex) {
  const opening = run;
  const items = desiertoTollOptions(opening).map(({ position, label }) =>
    element('label', {}, element('input', { type: 'checkbox', value: String(position) }), ' ' + label));
  const confirm = button('Entregar objetos', () => {
    if (changing || run !== opening) return;
    const tollPositions = [...list.querySelectorAll('input:checked')].map(input => Number(input.value));
    const next = advance(book, opening, choiceIndex, Math.random, { tollPositions });
    if (next !== opening) {
      dialog.close();
      void applyTurn(next);
    }
  }, 'primary');
  confirm.disabled = true;
  const list = element('fieldset', { onchange: () => {
    const checked = list.querySelectorAll('input:checked').length;
    confirm.disabled = checked !== 2;
  } }, element('legend', {}, 'Elige dos objetos de la mochila'), items);
  showDialog('Pagar a los guardias', list, confirm);
}

async function choose(index) {
  if (changing || !active) return;
  const { book } = active;
  if (mealOptions(book, run).length || crushedKaltePackOptions(book, run).length || outOfEndurance()) return;
  const choices = sceneForRun(book, run).choices ?? [];
  const encounter = combatEncounter(book, run);
  let departing = run;
  if (encounter && combatTables.get(active)) {
    const state = combatStatus(run, encounter);
    const destination = choices[index]?.to;
    if (state.canEscape && combatEscapeDestinations(encounter).includes(destination)) return performCombatRound(encounter, index);
    const escaped = state.canEscapeFreely && destination === encounter.freeEscape;
    if (!escaped && (!state.won || !encounter.victories.includes(destination))) return;
    if (escaped) departing = finishCombatAdgana(run);
  }
  if (choices[index]?.desiertoToll) return showDesiertoToll(book, index);
  const check = choices[index]?.check;
  const next = departing.endurance ? advance(book, departing, index) : departing;
  const adganaRoll = departing !== run ? { value: departing.adgana.roll, sides: 10 } : null;
  await applyTurn(next, { dice: check && next !== departing ? { value: next.last.roll, sides: check.sides } : adganaRoll });
}

function encounterTable(data) {
  if (!combatTables.has(data)) {
    combatTables.set(data, undefined);
    combatTable(data).then(table => {
      combatTables.set(data, table);
      if (active === data && !changing && main.querySelector('[data-scene]')?.dataset.scene === run.scene &&
          combatEncounter(data.book, run)) renderReader();
    });
  }
  return combatTables.get(data);
}

function performCombatRound(encounter, escapeIndex = null, surge = false) {
  if (changing || !active) return;
  const table = combatTables.get(active);
  if (!table) return;
  const round = resolveBookCombat(run, encounter, table, { escape: escapeIndex != null, surge });
  if (round === run) return;
  if (!round.endurance && round.bookCombat === run.bookCombat) return applyTurn(round);
  const { value, received, venomRoll } = round.bookCombat.last;
  let next = round;
  const forced = combatDestination(round, encounter, escapeIndex != null);
  if (escapeIndex != null && round.endurance > 0 && !forced) {
    next = advance(active.book, round, escapeIndex);
    next.last = { ...next.last, roll: value, combatEffect: received ? 'damage' : 'dodge' };
  } else {
    if (forced) {
      const destination = sceneForRun(active.book, round).choices.findIndex(choice => choice.to === forced);
      next = advance(active.book, round, destination);
      if (next !== round) next.last = { ...next.last, roll: value, ...(received && !encounter.contestLoss ? { combatEffect: 'damage' } : {}) };
    }
  }
  const dice = [{ value, sides: 10 }];
  if (venomRoll != null) dice.push({ value: venomRoll, sides: 10 });
  if (round.adgana?.turn === run.turn && round.adgana.roll != null && run.adgana?.roll == null) {
    dice.push({ value: round.adgana.roll, sides: 10 });
  }
  return applyTurn(next, { dice: dice.length === 1 ? dice[0] : dice });
}

function outOfEndurance() {
  return run.endurance === 0;
}

function attemptScriptedRoll(bonus) {
  if (changing || !active) return;
  const result = resolveScriptedRoll(active.book, run, bonus);
  if (result) return applyTurn(result.run, { dice: result.dice ?? (result.raw == null ? null : { value: result.raw, sides: 10 }) });
}

function chance(rule) {
  if (changing || !active) return;
  const trial = sceneTrial(active.book, run.scene);
  if (trial) return rollSceneTrial(trial);
  const next = rollTable(active.book, run, rule);
  if (next === run) return;
  return applyTurn(next, { dice: { value: next.tableRoll ?? next.last.roll, sides: 10 } });
}

function rollSceneTrial(trial) {
  if (changing || !active) return;
  const next = resolveSceneTrial(trial, run);
  if (next !== run) return applyTurn(next, { dice: { value: next.tableRoll, sides: 10 } });
}

async function claimFind(id) {
  if (changing || !active) return;
  const next = collectFind(active.book, run, id);
  if (next === run) return;
  await applyTurn(next);
  if (run === next) notify('Hallazgo añadido a la ficha.');
}

async function resolveMeal(id) {
  if (changing || !active) return;
  const next = takeMeal(active.book, run, id);
  if (next === run) return;
  const lost = run.endurance - next.endurance;
  await applyTurn(next);
  if (run === next) notify(id === 'skip' ? `Resistencia perdida al seguir sin comer: ${lost}.` : 'Comida registrada.');
}

async function showDice({ value, values = [value], sides }) {
  const faces = values.map(() => element('span', { class: 'dice-face' }));
  const overlay = element('div', { class: 'dice-overlay', 'aria-hidden': 'true' },
    values.length === 1 ? faces[0] : element('div', { class: 'dice-pair' }, faces),
    element('span', { class: 'dice-label' }, `${values.length === 1 ? '' : values.length}D${sides}`));
  document.body.append(overlay);
  if (audioEnabled && settings.volume.efectos) playEffect('media/event-dice.wav', settings.volume.efectos * 0.55).catch(() => {});
  try {
    await new Promise(resolve => setTimeout(resolve, 560));
    if (!overlay.isConnected) return;
    overlay.classList.add('dice-landed');
    faces.forEach((face, index) => { face.textContent = values[index]; });
    await new Promise(resolve => setTimeout(resolve, 230));
  } finally { overlay.remove(); }
}

async function applyTurn(next, { focusDialogue = false, dice = null } = {}) {
  if (next === run) return;
  changing = true;
  main.inert = true;
  const revision = viewRevision;
  for (const option of main.querySelectorAll('.choice')) option.disabled = true;
  try {
    await commit(next);
    if (revision !== viewRevision) return;
    if (dice && settings.diceAnimation && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (const roll of Array.isArray(dice) ? dice : [dice]) {
        await showDice(roll);
        if (revision !== viewRevision) return;
      }
    }
    if (revision !== viewRevision) return;
    if (next.turn !== run.turn || focusDialogue) stopNarration();
    const changes = run.phase === 'story' || !run.phase ? inventoryChanges(run, next) : [];
    if (changes.length) inventoryNotice = { turn: next.turn, changes };
    else if (next.turn !== run.turn) inventoryNotice = undefined;
    run = next;
    main.inert = false;
    renderReader(!focusDialogue);
    if (focusDialogue) main.querySelector('.chat-continue, .reader-next button')?.focus();
    changing = false;
    updateAudio();
  } catch (error) { report(error); if (revision === viewRevision) renderReader(); }
  finally { changing = false; main.inert = false; }
}

const swampArt = [null, 'lodazal', 'hundimiento', 'fin'];

function readerVariant(book, run, outcome) {
  if (book.id === 'ls-3' && run.scene === '22' && run.last?.from === '185') return 'retirada';
  if (book.id === 'ls-3' && run.scene === '94' && !run.endurance) return 'fatal';
  if (book.id === 'ls-3' && run.scene === '170' && run.dialogueStep > 0) return 'reveal';
  if (book.id === 'ls-3' && run.scene === '223' && (run.sledDepartureTurn === run.turn || run.dialogueStep > 0)) return 'exploradores';
  if (book.id === 'ls-3' && run.scene === '228' && run.dialogueStep > 0) return 'guardias';
  if (book.id === 'ls-3' && run.scene === '251' && run.dialogueStep >= 2) return 'venda';
  if (book.id === 'ls-3' && run.scene === '259' && run.dialogueStep > 0) return 'acecho';
  if (book.id === 'ls-3' && run.scene === '252' && run.dialogueStep >= 4) return 'traslado';
  if (kalteDeflectsAltar(book, run)) return 'desvio';
  if (book.id === 'ls-3' && run.scene === '350' && run.dialogueStep >= 2) return 'daziarn';
  if (book.id === 'ls-3' && run.scene === '296' && run.endurance > 0 && run.bookCombat?.turn === run.turn &&
      run.bookCombat.scene === run.scene && run.bookCombat.round === 3 && run.bookCombat.enemyEndurance === 0) return 'collapse';
  if (book.id === 'ls-3' && run.scene === '88' && run.bookCombat?.turn === run.turn &&
      run.bookCombat.scene === run.scene && run.bookCombat.last.venomRoll != null) {
    return run.bookCombat.last.venomRoll === 9 ? 'fatal' : 'protected';
  }
  return outcome?.id ?? (book.id === 'ls-1' ? swampArt[swampPhase(run)] : null) ??
    portholesOffer(book, run)?.last?.result ?? (torchLit(run) ? 'antorcha' : null);
}

function updateAudio() {
  if (!active) return;
  if (!audioEnabled || (run.phase && run.phase !== 'story')) { stopAudio(); return; }
  const revision = viewRevision;
  const currentTurn = run.turn;
  const scene = sceneForRun(active.book, run);
  const profile = scenePresentation(active.book.id, scene, run.last?.automatic ? run.last.label : '', run.last?.combatEffect);
  const outcome = trialOutcome(sceneTrial(active.book, run.scene), run);
  const variant = readerVariant(active.book, run, outcome);
  const production = sceneProduction(active.book.id, run.scene, variant);
  const authored = scene.audio ?? [];
  const step = run.dialogueStep ?? 0;
  const spoken = readingContent(scene, active.book.mode === 'manual').lines[step];
  const voiceSource = spoken ? resolveMedia(spoken.audio) ?? production?.dialogue?.[step]?.voice : null;
  const voice = voiceSource ? [{ src: voiceSource, category: 'voces', frequency: 'entrada', key: `dialogue-${step}` }] : [];
  const layers = production?.quiet ? [] : [[production?.ambient, profile.ambient, 'ambiente'], [production?.music, profile.music, 'musica']]
    .flatMap(([preferred, fallback, category]) => {
      const src = preferred ?? fallback;
      if (!src || authored.some(clip => clip.category === category)) return [];
      const fallbackSource = preferred ? fallback : null;
      return [category === 'musica' && production?.musicOnce ?
        { src, category, frequency: 'entrada', key: 'fin-musica', fallback: fallbackSource } :
        { src, category, loop: true, fallback: fallbackSource }];
    });
  if (!production?.quiet && (active.book.mode === 'manual' || run.last?.combatEffect) &&
      !authored.some(clip => clip.category === 'efectos')) {
    const previousCombat = run.last?.combatEffect;
    const pendingMeal = production?.effectAfterMeal && mealOptions(active.book, run).length;
    const pendingSpeech = step < (production?.effectAfterDialogue ?? 0);
    const effect = pendingMeal || pendingSpeech ? null : production?.effect;
    const primary = previousCombat || !production ? profile.effect : effect;
    const portholesRound = portholesOffer(active.book, run)?.last?.round;
    if (primary) layers.push({ src: primary, category: 'efectos', frequency: 'entrada',
      ...(previousCombat ? { key: `transition-combat-${previousCombat}` } :
        variant ? { key: portholesRound ? `portholes-${portholesRound}` :
        active.book.id === 'ls-3' && run.scene === '88' ? `${primary}-${run.bookCombat.round}` : primary } : {}),
      fallback: primary !== profile.effect ? profile.effect : null });
    if (previousCombat && effect && effect !== primary) {
      layers.push({ src: effect, category: 'efectos', frequency: 'entrada',
        key: `scene-after-combat-${effect}`, delay: 550, strength: .65 });
    }
    if (wheelOffer(active.book, run)?.last && production?.effect) {
      layers.push({ src: production.effect, category: 'efectos', frequency: 'entrada', key: `rueda-${run.wheel.spins ?? 1}` });
    }
    if (!production && profile.secondary) layers.push({ src: profile.secondary, category: 'efectos', frequency: 'entrada', key: 'context-secondary', delay: 1550, strength: 0.5 });
    const fight = run.bookCombat?.turn === run.turn && run.bookCombat.scene === run.scene ? run.bookCombat : null;
    if (fight?.contestEndurance != null) {
      const src = production?.effect;
      if (src && run.archeryBow?.turn !== run.turn) layers.push({ src, category: 'efectos', frequency: 'entrada', key: `pulso-${fight.round}` });
    } else if (fight) {
      const cues = [fight.last.dealt ? 'hit' : null, fight.last.received ? 'damage' : 'dodge'].filter(Boolean);
      for (const [index, cue] of cues.entries()) {
        layers.push({ src: combatAsset(cue), category: 'efectos', frequency: 'entrada',
          key: `combat-${fight.round}-${cue}`, delay: index * 400 });
      }
    }
  }
  const audioScene = { ...scene, audio: [...authored, ...layers, ...voice] };
  playScene({ scene: audioScene, run, settings, resolveMedia: path =>
    path === voiceSource || layers.some(clip => clip.src === path || clip.fallback === path) ? path : resolveMedia(path),
    onBlocked: () => {
      audioEnabled = false;
      stopAudio();
      renderReader();
      notify('Toca Activar sonido para escuchar esta escena.');
    },
    onHeard: async key => {
      if (revision !== viewRevision || currentTurn !== run.turn || changing) return;
      run = { ...run, heard: [...new Set([...run.heard, key])] };
      try { await commit(run); } catch (error) { report(error); }
    } });
}

function readAloud(text, speaker) {
  if (!narrate({ text, speaker }, settings.volume.voces, () => notify('La voz del dispositivo se interrumpió.'))) {
    notify('Para escuchar se necesita una voz local en español.');
  }
}

function showConversation(indices, lines, scene, step) {
  const visible = indices.filter(index => index <= step);
  if (!visible.length) return null;
  const production = sceneProduction(active.book.id, run.scene);
  const messages = visible.map(index => {
    const line = lines[index];
    const dialogue = production?.dialogue?.[index];
    const speaker = line.speaker === 'Interlocutor' ? dialogue?.speaker ?? line.speaker : line.speaker;
    const spoken = readingParagraph(line.text);
    const portrait = resolveMedia(line.image ?? scene.character) ?? dialogue?.portrait;
    const playVoice = audio => {
      if (!settings.volume.voces) return notify('Sube el volumen de Voces en Ajustes.');
      stopNarration();
      unlockAudio();
      playEffect(audio, settings.volume.voces, { voice: true }).catch(report);
    };
    return element('li', { class: `chat-message${line.side === 'right' ? ' chat-right' : ''}` },
      portrait ? cover(portrait, { class: 'chat-avatar' }) : element('span', { class: 'chat-avatar chat-avatar-generic', 'aria-hidden': 'true' }),
      element('div', { class: 'chat-bubble' }, element('strong', {}, speaker), element('p', {}, spoken),
        button('Escuchar mensaje', () => {
          const audio = resolveMedia(line.audio);
          if (audio) playVoice(audio);
          else readAloud([spoken], speaker);
        }, 'quiet chat-listen'),
        dialogue?.voice ? button('Escuchar dramatización', () => playVoice(dialogue.voice), 'quiet chat-listen') : null));
  });
  return element('section', { class: 'conversation', 'aria-label': 'Conversación' },
    element('ol', { class: 'chat-messages', 'aria-live': 'polite' }, messages),
    indices.includes(step) ? button('Continuar', () => {
      if (!changing) applyTurn(advanceDialogue(active.book, run), { focusDialogue: true });
    }, 'primary chat-continue') : null);
}

function huidaInitialSheet(next, equipment) {
  const startingItemRoll = next.startingItemRoll ?? Math.floor(Math.random() * 10);
  const sheet = startingSheet(equipment, [], undefined, startingItemRoll);
  return { ...next, ...sheet, startingItemRoll, initialEndurance: sheet.endurance };
}

function preparationText(section, randomGear) {
  if (!randomGear) return section.text;
  if (section.key === 'equipmnt') return section.text.filter(text =>
    !/^(?:\d\s*=|Tambi[eé]n encuentras uno de los siguientes objetos|Para descubrir cu[aá]l de ellos encuentras|Colgada del cintur[oó]n llevas una bolsa)/iu.test(text));
  if (section.key !== 'gamerulz') return section.text;
  return section.text.flatMap(text => {
    if (/^Durante tu instrucci[oó]n.*con los ojos cerrados/iu.test(text)) {
      return ['Al comenzar, la app calcula tu destreza de combate y tu resistencia y las registra en la ficha.'];
    }
    if (/^El primer n[uú]mero que obtengas de este modo/iu.test(text)) {
      return ['En combate, tu destreza se compara con la de tu rival.'];
    }
    return /^El segundo n[uú]mero que elegir[aá]s/iu.test(text) ? [] : [text];
  });
}

function renderPreparation(focus) {
  const { book } = active;
  const guide = characterGuide(book);
  const equipment = startingEquipment(book, guide);
  const isHuida = book.id === 'ls-1';
  const catalogBook = catalog.some(item => item.id === book.id);
  const discoveredItem = isHuida && equipment.options.find(item => item.die === run.startingItemRoll);
  const preparationReference = guide.reference.filter(section => !isHuida || section.key !== 'discplnz');
  const firstRun = progress.get('ls-1');
  const secondRun = progress.get('ls-2');
  const kaiVolume = book.mode === 'manual' && Number(book.id.match(/^ls-([2-5])$/u)?.[1]);
  const earlierKai = kaiVolume === 5 ? [4, 3, 2, 1] : kaiVolume ? [kaiVolume - 1] : [];
  const finishedKai = earlierKai.find(number => {
    const id = 'ls-' + number;
    const earlier = progress.get(id);
    const previousBook = findBook(id)?.book;
    return earlier?.scene === '350' && earlier.endurance > 0 &&
      (!previousBook || completedVolume(previousBook, earlier.scene) === 'ls-' + (number + 1));
  });
  const previousId = finishedKai ? 'ls-' + finishedKai : null;
  const previousRun = previousId ? progress.get(previousId) : null;
  const finishedPrevious = Boolean(previousRun);
  const learned = finishedPrevious ? guide.names.filter(name => previousRun.disciplines?.some(previous =>
    previous.trim().localeCompare(name, 'es', { sensitivity: 'base' }) === 0)) : [];
  const campaign = guide.count === 5 && learned.length >= guide.count && learned.length === previousRun.disciplines.length ?
    element('input', { type: 'checkbox', name: 'keepDisciplines' }) : null;
  const campaignCount = Math.min(guide.names.length, learned.length + 1);
  const previousStar = book.id === 'ls-2' && firstRun?.scene === '350' && firstRun.endurance > 0 ? firstRun.inventory?.find(item =>
    /^(?:colgante|medall[oó]n) de la estrella de cristal$/iu.test(item.trim())) : null;
  const previousSword = book.id === 'ls-3' && secondRun?.scene === '350' && secondRun.endurance > 0 ? secondRun.inventory?.find(item =>
    /^(?:sommerswerd|espada del sol|espada de sommer)$/iu.test(item.trim())) : null;
  const magnakaiPreviousId = { 'ls-8': 'ls-7', 'ls-9': 'ls-8', 'ls-12': 'ls-11' }[book.id];
  const prior = magnakaiPreviousId ? progress.get(magnakaiPreviousId) : null;
  const priorBook = magnakaiPreviousId ? findBook(magnakaiPreviousId)?.book : null;
  const previousDisciplines = guide.names.filter(name => prior?.disciplines?.some(item =>
    name.localeCompare(item, 'es', { sensitivity: 'base' }) === 0));
  const completed = prior && (priorBook ? completedVolume(priorBook, prior.scene) :
    prior.magnakaiSequel ?? (prior.scene === '350' ? book.id : null));
  const previous = equipment && prior?.endurance > 0 && Number.isSafeInteger(prior.combatSkill) &&
    completed === book.id && previousDisciplines.length >= 3 &&
    (book.id === 'ls-12' || previousDisciplines.length < guide.names.length) ? prior : null;
  const inheritedMasteries = previous?.magnakaiMasteries ?? [];
  const continuingLimit = Math.min(guide.names.length, previousDisciplines.length + 1);
  const continuingWeaponLimit = book.id === 'ls-12' ?
    Math.min(magnakaiWeapons.length, Math.max(continuingLimit, inheritedMasteries.length + 1)) : continuingLimit;
  const desiertoPrevious = kaiVolume === 5 && campaign ? previousRun : null;
  const carrySource = previous ?? desiertoPrevious;
  const carryItems = carrySource ? magnakaiCarryItems(carrySource, !desiertoPrevious) : [];
  const continuing = previous ? element('input', { type: 'checkbox', name: 'continueMagnakai' }) : null;
  const carriedField = carryItems.length ? element('fieldset', { hidden: true, disabled: true },
    element('legend', {}, 'Equipo de la aventura anterior'),
    element('div', { class: 'discipline-options' }, carryItems.map(({ item, index }) =>
      element('label', { class: 'checkbox-field' },
        element('input', { type: 'checkbox', name: 'carryItem', value: index, checked: true }), item)))) : null;
  const intro = run.phase === 'intro';
  const title = element('h1', { tabindex: '-1' }, intro ? 'Introducción' : 'Prepara tu personaje');
  const paragraphs = isHuida ? illustrateHuidaIntro(guide.intro) : guide.intro.map(text => ({ text }));
  const story = element('div', { class: 'story-text intro-story' }, paragraphs.flatMap(({ text, image, alt }) => [
    image ? cover(image, { class: 'intro-art', alt, loading: image.endsWith('/montana.jpg') ? 'eager' : 'lazy', width: 1440, height: 960 }) : null,
    element('p', {}, readingParagraph(text))
  ]));
  const submit = element('button', { class: 'primary', disabled: isHuida && run.disciplines?.length !== guide.count }, 'Comenzar aventura');
  const disciplineCount = guide.count ? element('p', { 'aria-live': 'polite' }, `0 de ${guide.count} seleccionadas`) : null;
  const disciplineHelp = guide.count ? element('p', {}, 'Elige ' + guide.count + ' disciplinas.') : null;
  const masteryHelp = element('p', {}, 'Elige las tres armas que dominas.');
  const masteryField = guide.names.some(name => hasMagnakaiMastery([name])) ? element('fieldset', { hidden: true, disabled: true },
    element('legend', {}, 'Maestría en el manejo de armas'),
    masteryHelp,
    element('div', { class: 'discipline-options' }, magnakaiWeapons.map(weapon =>
      element('label', { class: 'checkbox-field' }, element('input', { type: 'checkbox', name: 'magnakaiWeapon', value: weapon }), weapon)))) : null;
  const number = (name, label, initial) => element('label', { class: 'field' }, label,
    element('input', { type: 'number', name, min: 0, required: true, value: initial, inputmode: 'numeric' }));
  const setupRollHelp = 'Al comenzar, la app tira para calcular tu destreza de combate, resistencia y oro. Puedes consultar el resultado en tu ficha.';
  const rollHelp = element('p', {}, setupRollHelp);
  const form = element('form', { class: 'character-setup', onchange: event => {
    const carry = Boolean(continuing?.checked);
    const form = event.currentTarget;
    const boxes = [...form.querySelectorAll('input[name="discipline"]')];
    const keepKai = Boolean(campaign?.checked);
    const inherited = carry ? previousDisciplines : keepKai ? learned : [];
    const limit = carry ? continuingLimit : keepKai ? campaignCount : guide.count;
    const weaponLimit = carry ? continuingWeaponLimit : 3;
    if (continuing === event.target || campaign === event.target) {
      for (const box of boxes) box.checked = inherited.includes(box.value);
      const keepsEquipment = carry || Boolean(keepKai && desiertoPrevious);
      if (carriedField) carriedField.hidden = carriedField.disabled = !keepsEquipment;
      if (desiertoPrevious) rollHelp.textContent = keepKai ?
        'Conservas la destreza y resistencia registradas. La tirada de provisiones se suma al oro anterior, hasta 50 coronas.' : setupRollHelp;
      if (masteryField) for (const box of masteryField.querySelectorAll('input')) box.checked = carry && inheritedMasteries.includes(box.value);
    }
    const selected = boxes.filter(box => box.checked);
    if (disciplineCount) {
      disciplineHelp.textContent = inherited.length ? (limit > inherited.length ?
        'Añade una disciplina a las que ya dominas.' : 'Ya dominas todas las disciplinas del Kai.') : 'Elige ' + guide.count + ' disciplinas.';
      disciplineCount.textContent = selected.length + ' de ' + limit + ' seleccionadas';
      for (const box of boxes) box.disabled = inherited.includes(box.value) || (!box.checked && selected.length >= limit);
    }
    if (isHuida) {
      submit.disabled = selected.length !== limit;
      if (event.target.name === 'discipline') {
        run = { ...run, disciplines: selected.map(box => box.value) };
        commit(run).catch(report);
      }
    }
    if (masteryField) {
      masteryField.hidden = masteryField.disabled = !hasMagnakaiMastery(selected.map(box => box.value));
      const weapons = [...masteryField.querySelectorAll('input')];
      const count = weapons.filter(box => box.checked).length;
      masteryHelp.textContent = carry ? 'Completa la lista con ' + weaponLimit + ' armas dominadas.' : 'Elige las tres armas que dominas.';
      for (const box of weapons) box.disabled = carry && inheritedMasteries.includes(box.value) || !box.checked && count >= weaponLimit;
    }
  }, onsubmit: event => {
    event.preventDefault();
    if (changing) return;
    const values = new FormData(event.currentTarget);
    const carry = Boolean(continuing?.checked);
    const keepKai = Boolean(campaign?.checked);
    const inherited = carry ? previousDisciplines : keepKai ? learned : [];
    const limit = carry ? continuingLimit : keepKai ? campaignCount : guide.count;
    const weaponLimit = carry ? continuingWeaponLimit : 3;
    const disciplines = guide.names.length ? [...values.getAll('discipline'), ...inherited] :
      String(values.get('discipline')).split(',');
    const selected = [...new Set(disciplines.map(item => item.trim()).filter(Boolean))];
    if (limit && selected.length !== limit) return notify(carry || keepKai ? `Completa la selección de ${limit} disciplinas.` :
      `Elige ${limit} disciplinas para iniciar la partida.`);
    const masteries = hasMagnakaiMastery(selected) ? [...new Set([...values.getAll('magnakaiWeapon'), ...(carry ? inheritedMasteries : [])])] : [];
    if (masteryField && hasMagnakaiMastery(selected) && masteries.length !== weaponLimit) return notify('Elige las armas que dominas.');
    const kaiCarry = keepKai ? desiertoPrevious : null;
    const carried = carry || kaiCarry ? values.getAll('carryItem').map(index => carrySource.inventory[Number(index)]) : [];
    const gear = equipment ? values.getAll('gear').map(index => equipment.options[Number(index)]) : [];
    if (equipment && !equipment.randomItem && (gear.length > equipment.limit || (!equipment.optional && gear.length !== equipment.limit))) {
      return notify(equipment.optional ? `Puedes elegir hasta ${equipment.limit} objetos.` : `Elige ${equipment.limit} objetos.`);
    }
    const carrySword = previousSword && values.has('keepSunSword') ? previousSword : null;
    const carriedWeapons = carried.filter(kaiCarry ? isDesiertoWeapon : item =>
      isWeapon(item) || /^(?:sommerswerd|espada (?:de sommer|del sol))$/iu.test(item.trim()));
    if (gear.filter(item => item.weapon && !carriedWeapons.includes(item.label)).length + carriedWeapons.length + Number(Boolean(carrySword)) > 2) return notify('Puedes llevar hasta dos armas.');
    const sheet = isHuida ? { combatSkill: run.combatSkill, endurance: run.initialEndurance, gold: run.gold, inventory: run.inventory } :
      equipment ? startingSheet(equipment, gear, undefined, run.startingItemRoll, kaiCarry) : {
      combatSkill: Number(values.get('combatSkill')), endurance: Number(values.get('endurance')), gold: Number(values.get('gold')),
      inventory: [...new Set(String(values.get('inventory')).split(',').map(item => item.trim()).filter(Boolean))] };
    if (changing) return;
    const inheritedWeapon = keepKai && learned.some(name => /^dominio en el manejo de armas$/iu.test(name)) ? previousRun.weaponMastery : null;
    const mastery = inheritedWeapon ? null : startingWeapon(book, selected);
    const extras = [...(kaiCarry ? carried : []), previousStar && values.has('keepStar') ? previousStar : null, carrySword].filter(Boolean);
    const inventory = extras.length ? [...new Set([...sheet.inventory, ...extras])] : sheet.inventory;
    const bonuses = masteryField ? magnakaiBonuses(selected) : { combatSkill: 0, endurance: 0 };
    const endurance = sheet.endurance + bonuses.endurance;
    const initial = carry ? continuingMagnakaiSheet(book, previous, sheet, selected, carried,
      gear.reduce((total, item) => total + (carried.includes(item.label) ? 0 : item.endurance), 0)) :
      { ...sheet, inventory, combatSkill: sheet.combatSkill + bonuses.combatSkill, endurance, initialEndurance: endurance };
    if (kaiCarry && backpackSlots(initial.inventory) > 8) return notify('Puedes llevar hasta ocho objetos en la mochila.');
    if (carry && (backpackSlots(initial.inventory) > 8 || specialObjects(initial.inventory).reduce((count, item) => count + item.count, 0) >
        (book.id === 'ls-8' && !initial.inventory.includes('Pase') ? 11 : 12))) {
      return notify('Ajusta el equipo para respetar el espacio de la mochila y los objetos especiales.');
    }
    const next = applySceneEntry(book, { ...run, ...initial, phase: 'story', disciplines: selected, weaponMastery: inheritedWeapon ?? mastery?.weapon ?? null,
      ...(masteries.length ? { magnakaiMasteries: masteries } : {}),
      ...(kaiCarry && previousId === 'ls-4' && (kaiCarry.abismoFoughtElix ||
        (kaiCarry.bookCombat?.scene === '308' && kaiCarry.bookCombat.round > 0)) ? { desiertoFoughtElix: true } : {}),
      ...(book.id === 'ls-3' && firstRun?.visitedCemetery ? { visitedCemetery: true } : {}),
      ...(book.id === 'ls-3' && secondRun?.visitedRagadorn ? { visitedRagadorn: true } : {}),
      ...(book.id === 'ls-6' && visitedInvasionRoadCabin(progress.get('ls-4')) ? { visitedInvasionRoadCabin: true } : {}) });
    if (validRun(book, next)) applyTurn(next, { dice: mastery ? { value: mastery.value, sides: 10 } : null })
      .then(() => { if (mastery && run === next) notify(`Arma que dominas: ${mastery.weapon}.`); });
  } },
  isHuida ? element('section', { class: 'entry-sheet', 'aria-label': 'Ficha inicial' },
    element('dl', { class: 'entry-stats' }, [
      ['Destreza de combate', run.combatSkill], ['Resistencia', run.initialEndurance], ['Oro', run.gold]
    ].map(([label, value]) => element('div', {}, element('dt', {}, label), element('dd', {}, value == null ? '' : String(value))))),
    element('p', { class: 'entry-inventory' }, element('strong', {}, 'Equipo inicial'), ' ', run.inventory.join(', ')),
    discoveredItem ? element('p', { class: 'entry-draw', 'data-starting-item': '' }, 'Hallazgo inicial · ' + discoveredItem.label) : null) : null,
  campaign ? element('label', { class: 'checkbox-field' }, campaign, desiertoPrevious ?
    'Continuar desde ' + catalog.find(slot => slot.id === previousId).title : 'Conservar las disciplinas de la aventura anterior') : null,
  continuing ? element('label', { class: 'checkbox-field' }, continuing, 'Continuar desde ' + catalog.find(slot => slot.id === magnakaiPreviousId).title) : null,
  element('fieldset', {}, element('legend', {}, 'Disciplinas'), disciplineHelp, disciplineCount,
    guide.names.length ? element('div', { class: 'discipline-options discipline-checklist' }, guide.names.map(name =>
      element('div', { class: 'discipline-card' },
        element('label', { class: 'checkbox-field' },
          element('input', { type: 'checkbox', name: 'discipline', value: name, 'aria-label': name,
            checked: isHuida && run.disciplines?.includes(name) }),
          element('span', {}, element('strong', {}, name),
            disciplineDescription(name) ? element('small', {}, disciplineDescription(name)) : null)),
        guide.details[name]?.length ? element('details', {},
          element('summary', {}, 'Descripción del libro'),
          guide.details[name].map(text => element('p', {}, text))) : null))) :
      element('label', { class: 'field' }, 'Disciplinas separadas por comas', element('input', { name: 'discipline', maxlength: 2000 }))),
  masteryField,
  carriedField,
  isHuida ? null : equipment ? element('fieldset', {}, element('legend', {}, 'Equipo inicial'),
    equipment.included.length ? element('p', {}, `Recibes ${equipment.included.join(', ')}.`) : null,
    previousStar ? element('label', { class: 'checkbox-field' }, element('input', { type: 'checkbox', name: 'keepStar' }),
      'Llevar la Estrella de Cristal que conseguiste en Huida de la Oscuridad') : null,
    previousSword ? element('label', { class: 'checkbox-field' }, element('input', { type: 'checkbox', name: 'keepSunSword' }),
      'Llevar la Espada del Sol que conseguiste en Fuego sobre el Agua') : null,
    element('div', {},
      element('p', {}, `Elige ${equipment.optional ? 'hasta ' : ''}${equipment.limit} objetos. Puedes llevar hasta dos armas.`),
      element('div', { class: 'discipline-options' }, equipment.options.map((item, index) =>
        element('label', { class: 'checkbox-field' }, element('input', { type: 'checkbox', name: 'gear', value: index }),
          `${item.label}${item.weapon ? ' · arma' : ''}${item.endurance ? ` · +${item.endurance} resistencia` : ''}`)))),
    rollHelp) :
  element('fieldset', {}, element('legend', {}, 'Ficha inicial'),
    element('p', {}, 'Consulta las reglas y el equipo de tu edición para anotar los valores iniciales.'),
    element('div', { class: 'stats' }, number('combatSkill', 'Destreza de combate', run.combatSkill ?? ''),
      number('endurance', 'Resistencia', ''), number('gold', 'Oro', run.gold)),
    element('label', { class: 'field' }, 'Equipo separado por comas', element('input', { name: 'inventory', maxlength: 3000 }))),
  preparationReference.length ? element('div', { class: 'setup-reference' }, preparationReference.map(section =>
    element('details', { class: 'reference-section' }, element('summary', {}, section.title),
      preparationText(section, equipment?.randomItem).map(readingParagraph).filter(Boolean).map(text => element('p', {}, text))))) : null,
  element('div', { class: isHuida ? 'actions begin-adventure' : 'actions' }, submit));
  const missingEquipment = !intro && catalogBook && !equipment;
  if (isHuida && !intro) form.dispatchEvent(new Event('change'));
  main.replaceChildren(element('div', { class: 'reader-layout preparation-layout' },
    element('div', { class: 'reader-top' }, button('Inicio', () => renderLibrary(), 'quiet'),
      button('Guía', () => showReference(), 'quiet')),
    element('article', { class: 'reading' }, element('p', { class: 'eyebrow' }, book.title), title,
      intro ? story : missingEquipment ? element('p', {}, 'Conéctate a internet y vuelve a abrir el libro para actualizar sus datos de preparación.') : form,
      intro ? button('Preparar personaje', () => {
        if (changing) return;
        const next = { ...run, phase: 'setup' };
        applyTurn(isHuida ? huidaInitialSheet(next, equipment) : next);
      }, 'primary begin-setup') : null)));
  if (focus) { window.scrollTo(0, 0); title.focus({ preventScroll: true }); }
}

function renderWheel(book, wheel) {
  const result = wheel.last;
  const outcome = result?.multiplier ? (result.delta ? `Ganas ${result.delta} coronas.` : 'Acertaste con la bolsa llena.') :
    result?.useToken ? 'Pierdes la ficha de plata.' :
    result ? `Pierdes ${-result.delta} ${result.delta === -1 ? 'corona' : 'coronas'}.` : '';
  const form = wheel.remaining > 0 && (wheel.token || run.gold > 0) ? element('form', {
    class: 'actions', onsubmit: event => {
      event.preventDefault();
      if (changing) return;
      const data = new FormData(event.currentTarget);
      const token = event.submitter?.value === 'token';
      const rawNumber = data.get('wheelNumber');
      if (rawNumber === '') return notify('Elige un número del 0 al 9.');
      const next = spinWheel(book, run, Number(rawNumber), token ? 1 : Number(data.get('wheelStake')), token);
      if (next !== run) applyTurn(next, { dice: { value: next.tableRoll, sides: 10 } });
    }
  }, element('label', { class: 'field' }, 'Tu número',
    element('input', { type: 'number', name: 'wheelNumber', value: result?.number ?? 0, min: 0, max: 9, required: true, inputmode: 'numeric' })),
  run.gold > 0 ? element('label', { class: 'field' }, 'Coronas para apostar',
    element('input', { type: 'number', name: 'wheelStake', value: 1, min: 1, max: run.gold, required: true, inputmode: 'numeric' })) : null,
  run.gold > 0 ? element('button', { class: 'primary', type: 'submit', value: 'gold' }, 'Apostar coronas') : null,
  wheel.token ? element('button', { class: 'secondary', type: 'submit', value: 'token', formnovalidate: true }, 'Jugar la ficha de plata') : null) : null;
  return element('section', { class: 'reader-next', 'aria-label': 'Rueda de carro' },
    form ? element('p', {}, 'Acertar paga 8 coronas por cada una apostada. Un número vecino paga 5. El 9 y el 0 son vecinos.') : null,
    element('p', {}, `Llevas ${run.gold} coronas. Puedes ganar hasta ${wheel.remaining} más en la rueda.`),
    result ? element('p', { role: 'status' }, `Elegiste ${result.number}. La bola cae en el ${result.value}. ${outcome}`) : null, form);
}

function renderPortholes(book, offer) {
  const { last, canPlay } = offer;
  const names = ['Sprogg', 'El otro marinero', 'Tú'];
  const result = last && (last.result === 'won' ? `Ganas ${last.delta} coronas.` :
    last.result === 'lost' ? 'Pierdes 3 coronas.' : 'Empate. Recuperas la apuesta.');
  return element('section', { class: 'reader-next', role: 'group', 'aria-label': 'Portholes' },
    element('p', {}, `Llevas ${run.gold} coronas.`),
    last ? element('div', { role: 'status' }, last.rolls.map(([a, b], index) =>
      element('p', {}, `${names[index]} · ${a} + ${b} = ${a + b}${last.instant === index ? ' · ¡Portholes!' : ''}`)),
      element('p', {}, result)) : null,
    canPlay ? button('Tirar dos dados · 3 coronas', () => {
      if (changing) return;
      const next = playPortholes(book, run);
      if (next !== run) applyTurn(next, { dice: { values: next.portholes.rolls[2], sides: 10 } });
    }, 'primary') : element('p', {}, 'Necesitas 3 coronas para otra jugada.'));
}

function renderReader(focus = false) {
  if (run.phase && run.phase !== 'story') return renderPreparation(focus);
  const { book } = active;
  const scene = sceneForRun(book, run);
  const route = book.mode === 'manual' ? routeStatus(scene) : null;
  const nextVolume = completedVolume(book, run.scene);
  const sequel = nextVolume ? catalog.find(item => item.id === nextVolume) : null;
  const encounter = combatEncounter(book, run);
  const table = encounter ? encounterTable(active) : null;
  const battle = table ? combatStatus(run, encounter) : null;
  const scripted = scriptedChance(book, run);
  const manualCombat = book.mode === 'manual' && table === null && !scripted && run.endurance > 0 &&
    printedCombatants(scene).length > 0;
  const registerRound = manualCombat ? button('Registrar ronda manual', showCombatRound, 'secondary') : null;
  const profile = scenePresentation(book.id, scene, run.last?.automatic ? run.last.label : '', run.last?.combatEffect);
  const trial = sceneTrial(book, run.scene);
  const outcome = trialOutcome(trial, run);
  const production = sceneProduction(book.id, run.scene, readerVariant(book, run, outcome));
  const artwork = resolveMedia(scene.image);
  const ownArt = production && !scene.image?.startsWith('personal/') ? production : null;
  const art = ownArt?.image ?? artwork ?? profile.image;
  const sceneTitle = route === 'ending' && !sequel ? 'Fin de la aventura' :
    scene.title && !/^secci[oó]n\s+\d+$/iu.test(scene.title) ? scene.title : book.title;
  const title = element('h1', { tabindex: '-1' }, sceneTitle);
  const composition = ownArt || artwork ? null : sceneComposition(book.id, run.scene, profile);
  const artClass = !ownArt && artwork && !book.original ? 'scene-art edition-art' : composition ? 'scene-art composed-art' : 'scene-art';
  const sceneArt = art ? element('div', { class: artClass }, cover(art, {
    fetchpriority: 'high', alt: ownArt?.description ?? '',
    onerror: ownArt && (artwork || profile.image) ? event => {
      const image = event.currentTarget;
      if (image.getAttribute('src') !== art) return;
      image.alt = '';
      image.src = artwork || profile.image;
    } : null
  })) : null;
  if (composition) {
    sceneArt.style.setProperty('--scene-wash', `url("${new URL(composition.wash, document.baseURI).href}")`);
    sceneArt.style.setProperty('--scene-position', `${composition.horizontal}% ${composition.vertical}%`);
    sceneArt.style.setProperty('--scene-hue', `${composition.hue}deg`);
    sceneArt.style.setProperty('--scene-strength', String(composition.strength));
  }
  const result = trial ? trialValue(run) : run.tableRoll ?? run.last?.roll;
  const success = trial ? outcome?.dodged : run.tableRoll == null ? run.last?.success : null;
  const qualifier = success == null ? '' : success ? 'Éxito · ' : 'Fallo · ';
  const compared = run.tableRoll == null ? run.last?.comparedRolls : null;
  const rollText = compared ? `Tiradas ${compared.raw}${compared.bonus ? ' + ' + compared.bonus : ''} y ${compared.second}` : `Tirada ${result}`;
  const last = result == null ? null : element('p', { class: `result${qualifier ? success ? ' success' : ' failure' : ''}`, role: 'status' }, qualifier + rollText);
  const wheel = wheelOffer(book, run);
  const portholes = portholesOffer(book, run);
  const puzzleSpec = readerPuzzle(book, run.scene, scene);
  const rule = book.mode === 'manual' && !trial && !scripted && !wheel && !portholes ? tableRule(scene) : null;
  const coinAction = scripted?.kind === 'coin-distraction' ?
    { label: 'Coronas que vas a lanzar', submit: 'Lanzar las coronas', empty: 'Seguir sin lanzar monedas', maximum: run.gold } :
    scripted?.kind === 'varetta-wager' ?
      { label: 'Coronas que vas a apostar', submit: 'Confirmar apuesta', maximum: scripted.maximum } :
      scripted?.kind === 'senores-pit-wager' ?
        { label: 'Kikas que vas a apostar', submit: 'Confirmar apuesta', minimum: 10, maximum: scripted.maximum } : null;
  const roll = coinAction ? null : scripted?.requiresCombatSkill && run.combatSkill == null ?
    (book.id === 'ls-5' ? button('Generar destreza inicial', recoverDesiertoCombatSkill, 'primary') : element('p', {}, 'La partida guardada carece de destreza inicial.')) : scripted ? scripted.buttons.map(({ label, bonus }) => button(label, () => attemptScriptedRoll(bonus), 'primary')) :
    trial && !outcome ? button(trial.label, () => rollSceneTrial(trial), 'primary') :
    rule ? button(rule.routes ? scene.rollAction ?? 'Tirar y continuar' : 'Tirar en la tabla de azar', () => chance(rule), 'primary') : null;
  const choiceList = readerChoices(scene.choices ?? [], run, characterGuide(book).names).filter(choice => {
    if (!choice.available || table === undefined ||
      (scripted && !scripted.directChoices?.includes(scene.choices[choice.index].to))) return false;
    if (puzzleSpec?.hideMiss && scene.choices[choice.index].to === puzzleSpec.miss) return false;
    if (!battle) return true;
    if (encounter.afterRoll && rule?.routes) return false;
    const destination = scene.choices[choice.index].to;
    return battle.won ? encounter.victories.includes(destination) :
      (battle.canEscape && combatEscapeDestinations(encounter).includes(destination)) ||
      (battle.canEscapeFreely && destination === encounter.freeEscape);
  }).map(({ index, label }) => button([
    element('span', {}, label), element('span', { 'aria-hidden': 'true' }, '›')
  ], () => choose(index), 'choice'));
  const { parts, lines } = readingContent(scene, book.mode === 'manual');
  const step = run.dialogueStep ?? 0;
  const visibleParts = visibleReadingParts(parts, step);
  const prose = visibleParts.flatMap(part => part.text == null ? [] : [readingParagraph(part.text)]).filter(Boolean);
  const finds = availableFinds(book, run);
  const remedies = junglaRemedyOptions(book, run);
  const templeRemedies = remedies.filter(option => option.temple);
  const antidotes = remedies.filter(option => option.antidote && !option.temple);
  const oede = desiertoOedeOptions(book, run);
  const gangrene = desiertoArmUnavailable(book, run);
  const armPenalty = desiertoArmPenalty(book, run);
  const desiertoInfection = book.id === 'ls-5' && run.desiertoInfectionTurn != null && run.endurance > 0;
  const curedDesierto = desiertoInfection ? drinkHealingPotion(book, run) : run;
  const extraWeapons = castilloWeaponChoices(book, run);
  const brokenWeapons = brokenWeaponOptions(book, run);
  const soakedPack = soakedPackOptions(book, run);
  const crushedPack = crushedKaltePackOptions(book, run);
  const maakenItems = maakenLossOptions(book, run);
  const quarlenItems = quarlenLossOptions(book, run);
  const desiertoItems = desiertoLossOptions(book, run);
  const recoveringDesiertoEquipment = run.scene === '14' && desiertoItems.length > 0;
  const torgarItems = torgarFallOptions(book, run);
  const tiempoItems = tiempoPackLossOptions(book, run);
  const lostSpecialItems = torgarItems.length ? torgarItems : tiempoItems;
  const junglaObject = junglaReward(book, run);
  const specialReward = junglaObject ?? calderoInvitation(book, run);
  const rewardName = junglaObject ? junglaRewardName(book, run) : 'Invitación';
  const rewardLabel = (rewardName === 'Anillo de Cristal Gris' ? 'el ' : 'la ') + rewardName;
  const claimSpecialReward = junglaObject ? acceptJunglaReward : acceptCalderoInvitation;
  const meal = mealOptions(book, run);
  const puzzle = puzzleSpec ? button('Resolver acertijo', () => showPuzzle(puzzleSpec), 'secondary') : null;
  const referenceArt = resolveMedia(scene.referenceArt ?? book.scenes[puzzleSpec?.imageScene]?.image);
  const recovered = battle?.won ? drinkCombatLaumspur(book, run, encounter) : run;
  const prepared = battle ? prepareCombatAlether(book, run, encounter) : run;
  const aletherFruit = book.id === 'ls-6' && aletherFruitCount(run.inventory) > 0;
  const aletherName = book.id === 'ls-6' ? (aletherFruit ? aletherFruitName : 'la Poción de Aléter') :
    book.id === 'ls-8' ? 'Aleter' : 'Alether';
  const adgana = battle ? prepareCombatAdgana(book, run, encounter) : run;
  const adganaBonus = (adgana.adgana?.doses ?? 0) === 1 ? 6 : 3;
  const adganaResult = run.adgana?.turn === run.turn ? run.adgana : null;
  const archery = battle ? encounter.archery : null;
  const combatPanel = battle ? element('div', { class: 'reader-next', role: 'group', 'aria-label': archery ? 'Concurso de tiro' : encounter.contestLoss ? 'Pulso' : 'Combate' },
    element('p', {}, battle.enemy ? `${battle.enemy.name} · ${archery ? 'Blancos' : 'Resistencia'} ${battle.enemyEndurance}` : 'Has vencido.'),
    element('p', {}, archery ? `Tus blancos: ${battle.kaiEndurance}` : encounter.contestLoss ? `Tu resistencia en el pulso: ${battle.kaiEndurance}` :
      encounter.armorExcluded ? `Tu resistencia sin armadura: ${battle.kaiEndurance}` : `Tu resistencia: ${run.endurance}`),
    archery?.bow ? element('p', {}, 'Arco en uso: ' + archery.bow) : null,
    archery && !archery.bow && !battle.round && archery.bows.length ? element('div', { class: 'actions' },
      archery.bows.map(item => button('Usar ' + item, () => {
        if (!changing) applyTurn(selectArcheryBow(run, encounter, item));
      }, 'secondary'))) : null,
    archery && !archery.bow && (battle.round || !archery.bows.length) ?
      element('p', {}, battle.round ? 'Recupera en la ficha el arco con el que comenzaste el concurso.' : 'Registra un arco en tu ficha para participar.') : null,
    battle.last ? element('p', { role: 'status' }, encounter.contestLoss ? `Ronda ${battle.round} · Tirada ${battle.last.value}` :
      `Asalto ${battle.round} · Tirada ${battle.last.value} · Infliges ${battle.last.dealt} · Recibes ${battle.last.received}`) : null,
    battle.last?.venomRoll != null ? element('p', { role: 'status' },
      `Mordisco · Tirada ${battle.last.venomRoll} · ${battle.last.venomRoll === 9 ? 'Los colmillos atraviesan la chaqueta' : 'La chaqueta detiene los colmillos'}`) : null,
    encounter.lastingEyeWound && battle.round && run.bookCombat?.eyeWound ?
      element('p', { role: 'status' }, battle.last?.lastingLoss ? `Herida ocular · −${battle.last.lastingLoss} de resistencia máxima` :
        'Herida ocular · Las pérdidas de los próximos asaltos contra esta criatura serán permanentes.') : null,
    encounter.shieldBonus ? element('p', {}, 'Escudo · +2 de destreza en combate') : null,
    encounter.fixedSkill != null ? element('p', {}, `Combate psíquico · destreza ${encounter.fixedSkill}`) : null,
    encounter.whipProtection ? element('p', {}, 'Protección de tela · +1 de destreza en combate') : null,
    encounter.dark && !torchLit(run) ? element('p', {}, 'Oscuridad · −3 de destreza en combate') : null,
    encounter.skillPenalty ? element('p', {},
      `${encounter.penaltyLabel ?? (encounter.unarmed ? 'Combate sin arma' : 'Visibilidad reducida')} · −${encounter.skillPenalty} de destreza en combate`) : null,
    encounter.blockedEquipmentRounds && battle.round < encounter.blockedEquipmentRounds ?
      element('p', {}, 'Atrapado en la red · Sin armas ni objetos especiales durante los primeros ' +
        encounter.blockedEquipmentRounds + ' asaltos') : null,
    encounter.bonusAfterFirstEnemy && battle.current > 0 ?
      element('p', {}, 'Sogh pelea a tu lado · +' + encounter.bonusAfterFirstEnemy + ' de destreza en combate') : null,
    encounter.openingPenalty && battle.round < encounter.openingPenaltyRounds ?
      element('p', {}, (encounter.openingPenaltyLabel ?? 'Ataque sorpresa') + ' · −' + encounter.openingPenalty + ' de destreza durante los primeros ' +
        encounter.openingPenaltyRounds + ' asaltos') : null,
    encounter.endurancePerRound ? element('p', {}, `Falta de aire · −${encounter.endurancePerRound} de resistencia por asalto`) : null,
    encounter.electricWounds ? element('p', {}, 'Descarga eléctrica · Pierdes 1 punto adicional de resistencia cada vez que la criatura te hiere.') : null,
    encounter.breath == null ? null : element('p', {}, battle.round < encounter.breath ?
      `Aire para ${encounter.breath - battle.round} asaltos más` : 'Falta de aire · −2 de resistencia por asalto'),
    encounter.freeRoundsLabel && battle.round < encounter.freeRounds ? element('p', {}, encounter.freeRoundsLabel) : null,
    encounter.limitNotice && !battle.won ? element('p', {}, encounter.limitNotice) : null,
    encounter.victoryDeadline ? element('p', {}, `Vence en ${encounter.victoryDeadline} asaltos o menos ${encounter.deadlineGoal}.`) : null,
    encounter.fallOnRoll ? element('p', {}, `Si sacas ${encounter.fallOnRoll.value} en un asalto, pierdes el equilibrio.`) : null,
    encounter.stopAtEndurance == null ? null : element('p', {},
      `El combate termina cuando ${battle.enemy?.name ?? encounter.enemies[0].name} baja a ${encounter.stopAtEndurance} de resistencia.`),
    prepared !== run ? button((aletherFruit ? 'Comer ' : 'Beber ') + aletherName + ' · +' + prepared.aletherBonus + ' de destreza', () => { if (!changing) applyTurn(prepared); }, 'secondary') : null,
    adgana !== run ? button('Tomar adgana · +' + adganaBonus + ' de destreza', () => { if (!changing) applyTurn(adgana); }, 'secondary') : null,
    adganaResult?.roll != null ? element('p', { role: 'status' }, 'Adgana · Tirada ' + adganaResult.roll + ' · ' +
      (adganaResult.loss ? 'Pierdes ' + adganaResult.loss + ' de resistencia básica' : 'Conservas tu resistencia básica')) :
      adganaResult ? element('p', {}, 'Adgana · +' + adganaBonus + ' de destreza durante el combate') : null,
    run.aletherTurn === run.turn ? element('p', {}, (book.id === 'ls-6' ? 'Aléter' : aletherName) + ' · +' + (run.aletherBonus ?? 4) + ' de destreza durante el combate') : null,
    encounter.initialRoundCost ? element('p', {}, 'Presión psíquica · −' + encounter.initialRoundCost + ' de resistencia al empezar cada asalto') : null,
    encounter.cumulativeRoundPenalty ? element('p', {}, 'Presión psíquica · −' + (battle.round + 1) * encounter.cumulativeRoundPenalty + ' de destreza en el próximo asalto') : null,
    battle.round === 0 && encounter.enemyFreeRounds ? element('p', {}, encounter.enemyFreeRoundsLabel ??
      'El Helghast conserva su resistencia mientras tomas la espada de Paido.') : null,
    encounter.allySharesDamage ? element('p', {}, (encounter.ally ?? 'Paido') + ' comparte el daño. Tu mitad se redondea hacia arriba.') : null,
    book.id === 'ls-8' && battle.round === 0 && encounter.freeRounds ? element('p', {}, 'Tu ataque inicial impide que pierdas resistencia en el primer asalto.') : null,
    encounter.poisonLabel ? element('p', {}, encounter.poisonLabel + ' · Daño recibido en combate ×' + encounter.receivedMultiplier) : null,
    battle.round < (encounter.disarmedRounds ?? 0) && !encounter.unarmed ?
      element('p', {}, (book.id === 'ls-8' ? 'Ataque por sorpresa' : 'Combate sin arma') +
        ' · −4 de destreza ' + (encounter.disarmedRounds === 1 ? 'en el primer asalto' :
          'durante los primeros ' + encounter.disarmedRounds + ' asaltos')) : null,
    !battle.won && (encounter.fixedSkill ?? run.combatSkill) != null && canUsePsychicSurge(run, encounter) ?
      button('Usar Acometida Psíquica · −2 de resistencia', () => performCombatRound(encounter, null, true), 'secondary') : null,
    recovered !== run ? button('Tomar la poción de Laumspur', () => { if (!changing) applyTurn(recovered); }, 'secondary') : null,
    !battle.won && run.endurance && (!archery || archery.bow) ? ((encounter.fixedSkill ?? run.combatSkill) == null
      ? (book.id === 'ls-5' ? button('Generar destreza inicial', recoverDesiertoCombatSkill, 'primary') :
        element('p', {}, 'Esta partida procede de una versión sin destreza registrada. Puedes cargar una copia con la ficha completa o reiniciar.'))
      : button(archery ? 'Resolver una ronda de tiro' : encounter.contestLoss ? 'Resolver una ronda del pulso' : 'Tirar para el próximo asalto', () => performCombatRound(encounter), 'primary')) : null) : null;
  const next = outOfEndurance() ? element('div', { class: 'actions end reader-next' },
    element('p', {}, 'Tu resistencia llegó a cero.'), button('Reiniciar partida', () => confirmRestart(), 'primary')) :
    table === undefined ? element('p', { role: 'status' }, 'Preparando la tabla de combate…') :
    kalteSledSuppliesPending(book, run) ? element('div', { class: 'actions end reader-next' },
      button('Dejar el trineo y seguir a pie', () => { if (!changing) applyTurn({ ...run, sledDepartureTurn: run.turn }); }, 'primary')) :
    sequel ? element('div', { class: 'actions end reader-next' },
      button(`Abrir ${sequel.title}`, () => prepare(sequel, 'read'), 'primary'),
      button('Volver al inicio', () => renderLibrary(), 'quiet')) :
    route === 'ending' ? element('div', { class: 'actions end reader-next' },
      button('Reiniciar partida', () => confirmRestart(), 'primary'),
      button('Volver al inicio', () => renderLibrary(), 'quiet')) :
    combatPanel ? element('div', {}, combatPanel, element('div', { class: 'choices', 'aria-label': 'Decisiones' },
      battle.won && encounter.afterRoll && rule?.routes ? roll : null, choiceList)) :
    specialReward ? element('div', { class: 'actions end reader-next', role: 'group', 'aria-label': rewardName },
      specialReward.length ? element('p', {}, 'Para guardar ' + rewardLabel + ', deja un objeto especial.') : null,
      (specialReward.length ? specialReward : [{ item: null, index: null }]).map(({ item, index, count }) =>
        button(item ? 'Dejar ' + (count > 1 ? 'un Petardo' : item) + ' por ' + rewardLabel : 'Guardar ' + rewardLabel, () => {
          if (!changing) applyTurn(claimSpecialReward(book, run, index));
        }, 'secondary'))) :
    soakedPack.length ? element('div', { class: 'actions end reader-next', role: 'group', 'aria-label': 'Mochila mojada' },
      element('p', {}, run.soakedPackLosses === 1 ? 'Elige el último objeto que perdiste en el agua.' :
        'Elige los dos objetos de la mochila que perdiste en el agua.'),
      soakedPack.map(({ item, index }) => button(`Perder ${item}`, () => {
        if (!changing) applyTurn(discardSoakedObject(book, run, index));
      }, 'secondary'))) :
    crushedPack.length ? element('div', { class: 'actions end reader-next', role: 'group', 'aria-label': 'Objetos aplastados' },
      element('p', {}, 'Elige qué objeto de la mochila pierdes al cruzar la puerta.'),
      crushedPack.map(({ item, index }) => button(`Perder ${item}`, () => {
        if (!changing) applyTurn(discardCrushedKalteObject(book, run, index));
      }, 'secondary'))) :
    lostSpecialItems.length ? element('div', { class: 'actions end reader-next', role: 'group',
      'aria-label': torgarItems.length ? 'Pérdida en el río' : 'Pérdida durante la huida' },
      element('p', {}, torgarItems.length ? 'Elige el objeto especial que pierdes en el río.' :
        'Elige el objeto especial que pierdes al huir.'),
      lostSpecialItems.map(({ item, index, count }) => button('Perder ' + (count > 1 ? 'un Petardo' : item), () => {
        if (!changing) applyTurn(torgarItems.length ? discardTorgarFallObject(book, run, index) :
          discardTiempoPackObject(book, run, index));
      }, 'secondary'))) :
    desiertoItems.length ? element('div', { class: 'actions end reader-next', role: 'group',
      'aria-label': recoveringDesiertoEquipment ? 'Elegir equipo recuperado' :
        run.scene === '270' ? 'Pérdida de equipo en la cueva' : 'Pérdida de equipo' },
      element('p', {}, recoveringDesiertoEquipment ?
        (desiertoItems[0].kind === 'weapon' ? 'Deja armas hasta quedarte con dos.' : 'Deja objetos para liberar espacio en la mochila.') :
        desiertoItems[0].kind === 'pack' ? 'Elige qué objeto pierdes de la mochila.' :
        desiertoItems[0].kind === 'special' ? 'Elige qué objeto especial pierdes.' : 'Elige qué arma pierdes.'),
      desiertoItems.map(({ label, index }) => button((recoveringDesiertoEquipment ? 'Dejar ' : 'Perder ') + label, () => {
        if (!changing) applyTurn(discardDesiertoItem(book, run, index));
      }, 'secondary'))) :
    quarlenItems.length ? element('div', { class: 'actions end reader-next', role: 'group', 'aria-label': 'Pérdida de objetos en Quarlen' },
      element('p', {}, Math.min(quarlenItems.length, run.quarlenPackLosses) === 1 ?
        'Elige el objeto que se cayó de la mochila.' : 'Elige los dos objetos que se cayeron de la mochila.'),
      quarlenItems.map(({ label, position }) => button(`Perder ${label}`, () => {
        if (!changing) applyTurn(discardQuarlenItem(book, run, position));
      }, 'secondary'))) :
    maakenItems.length ? element('div', { class: 'actions end reader-next', role: 'group', 'aria-label': 'Pérdida en la pasarela' },
      element('p', {}, 'Elige qué pierdes por la grieta antes de seguir.'),
      maakenItems.map(({ label, index }) => button(label, () => {
        if (!changing) applyTurn(discardMaakenItem(book, run, index));
      }, 'secondary'))) :
    extraWeapons.length ? element('div', { class: 'actions end reader-next', role: 'group', 'aria-label': 'Límite de armas' },
      element('p', {}, 'Puedes llevar dos armas. Elige cuál dejar aquí.'),
      extraWeapons.map(item => button('Dejar ' + item, () => {
        if (!changing) applyTurn(leaveCastilloWeapon(book, run, item));
      }, 'secondary'))) :
    brokenWeapons.length ? element('div', { class: 'actions end reader-next', role: 'group', 'aria-label': 'Pérdida de arma' },
      element('p', {}, book.id === 'ls-4' ? 'Elige el arma que se llevó la corriente.' :
        book.id === 'ls-7' ? 'Elige el arma que perdiste entre las telarañas.' :
        book.id === 'ls-6' ? 'Elige el arma que corroyó el ácido.' :
        book.id === 'ls-9' ? 'Elige el arma que soltaste.' :
        book.id === 'ls-8' ? (run.scene === '187' ? 'Elige el arma que aplastó el Korkuna.' : 'Elige el arma que desintegró la esfera.') :
          book.id === 'ls-10' ? (run.scene === '11' ? 'Elige el arma que Shinzar destruyó.' : 'Elige el arma que Tagazin destruyó.') :
            'Elige el arma que se rompió en la caída.'),
      brokenWeapons.map(item => button(`Descartar ${item}`, () => {
        if (!changing) applyTurn(discardBrokenWeapon(book, run, item));
      }, 'secondary'))) :
    meal.length ? element('div', { class: 'actions end reader-next', role: 'group', 'aria-label': 'Comida' },
      meal.map(option => button(option.label, () => resolveMeal(option.id), 'secondary'))) :
    coinAction ? element('form', { class: 'actions reader-next', onsubmit: event => {
      event.preventDefault();
      const amount = new FormData(event.currentTarget).get('amount');
      if (amount !== '') attemptScriptedRoll(Number(amount));
    } }, coinAction.maximum ? element('label', { class: 'field' }, coinAction.label,
      element('input', { name: 'amount', type: 'number', inputmode: 'numeric', min: coinAction.minimum ?? 1,
        max: coinAction.maximum, value: coinAction.minimum ?? 1, required: true })) : null,
    element('button', { type: 'submit', class: 'primary' }, coinAction.maximum ? coinAction.submit : coinAction.empty),
    choiceList) :
    scene.donation ? element('form', { class: 'actions reader-next', onsubmit: event => {
      event.preventDefault();
      if (changing) return;
      const amount = Number(new FormData(event.currentTarget).get('donation'));
      if (!Number.isSafeInteger(amount) || amount < 0 || amount > run.gold) return;
      const index = scene.donation.threshold ? Number(amount < scene.donation.threshold) : 0;
      applyTurn(advance(book, { ...run, gold: run.gold - amount }, index));
    } }, element('label', { class: 'field' }, 'Coronas para donar',
      element('input', { name: 'donation', type: 'number', inputmode: 'numeric', min: 0, max: run.gold, value: 0, required: true })),
    element('button', { type: 'submit', class: 'primary' }, 'Continuar')) :
    wheel ? element('div', {}, renderWheel(book, wheel), element('div', { class: 'choices', 'aria-label': 'Decisiones' }, choiceList)) :
    portholes ? element('div', {}, renderPortholes(book, portholes), element('div', { class: 'choices', 'aria-label': 'Decisiones' }, choiceList)) :
    rule?.routes ? element('div', { class: 'actions end reader-next' }, roll, puzzle) : registerRound || choiceList.length || roll || puzzle ?
    element('div', { class: 'choices reader-next', 'aria-label': 'Decisiones' },
      scene.wagerAmount ? element('p', {}, `Apuesta: ${scene.wagerAmount} ${scene.wagerCurrency ?? (scene.wagerAmount === 1 ? 'corona' : 'coronas')}`) : null,
      registerRound, roll, choiceList, puzzle) :
    (scene.choices?.length ? element('div', { class: 'actions end reader-next' }, button('Revisar ficha', showSheet)) :
      element('div', { class: 'actions end reader-next' }, scene.unavailableReason ? element('p', {}, scene.unavailableReason) : null,
        button('Volver al inicio', () => renderLibrary(), 'primary'), button('Reiniciar partida', () => confirmRestart(), 'quiet')));
  const downloadable = catalog.find(item => item.id === book.id && !installed.has(book.id));
  main.replaceChildren(element('div', { class: 'reader-layout story-layout' }, readerToolbar(book),
    element('article', { class: 'reading', 'data-scene': run.scene }, element('header', { class: 'reading-heading' },
      sceneTitle !== book.title ? element('p', { class: 'eyebrow' }, book.title) : null, title), last,
      downloadable ? button('Guardar sin conexión', () => downloadOptions(downloadable), 'secondary reader-download') : null,
      run.last?.automatic ? element('p', { class: 'route-result' }, actionLabel(run.last.label)) : null,
      desiertoInfection && run.scene !== '63' ? element('p', { class: 'route-result' }, 'Infección de la herida · −2 de resistencia al avanzar') : null,
      gangrene ? element('p', { class: 'route-result' },
        armPenalty ? 'Gangrena · −3 de destreza · Escudo inhabilitado' : 'Brazo inutilizado · Escudo inhabilitado') : null,
      sceneArt,
      inventoryNotice?.turn === run.turn ? showInventoryChanges(inventoryNotice.changes) : null,
      book.mode === 'manual' && prose.length ? element('div', { class: 'actions narration-tools' },
        button('Escuchar escena', () => readAloud(prose), 'quiet'), button('Detener lectura', stopNarration, 'quiet')) : null,
      element('div', { class: 'story-text' }, visibleParts.map(part => {
        if (part.chat) return showConversation(part.chat, lines, scene, step);
        const text = readingParagraph(part.text);
        return text ? element('p', {}, text) : null;
      })),
      [ownArt && artwork, ...(scene.gallery ?? []).map(path => resolveMedia(path))].map(path => path ? cover(path, { class: 'reference-art', loading: 'lazy' }) : null),
      step >= lines.length && referenceArt ? button(puzzleSpec?.imageScene ? 'Ver el dibujo del acertijo' : 'Ver los símbolos de la puerta', () =>
        showDialog('Ilustración del acertijo', cover(referenceArt, { class: 'reference-art', alt: 'Dibujo para resolver el acertijo' })), 'secondary') : null,
      step >= lines.length && finds.length ? element('div', { class: 'actions', role: 'group', 'aria-label': 'Hallazgos' },
        finds.map(find => button(find.label, () => {
          if (!find.replacements) return claimFind(find.id);
          showDialog('Hacer sitio para el premio', ...find.replacements.map(replacement =>
            button(replacement.label, () => { dialog.close(); claimFind(replacement.id); }, 'secondary')));
        }, 'secondary'))) : null,
      step >= lines.length && oede.length ? element('div', { class: 'actions end reader-next', role: 'group', 'aria-label': 'Hierba de Oede' },
        oede.map(option => button(option.label, () => { if (!changing) applyTurn(useDesiertoOede(book, run, option.id)); }, 'secondary'))) : null,
      step >= lines.length && curedDesierto !== run ? element('div', { class: 'actions end reader-next' },
        button('Beber la Poción de Laumspur', () => { if (!changing) applyTurn(curedDesierto); }, 'secondary')) : null,
      step >= lines.length && run.endurance > 0 && antidotes.length ? element('div', { class: 'actions end reader-next', role: 'group', 'aria-label': 'Tratar la herida' },
        antidotes.map(option => button(option.label, () => { if (!changing) applyTurn(useJunglaRemedy(book, run, option.id)); }, 'secondary'))) : null,
      step >= lines.length && templeRemedies.length ? element('div', { class: 'actions end reader-next', role: 'group', 'aria-label': 'Tratar el veneno del templo' },
        templeRemedies.map(option => button(option.label, () => { if (!changing) applyTurn(useJunglaRemedy(book, run, option.id)); }, 'secondary'))) : null,
      step >= lines.length && !templeRemedies.length ? next : null)));
  if (focus) { window.scrollTo(0, 0); title.focus({ preventScroll: true }); }
}

function showReference(data = active) {
  const inReader = data === active;
  const references = data.book.reference ?? [];
  showDialog('Reglas y guía',
    ...references.map(section => element('details', { class: 'reference-section', open: !inReader && section.key === 'gamerulz' },
    element('summary', {}, section.title), ...section.text.map(readingParagraph).filter(Boolean).map(line => element('p', {}, line)),
    ...section.images.map(path => cover(resolveMedia(path, data), { class: 'reference-art', alt: section.title, loading: 'lazy' })) )),
    references.length ? null : element('p', {}, 'Consulta las instrucciones en el texto de cada sección.'));
}

function showPuzzle(puzzle) {
  const { book } = active;
  const wager = puzzle.stake === 'khmar' ? calderoWagerOptions(run) : null;
  const stakeGroup = (heading, options) => options.length ? element('fieldset', {},
    element('legend', {}, heading), options.map(({ label, value }) => element('label', { class: 'gear-option' },
      element('input', { name: 'stake', type: 'checkbox', value }), label))) : null;
  const form = element('form', { onsubmit: event => {
    event.preventDefault();
    if (changing || !active || active.book !== book) return;
    const fields = new FormData(event.currentTarget);
    const target = event.submitter?.value === 'miss' ? puzzle.miss : String(fields.get('answer')).trim().replace(/^0+(?=\d)/u, '');
    const next = answerPuzzle(book, run, puzzle, target, fields.getAll('stake'));
    if (next === run) return notify(wager ? 'Apuesta un objeto especial o tres artículos de mochila.' : 'Revisa el resultado del acertijo.');
    dialog.close();
    applyTurn(next);
  } }, wager ? element('p', {}, 'Apuesta un objeto especial o tres artículos de mochila.') : null,
  wager ? stakeGroup('Objetos especiales', wager.special) : null,
  wager ? stakeGroup('Mochila', wager.backpack) : null,
  element('label', { class: 'field' }, 'Tu resultado', element('input', { name: 'answer', type: 'text', inputmode: 'numeric', pattern: '[0-9]+', required: true })),
  element('div', { class: 'actions' }, element('button', { class: 'primary' }, 'Aplicar respuesta'),
    wager ? element('button', { class: 'secondary', name: 'attempt', value: 'miss', formnovalidate: true }, 'Ceder la apuesta') : null));
  showDialog('Resolver acertijo', form);
}

function toggleSound() {
  audioEnabled = !audioEnabled;
  if (audioEnabled) unlockAudio();
  else stopNarration();
  settings = { ...settings, sound: audioEnabled };
  updateAudio();
  if (active) renderReader();
  save('settings', 'preferences', settings).catch(report);
}

function recoverDesiertoCombatSkill() {
  if (changing || active?.book.id !== 'ls-5' || run.combatSkill != null) return;
  showDialog('Destreza de combate inicial',
    element('p', {}, 'Esta partida antigua carece de la tirada inicial de destreza. La app tirará un número de 0 a 9 y le sumará 10.'),
    button('Tirar y guardar', () => {
      if (changing || active?.book.id !== 'ls-5' || run.combatSkill != null) return;
      const value = Math.floor(Math.random() * 10);
      dialog.close();
      applyTurn({ ...run, combatSkill: 10 + value }, { dice: { value, sides: 10 } });
    }, 'primary'));
}

function showSheet() {
  const { book } = active;
  const encounter = combatEncounter(book, run);
  const stat = (label, value) => element('div', {}, element('dt', {}, label), element('dd', {}, value ?? '—'));
  showDialog('Ficha de aventura',
    element('div', { class: 'sheet-hero' }, cover('media/reader/lobo.jpg'),
      element('div', {}, element('p', { class: 'eyebrow' }, book.title),
        element('h3', {}, 'Lobo Solitario'))),
    element('dl', { class: 'sheet-stats' },
      stat('Resistencia', run.initialEndurance == null ? run.endurance : run.endurance + ' / ' + run.initialEndurance),
      stat('Destreza', run.combatSkill == null ? null : run.combatSkill - desiertoArmPenalty(book, run)), stat('Oro', run.gold)),
    desiertoArmUnavailable(book, run) ? element('p', {}, 'El brazo está inutilizado y no puedes usar el escudo.') : null,
    run.disciplines?.length ? element('section', {}, element('h3', {}, 'Disciplinas'),
      element('ul', { class: 'sheet-disciplines' }, run.disciplines.map(name => element('li', {}, name)))) : null,
    run.notes?.trim() ? element('section', {}, element('h3', {}, 'Notas de la partida'), element('p', {}, run.notes)) : null,
    book.id === 'ls-5' && run.desiertoConfiscation ? element('p', {},
      ['Equipo confiscado', ...run.desiertoConfiscation.inventory, run.desiertoConfiscation.gold === 1 ? '1 corona' : `${run.desiertoConfiscation.gold} coronas`].join(' · ')) : null,
    book.id === 'ls-8' && run.junglaMoons ? element('p', {}, 'Cambio suelto · ' + run.junglaMoons + (run.junglaMoons === 1 ? ' luna' : ' lunas')) : null,
    book.id === 'ls-12' ? element('p', {}, `Kikas · ${run.senoresKikas ?? 0}`) : null,
    run.senoresKnowsCagath ? element('p', {}, 'Nombre del disfraz · Cagath') : null,
    book.id === 'ls-8' && run.junglaInfected ? element('p', {}, 'Herida infectada por korovax') : null,
    run.junglaBurnLoss != null ? element('p', {}, `Quemaduras · −${run.junglaBurnLoss} de destreza en combate`) : null,
    book.id === 'ls-5' && run.desiertoBronzeCode ? element('p', {}, 'Puerta de Bronce · ' + run.desiertoBronzeCode) : null,
    book.id === 'ls-7' && run.castilloGreenClue ? element('p', {}, 'Advertencia de Tavig · El verde significa muerte') : null,
    book.id === 'ls-9' && run.calderoEquationNumber ? element('p', {}, 'Resultado de la ecuación de Zaaryx · ' + run.calderoEquationNumber) : null,
    book.id === 'ls-9' && run.calderoPlateNumber ? element('p', {}, 'Número de la placa de Zaaryx · ' + run.calderoPlateNumber) : null,
    book.id === 'ls-9' && run.calderoMoons ? element('p', {}, 'Lunas · ' + run.calderoMoons) : null,
    book.id === 'ls-9' && run.calderoSeized?.length ? element('p', {}, 'Equipo confiscado · ' + run.calderoSeized.join(', ')) : null,
    book.id === 'ls-7' && run.castilloConfiscated?.length ? element('p', {}, 'Equipo confiscado · ' + run.castilloConfiscated.join(', ')) : null,
    book.id === 'ls-7' && run.castilloSerpentClue ? element('p', {}, 'Pista de la serpiente · 123') : null,
    run.weaponMastery ? element('p', {}, `Arma que dominas: ${run.weaponMastery}.`,
      !encounter?.unarmed && weaponMasteryReady(run) ? ' La llevas equipada y aporta +2 de destreza en combate.' : null) : null,
    run.magnakaiMasteries?.length && hasMagnakaiMastery(run.disciplines ?? []) ?
      element('p', {}, `Armas que dominas: ${run.magnakaiMasteries.join(', ')}.`) : null,
    button('Ver mochila', showBackpack, 'quiet'));
}

function showBackpack() {
  const { book } = active;
  const healingItems = book.id === 'ls-6' ? [...new Set(run.inventory.filter(item => piedraHealingPotion.test(item.trim())))] :
    book.id === 'ls-11' ? [...new Set(run.inventory.filter(item => tiempoSilverFlask.test(item.trim())))] :
    book.id === 'ls-8' ? [] : [null];
  const nourished = mealOptions(book, run).length ? run : eatYanisMeal(book, run);
  const encounter = combatEncounter(book, run);
  const canEat = !(encounter && !combatStatus(run, encounter).won) && !torgarFallOptions(book, run).length && !tiempoPackLossOptions(book, run).length;
  const meals = canEat ? [['laumwort', 'Laumwort'], ['gnallia', 'Gnallia'], ['senaras', 'Senaras']] : [];
  const gear = run.inventory.filter(Boolean);
  showDialog('Mochila',
    run.backpackLost ? element('p', {}, 'Has perdido la mochila.') : null,
    book.id === 'ls-4' && !run.backpackLost ? element('p', {}, 'Espacios ocupados: ' + abismoBackpackSlots(gear) + ' de 8') : null,
    gear.length ? element('ul', { class: 'backpack-list' }, gear.map(name => element('li', {}, itemArt(name), element('span', {}, name)))) :
      element('p', {}, 'No llevas equipo.'),
    nourished !== run ? button(`Comer la ración de Yanis · +${nourished.endurance - run.endurance} resistencia`, async () => {
      if (changing) return;
      const next = eatYanisMeal(book, run);
      if (next === run) return;
      await applyTurn(next);
      if (run === next) dialog.close();
    }) : null,
    ...desiertoRemedyOptions(book, run).map(({ id, label, heal }) =>
      button(label + ' · +' + heal + ' resistencia', async () => {
        if (changing) return;
        const next = useDesiertoRemedy(book, run, id);
        if (next === run) return;
        await applyTurn(next);
        if (run === next) dialog.close();
      }, 'secondary')),
    ...(book.id === 'ls-8' ? junglaRemedyOptions(book, run).map(option => button(option.label, async () => {
      if (changing) return;
      const next = useJunglaRemedy(book, run, option.id);
      if (next === run) return;
      await applyTurn(next);
      if (run === next) dialog.close();
    }, 'secondary')) : []),
    ...meals.flatMap(([id, label]) => {
      const fed = consumeRestorativeMeal(book, run, id);
      return fed === run ? [] : [button(`Comer ${label} · +${fed.endurance - run.endurance} resistencia`, async () => {
        if (changing) return;
        const next = consumeRestorativeMeal(book, run, id);
        if (next === run) return;
        await applyTurn(next);
        if (run === next) dialog.close();
      }, 'secondary')];
    }),
    ...healingItems.flatMap(item => {
      const healed = drinkHealingPotion(book, run, item);
      if (healed === run) return [];
      const name = item && tiempoSilverFlask.test(item.trim()) ? 'del Frasco de Plata' :
        item ? (/^poci[oó]n/iu.test(item.trim()) ? 'la ' : 'el ') + item :
        ['ls-5', 'ls-7'].includes(book.id) ? 'la Poción de Laumspur' : 'la poción curativa';
      const effect = run.desiertoInfectionTurn != null ? 'Trata la infección' : `+${healed.endurance - run.endurance} resistencia`;
      return [button(`Beber ${name} · ${effect}`, async () => {
        if (changing) return;
        const next = drinkHealingPotion(book, run, item);
        if (next === run) return;
        await applyTurn(next);
        if (run === next) dialog.close();
      }, 'secondary')];
    }));
}

function showCombatRound() {
  const current = run.combat?.scene === run.scene && (run.combat.turn ?? run.turn) === run.turn ? run.combat : null;
  const opponents = printedCombatants(sceneForRun(active.book, run));
  const number = (name, label, value) => element('label', { class: 'field' }, label,
    element('input', { type: 'number', name, value, required: true, min: 0, inputmode: 'numeric' }));
  const form = element('form', { onsubmit: async event => {
    event.preventDefault();
    const submit = event.submitter;
    if (submit.disabled) return;
    submit.disabled = true;
    const values = new FormData(event.currentTarget);
    try {
      const next = applyCombatRound(run, ...['enemy', 'received', 'dealt'].map(name => Number(values.get(name))));
      if (['ls-2', 'ls-5'].includes(active?.book.id)) {
        next.combatLoss = Math.min(Number.MAX_SAFE_INTEGER, (run.combatLoss ?? 0) + (run.endurance - next.endurance));
      }
      await commit(next);
      run = next;
      renderReader();
      showCombatRound();
      notify(`Ronda registrada. Tu resistencia: ${next.endurance}. Rival: ${next.combat.enemy}.`);
      const effect = next.combat.received ? 'damage' : next.combat.dealt ? 'hit' : null;
      if (audioEnabled && effect) await playEffect(combatAsset(effect), settings.volume.efectos);
    } catch (error) { report(error); } finally { submit.disabled = false; }
  } }, number('enemy', 'Resistencia del rival antes de la ronda', current?.enemy ?? (opponents.length === 1 ? opponents[0].endurance : null)),
  number('received', 'Tu pérdida de resistencia', 0), number('dealt', 'Pérdida de resistencia del rival', 0),
  element('button', { class: 'primary' }, 'Aplicar pérdidas'));
  showDialog('Registrar ronda', element('p', {}, `Tu resistencia actual es ${run.endurance}. Usa las pérdidas que indique la edición.`), form);
}

function editSceneMedia() {
  const data = active;
  const { book } = data;
  const id = run.scene;
  const lines = readingContent(book.scenes[id], true).lines;
  const fileField = (name, label, image = false) => element('label', { class: 'field' }, label,
    element('input', { name, type: 'file', accept: image ? '.avif,.webp,.png,.jpg,.jpeg' : '.mp3,.m4a,.ogg,.wav' }));
  const form = element('form', { onsubmit: async event => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const message = formData.get('message');
    const files = ['image', ...categories, 'portrait', 'voice'].map(key => [key, formData.get(key)]).filter(([, file]) => file?.size);
    if (!files.length) return notify('Selecciona una imagen o un audio.');
    const submit = event.submitter;
    if (submit?.disabled) return;
    if (submit) submit.disabled = true;
    try {
      let updated = data;
      for (const [key, file] of files) {
        if (file.size > 32 * 1024 * 1024) throw new Error('Cada imagen o audio puede ocupar hasta 32 MiB.');
        const kind = key === 'portrait' || key === 'voice' ? `${key}-${message}` : key;
        updated = addAttachment(updated, id, { kind, bytes: new Uint8Array(await file.arrayBuffer()), type: file.type, frequency: formData.get('frequency') });
      }
      await save('books', book.id, updated);
      installed.set(book.id, updated);
      if (active === data) await openBook(book.id);
      notify('Escena personalizada en este dispositivo.');
    } catch (error) { report(error); } finally { if (submit) submit.disabled = false; }
  } }, fileField('image', 'Ilustración', true), categories.map(key => fileField(key, names[key])),
  element('label', { class: 'field' }, 'Repetición de voces y efectos', element('select', { name: 'frequency' },
    element('option', { value: 'entrada' }, 'Una vez por entrada'), element('option', { value: 'partida' }, 'Una vez por partida'), element('option', { value: 'siempre' }, 'Cada vez'))),
  lines.length ? element('fieldset', {}, element('legend', {}, 'Conversación'),
    element('label', { class: 'field' }, 'Mensaje', element('select', { name: 'message', 'aria-label': 'Mensaje' },
      lines.map(({ speaker }, index) => element('option', { value: index }, `${index + 1} · ${speaker}`)))),
    fileField('portrait', 'Retrato del mensaje', true), fileField('voice', 'Voz grabada del mensaje')) : null,
  element('button', { class: 'primary' }, 'Guardar recursos'));
  showDialog('Personalizar escena', form);
}

function download(filename, blob) {
  const url = URL.createObjectURL(blob);
  const link = element('a', { download: filename, href: url, hidden: true });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function exportRun() {
  download(`${active.book.id}-partida.json`, new Blob([JSON.stringify({ version: 2, book: active.book.id, run }, null, 2)], { type: 'application/json' }));
}

function pickRun(slot) {
  const picker = element('input', { type: 'file', accept: '.json' });
  picker.addEventListener('change', async () => {
    const [file] = picker.files;
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw new Error('El archivo de partida excede 1 MiB.');
      const backup = JSON.parse(await file.text());
      const data = slot ? await acquire(slot) : active;
      const book = data.book;
      const edition = await editionFingerprint(book);
      if (backup.book !== book.id || !validRun(book, backup.run) ||
          !(backup.version === 1 || (backup.version === 2 && backup.run.edition === edition))) throw new Error('La partida no corresponde a esta edición o tiene un formato inválido.');
      showDialog('¿Restaurar esta partida?', element('p', {}, 'La copia seleccionada reemplazará el progreso guardado para este libro.'), button('Restaurar', async () => {
        try {
          const next = { ...backup.run, edition };
          if (active?.book === book) await commit(next);
          else {
            await saveQueue;
            await save('runs', book.id, next);
            progress.set(book.id, next);
            await openBook(book.id);
            return;
          }
          stopAudio();
          run = next;
          dialog.close();
          renderReader(true);
          updateAudio();
        } catch (error) { report(error); }
      }, 'primary'));
    } catch (error) { report(error); }
  }, { once: true });
  picker.click();
}

function confirmRestart(restart = null) {
  showDialog('¿Reiniciar esta partida?', element('p', {}, 'Volverás al comienzo y se borrará el progreso de esta partida.'), button('Reiniciar', async () => {
    if (changing) return;
    if (restart) return restart();
    const next = { ...newRun(active.book), edition: run.edition };
    await applyTurn(next);
    if (run === next) {
      dialog.close();
      main.querySelector('h1')?.focus();
    }
  }, 'primary'));
}

const backupBooks = () => new Map([...(onlineBook ? [[onlineBook.book.id, onlineBook]] : []), ...installed]);

async function exportBackup() {
  try {
    await saveQueue;
    const runs = new Map([...await savedRuns()].filter(([id]) => catalogIds.has(id)));
    download('senderos-kai-respaldo.zip', await makeBackup(backupBooks(), runs, settings));
    notify('Respaldo listo para guardar.');
  } catch (error) { report(error); }
}

function pickBackup() {
  const picker = element('input', { type: 'file', accept: '.zip,application/zip' });
  picker.addEventListener('change', async () => {
    const [file] = picker.files;
    if (!file) return;
    try {
      const { records, skipped, settings: restored } = await readBackup(file, backupBooks());
      const skippedTitles = skipped.map(id => catalog.find(item => item.id === id)?.title ?? installed.get(id)?.book.title ?? id);
      showDialog('¿Restaurar respaldo?',
        element('p', {}, records.length === 1 ? 'Se reemplazarán los ajustes y los datos de un libro o aventura.' :
          `Se reemplazarán los ajustes y los datos de ${records.length} libros o aventuras.`),
        skipped.length ? element('p', {}, `Importa la edición correspondiente y vuelve a seleccionar el respaldo para recuperar estos libros: ${skippedTitles.join(', ')}.`) : null,
        button('Confirmar restauración', async event => {
          const confirm = event.currentTarget;
          confirm.disabled = true;
          try {
            await saveQueue;
            await restoreRecords(records, restored);
            for (const { id, data, run: restoredRun } of records) {
              if (data) installed.set(id, data);
              if (restoredRun) progress.set(id, restoredRun);
            }
            settings = restored;
            if (!settings.sound) audioEnabled = false;
            document.documentElement.dataset.textSize = settings.textSize;
            dialog.close();
            renderLibrary();
            notify('Respaldo restaurado.');
          } catch (error) { report(error); } finally { confirm.disabled = false; }
        }, 'primary'));
    } catch (error) { report(error); }
  }, { once: true });
  picker.click();
}

function audioSliders() {
  return categories.map(category => element('label', { class: 'field' }, names[category],
    element('input', { type: 'range', min: 0, max: 1, step: 0.05, value: settings.volume[category], oninput: event => {
      settings.volume[category] = Number(event.target.value);
      updateAudio();
    }, onchange: () => save('settings', 'preferences', settings).catch(report) })));
}

function textSizeControl() {
  return element('label', { class: 'field' }, 'Tamaño de lectura', element('select', { 'aria-label': 'Tamaño de lectura', onchange: event => {
    settings.textSize = event.target.value;
    document.documentElement.dataset.textSize = settings.textSize;
    save('settings', 'preferences', settings).catch(report);
  } }, Object.entries({ normal: 'Normal', grande: 'Grande', 'muy-grande': 'Muy grande' }).map(([value, label]) =>
    element('option', { value, selected: settings.textSize === value }, label))));
}

function showAudioSettings() {
  showDialog('Audio', button(audioEnabled ? 'Silenciar' : 'Activar sonido', () => {
    toggleSound();
    dialog.close();
  }), element('fieldset', {}, element('legend', {}, 'Volumen'), audioSliders()));
}

function showTextSettings() {
  showDialog('Texto', textSizeControl(), active.book.mode === 'manual' || active.book.reference?.length ?
    button('Guía', () => showReference(), 'quiet') : null);
}

function readerToolbar(book) {
  const slot = catalog.find(item => item.id === book.id) ?? book;
  const canRoll = book.mode === 'manual' && !sceneTrial(book, run.scene) && !scriptedChance(book, run) &&
    !(combatEncounter(book, run) && combatTables.get(active)) && !wheelOffer(book, run);
  const control = (icon, label, action) => button([
    element('span', { class: 'reader-icon', 'aria-hidden': 'true' }, icon),
    element('span', { class: 'reader-tool-label', 'aria-hidden': 'true' }, label)
  ], action, 'reader-tool', { 'aria-label': label, 'aria-haspopup': label === 'Inicio' ? null : 'dialog' });
  return element('nav', { class: 'reader-top reader-toolbar', 'aria-label': 'Herramientas de lectura' },
    control('⌂', 'Inicio', () => renderLibrary()),
    control('♙', 'Ficha', showSheet),
    control('🎒︎', 'Mochila', showBackpack),
    control('🗺︎', 'Mapa', showMap),
    control('▣', 'Guardar partida', showSaveCheckpoint),
    control('↶', 'Cargar partida', () => showLoad(slot)),
    control('⋯', 'Opciones de lectura', () => showDialog('Opciones de lectura',
      element('div', { class: 'actions' }, button('Audio', showAudioSettings), button('Texto', showTextSettings),
        button('Guía', () => showReference()), button('Reiniciar partida', () => confirmRestart(), 'quiet')),
      canRoll ? button('Número al azar (0 a 9)', () => {
        if (changing) return;
        dialog.close();
        chance({ routes: null });
      }, 'quiet') : null,
      !book.original ? button('Personalizar escena', editSceneMedia, 'quiet') : null,
      button('Exportar partida', exportRun, 'quiet'),
      book.license ? element('details', {}, element('summary', {}, 'Licencia de la edición'), element('p', {}, book.license)) : null)));
}

function showMap() {
  const map = active.book.reference?.find(section => section.key === 'map');
  const images = (map?.images ?? []).map(path => resolveMedia(path)).filter(Boolean);
  showDialog('Mapa', images.length ? images.map(path => {
    const image = cover(path, { alt: map.title });
    return element('div', { class: 'reader-map' }, button(image, event => {
      const control = event.currentTarget;
      const enlarged = control.classList.toggle('map-enlarged');
      control.setAttribute('aria-label', enlarged ? 'Reducir mapa' : 'Ampliar mapa');
    }, 'map-toggle', { 'aria-label': 'Ampliar mapa' }));
  }) : element('p', {}, 'Esta edición no incluye un mapa ilustrado.'),
    ...(map?.text ?? []).map(readingParagraph).filter(Boolean).map(text => element('p', {}, text)));
}

function itemArt(name) {
  return element('span', { class: `item-art item-${itemIllustration(name)}`, 'aria-hidden': 'true' });
}

function showInventoryChanges(changes) {
  return element('ul', { class: 'inventory-changes', role: 'status', 'aria-label': 'Cambios de equipo' },
    changes.map(({ name, delta }) => element('li', { class: delta > 0 ? 'item-gain' : 'item-loss' },
      itemArt(name), element('div', {}, element('small', {}, delta > 0 ? 'Obtuviste' : 'Perdiste'),
        element('strong', {}, Math.abs(delta) === 1 ? name : `${Math.abs(delta)} × ${name}`)))));
}

function showSettings() {
  const localBooks = [...installed.values()].map(({ book }) => element('div', { class: 'stored-row' }, element('span', {}, book.title), button('Quitar copia', () => confirmRemoval(book), 'quiet')));
  showDialog('Ajustes', element('fieldset', {}, element('legend', {}, 'Volumen'), audioSliders()),
    element('label', { class: 'checkbox-field' }, element('input', { type: 'checkbox', checked: settings.diceAnimation, onchange: event => {
      settings.diceAnimation = event.target.checked;
      save('settings', 'preferences', settings).catch(report);
    } }), 'Animar los dados'),
    textSizeControl(),
    element('fieldset', {}, element('legend', {}, 'Respaldo personal'),
      element('p', {}, 'Guarda tus partidas, ajustes y recursos personales. Conserva también los archivos de los libros para restaurar la biblioteca.'),
      element('div', { class: 'actions' }, button('Exportar respaldo', exportBackup), button('Restaurar respaldo', pickBackup),
        lastBook ? button('Importar archivo de partida', () => pickRun(catalog.find(slot => slot.id === lastBook))) : null)),
    element('p', {}, offlineReady ? 'La app está preparada para abrirse sin conexión.' : 'Abre la app con conexión para preparar la copia local.'),
    localBooks.length ? element('div', { class: 'stored-books' }, element('h3', {}, 'Archivos en este dispositivo'), localBooks) : null,
    accessKey ? button('Copiar enlace para otro dispositivo', copyAccessLink) : null,
    mobileLayout.matches ? null : button('Instalar app', showInstall, 'secondary'));
}

function confirmRemoval(book) {
  showDialog('¿Quitar la copia local?', element('p', {}, `Se eliminarán los archivos y recursos personalizados de «${book.title}». Tu partida quedará guardada en este dispositivo.`),
    button('Quitar copia', async () => {
      try {
        await remove('books', book.id);
        installed.delete(book.id);
        dialog.close();
        renderLibrary();
      } catch (error) { report(error); }
    }, 'primary'));
}

async function showInstall() {
  if (mobileLayout.matches) return;
  if (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone) {
    showDialog('Senderos del Kai está instalada', element('p', {}, 'Puedes abrirla desde su icono en la pantalla de inicio.'));
    return;
  }
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = undefined;
    try { await prompt.prompt(); } catch (error) { report(error); }
    return;
  }
  showDialog('Instalar Senderos del Kai', element('p', {}, 'Abre el menú del navegador y busca la opción de instalar este sitio como aplicación.'));
}

window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; });
mobileLayout.addEventListener('change', () => { if (!active && !dialog.open) renderLibrary(); });
document.querySelector('#home').addEventListener('click', () => renderLibrary());
document.querySelector('#start').addEventListener('click', () => renderLibrary());
document.querySelector('#library').addEventListener('click', () => renderLibrary('library'));
document.querySelector('#options').addEventListener('click', showSettings);
filePicker.addEventListener('change', async () => {
  const files = [...filePicker.files];
  if (!files.length || importing) return;
  const destination = selectedSlot;
  selectedSlot = undefined;
  importing = true;
  let saved = 0;
  let skipped = 0;
  let lastId;
  try {
    const batch = files.length > 1 || files.some(collectionFile);
    const errors = [];
    for (const selected of files) {
      try {
        const items = collectionFile(selected) ? await unpackCollection(selected) : [{ file: selected }];
        for (const { file, slot } of items) {
          try {
            const detected = slot ?? catalog.find(item => item.download.split('/').at(-1) === file.name.toLowerCase().replace(/\s*\(\d+\)(?=\.zip$)/, ''));
            if (destination && detected && destination.id !== detected.id) throw new Error(`Este ZIP es de «${detected.title}».`);
            const target = destination ?? detected;
            if (batch && target && installed.has(target.id)) { skipped++; continue; }
            notify(`Guardando ${target?.title ?? file.name}…`);
            const data = await importBook(file, target);
            if (!catalogIds.has(data.book.id) || data.book.mode !== 'manual') throw new Error('Selecciona uno de los 12 libros de Kai.');
            const existing = installed.get(data.book.id);
            if (existing) {
              if (!batch && await editionFingerprint(existing.book) !== await editionFingerprint(data.book)) {
                throw new Error('Ya hay otra edición guardada con el mismo identificador. Exporta tu respaldo y quita la copia anterior desde Ajustes para cambiar de edición.');
              }
              if (!batch) lastId = data.book.id;
              skipped++;
              continue;
            }
            await save('books', data.book.id, data);
            installed.set(data.book.id, data);
            saved++;
            lastId = data.book.id;
          } catch (error) { errors.push(`${file.name}: ${error?.message || 'No se pudo importar'}`); }
        }
      } catch (error) { errors.push(`${selected.name}: ${error?.message || 'No se pudo abrir'}`); }
    }
    try { navigator.storage?.persist?.()?.catch(() => {}); } catch { /* Some browsers handle persistence automatically. */ }
    if (!batch && lastId) await openBook(lastId);
    if (batch) {
      if (dialog.open) dialog.close();
      renderLibrary();
    }
    if (errors.length) notify(`${saved ? `${saved} guardados. ` : ''}${errors[0]}${errors.length > 1 ? ` (${errors.length} errores)` : ''}`);
    else notify(batch ? `${saved} guardados${skipped ? ` · ${skipped} ya estaban instalados` : ''}.` : skipped ? 'Se abrió la copia guardada en este dispositivo.' : 'Libro guardado en este dispositivo.');
  } finally { importing = false; }
});

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready).then(() => { offlineReady = true; }).catch(() => {});
}

try {
  const [books, stored, runs, key, last] = await Promise.all([
    list('books'), load('settings', 'preferences'), savedRuns(), load('settings', 'library-access'), load('settings', 'last-book')
  ]);
  for (const data of books) if (catalogIds.has(data.book.id)) installed.set(data.book.id, data);
  progress = runs;
  accessKey = hasPersonalLibrary && validAccessKey(key) ? key : undefined;
  lastBook = last ?? catalog.find(item => progress.has(item.id) && installed.has(item.id))?.id;
  settings = preferences(stored);
  document.documentElement.dataset.textSize = settings.textSize;
} catch (error) { report(error); }
renderLibrary();

async function activateFromLink() {
  const activation = new URLSearchParams(location.hash.slice(1)).get('acceso');
  if (activation === null) return;
  history.replaceState(null, '', location.pathname + location.search);
  if (hasPersonalLibrary && activation !== accessKey) {
    notify('Activando tu biblioteca personal…');
    try {
      await activateAccess(activation);
      if (!active) renderLibrary();
      notify('Biblioteca personal activada.');
    } catch (error) { showAccess(error.message); }
  }
}
window.addEventListener('hashchange', activateFromLink);
await activateFromLink();
