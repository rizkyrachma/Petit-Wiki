import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Badge,
  GameCard,
  ItemIcon,
  ItemSlot,
  NpcAvatar,
  PillButton,
  QUALITY_META,
  QualityBadge,
  StatRow,
} from "@/components/game";
import { isItemKind, ITEM_KINDS, type ItemKind } from "@/lib/config";
import {
  getExtraText,
  getFactValue,
  getIconUrl,
  getItemByKindAndSlug,
  getItemsByKind,
  getQuality,
  t,
  type ItemEntry,
  type WikiEntry,
} from "@/lib/data";
import {
  getItemsMessages,
  isSupportedLocale,
  localeToDataLang,
  SUPPORTED_LOCALES,
} from "@/lib/i18n";
import { getItemRelations, getRecipeDetails } from "@/lib/relations";

export const dynamicParams = false;

export function generateStaticParams() {
  return SUPPORTED_LOCALES.flatMap((locale) =>
    ITEM_KINDS.flatMap((kind) =>
      getItemsByKind(kind).map((entry) => ({
        locale,
        kind,
        slug: entry.slug,
      })),
    ),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; kind: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, kind, slug } = await params;
  if (!isSupportedLocale(locale) || !isItemKind(kind)) return {};
  const entry = getItemByKindAndSlug(kind, slug);
  if (!entry) return {};

  const dataLang = localeToDataLang(locale);
  const messages = getItemsMessages(locale);
  const name = t(entry.name, dataLang) || entry.slug;
  const description = t(entry.description, dataLang) || messages.metaDescription;

  return {
    title: `${name} | ${messages.detailMetaTitleSuffix}`,
    description,
  };
}

function readNumericFact(
  entry: ItemEntry,
  field: "buyPrice" | "sellPrice" | "seedPrice",
): number | null {
  const raw = (entry as Record<string, unknown>)[field];
  if (typeof raw === "number") return raw;
  if (raw && typeof raw === "object" && "value" in raw) {
    const val = (raw as { value?: unknown }).value;
    return typeof val === "number" ? val : null;
  }
  return null;
}

function formatCoins(
  value: number | null,
  coinUnit: string,
  unrecorded: string,
): string {
  return value !== null ? `${value} ${coinUnit}` : unrecorded;
}

const OBTAIN_LABELS = new Set([
  "obtained from",
  "picked from",
  "grown from",
  "how to grow",
  "distribution",
  "islets",
  "chopping drops",
  "dropped when chopping",
  "cooked in",
]);

const SKIP_STAT_LABELS = new Set([
  "quality",
  "type",
  "ingredients",
  "recipe",
  ...OBTAIN_LABELS,
]);

function renderRelatedItemSlot(
  entry: WikiEntry,
  locale: "id" | "en",
  dataLang: "ind" | "eng",
  qtySuffix?: string,
) {
  const baseName = t(entry.name, dataLang) || entry.slug;
  const displayName = qtySuffix ? `${baseName} (${qtySuffix})` : baseName;
  const quality =
    entry.kind === "furniture" ? getQuality(entry, dataLang) : null;
  const href =
    entry.kind === "neighbor"
      ? `/${locale}/neighbors/${entry.slug}`
      : `/${locale}/items/${entry.kind}/${entry.slug}`;

  return (
    <ItemSlot
      key={`${entry.id}-${qtySuffix ?? ""}`}
      name={displayName}
      iconUrl={getIconUrl(entry)}
      qualityKey={quality?.key}
      qualityLabel={quality?.label}
      compactQuality
      href={href}
    />
  );
}

