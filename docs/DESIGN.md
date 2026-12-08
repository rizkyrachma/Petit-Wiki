# DESIGN.md — Petit Wiki (Fan Project)

Dokumen ini hanya membahas **desain**: tampilan, nuansa, tata letak, komponen visual, interaksi, dan gaya bahasa. Hal teknis tidak dibahas di sini.

**Sumber referensi:** 5 screenshot situs resmi Petit Planet (halaman Home, Neighbors, Life, News, dan footer) yang diberikan pemilik proyek. Yang ditiru **hanya gaya visualnya**. Isi, teks, ilustrasi, logo, dan font resminya **tidak boleh dipakai**.

> **Status nilai:** warna dan ukuran di bawah adalah **estimasi visual** dari screenshot (bukan hasil sampling piksel). Sebelum final, ambil warna asli dengan eyedropper dari screenshot dan perbarui tabel. Font aslinya tidak diketahui; yang dipilih adalah padanan terdekat.

---

## 1. Arah Desain

**Satu kalimat:** wiki yang terasa seperti situs resmi game: dunia malam berbintang yang dalam untuk bagian pembuka, lalu halaman krem-beige yang hangat untuk bagian membaca, dibingkai bar navigasi cokelat gelap yang membulat, dengan aksen kuning cerah dan huruf miring yang tebal dan bulat.

### Dua "dunia" visual

| Dunia | Dipakai untuk | Kesan |
|---|---|---|
| **Malam berbintang** (gradien biru tua ke biru langit, bintang kecil bertebaran) | Bagian pembuka beranda, sorotan NPC, halaman detail NPC | Magis, imersif, dramatis |
| **Krem hangat** (beige dengan tekstur titik halus, kartu krem bertepi tebal) | Daftar, berita, guide, halaman item, bagian membaca | Tenang, nyaman, mudah dibaca |
| **Cokelat gelap** | Bar navigasi atas dan footer | Menopang dan membingkai dua dunia di atas |

Peralihan antar-bagian memakai **bentuk bukit/gelombang melengkung**, bukan garis lurus.

### Prinsip

1. **Terbaca dulu.** Teks panjang selalu di atas latar krem atau biru tua yang kontras, tidak di atas ilustrasi ramai.
2. **Huruf miring tebal sebagai suara situs.** Judul, navigasi, tab, dan tombol memakai miring ekstra-tebal.
3. **Kuning sebagai penunjuk.** Hanya hal aktif atau penting yang berwarna kuning (menu aktif, tab aktif, tombol utama, judul sub).
4. **Berlapis dan empuk.** Kartu punya bingkai krem tebal dan lapisan bayangan "kertas" di bawahnya.
5. **Dekorasi ringan.** Bintang, planet kecil, daun, dan bukit buatan sendiri sebagai pemanis, bukan pusat perhatian.
6. **Mobile dulu.**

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

| Peran | Nilai | Catatan |
|---|---|---|
| Biru malam atas | `#1B2764` | Awal gradien |
| Biru malam bawah | `#34609F` | Akhir gradien (jangan lebih terang di belakang teks) |
| Biru langit (dekorasi) | `#5BA4D6` | Hanya untuk bukit/awan dekoratif, bukan latar teks |
| Bintang | `#FFE08A`, `#FFFFFF` | Bentuk bintang membulat, berbagai ukuran |
| Avatar pemilih (isi) | `#1B2764` | Cincin `#3C4F95`; cincin terpilih emas `#F2B705` |

### Dunia krem

| Peran | Nilai | Catatan |
|---|---|---|
| Latar halaman | `#E9E2CD` | Dengan tekstur titik halus |
| Kartu | `#F5F0E1` | Bingkai `#FBF8EE` tebal |
| Bayangan kartu | `rgba(150,130,95,.28)` | Solid, bergeser ke bawah |
| Garis titik pemisah | `#CDBF9F` | Gaya titik-titik |
| Teks utama | `#5C3D26` | Cokelat tua |
| Teks sekunder | `#6F5B45` | Tanggal, keterangan (lulus kontras di atas krem) |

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

## 5. Bentuk, Border, Bayangan, Tekstur

