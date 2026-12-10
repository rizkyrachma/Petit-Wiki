// Sumber data dari pemilik proyek (06:00 waktu server, offset UTC tetap);
// belum diverifikasi apakah jam reset bergeser saat waktu musim panas.

export interface ResetRegionConfig {
  id: "asia" | "europe" | "america";
  label: string;
  /** Offset UTC tetap wilayah dalam jam (tanpa zona waktu IANA / tanpa DST server). */
  utcOffsetHours: number;
  /** Jam reset harian dalam waktu lokal server (0-23). */
  serverResetHour: number;
  /** Menit reset harian dalam waktu lokal server (0-59). */
  serverResetMinute: number;
  /** Jam reset harian dalam UTC (0-23), dihitung dari serverResetHour dan utcOffsetHours. */
  resetUtcHour: number;
  /** Menit reset harian dalam UTC (0-59). */
  resetUtcMinute: number;
}

export function computeResetUtcHour(
  serverResetHour: number,
  utcOffsetHours: number,
): number {
  return (((serverResetHour - utcOffsetHours) % 24) + 24) % 24;
}

function defineRegion(
  id: ResetRegionConfig["id"],
  label: string,
  utcOffsetHours: number,
  serverResetHour = 6,
  serverResetMinute = 0,
): ResetRegionConfig {
  return {
    id,
    label,
    utcOffsetHours,
    serverResetHour,
    serverResetMinute,
    resetUtcHour: computeResetUtcHour(serverResetHour, utcOffsetHours),
    resetUtcMinute: serverResetMinute,
  };
}

export const RESET_REGIONS: readonly ResetRegionConfig[] = [
  defineRegion("asia", "Asia", 8, 6, 0), // 06:00 UTC+8 = 22:00 UTC
  defineRegion("europe", "Eropa", 1, 6, 0), // 06:00 UTC+1 = 05:00 UTC
  defineRegion("america", "Amerika", -5, 6, 0), // 06:00 UTC-5 = 11:00 UTC
] as const;

export const RESET_NOTICE_DURATION_MS = 60_000;

export function isResetRegionConfigured(region: ResetRegionConfig): boolean {
  return (
    Number.isFinite(region.utcOffsetHours) &&
    Number.isInteger(region.serverResetHour) &&
    region.serverResetHour >= 0 &&
    region.serverResetHour <= 23 &&
    Number.isInteger(region.serverResetMinute) &&
    region.serverResetMinute >= 0 &&
    region.serverResetMinute <= 59 &&
    Number.isInteger(region.resetUtcHour) &&
    region.resetUtcHour >= 0 &&
    region.resetUtcHour <= 23 &&
    Number.isInteger(region.resetUtcMinute) &&
    region.resetUtcMinute >= 0 &&
    region.resetUtcMinute <= 59
  );
}

export function hasUnconfiguredResetConfig(
  regions: readonly ResetRegionConfig[] = RESET_REGIONS,
): boolean {
  return (
    regions.length === 0 ||
    regions.some((region) => !isResetRegionConfigured(region))
  );
}
