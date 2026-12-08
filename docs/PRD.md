# PRD Petit Wiki (Fan Project)

Dokumen kebutuhan produk untuk wiki web berbahasa Indonesia tentang game Petit Planet. Versi ini dibuat ulang dengan tambahan kebutuhan desain responsif. Dokumen ini menjelaskan apa yang dibangun. Tampilan dijelaskan di DESIGN.md, dan teknis di TECH.md.

## 1. Ringkasan Produk

Petit Wiki adalah situs fan project tidak resmi yang berisi guide dan informasi item serta NPC (neighbor) dari game Petit Planet. Nilai utamanya adalah guide berbahasa Indonesia yang rapi, relasi antar data yang membantu pemain (misalnya item ini disukai NPC siapa), dan tampilan yang terasa seperti dunia game namun tetap nyaman dibaca di perangkat apa pun.

Nama situs: Petit Wiki.

## 2. Latar Belakang dan Masalah

Pemain Indonesia membutuhkan informasi game yang mudah dicari dan dipahami dalam bahasa mereka. Sumber yang ada umumnya berbahasa Inggris, datanya tersebar, dan tampilannya tidak selalu nyaman dibuka dari ponsel. Miracle Parade sudah menyediakan data lengkap lewat API publik, tetapi belum fokus pada guide berbahasa Indonesia. Celah inilah yang diisi proyek ini.

Catatan: klaim kebutuhan pengguna di atas masih asumsi awal dan perlu divalidasi dengan pemain nyata, misalnya lewat survei singkat di komunitas.

## 3. Tujuan dan Non-Tujuan

### Tujuan

1. Menyediakan halaman informasi NPC dan item yang lengkap, cepat dicari, dan mudah difilter.
2. Menyediakan guide berbahasa Indonesia yang terhubung otomatis dengan data item dan NPC.
3. Menyajikan tampilan bergaya game yang responsif di ponsel, tablet, dan desktop.
4. Menjaga kepatuhan terhadap hak cipta, lisensi, dan syarat penggunaan API.

### Non-Tujuan

1. Tidak menyalin isi situs lain secara massal.
2. Tidak mengunggah ulang aset game (ikon, ilustrasi, logo, font) ke repo atau server sendiri.
3. Tidak memasang iklan atau monetisasi.
4. Tidak membuat akun pengguna, panel admin, atau database pada fase awal. Data berasal dari file JSON statis dan guide dari file MDX.
5. Tidak meniru identitas situs resmi (nama, logo, dan teks).

## 4. Persona Pengguna

| Persona | Kebutuhan | Perangkat utama |
| --- | --- | --- |
| Pemain baru | Panduan awal yang jelas dan bahasa sederhana | Ponsel |
| Pemain aktif | Mencari cepat hadiah NPC, resep, harga, dan cara mendapatkan item | Ponsel dan tablet |
| Kolektor | Menjelajahi dan memfilter koleksi furniture, critter, dan crop | Desktop dan tablet |
| Kontributor guide | Menulis guide yang bisa menyisipkan data otomatis | Desktop |

Persona dan skenario di atas adalah asumsi awal.

## 5. Lingkup per Fase

| Fase | Isi | Keterangan |
| --- | --- | --- |
| MVP | Beranda, daftar dan detail NPC, daftar dan detail item (furniture dan satu kategori lain), pencarian, 3 sampai 5 guide, footer disclaimer | Fokus pada fondasi dan responsivitas |
| Fase 2 | Kategori lain (recipe, critter, crop, forage), filter lanjutan, relasi dua arah penuh, tab Terbaru | Menambah kedalaman data |
| Fase 3 | Tracker sederhana, versi dua bahasa, SEO lanjutan | Opsional, bergantung tujuan proyek |

## 6. Kebutuhan Fungsional

Prioritas: P0 wajib untuk MVP, P1 penting setelah MVP, P2 opsional.

### 6.1 Beranda (P0)

