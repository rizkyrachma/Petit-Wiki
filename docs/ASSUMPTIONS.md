# Asumsi Desain dan Teknis

Catatan nilai turunan yang belum tertulis eksplisit di `docs/DESIGN.md` atau `docs/TECH.md` agar mudah ditinjau dan disesuaikan.

## Design Tokens (`src/styles/globals.css`)

1. **Kurva gerak (`cubic-bezier`)**: `DESIGN.md` bagian 7 menetapkan durasi `150-250 ms` tanpa nilai bezier spesifik. Asumsi awal:
   - `--ease-standard`: `cubic-bezier(0.22, 1, 0.36, 1)`
   - `--ease-snappy`: `cubic-bezier(0.2, 0.8, 0.2, 1)`
   - Durasi: `--duration-fast: 150ms`, `--duration-base: 200ms`, `--duration-slow: 250ms`
2. **Ketebalan border selain kartu**: `DESIGN.md` bagian 5 menyebut kartu `~4 px`, bingkai gambar "krem tebal ganda", dan cincin avatar "tipis" tanpa angka piksel eksak. Asumsi awal:
   - `--border-ring`: `3px`
   - `--border-card`: `4px`
   - `--border-frame`: `8px`
3. **Tekstur titik latar krem (`bg-cream-dots`)**: `DESIGN.md` menyebut pola titik halus tanpa ukuran piksel/jarak eksak. Asumsi awal memakai dua lapis `radial-gradient` berukuran `1.25px` pada grid `20px x 20px` bergeser `10px`.
4. **Garis titik pemisah (`divider-dotted-cream`, `divider-dotted-night`)**: ukuran titik tengah `3px` dengan jarak `10px` dan titik ujung `6px`.
5. **Status warna**: seluruh nilai hex warna diambil langsung dari tabel estimasi di `docs/DESIGN.md` bagian 3 dan 6.10 (termasuk tint kotak ikon Kualitas yang dipekatkan satu tingkat agar jelas di atas kartu krem `#F5F0E1`: `common #E6DAC0`, `uncommon #CBE2C1`, `rare #C2D8F5`, `stellar #D6C5F0`, `miracle #FFE18C`, `unknown #DFD8C6`) dan masih perlu diperbarui bila dilakukan sampling eyedropper final.

## Data API dan Skema Zod (`src/lib/schema.ts`)

1. **Uji batas `limit` API (`GET /v1/furniture?limit=N&offset=0`)**:
   - `limit=100` -> HTTP 200 (100 entri)
   - `limit=200` -> HTTP 200 (200 entri)
   - `limit=500` -> HTTP 200 (500 entri)
   - `limit=1000` -> HTTP 200 (918 entri; seluruh koleksi `furniture` saat observasi, tidak ada penolakan HTTP sampai `limit=1000`). `sync-data` memakai ukuran halaman konservatif `200` agar respons tetap ringan.
2. **Field yang belum pernah teramati nilai terisinya**:
   - `neighbor.likedGifts`: kosong (`[]`) pada seluruh `17/17` entri `neighbor` yang tersedia di API saat observasi. Diketik `z.array(z.unknown())` sampai entri nyata dengan `likedGifts` terisi muncul.
3. **Bentuk fakta nyata yang teramati**:
   - Selain `game` dan `value`, `neighbor.unlock` pada `neighbor.1010` (`yunguo`) memakai properti `override` berisi objek teks terlokalisasi (`{ "eng": "Met at the beginning of the tutorial" }`). Skema fakta memakai `z.looseObject({ game?, override?, value })`.
4. **Properti tambahan (`passthrough`)**:
   - Semua objek skema memakai `z.looseObject(...)` agar penambahan field baru oleh API di masa depan tidak menggagalkan proses `sync-data`.
5. **Pemangkasan locale & serialisasi `/data/*.json`**:
   - Validasi Zod selalu dijalankan pada respons penuh dari API sebelum pemangkasan.
   - Setelah validasi lulus, objek teks terlokalisasi (objek non-kosong yang seluruh kuncinya termasuk 15 kode locale resmi API dan seluruh nilainya string) dipangkas agar default hanya menyimpan `ind` dan `eng` (objek non-locale tidak pernah disentuh). Locale tambahan dapat disertakan lewat `--locales=ind,eng,jpn`.
   - Serialisasi memakai format satu entri per baris (kunci objek diurutkan rekursif, urutan entri numerik) untuk memperkecil ukuran file dan menjaga diff per entri tetap bersih.
6. **Aturan sharding `/data`**:
   - Distribusi shard memakai `shard = numericId % N` (dengan cadangan `catalogNo % N` untuk kind ber-ID non-numerik seperti `guide`) dan `N` tetap di `DATA_SHARDS` (`src/lib/config.ts`): `N=4` untuk `furniture`, `critter`, dan `clothing`; `N=2` untuk `guide`; serta `N=1` untuk kind lainnya (`neighbor`, `forage`, `recipe`, `crop`, `planetoid`, `currency`, `shop`, `furniture-set`, `outfit-set`, `item`, `islet`, `banner`). Dataset `calendar` (`data/calendar.json`) dan `news` (`data/news.json`) juga disinkronkan dan dipangkas ke locale `ind,eng`.
   - Pagar pengaman ukuran shard adalah `450 KB` (`MAX_SHARD_BYTES`). Jika suatu kind bertumbuh melebihi `450 KB` per shard, naikkan `DATA_SHARDS[kind]` di `src/lib/config.ts` lalu jalankan `npm run sync-data` agar file lama di luar `N` otomatis dibersihkan.
