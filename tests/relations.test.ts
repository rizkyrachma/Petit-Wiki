import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { getNeighborBySlug } from "@/lib/data";
import { getItemRelations, getNeighborGifts } from "@/lib/relations";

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

  it("mengindeks resep yang menghasilkan item dan resep yang memakai bahan", () => {
    const benchRelations = getItemRelations("furniture.1101");
    expect(benchRelations.producedByRecipes.length).toBeGreaterThan(0);

    const materialRelations = getItemRelations("forage.30104");
    expect(materialRelations.usedInRecipes.length).toBeGreaterThan(0);
    expect(materialRelations.usedInRecipes[0].qty).toBeGreaterThan(0);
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
    });
  });
});
