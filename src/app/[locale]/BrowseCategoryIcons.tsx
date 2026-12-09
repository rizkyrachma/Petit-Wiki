export type CustomCategoryIconKind =
  | "furniture-sets"
  | "outfit-sets"
  | "islets"
  | "starsea-call"
  | "shops"
  | "market"
  | "calendar"
  | "news"
  | "systems"
  | "data"
  | "guides"
  | "tools"
  | "changelog";

export function BrowseHeadingIcon() {
  return (
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-leaf text-star-white">
      <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true">
        <circle
          cx="12"
          cy="12"
          r="8.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
        <polygon
          points="15.5,8.5 13.4,13.4 8.5,15.5 10.6,10.6"
          fill="var(--color-yellow-primary)"
        />
        <circle cx="12" cy="12" r="1.4" fill="var(--color-ink-primary)" />
      </svg>
    </span>
  );
}

export function CustomCategorySvgIcon({ kind }: { kind: CustomCategoryIconKind }) {
  switch (kind) {
    case "furniture-sets":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <rect
            x="6"
            y="10"
            width="36"
            height="28"
            rx="7"
            fill="var(--color-cream-light)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2.2"
          />
          <rect x="11" y="15" width="12" height="10" rx="2" fill="var(--color-block-sage)" />
          <rect x="25" y="15" width="12" height="10" rx="2" fill="var(--color-leaf)" opacity="0.7" />
          <rect x="11" y="27" width="18" height="6" rx="2" fill="var(--color-block-honey)" />
          <circle cx="34" cy="30" r="3" fill="var(--color-yellow-primary)" />
        </svg>
      );

    case "outfit-sets":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <path
            d="M17 16 C17 10, 31 10, 31 16"
            fill="none"
            stroke="var(--color-ink-primary)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <rect
            x="11"
            y="16"
            width="26"
            height="24"
            rx="6"
            fill="var(--color-cream-light)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2.2"
          />
          <rect x="23" y="16" width="14" height="24" rx="5" fill="var(--color-cream-chip)" />
          <path
            d="M24 22 L25.8 25.8 L30 26.4 L27 29.3 L27.7 33.4 L24 31.4 L20.3 33.4 L21 29.3 L18 26.4 L22.2 25.8 Z"
            fill="var(--color-yellow-primary)"
            stroke="var(--color-ink-primary)"
            strokeWidth="1.4"
          />
          <circle cx="34" cy="21" r="2.2" fill="var(--color-orange)" />
        </svg>
      );

    case "islets":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <path
            d="M7 13 L18 9 L30 13 L41 9 L41 35 L30 39 L18 35 L7 39 Z"
            fill="var(--color-block-honey)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M18 9 V35 M30 13 V39"
            stroke="var(--color-ink-secondary)"
            strokeWidth="1.4"
            strokeDasharray="3 3"
          />
          <ellipse cx="26" cy="26" rx="7" ry="4.5" fill="var(--color-leaf)" />
          <path
            d="M16 14 C13.5 14 11.5 16 11.5 18.5 C11.5 22 16 26.5 16 26.5 C16 26.5 20.5 22 20.5 18.5 C20.5 16 18.5 14 16 14 Z"
            fill="var(--color-teal)"
            stroke="var(--color-ink-primary)"
            strokeWidth="1.6"
          />
          <circle cx="16" cy="18.2" r="2" fill="var(--color-star-white)" />
        </svg>
      );

    case "starsea-call":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <ellipse
            cx="24"
            cy="28"
            rx="16"
            ry="7"
            fill="var(--color-yellow-primary)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2.2"
          />
          <path
            d="M14 25 C14 16, 34 16, 34 25 Z"
            fill="var(--color-night-sky)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2.2"
          />
          <ellipse cx="24" cy="31" rx="9" ry="3.5" fill="var(--color-orange)" />
          <circle cx="17" cy="28" r="1.8" fill="var(--color-star-white)" />
          <circle cx="24" cy="29.5" r="1.8" fill="var(--color-star-white)" />
          <circle cx="31" cy="28" r="1.8" fill="var(--color-star-white)" />
          <path
            d="M24 9 L25.4 12.2 L28.6 13.6 L25.4 15 L24 18.2 L22.6 15 L19.4 13.6 L22.6 12.2 Z"
            fill="var(--color-star-gold)"
          />
        </svg>
      );

    case "shops":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <path
            d="M7 13 H12 L16 31 H35 L39 18 H14"
            fill="var(--color-teal)"
            fillOpacity="0.25"
            stroke="var(--color-teal)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M25 11 L27 15.5 L32 16.2 L28.4 19.6 L29.2 24.4 L25 22 L20.8 24.4 L21.6 19.6 L18 16.2 L23 15.5 Z"
            fill="var(--color-yellow-primary)"
            stroke="var(--color-ink-primary)"
            strokeWidth="1.5"
          />
          <circle cx="18" cy="36.5" r="3" fill="var(--color-ink-primary)" />
          <circle cx="33" cy="36.5" r="3" fill="var(--color-ink-primary)" />
        </svg>
      );

    case "market":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <path
            d="M8 15 H13 L17 31 H35 L39 20 H15"
            fill="var(--color-cream-light)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="22" cy="18" r="4" fill="var(--color-orange)" />
          <circle cx="30" cy="17" r="4.2" fill="var(--color-yellow-primary)" />
          <path
            d="M27 12 C28.5 10, 31 10, 32 12"
            fill="none"
            stroke="var(--color-leaf)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="19" cy="36.5" r="2.8" fill="var(--color-ink-primary)" />
          <circle cx="33" cy="36.5" r="2.8" fill="var(--color-ink-primary)" />
        </svg>
      );

    case "calendar":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <rect
            x="9"
            y="10"
            width="30"
            height="30"
            rx="6"
            fill="var(--color-yellow-primary)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2.2"
          />
          <rect x="9" y="10" width="9" height="30" rx="4" fill="var(--color-leaf)" />
          <circle cx="13.5" cy="17" r="1.6" fill="var(--color-star-white)" />
          <circle cx="13.5" cy="24" r="1.6" fill="var(--color-star-white)" />
          <circle cx="13.5" cy="31" r="1.6" fill="var(--color-star-white)" />
          <path
            d="M28 18 L29.6 22 L34 22.4 L30.6 25.2 L31.6 29.4 L28 27.2 L24.4 29.4 L25.4 25.2 L22 22.4 L26.4 22 Z"
            fill="var(--color-cream-light)"
            stroke="var(--color-ink-primary)"
            strokeWidth="1.4"
          />
        </svg>
      );

    case "news":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <path
            d="M11 14 H35 C38 14 40 16 40 19 V29 C40 32 38 34 35 34 H21 L13 39 V34 H11 C8 34 6 32 6 29 V19 C6 16 8 14 11 14 Z"
            fill="var(--color-block-honey)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M21 18.5 L22.5 22 L26.2 22.4 L23.4 24.8 L24.2 28.5 L21 26.5 L17.8 28.5 L18.6 24.8 L15.8 22.4 L19.5 22 Z"
            fill="var(--color-orange)"
          />
          <path
            d="M31 19 C33.5 21 33.5 27 31 29 M34.5 16.5 C38 20 38 28 34.5 31.5"
            fill="none"
            stroke="var(--color-teal)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "systems":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <rect
            x="10"
            y="8"
            width="28"
            height="32"
            rx="6"
            fill="var(--color-yellow-primary)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2.2"
          />
          <rect
            x="15"
            y="18"
            width="18"
            height="12"
            rx="6"
            fill="var(--color-cream-light)"
            stroke="var(--color-ink-primary)"
            strokeWidth="1.8"
          />
          <path
            d="M20 21.5 V26.5 M17.5 24 H22.5"
            stroke="var(--color-ink-primary)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="28" cy="22.8" r="1.4" fill="var(--color-teal)" />
          <circle cx="30.2" cy="25.2" r="1.4" fill="var(--color-orange)" />
        </svg>
      );

    case "data":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <rect
            x="9"
            y="8"
            width="24"
            height="32"
            rx="5"
            fill="var(--color-cream-light)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2.2"
          />
          <circle cx="15" cy="16" r="2.2" fill="var(--color-leaf)" />
          <rect x="20" y="14.5" width="9" height="3" rx="1.5" fill="var(--color-ink-secondary)" />
          <circle cx="15" cy="24" r="2.2" fill="var(--color-yellow-primary)" />
          <rect x="20" y="22.5" width="9" height="3" rx="1.5" fill="var(--color-ink-secondary)" />
          <circle cx="15" cy="32" r="2.2" fill="var(--color-teal)" />
          <rect x="20" y="30.5" width="7" height="3" rx="1.5" fill="var(--color-ink-secondary)" />
          <path
            d="M36 18 L41 23 L31 35 L26 36 L27 31 Z"
            fill="var(--color-orange)"
            stroke="var(--color-ink-primary)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "guides":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <rect
            x="22"
            y="8"
            width="4.5"
            height="32"
            rx="2"
            fill="var(--color-ink-primary)"
          />
          <path
            d="M12 13 H34 L38 17 L34 21 H12 Z"
            fill="var(--color-yellow-primary)"
            stroke="var(--color-ink-primary)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M36 23 H14 L10 27 L14 31 H36 Z"
            fill="var(--color-cream-light)"
            stroke="var(--color-ink-primary)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="17" r="1.4" fill="var(--color-ink-primary)" />
          <circle cx="30" cy="27" r="1.4" fill="var(--color-teal)" />
        </svg>
      );

    case "tools":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <ellipse
            cx="24"
            cy="26"
            rx="17"
            ry="6"
            fill="none"
            stroke="var(--color-yellow-primary)"
            strokeWidth="3.5"
            transform="rotate(-16 24 26)"
          />
          <circle
            cx="24"
            cy="25"
            r="11"
            fill="var(--color-teal)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2"
          />
          <path
            d="M12 11 L22 21 L18 25 L8 15 Z"
            fill="var(--color-cream-light)"
            stroke="var(--color-ink-primary)"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <circle cx="34" cy="14" r="3" fill="var(--color-star-gold)" />
        </svg>
      );

    case "changelog":
      return (
        <svg viewBox="0 0 48 48" width={40} height={40} aria-hidden="true">
          <ellipse
            cx="17"
            cy="28"
            rx="6"
            ry="10"
            transform="rotate(-10 17 28)"
            fill="var(--color-yellow-primary)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2"
          />
          <ellipse
            cx="31"
            cy="21"
            rx="6"
            ry="10"
            transform="rotate(8 31 21)"
            fill="var(--color-block-honey)"
            stroke="var(--color-ink-primary)"
            strokeWidth="2"
          />
          <circle cx="17" cy="26" r="2.2" fill="var(--color-ink-primary)" />
          <circle cx="31" cy="19" r="2.2" fill="var(--color-ink-primary)" />
          <circle cx="17.8" cy="33" r="1.4" fill="var(--color-ink-secondary)" />
          <circle cx="30.2" cy="26" r="1.4" fill="var(--color-ink-secondary)" />
        </svg>
      );
  }
}
