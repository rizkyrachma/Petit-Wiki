export interface ResetRegionConfig {
  id: "asia" | "europe" | "america";
  label: string;
  /**
   * TODO: Isi offset UTC wilayah ini langsung dari pengumuman atau pengaturan jam reset di dalam game.
   * Nilai sementara di bawah ini hanya placeholder agar komponen dapat berjalan.
   */
  utcOffsetMinutes: number;
  /**
   * TODO: Isi jam reset harian resmi di dalam game (format 24 jam, 0-23).
   */
  resetHour: number;
  /**
   * TODO: Isi menit reset harian resmi di dalam game (0-59).
   */
  resetMinute: number;
  /**
   * Penanda bahwa konfigurasi wilayah masih placeholder dan belum diverifikasi dari game.
   */
  isPlaceholder: boolean;
}

export const RESET_REGIONS: readonly ResetRegionConfig[] = [
  {
    id: "asia",
    label: "Asia",
    utcOffsetMinutes: 8 * 60, // TODO: verifikasi zona waktu server Asia dari game
    resetHour: 4, // TODO: verifikasi jam reset server Asia dari game
    resetMinute: 0, // TODO: verifikasi menit reset server Asia dari game
    isPlaceholder: true,
  },
  {
    id: "europe",
    label: "Eropa",
    utcOffsetMinutes: 1 * 60, // TODO: verifikasi zona waktu server Eropa dari game
    resetHour: 4, // TODO: verifikasi jam reset server Eropa dari game
    resetMinute: 0, // TODO: verifikasi menit reset server Eropa dari game
    isPlaceholder: true,
  },
  {
    id: "america",
    label: "Amerika",
    utcOffsetMinutes: -5 * 60, // TODO: verifikasi zona waktu server Amerika dari game
    resetHour: 4, // TODO: verifikasi jam reset server Amerika dari game
    resetMinute: 0, // TODO: verifikasi menit reset server Amerika dari game
    isPlaceholder: true,
  },
] as const;

export const RESET_NOTICE_DURATION_MS = 10_000;
