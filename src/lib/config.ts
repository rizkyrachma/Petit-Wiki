export const DATA_SHARDS = {
  neighbor: 1,
  furniture: 4,
  forage: 1,
  recipe: 1,
  critter: 4,
  crop: 1,
} as const;

export type SyncKind = keyof typeof DATA_SHARDS;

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

export function getShardIndex(id: string, shardCount: number): number {
  if (shardCount <= 1) return 0;
  const numericId = extractNumericId(id);
  return Number.isFinite(numericId) ? numericId % shardCount : 0;
}

export function getShardFileNames(kind: SyncKind): string[] {
  const count = DATA_SHARDS[kind];
  if (count <= 1) return [`${kind}.json`];
  return Array.from({ length: count }, (_, index) => `${kind}.${index}.json`);
}
