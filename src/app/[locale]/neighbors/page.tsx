import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getExtraText,
  getFactValue,
  getIconUrl,
  getNeighbors,
  t,
} from "@/lib/data";
import {
  formatBirthday,
  getMonthName,
  getNeighborsMessages,
  isSupportedLocale,
  localeToDataLang,
} from "@/lib/i18n";
import {
  NeighborsExplorer,
  type MonthOptionDto,
  type NeighborListItemDto,
  type RoleOptionDto,
} from "./NeighborsExplorer";

function formatGalaxyName(value: string | null): string | null {
  if (!value || value.trim().length === 0) return null;
  const trimmed = value.trim();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) return {};
  const messages = getNeighborsMessages(locale);
  return {
    title: messages.metaTitle,
    description: messages.metaDescription,
  };
}

export default async function NeighborsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const dataLang = localeToDataLang(locale);
  const messages = getNeighborsMessages(locale);
  const rawNeighbors = getNeighbors();

  const monthSet = new Set<number>();
  const roleMap = new Map<string, string>();

  const neighbors: NeighborListItemDto[] = rawNeighbors.map((npc) => {
    const birthday = getFactValue(npc.birthday);
    const birthMonth = birthday?.month ?? null;
    if (birthMonth !== null) {
      monthSet.add(birthMonth);
    }

    const roleEng = getExtraText(npc, "Role", "eng");
    const roleLocalized = getExtraText(npc, "Role", dataLang);
    let roleKey: string | null = null;
    let roleLabel: string | null = null;

    if (roleEng) {
      roleKey = roleEng.toLowerCase();
      roleLabel = roleLocalized ?? roleEng;
      if (!roleMap.has(roleKey)) {
        roleMap.set(roleKey, roleLabel);
      }
    }

    return {
      id: npc.id,
      slug: npc.slug,
      name: t(npc.name, dataLang) || npc.slug,
      roleKey,
      roleLabel,
      description: t(npc.description, dataLang) || messages.unrecorded,
      birthdayLabel: formatBirthday(birthday, locale),
      birthMonth,
      galaxyLabel: formatGalaxyName(getFactValue(npc.galaxy)),
      iconUrl: getIconUrl(npc),
    };
  });

  const monthOptions: MonthOptionDto[] = [...monthSet]
    .sort((a, b) => a - b)
    .map((month) => ({
      month,
      label: getMonthName(month, locale),
    }));

  const roleOptions: RoleOptionDto[] = [...roleMap.entries()]
    .sort((a, b) => a[1].localeCompare(b[1]))
    .map(([key, label]) => ({ key, label }));

  return (
    <section className="bg-night-stars -mt-18 pt-30 pb-24 text-star-white sm:pt-32 lg:-mt-22 lg:pt-36 lg:pb-28">
      <div className="mx-auto max-w-[1180px] space-y-6 px-4 sm:px-6 lg:px-10">
        <h1 className="text-3xl font-black italic text-star-white sm:text-4xl">
          {messages.pageTitle}
        </h1>

        <NeighborsExplorer
          locale={locale}
          neighbors={neighbors}
          monthOptions={monthOptions}
          roleOptions={roleOptions}
          messages={messages}
        />
      </div>
    </section>
  );
}
