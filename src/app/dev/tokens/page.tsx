import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { ItemSlot, NpcAvatar, QUALITY_META, QualityBadge } from "@/components/game";
import {
  formatContrastRatio,
  QUALITY_CONTRAST_PAIRS,
  SECTION_BLOCK_CONTRAST_PAIRS,
} from "@/lib/contrast";
import type { QualityKey } from "@/lib/format";
import { DEMO_QUALITY_ICONS } from "../demo-icons";

const QUALITY_DEMO_NAMES: Record<QualityKey, string> = {
  common: "Kursi Kayu Biasa",
  uncommon: "Lentera Taman",
  rare: "Teleskop Langit",
  stellar: "Lampu Bintang",
  miracle: "Mahkota Planet",
  unknown: "Benda Misterius",
};

export const metadata: Metadata = {
  title: "Tinjauan Token Desain: Petit Wiki",
  description:
    "Pratinjau token warna, blok warna bagian, Kualitas, tipografi, radius, fokus keyboard, dan bayangan.",
  robots: { index: false, follow: false },
};

const COLOR_GROUPS = [
  {
    title: "Dunia Malam",
    items: [
      { name: "night-top", hex: "#1B2764", swatch: "bg-night-top", note: "Awal gradien" },
      { name: "night-bottom", hex: "#34609F", swatch: "bg-night-bottom", note: "Akhir gradien teks" },
      { name: "night-sky", hex: "#5BA4D6", swatch: "bg-night-sky", note: "Dekorasi saja" },
      { name: "star-gold", hex: "#FFE08A", swatch: "bg-star-gold", note: "Bintang dan kutipan" },
      { name: "star-white", hex: "#FFFFFF", swatch: "bg-star-white", note: "Bintang putih" },
      { name: "avatar-bg", hex: "#3C4F95", swatch: "bg-avatar-bg", note: "Latar avatar" },
      { name: "avatar-selected", hex: "#F2B705", swatch: "bg-avatar-selected", note: "Halo avatar terpilih" },
    ],
  },
  {
    title: "Dunia Krem",
    items: [
      { name: "cream-bg", hex: "#E9E2CD", swatch: "bg-cream-bg", note: "Latar halaman" },
      { name: "cream-card", hex: "#F5F0E1", swatch: "bg-cream-card", note: "Isian kartu polos" },
      { name: "cream-light", hex: "#FBF8EE", swatch: "bg-cream-light", note: "Sorot atas tipis (inset)" },
      { name: "cream-chip", hex: "#E6D9BC", swatch: "bg-cream-chip", note: "Isian chip filter" },
      { name: "cream-divider", hex: "#CDBF9F", swatch: "bg-cream-divider", note: "Garis titik antar-baris" },
      { name: "ink-primary", hex: "#5C3D26", swatch: "bg-ink-primary", note: "Teks utama" },
      { name: "ink-secondary", hex: "#6F5B45", swatch: "bg-ink-secondary", note: "Tanggal dan keterangan" },
      { name: "ink-on-yellow", hex: "#4A2F1B", swatch: "bg-ink-on-yellow", note: "Teks di atas kuning" },
    ],
  },
  {
    title: "Cokelat Gelap dan Aksen",
    items: [
      { name: "brown-nav", hex: "#3A2F29", swatch: "bg-brown-nav", note: "Bar navigasi" },
      { name: "brown-footer", hex: "#4B403A", swatch: "bg-brown-footer", note: "Latar footer" },
      { name: "yellow-primary", hex: "#FFC72C", swatch: "bg-yellow-primary", note: "Aksi dan tab aktif" },
      { name: "yellow-edge", hex: "#D9A21B", swatch: "bg-yellow-edge", note: "Sisi bawah tombol" },
      { name: "yellow-soft", hex: "#FFE08A", swatch: "bg-yellow-soft", note: "Aksen kuning muda" },
      { name: "teal", hex: "#2F7F93", swatch: "bg-teal", note: "Lencana peran" },
      { name: "leaf", hex: "#8FB38C", swatch: "bg-leaf", note: "Lencana hijau daun" },
      { name: "orange", hex: "#F07A2B", swatch: "bg-orange", note: "Notifikasi kecil" },
      { name: "form-blue", hex: "#3F83F8", swatch: "bg-form-blue", note: "Tombol formulir" },
      { name: "button-dark", hex: "#141414", swatch: "bg-button-dark", note: "Tombol sekunder" },
    ],
  },
] as const;

