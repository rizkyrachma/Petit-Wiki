"use client";

import { useState, type FormEvent } from "react";
import {
  AvatarPicker,
  Badge,
  ChipList,
  FrameCard,
  GameCard,
  ItemSlot,
  ListRow,
  NpcAvatar,
  PillButton,
  QualityBadge,
  StatRow,
  Tabs,
  type FrameSlide,
  type TabItem,
} from "@/components/game";
import type { QualityKey } from "@/lib/format";
import type { HomeMessages } from "@/lib/i18n";

export interface FeaturedItemDto {
  id: string;
  name: string;
  iconUrl: string | null;
  qualityKey: QualityKey;
  qualityLabel: string;
  category: string;
  buyPrice: number | null;
}

export interface SpotlightNpcDto {
  id: string;
  name: string;
  role: string;
  description: string;
  birthday: string;
  iconUrl: string | null;
  alsoLikes: string | null;
  favoriteHomeStyle: string | null;
}

export function HomeHeroSearch({
  messages,
}: {
  messages: HomeMessages["hero"];
}) {
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = query.trim();
    setSubmittedQuery(cleaned.length > 0 ? cleaned : "...");
  };

  return (
    <div id="pencarian" className="scroll-mt-28 space-y-3">
      <form
        onSubmit={handleSubmit}
        role="search"
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <label htmlFor="home-search-input" className="sr-only">
          {messages.searchLabel}
        </label>
        <input
          id="home-search-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={messages.searchPlaceholder}
          className="min-h-12 w-full flex-1 rounded-pill bg-star-white px-5 py-3 text-base font-extrabold italic text-ink-primary shadow-card placeholder:text-ink-secondary"
        />
        <PillButton
          type="submit"
          variant="primary"
          className="w-full shrink-0 sm:w-auto sm:px-7"
        >
          {messages.searchButton}
        </PillButton>
      </form>

      {submittedQuery !== null && (
        <p
          role="status"
          className="rounded-badge bg-night-top/70 px-4 py-2 text-sm font-bold text-yellow-soft"
        >
          {`${messages.searchPendingNotice} "${submittedQuery}"]`}
        </p>
      )}
    </div>
  );
}

export function HomeFeaturedItems({
  items,
  messages,
}: {
  items: readonly FeaturedItemDto[];
  messages: HomeMessages["featuredItems"];
}) {
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? "");
  const activeItem = items.find((item) => item.id === selectedId) ?? items[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((item) => (
          <ItemSlot
            key={item.id}
            name={item.name}
            iconUrl={item.iconUrl}
            qualityKey={item.qualityKey}
            qualityLabel={item.qualityLabel}
            selected={item.id === activeItem?.id}
            onClick={() => setSelectedId(item.id)}
          />
        ))}
      </div>

      {activeItem && (
        <GameCard className="grid gap-4 sm:grid-cols-12 sm:items-center">
          <div className="min-w-0 space-y-1.5 sm:col-span-5">
            <h3 className="truncate text-xl font-black italic text-ink-primary">
              {activeItem.name}
            </h3>
            <QualityBadge
              qualityKey={activeItem.qualityKey}
              label={activeItem.qualityLabel}
            />
          </div>
          <dl className="sm:col-span-7">
            <StatRow
              label={messages.selectedCategoryLabel}
              value={activeItem.category}
            />
            <StatRow
              label={messages.selectedPriceLabel}
              value={
                activeItem.buyPrice !== null
                  ? `${activeItem.buyPrice} ${messages.coinUnit}`
                  : messages.unrecorded
              }
            />
            <StatRow
              label={messages.selectedQualityLabel}
              value={activeItem.qualityLabel}
            />
          </dl>
        </GameCard>
      )}
    </div>
  );
}

function SlideArtwork({ variant }: { variant: 0 | 1 | 2 }) {
  if (variant === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-night-stars p-6">
        <svg viewBox="0 0 220 140" className="h-32 w-auto" aria-hidden="true">
          <ellipse
            cx="110"
            cy="74"
            rx="82"
            ry="20"
            fill="none"
            stroke="var(--color-yellow-soft)"
            strokeWidth="7"
            transform="rotate(-14 110 74)"
          />
          <circle cx="110" cy="72" r="38" fill="var(--color-teal)" />
          <circle cx="96" cy="58" r="9" fill="var(--color-cream-light)" opacity="0.28" />
          <circle cx="172" cy="30" r="6" fill="var(--color-star-gold)" />
          <circle cx="44" cy="40" r="4" fill="var(--color-star-white)" />
        </svg>
      </div>
    );
  }

  if (variant === 1) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-block-sage p-6">
        <svg viewBox="0 0 220 140" className="h-32 w-auto" aria-hidden="true">
          <rect
            x="48"
            y="26"
            width="124"
            height="88"
            rx="22"
            fill="var(--color-cream-card)"
          />
          <rect
            x="66"
            y="44"
            width="38"
            height="38"
            rx="12"
            fill="var(--color-quality-rare-tint)"
          />
          <rect
            x="114"
            y="48"
            width="42"
            height="10"
            rx="5"
            fill="var(--color-ink-primary)"
          />
          <rect
            x="114"
            y="66"
            width="30"
            height="8"
            rx="4"
            fill="var(--color-leaf)"
          />
          <rect
            x="66"
            y="92"
            width="90"
            height="10"
            rx="5"
            fill="var(--color-yellow-primary)"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-block-lavender p-6">
      <svg viewBox="0 0 220 140" className="h-32 w-auto" aria-hidden="true">
        <circle cx="110" cy="70" r="42" fill="var(--color-cream-card)" />
        <path
          d="M110 40 L118 58 L138 60 L123 73 L127 92 L110 82 L93 92 L97 73 L82 60 L102 58 Z"
          fill="var(--color-yellow-primary)"
        />
        <circle cx="52" cy="48" r="10" fill="var(--color-block-honey)" />
        <circle cx="168" cy="92" r="12" fill="var(--color-teal)" opacity="0.8" />
      </svg>
    </div>
  );
}

