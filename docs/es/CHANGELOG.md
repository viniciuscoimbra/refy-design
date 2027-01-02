# Changelog

[English](../../CHANGELOG.md) · [Português](../pt-BR/CHANGELOG.md)

Todos los cambios relevantes de Refy quedan registrados aquí. El formato sigue [Keep a Changelog 1.1](https://keepachangelog.com/es-ES/1.1.0/) y Refy sigue el [Versionado Semántico](https://semver.org/lang/es/). Cada versión agrupa los cambios en Añadido, Cambiado, Obsoleto, Eliminado, Corregido y Seguridad. El original en inglés es la referencia.

## [1.61.0] - 2027-01-02

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.28.0.

### Añadido

- `ChipGroup`: la prop nueva `scroll` pone los chips en una sola línea que se desplaza de lado, para filtros o categorías en la misma página. La fila reserva espacio para el área táctil de 44px y el anillo de foco, así que en el móvil ya no se desplaza 7px hacia arriba y hacia abajo bajo el dedo, como una fila armada a mano con `overflow-x: auto`. Las flechas traen el chip elegido a la vista, y con ratón queda una barra de desplazamiento fina. Sin `scroll`, nada cambia.

## [1.60.0] - 2027-01-02

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.28.0.

### Corregido

- Tema Glass (`"material": "glass"`): una caja con desplazamiento ya no se desplaza más allá de su contenido por el vidrio que tiene dentro. Cada pieza de vidrio dibuja en un lienzo más grande que ella (sombra, borde, el abultamiento al tocar), y ese lienzo contaba en el tamaño de desplazamiento de la caja que la rodea. En el móvil, una fila de chips con `overflow-x: auto` se desplazaba 28px hacia arriba y hacia abajo, y el cajón de navegación del sitio se desplazaba 13px de lado. Ahora el lienzo se detiene al final de lo que contiene la caja; no se corta nada de lo que se veía, y el vidrio queda igual.

## [1.59.0] - 2027-01-02

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.28.0.

### Corregido

- `Hero`: la línea de `top` pasa a tener 12px debajo (`--hero-top-gap`). En un tema sin `--hero-title-margin`, quedaba 4px sobre el título y tocaba un título grande. Un tema que ya separa el título con `--hero-title-margin` suma los 12px a ese espacio: declara `--hero-top-gap: 0` para mantener el espacio anterior, como hacen los temas incluidos que separan el título (Cobalt, Fluido, Terracotta y el tema del sitio de Refy).
- `PlanCard`: ganchos nuevos para el nombre (`--plan-card-name-size`, `--plan-card-name-weight`, `--plan-card-name-tracking`), el precio (`--plan-card-price-font`, `--plan-card-price-size`, `--plan-card-price-weight`, `--plan-card-price-tracking`), la nota del precio (`--plan-card-price-note-font`, `--plan-card-price-note-color`) y el espacio superior de la tarjeta (`--plan-card-padding-block-start`, que la portada sigue). Un tema con fuente condensada ya no necesita un selector en clases internas, y un nombre grande mantiene la distancia de la etiqueta. Sin los ganchos, nada cambia.

## [1.58.0] - 2027-01-01

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.28.0.

### Cambiado

- El texto del paquete, del kit de IA, de las descripciones de las herramientas del MCP y de la documentación escribe Refy con R mayúscula, como ya lo hace el sitio. El nombre del paquete, los comandos (`refy check`, `refy audit`), las herramientas (`refy_search`), los recursos `refy://` y el tema `refy` siguen en minúscula.

## [1.57.0] - 2027-01-01

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.28.0.

### Corregido

- `Hero`: without a theme hook, the lead sat 4px under the title and ran edge to edge. It now has 16px above, a 60ch measure (`--hero-lead-max-width`; `none` restores the old line), follows the hero alignment and avoids a lone last word. The hero's default padding without a theme hook goes from 24px to 48px. Hero actions follow `--hero-align` when the theme leaves out `--hero-actions-justify`; before, a start-aligned hero kept its buttons centered.
- `refy check` warns when a top-level `Section width="wide"` with a `SectionHeader` sits under a `SiteHeader` (`page-width-wide-title`): wide is wider than the header, so the title leaves the header's line. It also warns when a Hero without media sits over Sections with a SectionHeader and the theme does not set `--hero-align` (`page-hero-axis`): the top reads on two axes; declare `--hero-align: start`.
- `AccessibilityPanel`: the saturation options now share the width like the text size options. At 390px the right segment ran 3px past the edge and the page scrolled sideways.

## [1.56.0] - 2027-01-01

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.28.0.

### Añadido

- Plantillas de inmuebles, el paso que cierra el trato: Comparar inmuebles (`compare-homes-01`), departamentos guardados lado a lado con el costo del mes, el espacio y el edificio, lo mejor de cada fila marcado, solo las diferencias en un interruptor y un inmueble que sale con deshacer; Oferta de alquiler (`rent-offer-01`), quién va a vivir, el alquiler propuesto con el total del mes al lado, la fecha de mudanza, lo que pides en el inmueble y una nota, y después el resumen de lo que ve el dueño; y Ofertas recibidas (`offer-review-01`), la lista del dueño con aceptar, responder con otro valor o rechazar con motivo, donde aceptar una pone las otras en espera.

## [1.55.0] - 2027-01-01

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.28.0.

### Corregido

- `refy_audit`: un token de Refy publicado en `tokens.css` fuera de los de fundación (los colores de datos `--chart-*`, `--shadow-1`, `--shadow-2`) pasa a contar como token de Refy. Hasta la 1.54.0, el sitio que pintaba un gráfico con `var(--chart-primary)` perdía puntos de tokens, porque la auditoría veía el color con que se define el token. El contrato de tokens sigue medido solo por los tokens de fundación.

## [1.54.0] - 2027-01-01

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.28.0.

### Corregido

- `refy_translate`: una sección con precios en moneda y sin señal de plan (un período como /mes, una acción de elegir o suscribirse, un nombre de plan) ya no sale como planes de precio con PlanCard; un valor corto en moneda o % sale como Stat. Una tabla cuyas celdas son campos de formulario sale como entrada de datos con DataGrid y conserva los campos de fuera, en lugar de comparación de planes, y una región armada por script (tbody vacío, template, botón de agregar fila) recibe la nota de pasar el html después de la carga.
- `refy_search` en portugués y español: cita, cotización, variación porcentual, menú desplegable, número destacado y referencia bibliográfica encuentran Citation, Stat y Select; "fonte" o "fuente" sola es el origen del dato, y el sentido tipográfico viene por expresión, como "fuente para dislexia". Tabla comparativa pone ComparisonTable antes de Table. Una prueba nueva revisa 25 pares: la familia que la consulta en inglés encuentra en el top 3 aparece en el top 3 en portugués y español.
- `refy_search`: salieron cuatro claves repetidas del glosario de la búsqueda (configuracoes, rodape, cabecalho, encabezado); solo valía la última, así que la búsqueda responde igual. Una prueba reprueba cualquier clave repetida.

## [1.53.0] - 2027-01-01

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.28.0.

### Corregido

- Plantillas: recuperar la contraseña dice en cada paso qué hacer, acepta cualquier código de seis dígitos y deja ilegible la foto difuminada del fondo; el panel del entrenamiento mantiene el contraste en modo oscuro, deja terminar antes del primer kilómetro y dice que la carrera no cuenta; la página del proyecto responde qué falta, muestra la actividad reciente y deja sitio al panel de la conversación en el ordenador; la playlist lee cada fila por su propio texto y mantiene el título del reproductor en una línea; las metas de salud devuelven el foco a la meta después de cambiarla; las notificaciones abren cada aviso en un panel, dicen a quién va el botón de seguir y avisan cuando todas están leídas.

## [1.52.0] - 2026-12-31

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.28.0.

### Añadido

- `refy_audit`, en los servidores MCP local y remoto, y `refy audit`, en el CLI, ponen nota a cuánto sigue Refy un sitio o proyecto según los criterios publicados: uso de tokens de color, fuente, radio y sombra, familias de Refy frente a controles crudos (en la carpeta del proyecto) y comprobaciones estáticas de accesibilidad. En una carpeta, una hoja, un bloque `<style>` o una regla igual cuenta una vez, y la salida de build, el código de terceros y las páginas generadas quedan fuera, listadas con el motivo (`--exclude` e `--include-generated` lo ajustan). Cada criterio trae los conformes y el total. Lo que no se puede medir sale como no medido, y un sitio sin el contrato de tokens de Refy queda sin nota. Los pesos y umbrales están en `tools/refy-agent/audit-criteria.json` y en la página Auditoría de conformidad de las Docs, que también muestra el sello de cada informe guardado en el repositorio. Propuesto por iosbilario ([#23](https://github.com/viniciuscoimbra/refy-design/issues/23)).
- El sitemap lista la imagen para compartir de cada página, y Google Imágenes puede encontrarla. Hasta 1.51.0, las imágenes solo estaban en las etiquetas para compartir, que la búsqueda de imágenes no lee.

### Cambiado

- Hecho con Refy, en las Docs, lista los sitios públicos que acreditan Refy, a partir de `site/showcase.json`, con la nota de la auditoría de cada uno cuando el repositorio tiene su informe. Observatório de Taxas es el primer sitio después de refy.design ([#23](https://github.com/viniciuscoimbra/refy-design/issues/23)).

## [1.51.0] - 2026-12-31

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.28.0.

### Añadido

- La página Compatibilidad de la documentación y la home muestran el nivel de compatibilidad de Refy con ChatGPT (Codex): Alta, Media o Baja. La ficha de cada componente muestra el nivel de cada modelo medido en él.

## [1.50.0] - 2026-12-31

Mobile: `@refy-design/mobile` pasa a 1.28.0, con `gap` numérico y `justify="between"` en `Stack`, `layout="grid"` en `KeyValueList`, `description` en `PageHeader`, y `block`, `rules` en texto y `onValueChange` en `PasswordInput`.

### Añadido

- `PasswordInput` acepta `onValueChange`, el nombre que Input, Select y Switch usan para el valor, y `Stack` acepta `justify="between"` como otro nombre de `"space-between"`. En las pruebas de IA de `Stack`, Haiku escribió los dos.
- `PasswordInput` acepta `block`, como Input, y textos sueltos en `rules`: el texto aparece como requisito sin la marca de cumplido, porque solo una regla con `test` puede comprobarse. En las pruebas de IA de `Stack`, Haiku pasó los dos al campo de contraseña y las pantallas no compilaban.
- `Stack` acepta en `gap` el número del paso de la escala de espacio del tema: `gap={4}` es `--space-4`, lo mismo que `"md"`. En las pruebas de IA, Haiku escribió `gap={4}` en todas las pantallas de una sesión, que no compilaban.
- `KeyValueList` acepta `layout="grid"` como otro nombre de `"columns"`, y `PageHeader` acepta `description` como otro nombre de `lead`. En las pruebas de IA, Haiku usó los dos nombres y las pantallas no compilaban.

### Corregido

- `Table`: la documentación suma un ejemplo de página entera, con el título y la acción en `PageHeader` y la página en `Stack as="main"`, y una línea de uso que dice que el título de la página nunca va en un `h1` suelto encima de la tabla. En la prueba de IA a ciegas en Codex, 6 de las 9 pantallas en 1.46.0 pusieron un `h1` suelto encima de la tabla (3 de 9); solo con el ejemplo, 6 de 9; con la línea de uso también, 9 de 9 en el paquete local, también después de que el ejemplo pasó a un tema fuera de los pedidos de la prueba.
- `ReferenceRange`: en una lista de mediciones, la documentación ahora dice que se ponga un `ReferenceRange` por medición y deja `referenceStatus` para una columna dentro de una `Table`; suma el ejemplo "Lista de mediciones". En la prueba de IA a ciegas en Codex, las tres pantallas de lista en 1.46.0 usaron `referenceStatus` con un Badge y ningún `ReferenceRange` (6 de 9); con el arreglo, 9 de 9 en el paquete local.
- `Checkbox`: una línea de uso dice que el título de la página va en `PageHeader`. En Codex, solo con el ejemplo de pantalla entera, una sesión de tres todavía escribió un `h1` suelto (6 de 9, como en 1.46.0); con la línea también, una ronda nueva a ciegas hizo 9 de 9.
- `VideoCall` hizo 9 de 9 en una ronda nueva a ciegas en Codex con la regla de la foto de arriba (0 de 9 en 1.46.0). `Avatar` y `FloatingPanel` pasaron de 7 y 8 de 9 a 9 de 9 en la misma ronda sin cambios en su documentación, lo que puede ser variación entre rondas.

## [1.49.0] - 2026-12-31

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.27.0.

### Añadido

- `Stack` acepta `as="main"` y `as="article"`, para que el contenedor de una página entera sea su `main` sin una etiqueta suelta alrededor. En la prueba de IA de `Checkbox`, una sesión envolvió la página en `<Stack as="main">`, que no compilaba.

### Corregido

- `Avatar` y `Checkbox` siguen Estables, ahora con una ronda a ciegas: en una ronda a ciegas en Sonnet con los arreglos de arriba, los dos hicieron 9 de 9 pantallas usando la familia. Avatar recibió pedidos nuevos, escritos desde la necesidad, porque en la ronda anterior los pedidos de comentario y de encabezado se resolvieron con CommentThread y UserMenu, que ya dibujan el Avatar.
- `Checkbox`: la documentación suma un ejemplo de una pantalla pequeña entera, con el título en `PageHeader` y, en una página real, el contenedor en `Stack as="main"`. Sus ocho ejemplos mostraban solo el campo, y en las pruebas de IA cada fallo, en los tres modelos, vino de la sesión que armó la página alrededor: un título en un `h1` suelto o en texto con estilo, o un contenedor que no compilaba.
- `VideoCall`: la documentación dice que no se pase una foto ni un `img` en `video` hasta que el SDK de la llamada entregue la imagen; sin `video`, el recuadro muestra el Avatar. En la prueba de IA, Codex llenó todos los recuadros con una foto.

## [1.48.0] - 2026-12-31

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.27.0.

### Cambiado

- Cada página de refy.design tiene su propia imagen para compartir, hecha de la pantalla real al construir el sitio: la página de tema muestra el tema vistiendo una pantalla y nombra su archivo, la de componente muestra el componente como aparece en su ficha, la de plantilla muestra la pantalla, y la home y las páginas de IA muestran a un agente que pide una pantalla y las herramientas de Refy que llama. Hasta 1.47.0, las páginas compartían una sola imagen.
- Las páginas de tema tienen título y descripción nuevos para búsqueda y para compartir: el nombre del tema, su segmento y lo que cambia un archivo, en español, inglés y portugués.

### Corregido

- En refy.design con ancho de celular, el menú abre desplazado hasta el componente de la página abierta aunque la lista de la sección, que queda encima, llegue después. En un celular lento, el componente quedaba fuera de la pantalla.

## [1.47.0] - 2026-12-30

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.27.0.

### Añadido

- `Breadcrumb` acepta `fit="wrap"`: cuando la ruta no cabe en el ancho, salta de línea y todos los niveles quedan a la vista y clicables, en vez de que los del medio pasen al menú "…". refy.design lo usa en cada ruta, y en el móvil la industria de una plantilla y Colecciones siguen en pantalla.
- Los ítems del `Menu` aceptan `href`: el ítem se vuelve enlace (`<a role="menuitem">`), se abre en otra pestaña y muestra la dirección; con `onSelect` también, el clic simple llama a `onSelect` y la página se queda. Los niveles ocultos del `Breadcrumb` lo usan.
- Los grupos del `SettingsSubnav` aceptan `href`: el título del grupo se vuelve enlace a la página del propio grupo y queda marcado en ella. En la barra lateral de componentes de refy.design, el título Colecciones lleva a la página de colecciones.

### Corregido

- `Breadcrumb`: el botón "…" mide 24 × 24 px (medía 22, por debajo de los 24 px de WCAG 2.2, criterio 2.5.8), su menú se llama "Niveles ocultos de la ruta" en vez de "Acciones", y cada nivel oculto es un enlace con su dirección.
- `Breadcrumb`: cuando una fuente termina de cargar y la ruta se mide de nuevo, el foco en "…" o en un nivel sigue ahí. Antes caía en el cuerpo de la página, y quien usa teclado o lector de pantalla perdía su lugar.
- El `Combobox` abierto desde el inicio (`defaultOpen`) ya no desplaza la página hasta él: la opción activa entra en vista desplazando solo la lista, y lo mismo vale para el `Multiselect` cuando las flechas recorren las opciones. En refy.design, las páginas de colección se abrían desplazadas hasta la demostración del campo de país (unos 11.000 px en un móvil de 390 px), con el título y la ruta fuera de la pantalla.

## [1.46.0] - 2026-12-30

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.27.0.

### Añadido

- Plantillas de medios: Inicio con filas (`streaming-home-01`), el destacado sobre la foto con ver y mi lista, el filtro por tipo, seguir viendo en cuadros anchos con la barra de lo visto, y pósters en tendencia y en mi lista; Título con episodios (`title-01`), reanudar donde te quedaste, la elección de temporada y cada episodio con su duración y cuánto se vio; Reproductor de video (`player-01`), el video y la lista de lo que sigue, que cambia el video y avanza la cola; y Quién está mirando (`profiles-01`), cada perfil un botón con el nombre, insignia infantil, agregar perfil y el modo de administrar. Abren en oscuro, como las apps.
- Plantilla de delivery: Inicio del delivery (`delivery-home-01`), la dirección de entrega, la búsqueda, seis categorías con foto, filtros rápidos que se suman y las tiendas cercanas con nota, tiempo y costo de envío; la tienda cerrada sigue en la lista, atenuada, con la hora en que abre, y el resultado vacío limpia todo de una vez.
- Plantilla de social: Historias (`stories-01`), las fotos de una persona en un cuadro 9:16, una barra por historia que se llena en cinco segundos, tocar a la izquierda vuelve y a la derecha avanza, pausar, dar me gusta y responder; escribir pausa la historia, y después de la última una tarjeta ofrece verlas de nuevo.
- Plantilla de fitness: Clasificación del desafío (`challenge-01`), seis personas en un mes de 100 km, los tres primeros en el podio y el resto en una lista con tu fila marcada, distancia o días activos para ordenar, tu progreso con cuánto falta por día y el aplauso confirmado junto a la lista.

### Cambiado

- `npm run check:theme-vars` falla cuando un componente, bloque o tema pide una variable CSS, sin valor de respaldo, que ningún tema, token o código define. `npm run check:template-quality` abre cada plantilla en 320, 390 y 1440 px y lista lo que una persona vería como error: margen del móvil fuera del valor del tema, texto sobre foto por debajo de 4,5:1 (título por debajo de 3:1) en su peor píxel, tarjetas de una fila con foto o precio desalineados, una fuente que no es la del tema, desplazamiento lateral y primera pantalla vacía.
- `MediaRail` acepta `--media-rail-aspect` para la forma de cada cuadro, y una fila puede mostrar cuadros anchos en lugar de cuadrados.

### Corregido

- `Calendar` mantiene el foco del teclado en un día. PageUp y PageDown llevan el día activo un mes, al último día cuando el mes es más corto; antes solo cambiaban el mes y el foco salía del calendario. Ninguna tecla ni flecha de mes pasa de `min` o `max`: un mes con todos los días fuera del límite dejaba la cuadrícula sin día para enfocar. En el límite, la flecha de mes se ve desactivada.
- Con el dedo, `Chip`, `Tabs`, `Button` con `variant="link"` y las flechas de mes del `Calendar` responden en un área de al menos 44 px de alto; el chip, el enlace y las flechas mantienen su aspecto, y cada pestaña crece a 44 px; los chips de un `ChipGroup` que pasan a otra línea tienen 14 px entre líneas, y las flechas juntas, 14 px entre ellas.
- `Calendar` con `numberOfMonths={2}` muestra solo los días de cada mes, y el primer mes ya no repite el comienzo del siguiente; la noche desactivada por `isDateDisabled` mantiene un color legible con el tachado.
- Las leyendas de `ImageGallery` tienen al menos 13 px.
- Plantillas: la bandeja de atención y la pantalla de prioridades ya no se desplazan hacia el lado en 320 px con un tema de letra más ancha o en español; la insignia de no leídos baja bajo el título en vez de ensanchar la página.
- `Table` ya no crea una parada de Tab en el área de desplazamiento cuando la tabla cabe o está oculta (las tablas solo para lector de pantalla eran una parada en blanco).
- `NumberInput` en tamaño `sm` agranda los botones de paso a 44 px de ancho y el campo a 36 px de alto en pantallas táctiles.
- `IntentComposer` da al grupo el nombre del `label` cuando hay uno, y en el teléfono los ejemplos pasan a otra línea sobre el botón en vez de desplazarse cortados.
- Plantillas: el plato del menú, la ficha del cliente y la ruta de visitas mantienen pies y botones dentro de la pantalla en 320 px con cualquier tema; la ruta marca la visita, pasa a la siguiente parada y lo dice al lector de pantalla; el plato muestra precios en su propia moneda; la pantalla de prioridades dice con palabras cuánto se pasó el trimestre y abre el detalle justo debajo de la matriz en el teléfono; la bandeja ya no muestra una conversación como abierta cuando solo la lista está en pantalla.
- Plantillas: la ficha del cliente sigue el margen de la página en el móvil; los precios de la tienda, el menú y la búsqueda de productos se alinean en la fila, y cada tarjeta de producto dice cuánto cuesta el envío; un producto agotado ofrece Avísame en lugar de Añadir al carrito; el destacado del inicio de medios tiene un velo más fuerte.
- El `Checkbox` dibuja la caja en el color de contorno, legible contra la página a 3:1; antes usaba el color de divisor, a 1,3:1.
- El `WeekCalendar` dibuja la línea de la hora actual debajo de los eventos, y ya no tacha el título de la reunión en curso; el título del evento ocupa hasta dos líneas, cortando entre palabras; los eventos en la misma hora quedan en cascada, cada uno 24 px a la derecha del anterior, en lugar de columnas iguales que cortaban dos reuniones en pocas letras incluso a 1440 px; en un evento estrecho de 30 minutos la hora sale de la vista y sigue en el nombre accesible.
- Templates: la solicitud de viaje deja el panel a la izquierda desde 900 px con la ruta entera a la vista, dice el conductor y el coche al lector de pantalla y ofrece el coche más rápido cuando el elegido no tiene conductor cerca; el inicio de la cafetería cambia la bolsa flotante por una barra con la cantidad y el total, arriba de la columna derecha en el ordenador, y el Añadir tocado dice Añadido; los archivos caben en el móvil con las carpetas plegadas en un botón, suben un archivo del dispositivo y mantienen Deshacer tras borrar hasta la siguiente acción; la semana muestra un día a la vez en el móvil y tres días hasta 1280 px, desde hoy, con los calendarios plegados en un botón; la lección muestra la respuesta correcta y marca las palabras fuera de lugar tras un error; la hoja de cálculo avisa en el móvil que la tabla se desplaza de lado.
- El `TableOfContents` marca la primera sección arriba de la página y la última al final: una última sección corta nunca llegaba a la línea de lectura, así que hacer clic en ella marcaba la anterior, y la marca se quedaba cuando la página volvía arriba.
- El tema del sitio Refy dibuja el borde de los campos en el color de contorno, a 3:1 contra la página; antes usaba el color de divisor, a 1,3:1.
- Templates: el panel completa un proyecto con un botón que dice lo que hace, avisa y ofrece Deshacer, y cabe en el móvil con responsable y fecha bajo el nombre del proyecto; las entregas y el gráfico llegan a diciembre de 2026; Nuevo proyecto pone el foco en el campo del nombre, cierra el menú del móvil y muestra el proyecto nuevo con el foco en su fila; la búsqueda de lugares encuadra la ruta entera en el móvil, mide las distancias desde la recogida elegida y ofrece dos opciones de viaje con precio después de fijar el destino, y el viaje pedido muestra su estado con Cancelar pedido; el artículo corta el código en el móvil, pliega el índice bajo el título y lo mantiene a la vista en el ordenador; la página de alquiler muestra el alquiler de cada uno de seis barrios en reales en todos los idiomas, en dos columnas en el móvil, sin la etiqueta de datos de ejemplo.
- `AppShell`: en el cajón del móvil, la acción principal del menú lateral cierra el cajón antes de ejecutarse, como los elementos del menú; la ventana que abría quedaba sobre el cajón, y el cajón quedaba sobre el resultado. El foco vuelve al botón del menú.
- `Popover` se cierra cuando el foco del teclado sale de él y cuando se pulsa Esc con el foco fuera; antes, quedaba abierto sobre la página después de que el Tab siguiera.
- `VisitSchedulePicker` muestra en cada día del calendario cuántos horarios están libres, dice la zona horaria en palabras, marca el horario elegido con una marca y el color primario y ofrece Quitar este día; antes, el horario elegido solo se distinguía del libre por un borde fino.
- `BarChart` reserva espacio después de la barra más larga para su valor; un valor como 1h40 salía cortado en el borde del gráfico. Un gráfico estrecho muestra menos marcas en el eje, y sus etiquetas ya no se juntan.
- Templates: la reserva de visita empieza en enero de 2027 y, en el móvil, muestra la vivienda encima del calendario; las reseñas filtran por estrellas desde las barras del resumen, que muestran el conteo; el roadmap muestra el trimestre alrededor de hoy y se vuelve lista por área en el móvil; el temporizador de foco cuenta solo los minutos que corrieron; salir de la teleconsulta pide confirmación y deja volver; los vuelos muestran la tarifa junto al botón y una barra para seguir con el vuelo elegido.
- `IntentComposer` reparte sus ejemplos en líneas en lugar de desplazarlos bajo el botón de enviar, los llama Pedidos comunes y solo nombra el grupo de ejemplos cuando los hay; el grupo vacío llevaba una etiqueta que los lectores de pantalla no admiten.
- `EntityCard` da a cada botón de acción el nombre de su etiqueta seguido del título de la tarjeta, como Añadir al carrito Tetera de hierro fundido, y siete botones Añadir al carrito en una cuadrícula ya no suenan iguales en el lector de pantalla.
- `VisitSchedulePicker` dibuja la marca en el horario elegido sin leerla: el botón se llama 08:00 y su estado pulsado dice que está elegido; antes, el lector de pantalla leía marca de verificación 08:00.
- `Refy translate` y el `refy_translate` del MCP solo eligen una plantilla de pantalla completa para una parte de la descripción por debajo de 8 puntos cuando la plantilla coincide con todas las palabras de esa parte: pedidos recientes en un panel de ventas recibían la plantilla de seguir un pedido solo por la palabra pedidos.
- Templates: el asistente de búsqueda de viviendas quita un criterio desde su etiqueta o con una frase como no hace falta que esté cerca del metro, lee R$ 3.500,00 como 3.500, envía con Enter y mantiene el foco en el campo; el chat del proyecto responde lo que se preguntó, con fechas de enero; la búsqueda de productos muestra dos productos por fila en el móvil, la foto correcta para cada nombre y abre el producto desde su nombre; el mural de inspiración muestra dos columnas en el móvil y ninguna foto repetida; el explorador de gráficos muestra un mes sí y otro no en el móvil y la tendencia con su valor y variación.
- `promote.mjs preparar` se niega a empezar en macOS sin `CI=1` y `REFY_FIREFOX_CONTAINER=1`, y dice por qué: sin ellas, Firefox no abre en macOS y las pruebas corren en el servidor de desarrollo de Storybook, con fallas falsas en el catálogo.
- `PropertyPicker`: el atajo pulsado justo después de Esc abre el menú, y el menú queda abierto. El foco ya no vuelve tarde al botón que se acaba de cerrar, lo que cerraba el menú nuevo.

## [1.45.1] - 2026-12-30

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.27.0.

### Corregido

- Las páginas de componente en portugués y español ya no muestran frases en inglés: 155 frases (descripciones de props más nuevas, nombres y descripciones de ejemplo, avisos de prop obsoleta y pedidos de la prueba con IA) y 54 textos dentro de los ejemplos recibieron su traducción. Hasta la 1.43.0, 51 de las 195 páginas tenían frases en inglés.
- Una prueba falla cuando una frase de la página de componente no tiene traducción al portugués o al español, y `node scripts/ficha-locale.mjs --render <url>` abre todas las páginas en los dos idiomas y falla con inglés en el texto de la pantalla, ejemplos incluidos. Contra refy.design en la 1.43.0 encontró 166 frases; contra esta versión, ninguna.
- Los ejemplos de `DeviceFrame` cargan la página de inicio de la app que los muestra (`src="/"`), que existe en el sitio, en Storybook y en cualquier proyecto que copie el código. Apuntaban a una dirección de Storybook: en refy.design el marco abría una página que no existe, y el código copiado llevaba esa dirección.
- En las páginas de componente en inglés y español, la home dentro del ejemplo del `DeviceFrame` sale en el idioma de la página. Antes mostraba la home en portugués.
- `node scripts/lojas.mjs` también revisa la versión fijada en el plugin local público: cuando no está en npm, el servidor local no arranca, y la fila dice que hay que publicarla o volver el pin atrás.

## [1.45.0] - 2026-12-30

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.27.0.

### Cambiado

- La galería de temas muestra cada tema como un bloque: la tarjeta tiene fondo en tono y borde visible, la pantalla va en un marco propio dentro de ella, y el espacio entre temas es de 32 a 40 px. El foco de la tarjeta vuelve a verse, y la vista previa aparece solo cuando la pantalla está lista.
- La galería de temas abre con la misma pantalla en cada tema: elige un tema y solo cambia el archivo en el Inicio de cuenta, con la fuente de los títulos y los colores de acción, fondo y tarjeta leídos del archivo, y un botón para descargarlo.
- Inicio de viaje: cada oferta se abre por el nombre o la tarjeta y muestra primero el total de las 3 noches, con el precio por noche debajo; el subtítulo del héroe llega a 4,5:1 sobre el verde. Fechas, huéspedes, la última búsqueda, los destinos y las tarjetas de oferta muestran el anillo de foco (también en Inicio de tienda e Inicio de cuenta), los campos miden 44 px de alto en pantallas táctiles, fechas y huéspedes se apilan por debajo de 360 px, y elegir un destino lo pone en la búsqueda y lleva a Buscar.

### Corregido

- Las páginas de tema ya no se desplazan hacia el lado en el celular: con un nombre largo a ambos lados de los enlaces de tema anterior y siguiente (Terracotta después de Roast), la página quedaba 14 px más ancha que una pantalla de 390 px.
- La prueba del Marquee en el sitio espera a que React monte la página. El build entrega la página lista, y React la reemplaza unos 200 ms después; la prueba que tomaba la franja antes de eso la perdía a mitad de la acción.

## [1.44.3] - 2026-12-29

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.27.0.

La 1.44.2 no llegó a npm: dos pruebas de plantilla fallaron en el CI público y pasaban aquí. La 1.44.3 lleva todo lo de la 1.44.2 y corre en el CI público antes de la etiqueta.

### Corregido

- La vista previa de una plantilla carga solo la plantilla que muestra. Antes cargaba las 93 para mostrar una, 250 archivos por vista previa, y en una máquina más lenta esos archivos esperaban en cola más de 15 s.
- La prueba de geometría de los componentes abre una familia a la vez. Con todas abiertas juntas, la demo de Avatar esperaba otras 195 y tardaba más de 35 s en una máquina más lenta.
- La prueba de la plantilla de entrenamiento detiene el reloj entre los pasos: con él en marcha, una máquina más lenta sumaba un segundo al resumen de la carrera.
- La prueba de la fuente de los títulos espera el tema antes de medir y, cuando una vista previa no carga, dice qué seguía esperando la página.
- El CI público también corre en las ramas candidato/v*: la versión corre allí entera antes de que avance main y salga la etiqueta.

## [1.44.2] - 2026-12-29

No publicada en npm; el contenido sale en la 1.44.3.

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.27.0.

La 1.44.0 y la 1.44.1 no llegaron a npm: en el CI público, una prueba del sitio esperaba a que la red se detuviera y se quedaba 15 minutos parada. La 1.44.2 trae todo lo de la 1.44.1.

### Corregido

- Las pruebas del sitio esperan lo que la página muestra, y no a que la red se detenga.
- El historial de la API lee cada versión en un solo lote: unos 15 s en lugar de 20 minutos, que habían llevado el job check más allá de su límite.

## [1.44.1] - 2026-12-29

No publicada en npm; el contenido sale en la 1.44.3.

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.27.0.

La 1.44.0 no llegó a npm: la tanda de Chromium en el CI público pasó el límite de 30 minutos del job. La 1.44.1 lleva todo lo que tenía la 1.44.0.

### Corregido

- El CI público corre la suite de Chromium en dos mitades, con las mismas pruebas.
- AppShell elige teléfono o computadora antes de pintar. A 375 px aparecía un cuadro con el menú lateral, y la página se desplazaba hacia el lado.

## [1.44.0] - 2026-12-28

No publicada en npm; el contenido sale en la 1.44.3.

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.27.0.

### Añadido

- Plantillas de banco: Factura de la tarjeta (`card-bill-01`), el importe de la factura destacado con el cierre y el vencimiento, botones redondos para pagar, ver los datos y bloquear la tarjeta, la tarjeta dibujada con el límite usado y la factura dividida por categoría, cada categoría abre sus compras; pagar abre un panel con el total o el mínimo, con los intereses escritos. Inversiones (`investments-01`), el total invertido con la ganancia del período, el gráfico de 1 mes, 6 meses, 12 meses o todo, la división por tipo de inversión y cada inversión con su valor y su ganancia; invertir abre un panel con el destino y el importe, limitado al saldo de la cuenta.
- Plantillas de delivery: Valorar el pedido (`order-rating-01`), estrellas para la comida con una palabra para cada nota, motivos que cambian de lado en cuatro estrellas, me gustó o no me gustó en cada producto con su foto, el repartidor valorado aparte porque la tienda no elige quién entrega, una nota opcional para la tienda y el pedido al lado con productos, envío y total.
- Plantillas de viaje: Anuncio de la estancia (`stay-01`), fotos con la principal más grande, lo que ofrece la casa, la anfitriona, las fechas en un calendario de dos meses con las noches ocupadas cerradas, los huéspedes hasta el límite de la casa y el precio desglosado en noches, limpieza y servicio, con Reservar confirmando al instante; y Mis viajes (`trips-01`), viajes próximos y pasados, el próximo destacado con lo que pasa cada día, el cancelado con su reembolso y la valoración pedida solo para la estancia que no la tiene.
- Plantilla de trabajo: Ficha del cliente (`customer-01`), la persona con su cargo, empresa y etapa del negocio, tres números para el negocio abierto, lo que ya pagó y el último contacto, contacto y empresa al lado, y el historial en Actividad, Negocios y Notas, donde la nota guardada entra arriba en la actividad y se anuncia.
- Card lee `--card-backdrop`: un tema puede esmerilar sus tarjetas con `backdrop-filter`. Glass lo usa, y un dispositivo sin tarjeta gráfica ve paneles esmerilados en lugar de blancos y opacos.
- Plantillas de los temas Terracotta y Cobalt: Inicio de la tienda (`store-home-01`), una tienda de objetos hechos a mano con cinco categorías en fotos redondas, las piezas nuevas de la semana con quién hizo cada una y las promesas de entrega en una franja; e Inicio del viaje (`travel-home-01`), la búsqueda en una franja azul, alojamientos con nota en estrella de 0 a 5, el precio anterior tachado y la cancelación gratis, y dos destinos en fotos grandes.
- Siete temas nuevos: Reserve (banco), Pace (deporte), Nocturne (música), Onyx (herramienta de equipo), Recess (educación), Newsprint (editorial) y Roast (café). Cada uno es un archivo en `src/themes`, con modo claro y oscuro, fuentes propias y contraste verificado como los demás. Las fuentes (Plus Jakarta Sans, Figtree, Nunito, Nunito Sans, Playfair Display, Work Sans, Lora, Barlow y Barlow Condensed) van alojadas en el paquete, bajo la SIL Open Font License.
- Plantillas que muestran cada tema nuevo en su mejor versión: Cuenta (`account-home-01`), Semana de la carrera (`race-01`), Álbum (`album-01`), Mis tareas (`issues-01`), Ejercicio de lección (`lesson-01`), Portada de revista (`front-01`) e Inicio de la cafetería (`cafe-home-01`).
- Galería de temas en el sitio en /temas, /en/themes y /es/temas: cada tema en su pantalla, en su modo original, claro u oscuro, con vista previa en el móvil y un botón que descarga el archivo del tema.
- Una página para cada tema en /temas/<nombre> (/en/themes/<nombre>, /es/temas/<nombre>): el nombre del tema, una ruta de vuelta a la galería, la pantalla en computadora y celular lado a lado, el botón Descargar tema, un enlace que abre el tema en el editor, los componentes de la pantalla por átomo, molécula y organismo con enlace a la ficha de cada uno, cuatro pantallas más del mismo rubro ya con el tema, y el tema anterior y el siguiente. Cada tarjeta de la galería abre su página, y la sección de temas de la home lleva a la galería.

### Cambiado

- Plantillas de educación rehechas como escuela en línea, todas del mismo curso de cerámica con fotos reales: Mis cursos (`course-01`), la clase donde te quedaste al frente con su progreso, los cursos en marcha y el catálogo por tema; Página del curso (`modules-01`), la portada con la presentación, la valoración, lo que vas a aprender, el contenido por módulo y la profesora, con el precio y Comprar en una tarjeta fija al lado en pantalla ancha y en el pie en el celular; Área del estudiante (`video-lesson-01`), el video grande con los módulos y las clases al lado, la clase actual marcada, Terminar para ir a la siguiente y los materiales; y Prueba del módulo (`quiz-01`), una pregunta del curso a la vez con la foto del paso y el porqué de la respuesta. La ruta de lecciones, con círculos y sin camino dibujado entre ellos, salió de la vitrina.
- El menú de la app de banco suma Invertir, común a las plantillas de cuenta, Pix, factura de la tarjeta e inversiones.
- Terracotta y Cobalt usan fotos propias: las ofertas de Cobalt muestran una cabaña, una habitación de hotel, un porche sobre el mar y un loft de ladrillo, y la página de producto muestra la lámpara encendida en una sala. En el móvil, la quinta categoría asoma por el borde, fechas y huéspedes comparten fila y la primera oferta aparece justo debajo de la búsqueda.
- En el inicio de la tienda de Terracotta, Poner en la bolsa queda en la base de cada tarjeta, el corazón de guardar sobre la foto vuelve a 32 px en Terracotta y Cobalt, y la cerámica, la manta de punto y el cuaderno usan fotos con ambiente en lugar de fondo blanco.
- Nocturne y Onyx usan tonos de fondo propios, Onyx llama Sprints a sus iteraciones y la pantalla del álbum quita la etiqueta de pista explícita. En el celular, la vista previa de Nocturne en la galería llega a la primera pista.
- Onyx marca el estado con un punto y la prioridad como P1 a P3, y el campo de búsqueda deja de mostrar el atajo de teclado. En el móvil, los contadores del perfil van en una fila propia, debajo de la foto y el nombre.
- Nocturne, Onyx, Roast y Recess usan colores propios: ninguno repite el hex exacto de una marca conocida. Recess ahora es naranja.
- Terracotta y Cobalt leen texto a 13, 15, 16 y 18 px y dejan botones y campos de 44 px; los títulos de sección quedan con interlineado 1,15. Terracotta tiene seis fotos nuevas y Cobalt mantiene la franja azul en modo oscuro.
- El Inicio de la cafetería muestra una tarjeta de sellos hasta el próximo café gratis, el Ejercicio de la lección cuenta el ejercicio (6/10) en lugar de vidas, y la tarjeta de alquiler del panel de Glass muestra la tendencia con su período.
- La barra lateral del tema Refy mide 224 px, y las etiquetas de navegación y el nombre de la cuenta no se cortan.
- Terracotta y Cobalt escriben las etiquetas de campo y los detalles de la interfaz en la fuente del cuerpo, sin mayúsculas, y los campos de Cobalt miden 44 px de alto. Los dos temas vuelven a la galería, cada uno en su pantalla.
- Glass pone manchas suaves de color detrás de todas las tarjetas de la pantalla de datos en bento, y el esmerilado muestra color en lugar de verse blanco. Las plantillas leen el fondo en `--bento-backdrop`.
- Las tarjetas de la galería abren el tema desde cualquier punto, con una parada de Tab cada una, y la caja de la vista previa nace con su altura final. El selector de modo dice Del tema en lugar de Original. En la galería y en la página de cada tema, el selector Claro y Oscuro mide 44 px de alto en el celular, y la vista previa del tema Refy muestra tres números en lugar de uno.
- El editor de temas pasó a /temas/criar (/en/themes/create, /es/temas/crear); el botón Crear tema de la galería lo abre.
- El editor de temas se titula Editor de tema, dice qué tema está abierto y muestra una ruta de vuelta a la galería o al tema desde el que se llegó.
- Los temas Vidro, Terracota y Cobalto aparecen como Glass, Terracotta y Cobalt en todos los idiomas. Los ids y nombres de archivo no cambian.

### Corregido

- Los gráficos leen su ancho real antes del primer pintado. Hasta entonces el mapa se encuadraba en los 520 px de partida, y los marcadores del `DeliveryTracker` aparecían un instante fuera de lugar.
- `refy_translate` ya no ofrece una plantilla para una página solo porque las dos tienen la barra fija abajo: `StickyFooter` cuenta como marco, como la cabecera y el pie. La página de venta de un curso cubría una landing de bienestar solo por tener un `Accordion` y una barra abajo. Una plantilla solo es punto de partida con tres piezas en común además del marco.
- `Segmented` trae a la vista la opción elegida con las flechas cuando el grupo se desplaza de lado, en pantalla estrecha o con zoom alto. La opción recibía el foco fuera del área visible, y el anillo de foco no se veía.
- `NavigationMenu` con `href` y `onNavigate` deja que Ctrl, Cmd, Shift y el botón del medio abran el enlace en otra pestaña. El clic iba siempre a `onNavigate`, y el elemento no se abría en una pestaña nueva.
- `Calendar` mantiene un día alcanzable con el teclado después de cambiar de mes con las flechas del encabezado. El día activo quedaba en el mes que salió de la vista y Tab se saltaba el calendario.
- El `ActivityItem` con autor empieza la descripción y los detalles donde empieza el nombre, después de la foto. Empezaban debajo de la foto, una columna a la izquierda del nombre y la hora.
- En modo oscuro el color de aviso (`--weak`) es ámbar, como en claro y editorial. Apuntaba a `--tertiary-container`, un salmón que se leía como error: las estrellas de `Rating`, el `ProgressBar` de aviso, el `Callout` de aviso, `StatusDot` y los gráficos pintaban el aviso con el color de un fallo.
- El `Rating` de solo lectura pone la primera estrella en el borde del texto y mantiene las estrellas juntas. Cada estrella guardaba el margen de su dibujo, así que la fila empezaba unos 2 px hacia dentro y las estrellas quedaban a 5 px. La nota ahora muestra hasta dos decimales: 4,95 aparecía como 5. La estrella vacía tiene contorno de al menos 3:1 y ya no desaparece en una superficie teñida ni en modo oscuro.
- La leyenda sobre la foto en el `ImageGallery` `featured` es texto claro sobre un velo oscuro en los dos modos. En modo oscuro el velo se volvía claro y el texto oscuro, y la leyenda no se leía sobre la foto.
- ImageGallery: en el diseño destacado con dos fotos, la segunda ocupa toda la altura junto a la primera, sin dejar una celda vacía.
- El inicio del café termina donde termina el contenido: el botón flotante de la bolsa ya no crea filas vacías debajo del menú.
- Con puntero grueso, el Button mide 44 px de alto en todos los tamaños, el IconButton gana un área táctil invisible de 44 px sin cambiar su aspecto, y el área táctil del ordenar de la Table llega a 44 px.
- El inicio del café ya no repite foto: la franja del té y el café de filtro tienen fotos propias, con fondo oscuro.
- Las opciones del Segmented miden 44 px de alto con puntero grueso, así que cada una es un objetivo táctil completo en el celular y la tableta; con mouse, vale la altura del tema.
- La pista bajo el ColorField sale en la fuente del texto. Tomaba las mayúsculas monoespaciadas del valor hexadecimal.
- `Video` escribe el pie sobre la portada en texto claro sobre un velo oscuro en los dos modos, con la fuente de la página. En oscuro el velo se aclaraba, y el botón de reproducir usaba la fuente del navegador.
- `EntityCard` pone el precio al pie del cuerpo con la nota debajo, y precios y botones se alinean en una fila. Una foto vertical ya no estira la caja de la foto más allá de 4:3.
- En el celular `StickyFooter` empieza en el margen de página del tema, y `Calendar` puede encogerse hasta el ancho de la pantalla dentro de una cuadrícula. Los dos empujaban la página hacia el lado a 320 px.
- El `Accordion` `plain` pequeño mantiene los títulos en el borde de la columna. Quedaban 12 px hacia dentro.

## [1.43.0] - 2026-12-28

Mobile: `@refy-design/mobile` pasa a 1.27.0, con los arreglos de `Combobox`, `Drawer` y `Avatar`.

### Añadido

- Plantillas de movilidad: Buscar dirección (`place-search-01`), recogida y destino en dos búsquedas enlazadas con lugares guardados y recientes, el botón de intercambiar y la ruta en el mapa; Conductor en camino (`ride-tracking-01`), el coche y los minutos en el mapa, la matrícula destacada, el código de recogida, mensajes rápidos y la cancelación con el cargo dicho antes; Valorar y dejar propina (`ride-rating-01`), estrellas con la palabra de cada nota, motivos que cambian en cuatro estrellas, propina en importes listos u otro importe y el recibo al lado; e Historial de viajes (`ride-history-01`), viajes por mes con el total gastado, perfil personal o de trabajo y el viaje elegido al lado de la lista o como la pantalla siguiente en el móvil.
- Plantillas de salud: Encontrar médico (`doctor-search-01`), la especialidad y los filtros de plan, consulta por video y esta semana, cada médico con la nota, dónde atiende y los horarios libres por día, y la reserva con lo que cuesta; Medicamentos del día (`medications-01`), las dosis por momento del día con tomar, omitir y deshacer, la dosis atrasada marcada, la reposición que se acaba y la semana en barras; y Metas de salud (`health-goals-01`), pasos, agua, sueño y minutos activos frente a sus metas, el agua contada con un toque, la meta cambiada con un control deslizante y los pasos de la semana con la línea de la meta y los días seguidos.
- Plantillas de red social: Feed de fotos (`feed-01`), con publicaciones a las que das me gusta (también con doble clic en la foto), guardas y comentas en la propia publicación, Para ti y Siguiendo, y sugerencias de a quién seguir, con las publicaciones llegando a los bordes de la pantalla en el móvil; Perfil con cuadrícula (`profile-01`), con publicaciones, seguidores y seguidos, seguir y mensaje, la biografía y las fotos en una cuadrícula de tres columnas en vertical, con la pestaña de las fotos en las que etiquetaron a la persona; y Notificaciones (`notifications-01`), con me gusta, comentarios, menciones y nuevos seguidores agrupados en hoy, esta semana y antes, filtros de menciones y de tus publicaciones, no leídas marcadas hasta Marcar todas como leídas y seguir también en la propia línea.

### Cambiado

- Madurez de los componentes: `Card` y `Stat` pasan a Estables, con las pruebas de interacción de las plantillas de red social, que ejecutan axe en claro y oscuro.

### Corregido

- El `Combobox` con `value` controlado, en la web y en el móvil, muestra la etiqueta de la opción nueva cuando `value` cambia desde fuera, como un lugar guardado elegido en otro punto de la pantalla o dos campos intercambiados, y vacía el campo cuando `value` se limpia desde fuera. El campo se quedaba con el texto anterior. Lo que la persona escribe se queda cuando la pantalla limpia la elección en cada tecla, y la opción que llega después de cargar completa su etiqueta.
- `ActivityItem`: en una fila estrecha, la acción baja bajo el texto solo cuando el texto quedaría con menos de 10rem. Antes bajaba siempre por debajo de 380 px de contenedor, aunque cupiera.
- `ActivityItem` pone un solo espacio entre el nombre y el texto. Había un espacio más un margen, que parecía un hueco doble.
- `Drawer` empieza el título y el pie en la misma línea que el contenido (16 px, en la web y en el móvil). Abierto con un toque o un clic, el panel ya no muestra anillo de foco al recibir el foco; abierto con el teclado, muestra el contorno de foco de los controles, que antes era inválido y no se veía.
- `Avatar` con `seed` o con el degradado de la marca oscurece sus colores para que las iniciales blancas superen 4,5:1, en la web y en el móvil. En el tema oscuro, los degradados de información, crítico y gris empezaban en 1,6:1.

## [1.42.0] - 2026-12-28

Mobile: `@refy-design/mobile` pasa a 1.26.0, con calles y áreas bajo la ruta en `DeliveryTracker`.

### Añadido

- `DeliveryTracker` dibuja calles y áreas bajo la ruta, en la web y en el móvil: `map.streets` recibe líneas y `map.areas`, contornos con `kind` park, water o building. Ambos son opcionales y mantienen el encuadre en la ruta y los marcadores.
- Plantillas de fitness: Entrenamiento en curso (`workout-01`), cronómetro con una vuelta en cada kilómetro, distancia, ritmo medio y último kilómetro que siguen las vueltas, la meta semanal y el resumen al terminar; y Actividad con mapa y parciales (`activity-01`), el recorrido en un mapa dibujado con la subida marcada, los totales, el ritmo y la subida de cada kilómetro con el más rápido, la altimetría, los aplausos y el ranking de la subida entre todos o quienes sigues.
- Las plantillas toman el margen de la página del tema: `--page-margin` (24 px en el ordenador por defecto) y `--page-margin-phone` (16 px en el móvil). Un tema que las define mueve todas las plantillas a la vez; un tema sin ellas se ve igual que antes.

### Cambiado

- Las plantillas terminan a 16 px del borde en el móvil, sin marco extra alrededor, y la plantilla de gráfico de datos ya no muestra un botón de demostración.
- Las plantillas de banco, Pix, iniciar sesión, enfoque y configuración inicial parecen pantallas de producto en el ordenador: banco y Pix comparten una app con menú, la familia de acceso flota sobre una foto con los campos del código del ancho del botón, y los textos de demostración salieron de esas pantallas y de las de checkout, archivos, página de estado y tienda. `SetupBlock` acepta `layout="page"`, una página con la propuesta junto al flujo; el flujo suelto sigue siendo el predeterminado.
- La plantilla Menú (`menu-01`) es una cafetería, con foto en la portada, los más pedidos en tarjetas con foto y el botón de añadir sobre ella, la tarifa de envío bajo el nombre y un botón redondo de añadir en cada fila.
- La plantilla Artículo con extras (`menu-item-01`) muestra el Té para dos con foto, en lugar de la hamburguesa dibujada, con té, leche, extras y endulzantes como grupos de extras.
- La plantilla Teleconsulta (`telehealth-01`) ya no muestra controles de demostración: la médica entra unos segundos después de abrir la sala de espera, la reconexión sigue al navegador cuando se queda sin red y vuelve, y el resultado del permiso sale de lo que el navegador ya sabe de la cámara, sin abrirla.

### Corregido

- `ActivityItem` con `density="compact"` mantiene una acción corta, como un importe, junto al título en un contenedor de hasta 380 px. Antes bajaba a su propia línea y cada fila ocupaba tres; ahora solo baja cuando el título quedaría con menos de 10rem.
- La validación de tema comprueba los pares invertidos, texto y acento sobre `--inverse-surface`, a 4,5:1. Terracota y Vidro no pasaban en modo oscuro (4,21:1 y 3,77:1): su `--inverse-primary` ahora es más oscuro.
- El `Timer` grande mide la celda de cada cifra por la cifra más ancha de la fuente del tema. Antes usaba una fracción fija del tamaño de la letra, y en los temas de cifras anchas los números se solapaban.
- Las plantillas siguen el margen de página del tema en todas partes: los pies del inmueble, del ítem del menú y del quiz, el cuerpo del quiz, las pantallas de acceso en el teléfono, la configuración de cuenta y el artículo en la computadora usaban 16 o 24 px fijos. El editor de temas conserva `--page-margin` y `--page-margin-phone` al importar un tema; antes los descartaba.
- El `Timer` se lee de izquierda a derecha en páginas de derecha a izquierda. Cada dígito tiene su celda, y 12:34 aparecía como 43:21. En la plantilla de entrenamiento, una hora (1:00:00) cabe en una pantalla de 320 px en temas de cifras anchas.
- El título de la plantilla de Contrato (`contract-01`) tiene tamaño de título. Usaba un tamaño de texto que no existe y se veía al tamaño del cuerpo.
## [1.41.0] - 2026-12-27

Mobile: `@refy-design/mobile` pasa a 1.25.0, con `LessonPath`.

### Añadido

- `LessonPath`, en la web y en el móvil: el recorrido de un curso en unidades y pasos, cada paso hecho, actual, disponible o bloqueado, con el actual marcado y un botón redondo en la esquina que lo trae de vuelta cuando sale de la pantalla, sin tapar ningún paso. En la web, las flechas del teclado se mueven entre los pasos; `layout="list"` muestra los pasos en filas con el nivel de dominio.
- Plantillas de educación: Ruta de lecciones (`course-01`), Ejercicio de acierto o error (`quiz-01`), Módulos y clases (`modules-01`) y Clase en video (`video-lesson-01`).

### Corregido

- `Timer`: la lista de vueltas ocupa el ancho del contenedor. Se detenía en 24rem y dejaba los tiempos en medio de una tarjeta ancha. En el tamaño grande, cada cifra del tiempo ocupa su propia celda, más estrecha: el "11" no abre hueco y el segundo que corre no mueve las otras cifras.
- Plantillas de educación: los mismos márgenes de página que las demás plantillas. La ruta de lecciones ya no tiene pestañas de demostración (los estados cargando, vacío y terminado vienen de la prop `state`) y, en pantalla ancha, pone el progreso al lado de la ruta. El ejercicio muestra la situación y la pregunta en letra grande, las respuestas en tarjetas grandes cerca del pulgar en el móvil, y marca la respuesta correcta y la elegida. La clase en video tiene portada con foto y los capítulos justo debajo del video. El título del módulo ya no parte el conteo de clases en dos líneas.
- Anuncio de inmueble: en el móvil, la barra con el precio y el botón de visita va de borde a borde, y la última fila de la página queda libre de ella.
- La tabla con los datos de un gráfico toma su leyenda del idioma de la página: decía "Dados:" en portugués también en inglés y español.
- Plantillas de inmuebles: el Simulador de hipoteca pone las tarjetas de resultado en una columna cuando la columna de resultado es estrecha, para que el mayor precio quepa, y el Anuncio del inmueble anuncia la visita agendada al lector de pantalla después de que el panel se cierra.

## [1.39.0] - 2026-12-27

A2UI: `@refy-design/a2ui` pasa a 0.8.0, con 77 piezas.

Mobile: `@refy-design/mobile` no acompaña y se queda en 1.24.0.

### Añadido

- A2UI: el catálogo curado gana las quince familias que más usan las pantallas listas, en la web y en el móvil: `Badge`, `Callout`, `EmptyState`, `PageHeader`, `Segmented`, `Tabs`, `Accordion`, `ActivityItem`, `Video`, `Carousel`, `ScoreGauge`, `AvatarGroup`, `Switch`, `Item` y `Questionnaire`. `@refy-design/a2ui` pasa a 0.8.0, con 77 piezas.
- A2UI: `Tabs`, `Accordion` y `Carousel` reciben un hijo por pestaña, sección o diapositiva en `children`, por posición, y escriben lo abierto en el `value` ligado (`Carousel`: `index`). `Video` recibe `url`, el nombre del `Video` básico de A2UI. `Questionnaire` escribe las respuestas en `value` y después envía `submit`.
- Plantillas de inmuebles: Anuncio de inmueble (`listing-01`), con las fotos, lo que decide, el costo del mes desglosado en alquiler, expensas, impuesto y seguro con el total, y la visita reservada en un panel lateral con día y hora, con el total y el botón abajo en el móvil; y Simular hipoteca (`mortgage-01`), con precio, entrada, plazo e interés anual, cuotas que bajan con el tiempo o iguales, la primera y la última cuota, el total de intereses, el saldo año a año y un aviso cuando la primera cuota supera el 30% de los ingresos.

### Cambiado

- A2UI: `@refy-design/a2ui` pide `@refy-design/web` 1.38 y `@refy-design/mobile` 1.24 o más nuevos, las primeras versiones con todo lo que usan sus piezas nuevas.
- A2UI: el ejemplo de pieza fuera del catálogo pasa a ser `AudioPlayer`, en el README, la Docs y el blog, porque `Video` entró en el catálogo.

### Corregido

- La página de A2UI de la Docs vuelve a contar las piezas del catálogo: faltaban `Ticket`, `ReferenceRange` y `Drawer`.

## [1.38.0] - 2026-12-27

Móvil: `@refy-design/mobile` pasa a 1.24.0: el `Drawer` acepta `detents` con la API de la web y, con `modal={false}`, queda en el árbol de la app, fuera del `Modal` de React Native, y la pantalla de atrás sigue recibiendo toques.

### Añadido

- El `Drawer` de abajo se detiene en alturas: `detents` (`"peek"`, `"medium"`, `"large"` o una fracción de la pantalla), `detent` y `onDetentChange` para controlarlo, `peekHeight` y `dismissible`. Con más de una altura, un asa en botón dice la altura actual y cambia a la siguiente. Arrastrar se detiene en la altura más cercana; por debajo de la menor el panel se cierra, o queda en la menor con `dismissible={false}`. Por debajo de la altura máxima, arrastrar el contenido agranda el panel; en la máxima, desplaza la lista. La altura `"peek"` nunca oculta el asa, el título y el pie. Misma API en la web y en el móvil, con base en la ayuda de Uber y en las Human Interface Guidelines de Apple para sheets.
- A2UI: el catálogo curado gana el `Drawer`, con `detents` y el `detent` actual como dato ligado al modelo, y `@refy-design/a2ui` pasa a 0.7.0.
- Templates: Pedir viaje (`ride-01`), con las opciones de viaje en un `Drawer` con alturas sobre el mapa a pantalla completa, la confirmación de la recogida, la búsqueda con cancelar, el aviso cuando no hay conductor y el conductor en camino; y Búsqueda con filtros (`product-search-01`), con píldoras, el panel con todos los filtros, el conteo de productos que quedan, el orden y la cuadrícula de productos. Sin conteo por opción de filtro: no hay fuente para él.

### Cambiado

- Móvil: el `Drawer` con `modal={false}` queda en el árbol de la app en vez de abrirse dentro del `Modal` de React Native, y la pantalla de atrás sigue recibiendo toques; el botón atrás de Android todavía lo cierra. Hasta la 1.23 se abría dentro del `Modal` incluso sin `modal`.

## [1.37.0] - 2026-12-27

Móvil: `@refy-design/mobile` pasa a 1.23.0: `ColorField`, zoom, selección de tramo y datos en vivo en `D3Chart`, `Money`, `LevelMeter` y `MediaRail`, `block` en `Segmented`, `tone` en `Avatar` y la variante `floating` en `IconButton`.

### Añadido

- `Money` (Beta), en la web y en el móvil: un importe en cifras tabulares, escrito por `Intl` en el idioma y la moneda de la página, con la moneda a un espacio corto del lado que pide el idioma y la puntuación ajustada. `signed` escribe el signo más antes de los créditos.
- `LevelMeter` (Beta), en la web y en el móvil: un medidor en tramos con nombre, con los tramos hasta el nivel actual encendidos, para una escala corta y ordenada, como prioridad, dificultad o fuerza de la contraseña. El lector de pantalla anuncia el nombre del nivel.
- `MediaRail` (Beta), en la web y en el móvil: un riel de tarjetas de medio cuadrado, con título, línea de apoyo y detalle, que se desplaza de lado. Una tarjeta con `href` es un enlace y, con `onItemPress` sin `href`, un botón; en la web el borde de salida se difumina, a la izquierda en los idiomas de derecha a izquierda.
- `block` en `Segmented`, en la web y en el móvil: el control ocupa el contenedor y los segmentos reparten el ancho en partes iguales.
- `tone` en `Avatar`, en la web y en el móvil: un tono plano para las iniciales (fondo suave, texto fuerte de la misma familia de estado); `"auto"` elige el tono por el nombre, y la misma persona siempre recibe el mismo.
- La variante `floating` en `IconButton`, en la web y en el móvil: una píldora translúcida que sigue legible sobre un mapa, una foto o un vídeo que se desplaza por debajo.
- `useCurrency` y `currencyOf` en la biblioteca: la moneda de la región del idioma de la página (en es dólar, es es euro, pt es real).
- `width` en `Hero` (`auto`, `content`, `wide`, `full`), con los mismos tokens que `Section`. Debajo de un `SiteHeader`, `width="content"` alinea la cabecera, el hero y las secciones.
- `refy check` avisa con `page-width-unset` cuando un `Hero` o una `Section` de nivel superior queda sin `width` en una página con `SiteHeader`.
- `ColorField` en el móvil, con las mismas props que en la web: la muestra abre el selector con controles de tono, saturación y luminosidad y los colores del tema, y el hexadecimal se aplica cuando el campo pierde el foco o con la tecla de retorno del teclado.
- En el `D3Chart` del móvil, `stream`, `zoom`, `brush`, `renderMark` y `renderOverlay`, como en la web: zoom con botones o pellizco, el rango del eje X elegido en un intervalo de dos controles bajo el gráfico, y el mismo SVG (`<circle>`, `<path>`) dibujado por `renderMark` en las dos plataformas. `line` y `area` en el móvil también reciben `areaFill`, `dataTable` y `dataTableLabel`.

### Cambiado

- Las plantillas con precio usan la moneda del idioma de la página: en inglés muestran dólares, en español euros y en portugués reales. `checkout-01` ofrece Pix solo en reales, y billetera de tarjeta en las otras monedas.
- El lead de `Hero` usa la fuente de cuerpo en el tamaño de lead del tema. Un tema que quiera otra fuente define `--hero-lead-font`, `--hero-lead-leading` y `--hero-lead-tracking`; el tema del sitio mantiene su fuente de título.
- `SiteHeader` toma el margen lateral de `--section-padding-inline`, como `Section`.
- Las reglas de página que se devuelven con cada familia (`Refy component`, `refy_component`) ahora dicen: debajo de un `SiteHeader`, `width="content"`; precio por `useCurrency`, y Pix solo en reales.
- La paridad del móvil por API pasa de 138 a 143 familias iguales de 194: `Charts` y `ColorField` ahora son iguales, y `Money`, `LevelMeter` y `MediaRail` nacen iguales. 28 difieren solo por un límite de la plataforma, 2 todavía tienen una diferencia propia (`Select` y `PostalCodeInput`, que cambian en la 2.0) y 21 son solo de la web.

### Corregido

- La extracción de tema (`Refy theme extract`, `refy_theme_extract`) tomaba el color de un pseudo-elemento o de una etiqueta pequeña como superficie. Ahora ignora `::before`, `::after`, sellos, chips y etiquetas para la superficie, y da más peso al fondo de tarjeta.
- En el `DataGrid` del móvil, la primera columna fija cabe en la cuadrícula también cuando su `width` es mayor que la cuadrícula y después de que la cuadrícula se estrecha, como al girar la pantalla.
- En el `Coverflow` del móvil, un dedo fuera del carrusel ya no mantiene la pausa del autoplay, y con dos elementos en bucle la otra tarjeta entra por el lado que revela el arrastre.
- En el `D3Chart` de la web y del móvil, activar `stream` o aumentar `maxPoints` mantiene los puntos que la serie ya tenía hasta que llega el primer lote, y desactivar `stream` borra el aviso del último lote rechazado.

## [1.36.0] - 2026-12-27

Móvil: `@refy-design/mobile` pasa a 1.22.0: `ChipGroup`, `defaultValue` en `Select`, `resizableColumns` en `DataGrid`, `loop` y `autoplay` en `Coverflow` y otras props que la web ya tenía, y el icono del elemento actual de `BottomNav` se vuelve legible sobre el indicador.

### Añadido

- `defaultValue` en el `Select` de móvil: sin `value`, el campo guarda la elección, como en la web.
- `ChipGroup` en móvil, con `value` en `Chip`, igual que en la web: `single` es un grupo de radio con el nombre de su etiqueta y `multiple` alterna cada chip.
- En móvil, `eyebrow` y `direction` en `NavCard`, `position` en `StickyFooter`, y `placeholder` y `maxLength` en `PasswordInput`, `NumberInput` y `TimePicker` (`maxLength` también en `TagsInput`), las mismas props que en la web.
- En la web, `minTileWidth` en `StatGroup`, `height` en `Matrix2x2` (la altura mínima) y `itemWidth` en `Coverflow`, las mismas props que en móvil.
- `loop` y `autoplay` en el `Coverflow` de móvil, como en la web: el autoplay se pausa con el dedo en la pantalla, con la app en segundo plano, con el lector de pantalla activado y cuando está `disabled`, y tiene botón de pausa.
- `appearance="field"` en el `Button`, el `OAuthButton` y el `GoogleButton` de móvil, con la misma precedencia que la web: colores de campo en reposo, fondo de la variante al tocar y los colores de Google intactos.
- `resizableColumns` y `onColumnResize` en el `DataGrid` de móvil: un tirador en el borde de cada encabezado cambia el ancho al arrastrar, y el lector de pantalla lo ajusta de 16 en 16.
- `fromTop` en el `Toast` de la web, como en móvil: el toast mostrado solo arriba entra y sale por arriba. La región arriba al centro ahora también entra por arriba, como ya lo hacía la de la derecha.

### Cambiado

- La paridad con móvil por API pasa de 129 a 138 familias iguales de 191. De las otras 31 que existen en los dos, 28 difieren solo por un límite de la plataforma, listado con su motivo (validación de formulario del HTML, valores en texto de CSS, teclado y hover), y 3 todavía tienen una diferencia propia (`Select`, `PostalCodeInput` y `Charts`); 22 son solo web. El informe de paridad gana el estado `limite-da-plataforma` y la lista `limits`; antes de esta versión las 40 familias que diferían contaban todas como deuda.
- En el `Button` de la web con `appearance="field"`, los colores de éxito y error ahora ganan a los de campo, en reposo y en hover.
- El `Label` de móvil acepta no tener hijos, como el `<label>` de la web.
- Publicación: después de `promote.mjs preparar`, la suite Chromium en Linux corre una vez en el árbol público, no dos. La ronda en Docker antes del PR, la preparación y el CI del PR siguen iguales.

### Corregido

- `BottomNav`: el icono del elemento actual usaba `--primary-ink` sobre el indicador, 1,25:1 en el tema Refy claro y 1,63:1 en cobalto. Ahora usa `--on-primary-container` (9,6:1 y 12,2:1), en la web y en el móvil, y el tema puede cambiar el color con `--bottom-nav-indicator-ink`. La validación de tema pasa a comprobar ese par a 3:1.

## [1.35.0] - 2026-12-26

Móvil: `@refy-design/mobile` pasa a 1.21.0: `DecisionActions`, `DecisionDeck`, `ContentCard` y `MediaGallery` llegan con los nombres de la web, y `PropertyMedia` acepta `aspectRatio` como texto de CSS, y `Button` da a sus íconos 14 px y el color de la etiqueta.

### Añadido

- Docs: página Íconos (`/docs/icones`) en pt, en y es. Refy no trae un conjunto de íconos y recomienda Lucide, `lucide-react` en la web y `lucide-react-native` en Móvil, instalada en la app; las reglas de página de la IA, la documentación de las props de `Button` e `IconButton` y el README de Móvil dicen lo mismo: pasa el ícono sin tamaño ni color y no dibujes `svg` a mano.
- `DecisionActions`, `DecisionDeck`, `ContentCard` y `MediaGallery` en móvil, con los tipos `DecisionAction`, `DecisionDeckItem` y `MediaGalleryItem`, los mismos nombres que en la web. En móvil, el `aspectRatio` de `PropertyMedia` también acepta texto con un número positivo o dos separados por `/`, como `"4 / 3"`; otro texto, como `"auto 16 / 9"`, vuelve a 4/3.

### Cambiado

- La paridad con móvil por API pasa de 125 a 129 familias iguales de 191, con 40 que difieren y 22 solo web. De las 40, 22 tienen una prop, un valor, una exigencia o un componente propio de un lado, y 18 difieren solo en props que un lado hereda del elemento HTML o de React Native, como `required` y `minLength` en los campos de la web. Antes de esta versión eran 26 y 18.
- `Hero` y `Section` sin `width` reciben el margen lateral de la página (`--section-padding-inline`) cuando ocupan la ventana: en una página armada sin contenedor, el título y el texto ya no tocan el borde de la pantalla del móvil. Dentro de un contenedor más estrecho, como una sección `wide` o un Card, nada cambia, y `width="full"` sigue de borde a borde.
- Un enlace sin estilo de componente usa `--primary-ink`, el color de texto de la marca que todo tema mide a 4.5:1 contra la superficie. `--primary` es color de relleno y daba 3.7:1 en el modo oscuro de refy-site y vidro. Un tema hecho a mano que define `--primary` sin `--primary-ink` pasa a tener el color de texto de Refy en los enlaces sueltos; los temas de `Refy theme` siempre definen los dos.

### Corregido

- Móvil: el `Button` no pasaba tamaño y color a `leadingIcon` y `trailingIcon`, y el ícono que lee `useIconStyle()` salía con 24 px y en negro; ahora recibe los mismos 14 px de la web y el color de la etiqueta.

- Catálogo de IA: la ficha del `LocaleProvider` decía que `locale` era opcional sin decir que eso solo vale para el import de `@refy-design/web/locales/pt`; en una prueba con modelo ligero, una sesión juntó el `LocaleProvider` de la raíz con el `messages` de `/locales/pt` y sin `locale`, y las tres pantallas no compilaron. La ficha y la documentación de las props ahora dicen cuál import es cada uno, que el de un idioma va sin props y que los dos no se mezclan.
- `SiteHeader` sin logo mostraba vacío el enlace a la página de inicio: `homeLabel` era solo su nombre accesible. Ahora aparece como el nombre del sitio, cortado con puntos suspensivos antes de la acción y del Menu.
- Sitio: el HTML prerenderizado apuntaba imágenes importadas a rutas de fuente (`/src/...`), que daban 404 en refy.design. Ahora apunta a los archivos del build, y la revisión del sitio rechaza `/src/` en `src`, `href`, `srcset` y `poster`.
- `Chip` con `removable` ya no se anuncia como alternancia: mantenía `aria-pressed`, así que el lector de pantalla decía "no presionado" en un botón que quita, y los ejemplos y el `Multiselect` borraban el atributo a mano con `aria-pressed={undefined}`. El chip removible ahora es una acción, y la documentación dice que un clic en cualquier punto lo quita y que necesita `aria-label`, como "Quitar Design".
- Catálogo de IA: las reglas de página venían al final de `Refy component` y de la ficha del MCP, después de ejemplos y tokens (línea 354 de 361 en `Chip`), donde un modelo que lee parte de la salida no llega; en una prueba con modelo ligero, una sesión escribió `h1` suelto en las tres pantallas. Ahora vienen justo después del `import`.
- Guía de uso: `Stat` dice que el `StatGroup` pone los números lado a lado con 180 px cada uno y pasa a la línea siguiente, sin prop de columnas; `Table` dice cómo dejar que la persona oculte columnas; `AppShell` manda la app solo para móvil con barra inferior a `PageHeader` y `BottomNav`, sin el marco.

## [1.34.0] - 2026-12-26

Móvil: `@refy-design/mobile` pasa a 1.20.0: `DataGrid` ordena por el encabezado de la columna y selecciona filas.

### Añadido

- `locale` en la web en `DateInput`, `DataGrid`, `GuestPicker`, `InstallmentPicker`, `LogViewer`, `MaskedValue`, `ModifierGroup`, `PropertyPicker` y `WeekCalendar`, la misma prop que móvil ya tenía. Define el idioma y la región con que el componente formatea fechas y montos, también en lo que abre dentro (el calendario de `PropertyPicker`, los contadores de `GuestPicker`, los grupos anidados de `ModifierGroup`; el editor de fecha de `DataGrid` es el campo del propio navegador) y tiene prioridad sobre el idioma del `LocaleProvider`; sin ella, nada cambia. Los textos siguen en el idioma de los mensajes.
- `DataGrid` ordena por el encabezado de la columna, selecciona filas con una casilla y, en la web, deja cambiar el ancho de las columnas (`sortable`, `selectable`, `resizableColumns`)

### Cambiado

- Prueba de IA: `Stack` es Estable, con 9 de 9 en una ronda a ciegas de nueve pedidos escritos para él y nunca mostrados en ningún lugar. Todas las pantallas se montaron con `Stack`.
- La paridad con móvil por API pasa de 117 a 125 familias iguales de 191, con 44 que difieren y 22 solo web. De las 44, 26 tienen una prop, un valor, una exigencia o un componente propio de un lado, y 18 difieren solo en props que un lado hereda del elemento HTML o de React Native, como `required` y `minLength` en los campos de la web. `DataGrid` está entre las 26: `resizableColumns` y `onColumnResize` son solo de la web. Antes de esta versión eran 34 y 18.

### Corregido

- Catálogo de IA: la ficha de `LocaleProvider` en `Refy component` empezaba por el import de tres idiomas de `@refy-design/web`, con `locale` obligatorio, que `refy check` rechaza con idioma fijo. Ahora empieza por el import de un idioma de `@refy-design/web/locales/pt`, donde `locale` es opcional, y guarda el otro en `switchingLanguagesImport`.
- Ejemplos de `AccessibilityPanel`, `DateInput`, `ReferenceRange`, `TimePicker`, `Timer`, `UptimeBar` y `WeekCalendar` que `refy check` rechazaba: usaban el `LocaleProvider` de tres idiomas con idioma fijo. Ahora importan los proveedores de un idioma de `@refy-design/web/locales/pt` y `/locales/es`, y el inglés no necesita ninguno.
- Ejemplos de `AppShell`, `BottomNav`, `Card`, `Chip` y `StickyFooter` que `refy check` rechazaba: tamaño de fuente, color y fondo sueltos, y `h1`/`h3` sueltos. Ahora usan `PageHeader`, `SectionHeader`, `CardHeader`, `Stat`, `Input` y `ThemeProvider`, como debe usarlos una pantalla.
- Ejemplos de `Button`, `Coverflow`, `FilterBar`, `MiniPlayer` y `TableOfContents` que `refy check` rechazaba: tamaño de fuente, color, borde y fondo sueltos, y `h2`/`h3` sueltos. Ahora usan `PageHeader`, `SectionHeader`, `Card`, `CardHeader` y `Badge`.
- Ejemplos de `AccessibilityPanel`, `CompareSlider`, `Drawer`, `EmojiPicker`, `HoverCard`, `Masonry`, `PresenceAvatars`, `SettingsSubnav`, `Table`, `Timeline` y `VoiceRecorder` que `refy check` rechazaba: tamaño de fuente, color y fondo sueltos, un `h1` suelto, un botón crudo e imágenes sin `loading`.
- Los últimos 88 ejemplos de ficha que `refy check` rechazaba, en 58 familias de `AspectRatio` a `WorkspaceSwitcher`: tamaño de fuente, color, borde y fondo sueltos, `h2`/`h3` sueltos, botones y casillas crudos e imágenes sin `loading`. Ahora usan `SectionHeader`, `CardHeader`, `Card`, `Badge`, `Button`, `Checkbox`, `Avatar` y `ThemeProvider`. Ninguno de los 932 ejemplos falla en `refy check`, y el build de la documentación rechaza uno nuevo.

## [1.33.0] - 2026-12-26

Móvil: `@refy-design/mobile` pasa a 1.19.0 con `Stack`.

### Añadido

- `Stack`, en web y en móvil: pone a sus hijos en una línea, vertical u horizontal, con el espacio entre ellos tomado de la escala del tema (`gap` de `xs` a `xl`, con los mismos pasos `sm`, `md` y `lg` del Masonry), más `align`, `justify` y `wrap`. En la web, `as` cambia la etiqueta, y con `ul` la lista queda sin viñeta ni sangría. Queda fuera de A2UI, donde `Row` y `Column` ya hacen esto. Beta, aún sin medir.

### Cambiado

- Catálogo de IA: `Refy component` y `refy_component` devuelven `pageRules` con cada familia, la lista corta de reglas de toda pantalla (PageHeader como título de la página, sin títulos sueltos, color y tipo del tema, LocaleProvider, sin controles crudos), tomada de la sección "Regras de toda tela" de `ai/instructions.md`. La sesión que leía solo el archivo de la familia no las veía: en dos rondas ciegas de la prueba de IA, una sesión de `Toast` de cada tres abrió la página con un `h1` suelto. Agrega 811 bytes a cada respuesta.
- `Toast` sigue Estable. Dos rondas a ciegas de la prueba de IA dieron 6 de 9: una sesión de cada tres escribió un `h1` suelto como título de la página en todas sus pantallas. Una ronda de confirmación con 9 pantallas nuevas, después de que las `pageRules` entraran en la respuesta de `Refy component`, no tuvo errores. Las sesiones repetidas suman a la primera y no la reemplazan.

### Corregido

- Docs: las páginas de `IconButton`, `Toast`, `ImageGallery` y `AlertDialog` responden lo que preguntó una ronda ciega de la prueba de IA. Un formato que se enciende y se apaga va en `ToggleGroup`; la acción del aviso lo cierra y llama a `onDismiss`; el visor de la galería tiene su propio botón de cerrar; y `AlertDialog` muestra cómo avisar antes de salir con cambios sin guardar.

## [1.32.0] - 2026-12-26

Móvil: `@refy-design/mobile` pasa a 1.18.1: un participante de `VideoCall` sin `video` muestra el Avatar con las iniciales.

### Cambiado

- Catálogo de IA: `aiTests` en el archivo de cada familia trae solo el marcador de cada ronda. Los pedidos y los errores de la prueba quedan en la página del componente, así que la sesión que lee el catálogo no ve lo que la prueba va a pedir. Hasta la 1.31.0 aparecían, y las páginas lo dicen. `Ticket`, `ReferenceRange` y `VideoCall` se midieron de nuevo con pedidos nuevos en una ronda ciega: 9 de 9 cada una en el modelo fuerte.

### Corregido

- `VideoCall`: los ejemplos y la plantilla Teleconsulta ya no dibujan un cuadro de video de relleno como `div` con fondo, que `refy check` rechaza. Un participante sin `video` ni `stream` muestra el Avatar con las iniciales, en la web y en el móvil, en lugar de un cuadro vacío. Encontrado por la prueba de IA de `VideoCall`: tres de nueve pantallas en el modelo fuerte copiaron ese cuadro y fallaron.
- Docs: `Ticket`, `ReferenceRange` y `VideoCall` reciben la prueba de IA en portugués, inglés y español, 9 pantallas en el modelo fuerte y 9 en el ligero. La página de `ReferenceRange` dice qué recibe y devuelve `referenceStatus`; la de `Ticket` dice que la fila muestra `title` sin ruta y no es un botón; la de `VideoCall` dice que `micOn` y `cameraOn` ya controlan tu propio cuadro.

## [1.31.0] - 2026-12-26

Móvil: `@refy-design/mobile` pasa a 1.18.0 con `Ticket`, `ReferenceRange` y `VideoCall`; `@refy-design/a2ui` pasa a 0.6.0 con `Ticket` y `ReferenceRange`, 61 piezas.

### Añadido

- `Ticket` (Organismos), en web, móvil y A2UI: un solo billete para tarjeta de embarque, entrada y pasaje de autobús. Cada hora aparece en la zona horaria de su lugar, la hora que cambió aparece junto a la original tachada, el campo vacío desaparece, el estado tiene palabra además del color, las insignias de asistencia van al final y el código es QR o la imagen de quien lo emite, con el texto debajo. Variante `row` para listas. Fuentes: la plantilla de tarjeta de embarque de Google Wallet y las semantic tags de Apple Wallet.
- `ReferenceRange` (Moléculas), en web, móvil y A2UI: valor de examen sobre una barra con el rango normal marcado y escrito ("Normal: 70 a 99 mg/dL"), y el estado en palabras: Crítico bajo, Bajo, Normal, Alto, Crítico alto. El estado sale de los límites o se fuerza; el lector de pantalla oye valor, unidad, estado y rango en un solo medidor. Fuentes: el portal del paciente de Oracle Health y MyChart.
- `VideoCall` (Organismos), en web y móvil: la pantalla de la videollamada, sin transmitir video. Recibe un `MediaStream` en la web, o el video listo, muestra a la otra persona grande y la propia cámara pequeña en la esquina, nombre e icono de silencio por persona, y botones controlados de micrófono, cámara y salir, en vista previa, espera, llamada, reconexión y fin. Fuente: la guía del paciente para videoconsultas de healthdirect.
- Plantillas Tarjeta de embarque, Resultado de examen, Teleconsulta, Búsqueda de vuelos y Opiniones. Resultado de examen muestra el historial con el rango normal detrás de la línea y los estados cargando, sin resultados, aún no liberado, fuera de rango y crítico; Teleconsulta cubre acceso a la cámara bloqueado, falta de cámara y conexión caída; Búsqueda de vuelos une filtros, orden, tarifas en el calendario y gráfico; Opiniones filtra por estrella y compra verificada, sin barras por estrella.

### Corregido

- Publicación: cada versión va a npm una sola vez. La ejecución de `main` ahora se omite cuando la etiqueta tiene su propia ejecución de CI, y dos ejecuciones en el mismo commit se esperan; en la 1.30.0 las dos publicaban y la segunda fallaba con 409.

## [1.30.0] - 2026-12-25

Móvil: `@refy-design/mobile` pasa a 1.17.0 con `onValueChange` en `Input`, `Textarea`, `PhoneInput`, `Switch` y `Checkbox`, los estados aprobado y rechazado de `ApprovalWorkbench` y los filtros de nivel de `LogViewer`; `onCheckedChange` sigue funcionando; `@refy-design/a2ui` sigue en 0.5.0.

### Añadido

- Los elementos de `ApprovalWorkbench` aceptan `state` "approved" y "rejected", que muestran la decisión con marca y tono y cuentan en el progreso como "complete", en web y móvil. Las dos sesiones de IA de la prueba combinada escribían la decisión en `meta`.
- `LogViewer` acepta `levelFilters`, para elegir u ocultar los botones de filtro de nivel, y `levelLabels`, para renombrarlos, en web y móvil.
- `Sidebar`: el `icon` de cada elemento es opcional. Sin él, el elemento muestra solo la etiqueta, y la primera letra de la etiqueta cuando la barra lateral está recogida a íconos. Lo halló la prueba con IA de `FloatingPanel`: Refy no tiene conjunto de íconos, y dos de tres pantallas con menú lateral fallaron por el ícono que faltaba.

### Cambiado

- `onValueChange` tiene el mismo nombre en la web y en móvil en `Input`, `Textarea`, `PhoneInput`, `Switch` y `Checkbox`, y forma parte de su contrato común. En móvil, `onChangeText` sigue funcionando y `onCheckedChange` se acepta hasta la próxima versión mayor; con los dos nombres, móvil llama solo al antiguo.
- La paridad con móvil pasa a medirse por la API: una familia difiere cuando un lado acepta una prop o un valor que el otro rechaza, sin contar lo que es de la plataforma (`onPress` y `onClick`, `style` y `className`, `href`) ni nombres antiguos. Cuentan todos los componentes de la familia, el tipo de cada valor, lo que acepta cada valor de `type`, las props heredadas que llevan datos (`value`, `defaultValue`, `placeholder`, `maxLength`, `minLength`, `required`, `disabled`) y las props que exige cada lado, con los nombres de cada lado (el `RadioGroup` de la web exige `name`). Con esta medida, 113 de las 187 familias tienen la misma API en la web y en móvil, 52 difieren y 22 son solo web, lo mismo que antes de esta versión. Los cinco campos de esta versión pierden la diferencia de retorno y aún difieren: `Input`, `Textarea` y `PhoneInput` porque la web también acepta un número o una lista en `value`, además de `minLength` y `required`; `Switch` y `Checkbox` por las props del `<input>` de la web. La cuenta anterior (14 iguales) trataba cada nota de la lista de divergencias como diferencia.
- Docs: `JsonTreeView` y `FloatingPanel` reciben la prueba con IA en portugués, inglés y español, 9 pantallas en el modelo fuerte y 9 en el ligero. La página de `JsonTreeView` dice que la raíz no es una fila, qué pasa con el elemento elegido cuando `data` cambia y cómo pasar un valor con tipo `unknown`.

### Obsoleto

- `Switch` y `Checkbox` de móvil: `onCheckedChange`. Usa `onValueChange`.

### Corregido

- `refy check` ya no marca h2 a h6 dentro de `Prose` como títulos sueltos: `Prose` les da la tipografía del tema.

## [1.29.0] - 2026-12-25

Móvil: `@refy-design/mobile` pasa a 1.16.0 con `JsonTreeView` y el lector de pantalla leyendo el `meta` de la fila de `TreeView`; `@refy-design/a2ui` sigue en 0.5.0; `FloatingPanel` es solo web.

### Añadido

- `JsonTreeView` (Organismos): un valor JSON como árbol que se abre y se cierra, sobre `TreeView` y con su teclado. Cada fila muestra clave y valor con el color del tipo, objetos y listas muestran cuántos elementos tienen, y una barra muestra la ruta del elemento elegido en JavaScript o JSON Pointer, con un botón para copiarla. Misma API en móvil, donde la app copia con `onCopy`.
- `FloatingPanel` (Organismos): ventana suelta sobre la página que se arrastra por el título, cambia de tamaño por la esquina, se minimiza y se cierra, y queda siempre dentro de la ventana del navegador. Es un diálogo no modal, así que el foco no queda atrapado; el menú Mover y cambiar el tamaño tiene lugares listos, Más grande, Más pequeño y las flechas del teclado, y nada exige arrastrar. Solo web.

### Corregido

- `TreeView` en móvil: el lector de pantalla oye el `meta` de la fila (tamaño, cantidad, valor), como en la web.
- `Marquee` de `@refy-design/web/motion`: un botón de pausa aparece con el foco del teclado, y un toque en la franja, fuera de enlaces y botones, la detiene y la reanuda. Una franja solo de logos o de texto no tenía dónde enfocar, así que quien usa teclado o toque no podía pausarla.

## [1.28.0] - 2026-12-25

Móvil: `@refy-design/mobile` sigue en 1.15.0 y `@refy-design/a2ui` en 0.5.0; las dos plantillas son solo web.

### Añadido

- Plantilla `contract-01` (Firmar contrato): resumen del contrato de alquiler, el texto completo en un recuadro con desplazamiento, la confirmación de lectura, el `SignaturePad` dibujado o escrito y un botón Firmar que dice lo que falta; después de firmar, el recibo con fecha y hora.
- Plantilla `focus-01` (Foco): foco o pausa y la duración en `Segmented`, un `Timer` en cuenta regresiva y la lista del día al lado; el fin del foco cuenta la sesión y cambia a la pausa. En el teléfono, la lista queda debajo del temporizador.

## [1.27.0] - 2026-12-25

Móvil: `@refy-design/mobile` sigue en 1.15.0 y `@refy-design/a2ui` en 0.5.0.

### Añadido

- `refy check` rechaza una página cuyo `index.html` declara un idioma que no es el inglés cuando ningún archivo monta `LocaleProvider` y hay en pantalla una pieza de Refy con texto propio (`locale-missing`): las etiquetas y los nombres para lector de pantalla salían en inglés en una página en portugués.
- `SiteHeader` incluye el enlace "Saltar al contenido" antes del encabezado, oculto hasta recibir foco, que lleva al elemento de `mainId` o al primer `<main>` (`skipLink={false}` lo desactiva). `refy check` rechaza un enlace de salto escrito a mano en un proyecto que usa `SiteHeader` (`skip-link-duplicate`): el hecho a mano quedaba encima de la marca y reprobaba el área táctil.
- `CardHeader` y `EmptyState` aceptan `titleAs` (`h2`, `h3`, `h4`).

### Cambiado

- El conteo de `CardHeader` y el punto de `Badge` siguen la esquina de `Badge` (`--badge-radius`, luego `--control-group-radius`): en el tema por defecto el conteo era una píldora junto a etiquetas en rectángulo redondeado.
- `ai/instructions.md` indica las piezas de la página de detalle de un registro en un panel: `Breadcrumb`, `PageHeader`, `KeyValueList` y `Table` para el historial, con `BarChart` para un valor por mes y `DateInput` para fechas.
- `CardHeader` y `EmptyState` usan `h2` en el título por defecto (antes, `h3` y `h4` fijos), y el título nunca salta un nivel justo debajo del `h1` de la página. El aspecto no cambia.

### Corregido

- `Table` más ancha que su contenedor (`minTableWidth`) pasa a ser una región enfocable con nombre, y el teclado alcanza las columnas ocultas; antes, axe reportaba `scrollable-region-focusable`. Sin desplazamiento, no añade parada de foco.
- La marca solo en texto en `SiteHeader` mantiene un área táctil de 24 px.
- Un título o región que solo recibe foco por script (`tabIndex={-1}`, sin rol), como el `PageHeader` que recibe el foco tras cambiar de ruta, ya no dibuja el contorno de foco; antes, cada página de panel abría con una caja alrededor del título. Los controles y `role="alert"` mantienen el contorno.
- `Card` dentro de una grilla o flex ya no crece más allá de su columna por contenido ancho: una `Table` con `minTableWidth` dentro de él se desplaza hacia el lado, como fuera. Un panel en un teléfono de 390 px abría con 604 px de ancho.

## [1.26.0] - 2026-12-25

Móvil: `@refy-design/mobile` sigue en 1.15.0 y `@refy-design/a2ui` en 0.5.0; `Figure` es solo web.

### Añadido

- `@refy-design/web/locales/pt` y `@refy-design/web/locales/es`: el mismo `LocaleProvider`, fijo en un idioma. Un sitio en un solo idioma lleva un diccionario en lugar de tres, unos 21 kB comprimidos menos. El `LocaleProvider` de `@refy-design/web` sigue trayendo en, pt y es, para quien cambia de idioma en pantalla.
- `refy-agent theme <nombre> <color>` imprime el tema del mismo generador que `refy_theme_generate`, y la IA deja de derivar fondo, tinta y línea a mano.
- `refy-agent check` rechaza `h1` suelto (el título de la página es `Hero` o `PageHeader`), `h2` a `h6` sueltos (`SectionHeader`, `CardHeader` o la prop de título), fondo pintado con token en el CSS de la página, `img` sin `loading` y `LocaleProvider` de tres idiomas con `locale` fijo.
- `refy-agent check` rechaza color de texto con token por debajo de 4,5:1 sobre `--bg` y `--surface` (`text-contrast`) y, sin `--theme`, encuentra el tema solo en `theme.json`, `src/tema.json` o `src/theme.json`.
- `refy-agent check` rechaza el tema cuyo modo claro deja `--bg`, `--surface`, `--ink-1` a `--ink-3`, `--line`, `--primary` o `--on-primary` al tema por defecto (`theme-incomplete`).
- `refy-agent check` rechaza rutas de React Router cuando ningún archivo revisado monta un enrutador (`router-missing`): la página compila y abre en blanco.
- `refy_translate` muestra las partes de la pantalla a la persona antes de armarla: `show` es una lista en markdown, en portugués, inglés y español, con cada parte en las palabras de la persona, su forma (tarjetas lado a lado, lista en filas, formulario) y el enlace de la vista previa cuando la pieza está decidida; en Claude y ChatGPT la herramienta también dibuja un borrador de la pantalla dentro de la conversación, una franja por parte, con el recurso MCP Apps `ui://refy/screen-parts.html`, con la imagen de cada pieza. Cada opción de una duda también trae `image`. El sitio publica las imágenes de las 184 familias y las 51 plantillas en `refy.design/previews/`.
- `Figure` (Moléculas): imagen o gráfico con un `<figcaption>` de verdad. Dentro de `Prose`, `span="wide"` ocupa toda la columna y `span="bleed"` toda la pantalla, mientras el texto se queda en la medida; con `narrow="scroll"`, la figura estrecha mantiene la imagen más ancha que la columna (`--figure-scroll-width`, 182% por defecto) y se desplaza en horizontal de borde a borde, en un área que el teclado alcanza y que lleva el nombre de la leyenda. Solo en la web: en el celular es diseño de la app. Gracias a @viniciuscoimbra por el pedido (#22).

### Cambiado

- Los temas generados mantienen `--ink-4` en 4,5:1 sobre `--surface-2`, en claro y oscuro. Veinte componentes la usan en texto pequeño, y el título de sección de la `Sidebar` salía con 3,93:1.
- `Stat`: la unidad sigue la escala de texto del tema en cada tamaño, en lugar de 0,55 del valor.
- Dentro del `ThemeProvider`, el enlace sin clase hereda el color de alrededor y lleva subrayado, en lugar del azul del navegador, cuando la app no importa `global.css`.
- `refy_search` y `Refy catalog <necesidad>`: la respuesta de pantalla entera trae `firstQuestion`, la primera pregunta a la persona en portugués, inglés y español, con las partes que tendrá la pantalla y la pregunta de qué falta o sobra; con la lectura, `refy_translate` pide al agente que confirme las partes antes de las dudas. Antes, el agente preguntaba por colores e idioma y la persona solo descubría al final que faltaba una parte que quería.

## [1.25.0] - 2026-12-24

Móvil: `@refy-design/mobile` pasa a 1.15.0 con `Switch` y `Checkbox` aceptando la etiqueta como children; `@refy-design/a2ui` sigue en 0.5.0.

### Añadido

- `refy_translate` (MCP y CLI `Refy translate`): lee un sitio público, un HTML renderizado o una pantalla descrita con palabras y dice, región por región, qué usa Refy ahí: una plantilla entera, una familia lista, una composición, la familia más cercana para extender con lo que se pierde, o una falta. Compara por comportamiento, no por nombre: un select con búsqueda pasa a `Combobox`, un campo con etiqueta de teléfono pasa a `PhoneInput`, un campo de CPF aparece como falta. Para una pantalla descrita con palabras, primero pide la lectura del propio agente (las 51 plantillas y las familias candidatas por región, en formato cerrado) y devuelve el armado cuando esa lectura vuelve: la pieza del agente gana donde la regla solo coincidió en palabras, la de la regla gana donde hay evidencia escrita (marco, campo, HTML observado), y la diferencia vuelve como pregunta con las palabras de la persona, con el enlace de la vista previa de cada opción. La CLI recibe la lectura en `--reading`, en archivo o en JSON en la misma línea.
- `refy_template` (MCP y CLI `Refy template`): las 51 plantillas del sitio entran al catálogo de la IA (`ai/catalog.json` y `ai/templates/`) con sus familias, y `refy_search` devuelve la plantilla cuando la necesidad es una pantalla entera (comprobante Pix, checkout, tablero de tareas, reserva).

### Cambiado

- `refy_search` entiende testimonios, FAQ, precios, equipo, WhatsApp, extracto, saldo, Pix copia y pega, antes y después, tarjeta de crédito y ventas en portugués, español e inglés; antes, "depoimentos" y "CPF" volvían vacíos y FAQ llevaba a `Questionnaire`.
- `refy_search` y `Refy catalog <necesidad>`: cuando la necesidad es una pantalla entera (un tipo de página, tres partes o una plantilla citada por el título), la respuesta trae el pedido de lectura de `refy_translate` y el comando de una línea para enviarla. Antes, un modelo barato llamaba a la búsqueda en cada pantalla y nunca al traductor.
- `refy check` avisa `page-without-translate`, sin reprobar, cuando un archivo arma una página entera (marco de sitio o de app, u ocho familias), para que el agente la compare con `Refy translate`.
- `refy check` rechaza `font-family` y `font-size` apuntados a un token del tema en una página (`typography-local`): el texto va al componente que se encarga de él (`Hero`, `SectionHeader`, `PageHeader`, `Card`, `Stat`), y familia y escala cambian en el tema. `ai/instructions.md` le indica al agente importar `fonts.css` y titular con `Hero`, `PageHeader`, `SectionHeader` o `CardHeader`.

### Corregido

- `Switch` y `Checkbox` también aceptan la etiqueta como children: `<Switch checked onValueChange={setOnly}>Gluten free</Switch>` pasaba la comprobación de tipos y rompía la página con el error #137 de React, porque el texto iba al `<input>`, que no acepta hijos. Web y móvil. `refy check` ahora rechaza children en `Input`, `NumberInput`, `PasswordInput`, `PhoneInput`, `TagsInput`, `TimePicker`, `Combobox` y `Multiselect` y los descarta en tiempo de ejecución; `children` en esos campos queda obsoleto y sale en la 2.0.0.

## [1.24.0] - 2026-12-24

Móvil: `@refy-design/mobile` pasa a 1.14.0 con `Timer`, `DateInput`, `SignaturePad` y el aviso de Copiado del `Input`; `@refy-design/a2ui` sigue en 0.5.0.

### Añadido

- `Timer` (Moléculas): cronómetro o cuenta regresiva que la persona inicia, pausa y reinicia, con vueltas en el cronómetro. Cuenta por el reloj, así que una pestaña en segundo plano o un móvil que se durmió muestra el tiempo correcto al volver; `startedAt` lo hace correr desde una hora que ya empezó, como un pedido en la cocina. El lector de pantalla oye el inicio, la pausa con el tiempo que falta, cada minuto completo, cada vuelta y el final, nunca cada segundo. Web y móvil.
- `DateInput` (Átomos): fecha escrita en campos de día, mes y año, en el orden del idioma, que pasa sola al siguiente campo y acepta la fecha pegada. `value` es "AAAA-MM-DD" leído en hora local; el error dice si la fecha no existe o si está antes o después de `min` y `max`, y espera el año completo. Web y móvil.
- `SignaturePad` (Moléculas): área para firmar con el dedo, el lápiz o el mouse, con línea de base, el nombre de quien firma, Deshacer y Borrar, y "Escribir el nombre" para quien usa teclado y lector de pantalla. El valor es el mismo en la web y en el móvil, y `signatureToSvg` lo convierte en un SVG para guardar o enviar.
- Template "Pix" (`pix-01`): el código de `PixBlock` gana `variant="charge"`, el Pix copia e cola de un cobro: el código QR y el código en un `Input` de solo lectura con `copyable`.
- `SiteHeader` (Organismos): encabezado de sitio público, hecho con `NavigationMenu` y `Drawer`: logo que lleva al inicio, enlaces, una acción que queda en la barra en cualquier ancho y, en pantalla estrecha, los enlaces en un panel detrás del botón Menú. `tone="brand"` pinta la barra con el color de la marca. El encabezado mide su propio fondo y muestra el logo hecho para él (`logo` o `logoInverse`); si solo está el otro, el logo de imagen va sobre una placa del tono contrario, y el logo claro ya no desaparece en la barra clara. Solo web: en la app, la navegación viene del enrutador.
- `Section` recibe `width`: `content` (72rem) para texto y formularios, `wide` (90rem) para grillas y galerías, `full` de borde a borde, leídos del tema (`--section-width-content`, `--section-width-wide`). Con ella, ninguna página escribe su propio contenedor con max-width; el valor por defecto `auto` mantiene el ancho actual.

### Cambiado

- El `Input` con `copyable` muestra "Copiado" junto al botón durante 2 segundos, y el lector de pantalla lo anuncia; copiar otra vez dentro de los 2 segundos reinicia la cuenta. El `Input` del móvil hace lo mismo con `announceForAccessibility`.
- `Countdown`: las cajas de `variant="boxes"` mantienen el mismo ancho cuando llega la fuente del tema, así que el temporizador ya no salta al cargar. Las cajas quedaron un poco más anchas.
- Sitio: las páginas Para IAs (MCP, Plugin, CLI, A2UI y Design system agéntico) se cargan al abrirlas, no junto con la home. El JavaScript de la primera carga de la home pasó de 256,6 kB a 241,9 kB gzip.

### Corregido

- Tema Vidrio: en un navegador sin tarjeta gráfica (WebGL dibujado por software, como en las máquinas de CI), el tema pasa a usar el aspecto de CSS en vez de redibujar la página, lo que la trababa por segundos. Abrir una plantilla con Vidrio en ese caso bajó de 4,2 s a 1,6 s.

## [1.23.0] - 2026-12-24

Mobile: `@refy-design/mobile` pasa a la 1.13.0 con `ModifierGroup` (la 1.12.0 está solo en la etiqueta pública 1.22.0, que no llegó a npm), y `@refy-design/a2ui` pasa a la 0.5.0 con las 16 piezas nuevas.

### Añadido

- `ModifierGroup` (Moléculas): adicionales de un producto del menú, como en las apps de delivery. Un grupo por pregunta con la regla bajo el nombre ("Obligatorio · elige 1", "Elige hasta 2 · 2 gratis"); radios, casillas o contadores de cantidad salen de `min`, `max` y el `max` de cada opción. Las opciones agotadas reciben el foco pero no se pueden elegir, una opción elegida puede abrir grupos dentro y `freeCount` deja gratis las unidades más baratas. Funciones puras dan a la pantalla el precio de los extras y los grupos obligatorios que faltan. Misma API en `@refy-design/mobile`. Beta: la prueba con IA aún no se midió.
- Template "Producto con adicionales" (`menu-item-01`, Tienda): obligatorios primero, total con extras por la cantidad, y Agregar se desplaza al primer grupo con problema y pone el foco allí. Estados cargando y agotado.
- `TableOfContents`: `orientation="horizontal"` convierte el riel en una franja que se desplaza de lado, queda fija arriba con `sticky` y trae la sección activa a la vista, como la barra de categorías de un menú en el celular. Mismo scrollspy y `aria-current="location"`. Solo en la web, como antes. Vuelve a Beta, porque la API cambió.
- Template "Pix" (`pix-01`, Cuenta): enviar un Pix como pide el Banco Central de Brasil, con un solo campo para cualquier clave, quien recibe con nombre completo y CPF enmascarado y sin sucursal ni cuenta, revisión que puede programar, contraseña o biometría y los textos de error del Banco Central; saldo insuficiente solo al final.
- Template "Comprobante Pix" (`pix-receipt-01`, Cuenta): confirmado, programado o en análisis, con quien pagó y quien recibió, monto, descripción, el EndToEndID con botón de copiar y la hora con segundos en hora de Brasilia. Solo el botón Compartir.
- Template "Menú de la tienda" (`menu-01`, Tienda): portada de la tienda, búsqueda, una sección por categoría y la bolsa en el pie; las categorías son un riel lateral en pantalla ancha y una franja fija en el celular. La categoría agotada desaparece; búsqueda vacía, tienda cerrada y carga tienen su propio estado.
- A2UI: `@refy-design/a2ui` suma 16 piezas de 12 familias que ya existen en la web y en el móvil: Stat, LineChart, AreaChart, BarChart, DonutChart, Sparkline, Avatar, GeoAreaPicker, Rating, KeyValueList, EntityCard, ProgressBar, Table, DeliveryTracker, ImageGallery e InstallmentPicker, con el mismo JSON en ambos. Lo que el componente recibe como función pasa a ser dato: los gráficos y las columnas de Table reciben `format`, opciones de `Intl.NumberFormat`; el clic en una fila de Table guarda el id de la fila en `selected` y envía `action`; cada acción de EntityCard es `{label, action}`; los slots `chart` de Stat y `map` de GeoAreaPicker reciben el id de otra pieza. Rating, InstallmentPicker y GeoAreaPicker guardan la elección con `{"@path"}`.
- Docs: `PaymentCardInput` queda fuera del catálogo A2UI porque el número y el CVC de la tarjeta no pueden pasar por el modelo de datos del agente; su ficha (en portugués, inglés y español) y el README del paquete lo dicen e indican en su lugar la acción "Pagar con tarjeta": un `Button` con un evento que la app maneja abriendo su propio campo de tarjeta.

### Cambiado

- Publicación: el sitio solo sube cuando npm ya sirve la misma versión. `promote.mjs publicar` ahora solo envía; `promote.mjs site X` comprueba `npm view @refy-design/web@X` antes del despliegue, y el mismo comando con una versión anterior devuelve el sitio a ella.

### Corregido

- 1.22.0 no llegó a npm: en el CI público, que ejecuta Chromium en Linux sin GPU, el tema Vidrio vuelve a dibujar la vista previa cuando la ventana de la prueba crece y traba la página por segundos, y las pruebas de bento-01 agotaron su espera de 5 s. Las pruebas ahora agrandan la ventana antes de esperar y aguardan a que la página se calme; la corrección en el propio tema Vidrio llega en una versión posterior. Todo lo de la 1.22.0 (web) y del mobile 1.12.0 está en la 1.23.0 y en el mobile 1.13.0.

## [1.22.0] - 2026-12-23

Mobile: `@refy-design/mobile` acompaña en la 1.12.0 con los cambios de esta versión que valen en el celular (las mismas props de la web donde existen allí), y `@refy-design/a2ui` se queda en 0.4.0.

### Añadido

- Editor de tema: Empezar con un color recibe el color de la marca y arma el modo claro y el oscuro de una vez (superficies, texto, acción principal, líneas y las ocho series de gráfico), con el mismo generador y el contraste medido de `refy_theme_generate`, en el Playground y en el panel Personalizar del sitio.
- Docs: los Fundamentos ganan la página Dirección de escritura en portugués, inglés y español: cómo activar la lectura de derecha a izquierda con `dir="rtl"` o `Direction`, los mismos componentes lado a lado en las dos direcciones, qué se refleja, qué aún no se refleja (Slider, Range y el Switch del Material vidrio) y las propiedades lógicas de CSS para usar en tu pantalla.
- Storybook: un control en la barra cambia cualquier historia entre izquierda a derecha y derecha a izquierda.
- `AccessibilityPanel` (Organismos): comodidad de lectura para toda la página además del mínimo WCAG: tamaño del texto, espaciado del WCAG 1.4.12, fuente legible, alineación a la izquierda, alto contraste, escala de grises, saturación, colores invertidos, modo lectura, menos movimiento y lectura en voz alta con la voz del propio navegador, más perfiles para baja visión, daltonismo, TDAH y lectura cómoda. Todo empieza desactivado, sigue el tema y queda guardado en el navegador; `comfortBootScript()` en el `<head>` lo aplica antes del primer pintado. Solo en la web: en el celular estos ajustes son del sistema. Gracias a @iosbilario por la propuesta del paquete de accesibilidad (#21).
- `AccessibilityPanel`: Libras bajo demanda con `vlibras`. La opción abre VLibras, el traductor de portugués a la lengua de señas brasileña del gobierno de Brasil, descargado de vlibras.gov.br solo cuando la persona lo elige, nunca antes; `{ src }` carga una copia tuya. Gracias a @iosbilario (#21).
- Docs: la página Accesibilidad de Fundamentos recibe un checklist WCAG 2.2 AA (cada criterio, lo que hace Refy y lo que queda contigo, con la ABNT NBR 17225 sobre la misma base) y un modelo de declaración de accesibilidad, en portugués, inglés y español. Refy ayuda a que un sitio sea conforme; quien declara la conformidad es el dueño del sitio.
- Docs: la página Accesibilidad de Fundamentos gana la sección Panel de comodidad en portugués, inglés y español.
- `onValueChange` en los siete campos que dibujan un control nativo (`Input`, `Textarea`, `Select`, `Checkbox`, `Switch`, `PhoneInput`, `PostalCodeInput`): recibe el valor (un `string`, o un `boolean` en `Checkbox` y `Switch`), como el `onChange` de los demás campos. Su `onChange` sigue recibiendo el evento nativo.
- `tone: "danger"` en los elementos de `Menu`, las opciones de `SplitButton` y las acciones de `FabMenu`, el mismo nombre que usan `Badge`, `Callout` y `BulkActionBar`, en web y móvil.
- `Card` acepta `padding="lg"` y `Accordion` acepta `size="md"` (lo mismo que `"default"`), así ambos siguen la escala `sm`, `md`, `lg` de las demás familias, en web y móvil.
- Docs: cada ficha de componente gana la sección Tipos en portugués, inglés y español, con los campos o los valores aceptados de cada tipo que citan sus propiedades (320 tipos en 128 familias, como `TabItem`, `MenuEntry` y `BadgeTone`). `ai/components/*.json` y `refy_component` los llevan en `types`.
- Kit de IA: `ThemeProvider` y `LocaleProvider` tienen sus props y tipos en `ai/providers.json`, y `Refy component` y `refy_component` responden por ellos.
- `Modal` acepta `onOpenChange`, que recibe `false` al cerrar, el mismo nombre que usan `AlertDialog`, `Drawer` y `Popover`, en web y móvil. `onClose` sigue funcionando y ahora es opcional.
- `Table` acepta `selectable`, `selectedKeys`, `onSelectionChange` y `rowTone`, en web y móvil: una casilla por fila, con la del encabezado marcando todas las filas filtradas, y un tono que tiñe la fila entera. Las seis sesiones de IA que armaron una tabla en la prueba del lote 2 informaron que faltaban la selección y el destaque de fila.
- `Checkbox` acepta `indeterminate`, para un "Seleccionar todo" con solo parte de los elementos marcados: dibuja una raya y el lector de pantalla oye "mixto", en web y móvil. En la prueba de IA, las seis pantallas de "Seleccionar todo" tocaban el DOM a mano para lograrlo.
- `Checkbox` acepta `error`, como los otros campos: el texto aparece debajo de la etiqueta y la casilla queda marcada como inválida, en web y móvil.
- `AlertDialog` acepta `confirmDisabled`, que deja el botón de confirmar desactivado hasta que se cumpla una condición, como escribir el nombre del proyecto, en web y móvil. En la prueba de IA, las tres pantallas de Sonnet de ese caso cambiaban `AlertDialog` por `Modal`.
- `Select` acepta `placeholder` en la web, como en móvil: una primera opción vacía que pide la elección y que `required` rechaza.
- `DatePicker` acepta `isDateDisabled`, como `Calendar`: fines de semana, feriados o días agotados no se pueden elegir, en web y móvil. En la prueba de IA, cada sesión que debía saltar fines de semana cambió `DatePicker` por `Calendar`.
- `FileUpload` acepta `maxFiles`, que limita la lista y dice el límite cuando una selección lo supera, y `fileProgress`, una barra de progreso por archivo durante la subida, en web y móvil.
- `Textarea` acepta `showCount`: el contador debajo del campo muestra los caracteres escritos, y el límite cuando hay `maxLength` (`42/280`), en web y móvil.
- `ProgressBar` acepta `label`, el texto sobre la barra que también la nombra para lectores de pantalla, y `showValue`, el porcentaje a la derecha, en web y móvil.
- `SettingsSubnav` acepta `onChange` y `defaultActiveHref`, para cambiar de sección en una pantalla sin rutas: el clic marca el elemento y devuelve su `href`, en web y móvil.
- `PostalCodeInput` acepta `label`, `hint`, `required` e `id`, como los otros campos, en web y móvil (`id` en la web). Las dos sesiones de IA de la prueba combinada lo envolvieron en un `div` para enlazar un resumen de errores.
- Las opciones de `Multiselect` aceptan `avatar` y `description`, como en `Combobox`, para elegir personas; la búsqueda también lee la descripción, en web y móvil.
- `GuestPicker` acepta filas de la app, como habitaciones: cualquier otro `id` en `categories`, con `label` y `unit`. No cuentan como huéspedes ni piden un adulto (`needsAdult`), en web y móvil.
- `ButtonGroup` acepta `selection="none"` para acciones sueltas, como Deshacer y Rehacer, sin botón activo y sin `aria-pressed`, en web y móvil.
- `MaskedValue` acepta `copyable` y `onCopy`: un botón de copiar junto al ojo que copia el valor real aunque esté oculto, en web y móvil (en móvil la app copia en `onCopy`).
- Los elementos de menú aceptan `description`, una segunda línea debajo del nombre, en `Menu`, `NavigationMenu`, `ContextMenu` y las otras familias que reciben `MenuEntry`, en web y móvil.
- `Topbar` acepta `composition="plain"`, una barra sin búsqueda, pestañas ni segmentos.
- `AppShell` acepta `bottomNav`: una barra que aparece abajo con 720 px o menos, en lugar del Sidebar.
- `Fab` y `FabMenu` aceptan `placement` (`bottom-end`, `bottom-start`), que fija el botón en una esquina inferior de la pantalla sobre el área segura, en web y móvil.
- `Button` acepta `variant="link"`: solo texto en el color de acción, sin fondo, borde ni altura de control, para un "Ver todo" al final de un encabezado, en web y móvil. Las dos sesiones de IA de la prueba combinada usaron `ghost` para eso.
- `PlanCard` acepta `media`, una foto o portada pegada a la parte superior de la tarjeta, en web y móvil.
- `Countdown` acepta `format="dhm"`, sin segundos, con los minutos redondeados hacia arriba, en web y móvil.
- `ToastRegion` acepta `position="bottom-center"` y `"top-center"`, en web y móvil.
- `UsageMeter` acepta `display="percent"`, que escribe solo la parte del límite, como "42%" para carga de CPU, en web y móvil.
- `DangerZoneRow` acepta `actionVariant="secondary"` para una acción que se puede deshacer, como Archivar, junto a un Eliminar, en web y móvil.
- `SetupChecklist` acepta `countMode="remaining"`, que cuenta los pasos que faltan ("Quedan 3 de 5") en lugar de los completados, en web y móvil.
- `IntentComposer` acepta `rows` y `submitOnEnter` para la caja compacta de un chat: Enter envía y Shift+Enter corta la línea, en web y móvil. Las dos sesiones de IA de la prueba combinada armaron la caja de chat a mano.
- `Message` acepta `footer`, para Reactions o acciones debajo del globo, alineadas con él, en web y móvil.
- Los pasos de `Trace` aceptan `content`, contenido libre como una lista de archivos o enlaces, y `detailLanguage` para `detail`, que ahora es opcional, en web y móvil.
- `LogViewer` acepta `onLineSelect` y `selectedLine`, para elegir una línea y mostrar su detalle junto al log, en web y móvil.
- `InlineEdit` acepta `activateOn="doubleClick"`, para una celda de tabla donde un clic selecciona la fila, en web y móvil.
- `KeyValueEditor` acepta `keyLabel`, `valueLabel`, `addLabel`, `keyPlaceholder` y `valuePlaceholder`, para pares que no son variables, como metadatos de archivo, en web y móvil.
- `AudioPlayer` acepta `playbackRates`, un botón de velocidad, y `playing`, `onPlayingChange` y `onTimeUpdate`, para reflejarlo en un MiniPlayer, en web y móvil. Las dos sesiones de IA de la prueba combinada tocaron el `<audio>` interno para esto.
- `Modal` acepta `fullScreen`, para una foto o un video a pantalla completa, en web y móvil.
- `EntityCard` acepta `imageShape="avatar"` y `"logo"`, una foto redonda pequeña o un logo cuadrado sobre el título en lugar de la portada, en web y móvil.
- `CommentThread` acepta `resolved` y `onResolvedChange`: "Resolver" y "Reabrir", y una conversación resuelta no acepta respuestas nuevas, en web y móvil.
- `DeliveryTracker` acepta `stageTimeFormat`, para mostrar la fecha junto a la hora de cada etapa en una entrega de varios días, en web y móvil.
- `Matrix2x2` acepta `showLabels`, que escribe cada nombre junto a su punto, en web y móvil. Las dos sesiones de IA de la prueba combinada mantenían una lista aparte para nombrar los puntos.
- `Questionnaire` acepta `value`, `defaultValue` y `onChange`, para guardar un borrador de las respuestas y recuperarlo, en web y móvil.
- `SeatMap` acepta `adjacent`, que mantiene los asientos de un grupo juntos en la misma fila, en web y móvil.
- `Input` acepta `copyable` y `onCopy`: un botón de copiar al final del campo, para un enlace de invitación o una clave de API, en web y móvil.
- `DecisionDeck` (`SwipeDeck`) y `DecisionActions` (`PropertyActionGroup`) aceptan `actions`, para mostrar solo rechazar y elegir sin Guardar, y la fila acepta `labels`, en web y móvil. Las dos sesiones de IA de la prueba combinada no podían ocultar Guardar.
- `InlineEdit` acepta `headingLevel`, para que un título de página editable siga siendo un encabezado, en web y móvil.
- `OverflowList` acepta `readOnly`, para etiquetas: texto simple, y el "+N" lista las ocultas sin acciones, en web y móvil.
- `Topbar` acepta `logo`, el logo o el nombre de tu producto en lugar de la marca Refy.
- `refy_validate` en el servidor local ejecuta el TypeScript del proyecto (5 o 7) en la pantalla y devuelve cada error de tipo en `types.errors`, con línea, código y mensaje, como `.startsWith` en un `string | Date`. La revisión del contrato sola no veía estos errores. El servidor remoto no revisa tipos y lo dice en `types.reason`.
- Docs: cada página de componente gana la sección Prueba con IA en portugués, inglés y español: una IA arma tres pedidos fijos solo con el catálogo, tres veces en un modelo fuerte y tres en uno ligero, y la tabla muestra fecha, versión, modelo, pantallas correctas y cada error. Una familia sin prueba dice que aún no se midió; Menu, Input y Agenda son las tres primeras. `refy_component` trae los resultados en `aiTests`. Una familia nueva, o con la API cambiada, solo queda estable con 9 de 9 pantallas correctas en el modelo fuerte; las 63 familias que ya eran estables siguen estables hasta que falle una prueba registrada.

### Cambiado

- Docs: la ficha de BrandLogo decía que pasaras tu marca en `brand`, que solo acepta "refy"; ahora dice que pases tu logo en `children`.
- Kit de IA: un atributo HTML heredado aparece en la ficha solo cuando es del control de formulario que dibuja el componente. `Button`, `Avatar` y otras familias que no son campos dejan de listar `value`, `defaultValue` y `onChange`; `Checkbox` y `Switch` listan `checked` y `defaultChecked`, y su `onChange` nativo dice que se lea `event.target.checked`.
- `PlanCard` ya no lista `children` entre sus props: la tarjeta nunca los mostraba. Usa `media` para una portada.
- `ContextMenu` ya no dibuja un marco discontinuo ni relleno alrededor del área: el área toma el tamaño de `children` y acepta `className` y `style` en la web.
- Kit de IA: las páginas de `Input` y `Textarea` listan `maxLength` y `minLength`, y la de `Button` lista `form`; la página de `Sidebar` explica `defaultCollapsed` y el menú de cuenta por defecto, y la de `PlanCard` explica `highlighted` y `highlightLabel`. En la prueba combinada de IA, las sesiones cortaron texto a mano y cambiaron un submit por `onClick` porque las páginas no los listaban.
- `Refy catalog` y `Refy search` muestran primero las familias encontradas y al final la lista de colecciones, así quien corta la salida se queda con la respuesta.
- `Callout` acepta un aviso sin `title`: el texto de `children` queda solo, en web y móvil. Tres de las 80 pantallas medidas lo escribieron así y no compilaban.
- Derecha a izquierda: el CSS de los componentes pasa a usar propiedades lógicas (inicio y fin en vez de izquierda y derecha), así que márgenes, bordes, esquinas redondeadas, alineación de texto y posiciones se reflejan con `dir="rtl"`. `npm run check` reprueba cualquier izquierda o derecha física nueva en el CSS de los componentes sin motivo escrito en `scripts/logical-css-exceptions.json` (22 familias mantienen una: eje de gráfico, posición calculada en JavaScript y props `side="left"`/`"right"`).
- Teclado de derecha a izquierda: en `Tabs`, `Segmented`, `Menubar`, `Calendar`, grupos de `Chip`, `ChoiceCard`, `Rating`, `TreeView`, `WizardStepper` y `DataGrid`, la flecha izquierda avanza y la derecha retrocede con `dir="rtl"`, como piden las prácticas de autoría de WAI-ARIA; en `TreeView` la flecha izquierda abre la carpeta. `Switch` desliza la manija a la izquierda cuando está encendido.
- `Input`: un prefijo como `example.com/` mantiene el orden de los caracteres con `dir="rtl"`.
- Madurez de los componentes: `Switch` y `ColorField` pasan a Estable con las nuevas pruebas de interacción que ejecutan axe; el sello de la Docs ahora cuenta 65 familias estables y 114 Beta.

### Obsoleto

- `danger: true` en los elementos de `Menu`, las opciones de `SplitButton` y las acciones de `FabMenu`: use `tone: "danger"`. Sigue funcionando.

### Corregido

- `refy check`, `Refy inspect` y `refy_validate` funcionan con TypeScript 7, que `npm install typescript` instala desde 2026. Antes se negaban a funcionar y pedían TypeScript 5.
- `ActivityTimeline` ya no rompe la pantalla cuando el `timestamp` de un evento es texto que no es una fecha ("hace 10 min"): muestra el texto tal como está escrito, después de los eventos con fecha, en web y móvil.
- Docs: la ficha de `Badge` llamaba a los tonos "warning" y la de `ProgressBar` "warning" y "danger"; los tipos son `warn` y `critical`. El kit de IA lleva los nombres correctos.
- Kit de IA: las fichas de los campos listan `required`, `name`, `autoComplete`, `inputMode`, `aria-describedby` y `aria-invalid`, que pide la guía de formularios, y `Callout` lista `role` y `tabIndex`, que usaba su propio ejemplo de error.
- Kit de IA: `ai/instructions.md` mandaba Deshacer solo al `Snackbar`, y la ficha de `Toast` lo ofrecía en el toast. Ahora Deshacer va en un `Toast`, o en un `Snackbar` cuando la pantalla decide dónde queda y cuándo sale.
- `SortableList` y `Resizable` funcionan sin arrastrar (WCAG 2.5.7). En `SortableList`, un toque en el asa toma el elemento y un toque en otra asa lo suelta en ese lugar. En `Resizable`, un toque en el divisor lo toma y el siguiente toque, en cualquier panel, lo lleva hasta allí; `Enter` recoge el primer panel hasta `min` y devuelve el tamaño que tenía, como en el splitter de la APG.
- Etiqueta en el nombre (WCAG 2.5.3): `UserMenu`, `WorkspaceSwitcher`, `Coverflow` y la búsqueda del `Topbar` toman el nombre de un texto en lugar de `aria-label`, y el nombre contiene el nombre o la etiqueta visible; las iniciales del avatar y el atajo `⌘K` quedan fuera, leídos como foto de la persona y como pista. Los botones de `AvatarGroup` dicen el nombre completo, como antes. El lector de pantalla oye los mismos nombres que antes. Los chips de `GeoAreaPicker` empiezan por la palabra del botón, como en "Incluir Vila Clóris en la búsqueda". Gracias a @iosbilario por la propuesta del Accessibility Pack (#21).
- Los puntos de foto de `PropertyMedia`, que también usan `PropertyCard` y `SwipeDeck`, tienen un área táctil de 24 × 24 px (WCAG 2.5.8). El punto sigue dibujado con 8 px; ahora los puntos quedan a 24 px entre sí y, con más de siete fotos, la fila muestra siete puntos que siguen a la foto actual.
- `ButtonGroup` ya no define `aria-orientation`, que no es válido en `role="group"`. `Matrix2x2` es un `group` en lugar de `img`, porque sus puntos reciben foco.
- `Tabs` con la primera pestaña desactivada y sin `defaultValue` ahora selecciona la primera pestaña activa, y el Tab llega a la lista; la parada del Tab nunca cae en una pestaña desactivada.
- `HoverCard` abierto con el puntero ahora se cierra con Esc, esté donde esté el foco (WCAG 1.4.13).
- `Rating`: `Delete` o `Backspace` borra la valoración, como ya hacía el clic en la estrella elegida (WCAG 2.1.1), y el `Rating` interactivo pequeño (`size="sm"`) tiene estrellas de 24 × 24 px para tocar (WCAG 2.5.8); la estrella sigue dibujada con 14 px.
- `UsageMeter` en estado de aviso muestra el número en `--weak-ink`: sobre blanco pasó de 2,1:1 a más de 4,5:1. Las casillas de `Otp` usan el borde de campo del tema (`--field-border`), como `Input`.
- Tema Vidro, modo oscuro: las etiquetas de `Segmented` (nuevo gancho `--segment-color`) y el texto del `Button` de peligro ahora superan 4,5:1, en reposo, con hover y al presionar.

## [1.21.0] - 2026-12-22

Mobile: `@refy-design/mobile` no acompaña y queda en 1.11.0, y `@refy-design/a2ui` queda en 0.4.0; solo web: documentación y catálogo de los agentes, sin cambios en los componentes.

### Añadido

- Docs: cada ficha de componente muestra un sello de madurez en portugués, inglés y español: Estable (63 familias) o Beta (116), y en Beta lo que falta para ser estable.
- Docs: cada ficha de componente gana la sección Tokens del componente en portugués, inglés y español, con los tokens de tema que llevan el nombre del componente (53 familias, Button con 43) y el valor por defecto de cada uno cuando el tema no lo define, como las tablas de tokens por componente de Carbon y Polaris.

### Cambiado

- La madurez de los componentes ahora se calcula por la evidencia en `scripts/maturity-evidence.mjs`: la familia es estable (`estavel`) cuando tiene prueba de interacción marcada que ejecuta axe y ficha con cómo usar y alternativas; si no, es Beta (`experimental`), con `gaps` que lista lo que falta. `ai/catalog.json`, `refy_component` y `refy-agent` traen los estados nuevos; antes, todas las familias estaban en `nao-avaliado`. `agent:check` reprueba cuando el registro deja de coincidir con la evidencia.

## [1.20.0] - 2026-12-21

Mobile: `@refy-design/mobile` acompaña en la 1.11.0 con las mismas ocho familias y la ruta `./motion`. `@refy-design/a2ui` pasa a la 0.4.0.

### Añadido

- `WeekCalendar` (Organismos): cuadrícula de horas de la semana con eventos lado a lado cuando se superponen, una línea en la hora actual y arrastrar para mover o estirar un evento por pasos, como en Google Calendar. Todo arrastre tiene su par en el teclado (las flechas mueven, Shift y flechas estiran) y el nuevo horario se anuncia una vez.
- `DataGrid` (Organismos): tabla editada celda por celda con las teclas de hoja de cálculo (flechas, Enter o F2 para editar, Tab, Esc, Supr, Shift y flechas para seleccionar), copiar y pegar varias celdas como texto separado por tabulaciones y validación por columna, como en Airtable y Google Sheets.
- `LogViewer` (Organismos): registro en tiempo real con números de línea, niveles en texto y color, búsqueda con las coincidencias contadas, filtro por nivel y un modo de seguir el final que se detiene cuando subes, como en las páginas de despliegue y de CI. Reutiliza `VirtualList` para miles de líneas y anuncia los errores nuevos, no cada línea.
- `KeyValueEditor` (Moléculas): variables de entorno en filas de clave y valor, con validación de la clave, duplicadas marcadas, valores ocultos con `MaskedValue` y un archivo .env entero pegado en filas.
- `GuestPicker` (Moléculas): adultos, niños, bebés y mascotas con un `NumberInput` cada uno dentro de un `Popover`, límites por grupo y en total y un resumen con plurales en el idioma de la página, como en Airbnb.
- `PropertyPicker` (Moléculas): estado, prioridad, responsable, fecha y etiquetas editados en el lugar, cada uno en un botón compacto que abre una lista con búsqueda o un calendario, con atajos de teclado, como en Linear.
- `PresenceAvatars` (Moléculas) con `PresenceCursors`: quién está mirando ahora, con un color fijo por persona, ausente mostrado sin depender del color y el resto en una lista "+N", además de cursores de colores con nombre que el lector de pantalla omite, como en Figma y Google Docs.
- `ImageCropper` (Organismos): recorte de foto de perfil con arrastre, zoom con el control deslizante, la rueda o el pellizco, teclado completo y un resumen breve en vivo del zoom y la posición. `cropImage` y `cropImageToDataURL` se exportan y dibujan el recorte con un canvas.
- Docs: Patrones gana Datos y gráficos en portugués, inglés y español: qué gráfico responde cada pregunta (Table, LineChart, BarChart, DonutChart, AreaChart, Sparkline, D3Chart), números a la derecha con `align="num"`, orden y selección en lote, los ocho colores de serie y lo que recibe el lector de pantalla, con tabla y gráfico de barras vivos con los mismos datos.
- Docs: Patrones gana Carga y estado vacío y Avisos en portugués, inglés y español: qué indicador usar en cada espera (Skeleton, Button cargando, ProgressBar, Spinner) y cómo lo oye el lector de pantalla, los tres tipos de vacío, y qué aviso sirve en cada caso (error de campo, Callout, Toast, Snackbar, AlertDialog, Tooltip) con cuánto tiempo queda cada uno. Las mismas reglas van al kit de IA.
- Docs: sección Patrones, empezando por Formularios y validación en portugués, inglés y español: estructura, campo obligatorio y opcional, cuándo validar, el resumen de errores que recibe el foco al enviar y errores del servidor, con un formulario vivo. Las mismas reglas van al kit de IA (`ai/instructions.md`).
- Docs: Fundamentos gana la página Contenido en portugués, inglés y español: voz, etiquetas de botón y enlace, mensajes de error, estado vacío, confirmación, fechas y números y los textos incluidos de los componentes, con una tabla "en vez de / escribe". Las mismas reglas van al kit de IA (`ai/instructions.md`), y el agente escribe el texto de la interfaz de la misma forma.
- Docs: los Fundamentos ganan la página Estados en portugués, inglés y español: pasar el mouse, foco del teclado, presionado, seleccionado, deshabilitado y arrastrando, con el aspecto de cada uno, un Button vivo en cada estado y cómo se mide el presionado.
- Docs: los Fundamentos ganan la página Densidad en portugués, inglés y español: los niveles compacto, por defecto y cómodo, el valor de cada token en cada nivel y cuándo usar cada uno.
- Docs: sección Fundamentos con cuatro páginas, Color, Espacio, Forma y Elevación y capas, en portugués, inglés y español. Cada página lista los tokens por rol, dice cuándo usar cada uno y dibuja las muestras con el tema en uso; Color muestra el contraste WCAG medido de cada par que usan los componentes, en claro y oscuro.
- Docs: Fundamentos suma la página Accesibilidad en portugués, inglés y español: foco visible, alto contraste de Windows, contraste de color, teclado, movimiento reducido y lo que queda con quien arma la pantalla.
- Plantillas `week-01` (Semana), `spreadsheet-01` (Hoja de cálculo), `deploy-01` (Despliegue), `issue-01` (Issue) y `team-chat-01` (Chat de equipo), y la categoría Operaciones en la lista de plantillas.
- `@refy-design/a2ui` 0.4.0: el catálogo A2UI pasa de 36 a 43 piezas con WeekCalendar, GuestPicker, DataGrid, PropertyPicker, LogViewer, KeyValueEditor y PresenceAvatars, en la web y en React Native. ImageCropper queda fuera: el resultado útil es el archivo recortado, que solo la app puede generar. Requiere `@refy-design/web` 1.20 o posterior y `@refy-design/mobile` 1.11 o posterior.
- `@refy-design/mobile/motion` (camino opcional, sin dependencia nueva): los mismos resortes de Material 3 para el `Animated` de React Native, con `Reveal`, `Counter`, `PressScale`, `MotionArea` y `springConfig`, que convierte la razón de amortiguación de Compose en el coeficiente de `Animated.spring`. Todo se detiene con el movimiento reducido del sistema.
- Sitio: abrir un template desde la vitrina de Templates es una View Transition. La vitrina sale y el template entra justo después, sin las dos pantallas superpuestas. Con movimiento reducido, el cambio es directo.
- `curtain` en `@refy-design/web/motion`: el panel se abre en un círculo que nace del botón que lo llamó y se cierra de vuelta en él. /docs/movimento muestra un menú a pantalla completa con enlaces que suben en secuencia y una portada de carga que cuenta hasta 100 y sube.
- Movimientos de galería en `@refy-design/web/motion`: `morph` hace que la foto grande nazca de la miniatura y vuelva al cerrar, `wipe` trae la siguiente diapositiva por una cortina de clip-path, y `reveal` suma las entradas `clip-down`, `clip-right` y `circle`. /docs/movimento muestra una cuadrícula que se abre a pantalla completa y un slideshow.
- `@refy-design/web/motion` (camino opcional, sin dependencias): los resortes de Material 3, tomados del código de Compose, se vuelven curvas `linear()` en `@refy-design/web/motion.css`, en los esquemas standard y expressive, con `Reveal`, `SplitText`, `Magnetic`, `Tilt`, `Counter`, `Marquee`, `useFlip` y `MotionArea` para React y los mismos movimientos como funciones (`animate`, `reveal`, `splitText`, `inView`, `flip`, `viewTransition`). Todo se detiene con movimiento reducido, y el punto de entrada principal no crece. Docs: /docs/movimento.

### Cambiado

- `refy_theme_generate` (MCP) y el editor de temas: las ocho series de gráfico ahora salen con matices distintos a partir del color de la marca, cada una con 3:1 o más contra la tarjeta y la página. Antes, las series 2 a 6 eran tonos más claros de la marca, y la 6 quedaba casi blanca (1,1:1) en modo claro. `refy_theme_validate` ahora avisa (`chart-contrast`) cuando una serie del tema queda por debajo de 3:1, sin reprobar el tema.
- Estado presionado: 33 componentes (Tabs, Calendar, Table, Reactions, Breadcrumb, WizardStepper y otros) ahora muestran una capa del color del contenido al 10% mientras están presionados, como la state layer de Material 3 (`--state-pressed-layer`). En las fichas, 193 de 374 controles no cambiaban nada al presionar; quedan 53, 24 de ellos portadas de foto, video y avatar que responden abriendo algo.
- `refy_theme_generate` (MCP): `density` ahora también ajusta botón de icono, chip, chip de selección, fila de árbol, ítem de OverflowList y celda de tabla. Antes solo cambiaban botón, campo y relleno de tarjeta, y un tema compacto quedaba con chips, filas y botones de icono a la altura por defecto.
- Sitio: las páginas y ejemplos que se descargan bajo demanda (catálogo de componentes, plantillas, Playground, gráficos, Fundamentos, blog, editor de tema, Playground A2UI) ahora muestran un Skeleton con la forma del contenido, en lugar de la línea "Cargando…" o de un área vacía. La frase sigue para lectores de pantalla.

### Corregido

- `LogViewer`: la columna queda sujeta al ancho del componente. En un móvil de 320 px, la barra (búsqueda, contador y botón) la ensanchaba más allá de la caja y la página se desplazaba de lado (visto en deploy-01 con las fuentes de Linux).
- `PaymentCardInput`: la disposición en una fila o apilada ahora la mide el componente, no una container query. Dentro del fieldset, Chromium a veces dejaba los campos sin layout tras un cambio de foco (altura 0), y el campo en el que se escribía perdía el foco.
- `ActivityItem` compacto: en un contenedor angosto (420 px o menos) la hora pasa debajo del título. Antes, la hora mantenía todo su ancho al lado del título y los nombres largos se partían letra por letra; en cualquier ancho el título nunca queda más angosto que su palabra más larga.
- Plantilla `bank-01` en el celular: los atajos Transferir, Pagar y Cobrar crecen desde su propia etiqueta y pasan a una segunda fila en vez de cortar el texto.
- `Prose`: una `Table` de Refy dentro de texto escrito con `Prose` mantiene sus propias celdas. Prose alineaba toda celda al inicio y ganaba al `align="num"`, y los números de las tablas de la Docs quedaban a la izquierda; el estilo de tabla de `Prose` ahora tiene especificidad cero y sigue valiendo para tablas escritas en el texto.
- Las series de gráfico de los temas Cobalto, Fluido, Terracota y Vidro y del tema del sitio ahora tienen 3:1 contra la tarjeta y la página (WCAG 1.4.11). Series claras como `--chart-senary` quedaban entre 1,2:1 y 1,6:1 y desaparecían del fondo; el matiz queda y solo cambia la claridad. `check-themes` ahora mide todas las series.
- `AppShell`: un enlace "Saltar al contenido" es la primera parada del Tab y lleva el foco al contenido; la `Topbar` ahora queda fuera del `<main>`, como encabezado de la página, la navegación del `Sidebar` tiene nombre, y la página reserva la altura de la `Topbar` al desplazarse hasta un control enfocado, que ya no queda oculto bajo la barra (WCAG 2.4.1, 1.3.1 y 2.4.11). Gracias a @iosbilario por la propuesta del paquete de accesibilidad (#21).
- `Combobox`, `Multiselect` y `Otp`: el texto de error ahora forma parte de la descripción accesible del campo, y el lector de pantalla lo lee junto con el campo, como ya hacía en `Input`, `Textarea` y `Select` (WCAG 3.3.1).
- El foco del teclado en `Tabs`, `Chip`, `Slider`, `Range` y `Matrix2x2` ahora usa el contorno de foco del tema (`--control-focus-outline`, 2 px en `--primary-ink` por defecto), como los demás controles. Antes lo marcaba una sombra translúcida de verde fijo o un halo del 16 al 30%, por debajo de 3:1 sobre la superficie (WCAG 2.4.7 y 1.4.11).
- Área táctil de al menos 24 × 24 px (WCAG 2.2, 2.5.8) en el botón de cerrar del `Toast` (20 px), en el de limpiar del `Combobox` (22 px) y en el `Switch` (20 px de alto); el dibujo no cambia.
- Área táctil de al menos 24 × 24 px (WCAG 2.2, 2.5.8) en el botón de ordenar de `Table`, la acción de `Snackbar`, el enlace de `BulkActionBar` y las muestras de `ColorField`, que medían de 19 a 22 px. Una capa invisible centrada en cada control recibe el clic; el dibujo no cambia.
- `Input` con prefijo (`ColorField`, `"example.com/"`): el bloque del prefijo sigue el radio y el margen interno del propio campo. En temas que redondean el campo más que `--radius-default`, como Fluido, la esquina cuadrada se salía del borde.
- Alto contraste de Windows (`forced-colors`): el foco del teclado ya no desaparece. En ese modo el navegador borra sombras e iguala los colores de borde, y 37 de 170 familias dibujaban el foco así (campos, Chip, Slider, Tabs, Otp, la búsqueda de Table). Ahora todo control dibuja el foco con un contorno en el color Highlight del sistema, y una prueba de navegador recorre el catálogo con Tab en ese modo.
- Búsqueda de `Table`: el foco del teclado ahora marca la franja de búsqueda; antes el campo no tenía borde ni marca de foco.
- Plantilla `delivery-01` y `DeliveryTracker`: el botón que abre la tabla de datos del mapa dice "Ver la ruta en texto" en lugar de "Ver datos de Mapa de la entrega". `D3Chart` gana `dataTableLabel` para ese botón.
- Plantillas `roadmap-01` y `files-01`: los nombres se ven enteros en escritorio (columna de nombres del Gantt y barra lateral más anchas).
- Plantilla `spreadsheet-01` en celulares pequeños: los totales quedan uno por línea por debajo de 360 px y un importe nunca se parte dentro del número. La prueba de plantillas ahora también cubre 320 px.

## [1.19.1] - 2026-12-21

Mobile: `@refy-design/mobile` no acompaña y queda en 1.10.0, y `@refy-design/a2ui` queda en 0.3.0; solo web: una corrección en una plantilla del sitio, sin cambios en los componentes.

### Corregido

- Plantilla `bank-01`: la lista de movimientos vuelve a ocupar el ancho del contenido. En escritorio se encogía hasta la palabra más ancha y cada nombre se partía letra por letra; el botón del ojo ahora queda alineado con las tarjetas.

## [1.19.0] - 2026-12-20

Mobile: `@refy-design/mobile` acompaña en la 1.10.0, con las mismas siete familias. `@refy-design/a2ui` pasa a 0.3.0.

### Añadido

- `RichTextEditor` (Organismos): editor de texto con negrita, cursiva, listas, enlace y @menciones, con la barra de herramientas en una sola parada de Tab y Ctrl o Cmd+B, I y K, como en Notion y GitHub. Todo lo que entra o sale, HTML pegado incluido, pasa por la misma lista blanca, y `onChange` devuelve `{ html, markdown }`.
- `SlashMenu` (Moléculas): "/" al inicio de la línea abre una lista de bloques filtrada por lo que se escribe, con flechas, Enter y Esc y la cantidad de resultados anunciada, como en Notion. Funciona con el `RichTextEditor` o solo sobre un campo de texto.
- `SetupChecklist` (Organismos): primeros pasos de una cuenta con progreso en texto y barra, pasos que se abren con descripción y acción, pasos completados marcados para lectores de pantalla y un anuncio discreto por paso completado, como en las guías de configuración de paneles de pago.
- `MaskedValue` (Moléculas) con `MaskedValueGroup`: valor sensible, como un saldo, con un botón de ojo que lo oculta y lo muestra. Oculto, los dígitos salen de la página, el lector de pantalla oye "valor oculto" y el ancho no salta; un ojo en el grupo oculta todos los valores de dentro, como en las apps de banca.
- `InstallmentPicker` (Moléculas): elección de cuotas con el importe, el interés y el total de cada opción formateados en el idioma de la página, en una sola parada de Tab, y modo compacto con `Select`, como en las tiendas en línea de Brasil. `computeInstallments` se exporta y cuenta en centavos: el total es exacto sin interés y sigue el sistema francés con interés.
- `MiniPlayer` (Organismos): reproductor fijo en la parte inferior con portada, título, reproducir y pausar, anterior y siguiente y una barra de progreso fina, que anuncia la pista nueva una vez y queda por encima del `BottomNav`, como en las apps de música.
- `DeliveryTracker` (Organismos): etapas de la entrega con horario y la actual marcada, la franja de llegada en el idioma de la página y un mapa opcional con marcadores enfocables y alternativa en texto, como en las apps de comida y de paquetería. Cada cambio de etapa se anuncia una vez.
- Plantillas `document-01` (Documento), `account-setup-01` (Configurar cuenta), `bank-01` (Banco) y `delivery-01` (Seguir entrega).
- `@refy-design/a2ui` 0.3.0: el catálogo A2UI pasa de 12 a 36 piezas con 24 familias de la curaduría (NumberInput, TreeView, BulkActionBar, Masonry, Truncate, PasswordInput, TimePicker, TagsInput, QRCode, Reactions, Mentions, Calendar, FilterBar, CompareSlider, VariantPicker, Countdown, UptimeBar, Gantt, DiffView, SeatMap, InlineEdit, SortableList, EmojiPicker, OverflowList), en la web y en React Native. Los valores se enlazan al modelo de datos con `{"@path"}` y la `action` opcional sale después del cambio. PaymentCardInput, StoryViewer, BottomNav, CommentThread y VirtualList quedan fuera porque dependen de código de la app. El playground A2UI suma el escenario "Reservar una estancia". Requiere `@refy-design/web` 1.18 o posterior y `@refy-design/mobile` 1.9 o posterior.

### Corregido

- La vista previa de plantilla en el sitio y en el Playground ya no queda en blanco: repite su aviso de listo hasta que la página envía el tema, en lugar de avisar una vez y esperar para siempre cuando la página aún no escuchaba.

## [1.18.0] - 2026-12-20

Mobile: `@refy-design/mobile` acompaña en la 1.9.0, con las mismas siete familias y el stepper nuevo.

### Añadido

- `BottomNav` (Organismos): barra de pestañas en la parte inferior del celular para los destinos principales, con icono y etiqueta siempre visibles, el destino actual marcado para lectores de pantalla, aviso en punto o contador leído en voz alta, acción central opcional y espacio para el área segura, como en apps de banca, entregas y redes sociales.
- `InlineEdit` (Moléculas): texto que se vuelve campo con clic, Enter o F2, como en Jira, Notion y Linear. Enter confirma, Esc devuelve el valor anterior, `validate` muestra el error y `onConfirm` puede devolver una Promise mientras guarda.
- `SortableList` (Moléculas): reordenar arrastrando o con el teclado (Espacio toma, flechas mueven, Espacio suelta, Esc cancela), con cada movimiento anunciado con posición y total, como en Trello y en las listas de reproducción.
- `CommentThread` (Organismos): comentarios con respuestas, edición marcada como editada, eliminación con confirmación, menciones y reacciones, fechas relativas en el idioma de la página y foco llevado a la respuesta nueva, como en los issues y pull requests de GitHub.
- `EmojiPicker` (Moléculas): cuadrícula de emoji con búsqueda, categorías, recientes y tono de piel, con una parada de Tab y flechas, Home y End, como en Slack y GitHub. `Reactions` lo abre con `picker="full"`; sin la prop, sigue con la cuadrícula actual.
- `OverflowList` (Moléculas): fila de elementos en la que lo que no cabe se vuelve un botón "+N" que abre un Menu con los elementos ocultos, recontado al cambiar de tamaño sin parpadeo, como en las barras de acciones de Gmail y GitHub.
- `VirtualList` (Organismos): listas con miles de filas que dibujan solo las visibles, mantienen la fila con foco durante el desplazamiento, informan posición y total, van a una fila con `scrollToIndex` y llaman a `onEndReached` cerca del final.
- `Calendar`: `isDateDisabled` desactiva días específicos, que siguen siendo enfocables, se leen como no disponibles y no se pueden elegir. Sin la prop, nada cambia.
- `SeatMap`: `passengers` asigna un asiento por viajero. Con todos sentados, un asiento nuevo reemplaza el del viajero activo, y cada asignación se anuncia ("Asiento 12C para Ana").
- Plantilla `discussion-01` (Discusión): página de issue con título editable, comentarios con respuestas, menciones y reacciones del EmojiPicker. La plantilla `playlist-01` reordena pistas con `SortableList`.

### Cambiado

- `WizardStepper` tiene un nuevo aspecto por defecto, con una sola marca de progreso por diseño. Cuando los nombres de las etapas caben, las etapas quedan unidas por un segmento entre cada par y no hay barra de progreso. Cuando no caben, muestra "Etapa 2 de 7", el nombre de la etapa, un segmento por etapa, la siguiente etapa y la lista "Todas las etapas" para volver. El cambio ocurre cuando cada etapa tendría menos de 96 px, en lugar de en un corte fijo de 620 px. Las props no cambian. El contador ahora dice "Etapa 2 de 7" y hay cuatro mensajes nuevos (`next`, `last`, `allSteps`, `unavailable`): quien pasa un objeto de mensajes completo necesita incluirlos.
- `Breadcrumb` agrupa los niveles del medio en un menú "…" cuando la ruta no cabe y muestra el nivel actual completo. Cuando todo cabe, se ve igual que antes.
- `Calendar` y `DatePicker`: el foco del teclado acompaña al día activo cuando las flechas lo mueven.

### Corregido

- `Gantt` muestra el nombre completo de la tarea en el celular, en hasta dos líneas, y nunca muestra una etiqueta de mes cortada en el borde.
- En la plantilla `stay-search-01`, los marcadores de precio del mapa reciben foco con el teclado, se leen con el alojamiento y el precio y resaltan la tarjeta correspondiente.
- `ImageGallery`: la leyenda de la miniatura pasa a la línea siguiente en lugar de cortarse.

## [1.17.0] - 2026-12-20

Mobile: `@refy-design/mobile` acompaña en la 1.8.0 con las mismas ocho familias.

### Añadido

- `CompareSlider` (Moléculas): comparación de antes y después con un divisor que se mueve arrastrando, haciendo clic o con el teclado, en horizontal o en vertical, como en editores de fotos y tiendas de reformas. El texto del valor dice la parte de cada lado.
- `VariantPicker` (Moléculas): elección de variante con muestra de color, imagen o texto, con la opción agotada tachada, que recibe el foco y se lee como agotada, como en Amazon, Nike y Shopify.
- `Countdown` (Moléculas): cuenta atrás hasta una fecha con dígitos tabulares que no cambian de ancho, el final anunciado una vez y `now` para que el primer render sea igual en el servidor y en el navegador, como en Amazon y Mercado Libre.
- `UptimeBar` (Moléculas): barra de disponibilidad con una celda por día, un patrón distinto por estado además del color, navegación con el teclado y una sugerencia por día, como en las páginas de estado de GitHub y Atlassian Statuspage. En pantallas estrechas muestra 60 o 30 días.
- `StoryViewer` (Organismos) con `StoryRing`: fila de personas con un anillo que distingue lo visto de lo nuevo y un visor en un diálogo modal con progreso por elemento y avance automático que se pausa con Espacio, mientras se mantiene pulsado y con la pestaña oculta, como en Instagram y WhatsApp.
- `Gantt` (Organismos): roadmap en una cuadrícula de árbol con barras por fecha, progreso, hitos, dependencias y la línea de hoy, escala de semana, mes o trimestre y `selectedId` para el elemento abierto, como en Linear, Jira y GitHub Projects.
- `SeatMap` (Organismos): mapa de asientos en una cuadrícula en la que las flechas saltan el pasillo, con asientos ocupados y bloqueados anunciados y sin elección, un límite y el recuento elegido anunciado con calma, como en aerolíneas y cines.
- `DiffView` (Organismos): diferencia de texto calculada en el propio dispositivo (líneas y palabras cambiadas) o a partir de fragmentos listos, con los números de las dos versiones, marcas + y − además del color, modo unificado o lado a lado y el contexto largo plegado en un botón, como en GitHub.
- Plantilla `product-page-01` (Página de producto): galería, elección de variante, comparación de antes y después y oferta con cuenta atrás. Plantilla `status-page-01` (Estado del servicio): disponibilidad de cada sistema en 90 días y un incidente reciente. Plantilla `roadmap-01` (Roadmap): trimestre en un Gantt con filtros y el detalle del elemento en un cajón. Plantilla `seat-select-01` (Elegir asiento): mapa de asientos con el resumen del pedido y el total en el idioma de la página.

### Cambiado

- `npm run check` también ejecuta el escaneo del árbol público (`scripts/public-tree.mjs --check`), para que un término prohibido aparezca en el CI y no solo al promover una versión.

### Corregido

- La 1.16.0 no llegó a npm: el CI público ejecuta Chromium en Linux, donde no existe el lector que usaba la prueba del QRCode (BarcodeDetector). Ahora la prueba compara el código dibujado con matrices de referencia, en cualquier plataforma. Todo lo que traen la 1.16.0 (web) y el mobile 1.7.0 está en la 1.17.0 y en el mobile 1.8.0.

## [1.16.0] - 2026-12-20

Mobile: `@refy-design/mobile` acompaña en 1.7.0 con las mismas nueve familias y el contenido por día de `Calendar`.

### Añadido

- `Truncate` (Átomos): texto largo cortado después de algunas líneas, con "Ver más" y "Ver menos", como en Airbnb y Amazon. El botón solo aparece cuando el texto de verdad pasa del límite, y un enlace oculto por el corte abre el texto cuando recibe el foco.
- `PasswordInput` (Moléculas): campo de contraseña con mostrar y ocultar, aviso de Bloq Mayús, reglas y medidor de fuerza, como en Stripe y Shopify. La fuerza se calcula en el propio dispositivo (`passwordStrength`) y se anuncia con calma cuando cambia.
- `TimePicker` (Moléculas): campo de hora en el formato del idioma activo (24 h o AM/PM) que acepta "930" o "21h", con selector de zona horaria opcional, nombre y desfase tomados de `Intl`, y el equivalente en la hora local, como en Calendly y Linear.
- `FilterBar` (Organismos): fila de píldoras de filtro con el valor elegido en la etiqueta y "Más filtros" en un panel con el número de resultados, como en Airbnb, Amazon y Booking.
- `PaymentCardInput` (Moléculas): número de tarjeta con marca, vencimiento y CVV, como en Stripe. Agrupa según la marca, comprueba el Luhn, avanza solo entre los campos, muestra el error solo después de salir del campo y no pone `name` en los campos; nada se envía ni se guarda.
- `TagsInput` (Moléculas): el texto escrito se vuelve etiqueta con Enter, coma o al pegar, con sugerencias, validación, límite y eliminación con el teclado, como en GitHub y Linear.
- `Mentions` (Moléculas): campo de texto en el que `@` (u otro disparador, como `#`) abre la lista de personas para mencionar, filtrada sin tildes; la mención queda resaltada y se borra entera, como en Slack y GitHub.
- `Reactions` (Moléculas): reacciones con emoji y recuento, quién reaccionó en una sugerencia y un selector para añadir una, como en Slack y GitHub.
- `QRCode` (Átomos): código QR en SVG para Pix, entradas e inicio de sesión, con codificador propio (niveles L, M, Q y H, versiones 1 a 25), zona de silencio e icono opcional en el centro; módulos oscuros sobre fondo claro en todos los temas.
- `Calendar` gana `dayInfo`: contenido corto debajo de cada día, como el precio por noche, que también entra en el nombre accesible del día, como en Airbnb y Booking. Sin la prop, el calendario no cambia.
- Plantilla `stay-search-01` (Búsqueda de alojamiento): barra de filtros, calendario con precio por noche, mapa y tarjetas de alojamientos. Plantilla `checkout-01` (Finalizar compra): resumen del pedido con cantidades, pago con tarjeta y Pix con código QR.

### Cambiado

- El despliegue del sitio (`promote.mjs publicar`) y el workflow del MCP remoto usan el login de Cloudflare de Refy guardado en `~/.refy-wrangler`, y no el login global de la máquina.

## [1.15.1] - 2026-12-19

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.6.0; solo en la web: el idioma de la vista previa de las plantillas en el sitio.

### Corregido

- En el sitio, la vista previa de las plantillas `files-01`, `inspiration-01` y `store-01` sigue el idioma de la página: el subtítulo y las etiquetas de guardar del mural de inspiración, los avisos y etiquetas de la lista de archivos y las etiquetas de cantidad de la bolsa quedaban en inglés en portugués y en español. Fechas, tamaños y precios salen por `Intl` en el idioma de la página ("12 de dez." y "4,2 MB" en portugués, "Dec 12" y "4.2 MB" en inglés).

## [1.15.0] - 2026-12-19

Mobile: `@refy-design/mobile` acompaña en la 1.6.0 con las mismas cuatro familias.

### Añadido

- `TreeView` (Organismos): lista anidada con carpetas que se abren y se cierran, para archivos, categorías y menús con niveles, como en GitHub y Drive. Teclado del patrón WAI-ARIA tree (flechas, Home, End, `*` y búsqueda al escribir), un elemento seleccionado, hijos cargados bajo demanda con estado ocupado y error cuando la carga falla.
- `NumberInput` (Átomos): campo de número con − y + para cantidad, huéspedes y montos, como en Airbnb, Uber Eats y los carritos de tienda. Respeta `min`, `max` y `step`, formatea en el idioma activo, acepta números escritos, repite mientras el botón sigue presionado y usa flechas, PageUp, PageDown, Home y End.
- `BulkActionBar` (Moléculas): barra que aparece cuando hay filas marcadas, con el conteo, seleccionar todo, las acciones y limpiar, como en Gmail, Drive y Shopify. Esc limpia y el foco vuelve a la lista; las acciones de más van al menú Más acciones.
- `Masonry` (Organismos): muro de tarjetas de alturas distintas en columnas, como en Pinterest y Unsplash. Tab y el lector de pantalla siguen el orden de los elementos, el número de columnas sigue el ancho y cargar más lleva el foco al primer elemento nuevo.
- Plantilla `files-01` (Archivos con carpetas, Productividad): árbol de carpetas, tabla con casillas y la barra de acciones en lote. Plantilla `inspiration-01` (Muro de inspiración, Descubrimiento): muro de fotos con filtro por tema, guardar y cargar más.

### Cambiado

- El carrito de la plantilla `store-01` usa `NumberInput` en la cantidad y un botón para quitar la línea.
- La API de las fichas de componente lista las props que vienen de los contratos compartidos; a `Rating` y a las demás familias de A2UI les faltaban.

## [1.14.1] - 2026-12-18

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.5.0; solo en la web: el enlace de Glama en el README.

### Cambiado

- El README en inglés, portugués y español tiene la sección "Probar en Glama" con el enlace de Refy en Glama, donde se ven las herramientas del servidor MCP y se prueba en línea con el MCP Inspector antes de instalarlo.

## [1.14.0] - 2026-12-17

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.5.0; solo en la web: el template `bento-01`, el `aria-current` en `Button` con `href` y la grilla del `Calendar` para lectores de pantalla.

### Añadido

- Las Docs de refy.design suman cuatro páginas y el grupo Guías: Cuándo usar Refy (para qué sirve, cuándo otra biblioteca encaja mejor y la comparación con shadcn/ui, MUI y el catálogo básico de A2UI), Cómo funciona (un pedido del archivo de tema a la pantalla revisada), guías por tarea para pantalla de acceso, tema de marca, Next.js y Expo, y Hecho con Refy, que lista solo refy.design y explica cómo sumar el tuyo en ADOPTERS.md.
- Cada página de refy.design tiene una versión en Markdown en la misma dirección terminada en `.md` (la portada es `/index.md`), anunciada en la cabecera de la página, y llms.txt agrupa las páginas por intención: empezar, guías por tarea, conectar tu IA, referencia, componentes y templates.
- refy.design y los READMEs llevan a Refy en las tiendas oficiales: el directorio de conectores de Claude y la lista de plugins de ChatGPT (que también sirve para Codex). Los enlaces están en Para IAs, en la página Plugin, en la guía del MCP en "Claude, ChatGPT y Gemini en la web" y en la doc del MCP.
- El playground A2UI en refy.design (Para IAs, Playground A2UI): tres escenarios grabados dibujados paso a paso con el catálogo de `@refy-design/a2ui`, con los mensajes y el modelo de datos al lado de la pantalla; un editor que redibuja la pantalla desde el JSON A2UI y muestra el error del validador; y una instrucción, armada desde el catálogo, para pegar en cualquier IA y pegar su respuesta de vuelta.
- Template `bento-01` (Inicio de datos en bento, Paneles): la página de inicio de un sitio de datos en una grilla de 12 columnas, con menú en píldora flotante, hero sobre foto, número grande con su período, tres indicadores con sparkline y un bloque ancho de análisis; una sola columna en el celular. En el tema Vidro, los bloques y el menú usan el material de vidrio. Los números son datos de ejemplo y la pantalla lo dice. Gracias a @iosbilario por la sugerencia (#18).

### Cambiado

- El servidor MCP describe sus ocho herramientas y sus instrucciones en inglés, cada una con lo que hace, lo que devuelve, cuándo usarla, qué herramienta hermana usar en su lugar y qué cambia; cada parámetro tiene descripción. Los nombres, las entradas y los resultados de las herramientas no cambian.
- refy.design: Primeros pasos abre con un prompt para pegar en Claude Code, Codex, Cursor u otro agente de código, para Web y Móvil, solo Web o solo Móvil; los cuatro pasos a mano siguen debajo.
- refy.design: el hero de la portada muestra el comando de instalación con botón de copiar, y Docs y Para IAs comparten una sola barra lateral, con MCP, Plugin, CLI, A2UI y el Playground A2UI en el grupo Para IAs.
- El producto se llama Refy en todas partes: la página Para IAs, la guía del MCP, la descripción del paquete en npm y el Storybook ya no dicen "Refy Design".
- refy.design: la home es más corta y muestra el producto. Una pantalla entera viva (Panel, Conversación o Tienda) cambia entre los cinco temas; Claude, ChatGPT, MCP, plugin y A2UI tienen una línea y un enlace cada uno; seis plantillas vivas; y un cierre por tipo de proyecto (Vite, Next.js, Expo, HTML sin bundler). El título sigue y el prompt para el agente queda junto al comando npm. Salen los temas apilados, la tira de tarjetas y el manifiesto del final.
- refy.design: el encabezado se queda solo con lo que lleva a algún lugar. Menú a la izquierda; a la derecha el campo de búsqueda, GitHub como icono, un botón principal (Playground) y el modo de color como icono pequeño en la esquina. Instalar y la elección de idioma salieron: la portada tiene Empezar y el comando npm, y el idioma viene del navegador y de la dirección, con el cambio en el pie y en el menú del móvil.

### Corregido

- refy.design: la primera carga de la portada vuelve al presupuesto de JavaScript (232 kB gzip, límite de 256 kB; eran 571 kB). La portada ya no importa el registro de plantillas, y cada pantalla viva empieza cuando la página queda inactiva.
- `Calendar` se lee como cuadrícula en el lector de pantalla: cada semana es una fila, la cuadrícula lleva el nombre del mes y la doc gana el ejemplo de la etiqueta compacta del mes.
- `Button` con `href` pasa `aria-current` al enlace, así un menú hecho con él puede marcar la página actual.

## [1.13.0] - 2026-12-10

Mobile: `@refy-design/mobile` acompaña en la 1.5.0 con el mismo material de vidrio; el vidrio de verdad pide `@shopify/react-native-skia`, opcional.

### Añadido

- Material vidrio y el tema Vidro. Un tema puede declarar `"material": "glass"`; `src/themes/vidro.json` lo declara. `Button` (salvo ghost y field), `Card`, `Segmented`, `Switch`, `Checkbox`, `Slider`, `Input`, `Modal`, `Menu`, `Popover`, `Toast` y `Accordion` (y las demás superficies flotantes) dibujan vidrio líquido que curva la página detrás de ellos, se hinchan al tocarlos, llevan la selección de `Segmented` como una lente que viaja y hacen del botón de `Switch` una lente que se arrastra; el vidrio del botón que abre un `Menu` o un `Popover` crece hasta volverse el panel y vuelve a él. El motor es el de Liquid Glass UI (MIT, Bilal Abdullah Gürşen) y solo se carga cuando un tema de vidrio monta un componente. Sin WebGL2 queda el CSS del tema. `Segmented` lee `--segmented-background`, `--segmented-gap` y `--segmented-padding`. En React Native (`@refy-design/mobile`) el mismo tema dibuja vidrio esmerilado en esos componentes; con `@shopify/react-native-skia` instalado (opcional) y la pantalla dentro de `GlassBackdrop` de `@refy-design/mobile/glass`, el vidrio curva, desenfoca y tiñe una foto de la pantalla que tiene detrás con el shader de lente de la web y los mismos resortes; `Select` abre su lista en una hoja de vidrio.
- En el material de vidrio, `Select`, `Multiselect`, `Combobox`, `PhoneInput`, `Textarea` y el `Chip` de filtro dibujan el mismo vidrio que `Input`; el chip seleccionado tiñe el vidrio con su propio fondo. Un `Menu` o `Popover` abierto desde un control que no es de vidrio (botón fantasma, la muestra del `ColorField`) se abre como panel de vidrio en lugar de crecer de la nada.

### Corregido

- Cobalto, Terracota y Fluido ya no muestran el verde de Refy en los bloques de código: el acento y el color de las etiquetas siguen la marca de cada tema. En refy.design el panel del Playground también viste el tema elegido.
- Con radio de campo en píldora (Vidro), la lista abierta de `Multiselect` y `Combobox`, el `Textarea` y el título de dos líneas de `KanbanCard` ya no se recortan en óvalo: las esquinas se detienen en el radio de la tarjeta. En Vidro la sombra del campo es más corta, y los campos apilados ya no sombrean la etiqueta de abajo; el campo inválido mantiene el anillo rojo sobre el vidrio; el botón de peligro es texto rojo en un botón de vidrio gris; los paneles flotantes cubren más de la página detrás; el menú superior marca la página actual; y el anillo de foco de la fila de `Item` queda dentro de sus esquinas.
- En Vidro el `Modal` cubre la página de atrás, y los campos dentro de él ya no muestran esa página; los menús flotantes tienen contorno y ya no se pierden sobre tarjetas blancas; y un campo o botón de vidrio a todo el ancho ya no hace que la página se desplace de lado en el móvil. La etiqueta del `ScoreGauge` mediano cabe en el anillo en cualquier tema.

## [1.12.0] - 2026-12-03

Mobile: `@refy-design/mobile` acompaña en la 1.4.0 con la misma variante de `VoiceRecorder`.

### Añadido

- `VoiceRecorder` gana `variant="compact"`. Al grabar se convierte en una fila de hasta 56 px que ocupa el lugar del compositor de una conversación: descartar, una franja con un punto que parpadea, el tiempo y una onda de 16 barras que sigue `level`, y enviar. Pausar solo aparece cuando llega `onPause`. Mismas props y callbacks; idle, error y fallback no cambian. El mobile acompaña con la misma variante.

## [1.11.0] - 2026-11-22

Mobile: `@refy-design/mobile` acompaña en la 1.3.0 con las mismas doce familias de la web.

### Añadido

- `Rating`. Valoración en estrellas que lee fracciones (4,5) con el número de reseñas, o se vuelve un grupo de radios para elegir la nota con las flechas, `Home` y `End`. `showLabel` pone la etiqueta encima de las estrellas.
- `Quote`. Cita con autor y origen, como pasaje en el texto (`block`) o testimonio con foto o iniciales (`pull`).
- `KeyValueList`. Pares de etiqueta y valor en filas o en una cuadrícula de columnas, con una nota corta debajo de cada valor y un `title` opcional que da nombre a la lista.
- `ComparisonTable`. Opciones lado a lado, un criterio por fila, con marcas de sí y no leídas en voz alta, la opción recomendada destacada y la columna del criterio fija mientras la tabla se desplaza.
- `Agenda`. Tarjeta con los eventos agrupados por día, con horario, lugar y color; `title` encabeza la tarjeta, `from` y `to` muestran los días vacíos como "Nada programado", una fecha sin hora vale todo el día en cualquier zona horaria, y `timezone` fija los horarios en un lugar.
- `EntityCard`. Tarjeta de producto, lugar, persona o anuncio: foto, categoría, insignia, título, valoración, precio, detalles y hasta tres acciones, en vertical o en horizontal. Sin foto, se vuelve una tarjeta compacta.
- `ImageGallery`. Cuadrícula de fotos con pie, o `featured`: tres columnas de fotos cuadradas, la primera en dos por dos y los pies sobre las fotos. Cada foto se abre en un visor con anterior, siguiente, contador y flechas del teclado.
- `Video`. Archivo de video, YouTube o Vimeo detrás de una portada con botón de reproducir. Nada de la plataforma carga antes del clic; YouTube usa el dominio sin cookies y Vimeo, no rastrear.
- `AudioPlayer`. Reproductor de audio con reproducir, línea de tiempo, tiempo transcurrido y total y saltos de 15 segundos; el archivo solo se descarga al reproducir.
- `LinkCard`. Vista previa de una dirección web con icono del sitio, dominio, título, descripción y miniatura. Nunca consulta la página, y sin `favicon` muestra la primera letra del dominio.
- `Citation`. Marcador de fuente [1] dentro de una frase; al señalar, enfocar o tocar muestra el título, el fragmento y el enlace.
- `FollowUp`. Sugerencias de próxima pregunta tras una respuesta; un toque entrega el mensaje a la app para enviarlo como el siguiente mensaje de la persona.

## [1.10.0] - 2026-11-19

Mobile: `@refy-design/mobile` acompaña en 1.2.0: BrandLogo gana `symbol` y `height`, y PlanCard gana `ctaPosition`, como en la web. Solo en la web: `ColorField`, y `loop` y `autoplay` en Coverflow.

### Añadido

- `ColorField`. Campo de color: una muestra que abre un selector con tono, saturación y luminosidad, junto al valor hexadecimal editable. `presets` ofrece los colores del tema en un clic, el valor es siempre `#rrggbb` y el formulario recibe solo un color aceptado. El editor de tema del Playground lo usa en los tokens de color.
- `loop` y `autoplay` en Coverflow. `loop` vuelve circular el carrusel: avanzar en el último elemento vuelve al primero. `autoplay` avanza solo cada 5 s, o `{ interval }` desde 2 s, y ofrece un botón de pausa. El avance automático se pausa con el puntero encima, con el foco dentro, durante el toque y con la pestaña oculta, y nunca corre con movimiento reducido.
- Template `route-01`, recorrido de visitas: cinco visitas del día en el mapa de barrios de Belo Horizonte. Elegir en el mapa o en la lista destaca la parada en ambos, y cada visita hecha cambia el color del barrio.
- Template `inbox-01`, bandeja de atención: lista de conversaciones, conversación abierta y respuesta en el mismo lugar. Responder, resolver y reabrir funcionan; en el celular, la lista y la conversación se vuelven dos pantallas.
- Página "Sin bundler" en la documentación (`/docs/sem-bundler`, en `/en/docs/no-bundler`, es `/es/docs/sin-bundler`): una página HTML suelta que carga Refy y React desde jsDelivr, el mismo HTML que `scripts/check-cdn.mjs` abre después de cada release. La página ahora también carga `fonts.css` y `global.css`, y la revisión falla cuando no carga ninguna fuente del tema.
- Atajo `refy-pagina-solta` en los plugins `refy` y `refy-local`: página HTML suelta con Refy desde el CDN y el tema de Refy en lugar de colores y fuentes escritos a mano, revisada con `refy_validate` sobre el mismo árbol escrito en JSX.

### Corregido

- BrandLogo con `markOnly` y `height`: el cuadrado del monograma tiene la altura de `height`; antes medía 1,75 veces esa altura.

## [1.9.5] - 2026-11-18

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Añadido

- Página de las Docs para `@refy-design/a2ui` en refy.design/docs/a2ui, en inglés, portugués y español: instalación en la web y en React Native, las 12 piezas, validación en el servidor con `@refy-design/a2ui/definition`, y `onError` y `openUrl` en React Native. El menú de las Docs, las páginas de Para IAs, el llms.txt y el sitemap llevan a ella.
- refy.design/version.json declara las versiones de `@refy-design/web`, `@refy-design/mobile` y `@refy-design/a2ui` que documenta el sitio.

### Cambiado

- La página del MCP indica buscar Refy Design en el directorio de conectores de Claude, además de la configuración manual con la dirección.
- El sitio dice que la licencia es Apache 2.0 a partir de la 1.9.4 y que las versiones hasta la 1.9.3 salieron con MIT, en las preguntas frecuentes y en la página de contribución.
- El workflow de release publica `@refy-design/mobile` en npm por Trusted Publishing, con procedencia, como `@refy-design/web` y `@refy-design/a2ui` ([RELEASES.md](../../RELEASES.md), paso 3).
- Una versión solo está lista cuando npm, la documentación en inglés, portugués y español y refy.design muestran la misma versión ([RELEASES.md](../../RELEASES.md), paso 5).

## [1.9.4] - 2026-11-18

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Añadido

- Documentos del proyecto en inglés, portugués y español: gobernanza, mantenedores, seguridad, código de conducta, soporte, marcas, versiones, roadmap y adoptantes. El README, el CONTRIBUTING y este CHANGELOG también salen en los tres idiomas.
- Formularios de issue para bug, pedido de funcionalidad y documentación. El reporte de seguridad va por el aviso privado del repositorio.

### Cambiado

- La licencia pasa de MIT a Apache 2.0 en `@refy-design/web` y `@refy-design/a2ui` 0.2.1. El [NOTICE](../../NOTICE) acompaña los paquetes: quien redistribuye mantiene la licencia y el NOTICE, y el nombre Refy queda fuera de la licencia. Las versiones hasta la 1.9.3 siguen bajo MIT.
- El CHANGELOG pasa a escribirse en inglés en el formato Keep a Changelog, con fecha en formato ISO y enlace para comparar cada versión.
- El pie del sitio dice "Mantenido por Vinícius Coimbra y contribuidores", y el enlace de contribuidores abre la lista en GitHub. La página de mantenedores nombra al mantenedor responsable.

## [1.9.3] - 2026-11-18

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Añadido

- `@refy-design/a2ui` 0.2.0 con React Native: `@refy-design/a2ui/native` dibuja el mismo JSON del agente con las mismas 12 piezas sobre `@refy-design/mobile`, con el tema del `RefyProvider` de la app. La función `openUrl` abre por `Linking` y los errores de la superficie (función rechazada, enlace que el sistema no abre, expresión inválida) llegan al `onError` de `A2uiNativeSurface`.

### Cambiado

- En `@refy-design/a2ui`, `@a2ui/react`, `react-dom`, `@refy-design/web`, `@refy-design/mobile` y `react-native` pasan a ser peers opcionales: cada app instala solo el de su plataforma. En la web, instala `@a2ui/react@0.15.0` junto.

## [1.9.2] - 2026-11-18

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Cambiado

- El sitio descarga solo lo que usa cada página: GSAP queda en las escenas de desplazamiento de la home y llega después de la primera pintura, los textos de la documentación llegan por página y por familia, y el JSON de tokens de origen salió de la primera carga. La home en portugués descarga 233 KB de JavaScript gzip en lugar de 287 KB, y la ficha de un componente, 330 KB en lugar de 462 KB. La apariencia y los paquetes publicados no cambian.

## [1.9.1] - 2026-11-15

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Corregido

- La 1.9.0 no se publicó en npm; todo lo que trae está en la 1.9.1.

## [1.9.0] - 2026-11-15

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Añadido

- Paquete nuevo `@refy-design/a2ui` 0.1.0: los componentes de Refy como catálogo [A2UI](https://a2ui.org) 1.0, con id `https://refy.design/a2ui/v1` y 12 piezas (Text, Image, Row, Column, List, Card, Divider, Button, TextField, CheckBox, ChoicePicker, Slider). Un agente envía los mensajes; la app React los dibuja con los componentes y el tema de Refy. Solo web en esta versión: todavía no hay puente para React Native.
- `@refy-design/a2ui/definition` trae el catálogo sin React y sin DOM, para que el servidor de la app valide la respuesta del agente con las mismas reglas del renderizador. Una pieza fuera del catálogo se rechaza con `A2uiValidationError`.
- El release adjunta el paquete `@refy-design/a2ui` y lo publica en npm cuando su versión todavía no está allí.
- `node scripts/docs-sync.mjs --check` revisa el README, la documentación, los plugins, el catálogo de IA, server.json y el sitio en pt, en y es contra números y versiones calculados del código (familias, herramientas y recursos del MCP, tipos D3, fragmentos, plantillas, idiomas) y rechaza promesas a futuro para lo que ya existe. Corre en el check, en la CI y en la promoción; en el árbol que exporta la promoción, que no tiene git, revisa solo los hechos e ignora `test-results*` y `playwright-report*`.

### Corregido

- README: 524 fragmentos compilados, no 523.
- `docs/MCP.md`: el ejemplo de `version` es la versión anterior que carga el servidor remoto; decía 1.2.0.
- REFY_SITE.md, THEMING.md y DESIGN.md: 122 familias; decían 117 y 113.
- Para IAs, en pt, en y es: la lista de recursos del MCP incluye `refy://theme-probe`.
- PLAYGROUND_CATALOGS.md: Charts tiene 24 tipos, no 24 familias.

## [1.8.0] - 2026-11-13

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Añadido

- Cada familia del catálogo de IA trae `mobile`: `igual`, `com-divergencia` o `so-web`, generado de `src/catalog/native-parity.json`. Hoy son 12, 92 y 18. `refy-agent component` y el `refy_component` del MCP devuelven el campo.
- `docs/INTERACTION_COVERAGE.md` lista las familias con prueba de clic, teclado o escritura: 21 de 122. El check rechaza que ese número baje.
- Después de cada release, un workflow monta Button, Input y Card directo desde jsDelivr, sin bundler, y revisa el tema y la consola.

### Cambiado

- GOVERNANCE.md y CONTRIBUTING.md describen solo las verificaciones que corre la promoción, y una prueba compara esa lista con el script.

## [1.7.0] - 2026-11-12

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Añadido

- Cada familia del catálogo de IA trae `maturity`, uno de los cuatro estados de QUALITY.md (`nao-avaliado`, `experimental`, `estavel`, `depreciado`), leído de `src/catalog/maturity.json`. Hoy las 122 familias están en `nao-avaliado`. `refy-agent catalog`, `refy-agent component` y el `refy_component` del MCP devuelven el campo (#16).
- El check rechaza una familia promovida sin la evidencia que su estado exige, con un estado desconocido, un campo de más o un nombre fuera del catálogo.

## [1.6.2] - 2026-11-12

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Corregido

- El catálogo del sitio muestra la descripción de cada componente, y la búsqueda del menú encuentra el componente por su descripción (#14).
- `AvatarGroup` anuncia el grupo en el idioma de la página, y el "+N" sin botón lo lee el lector de pantalla (#15).
- **Cambio de comportamiento:** una pantalla sin `LocaleProvider` pasa a leer el grupo del `AvatarGroup` en inglés ("3 people"), como el resto de los mensajes. Quien pasa un objeto de mensajes completo gana la clave `avatarGroup.people`.

## [1.6.1] - 2026-11-12

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Corregido

- La 1.6.0 no llegó a npm: una prueba del repositorio fallaba en el CI público, que corre en un contenedor donde git rechaza el checkout. La prueba ahora lee la carpeta cuando git no responde. El paquete es el mismo de la 1.6.0, con las correcciones de los issues #6 a #13.

## [1.6.0] - 2026-11-12

Correcciones de las issues #6 a #13, abiertas por @iosbilario. Gracias.

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; solo en la web: `Command.search`.

### Añadido

- `Command` acepta `search(items, query)`: quien usa la paleta decide qué elementos aparecen y en qué orden. Sin la propiedad, la búsqueda sigue como antes ([#7](https://github.com/viniciuscoimbra/refy-design/issues/7)).

### Corregido

- La búsqueda del sitio, del Playground y de `refy-agent catalog` encuentra términos en portugués y español: "tabela" trae Table, "botao" trae Button y "senha" trae Input ([#7](https://github.com/viniciuscoimbra/refy-design/issues/7)).
- La página de inicio descarga 274 KB de JavaScript comprimido en lugar de 436 KB. La ficha de los componentes y los ejemplos se descargan cuando la página los necesita o cuando el navegador está inactivo, y nunca con el ahorro de datos activado ([#6](https://github.com/viniciuscoimbra/refy-design/issues/6)).
- En el celular, el título, la frase y los botones de la portada aparecen en el primer cuadro en lugar de surgir después de unos 2 segundos ([#9](https://github.com/viniciuscoimbra/refy-design/issues/9)).
- El editor de tema avisa en el propio campo cuando el color principal queda sin contraste con el texto y ofrece usar texto negro ([#8](https://github.com/viniciuscoimbra/refy-design/issues/8)).
- El validador de tema ya no redondea la razón de contraste antes de compararla con el mínimo y muestra la razón redondeada hacia abajo ([#8](https://github.com/viniciuscoimbra/refy-design/issues/8)).
- El tema elegido en la página de inicio vale también en el Playground, y al revés también ([#10](https://github.com/viniciuscoimbra/refy-design/issues/10)).
- `AvatarGroup` anuncia el nombre de cada persona a los lectores de pantalla, con o sin foto ([#10](https://github.com/viniciuscoimbra/refy-design/issues/10)).
- La página /contribuir, el CLI, las skills y la plantilla de issue indican `npx -p @refy-design/web refy contribute`, que no descarga un paquete `refy` de terceros ([#11](https://github.com/viniciuscoimbra/refy-design/issues/11)).
- La etiqueta `gap`, usada por la plantilla "Falta no Refy", ahora existe en el repositorio ([#12](https://github.com/viniciuscoimbra/refy-design/issues/12)).
- CONTRIBUTING.md empieza con el camino para proponer un componente: las preguntas antes de abrir, la issue "Falta no Refy", la carpeta `refy-extensions/` y el comando seguro ([#13](https://github.com/viniciuscoimbra/refy-design/issues/13)).

## [1.5.2] - 2026-11-12

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Añadido

- Plugin `refy-local` en el mismo marketplace: ejecuta `refy-mcp` en tu máquina con `npx` (`@refy-design/web@1.5.2`) y trae `refy-tela`, `refy-tema-de-site` y `refy-reproduzir-tela`, que usa `refy_compare`.

### Cambiado

- El plugin `refy` conecta el servidor remoto `https://refy.design/mcp` en lugar de ejecutar `refy-mcp` con `npx`. El directorio de plugins de Claude solo acepta servidores que corren en la máquina de quien usa si vienen de una organización verificada. Sin instalar nada, el plugin trae `refy-tela` y `refy-tema-de-site`.

### Eliminado

- El plugin `refy` ya no trae `refy-reproduzir-tela`, la revisión por `files` ni el Playwright del proyecto en `refy_theme_extract`, que necesitan el servidor en tu máquina. Para tenerlos, instala `refy-local@refy` en lugar de `refy@refy`.

## [1.5.1] - 2026-11-11

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Añadido

- `PRIVACY.md`: qué leen, envían y guardan el paquete, el plugin y los servidores MCP local y remoto (no se guarda nada).
- `server.json` describe el servidor remoto para el registro oficial de servidores MCP.

### Cambiado

- El plugin fija la versión exacta del paquete (`@refy-design/web@1.5.1`) en lugar de `^1.5.0`. Los directorios de plugins de Claude y de OpenAI rechazan `npx` con rango de versión; cada versión sube el plugin junto con el paquete.
- El README del plugin dice qué ejecuta y qué envía, con privacidad y soporte. El manifiesto de Codex suma ícono, privacidad, términos y soporte.

## [1.5.0] - 2026-11-11

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Añadido

- `Refy search <necesidad>`: la misma búsqueda de `refy_search` en la línea de comandos, en portugués, inglés o español.

### Cambiado

- `Refy catalog` responde a la necesidad además del nombre: `catalog tabela` y `catalog login` volvían vacíos y ahora traen Table y GoogleButton primero. El nombre exacto de una familia o de un miembro de la API sigue respondiendo por coincidencia literal.
- La búsqueda (`refy_search` y `Refy catalog`) ya no sube una familia que cita el término solo para descartarlo ("no nested submenus", "instead of hiding the table"), da peso al nombre de la familia y lee "data table" y "tabela de dados" como tabla.
- Cada componente lleva a la pantalla solo su propio texto incluido. Antes, Tabs, Pagination, Callout, Table y otros 65 llevaban el texto en inglés de todos los componentes: el JS gzip mediano por familia baja de 6,5 KB a 1,8 KB. `LocaleProvider` sigue trayendo los tres idiomas.
- `tokens.css` declara una sola vez lo que es igual en los modos claro, oscuro y editorial: de 98 KB a 54 KB (de 8,0 KB a 6,8 KB gzip), con los mismos valores calculados.

### Corregido

- `Modal`: las acciones del pie pasan a la línea siguiente cuando no caben lado a lado, en lugar de cortarse en un diálogo del ancho de un teléfono.
- El README decía 118 familias, seis herramientas en el MCP y React Native "pronto". Son 122 familias, ocho herramientas y `@refy-design/mobile` está en npm.

## [1.4.0] - 2026-11-10

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; solo en la web: `PlanCard.ctaPosition` y `PlanCard.description`.

### Cambiado

- **Cambio de comportamiento:** un `ThemeProvider` dentro de otro hereda lo que calculó el ámbito de afuera y aplica solo su propio tema. No pinta fondo y no cambia fuente, tamaño, interlineado ni corte de palabra. Con un `mode` distinto al del padre, aplica los roles de ese modo y el color del texto, y vuelve a aplicar los temas de afuera en el modo nuevo. Antes, todo provider anidado volvía a la base completa: se volvía una caja con `--bg`, devolvía el texto al tamaño del tema y borraba lo que el ámbito de afuera había sobrescrito. Un token derivado (`--field-radius: var(--control-radius)`) se resuelve con el token del anidado; si el tema exterior fijó el derivado con un valor, ese valor sigue valiendo. Para mantener el comportamiento anterior en una vitrina, una vista previa de otro tema o un cambio de identidad completo, pasa `isolate`.
- **Cambio de comportamiento:** el ámbito del Refy usa `overflow-wrap: normal`; antes era `anywhere`, que cortaba palabras entre letras en una barra estrecha. Para volver, define `--scope-overflow-wrap: anywhere` en el tema.
- **Cambio de comportamiento:** en `Hero`, el margen inferior de `--hero-title-margin` pasa a valer y `--hero-align` vale también por debajo de 720 px. Un tema que declaraba el margen sin querer el inferior usa `calc(var(--hero-title-descender, 0.12em) * -1)` como tercer valor, como los temas incluidos.
- `--site-footer-columns` pasa a ser la plantilla completa de la cuadrícula de `SiteFooter`; el número de columnas que escribía el componente pasó a `--site-footer-column-count`.
- `refy check` acepta un hook o token del tema declarado en el CSS de la pantalla con `var(--token)`, en cualquier selector, media query o pseudoclase. Con valor literal, sigue siendo error.
- `refy check` da un aviso `unverified-token` por token, con el número de usos, y trata como verificado lo que declara el tema del proyecto (`--theme <archivo>` o `theme.json` en la raíz). `refy_validate` acepta `theme`.
- Los temas Cobalto y Terracota declaran el color primario del claro en `modes.light`, sin cambiar la apariencia.

### Añadido

- `isolate` en `ThemeProvider`.
- `refy check` avisa `class-override` cuando una clase pasada a un componente del Refy cambia color, fondo, borde, radio, sombra o fuente, y sugiere el hook de la familia. El catálogo lleva los hooks que lee el CSS de cada familia.
- `refy_theme_validate` avisa `token-shadowed-by-mode` cuando el mismo token está en `tokens` y en un modo. `docs/THEMING.md` explica la precedencia, los ámbitos anidados y el tema derivado.
- Hooks de medida: `--chip-padding-inline`, `--chip-gap`, `--chip-icon-size`, `--badge-height`, `--badge-padding-inline`, `--badge-radius`, `--bubble-padding`, `--bubble-max-width`, `--bubble-radius`, `--bubble-tail-radius`, `--bubble-end-border-width`, `--icon-button-icon-md`, `--icon-button-icon-lg`, `--switch-thumb-inset`, `--switch-track-off`, `--input-prefix-color`, `--field-font-family`, `--hero-lead-leading`.
- `Button`: borde por variante (`--button-primary-border-width`, `--button-secondary-border-width`, `--button-ghost-border-width`, `--button-danger-border-width`) y `--button-white-space`.
- `PlanCard`: `description`, `ctaPosition` y `--plan-card-tag-inset-inline`. `SiteFooter`: `--site-footer-heading-weight` y `--site-footer-link-gap`.

### Corregido

- El pulgar del `Switch` recorre lo que sobra del ancho, del pulgar y del margen interno; antes recorría 16 px fijos.

## [1.3.4] - 2026-11-10

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Corregido

- La 1.3.3 quedó en el repositorio sin tag ni release, porque GitHub rechazó crear el tag por la API. El release crea el tag anotado con git y, si lo rechazan, publica con un tag ligero, y la 1.3.4 lleva a npm el contenido de la 1.3.1 a la 1.3.3.

## [1.3.3] - 2026-11-10

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Corregido

- La 1.3.2 quedó en el repositorio sin tag ni release: el tag que crea el release ahora lo anota el mantenedor y se comprueba por el commit al que apunta, y la 1.3.3 lleva a npm el contenido de la 1.3.1 y la 1.3.2.

## [1.3.2] - 2026-11-10

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Añadido

- La doc de cada componente dice desde qué versión existen la familia y cada propiedad, y marca la propiedad obsoleta con su reemplazo. El historial sale de las etiquetas de release (`src/catalog/versions.json`), y la verificación rechaza quitar una familia o propiedad dentro de la misma versión mayor.

### Corregido

- La 1.3.1 quedó solo en el release de GitHub y no llegó a npm. La 1.3.2 lleva su contenido a npm.

## [1.3.1] - 2026-11-10

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; solo en la web: `ChipGroup`.

### Añadido

- `ChipGroup`: etiqueta, flechas, Home y End y un único foco para Chips de elección única o múltiple. Un Chip con `selectionMode="radio"` fuera del grupo avisa en desarrollo.
- El servidor MCP informa la versión que npm instala hoy (`publishedVersion`) y avisa cuando la documentación leída es de otra. Las herramientas aceptan `version` para leer la API de una versión anterior y declaran `annotations` (solo lectura).
- `refy check` marca la prop obsoleta (`deprecated-prop`) con su reemplazo, y todo hallazgo de color, fuente, radio o sombra literal trae `suggestion` con el token o componente a usar.

### Cambiado

- La etiqueta de `Range` y `Slider` usa la etiqueta de campo del tema, igual que `Input`.
- README y `docs/THEMING.md` explican que esbuild trae la hoja completa por la raíz del paquete y muestran el import directo por componente.

### Corregido

- El sufijo del valor en `ContentCard` baja entero cuando no cabe, sin partir el número.

## [1.3.0] - 2026-11-09

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; solo en la web: `BrandLogo.height` y `SiteFooter.externalIcon`.

### Añadido

- Plugin de Refy para Claude Code, la app de Claude, Cowork y Codex, instalado desde el repositorio (`/plugin marketplace add viniciuscoimbra/refy-design`, `codex plugin marketplace add viniciuscoimbra/refy-design`), con los atajos `refy-tela`, `refy-tema-de-site` y `refy-reproduzir-tela`. Extensión `refy.mcpb` para el chat de Claude Desktop en el release.
- `refy_theme_extract`: tema claro y oscuro a partir de los colores, fuentes y radios de un sitio, con la razón de cada elección y contraste AA verificado. La sonda `refy://theme-probe` lee sitios montados con JavaScript en el navegador del agente. El aspecto de botón, tarjeta, campo y sello se vuelve token, y lo que Refy no recibe vuelve como hueco con la ruta de extensión.
- `refy_compare`: compara la captura del original con la de la pantalla de Refy y muestra dónde difieren.

### Seguridad

- `refy_theme_extract` con `url` solo habla con direcciones públicas: verifica la IP a la que apunta el nombre, cada redirección y cada pedido que hace la página en el navegador, y se conecta a la IP verificada.

## [1.2.0] - 2026-11-09

Mobile: `@refy-design/mobile` no acompaña y sigue en 1.1.0; ninguna familia ni propiedad nueva.

### Añadido

- Servidor MCP en el paquete `@refy-design/web` (`npx --no-install refy-mcp`). El agente encuentra la familia a partir de una necesidad escrita en portugués, inglés o español, lee la API, revisa el código contra el contrato de los componentes y genera un tema claro y oscuro con contraste AA a partir de un color. Configuración en `docs/MCP.md`.

## [1.1.0] - 2026-11-07

Mobile: debuta en esta versión, con `@refy-design/mobile` 1.1.0.

### Añadido

- Nuevo paquete `@refy-design/mobile`: los componentes de Refy en React Native, con el mismo contrato de props que la web (`npx expo install @refy-design/mobile react-native-svg`).

## [1.0.0] - 2026-11-07

Primera versión pública.

### Añadido

- 118 familias de componentes React y TypeScript en átomos, moléculas y organismos, con API, ejemplos y teclado documentados.
- Tema por archivo: un JSON define color, fuente, forma, espacio y movimiento. Incluye los temas Refy, Fluido, Terracota y Cobalto.
- Kit para agentes de código (`refy-agent catalog`, `component`, `inspect`, `check`) instalado junto con el paquete.
- Paquete `@refy-design/web` en npm (`npm install @refy-design/web`), con el `.tgz` también adjunto al release `v1.0.0`.
- Sitio [refy.design](https://refy.design) con páginas estáticas por ruta, sitemap, `llms.txt` y `llms-full.txt`.
- Pruebas de navegador en Chromium, Firefox y WebKit en el CI público, y la publicación pasa por un escaneo de secretos en el código y en el paquete.
- Código de conducta, gobernanza y mantenedores publicados.

### Obsoleto

- `ContentCard` (y su nombre anterior `PropertyCard`): `address`, `price` y `priceSuffix` siguen funcionando y pueden salir a partir de la 2.0.0. Usa `subtitle`, `value` y `valueSuffix`.

[Unreleased]: https://github.com/viniciuscoimbra/refy-design/compare/v1.17.0...HEAD
[1.17.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.16.0...v1.17.0
[1.16.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.15.1...v1.16.0
[1.15.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.15.0...v1.15.1
[1.15.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.14.1...v1.15.0
[1.14.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.14.0...v1.14.1
[1.14.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.13.0...v1.14.0
[1.13.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.12.0...v1.13.0
[1.12.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.11.0...v1.12.0
[1.11.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.10.0...v1.11.0
[1.10.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.5...v1.10.0
[1.9.5]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.4...v1.9.5
[1.9.4]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.3...v1.9.4
[1.9.3]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.2...v1.9.3
[1.9.2]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.1...v1.9.2
[1.9.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.9.0...v1.9.1
[1.9.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.7.0...v1.8.0
[1.7.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.6.2...v1.7.0
[1.6.2]: https://github.com/viniciuscoimbra/refy-design/compare/v1.6.1...v1.6.2
[1.6.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.5.2...v1.6.0
[1.5.2]: https://github.com/viniciuscoimbra/refy-design/compare/v1.5.1...v1.5.2
[1.5.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.4.0...v1.5.0
[1.4.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.3.4...v1.4.0
[1.3.4]: https://github.com/viniciuscoimbra/refy-design/compare/v1.3.1...v1.3.4
[1.3.1]: https://github.com/viniciuscoimbra/refy-design/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/viniciuscoimbra/refy-design/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/viniciuscoimbra/refy-design/releases/tag/v1.0.0
