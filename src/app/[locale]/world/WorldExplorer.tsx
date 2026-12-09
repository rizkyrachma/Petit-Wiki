"use client";

import { usePathname, useSearchParams } from "next/navigation";
import {
  Badge,
  GameCard,
  ItemIcon,
  ItemSlot,
  NpcAvatar,
  PillButton,
  StatRow,
} from "@/components/game";
import type { Locale, WorldMessages } from "@/lib/i18n";

export type WorldTabKey = "planetoid" | "islet" | "banner" | "shop";

const WORLD_TABS: readonly WorldTabKey[] = [
  "planetoid",
  "islet",
  "banner",
  "shop",
];

function isWorldTab(value: string): value is WorldTabKey {
  return (WORLD_TABS as readonly string[]).includes(value);
}

export interface LinkedEntityDto {
  id: string;
  name: string;
  iconUrl: string | null;
  href?: string;
}

export interface PlanetoidDto {
  id: string;
  name: string;
  description: string;
  iconUrl: string | null;
  biome: string | null;
  unlock: string | null;
  extra: readonly { label: string; value: string }[];
}

export interface IsletDto {
  id: string;
  name: string;
  description: string;
  galaxy: string | null;
  type: string | null;
  unlock: string | null;
  tiers: string | null;
  creatures: readonly LinkedEntityDto[];
  specialties: readonly LinkedEntityDto[];
}

export interface BannerDto {
  id: string;
  name: string;
  description: string;
  status: string | null;
  currencies: readonly LinkedEntityDto[];
  featured: readonly LinkedEntityDto[];
}

export interface ShopDto {
  id: string;
  name: string;
  description: string;
  keeper: LinkedEntityDto | null;
  currencies: readonly LinkedEntityDto[];
  extra: readonly { label: string; value: string }[];
}

export interface WorldExplorerProps {
  locale: Locale;
  planetoids: readonly PlanetoidDto[];
  islets: readonly IsletDto[];
  banners: readonly BannerDto[];
  shops: readonly ShopDto[];
  messages: WorldMessages;
}

interface WorldFilterState {
  tab: WorldTabKey;
  q: string;
  galaxy: string;
  type: string;
}

function parseWorldState(params: URLSearchParams): WorldFilterState {
  const rawTab = params.get("tab") ?? "planetoid";
  const tab: WorldTabKey = isWorldTab(rawTab) ? rawTab : "planetoid";
  return {
    tab,
    q: params.get("q") ?? "",
    galaxy: params.get("galaxy") ?? "all",
    type: params.get("type") ?? "all",
  };
}