| Elemen | Aturan |
|---|---|
| Bar navigasi | Lebar penuh, cokelat gelap, **sudut bawah sangat membulat (~44 px)**, tinggi ~88 px |
| Tombol, tab, chip | Pil penuh |
| Kartu | Radius ~28 px, bingkai krem tebal (~4 px), bayangan solid rendah (~8 px) |
| Bingkai gambar/carousel | Radius ~40 px, bingkai krem tebal ganda dengan lapisan "kertas" di belakangnya |
| Lencana peran | Radius ~16 px (persegi bulat), teal, teks putih miring |
| Avatar pemilih | Lingkaran, cincin tipis; yang terpilih bercincin emas |
| Tombol bulat (panah, kembali ke atas) | Lingkaran krem dengan ikon cokelat tebal |
| Pemisah | **Garis titik-titik** (di krem: `#CDBF9F`; di malam: putih transparan), dengan titik di ujung bisa lebih besar |
| Tekstur latar krem | Pola titik halus + siluet samar pohon, daun, dan bintang membulat |
| Peralihan antar-bagian | Bukit atau gelombang melengkung |

Tidak memakai bayangan blur gelap atau glassmorphism.

---

## 6. Komponen Visual

Setiap komponen punya keadaan: **biasa, hover, ditekan, fokus, nonaktif**. Fokus keyboard memakai cincin tebal berwarna kuning atau biru muda yang kontras.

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
- Kartu krem bertepi tebal dengan bayangan kertas; ikon bulat berwarna di atas, judul miring tebal, satu baris keterangan sekunder.
- Hover: naik sedikit; ditekan: turun dan bayangan mengecil.

### 6.4 Bingkai gambar dengan indikator titik
- Gambar di dalam bingkai krem tebal bersudut besar; di bawahnya deretan titik, **titik aktif emas**, lainnya abu-krem.
- Panah kiri/kanan berupa lingkaran krem dengan segitiga cokelat.

### 6.5 Tab "Terbaru"
- Tab aktif: pil kuning dengan bayangan bawah. Tab lain: teks cokelat miring tanpa latar.
- Di bawah tab: garis titik-titik.
- Baris daftar: **label kategori** (cokelat tebal) di kiri; di kanan tanggal kecil (teks sekunder) dan judul tebal. Judul panjang dipotong dengan elipsis.
- Di bawah daftar: tombol pil krem "Lihat Selengkapnya".

### 6.6 Sorotan NPC (malam)
- Nama besar putih miring, **lencana peran teal**, garis titik putih, sub-judul kuning miring, teks isi krem terang, kutipan kuning muda.
- Di bawah: deretan avatar pemilih berlingkar; **yang terpilih bercincin emas**.
- Di sisi kanan: ilustrasi atau placeholder besar; peran dekoratif tanaman/bintang di sekitarnya.

### 6.7 Lencana dan chip
- Lencana kategori/peran: persegi bulat, warna sesuai kategori, teks putih (atau cokelat bila di atas kuning).
- Chip filter: pil krem bertepi tebal; aktif berlatar kuning.
- Chip daftar preferensi NPC (misalnya "Juga menyukai", "Juga tidak menyukai", "Gaya rumah favorit"): teks bebas dipecah per koma menjadi deretan chip krem kecil tanpa tautan, dengan judul kelompok miring tebal di atasnya. Berbeda dari kartu item hadiah yang bisa diketuk. Kelompok yang tidak punya isi disembunyikan, bukan ditampilkan kosong.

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
| Ikon sedang dimuat | Kotak berbingkai netral dengan ukuran dan bingkai Kualitas yang sama dengan hasil akhir, tanpa pergeseran tata letak |
| Ikon gagal dimuat atau kosong | Placeholder berinisial buatan sendiri di dalam bingkai yang sama, tanpa pesan galat yang mengganggu |
| Bagian data kosong (mis. hadiah yang disukai) | Bagian disembunyikan, atau satu baris "Belum tercatat" bila bagian itu penting |

### 6.10 Kualitas item (menggantikan istilah rarity)

Game menyebut tingkat kelangkaan item sebagai **Kualitas** dan memiliki 5 tingkat, dari yang paling umum sampai paling istimewa. Nama di antarmuka mengikuti game. Saat ini hanya furniture yang terkonfirmasi memiliki Kualitas. Jenis item lain memakai bingkai netral sampai datanya ada.

