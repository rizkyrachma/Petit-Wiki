import type { ReactNode } from "react";
import { PillButton } from "@/components/game/PillButton";

export interface InventoryGridProps {
  loading?: boolean;
  loadingCount?: number;
  empty?: boolean;
  emptyMessage?: string;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
  children?: ReactNode;
}

export function InventoryGrid({
  loading = false,
  loadingCount = 6,
  empty = false,
  emptyMessage = "Belum ada item yang cocok dengan filter saat ini.",
  error = null,
  onRetry,
  className = "",
  children,
}: InventoryGridProps) {
  if (loading) {
    return (
      <div
        role="status"
        aria-label="Memuat daftar item"
        className={`grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 ${className}`.trim()}
      >
        {Array.from({ length: loadingCount }, (_, index) => (
          <div
            key={index}
            className="flex flex-col items-center gap-2 rounded-card bg-cream-card p-3 shadow-card"
          >
            <span className="skeleton-cream h-16 w-16 rounded-badge" />
            <span className="skeleton-cream h-3.5 w-3/4 rounded-pill" />
            <span className="skeleton-cream h-4 w-1/2 rounded-pill" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className={`flex flex-col items-center justify-center gap-4 rounded-card bg-cream-card p-8 text-center shadow-card ${className}`.trim()}
      >
        <p className="text-lg font-black italic text-ink-primary">
          Data belum bisa ditampilkan
        </p>
        <p className="max-w-md text-sm font-bold text-ink-secondary">{error}</p>
        {onRetry && (
          <PillButton variant="primary" onClick={onRetry}>
            Coba Lagi
          </PillButton>
        )}
      </div>
    );
  }

  if (empty) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 rounded-card bg-cream-card p-8 text-center shadow-card ${className}`.trim()}
      >
        <svg
          viewBox="0 0 120 90"
          width={96}
          height={72}
          aria-hidden="true"
        >
          <ellipse
            cx="60"
            cy="48"
            rx="46"
            ry="12"
            fill="none"
            stroke="var(--color-yellow-edge)"
            strokeWidth="4"
            transform="rotate(-14 60 48)"
          />
          <circle cx="60" cy="45" r="22" fill="var(--color-teal)" />
          <circle cx="52" cy="39" r="5" fill="var(--color-night-sky)" opacity="0.55" />
          <path
            d="M16 56 C 42 66, 78 58, 104 38"
            fill="none"
            stroke="var(--color-yellow-primary)"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
        <p className="text-base font-extrabold italic text-ink-primary">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 xl:grid-cols-8 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
