"use client";

import { usePathname, useSearchParams } from "next/navigation";
import {
  GameCard,
  InventoryGrid,
  ItemSlot,
  PillButton,
} from "@/components/game";
import { isItemKind, ITEM_KINDS, type ItemKind } from "@/lib/config";
import type { QualityKey } from "@/lib/format";
import type { ItemsMessages, Locale } from "@/lib/i18n";

export interface ItemCatalogEntryDto {
  id: string;
  slug: string;
  kind: ItemKind;
  catalogNo: number;
  name: string;
  iconUrl: string | null;
  categoryKey: string | null;
  categoryLabel: string | null;
  qualityKey: QualityKey | null;
  qualityLabel: string | null;
  price: number | null;
}

export interface ItemsCatalogProps {
  locale: Locale;
  itemsByKind: Record<ItemKind, readonly ItemCatalogEntryDto[]>;
  messages: ItemsMessages;
}

type SortKey =
  | "catalog"
  | "name-asc"
  | "name-desc"
  | "price-desc"
  | "price-asc"
  | "quality-desc";

const PAGE_SIZE = 40;

const QUALITY_ORDER: Record<QualityKey, number> = {
  miracle: 5,
  stellar: 4,
  rare: 3,
  uncommon: 2,
  common: 1,
  unknown: 0,
};

const VALID_QUALITIES = new Set<string>([
  "common",
  "uncommon",
  "rare",
  "stellar",
  "miracle",
  "unknown",
]);

const VALID_SORTS = new Set<string>([
  "catalog",
  "name-asc",
  "name-desc",
  "price-desc",
  "price-asc",
  "quality-desc",
]);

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

