"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Badge, GameCard, NpcAvatar, PillButton } from "@/components/game";
import type { CalendarMessages, Locale } from "@/lib/i18n";

export type CalendarTabKey = "market" | "calendar";

const CALENDAR_TABS: readonly CalendarTabKey[] = ["market", "calendar"];

export interface MarketGroupDto {
  crops: readonly string[];
  value: number;
}

export interface MarketWindowDto {
  id: string;
  periodLabel: string;
  groups: readonly MarketGroupDto[];
}

export interface SeasonWindowDto {
  id: string;
  seasonKey: string;
  seasonLabel: string;
  periodLabel: string;
}

export interface BirthdayMonthGroupDto {
  month: number;
  monthName: string;
  neighbors: readonly {
    id: string;
    slug: string;
    name: string;
    birthdayLabel: string;
    iconUrl: string | null;
  }[];
}

export interface CalendarExplorerProps {
  locale: Locale;
  marketWindows: readonly MarketWindowDto[];
  seasons: readonly SeasonWindowDto[];
  birthdayGroups: readonly BirthdayMonthGroupDto[];
  messages: CalendarMessages;
}

function parseCalendarParams(params: URLSearchParams): {
  tab: CalendarTabKey;
  q: string;
} {
  const rawTab = params.get("tab");
  const tab: CalendarTabKey = rawTab === "calendar" ? "calendar" : "market";
  return { tab, q: params.get("q") ?? "" };
}

function buildCalendarUrl(
  pathname: string,
  state: { tab: CalendarTabKey; q: string },
): string {
  const params = new URLSearchParams();
  if (state.tab !== "market") params.set("tab", state.tab);
  if (state.q.trim().length > 0) params.set("q", state.q);
  const qs = params.toString();
  return qs.length > 0 ? `${pathname}?${qs}` : pathname;
}

export function CalendarExplorer({
  locale,
  marketWindows,
  seasons,
  birthdayGroups,
  messages,
}: CalendarExplorerProps) {
  const pathname = usePathname() ?? `/${locale}/calendar`;
  const searchParams = useSearchParams();
  const state = parseCalendarParams(new URLSearchParams(searchParams.toString()));

  const updateParams = (updates: Partial<{ tab: CalendarTabKey; q: string }>) => {
    const live = parseCalendarParams(new URLSearchParams(window.location.search));
    const next = { ...live, ...updates };
    window.history.replaceState(null, "", buildCalendarUrl(pathname, next));
  };

  const normalizedQuery = state.q.trim().toLowerCase();
  const filteredMarket = marketWindows.filter((win) => {
    if (normalizedQuery.length === 0) return true;
    return win.groups.some((group) =>
      group.crops.some((crop) => crop.toLowerCase().includes(normalizedQuery)),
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
        <div className="space-y-5">
          <GameCard className="p-3 sm:p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <label htmlFor="market-search-input" className="sr-only">
                  {messages.market.searchLabel}
                </label>
                <input
                  id="market-search-input"
                  type="search"
                  value={state.q}
                  onChange={(event) => updateParams({ q: event.target.value })}
                  placeholder={messages.market.searchPlaceholder}
                  className="min-h-11 w-full rounded-pill bg-cream-bg px-5 py-2 text-sm font-bold text-ink-primary placeholder:text-ink-secondary"
                />
              </div>
              <div className="flex shrink-0 items-center justify-between gap-2 px-1 sm:justify-end">
                <p className="text-sm font-extrabold text-ink-primary tabular-nums">
                  {filteredMarket.length} {messages.market.resultSuffix}
                </p>
                {normalizedQuery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => updateParams({ q: "" })}
                    className="inline-flex min-h-11 items-center rounded-pill bg-cream-chip px-3.5 text-xs font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                  >
                    {messages.market.reset}
                  </button>
                )}
              </div>
            </div>
          </GameCard>

          {filteredMarket.length === 0 ? (
            <GameCard className="space-y-4 text-center">
              <h2 className="text-xl font-black italic text-ink-primary">
                {messages.market.emptyTitle}
              </h2>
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
            </GameCard>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredMarket.map((win) => (
                <GameCard key={win.id} className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-ink-secondary">
                      {messages.market.periodLabel}
                    </p>
                    <Badge variant="cream">{win.periodLabel}</Badge>
                  </div>

                  <div className="space-y-2.5">
                    {win.groups.map((group, idx) => (
                      <div
                        key={`${win.id}-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-slot bg-cream-bg px-3.5 py-2.5"
                      >
                        <div className="flex flex-wrap gap-1.5">
                          {group.crops.map((crop) => (
                            <span
                              key={`${win.id}-${idx}-${crop}`}
                              className="rounded-pill bg-cream-chip px-2.5 py-1 text-xs font-extrabold text-ink-primary"
                            >
                              {crop}
                            </span>
                          ))}
                        </div>
                        <span className="text-sm font-black text-ink-primary tabular-nums">
                          {group.value} {messages.market.coinUnit}
                        </span>
                      </div>
                    ))}
                  </div>
                </GameCard>
              ))}
            </div>
          )}
        </div>
      )}

      {state.tab === "calendar" && (
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-2xl font-black italic text-ink-primary">
              {messages.calendar.seasonsHeading}
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {seasons.map((season) => (
                <GameCard key={season.id} className="space-y-2">
                  <Badge variant="teal">{season.seasonLabel}</Badge>
                  <p className="text-sm font-extrabold text-ink-primary tabular-nums">
                    {season.periodLabel}
                  </p>
                </GameCard>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-black italic text-ink-primary">
              {messages.calendar.birthdaysHeading}
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {birthdayGroups.map((group) => (
                <GameCard key={group.month} className="space-y-3">
                  <h3 className="text-lg font-black italic text-ink-primary">
                    {group.monthName}
                  </h3>
                  <div className="space-y-2">
                    {group.neighbors.map((npc) => (
                      <a
                        key={npc.id}
                        href={`/${locale}/neighbors/${npc.slug}`}
                        className="flex min-h-11 items-center gap-3 rounded-slot bg-cream-bg p-2 transition-colors hover:bg-cream-chip"
                      >
                        <NpcAvatar
                          src={npc.iconUrl}
                          name={npc.name}
                          size="sm"
                          decorative
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-black italic text-ink-primary">
                            {npc.name}
                          </p>
                          <p className="text-xs font-bold text-ink-secondary">
                            {npc.birthdayLabel}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                </GameCard>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
