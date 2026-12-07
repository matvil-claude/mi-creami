import { CATEGORIES, PROGRAMS, UNITS, PORTION_TARGETS, FREEZE_TIME } from './core.js';

export const MAX_BACKUP_SIZE = 12000000;
const DB = 'mi-creami-personal';
const KEY = 'datos';
const STORE = 'recetario';
const idPattern = /^(?:rec[0-9]+|local-[a-f0-9-]{36})$/;
const localPattern = /^local-[a-f0-9-]{36}$/;
export const ratingFields = { sabor: 'Sabor', dulzor: 'Dulzor', cremosidad: 'Cremosidad' };
export const emptyData = () => ({ favorites: [], recipes: [], ratings: {}, timers: [] });

const text = (value, limit, required = false) => typeof value === 'string' && value.length <= limit &&
  (!required || value.trim().length > 0);
const validTime = value => Number.isInteger(value) && value >= 0 && value <= 8640000000000000 - FREEZE_TIME - 15 * 60000;
const array = (value, limit) => Array.isArray(value) && value.length <= limit;
const sourceId = value => typeof value === 'string' && /^rec[0-9]+$/.test(value);
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);

export function validRecipe(recipe) {
  return record(recipe) && typeof recipe.id === 'string' && localPattern.test(recipe.id) &&
    text(recipe.name, 120, true) && Object.hasOwn(CATEGORIES, recipe.category) &&
    (recipe.program === '' || Object.hasOwn(PROGRAMS, recipe.program)) &&
    (recipe.source === null || sourceId(recipe.source)) && text(recipe.steps, 20000) &&
    (recipe.volume === null || (Number.isFinite(recipe.volume) && recipe.volume > 0 && recipe.volume <= 10000)) &&
    array(recipe.ingredients, 100) && recipe.ingredients.length > 0 && recipe.ingredients.every(item =>
      record(item) && text(item.name, 160, true) && Object.hasOwn(UNITS, item.unit) &&
      PORTION_TARGETS.includes(item.stage) && (item.amount === null ||
        (Number.isFinite(item.amount) && item.amount > 0 && item.amount <= 100000)));
}

export function validateData(data) {
  if (!record(data) || !array(data.favorites, 5000) || !array(data.recipes, 1000) ||
      !array(data.timers, 100) || !record(data.ratings) || Object.keys(data.ratings).length > 5000) return false;
  if (data.pantry !== undefined && (!array(data.pantry, 5000) ||
      new Set(data.pantry).size !== data.pantry.length || !data.pantry.every(item => text(item, 160, true)))) return false;
  const ids = new Set(data.recipes.map(recipe => recipe?.id));
  const reference = id => typeof id === 'string' && idPattern.test(id) && (!localPattern.test(id) || ids.has(id));
  return ids.size === data.recipes.length && data.recipes.every(validRecipe) &&
    new Set(data.favorites).size === data.favorites.length && data.favorites.every(reference) &&
    Object.entries(data.ratings).every(([id, value]) => reference(id) && record(value) &&
      Object.entries(value).every(([key, rating]) => Object.hasOwn(ratingFields, key) &&
        Number.isInteger(rating) && rating >= 1 && rating <= 5)) &&
    new Set(data.timers.map(timer => timer?.id)).size === data.timers.length && data.timers.every(timer =>
      record(timer) && typeof timer.id === 'string' && localPattern.test(timer.id) &&
      text(timer.label, 120, true) && validTime(timer.startedAt));
}

export function readBackup(source) {
  if (new Blob([source]).size > MAX_BACKUP_SIZE) throw new Error('La copia supera el límite de tamaño.');
  const file = JSON.parse(source);
  if (file?.app !== 'mi-creami' || file.version !== 1 || !validateData(file.data)) {
    throw new Error('Elige una copia válida de Mi CREAMi.');
  }
  return file.data;
}

export function makeBackup(data) {
  return JSON.stringify({ app: 'mi-creami', version: 1, savedAt: new Date().toISOString(), data });
}

let connection;
function database() {
  if (!connection) connection = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => {
      request.result.onversionchange = () => {
        request.result.close();
        connection = null;
      };
      resolve(request.result);
    };
    request.onerror = () => {
      connection = null;
      reject(request.error);
    };
  });
  return connection;
}

export async function readData() {
  const db = await database();
  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE).objectStore(STORE).get(KEY);
    request.onsuccess = () => resolve(request.result || emptyData());
    request.onerror = () => reject(request.error);
  });
}

export async function updateData(change) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, 'readwrite');
    const store = transaction.objectStore(STORE);
    const request = store.get(KEY);
    let next;
    let cause;
    request.onsuccess = () => {
      try {
        next = change(request.result || emptyData());
        if (!validateData(next)) throw new Error('Revisa los datos o el espacio disponible para guardarlos.');
        if (new Blob([makeBackup(next)]).size > MAX_BACKUP_SIZE) throw new Error('El recetario supera el espacio disponible.');
        store.put(next, KEY);
      } catch (error) {
        cause = error;
        transaction.abort();
      }
    };
    transaction.oncomplete = () => resolve(next);
    transaction.onabort = () => reject(cause || transaction.error || new Error('No se guardaron los datos.'));
  });
}
