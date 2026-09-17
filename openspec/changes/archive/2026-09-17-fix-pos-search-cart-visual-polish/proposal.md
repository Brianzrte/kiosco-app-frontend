## Why

En Ventas (`/`, 1366×768) la etiqueta larga del buscador por nombre hace salto
de línea y desalinea su input respecto del de código de barras, el dropdown
de resultados es más angosto que el resto de la caja de búsqueda y trunca
nombres, hay espacio fijo reservado de más debajo de ambos inputs, el texto
del carrito es visualmente más grande que el resto de la interfaz operativa
(sidebar) sin ningún token que lo explique, y el carrito no scrollea de forma
confiable dentro de su propio contenedor a esa resolución porque su límite
fijo actual (`max-h-[28rem]`) no cubre el espacio vertical real disponible.
El cajero pierde tiempo y precisión visual en la pantalla que usa todo el
turno.

## What Changes

- Acortar el copy de la etiqueta del buscador por nombre a "Buscá por
  nombre" + badge "(F3)" para que entre en una sola línea a 1366px, sin
  cambiar su tamaño de fuente ni la proporción `1.5fr/1fr` de la grilla de
  escaneo/búsqueda.
- Ensanchar el dropdown de resultados de búsqueda al ancho completo de la
  caja que envuelve ambos inputs (código + nombre), en vez del ancho de la
  sola columna de búsqueda; el dropdown puede superponerse visualmente a la
  zona del input de código mientras está abierto.
- Reducir el espacio fijo reservado debajo de los inputs de búsqueda al
  mínimo necesario para una línea de mensaje de estado, en vez del alto fijo
  actual que se reserva siempre.
- Introducir una fundación tipográfica mínima (tokens reutilizables) para el
  texto de cuerpo/línea de la zona operativa de Ventas, acotada al carrito y
  a los inputs de búsqueda — no un sistema tipográfico completo de toda la
  app.
- Aplicar esa fundación para que el texto de las líneas del carrito sea
  consistente en escala con el resto de la interfaz operativa (referencia:
  sidebar), en vez de heredar el tamaño de cuerpo por defecto de Tailwind.
- Recalcular el límite fijo de alto del carrito (`max-h-[28rem]` →
  `max-h-[22rem]` como punto de partida, a verificar) para que su scroll
  interno se dispare de forma confiable a 1366×768 con una mezcla de líneas
  unitarias y pesables, sin pasar a un alto relativo al viewport.
- Revisar el tamaño de texto de los inputs de búsqueda (código y nombre) sin
  bajar del piso de 16px que evita el zoom automático de campos de texto en
  iOS.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `ui-pos`: comportamiento de layout y tipografía de la zona de
  escaneo/búsqueda (`ScanOmnibox`) y del carrito (`CartLines`) en la pantalla
  de Ventas. No cambia el flujo de venta, el contrato de API, los roles ni
  los requisitos ya vigentes de scroll interno del carrito, atajos de
  teclado o comportamiento del combobox de resultados — sólo ajusta su
  geometría, ancho, copy y escala tipográfica.

## Impact

- `src/components/pos/ScanOmnibox.tsx`: copy de la etiqueta de búsqueda,
  ancho/anclaje del dropdown de resultados (`ScanOmnibox.tsx:81,120-122`),
  alto reservado para el mensaje de estado (`ScanOmnibox.tsx:190-203`),
  tamaño de texto del input de búsqueda.
- `src/components/pos/CartLines.tsx`: tamaño de texto del nombre de producto
  (`CartLines.tsx:180`) mediante un token en vez de un valor implícito, y
  valor de `max-h` del contenedor con scroll (`CartLines.tsx:58`).
- `src/app/globals.css`: nuevos tokens tipográficos mínimos en el bloque
  `@theme` (escala de cuerpo/lista), sin tocar los tokens existentes
  `--text-workspace-title` / `--text-workspace-kpi`.
- `src/components/pos/PosView.tsx`: sólo si la composición del `Card` de
  escaneo o de la sección del carrito requiere un ajuste menor de wrapper;
  no se anticipa cambio de lógica.
- Sin impacto en backend, tipos, `lib/`, roles o navegación.
- Coordinación de archivo con `openspec/changes/audit-pos-density-and-header-overflow/`
  (mismos archivos, verificación final pendiente en ese change) y con
  `openspec/changes/refactor-erp-pos-visual-system/` (que reclama tokens
  tipográficos globales para toda la app, aún sin implementar); este change
  avanza de forma independiente y ambos podrán reconciliarse más adelante.
