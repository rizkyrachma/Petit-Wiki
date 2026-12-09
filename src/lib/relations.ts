import "server-only";
import { z } from "zod";
import {
  getBanners,
  getFurniture,
  getFurnitureSets,
  getNeighbors,
  getOutfitSets,
  getRecipes,
  getShops,
  resolveRef,
  type WikiEntry,
} from "@/lib/data";
import {
  entityRefSchema,
  type Banner,
  type FurnitureSet,
  type Neighbor,
  type OutfitSet,
  type Recipe,
  type Shop,
} from "@/lib/schema";

export interface RecipeMaterialEntry {
  entry: WikiEntry;
  qty: number;
}

export interface RecipeOutputEntry {
  entry: WikiEntry;
  qty: number;
}

export interface RecipeDetails {
  output: RecipeOutputEntry | null;
  materials: RecipeMaterialEntry[];
}

export interface ProducedByRecipeEntry {
  recipe: Recipe;
  outputQty: number;
  materials: RecipeMaterialEntry[];
}

export interface UsedInRecipeEntry {
  recipe: Recipe;
  qty: number;
}

export interface NeighborGifts {
  loved: WikiEntry[];
  disliked: WikiEntry[];
}

export type SetEntry = FurnitureSet | OutfitSet;

export interface ItemRelations {
  lovedBy: Neighbor[];
  dislikedBy: Neighbor[];
  producedByRecipes: ProducedByRecipeEntry[];
  usedInRecipes: UsedInRecipeEntry[];
  partOfSets: SetEntry[];
  usedInShops: Shop[];
  usedInBanners: Banner[];
}

const recipeMaterialSchema = z.object({
  item: entityRefSchema,
  qty: z.number().nonnegative().optional(),
});

const recipeRelationFieldsSchema = z.object({
  output: entityRefSchema.optional(),
  outputQty: z.number().positive().optional(),
  materials: z.array(recipeMaterialSchema).optional(),
});

const setPiecesSchema = z.object({
  pieces: z.array(entityRefSchema).optional(),
});

const currencyRefsSchema = z.object({
  currencies: z.array(entityRefSchema).optional(),
});

interface RelationIndex {
  neighborGifts: Map<string, NeighborGifts>;
  itemRelations: Map<string, ItemRelations>;
  recipeDetails: Map<string, RecipeDetails>;
  setPieces: Map<string, WikiEntry[]>;
}

let cachedIndex: RelationIndex | null = null;

function createEmptyItemRelations(): ItemRelations {
  return {
    lovedBy: [],
    dislikedBy: [],
    producedByRecipes: [],
    usedInRecipes: [],
    partOfSets: [],
    usedInShops: [],
    usedInBanners: [],
  };
}

function getOrCreateItemRelations(
  map: Map<string, ItemRelations>,
  itemId: string,
): ItemRelations {
  const existing = map.get(itemId);
  if (existing) return existing;
  const created = createEmptyItemRelations();
  map.set(itemId, created);
  return created;
}

