import type { ReactNode } from "react";
import { UNRECORDED_LABEL } from "@/lib/format";

export interface StatRowProps {
  label: string;
  value?: ReactNode;
  tone?: "cream" | "night" | "teal";
  className?: string;
}

export function StatRow({
  label,
  value,
  tone = "cream",
  className = "",
}: StatRowProps) {
  const isEmpty =
    value === null ||
    value === undefined ||
    (typeof value === "string" && value.trim().length === 0);

  const labelClass =
    tone === "night"
      ? "text-yellow-soft"
      : tone === "teal"
        ? "text-cream-light"
        : "text-ink-secondary";
  const valueClass =
    tone === "night" || tone === "teal"
      ? "text-star-white"
      : "text-ink-primary";
  const dividerClass =
    tone === "night" || tone === "teal"
      ? "divider-dotted-night"
      : "divider-dotted-cream";

  return (
    <div className={`group py-2 first:pt-0 last:pb-0 ${className}`.trim()}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 group-last:pb-0">
        <dt className={`text-sm font-extrabold ${labelClass}`}>{label}</dt>
        <dd className={`text-base font-extrabold tabular-nums ${valueClass}`}>
          {isEmpty ? UNRECORDED_LABEL : value}
        </dd>
      </div>
      <div className={`${dividerClass} group-last:hidden`} aria-hidden="true" />
    </div>
  );
}
