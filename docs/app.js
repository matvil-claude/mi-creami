import { catalogDate } from './catalog.js';
import { metricCatalog } from './ninja-metric.js';
import { cookbook as selectedRecipes, ingredientOptions, pantryMatches } from './cookbook.js';
import {
  CATEGORIES, PROGRAMS, UNITS, MAX_FILL, FREEZE_TIME, searchMatches,
  parseQuantity, convert, scaleBatch, numberLabel, clockText, calendarFile, normalize
} from './core.js';
import { readData, updateData, emptyData, makeBackup, readBackup, ratingFields, MAX_BACKUP_SIZE } from './storage.js';
import { fitPot } from './portions.js';
import { illustrate } from './recipe-illustrations.js';
import { selectMachineKey } from './visual-guide.js';
import { guide, OFFICIAL_CATALOG, TERMS, APPLE_INSTALL } from './guide.js';

const main = document.querySelector('#main');
const notice = document.querySelector('#notice');
const catalog = metricCatalog.map(recipe => illustrate(recipe.metricOfficial ? fitPot(recipe) : recipe));
const cookbook = selectedRecipes.map(recipe => illustrate(fitPot(recipe)));
const completeCatalog = [...cookbook, ...catalog.filter(recipe => recipe.metricOfficial)];
const byId = new Map([...cookbook, ...catalog].map(recipe => [recipe.id, recipe]));
const filterState = { explorar: { query: '', category: '', collection: 'complete' }, recetario: { query: '', category: '', group: 'all' } };
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('mi-creami') : null;
const dateTime = new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
const shortDate = new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'UTC' });
const panels = new Set(['explorar', 'recetario', 'preparar', 'guia', 'ajustes', 'receta', 'editar', 'despensa']);
const stageNames = { base: 'Base', extras: 'Extras', servir: 'Para servir' };
let data = emptyData();
let readOnly = false;
let registration;
let swError = false;
let noticeTimer;
let route = {};
let recordRevision = 0;

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const fmt = value => Math.abs(value) < .001 && value !== 0
  ? new Intl.NumberFormat('es-ES', { maximumSignificantDigits: 3 }).format(value) : numberLabel.format(value);
const id = () => 'local-' + crypto.randomUUID();
const option = (value, label, active) =>
  `<option value="${escape(value)}"${active === value ? ' selected' : ''}>${escape(label)}</option>`;
const categoryOptions = active => Object.entries(CATEGORIES).map(([key, name]) => option(key, name, active)).join('');
const programOptions = active => option('', 'Pendiente de elegir', active) +
  Object.entries(PROGRAMS).map(([key, [mode, button, label]]) => option(key, `${mode} · ${button} — ${label}`, active)).join('');
const unitOptions = (active, includePieces = true) => Object.entries(UNITS)
  .filter(([key]) => includePieces || key !== 'piece')
  .map(([key, [label]]) => option(key, label, active)).join('');
const officialLink = (url, label, classes = '') =>
  `<a class="${classes}" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(label)} ↗</a>`;
const header = (name, description = '') =>
  `<div class="page-head"><h1>${escape(name)}</h1>${description ? `<p class="muted">${escape(description)}</p>` : ''}</div>`;
const getRecipe = key => byId.get(key) || data.recipes.find(recipe => recipe.id === key);
const origin = recipe => byId.has(recipe.id) ? 'explorar' : 'recetario';

function message(text) {
  notice.textContent = text;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.textContent = ''; }, 4500);
}

async function change(mutator, success) {
  if (readOnly) {
    message('El navegador no permite guardar en este momento.');
    return false;
  }
  try {
    const next = await updateData(mutator);
    recordRevision += 1;
    data = next;
    channel?.postMessage('cambios');
    if (success) message(success);
    return true;
  } catch (error) {
    message(error.name === 'QuotaExceededError' ? 'El dispositivo se ha quedado sin espacio.' :
      error instanceof Error ? error.message : 'No se pudieron guardar los cambios.');
    return false;
  }
}

async function refreshData() {
  const started = recordRevision;
  try {
    const fresh = await readData();
    if (started !== recordRevision) return;
    data = fresh;
    readOnly = false;
    if (['explorar', 'recetario'].includes(route.name)) renderResults();
    if (route.name === 'preparar') renderTimers();
    if (route.name === 'despensa') renderPantry();
  } catch {
    readOnly = true;
  }
}

function favorite(recipe) {
  const active = data.favorites.includes(recipe.id);
  return `<button class="heart" data-favorite="${recipe.id}" aria-pressed="${active}"
    aria-label="${escape('Favorito: ' + recipe.name)}">${active ? '♥' : '♡'}</button>`;
}

function card(recipe) {
  const official = byId.has(recipe.id);
  return `<article class="card">
    <div class="card-visual ${recipe.photo ? 'with-photo' : recipe.steps ? '' : 'catalog-reference'}" data-kind="${recipe.category}">
      ${recipe.photo ? `<a href="#receta/${recipe.id}" tabindex="-1" aria-hidden="true"><img src="./assets/${recipe.photo[0]}" alt="" loading="lazy"></a>` : ''}
      ${favorite(recipe)}</div>
    <div class="card-body"><span class="type">${CATEGORIES[recipe.category]}</span>
      <h3><a href="#receta/${recipe.id}">${escape(recipe.name)}</a></h3>
      <small class="muted">${recipe.steps && official ? (recipe.review ? escape(recipe.review) : 'Ficha completa · g y ml') : official ? 'Referencia en Ninja' : 'Receta propia'}</small>
    </div></article>`;
}

