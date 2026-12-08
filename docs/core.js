export const HOUR = 3600000;
export const FREEZE_TIME = 24 * HOUR;
export const MAX_FILL = 480;
export const CATEGORIES = {
  scoop: 'Helado de bola', soft: 'Helado cremoso', gelato: 'Gelato',
  fruit: 'Sorbetes y fruta', yogurt: 'Yogur helado', fit: 'Proteicos y ligeros', shake: 'Batidos'
};
export const PROGRAMS = {
  's-ice': ['SCOOP', 'ICE CREAM', 'Helado de bola'],
  's-lite': ['SCOOP', 'LITE ICE CREAM', 'Helado de bola ligero'],
  's-gelato': ['SCOOP', 'GELATO', 'Gelato de bola'],
  's-sorbet': ['SCOOP', 'SORBET', 'Sorbete'],
  's-yogurt': ['SCOOP', 'FROZEN YOGHURT', 'Yogur helado de bola'],
  's-fit': ['SCOOP', 'CREAMiFIT', 'Helado de bola proteico'],
  's-shake': ['SCOOP', 'MILKSHAKE', 'Batido'],
  'f-ice': ['SOFT SERVE', 'ICE CREAM', 'Helado cremoso'],
  'f-lite': ['SOFT SERVE', 'LITE ICE CREAM', 'Helado cremoso ligero'],
  'f-fruit': ['SOFT SERVE', 'FRUITI', 'Helado cremoso de fruta'],
  'f-gelato': ['SOFT SERVE', 'SOFT SERVE GELATO', 'Gelato cremoso'],
  'f-yogurt': ['SOFT SERVE', 'FROZEN YOGHURT', 'Yogur helado cremoso'],
  'f-fit': ['SOFT SERVE', 'CREAMiFIT', 'Helado cremoso proteico']
};
const fluidOunce = 29.5735295625;
export const UNITS = {
  g: ['g', 1, 'g'], ml: ['ml', 1, 'ml'], kg: ['kg', 1000, 'g'], l: ['l', 1000, 'ml'],
  oz: ['oz de peso', 28.349523125, 'g'], lb: ['lb', 453.59237, 'g'],
  floz: ['fl oz EE. UU.', fluidOunce, 'ml'], cup: ['taza EE. UU.', 8 * fluidOunce, 'ml'],
  tbsp: ['cda. EE. UU.', fluidOunce / 2, 'ml'], tsp: ['cdta. EE. UU.', fluidOunce / 6, 'ml'],
  pt: ['pinta líquida EE. UU.', 16 * fluidOunce, 'ml'],
  qt: ['cuarto líquido EE. UU.', 32 * fluidOunce, 'ml'],
  piece: ['ud.', 1, 'ud.']
};
export const PORTION_TARGETS = ['base', 'extras', 'servir'];
const fractions = {
  '¼': '1/4', '½': '1/2', '¾': '3/4', '⅓': '1/3', '⅔': '2/3', '⅛': '1/8',
  '⅜': '3/8', '⅝': '5/8', '⅞': '7/8', '⅕': '1/5', '⅖': '2/5', '⅗': '3/5', '⅘': '4/5'
};
export const numberLabel = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 3 });
export function parseQuantity(value) {
  const clean = String(value).trim().replace(/,/g, '.').replace(/[⁄∕]/g, '/')
    .replace(/[¼½¾⅓⅔⅛⅜⅝⅞⅕⅖⅗⅘]/g, match => ' ' + fractions[match]).trim();
  const fraction = clean.match(/^(?:(\d+)[ -]+)?(\d+)\s*\/\s*(\d+)$/);
  let result = NaN;
  if (fraction) result = Number(fraction[1] || 0) + Number(fraction[2]) / Number(fraction[3]);
  else if (/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(clean)) result = Number(clean);
  return Number.isFinite(result) && result > 0 && result <= 100000 ? result : null;
}

export function convert(value, unit, gramsPerMl = null) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 ||
      !Object.hasOwn(UNITS, unit)) throw new Error('Introduce una cantidad y una unidad válidas.');
  const [, factor, metricUnit] = UNITS[unit];
  const metric = { value: value * factor, unit: metricUnit };
  if (gramsPerMl !== null) {
    if (metric.unit !== 'ml' || !Number.isFinite(gramsPerMl) || gramsPerMl <= 0 || gramsPerMl > 30) {
      throw new Error('La densidad debe ser válida y la cantidad debe estar en una unidad de volumen.');
    }
    return { value: metric.value * gramsPerMl, unit: 'g' };
  }
  return metric;
}

export function scaleBatch(ingredients, measuredMl, count, targetMl) {
  if (!Number.isFinite(measuredMl) || measuredMl <= 0 || measuredMl > 10000 ||
      ![1, 2].includes(count) || !Number.isFinite(targetMl) || targetMl <= 0 || targetMl > MAX_FILL) {
    throw new Error('Indica el volumen medido y un máximo de 480 ml por tarrina.');
  }
  const factor = targetMl * count / measuredMl;
  return { factor, totalMl: targetMl * count, ingredients: ingredients.map(ingredient => {
    const value = ingredient.amount === null ? null : ingredient.amount * factor;
    return { ...ingredient, metric: value === null ? null : convert(value, ingredient.unit) };
  }) };
}

export function normalize(value) {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

export function searchMatches(recipe, query) {
  const words = normalize(query).split(' ').filter(Boolean);
  const ingredients = recipe.ingredients.map(item => typeof item === 'string' ? item : item.name);
  const text = normalize([recipe.name, CATEGORIES[recipe.category], ...ingredients, ...(recipe.keywords || []),
    ...(PROGRAMS[recipe.program] || [])].join(' '));
  return words.every(word => text.includes(word));
}

export function clockText(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(part => String(part).padStart(2, '0')).join(':');
}

export function calendarFile(timer) {
  const stamp = time => new Date(time).toISOString().replace(/[-:]|\.\d{3}/g, '');
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mi CREAMi//Congelador//ES',
    'BEGIN:VEVENT', 'UID:' + timer.id + '@mi-creami', 'DTSTAMP:' + stamp(timer.startedAt),
    'DTSTART:' + stamp(timer.startedAt + FREEZE_TIME),
    'DTEND:' + stamp(timer.startedAt + FREEZE_TIME + 15 * 60000),
    'SUMMARY:Revisar la tarrina de Mi CREAMi',
    'DESCRIPTION:Han transcurrido 24 horas desde el inicio de la congelación.',
    'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY',
    'DESCRIPTION:Revisa la tarrina', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n');
}
