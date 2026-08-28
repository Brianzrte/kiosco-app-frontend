"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  formatQuantity,
  isValidPurchaseQuantity,
  normalizeSuggestedQuantity,
} from "@/lib/purchasing";
import { ReplenishmentSuggestionsList } from "@/lib/types";

export function ReplenishmentSuggestionsPanel({
  suggestions,
  hasSupplier,
  onAddSuggestion,
}: {
  suggestions: ReplenishmentSuggestionsList | null | undefined;
  hasSupplier: boolean;
  onAddSuggestion: (productId: string, quantity: string) => void;
}) {
  // Local, per-product quantity overrides. The backend-suggested quantity is
  // the default; the person can adjust it before adding. The client never
  // recomputes the suggested value — this only holds what the user typed.
  const [quantities, setQuantities] = useState<Record<string, string>>({});
  // Per-product inline validation error for the editable quantity. Set when an
  // invalid value is submitted so the line is not added; cleared as the person
  // edits the field.
  const [errors, setErrors] = useState<Record<string, string>>({});

  const items = suggestions?.suggestions ?? [];

  function handleAdd(productId: string, quantity: string) {
    if (!isValidPurchaseQuantity(quantity)) {
      setErrors((current) => ({
        ...current,
        [productId]: "Ingresá una cantidad válida mayor a cero.",
      }));
      return;
    }
    setErrors((current) => {
      if (current[productId] === undefined) return current;
      const next = { ...current };
      delete next[productId];
      return next;
    });
    onAddSuggestion(productId, quantity);
  }

  return (
    <div className="flex flex-col gap-3 border-t border-border pt-6">
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-medium text-text-secondary">
          Sugerencias de reposición
        </h2>
        {suggestions && items.length > 0 && (
          <Badge tone="success">
            {items.length} {items.length === 1 ? "producto" : "productos"}
          </Badge>
        )}
      </div>
      {!suggestions ? (
        <p className="text-sm text-text-secondary">Cargando sugerencias…</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-text-secondary">
          {hasSupplier
            ? "No hay sugerencias para este proveedor."
            : "No hay reposición sugerida en este momento."}
        </p>
      ) : (
        <ul className="max-h-96 divide-y divide-border overflow-y-auto rounded-app border border-border">
          {items.map((suggestion) => {
            const defaultQuantity = normalizeSuggestedQuantity(
              suggestion.suggested_quantity,
            );
            const quantity =
              quantities[suggestion.product_id] ?? defaultQuantity;
            return (
              <li
                key={suggestion.product_id}
                className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
              >
                <div className="min-w-0 flex-1">
                  <p
                    className="truncate font-medium text-text-primary"
                    title={suggestion.product_name}
                  >
                    {suggestion.product_name}
                  </p>
                  <p className="text-xs text-text-secondary">
                    Ventas 7 días:{" "}
                    <span className="num">
                      {formatQuantity(suggestion.sales_last_7_days)}
                    </span>{" "}
                    · Stock:{" "}
                    <span className="num">
                      {formatQuantity(suggestion.current_stock)}
                    </span>{" "}
                    · Cobertura:{" "}
                    {suggestion.coverage_days === null ? (
                      "sin ventas"
                    ) : (
                      <>
                        <span className="num">
                          {formatQuantity(suggestion.coverage_days)}
                        </span>{" "}
                        días
                      </>
                    )}
                  </p>
                  <p
                    className="line-clamp-2 text-xs text-text-secondary sm:truncate"
                    title={suggestion.explanation}
                  >
                    {suggestion.explanation}
                  </p>
                </div>
                <div className="flex shrink-0 items-end gap-2">
                  <Input
                    aria-label={`Cantidad de ${suggestion.product_name}`}
                    compact
                    inputMode="decimal"
                    className="w-24"
                    value={quantity}
                    error={errors[suggestion.product_id]}
                    onChange={(event) => {
                      const value = event.target.value;
                      setQuantities((current) => ({
                        ...current,
                        [suggestion.product_id]: value,
                      }));
                      setErrors((current) => {
                        if (current[suggestion.product_id] === undefined) {
                          return current;
                        }
                        const next = { ...current };
                        delete next[suggestion.product_id];
                        return next;
                      });
                    }}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => handleAdd(suggestion.product_id, quantity)}
                  >
                    Agregar
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
