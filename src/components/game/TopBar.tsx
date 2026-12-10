"use client";

import { useEffect, useState, type ReactNode } from "react";

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface TopBarProps {
  id?: string;
  items: readonly NavItem[];
  activeId: string;
  onSelect?: (id: string) => void;
  actionLabel?: ReactNode;
  actionAriaLabel?: string;
  actionHref?: string;
  onAction?: () => void;
  showActionOnMobile?: boolean;
  embedded?: boolean;
  className?: string;
}

export function TopBar({
  id,
  items,
  activeId,
  onSelect,
  actionLabel,
  actionAriaLabel,
  actionHref,
  onAction,
  showActionOnMobile = false,
  embedded = false,
  className = "",
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleNavClick = (item: NavItem, event: React.MouseEvent<HTMLAnchorElement>) => {
    if (onSelect) {
      event.preventDefault();
      onSelect(item.id);
    }
    setMenuOpen(false);
  };

  return (
    <>
      <header
        id={id}
        className={`${
          embedded ? "relative" : "sticky top-0 z-30"
        } w-full rounded-b-nav bg-brown-nav text-star-white shadow-[0_6px_0_rgba(58,47,41,0.22)] ${className}`.trim()}
      >
        <div className="mx-auto flex min-h-18 max-w-[1180px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:min-h-22 lg:px-8">
          <a
            href={items[0]?.href ?? "#"}
            onClick={(e) => {
              if (onSelect && items[0]) handleNavClick(items[0], e);
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-pill px-2 text-lg font-black uppercase tracking-widest text-star-white sm:text-xl"
          >
            <svg
              viewBox="0 0 28 28"
              width={26}
              height={26}
              aria-hidden="true"
              className="shrink-0"
            >
              <circle cx="14" cy="14" r="9" fill="var(--color-teal)" />
              <ellipse
                cx="14"
                cy="15"
                rx="13"
                ry="4"
                fill="none"
                stroke="var(--color-yellow-primary)"
                strokeWidth="2.5"
                transform="rotate(-16 14 15)"
              />
            </svg>
            <span>PETIT WIKI</span>
          </a>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 min-[600px]:flex lg:gap-2">
            {items.map((item) => {
              const isActive = item.id === activeId;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleNavClick(item, e)}
                  className={`relative inline-flex min-h-11 flex-col items-center justify-center rounded-pill px-2.5 py-2 text-sm font-extrabold italic transition-colors duration-150 lg:px-4 lg:text-base ${
                    isActive
                      ? "text-yellow-primary"
                      : "text-star-white hover:text-yellow-soft"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      className="mt-1 flex items-center gap-1"
                      aria-hidden="true"
                    >
                      <span className="h-1 w-6 rounded-pill bg-yellow-primary" />
                      <span className="h-1 w-1 rounded-full bg-yellow-primary" />
                    </span>
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {actionLabel && (
              <a
                href={actionHref ?? "#"}
                aria-label={actionAriaLabel}
                onClick={(e) => {
                  if (onAction) {
                    e.preventDefault();
                    onAction();
                  }
                }}
                className={`${
                  showActionOnMobile ? "inline-flex" : "hidden sm:inline-flex"
                } min-h-11 items-center justify-center rounded-pill bg-yellow-primary px-4 py-2 text-sm font-extrabold italic text-ink-on-yellow shadow-button transition-transform duration-150 ease-snappy hover:-translate-y-0.5 active:translate-y-1 active:shadow-none sm:px-5`}
              >
                {actionLabel}
              </a>
            )}

            <button
              type="button"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill bg-brown-footer px-3 text-sm font-extrabold italic text-star-white min-[600px]:hidden"
            >
              {menuOpen ? "Tutup" : "Menu"}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav
            aria-label="Menu lipat ponsel"
            className="px-4 pb-5 pt-3 min-[600px]:hidden"
          >
            <ul className="space-y-1">
              {items.map((item) => {
                const isActive = item.id === activeId;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={(e) => handleNavClick(item, e)}
                      className={`flex min-h-11 items-center justify-between rounded-badge px-4 py-2 text-base font-extrabold italic ${
                        isActive
                          ? "bg-yellow-primary text-ink-on-yellow"
                          : "text-star-white hover:bg-brown-footer"
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && <span className="text-xs">Aktif</span>}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>

      <nav
        aria-label="Navigasi bawah ponsel"
        className={`${
          embedded ? "mt-3 rounded-t-card" : "fixed inset-x-0 bottom-0 z-30 rounded-t-card"
        } bg-brown-nav px-1 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-star-white shadow-[0_-4px_0_rgba(58,47,41,0.2)] min-[600px]:hidden`}
      >
        <ul className="grid grid-cols-5 gap-0.5">
          {items.slice(0, 5).map((item) => {
            const isActive = item.id === activeId;
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(e) => handleNavClick(item, e)}
                  className={`flex min-h-12 flex-col items-center justify-center rounded-badge px-0.5 py-1 text-center text-[11px] font-extrabold italic leading-tight ${
                    isActive
                      ? "bg-yellow-primary/15 text-yellow-primary"
                      : "text-cream-light hover:text-yellow-soft"
                  }`}
                >
                  <span
                    className={`mb-1 h-2 w-2 rounded-full ${
                      isActive ? "bg-yellow-primary" : "bg-cream-light/45"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate max-w-full">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
