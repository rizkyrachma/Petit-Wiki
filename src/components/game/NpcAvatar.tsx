"use client";

import { useEffect, useRef, useState } from "react";
import { getInitials } from "@/lib/format";
import type { IconSize, IconVisualState } from "@/components/game/ItemIcon";

const SIZE_PX: Record<IconSize, number> = {
  sm: 48,
  md: 64,
  lg: 96,
};

const SIZE_CLASS: Record<IconSize, string> = {
  sm: "h-12 w-12 text-sm",
  md: "h-16 w-16 text-base",
  lg: "h-24 w-24 text-2xl",
};

export interface NpcAvatarProps {
  src: string | null;
  name: string;
  size?: IconSize;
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
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full p-1 ${surfaceClass} ${SIZE_CLASS[size]} ${className}`.trim()}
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
