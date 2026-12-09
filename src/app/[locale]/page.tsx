import { notFound } from "next/navigation";
import {
  GameCard,
  ItemIcon,
  PillButton,
  WaveDivider,
} from "@/components/game";
import {
  getBanners,
  getCalendar,
  getClothing,
  getCritters,
  getCrops,
  getCurrencies,
  getExtraText,
  getFactValue,
  getForage,
  getFurniture,
  getFurnitureSets,
  getGeneralItems,
  getGuides,
  getIconUrl,
  getIslets,
  getNeighbors,
  getNews,
  getOutfitSets,
  getPlanetoids,
  getQuality,
  getRecipes,
  getShops,
  t,
  type QualityKey,
} from "@/lib/data";
import {
  formatBirthday,
  getGuidesMessages,
  getHomeMessages,
  getMonthName,
  getNewsMessages,
  isSupportedLocale,
  localeToDataLang,
  type Locale,
} from "@/lib/i18n";
import type { Furniture, Guide, Neighbor, NewsEntry } from "@/lib/schema";
import {
  BrowseHeadingIcon,
  CustomCategorySvgIcon,
  type CustomCategoryIconKind,
} from "./BrowseCategoryIcons";
import {
  HomeFeaturedItems,
  HomeHeroSearch,
  HomeLatestSection,
  HomeNpcSpotlight,
  type FeaturedItemDto,
  type LatestRowDto,
  type LatestSlideDto,
  type SpotlightNpcDto,
} from "./HomeInteractiveSections";

const FEATURED_QUALITY_ORDER: readonly Exclude<QualityKey, "unknown">[] = [
  "common",
  "uncommon",
  "rare",
  "stellar",
  "miracle",
];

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
    const typeLabel = getExtraText(item, "Type", dataLang);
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
    Boolean(getExtraText(npc, "Role", dataLang)),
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
    role: getExtraText(npc, "Role", dataLang) ?? unrecordedLabel,
    description: t(npc.description, dataLang) || unrecordedLabel,
    birthday: formatBirthday(getFactValue(npc.birthday), locale),
    iconUrl: getIconUrl(npc),
    alsoLikes: getExtraText(npc, "Also likes", dataLang),
    favoriteHomeStyle: getExtraText(npc, "Favorite home style", dataLang),
  }));
}

function formatShortIsoDate(raw: unknown, locale: Locale): string {
  if (typeof raw !== "string" || raw.trim().length === 0) return "-";
  const datePart = raw.split("T")[0] ?? raw;
  const parts = datePart.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return datePart;
  }
  const [, month, day] = parts;
  const monthName = getMonthName(month, locale);
  return locale === "en" ? `${monthName} ${day}` : `${day} ${monthName}`;
}

function buildLatestNewsRows(
  articles: readonly NewsEntry[],
  locale: Locale,
  dataLang: "ind" | "eng",
  categoryLabels: Record<string, string>,
): LatestRowDto[] {
  return articles.slice(0, 5).map((item) => {
    const catKey = (item.category ?? "news").trim().toLowerCase();
    const localizedTitle = t(item.title, dataLang).trim();
    const fallbackTitle = item.officialTitle?.trim() ?? "";
    return {
      id: item.id,
      category:
        categoryLabels[catKey] ??
        catKey.charAt(0).toUpperCase() + catKey.slice(1),
      date: formatShortIsoDate(item.date, locale),
      title: localizedTitle || fallbackTitle || item.id,
      href: `/${locale}/news`,
    };
  });
}