| Kunci | Label (Indonesia) | Label (Inggris) | Warna bingkai (provisional) | Penanda bentuk |
|---|---|---|---|---|
| common | Biasa | Common | `#CDBF9F` (krem tua) | Tanpa titik |
| uncommon | Berkualitas | Uncommon | `#8FB38C` (hijau daun) | 1 titik |
| rare | Langka | Rare | `#4A7BC8` (biru) | 2 titik |
| stellar | Stellar | Stellar | `#8A63C7` (ungu) | 3 titik, kilau halus |
| miracle | Miracle | Miracle | `#F2B705` (emas) | 4 titik, kilau halus |
| (tidak ditemukan) | Belum tercatat | - | `#CDBF9F` putus-putus | Tanpa titik |

Aturan:
- Bingkai Kualitas mengelilingi ikon item (ItemSlot). Label teks muncul sebagai chip kecil berlatar krem dengan teks cokelat tua (`#5C3D26`) agar kontras lulus di semua tingkat. Teks tidak diletakkan langsung di atas warna bingkai.
- Penanda bentuk (jumlah titik) wajib ada selain warna dan label, supaya tingkat tetap terbaca bagi pengguna yang tidak membedakan warna.
- Kilau pada Stellar dan Miracle sangat halus dan mati bila preferensi "kurangi gerakan" aktif.
- Di daftar yang padat, label boleh disingkat menjadi penanda titik saja, tetapi label lengkap tetap muncul pada halaman detail dan tersedia sebagai teks alternatif.
- Filter Kualitas berupa lima chip dengan label teks, mengikuti urutan tingkat. Satu chip aktif berlatar kuning seperti chip filter lain.
- Warna di atas masih estimasi. Ambil warna final dengan eyedropper dari referensi, lalu perbarui tabel.

### 6.11 Ikon item dan avatar NPC (dari API)

- Ukuran ikon tetap di setiap konteks (daftar, detail, slot, avatar pemilih) dan rasio dikunci agar halaman tidak melompat saat gambar dimuat.
- Ikon item berada di dalam ItemSlot: kotak bulat berbingkai Kualitas dengan latar krem muda. Avatar NPC berupa lingkaran dengan cincin sesuai aturan avatar pemilih (cincin emas bila terpilih).
- Ikon dimuat malas pada daftar panjang. Tiga keadaan wajib dirancang: memuat, berhasil, gagal (lihat bagian 6.9). Bingkai tidak berubah di ketiga keadaan itu.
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
Bilah pencarian + chip filter (kategori, Kualitas, harga) + tab kategori; grid kartu/slot item berbingkai Kualitas di atas latar krem bertekstur; detail item berupa kartu krem berisi statistik dan relasi.

### 8.4 Berita / Guide (dunia krem, pola halaman News)
Bingkai gambar + tab + daftar bertitik; guide memakai kolom isi di kartu krem lebar dengan daftar isi samping di desktop.

### 8.5 Kehidupan / Guide visual (pola halaman Life)
Carousel besar di bingkai krem bersudut besar, panah bulat di kedua sisi, titik di bawah, lencana judul berbentuk gumpalan hijau dengan teks putih tebal.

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
- Kualitas dan kategori punya label teks dan penanda bentuk, bukan warna saja.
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
- [ ] Kualitas item punya 5 tingkat dengan warna, label teks, dan jumlah titik; tingkat tidak ditemukan tampil sebagai "Belum tercatat".
- [ ] Ikon dari API ditautkan (bukan disalin), punya placeholder cadangan, dan bingkainya tidak bergeser saat memuat atau gagal.

## 12. Pertanyaan Terbuka

- [ ] Verifikasi warna dengan eyedropper dari screenshot asli.
- [ ] Arah wordmark dan logo Petit Wiki (harus berbeda jelas dari logo game).
- [ ] Konfirmasi izin hotlink ikon dari CDN sumber lewat GitHub issue sebelum situs dipublikasikan.
- [ ] Warna final 5 tingkat Kualitas (ambil dengan eyedropper dari referensi).
- [ ] Font padanan (Nunito/Baloo 2) sudah sesuai kesan, atau perlu opsi lain?
