import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "Petit Wiki",
  description: "Wiki penggemar tidak resmi untuk Petit Planet.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body className="flex min-h-dvh flex-col">
        <main className="flex-1">{children}</main>
        <footer className="border-t p-4 text-sm">
          <p>
            Proyek penggemar, tidak resmi, tidak berafiliasi dengan
            HoYoverse/miHoYo. Seluruh hak atas game dan kontennya milik
            pemiliknya.
          </p>
          <p>
            Sumber data:{" "}
            <a
              href="https://miracleparade.com"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Miracle Parade
            </a>
            .
          </p>
        </footer>
      </body>
    </html>
  );
}
