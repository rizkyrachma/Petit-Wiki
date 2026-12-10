"use client";

import { useEffect, useState } from "react";
import { GameCard } from "@/components/game/GameCard";
import { PillButton } from "@/components/game/PillButton";

export interface FilterOption {
  value: string;
  label: string;
  count: number;
}

export interface FilterGroup {
  id: string;
  label: string;
  initialVisible?: number;
  options: readonly FilterOption[];
}

export interface SortOption {
  value: string;
  label: string;
}

export interface FilterPanelProps {
  groups: readonly FilterGroup[];
  selected: Record<string, readonly string[]>;
  onToggleOption: (groupId: string, value: string) => void;
  onClearAll?: () => void;
  sortOptions?: readonly SortOption[];
  selectedSort?: string;
  onSortChange?: (value: string) => void;
  moreLabelSuffix?: string;
  lessLabel?: string;
  filterButtonLabel?: string;
  sortButtonLabel?: string;
  resetLabel?: string;
  closeLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function FilterPanel({
  groups,
  selected,
  onToggleOption,
  onClearAll,
  sortOptions = [],
  selectedSort,
  onSortChange,
  moreLabelSuffix = "lainnya",
  lessLabel = "Ringkas",
  filterButtonLabel = "Filter",
  sortButtonLabel = "Urutkan",
  resetLabel = "Atur Ulang",
  closeLabel = "Tutup",
  disabled = false,
  className = "",
}: FilterPanelProps) {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  );
  const [sheetMode, setSheetMode] = useState<"filter" | "sort" | null>(null);

