# Solicitud de contrato backend: pedido sin proveedor y lista de compra priorizada

Actualizado: 2026-08-16. Los puntos 1, 2, 3 y 5 de esta solicitud están desplegados y verificados contra la instancia de prueba. El punto 4 (reporte por proveedor) sigue sin una definición explícita y queda fuera del alcance implementable de este change.

## Contexto y necesidad de usuario

Admin e Inventory necesitan registrar compras ocasionales o de proveedores no dados de alta sin perder la auditoría del pedido en el sistema. Antes de crear ese pedido necesitan una lista útil para decidir qué comprar: productos con riesgo de quiebre ordenados por ventas confirmadas de los últimos 7 días frente al stock actual. Si eligen proveedor, necesitan la misma lista acotada a cualquier asociación producto-proveedor, no sólo la preferida. Ninguno de estos comportamientos es posible contra el backend desplegado hoy.

## Evidencia consultada (2026-07-30)

- `../backend/internal/purchasing/transport/http/dto.go`:
  - `createPurchaseOrderRequest.SupplierID` tiene `validate:"required"` (línea 76).
  - `purchaseOrderResponse.SupplierID` (línea 133), `purchaseOrderDetailResponse.SupplierID`/`SupplierName` (líneas 189–190) y `purchaseOrderListItemResponse.SupplierName` (línea 230) son `string` no nullable, sin `omitempty`.
- `../backend/internal/purchasing/application/list_replenishment_suggestions.go:15`: `Execute(ctx)` no acepta ningún parámetro.
- `../backend/internal/purchasing/infrastructure/postgres_replenishment_suggestions.go:29`: el único join con proveedor es `LEFT JOIN product_suppliers ps ON ps.product_id = p.id AND ps.preferred AND EXISTS (... sup.active)`, exclusivamente sobre el proveedor preferido activo.
- `../backend/internal/reporting/application/purchases_by_supplier.go`: `PurchasesBySupplierInput.SupplierID` ya es un filtro opcional (`strings.TrimSpace` vacío ⇒ `nil`), pero la consulta agrupa exclusivamente por proveedor: no hay evidencia de un tratamiento explícito para pedidos sin proveedor una vez que existan.
- `../backend/internal/bootstrap/router.go:183-184`: `POST /purchase-orders` y `GET /purchase-orders/suggestions` usan `creationWrapped` (Admin, Inventory); ningún cambio de rol se solicita en este documento.

## Evidencia consultada (2026-08-07)

- `../backend/internal/purchasing/transport/http/dto.go`: el nuevo contrato desplegado de `GET /purchase-orders/suggestions` (`replenishmentSuggestionResponse`) devuelve `product_id`, `product_name`, `sales_last_7_days`, `current_stock`, `coverage_days` (nullable), `suggested_quantity` y `explanation`. Ya no expone `supplier_id` por sugerencia ni el concepto de filas "con datos incompletos / sin proveedor preferido".
- `../backend/internal/catalog/transport/http/dto.go` (`productResponse`): el listado `GET /products` no expone ningún campo de proveedor ni estado de asociación de proveedor por producto.
- El único dato de asociación de proveedor accesible hoy es per-producto: `GET /products/{id}/suppliers`. No existe endpoint ni filtro que liste los productos según tengan o no un proveedor preferido asociado.

## Estado actual verificado

- `POST /purchase-orders` acepta `supplier_id` ausente y crea pedidos `PENDING` sin proveedor.
- Creación, detalle y listado devuelven `supplier_id`/`supplier_name` como `null` para esos pedidos.
- `GET /purchase-orders/suggestions` acepta `supplier_id` opcional y devuelve la lista única priorizada de siete días con ventas, stock, cobertura, cantidad sugerida y explicación.
- `GET /products?without_preferred_supplier=true` lista los candidatos para la herramienta de asociación sin N+1.
- `GET /reports/purchases/by-supplier` todavía no define un bucket ni una exclusión explícita para pedidos sin proveedor; el frontend no inventa esa representación.

