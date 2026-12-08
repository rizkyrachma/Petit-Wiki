import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import {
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
  type Neighbor,
  neighborListSchema,
  type Recipe,
  recipeListSchema,
} from "@/lib/schema";

export {
  type FactLike,
  formatFactValue,
  getExtraText,
  getFactValue,
  getIconUrl,
  getInitials,
  getQuality,
  type QualityInfo,
  type QualityKey,
  splitList,
  t,
  UNRECORDED_LABEL,
} from "@/lib/format";

export type WikiEntry =
  | Neighbor
  | Furniture
  | Forage
  | Recipe
  | Critter
  | Crop;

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
