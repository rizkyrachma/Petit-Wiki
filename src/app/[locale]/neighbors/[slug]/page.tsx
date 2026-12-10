import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Badge,
  ChipList,
  GameCard,
  ItemIcon,
  NpcAvatar,
  QUALITY_META,
  WaveDivider,
} from "@/components/game";
import {
  getClothing,
  getExtraText,
  getFactValue,
  getIconUrl,
  getNeighborBySlug,
  getNeighbors,
  getQuality,
  getRecipes,
  splitList,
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

function formatGalaxyName(value: string | null): string | null {
  if (!value || value.trim().length === 0) return null;
  const trimmed = value.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

function stripLeadingPrefix(value: string, prefixes: readonly string[]): string {
  let cleaned = value.trim();
  for (const prefix of prefixes) {
    const pattern = new RegExp(`^${prefix}\\s*:\\s*`, "i");
    cleaned = cleaned.replace(pattern, "").trim();
  }
  return cleaned;
}

function parseVoyageSkills(raw: string | null): {
  expert: string[];
  hobby: string[];
} {
  if (!raw || raw.trim().length === 0) return { expert: [], hobby: [] };
  const expert: string[] = [];
  const hobby: string[] = [];

  for (const segment of raw.split(";")) {
    const trimmed = segment.trim();
    if (!trimmed) continue;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) {
      expert.push(...splitList(trimmed));
      continue;
    }
    const label = trimmed.slice(0, colonIdx).trim().toLowerCase();
    const items = splitList(trimmed.slice(colonIdx + 1));
    if (
      label.includes("hobi") ||
      label.includes("enthusiast") ||
      label.includes("hobby")
    ) {
      hobby.push(...items);
    } else {
      expert.push(...items);
    }
  }

  return { expert, hobby };
}

function isSafeHttpsUrl(raw: unknown): raw is string {
  if (typeof raw !== "string") return false;
  try {
    return new URL(raw).protocol === "https:";
  } catch {
    return false;
  }
}

function getExtraWithHref(
  npc: { extra: readonly { label: Record<string, string>; value: Record<string, string>; href?: unknown }[] },
  engLabel: string,
  dataLang: "ind" | "eng",
): { text: string; href: string | null } | null {
  const target = engLabel.trim().toLowerCase();
  const found = npc.extra.find(
    (item) => item.label.eng?.trim().toLowerCase() === target,
  );
  if (!found) return null;
  const text = t(found.value, dataLang).trim();
  if (!text) return null;
  return {
    text,
    href: isSafeHttpsUrl(found.href) ? found.href : null,
  };
}

function BirthdayCakeIcon() {
  return (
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
      <rect
        x="4"
        y="13.4"
        width="12"
        height="4"
        rx="1.6"
        fill="currentColor"
        opacity="0.85"
      />
    </svg>
  );
}

function EmptyGiftsPlanet() {
  return (
    <svg
      viewBox="0 0 96 64"
      width={72}
      height={48}
      aria-hidden="true"
      className="mx-auto"
    >
      <ellipse
        cx="48"
        cy="34"
        rx="36"
        ry="10"
        fill="none"
        stroke="var(--color-yellow-soft)"
        strokeWidth="4"
        transform="rotate(-12 48 34)"
      />
      <circle cx="48" cy="32" r="18" fill="var(--color-teal)" />
      <circle cx="42" cy="26" r="4" fill="var(--color-cream-light)" opacity="0.35" />
      <circle cx="78" cy="14" r="3" fill="var(--color-star-gold)" />
      <circle cx="18" cy="18" r="2.2" fill="var(--color-yellow-primary)" />
    </svg>
  );
}

function renderGiftCard(
  entry: WikiEntry,
  locale: "id" | "en",
  dataLang: "ind" | "eng",
) {
  const itemName = t(entry.name, dataLang) || entry.slug;
  const quality =
    entry.kind === "furniture" ? getQuality(entry, dataLang) : null;
  const hasKnownQuality = Boolean(quality && quality.key !== "unknown");
  const tintClass =
    hasKnownQuality && quality
      ? QUALITY_META[quality.key].tintClass
      : "bg-cream-bg";
  const shimmerClass =
    hasKnownQuality && quality && QUALITY_META[quality.key].shimmer
      ? "quality-shimmer"
      : "";

  return (
    <a
      key={entry.id}
      href={`/${locale}/items/${entry.kind}/${entry.slug}`}
      className="group flex min-h-11 flex-col items-center gap-2.5 rounded-card bg-cream-bg p-3.5 text-center transition-transform duration-150 ease-snappy hover:-translate-y-0.5 hover:bg-cream-chip active:translate-y-0.5"
    >
      <div
        className={`relative flex h-26 w-26 shrink-0 items-center justify-center rounded-slot bg-gradient-to-b from-star-white/35 to-transparent ${tintClass} ${shimmerClass}`}
      >
        <ItemIcon
          src={getIconUrl(entry)}
          name={itemName}
          size="lg"
          bgClass="bg-transparent"
          decorative
        />
      </div>
      <span className="line-clamp-2 text-sm font-extrabold leading-snug text-ink-primary">
        {itemName}
      </span>
      {hasKnownQuality && quality && (
        <span className="sr-only">{quality.label}</span>
      )}
    </a>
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

  const allNeighbors = getNeighbors();
  const currentIndex = allNeighbors.findIndex((item) => item.slug === slug);
  const npc = currentIndex >= 0 ? allNeighbors[currentIndex] : getNeighborBySlug(slug);
  if (!npc) {
    notFound();
  }

  const prevNpc =
    allNeighbors[(currentIndex - 1 + allNeighbors.length) % allNeighbors.length];
  const nextNpc = allNeighbors[(currentIndex + 1) % allNeighbors.length];

  const dataLang = localeToDataLang(locale);
  const messages = getNeighborsMessages(locale);
  const name = t(npc.name, dataLang) || npc.slug;
  const role = getExtraText(npc, "Role", dataLang);
  const service = getExtraText(npc, "Service", dataLang);
  const description = t(npc.description, dataLang).trim();
  const birthdayFact = getFactValue(npc.birthday);
  const birthday = formatBirthday(birthdayFact, locale);

  const galaxy = formatGalaxyName(getFactValue(npc.galaxy));
  const unlockRaw = getFactValue(npc.unlock);
  const unlock =
    unlockRaw && t(unlockRaw, dataLang).trim().length > 0
      ? t(unlockRaw, dataLang).trim()
      : null;

  const lucaFruit = getExtraText(npc, "Luca Fruit", dataLang);
  const seasonal = getExtraText(npc, "Seasonal Neighbor", dataLang);
  const englishVoice = getExtraWithHref(npc, "English voice", dataLang);
  const japaneseVoice = getExtraWithHref(npc, "Japanese voice", dataLang);

  const rawProfileFields: {
    label: string;
    value: string | null;
    href?: string | null;
  }[] = [
    { label: messages.stats.galaxy, value: galaxy },
    { label: messages.stats.unlock, value: unlock },
    { label: messages.stats.lucaFruit, value: lucaFruit },
    { label: messages.stats.seasonal, value: seasonal },
    ...(englishVoice
      ? [
          {
            label: messages.stats.englishVoice,
            value: englishVoice.text,
            href: englishVoice.href,
          },
        ]
      : []),
    ...(japaneseVoice
      ? [
          {
            label: messages.stats.japaneseVoice,
            value: japaneseVoice.text,
            href: japaneseVoice.href,
          },
        ]
      : []),
  ];

  const recordedProfileRows = rawProfileFields.filter(
    (row): row is { label: string; value: string; href?: string | null } =>
      Boolean(row.value),
  );
  const unrecordedProfileRows = rawProfileFields.filter((row) => !row.value);

  const gifts = getNeighborGifts(npc.id);

  const voyageSkillsRaw = getExtraText(npc, "Voyage skills", dataLang);
  const { expert: expertSkills, hobby: hobbySkills } =
    parseVoyageSkills(voyageSkillsRaw);

  const secretRecipeRaw = getExtraText(npc, "Secret Recipe", dataLang);
  const secretRecipeEng = getExtraText(npc, "Secret Recipe", "eng");
  const secretRecipeName = secretRecipeRaw
    ? stripLeadingPrefix(secretRecipeRaw, ["Resep Rahasia", "Secret Recipe"])
    : null;
  const secretRecipeLookup = secretRecipeEng
    ? stripLeadingPrefix(secretRecipeEng, ["Secret Recipe", "Resep Rahasia"]).toLowerCase()
    : null;
  const matchedRecipe = secretRecipeLookup
    ? (getRecipes().find(
        (r) => (r.name.eng?.trim().toLowerCase() ?? "") === secretRecipeLookup,
      ) ?? null)
    : null;

  const bffOutfitRaw = getExtraText(npc, "BFF Outfit", dataLang);
  const bffOutfitEng = getExtraText(npc, "BFF Outfit", "eng");
  const bffOutfitName = bffOutfitRaw
    ? stripLeadingPrefix(bffOutfitRaw, ["BFF Outfit"])
    : null;
  const bffOutfitLookup = bffOutfitEng
    ? stripLeadingPrefix(bffOutfitEng, ["BFF Outfit"]).toLowerCase()
    : null;
  const matchedOutfit = bffOutfitLookup
    ? (getClothing().find(
        (c) => (c.name.eng?.trim().toLowerCase() ?? "") === bffOutfitLookup,
      ) ?? null)
    : null;

  const nicknames = getExtraText(npc, "Nicknames for you", dataLang);

  const hasRelationsAndSecrets = Boolean(
    expertSkills.length > 0 ||
      hobbySkills.length > 0 ||
      secretRecipeName ||
      bffOutfitName ||
      nicknames,
  );

  const alsoLikes = getExtraText(npc, "Also likes", dataLang);
  const alsoDislikes = getExtraText(npc, "Also dislikes", dataLang);
  const favoriteHomeStyle = getExtraText(npc, "Favorite home style", dataLang);
  const favoritePastimes = getExtraText(npc, "Favorite pastimes", dataLang);
  const hasAnyPreferences = Boolean(
    alsoLikes || alsoDislikes || favoriteHomeStyle || favoritePastimes,
  );

  return (
    <div className="bg-cream-dots text-ink-primary">
      <section className="bg-night-stars -mt-18 pt-24 pb-8 text-star-white sm:pt-28 sm:pb-10 lg:-mt-22 lg:pt-30 lg:pb-11">
        <div className="mx-auto max-w-[1100px] space-y-5 px-4 sm:px-6 lg:px-10">
          <div>
            <a
              href={`/${locale}/neighbors`}
              className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-night-top/75 px-4 py-2 text-sm font-extrabold italic text-star-white shadow-card transition-transform duration-150 ease-snappy hover:-translate-y-0.5 hover:bg-night-top active:translate-y-0.5"
            >
              <span aria-hidden="true">‹</span>
              <span>{messages.backToNeighbors}</span>
            </a>
          </div>

          <div className="flex flex-col-reverse gap-6 min-[900px]:flex-row min-[900px]:items-center min-[900px]:justify-between">
            <div className="min-w-0 flex-1 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-4xl font-black italic text-star-white sm:text-5xl">
                  {name}
                </h1>
                {role && <Badge variant="teal">{role}</Badge>}
              </div>

              {description.length > 0 && (
                <p className="max-w-2xl line-clamp-4 text-base leading-relaxed text-cream-light">
                  {description}
                </p>
              )}

              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-pill bg-night-top/80 px-4 py-2 text-sm font-extrabold text-cream-light">
                  <BirthdayCakeIcon />
                  <span className="sr-only">{messages.stats.birthday}: </span>
                  <span>{birthday}</span>
                </span>
                {service && (
                  <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-pill bg-night-top/80 px-4 py-2 text-sm font-extrabold text-yellow-soft">
                    <span>
                      {messages.stats.service}: {service}
                    </span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex shrink-0 justify-center min-[900px]:justify-end">
              <NpcAvatar
                src={getIconUrl(npc)}
                name={name}
                size="profile"
                selected
              />
            </div>
          </div>
        </div>
      </section>

      <WaveDivider variant="night-to-cream" />

      <div className="mx-auto max-w-[1100px] px-4 pt-8 pb-20 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-6 min-[900px]:grid-cols-12 min-[900px]:items-start">
          <section
            id="hadiah"
            className="order-1 min-w-0 space-y-6 min-[900px]:col-span-8 min-[900px]:col-start-1 min-[900px]:row-start-1"
          >
            <GameCard className="space-y-4">
              <h2 className="text-xl font-black italic text-ink-primary">
                {messages.lovedGiftsHeading}
              </h2>
              {gifts.loved.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {gifts.loved.map((entry) =>
                    renderGiftCard(entry, locale, dataLang),
                  )}
                </div>
              ) : (
                <div className="space-y-2 rounded-card bg-cream-bg px-5 py-7 text-center">
                  <EmptyGiftsPlanet />
                  <p className="text-base font-black italic text-ink-primary">
                    {messages.giftsEmptyTitle}
                  </p>
                  <p className="mx-auto max-w-sm text-sm font-bold text-ink-secondary">
                    {messages.giftsEmptyDescription}
                  </p>
                </div>
              )}
            </GameCard>

            {gifts.disliked.length > 0 && (
              <GameCard className="space-y-4">
                <h2 className="text-xl font-black italic text-ink-primary">
                  {messages.dislikedGiftsHeading}
                </h2>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {gifts.disliked.map((entry) =>
                    renderGiftCard(entry, locale, dataLang),
                  )}
                </div>
              </GameCard>
            )}
          </section>

          <aside
            id="profil"
            className="order-2 min-w-0 min-[900px]:col-span-4 min-[900px]:col-start-9 min-[900px]:row-span-3 min-[900px]:row-start-1 min-[900px]:self-start"
          >
            <GameCard className="space-y-4">
              <h2 className="text-xl font-black italic text-ink-primary">
                {messages.profileHeading}
              </h2>

              {recordedProfileRows.length > 0 && (
                <dl className="space-y-3">
                  {recordedProfileRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-baseline gap-3 text-left"
                    >
                      <dt className="w-[130px] shrink-0 text-sm font-extrabold text-ink-secondary">
                        {row.label}
                      </dt>
                      <dd className="min-w-0 flex-1 text-sm font-bold text-ink-primary">
                        {row.href ? (
                          <a
                            href={row.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-teal underline decoration-2 underline-offset-4 hover:text-ink-primary"
                          >
                            {row.value}
                          </a>
                        ) : (
                          row.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {unrecordedProfileRows.length > 0 && (
                <details className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-slot bg-cream-bg px-3.5 py-2 text-xs font-extrabold text-ink-secondary transition-colors hover:bg-cream-chip">
                    <span
                      aria-hidden="true"
                      className="inline-block transition-transform duration-150 group-open:rotate-90"
                    >
                      ▸
                    </span>
                    <span>
                      {unrecordedProfileRows.length}{" "}
                      {messages.unrecordedDisclosureSuffix}
                    </span>
                  </summary>
                  <dl className="mt-3 space-y-2.5 rounded-slot bg-cream-bg p-3.5">
                    {unrecordedProfileRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-baseline gap-3 text-left"
                      >
                        <dt className="w-[130px] shrink-0 text-xs font-extrabold text-ink-secondary">
                          {row.label}
                        </dt>
                        <dd className="min-w-0 flex-1 text-xs font-bold text-ink-secondary">
                          {messages.unrecorded}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </details>
              )}
            </GameCard>
          </aside>

          {hasRelationsAndSecrets && (
            <section
              id="hubungan"
              className="order-3 min-w-0 min-[900px]:col-span-8 min-[900px]:col-start-1 min-[900px]:row-start-2"
            >
              <GameCard className="space-y-5">
                <h2 className="text-xl font-black italic text-ink-primary">
                  {messages.relationsHeading}
                </h2>

                {(expertSkills.length > 0 || hobbySkills.length > 0) && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {expertSkills.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-extrabold italic text-ink-primary">
                          {messages.expertSkillLabel}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {expertSkills.map((skill) => (
                            <span
                              key={`expert-${skill}`}
                              className="inline-flex min-h-9 items-center rounded-pill bg-block-sage px-3.5 py-1 text-xs font-extrabold text-ink-primary"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {hobbySkills.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-extrabold italic text-ink-primary">
                          {messages.hobbySkillLabel}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {hobbySkills.map((skill) => (
                            <span
                              key={`hobby-${skill}`}
                              className="inline-flex min-h-9 items-center rounded-pill bg-cream-chip px-3.5 py-1 text-xs font-extrabold text-ink-primary"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {(secretRecipeName || bffOutfitName) && (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {secretRecipeName &&
                      (matchedRecipe ? (
                        <a
                          href={`/${locale}/items/recipe/${matchedRecipe.slug}`}
                          className="flex min-h-18 items-center gap-3.5 rounded-card bg-cream-bg p-3.5 transition-transform duration-150 ease-snappy hover:-translate-y-0.5 hover:bg-cream-chip active:translate-y-0.5"
                        >
                          <ItemIcon
                            src={getIconUrl(matchedRecipe)}
                            name={secretRecipeName}
                            size="md"
                            bgClass="bg-block-honey"
                            decorative
                          />
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-xs font-extrabold text-ink-secondary">
                              {messages.stats.secretRecipe}
                            </p>
                            <p className="truncate text-base font-black italic text-ink-primary">
                              {secretRecipeName}
                            </p>
                            <p className="text-xs font-extrabold text-teal">
                              {messages.recipeCardAction}
                            </p>
                          </div>
                        </a>
                      ) : (
                        <div className="flex min-h-18 items-center gap-3.5 rounded-card bg-cream-bg p-3.5">
                          <ItemIcon
                            src={null}
                            name={secretRecipeName}
                            size="md"
                            bgClass="bg-block-honey"
                            decorative
                          />
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-xs font-extrabold text-ink-secondary">
                              {messages.stats.secretRecipe}
                            </p>
                            <p className="truncate text-base font-black italic text-ink-primary">
                              {secretRecipeName}
                            </p>
                          </div>
                        </div>
                      ))}

                    {bffOutfitName &&
                      (matchedOutfit ? (
                        <a
                          href={`/${locale}/items/clothing/${matchedOutfit.slug}`}
                          className="flex min-h-18 items-center gap-3.5 rounded-card bg-cream-bg p-3.5 transition-transform duration-150 ease-snappy hover:-translate-y-0.5 hover:bg-cream-chip active:translate-y-0.5"
                        >
                          <ItemIcon
                            src={getIconUrl(matchedOutfit)}
                            name={bffOutfitName}
                            size="md"
                            bgClass="bg-block-blue"
                            decorative
                          />
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-xs font-extrabold text-ink-secondary">
                              {messages.stats.bffOutfit}
                            </p>
                            <p className="truncate text-base font-black italic text-ink-primary">
                              {bffOutfitName}
                            </p>
                            <p className="text-xs font-extrabold text-teal">
                              {messages.outfitCardAction}
                            </p>
                          </div>
                        </a>
                      ) : (
                        <div className="flex min-h-18 items-center gap-3.5 rounded-card bg-cream-bg p-3.5">
                          <ItemIcon
                            src={null}
                            name={bffOutfitName}
                            size="md"
                            bgClass="bg-block-blue"
                            decorative
                          />
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <p className="text-xs font-extrabold text-ink-secondary">
                              {messages.stats.bffOutfit}
                            </p>
                            <p className="truncate text-base font-black italic text-ink-primary">
                              {bffOutfitName}
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                )}

                {nicknames && (
                  <ChipList title={messages.nicknamesLabel} text={nicknames} />
                )}
              </GameCard>
            </section>
          )}

          {hasAnyPreferences && (
            <section
              id="preferensi"
              className="order-4 min-w-0 min-[900px]:col-span-8 min-[900px]:col-start-1 min-[900px]:row-start-3"
            >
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
            </section>
          )}
        </div>

        <div className="divider-dotted-cream my-8" aria-hidden="true" />

        <nav
          aria-label={messages.neighborNavAria}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {prevNpc && (
            <GameCard
              href={`/${locale}/neighbors/${prevNpc.slug}`}
              className="flex min-h-18 items-center gap-3.5 p-4"
            >
              <NpcAvatar
                src={getIconUrl(prevNpc)}
                name={t(prevNpc.name, dataLang) || prevNpc.slug}
                size="sm"
                decorative
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-ink-secondary">
                  ‹ {messages.prevNeighborAria}
                </p>
                <p className="truncate text-lg font-black italic text-ink-primary">
                  {t(prevNpc.name, dataLang) || prevNpc.slug}
                </p>
              </div>
            </GameCard>
          )}

          {nextNpc && (
            <GameCard
              href={`/${locale}/neighbors/${nextNpc.slug}`}
              className="flex min-h-18 items-center justify-end gap-3.5 p-4 text-right"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold text-ink-secondary">
                  {messages.nextNeighborAria} ›
                </p>
                <p className="truncate text-lg font-black italic text-ink-primary">
                  {t(nextNpc.name, dataLang) || nextNpc.slug}
                </p>
              </div>
              <NpcAvatar
                src={getIconUrl(nextNpc)}
                name={t(nextNpc.name, dataLang) || nextNpc.slug}
                size="sm"
                decorative
              />
            </GameCard>
          )}
        </nav>
      </div>
    </div>
  );
}
