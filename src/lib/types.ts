export type Role = "admin" | "cashier" | "inventory" | "receiving";

export type User = {
  id: string;
  username: string;
  roles: Role[];
  active: boolean;
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  /** `null` significa "no se le liquidan sueldos por este sistema", no cero. */
  hourly_rate: string | null;
  created_at: string;
};

export type SaleStatus = "draft" | "confirmed";

export type SalePayment = {
  id: string;
  method: "CASH" | "CARD" | "TRANSFER";
  amount: string;
};

export type SaleItem = {
  id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  weight?: string;
  unit_price: string;
  calculated_subtotal: string;
  actual_price?: string;
  subtotal: string;
};

export type Sale = {
  id: string;
  cashier_id: string;
  status: SaleStatus;
  sale_number: number | null | undefined;
  payments: SalePayment[];
  total: string;
  items: SaleItem[];
  created_at: string;
  confirmed_at: string | null;
  updated_at: string;
};

export type OperationalSale = {
  id: string;
  cashier_id: string;
  status: SaleStatus;
  sale_number: number | null | undefined;
  payments: SalePayment[];
  total: string | null;
  has_returns: boolean;
  created_at: string;
  confirmed_at: string | null;
  updated_at: string;
};

export type OperationalSalesList = {
  items: OperationalSale[];
  page: number;
  limit: number;
  total: number;
};

export type CashierShiftSummary = {
  total_sales: number;
  total_amount: string;
  total_cash: string;
  total_card: string;
  total_transfer: string;
};

export type CashClosing = {
  id: string;
  cashier_id: string;
  from: string;
  to: string;
  expected_cash: string;
  counted_cash: string;
  difference: string;
  notes?: string | null;
  closed_at: string;
  state: "provisional" | "sealed";
  // Egresos en efectivo ya descontados de expected_cash (backend-request.md
  // → F). Verificado por inspección del DTO real
  // (internal/sales/transport/http/dto.go → cashClosingResponse): presente
  // en un CashClosing sellado. current-status y daily-status NO exponen
  // estos campos a nivel de fila pese a que el spec los pide — bug
  // reportado en add-frontend-expenses-and-payroll → tasks.md 0.10, no
  // reflejado acá porque no está confirmado en vivo.
  cash_expenses_total: string;
  cash_expenses_count: number;
};

export type CashierOpeningFund = {
  id: string;
  operator_id: string;
  business_date: string;
  amount: string;
  status: "declared" | "confirmed";
  declared_by: string;
  confirmed_at: string | null;
};

export type CashClosingReconciliationStatus =
  "NO_ACTIVITY" | "IN_PROGRESS" | "UNCLOSED" | "CLOSED" | "REQUIRES_UPDATE";

export type CashClosingStatus = {
  business_date: string;
  status: CashClosingReconciliationStatus;
  latest_closing: CashClosing | null;
  opening_fund: CashierOpeningFund | null;
  sales_after_latest_closing: number;
  cash_after_latest_closing: string;
};

export type DailyCashClosingStatusItem = {
  business_date: string;
  cashier_id: string;
  cashier_username: string;
  status: CashClosingReconciliationStatus;
  total_sales: number;
  total_amount: string;
  expected_cash: string | null;
  counted_cash: string | null;
  difference: string | null;
  sales_after_latest_closing: number;
  cash_after_latest_closing: string;
  latest_closing: CashClosing | null;
  cash_expenses_total?: string;
  cash_expenses_count?: number;
  opening_fund: Pick<CashierOpeningFund, "amount" | "status"> | null;
};

export type DailyCashClosingStatusList = {
  items: DailyCashClosingStatusItem[];
  page: number;
  limit: number;
  total: number;
};

