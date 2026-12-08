function parseHexChannel(hex: string, start: number): number {
  const srgb = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

export function getRelativeLuminance(hex: string): number {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error(`Kode hex tidak valid: ${hex}`);
  }
  const r = parseHexChannel(clean, 0);
  const g = parseHexChannel(clean, 2);
  const b = parseHexChannel(clean, 4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function formatContrastRatio(fgHex: string, bgHex: string): string {
  const ratio = getContrastRatio(fgHex, bgHex);
  return `${ratio.toFixed(2).replace(".", ",")}:1`;
}

export const QUALITY_CONTRAST_PAIRS = [
  {
    key: "common",
    label: "Biasa",
    bgToken: "quality-common-bg",
    textToken: "quality-common-text",
    tintToken: "quality-common-tint",
    bgHex: "#E6D9BC",
    textHex: "#5C3D26",
    tintHex: "#E6DAC0",
    dots: 0,
  },
  {
    key: "uncommon",
    label: "Berkualitas",
    bgToken: "quality-uncommon-bg",
    textToken: "quality-uncommon-text",
    tintToken: "quality-uncommon-tint",
    bgHex: "#7FA77F",
    textHex: "#3A2418",
    tintHex: "#CBE2C1",
    dots: 1,
  },
  {
    key: "rare",
    label: "Langka",
    bgToken: "quality-rare-bg",
    textToken: "quality-rare-text",
    tintToken: "quality-rare-tint",
    bgHex: "#3F6FBE",
    textHex: "#FFFFFF",
    tintHex: "#C2D8F5",
    dots: 2,
  },
  {
    key: "stellar",
    label: "Stellar",
    bgToken: "quality-stellar-bg",
    textToken: "quality-stellar-text",
    tintToken: "quality-stellar-tint",
    bgHex: "#7A55BE",
    textHex: "#FFFFFF",
    tintHex: "#D6C5F0",
    dots: 3,
  },
  {
    key: "miracle",
    label: "Miracle",
    bgToken: "quality-miracle-bg",
    textToken: "quality-miracle-text",
    tintToken: "quality-miracle-tint",
    bgHex: "#F5B800",
    textHex: "#4A2F1B",
    tintHex: "#FFE18C",
    dots: 4,
  },
  {
    key: "unknown",
    label: "Belum tercatat",
    bgToken: "quality-unknown-bg",
    textToken: "quality-unknown-text",
    tintToken: "quality-unknown-tint",
    bgHex: "#D9D2C0",
    textHex: "#5C3D26",
    tintHex: "#DFD8C6",
    dots: 0,
  },
] as const;

export const SECTION_BLOCK_CONTRAST_PAIRS = [
  {
    name: "Teal",
    bgToken: "block-teal",
    textToken: "star-white",
    bgHex: "#2F7F93",
    textHex: "#FFFFFF",
    usage: "Bagian relasi, lencana peran, pita judul",
  },
  {
    name: "Madu",
    bgToken: "block-honey",
    textToken: "ink-primary",
    bgHex: "#FFE08A",
    textHex: "#5C3D26",
    usage: "Sorotan, kutipan, tips guide",
  },
  {
    name: "Sage muda",
    bgToken: "block-sage",
    textToken: "ink-primary",
    bgHex: "#DCE8D2",
    textHex: "#5C3D26",
    usage: "Bagian forage, crop, resep",
  },
  {
    name: "Lavender muda",
    bgToken: "block-lavender",
    textToken: "ink-primary",
    bgHex: "#E4DAF3",
    textHex: "#5C3D26",
    usage: "Bagian item berkualitas tinggi",
  },
  {
    name: "Biru muda",
    bgToken: "block-blue",
    textToken: "ink-primary",
    bgHex: "#D8E4F6",
    textHex: "#5C3D26",
    usage: "Bagian berita dan pemberitahuan",
  },
  {
    name: "Malam (gradien)",
    bgToken: "night-bottom",
    textToken: "star-white",
    bgHex: "#34609F",
    textHex: "#FFFFFF",
    usage: "Sorotan NPC (diukur pada ujung terterang gradien teks)",
  },
] as const;
