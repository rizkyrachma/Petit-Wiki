"use client";

import { useState, type ReactNode } from "react";

export interface FrameSlide {
  id: string;
  title: string;
  caption?: string;
  content: ReactNode;
}

export interface FrameCardProps {
  slides: readonly FrameSlide[];
  className?: string;
}

export function FrameCard({ slides, className = "" }: FrameCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (slides.length === 0) return null;

  const safeIndex = activeIndex % slides.length;
  const current = slides[safeIndex];
  const hasMultiple = slides.length > 1;

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <div className={`space-y-4 ${className}`.trim()}>
      <div className="relative flex items-center gap-2 sm:gap-3">
        {hasMultiple && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Slide sebelumnya"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-cream-card text-ink-primary shadow-card transition-transform duration-150 ease-snappy hover:-translate-y-0.5 active:translate-y-1 active:shadow-card-press"
          >
            <svg viewBox="0 0 20 20" width={16} height={16} aria-hidden="true">
              <path fill="currentColor" d="M13 4L6 10l7 6V4z" />
            </svg>
          </button>
        )}

        <div className="w-full overflow-hidden rounded-frame bg-cream-card p-2 shadow-frame">
          <div className="relative aspect-video w-full overflow-hidden rounded-card">
            {current.content}
          </div>
          {current.caption && (
            <div className="px-4 py-3">
              <p className="text-base font-extrabold italic text-ink-primary">
                {current.title}
              </p>
              <p className="text-sm font-bold text-ink-secondary">
                {current.caption}
              </p>
            </div>
          )}
        </div>

        {hasMultiple && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Slide berikutnya"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-cream-card text-ink-primary shadow-card transition-transform duration-150 ease-snappy hover:-translate-y-0.5 active:translate-y-1 active:shadow-card-press"
          >
            <svg viewBox="0 0 20 20" width={16} height={16} aria-hidden="true">
              <path fill="currentColor" d="M7 4l7 6-7 6V4z" />
            </svg>
          </button>
        )}
      </div>

      {hasMultiple && (
        <div
          className="flex items-center justify-center gap-2"
          role="tablist"
          aria-label="Pilih slide"
        >
          {slides.map((slide, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Tampilkan ${slide.title}`}
                onClick={() => setActiveIndex(index)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full"
              >
                <span
                  className={`block h-3 rounded-pill transition-all duration-200 ease-standard ${
                    isActive
                      ? "w-7 bg-avatar-selected"
                      : "w-3 bg-cream-divider hover:bg-ink-secondary"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