- Panel sambutan dengan kolom pencarian besar.
- Pintasan kategori.
- Guide terbaru.
- Item pilihan.
- Sorotan NPC dengan pemilih avatar.
- Daftar ulang tahun NPC.
- Footer berisi disclaimer dan atribusi.

### 6.2 NPC (P0)

- Halaman daftar dengan grid kartu, pencarian, dan filter.
- Halaman detail berisi peran, lokasi, ulang tahun, hadiah yang disukai, dan item terkait.
- Bagian dialog gaya balon percakapan hanya memakai teks yang boleh dipakai.

### 6.3 Item (P0)

- Halaman daftar dalam bentuk grid ala inventori dengan filter kategori, rarity, dan harga.
- Halaman detail berisi deskripsi, harga, cara didapat, dan relasi balik (disukai NPC mana dan dipakai di resep apa).
- Rarity ditampilkan dengan warna dan label teks.

### 6.4 Guide (P0)

- Guide ditulis dalam MDX.
- Komponen sisipan seperti kartu item dan tabel hadiah NPC menarik data otomatis.
- Setiap guide memiliki judul, kategori, tanggal pembaruan, dan daftar entri terkait.

### 6.5 Pencarian (P0)

- Satu kolom pencarian yang mencari NPC, item, dan guide.
- Hasil dikelompokkan per jenis dan bisa dipakai dengan keyboard.

### 6.6 Bahasa (P1)

- Bahasa Indonesia sebagai default.
- Jika teks Indonesia kosong, tampilkan teks Inggris sebagai cadangan.
- Nilai data yang kosong ditampilkan sebagai belum tercatat.

### 6.7 Tab Terbaru dan Berita (P1)

- Tab Berita, Pemberitahuan, dan Event pada beranda, ditulis sendiri oleh pengelola.

### 6.8 Tracker dan Fitur Tambahan (P2)

- Tracker harian atau koleksi yang tersimpan di perangkat pengguna.
- Terjemahan dua bahasa penuh.

## 7. Kebutuhan Desain Responsif

Bagian ini adalah penekanan utama pada revisi ini. Game ada di iOS dan Android, sehingga sebagian besar pembaca diperkirakan membuka dari ponsel. Karena itu pendekatannya mobile-first.

### 7.1 Prinsip

1. Rancang layar ponsel lebih dulu, lalu perluas ke tablet dan desktop.
2. Satu desain yang sama untuk semua ukuran layar, bukan situs terpisah.
3. Tidak ada konten yang hilang di layar kecil. Boleh diringkas atau dilipat, tetapi tetap bisa diakses.
4. Gaya game (border tebal, tombol pil, panel krem) tetap terjaga di semua ukuran.

### 7.2 Titik Henti (Breakpoint)

Angka berikut adalah usulan awal dan boleh disesuaikan setelah pengujian.

| Kelas | Lebar layar | Perilaku tata letak |
| --- | --- | --- |
| Ponsel | di bawah 640 px | Satu kolom, navigasi berupa menu lipat atau bar bawah, grid 2 kolom untuk kartu kecil |
| Tablet | 640 sampai 1023 px | Dua sampai tiga kolom, navigasi atas ringkas |
| Desktop | 1024 px ke atas | Tiga sampai enam kolom, navigasi atas penuh, lebar konten dibatasi agar nyaman dibaca |

### 7.3 Aturan Per Komponen

| Komponen | Ponsel | Desktop |
| --- | --- | --- |
| Navigasi | Menu lipat dengan tombol besar, pencarian mudah dijangkau | Menu horizontal dengan menu aktif bergaris bawah |
| Pencarian | Lebar penuh, hasil tampil layar penuh | Kolom besar di panel sambutan dengan hasil dropdown |
| Grid item | 2 kolom dengan ikon besar | 4 sampai 6 kolom |
| Kartu NPC | 1 sampai 2 kolom | 3 sampai 4 kolom |
| Tabel data | Berubah menjadi daftar bertumpuk atau bisa digeser ke samping di dalam wadahnya | Tabel penuh dengan sortir |
| Filter | Panel geser atau lembar bawah | Sidebar tetap |
| Sorotan NPC | Avatar bisa digeser, teks di bawah | Avatar dan teks berdampingan |
| Tab Terbaru | Tab bisa digeser mendatar | Tab sejajar |

