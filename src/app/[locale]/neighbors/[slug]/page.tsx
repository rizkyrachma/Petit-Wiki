import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Badge,
  ChipList,
  GameCard,
  ItemSlot,
  NpcAvatar,
  PillButton,
  StatRow,
  WaveDivider,
} from "@/components/game";
import {
  getExtraText,
  getFactValue,
  getIconUrl,
  getNeighborBySlug,
  getNeighbors,
  getQuality,
  t,
  type WikiEntry,
} from "@/lib/data";
import {
  formatBirthday,
  getNeighborsMessages,
  isSupportedLocale,
  localeToDataLang,
  SUPPORTED_LOCALES,
} from "@/lib/i18n";
import { getNeighborGifts } from "@/lib/relations";

export const dynamicParams = false;

export function generateStaticParams() {
  const neighbors = getNeighbors();
  return SUPPORTED_LOCALES.flatMap((locale) =>
    neighbors.map((npc) => ({
      locale,
      slug: npc.slug,
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale)) return {};
  const npc = getNeighborBySlug(slug);
  if (!npc) return {};

  const dataLang = localeToDataLang(locale);
  const messages = getNeighborsMessages(locale);
  const name = t(npc.name, dataLang) || npc.slug;
  const description = t(npc.description, dataLang) || messages.metaDescription;

  return {
    title: `${name} | ${messages.detailMetaTitleSuffix}`,
    description,
  };
}

function formatGalaxyName(value: string | null, fallback: string): string {
  if (!value || value.trim().length === 0) return fallback;
  const trimmed = value.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function renderGiftSlot(
  entry: WikiEntry,
  locale: "id" | "en",
  dataLang: "ind" | "eng",
) {
  const quality =
    entry.kind === "furniture" ? getQuality(entry, dataLang) : null;

  return (
    <ItemSlot
      key={entry.id}
      name={t(entry.name, dataLang) || entry.slug}
      iconUrl={getIconUrl(entry)}
      qualityKey={quality?.key}
      qualityLabel={quality?.label}
      href={`/${locale}/items/${entry.kind}/${entry.slug}`}
    />
  );
}

export default async function NeighborDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const npc = getNeighborBySlug(slug);
  if (!npc) {
    notFound();
  }

  const dataLang = localeToDataLang(locale);
  const messages = getNeighborsMessages(locale);
  const name = t(npc.name, dataLang) || npc.slug;
  const role = getExtraText(npc, "Role", dataLang) ?? messages.unrecorded;
  const description = t(npc.description, dataLang) || messages.unrecorded;
  const birthday = formatBirthday(getFactValue(npc.birthday), locale);
  const galaxy = formatGalaxyName(
    getFactValue(npc.galaxy),
    messages.unrecorded,
  );

  const unlockRaw = getFactValue(npc.unlock);
  const unlock =
    unlockRaw && t(unlockRaw, dataLang).trim().length > 0
      ? t(unlockRaw, dataLang).trim()
      : messages.unrecorded;

  const optionalStats = [
    { label: messages.stats.service, value: getExtraText(npc, "Service", dataLang) },
    {
      label: messages.stats.voyageSkills,
      value: getExtraText(npc, "Voyage skills", dataLang),
    },
    {
      label: messages.stats.secretRecipe,
      value: getExtraText(npc, "Secret Recipe", dataLang),
    },
    {
      label: messages.stats.bffOutfit,
      value: getExtraText(npc, "BFF Outfit", dataLang),
    },
    {
      label: messages.stats.lucaFruit,
      value: getExtraText(npc, "Luca Fruit", dataLang),
    },
    {
      label: messages.stats.seasonal,
      value: getExtraText(npc, "Seasonal Neighbor", dataLang),
    },
  ].filter((row): row is { label: string; value: string } => Boolean(row.value));

  const gifts = getNeighborGifts(npc.id);

  const alsoLikes = getExtraText(npc, "Also likes", dataLang);
  const alsoDislikes = getExtraText(npc, "Also dislikes", dataLang);
  const favoriteHomeStyle = getExtraText(npc, "Favorite home style", dataLang);
  const favoritePastimes = getExtraText(npc, "Favorite pastimes", dataLang);
  const hasAnyPreferences = Boolean(
    alsoLikes || alsoDislikes || favoriteHomeStyle || favoritePastimes,
  );

  return (
    <div className="bg-cream-dots text-ink-primary">
      <section className="bg-night-stars -mt-18 pt-30 pb-12 text-star-white sm:pt-32 lg:-mt-22 lg:pt-36 lg:pb-14">
        <div className="mx-auto max-w-[1180px] space-y-6 px-4 sm:px-6 lg:px-10">
          <div>
            <PillButton variant="dark" href={`/${locale}/neighbors`}>
              {messages.backToNeighbors}
            </PillButton>
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="min-w-0 space-y-4 lg:col-span-8">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-4xl font-black italic text-star-white sm:text-5xl">
                  {name}
                </h1>
                <Badge variant="teal">{role}</Badge>
              </div>
              <div className="divider-dotted-night" aria-hidden="true" />
              <p className="max-w-2xl text-base leading-relaxed text-cream-light">
                {description}
              </p>
            </div>

            <div className="flex flex-col items-center gap-3 lg:col-span-4">
              <NpcAvatar
                src={getIconUrl(npc)}
                name={name}
                size="lg"
                selected
              />
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-cream-light">
                <svg
                  viewBox="0 0 20 20"
                  width={15}
                  height={15}
                  aria-hidden="true"
                  className="shrink-0 text-star-gold"
                >
                  <path
                    d="M10 2.2 C11 3.4 11.5 4.2 11.5 5 A1.5 1.5 0 0 1 8.5 5 C8.5 4.2 9 3.4 10 2.2 Z"
                    fill="currentColor"
                  />
                  <rect x="9.1" y="6.8" width="1.8" height="2.4" rx="0.8" fill="currentColor" />
                  <rect x="3.5" y="9.2" width="13" height="3.2" rx="1.6" fill="currentColor" />
                  <rect x="4" y="13.4" width="12" height="4" rx="1.6" fill="currentColor" opacity="0.85" />
                </svg>
                <span className="sr-only">{messages.stats.birthday}: </span>
                <span>{birthday}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <WaveDivider variant="night-to-cream" />

      <div className="mx-auto grid max-w-[1180px] gap-8 px-4 pt-10 pb-24 sm:px-6 lg:grid-cols-12 lg:items-start lg:px-10">
        <div className="min-w-0 space-y-6 lg:col-span-5">
          <GameCard className="space-y-3">
            <h2 className="text-xl font-black italic text-ink-primary">
              {messages.profileHeading}
            </h2>
            <dl>
              <StatRow label={messages.stats.role} value={role} />
              <StatRow label={messages.stats.birthday} value={birthday} />
              <StatRow label={messages.stats.galaxy} value={galaxy} />
              <StatRow label={messages.stats.unlock} value={unlock} />
              {optionalStats.map((row) => (
                <StatRow key={row.label} label={row.label} value={row.value} />
              ))}
            </dl>
          </GameCard>

          {hasAnyPreferences && (
            <GameCard className="space-y-4">
              <h2 className="text-xl font-black italic text-ink-primary">
                {messages.preferencesHeading}
              </h2>
              <ChipList
                title={messages.preferences.alsoLikes}
                text={alsoLikes}
              />
              <ChipList
                title={messages.preferences.alsoDislikes}
                text={alsoDislikes}
              />
              <ChipList
                title={messages.preferences.favoriteHomeStyle}
                text={favoriteHomeStyle}
              />
              <ChipList
                title={messages.preferences.favoritePastimes}
                text={favoritePastimes}
              />
            </GameCard>
          )}
        </div>

        <div className="min-w-0 space-y-6 lg:col-span-7">
          <GameCard className="space-y-4">
            <h2 className="text-xl font-black italic text-ink-primary">
              {messages.lovedGiftsHeading}
            </h2>
            {gifts.loved.length > 0 ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {gifts.loved.map((entry) =>
                  renderGiftSlot(entry, locale, dataLang),
                )}
              </div>
            ) : (
              <p className="text-sm font-bold text-ink-secondary">
                {messages.unrecorded}
              </p>
            )}
          </GameCard>

          {gifts.disliked.length > 0 && (
            <GameCard className="space-y-4">
              <h2 className="text-xl font-black italic text-ink-primary">
                {messages.dislikedGiftsHeading}
              </h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {gifts.disliked.map((entry) =>
                  renderGiftSlot(entry, locale, dataLang),
                )}
              </div>
            </GameCard>
          )}
        </div>
      </div>
    </div>
  );
}
