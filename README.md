# DVS GSI Calculator 3D

**Aplikasi:** https://itumelaka.github.io/dvsgsicalc/  
**Status teknikal (24 Disember 2026, Versi 24):** Login Google DVS, maklumat ladang, pengiraan GSI LIVE, sejarah ikut ladang dan **simpan rekod production ke Google Sheets** telah diuji pada sistem live. Ini **bukan** pengesahan saintifik atau kelulusan penggunaan rasmi organisasi.

## Seni bina LIVE

- **Frontend:** GitHub Pages / PWA 3D.
- **Login:** Google Identity Services; akses cloud memerlukan akaun Google Workspace `@dvs.gov.my` yang disahkan oleh Cloudflare Worker. Satu-satunya pengecualian ialah Gmail yang dinamakan sebagai admin dalam `GSI_ADMIN_EMAILS`.
- **Backend:** Cloudflare Worker `dvs-gsi-api` dengan pengesahan token ID Google.
- **Pangkalan data tunggal:** Google Sheets sedia ada, tab **Rekod GSI**. Worker menggunakan Google Sheets API dan Service Account production `dvs-gsi-sheets` yang mempunyai akses Editor.
- **Simpanan:** Butang **Simpan Rekod** menghantar pemeriksaan yang sah ke API; kejayaan dipaparkan selepas respons backend. Sejarah cloud memaparkan rekod yang dibenarkan kepada pengguna.
- **Maklumat ladang:** nama pemilik, no. telefon dan ID Premis disimpan dalam tab **Ladang** spreadsheet yang sama.
- **Pemadaman cloud:** **Belum diaktifkan** pada frontend dan disekat di Worker. Jangan menganggap butang Padam tersedia.
- **Satu tempat simpanan:** Semua rekod disimpan ke Google Sheets. Fungsi **Rekod Peranti** telah dibuang pada 23 Disember 2026.
- **Tanpa Google Apps Script (GAS)** dan tanpa pangkalan data staging GSI.

## Formula

`GSI (%) = (Berat testis kiri + Berat testis kanan) / Berat badan × 100`

Semua berat dalam **gram**. Contoh: (9.2 + 8.8) / 2500 × 100 = **0.72%**.

**Julat rujukan sementara, bukan diagnostik:** kurang 0.30% (bawah julat); 0.30%–1.10% (dalam julat); lebih 1.10% (atas julat). Interpretasi perlu mengambil kira baka, umur, keadaan fisiologi dan bukti saintifik.

## Cara mula

1. Buka aplikasi dalam pelayar dan log masuk menggunakan akaun Google DVS `@dvs.gov.my`.
2. Isi maklumat ladang (nama, pemilik, no. telefon, ID Premis jika ada) dan tekan **Teruskan Ambil Data**. Kemudian masukkan ID ayam, baka, umur (bulan), tarikh dan berat badan/testis dalam gram. Nama pegawai diambil daripada akaun Google.
3. Semak pengiraan LIVE dan kategori; tekan **Simpan Rekod** untuk simpan ke Google Sheets. Tunggu mesej pengesahan.
4. Tekan **Muat Semula Sejarah** untuk membaca semula rekod cloud; **Eksport CSV** dan **Cetak** mengikut ladang atau tarikh.
5. Tanpa internet, hanya kalkulator boleh digunakan. Catat bacaan dalam buku dan masukkan ke sistem apabila ada talian; rujuk [manual](docs/USER_MANUAL.md), [manual bergambar (PDF)](docs/Manual-GSI-Calculator.pdf), [slaid latihan](docs/Slaid-GSI-Calculator.pptx).

## Pencapaian & dokumentasi

- [Checkpoint LIVE — 22 November 2026](docs/CHECKPOINT_2026-11-22.md)
- [Manual pengguna](docs/USER_MANUAL.md)
- [Changelog](docs/CHANGELOG.md)
- Kod API: `worker/` (ujian: `cd worker && npm ci && npm test`)
- [Integrasi Google Sheets dan operasi](docs/GOOGLE_SHEETS.md)
- [Keselamatan dan status release](docs/SECURITY_RELEASE.md)
- [Skop projek](docs/PROJECT.md)
- [Formula](docs/FORMULA.md)
- [Cadangan carta umur 1–12 bulan](docs/AGE_CHART.md)

**Perhatian:** Carta umur belum dilaksanakan kerana data rujukan bulanan yang sah belum tersedia. Jangan masukkan data pemeriksaan atau kunci/credential ke GitHub awam. Penggunaan logo/warna DVS bukan bukti kelulusan rasmi.
