import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InventoryGrid } from "@/components/game";
import { ITEM_KINDS, type ItemKind } from "@/lib/config";
import {
  getExtraText,
  getFactValue,
  getIconUrl,
  getItemsByKind,
  getQuality,
  t,
  type ItemEntry,
} from "@/lib/data";
import {
  getItemsMessages,
  isSupportedLocale,
  localeToDataLang,
} from "@/lib/i18n";
import {
  ItemsCatalog,
  type ItemCatalogEntryDto,
} from "./ItemsCatalog";

function readNumericFact(entry: ItemEntry, field: "buyPrice" | "sellPrice" | "seedPrice"): number | null {
  const raw = (entry as Record<string, unknown>)[field];
  if (typeof raw === "number") return raw;
  if (raw && typeof raw === "object" && "value" in raw) {
    const val = (raw as { value?: unknown }).value;
    return typeof val === "number" ? val : null;
  }
  return null;
}

function readSubCategory(
  entry: ItemEntry,
  dataLang: "ind" | "eng",
): { key: string | null; label: string | null } {
  if (entry.kind === "furniture") {
    const typeEng = getExtraText(entry, "Type", "eng");
    const typeLoc = getExtraText(entry, "Type", dataLang);
    if (typeEng) {
      return { key: typeEng.toLowerCase(), label: typeLoc ?? typeEng };
    }
    return { key: entry.category.toLowerCase(), label: entry.category };
  }
  if (entry.kind === "recipe") {
    const dishEng = getExtraText(entry, "Dish type", "eng");
    const dishLoc = getExtraText(entry, "Dish type", dataLang);
    if (dishEng) {
      return { key: dishEng.toLowerCase(), label: dishLoc ?? dishEng };
    }
    return { key: null, label: null };
  }
  if (entry.kind === "critter") {
    const rawCat = (entry as Record<string, unknown>).category;
    if (typeof rawCat === "string" && rawCat.trim().length > 0) {
      const normalized = rawCat.trim().toLowerCase();
      const label =
        dataLang === "ind"
          ? normalized === "fish"
            ? "Ikan"
            : normalized === "bug"
              ? "Serangga"
              : "Makhluk"
          : normalized.charAt(0).toUpperCase() + normalized.slice(1);
      return { key: normalized, label };
    }
    return { key: null, label: null };
  }
  if (entry.kind === "forage") {
    const typeEng = getExtraText(entry, "Type", "eng");
    const typeLoc = getExtraText(entry, "Type", dataLang);
    if (typeEng) {
      return { key: typeEng.toLowerCase(), label: typeLoc ?? typeEng };
    }
    return { key: null, label: null };
  }
  const gradeEng = getExtraText(entry, "Grade", "eng");
  const gradeLoc = getExtraText(entry, "Grade", dataLang);
  if (gradeEng) {
    return { key: gradeEng.toLowerCase(), label: gradeLoc ?? gradeEng };
  }
  return { key: null, label: null };
}

function toCatalogDto(
  entry: ItemEntry,
  dataLang: "ind" | "eng",
): ItemCatalogEntryDto {
  const { key: categoryKey, label: categoryLabel } = readSubCategory(
    entry,
    dataLang,
  );
  const quality =
    entry.kind === "furniture" || entry.kind === "recipe"
      ? getQuality(entry, dataLang)
      : null;
  const effectiveQuality =
    quality && (entry.kind === "furniture" || quality.key !== "unknown")
      ? quality
      : null;

  const price =
    entry.kind === "furniture"
      ? (getFactValue(entry.buyPrice) ?? getFactValue(entry.sellPrice))
      : (readNumericFact(entry, "sellPrice") ??
        readNumericFact(entry, "seedPrice"));

  return {
    id: entry.id,
    slug: entry.slug,
    kind: entry.kind,
    catalogNo: entry.catalogNo,
    name: t(entry.name, dataLang) || entry.slug,
    iconUrl: getIconUrl(entry),
    categoryKey,
    categoryLabel,
    qualityKey: effectiveQuality?.key ?? null,
    qualityLabel: effectiveQuality?.label ?? null,
    price,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) return {};
  const messages = getItemsMessages(locale);
  return {
    title: messages.metaTitle,
    description: messages.metaDescription,
  };
}

export default async function ItemsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const dataLang = localeToDataLang(locale);
  const messages = getItemsMessages(locale);

  const itemsByKind = {} as Record<ItemKind, ItemCatalogEntryDto[]>;
  for (const kind of ITEM_KINDS) {
    itemsByKind[kind] = getItemsByKind(kind).map((entry) =>
      toCatalogDto(entry, dataLang),
    );
  }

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

        <Suspense fallback={<InventoryGrid loading loadingCount={16} />}>
          <ItemsCatalog
            locale={locale}
            itemsByKind={itemsByKind}
            messages={messages}
          />
        </Suspense>
      </div>
    </section>
  );
}
