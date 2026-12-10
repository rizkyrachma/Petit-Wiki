import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function findResetConfigIssues(source) {
  const issues = [];
  if (/\bTODO\b/i.test(source)) {
    issues.push("Masih terdapat penanda TODO pada src/config/reset.ts.");
  }
  if (/isPlaceholder\s*:\s*true/.test(source)) {
    issues.push("Masih terdapat wilayah dengan isPlaceholder: true pada src/config/reset.ts.");
  }
  return issues;
}

export function shouldFailOnResetConfig(env = process.env) {
  return env.VERCEL_ENV === "production" || env.REQUIRE_RESET_CONFIG === "1";
}

function runCli() {
  const configPath = path.join(process.cwd(), "src", "config", "reset.ts");
  const source = fs.readFileSync(configPath, "utf8");
  const issues = findResetConfigIssues(source);

  if (issues.length === 0) {
    return;
  }

  const strict = shouldFailOnResetConfig(process.env);
  const header = strict
    ? "[check-reset-config] GAGAL: konfigurasi reset harian produksi belum diisi."
    : "[check-reset-config] PERINGATAN: konfigurasi reset harian masih berupa placeholder.";

  const lines = [
    header,
    ...issues.map((item) => `  - ${item}`),
    "  Isi jam reset dan offset zona waktu asli dari game di src/config/reset.ts sebelum deploy produksi.",
  ];

  if (strict) {
    console.error(lines.join("\n"));
    process.exit(1);
  } else {
    console.warn(lines.join("\n"));
  }
}

const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(currentFile)) {
  runCli();
}
