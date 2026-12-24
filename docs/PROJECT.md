# Skop dan pencapaian projek — DVS GSI Calculator

## Asal dan tujuan
Keperluan daripada perbincangan WhatsApp bersama Dr Farrah Alias pada 10 April 2026: alat pengiraan Gonadosomatic Index (GSI) ayam jantan daripada berat badan serta berat testis kiri dan kanan, tanpa EBV.

## Fungsi yang telah dilaksanakan (24 Disember 2026)
- Kalkulator GSI LIVE, jumlah testis dan kategori julat rujukan sementara.
- Antaramuka 3D dengan gaya warna DVS; medan ID ayam, baka, umur dan tarikh. Nama pegawai diambil daripada akaun login dan ladang daripada pilihan lawatan.
- Maklumat ladang (pemilik, no. telefon, ID Premis) dalam tab `Ladang`, dengan isian automatik untuk ladang yang pernah direkod.
- Graf 3D, ringkasan, tapisan, CSV dan laporan cetak mengikut ladang serta tarikh.
- Penunjuk sambungan ke pelayan, animasi mula lawatan dan popup.
- Google OAuth / Google Identity Services untuk akaun DVS `@dvs.gov.my`, dengan token identiti disahkan di Cloudflare Worker.
- Cloudflare Worker production → Google Sheets API → **satu** spreadsheet utama, tab `Rekod GSI`.
- Simpan pemeriksaan sebenar, baca semula sejarah cloud, eksport CSV dan cetak/PDF.
- PWA dengan cache shell aplikasi; kalkulator sahaja boleh digunakan tanpa internet.
- Urus Sistem untuk admin utama: admin, sekatan pegawai, pembetulan rekod, julat GSI, senarai baka dan log perubahan.
- Pemadaman cloud **dikunci**, tidak tersedia untuk pengguna pada release ini.

## Bukti pencapaian
Pada 22 November 2026, pengguna menunjukkan respons GET sejarah HTTP 200 selepas akses Editor Service Account ke fail dikongsi semula. Selepas fungsi Simpan dibuka, pengguna memaparkan mesej kejayaan serta satu rekod sebenar dalam sejarah dan baris Google Sheets yang sepadan. Ini mengesahkan satu aliran simpanan end-to-end; ia **bukan** ujian beban, ujian semua pengguna atau pengesahan diagnostik.

Pada 23–24 Disember 2026, aliran login → maklumat ladang → simpan → sejarah → isian automatik diuji pada sistem live menggunakan rekod berlabel `DUMMY`; semua rekod ujian telah dipadam selepas itu.

## Di luar skop semasa
EBV, ramalan kesuburan, norma khusus baka, carta purata GSI bulanan tanpa data rujukan, pemadaman cloud oleh pengguna, dan pengesahan rasmi sistem sebagai alat diagnostik.

## Baki tugas
Admin negeri dan daerah apabila penggunaan diperluas; ujian pada telefon sebenar; semakan SOP, keselamatan data, dan kelulusan penggunaan organisasi. Rujuk [checkpoint](CHECKPOINT_2026-11-22.md) serta [security](SECURITY_RELEASE.md).
