# Requirement Context: pos-search-layout-and-typography

**Estado: completo — las 4 preguntas bloqueantes fueron resueltas por el
usuario (ver `Decisions made`). Listo para que `openspec-writer` cree el
change.**

## Objective

El cajero/admin que opera la pantalla de Ventas (POS, `/`) en 1366×768 pierde
tiempo y precisión visual por: (1) un input de búsqueda por nombre que se
desalinea del de código de barras porque su etiqueta se parte en dos líneas,
(2) una lista de resultados de búsqueda angosta que obliga a leer nombres
truncados, (3) espacio reservado de más debajo de los inputs de búsqueda, (4)
inconsistencia de escala tipográfica entre el carrito y el resto de la UI
(sidebar), y (5) un carrito que no scrollea de forma confiable dentro de su
propio contenedor cuando crece. El objetivo operativo es que la zona de
escaneo/búsqueda y el carrito sean legibles y estables en el viewport de
trabajo real (1366×768) sin que el cajero pierda el foco scan-first ni la
velocidad de carga de productos.

Como fundación, el pedido incluye sentar una escala tipográfica global mínima
(tokens reutilizables) para no seguir hardcodeando tamaños de texto pantalla
por pantalla — alcance acotado a lo que hace falta para resolver los puntos 4
y 6 en Ventas, no un sistema tipográfico completo de toda la app. El usuario
confirmó que este change avanza de forma **independiente** de
`refactor-erp-pos-visual-system` (ver `Decisions made`, punto 1): la
fundación tipográfica que introduce este change es deliberadamente mínima
(sólo los tokens que necesitan el carrito y los inputs de búsqueda de
Ventas) y ese change mayor podrá reconciliarla o reemplazarla más adelante
cuando avance con sus propios mockups aprobados.

## Current behavior

Componente: `src/components/pos/ScanOmnibox.tsx` (input de código + input de
búsqueda + dropdown de resultados + mensaje de estado), consumido por
`src/components/pos/PosView.tsx` dentro de un `Card` (`PosView.tsx:840`).
Carrito: `src/components/pos/CartLines.tsx`, consumido en
`PosView.tsx:862-891`. Comparación de escala: `src/components/shell/Nav.tsx`.

1. **Input de búsqueda más abajo de lo esperado** — `ScanOmnibox.tsx:60-79`
   (columna de escaneo) vs `ScanOmnibox.tsx:81-112` (columna de búsqueda),
   ambas dentro de `grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]`
   (`ScanOmnibox.tsx:61`). La etiqueta del escaneo es una sola línea
   ("Escaneá o ingresá un código de barras", `ScanOmnibox.tsx:64-65`); la de
   búsqueda es más larga ("¿Sin código? Buscá el producto por nombre" + badge
   "(F3)", `ScanOmnibox.tsx:83-89`) y, en el ancho que le da la columna `1fr`
   a 1366px, hace salto de línea. Como ambas etiquetas están en flujo normal
   arriba de su input (sin altura reservada compartida entre columnas), el
   input de búsqueda queda más abajo que el de código.

2. **Lista de resultados angosta** — el dropdown (`ScanOmnibox.tsx:120-186`)
   es `absolute inset-x-0 top-full` (`ScanOmnibox.tsx:122`) dentro del `<div
   className="relative">` que envuelve *sólo* el input de búsqueda
   (`ScanOmnibox.tsx:81`), es decir el ancho de la columna `1fr`, no el de la
   grilla completa (columna `1.5fr` + columna `1fr` + gap). El nombre de cada
   resultado ya usa `truncate` (`ScanOmnibox.tsx:136,166`), señal de que el
   ancho actual no alcanza para nombres largos.

3. **Espacio reservado debajo de los inputs** — debajo de la grilla de los dos
   inputs, `ScanOmnibox.tsx:190-203` reserva `min-h-12` (3rem) siempre, sea
   que haya o no `entryStatusMessage` (mensajes como "Buscando…", error de
   stock, etc.). Ese espacio fijo es compartido por las dos columnas aunque
   sólo la de búsqueda dispare esos mensajes; combinado con el punto 1 (la
   etiqueta de búsqueda ocupando dos líneas), el bloque completo de
   "ayuda + reserva" debajo/alrededor del input de búsqueda es visualmente
   más alto que el de escaneo.

