import { catalog } from './catalog.js';
import { photos } from './cookbook.js';

const g = (name, amount, estimated = false, stage = 'base') => ({ name, amount, unit: 'g', estimated, stage });
const ml = (name, amount, stage = 'base') => ({ name, amount, unit: 'ml', stage });
const pieces = (name, amount, stage = 'base') => ({ name, amount, unit: 'piece', stage });
const sugar = (amount = 66) => g('Azúcar blanco fino', amount, true);
const milk = (amount = 237) => ml('Leche entera', amount);
const cream = (amount = 177) => ml('Nata para montar', amount);
const vanilla = (amount = 4.9) => ml('Extracto de vainilla', amount);
const cheese = () => g('Queso crema', 14.2);
const cocoa = (amount) => g('Cacao puro en polvo', amount, true);
const pudding = (flavor) => ml('Preparado instantáneo para pudin de ' + flavor, 15);
const chips = () => g('Pepitas pequeñas de chocolate', 43, true, 'extras');
const cookies = () => pieces('Galletas de chocolate rellenas de crema', 3, 'extras');
const condensedMilk = () => g('Leche de coco entera sin azúcar', 397);
const stock = [sugar(), cream(), milk(), vanilla()];
const dairy = [cheese(), ...stock];

const smoothDairy = 'Ablanda el queso crema hasta poder trabajarlo con una varilla. Mezcla primero con el azúcar y el aroma de la ficha. Ve añadiendo la nata y la leche hasta que no se vean grumos.';
const chocolatePudding = 'Mezcla en seco el cacao, el azúcar y el preparado instantáneo. Incorpora primero parte de la leche mientras bates. Cuando la mezcla quede lisa, incorpora la leche restante, la nata y la vainilla.';
const blender = 'Tritura los ingredientes de la base en una batidora hasta obtener una mezcla uniforme. La batidora se usa en este paso. La Ninja solo procesa la base preparada y congelada.';
const sauce = 'Remueve la base hasta que el azúcar se disuelva y el líquido tenga una textura uniforme.';
const freeze = 'Cierra la base de la tarrina Swirl, vierte la mezcla y retira el excedente si supera MAX FILL. Tapa y congela la tarrina de pie sobre una balda nivelada durante al menos 24 horas.';
const machine = 'Retira la tapa de conservación. Coloca la tarrina en el recipiente exterior, encaja el batidor en su tapa y acopla el conjunto a la máquina enchufada. Selecciona el modo y programa indicados arriba.';
const dispenser = 'Para servir por la boquilla, monta la tapa dispensadora blanca, instala la tarrina en el lateral y gira la base a SWIRL. Acciona el mango sobre el vaso o cucurucho.';
const finish = 'Retira la tarrina y sirve en bolas.';
const extraStep = 'Después del primer ciclo, abre un hueco hasta abajo en el helado. Incorpora los extras, vuelve a montar la tarrina y pulsa MIX-IN.';
const fruitCan = (name, weight) => g(name + ' en conserva, peso neto de fruta y líquido', weight);
const cocoaDairy = 'Deshaz el queso crema con el cacao, el azúcar y la vainilla. Añade la nata y la leche poco a poco y bate hasta disolver el azúcar.';

const displayNames = { rec17322: 'Helado cremoso de vainilla con pudin', rec17327: 'Helado cremoso de chocolate con pudin' };

const fruit = {
  strawberry: ['strawberry.jpg', 'Helado de fresa', 'Jubair1985', 'Strawberry Icecream.jpg', 'by-sa/4.0'],
  blueberry: ['blueberry.jpg', 'Helado de arándanos', 'm01229', 'Blueberry ice cream cone (8745182597).jpg', 'by/2.0'],
  cookies: ['cookies.jpg', 'Helado de galletas con crema', 'BrokenSphere', 'Cookies and cream.JPG', 'by-sa/3.0']
};

