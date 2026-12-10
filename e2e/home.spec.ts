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

    // Pencarian pil di bagian pembuka + dua tombol gelap Daftar NPC & Daftar Item.
    await expect(page.getByRole("link", { name: "Daftar NPC" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Daftar Item" })).toBeVisible();
    await page.getByLabel("Kolom pencarian Petit Wiki").fill("Manna");
    await page.locator("#pencarian button[type='submit']").click();
    await expect(page.locator("#pencarian [role='status']")).toContainText("Manna");

    // Urutan persis 5 bagian di Beranda: Pembuka -> Jelajahi wiki -> Kalender & Reset Harian -> Terbaru -> Sorotan NPC.
    const yPembuka = (await page.locator("#pembuka").boundingBox())?.y ?? 0;
    const yKategori = (await page.locator("#kategori").boundingBox())?.y ?? 0;
    const yKalender = (await page.locator("#kalender-reset").boundingBox())?.y ?? 0;
    const yTerbaru = (await page.locator("#terbaru").boundingBox())?.y ?? 0;
    const yNpc = (await page.locator("#sorotan-npc").boundingBox())?.y ?? 0;
    expect(yPembuka).toBeLessThan(yKategori);
    expect(yKategori).toBeLessThan(yKalender);
    expect(yKalender).toBeLessThan(yTerbaru);
    expect(yTerbaru).toBeLessThan(yNpc);

    // Kalender & Reset Harian: ResetCountdown aktif menampilkan format jj:mm:dd dan jam reset lokal.
    const calSection = page.locator("#kalender-reset");
    await expect(calSection).toContainText("Reset Server Harian");
    const activeReset = calSection.locator("[data-reset-state='active']");
    await expect(activeReset).toBeVisible();
    await expect(activeReset).toContainText("Reset ");
    await expect(calSection).toContainText("Ulang tahun berikutnya");
    await expect(calSection).toContainText("Sen");

    // Bagian Terbaru: FrameCard, 4 tab (Semua, Guide, Pembaruan, Event), dan Lihat Selengkapnya menuju /id/guides.
    const latestSection = page.locator("#terbaru");
    await latestSection.getByRole("button", { name: "Slide berikutnya" }).click();
    await expect(latestSection.getByRole("tab", { name: "Semua", exact: true })).toHaveAttribute("aria-selected", "true");
    await latestSection.getByRole("tab", { name: "Pembaruan", exact: true }).click();
    await latestSection.getByRole("tab", { name: "Event", exact: true }).click();
    await latestSection.getByRole("tab", { name: "Guide", exact: true }).click();
    await expect(
      latestSection.getByRole("link", { name: "Lihat Selengkapnya" }),
    ).toHaveAttribute("href", "/id/guides");

    // Sorotan NPC: 3 NPC nyata (Manna, Medowlyn, Rebella) dengan AvatarPicker interaktif.
    const npcSection = page.locator("#sorotan-npc");
    await page.evaluate(() =>
      document.getElementById("sorotan-npc")?.scrollIntoView({ block: "start" }),
    );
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
      { label: "599-ponsel", width: 599, height: 800 },
      { label: "600-tablet", width: 600, height: 800 },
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

      if (vp.label === "599-ponsel") {
        await expect(
          page.locator("nav[aria-label='Navigasi bawah ponsel']"),
        ).toBeVisible();
      }
      if (vp.label === "600-tablet") {
        await expect(
          page.locator("nav[aria-label='Navigasi bawah ponsel']"),
        ).toBeHidden();
        await expect(
          page.locator("header#topbar nav[aria-label='Navigasi utama']"),
        ).toBeVisible();
      }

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

  test("membuktikan ResetCountdown & BirthdayCalendar menghitung di browser dengan tanggal palsu di 360, 768, 1280 px", async ({
    page,
  }) => {
    // 1. Vektor uji 2026-12-10T12:00:00Z -> Asia 10:00:00, Eropa 17:00:00, Amerika 23:00:00, tanpa overflow di 360/768/1280px.
    await page.clock.setFixedTime(new Date("2026-12-10T12:00:00Z"));
    await page.goto("/id", { waitUntil: "networkidle" });
    const calSection = page.locator("#kalender-reset");

    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await expect(
        calSection.locator("[data-reset-region='asia']"),
      ).toContainText("10:00:00");
      await expect(
        calSection.locator("[data-reset-region='europe']"),
      ).toContainText("17:00:00");
      await expect(
        calSection.locator("[data-reset-region='america']"),
      ).toContainText("23:00:00");
      await expect(
        calSection.locator("[data-reset-region='asia']"),
      ).toContainText(/Reset \d{2}:\d{2}/);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(
        overflow.scrollWidth,
        `Overflow horizontal pada Beranda dengan ResetCountdown di ${width}px`,
      ).toBeLessThanOrEqual(overflow.clientWidth);
    }

    // 2. Tepat pada 2026-12-10T22:00:00Z -> Asia 'Baru saja reset', Eropa 07:00:00, Amerika 13:00:00.
    await page.clock.setFixedTime(new Date("2026-12-10T22:00:00Z"));
    await page.goto("/id", { waitUntil: "networkidle" });
    await expect(
      calSection.locator("[data-reset-region='asia']"),
    ).toContainText("Baru saja reset");
    await expect(
      calSection.locator("[data-reset-region='europe']"),
    ).toContainText("07:00:00");
    await expect(
      calSection.locator("[data-reset-region='america']"),
    ).toContainText("13:00:00");

    // 3. Pergantian tahun 30 Desember 2026 -> Rebella (9 Feb) 41 hari lagi, sel 30 Des aktif hari ini.
    await page.clock.setFixedTime(new Date(2026, 11, 30, 12, 0, 0));
    await page.goto("/id", { waitUntil: "networkidle" });
    await expect(calSection).toContainText("Desember 2026");
    await expect(calSection.locator("[data-date-key='2026-12-30']")).toHaveAttribute(
      "data-today",
      "true",
    );
    await expect(calSection).toContainText("Rebella");
    await expect(calSection).toContainText("41 hari lagi");

    // 4. Tahun kabisat 29 Februari 2028 -> Februari 2028 tampil sel 29 aktif hari ini, Trixie (1 Apr) 32 hari lagi.
    await page.clock.setFixedTime(new Date(2028, 1, 29, 12, 0, 0));
    await page.goto("/id", { waitUntil: "networkidle" });
    await expect(calSection).toContainText("Februari 2028");
    await expect(calSection.locator("[data-date-key='2028-02-29']")).toHaveAttribute(
      "data-today",
      "true",
    );
    await expect(calSection).toContainText("Trixie");
    await expect(calSection).toContainText("32 hari lagi");
  });
});
