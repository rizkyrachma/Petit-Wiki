import { notFound } from "next/navigation";
import {
  GameCard,
  PillButton,
  WaveDivider,
} from "@/components/game";
import {
  getCritters,
  getCrops,
  getFactValue,
  getForage,
  getFurniture,
  getIconUrl,
  getNeighbors,
  getQuality,
  getRecipes,
  t,
  type QualityKey,
} from "@/lib/data";
import {
  formatBirthday,
  getHomeMessages,
  isSupportedLocale,
  localeToDataLang,
} from "@/lib/i18n";
import type { Furniture, Neighbor } from "@/lib/schema";
import {
  HomeFeaturedItems,
  HomeHeroSearch,
  HomeLatestSection,
  HomeNpcSpotlight,
  type FeaturedItemDto,
  type SpotlightNpcDto,
} from "./HomeInteractiveSections";

const FEATURED_QUALITY_ORDER: readonly Exclude<QualityKey, "unknown">[] = [
  "common",
  "uncommon",
  "rare",
  "stellar",
  "miracle",
];

function findExtraValue(
  entry: { extra: readonly { label: Record<string, string>; value: Record<string, string> }[] },
  englishLabel: string,
  dataLang: "ind" | "eng",
): string | null {
  const target = englishLabel.toLowerCase();
  const found = entry.extra.find(
    (item) => item.label.eng?.trim().toLowerCase() === target,
  );
  if (!found) return null;
  const text = t(found.value, dataLang).trim();
  return text.length > 0 ? text : null;
}

function selectFeaturedFurniture(
  furnitureList: readonly Furniture[],
  dataLang: "ind" | "eng",
): FeaturedItemDto[] {
  const chosen: Furniture[] = [];
  const chosenIds = new Set<string>();

  for (const tier of FEATURED_QUALITY_ORDER) {
    const match = furnitureList.find(
      (item) =>
        !chosenIds.has(item.id) &&
        Boolean(getIconUrl(item)) &&
        getQuality(item, dataLang).key === tier,
    );
    if (match) {
      chosen.push(match);
      chosenIds.add(match.id);
    }
  }

  for (const item of furnitureList) {
    if (chosen.length >= 6) break;
    if (chosenIds.has(item.id)) continue;
    chosen.push(item);
    chosenIds.add(item.id);
  }

  return chosen.slice(0, 6).map((item) => {
    const quality = getQuality(item, dataLang);
    const typeLabel = findExtraValue(item, "Type", dataLang);
    return {
      id: item.id,
      name: t(item.name, dataLang) || item.slug,
      iconUrl: getIconUrl(item),
      qualityKey: quality.key,
      qualityLabel: quality.label,
      category: typeLabel ?? item.category,
      buyPrice: getFactValue(item.buyPrice),
    };
  });
}

function selectSpotlightNpcs(
  neighbors: readonly Neighbor[],
  locale: "id" | "en",
  dataLang: "ind" | "eng",
  unrecordedLabel: string,
): SpotlightNpcDto[] {
  const withRole = neighbors.filter((npc) =>
    Boolean(findExtraValue(npc, "Role", dataLang)),
  );
  const picked: Neighbor[] = [];
  const pickedIds = new Set<string>();

  for (const npc of [...withRole, ...neighbors]) {
    if (picked.length >= 3) break;
    if (pickedIds.has(npc.id)) continue;
    picked.push(npc);
    pickedIds.add(npc.id);
  }

  return picked.map((npc) => ({
    id: npc.id,
    name: t(npc.name, dataLang) || npc.slug,
    role: findExtraValue(npc, "Role", dataLang) ?? unrecordedLabel,
    description: t(npc.description, dataLang) || unrecordedLabel,
    birthday: formatBirthday(getFactValue(npc.birthday), locale),
    iconUrl: getIconUrl(npc),
    alsoLikes: findExtraValue(npc, "Also likes", dataLang),
    favoriteHomeStyle: findExtraValue(npc, "Favorite home style", dataLang),
  }));
}

