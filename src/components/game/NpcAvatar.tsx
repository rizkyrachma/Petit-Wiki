"use client";

import { useEffect, useRef, useState } from "react";
import { getInitials } from "@/lib/format";
import type { IconSize, IconVisualState } from "@/components/game/ItemIcon";

export type NpcAvatarSize =
  | IconSize
  | "dock"
  | "dock-active"
  | "hero"
  | "profile";

const SIZE_PX: Record<NpcAvatarSize, number> = {
  xs: 28,
  sm: 48,
  md: 64,
  lg: 96,
  dock: 52,
  "dock-active": 76,
  hero: 112,
  profile: 160,
};

const SIZE_CLASS: Record<NpcAvatarSize, string> = {
  xs: "h-7 w-7 text-[10px] p-0.5",
  sm: "h-12 w-12 text-sm p-1",
  md: "h-16 w-16 text-base p-1",
  lg: "h-24 w-24 text-2xl p-1",
  dock: "h-[52px] w-[52px] text-xs p-1",
  "dock-active": "h-[76px] w-[76px] text-lg p-1",
  hero: "h-28 w-28 text-3xl p-1.5",
  profile: "h-40 w-40 text-4xl p-2",
};

export interface NpcAvatarProps {
  src: string | null;
  name: string;
  size?: NpcAvatarSize;
  selected?: boolean;
  decorative?: boolean;
  forceState?: "loading" | "error";
  className?: string;
}

export function NpcAvatar({
  src,
  name,
  size = "md",
  selected = false,
  decorative = false,
  forceState,
  className = "",
}: NpcAvatarProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loadRecord, setLoadRecord] = useState<{
    src: string | null;
    status: IconVisualState;
  }>(() => ({
    src,
    status: src ? "loading" : "error",
  }));

  useEffect(() => {
    if (forceState || !src) return;
    const img = imgRef.current;
    if (img && img.complete) {
      setLoadRecord({
        src,
        status: img.naturalWidth > 0 ? "loaded" : "error",
      });
    }
  }, [src, forceState]);

  const currentStatus: IconVisualState =
    loadRecord.src === src ? loadRecord.status : src ? "loading" : "error";

  const effectiveState: IconVisualState = forceState
    ? forceState
    : !src
      ? "error"
      : currentStatus;

  const px = SIZE_PX[size];
  const surfaceClass = selected
    ? "bg-avatar-selected shadow-halo"
    : "bg-avatar-bg";

  return (
    <span
      data-icon-state={effectiveState}
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${surfaceClass} ${SIZE_CLASS[size]} ${className}`.trim()}
    >
      <span className="relative inline-flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-night-top">
        {effectiveState === "loading" && (
          <span
            aria-hidden="true"
            className="absolute inset-1 rounded-full bg-avatar-bg/70"
          />
        )}

        {effectiveState === "error" && (
          <span
            role={decorative ? undefined : "img"}
            aria-label={decorative ? undefined : name}
            aria-hidden={decorative ? "true" : undefined}
            className="inline-flex h-full w-full items-center justify-center font-black italic text-star-white select-none"
          >
            {getInitials(name)}
          </span>
        )}

        {src && effectiveState !== "error" && (
          /* eslint-disable-next-line @next/next/no-img-element -- TECH.md & DESIGN.md 6.11: tag img langsung menuju URL sumber tanpa optimasi server */
          <img
            ref={imgRef}
            src={src}
            alt={decorative ? "" : name}
            width={px}
            height={px}
            loading="lazy"
            decoding="async"
            draggable={false}
            onLoad={() => setLoadRecord({ src, status: "loaded" })}
            onError={() => setLoadRecord({ src, status: "error" })}
            className={`h-full w-full object-contain transition-opacity duration-200 ${
              effectiveState === "loaded" ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </span>
    </span>
  );
}