const details = {
  rec3603: [[...dairy, cookies()], [smoothDairy], 'cookies'],
  rec17322: [[sugar(), pudding('vainilla'), milk(), cream(192), vanilla()],
    ['Bate la leche con el preparado y el azúcar. Cuando quede liso, mezcla con la nata y la vainilla.'], 'vanilla'],
  rec3168: [[...dairy, chips()], [smoothDairy], 'vanilla'],
  rec4141: [[...dairy, cocoa(10.5)], [cocoaDairy], 'chocolate'],
  rec3781: [[...dairy, cocoa(10.5), g('Pepitas pequeñas de chocolate', 21, true, 'extras'), ml('Brownie troceado', 30, 'extras')],
    [cocoaDairy], 'chocolate'],
  rec3453: [[g('Fresas frescas limpias', 227), sugar(99), ml('Sirope de maíz claro', 5), ml('Zumo de limón', 5), cream(237)],
    ['Corta las fresas y aplástalas con el azúcar, el sirope y el limón hasta que suelten jugo. Incorpora la nata y mezcla antes de verter en la tarrina.'], 'strawberry'],
  rec17327: [[sugar(), pudding('chocolate'), cocoa(16), milk(), cream(192), vanilla()], [chocolatePudding], 'chocolate'],
  rec3962: [[...dairy, ml('Extracto de menta', 5), chips()], [smoothDairy], null],
  rec3543: [[g('Yema de huevo', 68, true), ml('Sirope de maíz claro', 15), sugar(62), cream(237), milk(158), pieces('Vaina de vainilla', 1)],
    ['Separa la porción indicada de vaina y raspa sus semillas. Bate las yemas, pesa la cantidad indicada y mézclala en frío con el azúcar, el sirope, la leche, la nata y la vainilla.',
      'Calienta a fuego medio sin dejar de remover. Lleva la mezcla a 74–79 °C con termómetro. Cuela para retirar la vaina y enfría la base en un baño de hielo antes de pasarla a la tarrina.'], 'vanilla'],
  rec3553: [[ml('Helado de chocolate', 355), milk(118)],
    ['Pon primero el helado y después la leche en una tarrina Swirl. Pasa directamente al montaje. La base ya lleva helado y este batido no necesita congelación previa.'], 'shake', false],
  rec17309: [[ml('Yogur entero azucarado', 473)], [], 'yogurt'],
  rec17707: [[g('Fresas frescas limpias', 144, true), sugar(99), milk(118), cream(118)], [blender], 'strawberry'],
  rec3175: [[condensedMilk(), sugar(99), vanilla()], [sauce], null],
  rec4108: [[fruitCan('Piña troceada', 567)], ['Pesa juntos la fruta y el líquido, manteniendo su proporción en la conserva. Reparte en la tarrina y comprueba la línea MAX FILL.'], null],
  rec6233: [[g('Arándanos', 296, true), g('Miel', 84, true), ml('Zumo de limón', 59)], [blender], null],
  rec3667: [[ml('Leche desnatada', 414), ml('Mezcla granulada de estevia y azúcar de caña', 59), vanilla(), g('Crema de cacahuete lisa', 48, true)],
    ['Bate la crema de cacahuete con una parte de la leche. Incorpora el edulcorante granulado, el resto de la leche y la vainilla. Mezcla hasta que la crema se haya repartido.'], null],
  rec3479: [[ml('Crema de coco sin azúcar', 177), sugar(99), ml('Café soluble en polvo', 22), ml('Bebida de arroz', 237), vanilla()],
    ['Disuelve el café soluble en parte de la bebida de arroz. Añade la crema de coco, el azúcar, la vainilla y el resto de la bebida. Bate hasta que no queden grumos.'], null],
  rec17459: [[ml('Mango congelado en trozos', 237), sugar(99), milk(118), cream(118)], [blender], 'mango'],
  rec17618: [[fruitCan('Piña troceada', 567)], ['Pesa juntos la fruta y el líquido, manteniendo su proporción en la conserva. Reparte en la tarrina y comprueba la línea MAX FILL.'], null],
  rec6402: [[cheese(), sugar(), ml('Extracto de naranja', 5), cream(), milk()], [smoothDairy], null],
  rec17484: [[ml('Yogur entero azucarado de vainilla', 414), ml('Crema de galletas', 59)],
    ['Trabaja primero la crema de galletas con parte del yogur para que se integre. Añade el resto y remueve hasta que no queden vetas.'], 'yogurt'],
  rec17788: [[condensedMilk(), sugar(99), vanilla()], [sauce], null],
  rec17528: [[fruitCan('Cóctel de frutas', 567)], ['Pesa juntos la fruta y el líquido, manteniendo su proporción en la conserva. Reparte en la tarrina y comprueba la línea MAX FILL.'], null],
  rec17453: [[g('Arándanos', 148, true), sugar(99), milk(118), cream(118)], [blender], 'blueberry'],
  rec17777: [[ml('Relleno de tarta de fresa en conserva', 473)], [], 'strawberry'],
  rec17574: [[fruitCan('Melocotón', 567)], ['Pesa juntos la fruta y el líquido, manteniendo su proporción en la conserva. Reparte en la tarrina y comprueba la línea MAX FILL.'], null],
  rec17435: [[ml('Melocotón congelado en láminas', 237), sugar(99), milk(118), cream(118)], [blender], null],
  rec3808: [[g('Arándanos en almíbar ligero, peso neto de fruta y almíbar', 425), ml('Zumo de granada', 118)],
    ['Tritura los arándanos con el almíbar y el zumo de granada hasta que quede una mezcla uniforme. Usa la cantidad que entre por debajo del límite de llenado.'], null],
  rec3817: [[ml('Concentrado congelado de zumo de uva Concord', 149), ml('Agua', 298), ml('Zumo de limón', 13)],
    ['Disuelve el concentrado en el agua y añade el limón. Vierte solo lo que quede por debajo de MAX FILL y reserva el sobrante.'], null],
  rec17646: [[ml('Compota de manzana', 473)], [], null],
  rec17655: [[ml('Relleno de tarta de arándanos en conserva', 473)], [], 'blueberry'],
  rec17822: [[ml('Fresas frescas cortadas en cuartos', 237), sugar(65),
    ml('Bebida de avena sin azúcar', 118), ml('Crema de coco sin azúcar', 118)], [blender], 'strawberry'],
  rec17566: [[fruitCan('Mandarina en gajos', 567)], ['Pesa juntos la fruta y el líquido, manteniendo su proporción en la conserva. Reparte en la tarrina y comprueba la línea MAX FILL.'], null],
  rec17443: [[g('Frambuesas', 123, true), sugar(99), milk(118), cream(118), cocoa(16)], [blender], 'chocolate'],
  rec17494: [[ml('Pitahaya congelada en trozos', 237), sugar(99), milk(118), cream(118)], [blender], null],
  rec17659: [[ml('Relleno de tarta de limón en conserva', 473)], [], null],
  rec17502: [[g('Pulpa de açaí congelada', 100), ml('Fresas congeladas en láminas', 237),
    ml('Leche de coco entera sin azúcar', 118), ml('Sirope de agave', 44)], [blender], 'strawberry'],
  rec17381: [[ml('Piña en trozos', 355), ml('Zanahoria pelada en dados', 59), ml('Leche de coco entera sin azúcar', 118),
    ml('Zumo de piña', 59), ml('Sirope de agave', 30)], [blender], null]
};

export const metricCatalog = catalog.map(recipe => {
  const values = details[recipe.id];
  if (!values) return recipe;
  const [ingredients, prep, image, freezeRequired = true] = values;
  return {
    ...recipe, name: displayNames[recipe.id] || recipe.name, ingredients, freezeRequired, sourceLabel: 'Ninja Test Kitchen · ficha en g y ml',
    photo: fruit[image] || photos[image],
    metricOfficial: true,
    note: [recipe.note, 'Las cantidades originales de EE. UU. se han convertido a g, ml o unidades. El símbolo ≈ identifica estimaciones de ingredientes que se medían por volumen.'].filter(Boolean).join(' '),
    steps: [...prep, ...(freezeRequired ? [freeze] : []), machine,
      ...(ingredients.some(item => item.stage === 'extras') ? [extraStep] : []),
      recipe.program.startsWith('f-') ? dispenser : finish]
  };
});
