import fs from "node:fs";
import path from "node:path";
import type { z } from "zod";
import {
  compareByNumericId,
  DATA_SHARDS,
  getShardFileNames,
  getShardIndex,
  MAX_SHARD_BYTES,
  type SyncKind,
} from "../src/lib/config.ts";
import {
  bannerSchema,
  calendarDatasetSchema,
  clothingSchema,
  critterSchema,
  cropSchema,
  currencySchema,
  forageSchema,
  furnitureSchema,
  furnitureSetSchema,
  generalItemSchema,
  guideSchema,
  isletSchema,
  neighborSchema,
  newsListSchema,
  outfitSetSchema,
  planetoidSchema,
  recipeSchema,
  shopSchema,
} from "../src/lib/schema.ts";

const API_BASE = "https://api.miracleparade.com/v1";
const USER_AGENT = "petit-wiki/0.1.0 (non-commercial fan project)";
const PAGE_LIMIT = 200;
const REQUEST_DELAY_MS = 300;
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_RETRIES = 3;
const DEFAULT_LOCALES = ["ind", "eng"] as const;

// Daftar kode locale resmi dari GET /v1 (docs/api-samples/index.json).
const KNOWN_LOCALES = new Set([
  "eng",
  "chs",
  "cht",
  "fra",
  "deu",
  "spa",
  "por",
  "rus",
  "jpn",
  "kor",
  "tha",
  "vie",
  "ind",
  "tur",
  "ita",
]);

const KIND_SCHEMAS: Record<SyncKind, z.ZodType<SyncedEntry>> = {
  neighbor: neighborSchema,
  furniture: furnitureSchema,
  forage: forageSchema,
  recipe: recipeSchema,
  critter: critterSchema,
  crop: cropSchema,
  clothing: clothingSchema,
  planetoid: planetoidSchema,
  currency: currencySchema,
  shop: shopSchema,
  guide: guideSchema,
  "furniture-set": furnitureSetSchema,
  "outfit-set": outfitSetSchema,
  item: generalItemSchema,
  islet: isletSchema,
  banner: bannerSchema,
};

type DatasetKind = "calendar" | "news";
const DATASET_ENDPOINTS: Record<DatasetKind, string> = {
  calendar: "/datasets/calendar",
  news: "/news",
};

type SyncedEntry = { id: string; catalogNo: number };

interface ValidationFailure {
  kind: SyncKind;
  id: string;
  path: string;
  message: string;
}

interface PreparedShard {
  kind: SyncKind;
  fileName: string;
  entryCount: number;
  content: string;
  bytes: number;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function parseRetryAfterMs(headerValue: string | null): number {
  if (!headerValue) return 5_000;
  const seconds = Number(headerValue);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.ceil(seconds * 1_000);
  }
  const dateMs = Date.parse(headerValue);
  if (!Number.isNaN(dateMs)) {
    return Math.max(0, dateMs - Date.now());
  }
  return 5_000;
}

async function fetchJsonWithRetry(url: string): Promise<unknown> {
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const res = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (res.status === 429 || (res.status >= 500 && res.status <= 504)) {
      if (attempt === MAX_RETRIES) {
        throw new Error(`HTTP ${res.status} pada ${url} setelah ${MAX_RETRIES} percobaan ulang`);
      }
      const waitMs =
        res.status === 429
          ? Math.min(parseRetryAfterMs(res.headers.get("retry-after")), 60_000)
          : 1_500 * (attempt + 1);
      console.warn(`HTTP ${res.status} pada ${url}; menunggu ${waitMs} ms...`);
      await sleep(waitMs);
      continue;
    }

    if (!res.ok) {
      const snippet = (await res.text()).slice(0, 300);
      throw new Error(`HTTP ${res.status} pada ${url}: ${snippet}`);
    }

    return res.json();
  }

  throw new Error(`Gagal mengambil ${url}`);
}

