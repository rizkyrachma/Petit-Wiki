"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { TopBar, type NavItem } from "@/components/game/TopBar";
import { getHomeMessages, type Locale } from "@/lib/i18n";

export interface LocaleTopBarProps {
  locale: Locale;
}

const HASH_TO_NAV: Record<string, string> = {
  "#pembuka": "home",
  "#pencarian": "search",
  "#item-pilihan": "items",
  "#terbaru": "guides",
  "#sorotan-npc": "neighbors",
};

const SCROLL_SECTIONS: readonly { elementId: string; navId: string }[] = [
  { elementId: "pembuka", navId: "home" },
  { elementId: "item-pilihan", navId: "items" },
  { elementId: "terbaru", navId: "guides" },
  { elementId: "sorotan-npc", navId: "neighbors" },
];

function buildSwitchedHref(pathname: string, from: Locale, to: Locale): string {
  const prefix = `/${from}`;
  if (pathname === prefix) return `/${to}`;
  if (pathname.startsWith(`${prefix}/`)) {
    return `/${to}${pathname.slice(prefix.length)}`;
  }
  return `/${to}`;
}

function resolveRouteActiveId(pathname: string): string | null {
  if (pathname.includes("/neighbors")) return "neighbors";
  if (pathname.includes("/items")) return "items";
  if (pathname.includes("/guides")) return "guides";
  if (pathname.includes("/search")) return "search";
  return null;
}

export function LocaleTopBar({ locale }: LocaleTopBarProps) {
  const pathname = usePathname() ?? `/${locale}`;
  const messages = getHomeMessages(locale);
  const nextLocale: Locale = locale === "id" ? "en" : "id";
  const switchHref = buildSwitchedHref(pathname, locale, nextLocale);

  const routeActiveId = resolveRouteActiveId(pathname);
  const [sectionActiveId, setSectionActiveId] = useState<string>("home");

  useEffect(() => {
    if (routeActiveId) return;

    const syncFromScroll = () => {
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;
      if (atBottom && document.getElementById("sorotan-npc")) {
        setSectionActiveId("neighbors");
        return;
      }

      let current = "home";
      for (const section of SCROLL_SECTIONS) {
        const el = document.getElementById(section.elementId);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 160) {
          current = section.navId;
        }
      }

      if (current === "home" && window.location.hash === "#pencarian") {
        setSectionActiveId("search");
        return;
      }
      setSectionActiveId(current);
    };

    const syncFromHash = () => {
      const mapped = HASH_TO_NAV[window.location.hash];
      if (mapped) {
        setSectionActiveId(mapped);
        if (window.location.hash === "#pencarian") {
          document.getElementById("home-search-input")?.focus();
        }
        return;
      }
      syncFromScroll();
    };

    syncFromHash();
    window.addEventListener("scroll", syncFromScroll, { passive: true });
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      window.removeEventListener("scroll", syncFromScroll);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, [routeActiveId, pathname]);

  const activeId = routeActiveId ?? sectionActiveId;

  // Tautan sementara menuju bagian Beranda sampai halaman daftar/detail dibuat pada tahap berikutnya.
  const navItems: NavItem[] = [
    { id: "home", label: messages.nav.home, href: `/${locale}#pembuka` },
    { id: "neighbors", label: messages.nav.neighbors, href: `/${locale}#sorotan-npc` },
    { id: "items", label: messages.nav.items, href: `/${locale}#item-pilihan` },
    { id: "guides", label: messages.nav.guides, href: `/${locale}#terbaru` },
    { id: "search", label: messages.nav.search, href: `/${locale}#pencarian` },
  ];

  return (
    <TopBar
      id="topbar"
      items={navItems}
      activeId={activeId}
      showActionOnMobile
      actionAriaLabel={messages.nav.switchLocaleAria}
      actionHref={switchHref}
      actionLabel={
        <span className="inline-flex items-center gap-1.5 not-italic">
          <span
            className={
              locale === "id"
                ? "underline decoration-2 underline-offset-4"
                : "opacity-60"
            }
          >
            ID
          </span>
          <span aria-hidden="true" className="opacity-50">
            /
          </span>
          <span
            className={
              locale === "en"
                ? "underline decoration-2 underline-offset-4"
                : "opacity-60"
            }
          >
            EN
          </span>
        </span>
      }
    />
  );
}
