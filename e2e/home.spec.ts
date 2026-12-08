import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.join(process.cwd(), "docs", "screenshots");

test.describe("Beranda /[locale] dan layout global", () => {
  test("mengarahkan / ke /id, memverifikasi layout sticky + footer penuh, data nyata 3 NPC & 6 item, serta locale /en", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        const url = msg.location().url ?? "";
        const isMissingFavicon = url.endsWith("/favicon.ico");
        // Ikon CDN eksternal bisa gagal bila lingkungan uji tanpa jaringan; placeholder inisial menangani ini.
        const isExternalCdn = url.includes("cdn.miracleparade.com");
        if (!isMissingFavicon && !isExternalCdn) {
          consoleErrors.push(`${text} (${url})`);
        }
      }
    });

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(/\/id$/);

    // Bebas em dash (antislop R-02).
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toContain("—");

    // TopBar menempel penuh di atas dan tetap sticky saat digulir.
    const header = page.locator("header#topbar");
    const boxTop = await header.boundingBox();
    expect(boxTop?.x).toBe(0);
    expect(boxTop?.y).toBe(0);
    expect(boxTop?.width).toBe(1280);

    await page.evaluate(() => window.scrollTo(0, 1100));
    const boxScrolled = await header.boundingBox();
    expect(boxScrolled?.y).toBe(0);
    await page.evaluate(() => window.scrollTo(0, 0));

    // Pencarian pil di bagian pembuka memberi umpan balik saat dikirim.
    await page.getByLabel("Kolom pencarian Petit Wiki").fill("Manna");
    await page.locator("#pencarian button[type='submit']").click();
    await expect(page.locator("#pencarian [role='status']")).toContainText("Manna");

    // 6 item nyata dari /data tampil di #item-pilihan dan dapat dipilih.
    const featuredSection = page.locator("#item-pilihan");
    const itemSlots = featuredSection.locator("button");
    await expect(itemSlots).toHaveCount(6);
    await itemSlots.nth(1).click();

    // Bagian Terbaru: FrameCard, Tabs, ListRow, dan Lihat Selengkapnya.
    const latestSection = page.locator("#terbaru");
    await latestSection.getByRole("button", { name: "Slide berikutnya" }).click();
    await latestSection.getByRole("tab", { name: "Panduan", exact: true }).click();
    await latestSection.getByRole("button", { name: "Lihat Selengkapnya" }).click();
    await expect(latestSection.locator("[role='status']")).toBeVisible();

    // Sorotan NPC: 3 NPC nyata (Manna, Medowlyn, Rebella) dengan AvatarPicker interaktif.
    const npcSection = page.locator("#sorotan-npc");
    await page
      .locator("header#topbar nav[aria-label='Navigasi utama']")
      .getByRole("link", { name: "Tetangga" })
      .click();
    await expect(
      page
        .locator("header#topbar nav[aria-label='Navigasi utama']")
        .getByRole("link", { name: "Tetangga" }),
    ).toHaveAttribute("aria-current", "page");
    await expect(npcSection.getByRole("heading", { name: "Manna" })).toBeVisible();
    await npcSection.getByRole("button", { name: /Medowlyn/ }).click();
    await expect(npcSection.getByRole("heading", { name: "Medowlyn" })).toBeVisible();
    await npcSection.getByRole("button", { name: /Rebella/ }).click();
    await expect(npcSection.getByRole("heading", { name: "Rebella" })).toBeVisible();
    await npcSection.getByRole("button", { name: /Manna/ }).click();

    // Hanya 1 footer penuh kiri-kanan sampai tepi bawah dokumen + disclaimer wajib.
    const footers = page.locator("footer");
    await expect(footers).toHaveCount(1);
    await expect(footers).toContainText("Proyek penggemar, tidak resmi");
    await expect(footers).toContainText("Miracle Parade");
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

    // Ambil screenshot 1280px Beranda /id.
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "home-id-1280.png"),
      fullPage: true,
    });

    // Uji tombol switch bahasa ID / EN di TopBar menuju /en lalu kembali ke /id.
    await page.getByRole("link", { name: "Ganti bahasa ke Inggris (EN)" }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(
      page.getByRole("heading", { name: "Explore the World of Petit Planet" }),
    ).toBeVisible();
    await expect(page.locator("#sorotan-npc")).toContainText("Action Actor");
    await expect(page.locator("footer")).toContainText("Unofficial fan project");

    await page.getByRole("link", { name: "Switch language to Indonesian (ID)" }).click();
    await expect(page).toHaveURL(/\/id$/);

    expect(consoleErrors).toEqual([]);
  });

  test("memverifikasi responsif Beranda /id tanpa gulir horizontal (360-1440px, potret & lanskap) dan screenshot 360px", async ({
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

    await page.goto("/id", { waitUntil: "networkidle" });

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
        // Bar bawah ponsel tampil di layar kecil, dan TopBar tetap sticky.
        await expect(
          page.locator("nav[aria-label='Navigasi bawah ponsel']"),
        ).toBeVisible();
        await page.evaluate(() => window.scrollTo(0, 900));
        const mobileHeaderBox = await page.locator("header#topbar").boundingBox();
        expect(mobileHeaderBox?.y).toBe(0);
        await page.evaluate(() => window.scrollTo(0, 0));

        fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, "home-id-360.png"),
          fullPage: true,
        });
      }
    }
  });
});
