import { spawnSync } from "node:child_process";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  computeResetUtcHour,
  hasUnconfiguredResetConfig,
  isResetRegionConfigured,
  RESET_NOTICE_DURATION_MS,
  RESET_REGIONS,
} from "@/config/reset";
import {
  formatHms,
  formatLocalResetTime,
  getResetCountdownState,
} from "@/lib/calendar-utils";

const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;

afterEach(() => {
  vi.useRealTimers();
});

describe("konfigurasi ResetCountdown dan pagar prebuild", () => {
  it("menghitung jam reset UTC dari 06:00 waktu server dan menandai semua wilayah aktif", () => {
    expect(computeResetUtcHour(6, 8)).toBe(22);
    expect(computeResetUtcHour(6, 1)).toBe(5);
    expect(computeResetUtcHour(6, -5)).toBe(11);

    expect(RESET_REGIONS.map((r) => [r.id, r.resetUtcHour])).toEqual([
      ["asia", 22],
      ["europe", 5],
      ["america", 11],
    ]);
    expect(RESET_NOTICE_DURATION_MS).toBe(60_000);
    expect(hasUnconfiguredResetConfig(RESET_REGIONS)).toBe(false);
    expect(hasUnconfiguredResetConfig([])).toBe(true);
    for (const region of RESET_REGIONS) {
      expect(isResetRegionConfigured(region)).toBe(true);
    }
  });

  it("skrip check-reset-config lulus exit 0 di lokal maupun produksi setelah TODO dihapus", () => {
    const scriptPath = path.join(
      process.cwd(),
      "scripts",
      "check-reset-config.mjs",
    );

    const localEnv = { ...process.env };
    delete localEnv.VERCEL_ENV;
    delete localEnv.REQUIRE_RESET_CONFIG;
    const localRun = spawnSync(process.execPath, [scriptPath], {
      env: localEnv,
      encoding: "utf8",
    });
    expect(localRun.status).toBe(0);
    expect(localRun.stderr).toBe("");

    const prodRun = spawnSync(process.execPath, [scriptPath], {
      env: { ...localEnv, VERCEL_ENV: "production", REQUIRE_RESET_CONFIG: "1" },
      encoding: "utf8",
    });
    expect(prodRun.status).toBe(0);
    expect(prodRun.stderr).toBe("");
  });

  it("memenuhi seluruh vektor uji UTC dengan waktu sistem palsu", () => {
    vi.useFakeTimers();

    const [asia, europe, america] = RESET_REGIONS;

    // 1. 2026-12-10T12:00:00Z -> Asia 10:00:00, Eropa 17:00:00, Amerika 23:00:00
    vi.setSystemTime(new Date("2026-12-10T12:00:00Z"));
    const now1 = Date.now();
    expect(
      formatHms(
        getResetCountdownState(
          now1,
          asia.resetUtcHour,
          asia.resetUtcMinute,
          RESET_NOTICE_DURATION_MS,
        ).remainingMs,
      ).formatted,
    ).toBe("10:00:00");
    expect(
      formatHms(
        getResetCountdownState(
          now1,
          europe.resetUtcHour,
          europe.resetUtcMinute,
          RESET_NOTICE_DURATION_MS,
        ).remainingMs,
      ).formatted,
    ).toBe("17:00:00");
    expect(
      formatHms(
        getResetCountdownState(
          now1,
          america.resetUtcHour,
          america.resetUtcMinute,
          RESET_NOTICE_DURATION_MS,
        ).remainingMs,
      ).formatted,
    ).toBe("23:00:00");

    // 2. Tepat pada 22:00:00Z -> Asia 'Baru saja reset'; Eropa & Amerika tidak terpengaruh
    vi.setSystemTime(new Date("2026-12-10T22:00:00Z"));
    const now2 = Date.now();
    const asiaAtReset = getResetCountdownState(
      now2,
      asia.resetUtcHour,
      asia.resetUtcMinute,
      RESET_NOTICE_DURATION_MS,
    );
    const europeAtReset = getResetCountdownState(
      now2,
      europe.resetUtcHour,
      europe.resetUtcMinute,
      RESET_NOTICE_DURATION_MS,
    );
    const americaAtReset = getResetCountdownState(
      now2,
      america.resetUtcHour,
      america.resetUtcMinute,
      RESET_NOTICE_DURATION_MS,
    );
    expect(asiaAtReset.justReset).toBe(true);
    expect(europeAtReset.justReset).toBe(false);
    expect(formatHms(europeAtReset.remainingMs).formatted).toBe("07:00:00");
    expect(americaAtReset.justReset).toBe(false);
    expect(formatHms(americaAtReset.remainingMs).formatted).toBe("13:00:00");

    // Setelah jendela 1 menit (22:01:00Z), Asia kembali menghitung mundur (~23:59:00)
    vi.setSystemTime(new Date("2026-12-10T22:01:00Z"));
    const asiaAfterMinute = getResetCountdownState(
      Date.now(),
      asia.resetUtcHour,
      asia.resetUtcMinute,
      RESET_NOTICE_DURATION_MS,
    );
    expect(asiaAfterMinute.justReset).toBe(false);
    expect(formatHms(asiaAfterMinute.remainingMs).formatted).toBe("23:59:00");

    // 3. Pergantian tahun dan 29 Februari 2028 menghasilkan nilai yang sama pada pukul 12:00:00Z
    for (const iso of ["2026-12-31T12:00:00Z", "2028-02-29T12:00:00Z"]) {
      vi.setSystemTime(new Date(iso));
      const ts = Date.now();
      expect(
        formatHms(
          getResetCountdownState(ts, asia.resetUtcHour, 0, RESET_NOTICE_DURATION_MS)
            .remainingMs,
        ).formatted,
      ).toBe("10:00:00");
      expect(
        formatHms(
          getResetCountdownState(ts, europe.resetUtcHour, 0, RESET_NOTICE_DURATION_MS)
            .remainingMs,
        ).formatted,
      ).toBe("17:00:00");
      expect(
        formatHms(
          getResetCountdownState(ts, america.resetUtcHour, 0, RESET_NOTICE_DURATION_MS)
            .remainingMs,
        ).formatted,
      ).toBe("23:00:00");
    }

    // 4. Selisih antar-wilayah selalu 7 jam (Asia -> Eropa) dan 6 jam (Eropa -> Amerika) setiap saat
    for (const iso of [
      "2026-01-01T00:15:00Z",
      "2026-07-15T06:30:00Z",
      "2026-12-31T23:45:00Z",
      "2028-02-29T18:20:00Z",
    ]) {
      const ts = Date.parse(iso);
      const a = getResetCountdownState(ts, asia.resetUtcHour, 0, 0).remainingMs;
      const e = getResetCountdownState(ts, europe.resetUtcHour, 0, 0).remainingMs;
      const u = getResetCountdownState(ts, america.resetUtcHour, 0, 0).remainingMs;

      expect(a).toBeGreaterThan(0);
      expect(a).toBeLessThanOrEqual(MS_PER_DAY);
      expect((e - a + MS_PER_DAY) % MS_PER_DAY).toBe(7 * MS_PER_HOUR);
      expect((u - e + MS_PER_DAY) % MS_PER_DAY).toBe(6 * MS_PER_HOUR);
    }
  });

  it("memformat instan reset berikutnya dalam 24 jam (h23) dan menangani DST pada zona waktu pengunjung", () => {
    const [asia] = RESET_REGIONS;

    const winterState = getResetCountdownState(
      Date.parse("2026-12-10T12:00:00Z"),
      asia.resetUtcHour,
      asia.resetUtcMinute,
      RESET_NOTICE_DURATION_MS,
    );
    const summerState = getResetCountdownState(
      Date.parse("2026-07-10T12:00:00Z"),
      asia.resetUtcHour,
      asia.resetUtcMinute,
      RESET_NOTICE_DURATION_MS,
    );

    // Asia/Jakarta (UTC+7, tanpa DST): 22:00 UTC = 05:00 baik musim dingin maupun musim panas.
    const jktWinterId = formatLocalResetTime(
      new Date(winterState.nextResetUtcMs),
      "id",
      "Asia/Jakarta",
    );
    const jktSummerId = formatLocalResetTime(
      new Date(summerState.nextResetUtcMs),
      "id",
      "Asia/Jakarta",
    );
    const jktWinterEn = formatLocalResetTime(
      new Date(winterState.nextResetUtcMs),
      "en",
      "Asia/Jakarta",
    );
    expect(jktWinterId).toMatch(/^05:00\s+\S+/);
    expect(jktSummerId).toMatch(/^05:00\s+\S+/);
    expect(jktWinterEn).toMatch(/^05:00\s+\S+/);

    // Europe/Berlin (CET UTC+1 musim dingin -> 23:00; CEST UTC+2 musim panas -> 00:00 dengan h23).
    const berlinWinterId = formatLocalResetTime(
      new Date(winterState.nextResetUtcMs),
      "id",
      "Europe/Berlin",
    );
    const berlinSummerId = formatLocalResetTime(
      new Date(summerState.nextResetUtcMs),
      "id",
      "Europe/Berlin",
    );
    const berlinSummerEn = formatLocalResetTime(
      new Date(summerState.nextResetUtcMs),
      "en",
      "Europe/Berlin",
    );
    expect(berlinWinterId).toMatch(/^23:00\s+\S+/);
    expect(berlinSummerId).toMatch(/^00:00\s+\S+/);
    expect(berlinSummerEn).toMatch(/^00:00\s+\S+/);
  });
});