async function fetchAllEntries(kind: SyncKind): Promise<unknown[]> {
  const all: unknown[] = [];
  let offset = 0;

  while (true) {
    const url = `${API_BASE}/${kind}?limit=${PAGE_LIMIT}&offset=${offset}`;
    const payload = await fetchJsonWithRetry(url);
    if (!Array.isArray(payload)) {
      throw new Error(`Respons ${url} bukan array JSON`);
    }
    all.push(...payload);

    if (payload.length < PAGE_LIMIT) {
      break;
    }

    offset += PAGE_LIMIT;
    await sleep(REQUEST_DELAY_MS);
  }

  return all;
}

function isLocalizedTextObject(record: Record<string, unknown>): boolean {
  const keys = Object.keys(record);
  if (keys.length === 0) return false;
  return keys.every(
    (key) => KNOWN_LOCALES.has(key) && typeof record[key] === "string",
  );
}

function pruneLocalesAndSortKeys(
  value: unknown,
  allowedLocales: Set<string>,
): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => pruneLocalesAndSortKeys(item, allowedLocales));
  }
  if (value !== null && typeof value === "object") {
    const record = value as Record<string, unknown>;
    const localized = isLocalizedTextObject(record);
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      if (localized && !allowedLocales.has(key)) continue;
      sorted[key] = pruneLocalesAndSortKeys(record[key], allowedLocales);
    }
    return sorted;
  }
  return value;
}

function serializeStable(entries: unknown[], allowedLocales: Set<string>): string {
  if (entries.length === 0) return "[]\n";
  const lines = entries.map(
    (entry) => `  ${JSON.stringify(pruneLocalesAndSortKeys(entry, allowedLocales))}`,
  );
  return `[\n${lines.join(",\n")}\n]\n`;
}

function prepareShards(
  kind: SyncKind,
  entries: SyncedEntry[],
  allowedLocales: Set<string>,
): PreparedShard[] {
  const shardCount = DATA_SHARDS[kind];
  const fileNames = getShardFileNames(kind);
  const buckets: SyncedEntry[][] = Array.from({ length: shardCount }, () => []);

  for (const entry of entries) {
    const shardIndex = getShardIndex(entry.id, shardCount, entry.catalogNo);
    buckets[shardIndex].push(entry);
  }

  return buckets.map((bucket, index) => {
    bucket.sort(compareByNumericId);
    const content = serializeStable(bucket, allowedLocales);
    return {
      kind,
      fileName: fileNames[index],
      entryCount: bucket.length,
      content,
      bytes: Buffer.byteLength(content, "utf8"),
    };
  });
}

function removeStaleKindFiles(dataDir: string, kind: SyncKind): void {
  const expectedFiles = new Set(getShardFileNames(kind));
  const pattern = new RegExp(`^${kind}(?:\\.\\d+)?\\.json$`);

  for (const existing of fs.readdirSync(dataDir)) {
    if (pattern.test(existing) && !expectedFiles.has(existing)) {
      const target = path.join(dataDir, existing);
      fs.unlinkSync(target);
      console.log(`Menghapus file lama tidak terpakai: ${target}`);
    }
  }
}

