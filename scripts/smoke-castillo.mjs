import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { chromium, devices, webkit } from 'playwright-core';
import { sceneProduction } from '../src/scene-production.js';

const site = new URL(process.argv[2] ?? 'http://127.0.0.1:4198/');
const local = ['localhost', '127.0.0.1'].includes(site.hostname);
const key = local ? 'x'.repeat(43) : (await readFile('.private/kai-access-key.txt', 'utf8')).trim();
const archive = local ? await readFile('.private/books/07meec.zip') : null;
const safari = process.argv.includes('--webkit');
const engine = safari ? webkit : chromium;
const sections = [1, 45, 57, 70, 76, 117, 135, 158, 203, 221, 229, 234, 239, 271, 283, 288, 296, 325, 336];
const assets = [...new Set(sections.flatMap(section => {
  const { image, ambient, music, effect, dialogue } = sceneProduction('ls-7', String(section));
  return [image, ambient, music, effect, ...dialogue.flatMap(({ portrait, voice }) => [portrait, voice])];
}))];
const expected = await Promise.all(assets.map(async path =>
  createHash('sha256').update(await readFile('dist/' + path)).digest('hex')));
assert.equal(new Set(expected).size, assets.length);

const browser = await engine.launch(safari ? {} : {
  channel: process.env.KAI_BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chromium')
});
try {
  const context = await browser.newContext(devices[safari ? 'iPhone 15' : 'Pixel 7']);
  if (local) {
    // Supply the private edition to local runs while exercising the real import and service-worker cache.
    await context.addInitScript(({ encoded, key }) => {
      const fetchFromBrowser = window.fetch.bind(window);
      window.fetch = (resource, options) => {
        if (resource instanceof URL && resource.hostname.endsWith('.on.aws')) {
          if (options?.headers?.['x-kai-key'] !== key) return Promise.resolve(new Response(null, { status: 401 }));
          const body = resource.pathname.endsWith('/ls-7') ? Uint8Array.from(atob(encoded), char => char.charCodeAt(0)) : 'OK';
          return Promise.resolve(new Response(body));
        }
        return fetchFromBrowser(resource, options);
      };
    }, { encoded: archive.toString('base64'), key });
  }
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(30000);
  const button = (name, parent = page) => parent.getByRole('button', { name, exact: true });
  const scene = id => page.locator('[data-scene="' + id + '"]');
  const choice = name => page.locator('.choice').filter({ hasText: name });
  const saved = () => page.evaluate(async () => (await import('./src/storage.js')).load('runs', 'ls-7'));
  const preference = async value => page.evaluate(value => { Math.random = () => value; }, value);
  const go = async (name, id) => {
    await choice(name).click();
    await scene(id).waitFor();
  };
  const art = id => scene(id).locator('img[src$="/ls-7/' + id + '.jpg"]').evaluate(image => image.decode());
  const setup = async (selected, gearLabels) => {
    await page.getByRole('heading', { name: 'Introducción', exact: true }).waitFor();
    await button('Preparar personaje').click();
    await page.getByRole('heading', { name: 'Prepara tu personaje', exact: true }).waitFor();
    assert.equal(await page.locator('input[name="discipline"]').count(), 10);
    assert.equal(await page.locator('input[name="gear"]').count(), 10);
    for (const name of selected) await page.getByRole('checkbox', { name, exact: true }).check();
    if (selected.includes('Maestría en el Manejo de Armas')) {
      for (const name of ['Espada', 'Daga', 'Arco']) {
        await page.locator('input[name="magnakaiWeapon"]').and(page.getByRole('checkbox', { name, exact: true })).check();
      }
    }
    for (const label of gearLabels) await page.locator('label').filter({ hasText: label }).locator('input[name="gear"]').check();
    await preference(.99);
    await button('Comenzar aventura').click();
    await scene(1).waitFor();
    await art(1);
  };
  const conversation = async () => {
    const speakers = ['Rimoah', 'Paido', 'Paido', 'Paido', 'Ardan', 'Ardan'];
    for (const [index, speaker] of speakers.entries()) {
      const message = page.locator('.chat-message').nth(index);
      await message.waitFor();
      assert.equal(await message.locator('strong').innerText(), speaker);
      assert.equal(await message.getByRole('button', { name: 'Escuchar dramatización' }).count(), 1);
      assert.equal(await page.locator('.choice').count(), 0);
      await message.locator('.chat-avatar').evaluate(image => image.decode());
      await page.locator('.chat-continue').click();
    }
    await choice(/malecón de piedra/iu).waitFor();
  };
  const activate = new URL(site);
  activate.hash = 'acceso=' + key;
  await page.goto(activate.href);
  await page.getByText('Biblioteca personal activada.', { exact: true }).waitFor();
  await button('Opciones de Muerte en el Castillo').click();
  await button('Iniciar lectura', page.getByRole('dialog')).click();
  const gear = [/^Espada · arma$/u, /^Arco · arma$/u, /^Carcaj$/u, /^Poción de Laumspur$/iu, /^3 raciones$/iu];
  await setup(['Medicina', 'Adivinación', 'Maestría en el Manejo de Armas'], gear);
  const run = await saved();
  assert.equal(run.gold, 19);
  assert.equal(run.inventory.filter(item => item === 'Llave mágica').length, 1);
  assert.ok(run.inventory.includes('6 Flechas'));
  assert.deepEqual(new Set(run.magnakaiMasteries), new Set(['Espada', 'Daga', 'Arco']));
  await conversation();
  await go(/malecón de piedra/iu, 135);
  await art(135);
  await go(/usar adivinación/iu, 57);
  await art(57);
  await go(/agarrarte a una de las cuerdas/iu, 203);
  await art(203);
  await go(/sacar tu arma y defenderte/iu, 76);
  await art(76);
  await preference(.49);
  await button('Tirar para el próximo asalto').click();
  await page.getByText(/^Asalto 1 /u).waitFor();
  const venom = (await saved()).bookCombat.last;
  assert.equal(venom.difference, 19 + 3 - 16);
  assert.ok(venom.received > 0 && venom.received % 3 === 0);

  const restart = async () => {
    await button('← Biblioteca').click();
    await button('Opciones de Muerte en el Castillo').click();
    await button('Nueva partida').click();
    await button('Reiniciar').click();
  };
  await restart();
  await setup(['Medicina', 'Control Animal', 'Acometida Psíquica'], gear);
  await conversation();
  await go(/bahía/iu, 288);
  await art(288);
  await go(/luchar con las ratas/iu, 45);
  await art(45);
  const round = button('Tirar para el próximo asalto');
  const surge = button('Usar Acometida Psíquica · −2 de resistencia');
  await preference(.49);
  await surge.click();
  await page.getByText(/^Asalto 1 /u).waitFor();
  const rolled = (await saved()).bookCombat.last;
  assert.equal(rolled.difference, 19 + 2 + 4 - 15);
  assert.ok(rolled.received >= 2);
  assert.equal(await choice(/eludir/iu).count(), 0);
  for (const number of [2, 3]) {
    // Preserve the escape branch even if a high roll could end the encounter early.
    await preference(.69);
    await round.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await go(/eludir/iu, 336);
  await go(/continuar/iu, 221);
  await art(221);
  assert.equal(await choice(/invisibilidad/iu).count(), 0);
  await preference(.69);
  for (const number of [1, 2]) {
    await round.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await go(/eludir el combate/iu, 229);
  await art(229);

  await restart();
  await setup(['Medicina', 'Control Animal', 'Invisibilidad'], gear);
  await conversation();
  await go(/bahía/iu, 288);
  await go(/arrastrar de nuevo/iu, 117);
  await art(117);
  const medicineRoute = choice(/usar medicina/iu);
  await medicineRoute.waitFor();
  await button('Guardar sin conexión').click();
  await page.getByText('Libro disponible sin conexión.', { exact: true }).waitFor();
  await context.setOffline(true);
  const cached = await page.evaluate(async paths => Promise.all(paths.map(async path => {
    const response = await fetch(path);
    if (!response.ok) throw Error(path + ': ' + response.status);
    const digest = await crypto.subtle.digest('SHA-256', await response.arrayBuffer());
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  })), assets);
  assert.deepEqual(cached, expected);
  await go(/tratar de ganar la orilla a nado/iu, 325);
  await art(325);
  await preference(.99);
  await round.click();
  await page.getByText(/^Asalto 1 /u).waitFor();
  assert.ok((await saved()).bookCombat.last.received >= 2);
  const injured = await saved();
  await button('Tomar la poción de Laumspur').click();
  await button('Tomar la poción de Laumspur').waitFor({ state: 'detached' });
  const healed = await saved();
  assert.equal(healed.endurance, Math.min(injured.endurance + 4, injured.initialEndurance));
  assert.equal(healed.inventory.some(item => /poción de laumspur/iu.test(item)), false);
  await go(/sobrevives a la pelea/iu, 158);

  await restart();
  const extraSupplies = gear.map(label => label.source === '^Arco · arma$' ? /^Cuerda$/iu : label);
  await setup(['Medicina', 'Control Animal', 'Invisibilidad'], extraSupplies);
  await conversation();
  await go(/bahía/iu, 288);
  await go(/arrastrar de nuevo/iu, 117);
  await go(/usar medicina/iu, 234);
  await art(234);
  await go(/continuar/iu, 158);
  await art(158);
  assert.equal(await page.locator('.choice').count(), 0);
  assert.equal((await saved()).inventory.some(item => /^3 raciones$/iu.test(item)), false);
  await button('Perder Poción de laumspur').click();
  await page.getByText('Elige el último objeto que perdiste en el agua.').waitFor();
  assert.equal(await page.locator('.choice').count(), 0);
  await button('Perder Cuerda').click();
  await choice(/escapar hacia la base rocosa/iu).waitFor();
  assert.ok((await saved()).inventory.includes('Llave mágica'));
  assert.ok((await saved()).inventory.includes('6 Flechas'));
  await go(/escapar hacia la base rocosa/iu, 41);

  await restart();
  await setup(['Medicina', 'Control Animal', 'Invisibilidad'], gear);
  await conversation();
  await go(/bahía/iu, 288);
  await go(/trepar por las rocas/iu, 336);
  await go(/continuar/iu, 221);
  const beforeEscape = await saved();
  await go(/invisibilidad/iu, 70);
  await art(70);
  const afterEscape = await saved();
  assert.equal(afterEscape.endurance, beforeEscape.endurance);
  assert.equal(afterEscape.bookCombat, beforeEscape.bookCombat);
  await restart();
  await setup(['Maestría en el Manejo de Armas', 'Acometida Psíquica', 'Invisibilidad'], gear);
  await conversation();
  await go(/bahía/iu, 288);
  await go(/luchar con las ratas/iu, 45);
  await surge.click();
  await go(/vences en el combate/iu, 283);
  await art(283);
  await go(/escalar las abruptas rocas/iu, 336);
  await go(/continuar/iu, 221);
  for (let number = 1; number <= 6 && !await choice(/vences en el combate/iu).count(); number++) {
    await surge.click();
    await page.getByText(new RegExp('^Asalto ' + number + ' ', 'u')).waitFor();
  }
  await go(/vences en el combate/iu, 271);
  await art(271);
  await button('Guardar la Llave de Oro').click();
  await button('Guardar la Llave de Oro').waitFor({ state: 'detached' });
  assert.equal((await saved()).inventory.filter(item => item === 'Llave de Oro').length, 1);
  assert.deepEqual(errors, []);
  console.log(`${engine.name()} · ${sections.length} escenas · ${assets.length} recursos verificados sin conexión · chat, equipo y ramas`);
} finally {
  await browser.close();
}
