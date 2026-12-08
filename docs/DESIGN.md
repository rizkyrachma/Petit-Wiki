# DESIGN.md — Petit Wiki (Fan Project)

Dokumen ini hanya membahas **desain**: tampilan, nuansa, tata letak, komponen visual, interaksi, dan gaya bahasa. Hal teknis tidak dibahas di sini.

**Sumber referensi:** 5 screenshot situs resmi Petit Planet (halaman Home, Neighbors, Life, News, dan footer) yang diberikan pemilik proyek. Yang ditiru **hanya gaya visualnya**. Isi, teks, ilustrasi, logo, dan font resminya **tidak boleh dipakai**.

> **Status nilai:** warna dan ukuran di bawah adalah **estimasi visual** dari screenshot (bukan hasil sampling piksel). Sebelum final, ambil warna asli dengan eyedropper dari screenshot dan perbarui tabel. Font aslinya tidak diketahui; yang dipilih adalah padanan terdekat.

---

## 1. Arah Desain

**Satu kalimat:** wiki yang terasa seperti situs resmi game: dunia malam berbintang yang dalam untuk bagian pembuka, lalu halaman krem-beige yang hangat untuk bagian membaca, dibingkai bar navigasi cokelat gelap yang membulat, dengan aksen kuning cerah, **blok-blok warna** (teal, madu, sage, lavender) yang bergantian dengan krem, dan huruf miring yang tebal dan bulat. **Tidak memakai garis tepi (border) dekoratif**: pemisah antar-elemen adalah warna isian, tint latar, dan bayangan.

### Dua "dunia" visual

| Dunia | Dipakai untuk | Kesan |
|---|---|---|
| **Malam berbintang** (gradien biru tua ke biru langit, bintang kecil bertebaran) | Bagian pembuka beranda, sorotan NPC, halaman detail NPC | Magis, imersif, dramatis |
| **Krem hangat** (beige dengan tekstur titik halus, kartu krem berisi penuh dengan bayangan kertas, diselingi blok warna) | Daftar, berita, guide, halaman item, bagian membaca | Tenang, nyaman, mudah dibaca |
| **Cokelat gelap** | Bar navigasi atas dan footer | Menopang dan membingkai dua dunia di atas |

Peralihan antar-bagian memakai **bentuk bukit/gelombang melengkung**, bukan garis lurus.

### Prinsip

1. **Terbaca dulu.** Teks panjang selalu di atas latar krem atau biru tua yang kontras, tidak di atas ilustrasi ramai.
2. **Huruf miring tebal sebagai suara situs.** Judul, navigasi, tab, dan tombol memakai miring ekstra-tebal.
3. **Kuning sebagai penunjuk.** Hanya hal aktif atau penting yang berwarna kuning (menu aktif, tab aktif, tombol utama, judul sub).
4. **Berlapis dan empuk, tanpa garis tepi.** Kedalaman datang dari isian warna dan bayangan "kertas" solid di bawah elemen, bukan dari outline. Tidak ada border dekoratif pada kartu, pil, chip, badge, bingkai ikon, tab, atau input.
5. **Dekorasi ringan.** Bintang, planet kecil, daun, dan bukit buatan sendiri sebagai pemanis, bukan pusat perhatian.
6. **Mobile dulu.**
7. **Warna lewat isian.** Pembeda antar-tingkat dan antar-bagian adalah warna isian (fill) dan tint latar. Halaman tidak boleh terasa serba krem: sisipkan blok warna bergantian.

---

## 2. Identitas dan Aturan Aset

