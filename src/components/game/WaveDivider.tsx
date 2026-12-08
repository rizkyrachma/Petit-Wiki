export type WaveDividerVariant =
  | "night-to-cream"
  | "cream-to-night"
  | "cream-to-footer"
  | "night-to-footer"
  | "transparent-to-footer";

export interface WaveDividerProps {
  variant: WaveDividerVariant;
  className?: string;
}

const COLORS: Record<WaveDividerVariant, { top: string; bottom: string }> = {
  "night-to-cream": {
    top: "var(--color-night-bottom)",
    bottom: "var(--color-cream-bg)",
  },
  "cream-to-night": {
    top: "var(--color-cream-bg)",
    bottom: "var(--color-night-top)",
  },
  "cream-to-footer": {
    top: "var(--color-cream-bg)",
    bottom: "var(--color-brown-footer)",
  },
  "night-to-footer": {
    top: "var(--color-night-bottom)",
    bottom: "var(--color-brown-footer)",
  },
  "transparent-to-footer": {
    top: "transparent",
    bottom: "var(--color-brown-footer)",
  },
};

export function WaveDivider({ variant, className = "" }: WaveDividerProps) {
  const { top, bottom } = COLORS[variant];

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none ${className}`.trim()}
      style={{ backgroundColor: top }}
    >
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="block h-10 w-full sm:h-14"
      >
        <path
          d="M0,36 C320,82 640,0 960,34 C1180,56 1340,42 1440,24 L1440,72 L0,72 Z"
          fill={bottom}
        />
      </svg>
    </div>
  );
}
