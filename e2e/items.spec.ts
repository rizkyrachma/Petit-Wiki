import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.join(process.cwd(), "docs", "screenshots");

test.describe("Halaman /items dan /items/[kind]/[slug]", () => {
  test("memverifikasi tab kategori, FilterBar, sortir, pagination, persistensi URL, detail item, dan relasi dua arah", async ({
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
    await page.goto("/id/items", { waitUntil: "networkidle" });

    // TopBar menyorot Item.
    await expect(
      page
        .locator("header#topbar nav[aria-label='Navigasi utama']")
        .getByRole("link", { name: "Item" }),
    ).toHaveAttribute("aria-current", "page");

    // Bebas em dash.
    expect(await page.locator("body").innerText()).not.toContain("—");

    // 10 tab kategori + jumlah awal 918 furnitur + pagination 40/halaman.
    await expect(page.getByRole("tab", { name: /^Furnitur\b/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page.locator("body")).toContainText("918 item");
    await expect(page.locator("body")).toContainText("Halaman 1 / 23");

    // Screenshot 1280px daftar /id/items.
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "items-1280.png"),
      fullPage: true,
    });

    // Pagination halaman 2 -> tersimpan di URL (?page=2).
    await page.getByRole("button", { name: "Berikutnya" }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.locator("body")).toContainText("Halaman 2 / 23");

    // Filter Kualitas = rare & sortir = price-desc -> tersimpan di URL dan bertahan setelah reload.
    await page.locator("#items-quality-select").selectOption("rare");
    await page.locator("#items-sort-select").selectOption("price-desc");
    await expect(page).toHaveURL(/quality=rare/);
    await expect(page).toHaveURL(/sort=price-desc/);

    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("#items-quality-select")).toHaveValue("rare");
    await expect(page.locator("#items-sort-select")).toHaveValue("price-desc");

    // Pindah tab Resep -> ?tab=recipe dan reset sub-filter.
    await page.getByRole("tab", { name: /Resep/ }).click();
    await expect(page).toHaveURL(/tab=recipe/);
    await expect(page.locator("body")).toContainText("432 item");

    // Pencarian tanpa hasil -> empty state + tombol Atur Ulang.
    await page.locator("#items-search-input").fill("tidak-mungkin-ada-xyz");
    await expect(
      page.getByRole("heading", { name: "Tidak ada item yang cocok" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Atur Ulang" }).first().click();
    await expect(page.locator("body")).toContainText("432 item");

    // Detail item furnitur buatan resep: /id/items/furniture/diy-bench -> resep & bahan resep.
    await page.goto("/id/items/furniture/diy-bench", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "DIY Bench" })).toBeVisible();
    await expect(page.locator("body")).toContainText("Dibuat dari Resep");
    await expect(page.locator("body")).toContainText("Bahan Resep");

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "item-detail-1280.png"),
      fullPage: true,
    });

    // Klik tautan bahan resep -> halaman forage menampilkan "Dipakai di Resep".
    await page.locator("a[href^='/id/items/forage/']").first().click();
    await expect(page).toHaveURL(/\/id\/items\/forage\//);
    await expect(page.locator("body")).toContainText("Dipakai di Resep");

    // Relasi dua arah penuh: dari /id/neighbors/manna -> klik hadiah -> kembali ke Manna.
    await page.goto("/id/neighbors/manna", { waitUntil: "networkidle" });
    await page.locator("a[href^='/id/items/furniture/']").first().click();
    await expect(page).toHaveURL(/\/id\/items\/furniture\//);
    await expect(page.locator("body")).toContainText("Disukai oleh Tetangga");
    await page.locator("a[href='/id/neighbors/manna']").click();
    await expect(page).toHaveURL(/\/id\/neighbors\/manna$/);

    // Cek locale /en.
    await page.goto("/en/items/furniture/diy-bench", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "DIY Bench" })).toBeVisible();
    await expect(page.locator("body")).toContainText("Crafted From Recipe");

    expect(consoleErrors).toEqual([]);
  });

  test("memverifikasi responsif /id/items dan /id/items/furniture/diy-bench tanpa gulir horizontal (360-1440px)", async ({
    page,
  }) => {
    const viewports = [
      { label: "360-potret", width: 360, height: 800 },
      { label: "360-lanskap", width: 640, height: 360 },
      { label: "390-potret", width: 390, height: 844 },
      { label: "768", width: 768, height: 1024 },
      { label: "1024", width: 1024, height: 768 },
      { label: "1280", width: 1280, height: 800 },
      { label: "1440", width: 1440, height: 900 },
    ];

    for (const route of [
      { path: "/id/items", shot: "items-360.png" },
      { path: "/id/items/furniture/diy-bench", shot: "item-detail-360.png" },
    ]) {
      await page.goto(route.path, { waitUntil: "networkidle" });

      for (const vp of viewports) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(
          overflow.scrollWidth,
          `Overflow horizontal pada ${route.path} ${vp.label}`,
        ).toBeLessThanOrEqual(overflow.clientWidth);

        if (vp.label === "360-potret") {
          fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
          await page.screenshot({
            path: path.join(SCREENSHOT_DIR, route.shot),
            fullPage: true,
          });
        }
      }
    }
  });
});