- **Nama situs: Petit Wiki.** Logo dan wordmark buatan sendiri, tebal berhuruf kapital, tanpa meniru logo resmi game. Karena nama memuat kata "Petit", bentuk dan warna logo harus jelas berbeda dari logo game agar tidak terlihat seperti situs resmi.
- **Dilarang** memakai: ilustrasi karakter, artwork latar, logo, font resmi, ikon media sosial yang sudah distilisasi game, lencana rating, atau teks dari situs resmi.
- **Semua ilustrasi dibuat sendiri**: planet bulat sederhana dengan cincin, bintang membulat, bukit melengkung, awan, daun. Gunakan bentuk datar berwarna dengan sedikit gradasi.
- **Ikon item dan NPC** diambil dari URL ikon yang disediakan API data dan hanya ditautkan, tidak disalin atau diunggah ulang. **Placeholder** berupa lingkaran atau kotak bulat dengan inisial dipakai sebagai cadangan saat ikon sedang dimuat atau gagal dimuat. Ikon hanya muncul sebagai gambar kecil bermakna, bukan sebagai dekorasi latar.
- **Footer wajib** memuat disclaimer: *"Proyek penggemar, tidak resmi, tidak berafiliasi dengan HoYoverse/miHoYo. Seluruh hak atas game dan kontennya milik pemiliknya."* dan atribusi sumber data (Miracle Parade).
- **Tanpa iklan** dan tanpa elemen penjualan.

---

## 3. Warna (estimasi dari screenshot)

### Dunia malam

| Peran | Token `@theme` | Nilai | Catatan |
|---|---|---|---|
| Biru malam atas | `night-top` | `#1B2764` | Awal gradien |
| Biru malam bawah | `night-bottom` | `#34609F` | Akhir gradien (jangan lebih terang di belakang teks) |
| Biru langit (dekorasi) | `night-sky` | `#5BA4D6` | Hanya untuk bukit/awan dekoratif, bukan latar teks |
| Bintang | `star-gold`, `star-white` | `#FFE08A`, `#FFFFFF` | Bentuk bintang membulat, berbagai ukuran |
| Avatar pemilih | `avatar-bg`, `avatar-selected`, `shadow-halo` | `#3C4F95`, `#F2B705` | Latar `#3C4F95` (isi `#1B2764`); terpilih: `avatar-selected` + `shadow-halo` (`box-shadow: 0 0 0 4px #F2B705, 0 0 0 8px rgba(242,183,5,0.28)`, tanpa garis cincin) |

### Dunia krem

| Peran | Token `@theme` | Nilai | Catatan |
|---|---|---|---|
| Latar halaman | `cream-bg` | `#E9E2CD` | Dengan tekstur titik halus |
| Kartu | `cream-card` | `#F5F0E1` | Tanpa border |
| Sorot atas tipis | `cream-light` | `#FBF8EE` | Sorot tipis (inset) untuk kesan timbul dan teks terang di latar gelap |
| Isian chip | `cream-chip` | `#E6D9BC` | Pil filter dan chip daftar preferensi tanpa border |
| Bayangan kartu | `shadow-card` | `rgba(150,130,95,.28)` | Solid, bergeser ke bawah 8 px |
| Garis titik pemisah | `cream-divider` | `#CDBF9F` | Gaya titik-titik antar-baris daftar |
| Teks utama | `ink-primary` | `#5C3D26` | Cokelat tua |
| Teks sekunder | `ink-secondary` | `#6F5B45` | Tanggal, keterangan (lulus kontras di atas krem) |
| Teks di atas kuning | `ink-on-yellow` | `#4A2F1B` | Cokelat sangat tua di atas aksen kuning |

### Blok warna bagian (dunia krem)

Bagian pada halaman krem diselingi blok berisi warna supaya tidak monoton. Satu halaman memakai 2-3 blok yang bergantian, bukan semuanya sekaligus.

| Blok | Token `@theme` | Isian | Teks di atasnya | Kontras | Dipakai untuk |
|---|---|---|---|---|---|
| Teal | `block-teal` | `#2F7F93` | Putih (`star-white`, `#FFFFFF`) | 4,59:1 | Bagian relasi, lencana peran, pita judul (**hanya untuk teks tebal/besar**) |
| Madu | `block-honey` | `#FFE08A` | Cokelat (`ink-primary`, `#5C3D26`) | 7,57:1 | Sorotan, kutipan, tips guide |
| Sage muda | `block-sage` | `#DCE8D2` | Cokelat (`ink-primary`, `#5C3D26`) | 7,68:1 | Bagian forage, crop, resep |
| Lavender muda | `block-lavender` | `#E4DAF3` | Cokelat (`ink-primary`, `#5C3D26`) | 7,26:1 | Bagian item berkualitas tinggi |
| Biru muda | `block-blue` | `#D8E4F6` | Cokelat (`ink-primary`, `#5C3D26`) | 7,60:1 | Bagian berita dan pemberitahuan |
| Malam | `night-bottom` (gradien) | `#1B2764` ke `#34609F` | Putih (`star-white`, `#FFFFFF`) | 6,33:1 (ujung `#34609F`) | Sorotan NPC |