const SECTION_BLOCK_CLASSES: Record<string, string> = {
  "block-teal": "bg-block-teal text-star-white",
  "block-honey": "bg-block-honey text-ink-primary",
  "block-sage": "bg-block-sage text-ink-primary",
  "block-lavender": "bg-block-lavender text-ink-primary",
  "block-blue": "bg-block-blue text-ink-primary",
  "night-bottom": "bg-night-gradient text-star-white",
};

const RADII = [
  { name: "rounded-badge", value: "16px", cls: "rounded-badge" },
  { name: "rounded-slot", value: "20px", cls: "rounded-slot" },
  { name: "rounded-card", value: "28px", cls: "rounded-card" },
  { name: "rounded-frame", value: "40px", cls: "rounded-frame" },
  { name: "rounded-nav", value: "44px", cls: "rounded-nav" },
  { name: "rounded-pill", value: "9999px", cls: "rounded-pill" },
] as const;

const STAR_PATH_FIVE =
  "M12 2.4c.7 0 1.3.4 1.6 1l2.1 4.2 4.6.7c1.4.2 1.9 1.9.9 2.8l-3.3 3.2.8 4.6c.2 1.4-1.2 2.4-2.5 1.8L12 18.5l-4.2 2.2c-1.2.6-2.7-.4-2.5-1.8l.8-4.6-3.3-3.2c-1-1-.4-2.6.9-2.8l4.6-.7 2.1-4.2c.3-.6.9-1 1.6-1Z";

const STAR_PATH_FOUR =
  "M12 2.5C13.1 7.6 16.4 10.9 21.5 12C16.4 13.1 13.1 16.4 12 21.5C10.9 16.4 7.6 13.1 2.5 12C7.6 10.9 10.9 7.6 12 2.5Z";

// Bintang hero tersebar pada area dekoratif sisi kanan agar tidak menimpa blok teks kiri.
const HERO_STARS = [
  { top: "12%", left: "62%", size: 16, opacity: 0.78, color: "text-star-gold", shape: "five", rotate: -14, delay: "0s", duration: "4.4s" },
  { top: "28%", left: "72%", size: 11, opacity: 0.36, color: "text-star-white", shape: "four", rotate: 12, delay: "1.1s", duration: "3.6s" },
  { top: "10%", left: "82%", size: 22, opacity: 0.92, color: "text-star-gold", shape: "five", rotate: -9, delay: "1.9s", duration: "4.1s" },
  { top: "20%", left: "92%", size: 14, opacity: 0.64, color: "text-star-white", shape: "four", rotate: -6, delay: "0.8s", duration: "4.8s" },
  { top: "70%", left: "66%", size: 13, opacity: 0.44, color: "text-star-gold", shape: "five", rotate: 22, delay: "2.1s", duration: "5.5s" },
  { top: "82%", left: "88%", size: 17, opacity: 0.84, color: "text-star-gold", shape: "four", rotate: 6, delay: "0.3s", duration: "3.8s" },
] as const;

