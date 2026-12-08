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
5. **Status warna**: seluruh nilai hex warna diambil langsung dari tabel estimasi di `docs/DESIGN.md` bagian 3 dan masih perlu diperbarui bila dilakukan sampling eyedropper final.
