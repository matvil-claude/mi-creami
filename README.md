# Mi CREAMi

Recetario independiente en castellano para la Ninja CREAMi Scoop & Swirl NC701EU. La PWA pública se aloja en Sites. El código y las pruebas se mantienen en este repositorio independiente de GitHub. Los datos personales se guardan en IndexedDB, en el dispositivo.

## Instalar en iPhone

1. Abre [Mi CREAMi](https://mi-creami-matvil.dusky-charm-9999.chatgpt.site/) en Safari.
2. Pulsa **Compartir → Añadir a pantalla de inicio**. Si no ves Compartir, abre el menú de página de Safari.
3. Si ves **Abrir como app web**, actívalo y pulsa **Añadir**.
4. Abre el nuevo icono con conexión. En **Ajustes e instalación**, comprueba que diga **Disponible sin conexión**.

Para mover tus datos entre dispositivos, exporta la copia JSON desde Ajustes y restáurala después de abrir la aplicación instalada en el otro dispositivo. Para avisos de congelación con la app cerrada, importa el archivo de Calendario y verifica que el aviso se haya añadido.

## Recetas completas y despensa

En **Explorar** se muestran 62 fichas listas para cocinar, con recetas de Ninja y de fuentes independientes, con el programa de la NC701EU, pasos, ingredientes en gramos o mililitros (y unidades para piezas), fotografías ilustrativas y cantidades para una o dos tarrinas. Las fichas y fotos se guardan para consultarlas sin conexión. Cada una de las 115 entradas de catálogo tiene una imagen generada distinta y las recetas SOFT SERVE muestran la presentación en espiral. La **Despensa** busca ingredientes a medida que escribes, indica qué recetas coinciden por completo y muestra qué ingredientes faltan en las demás. El cálculo incluye recetas propias y fichas con lista completa. En **Congelar** están el temporizador y el acceso opcional al conversor para recetas externas. La copia de seguridad conserva tu selección de ingredientes.

Las fichas parten de datos y métodos comprobados en la [guía oficial británica para Ninja Swirl](https://support.ninjakitchen.co.uk/hc/en-gb/article_attachments/21339790887324), Ninja Test Kitchen o la [receta de vainilla de Margin Making Mom](https://marginmakingmom.com/ninja-creami-swirl-vanilla-soft-serve/) (5/5, tres votos en la fuente). Las valoraciones de lectores se distinguen de la procedencia oficial. Los pesos de cucharadas de ingredientes secos son aproximados y se señalan en la lista. Las imágenes nuevas se identifican como presentaciones ilustrativas generadas para Mi CREAMi. Las fotografías de Wikimedia Commons conservadas en los datos incluyen su procedencia y licencia. La guía incluye un panel interactivo y esquemas originales del montaje, dispensado y cinco pasos de limpieza, verificados con el manual español. Las conversiones a gramos de ingredientes medidos por volumen se basan en tablas por ingrediente, como [King Arthur Baking](https://www.kingarthurbaking.com/learn/ingredient-weight-chart) y [USDA FoodData Central](https://fdc.nal.usda.gov/).

## Catálogo y fuentes

- El índice inicial reúne 91 fichas distintas observadas al recorrer las seis páginas de resultados de [SharkNinja](https://www.sharkninja.com/discover/recipes/ninja-swirl-by-creami-recipes). Hubo dos resultados repetidos al paginar, con el mismo identificador y enlace. Las fichas del catálogo que ya están adaptadas aparecen en **Ninja completas**, con sus cantidades métricas y los pasos redactados para la NC701EU. Las demás aparecen en **Referencias** con acceso al original. Conservan identificador, favoritos y valoraciones. Safari puede traducir el original cuando ofrece esa opción.
- La revisión de programas usa el [manual español de la NC701EU](https://support.sharkninja.es/es/article/Serie-NC701EU-Heladera-Ninja-CREAMi-Swirl-Gu%C3%ADa-del-usuario) y la [ficha española de la máquina](https://www.sharkninja.es/ninja-creami-scoop-swirl-12-funciones-2-tarrinas-grisnegro/NC701EU.html). El equivalente europeo de FRUIT WHIP es FRUITI. Las fichas que requieren FROZEN CUSTARD indican la diferencia y remiten a fichas de gelato compatibles.
- Las [condiciones de SharkNinja](https://www.sharkninja.com/terms-and-conditions.html) impiden republicar o traducir el contenido sin permiso. El enlace al catálogo oficial da acceso a sus novedades. Las actualizaciones del índice se verifican y publican desde este repositorio.
- Las fichas publicadas ajustan sus proporciones a un máximo estimado de 460 ml de base por tarrina. El cálculo usa factores por ingrediente y excluye lo que se incorpora después del primer ciclo. Mide la base final en la tarrina cuando la espuma haya bajado. Para las recetas propias, la calculadora utiliza el volumen medido de la mezcla y comprueba el límite nominal de 480 ml por tarrina. La referencia de llenado es la marca física MAX FILL. Las equivalencias usan medidas de EE. UU. según [NIST SP 811](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9). Pasar de volumen a peso requiere conocer la densidad del ingrediente.

## Verificación

Las pruebas de lógica cubren unidades, cantidades, catálogo, copias, temporizador e iconos. En Chromium y WebKit para macOS, con perfil táctil de iPhone, se probó la creación y edición del recetario, la búsqueda y los filtros, el guardado de favoritos y valoraciones, la restauración, el acceso sin red después de cerrar la ventana y la actualización de la caché. Se comprobó el manifiesto con Chromium, la anchura de 320 px en WebKit y las escrituras simultáneas. También se aplicó axe-core a siete pantallas y se revisaron las incidencias automáticas. La instalación mediante el menú de iOS requiere un dispositivo o simulador con Safari.

La descripción de las imágenes y sus instrucciones de generación está en [IMAGENES.md](IMAGENES.md).

## Desarrollo

El sitio está en `docs/`. Sirve esa carpeta con un servidor HTTP local. No hay dependencias de ejecución, cuentas de la app ni servidor de datos.

```sh
npm ci
npx playwright install webkit chromium
npm test
npm run test:navegador
```

Después de editar el catálogo o cualquier recurso publicado, ejecuta `npm run preparar` para regenerar el identificador de la caché, prueba y sube los cambios a `main`. Para actualizar la URL pública, publica el contenido de `docs/` como salida estática `dist/` en el mismo proyecto de Sites. El service worker ofrece la nueva versión en la aplicación. La prueba de navegador ejecuta un servidor aislado, y también admite verificar un sitio publicado usando `MI_CREAMI_URL`.

El flujo de GitHub Pages queda configurado como alternativa. GitHub Actions falló al iniciar el primer despliegue.