  useEffect(() => {
    if (!sheetMode) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSheetMode(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sheetMode]);

  const activeChips: { groupId: string; value: string; label: string }[] = [];
  for (const group of groups) {
    const chosen = selected[group.id] ?? [];
    for (const val of chosen) {
      const opt = group.options.find((o) => o.value === val);
      if (opt) {
        activeChips.push({
          groupId: group.id,
          value: opt.value,
          label: opt.label,
        });
      }
    }
  }

  const renderGroups = () => (
    <div className="space-y-5">
      {groups.map((group) => {
        const chosen = selected[group.id] ?? [];
        const limit = group.initialVisible ?? 6;
        const isExpanded = Boolean(expandedGroups[group.id]);
        const hiddenCount = Math.max(0, group.options.length - limit);
        const visibleOptions =
          isExpanded || hiddenCount === 0
            ? group.options
            : group.options.slice(0, limit);

        return (
          <fieldset
            key={group.id}
            disabled={disabled}
            className="space-y-2.5 disabled:opacity-55"
          >
            <legend className="text-sm font-black italic text-ink-primary">
              {group.label}
            </legend>

            <div className="flex flex-wrap items-center gap-2">
              {visibleOptions.map((option) => {
                const isSelected = chosen.includes(option.value);
                const isZero = option.count === 0;

                const chipClass = isSelected
                  ? "bg-yellow-primary text-ink-on-yellow shadow-button"
                  : isZero
                    ? "chip-zero-fill text-ink-secondary opacity-65 hover:opacity-85"
                    : "bg-cream-chip text-ink-primary hover:bg-cream-bg";

                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={disabled}
                    onClick={() => onToggleOption(group.id, option.value)}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-pill px-4 py-2 text-sm font-extrabold transition-transform duration-150 ease-snappy active:translate-y-0.5 disabled:pointer-events-none ${chipClass}`}
                  >
                    <span>{option.label}</span>
                    <span className="text-xs font-bold opacity-75 tabular-nums">
                      ({option.count})
                    </span>
                  </button>
                );
              })}

              {hiddenCount > 0 && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() =>
                    setExpandedGroups((prev) => ({
                      ...prev,
                      [group.id]: !prev[group.id],
                    }))
                  }
                  className="inline-flex min-h-11 items-center rounded-pill px-3 text-xs font-black italic text-teal underline decoration-2 underline-offset-4 hover:text-ink-primary disabled:pointer-events-none"
                >
                  {isExpanded
                    ? lessLabel
                    : `${hiddenCount} ${moreLabelSuffix}`}
                </button>
              )}
            </div>
          </fieldset>
        );
      })}

      {activeChips.length > 0 && onClearAll && (
        <div className="pt-1">
          <PillButton variant="cream" disabled={disabled} onClick={onClearAll}>
            {resetLabel}
          </PillButton>
        </div>
      )}
    </div>
  );

  return (
    <div className={`space-y-3 ${className}`.trim()}>
      {/* Tampilan ponsel (< 600 px): tombol Filter & Urutkan + chip aktif yang bisa digeser */}
      <div className="space-y-3 min-[600px]:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => setSheetMode("filter")}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-pill bg-cream-card px-4 py-2 text-sm font-black italic text-ink-primary shadow-card transition-transform duration-150 ease-snappy active:translate-y-0.5 disabled:opacity-55"
          >
            <span>{filterButtonLabel}</span>
            {activeChips.length > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-pill bg-yellow-primary px-1.5 text-xs font-black not-italic text-ink-on-yellow tabular-nums">
                {activeChips.length}
              </span>
            )}
          </button>

          {sortOptions.length > 0 && onSortChange && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => setSheetMode("sort")}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-pill bg-cream-card px-4 py-2 text-sm font-black italic text-ink-primary shadow-card transition-transform duration-150 ease-snappy active:translate-y-0.5 disabled:opacity-55"
            >
              <span>{sortButtonLabel}</span>
            </button>
          )}
        </div>

        {activeChips.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {activeChips.map((chip) => (
              <button
                key={`${chip.groupId}-${chip.value}`}
                type="button"
                disabled={disabled}
                onClick={() => onToggleOption(chip.groupId, chip.value)}
                aria-label={`Hapus filter ${chip.label}`}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-pill bg-yellow-primary px-3.5 py-2 text-xs font-extrabold text-ink-on-yellow shadow-button"
              >
                <span>{chip.label}</span>
                <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tampilan tablet & desktop (>= 600 px) */}
      <GameCard className="hidden min-[600px]:block">
        <div className="space-y-5">
          {renderGroups()}

          {sortOptions.length > 0 && onSortChange && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-sm font-black italic text-ink-primary">
                {sortButtonLabel}:
              </span>
              {sortOptions.map((opt) => {
                const isSelected = selectedSort === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={disabled}
                    onClick={() => onSortChange(opt.value)}
                    className={`inline-flex min-h-11 items-center rounded-pill px-4 py-2 text-sm font-extrabold transition-transform duration-150 ease-snappy active:translate-y-0.5 disabled:pointer-events-none ${
                      isSelected
                        ? "bg-yellow-primary text-ink-on-yellow shadow-button"
                        : "bg-cream-chip text-ink-primary hover:bg-cream-bg"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </GameCard>

      {/* Lembar bawah (bottom sheet) untuk layar < 600 px */}
      {sheetMode && (
        <div className="fixed inset-0 z-50 flex items-end min-[600px]:hidden">
          <button
            type="button"
            aria-label={closeLabel}
            onClick={() => setSheetMode(null)}
            className="absolute inset-0 bg-night-top/55"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={
              sheetMode === "filter" ? filterButtonLabel : sortButtonLabel
            }
            className="relative z-10 max-h-[82dvh] w-full overflow-y-auto rounded-t-card bg-cream-card p-5 shadow-frame"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-xl font-black italic text-ink-primary">
                {sheetMode === "filter" ? filterButtonLabel : sortButtonLabel}
              </h3>
              <PillButton variant="cream" onClick={() => setSheetMode(null)}>
                {closeLabel}
              </PillButton>
            </div>

            {sheetMode === "filter" ? (
              renderGroups()
            ) : (
              <div className="space-y-2">
                {sortOptions.map((opt) => {
                  const isSelected = selectedSort === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        onSortChange?.(opt.value);
                        setSheetMode(null);
                      }}
                      className={`flex min-h-11 w-full items-center justify-between rounded-pill px-4 py-2.5 text-sm font-extrabold ${
                        isSelected
                          ? "bg-yellow-primary text-ink-on-yellow shadow-button"
                          : "bg-cream-bg text-ink-primary hover:bg-cream-chip"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {isSelected && <span aria-hidden="true">✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
