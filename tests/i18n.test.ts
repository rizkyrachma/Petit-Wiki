import { describe, expect, it } from "vitest";
import {
  formatBirthday,
  getHomeMessages,
  isSupportedLocale,
  localeToDataLang,
  SUPPORTED_LOCALES,
} from "@/lib/i18n";

describe("i18n dan pesan Beranda", () => {
  it("memvalidasi locale id dan en serta menolak locale tidak didukung", () => {
    expect(SUPPORTED_LOCALES).toEqual(["id", "en"]);
    expect(isSupportedLocale("id")).toBe(true);
    expect(isSupportedLocale("en")).toBe(true);
    expect(isSupportedLocale("jp")).toBe(false);
    expect(isSupportedLocale("")).toBe(false);

    expect(localeToDataLang("id")).toBe("ind");
    expect(localeToDataLang("en")).toBe("eng");
  });

  it("memformat ulang tahun sesuai locale dan mengembalikan label cadangan saat kosong", () => {
    expect(formatBirthday({ day: 22, month: 2 }, "id")).toBe("22 Februari");
    expect(formatBirthday({ day: 22, month: 2 }, "en")).toBe("February 22");
    expect(formatBirthday(null, "id")).toBe("Belum tercatat");
    expect(formatBirthday(undefined, "en")).toBe("Not recorded");
    expect(formatBirthday({ day: 1, month: 99 }, "id")).toBe("Belum tercatat");
  });

  it("menyediakan teks Beranda bebas em dash untuk kedua locale", () => {
    for (const locale of SUPPORTED_LOCALES) {
      const serialized = JSON.stringify(getHomeMessages(locale));
      expect(serialized).not.toContain("—");
    }
  });
});
