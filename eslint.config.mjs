import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/lib/data",
                "**/lib/data",
                "**/lib/data.*",
                "@/lib/relations",
                "**/lib/relations",
                "**/lib/relations.*",
              ],
              message:
                "Komponen tidak boleh mengimpor modul server-only (src/lib/data.ts atau src/lib/relations.ts). Gunakan src/lib/format.ts atau src/lib/config.ts.",
            },
          ],
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
