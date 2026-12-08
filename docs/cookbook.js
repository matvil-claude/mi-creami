import { normalize } from './core.js';

const book = 'https://support.ninjakitchen.co.uk/hc/en-gb/article_attachments/21339790887324';
const freeze = 'Cierra la base de la tarrina Swirl. Vierte la mezcla, comprueba la marca MAX FILL y congélala tapada y en plano durante al menos 24 horas.';
const mount = 'Retira la tapa de conservación. Coloca la tarrina en el recipiente exterior, encaja el batidor en su tapa y acopla el conjunto a la máquina. Selecciona el modo y programa indicados arriba.';
const swirl = 'Monta la tapa dispensadora y abre la boquilla en posición SWIRL. Sirve directamente en un cuenco o cucurucho.';
const milk = (amount) => ['Leche entera', amount, 'ml'];
const cream = (amount) => ['Nata con 48 % de grasa (double cream)', amount, 'ml'];
const powder = (amount) => ['Leche desnatada en polvo', amount, 'g'];
const sugar = (amount) => ['Azúcar blanco fino', amount, 'g'];
const vanilla = (amount) => ['Extracto de vainilla', amount, 'ml'];
const cacao = (amount) => ['Cacao puro en polvo', amount, 'g', true];
const agave = (amount) => ['Sirope de agave', amount, 'ml'];
const coconut = (amount) => ['Leche de coco entera sin azúcar', amount, 'ml'];
export const photos = {
  vanilla: ['vanilla.jpg', 'Cucurucho de helado de vainilla', 'BrokenSphere', 'Vanilla ice cream cone.JPG', 'by-sa/3.0'],
  chocolate: ['chocolate.jpg', 'Helado de chocolate', 'ElinorD', 'Chocolate ice cream.jpg', 'by-sa/2.5'],
  mango: ['mango.jpg', 'Sorbete de mango', 'stu_spivack', 'Mango sorbet.jpg', 'by-sa/2.0'],
  yogurt: ['yogurt.jpg', 'Yogur helado servido en un vaso', 'Willis Lam', 'Cup of Frozen Yogurt (15840156083).jpg', 'by-sa/2.0'],
  shake: ['shake.jpg', 'Batido de chocolate', 'Sumit Surai', 'Chocolate Milkshake.jpg', 'by-sa/4.0']
};

function recipe(id, name, category, program, image, ingredients, prep, options = {}) {
  const freezeRequired = options.freeze !== false;
  return {
    id: 'rec' + id, name, category, program, url: options.url || book,
    sourceLabel: options.sourceLabel || 'Guía oficial Ninja Swirl (Reino Unido)',
    review: options.review, photo: photos[image], note: options.note, freezeRequired,
    ingredients: ingredients.map(([name, amount, unit, estimated = false, stage = 'base', optional = false]) => ({
      name, amount, unit, estimated, stage, optional
    })),
    steps: [...prep, ...(freezeRequired ? [freeze] : []),
      mount, ...(options.after || []),
      ...(program.startsWith('f-') ? [swirl] : ['Retira la tarrina y sirve.'])]
  };
}

