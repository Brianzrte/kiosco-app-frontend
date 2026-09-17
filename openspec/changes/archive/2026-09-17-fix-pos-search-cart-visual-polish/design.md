## Context

Ventas (`/`, componente `PosView.tsx`) es la pantalla de mayor uso del
turno. A 1366×768 el cajero reportó seis fallas visuales concretas,
verificadas contra el código actual (`ScanOmnibox.tsx`, `CartLines.tsx`,
`globals.css`, `Nav.tsx`):

1. La etiqueta del buscador por nombre ("¿Sin código? Buscá el producto por
   nombre" + badge "(F3)", `ScanOmnibox.tsx:87-89`) hace salto de línea en el
   ancho de la columna `1fr` a 1366px, empujando su input más abajo que el de
   código de barras.
2. El dropdown de resultados (`ScanOmnibox.tsx:120-122`) está anclado sólo al
   `<div className="relative">` del input de nombre (`ScanOmnibox.tsx:81`),
   heredando su ancho de columna `1fr`, no el de la grilla completa.
3. El bloque `min-h-12` debajo de la grilla (`ScanOmnibox.tsx:190`) reserva
   3rem siempre, tenga o no `entryStatusMessage`.
4. El nombre de producto en el carrito (`CartLines.tsx:180`,
   `<p className="truncate font-medium">`) no declara tamaño y hereda 16px
   por defecto; el sidebar (`Nav.tsx:176`) usa `text-sm` (14px) explícito.
   No existe hoy un token de escala de cuerpo/lista — sólo
   `--text-workspace-title` y `--text-workspace-kpi` (`globals.css:145-146`),
   ninguno aplicable a este caso.
5. El límite `max-h-[28rem]` (448px, `CartLines.tsx:58`) no deja margen
   suficiente en un navegador real a 1366×768 (alto útil habitual
   620–660px, no 768px "de libro") una vez descontado el resto del layout
   (`Workspace` padding, `Card` de escaneo, margen, botón "Vaciar
   carrito"), estimado en ~300–320px de espacio no disponible para el
   carrito.
6. El input de código usa `text-base` explícito (`ScanOmnibox.tsx:76`); el
   de nombre no declara tamaño y hereda el mismo 16px.

Dos changes abiertos tocan la misma superficie sin resolver estos puntos:
`audit-pos-density-and-header-overflow` (ya intervino densidad de filas del
carrito y composición de `PosView.tsx`, con verificación final sin cerrar) y
`refactor-erp-pos-visual-system` (reclama tokens tipográficos globales para
toda la app, bloqueado por mockups no aprobados). El usuario decidió que
este change avanza de forma independiente, con una fundación tipográfica
deliberadamente mínima que esos changes podrán reconciliar después.

## Goals / Non-Goals

**Goals:**

- Alinear verticalmente el input de código y el de nombre a 1366px sin
  cambiar la proporción `1.5fr/1fr` de la grilla ni el tamaño de fuente de
  la etiqueta.
- Ensanchar el dropdown de resultados al ancho completo de la caja de ambos
  inputs.
- Reducir a lo mínimo necesario el espacio fijo reservado para el mensaje
  de estado cuando no hay mensaje.
- Igualar la escala tipográfica del texto de línea del carrito a la del
  resto de la interfaz operativa, mediante un token reutilizable.
- Ajustar el límite fijo de alto del carrito para que su scroll interno se
  dispare de forma confiable a 1366×768 con líneas mixtas (unitarias y
  pesables).
- Revisar (no necesariamente cambiar) el tamaño de los inputs de búsqueda
  sin bajar de 16px.
- Sentar una fundación tipográfica mínima y explícitamente parcial,
  reutilizable sólo donde este change la necesita.

**Non-Goals:**

- Un sistema tipográfico completo para toda la aplicación (alcance de
  `refactor-erp-pos-visual-system`).
- Cualquier cambio en otras pantallas fuera de Ventas.
- Cambios al flujo de venta, cálculo de totales, pagos, confirmación, o
  lógica de `lib/cart.ts`, `lib/posStatus.ts`, `lib/posSearch.ts`.
- Cambios de roles, permisos o navegación.
- Agregar una dependencia (p. ej. tipografía fluida con `clamp()`): no se
  evalúa ni se introduce.
- Pasar el alto del carrito a un valor relativo al viewport: se mantiene la
  estrategia de valor fijo, sólo se recalcula.

## User flow

Sin cambios de secuencia: escanear/buscar → agregar línea → cobrar →
confirmar. Este change sólo ajusta la geometría visual y la tipografía de la
zona de escaneo/búsqueda y del carrito dentro de ese flujo existente.

## UI states

- **Carga**: sin cambios; no hay un fetch nuevo involucrado en este change.
- **Vacío**: el `EmptyState` del carrito (`PosView.tsx:864`,
  "El carrito está vacío. Escaneá un producto para empezar la venta.") no
  cambia su copy. Su tamaño de texto **no** se toca: `EmptyState` es un
  primitive genérico usado en otras pantallas fuera de Ventas y no forma
  parte de la fundación tipográfica mínima de este change (ver Decisión 6).
- **Buscando / sin resultados / error de stock**: el `entryStatusMessage`
  (`ScanOmnibox.tsx:191-202`) sigue apareciendo con la misma lógica y el
  mismo copy; sólo cambia el alto reservado cuando no hay mensaje (Decisión
  3).
- **Dropdown abierto**: se ensancha al ancho completo de la grilla y puede
  superponerse visualmente al input de código mientras está abierto
  (Decisión 2) — comportamiento aceptado explícitamente por el usuario.
- **Éxito** (línea agregada/incrementada): sin cambios de lógica; el
  `flash` sigue trayendo la línea a la vista dentro del contenedor de
  scroll del carrito, ahora con el `max-h` recalculado (Decisión 5).

## Decisions

### Decisión 1 — Acortar el copy del buscador, no su tamaño ni la grilla

Se reemplaza "¿Sin código? Buscá el producto por nombre" por
**"Buscá por nombre"**, manteniendo el badge "(F3)" tal cual
(`ScanOmnibox.tsx:87-89`). Verificado contra el ancho real de la columna
`1fr` a 1366px (≈ (1366 − 2×32 `layout-rail`/padding de página − 16 `gap-4`)
× 1/2.5 aprox. 300–330px de columna útil dentro del `Card` con `p-4 sm:p-5`):
el texto "Buscá por nombre (F3)" en `text-sm font-medium` (14px) mide
sensiblemente menos que la columna disponible, a diferencia del copy actual
que ronda el doble de caracteres. Se descarta reducir el tamaño de fuente de
la etiqueta (perdería legibilidad y rompería la paridad visual con la
etiqueta de escaneo, que usa el mismo `text-sm font-medium`) y se descarta
cambiar la proporción `1.5fr/1fr` (movería el layout completo por un
problema puntual de copy) — ambas alternativas fueron explícitamente
descartadas por el usuario.

### Decisión 2 — Dropdown ancho a la caja completa, anclado a la grilla

El `<ul id="pos-search-results">` deja de estar dentro del
`<div className="relative">` que envuelve sólo el input de nombre
(`ScanOmnibox.tsx:81`) y pasa a anclarse al contenedor de la grilla completa
(`ScanOmnibox.tsx:61`, columna `1.5fr` + gap + columna `1fr`). El
posicionamiento sigue siendo `absolute`/overlay: no cambia de posición el
carrito ni el resto del POS (requisito vigente "Search results do not
reflow the POS", `ui-pos/spec.md`), sólo su ancho horizontal. Se acepta que,
mientras está abierto, el dropdown se superponga visualmente a la zona del
input de código — decisión explícita del usuario a cambio de nombres
legibles sin depender tanto de `truncate`. Alternativa descartada: mantener
el ancho actual y sólo reducir el tamaño de fuente de los resultados —
rechazada porque el problema reportado es de espacio, no de tamaño de
fuente, y bajar el tamaño de fuente de un ítem clickeable reduce su
objetivo táctil.

### Decisión 3 — Alto reservado del mensaje de estado: se reduce, no se elimina

El requisito vigente "Entry status region shows one prioritized message
without reflow" (`ui-pos/spec.md`) exige que el área bajo los inputs
reserve **siempre** el alto de una línea de mensaje, tenga o no texto, para
que mostrar u ocultar el mensaje no mueva el carrito ni el resto del POS.
Ese comportamiento se conserva sin cambios: el fix no elimina la reserva ni
la hace condicional. Lo que cambia es el **valor** reservado: el
`min-h-12` (3rem/48px) actual de `ScanOmnibox.tsx:190` es mayor que lo que
ocupa una sola línea de `text-sm` (el tamaño real del mensaje,
`ScanOmnibox.tsx:196-197`); se reduce al mínimo fijo que efectivamente
necesita esa línea, calculado en implementación a partir del `line-height`
real de `text-sm` más el padding vertical que ya usa el mensaje cuando es
un error (`px-4 py-3` en el caso `role="alert"`). Esto resuelve el punto 3
del reporte sin tocar la lógica de aparición del mensaje
(`resolveEntryStatus`, fuera de alcance), su copy, ni el requisito vigente
de "sin reflow". Combinado con la Decisión 1, el bloque completo de ayuda +
reserva bajo la columna de búsqueda deja de ser más alto que el de escaneo.

### Decisión 4 — Tokens tipográficos mínimos para texto operativo

Se agregan al bloque `@theme` de `globals.css` únicamente los tokens que
este change necesita para el carrito y los inputs de búsqueda — no una
escala completa. Nombre propuesto: `--text-operational-body: 0.875rem`
(14px), alineado al `text-sm` que ya usa `Nav.tsx:176` como referencia de
escala del resto de la interfaz operativa. Se define como token de
`@theme` (no como clase Tailwind arbitraria hardcodeada) para que
`refactor-erp-pos-visual-system` pueda reconciliarlo o reemplazarlo más
adelante sin tener que descubrir valores dispersos por componente. No se
crean tokens para tamaños que ya tienen equivalente Tailwind estándar usado
en el resto del proyecto (`text-xs`, `text-sm`, `text-base`): sólo se nombra
un token donde el requisito es "igualar esta escala a una referencia
concreta y no repetir el valor a mano en cada componente futuro que toque
Ventas".

Alternativa descartada: usar directamente la utilidad `text-sm` de Tailwind
en `CartLines.tsx` sin token nuevo. Se descarta porque el pedido del
usuario es explícito en que el tamaño salga "de un conjunto reutilizable de
tokens, no un valor Tailwind ad-hoc por archivo" (`Desired behavior`,
Requirement Context) — aunque el valor final coincida numéricamente con
`text-sm`, la intención declarada es tener un punto único de ajuste futuro,
no una clase utilitaria repetida.

### Decisión 5 — Nombre del producto en el carrito usa el token operativo

`CartLines.tsx:180` dejar de heredar el tamaño de cuerpo por defecto (16px)
y pasa a usar el token de la Decisión 4. El resto de las clases de la fila
(`text-sm text-text-secondary` para el precio unitario,
`text-sm font-semibold`/`text-base font-semibold` para cantidades y
subtotales) no se toca en este change salvo que quede visualmente
inconsistente después de bajar el nombre del producto — si eso ocurre, la
implementación debe evaluarlo contra este mismo token, no introducir un
tamaño nuevo ad hoc.

### Decisión 6 — Alcance del token tipográfico: no toca `EmptyState`

El `EmptyState` de carrito vacío usa el primitive genérico
`components/ui/states` compartido por otras pantallas fuera de Ventas.
Aplicarle el mismo token cambiaría su apariencia en pantallas no
alcanzadas por este change (fuera de alcance explícito). El mensaje de
carrito vacío mantiene su tamaño de texto actual.

### Decisión 7 — `max-h` del carrito: `28rem` → `22rem`, valor de partida a verificar

Se reemplaza `max-h-[28rem]` por `max-h-[22rem]` en `CartLines.tsx:58`,
siguiendo la estimación de presupuesto vertical del Requirement Context
(≈300–320px de espacio no disponible sobre un alto útil real de
620–660px a 1366×768 con chrome de navegador/SO, no los 768px teóricos del
viewport CSS). Se mantiene la estrategia de valor fijo en `rem` (no
`vh`/`dvh`) porque el requisito vigente
("Cart list scrolls within its own container",
`openspec/specs/ui-pos/spec.md`) ya asume un contenedor con límite propio, y
pasar a una unidad relativa al viewport es un cambio de estrategia mayor
que el usuario descartó explícitamente. Antes de cerrar la tarea de
implementación, quien la ejecute debe verificar con DevTools en una ventana
real a 1366×768 (no sólo el viewport CSS teórico) que el scroll interno se
dispara de forma visible con al menos una combinación de líneas unitarias y
pesables, y ajustar el valor si la medición real difiere de la estimación.
Esto queda explícito como tarea de verificación manual, no como decisión
cerrada de forma numérica definitiva.

### Decisión 8 — Tamaño de texto de los inputs de búsqueda: se mantiene en 16px

Se revisó el pedido de "análisis UX de tamaños de texto" del punto 6. Bajar
el tamaño del input de nombre por debajo de 16px dispararía el zoom
automático de iOS en campos de formulario — restricción documentada del
proyecto (`ai/skills/ux-ui-supervisor/references/responsive-design.md:422`)
y confirmada como piso también por el propio Requirement Context. Se
descarta reducir el tamaño de ambos inputs. Ambos quedan explícitamente en
16px (`text-base`): el input de código ya lo declara
(`ScanOmnibox.tsx:76`); el de nombre pasa a declararlo también de forma
explícita en vez de heredarlo implícitamente, para que quede documentado
como una decisión y no un valor por defecto accidental.

### Decisión 9 — Truncado de nombres largos en el dropdown se mantiene como red de seguridad

El ensanchado del dropdown (Decisión 2) reduce la frecuencia con la que
`truncate` corta un nombre, pero no la elimina para nombres extremadamente
largos. `truncate` se mantiene en ambos casos del dropdown
(`ScanOmnibox.tsx:136,166`) sin cambios de lógica, sólo se beneficia del
ancho mayor disponible.

## Accessibility

- No cambian las asociaciones `label`/`htmlFor` (`scan`/`pos-search`) ni el
  foco visible global.
- El nuevo tamaño del texto del carrito (token de la Decisión 4, 14px) se
  mantiene por encima del piso de legibilidad ya usado en el resto de la
  interfaz operativa (mismo tamaño que `Nav.tsx` usa hoy para sus links); no
  se introduce un tamaño menor a 14px en texto de línea de venta.
- El `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`
  y `role="option"`/`aria-selected` del dropdown de resultados
  (`ScanOmnibox.tsx:100-108,120-130`) no cambian; sólo cambia el ancho del
  contenedor visual que los envuelve.
- El mensaje de estado sigue usando `role="alert"`/`role="status"` según
  corresponda (`ScanOmnibox.tsx:193`); sólo cambia su alto reservado cuando
  está vacío.
- El input de búsqueda por nombre se mantiene en 16px, preservando el piso
  que evita el zoom automático de iOS.

## Keyboard and focus behavior

Sin cambios: `autoFocus` del input de escaneo, atajo `F3` para foco en el
buscador, navegación ArrowUp/ArrowDown/Enter/Escape sobre el combobox de
resultados, y los atajos del carrito (`F8`, `F9`, `Alt+1/2/3`) se preservan
tal cual están hoy — ninguno de los ajustes de este change toca el
recorrido de teclado ni el orden de foco, sólo la geometría y tipografía
visual.

## Responsive behavior

- La grilla de escaneo/búsqueda mantiene su columna única (apilada) por
  debajo de `lg` (1024px, `ScanOmnibox.tsx:61`); el acortamiento del copy
  (Decisión 1) no afecta ese comportamiento, sólo mejora el caso de dos
  columnas a 1366px.
- El ensanchado del dropdown (Decisión 2) se ancla al mismo contenedor que
  ya pasa a una sola columna en mobile/tablet, por lo que en esos anchos el
  dropdown ya ocupaba, de hecho, el ancho de la única columna visible; el
  cambio de anclaje no introduce un comportamiento nuevo por debajo de
  `lg`.
- El token tipográfico del carrito (Decisión 4/5) no varía por breakpoint:
  sigue la convención del proyecto de no usar `clamp()` en texto de cuerpo
  y de no introducir breakpoints custom — 14px es 14px en todos los
  anchos, igual que hoy es 16px en todos los anchos. La legibilidad desde
  320px de ancho se verifica manualmente (tarea de `tasks.md`).
- El `max-h` recalculado del carrito (Decisión 7) es un valor fijo que hoy
  ya aplica en todos los anchos (no está condicionado a un breakpoint); este
  change no le agrega ni le quita condicionalidad responsive.

## API contract

No aplica. No se agregan, quitan ni modifican llamadas a `api()`. Los
endpoints que alimentan Ventas (`GET /products/barcode/{barcode}`,
`GET /products`, `GET /inventory/stock/{product_id}`, `POST /sales`,
`POST /sales/{id}/items`, `PUT /sales/{id}/payment`,
`POST /sales/{id}/confirm`) no cambian.

## Error handling

Sin cambios de lógica de error. `entryStatusMessage` y
`entryStatusIsError` siguen viniendo de `resolveEntryStatus`
(`src/lib/posStatus.ts`, fuera de alcance); sólo cambia cuánto espacio fijo
reserva su wrapper cuando no hay mensaje (Decisión 3).

## Backend coordination

Ninguna. Change 100% frontend/visual: no hay endpoints nuevos, cambio de
contrato, cambio de autorización ni dependencia de despliegue. No se crea
`backend-request.md`.

## Risks / Trade-offs

- [Riesgo] El dropdown ensanchado se superpone visualmente al input de
  código mientras está abierto → Mitigación: decisión explícita y aceptada
  por el usuario; el dropdown sigue siendo un overlay (`absolute`) que no
  reflowea el layout, y se cierra con Escape/selección/click afuera como
  hoy.
- [Riesgo] El valor `22rem` de `max-h` es una estimación, no una medición
  directa en un navegador real → Mitigación: tarea de verificación manual
  explícita en `tasks.md` con DevTools a 1366×768 real (no viewport CSS
  teórico) y con una combinación de líneas unitarias y pesables antes de
  cerrar; si la medición difiere, se ajusta el valor en la misma tarea sin
  requerir una nueva ronda de decisiones de producto (el valor numérico
  exacto no es una decisión de producto, es un ajuste técnico dentro del
  criterio ya aprobado de "valor fijo recalculado").
- [Riesgo] Coordinación de archivo con `audit-pos-density-and-header-overflow`
  (mismos archivos, verificación final sin cerrar) y con
  `refactor-erp-pos-visual-system` (reclama tokens tipográficos globales)
  → Mitigación: el usuario decidió avanzar igual; el riesgo es de
  conflicto de merge/retrabajo, no de runtime. El nuevo token
  (`--text-operational-body`) se nombra de forma explícitamente acotada
  ("operational-body", no "typography-scale-*") para minimizar colisión de
  nombre si el refactor grande define su propia escala más adelante.
- [Riesgo] Bajar el nombre del producto del carrito de 16px a 14px podría
  leerse como "menos importante" frente al resto de la fila → Mitigación:
  se mantiene `font-medium` (el peso que ya lo diferencia visualmente del
  resto de la fila) y el nuevo tamaño iguala, no reduce por debajo de, la
  escala que ya usa el sidebar como referencia operativa.

## Migration Plan

No aplica migración de datos ni de estado persistido. El único cambio con
efecto de "migración" visual es el token tipográfico nuevo en `globals.css`
(`@theme`), que es aditivo (no reemplaza ni renombra un token existente) y
sólo lo consumen los dos archivos declarados en `Impact`. No requiere
coordinación de despliegue ni flags.

## Rollback

Revertir el commit del change: los cuatro archivos tocados
(`ScanOmnibox.tsx`, `CartLines.tsx`, `globals.css`, y `PosView.tsx` si
aplicó un ajuste menor) vuelven a su estado anterior sin dependencias
externas que deshacer, porque no hay contrato de API, tipo persistido ni
dato de backend involucrado.

## Open Questions

- El valor final de `max-h` (`22rem` u otro cercano) se confirma con
  medición real en DevTools durante la implementación (Decisión 7,
  Riesgo); no bloquea la escritura de este change.
- El nombre exacto del token tipográfico (`--text-operational-body` u otro
  nombre equivalente) puede ajustarse en implementación si colisiona con
  una convención de nombres que surja en paralelo en
  `refactor-erp-pos-visual-system`; el valor y el propósito del token no
  cambian.

## Calibración visual final autorizada

La validación manual del usuario a 1366×768 reemplaza los valores iniciales
de este documento cuando difieren: el carrito usa un máximo fijo de `29rem`;
la card del carrito usa padding compacto de `p-2`; la card de escaneo y
búsqueda no tiene padding inferior; y la región de estado reserva `2rem`,
igualando también la altura exterior de sus mensajes de una línea. En `xl` y
superiores, los datos de cada línea del carrito (nombre, precio unitario,
cantidad y subtotal) usan `text-xs`; por debajo de `xl` conservan el token
operativo de 14px. Los valores de los inputs de búsqueda permanecen en 16px,
pero sus placeholders usan `text-xs` en `xl` y superiores. El error de peso
se muestra bajo su línea pesable, asociado accesiblemente al input, para no
comprimir sus controles. Esta calibración supersede las Decisiones 3, 5, 7 y
8 en los puntos específicos descritos.
