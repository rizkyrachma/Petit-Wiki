"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { GameCard } from "@/components/game/GameCard";
import { NpcAvatar } from "@/components/game/NpcAvatar";
import { PillButton } from "@/components/game/PillButton";
import {
  buildMonthGrid,
  findNextBirthdays,
  isBirthdayOnDate,
  type BirthdayDate,
  type CalendarDayCell,
} from "@/lib/calendar-utils";

export interface BirthdayNeighborEntry {
  id: string;
  name: string;
  iconUrl: string | null;
  birthday: BirthdayDate | null;
  href?: string;
}

export interface NextBirthdayCardProps {
  entries: readonly BirthdayNeighborEntry[];
  locale?: "id" | "en";
  referenceDate?: Date;
  heading?: string;
  emptyLabel?: string;
  className?: string;
}

export interface BirthdayCalendarProps {
  entries: readonly BirthdayNeighborEntry[];
  locale?: "id" | "en";
  initialYear?: number;
  initialMonth?: number;
  referenceDate?: Date;
  className?: string;
}

const MONTH_NAMES: Record<"id" | "en", readonly string[]> = {
  id: [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ],
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
};

const WEEKDAYS_MON_FIRST: Record<"id" | "en", readonly string[]> = {
  id: ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};

function subscribeDay(callback: () => void): () => void {
  const timerId = window.setInterval(callback, 60_000);
  return () => window.clearInterval(timerId);
}

function getClientDayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

function getServerDayKey(): string {
  return "";
}

