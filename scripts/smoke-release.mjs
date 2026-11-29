import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, devices, webkit } from 'playwright-core';
import { catalog } from '../src/catalog.js';

const url = process.argv[2] ?? 'http://127.0.0.1:4173/';
const collection = resolve(process.argv[3] ?? '.private/collections/senderos-kai-libros.zip');
const image = resolve('media/detail-fire.jpg');
const voice = resolve('media/event-wind.wav');
const engines = [
  [chromium, { channel: process.env.KAI_BROWSER_CHANNEL ?? (process.platform === 'win32' ? 'msedge' : 'chromium') }, devices['Pixel 7']],
  [webkit, {}, devices['iPhone 15']]
];

async function setup(browser, device) {
  const context = await browser.newContext(device);
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  await page.goto(url);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), null, { timeout: 60000 });
  const button = name => page.getByRole('button', { name, exact: true });
  const label = name => page.getByLabel(name, { exact: true });
  const selectorFile = async (name, file) => {
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), button(name).click()]);
    await chooser.setFiles(file);
  };
  const importCollection = async () => {
    await selectorFile('Importar libros', collection);
    await page.getByText('12 de 12 volúmenes guardados', { exact: true }).waitFor({ timeout: 60000 });
  };
  return { context, page, button, label, selectorFile, importCollection };
}