Semua pasangan di atas diuji otomatis minimal 4,5:1 (WCAG AA). Khusus **Teal** (`4,59:1`, dekat ambang 4,5:1), pakai hanya untuk teks tebal atau berukuran besar.

### Cokelat gelap dan aksen

| Peran | Nilai | Pemakaian |
|---|---|---|
| Cokelat bar & footer | `#3A2F29` (bar), `#4B403A` (footer) | Bar navigasi, footer |
| Kuning utama | `#FFC72C` | Menu aktif, tab aktif, tombol utama, judul sub |
| Kuning bawah tombol | `#D9A21B` | Sisi bawah tombol (efek timbul) |
| Kuning muda | `#FFE08A` | Bintang, kutipan |
| Teal | `#2F7F93` | Lencana peran/kategori (teks putih) |
| Hijau daun | `#8FB38C` | Lencana, tanaman |
| Oranye | `#F07A2B` | Lencana kecil/notifikasi |
| Biru formulir | `#3F83F8` | Tombol kirim di formulir (gaya form standar, bukan gaya utama) |
| Tombol gelap | `#141414` | Tombol aksi sekunder di bagian pembuka (teks putih) |

### Aturan

- Kuning dipakai hemat dan hanya untuk hal aktif/penting. Satu tombol kuning utama per bagian.
- **Latar teks di dunia malam harus tetap gelap-sedang** (tidak lebih terang dari `#34609F`); bagian terang gradien hanya untuk dekorasi.
- Teks di atas kuning memakai cokelat tua (`#4A2F1B`), bukan putih.
- Kualitas item dan kategori tidak boleh dibedakan dengan warna saja. Selalu sertakan label teks dan penanda bentuk.
- **Tanpa border dekoratif.** Garis tepi berwarna tidak dipakai untuk membedakan atau menghias elemen. Satu-satunya garis yang diizinkan adalah cincin fokus keyboard (lihat bagian 6) dan garis titik pemisah antar-baris daftar.

---

## 4. Tipografi

Gaya: **bulat, tebal, miring** untuk judul, navigasi, tab, dan tombol; **bulat tebal tegak** untuk teks isi. Font asli tidak diketahui.

| Peran | Padanan yang disarankan | Gaya |
|---|---|---|
| Judul, navigasi, tab, tombol | Nunito (alternatif: Baloo 2) | Ekstra-tebal (800-900), **miring** |
| Isi | Nunito | Tebal (700), tegak |
| Wordmark | Huruf kapital blok tebal buatan sendiri | Spasi huruf sedikit renggang |

### Skala

| Peran | Ponsel | Desktop |
|---|---|---|
| Judul besar (nama NPC, judul pembuka) | 40 px | 56-60 px |
| Judul bagian | 28 px | 34 px |
| Sub-judul kuning | 20 px | 26 px |
| Navigasi / tab / tombol | 16 px | 18 px |
| Isi | 16 px | 17 px |
| Tanggal / keterangan | 14 px | 14 px |

- Judul besar di atas malam: putih dengan bayangan teks tipis di bawahnya.
- Tinggi baris isi sekitar 1,6; panjang baris maksimal 65-75 karakter.

---

## 5. Bentuk, Fokus, Bayangan, Tekstur