## Contrato mínimo solicitado

### 1. Creación de pedido sin proveedor

`POST /purchase-orders`: aceptar `supplier_id` ausente o `null` en el body. El pedido se crea igual, queda `PENDING` y sin proveedor asociado. Forma exacta (campo omitido vs. `null` explícito) queda a definición de backend; el frontend se adapta a la que se documente.

### 2. Respuestas de pedido con proveedor nullable

`purchaseOrderResponse.SupplierID`, `purchaseOrderDetailResponse.SupplierID`/`SupplierName` y `purchaseOrderListItemResponse.SupplierName` deben poder ser `null` cuando el pedido no tiene proveedor asociado, en creación, detalle y listado/historial.

### 3. Lista de compra priorizada y acotada por cualquier proveedor asociado

`GET /purchase-orders/suggestions` debe aceptar `supplier_id` opcional. Sin ese parámetro, debe devolver los productos activos que requieren reposición, ordenados por menor cobertura estimada; con el parámetro, sólo los que tengan cualquier asociación activa con ese proveedor, preferida o no, en el mismo orden.

La política inicial es fija: la demanda se calcula exclusivamente con ventas confirmadas de los últimos **7 días de negocio**. Para cada producto devuelto, la respuesta debe incluir `product_id`, `product_name`, `sales_last_7_days`, `current_stock`, `coverage_days` nullable cuando no haya ventas, `suggested_quantity` y `explanation`. La cantidad sugerida debe cubrir el mayor entre el mínimo de stock configurado y las ventas de esos 7 días, menos el stock disponible; backend define el formato decimal consistente con productos pesables y unitarios. El orden lo calcula backend: menor `coverage_days` primero para productos con ventas, y luego los productos sin ventas que todavía requieran reposición por su mínimo.

No se solicita una configuración de ventana todavía. La futura sección "Configuración de tu negocio" podría hacerla editable, pero ese campo, su autorización y su persistencia quedan fuera de este contrato.

### 4. Tratamiento de pedidos sin proveedor en el reporte agregado

`GET /reports/purchases/by-supplier` debe documentar explícitamente cómo trata un pedido sin proveedor una vez que el punto 1 se despliegue: excluirlo del agregado por proveedor, o exponer un bucket "Sin proveedor" propio. El frontend implementa la representación correspondiente sólo después de que esta decisión se documente y despliegue.

### 5. Fuente de datos de productos sin proveedor preferido para la herramienta de asociación

La herramienta de asociación de proveedor (`src/components/suppliers/AssociateProductPopover.tsx`, heredada del sibling archivado `add-frontend-purchasing-supplier-item-association`) necesita listar los productos que NO tienen un proveedor preferido asociado, como candidatos a asociar desde la ficha de proveedor. Hasta ahora obtenía esos candidatos de `GET /purchase-orders/suggestions` (filas "con datos incompletos / sin proveedor preferido", vía los helpers `splitReplenishmentSuggestions` / `filterIncompleteDataSuggestions`). El nuevo contrato de sugerencias (punto 3, ya desplegado) eliminó esa fuente: ya no expone `supplier_id` por sugerencia ni ese concepto de filas incompletas.

Se solicita una fuente de datos que liste los productos sin proveedor preferido asociado sin depender del endpoint de sugerencias. La forma exacta queda a definición de backend; alternativas válidas:

- un filtro sobre `GET /products` (por ejemplo `?without_preferred_supplier=true`) que devuelva sólo esos productos;
- exponer el estado de asociación de proveedor por producto en el listado `GET /products` (por ejemplo un `has_preferred_supplier` booleano), de modo que el frontend pueda filtrar sin una consulta por producto;
- un endpoint dedicado que devuelva esos candidatos.