function parseCliArgs(argv: string[]): {
  dryRun: boolean;
  kinds: SyncKind[];
  datasets: DatasetKind[];
  locales: Set<string>;
} {
  let dryRun = false;
  const requestedKinds: SyncKind[] = [];
  const requestedDatasets: DatasetKind[] = [];
  let locales = new Set<string>(DEFAULT_LOCALES);

  for (const arg of argv) {
    if (arg === "--dry-run") {
      dryRun = true;
      continue;
    }
    if (arg.startsWith("--kind=")) {
      const value = arg.slice("--kind=".length);
      if (!(value in KIND_SCHEMAS)) {
        throw new Error(
          `Kind tidak dikenal: "${value}". Pilihan: ${Object.keys(KIND_SCHEMAS).join(", ")}`,
        );
      }
      requestedKinds.push(value as SyncKind);
      continue;
    }
    if (arg.startsWith("--dataset=")) {
      const value = arg.slice("--dataset=".length);
      if (!(value in DATASET_ENDPOINTS)) {
        throw new Error(
          `Dataset tidak dikenal: "${value}". Pilihan: ${Object.keys(DATASET_ENDPOINTS).join(", ")}`,
        );
      }
      requestedDatasets.push(value as DatasetKind);
      continue;
    }
    if (arg.startsWith("--locales=")) {
      const codes = arg
        .slice("--locales=".length)
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
      if (codes.length === 0) {
        throw new Error("--locales tidak boleh kosong");
      }
      for (const code of codes) {
        if (!KNOWN_LOCALES.has(code)) {
          throw new Error(
            `Kode locale tidak dikenal: "${code}". Pilihan: ${[...KNOWN_LOCALES].join(", ")}`,
          );
        }
      }
      locales = new Set(codes);
      continue;
    }
    throw new Error(`Argumen tidak dikenal: "${arg}"`);
  }

  const hasExplicitFilter =
    requestedKinds.length > 0 || requestedDatasets.length > 0;
  const kinds = hasExplicitFilter
    ? requestedKinds
    : (Object.keys(KIND_SCHEMAS) as SyncKind[]);
  const datasets = hasExplicitFilter
    ? requestedDatasets
    : (Object.keys(DATASET_ENDPOINTS) as DatasetKind[]);

  return { dryRun, kinds, datasets, locales };
}

function validateEntries(
  kind: SyncKind,
  schema: z.ZodType<SyncedEntry>,
  rawItems: unknown[],
): { valid: SyncedEntry[]; failures: ValidationFailure[] } {
  const valid: SyncedEntry[] = [];
  const failures: ValidationFailure[] = [];

  for (let i = 0; i < rawItems.length; i++) {
    const raw = rawItems[i];
    const entryId =
      raw !== null &&
      typeof raw === "object" &&
      "id" in raw &&
      typeof (raw as { id?: unknown }).id === "string"
        ? (raw as { id: string }).id
        : `[index:${i}]`;

    const result = schema.safeParse(raw);
    if (result.success) {
      valid.push(result.data);
      continue;
    }

    for (const issue of result.error.issues) {
      failures.push({
        kind,
        id: entryId,
        path: issue.path.length > 0 ? issue.path.map(String).join(".") : "(root)",
        message: issue.message,
      });
    }
  }

  return { valid, failures };
}

