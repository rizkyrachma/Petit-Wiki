/**
 * Format ulang tahun nyata dari data/neighbor.json (`birthday.value`).
 * Bulan 1-12, tanggal 1-31, tidak bergantung pada tahun.
 */
export interface BirthdayDate {
  day: number;
  month: number;
}

export interface CalendarDayCell {
  year: number;
  /** Bulan 1-12 */
  month: number;
  day: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  /** Kunci tanggal unik (YYYY-MM-DD) */
  dateKey: string;
}

const MS_PER_DAY = 86_400_000;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Mengembalikan tanggal ulang tahun pada tahun tertentu dalam zona waktu lokal perangkat.
 * Pada tahun non-kabisat, ulang tahun 29 Februari dipetakan ke 28 Februari agar tetap terhitung tiap tahun.
 */
export function resolveBirthdayInYear(
  birthday: BirthdayDate,
  year: number,
): Date {
  const safeDay =
    birthday.month === 2 && birthday.day === 29 && !isLeapYear(year)
      ? 28
      : birthday.day;
  return new Date(year, birthday.month - 1, safeDay);
}

/**
 * Menghitung jumlah hari dari hari ini (zona waktu lokal perangkat pengunjung) menuju ulang tahun berikutnya.
 * Mengembalikan 0 bila hari ini adalah hari ulang tahun, serta menangani pergantian tahun dan 29 Februari.
 */
export function daysUntilBirthday(
  birthday: BirthdayDate,
  now: Date = new Date(),
): number {
  const todayUtcNoon = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    12,
  );

  const thisYear = now.getFullYear();
  let candidate = resolveBirthdayInYear(birthday, thisYear);
  let candidateUtcNoon = Date.UTC(
    candidate.getFullYear(),
    candidate.getMonth(),
    candidate.getDate(),
    12,
  );

  if (candidateUtcNoon < todayUtcNoon) {
    candidate = resolveBirthdayInYear(birthday, thisYear + 1);
    candidateUtcNoon = Date.UTC(
      candidate.getFullYear(),
      candidate.getMonth(),
      candidate.getDate(),
      12,
    );
  }

  return Math.round((candidateUtcNoon - todayUtcNoon) / MS_PER_DAY);
}

/**
 * Menemukan ulang tahun terdekat (bisa lebih dari satu tetangga pada hari yang sama).
 */
export function findNextBirthdays<
  T extends { birthday: BirthdayDate | null | undefined },
>(
  entries: readonly T[],
  now: Date = new Date(),
): { daysAway: number; date: Date; entries: T[] } | null {
  let minDays = Number.POSITIVE_INFINITY;
  let closestDate: Date | null = null;
  let matched: T[] = [];

  for (const entry of entries) {
    if (!entry.birthday) continue;
    const days = daysUntilBirthday(entry.birthday, now);
    if (days < minDays) {
      minDays = days;
      const targetYear =
        days === 0 ||
        resolveBirthdayInYear(entry.birthday, now.getFullYear()).getTime() >=
          new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
          ? now.getFullYear()
          : now.getFullYear() + 1;
      closestDate = resolveBirthdayInYear(entry.birthday, targetYear);
      matched = [entry];
    } else if (days === minDays) {
      matched.push(entry);
    }
  }

  if (!closestDate || matched.length === 0) return null;
  return { daysAway: minDays, date: closestDate, entries: matched };
}

/**
 * Mencocokkan apakah suatu sel tanggal pada tahun tertentu adalah hari ulang tahun entri.
 * Menangani 29 Februari pada tahun non-kabisat (tampil pada 28 Februari).
 */
