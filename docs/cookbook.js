import { normalize } from './core.js';

const book = 'https://support.ninjakitchen.co.uk/hc/en-gb/article_attachments/21339790887324';
const freeze = 'Cierra la base de la tarrina Swirl. Vierte la mezcla, comprueba la marca MAX FILL y congélala tapada y en plano durante al menos 24 horas.';
const mount = 'Retira la tapa de conservación. Coloca la tarrina en el recipiente exterior, encaja el batidor en su tapa y acopla el conjunto a la máquina. Selecciona el modo y programa indicados arriba.';
const swirl = 'Monta la tapa dispensadora y abre la boquilla en posición SWIRL. Sirve directamente en un cuenco o cucurucho.';
const whippingCream = amount => ['Nata para montar', amount, 'ml'];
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
    review: options.review, keywords: options.keywords, photo: photos[image], note: options.note, freezeRequired,
    ingredients: ingredients.map(([name, amount, unit, estimated = false, stage = 'base', optional = false]) => ({
      name, amount, unit, estimated, stage, optional
    })),
    steps: [...prep, ...(freezeRequired ? [freeze] : []),
      mount, ...(options.after || []),
      ...(program.startsWith('f-') ? [swirl] : ['Retira la tarrina y sirve.'])]
  };
}

export const cookbook = [
  recipe(900025, 'Helado de turrón blando de Jijona', 'gelato', 's-gelato', null,
    [['Turrón blando de Jijona', 125, 'g'], whippingCream(125), milk(170), ['Azúcar invertido', 2, 'ml']],
    ['Trocea el turrón y ponlo con la leche, la nata y el azúcar invertido en el vaso de la batidora.',
      'Tritura hasta que no queden trozos grandes. Deja reposar la mezcla unos minutos si se ha formado espuma.'],
    { url: 'https://cookpad.com/es/recetas/26517518', sourceLabel: 'Amparo Rovira · Cookpad',
      keywords: ['Navidad', 'Xixona', 'turrón de almendra'],
      note: 'Usa nata para montar con 35 % de materia grasa. La fuente describe el azúcar invertido de dos maneras. Se usa la cifra de 2 ml que figura entre paréntesis.',
      after: ['Si el helado queda desmenuzado tras GELATO, pulsa RE-SPIN una vez.'] }),
  recipe(900017, 'Helado de nata, miel y nueces', 'scoop', 's-ice', null,
    [milk(250), ['Nata líquida para cocinar', 250, 'ml'], ['Miel', 100, 'ml'],
      ['Extracto de vainilla', 2.5, 'ml', true, 'base', true], ['Nueces peladas', 50, 'g', false, 'extras']],
    ['Calienta la leche, la nata y la miel en un cazo. Remueve hasta que se disuelva la miel y retira cuando empiece a hervir. Si te gusta con vainilla, añádela ahora.',
      'Enfría la base en un baño de hielo antes de pasarla a la tarrina. Pica las nueces y resérvalas aparte.'],
    { url: 'https://www.directoalpaladar.com/postres/helado-de-miel-y-nueces-receta',
      sourceLabel: 'Directo al Paladar · adaptación a la Swirl', keywords: ['natamiel', 'nata miel'],
      note: 'La receta de origen lleva nata para cocinar y no monta la nata. La vainilla es opcional; se indica una cantidad orientativa.',
      after: ['Después de ICE CREAM, haz un hueco hasta el fondo y añade las nueces picadas. Vuelve a montar la tarrina y pulsa MIX-IN.'] }),
  recipe(900018, 'Helado de galletas Lotus Biscoff', 'scoop', 's-ice', null,
    [milk(425), ['Crema Lotus Biscoff para untar', 60, 'g', true],
      ['Galletas Lotus Biscoff Original', 31.2, 'g', true, 'extras'],
      ['Galletas Lotus Biscoff Original', 31.2, 'g', true, 'servir'],
      ['Salsa de caramelo salado', 30, 'ml', false, 'servir']],
    ['Tritura la leche entera con la crema Lotus hasta que no se vean vetas. Reserva las galletas y el caramelo fuera de la base.'],
    { url: 'https://www.sharkninja.de/blitzschnelles-3-zutaten-biscoff-eis-aus-der-ninja-creami/REC8339EU.html',
      sourceLabel: 'Ninja Test Kitchen Alemania · adaptación a la Swirl', keywords: ['speculoos', 'espéculos'],
      note: 'Pesos de referencia de Lotus Biscoff. La crema de untar va en la base y las galletas se reparten entre el ciclo MIX-IN y la presentación.',
      after: ['Tras ICE CREAM, trocea la parte de galletas marcada como extras y añádela en un hueco hasta el fondo. Ejecuta MIX-IN.',
        'Termina con la salsa de caramelo y la parte de galletas reservada para servir.'] }),
  recipe(900019, 'Helado de galletas Oreo con nata', 'scoop', 's-ice', null,
    [milk(296), whippingCream(118), ['Azúcar glas', 38, 'g', true], vanilla(4.9),
      ['Galletas Oreo Original', 55, 'g', true, 'extras']],
    ['Mezcla la leche, la nata, el azúcar glas y la vainilla hasta que se disuelva el azúcar. Mantén las Oreo aparte.'],
    { url: 'https://www.reddit.com/r/ninjacreami/comments/1u9siyj/oreo_creami_perfect_texture/',
      sourceLabel: 'Comunidad r/ninjacreami', keywords: ['cookies and cream', 'galletas y crema'],
      note: 'Versión compartida en r/ninjacreami. Se toma como referencia el peso de 11 g por Oreo Original de Mondelēz. La base coincide con la publicada en Winding Creek Ranch.',
      after: ['Cuando termine ICE CREAM, trocea las Oreo sin pulverizarlas. Ponlas en un hueco en el centro del helado y pulsa MIX-IN.'] }),
  recipe(900020, 'Helado de pistacho tostado', 'scoop', 's-ice', null,
    [milk(237), whippingCream(118), ['Pistachos tostados sin sal y sin cáscara', 92, 'g', true],
      ['Azúcar blanco fino', 66, 'g', true], vanilla(4.9),
      ['Pistachos tostados sin sal y sin cáscara', 31, 'g', true, 'extras', true]],
    ['Tritura los pistachos de la base con la leche, la nata, el azúcar y la vainilla hasta formar una crema fina. Si vas a usar los pistachos opcionales, pícalos aparte.'],
    { url: 'https://www.windingcreekranch.org/ninja-creami-pistachio-ice-cream/',
      sourceLabel: 'Winding Creek Ranch', review: '5/5 · 3 valoraciones en la fuente',
      after: ['Si quieres añadir los pistachos picados, haz un hueco después de ICE CREAM y usa MIX-IN. Si prescindes de ellos y el helado queda desmenuzado, usa RE-SPIN.'] }),
  recipe(900021, 'Helado de nueces pecanas caramelizadas', 'scoop', 's-ice', null,
    [milk(237), whippingCream(118), ['Azúcar moreno', 71, 'g', true], vanilla(4.9),
      ['Nueces pecanas peladas', 54, 'g', true, 'extras'],
      ['Mantequilla', 14, 'g', true, 'extras'], ['Azúcar moreno', 27, 'g', true, 'extras']],
    ['Bate la leche, la nata, el azúcar moreno de la base y la vainilla hasta disolver el azúcar.',
      'En una sartén, funde la mantequilla a fuego medio-bajo y tuesta las pecanas picadas. Añade el azúcar de los extras y remueve mientras se carameliza. Extiende las pecanas sobre papel de horno y deja que se enfríen por completo.'],
    { url: 'https://www.windingcreekranch.org/ninja-creami-butter-pecan-ice-cream/',
      sourceLabel: 'Winding Creek Ranch · probada en Ninja Swirl', keywords: ['butter pecan'],
      after: ['Tras ICE CREAM, pon aproximadamente la mitad de las pecanas caramelizadas en un hueco central y pulsa MIX-IN. Sirve el resto por encima.'] }),
  recipe(900022, 'Helado de tiramisú con mascarpone y café', 'scoop', 's-ice', null,
    [milk(250), whippingCream(90), ['Mascarpone', 60, 'g'], ['Café espresso frío', 50, 'ml'],
      sugar(30), ['Bizcochos de soletilla', 35, 'g', false, 'extras'],
      ['Cacao puro en polvo', 5, 'g', false, 'servir']],
    ['Disuelve el azúcar en el café y deja enfriar. Bate el mascarpone con la leche hasta alisarlo, incorpora la nata y el café y mezcla hasta que no haya grumos.'],
    { url: 'https://glacimio.com/en/recipes/tiramisu-ice-cream?program=ice-cream',
      sourceLabel: 'Glacimio · recetario para Ninja CREAMi',
      after: ['Trocea las soletillas. Después de ICE CREAM, ponlas en un hueco en el centro y pulsa MIX-IN. Tamiza el cacao sobre las bolas al servir.'] }),
  recipe(900023, 'Helado de dulce de leche salado', 'scoop', 's-ice', null,
    [['Dulce de leche', 159, 'g'], ['Sal marina fina', 5, 'g', true], ['Leche semidesnatada', 350, 'ml']],
    ['Remueve el dulce de leche con la sal. Incorpora poco a poco la leche y bate con una varilla hasta que el color quede uniforme.'],
    { url: 'https://www.sharkninja.es/helado-de-dulce-de-leche-salado/REC4525EU.html',
      sourceLabel: 'Ninja Kitchen España · adaptación a la Swirl', keywords: ['caramelo salado'],
      note: 'La sal marina fina se pesa. Su equivalencia depende del tamaño del grano.' }),
  recipe(900024, 'Helado de stracciatella con virutas de chocolate', 'scoop', 's-ice', null,
    [milk(500), ['Azúcar glas', 100, 'g'], vanilla(2.5), ['Maicena', 3.5, 'g', true],
      ['Chocolate negro rallado', 50, 'g', false, 'extras']],
    ['Reserva un poco de leche fría para disolver la maicena. Calienta el resto con el azúcar glas y la vainilla hasta que empiece a hervir.',
      'Incorpora la maicena disuelta y cuece a fuego suave, removiendo hasta que espese. Enfría la base en un baño de hielo antes de llenar la tarrina.'],
    { url: 'https://www.sharkninja.es/helado-de-stracciatella/REC4284EU.html',
      sourceLabel: 'Ninja Kitchen España · adaptación a la Swirl', keywords: ['estracciatela', 'stracciatela'],
      after: ['Cuando termine ICE CREAM, abre un hueco central y añade las virutas finas de chocolate. Procesa una vez con MIX-IN.'] }),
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