function parseDayKey(key: string): Date | null {
  if (!key) return null;
  const parts = key.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function formatDateLocalized(
  day: number,
  month: number,
  locale: "id" | "en",
): string {
  const monthName = MONTH_NAMES[locale][month - 1] ?? "";
  return locale === "en" ? `${monthName} ${day}`.trim() : `${day} ${monthName}`.trim();
}

export function NextBirthdayCard({
  entries,
  locale = "id",
  referenceDate,
  heading,
  emptyLabel,
  className = "",
}: NextBirthdayCardProps) {
  const isEn = locale === "en";
  const resolvedHeading = heading ?? (isEn ? "Next birthday" : "Ulang tahun berikutnya");
  const resolvedEmpty =
    emptyLabel ?? (isEn ? "No upcoming birthdays recorded" : "Belum ada jadwal ulang tahun");
  const clientDayKey = useSyncExternalStore(
    subscribeDay,
    getClientDayKey,
    getServerDayKey,
  );
  const effectiveToday = referenceDate ?? parseDayKey(clientDayKey);

  if (!effectiveToday) {
    return (
      <GameCard
        className={`flex min-h-22 items-center justify-between gap-4 p-4 ${className}`.trim()}
      >
        <div aria-busy="true" className="flex w-full items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span
              aria-hidden="true"
              className="skeleton-cream h-12 w-12 shrink-0 rounded-pill"
            />
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-ink-secondary">{resolvedHeading}</p>
              <span
                aria-hidden="true"
                className="skeleton-cream block h-4 w-32 rounded-pill"
              />
            </div>
          </div>
          <span className="inline-flex min-h-10 items-center rounded-pill bg-cream-bg px-4 text-xs font-extrabold text-ink-secondary">
            ...
          </span>
        </div>
      </GameCard>
    );
  }

  const next = findNextBirthdays(entries, effectiveToday);
  if (!next) {
    return (
      <GameCard className={`p-4 ${className}`.trim()}>
        <p className="text-xs font-extrabold text-ink-secondary">{resolvedHeading}</p>
        <p className="mt-1 text-sm font-bold text-ink-primary">{resolvedEmpty}</p>
      </GameCard>
    );
  }

  const primary = next.entries[0];
  const combinedNames = next.entries.map((item) => item.name).join(", ");
  const dateLabel = formatDateLocalized(
    next.date.getDate(),
    next.date.getMonth() + 1,
    locale,
  );
  const countdownText =
    next.daysAway === 0
      ? isEn
        ? "Today!"
        : "Hari ini!"
      : isEn
        ? `${next.daysAway} days left`
        : `${next.daysAway} hari lagi`;

  const cardInner = (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-3.5">
        <NpcAvatar
          src={primary.iconUrl}
          name={primary.name}
          size="sm"
          selected
          decorative
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-extrabold text-ink-secondary">{resolvedHeading}</p>
          <p className="truncate text-base font-black italic text-ink-primary">
            {combinedNames}
          </p>
          <p className="text-xs font-bold text-ink-secondary">{dateLabel}</p>
        </div>
      </div>

      <span className="inline-flex min-h-10 shrink-0 items-center rounded-pill bg-yellow-primary px-4 py-1.5 text-xs font-black italic text-ink-on-yellow shadow-button tabular-nums">
        {countdownText}
      </span>
    </>
  );

  return (
    <GameCard
      href={next.entries.length === 1 ? primary.href : undefined}
      className={`flex items-center justify-between gap-3 p-4 ${className}`.trim()}
    >
      {cardInner}
    </GameCard>
  );
}

export function BirthdayCalendar({
  entries,
  locale = "id",
  initialYear,
  initialMonth,
  referenceDate,
  className = "",
}: BirthdayCalendarProps) {
  const isEn = locale === "en";
  const clientDayKey = useSyncExternalStore(
    subscribeDay,
    getClientDayKey,
    getServerDayKey,
  );
  const resolvedToday = referenceDate ?? parseDayKey(clientDayKey);

  const isClientHydrated = Boolean(resolvedToday);
  const canRenderFixedMonth = Boolean(initialYear && initialMonth);

  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedCell, setSelectedCell] = useState<{
    cell: CalendarDayCell;
    neighbors: BirthdayNeighborEntry[];
  } | null>(null);

  useEffect(() => {
    if (!selectedCell) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedCell(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedCell]);

  if (!isClientHydrated && !canRenderFixedMonth) {
    return (
      <GameCard className={`relative space-y-4 p-4 sm:p-5 ${className}`.trim()}>
        <div aria-busy="true" className="space-y-4">
          <div className="flex items-center justify-between gap-2.5">
            <span
              aria-hidden="true"
              className="skeleton-cream h-11 w-11 shrink-0 rounded-pill"
            />
            <span
              aria-hidden="true"
              className="skeleton-cream h-11 flex-1 rounded-pill"
            />
            <span
              aria-hidden="true"
              className="skeleton-cream h-11 w-11 shrink-0 rounded-pill"
            />
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {WEEKDAYS_MON_FIRST[locale].map((dayName) => (
              <div
                key={dayName}
                className="rounded-pill bg-cream-bg py-1.5 text-center text-xs font-extrabold text-ink-primary"
              >
                {dayName}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2" aria-hidden="true">
            {Array.from({ length: 35 }, (_, idx) => (
              <div
                key={idx}
                className="skeleton-cream min-h-15 rounded-badge opacity-60 sm:min-h-18"
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-bold text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block h-3.5 w-3.5 rounded-pill bg-calendar-birthday-bg shadow-cell-birthday"
              />
              <span>{isEn ? "Neighbor birthday" : "Ulang tahun tetangga"}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="inline-block h-3.5 w-3.5 rounded-pill bg-yellow-soft shadow-cell-today"
              />
              <span>{isEn ? "Today" : "Hari ini"}</span>
            </span>
            <span>
              {isEn ? "Tap a date to view names" : "Ketuk tanggal untuk melihat nama"}
            </span>
          </div>
        </div>
      </GameCard>
    );
  }

  const fallbackYear = initialYear ?? resolvedToday!.getFullYear();
  const fallbackMonth = initialMonth ?? resolvedToday!.getMonth() + 1;

  const viewDate = new Date(fallbackYear, fallbackMonth - 1 + monthOffset, 1);
  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth() + 1;
  const monthLabel = `${MONTH_NAMES[locale][viewMonth - 1]} ${viewYear}`;

  const gridToday = resolvedToday ?? new Date(1970, 0, 1);
  const cells = buildMonthGrid(viewYear, viewMonth, gridToday);

  const handleShiftMonth = (delta: number) => {
    setSelectedCell(null);
    setMonthOffset((prev) => prev + delta);
  };

  return (
    <GameCard className={`relative space-y-4 p-4 sm:p-5 ${className}`.trim()}>
      {/* Kepala bulan + tombol panah 44 px */}
      <div className="flex items-center justify-between gap-2.5">
        <button
          type="button"
          aria-label={isEn ? "Previous month" : "Bulan sebelumnya"}
          onClick={() => handleShiftMonth(-1)}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-cream-bg text-lg font-black text-ink-primary transition-transform duration-150 ease-snappy hover:bg-cream-chip active:translate-y-0.5"
        >
          <span aria-hidden="true">‹</span>
        </button>

        <div className="flex min-h-11 flex-1 items-center justify-center rounded-pill bg-cream-bg px-4">
          <h3 className="text-base font-black italic text-ink-primary sm:text-lg">
            {monthLabel}
          </h3>
        </div>

        <button
          type="button"
          aria-label={isEn ? "Next month" : "Bulan berikutnya"}
          onClick={() => handleShiftMonth(1)}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill bg-cream-bg text-lg font-black text-ink-primary transition-transform duration-150 ease-snappy hover:bg-cream-chip active:translate-y-0.5"
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>

      {/* Pil nama hari dimulai Senin */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {WEEKDAYS_MON_FIRST[locale].map((dayName) => (
          <div
            key={dayName}
            className="rounded-pill bg-cream-bg py-1.5 text-center text-xs font-extrabold text-ink-primary"
          >
            {dayName}
          </div>
        ))}
      </div>

      {/* Grid tanggal */}
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {cells.map((cell) => {
          const birthdayNeighbors = entries.filter((entry) =>
            isBirthdayOnDate(entry.birthday, cell.year, cell.month, cell.day),
          );
          const hasBirthdays = birthdayNeighbors.length > 0;
          const isSelected = selectedCell?.cell.dateKey === cell.dateKey;
          const isRealToday = Boolean(resolvedToday) && cell.isToday;

          const baseCellClass =
            "flex min-h-15 flex-col justify-between rounded-badge p-1.5 text-left transition-transform duration-150 ease-snappy sm:min-h-18 sm:p-2";

          const toneClass = !cell.inCurrentMonth
            ? "bg-cream-bg/55 text-ink-secondary opacity-50"
            : isRealToday && hasBirthdays
              ? "bg-calendar-birthday-bg text-ink-primary shadow-cell-today"
              : isRealToday
                ? "bg-yellow-soft text-ink-on-yellow shadow-cell-today"
                : hasBirthdays
                  ? "bg-calendar-birthday-bg text-ink-primary shadow-cell-birthday"
                  : "bg-cream-bg text-ink-primary";

          if (!hasBirthdays) {
            return (
              <div
                key={cell.dateKey}
                data-date-key={cell.dateKey}
                data-today={isRealToday ? "true" : undefined}
                className={`${baseCellClass} ${toneClass}`}
              >
                <span className="text-xs font-extrabold tabular-nums">
                  {cell.day}
                </span>
              </div>
            );
          }

          const neighborNames = birthdayNeighbors.map((n) => n.name).join(", ");
          const cellDateText = formatDateLocalized(cell.day, cell.month, locale);
          const cellAriaLabel = isEn
            ? `Birthdays on ${cellDateText}: ${neighborNames}`
            : `Ulang tahun pada ${cellDateText}: ${neighborNames}`;
          const visibleAvatars = birthdayNeighbors.slice(0, 2);
          const overflowCount = Math.max(0, birthdayNeighbors.length - 2);

          return (
            <button
              key={cell.dateKey}
              type="button"
              data-date-key={cell.dateKey}
              data-today={isRealToday ? "true" : undefined}
              aria-label={cellAriaLabel}
              aria-expanded={isSelected}
              onClick={() =>
                setSelectedCell(
                  isSelected
                    ? null
                    : { cell, neighbors: birthdayNeighbors },
                )
              }
              className={`${baseCellClass} ${toneClass} hover:-translate-y-0.5 active:translate-y-0.5 ${
                isSelected ? "shadow-halo" : ""
              }`}
            >
              <span className="text-xs font-black tabular-nums">
                {cell.day}
              </span>
              <div className="flex flex-wrap items-center gap-1">
                {visibleAvatars.map((npc) => (
                  <NpcAvatar
                    key={npc.id}
                    src={npc.iconUrl}
                    name={npc.name}
                    size="xs"
                    decorative
                  />
                ))}
                {overflowCount > 0 && (
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-pill bg-cream-card px-1 text-[10px] font-black text-ink-primary tabular-nums">
                    +{overflowCount}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Popover desktop (>= 600 px) saat tanggal ulang tahun dipilih */}
      {selectedCell && (
        <div
          role="dialog"
          aria-label={`${isEn ? "Birthdays" : "Ulang tahun"} ${formatDateLocalized(selectedCell.cell.day, selectedCell.cell.month, locale)}`}
          className="hidden rounded-card bg-star-white p-4 shadow-frame min-[600px]:block"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-black italic text-ink-primary">
              {isEn ? "Birthdays" : "Ulang Tahun"} ·{" "}
              {formatDateLocalized(selectedCell.cell.day, selectedCell.cell.month, locale)}
            </p>
            <button
              type="button"
              onClick={() => setSelectedCell(null)}
              className="inline-flex min-h-11 items-center rounded-pill bg-cream-bg px-3.5 text-xs font-extrabold text-ink-primary hover:bg-cream-chip"
            >
              {isEn ? "Close" : "Tutup"}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {selectedCell.neighbors.map((npc) => {
              const rowContent = (
                <>
                  <NpcAvatar
                    src={npc.iconUrl}
                    name={npc.name}
                    size="sm"
                    decorative
                  />
                  <span className="min-w-0 flex-1 truncate text-sm font-black italic text-ink-primary">
                    {npc.name}
                  </span>
                </>
              );

              return npc.href ? (
                <a
                  key={npc.id}
                  href={npc.href}
                  className="flex min-h-12 items-center gap-3 rounded-slot bg-cream-bg p-2 transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                >
                  {rowContent}
                </a>
              ) : (
                <div
                  key={npc.id}
                  className="flex min-h-12 items-center gap-3 rounded-slot bg-cream-bg p-2"
                >
                  {rowContent}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lembar bawah ponsel (< 600 px) saat tanggal ulang tahun dipilih */}
      {selectedCell && (
        <div className="fixed inset-0 z-50 flex items-end min-[600px]:hidden">
          <button
            type="button"
            aria-label={isEn ? "Close birthday list" : "Tutup daftar ulang tahun"}
            onClick={() => setSelectedCell(null)}
            className="absolute inset-0 bg-night-top/55"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${isEn ? "Birthdays" : "Ulang tahun"} ${formatDateLocalized(selectedCell.cell.day, selectedCell.cell.month, locale)}`}
            className="relative z-10 w-full rounded-t-card bg-cream-card p-5 shadow-frame"
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <p className="text-base font-black italic text-ink-primary">
                {isEn ? "Birthdays" : "Ulang Tahun"} ·{" "}
                {formatDateLocalized(selectedCell.cell.day, selectedCell.cell.month, locale)}
              </p>
              <PillButton
                variant="cream"
                onClick={() => setSelectedCell(null)}
              >
                {isEn ? "Close" : "Tutup"}
              </PillButton>
            </div>
            <div className="space-y-2">
              {selectedCell.neighbors.map((npc) => {
                const rowContent = (
                  <>
                    <NpcAvatar
                      src={npc.iconUrl}
                      name={npc.name}
                      size="sm"
                      decorative
                    />
                    <span className="min-w-0 flex-1 truncate text-sm font-black italic text-ink-primary">
                      {npc.name}
                    </span>
                  </>
                );

                return npc.href ? (
                  <a
                    key={npc.id}
                    href={npc.href}
                    className="flex min-h-12 items-center gap-3 rounded-slot bg-cream-bg p-2.5 transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                  >
                    {rowContent}
                  </a>
                ) : (
                  <div
                    key={npc.id}
                    className="flex min-h-12 items-center gap-3 rounded-slot bg-cream-bg p-2.5"
                  >
                    {rowContent}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Legenda */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs font-bold text-ink-secondary">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-3.5 w-3.5 rounded-pill bg-calendar-birthday-bg shadow-cell-birthday"
          />
          <span>{isEn ? "Neighbor birthday" : "Ulang tahun tetangga"}</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-3.5 w-3.5 rounded-pill bg-yellow-soft shadow-cell-today"
          />
          <span>{isEn ? "Today" : "Hari ini"}</span>
        </span>
        <span>
          {isEn ? "Tap a date to view names" : "Ketuk tanggal untuk melihat nama"}
        </span>
      </div>
    </GameCard>
  );
}
