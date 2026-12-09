# Componentes y recorridos del frontend

Usá esta guía para ubicar el punto de entrada, seguir una operación hasta el backend y elegir qué comportamiento vecino probar. Las páginas de [App Router](../../src/app/) conectan rutas y controles de acceso con las vistas. Las vistas de [components](../../src/components/) coordinan formularios y estados de interacción. Los tipos y las funciones reutilizables de [lib](../../src/lib/) definen cómo la interfaz interpreta datos y prepara solicitudes. Las decisiones de negocio y los permisos efectivos se comprueban en el backend.

## Sesión, navegación y llamadas HTTP

El [layout autenticado](../../src/app/(app)/layout.tsx) exige sesión antes de renderizar la aplicación. Cada página aplica su control de roles mediante [roles.ts](../../src/lib/roles.ts). La navegación usa [nav.ts](../../src/lib/nav.ts) y los roles del usuario. Cuando cambies un acceso, contrastá menú, URL directa, acciones dentro de la vista y autorización de Go. Una cuenta con varios roles puede combinar accesos.

[La ruta de sesión](../../src/app/api/session/route.ts) maneja las cookies HTTP-only. [api.ts](../../src/lib/api.ts) llama al [proxy](<../../src/app/api/backend/[...path]/route.ts>), que agrega el token del lado servidor y reenvía a `/api/v1`. El cliente redirige al login ante `401` y presenta un error de permiso ante `403`. Si tocás el proxy, probá también respuestas exitosas sin cuerpo, en particular `204`, y preservá el estado HTTP. Un error aparente en la interfaz puede llegar después de que el servidor haya aplicado la operación. Consultá el [contrato HTTP](api-contract.md) y la [coordinación con backend](backend-coordination.md).

## Catálogo, categorías e inventario

**Productos y categorías.** `/products`, el alta y el detalle usan [components/products](../../src/components/products/), con normalización en [products.ts](../../src/lib/products.ts) y sugerencias de SKU en [productSku.ts](../../src/lib/productSku.ts). `/categories` tiene su propia [vista](../../src/components/categories/). Un producto también se consume desde caja, inventario, compras y reportes. Cambios de precio, SKU, código de barras, estado activo o unidad de venta requieren revisar búsqueda y selección en caja, recepción e interpretación de cantidades. Probá por separado un producto unitario y uno pesable si cambia el contrato. Contrastá `weight`, cantidad y precio con los datos que acepta Go antes de cambiar un cálculo o un texto de unidad.

**Inventario.** `/inventory` usa [components/inventory](../../src/components/inventory/) y [inventory.ts](../../src/lib/inventory.ts). Distingue disponibilidad, inicialización, ajuste, mínimos y movimientos. La semántica que usa POS pasa por [stockAvailability.ts](../../src/lib/stockAvailability.ts). Probá stock sin inicializar, cero y positivo cuando cambie disponibilidad. Una modificación de cantidades también puede afectar productos pesables, recepción, devolución y valuación. Para un permiso nuevo, comprobá por separado la operación de stock y las pantallas que muestran costos.

## Caja, ventas, devoluciones y turnos

La ruta raíz monta [PosView](../../src/components/pos/PosView.tsx), que orquesta búsqueda o escaneo, carrito, checkout y el estado visible de la operación. [posSearch.ts](../../src/lib/posSearch.ts), [cart.ts](../../src/lib/cart.ts), [weightPricing.ts](../../src/lib/weightPricing.ts) y [paymentComposition.ts](../../src/lib/paymentComposition.ts) cubren las partes que se pueden probar sin navegador. [posSaleSubmission.ts](../../src/lib/posSaleSubmission.ts) crea o reutiliza el borrador, envía ítems, registra pagos y confirma. Conservar el ID del borrador evita crear otro cuando ya se conoce ese ID. El helper vuelve a enviar ítems al reintentar, por lo que cualquier cambio de recuperación debe comprobar qué quedó persistido antes de repetir una operación. Verificá carrito y foco ante error, reintento después de una respuesta ambigua, pago combinado y el flujo con lector o teclado.

`/sales` y su detalle usan [components/sales](../../src/components/sales/). Las devoluciones salen del detalle con [components/returns](../../src/components/returns/) y [returns.ts](../../src/lib/returns.ts). Revisá selección de ítems, cantidades parciales, forma de reintegro y límites por pago junto con el backend. Los cierres, fondos y resúmenes usan [cashClosing.ts](../../src/lib/cashClosing.ts) y [salesSummary.ts](../../src/lib/salesSummary.ts). Para cambios de caja, seguí la misma operación hasta el resumen del operador y el reporte administrativo. Comprobá usuario, turno y fecha de negocio, en particular al cruzar medianoche.

## Compras, proveedores y recepción

`/purchasing` concentra órdenes, historial y recepción. Las rutas `/receiving` redirigen a esa área y `/suppliers` redirige a la gestión de proveedores de compras. [components/purchasing](../../src/components/purchasing/) y [components/suppliers](../../src/components/suppliers/) usan [purchasing.ts](../../src/lib/purchasing.ts) y [receiving.ts](../../src/lib/receiving.ts). Al tocar el detalle de orden, distinguí planificación, recepción y registro de pago. Probá recepción con cantidad distinta de la pedida, ítem sin catálogo y orden sin proveedor cuando el cambio alcance esos flujos. Una recepción puede mover inventario y actualizar importes de compra. Abrí la misma pantalla con roles de planificación y recepción para comprobar que las acciones y datos que se muestran correspondan a cada uno.

## Usuarios, gastos, nómina y reportes

**Usuarios.** La administración en `/users` usa [components/users](../../src/components/users/). Un cambio en roles afecta acceso por URL, navegación y acciones. Si cambia el perfil o el estado activo, verificá también qué se muestra en nómina y qué sucede con una sesión ya abierta. Go decide si la sesión sigue autorizada.

**Gastos y nómina.** `/expenses` reúne rubros, egresos y liquidaciones. [components/expenses](../../src/components/expenses/) usa [expenses.ts](../../src/lib/expenses.ts) y [payroll.ts](../../src/lib/payroll.ts). Algunos egresos se relacionan con stock, caja o horas de un usuario. Tras cambiar alta, anulación o liquidación, comprobá la lista, el detalle y el resultado en el flujo relacionado. Diferenciá una corrección visible en UI de una anulación registrada en el servidor.

**Reportes.** `/reports` agrupa ventas, productos, compras, valuación y cierres. [components/reports](../../src/components/reports/) presenta datos de [reports.ts](../../src/lib/reports.ts), del contrato de valuación de inventario y de cierres de ventas. Cuando cambien importes, devoluciones o filtros, comprobá el mismo rango, criterio de paginación y zona horaria en origen y reporte. Incluí casos sin datos y valores históricos cuando el cambio toque costos o márgenes.

## Componentes compartidos y evidencia

[components/ui](../../src/components/ui/) y [components/shell](../../src/components/shell/) tienen alcance transversal. Antes de cambiar un primitive, buscá sus consumidores. Probá los estados relevantes con teclado, foco y viewport angosto, en POS y al menos en una segunda vista afectada. [Arquitectura](architecture.md), [sistema de UI](ui-system.md) y [pruebas](testing.md) describen herramientas y convenciones.

Dejá en el PR el recorrido que comprobaste, el rol y los estados probados. Actualizá la sección vigente si el cambio modifica un flujo, un consumidor, una regla o un contrato. En un cambio entre repos, vinculá el PR compañero y describí qué versiones pueden coexistir.
