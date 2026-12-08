import { UNRECORDED_LABEL, type QualityKey } from "@/lib/format";

export interface QualityStyleMeta {
  defaultLabel: string;
  dots: number;
  bgClass: string;
  textClass: string;
  tintClass: string;
  hasQuestionIcon: boolean;
  shimmer: boolean;
}

// Tabel DESIGN.md 6.10: isian warna penuh tanpa outline, warna teks/titik, tint kotak ikon, dan kilau halus.
export const QUALITY_META: Record<QualityKey, QualityStyleMeta> = {
  common: {
    defaultLabel: "Biasa",
    dots: 0,
    bgClass: "bg-quality-common-bg",
    textClass: "text-quality-common-text",
    tintClass: "bg-quality-common-tint",
    hasQuestionIcon: false,
    shimmer: false,
  },
  uncommon: {
    defaultLabel: "Berkualitas",
    dots: 1,
    bgClass: "bg-quality-uncommon-bg",
    textClass: "text-quality-uncommon-text",
    tintClass: "bg-quality-uncommon-tint",
    hasQuestionIcon: false,
    shimmer: false,
  },
  rare: {
    defaultLabel: "Langka",
    dots: 2,
    bgClass: "bg-quality-rare-bg",
    textClass: "text-quality-rare-text",
    tintClass: "bg-quality-rare-tint",
    hasQuestionIcon: false,
    shimmer: false,
  },
  stellar: {
    defaultLabel: "Stellar",
    dots: 3,
    bgClass: "bg-quality-stellar-bg",
    textClass: "text-quality-stellar-text",
    tintClass: "bg-quality-stellar-tint",
    hasQuestionIcon: false,
    shimmer: true,
  },
  miracle: {
    defaultLabel: "Miracle",
    dots: 4,
    bgClass: "bg-quality-miracle-bg",
    textClass: "text-quality-miracle-text",
    tintClass: "bg-quality-miracle-tint",
    hasQuestionIcon: false,
    shimmer: true,
  },
  unknown: {
    defaultLabel: UNRECORDED_LABEL,
    dots: 0,
    bgClass: "bg-quality-unknown-bg",
    textClass: "text-quality-unknown-text",
    tintClass: "bg-quality-unknown-tint",
    hasQuestionIcon: true,
    shimmer: false,
  },
};

export interface QualityBadgeProps {
  qualityKey: QualityKey;
  label?: string;
  compact?: boolean;
  className?: string;
}

export function QualityBadge({
  qualityKey,
  label,
  compact = false,
  className = "",
}: QualityBadgeProps) {
  const meta = QUALITY_META[qualityKey];
  const resolvedLabel = label?.trim() || meta.defaultLabel;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill px-2.5 py-0.5 text-xs font-extrabold ${meta.bgClass} ${meta.textClass} ${className}`.trim()}
    >
      {meta.hasQuestionIcon && (
        <span
          aria-hidden="true"
          className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-current/15 text-[10px] font-black leading-none"
        >
          ?
        </span>
      )}

      {meta.dots > 0 && (
        <span className="inline-flex items-center gap-0.5" aria-hidden="true">
          {Array.from({ length: meta.dots }, (_, index) => (
            <span key={index} className="h-1.5 w-1.5 rounded-full bg-current" />
          ))}
        </span>
      )}

      {compact ? (
        <>
          {meta.dots === 0 && !meta.hasQuestionIcon && (
            <span className="text-[11px] font-extrabold" aria-hidden="true">
              0
            </span>
          )}
          <span className="sr-only">Kualitas: {resolvedLabel}</span>
        </>
      ) : (
        <span>{resolvedLabel}</span>
      )}
    </span>
  );
}
