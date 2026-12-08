import { WaveDivider } from "@/components/game/WaveDivider";

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterProps {
  fromSurface?: "transparent" | "cream" | "night";
  locale?: "id" | "en";
  links?: readonly FooterLink[];
  className?: string;
}

export function Footer({
  fromSurface = "transparent",
  locale = "id",
  links = [],
  className = "",
}: FooterProps) {
  const waveVariant =
    fromSurface === "night"
      ? "night-to-footer"
      : fromSurface === "cream"
        ? "cream-to-footer"
        : "transparent-to-footer";

  const isEnglish = locale === "en";

  return (
    <div
      className={`relative z-10 w-full ${
        fromSurface === "transparent" ? "-mt-10 sm:-mt-14" : ""
      } ${className}`.trim()}
    >
      <WaveDivider variant={waveVariant} />
      <footer className="w-full bg-brown-footer px-4 pt-8 pb-24 text-center text-cream-light sm:px-6 md:pb-10">
        <div className="mx-auto max-w-4xl space-y-4">
          <p className="text-xl font-black uppercase tracking-widest text-star-white">
            PETIT WIKI
          </p>

          {links.length > 0 && (
            <nav
              aria-label={isEnglish ? "Footer links" : "Tautan footer"}
              className="flex flex-wrap justify-center gap-x-5 gap-y-2"
            >
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-11 items-center px-2 text-sm font-extrabold text-star-white underline-offset-4 hover:text-yellow-soft hover:underline"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          )}

          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-cream-light">
            {isEnglish
              ? "Unofficial fan project, not affiliated with HoYoverse/miHoYo. All rights to the game and its content belong to their respective owners."
              : "Proyek penggemar, tidak resmi, tidak berafiliasi dengan HoYoverse/miHoYo. Seluruh hak atas game dan kontennya milik pemiliknya."}
          </p>

          <p className="text-sm text-cream-light">
            {isEnglish ? "Data source: " : "Sumber data: "}
            <a
              href="https://miracleparade.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-extrabold text-yellow-soft underline underline-offset-2"
            >
              Miracle Parade
            </a>
            .
          </p>
        </div>
      </footer>
    </div>
  );
}