function buildWorldUrl(pathname: string, state: WorldFilterState): string {
  const params = new URLSearchParams();
  if (state.tab !== "planetoid") params.set("tab", state.tab);
  if (state.q.trim().length > 0) params.set("q", state.q);
  if (state.galaxy !== "all") params.set("galaxy", state.galaxy);
  if (state.type !== "all") params.set("type", state.type);
  const qs = params.toString();
  return qs.length > 0 ? `${pathname}?${qs}` : pathname;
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

function formatSlugLabel(value: string): string {
  return value
    .split("-")
    .map((part) => (part.length > 0 ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

export function WorldExplorer({
  locale,
  planetoids,
  islets,
  banners,
  shops,
  messages,
}: WorldExplorerProps) {
  const pathname = usePathname() ?? `/${locale}/world`;
  const searchParams = useSearchParams();
  const state = parseWorldState(new URLSearchParams(searchParams.toString()));

  const updateParams = (updates: Partial<WorldFilterState>) => {
    const live = parseWorldState(new URLSearchParams(window.location.search));
    const next: WorldFilterState = { ...live, ...updates };
    window.history.replaceState(null, "", buildWorldUrl(pathname, next));
  };

  const tabCounts: Record<WorldTabKey, number> = {
    planetoid: planetoids.length,
    islet: islets.length,
    banner: banners.length,
    shop: shops.length,
  };

  const galaxyOptions = [
    ...new Set(islets.map((i) => i.galaxy).filter((g): g is string => Boolean(g))),
  ].sort();

  const typeOptions = [
    ...new Set(islets.map((i) => i.type).filter((t): t is string => Boolean(t))),
  ].sort();

  const normalizedQuery = state.q.trim().toLowerCase();
  const filteredIslets = islets.filter((islet) => {
    if (state.galaxy !== "all" && islet.galaxy !== state.galaxy) return false;
    if (state.type !== "all" && islet.type !== state.type) return false;
    if (
      normalizedQuery.length > 0 &&
      !islet.name.toLowerCase().includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });

  const hasIsletFilter =
    normalizedQuery.length > 0 ||
    state.galaxy !== "all" ||
    state.type !== "all";

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label={messages.pageTitle}
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {WORLD_TABS.map((tabKey) => {
            const isActive = tabKey === state.tab;
            return (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() =>
                  updateParams({
                    tab: tabKey,
                    q: "",
                    galaxy: "all",
                    type: "all",
                  })
                }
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

      {state.tab === "planetoid" && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {planetoids.map((planetoid) => (
            <GameCard key={planetoid.id} className="flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <ItemIcon
                  src={planetoid.iconUrl}
                  name={planetoid.name}
                  size="md"
                  bgClass="bg-block-honey"
                  decorative
                />
                <div className="min-w-0 space-y-1">
                  <h2 className="truncate text-2xl font-black italic text-ink-primary">
                    {planetoid.name}
                  </h2>
                  {planetoid.biome && planetoid.biome !== "unknown" && (
                    <Badge variant="teal">
                      {formatSlugLabel(planetoid.biome)}
                    </Badge>
                  )}
                </div>
              </div>

              {planetoid.description.length > 0 && (
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {planetoid.description}
                </p>
              )}

              <dl className="mt-auto">
                {planetoid.unlock && (
                  <StatRow
                    label={messages.labels.unlock}
                    value={planetoid.unlock}
                  />
                )}
                {planetoid.extra.map((row) => (
                  <StatRow
                    key={`${row.label}-${row.value}`}
                    label={row.label}
                    value={row.value}
                  />
                ))}
              </dl>
            </GameCard>
          ))}
        </div>
      )}

      {state.tab === "islet" && (
        <div className="space-y-6">
          <GameCard className="p-3 sm:p-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="min-w-0 flex-1">
                <label htmlFor="islet-search-input" className="sr-only">
                  {messages.filters.searchLabel}
                </label>
                <input
                  id="islet-search-input"
                  type="search"
                  value={state.q}
                  onChange={(event) => updateParams({ q: event.target.value })}
                  placeholder={messages.filters.searchPlaceholder}
                  className="min-h-11 w-full rounded-pill bg-cream-bg px-5 py-2 text-sm font-bold text-ink-primary placeholder:text-ink-secondary"
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
                {galaxyOptions.length > 0 && (
                  <div className="relative min-w-0">
                    <label htmlFor="islet-galaxy-select" className="sr-only">
                      {messages.filters.galaxyLabel}
                    </label>
                    <select
                      id="islet-galaxy-select"
                      value={state.galaxy}
                      onChange={(event) =>
                        updateParams({ galaxy: event.target.value })
                      }
                      className="min-h-11 w-full appearance-none rounded-pill bg-cream-chip py-2 pr-9 pl-4 text-sm font-extrabold text-ink-primary"
                    >
                      <option value="all">{messages.filters.galaxyAll}</option>
                      {galaxyOptions.map((g) => (
                        <option key={g} value={g}>
                          {formatSlugLabel(g)}
                        </option>
                      ))}
                    </select>
                    <SelectChevron />
                  </div>
                )}

                {typeOptions.length > 0 && (
                  <div className="relative min-w-0">
                    <label htmlFor="islet-type-select" className="sr-only">
                      {messages.filters.typeLabel}
                    </label>
                    <select
                      id="islet-type-select"
                      value={state.type}
                      onChange={(event) =>
                        updateParams({ type: event.target.value })
                      }
                      className="min-h-11 w-full appearance-none rounded-pill bg-cream-chip py-2 pr-9 pl-4 text-sm font-extrabold text-ink-primary"
                    >
                      <option value="all">{messages.filters.typeAll}</option>
                      {typeOptions.map((t) => (
                        <option key={t} value={t}>
                          {formatSlugLabel(t)}
                        </option>
                      ))}
                    </select>
                    <SelectChevron />
                  </div>
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between gap-2 px-1 lg:justify-end">
                <p className="text-sm font-extrabold text-ink-primary tabular-nums">
                  {filteredIslets.length} {messages.filters.resultSuffix}
                </p>
                {hasIsletFilter && (
                  <button
                    type="button"
                    onClick={() =>
                      updateParams({ q: "", galaxy: "all", type: "all" })
                    }
                    className="inline-flex min-h-11 items-center rounded-pill bg-cream-chip px-3.5 text-xs font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                  >
                    {messages.filters.reset}
                  </button>
                )}
              </div>
            </div>
          </GameCard>

          {filteredIslets.length === 0 ? (
            <GameCard className="space-y-4 text-center">
              <h2 className="text-xl font-black italic text-ink-primary">
                {messages.labels.emptyTitle}
              </h2>
              <p className="text-sm font-bold text-ink-secondary">
                {messages.labels.emptyDescription}
              </p>
              <div>
                <PillButton
                  variant="primary"
                  onClick={() =>
                    updateParams({ q: "", galaxy: "all", type: "all" })
                  }
                >
                  {messages.filters.reset}
                </PillButton>
              </div>
            </GameCard>
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredIslets.map((islet) => (
                <GameCard key={islet.id} className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="text-xl font-black italic text-ink-primary">
                      {islet.name}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {islet.galaxy && (
                        <Badge variant="teal">
                          {formatSlugLabel(islet.galaxy)}
                        </Badge>
                      )}
                      {islet.type && (
                        <Badge variant="cream">
                          {formatSlugLabel(islet.type)}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <dl>
                    {islet.unlock && (
                      <StatRow
                        label={messages.labels.unlock}
                        value={islet.unlock}
                      />
                    )}
                    {islet.tiers && (
                      <StatRow
                        label={messages.labels.tiers}
                        value={islet.tiers}
                      />
                    )}
                  </dl>

                  {islet.specialties.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-extrabold uppercase tracking-wide text-ink-secondary">
                        {messages.labels.specialties} ({islet.specialties.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {islet.specialties.map((item) =>
                          item.href ? (
                            <a
                              key={item.id}
                              href={item.href}
                              className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-cream-chip px-3 py-1 text-xs font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                            >
                              {item.name}
                            </a>
                          ) : (
                            <span
                              key={item.id}
                              className="inline-flex min-h-9 items-center rounded-pill bg-cream-chip px-3 py-1 text-xs font-extrabold text-ink-primary"
                            >
                              {item.name}
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                  )}

                  {islet.creatures.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-xs font-extrabold uppercase tracking-wide text-ink-secondary">
                        {messages.labels.creatures} ({islet.creatures.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {islet.creatures.map((creature) =>
                          creature.href ? (
                            <a
                              key={creature.id}
                              href={creature.href}
                              className="inline-flex min-h-9 items-center rounded-pill bg-block-sage px-3 py-1 text-xs font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                            >
                              {creature.name}
                            </a>
                          ) : (
                            <span
                              key={creature.id}
                              className="inline-flex min-h-9 items-center rounded-pill bg-block-sage px-3 py-1 text-xs font-extrabold text-ink-primary"
                            >
                              {creature.name}
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                  )}
                </GameCard>
              ))}
            </div>
          )}
        </div>
      )}

      {state.tab === "banner" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {banners.map((banner) => (
            <GameCard key={banner.id} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h2 className="text-2xl font-black italic text-ink-primary">
                  {banner.name}
                </h2>
                {banner.status && (
                  <Badge variant="yellow">
                    {formatSlugLabel(banner.status)}
                  </Badge>
                )}
              </div>

              {banner.description.length > 0 && (
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {banner.description}
                </p>
              )}

              {banner.currencies.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-ink-secondary">
                    {messages.labels.currencies}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {banner.currencies.map((cur) => (
                      <a
                        key={cur.id}
                        href={cur.href}
                        className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-cream-chip px-3.5 py-1.5 text-sm font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                      >
                        <ItemIcon
                          src={cur.iconUrl}
                          name={cur.name}
                          size="sm"
                          bgClass="bg-transparent"
                          decorative
                          className="h-7 w-7"
                        />
                        <span>{cur.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {banner.featured.length > 0 && (
                <div className="space-y-3">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-ink-secondary">
                    {messages.labels.featured}
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {banner.featured.map((item) => (
                      <ItemSlot
                        key={item.id}
                        name={item.name}
                        iconUrl={item.iconUrl}
                        href={item.href}
                      />
                    ))}
                  </div>
                </div>
              )}
            </GameCard>
          ))}
        </div>
      )}

      {state.tab === "shop" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {shops.map((shop) => (
            <GameCard key={shop.id} className="space-y-4">
              <h2 className="text-2xl font-black italic text-ink-primary">
                {shop.name}
              </h2>

              {shop.description.length > 0 && (
                <p className="text-sm leading-relaxed text-ink-secondary">
                  {shop.description}
                </p>
              )}

              {shop.keeper && (
                <div className="space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-ink-secondary">
                    {messages.labels.keeper}
                  </p>
                  <a
                    href={shop.keeper.href}
                    className="inline-flex min-h-11 items-center gap-3 rounded-pill bg-cream-bg py-1.5 pr-4 pl-2 text-sm font-black italic text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                  >
                    <NpcAvatar
                      src={shop.keeper.iconUrl}
                      name={shop.keeper.name}
                      size="sm"
                      decorative
                    />
                    <span>{shop.keeper.name}</span>
                  </a>
                </div>
              )}

              {shop.currencies.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-ink-secondary">
                    {messages.labels.currencies}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {shop.currencies.map((cur) => (
                      <a
                        key={cur.id}
                        href={cur.href}
                        className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-cream-chip px-3.5 py-1.5 text-sm font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                      >
                        <ItemIcon
                          src={cur.iconUrl}
                          name={cur.name}
                          size="sm"
                          bgClass="bg-transparent"
                          decorative
                          className="h-7 w-7"
                        />
                        <span>{cur.name}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {shop.extra.length > 0 && (
                <dl>
                  {shop.extra.map((row) => (
                    <StatRow
                      key={`${row.label}-${row.value}`}
                      label={row.label}
                      value={row.value}
                    />
                  ))}
                </dl>
              )}
            </GameCard>
          ))}
        </div>
      )}
    </div>
  );
}
