import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  getContrastRatio,
  QUALITY_CONTRAST_PAIRS,
  SECTION_BLOCK_CONTRAST_PAIRS,
} from "@/lib/contrast";

const globalsCss = fs.readFileSync(
  path.join(process.cwd(), "src/styles/globals.css"),
  "utf8",
);

function readCssTokenHex(tokenName: string): string {
  const match = globalsCss.match(
    new RegExp(`--color-${tokenName}:\\s*(#[0-9a-fA-F]{6})`, "i"),
  );
  if (!match) {
    throw new Error(`Token --color-${tokenName} tidak ditemukan di globals.css`);
  }
  return match[1].toUpperCase();
}

describe("kontras warna WCAG AA (>= 4,5:1) untuk Kualitas dan blok warna bagian", () => {
  it("semua pasangan Kualitas di DESIGN.md 6.10 sinkron dengan @theme dan lulus kontras >= 4,5:1", () => {
    for (const tier of QUALITY_CONTRAST_PAIRS) {
      expect(readCssTokenHex(tier.bgToken)).toBe(tier.bgHex.toUpperCase());
      expect(readCssTokenHex(tier.textToken)).toBe(tier.textHex.toUpperCase());
      expect(readCssTokenHex(tier.tintToken)).toBe(tier.tintHex.toUpperCase());

      const ratio = getContrastRatio(tier.textHex, tier.bgHex);
      expect(
        ratio,
        `Kontras badge Kualitas ${tier.key} (${tier.textHex} di atas ${tier.bgHex}) = ${ratio.toFixed(2)}:1`,
      ).toBeGreaterThanOrEqual(4.5);

      // Pastikan inisial placeholder (#5C3D26) juga lulus kontras >= 4,5:1 di atas tint kotak ikon.
      const tintRatio = getContrastRatio("#5C3D26", tier.tintHex);
      expect(
        tintRatio,
        `Kontras inisial di atas tint ${tier.key} (#5C3D26 di atas ${tier.tintHex}) = ${tintRatio.toFixed(2)}:1`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("semua pasangan blok warna bagian di DESIGN.md bagian 3 sinkron dengan @theme dan lulus kontras >= 4,5:1", () => {
    for (const block of SECTION_BLOCK_CONTRAST_PAIRS) {
      expect(readCssTokenHex(block.bgToken)).toBe(block.bgHex.toUpperCase());
      expect(readCssTokenHex(block.textToken)).toBe(block.textHex.toUpperCase());

      const ratio = getContrastRatio(block.textHex, block.bgHex);
      expect(
        ratio,
        `Kontras blok ${block.name} (${block.textHex} di atas ${block.bgHex}) = ${ratio.toFixed(2)}:1`,
      ).toBeGreaterThanOrEqual(4.5);
    }

    // Pastikan warna latar ulang tahun kalender juga sinkron dengan @theme dan lulus >= 4,5:1 terhadap teks utama.
    const calBg = readCssTokenHex("calendar-birthday-bg");
    const inkPrimary = readCssTokenHex("ink-primary");
    expect(getContrastRatio(inkPrimary, calBg)).toBeGreaterThanOrEqual(4.5);
  });

  it("token lama tanpa border sudah dihapus dari globals.css dan tidak ada hex mentah di komponen game", () => {
    expect(globalsCss).not.toMatch(/--border-card\b/);
    expect(globalsCss).not.toMatch(/--border-frame\b/);
    expect(globalsCss).not.toMatch(/--border-ring\b/);
    expect(globalsCss).not.toMatch(/--color-cream-border\b/);
    expect(globalsCss).not.toMatch(/--color-avatar-ring\b/);
    expect(globalsCss).not.toMatch(/--color-avatar-ring-active\b/);
    expect(globalsCss).toMatch(/--focus-ring:\s*3px/);
    expect(globalsCss).toMatch(/--shadow-halo:/);

    const gameDir = path.join(process.cwd(), "src/components/game");
    for (const file of fs.readdirSync(gameDir)) {
      if (!file.endsWith(".ts") && !file.endsWith(".tsx")) continue;
      const src = fs.readFileSync(path.join(gameDir, file), "utf8");
      expect(src, `${file} tidak boleh mengandung nilai hex mentah`).not.toMatch(
        /#[0-9a-fA-F]{3,8}\b/,
      );
      expect(
        src,
        `${file} tidak boleh memakai properti border/outline/ring dekoratif`,
      ).not.toMatch(/\bborder\b|\bborder-|\boutline-|\bring-/);
    }

    // Pastikan halo avatar menggunakan box-shadow (shadow-halo), bukan border/ring.
    const avatarSrc = fs.readFileSync(path.join(gameDir, "NpcAvatar.tsx"), "utf8");
    expect(avatarSrc).toContain("shadow-halo");
    expect(globalsCss).toMatch(/--shadow-halo:\s*0\s+0\s+0\s+4px\s+#f2b705/i);
  });
});
