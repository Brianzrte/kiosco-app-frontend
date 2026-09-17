import { HTMLAttributes } from "react";

type CardVariant = "default" | "primary";
type CardPadding = "default" | "compact";

const variants: Record<CardVariant, string> = {
  default: "border-border bg-surface",
  primary: "border-primary bg-primary text-text-inverse",
};

const paddings: Record<CardPadding, string> = {
  default: "p-6",
  compact: "p-2",
};

export function Card({
  className = "",
  variant = "default",
  padding = "default",
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  variant?: CardVariant;
  padding?: CardPadding;
}) {
  return (
    <div
      className={`rounded-app border ${paddings[padding]} shadow-soft ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