// Bintang untuk zona dekoratif kartu aksen Dunia Malam (terpisah dari kolom teks).
const CARD_NIGHT_STARS = [
  { top: "14%", left: "12%", size: 18, opacity: 0.88, color: "text-star-gold", shape: "five", rotate: -12, delay: "0s", duration: "4.2s" },
  { top: "28%", left: "58%", size: 12, opacity: 0.42, color: "text-star-white", shape: "four", rotate: 16, delay: "1.2s", duration: "3.7s" },
  { top: "16%", left: "82%", size: 15, opacity: 0.72, color: "text-star-gold", shape: "four", rotate: -8, delay: "0.6s", duration: "4.9s" },
  { top: "68%", left: "18%", size: 11, opacity: 0.34, color: "text-star-white", shape: "five", rotate: 20, delay: "2.0s", duration: "4.5s" },
  { top: "76%", left: "78%", size: 14, opacity: 0.62, color: "text-star-white", shape: "five", rotate: -15, delay: "1.5s", duration: "5.1s" },
] as const;

const CREAM_ACCENTS = [
  { top: "16%", left: "14%", size: 20, opacity: 0.28, color: "text-cream-divider", shape: "five", rotate: -12 },
  { top: "26%", left: "76%", size: 15, opacity: 0.42, color: "text-yellow-edge", shape: "four", rotate: 14 },
  { top: "66%", left: "22%", size: 14, opacity: 0.34, color: "text-leaf", shape: "four", rotate: 8 },
  { top: "74%", left: "68%", size: 22, opacity: 0.24, color: "text-cream-divider", shape: "five", rotate: -18 },
] as const;

function starStyle(opacity: number, delay: string, duration: string, rotate: number): CSSProperties {
  return {
    "--star-opacity": opacity,
    "--twinkle-delay": delay,
    "--twinkle-duration": duration,
    rotate: `${rotate}deg`,
  } as CSSProperties;
}