function buildLatestGuideRows(
  guides: readonly Guide[],
  locale: Locale,
  dataLang: "ind" | "eng",
  generalLabel: string,
  categoryLabels: Record<string, string>,
): LatestRowDto[] {
  return guides.slice(0, 5).map((guide) => {
    const raw = guide as Record<string, unknown>;
    const rawCat =
      raw.category && typeof raw.category === "object" && "value" in raw.category
        ? (raw.category as { value?: unknown }).value
        : null;
    const catKey =
      typeof rawCat === "string" && rawCat.trim().length > 0
        ? rawCat.trim().toLowerCase()
        : "general";
    const category =
      catKey === "general"
        ? generalLabel
        : (categoryLabels[catKey] ??
          catKey.charAt(0).toUpperCase() + catKey.slice(1));
    return {
      id: guide.id,
      category,
      date: formatShortIsoDate(raw.updatedAt ?? raw.createdAt, locale),
      title: t(guide.name, dataLang) || guide.slug,
      href: `/${locale}/guides/${guide.slug}`,
    };
  });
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

interface BrowseCardSpec {
  id: string;
  title: string;
  subtitle: string;
  href?: string;
  bgClass: string;
  cdnIconUrl?: string | null;
  svgIcon?: CustomCategoryIconKind;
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
  const guidesMessages = getGuidesMessages(locale);
  const newsMessages = getNewsMessages(locale);

  const neighbors = getNeighbors();
  const furniture = getFurniture();
  const recipes = getRecipes();
  const critters = getCritters();
  const crops = getCrops();
  const forage = getForage();
  const clothing = getClothing();
  const planetoids = getPlanetoids();
  const currencies = getCurrencies();
  const shops = getShops();
  const guides = getGuides();
  const furnitureSets = getFurnitureSets();
  const outfitSets = getOutfitSets();
  const generalItems = getGeneralItems();
  const islets = getIslets();
  const banners = getBanners();
  const calendar = getCalendar();
  const news = getNews();

  const omniGalleryCount = critters.length + crops.length + forage.length;

  const featuredItems = selectFeaturedFurniture(furniture, dataLang);
  const spotlightNpcs = selectSpotlightNpcs(
    neighbors,
    locale,
    dataLang,
    messages.npcSpotlight.unrecorded,
  );

  const latestNewsRows = buildLatestNewsRows(
    news,
    locale,
    dataLang,
    newsMessages.categoryLabels,
  );
  const latestGuideRows = buildLatestGuideRows(
    guides,
    locale,
    dataLang,
    guidesMessages.generalCategory,
    guidesMessages.categoryLabels,
  );
  const eventAndNoticeNews = news.filter((item) => {
    const cat = (item.category ?? "").trim().toLowerCase();
    return cat === "event" || cat === "notice";
  });
  const latestUpdateRows = buildLatestNewsRows(
    eventAndNoticeNews.length > 0 ? eventAndNoticeNews : news,
    locale,
    dataLang,
    newsMessages.categoryLabels,
  );

  const latestSlides: LatestSlideDto[] = guides.slice(0, 3).map((guide) => ({
    id: guide.id,
    title: t(guide.name, dataLang) || guide.slug,
    caption: t(guide.description, dataLang).trim() || guide.slug,
  }));

  const c = messages.categories.cards;
  const u = messages.categories.entryUnit;
  const soon = messages.categories.comingSoon;

  const neighborIcon = getIconUrl(neighbors[0]);
  const critterIcon = getIconUrl(critters[0]);
  const furnitureIcon = getIconUrl(furniture[0]);
  const clothingIcon = getIconUrl(clothing[0]);
  const recipeIcon = getIconUrl(recipes[0]);
  const generalItemIcon = getIconUrl(generalItems[0]);
  const planetoidIcon = getIconUrl(planetoids[0]);
  const currencyIcon = getIconUrl(currencies[0]);

  const browseCards: BrowseCardSpec[] = [
    {
      id: "neighbors",
      title: c.neighbors.title,
      subtitle: `${neighbors.length} ${u} · ${c.neighbors.detail}`,
      href: `/${locale}/neighbors`,
      bgClass: "bg-block-sage",
      cdnIconUrl: neighborIcon,
    },
    {
      id: "omni-gallery",
      title: c.omniGallery.title,
      subtitle: `${omniGalleryCount} ${u} · ${c.omniGallery.detail}`,
      href: `/${locale}/items?tab=critter`,
      bgClass: "bg-block-sage",
      cdnIconUrl: critterIcon,
    },
    {
      id: "furniture",
      title: c.furniture.title,
      subtitle: `${furniture.length} ${u} · ${c.furniture.detail}`,
      href: `/${locale}/items`,
      bgClass: "bg-block-honey",
      cdnIconUrl: furnitureIcon,
    },
    {
      id: "furniture-sets",
      title: c.furnitureSets.title,
      subtitle: `${furnitureSets.length} ${u} · ${c.furnitureSets.detail}`,
      href: `/${locale}/items?tab=furniture-set`,
      bgClass: "bg-block-sage",
      svgIcon: "furniture-sets",
    },
    {
      id: "clothing",
      title: c.clothing.title,
      subtitle: `${clothing.length} ${u} · ${c.clothing.detail}`,
      href: `/${locale}/items?tab=clothing`,
      bgClass: "bg-block-honey",
      cdnIconUrl: clothingIcon,
    },
    {
      id: "outfit-sets",
      title: c.outfitSets.title,
      subtitle: `${outfitSets.length} ${u} · ${c.outfitSets.detail}`,
      href: `/${locale}/items?tab=outfit-set`,
      bgClass: "bg-block-blue",
      svgIcon: "outfit-sets",
    },
    {
      id: "recipes",
      title: c.recipes.title,
      subtitle: `${recipes.length} ${u} · ${c.recipes.detail}`,
      href: `/${locale}/items?tab=recipe`,
      bgClass: "bg-block-honey",
      cdnIconUrl: recipeIcon,
    },
    {
      id: "items",
      title: c.items.title,
      subtitle: `${generalItems.length} ${u} · ${c.items.detail}`,
      href: `/${locale}/items?tab=item`,
      bgClass: "bg-block-blue",
      cdnIconUrl: generalItemIcon,
    },
    {
      id: "starsea",
      title: c.starsea.title,
      subtitle: `${planetoids.length} ${u} · ${c.starsea.detail}`,
      href: `/${locale}/world?tab=planetoid`,
      bgClass: "bg-block-honey",
      cdnIconUrl: planetoidIcon,
    },
    {
      id: "islets",
      title: c.islets.title,
      subtitle: `${islets.length} ${u} · ${c.islets.detail}`,
      href: `/${locale}/world?tab=islet`,
      bgClass: "bg-block-sage",
      svgIcon: "islets",
    },
    {
      id: "starsea-call",
      title: c.starseaCall.title,
      subtitle: `${banners.length} ${u} · ${c.starseaCall.detail}`,
      href: `/${locale}/world?tab=banner`,
      bgClass: "bg-block-lavender",
      svgIcon: "starsea-call",
    },
    {
      id: "shops",
      title: c.shops.title,
      subtitle: `${shops.length} ${u} · ${c.shops.detail}`,
      href: `/${locale}/world?tab=shop`,
      bgClass: "bg-block-honey",
      svgIcon: "shops",
    },
    {
      id: "currencies",
      title: c.currencies.title,
      subtitle: `${currencies.length} ${u} · ${c.currencies.detail}`,
      href: `/${locale}/items?tab=currency`,
      bgClass: "bg-block-sage",
      cdnIconUrl: currencyIcon,
    },
    {
      id: "market",
      title: c.market.title,
      subtitle: `${calendar.market.length} ${u} · ${c.market.detail}`,
      href: `/${locale}/calendar?tab=market`,
      bgClass: "bg-block-sage",
      svgIcon: "market",
    },
    {
      id: "calendar",
      title: c.calendar.title,
      subtitle: `${calendar.seasons.length} ${u} · ${c.calendar.detail}`,
      href: `/${locale}/calendar?tab=calendar`,
      bgClass: "bg-block-sage",
      svgIcon: "calendar",
    },
    {
      id: "news",
      title: c.news.title,
      subtitle: `${news.length} ${u} · ${c.news.detail}`,
      href: `/${locale}/news`,
      bgClass: "bg-block-sage",
      svgIcon: "news",
    },
    {
      id: "systems",
      title: c.systems.title,
      subtitle: `${c.systems.detail} · ${soon}`,
      bgClass: "bg-block-sage",
      svgIcon: "systems",
    },
    {
      id: "data",
      title: c.data.title,
      subtitle: `${c.data.detail} · ${soon}`,
      bgClass: "bg-block-honey",
      svgIcon: "data",
    },
    {
      id: "guides",
      title: c.guides.title,
      subtitle: `${guides.length} ${u} · ${c.guides.detail}`,
      href: `/${locale}/guides`,
      bgClass: "bg-block-sage",
      svgIcon: "guides",
    },
    {
      id: "tools",
      title: c.tools.title,
      subtitle: `${c.tools.detail} · ${soon}`,
      bgClass: "bg-block-sage",
      svgIcon: "tools",
    },
    {
      id: "changelog",
      title: c.changelog.title,
      subtitle: `${c.changelog.detail} · ${soon}`,
      bgClass: "bg-block-sage",
      svgIcon: "changelog",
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
                href={`/${locale}/neighbors`}
                className="w-full sm:w-auto"
              >
                {messages.hero.secondaryNeighbors}
              </PillButton>
              <PillButton
                variant="dark"
                href={`/${locale}/items`}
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
          <div className="flex items-center gap-3">
            <BrowseHeadingIcon />
            <h2 className="text-2xl font-black italic text-ink-primary sm:text-3xl">
              {messages.categories.heading}
            </h2>
          </div>
          <p className="text-sm font-bold text-ink-secondary">
            {messages.categories.subheading}
          </p>
          <div className="divider-dotted-cream" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {browseCards.map((card) => (
            <GameCard
              key={card.id}
              href={card.href}
              className={`flex items-center gap-3.5 p-4 ${
                card.href ? "" : "opacity-90"
              }`}
            >
              {card.cdnIconUrl ? (
                <ItemIcon
                  src={card.cdnIconUrl}
                  name={card.title}
                  size="sm"
                  bgClass={card.bgClass}
                  decorative
                />
              ) : (
                <span
                  className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-slot ${card.bgClass}`}
                >
                  {card.svgIcon && <CustomCategorySvgIcon kind={card.svgIcon} />}
                </span>
              )}

              <div className="min-w-0 flex-1 space-y-0.5">
                <p className="truncate text-base font-black italic text-ink-primary">
                  {card.title}
                </p>
                <p className="line-clamp-2 text-xs font-bold leading-snug text-ink-secondary">
                  {card.subtitle}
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

        <HomeLatestSection
          messages={messages.latest}
          slides={latestSlides}
          newsRows={latestNewsRows}
          guideRows={latestGuideRows}
          updateRows={latestUpdateRows}
          newsHref={`/${locale}/news`}
          guidesHref={`/${locale}/guides`}
        />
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
