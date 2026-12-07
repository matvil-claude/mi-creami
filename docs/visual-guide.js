const controls = [
  ['power', '⏻', 'Encendido', 'Enciende o apaga la máquina. Si hay un programa activo, este botón lo cancela.'],
  ['install', 'INSTALL', 'Montaje incompleto', 'Es un indicador. Si parpadea, revisa el recipiente exterior. Si queda fijo, revisa que el batidor esté encajado.'],
  ['ready', 'READY', 'Lista para usar', 'Es un indicador. Se ilumina cuando el recipiente exterior y el batidor están montados correctamente.'],
  ['soft', 'SOFT SERVE', 'Helado cremoso', 'Elige este modo si la receta está pensada para salir en espiral por el dispensador. Después pulsa el programa de la receta.'],
  ['scoop', 'SCOOP', 'Helado de bola', 'Elige este modo para preparaciones que se sirven con cuchara, o para el programa de batido. Después pulsa el programa de la receta.'],
  ['ice', 'ICE CREAM', 'Helado clásico', 'Para bases de helado tradicionales. El resultado depende del modo elegido, SOFT SERVE o SCOOP.'],
  ['fit', 'CREAMiFIT', 'Helado proteico', 'Para bases formuladas con más proteína. Se puede seleccionar en SOFT SERVE y SCOOP.'],
  ['lite', 'LITE ICE CREAM', 'Helado ligero', 'Para recetas formuladas con menos grasa, menos azúcar o edulcorantes. El modo elegido determina si sale cremoso o para servir en bolas.'],
  ['yogurt', 'FROZEN YOGHURT', 'Yogur helado', 'Para bases de yogur helado. Sigue la ficha de la receta y las indicaciones del manual sobre el yogur entero azucarado.'],
  ['fruit', 'FRUITI', 'Helado cremoso de fruta', 'Transforma una base de fruta en un helado cremoso para el dispensador. Elige SOFT SERVE primero.'],
  ['milkshake', 'MILKSHAKE', 'Batido', 'Mezcla helado con leche y los ingredientes de la receta. Elige SCOOP. No necesita congelar otra mezcla 24 horas cuando ya partes de helado.'],
  ['sorbet', 'SORBET', 'Sorbete', 'Para sorbetes de fruta que se sirven con cuchara. Elige SCOOP primero.'],
  ['soft-gelato', 'SOFT SERVE GELATO', 'Gelato cremoso', 'Para bases cocinadas de gelato que se sirven por el dispensador. Elige SOFT SERVE.'],
  ['gelato', 'GELATO', 'Gelato de bola', 'Para bases cocinadas de gelato que se sirven con cuchara. Elige SCOOP.'],
  ['display', 'MINUTES', 'Minutos restantes', 'La pantalla muestra la cuenta atrás del programa activo.'],
  ['retract', 'RETRACT', 'Retraer el émbolo', 'Recoge el émbolo del dispensador si queda helado y quieres retirar la tarrina.'],
  ['mix', '+ MIX-IN', 'Incorporar extras', 'Para añadir trocitos de galleta o chocolate a una base ya procesada de bola. Los trozos pueden atascar la boquilla del dispensador.'],
  ['respin', 'RE-SPIN', 'Volver a procesar', 'Suaviza una base que ha quedado desmenuzada tras su primer ciclo. Evita usarlo antes de MIX-IN.'],
  ['release-bowl', 'LIBERACIÓN DEL RECIPIENTE', 'Bajar el recipiente exterior', 'Mantén pulsado el botón del lateral izquierdo del cuerpo del motor y gira el asa hacia el centro cuando termine el programa.'],
  ['release-swirl', 'RELEASE', 'Soltar la tarrina del dispensador', 'Con el émbolo retraído, mantén pulsado RELEASE mientras giras la tarrina para soltarla del lateral.'],
  ['handle', 'MANGO DEL DISPENSADOR', 'Servir el helado', 'Instala la tarrina en el lateral y gira la base a SWIRL para abrir la boquilla. Tira del mango hacia ti. Cuanto más tires, más rápido sale. Suéltalo para parar.']
];

const controlById = new Map(controls.map(control => [control[0], control]));
const controlButton = (id) => {
  const [, panelLabel, spanish] = controlById.get(id);
  return `<button type="button" class="machine-key" data-machine-key="${id}" aria-pressed="${id === 'soft'}"
    aria-label="${id === 'display' ? '5 ' : ''}${panelLabel}, ${spanish}">${id === 'display' ? '<strong>5</strong>' : ''}<span>${panelLabel}</span></button>`;
};
function controlCard([id, panelLabel, spanish, description]) {
  return `<article class="control-card" data-control-card="${id}">
    <h3><span>${panelLabel}</span><span class="control-arrow" aria-hidden="true">→</span>${spanish}</h3>
    <p>${description}</p></article>`;
}

export const panelGuide = `
  <section class="panel visual-guide"><h2>Panel de mandos</h2>
    <p>Toca el nombre que ves en tu máquina. La flecha te lleva a la traducción y te explica cuándo usarlo.</p>
    <div class="machine-panel" role="group" aria-label="Esquema de los mandos de la Ninja NC701EU">
      <div class="machine-row indicators">${['power', 'install', 'ready'].map(controlButton).join('')}</div>
      <div class="machine-row modes">${['soft', 'scoop'].map(controlButton).join('')}</div>
      <div class="machine-grid">
        ${['ice', 'fit', 'lite', 'yogurt', 'display', 'milkshake', 'fruit', 'sorbet', 'soft-gelato', 'gelato'].map(controlButton).join('')}
      </div>
      <div class="machine-row machine-actions">${['retract', 'mix', 'respin'].map(controlButton).join('')}</div>
    </div>
    <div class="machine-side"><h3>Mandos laterales</h3><div class="machine-row">
      ${['release-bowl', 'release-swirl', 'handle'].map(controlButton).join('')}</div></div>
    <div class="control-selected" id="control-selected" aria-live="polite">${controlCard(controlById.get('soft'))}</div>
    <details class="all-controls"><summary>Ver la traducción de todos los mandos</summary>
      <div class="control-glossary">${controls.map(controlCard).join('')}</div>
    </details>
  </section>`;

