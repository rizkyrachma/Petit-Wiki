"use client";

import { useState } from "react";
import { Badge, GameCard, PillButton } from "@/components/game";
import type { GuidesMessages, Locale } from "@/lib/i18n";

export interface GuideSummaryDto {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryKey: string;
  categoryLabel: string;
  updatedLabel: string | null;
}

export interface GuidesExplorerProps {
  locale: Locale;
  guides: readonly GuideSummaryDto[];
  messages: GuidesMessages;
}

export function GuidesExplorer({
  locale,
  guides,
  messages,
}: GuidesExplorerProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = (() => {
    const map = new Map<string, string>();
    for (const guide of guides) {
      if (!map.has(guide.categoryKey)) {
        map.set(guide.categoryKey, guide.categoryLabel);
      }
    }
    return [...map.entries()].map(([key, label]) => ({ key, label }));
  })();

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = guides.filter((guide) => {
    if (selectedCategory !== "all" && guide.categoryKey !== selectedCategory) {
      return false;
    }
    if (
      normalizedQuery.length > 0 &&
      !guide.title.toLowerCase().includes(normalizedQuery) &&
      !guide.description.toLowerCase().includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });

  const hasFilter = normalizedQuery.length > 0 || selectedCategory !== "all";

  return (
    <div className="space-y-6">
      <GameCard className="p-3 sm:p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <label htmlFor="guides-search-input" className="sr-only">
              {messages.searchLabel}
            </label>
            <input
              id="guides-search-input"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={messages.searchPlaceholder}
              className="min-h-11 w-full rounded-pill bg-cream-bg px-5 py-2 text-sm font-bold text-ink-primary placeholder:text-ink-secondary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`min-h-11 rounded-pill px-4 text-sm font-extrabold transition-colors ${
                selectedCategory === "all"
                  ? "bg-yellow-primary text-ink-on-yellow shadow-button"
                  : "bg-cream-chip text-ink-primary hover:bg-cream-bg"
              }`}
            >
              {messages.categoryAll}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                className={`min-h-11 rounded-pill px-4 text-sm font-extrabold transition-colors ${
                  selectedCategory === cat.key
                    ? "bg-yellow-primary text-ink-on-yellow shadow-button"
                    : "bg-cream-chip text-ink-primary hover:bg-cream-bg"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2 px-1 lg:justify-end">
            <p className="text-sm font-extrabold text-ink-primary tabular-nums">
              {filtered.length} {messages.resultSuffix}
            </p>
            {hasFilter && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("all");
                }}
                className="inline-flex min-h-11 items-center rounded-pill bg-cream-chip px-3.5 text-xs font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
              >
                {messages.reset}
              </button>
            )}
          </div>
        </div>
      </GameCard>

      {filtered.length === 0 ? (
        <GameCard className="space-y-4 text-center">
          <h2 className="text-xl font-black italic text-ink-primary">
            {messages.emptyTitle}
          </h2>
          <p className="text-sm font-bold text-ink-secondary">
            {messages.emptyDescription}
          </p>
          <div>
            <PillButton
              variant="primary"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
              }}
            >
              {messages.reset}
            </PillButton>
          </div>
        </GameCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((guide) => (
            <GameCard
              key={guide.id}
              href={`/${locale}/guides/${guide.slug}`}
              className="flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="teal">{guide.categoryLabel}</Badge>
                  {guide.updatedLabel && (
                    <span className="text-xs font-bold text-ink-secondary tabular-nums">
                      {guide.updatedLabel}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-black italic text-ink-primary">
                  {guide.title}
                </h2>
                {guide.description.length > 0 && (
                  <p className="line-clamp-3 text-sm leading-relaxed text-ink-secondary">
                    {guide.description}
                  </p>
                )}
              </div>
            </GameCard>
          ))}
        </div>
      )}
    </div>
  );
}
