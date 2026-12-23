# Changelog — DVS GSI Calculator

## 23 Disember 2026 (v9)
- Label "Prototaip" dan "Clay Edition" dibuang daripada aplikasi; nota julat rujukan sementara dikekalkan.
- **Simpan & Ayam Seterusnya:** simpan, kemudian kosongkan ID, umur dan berat; baka, tarikh dan lokasi dikekalkan.
- Keputusan GSI ringkas dipaparkan berhampiran butang Simpan pada telefon.
- Warna kategori: hijau dalam julat, oren luar julat atau data tidak sah, kelabu belum diisi.
- Borang kosong memaparkan "ISI BERAT". Kotak akaun dikecilkan selepas log masuk.
- Halaman utama tidak lagi diambil daripada salinan sementara pelayar, supaya halaman dan kod sentiasa sepadan.
- Versi cache: `dvs-gsi-clay-v9`.

## 23 Disember 2026 (v8)
- **Penunjuk sambungan:** bar isyarat memaparkan masa ulang-alik sebenar ke pelayan GSI (`/health`), diukur semula setiap 20 saat semasa halaman terbuka. Ia bukan bacaan bar isyarat telefon atau kelajuan Mbps.
- Had: bawah 250 ms Laju; bawah 600 ms Baik; bawah 1500 ms Perlahan; selebihnya Lemah; tiada jawapan bermaksud Tiada sambungan.
- Kalkulator turut dibuka apabila telefon ada rangkaian tetapi pelayan tidak dapat dicapai.
- Versi cache: `dvs-gsi-clay-v8`.

## 23 Disember 2026 (v7)
- **Rekod Peranti dibuang:** semua rekod kini disimpan ke Google Sheets sahaja. Lajur dan butang Padam rekod peranti turut dibuang.
- Rekod lama yang mungkin wujud dalam `localStorage` (`dvs_gsi_clay_v1`) tidak dibaca dan tidak dipadam.
- Versi cache: `dvs-gsi-clay-v7`.

## 23 Disember 2026 (v6)
- **Cache PWA:** versi cache dinaikkan ke `dvs-gsi-clay-v6` dan fail aplikasi kini diambil dari rangkaian dahulu. Peranti yang masih menyimpan versi "baca sahaja" akan dikemas kini selepas aplikasi dibuka semula.
- **Luar talian:** kalkulator boleh dibuka tanpa log masuk apabila tiada internet. Sejarah dan simpanan kekal di sebalik log masuk DVS. Bacaan kekal dalam borang selagi halaman tidak ditutup.
- **Paparan GSI:** perpuluhan tambahan dipaparkan hanya apabila pembundaran dua tempat bercanggah dengan kategori (contoh `0.2996%`, bukan `0.30%` dengan label bawah julat). Formula dan had julat tidak berubah. Google Sheets masih menyimpan dua tempat perpuluhan.
- Ujian: `node --test tests/*.mjs`.
- Worker API tidak diubah.