4. **Tamaño de fuente del carrito vs sidebar** — en `CartLines.tsx:180`, el
   nombre del producto es `<p className="truncate font-medium">` sin clase de
   tamaño explícita, por lo que hereda el tamaño de cuerpo por defecto de
   Tailwind (`1rem`/16px; `body` en `src/app/globals.css:173-177` no
   redefine `font-size`). En `Nav.tsx:176-184`, cada link del sidebar usa
   `text-sm` (14px) explícito, y el texto de rol al pie usa `text-xs` (12px,
   `Nav.tsx:192-194`). No existe hoy ningún token de escala tipográfica
   compartido para "texto de cuerpo de operación" — sólo dos tokens puntuales
   `--text-workspace-title` (1.5rem) y `--text-workspace-kpi` (1.875rem) en
   `globals.css:145-146`, y la convención documentada
   (`ai/context/ui-system.md:72-77`) da reglas de jerarquía para `<h2>`, no
   para texto de línea/lista.

5. **Carrito sin scroll interno** — al contrario de lo que reporta el
   usuario, el código **ya** implementa scroll propio: `CartLines.tsx:58`
   (`<ul className="max-h-[28rem] overflow-y-auto">`), y hay un requisito
   normativo vigente que lo exige: `openspec/specs/ui-pos/spec.md:508-517`
   ("Cart list scrolls within its own container"). El límite es un valor fijo
   en rem (28rem ≈ 448px), no relativo al viewport. La falla reportada por el
   usuario probablemente ocurre porque, a 768px de alto de viewport, el resto
   del layout (header, Card de escaneo con su etiqueta partida en dos líneas,
   el botón "Vaciar carrito", el padding de las Cards) deja menos espacio
   vertical visible antes de que el carrito raíz de la página entre en scroll
   general en vez de que se note el scroll interno de `max-h-[28rem]` — o el
   contenido del carrito con líneas de producto pesable (que ocupan más alto
   por fila, `CartLines.tsx:170`) supera igual ese límite fijo. Esto también
   se relaciona con `openspec/changes/audit-pos-density-and-header-overflow/`
   (ver más abajo), que ya intervino la densidad de filas del carrito en este
   mismo viewport.

6. **Tamaño de texto de los inputs de búsqueda** — el input de código usa
   `text-base` explícito (16px, `ScanOmnibox.tsx:76`); el input de búsqueda no
   declara tamaño y hereda el mismo 16px por defecto. 16px es, en este
   proyecto, también el piso recomendado para no disparar el zoom automático
   de iOS en campos de texto — no hay una convención documentada que use un
   tamaño menor para inputs de este tipo.

### Changes abiertos que pisan la misma superficie (hallazgo de primer orden)

- `openspec/changes/audit-pos-density-and-header-overflow/` — ya intervino
  `PosView.tsx` y `Nav.tsx` en este mismo viewport (1366×768): compactó el
  input de escaneo, compuso escaneo+búsqueda en una fila, y refactorizó las
  filas del carrito. Su `tasks.md` tiene la mayoría de la implementación
  marcada, pero **quedan sin marcar** los pasos de verificación 1.3, 2.4,
  3.2, 4.4 y 5.1 — es decir, la verificación final (incluida densidad y
  accesibilidad) no se cerró. Este change no tocó ni el wrap de la etiqueta
  de búsqueda, ni el ancho del dropdown, ni ningún token tipográfico.
- `openspec/changes/refactor-erp-pos-visual-system/` — change abierto, de
  alcance mucho mayor (todas las pantallas, no sólo Ventas), cuya tarea 1.2
  dice explícitamente: *"Extend `globals.css` only with tokenized workspace,
  surface, **typography** and layout values required by the approved
  direction"*. Es decir, **la introducción de tokens tipográficos globales ya
  está reclamada como alcance de ese change**, y depende de mockups
  aprobados (`design.md`, sección "Mockups for approval") que a la fecha no
  se terminaron de implementar (casi todas las tareas sin marcar). Este es el
  hallazgo central para la pregunta 1 más abajo.

