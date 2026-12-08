import type { ReactNode } from "react";

export interface GameCardProps {
  layered?: boolean;
  interactive?: boolean;
  selected?: boolean;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

export function GameCard({
  layered = false,
  interactive = false,
  selected = false,
  href,
  onClick,
  disabled = false,
  className = "",
  children,
}: GameCardProps) {
  const shadowClass = selected
    ? "shadow-halo"
    : layered
      ? "shadow-paper"
      : "shadow-card";
  const baseClasses = `block w-full min-w-0 rounded-card bg-cream-card p-5 text-left text-ink-primary ${shadowClass}`;
  const motionClasses =
    interactive || href || onClick
      ? "transition-transform duration-150 ease-snappy hover:-translate-y-0.5 active:translate-y-1 active:shadow-card-press disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50"
      : "";
  const classes = `${baseClasses} ${motionClasses} ${className}`.trim();

  if (href) {
    return (
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled ? "true" : undefined}
        tabIndex={disabled ? -1 : undefined}
        className={classes}
      >
        {children}
      </a>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={selected}
        className={classes}
      >
        {children}
      </button>
    );
  }

  return <div className={classes}>{children}</div>;
}
