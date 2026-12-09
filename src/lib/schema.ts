import { z } from "zod";

export const localizedTextSchema = z.record(z.string(), z.string());
export type LocalizedText = z.infer<typeof localizedTextSchema>;

export const entityRefSchema = z.looseObject({
  id: z.string().min(1),
  kind: z.string().min(1),
});
export type EntityRef = z.infer<typeof entityRefSchema>;

export function factSchema<T extends z.ZodTypeAny>(valueSchema: T) {
  return z.looseObject({
    game: valueSchema.nullable().optional(),
    override: valueSchema.nullable().optional(),
    value: valueSchema.nullable(),
  });
}

export const extraEntrySchema = z.looseObject({
  label: localizedTextSchema,
  value: localizedTextSchema,
  href: z.string().min(1).optional(),
});
export type ExtraEntry = z.infer<typeof extraEntrySchema>;

export const birthdayValueSchema = z.looseObject({
  day: z.number().int().min(1).max(31),
  month: z.number().int().min(1).max(12),
});
export type BirthdayValue = z.infer<typeof birthdayValueSchema>;

export const furnitureSizeSchema = z.looseObject({
  w: z.number(),
  h: z.number(),
});
export type FurnitureSize = z.infer<typeof furnitureSizeSchema>;

const baseEntityFields = {
  id: z.string().min(1),
  slug: z.string().min(1),
  catalogNo: z.number().int(),
  name: localizedTextSchema,
  description: localizedTextSchema,
  visibility: z.string().min(1),
  gameId: z.string().min(1),
  icon: z.url({ protocol: /^https$/ }).optional(),
  extra: z.array(extraEntrySchema),
};

export const neighborSchema = z.looseObject({
  ...baseEntityFields,
  kind: z.literal("neighbor"),
  pronouns: factSchema(z.string()),
  galaxy: factSchema(z.string()),
  birthday: factSchema(birthdayValueSchema),
  lovedGifts: z.array(entityRefSchema),
  // Belum teramati entri terisi pada 17/17 neighbor; dicatat di docs/ASSUMPTIONS.md.
  likedGifts: z.array(z.unknown()),
  dislikedGifts: z.array(entityRefSchema),
  unlock: factSchema(localizedTextSchema),
});
export type Neighbor = z.infer<typeof neighborSchema>;

export const furnitureSchema = z.looseObject({
  ...baseEntityFields,
  kind: z.literal("furniture"),
  setTheme: factSchema(z.string()),
  category: z.string().min(1),
  size: factSchema(furnitureSizeSchema),
  buyPrice: factSchema(z.number()),
  sellPrice: factSchema(z.number()),
  recipe: entityRefSchema.optional(),
});
export type Furniture = z.infer<typeof furnitureSchema>;

export const neighborListSchema = z.array(neighborSchema);
export const furnitureListSchema = z.array(furnitureSchema);

function createBasicEntitySchema<K extends string>(kind: K) {
  return z.looseObject({
    id: z.string().min(1),
    slug: z.string().min(1),
    kind: z.literal(kind),
    catalogNo: z.number().int(),
    name: localizedTextSchema,
    description: localizedTextSchema,
    icon: z.url({ protocol: /^https$/ }).optional(),
    extra: z.array(extraEntrySchema),
  });
}

export const forageSchema = createBasicEntitySchema("forage");
export type Forage = z.infer<typeof forageSchema>;
export const forageListSchema = z.array(forageSchema);

export const recipeSchema = createBasicEntitySchema("recipe");
export type Recipe = z.infer<typeof recipeSchema>;
export const recipeListSchema = z.array(recipeSchema);

export const critterSchema = createBasicEntitySchema("critter");
export type Critter = z.infer<typeof critterSchema>;
export const critterListSchema = z.array(critterSchema);

export const cropSchema = createBasicEntitySchema("crop");
export type Crop = z.infer<typeof cropSchema>;
export const cropListSchema = z.array(cropSchema);

export const clothingSchema = createBasicEntitySchema("clothing");
export type Clothing = z.infer<typeof clothingSchema>;
export const clothingListSchema = z.array(clothingSchema);

export const planetoidSchema = createBasicEntitySchema("planetoid");
export type Planetoid = z.infer<typeof planetoidSchema>;
export const planetoidListSchema = z.array(planetoidSchema);

export const currencySchema = createBasicEntitySchema("currency");
export type Currency = z.infer<typeof currencySchema>;
export const currencyListSchema = z.array(currencySchema);

export const shopSchema = createBasicEntitySchema("shop");
export type Shop = z.infer<typeof shopSchema>;
export const shopListSchema = z.array(shopSchema);

export const guideSchema = createBasicEntitySchema("guide");
export type Guide = z.infer<typeof guideSchema>;
export const guideListSchema = z.array(guideSchema);

export const furnitureSetSchema = createBasicEntitySchema("furniture-set");
export type FurnitureSet = z.infer<typeof furnitureSetSchema>;
export const furnitureSetListSchema = z.array(furnitureSetSchema);

export const outfitSetSchema = createBasicEntitySchema("outfit-set");
export type OutfitSet = z.infer<typeof outfitSetSchema>;
export const outfitSetListSchema = z.array(outfitSetSchema);

export const generalItemSchema = createBasicEntitySchema("item");
export type GeneralItem = z.infer<typeof generalItemSchema>;
export const generalItemListSchema = z.array(generalItemSchema);

export const isletSchema = createBasicEntitySchema("islet");
export type Islet = z.infer<typeof isletSchema>;
export const isletListSchema = z.array(isletSchema);

export const bannerSchema = createBasicEntitySchema("banner");
export type Banner = z.infer<typeof bannerSchema>;
export const bannerListSchema = z.array(bannerSchema);

export const calendarDatasetSchema = z.looseObject({
  market: z.array(
    z.looseObject({
      start: z.string(),
      end: z.string(),
      groups: z.array(
        z.looseObject({
          crops: z.array(localizedTextSchema),
          value: z.number(),
        }),
      ),
    }),
  ),
  seasons: z.array(
    z.looseObject({
      start: z.string(),
      end: z.string(),
      season: z.string(),
    }),
  ),
});
export type CalendarDataset = z.infer<typeof calendarDatasetSchema>;

export const newsEntrySchema = z.looseObject({
  id: z.string().min(1),
  date: z.string().min(1),
  category: z.string().optional(),
  officialTitle: z.string().optional(),
  sourceUrl: z.string().optional(),
  title: localizedTextSchema,
  summary: localizedTextSchema.optional(),
});
export type NewsEntry = z.infer<typeof newsEntrySchema>;
export const newsListSchema = z.array(newsEntrySchema);
