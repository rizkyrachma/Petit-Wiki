"use client";

import { useSyncExternalStore } from "react";
import { ItemIcon } from "@/components/game/ItemIcon";
import { QUALITY_META, QualityBadge } from "@/components/game/QualityBadge";
import type { QualityKey } from "@/lib/format";

export interface ItemCardProps {
  id: string;
  name: string;
  iconUrl: string | null;
  qualityKey?: QualityKey;
  qualityLabel?: string;
  sizeText?: string | null;
  price?: number | null;
  coinUnit?: string;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  storageKey?: string;
  className?: string;
}

const DEFAULT_STORAGE_KEY = "petit-wiki:favorites";
const FAVORITES_EVENT = "petit-wiki:favorites-change";

function readFavoritesSnapshot(storageKey: string): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(storageKey) ?? "[]";
  } catch {
    return "[]";
  }
}

function parseFavoriteIds(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function subscribeFavorites(callback: () => void): () => void {
  const onChange = () => callback();
  window.addEventListener("storage", onChange);
  window.addEventListener(FAVORITES_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(FAVORITES_EVENT, onChange);
  };
}

function toggleFavoriteInStorage(storageKey: string, id: string): void {
  if (typeof window === "undefined") return;
  try {
    const current = parseFavoriteIds(readFavoritesSnapshot(storageKey));
    const exists = current.includes(id);
    const next = exists
      ? current.filter((entry) => entry !== id)
      : [...current, id];
    window.localStorage.setItem(storageKey, JSON.stringify(next));
    window.dispatchEvent(new Event(FAVORITES_EVENT));
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi mode privat browser.
  }
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true">
      <path
        d="M12 2.8l2.75 5.58 6.16.9-4.46 4.35 1.05 6.14L12 16.86l-5.5 2.91 1.05-6.14-4.46-4.35 6.16-.9L12 2.8z"
        fill={filled ? "var(--color-yellow-primary)" : "none"}
        stroke={filled ? "var(--color-yellow-edge)" : "var(--color-ink-secondary)"}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CoinIcon() {
  return (
    <svg viewBox="0 0 18 18" width={15} height={15} aria-hidden="true">
      <circle cx="9" cy="9" r="7.5" fill="var(--color-yellow-primary)" />
      <circle cx="9" cy="9" r="4.8" fill="var(--color-yellow-soft)" />
      <rect
        x="8.2"
        y="5.8"
        width="1.6"
        height="6.4"
        rx="0.8"
        fill="var(--color-ink-on-yellow)"
      />
    </svg>
  );
}

export function ItemCard({
  id,
  name,
  iconUrl,
  qualityKey = "unknown",
  qualityLabel,
  sizeText,
  price = null,
  coinUnit = "Koin",
  href,
  onClick,
  disabled = false,
  storageKey = DEFAULT_STORAGE_KEY,
  className = "",
}: ItemCardProps) {
  const rawFavorites = useSyncExternalStore(
    subscribeFavorites,
    () => readFavoritesSnapshot(storageKey),
    () => "[]",
  );
  const isFavorite = parseFavoriteIds(rawFavorites).includes(id);

  const meta = QUALITY_META[qualityKey];
  const resolvedLabel = qualityLabel ?? meta.defaultLabel;
  const shimmerClass = meta.shimmer ? "quality-shimmer" : "";
  const isClickable = !disabled && (Boolean(href) || Boolean(onClick));

  const cardShellClass = [
    "relative flex flex-col justify-between gap-3 rounded-card bg-cream-card p-3.5 text-left text-ink-primary shadow-card transition-transform duration-150 ease-snappy",
    isClickable
      ? "hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-card-press"
      : "",
    disabled ? "opacity-55" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={cardShellClass}>
      <button
        type="button"
        aria-pressed={isFavorite}
        aria-label={
          isFavorite
            ? `Hapus ${name} dari favorit`
            : `Simpan ${name} ke favorit`
        }
        disabled={disabled}
        onClick={(event) => {
          event.stopPropagation();
          toggleFavoriteInStorage(storageKey, id);
        }}
        className="absolute top-2 right-2 z-20 inline-flex h-11 w-11 items-center justify-center rounded-pill bg-star-white/90 shadow-card-press transition-transform duration-150 ease-snappy hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
      >
        <StarIcon filled={isFavorite} />
      </button>

      <div className="space-y-3">
        <div className="rounded-slot bg-star-white p-2 shadow-card-press">
          <div
            className={`relative flex aspect-square w-full items-center justify-center rounded-badge bg-gradient-to-b from-star-white/40 to-transparent ${meta.tintClass} ${shimmerClass}`}
          >
            <ItemIcon
              src={iconUrl}
              name={name}
              size="lg"
              bgClass="bg-transparent"
              decorative
            />
          </div>
        </div>

        <div className="space-y-2">
          {href && !disabled ? (
            <a
              href={href}
              className="line-clamp-2 block min-h-10 text-sm font-black italic leading-snug text-ink-primary after:absolute after:inset-0 after:z-10 after:rounded-card"
            >
              {name}
            </a>
          ) : onClick && !disabled ? (
            <button
              type="button"
              onClick={onClick}
              className="line-clamp-2 block min-h-10 w-full text-left text-sm font-black italic leading-snug text-ink-primary after:absolute after:inset-0 after:z-10 after:rounded-card"
            >
              {name}
            </button>
          ) : (
            <p className="line-clamp-2 min-h-10 text-sm font-black italic leading-snug text-ink-primary">
              {name}
            </p>
          )}

          <div>
            <QualityBadge qualityKey={qualityKey} label={resolvedLabel} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 rounded-slot bg-cream-bg px-3 py-2 text-xs font-extrabold text-ink-secondary">
        <span className="truncate">{sizeText || "Belum tercatat"}</span>
        <span className="inline-flex shrink-0 items-center gap-1 text-ink-primary tabular-nums">
          <CoinIcon />
          <span>{price !== null ? `${price} ${coinUnit}` : "-"}</span>
        </span>
      </div>
    </article>
  );
}