## Desired behavior

Expresado a nivel de escenario; el diseño concreto (qué clase, qué layout) es
tarea del `design.md`, no de este documento.

- **WHEN** el cajero abre Ventas en 1366×768, **THEN** el input de búsqueda
  por nombre arranca a la misma altura vertical que el input de código de
  barras, sin que la etiqueta de ayuda lo empuje hacia abajo. **Vía elegida:**
  acortar el copy de la etiqueta de búsqueda (ver `Copy and feedback`) para
  que entre en una sola línea en el ancho real de la columna `1fr` a 1366px,
  sin tocar su tamaño de fuente ni la proporción `1.5fr/1fr` de la grilla.
- **WHEN** el cajero escribe en el buscador y aparecen resultados, **THEN**
  el listado de resultados se ensancha hasta el ancho **completo** de la caja
  que envuelve ambos inputs de búsqueda (columna `1.5fr` + gap + columna
  `1fr`), posicionándose por encima de la zona del input de código mientras
  está abierto — el usuario aceptó explícitamente esa superposición visual
  transitoria a cambio de resultados más legibles. El dropdown deja de estar
  anclado sólo al `<div className="relative">` del input de nombre
  (`ScanOmnibox.tsx:81`) y pasa a posicionarse relativo al contenedor de la
  grilla completa (`ScanOmnibox.tsx:61`).
- **WHEN** no hay mensaje de estado que mostrar debajo de los inputs de
  búsqueda, **THEN** el espacio reservado para ese mensaje es el mínimo fijo
  necesario para una sola línea de texto, no un espacio mayor.
- **WHEN** se listan ítems en el carrito, **THEN** su tamaño de texto es
  consistente con la escala tipográfica del resto de la interfaz operativa
  (en particular, no desproporcionado frente al sidebar) usando un tamaño
  definido por un token reutilizable, no un valor hardcodeado por componente.
- **WHEN** el contenido del carrito supera el alto disponible en 1366×768,
  **THEN** el carrito scrollea de forma visible y consistente dentro de su
  propio contenedor, sin desbordar ni empujar el resto del layout. **Vía
  elegida:** se mantiene la estrategia de valor fijo en `CartLines.tsx:58`
  (no se pasa a un alto relativo al viewport), pero el valor de
  `max-h-[28rem]` se recalcula — ver "Valor propuesto para `max-h`" más abajo
  — y el comportamiento debe verificarse específicamente en 1366×768 con al
  menos una combinación de líneas unitarias y pesables.
- **WHEN** cualquier vista de Ventas usa texto, **THEN** su tamaño sale de un
  conjunto reutilizable de tokens (no un valor Tailwind ad-hoc por archivo),
  de forma que un ajuste futuro de escala se haga en un lugar y no archivo
  por archivo.

### Valor propuesto para `max-h` del carrito (punto 5)

Estimación basada en el presupuesto vertical real del layout a 1366×768, no
en el viewport completo de 768px (que asume ventana maximizada sin chrome de
SO/navegador, algo que en la práctica deja bastante menos alto útil):

- `WorkspaceContent` aporta `py-[2rem]` (`Workspace.tsx:41`) en breakpoint
  `md+` → 32px arriba + 32px abajo = **64px**.
- El `Card` de escaneo/búsqueda (`p-4 sm:p-5` → 20px de padding en `sm+`, más
  label + input + fila de estado `min-h-12`) ocupa aproximadamente
  **160–180px** con el fix del punto 1 y 3 ya aplicado (etiqueta en una
  línea, fila de estado más chica).
- El margen entre el `Card` de búsqueda y la sección del carrito
  (`mt-4 sm:mt-6`, `PosView.tsx:862`) aporta **24px**.
- La fila del botón "Vaciar carrito" (`mb-3` + botón `sm`) aporta
  aproximadamente **50px**.
- Total de espacio no disponible para el carrito: **~300–320px**.