export const cookbook = [
  recipe(900011, 'Soft proteico de matcha y soja', 'fit', 'f-fit', null,
    [['Bebida de soja sin azúcar', 400, 'ml'], ['Proteína en polvo de vainilla', 20, 'g'],
      ['Té matcha en polvo', 9, 'g', true], vanilla(5), agave(30)],
    ['Tamiza el matcha sobre un bol. Mézclalo con la proteína, la vainilla, el agave y parte de la bebida de soja hasta deshacer los grumos.',
      'Incorpora poco a poco la bebida restante. Deja que se asiente la espuma antes de llenar la tarrina.'],
    { url: book + '#page=31', note: 'Fórmula de la guía británica de Ninja Swirl. Para el matcha se usa la referencia de 2 g por 5 ml rasos de Ippodo Tea.',
      after: ['Si queda granuloso tras el primer ciclo, pulsa RE-SPIN antes de usar la boquilla.'] }),
  recipe(900012, 'Yogur griego helado de fresa y plátano', 'yogurt', 's-lite', null,
    [['Fresas frescas limpias', 166, 'g', true], ['Plátano maduro pelado', 118, 'g', true],
      ['Yogur griego natural 2 %', 284, 'g', true], ['Bebida de almendra sin azúcar', 118, 'ml'],
      vanilla(4.9), ['Sirope de arce', 30, 'ml']],
    ['Pesa las fresas sin hojas ni tallos y el plátano sin piel.',
      'Tritura la fruta, el yogur, la bebida de almendra, la vainilla y el sirope hasta que la mezcla quede lisa.'],
    { url: 'https://joybauer.com/healthy-recipes/strawberry-banana-frozen-yogurt/',
      sourceLabel: 'Joy Bauer, dietista', review: '5/5 · 1 valoración en la fuente',
      after: ['Si al terminar queda como polvo, pulsa RE-SPIN para recuperar la textura cremosa.'] }),
  recipe(900013, 'Sorbete de sandía y lima', 'fruit', 's-sorbet', null,
    [['Sandía limpia sin piel ni pepitas', 228, 'g'], ['Zumo de lima', 30, 'ml', true], agave(15)],
    ['Pesa solo la pulpa de sandía y exprime la lima. Disuelve el agave en el zumo.',
      'Tritura la sandía junto con el zumo endulzado y pasa la mezcla a la tarrina.'],
    { url: 'https://afoodloverskitchen.com/ninja-creami-watermelon-sorbet-recipe/',
      sourceLabel: 'A Food Lover’s Kitchen', review: '5/5 · 1 valoración en la fuente',
      note: 'La autora usa agave en la preparación. El zumo de una lima se ha estimado en 30 ml.',
      after: ['Si sale granuloso, pulsa RE-SPIN antes de servir.'] }),
  recipe(900014, 'Helado proteico de plátano y cacahuete', 'fit', 's-lite', null,
    [['Leche semidesnatada', 240, 'ml'], ['Caseína en polvo', 20, 'g'], ['Plátano maduro pelado', 50, 'g'],
      ['Crema de cacahuete lisa', 10, 'g', false, 'servir', true]],
    ['Tritura la leche, la caseína y el plátano hasta que desaparezcan los grumos. La crema de cacahuete se reserva para servir.'],
    { url: 'https://www.marialuceydietitian.com/ninja-creami-protein-ice-cream/',
      sourceLabel: 'Maria Lucey, dietista', review: '5/5 · 1 valoración en la fuente',
      note: 'Se usa la combinación de leche, plátano y caseína que indica la autora. La crema de cacahuete es opcional.',
      after: ['Si queda seco o suelto, pulsa RE-SPIN. Sirve con la crema de cacahuete por encima si la has preparado.'] }),
  recipe(900015, 'Yogur helado de cereza y vainilla', 'yogurt', 's-yogurt', null,
    [['Cerezas dulces congeladas sin hueso', 116, 'g', true], ['Yogur griego de vainilla', 227, 'g', true]],
    ['Deja que las cerezas pierdan el frío justo para triturarlas. Revisa que no quede ningún hueso.',
      'Tritura las cerezas con el yogur hasta que quede una crema uniforme.'],
    { url: 'https://www.techradar.com/home/small-appliances/4-delicious-high-protein-ninja-creami-recipes',
      sourceLabel: 'TechRadar · receta probada por su autora', note: 'La autora indica que la ha preparado repetidamente. Se usa el dulzor del yogur de vainilla y de las cerezas.' }),
  recipe(900016, 'Helado de cacao y queso cottage', 'fit', 's-lite', null,
    [['Queso cottage natural', 226, 'g', true], cacao(16), ['Miel', 53, 'g', true],
      ['Crema de almendras lisa', 32, 'g', true], vanilla(4.9)],
    ['Tritura el queso cottage con el cacao, la miel, la crema de almendras y la vainilla. Raspa los lados de la batidora y sigue hasta que no se vean gránulos.'],
    { url: 'https://www.techradar.com/home/small-appliances/4-delicious-high-protein-ninja-creami-recipes',
      sourceLabel: 'TechRadar · receta probada por su autora',
      note: 'Se ha elegido la miel entre las opciones de la autora, con una cantidad intermedia dentro de su intervalo.',
      after: ['Si la primera pasada queda polvorienta, pulsa RE-SPIN.'] }),
  recipe(900009, 'Vainilla cremosa con preparado de pudin', 'soft', 'f-ice', 'vanilla',
    [milk(319), ['Preparado instantáneo para pudin de vainilla', 27, 'ml'], ['Azúcar blanco fino', 33, 'g', true],
      ['Nata para montar', 106, 'ml'], vanilla(4.4)],
    ['Mide el preparado de pudin al ras, en seco, y disuélvelo con el azúcar en la leche.',
      'Cuando no queden grumos, incorpora la nata y la vainilla. Mezcla sin montar la nata.'],
    { url: 'https://marginmakingmom.com/ninja-creami-swirl-vanilla-soft-serve/',
      sourceLabel: 'Margin Making Mom', review: '5/5 · 3 votos en la receta original',
      note: 'El pudin se mide en seco. Se mantiene en ml porque su peso varía con la marca.' }),
  recipe(900010, 'Gelato cremoso de miel', 'gelato', 'f-gelato', 'vanilla',
    [['Yema de huevo', 32, 'g', true], cream(220), milk(210), vanilla(2.5),
      ['Miel de sabor intenso', 75, 'g'], ['Sal fina', 0.3, 'g', true]],
    ['Bate las yemas aparte y pesa la cantidad de la lista. Calienta despacio la nata, la leche, la miel, la vainilla y la sal sin dejar de remover.',
      'Vierte un poco de líquido caliente en las yemas mientras bates. Devuelve todo al cazo y remueve con el fuego moderado. Usa un termómetro y cuece entre 74 y 80 °C.',
      'Pasa la crema por un colador fino y enfríala en un baño de agua con hielo antes de llenar la tarrina.'],
    { note: 'Los pesos de las yemas y de la pizca de sal proceden de una conversión orientativa.' }),
  recipe(900001, 'Helado cremoso de vainilla', 'soft', 'f-ice', 'vanilla',
    [sugar(55), powder(30), cream(75), milk(325), vanilla(10)],
    ['Mezcla el azúcar con la leche en polvo. Añade la nata mientras bates para repartir bien los ingredientes secos.',
      'Incorpora la leche entera y el extracto de vainilla. Bate hasta que el azúcar se disuelva.']),
  recipe(900002, 'Helado cremoso de chocolate', 'soft', 'f-ice', 'chocolate',
    [sugar(60), powder(30), cacao(16), cream(75), milk(325), vanilla(10)],
    ['Junta el cacao, la leche en polvo y el azúcar. Vierte primero la nata en pequeñas tandas para hacer una pasta sin grumos.',
      'Aligera la pasta con la leche y la vainilla. Bate hasta que la mezcla quede lisa.'],
    { note: 'El cacao en gramos se ha estimado con la equivalencia por volumen de King Arthur Baking. La nata de la receta es la double cream británica.' }),
  recipe(900003, 'Cremoso de melocotón y mango', 'fruit', 'f-fruit', 'mango',
    [coconut(135), vanilla(5), agave(30), ['Melocotón en conserva escurrido', 150, 'g'], ['Mango en conserva escurrido', 150, 'g']],
    ['Agita o remueve bien la leche de coco antes de medirla. Mézclala con la vainilla y el agave.',
      'Pesa la fruta una vez escurrida. Colócala en la tarrina, cúbrela con la mezcla de coco y remueve.']),
  recipe(900004, 'Yogur helado cremoso de un ingrediente', 'yogurt', 'f-yogurt', 'yogurt',
    [['Yogur entero azucarado de sabores', 480, 'g']],
    ['Pon el yogur en la tarrina. Alisa la superficie y retira el excedente si rebasa la marca de llenado.']),
  recipe(900005, 'Helado proteico cremoso de chocolate', 'fit', 'f-fit', 'chocolate',
    [['Proteína en polvo de chocolate', 20, 'g'], cacao(5), vanilla(5), agave(15), ['Bebida de almendra sin azúcar', 400, 'ml']],
    ['Separa una parte de la bebida de almendra. Bate con la proteína, el cacao, la vainilla y el agave hasta integrar los polvos.',
      'Añade el resto de la bebida y termina de mezclar.'],
    { note: 'El peso del cacao es aproximado y depende de cómo se llene la cuchara original.' }),
  recipe(900006, 'Sorbete de mango de un ingrediente', 'fruit', 's-sorbet', 'mango',
    [['Puré de mango en conserva', 400, 'ml']],
    ['Remueve el puré para que quede homogéneo. Mide la cantidad de la lista y pásala a la tarrina Swirl.'],
    { note: 'La guía propone llenar hasta MAX FILL. Esta ficha usa 400 ml como cantidad práctica para dejar margen.' }),
  recipe(900007, 'Yogur helado de melocotón y miel', 'yogurt', 'f-yogurt', 'yogurt',
    [['Yogur de melocotón y albaricoque', 320, 'g'], ['Melocotón en conserva escurrido', 100, 'g'],
      ['Nata ligera (single cream británica)', 40, 'ml'], ['Miel', 40, 'g']],
    ['Escurre y pesa el melocotón. Júntalo en la tarrina con el yogur, la nata ligera y la miel y mezcla bien.']),
  recipe(900008, 'Batido espeso de chocolate', 'shake', 's-shake', 'shake',
    [['Helado de chocolate', 355, 'ml'], milk(118)],
    ['Mide primero el helado y ponlo en la tarrina Swirl. Vierte la leche por encima y comprueba que todo queda por debajo de MAX FILL.'],
    { freeze: false, url: 'https://www.sharkninja.com/thick-chocolate-milkshake/REC3553.html',
      sourceLabel: 'Ninja Test Kitchen', note: 'Medidas convertidas de tazas estadounidenses según NIST y redondeadas al mililitro.' })
];

export function ingredientKey(value) {
  const key = normalize(value);
  return new Map([
    ['leche de vaca entera', 'leche entera'],
    ['esencia de vainilla', 'extracto de vainilla'],
    ['cacao sin azucar', 'cacao puro en polvo'],
    ['crema de leche 48', 'nata con 48 de grasa double cream']
  ]).get(key) || key;
}

export function ingredientOptions(recipes) {
  const entries = new Map();
  for (const recipe of recipes) {
    for (const item of recipe.ingredients) {
      const key = ingredientKey(item.name);
      if (key && !entries.has(key)) entries.set(key, item.name);
    }
  }
  return [...entries].sort((a, b) => a[1].localeCompare(b[1], 'es'));
}

export function pantryMatches(recipes, selected) {
  const available = new Set(selected);
  return recipes.map(recipe => {
    const required = new Map(ingredientOptions([{ ingredients: recipe.ingredients.filter(item => !item.optional) }]));
    const missing = [...required].filter(([key]) => !available.has(key)).map(([, name]) => name);
    return { recipe, missing, matches: required.size - missing.length };
  }).filter(item => item.matches > 0).sort((a, b) => a.missing.length - b.missing.length || b.matches - a.matches);
}
