# Aturan Proyek: Petit Planet Wiki (proyek penggemar)

Baca docs/PRD.md, docs/DESIGN.md, dan docs/TECH.md sebelum mengerjakan tugas apa pun.
Jika dokumen bertentangan dengan asumsi Anda, dokumen yang menang.

## Aturan keras
1. Dilarang menyimpan, mengunggah ulang, atau men-commit aset game (ikon, ilustrasi, logo, font, suara, peta).
2. Dilarang mengekstrak file dari game dan dilarang men-scrape situs atau wiki lain secara massal.
3. Dilarang menyalin kode dari repo Miracle Parade (lisensi non-komersial); data diambil lewat API publik.
4. Dilarang memakai nama, logo, teks, atau ilustrasi dari situs resmi game. Semua ilustrasi dan placeholder dibuat sendiri.
5. Footer di semua halaman wajib memuat disclaimer proyek penggemar dan atribusi sumber data.
6. Tanpa iklan dan tanpa monetisasi.
7. Jangan men-commit docs/reference/ (screenshot referensi).

## Cara kerja
- Untuk setiap tugas: buat rencana implementasi singkat dulu dan tunggu persetujuan.
- Kerjakan hanya cakupan tugas yang diminta; jangan menambah fitur lain.
- Jangan mengarang nilai desain atau skema data; jika belum jelas, catat di docs/ASSUMPTIONS.md dan tanyakan.
- Setelah selesai: jalankan lint, typecheck, dan tes; jelaskan apa yang berubah dan apa yang belum selesai.
- Commit kecil dengan pesan yang jelas.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
