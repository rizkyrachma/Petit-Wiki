"use client";

import { useMemo, useRef, useState, type PointerEvent } from "react";
import {
  Badge,
  GameCard,
  NpcAvatar,
  PillButton,
} from "@/components/game";
import type { Locale, NeighborsMessages } from "@/lib/i18n";

export interface NeighborListItemDto {
  id: string;
  slug: string;
  name: string;
  roleKey: string | null;
  roleLabel: string | null;
  description: string;
  birthdayLabel: string;
  birthMonth: number | null;
  galaxyLabel: string | null;
  iconUrl: string | null;
}

export interface MonthOptionDto {
  month: number;
  label: string;
}

export interface RoleOptionDto {
  key: string;
  label: string;
}

export interface NeighborsExplorerProps {
  locale: Locale;
  neighbors: readonly NeighborListItemDto[];
  monthOptions: readonly MonthOptionDto[];
  roleOptions: readonly RoleOptionDto[];
  messages: NeighborsMessages;
}

function BirthdayCakeIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width={15}
      height={15}
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M10 2.2 C11 3.4 11.5 4.2 11.5 5 A1.5 1.5 0 0 1 8.5 5 C8.5 4.2 9 3.4 10 2.2 Z"
        fill="currentColor"
      />
      <rect x="9.1" y="6.8" width="1.8" height="2.4" rx="0.8" fill="currentColor" />
      <rect x="3.5" y="9.2" width="13" height="3.2" rx="1.6" fill="currentColor" />
      <rect x="4" y="13.4" width="12" height="4" rx="1.6" fill="currentColor" opacity="0.85" />
    </svg>
  );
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

function computeDockOffsets(count: number): number[] {
  if (count <= 0) return [];
  if (count >= 7) return [-3, -2, -1, 0, 1, 2, 3];
  const left = Math.floor((count - 1) / 2);
  const right = count - 1 - left;
  const offsets: number[] = [];
  for (let o = -left; o <= right; o += 1) {
    offsets.push(o);
  }
  return offsets;
}

function dockOpacityClass(distance: number): string {
  if (distance === 0) return "opacity-100";
  if (distance === 1) return "opacity-85 hover:opacity-100";
  if (distance === 2) return "opacity-65 hover:opacity-95";
  return "opacity-45 hover:opacity-85";
}