function listPage(personal) {
  const state = filterState[route.name];
  return `${personal ? header('Mi recetario', 'Tus recetas, favoritas y valoraciones.') : `
    <section class="hero">
      <div class="hero-text"><p class="kicker">Para tu Ninja Scoop &amp; Swirl</p>
        <h1>Mi CREAMi</h1><p>Recetas con ingredientes, cantidades y preparación para tu NC701EU.</p>
        <a class="button light" href="#despensa">Qué puedo hacer</a>
      </div>
      <div class="hero-art" aria-hidden="true"></div>
    </section>`}
    <div class="catalog-head">
      ${personal ? `<div class="actions"><a class="button" href="#editar">+ Nueva receta</a>
        <a class="button secondary" href="#ajustes">Copias e instalación</a></div>` :
        `<h2>Explorar recetas</h2>
          <div class="actions collection">
            <button type="button" class="button secondary" data-collection="complete" aria-pressed="${state.collection === 'complete'}">Recetas completas</button>
            <button type="button" class="button secondary" data-collection="ninja" aria-pressed="${state.collection === 'ninja'}">Ninja completas</button>
            <button type="button" class="button secondary" data-collection="index" aria-pressed="${state.collection === 'index'}">Referencias</button>
          </div><p id="collection-summary" class="muted subtle"></p>`}
    </div>
    <div class="toolbar">
      <label>Buscar<input id="search" type="search" value="${escape(state.query)}" placeholder="Vainilla, yogur, sorbete…" autocomplete="off"></label>
      <label>Categoría<select id="category" aria-label="Categoría">${option('', 'Todas las categorías', state.category)}${categoryOptions(state.category)}</select></label>
      ${personal ? `<label>Mostrar<select id="group" aria-label="Mostrar">
        ${[['all', 'Todo mi recetario'], ['own', 'Solo recetas propias'], ['favorite', 'Solo favoritos'], ['rated', 'Solo valoradas']]
          .map(([key, name]) => option(key, name, state.group)).join('')}</select></label>` : ''}
    </div>
    <p id="catalog-count" class="muted subtle" role="status"></p><div id="results" class="grid"></div>
    ${personal ? '' : `<p class="subtle">${officialLink(OFFICIAL_CATALOG, 'Ver el catálogo oficial y sus novedades')}</p>`}`;
}

function renderResults() {
  const results = document.querySelector('#results');
  if (!results) return;
  const state = filterState[route.name];
  const personal = route.name === 'recetario';
  const keep = recipe => {
    const own = !byId.has(recipe.id);
    const saved = data.favorites.includes(recipe.id);
    const rated = Object.keys(data.ratings[recipe.id] || {}).length > 0;
    if (state.group === 'own') return own;
    if (state.group === 'favorite') return saved;
    if (state.group === 'rated') return rated;
    return own || saved || rated;
  };
  const selectedCatalog = state.collection === 'complete' ? completeCatalog :
    catalog.filter(recipe => !!recipe.metricOfficial === (state.collection === 'ninja'));
  if (!personal) {
    const summary = document.querySelector('#collection-summary');
    summary.textContent = {
      complete: 'Para cocinar. Ingredientes, cantidades y paso a paso.',
      ninja: 'Recetas de Ninja Test Kitchen preparadas en gramos y mililitros.',
      index: 'Las referencias abren la ficha original en Ninja.'
    }[state.collection];
  }
  const filtered = (personal ? [...data.recipes, ...cookbook, ...catalog].filter(keep) : selectedCatalog)
    .filter(recipe => (!state.category || recipe.category === state.category) && searchMatches(recipe, state.query));
  results.innerHTML = filtered.length ? filtered.map(card).join('') :
    `<p class="muted">${personal && !state.query && !state.category && state.group === 'all'
      ? 'Aquí aparecerán tus recetas, favoritos y valoraciones.' : 'No hay recetas con estos filtros.'}</p>`;
  document.querySelector('#catalog-count').textContent =
    `${filtered.length} ${filtered.length === 1 ? 'receta' : 'recetas'}`;
}

function programText(key) {
  const program = PROGRAMS[key];
  return program ? `<strong>${program[0]} · ${program[1]}</strong> <span class="muted">(${program[2]})</span>` : '';
}

function ratingForm(recipe) {
  const ratings = data.ratings[recipe.id] || {};
  return `<section class="panel"><h2>Mi valoración</h2>
    <form id="rating" class="form-stack">
      <div class="field-grid">${Object.entries(ratingFields).map(([key, label]) => `<label>${label}
        <select name="${key}" aria-label="${label}">${option('', 'Sin valorar', String(ratings[key] ?? ''))}
        ${[1, 2, 3, 4, 5].map(level => option(String(level), level + ' de 5', String(ratings[key] ?? ''))).join('')}</select>
      </label>`).join('')}</div>
      <div class="actions"><button class="button secondary">Guardar valoración</button></div>
    </form></section>`;
}