function filterAndSortItems(
  tabItems: readonly ItemCatalogEntryDto[],
  effectiveCategory: string,
  effectiveQuality: string,
  query: string,
  selectedSort: SortKey,
): ItemCatalogEntryDto[] {
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = tabItems.filter((item) => {
    if (
      effectiveCategory !== "all" &&
      item.categoryKey !== effectiveCategory
    ) {
      return false;
    }
    if (effectiveQuality !== "all" && item.qualityKey !== effectiveQuality) {
      return false;
    }
    if (
      normalizedQuery.length > 0 &&
      !item.name.toLowerCase().includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });

  switch (selectedSort) {
    case "name-asc":
      return filtered.toSorted((a, b) => a.name.localeCompare(b.name));
    case "name-desc":
      return filtered.toSorted((a, b) => b.name.localeCompare(a.name));
    case "price-desc":
      return filtered.toSorted((a, b) => (b.price ?? -1) - (a.price ?? -1));
    case "price-asc":
      return filtered.toSorted(
        (a, b) =>
          (a.price ?? Number.POSITIVE_INFINITY) -
          (b.price ?? Number.POSITIVE_INFINITY),
      );
    case "quality-desc":
      return filtered.toSorted(
        (a, b) =>
          (b.qualityKey ? QUALITY_ORDER[b.qualityKey] : -1) -
          (a.qualityKey ? QUALITY_ORDER[a.qualityKey] : -1),
      );
    case "catalog":
    default:
      return filtered.toSorted((a, b) => a.catalogNo - b.catalogNo);
  }
}

interface CatalogFilterState {
  tab: ItemKind;
  q: string;
  cat: string;
  quality: string;
  sort: SortKey;
  page: number;
}

function parseFilterState(params: URLSearchParams): CatalogFilterState {
  const rawTab = params.get("tab") ?? "furniture";
  const tab: ItemKind = isItemKind(rawTab) ? rawTab : "furniture";
  const q = params.get("q") ?? "";
  const cat = params.get("cat") ?? "all";
  const rawQuality = params.get("quality") ?? "all";
  const quality = VALID_QUALITIES.has(rawQuality) ? rawQuality : "all";
  const rawSort = params.get("sort") ?? "catalog";
  const sort: SortKey = VALID_SORTS.has(rawSort)
    ? (rawSort as SortKey)
    : "catalog";
  const rawPage = Number(params.get("page") ?? "1");
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  return { tab, q, cat, quality, sort, page };
}

function buildFilterUrl(pathname: string, state: CatalogFilterState): string {
  const params = new URLSearchParams();
  if (state.tab !== "furniture") params.set("tab", state.tab);
  if (state.q.trim().length > 0) params.set("q", state.q);
  if (state.cat !== "all") params.set("cat", state.cat);
  if (state.quality !== "all") params.set("quality", state.quality);
  if (state.sort !== "catalog") params.set("sort", state.sort);
  if (state.page > 1) params.set("page", String(state.page));
  const qs = params.toString();
  return qs.length > 0 ? `${pathname}?${qs}` : pathname;
}

export function ItemsCatalog({
  locale,
  itemsByKind,
  messages,
}: ItemsCatalogProps) {
  const pathname = usePathname() ?? `/${locale}/items`;
  const searchParams = useSearchParams();
  const filterState = parseFilterState(
    new URLSearchParams(searchParams.toString()),
  );

  const activeTab = filterState.tab;
  const query = filterState.q;
  const selectedCategory = filterState.cat;
  const selectedQuality = filterState.quality;
  const selectedSort = filterState.sort;
  const requestedPage = filterState.page;

  const updateParams = (updates: Partial<CatalogFilterState>) => {
    const live = parseFilterState(new URLSearchParams(window.location.search));
    const next: CatalogFilterState = { ...live, ...updates };
    const nextUrl = buildFilterUrl(pathname, next);
    window.history.replaceState(null, "", nextUrl);
  };

  const tabItems = itemsByKind[activeTab];

  const categoryOptions = (() => {
    const map = new Map<string, string>();
    for (const item of tabItems) {
      if (item.categoryKey && item.categoryLabel && !map.has(item.categoryKey)) {
        map.set(item.categoryKey, item.categoryLabel);
      }
    }
    return [...map.entries()]
      .sort((a, b) => a[1].localeCompare(b[1]))
      .map(([key, label]) => ({ key, label }));
  })();

  const qualityOptions = (() => {
    const present = new Set<QualityKey>();
    for (const item of tabItems) {
      if (item.qualityKey) present.add(item.qualityKey);
    }
    const ordered: QualityKey[] = [
      "common",
      "uncommon",
      "rare",
      "stellar",
      "miracle",
      "unknown",
    ];
    return ordered
      .filter((key) => present.has(key))
      .map((key) => ({ key, label: messages.qualityLabels[key] }));
  })();

  const effectiveCategory = categoryOptions.some(
    (opt) => opt.key === selectedCategory,
  )
    ? selectedCategory
    : "all";

  const effectiveQuality = qualityOptions.some(
    (opt) => opt.key === selectedQuality,
  )
    ? selectedQuality
    : "all";

  const filteredAndSorted = filterAndSortItems(
    tabItems,
    effectiveCategory,
    effectiveQuality,
    query,
    selectedSort,
  );

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageItems = filteredAndSorted.slice(pageStart, pageStart + PAGE_SIZE);

  const hasActiveFilter =
    query.trim().length > 0 ||
    effectiveCategory !== "all" ||
    effectiveQuality !== "all" ||
    selectedSort !== "catalog";

  const handleReset = () => {
    updateParams({
      tab: activeTab,
      q: "",
      cat: "all",
      quality: "all",
      sort: "catalog",
      page: 1,
    });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div
          role="tablist"
          aria-label={messages.pageTitle}
          className="flex items-center gap-2 overflow-x-auto pb-1"
        >
          {ITEM_KINDS.map((kind) => {
            const isActive = kind === activeTab;
            return (
              <button
                key={kind}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() =>
                  updateParams({
                    tab: kind,
                    cat: "all",
                    quality: "all",
                    page: 1,
                  })
                }
                className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-pill px-5 py-2 text-base font-extrabold italic transition-transform duration-150 ease-snappy active:translate-y-0.5 ${
                  isActive
                    ? "bg-yellow-primary text-ink-on-yellow shadow-button"
                    : "text-ink-primary hover:bg-cream-card"
                }`}
              >
                <span>{messages.tabs[kind]}</span>
                <span className="text-xs font-extrabold not-italic opacity-75 tabular-nums">
                  ({itemsByKind[kind].length})
                </span>
              </button>
            );
          })}
        </div>
        <div className="divider-dotted-cream" aria-hidden="true" />
      </div>

      <GameCard className="p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <label htmlFor="items-search-input" className="sr-only">
              {messages.filters.searchLabel}
            </label>
            <input
              id="items-search-input"
              type="search"
              value={query}
              onChange={(event) =>
                updateParams({ q: event.target.value, page: 1 })
              }
              placeholder={messages.filters.searchPlaceholder}
              className="min-h-11 w-full rounded-pill bg-cream-bg px-5 py-2 text-sm font-bold text-ink-primary placeholder:text-ink-secondary"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex lg:items-center">
            {categoryOptions.length > 0 && (
              <div className="relative min-w-0">
                <label htmlFor="items-category-select" className="sr-only">
                  {messages.filters.categoryLabel}
                </label>
                <select
                  id="items-category-select"
                  value={effectiveCategory}
                  onChange={(event) =>
                    updateParams({ cat: event.target.value, page: 1 })
                  }
                  className="min-h-11 w-full appearance-none rounded-pill bg-cream-chip py-2 pr-9 pl-4 text-sm font-extrabold text-ink-primary"
                >
                  <option value="all">{messages.filters.categoryAll}</option>
                  {categoryOptions.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            )}

            {qualityOptions.length > 0 && (
              <div className="relative min-w-0">
                <label htmlFor="items-quality-select" className="sr-only">
                  {messages.filters.qualityLabel}
                </label>
                <select
                  id="items-quality-select"
                  value={effectiveQuality}
                  onChange={(event) =>
                    updateParams({ quality: event.target.value, page: 1 })
                  }
                  className="min-h-11 w-full appearance-none rounded-pill bg-cream-chip py-2 pr-9 pl-4 text-sm font-extrabold text-ink-primary"
                >
                  <option value="all">{messages.filters.qualityAll}</option>
                  {qualityOptions.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <SelectChevron />
              </div>
            )}

            <div className="relative min-w-0">
              <label htmlFor="items-sort-select" className="sr-only">
                {messages.filters.sortLabel}
              </label>
              <select
                id="items-sort-select"
                value={selectedSort}
                onChange={(event) =>
                  updateParams({
                    sort: event.target.value as SortKey,
                    page: 1,
                  })
                }
                className="min-h-11 w-full appearance-none rounded-pill bg-cream-chip py-2 pr-9 pl-4 text-sm font-extrabold text-ink-primary"
              >
                <option value="catalog">{messages.sortOptions.catalog}</option>
                <option value="name-asc">{messages.sortOptions.nameAsc}</option>
                <option value="name-desc">{messages.sortOptions.nameDesc}</option>
                <option value="price-desc">{messages.sortOptions.priceDesc}</option>
                <option value="price-asc">{messages.sortOptions.priceAsc}</option>
                {qualityOptions.length > 0 && (
                  <option value="quality-desc">
                    {messages.sortOptions.qualityDesc}
                  </option>
                )}
              </select>
              <SelectChevron />
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2 px-1 lg:justify-end">
            <p className="text-sm font-extrabold text-ink-primary tabular-nums">
              {filteredAndSorted.length} {messages.filters.resultSuffix}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-11 items-center rounded-pill bg-cream-chip px-3.5 text-xs font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
              >
                {messages.filters.reset}
              </button>
            )}
          </div>
        </div>
      </GameCard>

      <div id="items-grid" className="scroll-mt-24 space-y-6">
        {pageItems.length === 0 ? (
          <GameCard className="space-y-4 text-center">
            <h2 className="text-xl font-black italic text-ink-primary">
              {messages.emptyTitle}
            </h2>
            <p className="text-sm font-bold text-ink-secondary">
              {messages.emptyDescription}
            </p>
            <div>
              <PillButton variant="primary" onClick={handleReset}>
                {messages.filters.reset}
              </PillButton>
            </div>
          </GameCard>
        ) : (
          <InventoryGrid>
            {pageItems.map((item) => (
              <ItemSlot
                key={item.id}
                name={item.name}
                iconUrl={item.iconUrl}
                qualityKey={item.qualityKey ?? undefined}
                qualityLabel={item.qualityLabel ?? undefined}
                hideQualityBadge
                href={`/${locale}/items/${item.kind}/${item.slug}`}
              />
            ))}
          </InventoryGrid>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="flex flex-wrap items-center justify-center gap-3 pt-2"
          >
            <PillButton
              variant="cream"
              disabled={currentPage <= 1}
              onClick={() => updateParams({ page: currentPage - 1 })}
            >
              {messages.pagination.prev}
            </PillButton>

            <span className="rounded-pill bg-cream-card px-4 py-2 text-sm font-extrabold text-ink-primary shadow-card tabular-nums">
              {messages.pagination.pageOf} {currentPage} / {totalPages}
            </span>

            <PillButton
              variant="cream"
              disabled={currentPage >= totalPages}
              onClick={() => updateParams({ page: currentPage + 1 })}
            >
              {messages.pagination.next}
            </PillButton>
          </nav>
        )}
      </div>
    </div>
  );
}
