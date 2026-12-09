import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  getCurrencies,
  getFurnitureSets,
  getItemByKindAndSlug,
  getNeighborBySlug,
  getOutfitSets,
} from "@/lib/data";
import {
  getItemRelations,
  getNeighborGifts,
  getRecipeDetails,
  getSetPieces,
} from "@/lib/relations";

describe("relations.ts (indeks relasi dua arah)", () => {
  it("memetakan hadiah disukai dan tidak disukai NPC ke entri nyata serta relasi balik item", () => {
    const manna = getNeighborBySlug("manna");
    expect(manna).not.toBeNull();

    const gifts = getNeighborGifts(manna!.id);
    expect(gifts.loved.length).toBeGreaterThan(0);
    expect(gifts.disliked.length).toBeGreaterThan(0);

    const firstLoved = gifts.loved[0];
    const reverse = getItemRelations(firstLoved.id);
    expect(reverse.lovedBy.some((npc) => npc.id === manna!.id)).toBe(true);

    const firstDisliked = gifts.disliked[0];
    const reverseDisliked = getItemRelations(firstDisliked.id);
    expect(reverseDisliked.dislikedBy.some((npc) => npc.id === manna!.id)).toBe(
      true,
    );
  });

  it("mengindeks resep pembuat beserta bahan resepnya dan resep yang memakai suatu bahan", () => {
    const bench = getItemByKindAndSlug("furniture", "diy-bench");
    expect(bench).not.toBeNull();

    const benchRelations = getItemRelations(bench!.id);
    expect(benchRelations.producedByRecipes.length).toBeGreaterThan(0);
    const producer = benchRelations.producedByRecipes[0];
    expect(producer.materials.length).toBeGreaterThan(0);
    expect(producer.materials[0].qty).toBeGreaterThan(0);

    const recipeDetails = getRecipeDetails(producer.recipe.id);
    expect(recipeDetails.output?.entry.id).toBe(bench!.id);
    expect(recipeDetails.materials.length).toBe(producer.materials.length);

    const firstMaterialId = producer.materials[0].entry.id;
    const materialRelations = getItemRelations(firstMaterialId);
    expect(
      materialRelations.usedInRecipes.some(
        (u) => u.recipe.id === producer.recipe.id,
      ),
    ).toBe(true);
  });

  it("menangani NPC tanpa hadiah dan ID tidak dikenal tanpa melempar galat", () => {
    const glenn = getNeighborBySlug("glenn");
    expect(glenn).not.toBeNull();
    const glennGifts = getNeighborGifts(glenn!.id);
    expect(glennGifts.loved).toEqual([]);
    expect(glennGifts.disliked).toEqual([]);

    expect(getNeighborGifts("neighbor.tidak-ada")).toEqual({
      loved: [],
      disliked: [],
    });
    expect(getItemRelations("item.tidak-ada")).toEqual({
      lovedBy: [],
      dislikedBy: [],
      producedByRecipes: [],
      usedInRecipes: [],
      partOfSets: [],
      usedInShops: [],
      usedInBanners: [],
    });
    expect(getRecipeDetails("recipe.tidak-ada")).toEqual({
      output: null,
      materials: [],
    });
    expect(getSetPieces("furniture-set.tidak-ada")).toEqual([]);
  });

  it("mengindeks relasi dua arah furniture-set, outfit-set, dan mata uang di toko/banner", () => {
    const firstFurnSet = getFurnitureSets()[0];
    const furnPieces = getSetPieces(firstFurnSet.id);
    expect(furnPieces.length).toBeGreaterThan(0);
    expect(
      getItemRelations(furnPieces[0].id).partOfSets.some(
        (s) => s.id === firstFurnSet.id,
      ),
    ).toBe(true);

    const firstOutfitSet = getOutfitSets()[0];
    const outfitPieces = getSetPieces(firstOutfitSet.id);
    expect(outfitPieces.length).toBeGreaterThan(0);
    expect(
      getItemRelations(outfitPieces[0].id).partOfSets.some(
        (s) => s.id === firstOutfitSet.id,
      ),
    ).toBe(true);

    const dough = getCurrencies().find((c) => c.slug === "dough");
    expect(dough).toBeDefined();
    expect(getItemRelations(dough!.id).usedInShops.length).toBeGreaterThan(0);
  });
});
