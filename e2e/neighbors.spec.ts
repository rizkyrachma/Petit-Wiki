import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR = path.join(process.cwd(), "docs", "screenshots");

test.describe("Halaman /neighbors dan /neighbors/[slug]", () => {
  test("memverifikasi layout hero, dock 7 avatar melingkar, filter dropdown, kartu pilih, detail /manna & /glenn, serta /en", async ({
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
    await page.goto("/id/neighbors", { waitUntil: "networkidle" });

    // TopBar menyorot Tetangga.
    await expect(
      page
        .locator("header#topbar nav[aria-label='Navigasi utama']")
        .getByRole("link", { name: "Tetangga" }),
    ).toHaveAttribute("aria-current", "page");

    // Bebas em dash, tidak ada teks placeholder ilustrasi, dan "Belum tercatat" disembunyikan di halaman daftar.
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).not.toContain("—");
    expect(bodyText).not.toContain("Placeholder ilustrasi");
    expect(bodyText).not.toContain("Belum tercatat");

    // 17 tetangga terdata dan dock menampilkan 7 avatar di desktop.
    await expect(page.locator("body")).toContainText("17 tetangga");
    const dock = page.locator("div[role='region'][aria-label='Pilih tetangga untuk pratinjau']");
    await expect(dock.locator("button[aria-pressed]")).toHaveCount(7);

    // Uji putaran melingkar tombol sebelumnya dari Glenn (pertama, deskripsi terpanjang) -> Heyu -> kembali ke Glenn,
    // sekaligus pastikan posisi vertikal tombol tidak melompat saat berganti ke Nerina (deskripsi pendek).
    await expect(page.getByRole("heading", { name: "Glenn" })).toBeVisible();
    const prevBtn = page.getByRole("button", { name: "Tetangga sebelumnya" });
    const profileBtn = page.getByRole("link", { name: "Lihat Profil Lengkap" });
    const glennPrevBox = await prevBtn.boundingBox();
    const glennProfileBox = await profileBtn.boundingBox();

    await prevBtn.click();
    await expect(page.getByRole("heading", { name: "Heyu" })).toBeVisible();
    await page.getByRole("button", { name: "Tetangga berikutnya" }).click();
    await expect(page.getByRole("heading", { name: "Glenn" })).toBeVisible();

    // Uji geser/drag horizontal pada dock avatar ke kiri (maju ke Elsasani).
    const dockBox = await dock.boundingBox();
    if (dockBox) {
      const centerY = dockBox.y + dockBox.height / 2;
      const startX = dockBox.x + dockBox.width * 0.6;
      await page.mouse.move(startX, centerY);
      await page.mouse.down();
      await page.mouse.move(startX - 70, centerY, { steps: 6 });
      await page.mouse.up();
    }
    await expect(page.getByRole("heading", { name: "Elsasani" })).toBeVisible();

    // Pindah ke Manna lewat dock dan verifikasi tombol tetap di posisi vertikal yang sama.
    await dock.getByRole("button", { name: "Manna" }).click();
    await expect(page.getByRole("heading", { name: "Manna" })).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));
    const mannaPrevBox = await prevBtn.boundingBox();
    const mannaProfileBox = await profileBtn.boundingBox();
    expect(Math.round(mannaPrevBox?.y ?? 0)).toBe(Math.round(glennPrevBox?.y ?? -1));
    expect(Math.round(mannaProfileBox?.y ?? 0)).toBe(
      Math.round(glennProfileBox?.y ?? -1),
    );

    // Kartu Manna di grid menautkan langsung ke halaman profil lengkap dan mendapat sorotan terpilih.
    const mannaCard = page.locator("a[href='/id/neighbors/manna']").last();
    await expect(mannaCard).toBeVisible();

    // Screenshot 1280px daftar /id/neighbors dari posisi atas agar navbar dan bar filter terlihat utuh.
    await page.evaluate(() => window.scrollTo(0, 0));
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "neighbors-1280.png"),
      fullPage: true,
    });

    // Filter dropdown Bulan: Februari -> 5 tetangga.
    await page.locator("#neighbor-month-select").selectOption("2");
    await expect(page.locator("body")).toContainText("5 tetangga");

    // Filter dropdown Peran: Aktris Laga -> 1 tetangga (Manna).
    await page.locator("#neighbor-role-select").selectOption("action actor");
    await expect(page.locator("body")).toContainText("1 tetangga");
    await expect(page.getByRole("heading", { name: "Manna" })).toBeVisible();

    // Kombinasi tanpa hasil -> empty state + tombol Atur Ulang.
    await page.locator("#neighbor-month-select").selectOption("4");
    await expect(
      page.getByRole("heading", { name: "Tidak ada tetangga yang cocok" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Atur Ulang" }).first().click();
    await expect(page.locator("body")).toContainText("17 tetangga");

    // Klik kartu Manna di grid langsung membuka halaman profil lengkap /id/neighbors/manna.
    await page.locator("a[href='/id/neighbors/manna']").last().click();
    await expect(page).toHaveURL(/\/id\/neighbors\/manna$/);

    await expect(page.getByRole("heading", { name: "Manna" })).toBeVisible();
    await expect(page.locator("body")).toContainText("Aktris Laga");
    await expect(page.locator("body")).toContainText("22 Februari");
    const giftLink = page.locator("#hadiah a[href^='/id/items/']").first();
    await expect(giftLink).toBeVisible();

    // Verifikasi poin 2, 4, 5, 6, 8 di desktop 1280px:
    // - Profil di kanan Hadiah; tidak mengulang Ulang Tahun / Peran; awalan "Resep Rahasia:" dibuang.
    const hadiahBox = await page.locator("#hadiah").boundingBox();
    const profilBox = await page.locator("#profil").boundingBox();
    expect((profilBox?.x ?? 0)).toBeGreaterThan((hadiahBox?.x ?? 0) + 100);
    const profilText = await page.locator("#profil").innerText();
    expect(profilText).not.toContain("22 Februari");
    expect(profilText).not.toContain("Aktris Laga");
    await expect(page.locator("#profil summary")).toContainText("info belum tercatat");

    // Hubungan & Rahasia: chip Keahlian & Hobi, kartu Resep Rahasia bertaut (tanpa awalan), kartu BFF Outfit bertaut.
    const hubunganText = await page.locator("#hubungan").innerText();
    expect(hubunganText).not.toContain("Resep Rahasia:");
    await expect(
      page.locator("#hubungan a[href='/id/items/recipe/crimson-tassel-peach-bun']"),
    ).toBeVisible();
    await expect(
      page.locator("#hubungan a[href='/id/items/clothing/crimson-tasseled-master-bff-outfit']"),
    ).toBeVisible();

    // Navigasi bawah Tetangga sebelumnya & berikutnya.
    await expect(
      page.locator("nav[aria-label='Navigasi antar tetangga'] a"),
    ).toHaveCount(2);

    await page.waitForLoadState("networkidle");

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "neighbor-manna-1280.png"),
      fullPage: true,
    });

    // Cek NPC tanpa hadiah & banyak nilai kosong (Glenn): tampil empty state hadiah + disclosure "info belum tercatat".
    await page.goto("/id/neighbors/glenn", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Glenn" })).toBeVisible();
    await expect(page.locator("#hadiah")).toContainText("Belum ada hadiah tercatat");
    const glennSummary = page.locator("#profil summary");
    await expect(glennSummary).toContainText("info belum tercatat");
    await glennSummary.click();
    await expect(page.locator("#profil")).toContainText("Belum tercatat");

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "neighbor-glenn-1280.png"),
      fullPage: true,
    });

    // Cek locale /en untuk daftar dan detail.
    await page.goto("/en/neighbors", { waitUntil: "networkidle" });
    await expect(page.locator("body")).toContainText("17 neighbors");
    await expect(page.locator("#neighbor-month-select")).toContainText("All months");
    await expect(page.locator("#neighbor-role-select")).toContainText("All roles");

    await page.goto("/en/neighbors/manna", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Manna" })).toBeVisible();
    await expect(page.locator("body")).toContainText("Action Actor");
    await expect(page.locator("body")).toContainText("February 22");
    await expect(page.locator("#hadiah a[href^='/en/items/']").first()).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("memverifikasi responsif /id/neighbors (3 avatar dock di HP) dan /id/neighbors/manna tanpa gulir horizontal (360-1440px)", async ({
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
      { path: "/id/neighbors", shot: "neighbors-360.png" },
      { path: "/id/neighbors/manna", shot: "neighbor-manna-360.png" },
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

        if (route.path === "/id/neighbors/manna" && (vp.label === "360-potret" || vp.label === "768")) {
          // Di bawah 900px: avatar hero di atas nama, dan urutan tumpukan Hadiah -> Profil -> Hubungan -> Preferensi.
          const heroAvatarBox = await page.locator("section.bg-night-stars img[alt='Manna']").boundingBox();
          const h1Box = await page.locator("h1").boundingBox();
          expect(heroAvatarBox?.y ?? 9999).toBeLessThan(h1Box?.y ?? 0);

          const yHadiah = (await page.locator("#hadiah").boundingBox())?.y ?? 0;
          const yProfil = (await page.locator("#profil").boundingBox())?.y ?? 0;
          const yHubungan = (await page.locator("#hubungan").boundingBox())?.y ?? 0;
          const yPreferensi = (await page.locator("#preferensi").boundingBox())?.y ?? 0;
          expect(yHadiah).toBeLessThan(yProfil);
          expect(yProfil).toBeLessThan(yHubungan);
          expect(yHubungan).toBeLessThan(yPreferensi);
        }

        if (vp.label === "360-potret") {
          if (route.path === "/id/neighbors") {
            const visibleDockAvatars = await page
              .locator("div[role='region'][aria-label='Pilih tetangga untuk pratinjau'] button[aria-pressed]")
              .evaluateAll(
                (els) =>
                  els.filter((el) => window.getComputedStyle(el).display !== "none").length,
              );
            expect(visibleDockAvatars).toBe(3);
          }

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