function photoFigure(recipe) {
  if (!recipe.photo) return '';
  const [file, alt, author, source, license] = recipe.photo;
  if (recipe.generatedIllustration) return `<figure class="recipe-photo generated-serving"><img src="./assets/${file}" alt="${escape(alt)}">
    <figcaption>Presentación ilustrativa generada para Mi CREAMi.</figcaption></figure>`;
  return `<figure class="recipe-photo"><img src="./assets/${file}" alt="${escape(alt)}">
    <figcaption>Foto ilustrativa · ${officialLink('https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(source), author)}
    · ${officialLink('https://creativecommons.org/licenses/' + license + '/', 'CC ' + license.toUpperCase().replace('/', ' '))}
    · Tamaño adaptado</figcaption></figure>`;
}

function completeDetail(recipe) {
  return `<a class="decoration" href="#explorar${recipe.metricOfficial ? '/ninja' : ''}">← ${recipe.metricOfficial ? 'Ninja completas' : 'Explorar'}</a>
    <div class="page-head"><p class="kicker">${CATEGORIES[recipe.category]}</p><h1>${escape(recipe.name)}</h1>
      <p>${recipe.review ? escape(recipe.review) : escape(recipe.sourceLabel)}${recipe.freezeRequired ? ' · Congelación de 24 horas' : ' · Preparación directa'}</p>
      <div class="actions">${favorite(recipe)}<a class="button secondary" href="#editar/${recipe.id}">Guardar mi versión</a></div>
    </div>
    ${photoFigure(recipe)}
    <section class="panel tint"><h2>Programa de la NC701EU</h2><p>${programText(recipe.program)}</p></section>
    <section class="panel"><div class="shopping-heading"><h2>Ingredientes y compra</h2>
      <label>Tarrinas<select id="cook-count" aria-label="Tarrinas"><option value="1">1 tarrina</option><option value="2">2 tarrinas</option></select></label>
    </div>
    <div id="shopping"></div>
    <p class="muted subtle">Base estimada por tarrina de 480 ml: <strong>≈ ${recipe.estimatedPotVolume} ml</strong>.
      ${recipe.adjustedForPot ? 'Proporciones ajustadas para dejar margen.' : ''}</p>
    <p class="muted subtle">Para dos tarrinas, prepara el doble y reparte a partes iguales. Deja que baje la espuma y comprueba la marca MAX FILL de cada tarrina antes de congelar o procesar.</p>
    ${recipe.note ? `<p class="muted subtle">${escape(recipe.note)}</p>` : ''}</section>
    <section class="panel"><h2>Paso a paso</h2><ol class="cook-steps">${recipe.steps.map(step => `<li>${escape(step)}</li>`).join('')}</ol>
    ${recipe.freezeRequired ? `<button class="button secondary" data-freeze="${recipe.id}">Iniciar congelación de 24 h</button>` : ''}</section>
    <p>${officialLink(recipe.url, 'Consultar la fuente de la receta')}
    · ${officialLink('https://www.kingarthurbaking.com/learn/ingredient-weight-chart', 'Tabla de pesos')}
    · ${officialLink('https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9', 'Equivalencias NIST')}</p>${ratingForm(recipe)}`;
}

function renderShopping(recipe) {
  const box = document.querySelector('#shopping');
  if (!box || !recipe) return;
  const scale = Number(document.querySelector('#cook-count').value);
  box.innerHTML = `<ul class="shopping-list">${recipe.ingredients.map(item => `<li>
    <label><input type="checkbox"><span>${escape(item.name)}${item.stage === 'base' ? '' : ' · ' + stageNames[item.stage]}${item.optional ? ' · Opcional' : ''}</span><strong>${item.estimated ? '≈ ' : ''}${fmt(item.amount * scale)} ${UNITS[item.unit][0]}</strong></label>
    </li>`).join('')}</ul>`;
}

const pantryRecipes = () => [...completeCatalog, ...data.recipes];

function pantryPage() {
  return `${header('Qué puedo hacer', 'Elige lo que tienes en casa y mira qué te falta para cada receta.')}
    <section class="panel pantry-panel"><label>Buscar ingrediente
      <input id="pantry-search" type="search" autocomplete="off" placeholder="Leche, cacao, mango…"
        aria-controls="pantry-options"></label>
      <div id="pantry-options" class="pantry-options"></div>
      <p class="subtle muted">Puedes elegir ingredientes de las fichas completas y de tus recetas propias.</p>
      <h2>Mis ingredientes</h2><div id="pantry-selected" class="actions"></div>
    </section>
    <div id="pantry-results"></div>`;
}

function renderSuggestions() {
  const field = document.querySelector('#pantry-search');
  if (!field) return;
  const keys = new Set(data.pantry || []);
  const query = normalize(field.value);
  const items = ingredientOptions(pantryRecipes()).filter(([key, name]) =>
    !keys.has(key) && query.split(' ').every(word => key.includes(word) || normalize(name).includes(word)));
  document.querySelector('#pantry-options').innerHTML = items.length ?
    items.map(([key, name]) => `<button type="button" data-pantry-add="${escape(key)}">${escape(name)}</button>`).join('') :
    '<p class="muted subtle">No hay más coincidencias.</p>';
}