export function NeighborsExplorer({
  locale,
  neighbors,
  monthOptions,
  roleOptions,
  messages,
}: NeighborsExplorerProps) {
  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState<string>("all");
  const [selectedRole, setSelectedRole] = useState<string>("all");
  const [selectedId, setSelectedId] = useState<string>(neighbors[0]?.id ?? "");

  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    didDrag: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    didDrag: false,
  });
  const suppressNextClickRef = useRef(false);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const monthNum = selectedMonth === "all" ? null : Number(selectedMonth);
    return neighbors.filter((npc) => {
      if (monthNum !== null && npc.birthMonth !== monthNum) {
        return false;
      }
      if (selectedRole !== "all" && npc.roleKey !== selectedRole) {
        return false;
      }
      if (query.length > 0 && !npc.name.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [neighbors, search, selectedMonth, selectedRole]);

  const activeIndex = useMemo(() => {
    if (filtered.length === 0) return -1;
    const idx = filtered.findIndex((npc) => npc.id === selectedId);
    return idx >= 0 ? idx : 0;
  }, [filtered, selectedId]);

  const activeNpc = activeIndex >= 0 ? filtered[activeIndex] : null;

  const dockItems = useMemo(() => {
    if (filtered.length === 0 || activeIndex < 0) return [];
    const offsets = computeDockOffsets(filtered.length);
    return offsets.map((offset) => {
      const index =
        (activeIndex + offset + filtered.length) % filtered.length;
      return {
        offset,
        npc: filtered[index],
      };
    });
  }, [filtered, activeIndex]);

  const hasActiveFilter =
    search.trim().length > 0 ||
    selectedMonth !== "all" ||
    selectedRole !== "all";

  const stepSelection = (delta: -1 | 1) => {
    if (filtered.length <= 1 || activeIndex < 0) return;
    const nextIndex = (activeIndex + delta + filtered.length) % filtered.length;
    setSelectedId(filtered[nextIndex].id);
  };

  const handleDockPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (filtered.length <= 1 || event.button !== 0) return;
    dragStateRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      didDrag: false,
    };
    suppressNextClickRef.current = false;
  };

  const handleDockPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - state.startX;
    const stepThreshold = 56;
    if (Math.abs(deltaX) >= stepThreshold) {
      state.didDrag = true;
      suppressNextClickRef.current = true;
      state.startX = event.clientX;
      stepSelection(deltaX > 0 ? -1 : 1);
    }
  };

  const handleDockPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active || state.pointerId !== event.pointerId) return;
    state.active = false;
    state.pointerId = null;
  };

  const handleDockAvatarClick = (id: string) => {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    setSelectedId(id);
  };

  const handleReset = () => {
    setSearch("");
    setSelectedMonth("all");
    setSelectedRole("all");
    if (neighbors[0]) {
      setSelectedId(neighbors[0].id);
    }
  };

  return (
    <div className="space-y-6">
      {activeNpc ? (
        <div className="rounded-[32px] bg-night-top p-6 shadow-[inset_0_0_0_1px_var(--color-avatar-bg),0_10px_0_rgba(14,22,58,0.35)] sm:p-8 lg:p-10">
          <div
            key={activeNpc.id}
            className="animate-panel-fade grid gap-8 lg:grid-cols-12 lg:items-center"
          >
            <div className="flex min-h-[380px] min-w-0 flex-col justify-between gap-5 sm:min-h-[330px] lg:col-span-7 lg:min-h-[348px]">
              <div className="space-y-4">
                <h2 className="text-4xl font-black italic text-star-white sm:text-5xl">
                  {activeNpc.name}
                </h2>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-pill bg-avatar-bg/85 px-4 py-1.5 text-sm font-extrabold text-star-white">
                    <BirthdayCakeIcon />
                    <span className="sr-only">{messages.stats.birthday}: </span>
                    <span>{activeNpc.birthdayLabel}</span>
                  </span>

                  {activeNpc.roleLabel && (
                    <Badge variant="teal">{activeNpc.roleLabel}</Badge>
                  )}

                  {activeNpc.galaxyLabel && (
                    <span className="inline-flex items-center rounded-pill bg-avatar-bg/60 px-3.5 py-1.5 text-xs font-extrabold text-cream-light">
                      {activeNpc.galaxyLabel}
                    </span>
                  )}
                </div>

                <p className="max-w-xl text-base leading-relaxed text-cream-light">
                  {activeNpc.description}
                </p>
              </div>

              <div className="pt-1">
                <PillButton
                  variant="primary"
                  href={`/${locale}/neighbors/${activeNpc.slug}`}
                >
                  {messages.viewDetail}
                </PillButton>
              </div>
            </div>

            <div className="order-first flex items-center justify-center lg:order-last lg:col-span-5">
              <div className="relative flex h-[220px] w-[220px] items-center justify-center sm:h-[264px] sm:w-[264px]">
                <svg
                  viewBox="0 0 264 264"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  <circle
                    cx="132"
                    cy="132"
                    r="126"
                    fill="none"
                    stroke="var(--color-avatar-bg)"
                    strokeWidth="2"
                    strokeDasharray="6 7"
                  />
                  <circle
                    cx="132"
                    cy="132"
                    r="94"
                    fill="var(--color-night-bottom)"
                    fillOpacity="0.28"
                    stroke="var(--color-avatar-bg)"
                    strokeWidth="1.5"
                    strokeOpacity="0.7"
                  />
                  <path
                    d="M44 48 L48 56 L56 60 L48 64 L44 72 L40 64 L32 60 L40 56 Z"
                    fill="var(--color-star-gold)"
                  />
                  <path
                    d="M220 192 L223 198 L229 201 L223 204 L220 210 L217 204 L211 201 L217 198 Z"
                    fill="var(--color-star-gold)"
                  />
                  <circle cx="218" cy="64" r="5" fill="var(--color-star-white)" opacity="0.85" />
                  <circle cx="48" cy="204" r="4" fill="var(--color-yellow-soft)" opacity="0.8" />
                </svg>

                <NpcAvatar
                  src={activeNpc.iconUrl}
                  name={activeNpc.name}
                  size="hero"
                  selected
                />
              </div>
            </div>
          </div>

          <div className="my-6 divider-dotted-night" aria-hidden="true" />

          <div
            role="region"
            aria-label={messages.pickerLabel}
            className="flex items-center justify-between gap-2 sm:gap-4"
          >
            <button
              type="button"
              onClick={() => stepSelection(-1)}
              disabled={filtered.length <= 1}
              aria-label={messages.prevNeighborAria}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-avatar-bg/70 text-star-white transition-transform duration-150 ease-snappy hover:bg-avatar-bg active:scale-95 disabled:opacity-35"
            >
              <svg viewBox="0 0 16 16" width={18} height={18} aria-hidden="true">
                <path
                  d="M10 3.5L5.5 8L10 12.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div
              onPointerDown={handleDockPointerDown}
              onPointerMove={handleDockPointerMove}
              onPointerUp={handleDockPointerEnd}
              onPointerCancel={handleDockPointerEnd}
              className="flex min-w-0 flex-1 cursor-grab touch-pan-y select-none items-center justify-center gap-3 py-2 active:cursor-grabbing sm:gap-5"
            >
              {dockItems.map(({ offset, npc }) => {
                const distance = Math.abs(offset);
                const isSelected = offset === 0;
                const hideOnMobile = distance > 1 ? "hidden md:flex" : "flex";

                return (
                  <button
                    key={`${npc.id}-${offset}`}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={npc.name}
                    onClick={() => handleDockAvatarClick(npc.id)}
                    className={`${hideOnMobile} min-h-11 shrink-0 flex-col items-center gap-1.5 rounded-badge px-1 py-1 transition-[transform,opacity] duration-200 ease-snappy hover:-translate-y-0.5 ${dockOpacityClass(distance)}`}
                  >
                    <NpcAvatar
                      src={npc.iconUrl}
                      name={npc.name}
                      size={isSelected ? "dock-active" : "dock"}
                      selected={isSelected}
                      decorative
                    />
                    <span
                      className={`max-w-20 truncate text-xs leading-tight ${
                        isSelected
                          ? "font-black italic text-yellow-primary"
                          : "font-bold text-cream-light"
                      }`}
                    >
                      {npc.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => stepSelection(1)}
              disabled={filtered.length <= 1}
              aria-label={messages.nextNeighborAria}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-avatar-bg/70 text-star-white transition-transform duration-150 ease-snappy hover:bg-avatar-bg active:scale-95 disabled:opacity-35"
            >
              <svg viewBox="0 0 16 16" width={18} height={18} aria-hidden="true">
                <path
                  d="M6 3.5L10.5 8L6 12.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      ) : (
        <GameCard className="space-y-4 text-center">
          <h2 className="text-2xl font-black italic text-ink-primary">
            {messages.emptyTitle}
          </h2>
          <p className="text-sm font-bold text-ink-secondary">
            {messages.emptyDescription}
          </p>
          <div>
            <PillButton variant="primary" onClick={handleReset}>
              {messages.resetFilter}
            </PillButton>
          </div>
        </GameCard>
      )}

      <GameCard className="p-3 sm:p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="min-w-0 flex-1">
            <label htmlFor="neighbor-search-input" className="sr-only">
              {messages.searchLabel}
            </label>
            <input
              id="neighbor-search-input"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={messages.searchPlaceholder}
              className="min-h-11 w-full rounded-pill bg-cream-bg px-5 py-2 text-sm font-bold text-ink-primary placeholder:text-ink-secondary"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5 md:flex md:items-center">
            <div className="relative min-w-0">
              <label htmlFor="neighbor-month-select" className="sr-only">
                {messages.monthFilterLabel}
              </label>
              <select
                id="neighbor-month-select"
                value={selectedMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
                className="min-h-11 w-full appearance-none rounded-pill bg-cream-chip py-2 pr-9 pl-4 text-sm font-extrabold text-ink-primary"
              >
                <option value="all">{messages.monthAllOption}</option>
                {monthOptions.map((opt) => (
                  <option key={opt.month} value={String(opt.month)}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>

            <div className="relative min-w-0">
              <label htmlFor="neighbor-role-select" className="sr-only">
                {messages.roleFilterLabel}
              </label>
              <select
                id="neighbor-role-select"
                value={selectedRole}
                onChange={(event) => setSelectedRole(event.target.value)}
                className="min-h-11 w-full appearance-none rounded-pill bg-cream-chip py-2 pr-9 pl-4 text-sm font-extrabold text-ink-primary"
              >
                <option value="all">{messages.roleAllOption}</option>
                {roleOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <SelectChevron />
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-2 px-1 md:justify-end">
            <p className="text-sm font-extrabold text-ink-primary tabular-nums">
              {filtered.length} {messages.resultCountSuffix}
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-11 items-center rounded-pill bg-cream-chip px-3.5 text-xs font-extrabold text-ink-primary transition-colors hover:bg-yellow-primary hover:text-ink-on-yellow"
              >
                {messages.resetFilter}
              </button>
            )}
          </div>
        </div>
      </GameCard>

      {filtered.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((npc) => {
            const isSelected = npc.id === activeNpc?.id;
            return (
              <GameCard
                key={npc.id}
                selected={isSelected}
                href={`/${locale}/neighbors/${npc.slug}`}
                className="flex items-center gap-4 p-4"
              >
                <NpcAvatar
                  src={npc.iconUrl}
                  name={npc.name}
                  size="md"
                  selected={isSelected}
                  decorative
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="truncate text-lg font-black italic text-ink-primary">
                    {npc.name}
                  </p>
                  {npc.roleLabel && (
                    <Badge variant="teal" className="max-w-full">
                      <span className="truncate">{npc.roleLabel}</span>
                    </Badge>
                  )}
                  <p className="flex items-center gap-1.5 text-xs font-bold text-ink-secondary">
                    <BirthdayCakeIcon />
                    <span className="sr-only">{messages.stats.birthday}: </span>
                    <span>{npc.birthdayLabel}</span>
                  </p>
                </div>
              </GameCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
