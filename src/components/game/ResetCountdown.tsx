"use client";

import { useSyncExternalStore } from "react";
import { GameCard } from "@/components/game/GameCard";
import {
  hasUnconfiguredResetConfig,
  RESET_NOTICE_DURATION_MS,
  RESET_REGIONS,
  type ResetRegionConfig,
} from "@/config/reset";
import {
  formatHms,
  formatLocalResetTime,
  getResetCountdownState,
} from "@/lib/calendar-utils";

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

function subscribeNoop(): () => void {
  return () => {};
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
  const isUnconfigured = hasUnconfiguredResetConfig(regions);
  const resolvedTitle =
    title ?? (isEn ? "Daily Server Reset" : "Reset Server Harian");
  const justResetText = isEn ? "Just reset" : "Baru saja reset";
  const unconfiguredLabel = isEn ? "Not configured" : "Belum dikonfigurasi";

  const nowMs = useSyncExternalStore(
    isUnconfigured ? subscribeNoop : subscribeSecond,
    isUnconfigured ? getServerSecondMs : getClientSecondMs,
    getServerSecondMs,
  );

  if (isUnconfigured) {
    const unconfiguredCaption =
      caption ??
      (isEn
        ? "Daily server reset times have not been configured yet."
        : "Jam reset server harian belum dikonfigurasi.");

    return (
      <GameCard className={`p-5 ${className}`.trim()}>
        <div data-reset-state="unconfigured" className="space-y-4">
          <div className="rounded-pill bg-cream-bg px-4 py-2 text-center">
            <h3 className="text-base font-black italic text-ink-primary">
              {resolvedTitle}
            </h3>
          </div>

          <div className="flex min-h-24 items-center justify-center rounded-slot bg-cream-bg px-4 py-4 text-center">
            <p className="text-sm font-black italic text-ink-secondary">
              {unconfiguredLabel}
            </p>
          </div>

          <p className="text-xs font-bold leading-relaxed text-ink-secondary">
            {unconfiguredCaption}
          </p>
        </div>
      </GameCard>
    );
  }

  const isMounted = nowMs !== null;

  const states = regions.map((region) => {
    if (!isMounted) {
      return {
        region,
        justReset: false,
        formatted: "",
        localResetLabel: "",
        hours: 0,
        minutes: 0,
      };
    }

    const state = getResetCountdownState(
      nowMs,
      region.resetUtcHour,
      region.resetUtcMinute,
      noticeDurationMs,
    );
    const localResetLabel = formatLocalResetTime(
      new Date(state.nextResetUtcMs),
      locale,
    );

    if (forceJustResetRegionId === region.id || state.justReset) {
      return {
        region,
        justReset: true,
        formatted: "00:00:00",
        localResetLabel,
        hours: 0,
        minutes: 0,
      };
    }

    const hms = formatHms(state.remainingMs);
    return {
      region,
      justReset: false,
      formatted: hms.formatted,
      localResetLabel,
      hours: hms.hours,
      minutes: hms.minutes,
    };
  });

  // Pengumuman pembaca layar hanya berubah saat menit berganti atau saat baru saja reset.
  const politeAnnouncement = !isMounted
    ? ""
    : states
        .map((item) => {
          const label =
            REGION_LABELS[locale][item.region.id] ?? item.region.label;
          return item.justReset
            ? `${label}: ${justResetText}.`
            : isEn
              ? `${label}: ${item.hours} hours ${item.minutes} minutes remaining.`
              : `${label}: ${item.hours} jam ${item.minutes} menit lagi.`;
        })
        .join(" ");

  const resolvedCaption =
    caption ??
    (isEn
      ? "Countdown runs live in your browser timezone. Server reset follows fixed UTC offsets."
      : "Hitung mundur berjalan otomatis sesuai zona waktu perangkatmu. Reset server mengikuti offset UTC tetap.");

  return (
    <GameCard className={`p-5 ${className}`.trim()}>
      <div
        data-reset-state={isMounted ? "active" : "loading"}
        aria-busy={!isMounted || undefined}
        className="space-y-4"
      >
        <div className="rounded-pill bg-cream-bg px-4 py-2 text-center">
          <h3 className="text-base font-black italic text-ink-primary">
            {resolvedTitle}
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {states.map(({ region, justReset, formatted, localResetLabel }) => (
            <div
              key={region.id}
              data-reset-region={region.id}
              className="flex min-h-24 flex-col items-center justify-center gap-1 rounded-slot bg-star-white px-3 py-3 text-center shadow-card-press"
            >
              <span className="text-xs font-extrabold text-ink-secondary">
                {REGION_LABELS[locale][region.id] ?? region.label}
              </span>

              {!isMounted ? (
                <>
                  <span
                    aria-hidden="true"
                    className="skeleton-cream h-7 w-22 rounded-pill"
                  />
                  <span
                    aria-hidden="true"
                    className="skeleton-cream h-4 w-24 rounded-pill"
                  />
                </>
              ) : (
                <>
                  {justReset ? (
                    <span className="flex min-h-7 items-center text-sm font-black italic text-teal">
                      {justResetText}
                    </span>
                  ) : (
                    <span className="flex min-h-7 items-center font-mono text-lg font-black tracking-tight text-ink-primary tabular-nums">
                      {formatted}
                    </span>
                  )}
                  <span className="text-[11px] font-bold text-ink-secondary tabular-nums">
                    Reset {localResetLabel}
                  </span>
                </>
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
      </div>
    </GameCard>
  );
}
