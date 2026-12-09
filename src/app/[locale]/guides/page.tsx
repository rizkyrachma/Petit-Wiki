import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGuides, t } from "@/lib/data";
import {
  getGuidesMessages,
  getMonthName,
  isSupportedLocale,
  localeToDataLang,
  type Locale,
} from "@/lib/i18n";
import { GuidesExplorer, type GuideSummaryDto } from "./GuidesExplorer";

function readGuideCategoryKey(raw: unknown): string {
  if (raw && typeof raw === "object" && "value" in raw) {
    const val = (raw as { value?: unknown }).value;
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim().toLowerCase();
    }
  }
  return "general";
}

function formatUpdatedDate(raw: unknown, locale: Locale): string | null {
  if (typeof raw !== "string" || raw.trim().length === 0) return null;
  const datePart = raw.split("T")[0] ?? raw;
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
  const messages = getGuidesMessages(locale);
  return {
    title: messages.metaTitle,
    description: messages.metaDescription,
  };
}

export default async function GuidesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const dataLang = localeToDataLang(locale);
  const messages = getGuidesMessages(locale);

  const guides: GuideSummaryDto[] = getGuides().map((guide) => {
    const raw = guide as Record<string, unknown>;
    const catKey = readGuideCategoryKey(raw.category);
    const catLabel =
      catKey === "general"
        ? messages.generalCategory
        : (messages.categoryLabels[catKey] ??
          catKey.charAt(0).toUpperCase() + catKey.slice(1));

    return {
      id: guide.id,
      slug: guide.slug,
      title: t(guide.name, dataLang) || guide.slug,
      description: t(guide.description, dataLang).trim(),
      categoryKey: catKey,
      categoryLabel: catLabel,
      updatedLabel: formatUpdatedDate(raw.updatedAt ?? raw.createdAt, locale),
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

        <GuidesExplorer locale={locale} guides={guides} messages={messages} />
      </div>
    </section>
  );
}
