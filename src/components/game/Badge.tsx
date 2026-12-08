import type { ReactNode } from "react";

export type BadgeVariant = "teal" | "leaf" | "orange" | "yellow" | "cream";

export interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  teal: "bg-teal text-star-white",
  leaf: "bg-leaf text-ink-on-yellow",
  orange: "bg-orange text-star-white",
  yellow: "bg-yellow-primary text-ink-on-yellow",
  cream: "bg-cream-chip text-ink-primary",
};

export function Badge({
  variant = "teal",
  className = "",
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-badge px-3.5 py-1 text-sm font-extrabold italic leading-tight ${VARIANT_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
