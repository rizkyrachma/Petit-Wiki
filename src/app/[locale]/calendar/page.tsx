import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCalendar,
  getCritters,
  getCrops,
  getCurrencies,
  getExtraText,
  getFactValue,
  getForage,
  getFurniture,
  getIconUrl,
  getNeighborBySlug,
  getNeighbors,
  t,
  type WikiEntry,
} from "@/lib/data";
import {
  getCalendarMessages,
  getMonthName,
  isSupportedLocale,
  localeToDataLang,
  type Locale,
} from "@/lib/i18n";
import {
  CalendarExplorer,
  type BirthdayMonthDto,
  type GlennsGoodsDto,
  type MarketCropDto,
  type MarketWindowDto,
  type SeasonalCreatureGroupDto,
  type SeasonKey,
  type SeasonWindowDto,
} from "./CalendarExplorer";

const SEASON_ORDER: readonly SeasonKey[] = [
  "spring",
  "summer",
  "autumn",
  "winter",
];

function formatIsoDate(iso: string, locale: Locale): string {
  const datePart = iso.split("T")[0] ?? iso;
  const parts = datePart.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return datePart;
  }
  const [year, month, day] = parts;
  const monthName = getMonthName(month, locale);
  const shortMonth = monthName.slice(0, 3);
  return locale === "en"
    ? `${shortMonth} ${day}, ${year}`
    : `${day} ${shortMonth} ${year}`;
}

function formatShortBirthday(day: number, month: number, locale: Locale): string {
  const shortMonth = getMonthName(month, locale).slice(0, 3);
  return locale === "en" ? `${shortMonth} ${day}` : `${day} ${shortMonth}`;
}

function extractCritterSeasons(critter: Record<string, unknown>): SeasonKey[] {
  const spawn = critter.spawn;
  if (!Array.isArray(spawn)) return [];
  const found = new Set<SeasonKey>();
  for (const item of spawn) {
    if (!item || typeof item !== "object" || !("seasons" in item)) continue;
    const seasons = (item as { seasons?: unknown }).seasons;
    if (!Array.isArray(seasons)) continue;
    for (const raw of seasons) {
      if (typeof raw !== "string") continue;
      const key = raw.trim().toLowerCase();
      if (key === "fall") {
        found.add("autumn");
      } else if (
        key === "spring" ||
        key === "summer" ||
        key === "autumn" ||
        key === "winter"
      ) {
        found.add(key);
      }
    }
  }
  return [...found];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) return {};
  const messages = getCalendarMessages(locale);
  return {
    title: messages.metaTitle,
    description: messages.metaDescription,
  };
}