function buildRelationIndex(): RelationIndex {
  if (cachedIndex) return cachedIndex;

  const neighborGifts = new Map<string, NeighborGifts>();
  const itemRelations = new Map<string, ItemRelations>();
  const recipeDetails = new Map<string, RecipeDetails>();
  const setPieces = new Map<string, WikiEntry[]>();

  for (const neighbor of getNeighbors()) {
    const loved: WikiEntry[] = [];
    const seenLoved = new Set<string>();
    for (const ref of neighbor.lovedGifts) {
      if (seenLoved.has(ref.id)) continue;
      seenLoved.add(ref.id);
      const entry = resolveRef(ref);
      if (entry) {
        loved.push(entry);
        getOrCreateItemRelations(itemRelations, entry.id).lovedBy.push(neighbor);
      }
    }

    const disliked: WikiEntry[] = [];
    const seenDisliked = new Set<string>();
    for (const ref of neighbor.dislikedGifts) {
      if (seenDisliked.has(ref.id)) continue;
      seenDisliked.add(ref.id);
      const entry = resolveRef(ref);
      if (entry) {
        disliked.push(entry);
        getOrCreateItemRelations(itemRelations, entry.id).dislikedBy.push(
          neighbor,
        );
      }
    }

    neighborGifts.set(neighbor.id, { loved, disliked });
  }

  for (const recipe of getRecipes()) {
    const parsed = recipeRelationFieldsSchema.safeParse(recipe);
    if (!parsed.success) {
      recipeDetails.set(recipe.id, { output: null, materials: [] });
      continue;
    }

    const { output, outputQty, materials } = parsed.data;
    const resolvedMaterials: RecipeMaterialEntry[] = [];

    if (materials) {
      for (const material of materials) {
        const materialEntry = resolveRef(material.item);
        if (materialEntry) {
          const qty = material.qty ?? 1;
          resolvedMaterials.push({ entry: materialEntry, qty });
          getOrCreateItemRelations(
            itemRelations,
            materialEntry.id,
          ).usedInRecipes.push({ recipe, qty });
        }
      }
    }

    let resolvedOutput: RecipeOutputEntry | null = null;
    if (output) {
      const outputEntry = resolveRef(output);
      if (outputEntry) {
        const qty = outputQty ?? 1;
        resolvedOutput = { entry: outputEntry, qty };
        const rel = getOrCreateItemRelations(itemRelations, outputEntry.id);
        if (!rel.producedByRecipes.some((p) => p.recipe.id === recipe.id)) {
          rel.producedByRecipes.push({
            recipe,
            outputQty: qty,
            materials: resolvedMaterials,
          });
        }
      }
    }

    recipeDetails.set(recipe.id, {
      output: resolvedOutput,
      materials: resolvedMaterials,
    });
  }

  for (const furn of getFurniture()) {
    if (!furn.recipe) continue;
    const resolved = resolveRef(furn.recipe);
    if (!resolved || resolved.kind !== "recipe") continue;
    const rel = getOrCreateItemRelations(itemRelations, furn.id);
    if (!rel.producedByRecipes.some((p) => p.recipe.id === resolved.id)) {
      const details = recipeDetails.get(resolved.id);
      rel.producedByRecipes.push({
        recipe: resolved,
        outputQty: details?.output?.qty ?? 1,
        materials: details?.materials ?? [],
      });
    }
  }

  const allSets: SetEntry[] = [...getFurnitureSets(), ...getOutfitSets()];
  for (const setEntry of allSets) {
    const parsed = setPiecesSchema.safeParse(setEntry);
    const pieces: WikiEntry[] = [];
    const seenPieces = new Set<string>();
    if (parsed.success && parsed.data.pieces) {
      for (const ref of parsed.data.pieces) {
        if (seenPieces.has(ref.id)) continue;
        seenPieces.add(ref.id);
        const resolved = resolveRef(ref);
        if (!resolved) continue;
        pieces.push(resolved);
        const rel = getOrCreateItemRelations(itemRelations, resolved.id);
        if (!rel.partOfSets.some((s) => s.id === setEntry.id)) {
          rel.partOfSets.push(setEntry);
        }
      }
    }
    setPieces.set(setEntry.id, pieces);
  }

  for (const shop of getShops()) {
    const parsed = currencyRefsSchema.safeParse(shop);
    if (!parsed.success || !parsed.data.currencies) continue;
    for (const ref of parsed.data.currencies) {
      const resolved = resolveRef(ref);
      if (!resolved) continue;
      const rel = getOrCreateItemRelations(itemRelations, resolved.id);
      if (!rel.usedInShops.some((s) => s.id === shop.id)) {
        rel.usedInShops.push(shop);
      }
    }
  }

  for (const banner of getBanners()) {
    const parsed = currencyRefsSchema.safeParse(banner);
    if (!parsed.success || !parsed.data.currencies) continue;
    for (const ref of parsed.data.currencies) {
      const resolved = resolveRef(ref);
      if (!resolved) continue;
      const rel = getOrCreateItemRelations(itemRelations, resolved.id);
      if (!rel.usedInBanners.some((b) => b.id === banner.id)) {
        rel.usedInBanners.push(banner);
      }
    }
  }

  cachedIndex = { neighborGifts, itemRelations, recipeDetails, setPieces };
  return cachedIndex;
}

export function getNeighborGifts(neighborId: string): NeighborGifts {
  if (!neighborId) return { loved: [], disliked: [] };
  const found = buildRelationIndex().neighborGifts.get(neighborId);
  return found ?? { loved: [], disliked: [] };
}

export function getItemRelations(itemId: string): ItemRelations {
  if (!itemId) {
    return createEmptyItemRelations();
  }
  const found = buildRelationIndex().itemRelations.get(itemId);
  return found ?? createEmptyItemRelations();
}

export function getRecipeDetails(recipeId: string): RecipeDetails {
  if (!recipeId) return { output: null, materials: [] };
  const found = buildRelationIndex().recipeDetails.get(recipeId);
  return found ?? { output: null, materials: [] };
}

export function getSetPieces(setId: string): WikiEntry[] {
  if (!setId) return [];
  return buildRelationIndex().setPieces.get(setId) ?? [];
}