function renderPantry() {
  const selected = document.querySelector('#pantry-selected');
  if (!selected) return;
  const names = new Map(ingredientOptions(pantryRecipes()));
  const keys = data.pantry || [];
  selected.innerHTML = keys.length ? keys.map(key =>
    `<button type="button" class="button secondary small" data-pantry-remove="${escape(key)}" aria-label="${escape('Quitar ' + (names.get(key) || key))}">${escape(names.get(key) || key)} ×</button>`).join('') :
    '<p class="muted">Todavía no has añadido ingredientes.</p>';
  const list = document.querySelector('#pantry-results');
  const matches = pantryMatches(pantryRecipes(), keys);
  const ready = matches.filter(item => !item.missing.length);
  const near = matches.filter(item => item.missing.length);
  const results = items => `<div class="grid">${items.map(item => `<div>${card(item.recipe)}
    ${item.missing.length ? `<p class="missing">Te falta: ${item.missing.map(escape).join(', ')}</p>` : ''}</div>`).join('')}</div>`;
  list.innerHTML = keys.length ? `<h2>Puedes preparar</h2>
      ${ready.length ? results(ready) : '<p class="muted">Todavía no están todos los ingredientes de ninguna receta.</p>'}
      ${near.length ? `<h2>Si compras lo que te falta</h2>${results(near)}` : ''}
      <p class="subtle muted">Comprueba en la ficha que tienes cantidad suficiente.</p>` : '';
  renderSuggestions();
}

function batchPanel(recipe) {
  return `<section class="panel"><h2>Calcular cantidades</h2>
    <form id="batch" class="form-stack">
      <div class="field-grid">
        <label>Volumen medido de la base original (ml)<input name="measured" inputmode="decimal" value="${escape(recipe.volume)}" required></label>
        <label>Volumen por tarrina (ml)<input name="target" inputmode="decimal" value="${recipe.volume && recipe.volume <= MAX_FILL ? recipe.volume : MAX_FILL}" required></label>
        <label>Tarrinas<select name="count" aria-label="Tarrinas"><option value="1">1 tarrina</option><option value="2">2 tarrinas</option></select></label>
      </div>
      <p class="muted subtle">Mide el volumen de la mezcla ya preparada, sin los extras. Usa como límite la línea MAX FILL física de cada tarrina. Distribuye la base a partes iguales y deja margen si hay espuma o vas a añadir extras antes de congelar.</p>
      <div id="batch-result" aria-live="polite"></div>
    </form>
  </section>`;
}

function renderBatch(recipe) {
  const form = document.querySelector('#batch');
  const output = document.querySelector('#batch-result');
  if (!form || !output || !recipe) return;
  const values = new FormData(form);
  const measured = parseQuantity(values.get('measured'));
  const target = parseQuantity(values.get('target'));
  const count = Number(values.get('count'));
  if (!measured || !target || target > MAX_FILL || measured > 10000) {
    output.textContent = 'Indica el volumen original medido y un máximo de 480 ml por tarrina.';
    return;
  }
  const scaled = scaleBatch(recipe.ingredients, measured, count, target);
  output.innerHTML = `<p><strong>${fmt(scaled.totalMl)} ml en total</strong> · ${fmt(target)} ml por tarrina</p>
    <ul class="results">${scaled.ingredients.map(item => `<li>${escape(item.name)} ·
      ${item.metric ? `<strong>${fmt(item.metric.value)} ${item.metric.unit}</strong>` : 'Al gusto'}
      ${item.stage === 'base' ? '' : `<span class="muted">(${stageNames[item.stage]})</span>`}</li>`).join('')}</ul>`;
}

function detail(recipe) {
  if (Array.isArray(recipe?.steps)) return completeDetail(recipe);
  if (!recipe) return header('Receta no disponible') + '<a href="#explorar">Volver a explorar</a>';
  const official = byId.has(recipe.id);
  const source = official ? recipe : byId.get(recipe.source);
  const ingredients = recipe.ingredients.map(item => typeof item === 'string' ? item :
    `${item.name}${item.amount ? ` · ${fmt(item.amount)} ${UNITS[item.unit][0]}` : ' · Al gusto'}${item.stage === 'base' ? '' : ` (${stageNames[item.stage]})`}`);
  const programs = [recipe.program, ...(recipe.also || [])].filter(Boolean).map(programText);
  return `<a class="decoration" href="#${origin(recipe)}">← ${official ? 'Explorar' : 'Mi recetario'}</a>
    <div class="page-head">
      <p class="kicker">${CATEGORIES[recipe.category]} · ${official ? 'Ninja Test Kitchen' : 'Receta propia'}</p>
      <h1>${escape(recipe.name)}</h1><div class="actions">${favorite(recipe)}
        ${official ? officialLink(source.url, 'Leer receta en Ninja', 'button') :
        `<a class="button" href="#editar/${recipe.id}">Editar receta</a>`}
        ${official ? `<a class="button secondary" href="#editar/${recipe.id}">Crear mi ficha</a>` : ''}
      </div>
    </div>
    ${photoFigure(recipe)}
    <section class="panel tint"><h2>Programa en tu NC701EU</h2>
      ${programs.length ? programs.map(value => `<p>${value}</p>`).join('') :
        (recipe.note ? '' : '<p>Programa pendiente de elegir.</p>')}
      ${recipe.note ? `<p>${escape(recipe.note)}</p>` : ''}
      ${!official && source?.note ? `<p>${escape(source.note)}</p>` : ''}
    </section>
    <section class="panel"><h2>${official ? 'Ingredientes para buscar' : 'Ingredientes'}</h2>
      <ul class="results">${ingredients.map(item => `<li>${escape(item)}</li>`).join('')}</ul>
      ${official ? '<p class="muted subtle">Para consultar la lista completa, alérgenos, cantidades y fotos, abre el original. En el menú de página de Safari, elige Traducir al español cuando esté disponible. Añade tus medidas en tu ficha personal para calcular cantidades.</p>' : ''}
      ${!official && source ? `<p>${officialLink(source.url, 'Ver receta de referencia en Ninja')}</p>` : ''}
    </section>
    ${!official ? `${recipe.steps ? `<section class="panel"><h2>Preparación y notas</h2><p class="steps">${escape(recipe.steps)}</p></section>` : ''}
      ${batchPanel(recipe)}` : ''}
    <div class="actions"><button class="button secondary" data-freeze="${recipe.id}">Congelar 24 horas</button>
      ${official ? '<a href="#preparar">Temporizador y conversor</a>' : ''}</div>
    ${ratingForm(recipe)}
    ${official ? '' : `<button class="button danger" id="delete-recipe">Eliminar receta</button>`}`;
}

