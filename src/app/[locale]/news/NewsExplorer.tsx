"use client";

import { useState } from "react";
import { Badge, GameCard, PillButton } from "@/components/game";
import type { NewsMessages } from "@/lib/i18n";

export interface NewsArticleDto {
  id: string;
  title: string;
  summary: string;
  categoryKey: string;
  categoryLabel: string;
  dateLabel: string;
  sourceUrl: string | null;
}

export interface NewsExplorerProps {
  articles: readonly NewsArticleDto[];
  messages: NewsMessages;
}

export function NewsExplorer({ articles, messages }: NewsExplorerProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const categories = (() => {
    const map = new Map<string, string>();
    for (const article of articles) {
      if (!map.has(article.categoryKey)) {
        map.set(article.categoryKey, article.categoryLabel);
      }
    }
    return [...map.entries()].map(([key, label]) => ({ key, label }));
  })();

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = articles.filter((article) => {
    if (
      selectedCategory !== "all" &&
      article.categoryKey !== selectedCategory
    ) {
      return false;
    }
    if (
      normalizedQuery.length > 0 &&
      !article.title.toLowerCase().includes(normalizedQuery) &&
      !article.summary.toLowerCase().includes(normalizedQuery)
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
            <label htmlFor="news-search-input" className="sr-only">
              {messages.searchLabel}
            </label>
            <input
              id="news-search-input"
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((article) => (
            <GameCard
              key={article.id}
              className="flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="teal">{article.categoryLabel}</Badge>
                  <span className="text-xs font-extrabold text-ink-secondary tabular-nums">
                    {article.dateLabel}
                  </span>
                </div>
                <h2 className="text-xl font-black italic text-ink-primary">
                  {article.title}
                </h2>
                {article.summary.length > 0 && (
                  <p className="text-sm leading-relaxed text-ink-secondary">
                    {article.summary}
                  </p>
                )}
              </div>

              {article.sourceUrl && (
                <div>
                  <a
                    href={article.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-pill bg-cream-chip px-4 text-sm font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
                  >
                    {messages.readSource}
                  </a>
                </div>
              )}
            </GameCard>
          ))}
        </div>
      )}
    </div>
  );
}
