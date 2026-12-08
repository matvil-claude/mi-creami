import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { cookbook, ingredientOptions, pantryMatches } from '../docs/cookbook.js';
import { estimateBaseVolume, fitPot, RECIPE_FILL_TARGET } from '../docs/portions.js';
import { illustrate } from '../docs/recipe-illustrations.js';
import { catalog } from '../docs/catalog.js';
import { CATEGORIES, PROGRAMS, UNITS, parseQuantity, convert, scaleBatch, searchMatches,
  clockText, calendarFile, FREEZE_TIME } from '../docs/core.js';
import { emptyData, makeBackup, readBackup, validateData } from '../docs/storage.js';

test('admite comas, decimales, fracciones simples, mixtas y tipográficas', () => {
  for (const [source, expected] of [['1,25', 1.25], ['.5', .5], ['1 1/2', 1.5], ['1-1⁄2', 1.5],
    ['2½', 2.5], ['⅝', .625], [' 1 / 8 ', .125]]) assert.equal(parseQuantity(source), expected, source);
  for (const bad of ['', '¼ taza', '1/0', '1,2.1', 'Infinity', '-1', '0', '100001', '5e2'])
    assert.equal(parseQuantity(bad), null, bad);
});

test('convierte medidas estadounidenses sin redondear los factores de cálculo', () => {
  for (const [value, unit, expected, metric] of [
    [1, 'cup', 236.5882365, 'ml'], [2, 'tbsp', 29.5735295625, 'ml'], [3, 'tsp', 14.78676478125, 'ml'],
    [1, 'oz', 28.349523125, 'g'], [1, 'lb', 453.59237, 'g'], [1, 'pt', 473.176473, 'ml'],
    [1, 'qt', 946.352946, 'ml'], [1.5, 'kg', 1500, 'g'], [0.25, 'l', 250, 'ml'],
    [2, 'piece', 2, 'ud.']
  ]) {
    const result = convert(value, unit);
    assert.ok(Math.abs(result.value - expected) < 1e-10);
    assert.equal(result.unit, metric);
  }
  assert.deepEqual(convert(50, 'ml', 1.12), { value: 56.00000000000001, unit: 'g' });
  assert.throws(() => convert(1, 'cup', 0));
  assert.throws(() => convert(1, 'oz', 1));
  assert.throws(() => convert(1, 'toString'));
});

test('escala el volumen medido y rechaza el exceso por tarrina', () => {
  const ingredients = [
    { name: 'entrada con masa', amount: 10, unit: 'oz', stage: 'base' },
    { name: 'entrada al gusto', amount: null, unit: 'g', stage: 'servir' },
    { name: 'entrada fraccionaria', amount: 0.5, unit: 'piece', stage: 'extras' }
  ];
  const batch = scaleBatch(ingredients, 400, 2, 480);
  assert.equal(batch.factor, 2.4);
  assert.equal(batch.totalMl, 960);
  assert.equal(batch.ingredients[0].metric.value, 680.388555);
  assert.equal(batch.ingredients[1].metric, null);
  assert.equal(batch.ingredients[2].metric.value, 1.2);
  assert.equal(scaleBatch(ingredients, 500, 1, 450).factor, .9);
  for (const args of [[400, 1, 480.01], [0, 2, 450], [400, 3, 400], [Infinity, 2, 450]])
    assert.throws(() => scaleBatch(ingredients, ...args));
});

test('el catálogo usa IDs persistentes, URLs de la fuente y programas válidos', () => {
  assert.ok(catalog.length > 80);
  assert.equal(new Set(catalog.map(recipe => recipe.id)).size, catalog.length);
  assert.equal(new Set(catalog.map(recipe => recipe.url)).size, catalog.length);
  for (const recipe of catalog) {
    assert.match(recipe.id, /^rec\d+$/);
    assert.match(recipe.url, /^https:\/\/www\.sharkninja\.com\/[a-z0-9-]+\/REC\d+\.html$/);
    assert.ok(recipe.url.endsWith(recipe.id.toUpperCase() + '.html'));
    assert.ok(Object.hasOwn(CATEGORIES, recipe.category));
    assert.ok(recipe.ingredients.length > 0);
    assert.ok(Object.hasOwn(PROGRAMS, recipe.program) || recipe.note);
    assert.ok((recipe.also || []).every(program => Object.hasOwn(PROGRAMS, program)));
  }
  const custards = catalog.filter(recipe => recipe.note?.includes('FROZEN CUSTARD'));
  assert.ok(custards.length > 0);
  assert.ok(custards.every(recipe => !recipe.program));
});