function ingredientRow(item = { name: '', amount: null, unit: 'g', stage: 'base' }) {
  return `<div class="ingredient-row">
    <label>Ingrediente<input name="ingredient" maxlength="160" value="${escape(item.name)}"></label>
    <label>Cantidad<input name="quantity" value="${escape(item.amount === null ? '' : String(item.amount).replace('.', ','))}" placeholder="Al gusto"></label>
    <label>Unidad<select name="unit" aria-label="Unidad">${unitOptions(item.unit)}</select></label>
    <label>Uso<select name="stage" aria-label="Uso">${Object.entries(stageNames).map(([key, label]) => option(key, label, item.stage)).join('')}</select></label>
    <button class="button secondary remove-row" type="button" data-remove aria-label="Quitar ingrediente">×</button>
  </div>`;
}

function editor(key) {
  const existing = getRecipe(key);
  const official = existing && byId.has(existing.id);
  const complete = Array.isArray(existing?.steps);
  const items = existing && (!official || complete) ? existing.ingredients : [];
  return `<a class="decoration" href="#${existing ? 'receta/' + existing.id : 'recetario'}">← Volver</a>
    ${header(official ? 'Mi ficha personal' : existing ? 'Editar receta' : 'Nueva receta')}
    <form class="panel form-stack" id="editor">
      <label>Nombre<input name="name" required maxlength="120" value="${escape(existing?.name)}"></label>
      <div class="field-grid">
        <label>Categoría<select name="category" aria-label="Categoría">${categoryOptions(existing?.category || 'scoop')}</select></label>
        <label>Programa en la máquina<select name="program" aria-label="Programa en la máquina">${programOptions(existing?.program || '')}</select></label>
      </div>
      ${official && !complete ? `<p class="muted subtle">Introduce tus ingredientes y medidas. ${officialLink(existing.url, 'Consultar el original')}</p>` : ''}
      <div><h2>Ingredientes</h2><p class="muted subtle">Puedes escribir 0,5, ½ o 1 1/2. Si la cantidad es al gusto, déjala vacía.</p>
        <div id="ingredients">${items.length ? items.map(ingredientRow).join('') : ingredientRow()}</div>
        <button class="button secondary" type="button" id="add-ingredient">+ Añadir ingrediente</button>
      </div>
      <label>Volumen medido de la base (ml)<input name="volume" inputmode="decimal" value="${escape(existing?.volume)}" placeholder="Opcional"></label>
      <label>Preparación y notas<textarea name="steps" maxlength="20000">${escape(complete ? existing.steps.join('\n') : official ? '' : existing?.steps)}</textarea></label>
      <div class="actions"><button class="button">Guardar receta</button></div>
    </form>`;
}

function prepare() {
  return `${header('Congelar', 'Pon en marcha la cuenta de 24 horas cuando metas una tarrina en el congelador.')}
    <section class="panel tint prepare-timer">
      <h2>Temporizador de congelación</h2>
      <p class="prepare-intro">Escribe el sabor o el nombre de la tarrina y pulsa «Iniciar». Verás a qué hora se cumplen las 24 horas. También puedes iniciar este temporizador desde una receta.</p>
      <form class="actions" id="new-timer">
        <label>Nombre de la tarrina<input name="label" maxlength="120" placeholder="Tarrina 1 (opcional)"></label>
        <button class="button">Iniciar 24 horas</button>
      </form>
      <p class="muted subtle">La cuenta sigue al cerrar la app. Para un aviso con la app cerrada, importa el recordatorio en Calendario y comprueba que tiene aviso.</p>
      <div id="timers"></div>
    </section>
    <details class="panel prepare-converter">
      <summary>Convertir medidas de otra receta (opcional)</summary>
      <p class="prepare-intro">Úsalo si estás leyendo una receta de fuera que mide en tazas, cucharadas u onzas. Las fichas completas de Mi CREAMi ya incluyen las cantidades.</p>
      <form class="form-stack" id="convert">
        <div class="field-grid">
          <label>Cantidad<input name="quantity" value="1" autocomplete="off"></label>
          <label>Unidad<select name="unit" aria-label="Unidad">${unitOptions('cup', false)}</select></label>
        </div>
        <label>Densidad en g/ml (opcional)<input name="density" placeholder="Solo si la conoces" inputmode="decimal"></label>
        <output class="conversion-value" id="converted" aria-live="polite"></output>
      </form>
      <p class="muted subtle">Para convertir tazas o cucharadas de un ingrediente a gramos, usa su densidad medida. Por ejemplo, pesa una cantidad de ese ingrediente y divide sus gramos por sus mililitros.</p>
      ${officialLink('https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9', 'Factores de conversión de NIST')}
    </details>`;
}

