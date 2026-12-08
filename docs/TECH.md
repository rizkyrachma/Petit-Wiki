# TECH.md — Spesifikasi Teknis Petit Planet Wiki

## Stack
Next.js (App Router) + TypeScript strict, Tailwind CSS v4 (design tokens via @theme),
Zod untuk validasi, MDX untuk guide, TanStack Table untuk tabel, Fuse.js untuk pencarian,
Framer Motion untuk animasi (hormati prefers-reduced-motion), next-intl untuk bahasa,
Vitest + Playwright untuk tes, ESLint + tsc untuk kualitas. Hosting: Vercel atau Cloudflare Pages.

## Struktur
/data                hasil sync (neighbor.json, furniture.json, recipe.json, critter.json, crop.json, forage.json)
/content/guides      guide MDX buatan sendiri
/scripts/sync-data.ts   ambil dari API, validasi Zod, tulis JSON
/messages            id.json, en.json
/src/app/[locale]    halaman: beranda, neighbors, items, guides, search, about
/src/components/game komponen bergaya game
/src/components/mdx  komponen untuk dipakai di guide
/src/lib             config.ts, data.ts, schema.ts, relations.ts
/src/styles/globals.css   design tokens

## Data
Sumber: API publik Miracle Parade, basis https://api.miracleparade.com/v1
Kinds: neighbor, critter, crop, forage, furniture, recipe, planetoid, guide. Opsional (fase berikutnya): clothing, currency, shop.
Endpoint: GET /v1/{kind}?limit=&offset= dan GET /v1/{kind}/{slug}.
- Respons daftar berupa array JSON langsung (tanpa field total). Telusuri dengan limit dan offset sampai jumlah hasil lebih sedikit dari limit. Hasil uji batas limit: API menerima hingga limit=1000 (mengembalikan seluruh 918 entri furniture); sync-data memakai ukuran halaman aman (mis. 200).
- Simpan dan referensikan id (permanen), bukan slug (slug bisa berubah). URL memakai slug.
- Teks berbentuk objek per locale (eng, ind, dst). Helper: t(text, lang='ind') = text[lang] ?? text.eng ?? ''.
- Fakta berbentuk {game?, override?, value}; tampilkan value; jika null tampilkan 'Belum tercatat'.
- SEBELUM menulis skema Zod, ambil contoh respons nyata dari API dan simpan di docs/api-samples/. Skema harus mengikuti respons nyata, bukan tebakan; properti tambahan yang tidak dikenal diloloskan (passthrough).
- Rate limit sumber: sekitar 300 request/menit/endpoint; jangan pakai /v1/export berlebihan (10/jam). Beri jeda, tangani 429 dengan Retry-After, kirim User-Agent yang mengidentifikasi proyek.

## sync-data
- Telusuri semua halaman per kind (limit/offset), validasi respons penuh dengan Zod terlebih dahulu, lalu pangkas objek teks terlokalisasi agar hanya menyimpan locale `ind` dan `eng` secara default (dapat ditambah lewat argumen `--locales=ind,eng,...`).
- Sharding deterministik `shard = numericId % N` dengan nilai `N` tetap per kind di `src/lib/config.ts` (`N=4` untuk `furniture` dan `critter` -> `data/<kind>.0.json`..`3.json`; `N=1` tetap `data/<kind>.json`). Untuk menaikkan `N`, ubah `DATA_SHARDS` di `src/lib/config.ts` lalu jalankan `npm run sync-data`; file lama/shard di luar `N` otomatis dihapus.
- Di dalam tiap shard, entri diurutkan secara numerik (id numerik / catalogNo) dengan serialisasi stabil satu entri per baris dan kunci terurut (diff Git bersih per entri).
- Pagar pengaman: gagal tanpa menulis file jika ada shard melebihi `450 KB` (saran: naikkan `N` untuk kind tersebut).
- Jika validasi gagal: tampilkan id entri dan path field yang bermasalah, jangan menulis apa pun, keluar dengan kode error.
- Idempoten. Dokumentasikan cara pakai di README.

## Relasi (wajib)
lib/relations.ts membangun indeks saat build: item -> disukai oleh NPC, dipakai di resep, bahan resep; NPC -> hadiah yang disukai.

## Gambar
Field icon (URL penuh .webp dari API) boleh dipakai. Simpan hanya URL-nya di data; dilarang mengunduh atau menyimpan file gambar di repo, /public, atau server. Tampilkan lewat tag <img> yang menunjuk ke URL sumber, dengan placeholder berinisial buatan sendiri sebagai cadangan jika gagal dimuat. Jika nanti memakai Content-Security-Policy, `img-src` harus mengizinkan domain dari `ALLOWED_IMAGE_DOMAINS` di `src/lib/config.ts`.

## Rendering dan SEO
Semua halaman berbasis data dibangun statis saat build (`generateStaticParams`), tanpa ISR (`revalidate`), karena data hanya berubah lewat `sync-data` dan deploy ulang. Metadata, canonical, Open Graph, sitemap.xml, robots.txt di setiap halaman.

## Kualitas
npm run lint, tsc --noEmit, npm test harus lulus. Lighthouse mobile: Performance >= 90, Accessibility >= 95, SEO >= 95. Uji di 360, 768, 1280 px.

## Penyimpanan data (keputusan proyek)
Data teks hasil sync disimpan di /data dan dilacak Git karena proyek bersifat non-komersial dan untuk keperluan sekolah, agar deploy tidak bergantung pada ketersediaan API saat runtime. Jika suatu saat perlu mode lokal saja, tambahkan /data/ kembali ke .gitignore.
