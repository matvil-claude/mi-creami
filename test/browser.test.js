import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { chromium, webkit, devices } from 'playwright';
import { cookbook } from '../docs/cookbook.js';
import { metricCatalog } from '../docs/ninja-metric.js';
import { catalog } from '../docs/catalog.js';

const root = new URL('../docs/', import.meta.url);
const prefix = '/mi-creami/';
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css',
  png: 'image/png', jpg: 'image/jpeg', webmanifest: 'application/manifest+json' };

async function serverForApp(t) {
  let replaceWorker = false;
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://127.0.0.1').pathname;
    if (path === prefix + 'index.html') {
      res.writeHead(308, { Location: prefix }).end();
      return;
    }
    const relative = path === prefix ? 'index.html' : path.slice(prefix.length);
    if (!path.startsWith(prefix) || !/^[a-z0-9/-]+\.[a-z]+$/.test(relative)) {
      res.writeHead(404).end();
      return;
    }
    try {
      let body = await readFile(new URL(relative, root));
      if (relative === 'sw.js' && replaceWorker) {
        body = String(body).replace(/(const cacheName = prefix \+ ')[a-f0-9]+/, '$1e2e-update');
      }
      res.writeHead(200, {
        'Content-Type': types[relative.split('.').at(-1)], 'Cache-Control': 'no-store'
      }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise(resolve => {
    server.close(resolve);
    server.closeAllConnections();
  }));
  return { url: `http://127.0.0.1:${server.address().port}${prefix}`, update: () => { replaceWorker = true; } };
}

async function textIncludes(locator, expected) {
  await locator.page().waitForFunction(({ selector, value }) =>
    document.querySelector(selector)?.textContent.includes(value),
    { selector: await locator.evaluate(element => '#' + element.id), value: expected }, { timeout: 8000 });
}

async function testInstalledAssets(t, driver, runtime, url) {
  const { viewport, deviceScaleFactor, isMobile, hasTouch, userAgent } = devices['iPhone 13'];
  const browser = await driver.launch();
  t.after(() => browser.close());
  const context = await browser.newContext({ viewport, deviceScaleFactor, isMobile, hasTouch, userAgent, locale: 'es-ES', acceptDownloads: true });
  context.setDefaultTimeout(12000);
  const page = await context.newPage();
  const exceptions = [];
  page.on('pageerror', error => exceptions.push(error.message));
  const response = await page.goto(url);
  assert.equal(response.status(), 200);
  await page.getByRole('heading', { name: 'Mi CREAMi', exact: true }).waitFor();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const local = await page.evaluate(async () => ({
    insecure: !window.isSecureContext,
    scope: (await navigator.serviceWorker.ready).scope,
    manifest: await (await fetch('./manifest.webmanifest')).json(),
    icons: [...document.querySelectorAll('.brand img')].every(img => img.complete && img.naturalWidth > 0),
    cache: (await (await caches.open((await caches.keys()).find(key => key.includes('mi-creami:')))).keys()).length
  }));
  assert.equal(local.insecure, false);
  assert.equal(local.scope, url);
  assert.equal(local.manifest.display, 'standalone');
  assert.equal(local.icons, true);
  assert.ok(local.cache >= 12);
  if (runtime === 'Chromium') {
    const session = await context.newCDPSession(page);
    const installable = await session.send('Page.getInstallabilityErrors');
    assert.deepEqual(installable.installabilityErrors, []);
  }
  return { page, context, exceptions };
}

async function testPersonalFlows(t, runtime, driver) {
  const live = process.env.MI_CREAMI_URL;
  const { url, update } = live ? { url: live } : await serverForApp(t);
  const { page, context, exceptions } = await testInstalledAssets(t, driver, runtime, url);
  const count = page.locator('#catalog-count');
  const adapted = metricCatalog.filter(recipe => recipe.metricOfficial).length;
  await textIncludes(count, cookbook.length + adapted + ' recetas');
  await page.getByRole('link', { name: 'Helado cremoso de vainilla', exact: true }).click();
  await page.getByRole('heading', { name: 'Ingredientes y compra' }).waitFor();
  await page.getByRole('heading', { name: 'Paso a paso' }).waitFor();
  const figure = page.getByRole('img', { name: /vainilla.*espiral/i });
  assert.equal(await figure.evaluate(img => img.decode().then(() => img.naturalWidth > 0)), true);
  await page.getByLabel('Tarrinas').selectOption('2');
  await textIncludes(page.locator('#shopping'), '548 ml');
  await page.getByText('Base estimada por tarrina de 480 ml: ≈ 458 ml.', { exact: false }).waitFor();
  await page.getByRole('link', { name: 'Despensa', exact: true }).click();
  await page.getByLabel('Buscar ingrediente').fill('puré de mango');
  await page.getByRole('button', { name: 'Puré de mango en conserva', exact: true }).click();
  await page.getByRole('heading', { name: 'Puedes preparar' }).waitFor();
  await page.getByRole('link', { name: 'Sorbete de mango de un ingrediente' }).waitFor();
  await page.reload();
  await page.getByRole('button', { name: 'Quitar Puré de mango en conserva' }).waitFor();
  await page.getByRole('link', { name: 'Explorar', exact: true }).click();
  await page.getByRole('button', { name: 'Referencias' }).click();
  await textIncludes(count, catalog.length - adapted + ' recetas');
  await page.getByRole('button', { name: 'Ninja completas' }).click();
  await textIncludes(count, adapted + ' recetas');

  await page.getByLabel('Buscar', { exact: true }).fill('sorbete limon miel');
  await textIncludes(count, '1 receta');
  await page.getByLabel('Categoría', { exact: true }).selectOption('shake');
  await textIncludes(count, '0 recetas');
  await page.getByLabel('Categoría', { exact: true }).selectOption('');
  await page.getByRole('link', { name: 'Sorbete de arándanos y limón', exact: true }).click();
  assert.match(await page.getByRole('link', { name: 'Consultar la fuente de la receta' }).getAttribute('href'), /REC6233\.html$/);
  await page.getByText('SCOOP · SORBET', { exact: true }).waitFor();
  const favorite = page.getByRole('button', { name: 'Favorito: Sorbete de arándanos y limón' });
  await favorite.click();
  await page.waitForFunction(() => document.querySelector('[data-favorite]').getAttribute('aria-pressed') === 'true');
  await page.getByLabel('Sabor', { exact: true }).selectOption('5');
  await page.getByLabel('Dulzor', { exact: true }).selectOption('3');
  await page.getByLabel('Cremosidad', { exact: true }).selectOption('4');
  await page.getByRole('button', { name: 'Guardar valoración' }).click();
  await page.getByText('Valoración guardada.').waitFor();
  await page.getByRole('heading', { name: 'Paso a paso' }).waitFor();
  await textIncludes(page.locator('#shopping'), '291 g');
  await page.getByRole('link', { name: 'Guardar mi versión' }).click();
  await page.locator('#editor').waitFor();
  while (await page.getByRole('button', { name: 'Quitar ingrediente' }).count() > 1) {
    await page.getByRole('button', { name: 'Quitar ingrediente' }).last().click();
  }
  await page.getByLabel('Nombre', { exact: true }).fill('Receta de prueba');
  await page.getByLabel('Ingrediente', { exact: true }).fill('Leche');
  await page.getByLabel('Cantidad', { exact: true }).fill('1 1/2');
  await page.getByLabel('Unidad', { exact: true }).selectOption('cup');
  await page.getByRole('button', { name: 'Añadir ingrediente' }).click();
  await page.getByLabel('Ingrediente', { exact: true }).nth(1).fill('Vainilla');
  await page.getByLabel('Uso', { exact: true }).nth(1).selectOption('servir');
  await page.getByLabel('Volumen medido de la base (ml)').fill('400');
  await page.getByLabel('Preparación y notas').fill('<img src=x onerror=alert(1)>');
  await page.getByRole('button', { name: 'Guardar receta' }).click();
  await page.getByRole('heading', { name: 'Receta de prueba' }).waitFor();
  await page.getByText('<img src=x onerror=alert(1)>', { exact: true }).waitFor();
  const ownUrl = page.url();
  await page.getByLabel('Volumen por tarrina (ml)').fill('481');
  await textIncludes(page.locator('#batch-result'), 'máximo de 480 ml');
  await page.getByLabel('Volumen por tarrina (ml)').fill('480');
  await page.getByLabel('Tarrinas', { exact: true }).selectOption('2');
  await textIncludes(page.locator('#batch-result'), '960 ml en total');
  await textIncludes(page.locator('#batch-result'), '851,718 ml');
  await page.getByRole('link', { name: 'Editar receta' }).click();
  await page.getByLabel('Nombre', { exact: true }).fill('Receta editada');
  await page.getByRole('button', { name: 'Guardar receta' }).click();
  await page.getByRole('heading', { name: 'Receta editada' }).waitFor();
  assert.equal(page.url(), ownUrl);
  await page.getByRole('button', { name: 'Congelar 24 horas' }).click();
  await page.getByRole('heading', { name: 'Receta editada' }).waitFor();
  assert.match(await page.locator('[data-countdown]').textContent(), /^(24:00:00|23:59:\d{2})$/);
  const calendar = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Guardar aviso en Calendario' }).click();
  assert.match(await readFile(await (await calendar).path(), 'utf8'), /BEGIN:VALARM/);
  assert.equal(await page.locator('#convert').isVisible(), false);
  await page.getByText('Convertir medidas de otra receta (opcional)', { exact: true }).click();
  const converter = page.locator('#convert');
  await converter.getByLabel('Cantidad').fill('½');
  await textIncludes(page.locator('#converted'), '118,294 ml');
  await converter.getByLabel('Densidad en g/ml (opcional)').fill('1,2');
  await textIncludes(page.locator('#converted'), '141,953 g');
  await converter.getByLabel('Unidad').selectOption('oz');
  await textIncludes(page.locator('#converted'), 'unidad de volumen');

  await page.getByRole('link', { name: 'Ajustes e instalación' }).click();
  await page.getByText('Disponible sin conexión para los contenidos locales.', { exact: true }).waitFor();
  const localBackup = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar copia' }).click();
  const backupPath = await (await localBackup).path();
  const backup = JSON.parse(await readFile(backupPath, 'utf8'));
  assert.equal(backup.data.recipes[0].name, 'Receta editada');
  assert.deepEqual(backup.data.ratings.rec6233, { sabor: 5, dulzor: 3, cremosidad: 4 });
  assert.equal(backup.data.favorites[0], 'rec6233');
  assert.equal(backup.data.timers.length, 1);
  assert.deepEqual(backup.data.pantry, ['pure de mango en conserva']);

  await page.goto(ownUrl);
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Eliminar receta' }).click();
  await page.getByRole('heading', { name: 'Mi recetario' }).waitFor();
  assert.equal(await page.getByRole('link', { name: 'Receta editada' }).count(), 0);
  await page.getByRole('link', { name: 'Ajustes e instalación' }).click();
  const backupInput = page.locator('#backup-file');
  await backupInput.setInputFiles({ name: 'incompleta.json', mimeType: 'application/json', buffer: Buffer.from('{') });
  await page.getByText('El archivo no contiene una copia válida').waitFor();
  page.once('dialog', dialog => dialog.accept());
  await backupInput.setInputFiles(backupPath);
  await page.getByText('Copia restaurada.').waitFor();
  await page.getByRole('link', { name: 'Recetario', exact: true }).click();
  await page.getByRole('link', { name: 'Receta editada' }).waitFor();

  await context.setOffline(true);
  await page.reload();
  await page.getByRole('link', { name: 'Receta editada' }).click();
  await page.getByRole('heading', { name: 'Receta editada' }).waitFor();
  await page.getByRole('link', { name: 'Guía', exact: true }).click();
  await page.getByRole('heading', { name: 'Guía de la máquina' }).waitFor();
  assert.equal(await page.locator('[data-machine-key]').count(), 21);
  const fruiti = page.getByRole('button', { name: 'FRUITI, Helado cremoso de fruta' });
  await fruiti.click();
  assert.equal(await fruiti.getAttribute('aria-pressed'), 'true');
  await textIncludes(page.locator('#control-selected'), 'Elige SOFT SERVE primero');
  await page.getByText('Ver la traducción de todos los mandos', { exact: true }).click();
  assert.equal(await page.locator('.control-glossary .control-card:visible').count(), 21);
  await page.getByRole('heading', { name: 'Limpieza paso a paso' }).waitFor();
  assert.equal(await page.locator('.machine-drawing').count(), 7);
  await page.getByRole('link', { name: 'Despensa', exact: true }).click();
  await page.getByRole('link', { name: 'Sorbete de mango de un ingrediente' }).click();
  await page.getByRole('heading', { name: 'Paso a paso' }).waitFor();
  await page.locator('.recipe-photo img').evaluate(img => img.decode());
  await page.getByRole('link', { name: 'Explorar', exact: true }).click();
  await page.getByRole('button', { name: 'Recetas completas' }).click();
  await page.getByLabel('Buscar', { exact: true }).fill('matcha');
  await page.getByRole('link', { name: 'Soft proteico de matcha y soja' }).click();
  await page.getByText('SOFT SERVE · CREAMiFIT', { exact: true }).waitFor();
  await page.getByRole('img', { name: /matcha.*espiral/i }).evaluate(img => img.decode());
  await textIncludes(page.locator('#shopping'), '362 ml');
  await page.getByLabel('Tarrinas').selectOption('2');
  await textIncludes(page.locator('#shopping'), '724 ml');
  await page.getByRole('link', { name: 'Explorar', exact: true }).click();
  await page.getByLabel('Buscar', { exact: true }).fill('natamiel');
  await page.getByRole('link', { name: 'Helado de nata, miel y nueces' }).click();
  await page.getByRole('img', { name: 'Helado de nata, miel y nueces' }).evaluate(img => img.decode());
  await page.getByText('SCOOP · ICE CREAM', { exact: true }).waitFor();
  await textIncludes(page.locator('#shopping'), '38 g');
  await page.getByLabel('Tarrinas').selectOption('2');
  await textIncludes(page.locator('#shopping'), '76 g');
  await page.getByRole('link', { name: 'Explorar', exact: true }).first().click();
  await page.getByLabel('Buscar', { exact: true }).fill('oreo');
  await page.getByRole('link', { name: 'Helado de galletas Oreo con nata' }).click();
  await page.getByRole('img', { name: 'Helado de galletas Oreo con nata' }).evaluate(img => img.decode());
  await textIncludes(page.locator('#shopping'), 'Galletas Oreo Original · Extras');
  await page.getByRole('link', { name: 'Explorar', exact: true }).click();
  await page.getByLabel('Buscar', { exact: true }).fill('turron de jijona');
  await page.getByRole('link', { name: 'Helado de turrón blando de Jijona' }).click();
  await page.getByRole('img', { name: 'Helado de turrón blando de Jijona' }).evaluate(img => img.decode());
  await page.getByText('SCOOP · GELATO', { exact: true }).waitFor();
  await textIncludes(page.locator('#shopping'), '125 g');
  await page.getByLabel('Tarrinas').selectOption('2');
  await textIncludes(page.locator('#shopping'), '250 g');
  await textIncludes(page.locator('#shopping'), '340 ml');
  await page.getByRole('link', { name: 'Congelar', exact: true }).click();
  await page.getByRole('heading', { name: 'Receta editada' }).waitFor();
  await page.close();

  const reopened = await context.newPage();
  await reopened.goto(url + '#recetario');
  await reopened.getByRole('link', { name: 'Receta editada' }).waitFor();
  assert.deepEqual(exceptions, []);
  await context.setOffline(false);
  if (update) {
    update();
    await reopened.getByRole('link', { name: 'Ajustes e instalación' }).click();
    await reopened.getByRole('button', { name: 'Buscar actualizaciones' }).click();
    await reopened.getByText('Hay una actualización lista.').waitFor();
    await reopened.getByRole('button', { name: 'Actualizar la app' }).click();
    await reopened.waitForFunction(async () => (await caches.keys()).some(key => key.endsWith('e2e-update')));
    await reopened.getByText('Disponible sin conexión para los contenidos locales.', { exact: true }).waitFor();
    await reopened.getByRole('link', { name: 'Recetario', exact: true }).click();
    await reopened.getByRole('link', { name: 'Receta editada' }).waitFor();
  }
  await context.close();
}

for (const [runtime, driver] of [['WebKit móvil', webkit], ['Chromium', chromium]]) {
  test(runtime + ' · flujo completo, datos persistentes, desconexión y actualización', { timeout: 85000 },
    t => testPersonalFlows(t, runtime, driver));
}

test('WebKit · anchura móvil, desfase de 24 horas y escrituras concurrentes', { timeout: 45000 }, async t => {
  const { url } = process.env.MI_CREAMI_URL ? { url: process.env.MI_CREAMI_URL } : await serverForApp(t);
  const { page, context } = await testInstalledAssets(t, webkit, 'WebKit móvil', url);
  await page.setViewportSize({ width: 320, height: 640 });
  for (const hash of ['explorar', 'recetario', 'despensa', 'preparar', 'editar', 'guia', 'ajustes', 'receta/rec17322']) {
    await page.goto(url + '#' + hash);
    await page.getByRole('heading', { level: 1 }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, hash);
  }
  const twin = await context.newPage();
  await twin.goto(url + '#receta/rec6233');
  await Promise.all([page.getByRole('button', { name: /Favorito:/ }).click(),
    twin.getByRole('button', { name: /Favorito:/ }).click()]);
  await page.waitForFunction(async () => {
    const { readData } = await import('./storage.js');
    return (await readData()).favorites.length === 2;
  });
  await page.goto(url + '#preparar');
  await page.getByRole('button', { name: 'Iniciar 24 horas' }).click();
  await page.locator('[data-countdown]').waitFor();
  await page.clock.setFixedTime(new Date(Date.now() + 25 * 3600000));
  await page.getByText('24 horas cumplidas').waitFor();
  await context.close();
});
