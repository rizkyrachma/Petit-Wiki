import { describe, expect, it } from "vitest";
import {
  buildMonthGrid,
  daysUntilBirthday,
  findNextBirthdays,
  formatHms,
  getResetCountdownState,
  isBirthdayOnDate,
  isLeapYear,
} from "@/lib/calendar-utils";

describe("calendar-utils: perhitungan hari menuju ulang tahun", () => {
  it("mengembalikan 0 pada hari ulang tahun itu sendiri dan selisih hari di bulan yang sama", () => {
    const today = new Date(2026, 11, 10); // 10 Desember 2026
    expect(daysUntilBirthday({ day: 10, month: 12 }, today)).toBe(0);
    expect(daysUntilBirthday({ day: 15, month: 12 }, today)).toBe(5);
    expect(daysUntilBirthday({ day: 22, month: 12 }, today)).toBe(12);
  });

  it("menangani pergantian tahun dari Desember ke Januari tanpa bergantung tahun", () => {
    const dec28 = new Date(2026, 11, 28); // 28 Desember 2026
    expect(daysUntilBirthday({ day: 1, month: 1 }, dec28)).toBe(4);
    expect(daysUntilBirthday({ day: 9, month: 12 }, dec28)).toBe(346);

    const dec31Leap = new Date(2027, 11, 31); // menuju tahun kabisat 2028
    expect(daysUntilBirthday({ day: 1, month: 3 }, dec31Leap)).toBe(61); // Jan(31) + Feb(29) + 1
  });

  it("menangani 29 Februari pada tahun non-kabisat dan tahun kabisat", () => {
    expect(isLeapYear(2026)).toBe(false);
    expect(isLeapYear(2028)).toBe(true);

    // Tahun non-kabisat 2026: 29 Feb dipetakan ke 28 Feb.
    expect(daysUntilBirthday({ day: 29, month: 2 }, new Date(2026, 1, 27))).toBe(1);
    expect(daysUntilBirthday({ day: 29, month: 2 }, new Date(2026, 1, 28))).toBe(0);
    // Setelah 28 Feb 2026 lewat, jatuh pada 28 Feb 2027 (365 hari).
    expect(daysUntilBirthday({ day: 29, month: 2 }, new Date(2026, 2, 1))).toBe(364);

    // Tahun kabisat 2028: jatuh tepat pada 29 Feb 2028.
    expect(daysUntilBirthday({ day: 29, month: 2 }, new Date(2028, 1, 28))).toBe(1);
    expect(daysUntilBirthday({ day: 29, month: 2 }, new Date(2028, 1, 29))).toBe(0);

    expect(isBirthdayOnDate({ day: 29, month: 2 }, 2026, 2, 28)).toBe(true);
    expect(isBirthdayOnDate({ day: 29, month: 2 }, 2028, 2, 28)).toBe(false);
    expect(isBirthdayOnDate({ day: 29, month: 2 }, 2028, 2, 29)).toBe(true);
  });

  it("menemukan ulang tahun berikutnya termasuk beberapa tetangga di tanggal sama", () => {
    const today = new Date(2026, 11, 10);
    const list = [
      { id: "a", name: "A", birthday: { day: 8, month: 12 } },
      { id: "b", name: "B", birthday: { day: 15, month: 12 } },
      { id: "c", name: "C", birthday: { day: 15, month: 12 } },
      { id: "d", name: "D", birthday: null },
    ];

    const next = findNextBirthdays(list, today);
    expect(next).not.toBeNull();
    expect(next?.daysAway).toBe(5);
    expect(next?.entries.map((e) => e.id)).toEqual(["b", "c"]);
    expect(findNextBirthdays([{ id: "x", birthday: null }], today)).toBeNull();
  });
});

describe("calendar-utils: penyusunan grid bulan dimulai Senin", () => {
  it("menyusun Desember 2026 mulai Senin 30 Nov hingga Minggu 3 Jan (35 sel) dengan penanda hari ini", () => {
    const today = new Date(2026, 11, 10);
    const cells = buildMonthGrid(2026, 12, today);

    expect(cells).toHaveLength(35);
    expect(cells[0]).toMatchObject({
      year: 2026,
      month: 11,
      day: 30,
      inCurrentMonth: false,
      isToday: false,
    });
    expect(cells[1]).toMatchObject({
      year: 2026,
      month: 12,
      day: 1,
      inCurrentMonth: true,
    });
    expect(cells.find((c) => c.dateKey === "2026-12-10")?.isToday).toBe(true);
    expect(cells[cells.length - 1]).toMatchObject({
      year: 2027,
      month: 1,
      day: 3,
      inCurrentMonth: false,
    });

    // Pastikan hari pertama grid selalu Senin (getDay() === 1) dan terakhir Minggu (getDay() === 0).
    const firstDate = new Date(cells[0].year, cells[0].month - 1, cells[0].day);
    const lastCell = cells[cells.length - 1];
    const lastDate = new Date(lastCell.year, lastCell.month - 1, lastCell.day);
    expect(firstDate.getDay()).toBe(1);
    expect(lastDate.getDay()).toBe(0);
  });

  it("menyusun bulan 6 minggu (42 sel) ketika tanggal 1 jatuh pada hari Minggu", () => {
    // November 2026: 1 Nov 2026 adalah Minggu -> offset 6 + 30 hari = 36 -> 42 sel.
    const cells = buildMonthGrid(2026, 11, new Date(2026, 10, 1));
    expect(cells).toHaveLength(42);
    expect(cells[0]).toMatchObject({ year: 2026, month: 10, day: 26, inCurrentMonth: false });
    expect(cells[6]).toMatchObject({ year: 2026, month: 11, day: 1, inCurrentMonth: true, isToday: true });
  });
});

describe("calendar-utils: hitung mundur reset harian", () => {
  it("menghitung sisa waktu sebelum reset, status Baru saja reset, dan hari berikutnya", () => {
    // UTC+8, reset pukul 04:00 (sama dengan 20:00 UTC hari sebelumnya).
    const beforeReset = Date.UTC(2026, 11, 10, 19, 30, 0); // 03:30 UTC+8 -> 30 menit lagi
    const stateBefore = getResetCountdownState(beforeReset, 8 * 60, 4, 0, 10_000);
    expect(stateBefore.justReset).toBe(false);
    expect(formatHms(stateBefore.remainingMs).formatted).toBe("00:30:00");

    const rightAtReset = Date.UTC(2026, 11, 10, 20, 0, 5); // 04:00:05 UTC+8 -> dalam jendela 10 detik
    const stateAt = getResetCountdownState(rightAtReset, 8 * 60, 4, 0, 10_000);
    expect(stateAt.justReset).toBe(true);

    const afterNotice = Date.UTC(2026, 11, 10, 20, 0, 15); // 04:00:15 UTC+8 -> mulai hitung 23:59:45
    const stateAfter = getResetCountdownState(afterNotice, 8 * 60, 4, 0, 10_000);
    expect(stateAfter.justReset).toBe(false);
    expect(formatHms(stateAfter.remainingMs).formatted).toBe("23:59:45");
  });
});
