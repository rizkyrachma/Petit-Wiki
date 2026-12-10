"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Badge,
  GameCard,
  ItemIcon,
  NpcAvatar,
  PillButton,
} from "@/components/game";
import type { CalendarMessages, Locale } from "@/lib/i18n";

export type CalendarTabKey = "market" | "calendar";
export type MarketModeKey = "greenmarket" | "glenn";
export type SeasonKey = "spring" | "summer" | "autumn" | "winter";

const CALENDAR_TABS: readonly CalendarTabKey[] = ["market", "calendar"];
const STOCK_PAGE_SIZE = 24;

export interface MarketCropDto {
  name: string;
  iconUrl: string | null;
  href?: string;
}

export interface MarketGroupDto {
  crops: readonly MarketCropDto[];
  value: number;
}

export interface MarketWindowDto {
  id: string;
  startIso: string;
  endIso: string;
  startMs: number;
  endMs: number;
  periodLabel: string;
  groups: readonly MarketGroupDto[];
  flatSummary: string;
}

export interface GlennsGoodsItemDto {
  id: string;
  name: string;
  iconUrl: string | null;
  buyPrice: number;
  category: string;
  href: string;
}

export interface GlennsGoodsDto {
  keeper: { name: string; iconUrl: string | null; href: string } | null;
  currency: { name: string; iconUrl: string | null; href: string } | null;
  items: readonly GlennsGoodsItemDto[];
}

export interface SeasonWindowDto {
  id: string;
  seasonKey: SeasonKey;
  seasonLabel: string;
  fromLabel: string;
  toLabel: string;
}

export interface BirthdayMonthDto {
  month: number;
  monthName: string;
  neighbors: readonly {
    id: string;
    slug: string;
    name: string;
    shortDate: string;
    iconUrl: string | null;
  }[];
}

export interface SeasonalCreatureGroupDto {
  seasonKey: SeasonKey;
  seasonLabel: string;
  creatures: readonly {
    id: string;
    name: string;
    iconUrl: string | null;
    href: string;
  }[];
}

export interface CalendarExplorerProps {
  locale: Locale;
  marketWindows: readonly MarketWindowDto[];
  glennsGoods: GlennsGoodsDto;
  seasons: readonly SeasonWindowDto[];
  birthdayMonths: readonly BirthdayMonthDto[];
  totalBirthdays: number;
  seasonalCreatures: readonly SeasonalCreatureGroupDto[];
  totalSeasonalCreatures: number;
  messages: CalendarMessages;
}

function subscribeMinute(callback: () => void): () => void {
  const intervalId = window.setInterval(callback, 60_000);
  return () => window.clearInterval(intervalId);
}

