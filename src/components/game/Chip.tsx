import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  children: ReactNode;
}

export function Chip({
  active = false,
  disabled = false,
  className = "",
  children,
  ...rest
}: ChipProps) {
  const stateClasses = active
    ? "bg-yellow-primary text-ink-on-yellow shadow-button hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
    : "bg-cream-chip text-ink-primary shadow-card hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-card-press";

  return (
    <button
      type={rest.type ?? "button"}
      aria-pressed={active}
      disabled={disabled}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-pill px-4 py-2 text-sm font-extrabold italic leading-none transition-transform duration-150 ease-snappy disabled:opacity-50 ${stateClasses} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