export default function DevTokensPage() {
  return (
    <div className="bg-cream-dots text-ink-primary">
      <section className="bg-night-stars relative overflow-hidden px-4 py-12 text-star-white sm:px-6 lg:px-10">
        <div className="pointer-events-none absolute inset-0 hidden sm:block" aria-hidden="true">
          {HERO_STARS.map((star, index) => (
            <svg
              key={index}
              viewBox="0 0 24 24"
              width={star.size}
              height={star.size}
              className={`animate-twinkle absolute ${star.color}`}
              style={{
                top: star.top,
                left: star.left,
                ...starStyle(star.opacity, star.delay, star.duration, star.rotate),
              }}
            >
              <path
                fill="currentColor"
                d={star.shape === "five" ? STAR_PATH_FIVE : STAR_PATH_FOUR}
              />
            </svg>
          ))}

          <svg
            viewBox="0 0 220 170"
            className="absolute right-8 top-1/2 w-52 -translate-y-1/2"
            style={{ opacity: 0.88 }}
          >
            <defs>
              <linearGradient id="planet-main-grad" x1="20%" y1="10%" x2="85%" y2="90%">
                <stop offset="0%" stopColor="var(--color-night-sky)" />
                <stop offset="55%" stopColor="var(--color-teal)" />
                <stop offset="100%" stopColor="var(--color-night-top)" />
              </linearGradient>
            </defs>
            <ellipse
              cx="110"
              cy="88"
              rx="92"
              ry="24"
              fill="none"
              stroke="var(--color-yellow-soft)"
              strokeWidth="8"
              strokeOpacity="0.45"
              transform="rotate(-16 110 88)"
            />
            <circle cx="110" cy="84" r="48" fill="url(#planet-main-grad)" />
            <circle cx="94" cy="68" r="11" fill="var(--color-cream-light)" opacity="0.22" />
            <circle cx="129" cy="96" r="8" fill="var(--color-night-top)" opacity="0.34" />
            <path
              d="M24 110 C 74 130, 148 112, 196 66"
              fill="none"
              stroke="var(--color-yellow-soft)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeOpacity="0.9"
            />
          </svg>
        </div>

        <div className="relative mx-auto max-w-6xl space-y-4">
          <span className="inline-block rounded-badge bg-teal px-4 py-1 text-sm font-extrabold italic text-star-white">
            Dev Tokens
          </span>
          <h1 className="max-w-xl text-4xl font-black italic tracking-tight sm:text-5xl">
            Token Desain Petit Wiki
          </h1>
          <div className="divider-dotted-night max-w-xl" aria-hidden="true" />
          <p className="max-w-xl text-base leading-relaxed text-cream-light">
            Pratinjau token @theme tanpa garis tepi dekoratif: warna isian, blok
            warna bagian, 5 tingkat Kualitas, tipografi Nunito, radius, fokus
            keyboard, dan bayangan solid.
          </p>
          <p className="max-w-xl text-base italic text-yellow-soft">
            Contoh kutipan kuning muda di atas gradien malam yang tetap kontras.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 pt-10 pb-24 sm:px-6 lg:px-10">
        <section id="warna" className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black italic sm:text-3xl">Warna</h2>
            <div className="divider-dotted-cream" aria-hidden="true" />
          </div>

          {COLOR_GROUPS.map((group) => (
            <div key={group.title} className="space-y-3">
              <h3 className="text-lg font-extrabold italic text-ink-primary">
                {group.title}
              </h3>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {group.items.map((item) => (
                  <div
                    key={item.name}
                    data-token-card="swatch"
                    className="min-w-0 rounded-card bg-cream-card p-3 shadow-card"
                  >
                    <div className={`h-16 w-full rounded-badge ${item.swatch}`} />
                    <p className="mt-3 text-sm font-extrabold text-ink-primary">
                      {item.name}
                    </p>
                    <p className="font-mono text-xs text-ink-secondary">{item.hex}</p>
                    <p className="mt-1 text-xs text-ink-secondary">{item.note}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section id="blok-warna" className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black italic sm:text-3xl">
              Blok Warna Bagian
            </h2>
            <div className="divider-dotted-cream" aria-hidden="true" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SECTION_BLOCK_CONTRAST_PAIRS.map((block) => {
              const ratio = formatContrastRatio(block.textHex, block.bgHex);
              return (
                <div
                  key={block.name}
                  data-token-card="section-block"
                  className={`min-w-0 rounded-card p-5 shadow-card ${SECTION_BLOCK_CLASSES[block.bgToken]}`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-lg font-black italic">{block.name}</h3>
                    <span className="rounded-pill bg-cream-card px-2.5 py-0.5 font-mono text-xs font-extrabold text-ink-primary">
                      {ratio}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-bold opacity-95">
                    {block.usage}
                  </p>
                  <p className="mt-3 break-words font-mono text-xs opacity-90">
                    bg-{block.bgToken} ({block.bgHex}) / text-{block.textToken} ({block.textHex})
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="kualitas" className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black italic sm:text-3xl">Kualitas</h2>
            <div className="divider-dotted-cream" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {QUALITY_CONTRAST_PAIRS.map((tier) => (
              <ItemSlot
                key={tier.key}
                name={QUALITY_DEMO_NAMES[tier.key]}
                iconUrl={DEMO_QUALITY_ICONS[tier.key]}
                qualityKey={tier.key}
                qualityLabel={tier.label}
                size="lg"
                className="justify-between gap-3 p-4"
              />
            ))}
          </div>

          <div
            data-token-card="quality-compact"
            className="flex flex-wrap items-center gap-3 rounded-card bg-cream-card px-5 py-4 shadow-card"
          >
            <span className="text-sm font-extrabold italic text-ink-primary">
              Mode ringkas
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {QUALITY_CONTRAST_PAIRS.map((tier) => (
                <QualityBadge
                  key={`${tier.key}-compact`}
                  qualityKey={tier.key}
                  label={tier.label}
                  compact
                />
              ))}
            </div>
          </div>

          <div
            data-token-card="quality-table"
            className="rounded-card bg-cream-card p-5 shadow-card"
          >
            <h3 className="mb-3 text-base font-extrabold italic text-ink-primary">
              Spesifikasi Token Kualitas
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-dotted border-cream-divider text-xs font-extrabold text-ink-secondary">
                    <th className="py-2 pr-4">Tingkat</th>
                    <th className="py-2 pr-4">Badge (isian)</th>
                    <th className="py-2 pr-4">Teks</th>
                    <th className="py-2 pr-4">Tint ikon</th>
                    <th className="py-2 pr-4 text-right">Titik</th>
                    <th className="py-2 text-right">Kontras</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dotted divide-cream-divider">
                  {QUALITY_CONTRAST_PAIRS.map((tier) => {
                    const meta = QUALITY_META[tier.key];
                    const ratio = formatContrastRatio(tier.textHex, tier.bgHex);
                    return (
                      <tr key={tier.key} className="align-middle">
                        <td className="whitespace-nowrap py-2.5 pr-4 font-extrabold text-ink-primary">
                          {tier.label}
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-4 font-mono text-xs text-ink-secondary">
                          <span className={`mr-2 inline-block h-3 w-3 rounded-full align-middle ${meta.bgClass}`} />
                          {tier.bgToken} ({tier.bgHex})
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-4 font-mono text-xs text-ink-secondary">
                          {tier.textToken} ({tier.textHex})
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-4 font-mono text-xs text-ink-secondary">
                          <span className={`mr-2 inline-block h-3 w-3 rounded-full align-middle ${meta.tintClass}`} />
                          {tier.tintToken} ({tier.tintHex})
                        </td>
                        <td className="whitespace-nowrap py-2.5 pr-4 text-right font-bold tabular-nums text-ink-primary">
                          {tier.dots}
                          {meta.shimmer ? " + kilau" : ""}
                        </td>
                        <td className="whitespace-nowrap py-2.5 text-right font-mono text-xs font-extrabold tabular-nums text-ink-primary">
                          {ratio}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section id="aksen-bintang" className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black italic sm:text-3xl">
              Aksen Bintang dan Planet
            </h2>
            <div className="divider-dotted-cream" aria-hidden="true" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div
              data-night-accent-card="true"
              className="bg-night-gradient flex flex-col justify-between gap-4 overflow-hidden rounded-card p-6 text-star-white shadow-card sm:flex-row sm:items-center"
            >
              <div
                data-night-accent-text="true"
                className="min-w-0 flex-1 space-y-2"
              >
                <p className="text-xs font-extrabold uppercase tracking-wider text-yellow-soft">
                  Dunia malam (bg-night-stars)
                </p>
                <p className="text-xl font-black italic">
                  Bintang Membulat dan Planet Bercincin
                </p>
                <p className="text-sm text-cream-light">
                  Zona bintang dan planet terpisah dari kolom teks sehingga tidak
                  menimpa label maupun isi, dengan kelip pelan yang mati saat
                  prefers-reduced-motion aktif.
                </p>
              </div>

              <div
                data-night-accent-art="true"
                className="relative h-36 w-full shrink-0 sm:h-40 sm:w-44"
                aria-hidden="true"
              >
                {CARD_NIGHT_STARS.map((star, index) => (
                  <svg
                    key={index}
                    data-night-star="true"
                    viewBox="0 0 24 24"
                    width={star.size}
                    height={star.size}
                    className={`animate-twinkle absolute ${star.color}`}
                    style={{
                      top: star.top,
                      left: star.left,
                      ...starStyle(star.opacity, star.delay, star.duration, star.rotate),
                    }}
                  >
                    <path
                      fill="currentColor"
                      d={star.shape === "five" ? STAR_PATH_FIVE : STAR_PATH_FOUR}
                    />
                  </svg>
                ))}
                <svg
                  viewBox="0 0 140 110"
                  className="absolute right-2 bottom-1 w-28"
                  style={{ opacity: 0.85 }}
                >
                  <ellipse
                    cx="70"
                    cy="58"
                    rx="56"
                    ry="15"
                    fill="none"
                    stroke="var(--color-yellow-soft)"
                    strokeWidth="5"
                    strokeOpacity="0.5"
                    transform="rotate(-14 70 58)"
                  />
                  <circle cx="70" cy="55" r="28" fill="var(--color-teal)" />
                  <circle cx="60" cy="46" r="6" fill="var(--color-night-sky)" opacity="0.45" />
                  <path
                    d="M17 70 C 48 82, 92 72, 123 44"
                    fill="none"
                    stroke="var(--color-yellow-soft)"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            <div className="bg-cream-card flex flex-col justify-between gap-4 overflow-hidden rounded-card p-6 shadow-card sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1 space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-ink-secondary">
                  Dunia krem (siluet samar)
                </p>
                <p className="text-xl font-black italic text-ink-primary">
                  Dekorasi Ringan di Latar Baca
                </p>
                <p className="text-sm text-ink-secondary">
                  Siluet bintang dan planet kecil memakai opacity rendah dan
                  ditempatkan terpisah agar tidak mengganggu keterbacaan teks.
                </p>
              </div>

              <div
                className="bg-cream-dots relative h-36 w-full shrink-0 rounded-slot sm:h-40 sm:w-44"
                aria-hidden="true"
              >
                {CREAM_ACCENTS.map((accent, index) => (
                  <svg
                    key={index}
                    viewBox="0 0 24 24"
                    width={accent.size}
                    height={accent.size}
                    className={`absolute ${accent.color}`}
                    style={{
                      top: accent.top,
                      left: accent.left,
                      opacity: accent.opacity,
                      rotate: `${accent.rotate}deg`,
                    }}
                  >
                    <path
                      fill="currentColor"
                      d={accent.shape === "five" ? STAR_PATH_FIVE : STAR_PATH_FOUR}
                    />
                  </svg>
                ))}
                <svg
                  viewBox="0 0 120 90"
                  className="absolute right-3 bottom-2 w-24"
                  style={{ opacity: 0.4 }}
                >
                  <ellipse
                    cx="60"
                    cy="48"
                    rx="46"
                    ry="12"
                    fill="none"
                    stroke="var(--color-cream-divider)"
                    strokeWidth="4"
                    transform="rotate(-12 60 48)"
                  />
                  <circle cx="60" cy="45" r="21" fill="var(--color-leaf)" />
                  <path
                    d="M16 56 C 42 66, 78 58, 104 38"
                    fill="none"
                    stroke="var(--color-cream-divider)"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </section>

        <section id="tipografi" className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black italic sm:text-3xl">Tipografi (Nunito)</h2>
            <div className="divider-dotted-cream" aria-hidden="true" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3 rounded-card bg-cream-card p-6 shadow-card">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-secondary">
                Di atas dunia krem
              </p>
              <p className="text-4xl font-black italic">Judul Besar 900 Miring</p>
              <p className="text-2xl font-extrabold italic">Judul Bagian 800 Miring</p>
              <p className="text-lg font-extrabold italic">Navigasi dan Tombol 800 Miring</p>
              <p className="text-base leading-relaxed font-bold">
                Teks isi memakai Nunito 700 tegak dengan tinggi baris nyaman untuk dibaca
                di ponsel maupun desktop.
              </p>
              <p className="text-sm font-bold text-ink-secondary">
                Tanggal dan keterangan sekunder (14 px)
              </p>
            </div>

            <div className="bg-night-gradient space-y-3 rounded-card p-6 text-star-white shadow-card">
              <p className="text-xs font-extrabold uppercase tracking-wider text-yellow-soft">
                Di atas dunia malam
              </p>
              <p className="text-4xl font-black italic">Judul Malam 900 Miring</p>
              <p className="text-xl font-extrabold italic text-yellow-primary">
                Sub-judul Kuning 800 Miring
              </p>
              <p className="text-base leading-relaxed font-bold text-cream-light">
                Teks isi di dunia malam selalu berada di atas bagian biru gelap agar
                kontras tetap memenuhi standar keterbacaan.
              </p>
              <span className="inline-block rounded-pill bg-yellow-primary px-5 py-2 text-sm font-extrabold italic text-ink-on-yellow shadow-button">
                Teks Cokelat di Atas Kuning
              </span>
            </div>
          </div>
        </section>

        <section id="radius-dan-fokus" className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black italic sm:text-3xl">
              Radius dan Fokus
            </h2>
            <div className="divider-dotted-cream" aria-hidden="true" />
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {RADII.map((item) => (
              <div
                key={item.name}
                data-token-card="radius"
                className={`${item.cls} min-w-0 bg-cream-card p-4 text-center shadow-card`}
              >
                <p className="text-sm font-extrabold">{item.name}</p>
                <p className="font-mono text-xs text-ink-secondary">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3 rounded-card bg-cream-card p-6 shadow-card">
              <p className="text-base font-black italic text-ink-primary">
                focus-ring (outline 3 px, offset 2 px)
              </p>
              <p className="text-sm text-ink-secondary">
                Hanya dipakai untuk indikator fokus keyboard (pengecualian wajib
                aksesibilitas dari aturan tanpa border dekoratif).
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <span className="focus-ring inline-flex min-h-11 items-center rounded-pill bg-cream-chip px-5 py-2 text-sm font-extrabold italic text-ink-primary">
                  Contoh Fokus Keyboard
                </span>
                <button
                  type="button"
                  className="min-h-11 rounded-pill bg-yellow-primary px-5 py-2 text-sm font-extrabold italic text-ink-on-yellow shadow-button"
                >
                  Uji dengan Tab
                </button>
              </div>
            </div>

            <div className="bg-night-gradient space-y-3 rounded-card p-6 text-star-white shadow-card">
              <p className="text-base font-black italic text-yellow-primary">
                Avatar dan shadow-halo (Tanpa Garis Cincin)
              </p>
              <p className="text-sm text-cream-light">
                Avatar normal memakai latar avatar-bg (#3C4F95); avatar terpilih
                memakai avatar-selected (#F2B705) dan shadow-halo emas.
              </p>
              <div className="flex items-center gap-6 pt-2">
                <div className="flex flex-col items-center gap-1.5">
                  <NpcAvatar src={null} name="Koko" size="md" />
                  <span className="text-xs font-bold text-cream-light">Normal</span>
                </div>
                <div className="flex flex-col items-center gap-1.5">
                  <NpcAvatar src={null} name="Rina" size="md" selected />
                  <span className="text-xs font-extrabold text-yellow-primary">
                    Terpilih (shadow-halo)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="bayangan" className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-black italic sm:text-3xl">
              Bayangan Solid, Kertas, dan Gerak
            </h2>
            <div className="divider-dotted-cream" aria-hidden="true" />
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-card bg-cream-card p-5 shadow-card">
              <p className="text-sm font-extrabold">shadow-card</p>
              <p className="mt-1 text-xs text-ink-secondary">Bayangan solid 8 px</p>
            </div>

            <div className="rounded-card bg-cream-card p-5 shadow-card-press">
              <p className="text-sm font-extrabold">shadow-card-press</p>
              <p className="mt-1 text-xs text-ink-secondary">Keadaan ditekan 4 px</p>
            </div>

            <div className="rounded-card bg-cream-card p-5 shadow-paper">
              <p className="text-sm font-extrabold">shadow-paper</p>
              <p className="mt-1 text-xs text-ink-secondary">Lapisan kertas + solid</p>
            </div>

            <div className="rounded-frame bg-cream-card p-5 shadow-frame">
              <p className="text-sm font-extrabold">shadow-frame</p>
              <p className="mt-1 text-xs text-ink-secondary">Panel carousel 10 px</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              className="min-h-11 rounded-pill bg-yellow-primary px-6 py-3 text-base font-extrabold italic text-ink-on-yellow shadow-button transition-transform duration-150 ease-snappy hover:-translate-y-0.5 active:translate-y-1 active:shadow-none"
            >
              Contoh Tombol Kuning (Hover/Tekan)
            </button>
            <span className="text-sm text-ink-secondary">
              Transisi 150 sampai 250 ms otomatis berhenti saat prefers-reduced-motion aktif.
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