function renderTimers() {
  const container = document.querySelector('#timers');
  if (!container) return;
  container.innerHTML = data.timers.length ? data.timers.slice().reverse().map(timer => `<article class="panel">
    <div class="timer-heading"><h3>${escape(timer.label)}</h3>
      <span class="timer-value" data-countdown="${timer.startedAt}"></span></div>
    <p class="muted subtle">Fin de las 24 horas · ${dateTime.format(timer.startedAt + FREEZE_TIME)}</p>
    <div class="actions"><button class="button secondary small" data-calendar="${timer.id}">Guardar aviso en Calendario</button>
      <button class="button secondary small" data-stop="${timer.id}">Quitar temporizador</button></div>
  </article>`).join('') : '<p class="muted">Todavía no hay tarrinas en el temporizador.</p>';
  tick();
}

function tick() {
  document.querySelectorAll('[data-countdown]').forEach(element => {
    const remaining = Number(element.dataset.countdown) + FREEZE_TIME - Date.now();
    const label = remaining > 0 ? clockText(remaining) : '24 horas cumplidas';
    if (element.textContent !== label) element.textContent = label;
  });
}

function renderConversion() {
  const form = document.querySelector('#convert');
  if (!form) return;
  const values = new FormData(form);
  const quantity = parseQuantity(values.get('quantity'));
  const densityText = String(values.get('density')).trim();
  const density = densityText ? parseQuantity(densityText) : null;
  try {
    if (densityText && density === null) throw new Error('Densidad no válida.');
    const metric = convert(quantity, values.get('unit'));
    const byWeight = density === null ? null : convert(quantity, values.get('unit'), density);
    document.querySelector('#converted').textContent =
      `${fmt(metric.value)} ${metric.unit}${byWeight ? ` · ≈ ${fmt(byWeight.value)} g` : ''}`;
  } catch (error) {
    document.querySelector('#converted').textContent = error.message;
  }
}

function settingsPage() {
  return `${header('Ajustes', 'Instalación, datos y catálogo.')}
    <section class="panel tint"><h2>Instalar en iPhone</h2>
      <ol class="guide"><li>Abre Mi CREAMi en Safari.</li><li>Pulsa Compartir y elige Añadir a pantalla de inicio. Si no ves Compartir, abre el menú de página de Safari.</li>
      <li>Si aparece Abrir como app web, actívalo y pulsa Añadir.</li><li>Abre Mi CREAMi desde su icono con conexión hasta que aparezca «Disponible sin conexión».</li></ol>
      <p id="offline-state" role="status"></p>
      ${officialLink(APPLE_INSTALL, 'Guía de instalación de Apple')}
    </section>
    <section class="panel"><h2>Copias de seguridad</h2>
      <p>Los datos personales solo se guardan en este dispositivo. Exporta una copia para conservar tus recetas, favoritos, valoraciones, despensa y temporizadores, o para llevarlos a otro dispositivo.</p>
      <div class="actions"><button class="button" id="export">Exportar copia</button>
        <button class="button secondary" id="restore">Restaurar copia</button>
        <input hidden type="file" id="backup-file" accept=".json,application/json">
      </div>
    </section>
    <section class="panel"><h2>Catálogo</h2>
      <p>${catalog.length} fichas enlazadas · Revisado el ${shortDate.format(new Date(catalogDate))}.</p>
      <p class="muted subtle">Las fichas completas incluyen medidas métricas y pasos para tu máquina. Las referencias enlazadas se consultan en Ninja y puedes abrir su traducción en Safari.</p>
      <div class="actions"><button class="button secondary" id="check-update">Buscar actualizaciones</button>
        ${officialLink(OFFICIAL_CATALOG, 'Catálogo en directo')}</div>
      <p class="subtle">${officialLink(TERMS, 'Condiciones del sitio de Ninja')}</p>
    </section>
    <p class="muted subtle">Mi CREAMi es una aplicación independiente para la NC701EU.</p>`;
}

function showOfflineState() {
  const output = document.querySelector('#offline-state');
  if (!output) return;
  output.textContent = navigator.serviceWorker?.controller
    ? 'Disponible sin conexión para los contenidos locales.'
    : swError ? 'No se pudo preparar el acceso sin conexión en este navegador.' : 'Preparando el acceso sin conexión…';
}