export function selectMachineKey(button) {
  const control = controlById.get(button.dataset.machineKey);
  const target = document.querySelector('#control-selected');
  if (!control || !target) return;
  document.querySelectorAll('[data-machine-key]').forEach(key =>
    key.setAttribute('aria-pressed', String(key === button)));
  target.innerHTML = controlCard(control);
  const box = target.getBoundingClientRect();
  if (box.bottom > window.innerHeight - 80 || box.top < 0) {
    target.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
}

const drawings = {
  plug: `<path d="M259 110h37v132h-37zM274 147h8m-8 43h8M196 151h39v51h-39l-25-14v-23zM235 163h13m-13 25h13M172 176c-66 0-58 45-102 45"/>
    <path d="M191 101h-59m0 0 16-14m-16 14 16 14" class="draw-arrow"/>`,
  bowl: `<ellipse cx="176" cy="170" rx="70" ry="15"/><path d="M106 170l15 66q55 26 110 0l15-66M247 178h25q13 0 13 14v20h-45"/>
    <ellipse cx="176" cy="95" rx="72" ry="12"/><path d="M106 95v11q70 23 140 0V95m-72 26v28m-19-3 19 9 23-10"/>
    <path d="M272 107h35m-16 0-10-10m10 10-10 10" class="draw-arrow"/>`,
  nozzle: `<path d="M121 83h114v40q-57 18-114 0zM159 123v57m37-57v57m-44 0h51v15q-25 16-51 0zM123 222h110l-15 33h-80z"/>
    <path d="M254 155h39v55m0 0-11-13m11 13 11-13M94 172H61m16 0 10-10m-10 10 10 10" class="draw-arrow"/>`,
  rack: `<path d="M78 83h201v157H78zM78 113h201m-182-15h14m14 0h14M96 204h164m-151 0 13 18m13-18 13 18m15-18 13 18m14-18 13 18m14-18 13 18m10-18 13 18M113 159h59l-11 38h-36zM188 184h53v13h-53z"/>
    <path d="M108 145h145" class="draw-arrow"/>`,
  wipe: `<path d="M122 229V79h114v150h-27v-87h-60v87zM121 229H97m139 0h23m-95-121h30m-20 36v22"/>
    <path d="M161 175l17 30 55-18-19-31zM233 182l28-11"/>
    <path d="M102 154v41m0 0-10-10m10 10 10-10" class="draw-arrow"/>`,
  dispense: `<path d="M89 242V87h154v35h-53v89h-63v31zM243 102h25v35M185 123l-12-14m4 39h-29m14-2v28m-14-14 14 14 14-14M151 209l16 30 16-30z"/>
    <path d="M247 159q25 12 25 43m0 0-10-12m10 12 11-12" class="draw-arrow"/>`
};

const picture = (name) =>
  `<svg class="machine-drawing" viewBox="0 45 360 225" aria-hidden="true" focusable="false">
    <rect x="3" y="48" width="354" height="219" rx="22" class="draw-back"/><g>${drawings[name]}</g></svg>`;

const instruction = ([name, title, description]) => `<article class="machine-step">${picture(name)}<div>
  <h3>${title}</h3><p>${description}</p></div></article>`;

export const setupDrawings = `<div class="machine-steps">${[
  ['bowl', 'Encaja la tapa con el batidor', 'La tarrina va dentro del recipiente exterior. El batidor se sujeta en la tapa con su pestillo blanco.'],
  ['dispense', 'Sirve desde el lateral', 'Usa la tapa dispensadora blanca. Gira a SWIRL. Con el vaso o cucurucho debajo, tira del mango hacia ti.']
].map(instruction).join('')}</div>`;

export const cleaningGuide = `<section class="panel visual-guide"><h2>Limpieza paso a paso</h2>
  <div class="machine-steps">${[
    ['plug', 'Apaga y desenchufa', 'Hazlo antes de desmontar o limpiar. El cuerpo con motor se limpia con un paño.'],
    ['bowl', 'Separa el batidor y la junta', 'Enjuaga la tapa exterior, pulsa el pestillo y retira el batidor con cuidado. Quita la junta gris de la tapa para lavarla. Deja escurrir la tapa con el lado de la palanca hacia abajo.'],
    ['nozzle', 'Desmonta el dispensador', 'Retira el émbolo de la tapa dispensadora y desmonta la boquilla de la tarrina. Deja correr agua tibia por la palanca y los agujeros de drenaje de la tapa.'],
    ['rack', 'Lava las piezas desmontadas', 'Puedes lavarlas con agua tibia jabonosa o en la bandeja superior del lavavajillas. Si lavas a mano, usa un cepillo con mango para el batidor. Aclara y deja secar al aire.'],
    ['wipe', 'Limpia el cuerpo y el eje', 'Pasa un paño limpio y húmedo por la zona del dispensador y por el eje que queda bajo el panel. Evita estropajos, chorros de agua y sumergir el motor.']
  ].map(instruction).join('')}</div></section>`;
