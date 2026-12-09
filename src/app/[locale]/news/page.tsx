import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getNews, t } from "@/lib/data";
import {
  getMonthName,
  getNewsMessages,
  isSupportedLocale,
  localeToDataLang,
  type Locale,
} from "@/lib/i18n";
import { NewsExplorer, type NewsArticleDto } from "./NewsExplorer";

function isSafeHttpsUrl(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  try {
    return new URL(raw).protocol === "https:";
  } catch {
    return false;
  }
}

function formatNewsDate(raw: string, locale: Locale): string {
  const parts = raw.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
    return raw;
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
  const messages = getNewsMessages(locale);
  return {
    title: messages.metaTitle,
    description: messages.metaDescription,
  };
}

export default async function NewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const dataLang = localeToDataLang(locale);
  const messages = getNewsMessages(locale);

  const articles: NewsArticleDto[] = getNews().map((item) => {
    const catKey = (item.category ?? "news").trim().toLowerCase();
    const localizedTitle = t(item.title, dataLang).trim();
    const fallbackTitle = item.officialTitle?.trim() ?? "";
    const summary = t(item.summary, dataLang).trim();

    return {
      id: item.id,
      title: localizedTitle || fallbackTitle || item.id,
      summary,
      categoryKey: catKey,
      categoryLabel:
        messages.categoryLabels[catKey] ??
        catKey.charAt(0).toUpperCase() + catKey.slice(1),
      dateLabel: formatNewsDate(item.date, locale),
      sourceUrl: isSafeHttpsUrl(item.sourceUrl) ? item.sourceUrl : null,
    };
  });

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

        <NewsExplorer articles={articles} messages={messages} />
      </div>
    </section>
  );
}
