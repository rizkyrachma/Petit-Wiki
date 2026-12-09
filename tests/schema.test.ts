import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getShardFileNames, type SyncKind } from "@/lib/config";
import {
  bannerListSchema,
  calendarDatasetSchema,
  clothingListSchema,
  critterListSchema,
  cropListSchema,
  currencyListSchema,
  forageListSchema,
  furnitureListSchema,
  furnitureSchema,
  furnitureSetListSchema,
  generalItemListSchema,
  guideListSchema,
  isletListSchema,
  neighborListSchema,
  neighborSchema,
  newsListSchema,
  outfitSetListSchema,
  planetoidListSchema,
  recipeListSchema,
  shopListSchema,
} from "@/lib/schema";

const dataDir = path.join(process.cwd(), "data");

function readMergedKind(kind: SyncKind): unknown[] {
  const merged: unknown[] = [];
  for (const fileName of getShardFileNames(kind)) {
    const parsed: unknown[] = JSON.parse(
      fs.readFileSync(path.join(dataDir, fileName), "utf8"),
    );
    merged.push(...parsed);
  }
  return merged;
}

const rawNeighbors = readMergedKind("neighbor");
const rawFurniture = readMergedKind("furniture");
const rawForage = readMergedKind("forage");
const rawRecipes = readMergedKind("recipe");
const rawCritters = readMergedKind("critter");
const rawCrops = readMergedKind("crop");
const rawClothing = readMergedKind("clothing");
const rawPlanetoids = readMergedKind("planetoid");
const rawCurrencies = readMergedKind("currency");
const rawShops = readMergedKind("shop");
const rawGuides = readMergedKind("guide");
const rawFurnitureSets = readMergedKind("furniture-set");
const rawOutfitSets = readMergedKind("outfit-set");
const rawGeneralItems = readMergedKind("item");
const rawIslets = readMergedKind("islet");
const rawBanners = readMergedKind("banner");
const rawCalendar: unknown = JSON.parse(
  fs.readFileSync(path.join(dataDir, "calendar.json"), "utf8"),
);
const rawNews: unknown = JSON.parse(
  fs.readFileSync(path.join(dataDir, "news.json"), "utf8"),
);

describe("skema Zod seluruh 16 kind dan 2 dataset tersinkron (gabungan semua shard)", () => {
  it("meloloskan seluruh data nyata hasil gabungan semua shard", () => {
    expect(neighborListSchema.parse(rawNeighbors).length).toBeGreaterThanOrEqual(17);
    expect(furnitureListSchema.parse(rawFurniture).length).toBeGreaterThanOrEqual(900);
    expect(forageListSchema.parse(rawForage).length).toBeGreaterThan(0);
    expect(recipeListSchema.parse(rawRecipes).length).toBeGreaterThan(0);
    expect(critterListSchema.parse(rawCritters).length).toBeGreaterThan(0);
    expect(cropListSchema.parse(rawCrops).length).toBeGreaterThan(0);
    expect(clothingListSchema.parse(rawClothing).length).toBeGreaterThan(0);
    expect(planetoidListSchema.parse(rawPlanetoids).length).toBeGreaterThan(0);
    expect(currencyListSchema.parse(rawCurrencies).length).toBeGreaterThan(0);
    expect(shopListSchema.parse(rawShops).length).toBeGreaterThan(0);
    expect(guideListSchema.parse(rawGuides).length).toBeGreaterThan(0);
    expect(furnitureSetListSchema.parse(rawFurnitureSets).length).toBeGreaterThan(0);
    expect(outfitSetListSchema.parse(rawOutfitSets).length).toBeGreaterThan(0);
    expect(generalItemListSchema.parse(rawGeneralItems).length).toBeGreaterThan(0);
    expect(isletListSchema.parse(rawIslets).length).toBeGreaterThan(0);
    expect(bannerListSchema.parse(rawBanners).length).toBeGreaterThan(0);
    expect(calendarDatasetSchema.parse(rawCalendar).market.length).toBeGreaterThan(0);
    expect(newsListSchema.parse(rawNews).length).toBeGreaterThan(0);
  });

  it("meloloskan entri tanpa field icon", () => {
    const firstNeighbor = { ...(rawNeighbors[0] as Record<string, unknown>) };
    delete firstNeighbor.icon;
    const firstFurniture = { ...(rawFurniture[0] as Record<string, unknown>) };
    delete firstFurniture.icon;

    const nResult = neighborSchema.safeParse(firstNeighbor);
    const fResult = furnitureSchema.safeParse(firstFurniture);

    expect(nResult.success).toBe(true);
    expect(fResult.success).toBe(true);
    if (nResult.success) expect(nResult.data.icon).toBeUndefined();
    if (fResult.success) expect(fResult.data.icon).toBeUndefined();
  });

  it("hanya menerima protokol https untuk icon tanpa membatasi domain", () => {
    const base = rawNeighbors[0] as Record<string, unknown>;

    expect(
      neighborSchema.safeParse({ ...base, icon: "https://example.org/icon.webp" })
        .success,
    ).toBe(true);
    expect(
      neighborSchema.safeParse({
        ...base,
        icon: "http://cdn.miracleparade.com/icon.webp",
      }).success,
    ).toBe(false);
    expect(
      neighborSchema.safeParse({ ...base, icon: "javascript:alert(1)" }).success,
    ).toBe(false);
    expect(
      neighborSchema.safeParse({ ...base, icon: "bukan-url" }).success,
    ).toBe(false);
  });

  it("meloloskan properti tambahan tak dikenal (passthrough) dan override fakta", () => {
    const base = rawFurniture[0] as Record<string, unknown>;
    const parsed = furnitureSchema.parse({
      ...base,
      futureApiField: { version: 2 },
      buyPrice: { game: 60, override: 75, value: 75 },
    });

    expect(parsed.futureApiField).toEqual({ version: 2 });
    expect(parsed.buyPrice.override).toBe(75);
  });

  it("menolak entri dengan field wajib rusak", () => {
    const badNeighbor = { ...(rawNeighbors[0] as Record<string, unknown>), id: "" };
    const badFurniture = {
      ...(rawFurniture[0] as Record<string, unknown>),
      kind: "neighbor",
    };

    expect(neighborSchema.safeParse(badNeighbor).success).toBe(false);
    expect(furnitureSchema.safeParse(badFurniture).success).toBe(false);
  });
});
