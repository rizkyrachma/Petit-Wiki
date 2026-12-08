import { ALLOWED_IMAGE_DOMAINS } from "@/lib/config";
import type { Furniture, LocalizedText } from "@/lib/schema";

export type QualityKey =
  | "common"
  | "uncommon"
  | "rare"
  | "stellar"
  | "miracle"
  | "unknown";

export interface QualityInfo {
  key: QualityKey;
  label: string;
}

export interface FactLike<T> {
  game?: T | null;
  override?: T | null;
  value: T | null;
}

export const UNRECORDED_LABEL = "Belum tercatat";

const QUALITY_KEY_MAP = new Map<string, Exclude<QualityKey, "unknown">>([
  ["common", "common"],
  ["uncommon", "uncommon"],
  ["rare", "rare"],
  ["stellar", "stellar"],
  ["miracle", "miracle"],
]);

const ALLOWED_DOMAIN_SET = new Set<string>(ALLOWED_IMAGE_DOMAINS);

export function t(
  text: LocalizedText | null | undefined,
  lang = "ind",
): string {
  if (!text) return "";
  const preferred = text[lang];
  if (typeof preferred === "string" && preferred.length > 0) {
    return preferred;
  }
  const fallback = text.eng;
  if (typeof fallback === "string" && fallback.length > 0) {
    return fallback;
  }
  return "";
}

export function getFactValue<T>(
  fact: FactLike<T> | null | undefined,
): T | null {
  return fact?.value ?? null;
}

export function formatFactValue(
  fact: FactLike<string | number | LocalizedText> | null | undefined,
  lang = "ind",
): string {
  const value = getFactValue(fact);
  if (value === null || value === undefined) {
    return UNRECORDED_LABEL;
  }
  if (typeof value === "number") {
    return String(value);
  }
  if (typeof value === "string") {
    return value.trim().length > 0 ? value : UNRECORDED_LABEL;
  }
  const localized = t(value, lang).trim();
  return localized.length > 0 ? localized : UNRECORDED_LABEL;
}

export function getQuality(
  furniture: Pick<Furniture, "extra">,
  lang = "ind",
): QualityInfo {
  const qualityEntry = furniture.extra.find(
    (item) => item.label.eng?.trim().toLowerCase() === "quality",
  );
  if (!qualityEntry) {
    return { key: "unknown", label: UNRECORDED_LABEL };
  }

  const engValue = qualityEntry.value.eng?.trim().toLowerCase() ?? "";
  const tier = QUALITY_KEY_MAP.get(engValue);
  if (!tier) {
    return { key: "unknown", label: UNRECORDED_LABEL };
  }

  const label = t(qualityEntry.value, lang) || UNRECORDED_LABEL;
  return { key: tier, label };
}

export function splitList(text: string | null | undefined): string[] {
  if (!text) return [];
  return text
    .split(",")
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

export function getIconUrl(
  entry: { icon?: string | null } | null | undefined,
): string | null {
  const raw = entry?.icon;
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return null;
    if (!ALLOWED_DOMAIN_SET.has(parsed.hostname)) return null;
    return raw;
  } catch {
    return null;
  }
}

export function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function getExtraText(
  entry: {
    extra: readonly {
      label: LocalizedText;
      value: LocalizedText;
    }[];
  },
  englishLabel: string,
  lang = "ind",
): string | null {
  const needle = englishLabel.trim().toLowerCase();
  const match = entry.extra.find(
    (item) => item.label.eng?.trim().toLowerCase() === needle,
  );
  if (!match) return null;
  const text = t(match.value, lang).trim();
  return text.length > 0 ? text : null;
}