test('busca por tipo y términos de ingredientes sin distinguir acentos', () => {
  const recipe = catalog.find(item => item.id === 'rec6233');
  assert.ok(searchMatches(recipe, 'SORBETE limon'));
  assert.ok(searchMatches(recipe, 'MIEL'));
  assert.ok(searchMatches(recipe, 'arándanos mIel'));
  assert.equal(searchMatches(recipe, 'arándanos cacahuete'), false);
  assert.ok(searchMatches({ name: 'Propia', category: 'soft', ingredients: [{ name: 'Café' }] }, 'cafe cremoso'));
});

test('las copias preservan datos personales y rechazan referencias o datos inválidos', () => {
  const id = 'local-00000000-0000-0000-0000-000000000000';
  const data = {
    ...emptyData(), favorites: [id, 'rec17322'],
    recipes: [{ id, name: 'Prueba', category: 'soft', program: 'f-ice', volume: 420, source: null,
      steps: 'Nota de prueba', ingredients: [{ name: 'Ingrediente', amount: 12, unit: 'oz', stage: 'base' }] }],
    ratings: { [id]: { sabor: 4, dulzor: 3, cremosidad: 5 } },
    timers: [{ id, label: 'Prueba', startedAt: 1760000000000 }]
  };
  assert.deepEqual(readBackup(makeBackup(data)), data);
  assert.equal(validateData({ ...data, favorites: ['local-99999999-9999-9999-9999-999999999999'] }), false);
  assert.equal(validateData({ ...data, ratings: { [id]: { sabor: 6 } } }), false);
  assert.equal(validateData({ ...data, ratings: { [id]: { __proto__: null, desconocida: 3 } } }), false);
  assert.throws(() => readBackup(JSON.stringify({ app: 'mi-creami', version: 2, data })));
  assert.throws(() => readBackup('{"app":"mi-creami","version":1,"data":null}'));
  assert.throws(() => readBackup('[archivo incompleto'));
});

test('el temporizador parte de un instante y el recordatorio incluye aviso', () => {
  const timer = { id: 'local-00000000-0000-0000-0000-000000000000', startedAt: Date.UTC(2026, 11, 7, 18) };
  assert.equal(clockText(FREEZE_TIME), '24:00:00');
  assert.equal(clockText(999), '00:00:01');
  assert.equal(clockText(-1), '00:00:00');
  assert.match(calendarFile(timer), /DTSTART:20261208T180000Z\r\n/);
  assert.match(calendarFile(timer), /BEGIN:VALARM\r\nTRIGGER:PT0M/);
});

test('el manifiesto y los iconos admiten una instalación en subcarpeta', async () => {
  const root = new URL('../docs/', import.meta.url);
  const manifest = JSON.parse(await readFile(new URL('manifest.webmanifest', root)));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.lang, 'es');
  const scope = new URL('https://example.test/mi-creami/');
  assert.equal(new URL(manifest.start_url, scope).href, scope.href);
  assert.equal(new URL(manifest.scope, scope).href, scope.href);
  for (const icon of manifest.icons) {
    const bytes = await readFile(new URL(icon.src, root));
    assert.equal(bytes.readUInt32BE(16) + 'x' + bytes.readUInt32BE(20), icon.sizes);
  }
  const html = await readFile(new URL('index.html', root), 'utf8');
  assert.match(html, /apple-touch-icon.*icon-180\.png/);
  assert.equal((await readFile(new URL('assets/icon-180.png', root))).readUInt32BE(16), 180);
  assert.deepEqual(Object.keys(UNITS).length, 13);
});

test('las fichas completas traen compras métricas, programa y preparación', () => {
  assert.ok(cookbook.length >= 10);
  const known = new Set(catalog.map(recipe => recipe.id));
  for (const recipe of cookbook) {
    assert.equal(known.has(recipe.id), false);
    known.add(recipe.id);
    assert.ok(Object.hasOwn(PROGRAMS, recipe.program));
    assert.ok(recipe.steps.length >= 3);
    assert.ok(recipe.ingredients.every(item => ['g', 'ml', 'piece'].includes(item.unit) && item.amount > 0));
    assert.ok(illustrate(recipe).photo);
  }
  const vanilla = cookbook.find(recipe => recipe.id === 'rec900001');
  assert.equal(vanilla.ingredients.find(item => item.name === 'Leche entera').amount, 325);
});