export interface LatestRowDto {
  id: string;
  category: string;
  date: string;
  title: string;
  href: string;
}

export interface LatestSlideDto {
  id: string;
  title: string;
  caption: string;
}

export function HomeLatestSection({
  messages,
  slides: realSlides,
  newsRows,
  guideRows,
  updateRows,
  newsHref,
  guidesHref,
}: {
  messages: HomeMessages["latest"];
  slides: readonly LatestSlideDto[];
  newsRows: readonly LatestRowDto[];
  guideRows: readonly LatestRowDto[];
  updateRows: readonly LatestRowDto[];
  newsHref: string;
  guidesHref: string;
}) {
  const [activeTab, setActiveTab] = useState<string>("news");

  const slides: FrameSlide[] = realSlides.map((slide, index) => ({
    id: slide.id,
    title: slide.title,
    caption: slide.caption,
    content: <SlideArtwork variant={(index % 3) as 0 | 1 | 2} />,
  }));

  const tabItems: TabItem[] = [
    {
      id: "news",
      label: messages.tabs.news,
      content: (
        <div>
          {newsRows.map((row) => (
            <ListRow
              key={row.id}
              category={row.category}
              date={row.date}
              title={row.title}
              href={row.href}
            />
          ))}
        </div>
      ),
    },
    {
      id: "guides",
      label: messages.tabs.guides,
      content: (
        <div>
          {guideRows.map((row) => (
            <ListRow
              key={row.id}
              category={row.category}
              date={row.date}
              title={row.title}
              href={row.href}
            />
          ))}
        </div>
      ),
    },
    {
      id: "updates",
      label: messages.tabs.updates,
      content: (
        <div>
          {updateRows.map((row) => (
            <ListRow
              key={row.id}
              category={row.category}
              date={row.date}
              title={row.title}
              href={row.href}
            />
          ))}
        </div>
      ),
    },
  ];

  const viewAllHref = activeTab === "guides" ? guidesHref : newsHref;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
      <div className="min-w-0 lg:col-span-5">
        <FrameCard slides={slides} />
      </div>

      <GameCard className="min-w-0 space-y-5 lg:col-span-7">
        <Tabs items={tabItems} onChange={setActiveTab} />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <PillButton variant="cream" href={viewAllHref}>
            {messages.viewAll}
          </PillButton>
        </div>
      </GameCard>
    </div>
  );
}

export function HomeNpcSpotlight({
  npcs,
  messages,
}: {
  npcs: readonly SpotlightNpcDto[];
  messages: HomeMessages["npcSpotlight"];
}) {
  const [selectedId, setSelectedId] = useState<string>(npcs[0]?.id ?? "");
  const activeNpc = npcs.find((npc) => npc.id === selectedId) ?? npcs[0];

  if (!activeNpc) return null;

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
      <div className="min-w-0 space-y-5 lg:col-span-7">
        <div className="space-y-3">
          <p className="text-sm font-extrabold uppercase tracking-wider text-yellow-soft">
            {messages.heading}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-4xl font-black italic text-star-white sm:text-5xl">
              {activeNpc.name}
            </h2>
            <Badge variant="teal">{activeNpc.role}</Badge>
          </div>
          <div className="divider-dotted-night" aria-hidden="true" />
        </div>

        <p className="max-w-2xl text-base leading-relaxed text-cream-light">
          {activeNpc.description}
        </p>

        <blockquote className="rounded-badge bg-night-top/60 px-4 py-3 text-base font-extrabold italic text-yellow-soft">
          {messages.quotePlaceholder}
        </blockquote>

        <dl className="max-w-md">
          <StatRow
            label={messages.birthdayLabel}
            value={activeNpc.birthday}
            tone="night"
          />
        </dl>

        <AvatarPicker
          ariaLabel={messages.pickerLabel}
          options={npcs.map((npc) => ({
            id: npc.id,
            name: npc.name,
            iconUrl: npc.iconUrl,
          }))}
          selectedId={activeNpc.id}
          onSelect={setSelectedId}
        />
      </div>

      <div className="flex min-w-0 flex-col items-center gap-5 lg:col-span-5">
        <div className="relative flex items-center justify-center rounded-frame bg-night-top/55 p-8">
          <svg
            viewBox="0 0 220 180"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          >
            <circle cx="32" cy="36" r="5" fill="var(--color-star-gold)" />
            <circle cx="188" cy="44" r="4" fill="var(--color-star-white)" />
            <circle cx="176" cy="144" r="6" fill="var(--color-star-gold)" />
            <circle cx="42" cy="142" r="3" fill="var(--color-star-white)" />
          </svg>
          <NpcAvatar
            src={activeNpc.iconUrl}
            name={activeNpc.name}
            size="lg"
            selected
          />
        </div>

        {(activeNpc.alsoLikes || activeNpc.favoriteHomeStyle) && (
          <GameCard className="w-full max-w-md space-y-3">
            <ChipList title={messages.likesTitle} text={activeNpc.alsoLikes} />
            <ChipList
              title={messages.homeStyleTitle}
              text={activeNpc.favoriteHomeStyle}
            />
          </GameCard>
        )}
      </div>
    </div>
  );
}
