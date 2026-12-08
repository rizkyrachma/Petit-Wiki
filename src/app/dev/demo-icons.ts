import type { QualityKey } from "@/lib/format";

function encodeSvg(body: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">${body}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Ikon geometris buatan sendiri (SVG data URI inline, tanpa file .svg di repo) khusus pratinjau /dev/*.
export const DEMO_QUALITY_ICONS: Record<QualityKey, string> = {
  common: encodeSvg(
    '<rect x="18" y="16" width="28" height="18" rx="6" fill="#7D5A3C"/><rect x="14" y="32" width="36" height="9" rx="4" fill="#5C3D26"/><rect x="19" y="41" width="5" height="11" rx="2" fill="#7D5A3C"/><rect x="40" y="41" width="5" height="11" rx="2" fill="#7D5A3C"/>',
  ),
  uncommon: encodeSvg(
    '<path d="M24 18 C24 9 40 9 40 18" fill="none" stroke="#3A5F3E" stroke-width="4" stroke-linecap="round"/><rect x="20" y="18" width="24" height="30" rx="8" fill="#3A5F3E"/><circle cx="32" cy="33" r="7" fill="#FFE08A"/><rect x="18" y="46" width="28" height="5" rx="2.5" fill="#2A452D"/>',
  ),
  rare: encodeSvg(
    '<rect x="15" y="22" width="32" height="11" rx="5.5" transform="rotate(-24 31 27)" fill="#244B8C"/><circle cx="44" cy="21" r="4.5" fill="#FFE08A"/><path d="M32 32 L21 51 M32 32 L43 51 M32 32 L32 51" stroke="#244B8C" stroke-width="4" stroke-linecap="round"/>',
  ),
  stellar: encodeSvg(
    '<circle cx="32" cy="32" r="22" fill="#59359C"/><path d="M32 14 L36.5 26 L49 27.5 L39.5 36 L42 48.5 L32 42 L22 48.5 L24.5 36 L15 27.5 L27.5 26 Z" fill="#FFE08A"/>',
  ),
  miracle: encodeSvg(
    '<ellipse cx="32" cy="35" rx="24" ry="8" fill="none" stroke="#8C5300" stroke-width="4" transform="rotate(-14 32 35)"/><circle cx="32" cy="32" r="14" fill="#4A2F1B"/><path d="M22 25 L26 16 L32 21 L38 16 L42 25 Z" fill="#F5B800"/><path d="M10 41 C24 47 40 43 54 29" fill="none" stroke="#8C5300" stroke-width="4" stroke-linecap="round"/>',
  ),
  unknown: encodeSvg(
    '<rect x="15" y="15" width="34" height="34" rx="10" fill="#6F5B45"/><path d="M27 26 C27 22 37 22 37 27 C37 30 32 31 32 35" fill="none" stroke="#FBF8EE" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="42" r="2.6" fill="#FBF8EE"/>',
  ),
};

export const DEMO_NPC_ICONS = {
  npcA: encodeSvg(
    '<circle cx="32" cy="32" r="28" fill="#34609F"/><circle cx="32" cy="25" r="10" fill="#FFE08A"/><path d="M16 50 C18 39 46 39 48 50" fill="#FFE08A"/>',
  ),
  npcB: encodeSvg(
    '<circle cx="32" cy="32" r="28" fill="#2F7F93"/><circle cx="32" cy="25" r="10" fill="#FBF8EE"/><path d="M16 50 C18 39 46 39 48 50" fill="#FBF8EE"/>',
  ),
} as const;