| Elemen | Aturan dan Token `@theme` |
|---|---|
| Bar navigasi | Lebar penuh, cokelat gelap (`brown-nav`), **sudut bawah sangat membulat (`rounded-nav`, 44 px)**, tinggi ~88 px |
| Tombol, tab, chip | Pil penuh (`rounded-pill`, 9999 px), berisi warna, **tanpa outline**. Kedalaman lewat bayangan solid (`shadow-button`, `shadow-card`) |
| Kartu | Radius `rounded-card` (28 px), isian krem `cream-card` (`#F5F0E1`), **tanpa border**, bayangan solid rendah (`shadow-card`, 8 px) atau berlapis (`shadow-paper`) |
| Bingkai gambar/carousel | Radius `rounded-frame` (40 px), panel berisi dengan lapisan \"kertas\" (`shadow-frame`, 10 px) di belakangnya, tanpa garis tepi |
| Lencana peran | Radius `rounded-badge` (16 px, persegi bulat), teal berisi, teks putih miring |
| Badge Kualitas | Pil (`rounded-pill`) **berisi warna penuh** per tingkat (lihat 6.10), tanpa outline |
| Kotak ikon item (ItemSlot) | Radius `rounded-slot` (20 px), **latar tint sesuai Kualitas** (`quality-*-tint`, gradasi halus), tanpa border |
| Avatar pemilih | Lingkaran berisi (`avatar-bg`). Yang terpilih: `avatar-selected` (`#F2B705`) + `shadow-halo` (`box-shadow` emas, bukan cincin garis) |
| Fokus keyboard | Token `focus-ring` (`outline: 3px solid yellow-primary`, `outline-offset: 2px`), **khusus fokus keyboard**, bukan border dekoratif |
| Tombol bulat (panah, kembali ke atas) | Lingkaran krem berisi dengan ikon cokelat tebal |
| Pemisah | Perubahan warna latar, jarak, atau bukit melengkung. Garis titik-titik (`divider-dotted-cream`, `divider-dotted-night`) hanya antar-baris daftar |
| Tekstur latar krem | Pola titik halus (`bg-cream-dots`) + siluet samar pohon, daun, dan bintang membulat |
| Peralihan antar-bagian | Bukit atau gelombang melengkung (`WaveDivider`), berwarna sesuai blok berikutnya |

**Keadaan tanpa border:** hover = naik 2 px dan bayangan membesar. Ditekan = turun dan bayangan mengecil. Terpilih = isian warna atau halo bayangan. Nonaktif = isian pudar. Hanya fokus keyboard yang memakai outline.

Tidak memakai bayangan blur gelap atau glassmorphism.

---

## 6. Komponen Visual

Setiap komponen punya keadaan: **biasa, hover, ditekan, fokus, nonaktif**. Fokus keyboard memakai **outline tebal (3 px) berkontras jelas dengan offset 2 px**. Ini pengecualian wajib aksesibilitas dari aturan tanpa border, karena indikator fokus bukan hiasan.

### 6.1 Bar navigasi atas
- Cokelat gelap, sudut bawah membulat besar, menempel di atas.
- **Kiri:** kelompok ikon kecil (bagikan, suara, bantuan) berwarna putih dengan keterangan kuning kecil.
- **Tengah-kiri:** tombol pil kuning dengan lencana oranye kecil di sudut.
- **Tengah:** logo wordmark putih, lalu menu: ikon kecil + teks miring tebal putih. **Menu aktif kuning dengan garis bawah pil dan satu titik.**
- **Kanan:** chip pil transparan berisi avatar bulat dan dua baris teks kuning kecil (untuk info terbaru).
- Ponsel: bar menyusut menjadi logo + tombol menu; navigasi utama pindah ke bar bawah.

### 6.2 Bagian pembuka (malam)
- Gradien malam, bintang bertebaran, ilustrasi planet buatan sendiri di sisi kanan, judul besar putih miring di kiri.
- Pencarian besar berbentuk pil putih dengan teks miring; tombol kuning di sebelahnya.
- Tombol sekunder berlatar hitam, sudut membulat, teks putih miring.
- Bagian bawah beralih ke krem lewat bukit melengkung.

### 6.3 Kartu kategori
- Kartu berisi (krem atau blok warna) dengan bayangan kertas, tanpa border; ikon bulat berwarna di atas, judul miring tebal, satu baris keterangan sekunder.
- Hover: naik sedikit; ditekan: turun dan bayangan mengecil.

### 6.4 Bingkai gambar dengan indikator titik
- Gambar di dalam panel krem berisi bersudut besar dengan bayangan kertas; di bawahnya deretan titik, **titik aktif emas**, lainnya abu-krem.
- Panah kiri/kanan berupa lingkaran krem dengan segitiga cokelat.