### 7.4 Kenyamanan Sentuh dan Baca

- Area sentuh minimal sekitar 44 x 44 px.
- Ukuran teks isi minimal 16 px di ponsel.
- Halaman tidak boleh memunculkan gulir mendatar. Konten lebar (misalnya tabel) menggulir di dalam wadahnya sendiri.
- Gambar menyesuaikan lebar wadah dan memakai pemuatan malas.
- Efek hover tidak boleh menjadi satu-satunya cara memunculkan informasi. Sediakan padanan untuk sentuhan.
- Hormati preferensi pengurangan gerak dari pengguna.
- Aman terhadap area layar berlekuk dan bar sistem perangkat.

### 7.5 Pengujian Responsif

- Diuji pada lebar sekitar 360, 390, 768, 1024, dan 1440 px.
- Diuji pada orientasi tegak dan mendatar di ponsel.
- Diuji pada minimal satu perangkat iOS dan satu Android sungguhan atau emulator.
- Diuji dengan pembesaran teks sistem.

## 8. Kebutuhan Non-Fungsional

| Aspek | Target |
| --- | --- |
| Kinerja | Halaman memuat cepat di jaringan seluler. Target angka akan ditetapkan di TECH.md dan diukur dengan Lighthouse |
| Aksesibilitas | Kontras teks memenuhi WCAG AA, navigasi keyboard, teks alternatif, rarity tidak hanya dibedakan warna |
| SEO | Metadata, sitemap, dan judul halaman yang jelas per entri |
| Keandalan | Situs tetap hidup walaupun API sumber data bermasalah |
| Keamanan | Tidak menyimpan data pribadi pengguna, tidak ada kunci rahasia di repo |
| Pemeliharaan | Struktur data berbasis ID, perubahan terlacak di Git |

## 9. Batasan Lisensi, Aset, dan Etika

1. Data dan gambar game adalah milik HoYoverse. Footer wajib memuat disclaimer bahwa ini fan project, tidak resmi, dan tidak berafiliasi. Data tidak boleh dipresentasikan sebagai data resmi.
2. Sumber data adalah API publik Miracle Parade. Terms of Use API menyatakan API gratis untuk penggunaan komunitas dalam batas 300 permintaan per menit per endpoint per IP, dan 10 permintaan per jam per IP untuk /v1/export. Proyek ini non-komersial dan untuk keperluan sekolah, sehingga sesuai dengan terms tersebut.
3. Menyimpan snapshot data teks tidak dilarang dan tidak diatur secara eksplisit dalam terms. Proyek menilainya boleh dilakukan untuk penggunaan non-komersial. Skrip sync berjalan pelan dan jarang, menghormati rate limit dan header Retry-After. Terms juga menyebut tidak ada jaminan kelengkapan atau kestabilan skema, jadi data divalidasi saat sync.
4. Ikon NPC dan item sudah disediakan lewat API. Ikon ditautkan ke URL sumbernya dan tidak diunduh atau diunggah ulang ke repo maupun server. Setiap ikon memiliki placeholder cadangan jika gagal dimuat. Karena terms hanya mencakup API dan bukan CDN gambar, konfirmasi izin hotlink tetap diajukan lewat GitHub issue.
5. Atribusi berupa tautan ke miracleparade.com dipasang di footer. Terms menganjurkannya walau tidak wajib.
6. Kode Miracle Parade berlisensi PolyForm Noncommercial. Kode mereka tidak disalin dan situs memakai frontend buatan sendiri.
7. Meniru gaya desain situs resmi hanya pada gayanya (warna, bentuk, tata letak). Teks, logo, karakter, dan font resmi tidak dipakai.
8. Tidak ada monetisasi atau iklan. Nama dan logo situs dibuat sendiri agar tidak terlihat sebagai situs resmi.

