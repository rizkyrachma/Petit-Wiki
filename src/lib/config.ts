export const DATA_SHARDS = {
  neighbor: 1,
  furniture: 4,
  forage: 1,
  recipe: 1,
  critter: 4,
  crop: 1,
  clothing: 4,
  planetoid: 1,
  currency: 1,
  shop: 1,
  guide: 2,
  "furniture-set": 1,
  "outfit-set": 1,
  item: 1,
  islet: 1,
  banner: 1,
} as const;

export type SyncKind = keyof typeof DATA_SHARDS;

export const ITEM_KINDS = [
  "furniture",
  "furniture-set",
  "clothing",
  "outfit-set",
  "recipe",
  "item",
  "critter",
  "forage",
  "crop",
  "currency",
] as const;

export type ItemKind = (typeof ITEM_KINDS)[number];

export function isItemKind(value: string): value is ItemKind {
  return (ITEM_KINDS as readonly string[]).includes(value);
}

export const MAX_SHARD_BYTES = 450 * 1024;

export const ALLOWED_IMAGE_DOMAINS = ["cdn.miracleparade.com"] as const;

export function extractNumericId(id: string): number {
  const match = id.match(/(\d+)$/);
  return match ? Number(match[1]) : Number.POSITIVE_INFINITY;
}

export function compareByNumericId(
  a: { id: string; catalogNo: number },
  b: { id: string; catalogNo: number },
): number {
  const numDiff = extractNumericId(a.id) - extractNumericId(b.id);
  if (numDiff !== 0) return numDiff;
  const catDiff = a.catalogNo - b.catalogNo;
  if (catDiff !== 0) return catDiff;
  return a.id.localeCompare(b.id);
}

export function getShardIndex(
  id: string,
  shardCount: number,
  fallbackNumeric?: number,
): number {
  if (shardCount <= 1) return 0;
  const numericId = extractNumericId(id);
  if (Number.isFinite(numericId)) {
    return numericId % shardCount;
  }
  if (typeof fallbackNumeric === "number" && Number.isFinite(fallbackNumeric)) {
    return Math.abs(Math.trunc(fallbackNumeric)) % shardCount;
  }
  return 0;
}

export function getShardFileNames(kind: SyncKind): string[] {
  const count = DATA_SHARDS[kind];
  if (count <= 1) return [`${kind}.json`];
  return Array.from({ length: count }, (_, index) => `${kind}.${index}.json`);
}