### 6.5 Tab "Terbaru"
- Tab aktif: pil kuning dengan bayangan bawah. Tab lain: teks cokelat miring tanpa latar.
- Di bawah tab: garis titik-titik.
- Baris daftar: **label kategori** (cokelat tebal) di kiri; di kanan tanggal kecil (teks sekunder) dan judul tebal. Judul panjang dipotong dengan elipsis.
- Di bawah daftar: tombol pil krem "Lihat Selengkapnya".

### 6.6 Sorotan NPC (malam)
- Nama besar putih miring, **lencana peran teal**, garis titik putih, sub-judul kuning miring, teks isi krem terang, kutipan kuning muda.
- Di bawah: deretan avatar pemilih berlingkar; **yang terpilih bersorot halo emas**.
- Di sisi kanan: ilustrasi atau placeholder besar; peran dekoratif tanaman/bintang di sekitarnya.

### 6.7 Lencana dan chip
- Lencana kategori/peran: persegi bulat, warna sesuai kategori, teks putih (atau cokelat bila di atas kuning).
- Chip filter: pil berisi krem tua `#E6D9BC` tanpa border; aktif berisi kuning dengan bayangan bawah.
- Chip daftar preferensi NPC (misalnya "Juga menyukai", "Juga tidak menyukai", "Gaya rumah favorit"): teks bebas dipecah per koma menjadi deretan chip berisi krem tua kecil tanpa tautan, dengan judul kelompok miring tebal di atasnya. Berbeda dari kartu item hadiah yang bisa diketuk. Kelompok yang tidak punya isi disembunyikan, bukan ditampilkan kosong.

### 6.8 Footer
- Cokelat gelap dengan tepi atas gelombang melengkung dari krem, tekstur titik halus.
- Logo wordmark di tengah, tautan kecil putih tebal, disclaimer, hak cipta kecil.
- Formulir (jika ada) memakai kolom putih bersudut membulat dan tombol biru standar; judul formulir berwarna biru keabu-abuan muda.

### 6.9 Keadaan khusus

| Keadaan | Tampilan |
|---|---|
| Memuat | Kerangka krem bergelombang halus yang meniru bentuk konten |
| Kosong | Ilustrasi planet mungil buatan sendiri + kalimat ramah |
| Tidak ditemukan | Pesan ramah + saran |
| Galat | Pesan jelas tanpa menyalahkan + tombol coba lagi |
| Ikon sedang dimuat | Kotak berisi netral dengan ukuran dan tint Kualitas yang sama dengan hasil akhir, tanpa pergeseran tata letak |
| Ikon gagal dimuat atau kosong | Placeholder berinisial buatan sendiri di dalam kotak bertint yang sama, tanpa pesan galat yang mengganggu |
| Bagian data kosong (mis. hadiah yang disukai) | Bagian disembunyikan, atau satu baris "Belum tercatat" bila bagian itu penting |

### 6.10 Kualitas item (menggantikan istilah rarity)

Game menyebut tingkat kelangkaan item sebagai **Kualitas** dan memiliki 5 tingkat, dari yang paling umum sampai paling istimewa. Nama di antarmuka mengikuti game. Saat ini hanya furniture yang terkonfirmasi memiliki Kualitas (tingkatnya dibaca lewat `getQuality()`). Jenis item lain memakai tampilan netral sampai datanya ada.

Kualitas dibedakan lewat **isian warna**, bukan garis tepi: badge berupa pil berisi warna penuh, dan kotak ikon diberi tint latar sesuai tingkat.

| Kunci | Label (Indonesia) | Isian badge (`quality-*-bg`) | Teks & titik (`quality-*-text`) | Kontras | Tint kotak ikon (`quality-*-tint`) | Titik |
|---|---|---|---|---|---|---|
| common | Biasa | `#E6D9BC` krem tua | `#5C3D26` | 6,98:1 | krem `#E6DAC0` | 0 |
| uncommon | Berkualitas | `#7FA77F` hijau sage | `#3A2418` | 5,35:1 | hijau muda `#CBE2C1` | 1 |
| rare | Langka | `#3F6FBE` biru | `#FFFFFF` | 4,97:1 | biru muda `#C2D8F5` | 2 |
| stellar | Stellar | `#7A55BE` ungu | `#FFFFFF` | 5,43:1 | lavender `#D6C5F0` | 3 |
| miracle | Miracle | `#F5B800` emas | `#4A2F1B` | 6,85:1 | kuning krem `#FFE18C` | 4 |
| unknown | Belum tercatat | `#D9D2C0` abu-krem | `#5C3D26` + ikon \"?\" | 6,48:1 | krem netral `#DFD8C6` | 0 |

