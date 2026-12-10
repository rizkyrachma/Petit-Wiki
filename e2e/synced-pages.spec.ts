import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.join(process.cwd(), "docs", "screenshots");

test.describe("Halaman data hasil sinkronisasi penuh", () => {
  test("memverifikasi furniture-set, outfit-set, clothing, world, calendar, guides, dan news", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        const url = msg.location().url ?? "";
        const isMissingFavicon = url.endsWith("/favicon.ico");
        const isExternalCdn = url.includes("cdn.miracleparade.com");
        if (!isMissingFavicon && !isExternalCdn) {
          consoleErrors.push(`${text} (${url})`);
        }
      }
    });

    await page.setViewportSize({ width: 1280, height: 900 });

    // 1. Beranda: klik kartu Set Furnitur -> /id/items?tab=furniture-set -> klik set pertama -> detail memuat Bagian dalam Set.
    await page.goto("/id", { waitUntil: "networkidle" });
    await page.locator("#kategori a", { hasText: "Set Furnitur" }).click();
    await expect(page).toHaveURL(/\/id\/items\?tab=furniture-set/);
    await expect(page.locator("body")).toContainText("42 item");
    await page.locator("#items-grid a").first().click();
    await expect(page).toHaveURL(/\/id\/items\/furniture-set\//);
    await expect(page.locator("body")).toContainText("Bagian dalam Set");

    // 2. Outfit set -> klik satu clothing -> detail clothing punya relasi balik "Bagian dari Set".
    await page.goto("/id/items?tab=outfit-set", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText("38 item");
    await page.locator("#items-grid a").first().click();
    await expect(page).toHaveURL(/\/id\/items\/outfit-set\//);
    await page.locator("a[href^='/id/items/clothing/']").first().click();
    await expect(page).toHaveURL(/\/id\/items\/clothing\//);
    await expect(page.locator("body")).toContainText("Bagian dari Set");

    // 3. World: planetoid, islet (filter galaksi), banner, shop.
    await page.goto("/id/world?tab=islet", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText("44 entri");
    await page.locator("#islet-galaxy-select").selectOption("hexia");
    await expect(page).toHaveURL(/galaxy=hexia/);
    await page.getByRole("tab", { name: /Toko/ }).click();
    await expect(page).toHaveURL(/tab=shop/);
    await expect(page.locator("body")).toContainText("Glenn's Goods");

    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "world-1280.png"),
      fullPage: true,
    });

    // 4. Calendar: Pasar (Greenmarket + Glenn's Goods) & Kalender (12 bulan, Musim, 107 Makhluk Musiman, 69 Greenmarket).
    await page.goto("/id/calendar?tab=market", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText("Permintaan pekan ini:");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "market-1280.png"),
      fullPage: true,
    });
    await page.getByRole("button", { name: "Glenn's Goods" }).click();
    await expect(page).toHaveURL(/mode=glenn/);
    await expect(page.locator("body")).toContainText("943 barang");

    await page.getByRole("tab", { name: /Kalender/ }).click();
    await expect(page).toHaveURL(/tab=calendar/);
    await expect(page.locator("body")).toContainText("Ulang Tahun");
    await expect(page.locator("body")).toContainText("Makhluk Musiman");
    await expect(page.locator("body")).toContainText("107");
    await expect(page.locator("body")).toContainText("Greenmarket");
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "calendar-1280.png"),
      fullPage: true,
    });

    // 5. Guides & detail panduan.
    await page.goto("/id/guides", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText("37 panduan");
    await page.locator("a[href='/id/guides/redeem-codes']").click();
    await expect(page).toHaveURL(/\/id\/guides\/redeem-codes$/);
    await expect(
      page.getByRole("heading", { name: "Kode Penukaran" }),
    ).toBeVisible();

    // 6. News.
    await page.goto("/id/news", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText("54 berita");

    // Bebas em dash.
    expect(await page.locator("body").innerText()).not.toContain("—");
    expect(consoleErrors).toEqual([]);
  });

  test("memverifikasi responsif 360px tanpa overflow horizontal pada rute baru", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    for (const route of [
      "/id/items?tab=furniture-set",
      "/id/world?tab=islet",
      "/id/calendar?tab=market",
      "/id/calendar?tab=calendar",
      "/id/guides",
      "/id/guides/starsea-call",
      "/id/news",
    ]) {
      await page.goto(route, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(
        overflow.scrollWidth,
        `Overflow horizontal pada ${route} di 360px`,
      ).toBeLessThanOrEqual(overflow.clientWidth);
      if (route === "/id/calendar?tab=market") {
        fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "market-360.png"),
          fullPage: true,
        });
      }
    }
  });
});
