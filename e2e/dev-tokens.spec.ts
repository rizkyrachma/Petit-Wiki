import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.join(process.cwd(), "docs", "screenshots");

test.describe("/dev/tokens sesuai DESIGN.md tanpa border dekoratif", () => {
  test("memverifikasi kartu tanpa border, blok warna, Kualitas, bintang tidak menimpa teks, dan screenshot 360 dan 1280px", async ({
    page,
  }) => {
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

    for (const vp of [
      { width: 1280, height: 900, file: "dev-tokens-1280.png" },
      { width: 360, height: 800, file: "dev-tokens-360.png" },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/dev/tokens", { waitUntil: "networkidle" });

      // Tidak ada em dash dan tidak ada overflow horizontal.
      const bodyText = await page.locator("body").innerText();
      expect(bodyText).not.toContain("—");

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

      // Semua kartu token tidak memiliki border dekoratif.
      const cardBorders = await page
        .locator("[data-token-card]")
        .evaluateAll((els) =>
          els.map((el) => getComputedStyle(el).borderTopWidth),
        );
      expect(cardBorders.length).toBeGreaterThan(0);
      for (const borderWidth of cardBorders) {
        expect(borderWidth).toBe("0px");
      }

      // Seksi wajib tersedia.
      await expect(page.getByRole("heading", { name: "Blok Warna Bagian" })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Kualitas", exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { name: "Radius dan Fokus" })).toBeVisible();

      // Seksi Kualitas menampilkan 6 kartu ItemSlot (semua ikon contoh loaded setelah digulir ke viewport karena loading="lazy"), baris Mode ringkas, dan tabel spesifikasi.
      const qualitySection = page.locator("#kualitas");
      await qualitySection.scrollIntoViewIfNeeded();
      await expect(qualitySection).toContainText("Mode ringkas");
      await expect(qualitySection).toContainText("Spesifikasi Token Kualitas");
      const qualityIcons = qualitySection.locator("span[data-icon-state]");
      await expect(qualityIcons).toHaveCount(6);
      for (let i = 0; i < 6; i++) {
        await expect(qualityIcons.nth(i)).toHaveAttribute("data-icon-state", "loaded");
      }

      await qualitySection.screenshot({
        path: path.join(SCREENSHOT_DIR, `dev-tokens-quality-${vp.width}.png`),
      });

      // Bintang pada kartu aksen Dunia Malam tidak menimpa blok teks.
      const textBox = await page.locator("[data-night-accent-text]").boundingBox();
      const stars = page.locator("[data-night-star]");
      const starCount = await stars.count();
      expect(textBox).not.toBeNull();
      expect(starCount).toBeGreaterThan(0);
      for (let i = 0; i < starCount; i++) {
        const starBox = await stars.nth(i).boundingBox();
        expect(starBox).not.toBeNull();
        if (textBox && starBox) {
          const overlaps =
            starBox.x < textBox.x + textBox.width &&
            starBox.x + starBox.width > textBox.x &&
            starBox.y < textBox.y + textBox.height &&
            starBox.y + starBox.height > textBox.y;
          expect(overlaps, `Bintang #${i} menimpa teks di lebar ${vp.width}px`).toBe(false);
        }
      }

      await page.screenshot({
        path: path.join(SCREENSHOT_DIR, vp.file),
        fullPage: true,
      });
    }
  });
});