function HeroPlanetIllustration({ alt }: { alt: string }) {
  return (
    <div
      role="img"
      aria-label={alt}
      className="relative mx-auto flex w-full max-w-sm items-center justify-center sm:max-w-md"
    >
      <svg viewBox="0 0 340 250" className="h-auto w-full">
        <defs>
          <linearGradient id="home-planet-body" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-teal)" />
            <stop offset="100%" stopColor="var(--color-night-sky)" />
          </linearGradient>
        </defs>
        <g className="star-twinkle">
          <path
            d="M48 34 L52 44 L62 48 L52 52 L48 62 L44 52 L34 48 L44 44 Z"
            fill="var(--color-star-gold)"
          />
          <path
            d="M286 38 L289 46 L297 49 L289 52 L286 60 L283 52 L275 49 L283 46 Z"
            fill="var(--color-star-white)"
          />
          <circle cx="82" cy="196" r="5" fill="var(--color-star-gold)" />
          <circle cx="292" cy="182" r="6" fill="var(--color-star-gold)" />
          <circle cx="246" cy="28" r="4" fill="var(--color-star-white)" />
        </g>
        <ellipse
          cx="170"
          cy="132"
          rx="132"
          ry="34"
          fill="none"
          stroke="var(--color-yellow-soft)"
          strokeWidth="11"
          strokeOpacity="0.45"
          transform="rotate(-14 170 132)"
        />
        <circle cx="170" cy="124" r="72" fill="url(#home-planet-body)" />
        <circle cx="144" cy="98" r="16" fill="var(--color-cream-light)" opacity="0.22" />
        <circle cx="198" cy="144" r="12" fill="var(--color-night-top)" opacity="0.28" />
        <circle cx="146" cy="146" r="8" fill="var(--color-yellow-soft)" opacity="0.35" />
        <path
          d="M44 164 C 118 194, 224 166, 296 98"
          fill="none"
          stroke="var(--color-yellow-primary)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <circle cx="292" cy="86" r="14" fill="var(--color-block-honey)" />
      </svg>
    </div>
  );
}

