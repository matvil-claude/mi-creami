import { MAX_FILL } from './core.js';

export const RECIPE_FILL_TARGET = MAX_FILL - 20;

// Estimates for the combined base, with allowance for the ingredients and their preparation.
const volumePerGram = new Map([
  [1.15, ['Arándanos', 'Frambuesas', 'Fresas frescas limpias', 'Plátano maduro pelado',
    'Sandía limpia sin piel ni pepitas', 'Cerezas dulces congeladas sin hueso',
    'Leche de coco entera sin azúcar', 'Pulpa de açaí congelada', 'Yogur griego natural 2 %',
    'Yogur griego de vainilla', 'Yogur de melocotón y albaricoque', 'Yogur entero azucarado de sabores']],
  [1.2, ['Mascarpone', 'Arándanos en almíbar ligero, peso neto de fruta y almíbar',
    'Cóctel de frutas en conserva, peso neto de fruta y líquido', 'Mandarina en gajos en conserva, peso neto de fruta y líquido',
    'Melocotón en conserva, peso neto de fruta y líquido', 'Piña troceada en conserva, peso neto de fruta y líquido',
    'Mango en conserva escurrido', 'Melocotón en conserva escurrido', 'Queso crema', 'Queso cottage natural']],
  [1.05, ['Crema Lotus Biscoff para untar', 'Crema de cacahuete lisa', 'Crema de almendras lisa', 'Yema de huevo']],
  [1.25, ['Azúcar blanco fino', 'Azúcar moreno', 'Turrón blando de Jijona']],
  [2.2, ['Azúcar glas', 'Maicena']],
  [1.35, ['Pistachos tostados sin sal y sin cáscara']],
  [0.85, ['Dulce de leche']],
  [0.8, ['Miel', 'Miel de sabor intenso', 'Sal fina', 'Sal marina fina']],
  [2.2, ['Leche desnatada en polvo']],
  [2.5, ['Proteína en polvo de chocolate', 'Proteína en polvo de vainilla', 'Caseína en polvo', 'Té matcha en polvo']],
  [3, ['Cacao puro en polvo']]
].flatMap(([factor, names]) => names.map(name => [name, factor])));

export function estimateBaseVolume(ingredients) {
  return ingredients.reduce((volume, item) => {
    if (item.stage !== 'base') return volume;
    if (item.unit === 'ml') return volume + item.amount;
    if (item.unit === 'piece' && item.name === 'Vaina de vainilla') return volume;
    const factor = item.unit === 'g' && volumePerGram.get(item.name);
    if (!factor) throw new Error('Falta estimar el volumen de ' + item.name);
    return volume + item.amount * factor;
  }, 0);
}

export function fitPot(recipe) {
  const volume = estimateBaseVolume(recipe.ingredients);
  if (volume <= RECIPE_FILL_TARGET) {
    return { ...recipe, estimatedPotVolume: Math.ceil(volume) };
  }
  const factor = RECIPE_FILL_TARGET / volume;
  const ingredients = recipe.ingredients.map(item => {
    const scaled = item.amount * factor;
    const precision = scaled >= 20 ? 1 : scaled >= 1 ? 10 : 100;
    return { ...item, amount: Math.floor(scaled * precision) / precision };
  });
  return { ...recipe, ingredients, estimatedPotVolume: Math.ceil(estimateBaseVolume(ingredients)), adjustedForPot: true };
}
