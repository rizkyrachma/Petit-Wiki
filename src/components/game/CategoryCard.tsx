import type { ReactNode } from "react";
import { GameCard } from "@/components/game/GameCard";

export type CategorySvgIconName =
  | "neighbors"
  | "furniture"
  | "recipes"
  | "critters"
  | "guides"
  | "calendar";

export interface CategoryCardProps {
  title: string;
  count?: number;
  summary: string;
  unitLabel?: string;
  icon?: ReactNode;
  iconName?: CategorySvgIconName;
  iconBgClass?: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

function DefaultCategorySvg({ name }: { name: CategorySvgIconName }) {
  switch (name) {
    case "neighbors":
      return (
        <svg viewBox="0 0 28 28" width={26} height={26} aria-hidden="true">
          <circle cx="14" cy="10" r="4.5" fill="var(--color-ink-primary)" />
          <path
            d="M6.5 22c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5"
            fill="var(--color-ink-primary)"
          />
          <circle cx="21" cy="7" r="2.2" fill="var(--color-yellow-primary)" />
        </svg>
      );
    case "furniture":
      return (
        <svg viewBox="0 0 28 28" width={26} height={26} aria-hidden="true">
          <rect
            x="5"
            y="10"
            width="18"
            height="8"
            rx="3"
            fill="var(--color-ink-primary)"
          />
          <rect
            x="8"
            y="7"
            width="12"
            height="4"
            rx="2"
            fill="var(--color-yellow-primary)"
          />
          <rect
            x="7"
            y="18"
            width="3"
            height="4.5"
            rx="1.2"
            fill="var(--color-ink-primary)"
          />
          <rect
            x="18"
            y="18"
            width="3"
            height="4.5"
            rx="1.2"
            fill="var(--color-ink-primary)"
          />
        </svg>
      );
    case "recipes":
      return (
        <svg viewBox="0 0 28 28" width={26} height={26} aria-hidden="true">
          <rect
            x="5"
            y="12"
            width="18"
            height="10"
            rx="4"
            fill="var(--color-ink-primary)"
          />
          <rect
            x="8"
            y="9.5"
            width="12"
            height="2.5"
            rx="1.25"
            fill="var(--color-orange)"
          />
          <circle cx="11" cy="6.5" r="1.5" fill="var(--color-ink-secondary)" />
          <circle cx="16.5" cy="6" r="1.8" fill="var(--color-ink-secondary)" />
        </svg>
      );
    case "critters":
      return (
        <svg viewBox="0 0 28 28" width={26} height={26} aria-hidden="true">
          <ellipse
            cx="13"
            cy="14"
            rx="7"
            ry="5"
            fill="var(--color-teal)"
          />
          <polygon points="19,14 24,10 24,18" fill="var(--color-teal)" />
          <circle cx="10" cy="13" r="1.4" fill="var(--color-star-white)" />
        </svg>
      );
    case "guides":
      return (
        <svg viewBox="0 0 28 28" width={26} height={26} aria-hidden="true">
          <rect
            x="6"
            y="5"
            width="16"
            height="18"
            rx="3"
            fill="var(--color-ink-primary)"
          />
          <rect
            x="9.5"
            y="9"
            width="9"
            height="2.2"
            rx="1.1"
            fill="var(--color-cream-card)"
          />
          <rect
            x="9.5"
            y="13.5"
            width="7"
            height="2.2"
            rx="1.1"
            fill="var(--color-yellow-primary)"
          />
        </svg>
      );
    case "calendar":
      return (
        <svg viewBox="0 0 28 28" width={26} height={26} aria-hidden="true">
          <rect
            x="5"
            y="7"
            width="18"
            height="16"
            rx="3.5"
            fill="var(--color-ink-primary)"
          />
          <rect
            x="5"
            y="7"
            width="18"
            height="5"
            rx="2"
            fill="var(--color-yellow-primary)"
          />
          <circle cx="10.5" cy="16" r="1.8" fill="var(--color-cream-card)" />
          <circle cx="17.5" cy="16" r="1.8" fill="var(--color-cream-card)" />
        </svg>
      );
  }
}

export function CategoryCard({
  title,
  count,
  summary,
  unitLabel = "halaman",
  icon,
  iconName = "guides",
  iconBgClass = "bg-block-sage",
  href,
  onClick,
  disabled = false,
  className = "",
}: CategoryCardProps) {
  return (
    <GameCard
      href={href}
      onClick={onClick}
      disabled={disabled}
      className={`flex min-h-18 items-center gap-3.5 p-4 ${className}`.trim()}
    >
      <span
        className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-slot ${iconBgClass}`}
      >
        {icon ?? <DefaultCategorySvg name={iconName} />}
      </span>

      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="truncate text-base font-black italic text-ink-primary">
          {title}
        </p>
        <p className="line-clamp-2 text-xs font-bold leading-snug text-ink-secondary">
          {count !== undefined ? (
            <>
              <span className="tabular-nums">
                {count} {unitLabel}
              </span>{" "}
              · {summary}
            </>
          ) : (
            summary
          )}
        </p>
      </div>
    </GameCard>
  );
}
