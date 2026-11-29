import { catalog, demo } from './catalog.js';
import { categories, advance, applyCombatRound, newRun, validRun } from './engine.js';
import { collectionFile, importBook, unpackCollection } from './import.js';
import { list, load, remove, restoreRecords, save, savedRuns } from './storage.js';
import { playScene, playEffect, stopAudio, unlockAudio } from './audio.js';
import { narrate, stopNarration } from './narration.js';
import { sceneComposition, scenePresentation } from './scene-effects.js';
import { tableRule, rollTable } from './table-roll.js';
import { readingContent } from './conversation.js';
import { combatAsset, combatEffects } from './combat-audio.js';
import { defaultPreferences, makeBackup, preferences, readBackup } from './backup.js';
import { editionFingerprint } from './edition.js';
import { addAttachment } from './personal-media.js';
import { jumpToSection, routeStatus } from './navigation.js';
import { fetchBook, hasPersonalLibrary, validAccessKey, verifyAccess } from './private-library.js';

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

function notify(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  status.hidden = false;
  const dialogNote = dialogContent.querySelector('.dialog-note');
  if (dialog.open && dialogNote) { dialogNote.textContent = message; dialogNote.hidden = false; }
  statusTimer = setTimeout(() => { status.hidden = true; }, 4300);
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
    ...children, element('p', { role: 'status', class: 'dialog-note', hidden: true }));
  dialog.setAttribute('aria-labelledby', 'dialog-title');
  if (!dialog.open) dialog.showModal();
}

const external = (href, label, className = '') => element('a', { href, target: '_blank', rel: 'noopener noreferrer', class: className }, label);
const findBook = id => id === 'demo' ? { book: demo, media: {} } : installed.get(id) ?? (onlineBook?.book.id === id ? onlineBook : null);