async function main(): Promise<void> {
  const { dryRun, kinds, datasets, locales } = parseCliArgs(process.argv.slice(2));
  const allFailures: ValidationFailure[] = [];
  const preparedByKind = new Map<SyncKind, PreparedShard[]>();
  const preparedDatasets: {
    name: DatasetKind;
    fileName: string;
    content: string;
    bytes: number;
    summary: string;
  }[] = [];

  for (let i = 0; i < kinds.length; i++) {
    const kind = kinds[i];
    if (i > 0) await sleep(REQUEST_DELAY_MS);

    const rawItems = await fetchAllEntries(kind);
    const { valid, failures } = validateEntries(kind, KIND_SCHEMAS[kind], rawItems);

    console.log(
      `[${kind}] diambil=${rawItems.length}, valid=${valid.length}, galat=${failures.length}, shards=${DATA_SHARDS[kind]}`,
    );

    if (failures.length > 0) {
      allFailures.push(...failures);
    } else {
      preparedByKind.set(kind, prepareShards(kind, valid, locales));
    }
  }

  for (const dataset of datasets) {
    await sleep(REQUEST_DELAY_MS);
    const raw = await fetchJsonWithRetry(`${API_BASE}${DATASET_ENDPOINTS[dataset]}`);
    if (dataset === "calendar") {
      const parsed = calendarDatasetSchema.safeParse(raw);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          allFailures.push({
            kind: "neighbor",
            id: "dataset:calendar",
            path: issue.path.map(String).join(".") || "(root)",
            message: issue.message,
          });
        }
        continue;
      }
      const pruned = pruneLocalesAndSortKeys(parsed.data, locales);
      const content = `${JSON.stringify(pruned)}\n`;
      const bytes = Buffer.byteLength(content, "utf8");
      console.log(
        `[dataset:calendar] market=${parsed.data.market.length}, seasons=${parsed.data.seasons.length}, size=${(bytes / 1024).toFixed(2)} KB`,
      );
      preparedDatasets.push({
        name: dataset,
        fileName: "calendar.json",
        content,
        bytes,
        summary: `market=${parsed.data.market.length}, seasons=${parsed.data.seasons.length}`,
      });
    } else {
      const parsed = newsListSchema.safeParse(raw);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          allFailures.push({
            kind: "neighbor",
            id: "dataset:news",
            path: issue.path.map(String).join(".") || "(root)",
            message: issue.message,
          });
        }
        continue;
      }
      const sortedNews = [...parsed.data].sort((a, b) =>
        b.date.localeCompare(a.date) || a.id.localeCompare(b.id),
      );
      const content = serializeStable(sortedNews, locales);
      const bytes = Buffer.byteLength(content, "utf8");
      console.log(
        `[dataset:news] diambil=${sortedNews.length}, size=${(bytes / 1024).toFixed(2)} KB`,
      );
      preparedDatasets.push({
        name: dataset,
        fileName: "news.json",
        content,
        bytes,
        summary: `${sortedNews.length} berita`,
      });
    }
  }

  if (allFailures.length > 0) {
    console.error(`\nValidasi gagal (${allFailures.length} galat). Tidak ada file yang ditulis:`);
    for (const f of allFailures) {
      console.error(`- [${f.kind}] id=${f.id} path=${f.path}: ${f.message}`);
    }
    process.exit(1);
  }

  const oversized: { fileName: string; bytes: number; hint: string }[] = [];
  for (const shards of preparedByKind.values()) {
    for (const shard of shards) {
      if (shard.bytes > MAX_SHARD_BYTES) {
        oversized.push({
          fileName: shard.fileName,
          bytes: shard.bytes,
          hint: `naikkan DATA_SHARDS["${shard.kind}"] di src/lib/config.ts`,
        });
      }
    }
  }
  for (const ds of preparedDatasets) {
    if (ds.bytes > MAX_SHARD_BYTES) {
      oversized.push({
        fileName: ds.fileName,
        bytes: ds.bytes,
        hint: `pecah dataset ${ds.name}`,
      });
    }
  }

  if (oversized.length > 0) {
    console.error(
      `\nUkuran file melebihi batas ${(MAX_SHARD_BYTES / 1024).toFixed(0)} KB. Tidak ada file yang ditulis:`,
    );
    for (const item of oversized) {
      const kb = (item.bytes / 1024).toFixed(2);
      console.error(
        `- data/${item.fileName} (${kb} KB > 450 KB). Saran: ${item.hint}.`,
      );
    }
    process.exit(1);
  }

  if (dryRun) {
    console.log(
      `\nMode --dry-run selesai (locales=${[...locales].join(",")}): semua entri valid dan semua file <= 450 KB, tidak ada file yang ditulis.`,
    );
    return;
  }

  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });

  for (const [kind, shards] of preparedByKind.entries()) {
    for (const shard of shards) {
      const outPath = path.join(dataDir, shard.fileName);
      fs.writeFileSync(outPath, shard.content, "utf8");
      const kb = (shard.bytes / 1024).toFixed(2);
      console.log(
        `Menulis ${outPath} (${shard.entryCount} entri, ${kb} KB, locales=${[...locales].join(",")})`,
      );
    }
    removeStaleKindFiles(dataDir, kind);
  }

  for (const ds of preparedDatasets) {
    const outPath = path.join(dataDir, ds.fileName);
    fs.writeFileSync(outPath, ds.content, "utf8");
    const kb = (ds.bytes / 1024).toFixed(2);
    console.log(
      `Menulis ${outPath} (${ds.summary}, ${kb} KB, locales=${[...locales].join(",")})`,
    );
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`sync-data gagal: ${message}`);
  process.exit(1);
});
