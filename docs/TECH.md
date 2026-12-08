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
/src/lib             data.ts, schema.ts, relations.ts
/src/styles/globals.css   design tokens

## Data
Sumber: API publik Miracle Parade, basis https://api.miracleparade.com/v1
Kinds: neighbor, critter, crop, forage, furniture, recipe, planetoid, guide.
Endpoint: GET /v1/{kind}?limit=&offset= dan GET /v1/{kind}/{slug}.
- Simpan dan referensikan id (permanen), bukan slug (slug bisa berubah). URL memakai slug.
- Teks berbentuk objek per locale (eng, ind, dst). Helper: t(text, lang='ind') = text[lang] ?? text.eng ?? ''.
- Fakta berbentuk {game, value}; tampilkan value; jika null tampilkan 'Belum tercatat'.
- SEBELUM menulis skema Zod, ambil contoh respons nyata dari API dan simpan di docs/api-samples/. Skema harus mengikuti respons nyata, bukan tebakan.
- Rate limit sumber: sekitar 300 request/menit/endpoint; jangan pakai /v1/export berlebihan (10/jam). Beri jeda, tangani 429 dengan Retry-After, kirim User-Agent yang mengidentifikasi proyek.

## sync-data
- Telusuri semua halaman per kind (limit/offset), validasi Zod, urutkan berdasarkan id, serialisasi stabil (diff Git bersih).
- Jika validasi gagal: jangan menulis apa pun, keluar dengan kode error.
- Idempoten. Dokumentasikan cara pakai di README.

## Relasi (wajib)
lib/relations.ts membangun indeks saat build: item -> disukai oleh NPC, dipakai di resep, bahan resep; NPC -> hadiah yang disukai.

## Gambar
Default selalu placeholder buatan sendiri. URL gambar dari data hanya dipakai bila ada di data DAN izin sudah dikonfirmasi pemilik proyek. Jangan unduh gambar ke repo atau /public.

## Rendering dan SEO
generateStaticParams untuk halaman detail, revalidate 3600 untuk halaman berbasis data. Metadata, canonical, Open Graph, sitemap.xml, robots.txt di setiap halaman.

## Kualitas
npm run lint, tsc --noEmit, npm test harus lulus. Lighthouse mobile: Performance >= 90, Accessibility >= 95, SEO >= 95. Uji di 360, 768, 1280 px.

## Opsi aman jika izin data belum jelas
Jalankan sync-data lokal saja, masukkan /data ke .gitignore, semua gambar placeholder.