Aturan:
- **Tanpa outline.** Pil badge dan kotak ikon tidak punya border. \"Belum tercatat\" berupa pil abu-krem berisi dengan ikon tanda tanya, bukan garis putus-putus.
- Kartu ItemSlot berisi krem polos dengan bayangan kertas solid. Kotak ikon di dalamnya memakai tint Kualitas (gradasi halus dari atas ke bawah).
- Titik penanda berwarna sama dengan teks badge dan wajib ada selain warna dan label, supaya tingkat tetap terbaca bagi pengguna yang tidak membedakan warna.
- Mode **compact** (daftar padat): pil kecil hanya berisi titik. Label lengkap tersedia lewat teks alternatif (sr-only) dan selalu tampil penuh di halaman detail. Tidak ada informasi yang hanya muncul saat hover.
- Kilau pada Stellar dan Miracle sangat halus (sapuan cahaya di kotak ikon) dan mati bila preferensi \"kurangi gerakan\" aktif.
- Pada keadaan ikon gagal-muat, placeholder berinisial memakai tint yang sama sehingga ukuran dan tampilan tidak bergeser.
- Filter Kualitas berupa lima chip berisi warna tingkatnya dengan label teks, mengikuti urutan tingkat. Chip aktif memakai isian penuh dan bayangan bawah.
- Kontras di atas dihitung dengan rumus WCAG dan semuanya lulus 4,5:1. Hitung ulang bila nilai warna diubah. Warna masih provisional sampai dicocokkan dengan referensi lewat eyedropper.

### 6.11 Ikon item dan avatar NPC (dari API)

- Ukuran ikon tetap di setiap konteks (daftar, detail, slot, avatar pemilih) dan rasio dikunci agar halaman tidak melompat saat gambar dimuat.
- Ikon item berada di dalam ItemSlot: kotak bulat dengan latar tint Kualitas (lihat 6.10), tanpa border. Avatar NPC berupa lingkaran berisi. Bila terpilih, avatar diberi halo bayangan emas (bukan garis cincin).
- Ikon dimuat malas pada daftar panjang. Tiga keadaan wajib dirancang: memuat, berhasil, gagal (lihat bagian 6.9). Ukuran dan tint kotak tidak berubah di ketiga keadaan itu.
- Setiap ikon bermakna memiliki teks alternatif berupa nama entri. Ikon yang hanya mengulang teks di sebelahnya boleh diberi teks alternatif kosong.
- Gambar ikon tidak diberi efek yang mengubah bentuk aslinya (tanpa distorsi, tanpa potongan yang menutupi isi ikon).

---

## 7. Gerak dan Interaksi

| Interaksi | Perilaku |
|---|---|
| Hover kartu/tombol | Naik 2 px |
| Tekan tombol | Turun 4 px, bayangan bawah hilang |
| Pindah menu | Garis bawah kuning bergeser halus |
| Ganti slide | Geser/pudar lembut, titik aktif berpindah |
| Bintang latar | Berkelip sangat pelan (opsional) |
| Muncul elemen | Fade dan naik tipis |

Durasi 150-250 ms. Hormati preferensi "kurangi gerakan": matikan kedipan, pantulan, dan geseran besar.

---

## 8. Tata Letak Halaman

### 8.1 Beranda
```
[Bar navigasi cokelat membulat]
[PEMBUKA MALAM: judul + pencarian + tombol | ilustrasi planet]
   ~ bukit melengkung ke krem ~
[Kategori: kartu krem berderet]
[Terbaru: bingkai gambar + titik | tab + daftar + "Lihat Selengkapnya"]
[SOROTAN NPC (malam): nama, peran, teks, kutipan, avatar pemilih | ilustrasi]
   ~ gelombang ke footer ~
[Footer cokelat]
```