7. **Aturan helper data (`src/lib/data.ts`)**:
   - Modul memakai `import "server-only"` agar data JSON penuh tidak ikut ke bundel peramban.
   - Pembacaan fakta hanya menggunakan `fact.value` (karena dokumentasi Miracle Parade menjamin `value` sudah mencerminkan `override`); nilai `null`/`undefined` ditampilkan sebagai `"Belum tercatat"`, sementara `game` dan `override` tetap disimpan di data.
   - Kelangkaan (`getQuality`) dibaca dari `furniture.extra[]` berlabel Inggris `"Quality"`, dipetakan berdasarkan nilai Inggris ke kunci stabil (`common`, `uncommon`, `rare`, `stellar`, `miracle`, atau `unknown` jika tidak cocok; tidak memakai teks Indonesia sebagai kunci), dengan label lokal lewat `t()`.
   - Domain sumber gambar yang diizinkan (`cdn.miracleparade.com`) disimpan di `ALLOWED_IMAGE_DOMAINS` pada `src/lib/config.ts` dan diverifikasi bersama protokol `https:` oleh `getIconUrl()`.
   - Referensi yatim (`getEntryById`, `resolveRef`) mengembalikan `null` tanpa melempar galat.

## Layout Global `[locale]` dan Beranda (Tahap 5)

1. **Routing locale ringan (`src/lib/i18n.ts`)**: `src/app/[locale]/layout.tsx` membangun dua locale statis (`id` dan `en`) lewat `generateStaticParams()` dengan `dynamicParams = false`, tanpa menambah dependensi `next-intl` pada tahap ini. Rute akar `/` diarahkan ke `/id`. Locale rute `id` dipetakan ke kode data `"ind"`, dan `en` ke `"eng"`.
2. **Tautan navigasi sementara**: karena batas Tahap 5 tidak membuat halaman daftar/detail, tautan di `TopBar`, kartu kategori, dan tombol sekunder Beranda diarahkan sementara ke jangkar bagian di Beranda (`#pembuka`, `#kategori`, `#item-pilihan`, `#terbaru`, `#sorotan-npc`, `#pencarian`) agar tidak menghasilkan 404 sebelum halaman daftar/detail dibangun pada tahap berikutnya.
3. **Pemilihan data nyata di Beranda**:
   - **3 NPC nyata** dipilih secara deterministik dari `getNeighbors()` (3 entri pertama yang memiliki `extra` berlabel Inggris `"Role"`, dengan cadangan entri awal lainnya bila kurang dari 3).
   - **6 item nyata** dipilih secara deterministik dari `getFurniture()` dengan urutan 1 item per tingkat Kualitas (`common`, `uncommon`, `rare`, `stellar`, `miracle`) ditambah 1 entri berikutnya agar seluruh tingkat Kualitas tampil.

## Relasi dan Halaman NPC (Tahap 6)

1. **Indeks relasi (`src/lib/relations.ts`)**: memakai `import "server-only"` dan membangun indeks dua arah sekali saat build/render di server (`getNeighborGifts`, `getItemRelations`), dengan parsing aman Zod untuk `recipe.output` dan `recipe.materials`. Referensi yatim diabaikan tanpa melempar galat.
2. **Format URL tautan hadiah item**: diselaraskan ke `/[locale]/items/[kind]/[slug]` sesuai spesifikasi Tahap 7 sehingga seluruh tautan hadiah di halaman NPC langsung menuju halaman detail item statis.
3. **Nilai kosong di profil NPC**: bila peran (`extra["Role"]`), peta bintang (`galaxy`), cara membuka (`unlock`), atau `lovedGifts` kosong, antarmuka menampilkan `"Belum tercatat"` (`"Not recorded"` pada `/en`). Kelompok preferensi `ChipList` yang kosong disembunyikan sesuai `DESIGN.md` 6.7.

## Katalog dan Detail Item (Tahap 7)

1. **Halaman daftar `/[locale]/items`**: dibangun statis per locale (`id` dan `en`) dengan `<Suspense>` membungkus `ItemsCatalog` (`useSearchParams`). Status tab (`tab`), pencarian (`q`), sub-kategori (`cat`), Kualitas (`quality`), sortir (`sort`), dan halaman (`page`) tersimpan di URL query string. Pagination memakai `40` item per halaman agar baris `InventoryGrid` (`4/5/8` kolom) terisi merata dan DOM tetap ringan.
2. **Halaman detail `/[locale]/items/[kind]/[slug]`**: dibangun statis saat build lewat `generateStaticParams()` untuk seluruh `5` kind (`furniture`, `recipe`, `critter`, `forage`, `crop`) x `2` locale (`3.704` rute), tanpa ISR.
3. **Relasi dua arah (`src/lib/relations.ts`)**: menyediakan `getNeighborGifts`, `getItemRelations` (`lovedBy`, `dislikedBy`, `producedByRecipes` beserta bahan resep, `usedInRecipes`), dan `getRecipeDetails` (`output`, `materials`).
4. **Pengecualian tampilan Kualitas di grid `/[locale]/items` (keputusan pemilik proyek)**: `QualityBadge` visual di bawah nama item disembunyikan di grid daftar `/items` (`hideQualityBadge`) sehingga hanya tint latar kotak ikon dan teks `sr-only` yang tampil di daftar; badge lengkap dengan titik tetap tampil di halaman detail `/[locale]/items/[kind]/[slug]`. Catatan risiko: perbedaan tingkat pada grid daftar hanya mengandalkan warna tint (pengecualian terhadap `DESIGN.md` 6.10 & `PRD.md` 8).
