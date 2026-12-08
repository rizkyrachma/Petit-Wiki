import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/game/Footer";
import "@/styles/globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  style: ["normal", "italic"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Petit Wiki",
  description: "Wiki penggemar tidak resmi untuk Petit Planet.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={nunito.variable}>
      <body className="flex min-h-dvh flex-col bg-cream-dots font-sans font-bold text-ink-primary antialiased">
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