### 8.2 Daftar NPC (dunia malam, pola halaman Neighbors)
Nama NPC terpilih besar di kiri, lencana peran, ringkasan; deretan avatar pemilih di bawahnya; ilustrasi besar di kanan.

### 8.3 Daftar & detail item (dunia krem)
Bilah pencarian + chip filter (kategori, Kualitas, harga) + tab kategori; grid kartu/slot item dengan kotak ikon bertint Kualitas di atas latar krem bertekstur dan blok warna; detail item berupa kartu krem berisi statistik dan relasi.

### 8.4 Berita / Guide (dunia krem, pola halaman News)
Bingkai gambar + tab + daftar bertitik; guide memakai kolom isi di kartu krem lebar dengan daftar isi samping di desktop.

### 8.5 Kehidupan / Guide visual (pola halaman Life)
Carousel besar di panel krem berisi bersudut besar dengan bayangan kertas, panah bulat di kedua sisi, titik di bawah, lencana judul berbentuk gumpalan hijau dengan teks putih tebal.

### 8.6 Responsif (mobile first)

Desain dimulai dari layar ponsel 360 px, lalu diperluas. Tidak ada gulir horizontal pada halaman; tabel dan deretan lebar menggulir di dalam wadahnya sendiri.

| Rentang lebar | Nama | Margin halaman | Jarak antar-bagian |
|---|---|---|---|
| 360-479 px | Ponsel | 16 px | 32 px |
| 480-599 px | Ponsel besar | 20 px | 36 px |
| 600-1023 px | Tablet | 24 px | 44 px |
| 1024-1439 px | Desktop | 40 px | 56 px |
| 1440 px ke atas | Lebar | Konten maks. ~1180 px, rata tengah | 56 px |

**Perilaku per elemen**

| Elemen | Ponsel | Tablet | Desktop |
|---|---|---|---|
| Navigasi | Bar atas ringkas (logo + tombol menu); **navigasi utama pindah ke bar bawah tetap**: 5 menu ikon + label, menu aktif kuning, sudut atas membulat, tinggi ~72 px, memperhitungkan area aman layar | Bar atas dengan menu ringkas, tanpa bar bawah | Bar atas penuh (ikon, tombol kuning, logo, menu, chip info) |
| Bagian pembuka | Satu kolom: teks, pencarian penuh lebar, tombol kuning penuh lebar, dua tombol gelap berdampingan, ilustrasi di bawah (lebih kecil) | Dua kolom bila muat | Dua kolom |
| Kartu kategori | 2 kolom | 3 kolom | 6 kolom (atau 3 x 2) |
| Grid inventori | 3-4 kolom | 5-6 kolom | 7-9 kolom |
| Terbaru | Bingkai gambar di atas; tab menggulir ke samping; baris daftar: label kecil di atas, tanggal, lalu judul | Dua kolom bila muat | Dua kolom |
| Sorotan NPC | Satu kolom; nama 40 px; pemilih avatar menggulir ke samping; ilustrasi di bawah teks | Dua kolom | Dua kolom |
| Detail item/NPC | Panel utama di atas, statistik satu kolom, relasi di bawahnya | Dua kolom untuk relasi | Panel utama + kolom samping |
| Guide | Daftar isi menjadi tombol 'Daftar isi' di atas isi | Sama seperti ponsel | Daftar isi menempel di samping |
| Filter | Lembar yang naik dari bawah | Baris chip di atas | Baris chip + bilah samping |
| Footer | Satu kolom, tautan menumpuk | Satu kolom | Satu kolom terpusat |

**Aturan**

- **Huruf mengalir (fluid):** judul besar tumbuh halus dari 36 px (ponsel) ke 60 px (desktop); isi tetap 16 px; panjang baris isi tetap 65-75 karakter di semua lebar.
- **Target sentuh** minimal 44 x 44 px dengan jarak antar-target minimal 8 px. Aksi utama diletakkan dekat bawah layar (zona jempol).
- **Tidak ada informasi yang hanya muncul saat hover**; semuanya harus bisa dicapai lewat ketuk dan fokus keyboard.
- **Gambar dan bingkai punya rasio tetap** agar tata letak tidak melompat saat memuat; ilustrasi dekoratif boleh disembunyikan atau diperkecil di ponsel kecil.
- **Latar malam** tetap gelap-sedang di belakang teks di semua lebar; hanya dekorasi yang boleh lebih terang.
- **Orientasi lanskap ponsel:** bagian pembuka tidak dipaksa setinggi layar; bar bawah tetap tampil.
- **Perbesaran 200 persen** tidak boleh memotong konten atau memunculkan gulir horizontal.
- **Uji di:** 360, 390, 768, 1024, 1280, dan 1440 px, mode potret dan lanskap.

