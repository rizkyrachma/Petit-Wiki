export interface ListRowProps {
  category: string;
  date: string;
  title: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export function ListRow({
  category,
  date,
  title,
  href,
  onClick,
  disabled = false,
  className = "",
}: ListRowProps) {
  const inner = (
    <>
      <span className="text-sm font-extrabold text-ink-primary sm:w-28 sm:shrink-0">
        {category}
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="block text-sm font-bold text-ink-secondary">{date}</span>
        <span className="block truncate text-base font-extrabold text-ink-primary">
          {title}
        </span>
      </span>
    </>
  );

  const baseClasses = `flex min-h-11 w-full min-w-0 flex-col gap-1 overflow-hidden rounded-badge px-3 py-2.5 text-left transition-colors duration-150 ease-standard sm:flex-row sm:items-center sm:gap-4 ${className}`.trim();
  const interactiveClasses =
    "hover:bg-cream-card active:bg-cream-light disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

  if (href) {
    return (
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled ? "true" : undefined}
        tabIndex={disabled ? -1 : undefined}
        className={`${baseClasses} ${interactiveClasses}`}
      >
        {inner}
      </a>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={`${baseClasses} ${interactiveClasses}`}
      >
        {inner}
      </button>
    );
  }

  return <div className={baseClasses}>{inner}</div>;
}
