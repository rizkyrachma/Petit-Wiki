import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isItemKind } from "@/lib/config";
import {
  getBanners,
  getIconUrl,
  getIslets,
  getPlanetoids,
  getShops,
  resolveRef,
  t,
  type WikiEntry,
} from "@/lib/data";
import {
  getWorldMessages,
  isSupportedLocale,
  localeToDataLang,
  type Locale,
} from "@/lib/i18n";
import type { EntityRef, LocalizedText } from "@/lib/schema";
import {
  WorldExplorer,
  type BannerDto,
  type IsletDto,
  type LinkedEntityDto,
  type PlanetoidDto,
  type ShopDto,
} from "./WorldExplorer";

function readLocalizedFact(
  raw: unknown,
  dataLang: "ind" | "eng",
): string | null {
  if (!raw || typeof raw !== "object") return null;
  const val = "value" in raw ? (raw as { value?: unknown }).value : raw;
  if (typeof val === "string") return val.trim() || null;
  if (val && typeof val === "object") {
    const text = t(val as LocalizedText, dataLang).trim();
    return text || null;
  }
  return null;
}

function toLinkedEntity(
  entry: WikiEntry,
  locale: Locale,
  dataLang: "ind" | "eng",
): LinkedEntityDto {
  const href =
    entry.kind === "neighbor"
      ? `/${locale}/neighbors/${entry.slug}`
      : isItemKind(entry.kind)
        ? `/${locale}/items/${entry.kind}/${entry.slug}`
        : undefined;

  return {
    id: entry.id,
    name: t(entry.name, dataLang) || entry.slug,
    iconUrl: getIconUrl(entry),
    href,
  };
}

function resolveRefList(
  raw: unknown,
  locale: Locale,
  dataLang: "ind" | "eng",
): LinkedEntityDto[] {
  if (!Array.isArray(raw)) return [];
  const results: LinkedEntityDto[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== "object" || !("id" in item)) continue;
    const ref = item as EntityRef;
    if (seen.has(ref.id)) continue;
    seen.add(ref.id);
    const entry = resolveRef(ref);
    if (entry) {
      results.push(toLinkedEntity(entry, locale, dataLang));
    }
  }
  return results;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) return {};
  const messages = getWorldMessages(locale);
  return {
    title: messages.metaTitle,
    description: messages.metaDescription,
  };
}

export default async function WorldPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const dataLang = localeToDataLang(locale);
  const messages = getWorldMessages(locale);

  const planetoids: PlanetoidDto[] = getPlanetoids().map((p) => {
    const raw = p as Record<string, unknown>;
    return {
      id: p.id,
      name: t(p.name, dataLang) || p.slug,
      description: t(p.description, dataLang).trim(),
      iconUrl: getIconUrl(p),
      biome: typeof raw.biome === "string" ? raw.biome : null,
      unlock: readLocalizedFact(raw.unlock, dataLang),
      extra: p.extra
        .map((row) => ({
          label: t(row.label, dataLang).trim(),
          value: t(row.value, dataLang).trim(),
        }))
        .filter((row) => row.label.length > 0 && row.value.length > 0),
    };
  });

  const islets: IsletDto[] = getIslets().map((islet) => {
    const raw = islet as Record<string, unknown>;
    return {
      id: islet.id,
      name: t(islet.name, dataLang) || islet.slug,
      description: t(islet.description, dataLang).trim(),
      galaxy: typeof raw.galaxy === "string" ? raw.galaxy : null,
      type: typeof raw.type === "string" ? raw.type : null,
      unlock: readLocalizedFact(raw.unlock, dataLang),
      tiers:
        raw.tiers && typeof raw.tiers === "object"
          ? t(raw.tiers as LocalizedText, dataLang).trim() || null
          : null,
      creatures: resolveRefList(raw.creatures, locale, dataLang),
      specialties: resolveRefList(raw.specialties, locale, dataLang),
    };
  });

  const banners: BannerDto[] = getBanners().map((banner) => {
    const raw = banner as Record<string, unknown>;
    return {
      id: banner.id,
      name: t(banner.name, dataLang) || banner.slug,
      description: t(banner.description, dataLang).trim(),
      status: typeof raw.status === "string" ? raw.status : null,
      currencies: resolveRefList(raw.currencies, locale, dataLang),
      featured: resolveRefList(raw.featured, locale, dataLang),
    };
  });

  const shops: ShopDto[] = getShops().map((shop) => {
    const raw = shop as Record<string, unknown>;
    const keeperEntry =
      raw.keeper && typeof raw.keeper === "object" && "id" in raw.keeper
        ? resolveRef(raw.keeper as EntityRef)
        : null;
    return {
      id: shop.id,
      name: t(shop.name, dataLang) || shop.slug,
      description: t(shop.description, dataLang).trim(),
      keeper: keeperEntry
        ? toLinkedEntity(keeperEntry, locale, dataLang)
        : null,
      currencies: resolveRefList(raw.currencies, locale, dataLang),
      extra: shop.extra
        .map((row) => ({
          label: t(row.label, dataLang).trim(),
          value: t(row.value, dataLang).trim(),
        }))
        .filter((row) => row.label.length > 0 && row.value.length > 0),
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

        <Suspense
          fallback={
            <div className="h-48 animate-pulse rounded-card bg-cream-card shadow-card" />
          }
        >
          <WorldExplorer
            locale={locale}
            planetoids={planetoids}
            islets={islets}
            banners={banners}
            shops={shops}
            messages={messages}
          />
        </Suspense>
      </div>
    </section>
  );
}