export function isBirthdayOnDate(
  birthday: BirthdayDate | null | undefined,
  year: number,
  month: number,
  day: number,
): boolean {
  if (!birthday) return false;
  if (birthday.month === month && birthday.day === day) return true;
  if (
    birthday.month === 2 &&
    birthday.day === 29 &&
    !isLeapYear(year) &&
    month === 2 &&
    day === 28
  ) {
    return true;
  }
  return false;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Menyusun grid bulan dengan awal minggu hari Senin (0 = Senin ... 6 = Minggu).
 * Menghasilkan kelipatan 7 sel (35 atau 42 sel) mencakup sisa minggu bulan sebelumnya dan berikutnya.
 * @param year Tahun penuh (mis. 2026)
 * @param month Bulan 1-12 (1 = Januari, 12 = Desember)
 * @param today Tanggal hari ini (zona waktu lokal perangkat)
 */
export function buildMonthGrid(
  year: number,
  month: number,
  today: Date = new Date(),
): CalendarDayCell[] {
  const firstOfMonth = new Date(year, month - 1, 1);
  const daysInMonth = new Date(year, month, 0).getDate();

  // Konversi getDay() (0=Min..6=Sab) ke indeks mulai Senin (0=Sen..6=Min).
  const startOffset = (firstOfMonth.getDay() + 6) % 7;
  const totalNeeded = startOffset + daysInMonth;
  const totalCells = Math.ceil(totalNeeded / 7) * 7;

  const todayY = today.getFullYear();
  const todayM = today.getMonth() + 1;
  const todayD = today.getDate();

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, month - 1, 1 - startOffset + i);
    const cy = cellDate.getFullYear();
    const cm = cellDate.getMonth() + 1;
    const cd = cellDate.getDate();
    cells.push({
      year: cy,
      month: cm,
      day: cd,
      inCurrentMonth: cy === year && cm === month,
      isToday: cy === todayY && cm === todayM && cd === todayD,
      dateKey: `${cy}-${pad2(cm)}-${pad2(cd)}`,
    });
  }

  return cells;
}

/**
 * Menghitung sisa milidetik menuju reset harian berikutnya murni dalam UTC.
 * Sisa waktu selalu berada dalam rentang (0, 24 jam] saat tidak dalam jendela pemberitahuan reset.
 * Saat tepat atau sesaat setelah reset (dalam noticeWindowMs), justReset bernilai true.
 */
export function getResetCountdownState(
  nowMs: number,
  resetUtcHour: number,
  resetUtcMinute: number,
  noticeWindowMs: number,
): { remainingMs: number; justReset: boolean; nextResetUtcMs: number } {
  const nowDate = new Date(nowMs);
  const resetTodayUtcMs = Date.UTC(
    nowDate.getUTCFullYear(),
    nowDate.getUTCMonth(),
    nowDate.getUTCDate(),
    resetUtcHour,
    resetUtcMinute,
    0,
    0,
  );

  const elapsed =
    (((nowMs - resetTodayUtcMs) % MS_PER_DAY) + MS_PER_DAY) % MS_PER_DAY;

  if (noticeWindowMs > 0 && elapsed < noticeWindowMs) {
    return {
      remainingMs: 0,
      justReset: true,
      nextResetUtcMs: nowMs - elapsed + MS_PER_DAY,
    };
  }

  const remainingMs = elapsed === 0 ? MS_PER_DAY : MS_PER_DAY - elapsed;
  return {
    remainingMs,
    justReset: false,
    nextResetUtcMs: nowMs + remainingMs,
  };
}

/**
 * Memformat instan reset berikutnya dalam zona waktu perangkat pengunjung memakai format 24 jam (h23).
 */
export function formatLocalResetTime(
  nextResetDate: Date,
  locale: "id" | "en" = "id",
  timeZone?: string,
): string {
  const formatted = new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
    ...(timeZone ? { timeZone } : {}),
  }).format(nextResetDate);

  // Samakan pemisah jam menjadi tanda titik dua (mis. 05.00 WIB -> 05:00 WIB) agar seragam.
  return formatted.replace(/(\d{2})\.(\d{2})/, "$1:$2");
}

export function formatHms(remainingMs: number): {
  hours: number;
  minutes: number;
  seconds: number;
  formatted: string;
} {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return {
    hours,
    minutes,
    seconds,
    formatted: `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`,
  };
}
