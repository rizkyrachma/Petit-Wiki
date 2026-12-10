import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { extractNumericId } from "@/lib/config";
import {
  formatFactValue,
  getCritters,
  getCrops,
  getEntryById,
  getFactValue,
  getForage,
  getFurniture,
  getFurnitureBySlug,
  getIconUrl,
  getNeighborBySlug,
  getNeighbors,
  getQuality,
  getRecipes,
  resolveRef,
  splitList,
  t,
  UNRECORDED_LABEL,
} from "@/lib/data";

describe("pembaca data 6 kind (gabungan shard dan urutan numerik)", () => {
  it("membaca dan menggabungkan semua shard dengan jumlah entri tepat", () => {
    expect(getNeighbors()).toHaveLength(17);
    expect(getFurniture()).toHaveLength(986);
    expect(getForage()).toHaveLength(227);
    expect(getRecipes()).toHaveLength(450);
    expect(getCritters()).toHaveLength(317);
    expect(getCrops()).toHaveLength(63);
  });

  it("mengurutkan hasil gabungan shard furniture dan critter secara numerik", () => {
    const furnitureIds = getFurniture().map((item) => extractNumericId(item.id));
    for (let i = 1; i < furnitureIds.length; i++) {
      expect(furnitureIds[i]).toBeGreaterThanOrEqual(furnitureIds[i - 1]);
    }

    const critterIds = getCritters().map((item) => extractNumericId(item.id));
    for (let i = 1; i < critterIds.length; i++) {
      expect(critterIds[i]).toBeGreaterThanOrEqual(critterIds[i - 1]);
    }
  });

  it("menemukan entri via id, slug, dan resolveRef serta mengembalikan null untuk referensi yatim", () => {
    const glenn = getNeighborBySlug("glenn");
    expect(glenn?.id).toBe("neighbor.3");
    expect(getEntryById("neighbor.3")?.slug).toBe("glenn");

    const bench = getFurnitureBySlug("diy-bench");
    expect(bench?.id).toBe("furniture.1101");
    expect(resolveRef(bench?.recipe)?.id).toBe("recipe.111101");

    expect(getEntryById("furniture.99999999")).toBeNull();
    expect(resolveRef({ id: "unknown.404", kind: "unknown" })).toBeNull();
    expect(resolveRef(null)).toBeNull();
    expect(getNeighborBySlug("tidak-ada")).toBeNull();
  });
});

describe("helper t() untuk fallback bahasa", () => {
  it("memilih bahasa Indonesia saat tersedia dan fallback ke Inggris saat kosong", () => {
    expect(t({ ind: "Meja", eng: "Table" })).toBe("Meja");
    expect(t({ ind: "", eng: "Table" })).toBe("Table");
    expect(t({ eng: "Table" })).toBe("Table");
    expect(t({ ind: "Meja", eng: "Table" }, "eng")).toBe("Table");
    expect(t({})).toBe("");
    expect(t(null)).toBe("");
    expect(t(undefined)).toBe("");
  });
});

describe("helper fakta (fact.value saja)", () => {
  it("membaca fact.value dan mengembalikan Belum tercatat saat null atau undefined", () => {
    expect(getFactValue({ game: 60, value: 60 })).toBe(60);
    expect(getFactValue({ game: 60, override: 80, value: 80 })).toBe(80);
    expect(getFactValue({ value: null })).toBeNull();
    expect(getFactValue(undefined)).toBeNull();

    expect(formatFactValue({ game: 60, value: 60 })).toBe("60");
    expect(
      formatFactValue({
        override: { eng: "Met at the beginning of the tutorial" },
        value: { eng: "Met at the beginning of the tutorial" },
      }),
    ).toBe("Met at the beginning of the tutorial");
    expect(formatFactValue({ value: null })).toBe(UNRECORDED_LABEL);
    expect(formatFactValue(undefined)).toBe(UNRECORDED_LABEL);
  });
});

describe("helper getQuality()", () => {
  it("memetakan 5 tingkat Quality berdasarkan nilai Inggris dan mengembalikan label lokal", () => {
    const cases = [
      { eng: "Common", ind: "Biasa", expectedKey: "common" },
      { eng: "Uncommon", ind: "Berkualitas", expectedKey: "uncommon" },
      { eng: "Rare", ind: "Langka", expectedKey: "rare" },
      { eng: "Stellar", ind: "Stellar", expectedKey: "stellar" },
      { eng: "Miracle", ind: "Miracle", expectedKey: "miracle" },
    ] as const;

    for (const c of cases) {
      const result = getQuality({
        extra: [
          {
            label: { eng: "Quality", ind: "Kualitas" },
            value: { eng: c.eng, ind: c.ind },
          },
        ],
      });
      expect(result).toEqual({ key: c.expectedKey, label: c.ind });
    }
  });

  it("tidak memakai teks Indonesia sebagai kunci dan mengembalikan unknown saat tidak ditemukan", () => {
    expect(
      getQuality({
        extra: [
          {
            label: { eng: "Quality", ind: "Kualitas" },
            value: { ind: "Biasa" },
          },
        ],
      }),
    ).toEqual({ key: "unknown", label: UNRECORDED_LABEL });

    expect(getQuality({ extra: [] })).toEqual({
      key: "unknown",
      label: UNRECORDED_LABEL,
    });
  });

  it("berfungsi pada seluruh 986 data nyata furniture dengan unknown = 0", () => {
    const allFurniture = getFurniture();
    const counts = {
      common: 0,
      uncommon: 0,
      rare: 0,
      stellar: 0,
      miracle: 0,
      unknown: 0,
    };
    for (const item of allFurniture) {
      counts[getQuality(item).key]++;
    }

    expect(counts.unknown).toBe(0);
    expect(counts).toEqual({
      common: 143,
      uncommon: 528,
      rare: 299,
      stellar: 12,
      miracle: 4,
      unknown: 0,
    });
    expect(
      counts.common +
        counts.uncommon +
        counts.rare +
        counts.stellar +
        counts.miracle +
        counts.unknown,
    ).toBe(986);
  });
});

describe("helper splitList() dan getIconUrl()", () => {
  it("memecah daftar dipisahkan koma tanpa elemen kosong", () => {
    expect(splitList("Hitam, Putih, Hidangan buah, Sandal")).toEqual([
      "Hitam",
      "Putih",
      "Hidangan buah",
      "Sandal",
    ]);
    expect(splitList(" , Cabai , , ")).toEqual(["Cabai"]);
    expect(splitList("")).toBeInstanceOf(Array);
    expect(splitList("")).toHaveLength(0);
    expect(splitList(null)).toHaveLength(0);
    expect(splitList(undefined)).toHaveLength(0);
  });

  it("mengembalikan URL https dari domain yang diizinkan atau null", () => {
    expect(
      getIconUrl({
        icon: "https://cdn.miracleparade.com/icons/0003Npc_Gelian_s.webp",
      }),
    ).toBe("https://cdn.miracleparade.com/icons/0003Npc_Gelian_s.webp");

    expect(
      getIconUrl({
        icon: "http://cdn.miracleparade.com/icons/0003Npc_Gelian_s.webp",
      }),
    ).toBeNull();
    expect(
      getIconUrl({ icon: "https://evil.example.com/icon.webp" }),
    ).toBeNull();
    expect(getIconUrl({ icon: "bukan-url" })).toBeNull();
    expect(getIconUrl({})).toBeNull();
    expect(getIconUrl(null)).toBeNull();
  });
});