---

## 9. Gaya Bahasa

- Bahasa Indonesia santai-sopan, ramah, ringkas.
- Judul pendek dan hangat; tombol berupa kata kerja ("Cari", "Lihat Selengkapnya").
- Placeholder belum terisi: "Belum tercatat".
- Tidak meniru teks promosi situs resmi dan tidak mengklaim berasal dari developer.

---

## 10. Aksesibilitas (Tingkat Desain)

- Kontras teks minimal **4,5:1**. Perhatikan: teks sekunder krem (`#6F5B45`) lulus; teks putih di atas biru langit terang **tidak** lulus, jadi jangan letakkan teks di sana.
- Menu aktif tidak hanya berwarna kuning: ada garis bawah dan titik.
- Kualitas dan kategori punya label teks dan penanda bentuk, bukan warna saja. Kontras teks badge Kualitas dihitung per tingkat (lihat 6.10).
- Cincin fokus keyboard tetap ada walau elemen tidak berborder.
- Target sentuh minimal 44 x 44 px (menu, tab, chip, tombol).
- Fokus keyboard terlihat jelas.
- Gambar bermakna punya teks alternatif; dekorasi disembunyikan dari pembaca layar.
- Dukung "kurangi gerakan" dan perbesaran hingga 200 persen.

---

## 11. Daftar Periksa Desain

- [ ] Tidak ada aset, teks, atau logo dari situs resmi; semua ilustrasi buatan sendiri.
- [ ] Footer berisi disclaimer dan atribusi di semua halaman.
- [ ] Bar navigasi cokelat bersudut bawah membulat; menu aktif kuning dengan garis bawah.
- [ ] Dua dunia (malam dan krem) dipakai sesuai fungsinya; peralihan memakai bukit/gelombang.
- [ ] Judul, navigasi, tab, tombol memakai huruf miring tebal.
- [ ] Satu tombol kuning utama per bagian.
- [ ] Teks di dunia malam berada di atas bagian gelap gradien.
- [ ] Kontras teks lulus 4,5:1 di semua latar.
- [ ] Responsif sesuai bagian 8.6: rapi di 360, 390, 768, 1024, 1280, 1440 px; navigasi bawah di ponsel; tanpa gulir horizontal.
- [ ] Semua komponen punya keadaan biasa, hover, ditekan, fokus, nonaktif, memuat, kosong, galat.
- [ ] Tidak ada border dekoratif di kartu, pil, chip, badge, kotak ikon, tab, dan input (hanya cincin fokus dan garis titik antar-baris daftar).
- [ ] Halaman memakai blok warna bergantian, bukan serba krem.
- [ ] Kualitas item punya 5 tingkat dengan isian warna, label teks, dan jumlah titik, kontras teks badge minimal 4,5:1; tingkat tidak ditemukan tampil sebagai "Belum tercatat".
- [ ] Ikon dari API ditautkan (bukan disalin), punya placeholder cadangan, dan bingkainya tidak bergeser saat memuat atau gagal.

## 12. Pertanyaan Terbuka

- [ ] Verifikasi warna dengan eyedropper dari screenshot asli.
- [ ] Arah wordmark dan logo Petit Wiki (harus berbeda jelas dari logo game).
- [ ] Konfirmasi izin hotlink ikon dari CDN sumber lewat GitHub issue sebelum situs dipublikasikan.
- [ ] Warna final 5 tingkat Kualitas dan blok warna bagian (cocokkan dengan referensi, hitung ulang kontras).
- [ ] Font padanan (Nunito/Baloo 2) sudah sesuai kesan, atau perlu opsi lain?