function render({ focus = true } = {}) {
  const [name, key] = location.hash.slice(1).split('/');
  if (name === 'explorar' && key === 'ninja') filterState.explorar.collection = 'ninja';
  route = { name: panels.has(name) ? name : 'explorar', key };
  const recipe = getRecipe(route.key);
  let page;
  switch (route.name) {
    case 'recetario': page = listPage(true); break;
    case 'despensa': page = pantryPage(); break;
    case 'receta': page = detail(recipe); break;
    case 'editar': page = editor(route.key); break;
    case 'preparar': page = prepare(); break;
    case 'guia': page = guide; break;
    case 'ajustes': page = settingsPage(); break;
    default: page = listPage(false);
  }
  main.innerHTML = (readOnly ? '<p class="panel">El navegador no permite leer o guardar tus datos en este momento.</p>' : '') + page;
  const active = route.name === 'receta' && recipe ? origin(recipe) :
    route.name === 'editar' ? 'recetario' : route.name;
  document.querySelectorAll('[data-tab]').forEach(link => {
    if (link.dataset.tab === active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = (main.querySelector('h1')?.textContent || 'Mi CREAMi');
  if (document.title !== 'Mi CREAMi') document.title += ' · Mi CREAMi';
  renderResults();
  renderPantry();
  renderBatch(recipe);
  renderShopping(recipe);
  renderTimers();
  renderConversion();
  showOfflineState();
  if (focus) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function collectRecipe(form) {
  const existing = getRecipe(route.key);
  const official = existing && byId.has(existing.id);
  const fields = new FormData(form);
  const ingredients = [...form.querySelectorAll('.ingredient-row')].flatMap(row => {
    const name = row.querySelector('[name="ingredient"]').value.trim();
    const quantity = row.querySelector('[name="quantity"]').value.trim();
    if (!name && !quantity) return [];
    if (!name) throw new Error('Completa el nombre del ingrediente.');
    const amount = quantity ? parseQuantity(quantity) : null;
    if (quantity && amount === null) throw new Error('Revisa la cantidad de ' + name + '.');
    return [{ name, amount, unit: row.querySelector('[name="unit"]').value, stage: row.querySelector('[name="stage"]').value }];
  });
  if (!ingredients.length) throw new Error('Añade al menos un ingrediente.');
  const volumeText = String(fields.get('volume')).trim();
  const volume = volumeText ? parseQuantity(volumeText) : null;
  if (volumeText && (!volume || volume > 10000)) throw new Error('Revisa el volumen medido de la base.');
  const name = String(fields.get('name')).trim();
  if (!name) throw new Error('Escribe un nombre para tu receta.');
  return {
    id: existing && !official ? existing.id : id(), name, category: fields.get('category'),
    program: fields.get('program'), source: official ? existing.id : existing?.source ?? null,
    steps: String(fields.get('steps')).trim(), ingredients, volume
  };
}

async function startTimer(label) {
  const timer = { id: id(), label: label.trim() || 'Tarrina', startedAt: Date.now() };
  if (await change(state => ({ ...state, timers: [...state.timers, timer] }), 'Temporizador iniciado.')) {
    if (route.name === 'preparar') renderTimers();
    else location.hash = 'preparar';
    return true;
  }
  return false;
}

main.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const fields = new FormData(form);
  const button = form.querySelector('button:not([type="button"])');
  if (button?.disabled) return;
  if (button) button.disabled = true;
  try {
    if (form.id === 'new-timer') {
      if (await startTimer(String(fields.get('label')))) form.reset();
    }
    if (form.id === 'editor') {
      const recipe = collectRecipe(form);
      const isExisting = data.recipes.some(item => item.id === recipe.id);
      if (await change(state => {
        if (isExisting && !state.recipes.some(item => item.id === recipe.id)) {
          throw new Error('Esta receta se eliminó en otra ventana.');
        }
        return { ...state, recipes: [recipe, ...state.recipes.filter(item => item.id !== recipe.id)] };
      }, 'Receta guardada.')) location.hash = 'receta/' + recipe.id;
    }
    if (form.id === 'rating') {
      const key = route.key;
      const value = Object.fromEntries([...fields].filter(([, rating]) => rating)
        .map(([field, rating]) => [field, Number(rating)]));
      await change(state => {
        if (Object.keys(value).length) state.ratings[key] = value;
        else delete state.ratings[key];
        return state;
      }, 'Valoración guardada.');
    }
  } catch (error) {
    message(error.message);
  } finally {
    if (button) button.disabled = false;
  }
});

main.addEventListener('input', event => {
  if (event.target.id === 'search') {
    filterState[route.name].query = event.target.value;
    renderResults();
  }
  if (event.target.id === 'pantry-search') renderSuggestions();
  if (event.target.closest('#batch')) renderBatch(getRecipe(route.key));
  if (event.target.closest('#convert')) renderConversion();
});

main.addEventListener('keydown', event => {
  if (event.target.id !== 'pantry-search' || event.key !== 'Enter') return;
  event.preventDefault();
  main.querySelector('[data-pantry-add]')?.click();
});

main.addEventListener('change', async event => {
  const target = event.target;
  if (target.id === 'cook-count') renderShopping(getRecipe(route.key));
  if (target.id === 'category' || target.id === 'group') {
    filterState[route.name][target.id] = target.value;
    renderResults();
  }
  if (target.closest('#batch')) renderBatch(getRecipe(route.key));
  if (target.closest('#convert')) renderConversion();
  if (target.id !== 'backup-file' || !target.files[0]) return;
  const file = target.files[0];
  target.value = '';
  try {
    if (file.size > MAX_BACKUP_SIZE) throw new Error('La copia supera el límite de tamaño.');
    const restored = readBackup(await file.text());
    if (confirm(`La copia tiene ${restored.recipes.length} recetas, ${restored.favorites.length} favoritos y ${restored.timers.length} temporizadores. ¿Quieres sustituir los datos actuales?`)) {
      await change(() => restored, 'Copia restaurada.');
    }
  } catch (error) {
    message(error instanceof SyntaxError ? 'El archivo no contiene una copia válida de Mi CREAMi.' : error.message);
  }
});

main.addEventListener('click', async event => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.machineKey) selectMachineKey(button);
  if (button.dataset.collection) {
    filterState.explorar.collection = button.dataset.collection;
    main.querySelectorAll('[data-collection]').forEach(control =>
      control.setAttribute('aria-pressed', String(control === button)));
    renderResults();
  }
  if (button.dataset.pantryAdd || button.dataset.pantryRemove) {
    const adding = button.dataset.pantryAdd;
    const removing = button.dataset.pantryRemove;
    if (await change(state => ({
      ...state, pantry: [...new Set([...(state.pantry || []), ...(adding ? [adding] : [])])]
        .filter(key => key !== removing)
    }))) {
      const field = main.querySelector('#pantry-search');
      if (field && adding) field.value = '';
      renderPantry();
      field?.focus();
    }
  }
  const key = button.dataset.favorite;
  if (key) {
    button.disabled = true;
    const saved = await change(state => {
      state.favorites = state.favorites.includes(key) ? state.favorites.filter(item => item !== key) : [...state.favorites, key];
      return state;
    });
    button.disabled = false;
    if (saved && button.isConnected) {
      if (route.name === 'recetario') {
        renderResults();
        const replacement = main.querySelector(`[data-favorite="${key}"]`) || main.querySelector('#search');
        replacement?.focus({ preventScroll: true });
      } else {
        const active = data.favorites.includes(key);
        button.setAttribute('aria-pressed', String(active));
        button.textContent = active ? '♥' : '♡';
      }
    }
  }
  if (button.dataset.freeze) {
    button.disabled = true;
    try {
      const recipe = getRecipe(button.dataset.freeze);
      if (recipe) await startTimer(recipe.name);
    } finally { button.disabled = false; }
  }
  if (button.dataset.stop && confirm('¿Quitar este temporizador?')) {
    if (await change(state => ({ ...state, timers: state.timers.filter(timer => timer.id !== button.dataset.stop) }),
      'Temporizador retirado.')) renderTimers();
  }
  if (button.dataset.calendar) {
    const timer = data.timers.find(item => item.id === button.dataset.calendar);
    if (timer) download('mi-creami-congelacion.ics', calendarFile(timer), 'text/calendar;charset=utf-8');
  }
  if (button.id === 'add-ingredient') {
    const list = document.querySelector('#ingredients');
    if (list.children.length >= 100) return message('La receta admite hasta 100 ingredientes.');
    list.insertAdjacentHTML('beforeend', ingredientRow());
    list.lastElementChild.querySelector('input').focus();
  }
  if (button.hasAttribute('data-remove')) {
    const row = button.closest('.ingredient-row');
    row.remove();
    document.querySelector('#add-ingredient').focus();
  }
  if (button.id === 'delete-recipe' && confirm('¿Eliminar esta receta y su valoración?')) {
    const recipeId = route.key;
    if (await change(state => {
      state.recipes = state.recipes.filter(recipe => recipe.id !== recipeId);
      state.favorites = state.favorites.filter(favoriteId => favoriteId !== recipeId);
      delete state.ratings[recipeId];
      return state;
    }, 'Receta eliminada.')) location.hash = 'recetario';
  }
  if (button.id === 'export') {
    try {
      download('mi-creami-' + new Date().toISOString().slice(0, 10) + '.json', makeBackup(await readData()), 'application/json');
    } catch { message('No se pudo leer el recetario para crear la copia.'); }
  }
  if (button.id === 'restore') document.querySelector('#backup-file').click();
  if (button.id === 'check-update') {
    if (!registration || !navigator.onLine) return message('Conéctate a internet para buscar actualizaciones.');
    try {
      await registration.update();
      message(registration.waiting || registration.installing ? 'Hay una actualización en preparación.' : 'No hay nuevas actualizaciones.');
    } catch { message('No se pudo comprobar si hay actualizaciones.'); }
  }
});

async function serviceWorker() {
  if (!('serviceWorker' in navigator)) {
    swError = true;
    showOfflineState();
    return;
  }
  const banner = document.querySelector('#update');
  const showUpdate = () => { if (registration?.waiting) banner.hidden = false; };
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    showOfflineState();
    if (reloading) location.reload();
  });
  document.querySelector('#apply-update').addEventListener('click', () => {
    if (route.name === 'editar' && !confirm('Para actualizar se recargará la app. ¿Continuar sin guardar este formulario?')) return;
    if (registration?.waiting) {
      reloading = true;
      registration.waiting.postMessage('activar');
    }
  });
  try {
    registration = await navigator.serviceWorker.register('./sw.js');
    showUpdate();
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', showUpdate);
    });
    await navigator.serviceWorker.ready;
    showOfflineState();
  } catch {
    swError = true;
    showOfflineState();
  }
}

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener('hashchange', () => render());
window.addEventListener('pageshow', refreshData);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    tick();
    void refreshData();
  }
});
channel?.addEventListener('message', refreshData);
setInterval(tick, 1000);

await refreshData();
render({ focus: false });
await serviceWorker();
