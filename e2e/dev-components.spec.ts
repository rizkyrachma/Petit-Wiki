import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.join(process.cwd(), "docs", "screenshots");

test.describe("/dev/components pratinjau komponen", () => {
  test("memverifikasi 3 keadaan ikon tanpa pergeseran, QualityBadge, dan interaksi semua kontrol", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        const url = msg.location().url ?? "";
        const isExpectedInvalidIcon =
          text.includes("ERR_NAME_NOT_RESOLVED") || url.includes("example.invalid");
        const isMissingFavicon = url.endsWith("/favicon.ico");
        if (!isExpectedInvalidIcon && !isMissingFavicon) {
          consoleErrors.push(`${text} (${url})`);
        }
      }
    });

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/dev/components", { waitUntil: "networkidle" });

    // Tidak ada em dash di teks UI (antislop R-02).
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toContain("—");

    // Verifikasi navbar menempel penuh di atas (tidak floating) dan tetap sticky saat digulir.
    const header = page.locator("header#topbar");
    const boxTop = await header.boundingBox();
    expect(boxTop?.x).toBe(0);
    expect(boxTop?.y).toBe(0);
    expect(boxTop?.width).toBe(1280);

    await page.evaluate(() => window.scrollTo(0, 1200));
    const boxScrolled = await header.boundingBox();
    expect(boxScrolled?.x).toBe(0);
    expect(boxScrolled?.y).toBe(0);
    await page.evaluate(() => window.scrollTo(0, 0));

    // Verifikasi 3 keadaan ikon: memuat, berhasil, gagal (.invalid -> inisial "IR") dengan ukuran sama.
    const iconSection = page.locator("#kualitas-dan-ikon");
    const stateCards = iconSection.locator("span[data-icon-state]");
    await expect(stateCards.nth(0)).toHaveAttribute("data-icon-state", "loading");
    await expect(stateCards.nth(1)).toHaveAttribute("data-icon-state", "loaded");
    await expect(stateCards.nth(2)).toHaveAttribute("data-icon-state", "error");
    await expect(stateCards.nth(2)).toContainText("IR");

    const boxLoading = await stateCards.nth(0).boundingBox();
    const boxLoaded = await stateCards.nth(1).boundingBox();
    const boxError = await stateCards.nth(2).boundingBox();
    expect(boxLoading?.width).toBe(boxLoaded?.width);
    expect(boxLoaded?.width).toBe(boxError?.width);
    expect(boxLoading?.height).toBe(boxLoaded?.height);
    expect(boxLoaded?.height).toBe(boxError?.height);

    // QualityBadge compact tetap menyediakan label teks aksesibel (sr-only).
    await expect(iconSection.locator(".sr-only", { hasText: "Kualitas: Stellar" })).toBeAttached();

    // Ambil screenshot 1280px untuk bagian QualityBadge, ItemSlot, dan 3 keadaan ikon.
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await iconSection.scrollIntoViewIfNeeded();
    await iconSection.screenshot({
      path: path.join(SCREENSHOT_DIR, "dev-components-1280.png"),
    });

    // Gulir ke bagian NPC agar avatar lazy termuat, lalu kembali ke atas untuk tangkapan layar penuh.
    const npcSectionForShot = page.locator("#npc");
    await npcSectionForShot.scrollIntoViewIfNeeded();
    await expect(
      npcSectionForShot.locator("span[data-icon-state='loaded']").first(),
    ).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "dev-components-full-1280.png"),
      fullPage: true,
    });

    // Interaksi ItemSlot -> panel detail menampilkan label lengkap.
    await iconSection.getByRole("button", { name: /Lentera Taman/ }).click();
    await expect(iconSection).toContainText("260 Koin");

    // Interaksi InventoryGrid filter & state quad.
    const gridSection = page.locator("#inventory-grid");
    await gridSection.getByRole("button", { name: "Miracle", exact: true }).click();
    await expect(gridSection).toContainText("Mahkota Planet");
    await gridSection.getByRole("button", { name: "Memuat" }).click();
    await expect(gridSection.getByRole("status")).toBeVisible();
    await gridSection.getByRole("button", { name: "Kosong" }).click();
    await expect(gridSection).toContainText("Belum ada item");
    await gridSection.getByRole("button", { name: "Galat" }).click();
    await expect(gridSection.getByRole("alert")).toBeVisible();
    await gridSection.getByRole("button", { name: "Coba Lagi" }).click();
    await expect(gridSection).toContainText("Mahkota Planet");

    // Interaksi PillButton & ChipList (kelompok kosong tersembunyi).
    const buttonSection = page.locator("#tombol-chip");
    await buttonSection.getByRole("button", { name: "Tombol Utama" }).click();
    await expect(buttonSection).toContainText("Aksi Terhitung: 1");
    await expect(buttonSection.getByRole("button", { name: "Nonaktif" })).toBeDisabled();
    await expect(buttonSection).not.toContainText("Kelompok Kosong");

    // Interaksi FrameCard & Tabs & ListRow.
    const tabSection = page.locator("#tab-daftar");
    await tabSection.getByRole("button", { name: "Slide berikutnya" }).click();
    await expect(tabSection).toContainText("Pratinjau Dunia Krem");
    await tabSection.getByRole("tab", { name: "Panduan" }).click();
    await tabSection.getByRole("button", { name: /Mengenal 5 Tingkat Kualitas/ }).click();
    await expect(tabSection).toContainText("Baris terpilih: Mengenal 5 Tingkat Kualitas Furnitur");

    // Interaksi 5 komponen baru: CategoryCard, ItemCard (favorit localStorage), FilterPanel, ResetCountdown, BirthdayCalendar.
    await expect(page.locator("#category-card")).toContainText("986 halaman");
    const itemCardSection = page.locator("#item-card");
    const favBtn = itemCardSection.getByRole("button", {
      name: "Simpan Kursi Kayu Biasa ke favorit",
    });
    await favBtn.click();
    await expect(
      itemCardSection.getByRole("button", {
        name: "Hapus Kursi Kayu Biasa dari favorit",
      }),
    ).toHaveAttribute("aria-pressed", "true");

    const filterSection = page.locator("#filter-panel");
    await filterSection.getByRole("button", { name: "3 lainnya" }).click();
    await expect(filterSection.getByRole("button", { name: /Kolam \(0\)/ })).toBeVisible();

    const calSection = page.locator("#kalender-reset");
    await expect(calSection).toContainText("5 hari lagi");
    await expect(calSection).toContainText("Desember 2026");
    await expect(calSection).toContainText("+1");
    await calSection.getByRole("button", { name: "Uji Status Baru Saja Reset" }).click();
    await expect(calSection).toContainText("Baru saja reset");
    await calSection.getByRole("button", { name: "Kembali ke Hitung Mundur" }).click();

    await calSection.getByRole("button", { name: /Ulang tahun pada 22 Desember/ }).click();
    await expect(calSection.getByRole("dialog")).toContainText("Sari");
    await calSection.getByRole("button", { name: "Tutup" }).click();

    await calSection.scrollIntoViewIfNeeded();
    await calSection.screenshot({
      path: path.join(SCREENSHOT_DIR, "dev-calendar-reset-1280.png"),
    });

    // Interaksi AvatarPicker (termasuk NPC berikon .invalid -> inisial "TA", lalu kembali ke Koko).
    const npcSection = page.locator("#npc");
    await npcSection.getByRole("button", { name: /Rina/ }).click();
    await expect(npcSection.getByRole("heading", { name: "Rina" })).toBeVisible();
    await npcSection.getByRole("button", { name: /Tama/ }).click();
    await expect(npcSection.getByRole("heading", { name: "Tama" })).toBeVisible();
    await expect(npcSection).toContainText("TA");
    await npcSection.getByRole("button", { name: /Koko/ }).click();
    await expect(npcSection.getByRole("heading", { name: "Koko" })).toBeVisible();
    await expect(
      npcSection.locator("span[data-icon-state='loaded']").first(),
    ).toBeVisible();

    // Interaksi TopBar desktop.
    await page.locator("header#topbar nav[aria-label='Navigasi utama']").getByRole("link", { name: "Tetangga" }).click();
    await expect(page.locator("#topbar-intro")).toContainText("Menu aktif saat ini: npc");

    // Verifikasi hanya ada satu footer dan penuh kiri-kanan sampai bawah dokumen.
    const footers = page.locator("footer");
    await expect(footers).toHaveCount(1);
    const footerMetrics = await page.evaluate(() => {
      const el = document.querySelector("footer");
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      return {
        left: Math.round(rect.left),
        width: Math.round(rect.width),
        bottomInDoc: Math.round(rect.bottom + window.scrollY),
        docHeight: Math.round(document.documentElement.scrollHeight),
      };
    });
    expect(footerMetrics?.left).toBe(0);
    expect(footerMetrics?.width).toBe(1280);
    expect(footerMetrics?.bottomInDoc).toBe(footerMetrics?.docHeight);

    expect(consoleErrors).toEqual([]);
  });

  test("memverifikasi responsif tanpa gulir horizontal (360-1440px, potret dan lanskap) dan screenshot 360px", async ({
    page,
  }) => {
    const viewports = [
      { label: "360-potret", width: 360, height: 800 },
      { label: "360-lanskap", width: 640, height: 360 },
      { label: "390-potret", width: 390, height: 844 },
      { label: "390-lanskap", width: 844, height: 390 },
      { label: "768", width: 768, height: 1024 },
      { label: "1024", width: 1024, height: 768 },
      { label: "1280", width: 1280, height: 800 },
      { label: "1440", width: 1440, height: 900 },
    ];

    await page.goto("/dev/components", { waitUntil: "networkidle" });

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(
        overflow.scrollWidth,
        `Overflow horizontal pada ${vp.label} (${vp.width}x${vp.height})`,
      ).toBeLessThanOrEqual(overflow.clientWidth);

      if (vp.label === "360-potret") {
        // Verifikasi navbar menempel di atas dan sticky di ponsel 360px.
        const mobileHeader = page.locator("header#topbar");
        const mobileTop = await mobileHeader.boundingBox();
        expect(mobileTop?.x).toBe(0);
        expect(mobileTop?.y).toBe(0);
        expect(mobileTop?.width).toBe(360);

        await page.evaluate(() => window.scrollTo(0, 900));
        const mobileScrolled = await mobileHeader.boundingBox();
        expect(mobileScrolled?.y).toBe(0);
        await page.evaluate(() => window.scrollTo(0, 0));

        // Uji menu lipat ponsel buka & tutup dengan Escape.
        const menuBtn = page.getByRole("button", { name: "Buka menu navigasi" });
        await menuBtn.click();
        await expect(page.locator("nav[aria-label='Menu lipat ponsel']")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(page.locator("nav[aria-label='Menu lipat ponsel']")).toBeHidden();

        // Uji lembar bawah FilterPanel & BirthdayCalendar pada ponsel 360px.
        const filterMobile = page.locator("#filter-panel");
        await filterMobile.getByRole("button", { name: /^Filter/ }).click();
        await expect(page.getByRole("dialog", { name: "Filter" })).toBeVisible();
        await page.keyboard.press("Escape");

        const calMobile = page.locator("#kalender-reset");
        await calMobile.getByRole("button", { name: /Ulang tahun pada 15 Desember/ }).click();
        await expect(page.getByRole("dialog", { name: /Ulang tahun 15 Desember/ })).toBeVisible();
        await page.keyboard.press("Escape");

        // Ambil screenshot 360px bagian QualityBadge, ItemSlot, dan 3 keadaan ikon + halaman penuh.
        fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
        const iconSection = page.locator("#kualitas-dan-ikon");
        await iconSection.scrollIntoViewIfNeeded();
        await iconSection.screenshot({
          path: path.join(SCREENSHOT_DIR, "dev-components-360.png"),
        });
        const npcSectionMobile = page.locator("#npc");
        await npcSectionMobile.scrollIntoViewIfNeeded();
        await expect(
          npcSectionMobile.locator("span[data-icon-state='loaded']").first(),
        ).toBeVisible();
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "dev-components-full-360.png"),
          fullPage: true,
        });
      }
    }
  });
});
