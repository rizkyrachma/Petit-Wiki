import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { Footer } from "@/components/game/Footer";
import {
  getHomeMessages,
  isSupportedLocale,
  SUPPORTED_LOCALES,
} from "@/lib/i18n";
import { LocaleTopBar } from "./LocaleTopBar";

export const dynamicParams = false;

export function generateStaticParams() {
  return SUPPORTED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isSupportedLocale(locale)) {
    notFound();
  }

  const messages = getHomeMessages(locale);
  const otherLocale = locale === "id" ? "en" : "id";

  return (
    <div lang={locale} className="flex min-h-dvh flex-col">
      <LocaleTopBar locale={locale} />
      <main className="flex-1">{children}</main>
      <Footer
        locale={locale}
        links={[
          { label: messages.footer.links.home, href: `/${locale}#pembuka` },
          {
            label: messages.footer.links.categories,
            href: `/${locale}#kategori`,
          },
          { label: messages.footer.links.latest, href: `/${locale}#terbaru` },
          {
            label: messages.footer.links.neighbors,
            href: `/${locale}#sorotan-npc`,
          },
          {
            label: messages.footer.links.switchLocale,
            href: `/${otherLocale}`,
          },
        ]}
      />
    </div>
  );
}