export default async function ItemDetailPage({
  params,
}: {
  params: Promise<{ locale: string; kind: string; slug: string }>;
}) {
  const { locale, kind, slug } = await params;
  if (!isSupportedLocale(locale) || !isItemKind(kind)) {
    notFound();
  }

  const entry = getItemByKindAndSlug(kind, slug);
  if (!entry) {
    notFound();
  }

  const dataLang = localeToDataLang(locale);
  const messages = getItemsMessages(locale);
  const name = t(entry.name, dataLang) || entry.slug;
  const description = t(entry.description, dataLang).trim();

  const quality = getQuality(entry, dataLang);
  const hasKnownQuality = quality.key !== "unknown";
  const qualityLabel = hasKnownQuality
    ? quality.label
    : messages.detail.unrecorded;
  const slotTintClass = hasKnownQuality
    ? QUALITY_META[quality.key].tintClass
    : "bg-cream-bg";
  const slotShimmerClass =
    hasKnownQuality && QUALITY_META[quality.key].shimmer
      ? "quality-shimmer"
      : "";

  const buyPrice =
    entry.kind === "furniture"
      ? getFactValue(entry.buyPrice)
      : entry.kind === "crop"
        ? readNumericFact(entry, "seedPrice")
        : null;
  const sellPrice =
    entry.kind === "furniture"
      ? getFactValue(entry.sellPrice)
      : readNumericFact(entry, "sellPrice");

  const categoryText =
    getExtraText(entry, "Type", dataLang) ??
    getExtraText(entry, "Dish type", dataLang) ??
    getExtraText(entry, "Grade", dataLang) ??
    ("category" in entry && typeof entry.category === "string"
      ? entry.category
      : null) ??
    messages.detail.unrecorded;

  const furnitureSize =
    entry.kind === "furniture" ? getFactValue(entry.size) : null;

  const extraStatRows: { label: string; value: string }[] = [];
  const obtainRows: { label: string; value: string }[] = [];

  for (const extra of entry.extra) {
    const engKey = extra.label.eng?.trim().toLowerCase() ?? "";
    const label = t(extra.label, dataLang).trim();
    const value = t(extra.value, dataLang).trim();
    if (!label || !value) continue;

    if (OBTAIN_LABELS.has(engKey)) {
      obtainRows.push({ label, value });
    } else if (!SKIP_STAT_LABELS.has(engKey)) {
      extraStatRows.push({ label, value });
    }
  }

  const relations = getItemRelations(entry.id);
  const recipeDetails =
    entry.kind === "recipe" ? getRecipeDetails(entry.id) : null;

  const hasObtainInfo =
    obtainRows.length > 0 ||
    relations.producedByRecipes.length > 0 ||
    Boolean(recipeDetails?.output) ||
    Boolean(recipeDetails && recipeDetails.materials.length > 0);

  const hasRelations =
    relations.lovedBy.length > 0 ||
    relations.dislikedBy.length > 0 ||
    relations.usedInRecipes.length > 0;

  const backHref =
    kind === "furniture" ? `/${locale}/items` : `/${locale}/items?tab=${kind}`;

  return (
    <div className="bg-cream-dots pt-8 pb-24 text-ink-primary sm:pt-10 lg:pb-28">
      <div className="mx-auto max-w-[1180px] space-y-6 px-4 sm:px-6 lg:px-10">
        <div>
          <PillButton variant="cream" href={backHref}>
            {messages.detail.backToItems}
          </PillButton>
        </div>

        <GameCard className="flex flex-col gap-6 sm:flex-row sm:items-center">
          <div
            className={`relative inline-flex shrink-0 items-center justify-center self-start rounded-slot p-4 bg-gradient-to-b from-star-white/35 to-transparent ${slotTintClass} ${slotShimmerClass}`}
          >
            <ItemIcon
              src={getIconUrl(entry)}
              name={name}
              size="lg"
              bgClass="bg-transparent"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="teal">{messages.tabs[kind as ItemKind]}</Badge>
              <QualityBadge
                qualityKey={quality.key}
                label={qualityLabel}
              />
            </div>

            <h1 className="text-3xl font-black italic text-ink-primary sm:text-4xl">
              {name}
            </h1>

            {description.length > 0 && (
              <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">
                {description}
              </p>
            )}
          </div>
        </GameCard>

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 space-y-6 lg:col-span-5">
            <GameCard className="space-y-3">
              <h2 className="text-xl font-black italic text-ink-primary">
                {messages.detail.statsHeading}
              </h2>
              <dl>
                <StatRow label={messages.detail.quality} value={qualityLabel} />
                <StatRow label={messages.detail.category} value={categoryText} />
                <StatRow
                  label={
                    entry.kind === "crop"
                      ? messages.detail.seedPrice
                      : messages.detail.buyPrice
                  }
                  value={formatCoins(
                    buyPrice,
                    messages.detail.coinUnit,
                    messages.detail.unrecorded,
                  )}
                />
                <StatRow
                  label={messages.detail.sellPrice}
                  value={formatCoins(
                    sellPrice,
                    messages.detail.coinUnit,
                    messages.detail.unrecorded,
                  )}
                />
                {furnitureSize && (
                  <StatRow
                    label={messages.detail.size}
                    value={`${furnitureSize.w} x ${furnitureSize.h}`}
                  />
                )}
                {extraStatRows.map((row) => (
                  <StatRow
                    key={`${row.label}-${row.value}`}
                    label={row.label}
                    value={row.value}
                  />
                ))}
              </dl>
            </GameCard>
          </div>

          <div className="min-w-0 space-y-6 lg:col-span-7">
            <GameCard className="space-y-5">
              <h2 className="text-xl font-black italic text-ink-primary">
                {messages.detail.obtainHeading}
              </h2>

              {obtainRows.length > 0 && (
                <dl>
                  {obtainRows.map((row) => (
                    <StatRow
                      key={`${row.label}-${row.value}`}
                      label={row.label}
                      value={row.value}
                    />
                  ))}
                </dl>
              )}

              {recipeDetails?.output && (
                <div className="space-y-3">
                  <h3 className="text-base font-extrabold italic text-ink-primary">
                    {messages.detail.recipeOutput}
                  </h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {renderRelatedItemSlot(
                      recipeDetails.output.entry,
                      locale,
                      dataLang,
                      recipeDetails.output.qty > 1
                        ? `x${recipeDetails.output.qty}`
                        : undefined,
                    )}
                  </div>
                </div>
              )}

              {recipeDetails && recipeDetails.materials.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-base font-extrabold italic text-ink-primary">
                    {messages.detail.recipeMaterials}
                  </h3>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {recipeDetails.materials.map((mat) =>
                      renderRelatedItemSlot(
                        mat.entry,
                        locale,
                        dataLang,
                        `x${mat.qty}`,
                      ),
                    )}
                  </div>
                </div>
              )}

              {relations.producedByRecipes.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-base font-extrabold italic text-ink-primary">
                    {messages.detail.craftedFrom}
                  </h3>
                  {relations.producedByRecipes.map((prod) => (
                    <div
                      key={prod.recipe.id}
                      className="space-y-3 rounded-card bg-cream-bg p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <a
                          href={`/${locale}/items/recipe/${prod.recipe.slug}`}
                          className="text-base font-black italic text-ink-primary underline decoration-yellow-edge decoration-2 underline-offset-4 hover:text-teal"
                        >
                          {t(prod.recipe.name, dataLang) || prod.recipe.slug}
                        </a>
                        {prod.outputQty > 1 && (
                          <Badge variant="yellow">x{prod.outputQty}</Badge>
                        )}
                      </div>

                      {prod.materials.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-xs font-extrabold text-ink-secondary">
                            {messages.detail.recipeMaterials}
                          </p>
                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {prod.materials.map((mat) =>
                              renderRelatedItemSlot(
                                mat.entry,
                                locale,
                                dataLang,
                                `x${mat.qty}`,
                              ),
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {!hasObtainInfo && (
                <p className="text-sm font-bold text-ink-secondary">
                  {messages.detail.unrecorded}
                </p>
              )}
            </GameCard>

            <section className="space-y-5 rounded-card bg-block-sage p-5 shadow-card sm:p-6">
              <h2 className="text-xl font-black italic text-ink-primary">
                {messages.detail.relationsHeading}
              </h2>

              {!hasRelations ? (
                <p className="text-sm font-bold text-ink-primary">
                  {messages.detail.noRelations}
                </p>
              ) : (
                <div className="space-y-5">
                  {relations.lovedBy.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-base font-extrabold italic text-ink-primary">
                        {messages.detail.lovedByHeading}
                      </h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {relations.lovedBy.map((npc) => {
                          const npcName = t(npc.name, dataLang) || npc.slug;
                          const npcRole = getExtraText(npc, "Role", dataLang);
                          return (
                            <GameCard
                              key={npc.id}
                              href={`/${locale}/neighbors/${npc.slug}`}
                              className="flex items-center gap-3 p-3.5"
                            >
                              <NpcAvatar
                                src={getIconUrl(npc)}
                                name={npcName}
                                size="sm"
                                decorative
                              />
                              <div className="min-w-0">
                                <p className="truncate text-base font-black italic text-ink-primary">
                                  {npcName}
                                </p>
                                {npcRole && (
                                  <p className="truncate text-xs font-bold text-ink-secondary">
                                    {npcRole}
                                  </p>
                                )}
                              </div>
                            </GameCard>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {relations.dislikedBy.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-base font-extrabold italic text-ink-primary">
                        {messages.detail.dislikedByHeading}
                      </h3>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {relations.dislikedBy.map((npc) => {
                          const npcName = t(npc.name, dataLang) || npc.slug;
                          const npcRole = getExtraText(npc, "Role", dataLang);
                          return (
                            <GameCard
                              key={npc.id}
                              href={`/${locale}/neighbors/${npc.slug}`}
                              className="flex items-center gap-3 p-3.5"
                            >
                              <NpcAvatar
                                src={getIconUrl(npc)}
                                name={npcName}
                                size="sm"
                                decorative
                              />
                              <div className="min-w-0">
                                <p className="truncate text-base font-black italic text-ink-primary">
                                  {npcName}
                                </p>
                                {npcRole && (
                                  <p className="truncate text-xs font-bold text-ink-secondary">
                                    {npcRole}
                                  </p>
                                )}
                              </div>
                            </GameCard>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {relations.usedInRecipes.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-base font-extrabold italic text-ink-primary">
                        {messages.detail.usedInRecipesHeading}
                      </h3>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {relations.usedInRecipes.map((usage) =>
                          renderRelatedItemSlot(
                            usage.recipe,
                            locale,
                            dataLang,
                            `x${usage.qty}`,
                          ),
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
