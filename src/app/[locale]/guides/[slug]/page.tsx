import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Badge, GameCard, PillButton, StatRow } from "@/components/game";
import { getGuideBySlug, getGuides, t } from "@/lib/data";
import type { LocalizedText } from "@/lib/schema";
import {
  getGuidesMessages,
  getMonthName,
  isSupportedLocale,
  localeToDataLang,
  SUPPORTED_LOCALES,
  type Locale,
} from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return SUPPORTED_LOCALES.flatMap((locale) =>
    getGuides().map((guide) => ({
      locale,
      slug: guide.slug,
    })),
  );
}

function isSafeHttpsUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);
  let keyIdx = 0;

  while (match !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    if (match[1] !== undefined && match[2] !== undefined) {
      const linkText = match[1];
      const href = match[2].trim();
      if (isSafeHttpsUrl(href)) {
        nodes.push(
          <a
            key={`link-${keyIdx++}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-extrabold text-teal underline decoration-2 underline-offset-4 hover:text-ink-primary"
          >
            {linkText}
          </a>,
        );
      } else {
        nodes.push(
          <span key={`ref-${keyIdx++}`} className="font-extrabold text-ink-primary">
            {linkText}
          </span>,
        );
      }
    } else if (match[3] !== undefined) {
      nodes.push(
        <strong key={`strong-${keyIdx++}`} className="font-black text-ink-primary">
          {match[3]}
        </strong>,
      );
    }
    lastIndex = pattern.lastIndex;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?[\s:-]+\|[\s|:-]+$/.test(trimmed);
}

// ponytail: minimal block parser for API guide markdown (headings, lists, pipe tables, paragraphs); swap to a full parser only if nested blockquotes or code fences appear
function renderGuideNotes(markdown: string): ReactNode[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (trimmed.length === 0) {
      i++;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="pt-2 text-lg font-black italic text-ink-primary"
        >
          {renderInlineMarkdown(trimmed.slice(4))}
        </h3>,
      );
      i++;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      blocks.push(
        <h2
          key={`h2-${i}`}
          className="pt-3 text-2xl font-black italic text-ink-primary"
        >
          {renderInlineMarkdown(trimmed.slice(3))}
        </h2>,
      );
      i++;
      continue;
    }

    if (
      trimmed.startsWith("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableCells(trimmed);
      const startIndex = i;
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseTableCells(lines[i]));
        i++;
      }
      blocks.push(
        <div
          key={`table-${startIndex}`}
          className="overflow-x-auto rounded-slot bg-cream-bg p-2"
        >
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-cream-chip text-ink-primary">
                {headers.map((header, idx) => (
                  <th key={idx} className="px-3 py-2 font-black">
                    {renderInlineMarkdown(header)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIdx) => (
                <tr
                  key={rowIdx}
                  className={rowIdx % 2 === 0 ? "bg-cream-card" : "bg-cream-bg"}
                >
                  {row.map((cell, cellIdx) => (
                    <td
                      key={cellIdx}
                      className="px-3 py-2 font-semibold text-ink-secondary"
                    >
                      {renderInlineMarkdown(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (trimmed.startsWith("- ")) {
      const listStart = i;
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul
          key={`ul-${listStart}`}
          className="list-disc space-y-2 pl-6 text-base leading-relaxed text-ink-secondary"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    const paraStart = i;
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim().length > 0 &&
      !lines[i].trim().startsWith("## ") &&
      !lines[i].trim().startsWith("### ") &&
      !lines[i].trim().startsWith("- ") &&
      !lines[i].trim().startsWith("|")
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p
        key={`p-${paraStart}`}
        className="text-base leading-relaxed text-ink-secondary"
      >
        {renderInlineMarkdown(paraLines.join(" "))}
      </p>,
    );
  }

  return blocks;
}

function formatDate(raw: unknown, locale: Locale): string | null {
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
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale)) return {};
  const guide = getGuideBySlug(slug);
  if (!guide) return {};
  const dataLang = localeToDataLang(locale);
  const messages = getGuidesMessages(locale);
  const title = t(guide.name, dataLang) || guide.slug;
  return {
    title: `${title} | ${messages.detailMetaTitleSuffix}`,
    description: t(guide.description, dataLang) || messages.metaDescription,
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const guide = getGuideBySlug(slug);
  if (!guide) {
    notFound();
  }

  const dataLang = localeToDataLang(locale);
  const messages = getGuidesMessages(locale);
  const raw = guide as Record<string, unknown>;

  const title = t(guide.name, dataLang) || guide.slug;
  const description = t(guide.description, dataLang).trim();
  const notes =
    raw.notes && typeof raw.notes === "object"
      ? t(raw.notes as LocalizedText, dataLang).trim()
      : "";

  const rawCategory =
    raw.category && typeof raw.category === "object" && "value" in raw.category
      ? (raw.category as { value?: unknown }).value
      : null;
  const catKey =
    typeof rawCategory === "string" && rawCategory.trim().length > 0
      ? rawCategory.trim().toLowerCase()
      : "general";
  const categoryLabel =
    catKey === "general"
      ? messages.generalCategory
      : (messages.categoryLabels[catKey] ??
        catKey.charAt(0).toUpperCase() + catKey.slice(1));

  const updatedLabel = formatDate(raw.updatedAt ?? raw.createdAt, locale);

  const extraRows = guide.extra
    .map((row) => ({
      label: t(row.label, dataLang).trim(),
      value: t(row.value, dataLang).trim(),
    }))
    .filter((row) => row.label.length > 0 && row.value.length > 0);

  return (
    <div className="bg-cream-dots pt-8 pb-24 text-ink-primary sm:pt-10 lg:pb-28">
      <div className="mx-auto max-w-[920px] space-y-6 px-4 sm:px-6 lg:px-10">
        <div>
          <PillButton variant="cream" href={`/${locale}/guides`}>
            {messages.backToGuides}
          </PillButton>
        </div>

        <GameCard className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant="teal">{categoryLabel}</Badge>
            {updatedLabel && (
              <Badge variant="cream">
                {messages.updatedLabel}: {updatedLabel}
              </Badge>
            )}
          </div>

          <h1 className="text-3xl font-black italic text-ink-primary sm:text-4xl">
            {title}
          </h1>

          {description.length > 0 && (
            <p className="text-base font-bold leading-relaxed text-ink-secondary">
              {description}
            </p>
          )}
        </GameCard>

        {extraRows.length > 0 && (
          <GameCard>
            <dl>
              {extraRows.map((row) => (
                <StatRow
                  key={`${row.label}-${row.value}`}
                  label={row.label}
                  value={row.value}
                />
              ))}
            </dl>
          </GameCard>
        )}

        <GameCard className="space-y-4">
          {notes.length > 0 ? (
            renderGuideNotes(notes)
          ) : (
            <p className="text-sm font-bold text-ink-secondary">
              {messages.noNotes}
            </p>
          )}
        </GameCard>
      </div>
    </div>
  );
}