function showAccess(after, intro = 'Activa tu biblioteca una vez en este dispositivo con tu enlace personal o su clave.') {
  const form = element('form', { onsubmit: async event => {
    event.preventDefault();
    const submit = event.submitter;
    submit.disabled = true;
    try {
      const key = String(new FormData(form).get('key')).trim();
      await activateAccess(key);
      dialog.close();
      if (after) await after();
      else { renderLibrary(); notify('Biblioteca personal activada.'); }
    } catch (error) { report(error); } finally { submit.disabled = false; }
  } }, element('label', { class: 'field' }, 'Clave personal',
    element('input', { type: 'password', name: 'key', maxlength: 43, required: true, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false' })),
  element('button', { class: 'primary' }, 'Activar biblioteca'));
  showDialog('Activar biblioteca personal', element('p', {}, intro), form);
}

async function activateAccess(key) {
  if (!validAccessKey(key)) throw new Error('Revisa tu clave personal e inténtalo de nuevo.');
  await verifyAccess(key);
  await save('settings', 'library-access', key);
  accessKey = key;
}

async function acquire(slot, persist = false) {
  let data = findBook(slot.id);
  if (!data) {
    data = await fetchBook(slot, accessKey);
    onlineBook = data;
  }
  if (persist && !installed.has(slot.id)) {
    await save('books', slot.id, data);
    installed.set(slot.id, data);
    try { navigator.storage?.persist?.()?.catch(() => {}); } catch { /* Some browsers handle persistence automatically. */ }
  }
  return data;
}

async function prepare(slot, action) {
  if (fetching || changing) return;
  fetching = true;
  const revision = viewRevision;
  try {
    const opensRemote = !findBook(slot.id);
    if (opensRemote) notify(action === 'download' ? 'Guardando el libro en este dispositivo…' : 'Abriendo el libro…');
    const data = await acquire(slot, action === 'download');
    if (revision !== viewRevision) return;
    if (opensRemote) status.hidden = true;
    if (action === 'download') {
      if (active) renderReader();
      else await openBook(slot.id);
      notify('Libro disponible sin conexión.');
      return;
    }
    if (action === 'rules') return showReference(data);
    await openBook(slot.id);
    if (action === 'restart' && active?.book.id === slot.id && progress.has(slot.id)) confirmRestart();
  } catch (error) { report(error); } finally { fetching = false; }
}

function downloadOptions(slot) {
  const canSave = accessKey || findBook(slot.id);
  if (canSave) return prepare(slot, 'download');
  showDialog('Guardar sin conexión', element('p', {}, hasPersonalLibrary ?
    'Activa tu biblioteca personal para guardar el libro aquí directamente.' :
    'Descarga el libro de Proyecto Aon y selecciónalo desde Archivos.'),
  hasPersonalLibrary ? button('Activar acceso personal', () => showAccess(() => prepare(slot, 'download')), 'primary') : null,
  element('details', {}, element('summary', {}, 'Usar un archivo del libro'),
    element('p', {}, 'Si ya lo tienes, selecciónalo tal como lo descargaste.'),
    element('div', { class: 'actions' }, button('Seleccionar archivo', () => pick(slot)), external(slot.download, 'Descargar desde Proyecto Aon ↗'))));
}

function readAction(slot, className = 'primary') {
  const available = findBook(slot.id) || accessKey;
  const saved = progress.has(slot.id);
  if (available) return button(saved ? 'Continuar' : 'Iniciar lectura', () => prepare(slot, 'read'), className);
  return external(slot.online, 'Leer en línea ↗', `${className} link-button`);
}

function rulesAction(slot) {
  return findBook(slot.id) || accessKey ? button('Reglas', () => prepare(slot, 'rules'), 'quiet') :
    external(slot.rules, 'Reglas ↗', 'quiet link-button');
}

function showBook(slot) {
  const saved = progress.get(slot.id);
  const stored = installed.has(slot.id);
  showDialog(slot.title, cover(slot.backdrop, { class: 'source-art' }),
    element('p', {}, stored ? 'Disponible sin conexión' : 'Lectura en español'),
    saved ? element('p', {}, `Tu partida está en la sección ${saved.scene}.`) : null,
    element('div', { class: 'actions' }, readAction(slot),
      stored ? null : button('Guardar sin conexión', () => downloadOptions(slot)), rulesAction(slot)),
    element('div', { class: 'actions' },
      saved && (findBook(slot.id) || accessKey) ? button('Nueva partida', () => prepare(slot, 'restart'), 'quiet') : null,
      button('Cargar partida', () => showLoad(slot), 'quiet'),
      external(slot.source, 'Proyecto Aon ↗', 'quiet link-button')));
}

function showLoad(slot) {
  const canLoad = findBook(slot.id) || accessKey;
  showDialog('Cargar partida', element('p', {}, 'Abre un archivo de partida de este libro o restaura un respaldo completo.'),
    canLoad ? button('Elegir archivo de partida', () => pickRun(slot), 'primary') :
      button('Preparar libro primero', () => downloadOptions(slot), 'primary'),
    button('Restaurar respaldo', pickBackup));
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
  for (const url of objectUrls.values()) URL.revokeObjectURL(url);
  objectUrls.clear();
  updateMode(section);
  const extras = [...installed.values()].filter(({ book }) => !catalog.some(item => item.id === book.id));
  const first = catalog.find(item => item.id === lastBook) ?? catalog[0];
  const current = progress.get(first.id);
  const stored = installed.has(first.id);
  const currentLabel = [current && (findBook(first.id) || accessKey) ? `Sección ${current.scene}` : null,
    stored ? 'Disponible sin conexión' : 'Lectura en línea · Español'].filter(Boolean).join(' · ');
  main.replaceChildren(element('div', { class: 'library-layout' },
    element('section', { class: 'hero', 'aria-labelledby': 'home-title' }, cover(first.backdrop, { class: 'hero-art', fetchpriority: 'high' }),
      element('div', { class: 'hero-content' },
        element('p', { class: 'eyebrow' }, `${first.saga} · Libro ${first.number}`), element('h1', { id: 'home-title' }, first.title),
        element('p', { class: 'hero-copy' }, currentLabel),
        element('div', { class: 'actions hero-primary' }, readAction(first), stored ?
          button('Opciones del libro', () => showBook(first)) : button('Guardar sin conexión', () => downloadOptions(first))),
        element('div', { class: 'actions hero-tools' }, rulesAction(first),
          button('Cargar partida', () => showLoad(first), 'quiet'), button('Instalar app', showInstall, 'quiet')))),
    element('section', { class: 'catalog-section', 'aria-labelledby': 'books-heading' },
      element('div', { class: 'section-head' }, element('div', {}, element('h2', { id: 'books-heading', tabindex: '-1' }, 'Biblioteca'),
        element('p', {}, `${catalog.filter(item => installed.has(item.id)).length} de 12 volúmenes guardados`))),
      element('div', { class: 'book-grid' }, catalog.map(card)),
      extras.length ? element('div', { class: 'extra-books' }, element('h3', {}, 'Otros libros importados'), extras.map(({ book }) => button(book.title, () => openBook(book.id)))) : null,
      element('div', { class: 'actions library-tools' }, hasPersonalLibrary && !accessKey ? button('Activar acceso personal', () => showAccess(), 'quiet') : null,
        button('Importar libros', () => pick(), 'quiet'), button('Abrir aventura', () => openBook('demo'), 'quiet')))));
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

async function openBook(id) {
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
    const compatible = validRun(active.book, saved) && (!saved.edition || saved.edition === edition);
    run = { ...(compatible ? saved : newRun(active.book)), edition };
    updateMode('reader');
    if (catalog.some(item => item.id === id)) {
      lastBook = id;
      save('settings', 'last-book', id).catch(report);
      if (!saved) await commit(run);
      if (revision !== viewRevision) return;
    }
    if (dialog.open) dialog.close();
    renderReader(true);
    updateAudio();
    if (saved?.edition && saved.edition !== edition) notify('Hay una partida guardada para otra edición de este libro.');
  } catch (error) { report(error); }
}

function commit(next) {
  const id = active.book.id;
  const edition = next.edition ?? run.edition;
  const stored = { ...next, edition };
  const write = saveQueue.then(() => save('runs', id, stored)).then(() => { progress.set(id, stored); });
  saveQueue = write.catch(() => {});
  return write;
}

async function choose(index) {
  if (changing || !active) return;
  const check = active.book.scenes[run.scene].choices?.[index]?.check;
  const next = advance(active.book, run, index);
  await applyTurn(next, { dice: check && next !== run ? { value: next.last.roll, sides: check.sides } : null });
}

function chance(rule) {
  if (changing || !active) return;
  const next = rollTable(active.book, run, rule);
  return applyTurn(next, { dice: { value: next.tableRoll ?? next.last.roll, sides: 10 } });
}

async function showDice({ value, sides }) {
  const face = element('span', { class: 'dice-face' });
  const overlay = element('div', { class: 'dice-overlay', 'aria-hidden': 'true' },
    face, element('span', { class: 'dice-label' }, `D${sides}`));
  document.body.append(overlay);
  if (audioEnabled && settings.volume.efectos) playEffect('media/event-dice.wav', settings.volume.efectos * 0.55).catch(() => {});
  try {
    await new Promise(resolve => setTimeout(resolve, 560));
    if (!overlay.isConnected) return;
    overlay.classList.add('dice-landed');
    face.textContent = value;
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
    if (dice && settings.diceAnimation && !matchMedia('(prefers-reduced-motion: reduce)').matches) await showDice(dice);
    if (revision !== viewRevision) return;
    if (next.turn !== run.turn || focusDialogue) stopNarration();
    run = next;
    main.inert = false;
    renderReader(!focusDialogue);
    if (focusDialogue) main.querySelector('.chat-continue, .reader-next button')?.focus();
    changing = false;
    updateAudio();
  } catch (error) { report(error); if (revision === viewRevision) renderReader(); }
  finally { changing = false; main.inert = false; }
}

function updateAudio() {
  if (!active) return;
  if (!audioEnabled) { stopAudio(); return; }
  const revision = viewRevision;
  const currentTurn = run.turn;
  const scene = active.book.scenes[run.scene];
  const profile = scenePresentation(active.book.id, scene, run.last?.automatic ? run.last.label : '', run.last?.combatEffect);
  const authored = scene.audio ?? [];
  const step = run.dialogueStep ?? 0;
  const spoken = readingContent(scene, active.book.mode === 'manual').lines[step];
  const voice = spoken?.audio ? [{ src: spoken.audio, category: 'voces', frequency: 'entrada', key: `dialogue-${step}` }] : [];
  const layers = [[profile.ambient, 'ambiente'], [profile.music, 'musica']].flatMap(([src, category]) =>
    src && !authored.some(clip => clip.category === category) ? [{ src, category, loop: true }] : []);
  if ((active.book.mode === 'manual' || run.last?.combatEffect) && !authored.some(clip => clip.category === 'efectos')) {
    if (profile.effect) layers.push({ src: profile.effect, category: 'efectos', frequency: 'entrada' });
    if (profile.secondary) layers.push({ src: profile.secondary, category: 'efectos', frequency: 'entrada', key: 'context-secondary', delay: 1550, strength: 0.5 });
  }
  const audioScene = { ...scene, audio: [...authored, ...layers, ...voice] };
  playScene({ scene: audioScene, run, settings, resolveMedia: path => layers.some(clip => clip.src === path) ? path : resolveMedia(path),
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
  const messages = visible.map(index => {
    const line = lines[index];
    const portrait = resolveMedia(line.image ?? scene.character);
    return element('li', { class: `chat-message${line.side === 'right' ? ' chat-right' : ''}` },
      portrait ? cover(portrait, { class: 'chat-avatar' }) : element('span', { class: 'chat-avatar chat-avatar-generic', 'aria-hidden': 'true' }),
      element('div', { class: 'chat-bubble' }, element('strong', {}, line.speaker), element('p', {}, line.text),
        button('Escuchar mensaje', () => {
          const audio = resolveMedia(line.audio);
          if (!audio) return readAloud([line.text], line.speaker);
          if (!settings.volume.voces) return notify('Sube el volumen de Voces en Ajustes.');
          unlockAudio();
          playEffect(audio, settings.volume.voces).catch(report);
        }, 'quiet chat-listen')));
  });
  return element('section', { class: 'conversation', 'aria-label': 'Conversación' },
    element('ol', { class: 'chat-messages', 'aria-live': 'polite' }, messages),
    indices.includes(step) ? button('Continuar', () => {
      if (!changing) applyTurn({ ...run, dialogueStep: step + 1 }, { focusDialogue: true });
    }, 'primary chat-continue') : null);
}

function renderReader(focus = false) {
  const { book } = active;
  const scene = book.scenes[run.scene];
  const profile = scenePresentation(book.id, scene, run.last?.automatic ? run.last.label : '', run.last?.combatEffect);
  const fallback = profile.image;
  const artwork = resolveMedia(scene.image);
  const art = artwork ?? fallback;
  const title = element('h1', { tabindex: '-1' }, scene.title || `Sección ${run.scene}`);
  const composition = artwork ? null : sceneComposition(book.id, run.scene, profile);
  const sceneArt = art ? element('div', { class: artwork && !book.original ? 'scene-art edition-art' : composition ? 'scene-art composed-art' : 'scene-art' }, cover(art, { fetchpriority: 'high' })) : null;
  if (composition) {
    sceneArt.style.setProperty('--scene-wash', `url("${new URL(composition.wash, document.baseURI).href}")`);
    sceneArt.style.setProperty('--scene-position', `${composition.horizontal}% ${composition.vertical}%`);
    sceneArt.style.setProperty('--scene-hue', `${composition.hue}deg`);
    sceneArt.style.setProperty('--scene-strength', String(composition.strength));
  }
  const result = run.tableRoll ?? run.last?.roll;
  const qualifier = run.tableRoll != null || run.last?.success == null ? '' : run.last.success ? 'Éxito · ' : 'Fallo · ';
  const last = result == null ? null : element('p', { class: `result${qualifier ? run.last.success ? ' success' : ' failure' : ''}`, role: 'status' }, `${qualifier}Tirada ${result}`);
  const rule = book.mode === 'manual' ? tableRule(scene) : null;
  const roll = rule ? button(rule.routes ? 'Tirar y continuar' : 'Tirar en la tabla de azar', () => chance(rule), 'primary') : null;
  const choiceList = (scene.choices ?? []).map((choice, index) => button([
    element('span', {}, choice.label), element('span', { 'aria-hidden': 'true' }, '↗')
  ], () => choose(index), 'choice', { disabled: !(choice.requires ?? []).every(item => run.inventory.includes(item)) }));
  const { parts, lines } = readingContent(scene, book.mode === 'manual');
  const step = run.dialogueStep ?? 0;
  const prose = parts.flatMap(part => part.text == null ? [] : [part.text]);
  const route = book.mode === 'manual' ? routeStatus(scene) : null;
  const jump = ['manual', 'linked-special', 'unlinked'].includes(route) ? button('Ir a una sección', showSectionJump, 'secondary') : null;
  const next = rule?.routes ? element('div', { class: 'actions end reader-next' }, roll, jump) : choiceList.length || roll ?
    element('div', { class: 'choices reader-next', 'aria-label': 'Decisiones' }, roll, choiceList, jump) :
    element('div', { class: 'actions end reader-next' }, jump, button('Volver a la biblioteca', () => renderLibrary('library'), jump ? 'quiet' : 'primary'), button('Reiniciar partida', confirmRestart, 'quiet'));
  const downloadable = catalog.find(item => item.id === book.id && !installed.has(book.id));
  main.replaceChildren(element('div', { class: 'reader-layout' },
    element('div', { class: 'reader-top' }, button('← Biblioteca', () => renderLibrary('library'), 'quiet'),
      element('div', { class: 'actions' }, button(audioEnabled ? 'Silenciar' : 'Activar sonido', toggleSound, 'quiet'),
        book.mode === 'manual' || book.reference?.length ? button('Guía', () => showReference(), 'quiet') : null, button('Ficha', showSheet, 'secondary'))),
    element('article', { class: 'reading' }, element('p', { class: 'eyebrow' }, book.title), title, last,
      downloadable ? button('Guardar sin conexión', () => downloadOptions(downloadable), 'secondary reader-download') : null,
      run.last?.automatic ? element('p', { class: 'route-result' }, run.last.label) : null,
      sceneArt,
      book.mode === 'manual' && prose.length ? element('div', { class: 'actions narration-tools' },
        button('Escuchar escena', () => readAloud(prose), 'quiet'), button('Detener lectura', stopNarration, 'quiet')) : null,
      element('div', { class: 'story-text' }, parts.map(part => part.chat ? showConversation(part.chat, lines, scene, step) : element('p', {}, part.text))),
      (scene.gallery ?? []).map(path => cover(resolveMedia(path), { class: 'reference-art', loading: 'lazy' })),
      step >= lines.length ? next : null)));
  if (focus) { window.scrollTo(0, 0); title.focus({ preventScroll: true }); }
}

function showReference(data = active) {
  const inReader = data === active;
  const references = data.book.reference ?? [];
  showDialog('Reglas y guía', inReader && data.book.mode === 'manual' ? button('Ir a una sección', showSectionJump) : null,
    ...references.map(section => element('details', { class: 'reference-section', open: !inReader && section.key === 'gamerulz' },
    element('summary', {}, section.title), ...section.text.map(line => element('p', {}, line)),
    ...section.images.map(path => cover(resolveMedia(path, data), { class: 'reference-art', alt: section.title, loading: 'lazy' })) )),
    references.length ? null : element('p', {}, 'Consulta las instrucciones en el texto de cada sección.'));
}

function showSectionJump() {
  const { book } = active;
  const form = element('form', { onsubmit: event => {
    event.preventDefault();
    if (changing || !active || active.book !== book) return;
    const target = String(new FormData(event.currentTarget).get('section')).trim();
    const next = jumpToSection(book, run, target);
    if (next === run) return notify(target === run.scene ? 'Ya estás en esa sección.' : 'Ese número de sección no existe en este libro.');
    dialog.close();
    applyTurn(next);
  } }, element('label', { class: 'field' }, 'Número de sección', element('input', { name: 'section', type: 'text', inputmode: 'numeric', pattern: '[0-9]+', required: true })),
  element('button', { class: 'primary' }, 'Abrir sección'));
  showDialog('Ir a una sección', element('p', {}, 'Escribe el número que obtuviste siguiendo las instrucciones del libro.'), form);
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

function showSheet() {
  const { book } = active;
  const field = (title, key, type = 'text') => element('label', { class: 'field' }, title,
    element('input', { name: key, type, min: type === 'number' ? 0 : null, value: run[key], maxlength: type === 'text' ? 120 : null }));
  const form = element('form', { onsubmit: async event => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const terms = key => [...new Set(String(values.get(key)).split(',').map(item => item.trim()).filter(Boolean))];
    const skill = values.get('combatSkill');
    const next = { ...run, endurance: Number(values.get('endurance')), gold: Number(values.get('gold')),
      combatSkill: skill === '' ? null : Number(skill), disciplines: terms('disciplines'), notes: String(values.get('notes')), inventory: terms('inventory') };
    if (!validRun(book, next)) return notify('Usa números enteros no negativos en la ficha.');
    try { await commit(next); run = next; dialog.close(); renderReader(); } catch (error) { report(error); }
  } }, element('div', { class: 'stats' }, field('Resistencia', 'endurance', 'number'), field('Oro', 'gold', 'number'), field('Destreza de combate', 'combatSkill', 'number')),
    element('label', { class: 'field' }, 'Disciplinas (separadas por comas)', element('input', { name: 'disciplines', value: (run.disciplines ?? []).join(', '), maxlength: 2000 })),
    element('label', { class: 'field' }, 'Inventario (separado por comas)', element('input', { name: 'inventory', value: run.inventory.join(', '), maxlength: 3000 })),
    element('label', { class: 'field' }, 'Notas', element('textarea', { name: 'notes', rows: 4, maxlength: 8000 }, run.notes)),
    element('div', { class: 'actions' }, element('button', { class: 'primary' }, 'Guardar ficha'), button('Exportar partida', exportRun, 'secondary'), button('Restaurar partida', () => pickRun(), 'secondary')));
  showDialog('Ficha de aventura', book.mode === 'manual' ? element('p', {}, 'Anota aquí el equipo, las disciplinas y los ajustes que indique el libro.') : null,
    form, run.inventory.includes('Soga de cáñamo') ? cover('media/rope.jpg', { class: 'inventory-art', alt: 'Soga de cáñamo enrollada' }) : null,
    book.mode === 'manual' ? button('Número al azar (0 a 9)', () => {
      if (changing) return;
      dialog.close();
      chance({ routes: null });
    }, 'quiet') : null,
    button('Registrar ronda', showCombatRound),
    element('details', {}, element('summary', {}, 'Efectos de combate'), element('div', { class: 'actions combat-previews' },
      Object.entries(combatEffects).map(([id, { label }]) => button(label, () => {
        if (!settings.volume.efectos) return notify('Sube el volumen de Efectos en Ajustes.');
        unlockAudio();
        playEffect(combatAsset(id), settings.volume.efectos).catch(report);
      }, 'secondary')))),
    book.original ? null : button('Personalizar escena', editSceneMedia, 'secondary'),
    book.license ? element('details', {}, element('summary', {}, 'Licencia de la edición'), element('p', {}, book.license)) : null, button('Reiniciar partida', confirmRestart, 'quiet'));
}

function showCombatRound() {
  const current = run.combat?.scene === run.scene ? run.combat : null;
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
      await commit(next);
      run = next;
      renderReader();
      showCombatRound();
      notify(`Ronda registrada. Tu resistencia: ${next.endurance}. Rival: ${next.combat.enemy}.`);
      const effect = next.combat.received ? 'damage' : next.combat.dealt ? 'hit' : null;
      if (audioEnabled && effect) await playEffect(combatAsset(effect), settings.volume.efectos);
    } catch (error) { report(error); } finally { submit.disabled = false; }
  } }, number('enemy', 'Resistencia del rival antes de la ronda', current?.enemy),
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

function confirmRestart() {
  showDialog('¿Reiniciar esta partida?', element('p', {}, 'Volverás al comienzo y se borrará el progreso de esta partida.'), button('Reiniciar', async () => {
    try {
      const next = { ...newRun(active.book), edition: run.edition };
      await commit(next);
      stopAudio();
      run = next;
      dialog.close();
      renderReader(true);
      updateAudio();
    } catch (error) { report(error); }
  }, 'primary'));
}

const backupBooks = () => new Map([...(onlineBook ? [[onlineBook.book.id, onlineBook]] : []), ...installed, ['demo', { book: demo, media: {} }]]);

async function exportBackup() {
  try {
    await saveQueue;
    download('senderos-kai-respaldo.zip', await makeBackup(backupBooks(), await savedRuns(), settings));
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

function showSettings() {
  const sliders = categories.map(category => element('label', { class: 'field' }, names[category],
    element('input', { type: 'range', min: 0, max: 1, step: 0.05, value: settings.volume[category], oninput: event => {
      settings.volume[category] = Number(event.target.value);
      updateAudio();
    }, onchange: () => save('settings', 'preferences', settings).catch(report) })));
  const localBooks = [...installed.values()].map(({ book }) => element('div', { class: 'stored-row' }, element('span', {}, book.title), button('Quitar copia', () => confirmRemoval(book), 'quiet')));
  showDialog('Ajustes', element('fieldset', {}, element('legend', {}, 'Volumen'), sliders),
    element('label', { class: 'checkbox-field' }, element('input', { type: 'checkbox', checked: settings.diceAnimation, onchange: event => {
      settings.diceAnimation = event.target.checked;
      save('settings', 'preferences', settings).catch(report);
    } }), 'Animar los dados'),
    element('label', { class: 'field' }, 'Tamaño de lectura', element('select', { 'aria-label': 'Tamaño de lectura', onchange: event => {
      settings.textSize = event.target.value;
      document.documentElement.dataset.textSize = settings.textSize;
      save('settings', 'preferences', settings).catch(report);
    } }, Object.entries({ normal: 'Normal', grande: 'Grande', 'muy-grande': 'Muy grande' }).map(([value, label]) =>
      element('option', { value, selected: settings.textSize === value }, label)))),
    element('fieldset', {}, element('legend', {}, 'Respaldo personal'),
      element('p', {}, 'Guarda tus partidas, ajustes y recursos personales. Conserva también los archivos de los libros para restaurar la biblioteca.'),
      element('div', { class: 'actions' }, button('Exportar respaldo', exportBackup), button('Restaurar respaldo', pickBackup))),
    element('p', {}, offlineReady ? 'La app está preparada para abrirse sin conexión.' : 'Abre la app con conexión para preparar la copia local.'),
    localBooks.length ? element('div', { class: 'stored-books' }, element('h3', {}, 'Archivos en este dispositivo'), localBooks) : null,
    button('Instalar app', showInstall, 'secondary'));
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
  showDialog('Instalar Senderos del Kai',
    element('ol', { class: 'install-steps' },
      element('li', {}, element('strong', {}, 'iPhone'), element('p', {}, 'En Safari, toca Compartir y luego Añadir a pantalla de inicio.')),
      element('li', {}, element('strong', {}, 'Android'), element('p', {}, 'En el menú del navegador, toca Instalar aplicación o Añadir a pantalla de inicio.'))),
    element('p', {}, 'Para llevarte la lectura, usa «Guardar sin conexión» en el libro.'));
}

window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; });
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
  for (const data of books) installed.set(data.book.id, data);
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
    } catch (error) { showAccess(undefined, error.message); }
  }
}
window.addEventListener('hashchange', activateFromLink);
await activateFromLink();
