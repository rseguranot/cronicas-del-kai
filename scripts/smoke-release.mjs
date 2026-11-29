import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, devices, webkit } from 'playwright-core';

const url = process.argv[2] ?? 'http://127.0.0.1:4173/';
const collection = resolve(process.argv[3] ?? '.private/collections/senderos-kai-libros.zip');
const image = resolve('media/rope.jpg');
const voice = resolve('media/dialogo-barranco-1.wav');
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
    await button('Opciones de Huida de la Oscuridad').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Iniciar lectura', exact: true }).click();
    await page.getByRole('heading', { name: 'Sección 1', exact: true }).waitFor();
    await button('Guía').click();
    await button('Ir a una sección').click();
    await label('Número de sección').fill('999');
    await button('Abrir sección').click();
    await page.getByRole('dialog').getByText('Ese número de sección no existe en este libro.').waitFor();
    await label('Número de sección').fill('24');
    await button('Abrir sección').click();
    await page.getByRole('heading', { name: 'Sección 24', exact: true }).waitFor();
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
    await target.page.getByRole('dialog').getByText('Se reemplazarán los ajustes y los datos de un libro o aventura.', { exact: true }).waitFor();
    await target.button('Confirmar restauración').click();
    await target.page.getByText('Respaldo restaurado.', { exact: true }).waitFor();
    await target.button('Opciones de Huida de la Oscuridad').click();
    await target.page.getByRole('dialog').getByRole('button', { name: 'Continuar', exact: true }).click();
    await target.page.getByRole('heading', { name: 'Sección 24', exact: true }).waitFor();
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
    await target.page.getByRole('dialog').getByRole('button', { name: 'Iniciar lectura', exact: true }).click();
    await target.page.getByRole('heading', { name: 'Sección 1', exact: true }).waitFor();
    console.log(`${engine.name()}: biblioteca de 12 volúmenes, navegación, combate y recuperación en un perfil limpio sin conexión.`);
  } finally {
    await browser.close();
  }
}));
