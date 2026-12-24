# Keselamatan & Status Release — DVS GSI Calculator

**Tarikh semakan:** 24 Disember 2026. **Status:** Aliran production login → kira → baca → simpan ke Sheets telah berjaya diperhatikan menggunakan rekod pemeriksaan sebenar; **belum diluluskan sebagai alat diagnostik rasmi**.

## Seni bina dan akses
- Frontend HTTPS di GitHub Pages, backend HTTPS Cloudflare Worker `dvs-gsi-api`, data dalam satu spreadsheet Google Sheets Restricted.
- Backend mengesahkan Google ID token (signature/JWKS, issuer, audience, hosted domain `dvs.gov.my`, `email_verified`, `sub`); frontend sahaja bukan kawalan akses.
- **Tiga peranan:** pegawai (data sendiri), admin (lihat semua) dan admin utama (lihat semua serta Urus Sistem). Semakan dibuat oleh API pada setiap permintaan; menyembunyikan butang bukan kawalan akses.
- **Sekatan** berkuat kuasa dalam 30 saat pada semua laluan. Admin utama tidak boleh disekat atau dibuang melalui web. Jika log tidak dapat dibaca, API menolak akses.
- **Admin utama** ditetapkan dalam `GSI_ADMIN_EMAILS` di Cloudflare (dipisahkan dengan koma). Gmail hanya diterima jika alamatnya disenaraikan di situ; akaun tersebut wajib menggunakan 2-Step Verification dan tidak dikongsi. Buang alamat daripada tetapan untuk menarik balik akses.
- Service Account production mengakses Sheets melalui JSON private key yang disimpan dalam Cloudflare encrypted Secret. **Jangan** letak credential/token dalam kod, GitHub, log atau screenshot.
- GET sejarah dan eksport CSV ditapis mengikut pemilikan rekod (melainkan identiti ditetapkan admin oleh konfigurasi).
- POST perlu input sah, pengguna login, dan `GSI_WRITES_ENABLED=true`; penggunaan ID rekod UUID mengurangkan risiko pendua pada retry.
- Admin utama boleh membatalkan atau membetulkan rekod dengan sebab; baris asal kekal dan perubahan dicatat dalam `Log Admin`.
- **DELETE cloud sentiasa ditolak** oleh kod Worker dalam `main` dan production, tanpa mengira `GSI_WRITES_ENABLED`.
- **Data peribadi pemilik ladang** (nama dan no. telefon) disimpan dalam tab `Ladang` yang Restricted. Pegawai hanya melihat ladang yang disimpannya sendiri; admin melihat semua. Data ini tidak disimpan dalam pelayar dan no. telefon tidak dicetak dalam laporan.

- **Content Security Policy** pada halaman menyekat skrip sisipan dan penghantaran data ke hos lain. Jika menambah perkhidmatan luar atau menukar alamat API, kemas kini senarai dalam `index.html`.
- **Had permintaan:** 60 seminit bagi setiap akaun dalam setiap instance Worker. Ini perlindungan asas kuota, bukan had global.
- **Ujian automatik:** `.github/workflows/ujian.yml` memeriksa ujian, kebergantungan dan bundle pada setiap push. Deploy API kekal manual.
- **Gambar dokumentasi** dibuat daripada data contoh sahaja kerana repo ini awam. Jangan tambah tangkapan skrin data sebenar.
- **Clickjacking:** aplikasi berhenti jika dibuka dalam bingkai laman lain, kerana GitHub Pages tidak menyokong header `frame-ancestors`.
- **Kebergantungan:** `npm audit` dalam `worker/` bersih pada 24 Disember 2026.

## Risiko dan pemerhatian
1. **Source dan deployment:** Diselaraskan pada 24 Disember 2026. `worker/release/dvs-gsi-api.js` dalam `main` sama dengan versi live `ab710388`. Versi sebelumnya, `c7ddd3a7`, kekal dalam Cloudflare untuk rollback.
2. **Credential jangka panjang:** Private key Service Account perlu dikendalikan secara sulit; pertimbangkan rancangan key rotation terkawal dan kebenaran minimum, bukan memutar kunci tanpa rollback.
3. **Polisi dan peranan:** Semak senarai admin yang dibenarkan dan keperluan perkongsian rasmi; jangan andaikan semua akaun `@dvs.gov.my` mempunyai kelulusan penggunaan organisasi.
4. **Data setempat:** Aplikasi tidak lagi menyimpan rekod dalam pelayar (sejak 23 Disember 2026). Rekod peranti lama, jika ada, tidak dipadam secara automatik. Fail CSV eksport masih boleh mendedahkan data di peranti berkongsi; laporkan kepada pentadbir jika peranti/akaun hilang.
5. **Kesahihan saintifik:** Julat rujukan sementara bukan ambang klinikal disahkan; semakan pakar dan SOP masih perlu.
6. **PWA/cache:** Nombor versi dipaparkan di bawah halaman. Setiap release perlu menaikkan `cacheName` dalam `sw.js` dan nombor versi dalam `index.html`.
7. **Ujian/ketahanan:** Bukti LIVE merangkumi bacaan, simpanan rekod dan ladang, serta penolakan pendua dan akses tanpa login; ia bukan bukti ujian peranan pelbagai pengguna, restore, beban atau integrasi keselamatan lengkap.

## Keputusan release 22 November 2026
- **Disahkan oleh bukti pengguna:** Login DVS, paparan kalkulator LIVE, GET sejarah HTTP 200, POST simpan yang memberi pengesahan dan baris sepadan dalam Google Sheets.
- **Dikekalkan:** Spreadsheet utama, Service Account production, Cloudflare Worker production, kebenaran fail Restricted.
- **Tidak dilaksanakan:** GAS, staging baharu, rekod dummy, fungsi Padam cloud.
- **Dikemas kini 24 Disember 2026:** admin ITU telah ditetapkan; semua pegawai `@dvs.gov.my` boleh log masuk. Admin negeri dan daerah akan ditetapkan apabila penggunaan diperluas.
- **Belum selesai:** kelulusan operasi sebelum peluasan penggunaan.

## Semakan penerimaan fungsian (rujukan)
- (2500, 9.2, 8.8) → GSI 0.72%.
- Kosong, berat badan ≤ 0, berat testis negatif, jumlah testis > badan → tidak sah.
- 0.30% dan 1.10% termasuk dalam kategori julat.
- Sahkan cetak/PDF, eksport CSV, install PWA dan cache selepas kemas kini secara berasingan; jangan dakwa semuanya telah diuji LIVE pada 22 November.

Lihat [Checkpoint](CHECKPOINT_2026-11-22.md), [Manual](USER_MANUAL.md), dan [Google Sheets](GOOGLE_SHEETS.md).