function getClientMinuteMs(): number {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

function getServerMinuteMs(): number {
  return 0;
}

function parseParams(params: URLSearchParams): {
  tab: CalendarTabKey;
  mode: MarketModeKey;
  q: string;
} {
  const tab: CalendarTabKey =
    params.get("tab") === "calendar" ? "calendar" : "market";
  const mode: MarketModeKey =
    params.get("mode") === "glenn" ? "glenn" : "greenmarket";
  return { tab, mode, q: params.get("q") ?? "" };
}

function buildUrl(
  pathname: string,
  state: { tab: CalendarTabKey; mode: MarketModeKey; q: string },
): string {
  const params = new URLSearchParams();
  if (state.tab !== "market") params.set("tab", state.tab);
  if (state.tab === "market" && state.mode !== "greenmarket") {
    params.set("mode", state.mode);
  }
  if (state.q.trim().length > 0) params.set("q", state.q);
  const qs = params.toString();
  return qs.length > 0 ? `${pathname}?${qs}` : pathname;
}

function formatCountdown(
  remainingMs: number,
  messages: CalendarMessages["market"],
): string {
  const totalMinutes = Math.max(1, Math.floor(remainingMs / 60_000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days} ${messages.dayShort} ${hours} ${messages.hourShort}`;
  }
  return `${hours} ${messages.hourShort} ${minutes} ${messages.minuteShort}`;
}

function SelectChevron() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={14}
      height={14}
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-secondary"
    >
      <path
        d="M4 6l4 4 4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const SEASON_TINT: Record<SeasonKey, string> = {
  spring: "bg-block-sage",
  summer: "bg-block-honey",
  autumn: "bg-cream-chip",
  winter: "bg-block-blue",
};

export function CalendarExplorer({
  locale,
  marketWindows,
  glennsGoods,
  seasons,
  birthdayMonths,
  totalBirthdays,
  seasonalCreatures,
  totalSeasonalCreatures,
  messages,
}: CalendarExplorerProps) {
  const pathname = usePathname() ?? `/${locale}/calendar`;
  const searchParams = useSearchParams();
  const state = parseParams(new URLSearchParams(searchParams.toString()));

  const nowMs = useSyncExternalStore(
    subscribeMinute,
    getClientMinuteMs,
    getServerMinuteMs,
  );

  const [selectedWindowId, setSelectedWindowId] = useState<string | null>(null);
  const [stockPage, setStockPage] = useState(1);
  const [tableQuery, setTableQuery] = useState("");

  const updateParams = (
    updates: Partial<{ tab: CalendarTabKey; mode: MarketModeKey; q: string }>,
  ) => {
    const live = parseParams(new URLSearchParams(window.location.search));
    const next = { ...live, ...updates };
    window.history.replaceState(null, "", buildUrl(pathname, next));
  };

  const activeNowWindow =
    nowMs > 0
      ? (marketWindows.find((w) => w.startMs <= nowMs && nowMs <= w.endMs) ??
        marketWindows[0])
      : marketWindows[0];

  const displayedWindow =
    (selectedWindowId
      ? marketWindows.find((w) => w.id === selectedWindowId)
      : null) ?? activeNowWindow;

  const isCurrentActiveWindow =
    nowMs > 0 &&
    displayedWindow !== undefined &&
    displayedWindow.startMs <= nowMs &&
    nowMs <= displayedWindow.endMs;

  const remainingMs =
    isCurrentActiveWindow && displayedWindow
      ? Math.max(0, displayedWindow.endMs - nowMs)
      : 0;

  const marketSearch = state.q.trim().toLowerCase();

  const visibleCrops = (() => {
    if (!displayedWindow) return [];
    const items: { crop: MarketCropDto; value: number; key: string }[] = [];
    displayedWindow.groups.forEach((group, groupIdx) => {
      group.crops.forEach((crop, cropIdx) => {
        if (
          marketSearch.length === 0 ||
          crop.name.toLowerCase().includes(marketSearch)
        ) {
          items.push({
            crop,
            value: group.value,
            key: `${displayedWindow.id}-${groupIdx}-${cropIdx}-${crop.name}`,
          });
        }
      });
    });
    return items;
  })();

  const allWindowCropNames = displayedWindow
    ? [
        ...new Set(
          displayedWindow.groups.flatMap((g) => g.crops.map((c) => c.name)),
        ),
      ]
    : [];

  const filteredStock = glennsGoods.items.filter((item) => {
    if (marketSearch.length === 0) return true;
    return (
      item.name.toLowerCase().includes(marketSearch) ||
      item.category.toLowerCase().includes(marketSearch)
    );
  });

  const totalStockPages = Math.max(
    1,
    Math.ceil(filteredStock.length / STOCK_PAGE_SIZE),
  );
  const effectiveStockPage = Math.min(stockPage, totalStockPages);
  const stockSlice = filteredStock.slice(
    (effectiveStockPage - 1) * STOCK_PAGE_SIZE,
    effectiveStockPage * STOCK_PAGE_SIZE,
  );

  const normalizedTableQuery = tableQuery.trim().toLowerCase();
  const filteredCalendarMarket = marketWindows.filter((win) => {
    if (normalizedTableQuery.length === 0) return true;
    return (
      win.flatSummary.toLowerCase().includes(normalizedTableQuery) ||
      win.periodLabel.toLowerCase().includes(normalizedTableQuery)
    );
  });

  const tabCounts: Record<CalendarTabKey, number> = {
    market: marketWindows.length,
    calendar: seasons.length,
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label={messages.pageTitle}
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {CALENDAR_TABS.map((tabKey) => {
            const isActive = tabKey === state.tab;
            return (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => updateParams({ tab: tabKey, q: "" })}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-pill px-5 py-2 text-base font-extrabold italic transition-transform duration-150 ease-snappy active:translate-y-0.5 ${
                  isActive
                    ? "bg-yellow-primary text-ink-on-yellow shadow-button"
                    : "text-ink-primary hover:bg-cream-card"
                }`}
              >
                <span>{messages.tabs[tabKey]}</span>
                <span className="text-xs font-extrabold not-italic opacity-75 tabular-nums">
                  ({tabCounts[tabKey]})
                </span>
              </button>
            );
          })}
        </div>
        <div className="divider-dotted-cream" aria-hidden="true" />
      </div>

      {state.tab === "market" && (
        <GameCard className="space-y-6 p-5 sm:p-7">
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-slot bg-block-sage"
                >
                  <svg viewBox="0 0 24 24" width={22} height={22}>
                    <path
                      d="M4 9l2-4h12l2 4v2a2 2 0 0 1-2 2h-1v6H7v-6H6a2 2 0 0 1-2-2V9z"
                      fill="var(--color-leaf)"
                    />
                    <rect
                      x="9"
                      y="13"
                      width="6"
                      height="6"
                      rx="1"
                      fill="var(--color-cream-card)"
                    />
                  </svg>
                </span>
                <h2 className="text-2xl font-black italic text-ink-primary sm:text-3xl">
                  {messages.market.heading}
                </h2>
              </div>
              <p className="text-sm font-bold text-ink-secondary">
                {messages.market.subheading}
              </p>
            </div>

            {state.mode === "greenmarket" && marketWindows.length > 0 && (
              <div className="relative min-w-0 sm:min-w-64">
                <label htmlFor="market-window-select" className="sr-only">
                  {messages.market.windowSelectLabel}
                </label>
                <select
                  id="market-window-select"
                  value={displayedWindow?.id ?? ""}
                  onChange={(event) => setSelectedWindowId(event.target.value)}
                  className="min-h-11 w-full appearance-none rounded-pill bg-cream-chip py-2 pr-9 pl-4 text-sm font-extrabold text-ink-primary"
                >
                  {marketWindows.map((win) => (
                    <option key={win.id} value={win.id}>
                      {win.periodLabel}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div
              role="group"
              aria-label={messages.market.heading}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-pill bg-cream-bg p-1.5"
            >
              <button
                type="button"
                aria-pressed={state.mode === "greenmarket"}
                onClick={() => updateParams({ mode: "greenmarket", q: "" })}
                className={`min-h-11 rounded-pill px-4 text-sm font-extrabold transition-colors ${
                  state.mode === "greenmarket"
                    ? "bg-yellow-primary text-ink-on-yellow shadow-button"
                    : "text-ink-primary hover:bg-cream-card"
                }`}
              >
                {messages.market.greenmarketTab}
              </button>
              <button
                type="button"
                aria-pressed={state.mode === "glenn"}
                onClick={() => {
                  setStockPage(1);
                  updateParams({ mode: "glenn", q: "" });
                }}
                className={`min-h-11 rounded-pill px-4 text-sm font-extrabold transition-colors ${
                  state.mode === "glenn"
                    ? "bg-yellow-primary text-ink-on-yellow shadow-button"
                    : "text-ink-primary hover:bg-cream-card"
                }`}
              >
                {messages.market.glennsGoodsTab}
              </button>
            </div>

            <div className="min-w-0 flex-1">
              <label htmlFor="market-search-input" className="sr-only">
                {messages.market.searchLabel}
              </label>
              <input
                id="market-search-input"
                type="search"
                value={state.q}
                onChange={(event) => {
                  setStockPage(1);
                  updateParams({ q: event.target.value });
                }}
                placeholder={messages.market.searchPlaceholder}
                className="min-h-11 w-full rounded-pill bg-cream-bg px-5 py-2 text-sm font-bold text-ink-primary placeholder:text-ink-secondary"
              />
            </div>

            {marketSearch.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setStockPage(1);
                  updateParams({ q: "" });
                }}
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-pill bg-cream-chip px-4 text-xs font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
              >
                {messages.market.reset}
              </button>
            )}
          </div>

          <div className="divider-dotted-cream" aria-hidden="true" />

          {state.mode === "greenmarket" && displayedWindow && (
            <div className="space-y-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {isCurrentActiveWindow && (
                      <Badge variant="teal">
                        {messages.market.activeWindowBadge}
                      </Badge>
                    )}
                    <Badge variant="cream">{displayedWindow.periodLabel}</Badge>
                    {isCurrentActiveWindow && remainingMs > 0 && (
                      <span className="text-xs font-extrabold text-ink-secondary tabular-nums">
                        {messages.market.changesInPrefix}{" "}
                        {formatCountdown(remainingMs, messages.market)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-extrabold text-ink-primary">
                    {messages.market.wantsPrefix}{" "}
                    <span className="font-bold text-ink-secondary">
                      {allWindowCropNames.join(", ")}
                    </span>
                  </p>
                </div>
              </div>

              {visibleCrops.length === 0 ? (
                <div className="space-y-3 rounded-card bg-cream-bg p-6 text-center">
                  <h3 className="text-lg font-black italic text-ink-primary">
                    {messages.market.emptyTitle}
                  </h3>
                  <p className="text-sm font-bold text-ink-secondary">
                    {messages.market.emptyDescription}
                  </p>
                  <div>
                    <PillButton
                      variant="primary"
                      onClick={() => updateParams({ q: "" })}
                    >
                      {messages.market.reset}
                    </PillButton>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleCrops.map(({ crop, value, key }) => {
                    const cardBody = (
                      <div className="flex h-full flex-col justify-between gap-4 rounded-card bg-cream-bg p-4 transition-colors hover:bg-cream-chip">
                        <div className="flex items-center gap-3.5">
                          <ItemIcon
                            src={crop.iconUrl}
                            name={crop.name}
                            size="sm"
                            bgClass="bg-cream-card"
                            decorative
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-lg font-black italic text-ink-primary">
                              {crop.name}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                          <span className="text-ink-secondary tabular-nums">
                            {messages.market.recordedValuePrefix}: {value}{" "}
                            {messages.market.coinUnit}
                          </span>
                          <span className="text-teal">
                            {crop.href
                              ? messages.market.viewItemLabel
                              : messages.market.catalogOnlyLabel}
                          </span>
                        </div>
                      </div>
                    );

                    return crop.href ? (
                      <a key={key} href={crop.href} className="block">
                        {cardBody}
                      </a>
                    ) : (
                      <div key={key}>{cardBody}</div>
                    );
                  })}
                </div>
              )}

              <div className="rounded-card bg-cream-bg p-4 text-sm font-bold text-ink-secondary">
                {messages.market.staticNotice}
              </div>
            </div>
          )}

          {state.mode === "glenn" && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-card bg-cream-bg p-4">
                <div className="flex flex-wrap items-center gap-4">
                  {glennsGoods.keeper && (
                    <a
                      href={glennsGoods.keeper.href}
                      className="inline-flex min-h-11 items-center gap-2.5 rounded-pill bg-cream-card py-1.5 pr-4 pl-2 text-sm font-black italic text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                    >
                      <NpcAvatar
                        src={glennsGoods.keeper.iconUrl}
                        name={glennsGoods.keeper.name}
                        size="xs"
                        decorative
                      />
                      <span>
                        {messages.market.keeperLabel}: {glennsGoods.keeper.name}
                      </span>
                    </a>
                  )}
                  {glennsGoods.currency && (
                    <a
                      href={glennsGoods.currency.href}
                      className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-cream-card px-3.5 py-1.5 text-sm font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                    >
                      <ItemIcon
                        src={glennsGoods.currency.iconUrl}
                        name={glennsGoods.currency.name}
                        size="xs"
                        bgClass="bg-transparent"
                        decorative
                      />
                      <span>
                        {messages.market.currencyLabel}:{" "}
                        {glennsGoods.currency.name}
                      </span>
                    </a>
                  )}
                </div>

                <p className="text-sm font-extrabold text-ink-primary tabular-nums">
                  {filteredStock.length} {messages.market.stockCountSuffix}
                </p>
              </div>

              {stockSlice.length === 0 ? (
                <div className="space-y-3 rounded-card bg-cream-bg p-6 text-center">
                  <h3 className="text-lg font-black italic text-ink-primary">
                    {messages.market.emptyTitle}
                  </h3>
                  <p className="text-sm font-bold text-ink-secondary">
                    {messages.market.emptyDescription}
                  </p>
                  <div>
                    <PillButton
                      variant="primary"
                      onClick={() => {
                        setStockPage(1);
                        updateParams({ q: "" });
                      }}
                    >
                      {messages.market.reset}
                    </PillButton>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {stockSlice.map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      className="flex min-h-16 items-center gap-3 rounded-card bg-cream-bg p-3 transition-colors hover:bg-cream-chip"
                    >
                      <ItemIcon
                        src={item.iconUrl}
                        name={item.name}
                        size="sm"
                        bgClass="bg-cream-card"
                        decorative
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-black italic text-ink-primary">
                          {item.name}
                        </p>
                        <p className="truncate text-xs font-bold text-ink-secondary">
                          {item.category}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-pill bg-cream-card px-2.5 py-1 text-xs font-black text-ink-primary tabular-nums">
                        {item.buyPrice} {messages.market.coinUnit}
                      </span>
                    </a>
                  ))}
                </div>
              )}

              {totalStockPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex flex-wrap items-center justify-center gap-3 pt-1"
                >
                  <PillButton
                    variant="cream"
                    disabled={effectiveStockPage <= 1}
                    onClick={() => setStockPage((p) => Math.max(1, p - 1))}
                  >
                    {messages.market.prevPage}
                  </PillButton>
                  <span className="rounded-pill bg-cream-bg px-4 py-2 text-sm font-extrabold text-ink-primary tabular-nums">
                    {messages.market.pageOf} {effectiveStockPage} /{" "}
                    {totalStockPages}
                  </span>
                  <PillButton
                    variant="cream"
                    disabled={effectiveStockPage >= totalStockPages}
                    onClick={() =>
                      setStockPage((p) => Math.min(totalStockPages, p + 1))
                    }
                  >
                    {messages.market.nextPage}
                  </PillButton>
                </nav>
              )}
            </div>
          )}
        </GameCard>
      )}

      {state.tab === "calendar" && (
        <div className="space-y-8">
          <GameCard className="space-y-5 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h2 className="text-2xl font-black italic text-ink-primary">
                  {messages.calendar.birthdaysHeading}
                </h2>
                <Badge variant="cream">{totalBirthdays}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {birthdayMonths.map((month) => (
                <div
                  key={month.month}
                  className="flex flex-col gap-2.5 rounded-slot bg-cream-bg p-3.5"
                >
                  <h3 className="text-sm font-black italic text-ink-primary">
                    {month.monthName}
                  </h3>

                  {month.neighbors.length === 0 ? (
                    <p className="text-xs font-bold text-ink-secondary opacity-75">
                      {messages.calendar.noBirthdays}
                    </p>
                  ) : (
                    <div className="space-y-1.5">
                      {month.neighbors.map((npc) => (
                        <a
                          key={npc.id}
                          href={`/${locale}/neighbors/${npc.slug}`}
                          className="flex min-h-9 items-center gap-2 rounded-badge bg-cream-card px-2 py-1 transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                        >
                          <NpcAvatar
                            src={npc.iconUrl}
                            name={npc.name}
                            size="xs"
                            decorative
                          />
                          <span className="min-w-0 flex-1 truncate text-xs font-extrabold">
                            {npc.name}
                          </span>
                          <span className="shrink-0 text-[11px] font-bold opacity-80 tabular-nums">
                            {npc.shortDate}
                          </span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </GameCard>

          <GameCard className="space-y-4 p-5 sm:p-7">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <h2 className="text-2xl font-black italic text-ink-primary">
                  {messages.calendar.seasonsHeading}
                </h2>
                <Badge variant="cream">{seasons.length}</Badge>
              </div>
              <p className="text-sm font-bold text-ink-secondary">
                {messages.calendar.seasonsSubheading}
              </p>
            </div>

            <div className="overflow-x-auto rounded-slot bg-cream-bg p-2">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-cream-chip text-ink-primary">
                    <th className="px-3.5 py-2.5 font-black">
                      {messages.calendar.seasonCol}
                    </th>
                    <th className="px-3.5 py-2.5 font-black">
                      {messages.calendar.fromCol}
                    </th>
                    <th className="px-3.5 py-2.5 font-black">
                      {messages.calendar.toCol}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {seasons.map((season, idx) => (
                    <tr
                      key={season.id}
                      className={idx % 2 === 0 ? "bg-cream-card" : "bg-cream-bg"}
                    >
                      <td className="px-3.5 py-2.5 font-extrabold text-ink-primary">
                        {season.seasonLabel}
                      </td>
                      <td className="px-3.5 py-2.5 font-bold text-ink-secondary tabular-nums">
                        {season.fromLabel}
                      </td>
                      <td className="px-3.5 py-2.5 font-bold text-ink-secondary tabular-nums">
                        {season.toLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GameCard>

          <GameCard className="space-y-5 p-5 sm:p-7">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <h2 className="text-2xl font-black italic text-ink-primary">
                  {messages.calendar.seasonalCreaturesHeading}
                </h2>
                <Badge variant="teal">{totalSeasonalCreatures}</Badge>
              </div>
              <p className="text-sm font-bold text-ink-secondary">
                {messages.calendar.seasonalCreaturesSubheading}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {seasonalCreatures.map((group) => (
                <div
                  key={group.seasonKey}
                  className={`space-y-3 rounded-card p-4 ${SEASON_TINT[group.seasonKey]}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-black italic text-ink-primary">
                      {group.seasonLabel}
                    </h3>
                    <span className="rounded-pill bg-cream-card px-2.5 py-0.5 text-xs font-black text-ink-primary tabular-nums">
                      {group.creatures.length}
                    </span>
                  </div>

                  {group.creatures.length === 0 ? (
                    <p className="text-xs font-bold text-ink-primary opacity-80">
                      {messages.calendar.noSeasonalCreatures}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {group.creatures.map((creature) => (
                        <a
                          key={`${group.seasonKey}-${creature.id}`}
                          href={creature.href}
                          className="inline-flex min-h-8 items-center gap-1.5 rounded-pill bg-cream-card py-1 pr-2.5 pl-1.5 text-xs font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                        >
                          <ItemIcon
                            src={creature.iconUrl}
                            name={creature.name}
                            size="xs"
                            bgClass="bg-transparent"
                            decorative
                          />
                          <span>{creature.name}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </GameCard>

          <GameCard className="space-y-4 p-5 sm:p-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h2 className="text-2xl font-black italic text-ink-primary">
                    {messages.calendar.greenmarketHeading}
                  </h2>
                  <Badge variant="cream">{filteredCalendarMarket.length}</Badge>
                </div>
                <p className="text-sm font-bold text-ink-secondary">
                  {messages.calendar.greenmarketSubheading}
                </p>
              </div>

              <div className="w-full sm:max-w-xs">
                <label htmlFor="calendar-greenmarket-search" className="sr-only">
                  {messages.calendar.greenmarketSearchLabel}
                </label>
                <input
                  id="calendar-greenmarket-search"
                  type="search"
                  value={tableQuery}
                  onChange={(event) => setTableQuery(event.target.value)}
                  placeholder={messages.calendar.greenmarketSearchPlaceholder}
                  className="min-h-11 w-full rounded-pill bg-cream-bg px-4 py-2 text-sm font-bold text-ink-primary placeholder:text-ink-secondary"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-slot bg-cream-bg p-2">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-cream-chip text-ink-primary">
                    <th className="px-3.5 py-2.5 font-black whitespace-nowrap">
                      {messages.calendar.datesCol}
                    </th>
                    <th className="px-3.5 py-2.5 font-black">
                      {messages.calendar.wantedCropsCol}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCalendarMarket.map((win, idx) => (
                    <tr
                      key={win.id}
                      className={idx % 2 === 0 ? "bg-cream-card" : "bg-cream-bg"}
                    >
                      <td className="px-3.5 py-2.5 font-extrabold text-ink-primary whitespace-nowrap tabular-nums">
                        {win.periodLabel}
                      </td>
                      <td className="px-3.5 py-2.5 font-bold text-ink-secondary">
                        {win.flatSummary}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GameCard>
        </div>
      )}
    </div>
  );
}
