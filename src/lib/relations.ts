import "server-only";
import { z } from "zod";
import {
  getNeighbors,
  getRecipes,
  resolveRef,
  type WikiEntry,
} from "@/lib/data";
import { entityRefSchema, type Neighbor, type Recipe } from "@/lib/schema";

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
  producedByRecipes: Recipe[];
  usedInRecipes: UsedInRecipeEntry[];
}

const recipeMaterialSchema = z.object({
  item: entityRefSchema,
  qty: z.number().nonnegative().optional(),
});

const recipeRelationFieldsSchema = z.object({
  output: entityRefSchema.optional(),
  materials: z.array(recipeMaterialSchema).optional(),
});

interface RelationIndex {
  neighborGifts: Map<string, NeighborGifts>;
  itemRelations: Map<string, ItemRelations>;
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
    if (!parsed.success) continue;

    const { output, materials } = parsed.data;
    if (output) {
      const outputEntry = resolveRef(output);
      if (outputEntry) {
        getOrCreateItemRelations(
          itemRelations,
          outputEntry.id,
        ).producedByRecipes.push(recipe);
      }
    }

    if (materials) {
      for (const material of materials) {
        const materialEntry = resolveRef(material.item);
        if (materialEntry) {
          getOrCreateItemRelations(
            itemRelations,
            materialEntry.id,
          ).usedInRecipes.push({
            recipe,
            qty: material.qty ?? 1,
          });
        }
      }
    }
  }

  cachedIndex = { neighborGifts, itemRelations };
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