Con un viewport de 768px "de libro" quedarían ~450px para el carrito (similar
al `28rem`/448px actual), pero en un navegador real a esa resolución de
pantalla (con barra de tareas del SO y chrome del navegador) el alto útil
suele ser notablemente menor — con frecuencia 620–660px en vez de 768px.
Tomando ese caso real como el "peor caso" a cubrir: **660px − 310px ≈ 350px**.

**Propuesta:** reemplazar `max-h-[28rem]` por **`max-h-[22rem]`** (352px) en
`CartLines.tsx:58`. Esto no es "agrandar" el límite sino ajustarlo a la baja
para que el scroll interno del carrito se dispare de forma confiable dentro
de la ventana real disponible, en vez de que el navegador termine
scrolleando la página completa antes de que el límite interno entre en
juego (que es, con más probabilidad, la causa de "no tengo scroll" que
reportó el usuario). Este valor es una estimación de partida — quien escriba
`design.md`/implemente debe verificarlo con DevTools en una ventana real a
1366×768 (no sólo el viewport CSS teórico) antes de cerrarlo, con al menos
una combinación de líneas unitarias y pesables.

## Primary actor

`cashier` y `admin` — ambos roles ven y operan Ventas (`ai/context/module-map.md`,
sección POS; `src/lib/nav.ts:4`).

## Roles and permissions

Sin cambios. Este change es puramente visual/de layout; no toca gates de rol
ni scopes del backend.

## Main user flow

Sin cambios en el flujo de venta (escanear/buscar → agregar línea → cobrar →
confirmar). El change ajusta cómo se ve y se distribuye la zona de
escaneo/búsqueda y el carrito dentro de ese flujo existente, no su secuencia.

## UI states

- **Carga**: sin cambios — no aplica a este layout fix (no hay un fetch nuevo).
- **Vacío**: el `EmptyState` del carrito vacío (`PosView.tsx:864`) no cambia
  de copy; si el nuevo tamaño de texto del carrito aplica también a ese
  mensaje, debe decirse explícitamente en el `design.md`.
- **Error**: el mensaje de error de búsqueda/stock (`entryStatusMessage`,
  `ScanOmnibox.tsx:191-202`) sigue existiendo; sólo cambia cuánto espacio fijo
  se reserva para su línea (punto 3), no su lógica de aparición ni su copy.
- **Éxito**: sin cambios de comportamiento — el flash de línea agregada y el
  total siguen igual.

## Keyboard and focus behavior

Sin cambios: el foco del input de escaneo (`autoFocus`, `ScanOmnibox.tsx:73`),
la navegación con flechas/Enter/Escape sobre el combobox de resultados
(`role="combobox"`, `ScanOmnibox.tsx:100-108`), y el atajo `F3` para foco en
el buscador se preservan tal cual están hoy. Nada en este pedido toca el
recorrido de teclado, sólo la geometría visual.

## Responsive behavior

El usuario acotó el reporte a 1366×768, pero el proyecto es mobile-first
(`AGENTS.md`, sección "Supervisión UX/UI") y ya hay una estrategia de
breakpoints fija: los de Tailwind v4 tal como los usa hoy el repo, sin agregar
breakpoints custom (`ai/skills/ux-ui-supervisor/references/responsive-design.md:90-143`).
La grilla de búsqueda pasa a una columna (apilada) por debajo de `lg`
(1024px) (`ScanOmnibox.tsx:61`), así que el wrap de la etiqueta de búsqueda
no desalinea nada por debajo de ese punto (no hay dos columnas que comparar).
Este change **no** debe romper ese comportamiento apilado en mobile/tablet, y
el ajuste de escala tipográfica del carrito debe seguir siendo legible desde
320px de ancho.

## Accessibility expectations

- El foco visible global y las asociaciones `label`/`htmlFor` existentes no
  cambian.
- Si el tamaño de fuente del carrito se reduce, debe mantenerse legible
  (no bajar de un tamaño que comprometa la lectura a distancia típica de un
  mostrador) — el `design.md` debe verificarlo, no asumirse aquí.