## 10. Metrik Keberhasilan

Target berikut adalah usulan awal dan perlu disesuaikan.

| Metrik | Cara ukur | Usulan target |
| --- | --- | --- |
| Kelengkapan MVP | Semua kriteria penerimaan terpenuhi | 100 persen |
| Skor Lighthouse mobile (Performance, Accessibility, SEO) | Lighthouse | 90 ke atas |
| Keterbacaan di ponsel | Uji manual pada daftar ukuran layar | Tanpa gulir mendatar dan tanpa teks terpotong |
| Kepuasan pengguna | Survei singkat ke 5 sampai 10 pemain | Mayoritas menilai mudah dipakai di ponsel |
| Jumlah guide | Dihitung | 3 sampai 5 pada MVP |

## 11. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| API sumber data berubah atau mati | Data hilang | Simpan snapshot data saat build dan siapkan cadangan |
| Izin hotlink ikon dari CDN belum terkonfirmasi | Pelanggaran syarat | Tautkan ikon tanpa menyalinnya, siapkan placeholder cadangan, ajukan konfirmasi lewat GitHub issue |
| Gaya desain terlalu mirip situs resmi | Dianggap menyesatkan | Pakai nama dan logo sendiri, disclaimer jelas |
| Warna pastel gagal uji kontras | Sulit dibaca | Uji WCAG dan gelapkan teks bila perlu |
| Tampilan rusak di perangkat tertentu | Pengalaman buruk | Uji lintas ukuran dan perangkat sejak awal |
| Teks Indonesia pada data belum lengkap | Konten bolong | Fallback ke Inggris dan tandai belum tercatat |
| Satu pengembang kewalahan | Jadwal molor | Batasi MVP dan tunda fase 2 dan 3 |

## 12. Kriteria Penerimaan MVP

1. Beranda, daftar dan detail NPC, daftar dan detail item, guide, dan pencarian berfungsi.
2. Relasi dua arah antara NPC dan item tampil minimal pada satu kategori.
3. Minimal 3 guide dipublikasikan dan memakai komponen data otomatis.
4. Seluruh halaman tampil benar pada lebar 360, 768, dan 1440 px tanpa gulir mendatar.
5. Area sentuh, ukuran teks, dan kontras memenuhi aturan pada bagian 7 dan 8.
6. Footer memuat disclaimer dan atribusi.
7. Tidak ada aset game yang tersimpan di repo.
8. Situs berhasil dipublikasikan dan dapat diakses publik.

## 13. Perkiraan Jadwal (Satu Pengembang)

Perkiraan kasar, ubah sesuai waktu yang tersedia.

| Minggu | Pekerjaan |
| --- | --- |
| 1 | Persiapan aturan proyek, token desain, kerangka layout responsif |
| 2 | Data NPC dan item, halaman daftar dan detail |
| 3 | Pencarian, relasi antar data, komponen guide |
| 4 | Penulisan guide, penyempurnaan gaya dan responsivitas |
| 5 | Pengujian lintas perangkat, SEO, perbaikan, publikasi |

## 14. Pertanyaan Terbuka

1. Apakah pengelola Miracle Parade mengonfirmasi izin hotlink ikon dari CDN mereka? Pertanyaan sudah disiapkan untuk GitHub issue.
2. Apa nama field URL ikon pada respons API NPC dan item, dan seperti apa bentuk URL-nya?
3. Apakah proyek ini untuk tugas kuliah atau portofolio, atau proyek komunitas jangka panjang? Jawabannya menentukan apakah fase 2 dan 3 dipertahankan.
4. Warna dan font final akan diambil dengan eyedropper dari screenshot referensi, lalu DESIGN.md diperbarui.
5. Apakah dibutuhkan versi bahasa Inggris pada fase awal?
