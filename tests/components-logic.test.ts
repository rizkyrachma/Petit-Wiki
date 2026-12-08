import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { QUALITY_META } from "@/components/game/QualityBadge";
import { getIconUrl, getInitials, splitList, UNRECORDED_LABEL } from "@/lib/format";

describe("QUALITY_META sesuai DESIGN.md 6.10 (isian warna tanpa outline)", () => {
  it("memetakan jumlah titik, kilau, ikon tanda tanya, dan token isian untuk 5 tingkat + unknown", () => {
    expect(QUALITY_META.common).toMatchObject({
      defaultLabel: "Biasa",
      dots: 0,
      hasQuestionIcon: false,
      shimmer: false,
    });
    expect(QUALITY_META.uncommon).toMatchObject({
      defaultLabel: "Berkualitas",
      dots: 1,
      hasQuestionIcon: false,
      shimmer: false,
    });
    expect(QUALITY_META.rare).toMatchObject({
      defaultLabel: "Langka",
      dots: 2,
      hasQuestionIcon: false,
      shimmer: false,
    });
    expect(QUALITY_META.stellar).toMatchObject({
      defaultLabel: "Stellar",
      dots: 3,
      hasQuestionIcon: false,
      shimmer: true,
    });
    expect(QUALITY_META.miracle).toMatchObject({
      defaultLabel: "Miracle",
      dots: 4,
      hasQuestionIcon: false,
      shimmer: true,
    });
    expect(QUALITY_META.unknown).toMatchObject({
      defaultLabel: UNRECORDED_LABEL,
      dots: 0,
      hasQuestionIcon: true,
      shimmer: false,
    });
  });
});

describe("helper format murni (client-safe)", () => {
  it("menghasilkan inisial placeholder yang konsisten", () => {
    expect(getInitials("Lentera Taman")).toBe("LT");
    expect(getInitials("Glenn")).toBe("GL");
    expect(getInitials("  Koko   Budi  ")).toBe("KB");
    expect(getInitials("")).toBe("?");
  });

  it("getIconUrl menolak domain di luar ALLOWED_IMAGE_DOMAINS dan protokol non-https", () => {
    expect(
      getIconUrl({ icon: "https://cdn.miracleparade.com/icons/sample.webp" }),
    ).toBe("https://cdn.miracleparade.com/icons/sample.webp");
    expect(
      getIconUrl({ icon: "https://icons.example.invalid/x.webp" }),
    ).toBeNull();
    expect(
      getIconUrl({ icon: "http://cdn.miracleparade.com/icons/sample.webp" }),
    ).toBeNull();
    expect(
      getIconUrl({ icon: "data:image/svg+xml;utf8,<svg/>" }),
    ).toBeNull();
  });

  it("splitList mengembalikan array kosong untuk daftar kosong agar ChipList tersembunyi", () => {
    expect(splitList(" , , ")).toEqual([]);
    expect(splitList("Kayu, kain")).toEqual(["Kayu", "kain"]);
  });
});

describe("batas impor server-only pada komponen dan config", () => {
  it("src/lib/config.ts tidak mengimpor server-only", () => {
    const configSrc = fs.readFileSync(
      path.join(process.cwd(), "src/lib/config.ts"),
      "utf8",
    );
    expect(configSrc).not.toMatch(/["']server-only["']/);
  });

  it("tidak ada komponen di src/components/game yang mengimpor src/lib/data", () => {
    const dir = path.join(process.cwd(), "src/components/game");
    const files = fs
      .readdirSync(dir)
      .filter((name) => name.endsWith(".ts") || name.endsWith(".tsx"));
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const content = fs.readFileSync(path.join(dir, file), "utf8");
      expect(content, `${file} tidak boleh mengimpor lib/data`).not.toMatch(
        /from\s+["'][^"']*lib\/data/,
      );
    }
  });
});
