import "server-only";
import { z } from "zod";
import {
  getFurniture,
  getNeighbors,
  getRecipes,
  resolveRef,
  type WikiEntry,
} from "@/lib/data";
import { entityRefSchema, type Neighbor, type Recipe } from "@/lib/schema";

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

export interface ItemRelations {
  lovedBy: Neighbor[];
  dislikedBy: Neighbor[];
  producedByRecipes: ProducedByRecipeEntry[];
  usedInRecipes: UsedInRecipeEntry[];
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

interface RelationIndex {
  neighborGifts: Map<string, NeighborGifts>;
  itemRelations: Map<string, ItemRelations>;
  recipeDetails: Map<string, RecipeDetails>;
}

let cachedIndex: RelationIndex | null = null;

function getOrCreateItemRelations(
  map: Map<string, ItemRelations>,
  itemId: string,
): ItemRelations {
  const existing = map.get(itemId);
  if (existing) return existing;
  const created: ItemRelations = {
    lovedBy: [],
    dislikedBy: [],
    producedByRecipes: [],
    usedInRecipes: [],
  };
  map.set(itemId, created);
  return created;
}

function buildRelationIndex(): RelationIndex {
  if (cachedIndex) return cachedIndex;

  const neighborGifts = new Map<string, NeighborGifts>();
  const itemRelations = new Map<string, ItemRelations>();
  const recipeDetails = new Map<string, RecipeDetails>();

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

  cachedIndex = { neighborGifts, itemRelations, recipeDetails };
  return cachedIndex;
}

export function getNeighborGifts(neighborId: string): NeighborGifts {
  if (!neighborId) return { loved: [], disliked: [] };
  const found = buildRelationIndex().neighborGifts.get(neighborId);
  return found ?? { loved: [], disliked: [] };
}

export function getItemRelations(itemId: string): ItemRelations {
  if (!itemId) {
    return {
      lovedBy: [],
      dislikedBy: [],
      producedByRecipes: [],
      usedInRecipes: [],
    };
  }
  const found = buildRelationIndex().itemRelations.get(itemId);
  return (
    found ?? {
      lovedBy: [],
      dislikedBy: [],
      producedByRecipes: [],
      usedInRecipes: [],
    }
  );
}

export function getRecipeDetails(recipeId: string): RecipeDetails {
  if (!recipeId) return { output: null, materials: [] };
  const found = buildRelationIndex().recipeDetails.get(recipeId);
  return found ?? { output: null, materials: [] };
}