function CategoryGlyph({
  kind,
}: {
  kind: "neighbors" | "furniture" | "recipes" | "critters" | "crops" | "forage";
}) {
  switch (kind) {
    case "neighbors":
      return (
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-block-teal text-star-white">
          <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
            <circle cx="12" cy="9" r="4" fill="currentColor" />
            <path d="M5 19c1.5-3.5 4-5 7-5s5.5 1.5 7 5" fill="currentColor" />
          </svg>
        </span>
      );
    case "furniture":
      return (
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-block-honey text-ink-primary">
          <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
            <rect x="6" y="6" width="12" height="7" rx="2.5" fill="currentColor" />
            <rect x="4" y="12" width="16" height="4" rx="2" fill="currentColor" />
            <rect x="6" y="16" width="2.5" height="4" rx="1" fill="currentColor" />
            <rect x="15.5" y="16" width="2.5" height="4" rx="1" fill="currentColor" />
          </svg>
        </span>
      );
    case "recipes":
      return (
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-block-sage text-ink-primary">
          <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
            <rect x="5" y="11" width="14" height="7" rx="3" fill="currentColor" />
            <rect x="7" y="8" width="10" height="2.5" rx="1.25" fill="currentColor" />
            <circle cx="12" cy="6" r="1.5" fill="currentColor" />
          </svg>
        </span>
      );
    case "critters":
      return (
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-block-lavender text-ink-primary">
          <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
            <ellipse cx="12" cy="13" rx="6" ry="5" fill="currentColor" />
            <circle cx="9.5" cy="7" r="2" fill="currentColor" />
            <circle cx="14.5" cy="7" r="2" fill="currentColor" />
          </svg>
        </span>
      );
    case "crops":
      return (
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-block-blue text-ink-primary">
          <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
            <path d="M12 19V9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            <ellipse cx="8.5" cy="10" rx="3.5" ry="2.2" transform="rotate(-24 8.5 10)" fill="currentColor" />
            <ellipse cx="15.5" cy="10" rx="3.5" ry="2.2" transform="rotate(24 15.5 10)" fill="currentColor" />
          </svg>
        </span>
      );
    case "forage":
      return (
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-cream-chip text-ink-primary">
          <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
            <path
              d="M12 4 L14.5 9.5 L20 10.5 L16 14.5 L17 20 L12 17.2 L7 20 L8 14.5 L4 10.5 L9.5 9.5 Z"
              fill="currentColor"
            />
          </svg>
        </span>
      );
  }
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const dataLang = localeToDataLang(locale);
  const messages = getHomeMessages(locale);

  const neighbors = getNeighbors();
  const furniture = getFurniture();
  const recipes = getRecipes();
  const critters = getCritters();
  const crops = getCrops();
  const forage = getForage();

  const featuredItems = selectFeaturedFurniture(furniture, dataLang);
  const spotlightNpcs = selectSpotlightNpcs(
    neighbors,
    locale,
    dataLang,
    messages.npcSpotlight.unrecorded,
  );

  const categories = [
    {
      kind: "neighbors" as const,
      label: messages.categories.items.neighbors,
      count: neighbors.length,
      href: `/${locale}#sorotan-npc`,
    },
    {
      kind: "furniture" as const,
      label: messages.categories.items.furniture,
      count: furniture.length,
      href: `/${locale}#item-pilihan`,
    },
    {
      kind: "recipes" as const,
      label: messages.categories.items.recipes,
      count: recipes.length,
      href: `/${locale}#terbaru`,
    },
    {
      kind: "critters" as const,
      label: messages.categories.items.critters,
      count: critters.length,
      href: `/${locale}#terbaru`,
    },
    {
      kind: "crops" as const,
      label: messages.categories.items.crops,
      count: crops.length,
      href: `/${locale}#terbaru`,
    },
    {
      kind: "forage" as const,
      label: messages.categories.items.forage,
      count: forage.length,
      href: `/${locale}#terbaru`,
    },
  ];

  return (
    <div className="bg-cream-dots text-ink-primary">
      <section
        id="pembuka"
        className="bg-night-stars -mt-18 pt-30 pb-12 text-star-white sm:pt-32 lg:-mt-22 lg:pt-36 lg:pb-16"
      >
        <div className="mx-auto grid max-w-[1180px] gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-10">
          <div className="min-w-0 space-y-5 lg:col-span-7">
            <h1 className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.08] font-black italic tracking-tight text-star-white">
              {messages.hero.title}
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-cream-light">
              {messages.hero.subtitle}
            </p>

            <HomeHeroSearch messages={messages.hero} />

            <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
              <PillButton
                variant="dark"
                href={`/${locale}#sorotan-npc`}
                className="w-full sm:w-auto"
              >
                {messages.hero.secondaryNeighbors}
              </PillButton>
              <PillButton
                variant="dark"
                href={`/${locale}#item-pilihan`}
                className="w-full sm:w-auto"
              >
                {messages.hero.secondaryItems}
              </PillButton>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-5">
            <HeroPlanetIllustration alt={messages.hero.planetAlt} />
          </div>
        </div>
      </section>

      <WaveDivider variant="night-to-cream" />

      <section
        id="kategori"
        className="scroll-mt-24 mx-auto max-w-[1180px] space-y-6 px-4 py-10 sm:px-6 lg:px-10 lg:py-14"
      >
        <div className="space-y-2">
          <h2 className="text-2xl font-black italic text-ink-primary sm:text-3xl">
            {messages.categories.heading}
          </h2>
          <p className="text-sm font-bold text-ink-secondary">
            {messages.categories.subheading}
          </p>
          <div className="divider-dotted-cream" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <GameCard
              key={cat.kind}
              href={cat.href}
              className="flex flex-col items-center gap-3 p-4 text-center"
            >
              <CategoryGlyph kind={cat.kind} />
              <div className="min-w-0 space-y-0.5">
                <p className="truncate text-base font-black italic text-ink-primary">
                  {cat.label}
                </p>
                <p className="text-xs font-bold text-ink-secondary tabular-nums">
                  {cat.count} {messages.categories.entryUnit}
                </p>
              </div>
            </GameCard>
          ))}
        </div>
      </section>

      <section
        id="item-pilihan"
        className="scroll-mt-24 bg-block-honey py-10 text-ink-primary lg:py-14"
      >
        <div className="mx-auto max-w-[1180px] space-y-6 px-4 sm:px-6 lg:px-10">
          <div className="space-y-2">
            <h2 className="text-2xl font-black italic text-ink-primary sm:text-3xl">
              {messages.featuredItems.heading}
            </h2>
            <p className="text-sm font-bold text-ink-primary">
              {messages.featuredItems.subheading}
            </p>
            <div className="divider-dotted-cream" aria-hidden="true" />
          </div>

          <HomeFeaturedItems
            items={featuredItems}
            messages={messages.featuredItems}
          />
        </div>
      </section>

      <section
        id="terbaru"
        className="scroll-mt-24 mx-auto max-w-[1180px] space-y-6 px-4 py-10 sm:px-6 lg:px-10 lg:py-14"
      >
        <div className="space-y-2">
          <h2 className="text-2xl font-black italic text-ink-primary sm:text-3xl">
            {messages.latest.heading}
          </h2>
          <div className="divider-dotted-cream" aria-hidden="true" />
        </div>

        <HomeLatestSection messages={messages.latest} />
      </section>

      <WaveDivider variant="cream-to-night" />

      <section
        id="sorotan-npc"
        className="scroll-mt-24 bg-night-stars pt-10 pb-24 text-star-white sm:pt-14 sm:pb-28"
      >
        <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-10">
          <HomeNpcSpotlight
            npcs={spotlightNpcs}
            messages={messages.npcSpotlight}
          />
        </div>
      </section>
    </div>
  );
}