export default async function CalendarPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const dataLang = localeToDataLang(locale);
  const messages = getCalendarMessages(locale);
  const calendar = getCalendar();

  const cropLookup = new Map<string, WikiEntry>();
  for (const entry of [...getCrops(), ...getForage()]) {
    const engName = entry.name.eng?.trim().toLowerCase();
    if (engName && !cropLookup.has(engName)) {
      cropLookup.set(engName, entry);
    }
  }

  const marketWindows: MarketWindowDto[] = calendar.market.map((win, idx) => {
    const groups = win.groups.map((group) => {
      const crops: MarketCropDto[] = group.crops
        .map((cropText) => {
          const engKey = cropText.eng?.trim().toLowerCase() ?? "";
          const matched = engKey ? cropLookup.get(engKey) : undefined;
          const displayName = t(cropText, dataLang).trim();
          return {
            name: displayName,
            iconUrl: matched ? getIconUrl(matched) : null,
            href: matched
              ? `/${locale}/items/${matched.kind}/${matched.slug}`
              : undefined,
          };
        })
        .filter((crop) => crop.name.length > 0);

      return { crops, value: group.value };
    });

    const flatSummary = groups
      .map((g) => g.crops.map((c) => c.name).join(", "))
      .filter((part) => part.length > 0)
      .join(" / ");

    return {
      id: `${win.start}-${idx}`,
      startIso: win.start,
      endIso: win.end,
      startMs: Date.parse(win.start),
      endMs: Date.parse(win.end),
      periodLabel: `${formatIsoDate(win.start, locale)} - ${formatIsoDate(win.end, locale)}`,
      groups,
      flatSummary,
    };
  });

  const seasons: SeasonWindowDto[] = calendar.seasons.map((season, idx) => {
    const rawKey = season.season.trim().toLowerCase();
    const key: SeasonKey =
      rawKey === "spring" ||
      rawKey === "summer" ||
      rawKey === "winter"
        ? rawKey
        : "autumn";
    return {
      id: `${season.start}-${idx}`,
      seasonKey: key,
      seasonLabel:
        messages.calendar.seasonNames[rawKey] ??
        rawKey.charAt(0).toUpperCase() + rawKey.slice(1),
      fromLabel: formatIsoDate(season.start, locale),
      toLabel: formatIsoDate(season.end, locale),
    };
  });

  const birthdaysByMonth = new Map<
    number,
    {
      day: number;
      id: string;
      slug: string;
      name: string;
      shortDate: string;
      iconUrl: string | null;
    }[]
  >();

  let totalBirthdays = 0;
  for (const npc of getNeighbors()) {
    const bday = getFactValue(npc.birthday);
    if (!bday) continue;
    totalBirthdays++;
    const list = birthdaysByMonth.get(bday.month) ?? [];
    list.push({
      day: bday.day,
      id: npc.id,
      slug: npc.slug,
      name: t(npc.name, dataLang) || npc.slug,
      shortDate: formatShortBirthday(bday.day, bday.month, locale),
      iconUrl: getIconUrl(npc),
    });
    birthdaysByMonth.set(bday.month, list);
  }

  const birthdayMonths: BirthdayMonthDto[] = Array.from(
    { length: 12 },
    (_, idx) => {
      const month = idx + 1;
      const list = (birthdaysByMonth.get(month) ?? []).sort(
        (a, b) => a.day - b.day,
      );
      return {
        month,
        monthName: getMonthName(month, locale),
        neighbors: list.map(({ id, slug, name, shortDate, iconUrl }) => ({
          id,
          slug,
          name,
          shortDate,
          iconUrl,
        })),
      };
    },
  );

  const seasonalBuckets: Record<
    SeasonKey,
    { id: string; name: string; iconUrl: string | null; href: string }[]
  > = {
    spring: [],
    summer: [],
    autumn: [],
    winter: [],
  };

  let totalSeasonalCreatures = 0;
  for (const critter of getCritters()) {
    const critterSeasons = extractCritterSeasons(
      critter as Record<string, unknown>,
    );
    if (critterSeasons.length === 0 || critterSeasons.length >= 4) continue;
    totalSeasonalCreatures++;
    const dto = {
      id: critter.id,
      name: t(critter.name, dataLang) || critter.slug,
      iconUrl: getIconUrl(critter),
      href: `/${locale}/items/critter/${critter.slug}`,
    };
    for (const seasonKey of critterSeasons) {
      seasonalBuckets[seasonKey].push(dto);
    }
  }

  const seasonalCreatures: SeasonalCreatureGroupDto[] = SEASON_ORDER.map(
    (seasonKey) => ({
      seasonKey,
      seasonLabel: messages.calendar.seasonNames[seasonKey] ?? seasonKey,
      creatures: seasonalBuckets[seasonKey].sort((a, b) =>
        a.name.localeCompare(b.name),
      ),
    }),
  );

  const glenn = getNeighborBySlug("glenn");
  const dough = getCurrencies().find((c) => c.slug === "dough");
  const pricedFurniture = getFurniture()
    .filter((f) => typeof getFactValue(f.buyPrice) === "number")
    .map((f) => ({
      id: f.id,
      name: t(f.name, dataLang) || f.slug,
      iconUrl: getIconUrl(f),
      buyPrice: getFactValue(f.buyPrice) ?? 0,
      category: getExtraText(f, "Type", dataLang) ?? f.category,
      href: `/${locale}/items/furniture/${f.slug}`,
    }));

  const glennsGoods: GlennsGoodsDto = {
    keeper: glenn
      ? {
          name: t(glenn.name, dataLang) || glenn.slug,
          iconUrl: getIconUrl(glenn),
          href: `/${locale}/neighbors/${glenn.slug}`,
        }
      : null,
    currency: dough
      ? {
          name: t(dough.name, dataLang) || dough.slug,
          iconUrl: getIconUrl(dough),
          href: `/${locale}/items/currency/${dough.slug}`,
        }
      : null,
    items: pricedFurniture,
  };

  return (
    <section className="bg-cream-dots pt-8 pb-24 text-ink-primary sm:pt-10 lg:pb-28">
      <div className="mx-auto max-w-[1180px] space-y-6 px-4 sm:px-6 lg:px-10">
        <div className="space-y-2">
          <h1 className="text-3xl font-black italic text-ink-primary sm:text-4xl">
            {messages.pageTitle}
          </h1>
          <p className="max-w-2xl text-sm font-bold text-ink-secondary">
            {messages.pageSubtitle}
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded-card bg-cream-card shadow-card" />
          }
        >
          <CalendarExplorer
            locale={locale}
            marketWindows={marketWindows}
            glennsGoods={glennsGoods}
            seasons={seasons}
            birthdayMonths={birthdayMonths}
            totalBirthdays={totalBirthdays}
            seasonalCreatures={seasonalCreatures}
            totalSeasonalCreatures={totalSeasonalCreatures}
            messages={messages}
          />
        </Suspense>
      </div>
    </section>
  );
}
