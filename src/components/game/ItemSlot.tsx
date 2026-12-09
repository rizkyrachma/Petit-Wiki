"use client";

import type { QualityKey } from "@/lib/format";
import { ItemIcon, type IconSize } from "@/components/game/ItemIcon";
import { QUALITY_META, QualityBadge } from "@/components/game/QualityBadge";

export interface ItemSlotProps {
  name: string;
  iconUrl: string | null;
  qualityKey?: QualityKey;
  qualityLabel?: string;
  compactQuality?: boolean;
  hideQualityBadge?: boolean;
  size?: IconSize;
  selected?: boolean;
  forceIconState?: "loading" | "error";
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export function ItemSlot({
  name,
  iconUrl,
  qualityKey,
  qualityLabel,
  compactQuality = false,
  hideQualityBadge = false,
  size = "md",
  selected = false,
  forceIconState,
  href,
  onClick,
  disabled = false,
  className = "",
}: ItemSlotProps) {
  const meta = qualityKey ? QUALITY_META[qualityKey] : null;
  const tintClass = meta ? meta.tintClass : "bg-cream-bg";
  const shimmerClass = meta?.shimmer ? "quality-shimmer" : "";
  const selectedClass = selected ? "shadow-halo" : "shadow-card";

  const content = (
    <>
      <span
        className={`relative inline-flex items-center justify-center rounded-slot p-2 bg-gradient-to-b from-star-white/35 to-transparent ${tintClass} ${shimmerClass}`}
      >
        <ItemIcon
          src={iconUrl}
          name={name}
          size={size}
          bgClass="bg-transparent"
          decorative
          forceState={forceIconState}
        />
      </span>

      <span className="line-clamp-2 w-full text-center text-sm font-extrabold leading-snug text-ink-primary">
        {name}
      </span>

      {qualityKey && !hideQualityBadge && (
        <QualityBadge
          qualityKey={qualityKey}
          label={qualityLabel}
          compact={compactQuality}
        />
      )}

      {qualityKey && hideQualityBadge && (
        <span className="sr-only">
          Kualitas: {qualityLabel ?? meta?.defaultLabel ?? ""}
        </span>
      )}
    </>
  );

  const baseClasses = `flex min-h-11 w-full flex-col items-center gap-2 rounded-card bg-cream-card p-3 ${selectedClass} ${className}`.trim();
  const interactiveClasses =
    "transition-transform duration-150 ease-snappy hover:-translate-y-0.5 active:translate-y-1 active:shadow-card-press disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

  if (href) {
    return (
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled ? "true" : undefined}
        tabIndex={disabled ? -1 : undefined}
        className={`${baseClasses} ${interactiveClasses}`}
      >
        {content}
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
        {content}
      </button>
    );
  }

  return <div className={baseClasses}>{content}</div>;
}
