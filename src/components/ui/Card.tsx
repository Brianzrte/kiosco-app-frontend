import { HTMLAttributes } from "react";

type CardVariant = "default" | "primary";

const variants: Record<CardVariant, string> = {
  default: "border-border bg-surface",
  primary: "border-primary bg-primary text-text-inverse",
};

export function Card({
  className = "",
  variant = "default",
  ...props
}: HTMLAttributes<HTMLDivElement> & { variant?: CardVariant }) {
  return (
    <div
      className={`rounded-app border p-6 shadow-soft ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
