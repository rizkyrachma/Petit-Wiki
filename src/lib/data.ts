import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import {
  ALLOWED_IMAGE_DOMAINS,
  compareByNumericId,
  getShardFileNames,
  type SyncKind,
} from "@/lib/config";
import {
  type Critter,
  critterListSchema,
  type Crop,
  cropListSchema,
  type EntityRef,
  type Forage,
  forageListSchema,
  type Furniture,
  furnitureListSchema,
  type LocalizedText,
  type Neighbor,
  neighborListSchema,
  type Recipe,
  recipeListSchema,
} from "@/lib/schema";

export type WikiEntry =
  | Neighbor
  | Furniture
  | Forage
  | Recipe
  | Critter
  | Crop;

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
const DATA_DIR = path.join(process.cwd(), "data");

const kindCache = new Map<SyncKind, WikiEntry[]>();
let entryIndexCache: Map<string, WikiEntry> | null = null;

function loadKind<T extends { id: string; catalogNo: number }>(
  kind: SyncKind,
  schema: z.ZodType<T[]>,
): T[] {
  const cached = kindCache.get(kind);
  if (cached) return cached as T[];

  const mergedRaw: unknown[] = [];
  for (const fileName of getShardFileNames(kind)) {
    const filePath = path.join(DATA_DIR, fileName);
    const parsed: unknown = JSON.parse(fs.readFileSync(filePath, "utf8"));
    if (!Array.isArray(parsed)) {
      throw new Error(`File data bukan array JSON: ${fileName}`);
    }
    mergedRaw.push(...parsed);
  }

  const validated = schema.parse(mergedRaw);
  validated.sort(compareByNumericId);
  kindCache.set(kind, validated as unknown as WikiEntry[]);
  return validated;
}

export function getNeighbors(): Neighbor[] {
  return loadKind("neighbor", neighborListSchema);
}

export function getFurniture(): Furniture[] {
  return loadKind("furniture", furnitureListSchema);
}

export function getForage(): Forage[] {
  return loadKind("forage", forageListSchema);
}

export function getRecipes(): Recipe[] {
  return loadKind("recipe", recipeListSchema);
}

export function getCritters(): Critter[] {
  return loadKind("critter", critterListSchema);
}

export function getCrops(): Crop[] {
  return loadKind("crop", cropListSchema);
}

function getEntryIndex(): Map<string, WikiEntry> {
  if (entryIndexCache) return entryIndexCache;

  const index = new Map<string, WikiEntry>();
  const allEntries: WikiEntry[] = [
    ...getNeighbors(),
    ...getFurniture(),
    ...getForage(),
    ...getRecipes(),
    ...getCritters(),
    ...getCrops(),
  ];

  for (const entry of allEntries) {
    index.set(entry.id, entry);
  }

  entryIndexCache = index;
  return index;
}

export function getEntryById(id: string): WikiEntry | null {
  if (!id) return null;
  return getEntryIndex().get(id) ?? null;
}

export function resolveRef(
  ref: EntityRef | null | undefined,
): WikiEntry | null {
  if (!ref?.id) return null;
  return getEntryById(ref.id);
}

export function getNeighborBySlug(slug: string): Neighbor | null {
  return getNeighbors().find((item) => item.slug === slug) ?? null;
}

export function getFurnitureBySlug(slug: string): Furniture | null {
  return getFurniture().find((item) => item.slug === slug) ?? null;
}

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