- El texto de cuerpo (16px) no debe reducirse por debajo del piso que evita
  el zoom automático de iOS en campos de formulario
  (`ai/skills/ux-ui-supervisor/references/responsive-design.md:422`, "no usar
  `clamp` en texto de cuerpo: 16px es 16px en todos los anchos").

## Copy and feedback

El usuario decidió acortar el copy de la etiqueta de búsqueda por nombre
para que entre en una sola línea a 1366px (en vez de reducir su tamaño de
fuente o cambiar la proporción de columnas). Copy actual
(`ScanOmnibox.tsx:83-89`): "¿Sin código? Buscá el producto por nombre" + badge
"(F3)". Copy propuesto, consistente en tono con el resto de etiquetas cortas
del POS (p. ej. "Escaneá o ingresá un código de barras",
`ScanOmnibox.tsx:64-65`):

> **"Buscá por nombre"** + badge "(F3)"

Mantiene el verbo imperativo en segunda persona (voseo rioplatense, igual que
la etiqueta de escaneo), elimina la pregunta retórica "¿Sin código?" (el
contraste con el input de código de barras ya es evidente por la posición
lado a lado) y el atajo de teclado sigue comunicado por el badge "(F3)" tal
como hoy. `design.md` debe confirmar que este copy entra en una sola línea en
el ancho real de la columna `1fr` a 1366px; si no alcanza, es la única pieza
de este documento que quedaría abierta a un ajuste menor de redacción (no de
tamaño de fuente ni de layout).

## Backend dependencies

Ninguna. Este es un change 100% frontend/visual; no hay endpoints nuevos ni
datos nuevos involucrados.

## API contract

No aplica — no se agregan, quitan ni modifican llamadas a `api()`. Los
endpoints que hoy alimentan Ventas (`GET /products/barcode/{barcode}` ·
`GET /products` · `GET /inventory/stock/{product_id}` · `POST /sales` ·
`POST /sales/{id}/items` · `PUT /sales/{id}/payment` ·
`POST /sales/{id}/confirm`, `ai/context/module-map.md`) no cambian.

## Data types

Ninguno. No se toca `src/lib/types.ts` ni la forma de `Product`, `CartLine`,
`Sale` o `Stock`.

## Error behavior

Sin cambios de lógica de error; sólo cambia el espacio fijo reservado para
mostrar el mensaje de error/estado (punto 3), no qué mensajes existen ni de
dónde salen (`resolveEntryStatus`, `src/lib/posStatus.ts`, no leído en detalle
porque no aplica a este alcance visual).

## Edge cases

- Nombre de producto muy largo en el dropdown de resultados: hoy usa
  `truncate` (`ScanOmnibox.tsx:136,166`); si el dropdown se ensancha, sigue
  pudiendo truncar en casos extremos — el `design.md` debe decidir si el
  ensanchado reduce la necesidad de truncar o si el truncado se mantiene como
  red de seguridad.
  Sin resultados / cargando: el layout del dropdown no debe reservar espacio
  cuando no hay `searchTerm` o `searchDismissed` es `true`
  (`ScanOmnibox.tsx:117-119`) — comportamiento ya existente, no cambia.
- Carrito con una mezcla de líneas unitarias y pesables (alturas de fila
  distintas, `CartLines.tsx:169-173`) a 1366×768: es el caso concreto que
  hay que verificar para el punto 5, no sólo líneas unitarias homogéneas.
- Viewport de admin vs cashier: sin diferencia, ambos ven el mismo `PosView`.

## Affected routes

`src/app/(app)/page.tsx` (ruta `/`, "Ventas") — sin cambio de ruta, sólo de
composición visual del componente que renderiza.

## Affected components

- `src/components/pos/ScanOmnibox.tsx` — etiqueta de búsqueda, ancho del
  dropdown de resultados, espacio reservado para el mensaje de estado.
- `src/components/pos/CartLines.tsx` — tamaño de texto de las líneas y
  posiblemente el criterio de `max-h`/scroll del contenedor.
- `src/components/pos/PosView.tsx` — sólo si el fix requiere tocar la
  composición del `Card` que envuelve `ScanOmnibox` o la sección del carrito;
  no se anticipa cambio de lógica en este archivo.
- `src/components/shell/Nav.tsx` — no se modifica; es la referencia de escala
  a igualar, no un componente afectado.

## Affected libraries

Ninguna lógica nueva de `lib/` es previsible: todo lo reportado es
CSS/layout/tipografía, no cómputo. Si la escala tipográfica se resuelve como
tokens en `globals.css` + clases utilitarias, no hay código en `lib/` que
generar. Si en cambio el `design.md` decide una utilidad JS/TS para elegir
variante por breakpoint (no recomendado dado que el proyecto no usa esa
técnica en ningún lado), eso debería revisarse contra
`ai/context/frontend-conventions.md` en esa etapa, no acá.

## Testing implications

No hay tests de componente en este repo (`AGENTS.md`, regla 8). Nada de este
alcance es lógica pura testeable en `lib/*.test.ts` — todo es verificación
visual manual en los viewports afectados (1366×768 como caso principal
reportado, más la matriz responsive mínima para no romper mobile/tablet). Se
deben correr igual `npm run lint` y `npm test` como red de seguridad general.

## Deployment considerations

Ninguna — no hay migración de datos, no hay coordinación de despliegue con el
backend, no hay flags. El único riesgo de "orden" es de coordinación con los
otros dos changes abiertos: si alguno de ellos avanza en paralelo sobre los
mismos archivos (`ScanOmnibox.tsx`, `CartLines.tsx`, `PosView.tsx`,
`globals.css`), puede haber conflictos de merge o retrabajo, no de runtime —
el usuario ya decidió avanzar de todas formas (`Decisions made`, punto 1).

## Out of scope

- Cualquier pantalla que no sea Ventas (`/`) — el usuario fue explícito en
  que este change es sólo Ventas; otras pantallas quedan para changes
  futuros.
- Un sistema tipográfico completo para toda la aplicación — ese alcance ya
  está reclamado por `refactor-erp-pos-visual-system` (tarea 1.2) y depende
  de mockups aprobados que no forman parte de este pedido. Este change sólo
  sienta la fundación mínima necesaria para resolver los puntos 4 y 6 en
  Ventas (`Decisions made`, punto 1).
- Cambios al flujo de venta, cálculo de totales, pagos, confirmación, o
  cualquier lógica de `lib/cart.ts`, `lib/posStatus.ts`, `lib/posSearch.ts`.
- Cambios de permisos, roles o navegación.
- Cualquier trabajo de `audit-pos-density-and-header-overflow` o
  `refactor-erp-pos-visual-system` más allá de la coordinación de archivos ya
  descripta en `Deployment considerations`.
- Agregar dependencias (p. ej. una librería de tipografía fluida): no se
  evaluó ni se propone ninguna.

## Decisions made

Decisiones tomadas explícitamente por el usuario, respondiendo las 4
preguntas bloqueantes planteadas por el análisis inicial:

1. **Coordinación con `refactor-erp-pos-visual-system`:** este change avanza
   como un change nuevo e **independiente**, con una fundación tipográfica
   **mínima** acotada a Ventas (carrito + inputs de búsqueda). No se espera a
   que el refactor grande avance; ese change podrá reconciliar o reemplazar
   estos tokens más adelante cuando defina su propia escala completa.
2. **Texto de ayuda del buscador:** se acorta el copy ("Buscá por nombre" en
   vez de "¿Sin código? Buscá el producto por nombre") para que entre en una
   línea — no se reduce el tamaño de fuente de esa etiqueta ni se cambia la
   proporción `1.5fr/1fr` de la grilla. Ver `Copy and feedback`.
3. **Ancho del dropdown de resultados:** se ensancha hasta el ancho completo
   de la caja que envuelve ambos inputs (código + nombre); puede superponerse
   visualmente a la zona del input de código mientras está abierto — el
   usuario aceptó ese trade-off a cambio de resultados más legibles.
4. **Alto del carrito:** se mantiene la estrategia de valor fijo (no se pasa
   a un alto relativo al viewport), pero recalculado para cubrir mejor el
   caso real a 1366×768 con líneas mixtas. Ver "Valor propuesto para
   `max-h`" en `Desired behavior`.

Lo que **además** se resolvió leyendo el repo, sin necesidad de preguntar:

- Confirmado que "Ventas" es la ruta `/` (POS), no `/sales` (Historial):
  coincide la descripción del usuario (código de barras, buscador por
  nombre, carrito) con `src/lib/nav.ts:4` y `ai/context/module-map.md`.
- El carrito **ya tiene** `overflow-y-auto` con un `max-h-[28rem]` fijo
  (`CartLines.tsx:58`) y hay un requisito normativo vigente que lo exige
  (`ui-pos/spec.md:508-517`) — el punto 5 no es "falta implementarlo" sino
  "el límite fijo actual no cubre el caso reportado a 1366×768 con líneas
  mixtas", y probablemente interactúa con la densidad ya tocada por
  `audit-pos-density-and-header-overflow`.
- No existe hoy ningún token de escala tipográfica de cuerpo/lista
  reutilizable; sólo dos tokens puntuales (`--text-workspace-title`,
  `--text-workspace-kpi`) sin relación con este caso.
- La estrategia de breakpoints a usar, si la escala tipográfica necesita
  variantes, ya está fijada por convención del proyecto: los breakpoints de
  Tailwind v4 tal como se usan hoy (`sm/md/lg/xl`), sin breakpoints custom, y
  sin `clamp()` en texto de cuerpo (16px fijo en todos los anchos) — esto
  respondía una posible pregunta y no hace falta preguntarlo.
- Ambos roles (`cashier`, `admin`) ven la misma pantalla; no hay variación de
  permisos que este change deba considerar.

## Remaining non-blocking questions

Ninguna pregunta bloqueante pendiente. Quedan dos detalles menores que
`design.md` puede resolver directamente sin volver a preguntarle al usuario:

- ¿El truncado de nombres largos en el dropdown de resultados se mantiene
  como red de seguridad aun después de ensanchar la lista, o el ensanchado
  debe eliminar la necesidad de truncar en los casos comunes? Puede
  resolverse en `design.md` con el ancho final definido.
- ¿El nuevo tamaño de texto del carrito debe aplicar también al mensaje de
  `EmptyState` ("El carrito está vacío…") para mantener coherencia, o ese
  mensaje queda con su tamaño actual? No bloquea: es un detalle menor de
  consistencia que se puede decidir al diseñar.
- ¿El copy propuesto "Buscá por nombre" entra en una línea en el ancho real
  de la columna a 1366px, o necesita un ajuste menor de redacción? Ver nota
  al final de `Copy and feedback`.

## Evidence consulted

- `ai/roles/requirement-analyst.md`, `ai/skills/analyze-frontend-requirement/SKILL.md`
- `AGENTS.md`, `ai/context/module-map.md` (sección POS y sección Sales)
- `ai/context/ui-system.md` (tokens, jerarquía de subtítulos, motion, a11y)
- `ai/skills/ux-ui-supervisor/references/responsive-design.md` (estrategia de
  breakpoints, uso de `clamp()`)
- `openspec/specs/ui-pos/spec.md` (requisito "Cart list scrolls within its
  own container", líneas 508-517; requisito de overlay de resultados, línea
  498; atajos de teclado, línea 539; persistencia de carrito, línea 554)
- `openspec/changes/audit-pos-density-and-header-overflow/proposal.md` y
  `tasks.md`
- `openspec/changes/refactor-erp-pos-visual-system/proposal.md`, `tasks.md` y
  encabezados de `design.md`
- `src/components/pos/ScanOmnibox.tsx` (completo)
- `src/components/pos/CartLines.tsx` (completo)
- `src/components/pos/PosView.tsx` (imports, JSX de composición líneas
  830-899)
- `src/components/shell/Nav.tsx` (completo, referencia de escala tipográfica)
- `src/app/globals.css` (bloque `@theme` completo y bloque `body`/utilidades
  `.data`/`.num`)
- `src/lib/nav.ts` (labels de `NAV_ITEMS`)
- `git log` de los dos changes abiertos relevantes, para confirmar vigencia
  temporal (agosto 2026, ambos sin cerrar)