Cualquiera de las tres cumple el requisito. La respuesta debe permitir identificar cada producto candidato (al menos `product_id` y `product_name`) sin obligar al frontend a derivar la clasificación de negocio "sin proveedor preferido" ni a consultar `GET /products/{id}/suppliers` producto por producto (anti-patrón N+1 que `design.md` prohíbe). No se solicita cambio de rol: la herramienta vive en la ficha de proveedor, ya autorizada para Admin/Inventory.

## Roles y errores

Sin cambios de rol: `POST /purchase-orders` y `GET /purchase-orders/suggestions` siguen siendo Admin/Inventory (`creationWrapped`); `GET /reports/purchases/by-supplier` sigue Admin-only. Los errores de validación siguen el envelope `{ message }` vigente; ningún nuevo código de estado se solicita más allá de los ya usados por estos endpoints.

## Compatibilidad y rollout

1. Backend implementa y despliega los cuatro puntos anteriores en una instancia verificable.
2. El frontend previo (que siempre envía `supplier_id` y siempre lee `supplier_name` como string no nulo) sigue funcionando contra el contrato ampliado mientras el campo permanezca opcional en request y sólo nullable en response cuando efectivamente no haya proveedor: ningún pedido migrado pierde su proveedor existente.
3. Se coordina con `add-frontend-purchasing-supplier-item-association` para preservar el warning de asociación inline y reemplazar sólo su presentación anterior de sugerencias en dos secciones.

## Impacto y bloqueo en el frontend

Bloquea por completo la implementación de:

- `src/components/purchasing/PurchaseOrderForm.tsx` (proveedor opcional, acotado de sugerencias).
- `src/lib/types.ts` (`PurchaseOrder.supplier_id`/`supplier_name`, `PurchaseOrderListItem.supplier_name` nullable).
- `src/components/purchasing/PurchasingHubView.tsx`, `src/components/purchasing/PurchaseOrdersHistoryView.tsx`, `src/components/receiving/ReceivingDetailView.tsx` (rótulo "Sin proveedor").
- Cualquier cambio a `src/components/reports/PurchasesReportView.tsx`, condicionado además a que backend resuelva el punto 4.
- `src/components/suppliers/AssociateProductPopover.tsx`: el recableo de esta herramienta a la nueva fuente de datos queda bloqueado por el punto 5. Migrar el tipo `ReplenishmentSuggestion` al nuevo contrato (sección 5 del change) rompe su fuente actual de candidatos "sin proveedor preferido", y sin el punto 5 no hay forma de reconstruirla sin derivar una clasificación de negocio en el cliente ni caer en el N+1 sobre `GET /products/{id}/suppliers`.

Ninguna superficie dependiente de los puntos 1–5 se implementa ni se mockea contra un contrato no confirmado.

## Criterio de desbloqueo frontend

Una instancia backend accesible:

1. acepta `POST /purchase-orders` sin `supplier_id` y crea el pedido `PENDING` sin proveedor;
2. devuelve `supplier_id`/`supplier_name` `null` para ese pedido en creación, detalle y listado;
3. devuelve la lista priorizada de siete días con todas sus métricas, y `supplier_id` la acota a cualquier asociación activa sin cambiar la fórmula ni el orden;
4. documenta y, si corresponde, expone el tratamiento de pedidos sin proveedor en `GET /reports/purchases/by-supplier`;
5. expone una fuente de datos (filtro sobre `GET /products`, campo de estado de asociación por producto, o endpoint dedicado) que liste los productos sin proveedor preferido asociado, con al menos `product_id` y `product_name`, sin depender de `GET /purchase-orders/suggestions` ni obligar a consultar `GET /products/{id}/suppliers` producto por producto;
6. rechaza combinaciones inválidas con status y mensaje verificables.

## Fuera de alcance

- Cambiar `POST /purchase-orders/{id}/receive`, el pago único por pedido, o los roles ya definidos.
- Alta automática de proveedores por nombre libre o portal de proveedor externo.
- Cualquier filtro adicional "sin proveedor" en el historial más allá de lo que backend decida ofrecer explícitamente.
