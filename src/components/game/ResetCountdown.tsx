"use client";

import { useSyncExternalStore } from "react";
import { GameCard } from "@/components/game/GameCard";
import {
  RESET_NOTICE_DURATION_MS,
  RESET_REGIONS,
  type ResetRegionConfig,
} from "@/config/reset";
import { formatHms, getResetCountdownState } from "@/lib/calendar-utils";

export interface ResetCountdownProps {
  locale?: "id" | "en";
  title?: string;
  regions?: readonly ResetRegionConfig[];
  noticeDurationMs?: number;
  caption?: string;
  forceJustResetRegionId?: ResetRegionConfig["id"];
  className?: string;
}

const REGION_LABELS: Record<"id" | "en", Record<ResetRegionConfig["id"], string>> = {
  id: { asia: "Asia", europe: "Eropa", america: "Amerika" },
  en: { asia: "Asia", europe: "Europe", america: "America" },
};

function subscribeSecond(callback: () => void): () => void {
  const timerId = window.setInterval(callback, 1000);
  return () => window.clearInterval(timerId);
}

function getClientSecondMs(): number {
  return Math.floor(Date.now() / 1000) * 1000;
}

function getServerSecondMs(): null {
  return null;
}

export function ResetCountdown({
  locale = "id",
  title,
  regions = RESET_REGIONS,
  noticeDurationMs = RESET_NOTICE_DURATION_MS,
  caption,
  forceJustResetRegionId,
  className = "",
}: ResetCountdownProps) {
  const isEn = locale === "en";
  const resolvedTitle = title ?? (isEn ? "Daily Server Reset" : "Reset Server Harian");
  const justResetText = isEn ? "Just reset" : "Baru saja reset";
  const nowMs = useSyncExternalStore(
    subscribeSecond,
    getClientSecondMs,
    getServerSecondMs,
  );

  const states = regions.map((region) => {
    if (forceJustResetRegionId === region.id) {
      return {
        region,
        mounted: true,
        justReset: true,
        formatted: "00:00:00",
        hours: 0,
        minutes: 0,
      };
    }

    if (nowMs === null) {
      return {
        region,
        mounted: false,
        justReset: false,
        formatted: "--:--:--",
        hours: 0,
        minutes: 0,
      };
    }

    const state = getResetCountdownState(
      nowMs,
      region.utcOffsetMinutes,
      region.resetHour,
      region.resetMinute,
      noticeDurationMs,
    );
    const hms = formatHms(state.remainingMs);
    return {
      region,
      mounted: true,
      justReset: state.justReset,
      formatted: hms.formatted,
      hours: hms.hours,
      minutes: hms.minutes,
    };
  });

  // Pengumuman pembaca layar hanya berubah saat menit berganti atau saat baru saja reset.
  const politeAnnouncement =
    nowMs === null && !forceJustResetRegionId
      ? ""
      : states
          .map((item) => {
            const label = REGION_LABELS[locale][item.region.id] ?? item.region.label;
            return item.justReset
              ? `${label}: ${justResetText}.`
              : isEn
                ? `${label}: ${item.hours} hours ${item.minutes} minutes remaining.`
                : `${label}: ${item.hours} jam ${item.minutes} menit lagi.`;
          })
          .join(" ");

  const hasPlaceholderConfig = regions.some((r) => r.isPlaceholder);
  const resolvedCaption =
    caption ??
    (hasPlaceholderConfig
      ? isEn
        ? "Countdown updates automatically. Configured reset times are placeholders and should be verified from the game."
        : "Hitung mundur berjalan otomatis. Jam reset pada konfigurasi masih berupa placeholder dan perlu diisi dari game."
      : isEn
        ? "Countdown updates automatically for each server region."
        : "Hitung mundur berjalan otomatis mengikuti jadwal reset harian tiap wilayah.");

  return (
    <GameCard className={`space-y-4 p-5 ${className}`.trim()}>
      <div className="rounded-pill bg-cream-bg px-4 py-2 text-center">
        <h3 className="text-base font-black italic text-ink-primary">
          {resolvedTitle}
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {states.map(({ region, mounted, justReset, formatted }) => (
          <div
            key={region.id}
            className="flex min-h-18 flex-col items-center justify-center gap-1 rounded-slot bg-star-white px-3 py-3 text-center shadow-card-press"
          >
            <span className="text-xs font-extrabold text-ink-secondary">
              {REGION_LABELS[locale][region.id] ?? region.label}
            </span>
            {justReset ? (
              <span className="text-sm font-black italic text-teal">
                {justResetText}
              </span>
            ) : (
              <span
                aria-hidden={!mounted}
                className="font-mono text-lg font-black tracking-tight text-ink-primary tabular-nums"
              >
                {formatted}
              </span>
            )}
          </div>
        ))}
      </div>

      <p className="text-xs font-bold leading-relaxed text-ink-secondary">
        {resolvedCaption}
      </p>

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {politeAnnouncement}
      </div>
    </GameCard>
  );
}