test('la despensa resuelve ingredientes completos y distingue faltantes y coincidencias parciales', () => {
  const dishes = pantryMatches(cookbook, ['pure de mango en conserva', 'leche entera']);
  assert.equal(dishes[0].recipe.id, 'rec900006');
  assert.deepEqual(dishes[0].missing, []);
  assert.ok(dishes.find(item => item.recipe.id === 'rec900001').missing.includes('Azúcar blanco fino'));
  const all = ingredientOptions(cookbook);
  assert.equal(all.filter(([key]) => key === 'leche entera').length, 1);
  assert.deepEqual(pantryMatches(cookbook, ['cebolla']), []);
  assert.deepEqual(readBackup(makeBackup({ ...emptyData(), pantry: ['leche entera'] })).pantry, ['leche entera']);
});

test('las fichas de Ninja conservan el identificador original y se pueden cocinar con medidas métricas', async () => {
  const { metricCatalog } = await import('../docs/ninja-metric.js');
  const originals = new Map(catalog.map(recipe => [recipe.id, recipe.url]));
  const adapted = metricCatalog.filter(recipe => recipe.metricOfficial);
  assert.equal(metricCatalog.length, catalog.length);
  assert.ok(adapted.length >= 30);
  for (const recipe of adapted) {
    assert.equal(recipe.url, originals.get(recipe.id));
    assert.ok(Object.hasOwn(PROGRAMS, recipe.program));
    assert.ok(recipe.steps.length >= 3);
    assert.ok(recipe.ingredients.every(item => ['g', 'ml', 'piece'].includes(item.unit) && item.amount > 0));
    if (recipe.photo) await readFile(new URL('../docs/assets/' + recipe.photo[0], import.meta.url));
  }
  assert.ok(adapted.some(recipe => recipe.ingredients.some(ingredient => ingredient.stage === 'extras')));
});

test('las fichas del catálogo tienen imágenes propias, disponibles en la caché', async () => {
  const rawRecipes = [...catalog, ...cookbook];
  const worker = await readFile(new URL('../docs/sw.js', import.meta.url), 'utf8');
  const contentHashes = new Set();
  for (const recipe of rawRecipes) {
    const illustrated = illustrate(recipe);
    assert.ok(illustrated.generatedIllustration, recipe.id);
    const path = './assets/' + illustrated.photo[0];
    assert.match(worker, new RegExp(path));
    const file = await readFile(new URL('../docs/' + path, import.meta.url));
    assert.deepEqual([...file.subarray(0, 3)], [255, 216, 255]);
    contentHashes.add(createHash('sha256').update(file).digest('hex'));
  }
  assert.equal(contentHashes.size, rawRecipes.length);
});

test('el recetario ajusta todas las bases a una tarrina y mantiene las proporciones', async () => {
  const { metricCatalog } = await import('../docs/ninja-metric.js');
  const recipes = [...cookbook, ...metricCatalog.filter(recipe => recipe.metricOfficial)];
  for (const recipe of recipes) {
    const original = estimateBaseVolume(recipe.ingredients);
    const fitted = fitPot(recipe);
    assert.ok(fitted.estimatedPotVolume > 0 && fitted.estimatedPotVolume <= RECIPE_FILL_TARGET, recipe.id);
    assert.equal(fitted.adjustedForPot ?? false, original > RECIPE_FILL_TARGET, recipe.id);
    const ratio = Math.min(1, RECIPE_FILL_TARGET / original);
    fitted.ingredients.forEach((item, index) => {
      const expected = recipe.ingredients[index].amount * ratio;
      assert.ok(item.amount > 0 && item.amount <= expected && expected - item.amount < 1, recipe.id);
    });
  }

  const strawberry = fitPot(recipes.find(recipe => recipe.id === 'rec3453'));
  assert.equal(strawberry.ingredients.find(item => item.name === 'Fresas frescas limpias').amount, 165);
  assert.equal(strawberry.estimatedPotVolume, 459);
  const banana = recipes.find(recipe => recipe.id === 'rec900014');
  assert.equal(estimateBaseVolume(banana.ingredients), 347.5);
  assert.deepEqual(pantryMatches([banana], ['leche semidesnatada', 'caseina en polvo', 'platano maduro pelado'])[0].missing, []);
});
