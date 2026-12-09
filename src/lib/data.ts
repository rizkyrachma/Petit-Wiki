import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import {
  compareByNumericId,
  getShardFileNames,
  type ItemKind,
  type SyncKind,
} from "@/lib/config";
import {
  type Banner,
  bannerListSchema,
  type CalendarDataset,
  calendarDatasetSchema,
  type Clothing,
  clothingListSchema,
  type Critter,
  critterListSchema,
  type Crop,
  cropListSchema,
  type Currency,
  currencyListSchema,
  type EntityRef,
  type Forage,
  forageListSchema,
  type Furniture,
  furnitureListSchema,
  type FurnitureSet,
  furnitureSetListSchema,
  type GeneralItem,
  generalItemListSchema,
  type Guide,
  guideListSchema,
  type Islet,
  isletListSchema,
  type Neighbor,
  neighborListSchema,
  type NewsEntry,
  newsListSchema,
  type OutfitSet,
  outfitSetListSchema,
  type Planetoid,
  planetoidListSchema,
  type Recipe,
  recipeListSchema,
  type Shop,
  shopListSchema,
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

export type ItemEntry =
  | Furniture
  | FurnitureSet
  | Clothing
  | OutfitSet
  | Recipe
  | GeneralItem
  | Critter
  | Forage
  | Crop
  | Currency;

export type WikiEntry =
  | Neighbor
  | ItemEntry
  | Planetoid
  | Shop
  | Guide
  | Islet
  | Banner;

const DATA_DIR = path.join(process.cwd(), "data");

const kindCache = new Map<SyncKind, WikiEntry[]>();
let entryIndexCache: Map<string, WikiEntry> | null = null;
let calendarCache: CalendarDataset | null = null;
let newsCache: NewsEntry[] | null = null;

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

export function getClothing(): Clothing[] {
  return loadKind("clothing", clothingListSchema);
}

export function getPlanetoids(): Planetoid[] {
  return loadKind("planetoid", planetoidListSchema);
}

export function getCurrencies(): Currency[] {
  return loadKind("currency", currencyListSchema);
}

export function getShops(): Shop[] {
  return loadKind("shop", shopListSchema);
}

export function getGuides(): Guide[] {
  return loadKind("guide", guideListSchema);
}

export function getFurnitureSets(): FurnitureSet[] {
  return loadKind("furniture-set", furnitureSetListSchema);
}

export function getOutfitSets(): OutfitSet[] {
  return loadKind("outfit-set", outfitSetListSchema);
}

export function getGeneralItems(): GeneralItem[] {
  return loadKind("item", generalItemListSchema);
}

export function getIslets(): Islet[] {
  return loadKind("islet", isletListSchema);
}

export function getBanners(): Banner[] {
  return loadKind("banner", bannerListSchema);
}

export function getCalendar(): CalendarDataset {
  if (calendarCache) return calendarCache;
  const raw: unknown = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, "calendar.json"), "utf8"),
  );
  calendarCache = calendarDatasetSchema.parse(raw);
  return calendarCache;
}

export function getNews(): NewsEntry[] {
  if (newsCache) return newsCache;
  const raw: unknown = JSON.parse(
    fs.readFileSync(path.join(DATA_DIR, "news.json"), "utf8"),
  );
  newsCache = newsListSchema.parse(raw);
  return newsCache;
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
    ...getClothing(),
    ...getPlanetoids(),
    ...getCurrencies(),
    ...getShops(),
    ...getGuides(),
    ...getFurnitureSets(),
    ...getOutfitSets(),
    ...getGeneralItems(),
    ...getIslets(),
    ...getBanners(),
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

export function getGuideBySlug(slug: string): Guide | null {
  return getGuides().find((item) => item.slug === slug) ?? null;
}

export function getItemsByKind(kind: ItemKind): ItemEntry[] {
  switch (kind) {
    case "furniture":
      return getFurniture();
    case "furniture-set":
      return getFurnitureSets();
    case "clothing":
      return getClothing();
    case "outfit-set":
      return getOutfitSets();
    case "recipe":
      return getRecipes();
    case "item":
      return getGeneralItems();
    case "critter":
      return getCritters();
    case "forage":
      return getForage();
    case "crop":
      return getCrops();
    case "currency":
      return getCurrencies();
  }
}

export function getItemByKindAndSlug(
  kind: ItemKind,
  slug: string,
): ItemEntry | null {
  return getItemsByKind(kind).find((item) => item.slug === slug) ?? null;
}