await Promise.all(engines.map(async ([engine, options, device]) => {
  const browser = await engine.launch(options);
  try {
    const source = await setup(browser, device);
    const { page, context, button, label } = source;
    await context.setOffline(true);
    await page.reload();
    await source.importCollection();
    for (const slot of catalog.slice(1)) {
      await button(`Opciones de ${slot.title}`).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Iniciar lectura', exact: true }).click();
      await page.getByRole('heading', { name: 'Introducción', exact: true }).waitFor();
      await button('Preparar personaje').click();
      const disciplines = page.locator('input[name="discipline"]');
      await disciplines.last().waitFor();
      assert.equal(await disciplines.count(), 10);
      const required = slot.saga === 'Kai' ? 5 : 3;
      await page.getByText(`Elige ${required} disciplinas.`, { exact: true }).waitFor();
      for (let index = 0; index < required; index++) await disciplines.nth(index).check();
      const gear = page.locator('input[name="gear"]');
      const chooseGear = [0, 2, 2, 6, 4, 5, 5, 5, 5, 5, 6, 6][slot.number - 1];
      const count = await gear.count();
      assert.ok(count >= chooseGear);
      let weapons = 0;
      let selected = 0;
      for (let index = 0; index < count && selected < chooseGear; index++) {
        const weapon = (await gear.nth(index).locator('..').innerText()).includes('· arma');
        if (weapon && weapons === 2) continue;
        await gear.nth(index).check();
        weapons += Number(weapon);
        selected++;
      }
      if (slot.number === 1) {
        await button('Sortear objeto').click();
        await page.locator('[data-starting-item]').filter({ hasText: /\S/u }).waitFor();
      }
      await button('Comenzar aventura').click();
      await page.locator('[data-scene="1"]').waitFor();
      assert.ok(!(await page.locator('.choice').allTextContents()).some(text => /\b(?:página|sección)\s+\d+/iu.test(text)));
      await button('Ficha').click();
      assert.match(await label('Destreza de combate').inputValue(), /^1[0-9]$/);
      assert.equal((await label('Disciplinas (separadas por comas)').inputValue()).split(',').length, required);
      await button('Cerrar').click();
      await button('← Biblioteca').click();
    }
    await button('Opciones de Huida de la Oscuridad').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Iniciar lectura', exact: true }).click();
    await page.getByRole('heading', { name: 'Introducción', exact: true }).waitFor();
    assert.ok((await page.locator('.story-text').innerText()).length > 200);
    await button('Preparar personaje').click();
    await button('Comenzar aventura').click();
    await page.getByText('Elige 5 disciplinas para iniciar la partida.', { exact: true }).waitFor();
    const disciplines = page.locator('input[name="discipline"]');
    for (const index of [0, 1, 3, 4]) await disciplines.nth(index).check();
    await page.getByRole('checkbox', { name: 'Dominio en el manejo de armas' }).check();
    await page.getByText('5 de 5 seleccionadas', { exact: true }).waitFor();
    assert.equal(await page.getByRole('checkbox', { name: 'Sexto sentido' }).isDisabled(), true);
    await page.evaluate(() => { Math.random = () => .65; });
    await button('Sortear objeto').click();
    await page.locator('[data-starting-item]').filter({ hasText: 'Poción curativa' }).waitFor();
    await button('Comenzar aventura').click();
    await page.locator('[data-scene="1"]').waitFor();
    assert.deepEqual(await page.locator('.choice span:first-child').allTextContents(), ['Tomar el camino de la derecha', 'Seguir el camino de la izquierda']);
    await button('Ficha').click();
    await page.getByText(/Arma que dominas: Hacha.*\+2/iu).waitFor();
    const recorded = label('Disciplinas (separadas por comas)');
    await recorded.fill((await recorded.inputValue()).replace('Curación', 'Sexto sentido'));
    await button('Guardar ficha').click();
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    await page.getByRole('button', { name: /Usar Sexto sentido/iu }).waitFor();
    assert.ok(!(await page.locator('.reading').innerText()).match(/\b(?:página|sección|número)\s+(?:141|85|275)\b/iu));
    await page.getByRole('button', { name: /Tomar el camino de la derecha/iu }).click();
    await page.locator('[data-scene="85"]').waitFor();
    await button('← Biblioteca').click();
    await button('Opciones de Huida de la Oscuridad').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Nueva partida', exact: true }).click();
    await button('Reiniciar').click();
    await page.getByRole('heading', { name: 'Introducción', exact: true }).waitFor();
    await button('Preparar personaje').click();
    await page.getByText('0 de 5 seleccionadas', { exact: true }).waitFor();
    for (const index of [0, 1, 2, 3, 4]) await disciplines.nth(index).check();
    await button('Sortear objeto').click();
    await page.locator('[data-starting-item]').filter({ hasText: /\S/u }).waitFor();
    await button('Comenzar aventura').click();
    await page.locator('[data-scene="1"]').waitFor();
    await button('Usar Sexto sentido').click();
    await page.locator('[data-scene="141"]').waitFor();
    const resumeFirstVolume = async (scene, inventory) => {
      await page.evaluate(async ({ scene, inventory }) => {
        const { load, save } = await import('./src/storage.js');
        const current = await load('runs', 'ls-1');
        await save('runs', 'ls-1', { ...current, scene, inventory, dialogueStep: 0 });
      }, { scene, inventory });
      await page.reload();
      await button('Continuar').click();
      await page.locator(`[data-scene="${scene}"]`).waitFor();
    };
    await resumeFirstVolume('287', []);
    assert.equal(await button('Abrirte paso con el hacha').count(), 0);
    await resumeFirstVolume('287', ['Hacha']);
    await button('Abrirte paso con el hacha').click();
    await page.locator('[data-scene="330"]').waitFor();
    await button('Ficha').click();
    await button('Reiniciar partida').click();
    await button('Reiniciar').click();
    await page.getByRole('heading', { name: 'Introducción', exact: true }).waitFor();
    await page.evaluate(async () => {
      const { load, save } = await import('./src/storage.js');
      const prior = await load('runs', 'ls-1');
      await save('runs', 'ls-1', { ...prior, phase: 'story', scene: '24', turn: 1 });
    });
    await page.reload();
    await button('Continuar').click();
    await page.locator('[data-scene="24"]').waitFor();
    await button('Continuar').waitFor();

    await button('Ficha').click();
    await label('Destreza de combate').fill('17');
    await label('Disciplinas (separadas por comas)').fill('Prueba de recuperación');
    await button('Guardar ficha').click();
    await button('Ficha').click();
    await button('Registrar ronda').click();
    await label('Resistencia del rival antes de la ronda').fill('12');
    await label('Tu pérdida de resistencia').fill('3');
    await label('Pérdida de resistencia del rival').fill('5');
    await button('Aplicar pérdidas').click();
    await page.getByText('Tu resistencia actual es 17.', { exact: false }).waitFor();
    assert.equal(await label('Resistencia del rival antes de la ronda').inputValue(), '7');
    await button('Cerrar').click();

    await button('Ficha').click();
    await button('Personalizar escena').click();
    await label('Ilustración').setInputFiles(image);
    await label('Retrato del mensaje').setInputFiles(image);
    await label('Voz grabada del mensaje').setInputFiles(voice);
    await button('Guardar recursos').click();
    await page.waitForFunction(() => Boolean(document.querySelector('.scene-art img')?.src.startsWith('blob:')));
    await button('Ajustes').click();
    await label('Tamaño de lectura').selectOption('grande');
    await label('Animar los dados').uncheck();
    const [download] = await Promise.all([page.waitForEvent('download'), button('Exportar respaldo').click()]);
    const backup = { name: download.suggestedFilename(), mimeType: 'application/zip', buffer: await readFile(await download.path()) };
    await context.close();

    const target = await setup(browser, device);
    await target.context.setOffline(true);
    await target.page.reload();
    await target.button('Ajustes').click();
    await target.selectorFile('Restaurar respaldo', backup);
    await target.page.getByRole('dialog').getByText('Importa la edición correspondiente', { exact: false }).waitFor();
    await target.button('Cerrar').click();
    await target.importCollection();
    await target.button('Ajustes').click();
    await target.selectorFile('Restaurar respaldo', backup);
    await target.page.getByRole('dialog').getByText('Se reemplazarán los ajustes y los datos de 12 libros o aventuras.', { exact: true }).waitFor();
    await target.button('Confirmar restauración').click();
    await target.page.getByText('Respaldo restaurado.', { exact: true }).waitFor();
    await target.button('Opciones de Huida de la Oscuridad').click();
    await target.page.getByRole('dialog').getByRole('button', { name: 'Continuar', exact: true }).click();
    await target.page.locator('[data-scene="24"]').waitFor();
    await target.page.waitForFunction(() => document.documentElement.dataset.textSize === 'grande' &&
      document.querySelector('.scene-art img')?.src.startsWith('blob:') &&
      document.querySelector('img.chat-avatar')?.src.startsWith('blob:'));
    const hasVoice = await target.page.evaluate(async () => {
      const { load } = await import('./src/storage.js');
      const data = await load('books', 'ls-1');
      const path = data.book.scenes['24'].chatMedia[0].audio;
      return data.media[path].bytes.length > 0;
    });
    assert.ok(hasVoice);
    await target.button('Continuar').click();
    await target.button('Continuar').waitFor({ state: 'hidden' });
    await target.button('Ficha').click();
    assert.equal(await target.label('Destreza de combate').inputValue(), '17');
    assert.equal(await target.label('Disciplinas (separadas por comas)').inputValue(), 'Prueba de recuperación');
    assert.equal(await target.label('Resistencia').inputValue(), '17');
    await target.button('Cerrar').click();
    await target.button('Ajustes').click();
    assert.equal(await target.label('Animar los dados').isChecked(), false);
    await target.button('Cerrar').click();
    await target.button('← Biblioteca').click();
    await target.button('Opciones de Los Señores de la Oscuridad').click();
    await target.page.getByRole('dialog').getByRole('button', { name: 'Continuar', exact: true }).click();
    await target.page.locator('[data-scene="1"]').waitFor();
    await target.page.evaluate(async () => {
      const { load, remove, save } = await import('./src/storage.js');
      const prior = await load('runs', 'ls-1');
      const puzzles = await load('runs', 'ls-11');
      await save('runs', 'ls-1', { ...prior, phase: 'story', scene: '350', dialogueStep: 0, turn: prior.turn + 1 });
      await save('runs', 'ls-11', { ...puzzles, scene: '315', dialogueStep: 0, turn: puzzles.turn + 1 });
      await remove('runs', 'ls-2');
    });
    await target.page.reload();
    await target.button('Opciones de Prisioneros del Tiempo').click();
    await target.page.getByRole('dialog').getByRole('button', { name: 'Continuar', exact: true }).click();
    await target.page.locator('[data-scene="315"]').waitFor();
    assert.deepEqual(await target.page.locator('.choice span:first-child').allTextContents(),
      ['Elegir el grupo A', 'Elegir el grupo B', 'Elegir el grupo C', 'Elegir el grupo D']);
    await target.button('Ver los símbolos de la puerta').click();
    await target.page.getByRole('dialog').getByRole('img').evaluate(img => img.decode());
    await target.button('Cerrar').click();
    await target.page.locator('.choice').filter({ hasText: 'Elegir el grupo C' }).click();
    await target.page.locator('[data-scene="125"]').waitFor();
    await target.button('← Biblioteca').click();
    await target.button('Opciones de Huida de la Oscuridad').click();
    await target.page.getByRole('dialog').getByRole('button', { name: 'Continuar', exact: true }).click();
    await target.page.locator('[data-scene="350"]').waitFor();
    await target.page.locator('.chat-continue').click();
    await target.page.getByText('Rey', { exact: true }).nth(1).waitFor();
    await target.page.locator('.chat-continue').click();
    await target.button('Abrir Fuego sobre el Agua').click();
    await target.page.getByRole('heading', { name: 'Introducción', exact: true }).waitFor();
    assert.match(await target.page.locator('.reading > .eyebrow').innerText(), /^Fuego sobre el Agua$/iu);
    console.log(`${engine.name()}: preparación de los 12 volúmenes, navegación, combate y recuperación en un perfil limpio sin conexión.`);
  } finally {
    await browser.close();
  }
}));
