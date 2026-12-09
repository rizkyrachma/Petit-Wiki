import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getCalendar,
  getFactValue,
  getIconUrl,
  getNeighbors,
  t,
} from "@/lib/data";
import {
  formatBirthday,
  getCalendarMessages,
  getMonthName,
  isSupportedLocale,
  localeToDataLang,
  type Locale,
} from "@/lib/i18n";
import {
  CalendarExplorer,
  type BirthdayMonthGroupDto,
  type MarketWindowDto,
  type SeasonWindowDto,
} from "./CalendarExplorer";

function formatIsoDate(iso: string, locale: Locale): string {
  const datePart = iso.split("T")[0] ?? iso;
  const parts = datePart.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return datePart;
  }
  const [year, month, day] = parts;
  const monthName = getMonthName(month, locale);
  return locale === "en"
    ? `${monthName} ${day}, ${year}`
    : `${day} ${monthName} ${year}`;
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

  const marketWindows: MarketWindowDto[] = calendar.market.map((win, idx) => ({
    id: `${win.start}-${idx}`,
    periodLabel: `${formatIsoDate(win.start, locale)} - ${formatIsoDate(win.end, locale)}`,
    groups: win.groups.map((group) => ({
      crops: group.crops
        .map((crop) => t(crop, dataLang).trim())
        .filter((name) => name.length > 0),
      value: group.value,
    })),
  }));

  const seasons: SeasonWindowDto[] = calendar.seasons.map((season, idx) => {
    const key = season.season.trim().toLowerCase();
    return {
      id: `${season.start}-${idx}`,
      seasonKey: key,
      seasonLabel:
        messages.calendar.seasonNames[key] ??
        key.charAt(0).toUpperCase() + key.slice(1),
      periodLabel: `${formatIsoDate(season.start, locale)} - ${formatIsoDate(season.end, locale)}`,
    };
  });

  const byMonth = new Map<
    number,
    {
      day: number;
      id: string;
      slug: string;
      name: string;
      birthdayLabel: string;
      iconUrl: string | null;
    }[]
  >();

  for (const npc of getNeighbors()) {
    const bday = getFactValue(npc.birthday);
    if (!bday) continue;
    const list = byMonth.get(bday.month) ?? [];
    list.push({
      day: bday.day,
      id: npc.id,
      slug: npc.slug,
      name: t(npc.name, dataLang) || npc.slug,
      birthdayLabel: formatBirthday(bday, locale),
      iconUrl: getIconUrl(npc),
    });
    byMonth.set(bday.month, list);
  }

  const birthdayGroups: BirthdayMonthGroupDto[] = [...byMonth.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([month, list]) => ({
      month,
      monthName: getMonthName(month, locale),
      neighbors: list
        .sort((a, b) => a.day - b.day)
        .map(({ id, slug, name, birthdayLabel, iconUrl }) => ({
          id,
          slug,
          name,
          birthdayLabel,
          iconUrl,
        })),
    }));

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
            <div className="h-48 animate-pulse rounded-card bg-cream-card shadow-card" />
          }
        >
          <CalendarExplorer
            locale={locale}
            marketWindows={marketWindows}
            seasons={seasons}
            birthdayGroups={birthdayGroups}
            messages={messages}
          />
        </Suspense>
      </div>
    </section>
  );
}