export type Product = {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  category_id: string;
  unit_type?: "unitario" | "pesable";
  price: string;
  price_per_kg?: string;
  cost: string;
  sells_by_unit: boolean;
  units_per_package: number;
  extra_margin_percent: string;
  parent_product_id: string | null;
  unit_product: ProductReference | null;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductReference = {
  id: string;
  name: string;
  sku: string;
  price: string;
  active: boolean;
};

export type ProductConflict = Pick<ProductReference, "id" | "name" | "sku">;

export type ProductPayload = {
  sku: string;
  barcode?: string;
  name: string;
  category_id: string;
  unit_type: "unitario" | "pesable";
  price: string;
  price_per_kg?: string;
  cost: string;
  sells_by_unit?: boolean;
  units_per_package?: number;
  extra_margin_percent?: string;
};

export type ProductList = {
  products: Product[];
  total: number;
};

export type ProductSkuSuggestion = { sku: string };

export type Category = {
  id: string;
  name: string;
};

export type CategoryList = { categories: Category[]; total: number };

export type Stock = {
  product_id: string;
  quantity: number;
  minimum_quantity: number;
  updated_at: string;
};

export type StockListItem = {
  product_id: string;
  sku: string;
  name: string;
  barcode: string | null;
  active: boolean;
  unit_type: "unitario" | "pesable";
  initialized: boolean;
  quantity: number;
  minimum_quantity: number;
  updated_at: string | null;
};

export type StockList = { items: StockListItem[]; total: number };

/**
 * Cerrado a los valores que valida el backend; `RETURN` no trae filas hasta que
 * existan devoluciones. `SELF_CONSUMPTION` es propio y no se fusiona con
 * `ADJUSTMENT_OUT`: mezclarlos impediría distinguir un error de inventario de
 * mercadería consumida.
 */
export type MovementType =
  "SALE" | "ADJUSTMENT_IN" | "ADJUSTMENT_OUT" | "RETURN" | "SELF_CONSUMPTION";

export type StockMovement = {
  id: string;
  product_id: string;
  product_name: string;
  unit_type: "unitario" | "pesable";
  type: string;
  quantity_delta: number;
  previous_quantity: number;
  new_quantity: number;
  reason: string;
  reference_id: string | null;
  performed_by: string;
  performed_by_username: string;
  created_at: string;
};

export type MovementList = {
  items: StockMovement[];
  page: number;
  limit: number;
  total: number;
};

export type ReturnItem = {
  id: string;
  sale_item_id: string;
  product_id: string;
  quantity?: number;
  weight?: string;
  unit_price: string;
  subtotal: string;
};

export type Return = {
  id: string;
  sale_id: string;
  reason: string;
  total_amount: string;
  performed_by: string;
  created_at: string;
  items: ReturnItem[];
  refund_payments: SalePayment[];
};

export type ReturnList = { returns: Return[]; total: number };

export type PurchaseOrderStatus = "PENDING" | "RECEIVED" | "CANCELLED";
export type Supplier = {
  id: string;
  name: string;
  active: boolean;
  phone: string | null;
  address: string | null;
  visit_frequency_days: number | null;
  visit_notes: string | null;
  notes: string | null;
};
export type SuppliersList = { suppliers: Supplier[] };
export type ProductSupplier = {
  product_id: string;
  supplier_id: string;
  preferred: boolean;
  replenishment_frequency_days?: number;
};
export type ProductSuppliersList = { suppliers: ProductSupplier[] };
/**
 * Forma del nuevo contrato de `GET /purchase-orders/suggestions` (backend
 * desplegado): una única lista priorizada por backend (menor cobertura
 * primero, sin ventas al final). Ya no trae `supplier_id` por fila ni filas
 * "incompletas". Montos y cantidades llegan como string decimal del backend y
 * el cliente no los recalcula. `coverage_days` es `null` cuando el producto no
 * registró ventas en la ventana.
 */
export type ReplenishmentSuggestion = {
  product_id: string;
  product_name: string;
  sales_last_7_days: string;
  current_stock: string;
  coverage_days: string | null;
  suggested_quantity: string;
  explanation: string;
};
export type ReplenishmentSuggestionsList = {
  suggestions: ReplenishmentSuggestion[];
};
export type PurchaseOrderPaymentMethod = "cash" | "transfer" | "account";
export type PurchaseOrderPayment = {
  id: string;
  purchase_order_id: string;
  amount: string;
  method: "cash" | "transfer";
  paid_at: string;
  paid_by: string;
};
export type PurchaseOrderListItem = {
  id: string;
  supplier_name: string | null;
  ordered_at: string;
  expected_at: string | null;
  total: string;
  status: PurchaseOrderStatus;
  received_at?: string;
  received_by?: string;
  has_uncatalogued_items: boolean;
};
export type PurchaseOrdersList = {
  purchase_orders: PurchaseOrderListItem[];
  page: number;
  limit: number;
  total: number;
};
export type PurchaseOrderItem = {
  id: string;
  product_id?: string;
  product_name?: string;
  description?: string;
  quantity: string;
  received_quantity: string;
  non_delivery_reason?: string;
  unit_cost: string;
  subtotal: string;
  removed_at?: string;
  removed_by?: string;
  removal_reason?: string;
};
export type PurchaseOrder = {
  id: string;
  supplier_id: string | null;
  supplier_name: string | null;
  ordered_at: string;
  expected_at: string | null;
  total: string;
  status: PurchaseOrderStatus;
  received_at?: string;
  received_by?: string;
  received_by_name?: string;
  payment_method?: PurchaseOrderPaymentMethod;
  items: PurchaseOrderItem[];
};
export type PurchasesBySupplierReport = {
  investment: string;
  purchase_order_count: number;
  complete_delivery_count: number;
  incomplete_delivery_count: number;
  undelivered_products: number;
};

/**
 * Los tres ejes de un egreso son ortogonales: `ExpenseType` define qué hace el
 * sistema con el egreso, el rubro en qué se gastó, y `ExpensePaymentMethod` de
 * dónde salió la plata. Sólo el último decide si afecta la caja.
 */
export type ExpenseType =
  "OPERATING" | "PURCHASE" | "PAYROLL" | "SELF_CONSUMPTION" | "OWNER_DRAW";

export type ExpensePaymentMethod =
  "CASH_REGISTER" | "OWNER_FUNDS" | "TRANSFER" | "CARD";

export type ExpenseStatus = "ACTIVE" | "VOID";

export type ExpenseCategory = {
  id: string;
  name: string;
  active: boolean;
};

/**
 * Verificado en vivo el 2026-08-06 contra `GET /expenses/{id}`: no trae
 * `product_name` ni `unit_type` ni `line_total` como se había asumido antes
 * de verificar — sólo estos cuatro campos. El nombre y la unidad del
 * producto se resuelven del lado del frontend contra `/products`.
 */
export type ExpenseLine = {
  id: string;
  product_id: string;
  quantity: string;
  unit_cost: string;
  subtotal: string;
};

/**
 * Forma verificada en vivo el 2026-08-06 contra `POST/GET /expenses` y
 * `POST /expenses/{id}/void`. El backend no expone nombres resueltos
 * (`expense_category_name`, `supplier_name`, `voided_by_username`,
 * `created_by_username`): sólo ids crudos. Los campos marcados opcionales
 * están directamente ausentes del JSON cuando no aplican (no `null`),
 * salvo `expense_category_id`, que siempre está presente y puede ser
 * `null`. `items` y `supplier_id` sólo se verificaron presentes en el
 * detalle (`GET /expenses/{id}`); el listado (`GET /expenses`) no los trae
 * ni para `PURCHASE` con líneas.
 */
export type Expense = {
  id: string;
  business_date: string;
  type: ExpenseType;
  expense_category_id: string | null;
  payment_method: ExpensePaymentMethod;
  amount: string;
  description: string;
  status: ExpenseStatus;
  created_by: string;
  created_at: string;
  /** Sólo en `PURCHASE`. */
  supplier_id?: string;
  /** Sólo en el detalle de `PURCHASE`/`SELF_CONSUMPTION` con líneas. */
  items?: ExpenseLine[];
  void_reason?: string;
  voided_by?: string;
  voided_at?: string;
  /** Sólo cuando `payment_method=CASH_REGISTER` y había un único turno
   * activo al crearse (D2). */
  cash_shift_id?: string;
  /** Sólo cuando `type=PAYROLL`, generado por la liquidación de sueldos
   * (bloque D/E, fuera de este bloque). No verificado en vivo todavía. */
  payroll_payment_id?: string;
};

export type ExpenseList = {
  items: Expense[];
  page: number;
  limit: number;
  total: number;
};

/**
 * Forma verificada en vivo el 2026-08-06 contra `GET /expenses/summary`:
 * `by_type`/`by_category`/`by_payment_method` son mapas `clave → monto`, no
 * un array de `{key,label,amount}` como se había asumido antes de verificar.
 * `by_category` usa el **nombre** del rubro como clave (no el id), con `""`
 * agrupando los egresos sin rubro (p. ej. retiros). Importante: los tres
 * mapas **mezclan** gastos del negocio y retiros — un retiro con
 * `payment_method=CASH_REGISTER` suma al mismo balde `CASH_REGISTER` que un
 * gasto operativo en efectivo (confirmado creando un `OWNER_DRAW` real y
 * viendo crecer `by_payment_method.CASH_REGISTER`). El mockup
 * (`design/01-hub-*`) muestra una cifra de retiros aparte *dentro* de cada
 * tarjeta de medio de pago que el contrato real no permite calcular (no hay
 * un cruce tipo×medio de pago); esa cifra por-tarjeta no se implementa para
 * no inventar un dato que el backend no da — sólo los dos totales generales
 * (D8) se muestran separados.
 */
export type ExpenseSummary = {
  /** Excluye los retiros: un retiro no es un gasto del negocio. */
  total_business_expenses: string;
  total_owner_draws: string;
  by_type: Partial<Record<ExpenseType, string>>;
  by_category: Record<string, string>;
  by_payment_method: Partial<Record<ExpensePaymentMethod, string>>;
};

/**
 * Forma real de `GET/POST/PUT /work-logs`, verificada en vivo contra
 * `localhost:8080` (2026-08-07). El backend no manda `username` (sólo
 * `user_id`; el nombre se resuelve del lado del cliente contra `/users`), y
 * el monto final viaja como `final_amount`, no `amount` — `amount` es sólo
 * el nombre del campo del *request* de alta/edición. `adjustment_reason` y
 * `payroll_payment_id` son punteros `omitempty` en el backend: cuando no hay
 * valor, la clave está **ausente** del JSON (`undefined`), no `null`. El
 * código que los consume debe usar una comprobación "truthy"
 * (`Boolean(...)`), nunca `=== null` / `!== null`.
 */
export type WorkLog = {
  id: string;
  user_id: string;
  business_date: string;
  hours: string;
  hourly_rate_snapshot: string;
  computed_amount: string;
  final_amount: string;
  adjustment_reason: string | null;
  payroll_payment_id: string | null;
};

export type PayrollPendingItem = {
  user_id: string;
  username: string;
  full_name: string;
  hourly_rate: string | null;
  user_active: boolean;
  total_hours: string;
  total_amount: string;
  pending_days: number;
  oldest_unpaid_date: string | null;
};

/**
 * Forma real de `GET/POST /payroll/payments` (verificada en vivo): el campo
 * es `user_name`, `omitempty` — ausente en la respuesta del `POST` que crea
 * la liquidación, presente en el `GET` de listado.
 */
export type PayrollPayment = {
  id: string;
  user_id: string;
  user_name?: string;
  period_from: string;
  period_to: string;
  total_hours: string;
  total_amount: string;
  payment_method: ExpensePaymentMethod;
  expense_id: string;
  paid_at: string;
  status: "ACTIVE" | "VOID";
};
