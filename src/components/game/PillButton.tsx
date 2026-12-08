import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

export type PillButtonVariant = "primary" | "cream" | "dark" | "icon";

interface BaseProps {
  variant?: PillButtonVariant;
  className?: string;
  children: ReactNode;
}

type ButtonProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type LinkProps = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
    disabled?: boolean;
  };

export type PillButtonProps = ButtonProps | LinkProps;

const VARIANT_CLASSES: Record<PillButtonVariant, string> = {
  primary:
    "rounded-pill bg-yellow-primary px-6 py-2.5 text-ink-on-yellow shadow-button hover:-translate-y-0.5 active:translate-y-1 active:shadow-none",
  cream:
    "rounded-pill bg-cream-card px-6 py-2 text-ink-primary shadow-card hover:-translate-y-0.5 active:translate-y-1 active:shadow-card-press",
  dark:
    "rounded-pill bg-button-dark px-6 py-2.5 text-star-white shadow-[0_4px_0_rgba(0,0,0,0.45)] hover:-translate-y-0.5 active:translate-y-1 active:shadow-none",
  icon:
    "rounded-full bg-cream-card p-2 text-ink-primary shadow-card hover:-translate-y-0.5 active:translate-y-1 active:shadow-card-press",
};

const BASE_CLASSES =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-base font-extrabold italic leading-none transition-transform duration-150 ease-snappy disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

export function PillButton(props: PillButtonProps) {
  const { variant = "primary", className = "", children, ...rest } = props;
  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`.trim();

  if ("href" in rest && typeof rest.href === "string") {
    const { href, disabled, ...anchorProps } = rest as LinkProps;
    return (
      <a
        href={disabled ? undefined : href}
        aria-disabled={disabled ? "true" : undefined}
        tabIndex={disabled ? -1 : anchorProps.tabIndex}
        className={classes}
        {...anchorProps}
      >
        {children}
      </a>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type={buttonProps.type ?? "button"} className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
