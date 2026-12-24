# Changelog — DVS GSI Calculator

## 24 Disember 2026 (v24 + API ab710388)
- **Sekat pegawai** kini menggunakan senarai pilihan. Pegawai masuk ke senarai selepas log masuk kali pertama; untuk orang lain, pilih **E-mel lain**.
- API mencatat nama dan e-mel pegawai sekali sahaja dalam `Log Admin` (`LOG MASUK PERTAMA`). Kegagalan mencatat tidak menghalang log masuk. Senarai dihantar kepada admin utama sahaja.
- Akses terus ke Google Sheet dikecilkan kepada pemilik, admin utama, akaun sistem dan pengarah (baca sahaja). Editor tidak boleh lagi mengubah perkongsian.
- Manual dan slaid dikemas kini. Versi cache: `dvs-gsi-clay-v24`.

## 24 Disember 2026 (v23 + API c7ddd3a7)
- CSP lebih ketat: gaya halaman dipindahkan ke `app.css` dan elemen `<style>` sisipan tidak lagi dibenarkan.
- API mengehadkan setiap akaun kepada 60 permintaan seminit bagi setiap instance Worker, supaya kuota Google Sheets tidak dihabiskan oleh satu akaun.
- GitHub Actions menjalankan ujian aplikasi, ujian API, `npm audit` dan semakan bundle pada setiap push.
- [Manual pengguna bergambar](Manual-GSI-Calculator.pdf) (26 muka) dan [slaid latihan](Slaid-GSI-Calculator.pptx) (30 slaid, teks boleh diedit, boleh diimport ke Canva). Semua gambar menggunakan data contoh.
- Versi cache: `dvs-gsi-clay-v23`.

## 24 Disember 2026 (v22 + API 83cb998b)
- **Urus Sistem** untuk admin utama: lantik atau buang admin, sekat pegawai, betulkan, batalkan atau pulihkan rekod, tukar julat GSI, urus senarai baka dan lihat log.
- Tab baharu `Log Admin` dalam Google Sheets menyimpan setiap perubahan: tarikh, oleh siapa, tindakan dan sebab. Baris hanya ditambah, tidak diubah.
- Pembetulan rekod menambah baris baharu; bacaan asal kekal dalam Sheets. Kategori rekod lama tidak berubah apabila julat ditukar.
- Jika tab `Log Admin` hilang, API menolak semua pegawai kecuali admin utama supaya sekatan tidak terbuka dengan sendirinya.
- Respons API membawa `Content-Security-Policy`, `Referrer-Policy` dan `Strict-Transport-Security`.
- Fail baharu: `admin.mjs`, `admin.css`, `worker/control.mjs`. Versi cache: `dvs-gsi-clay-v22`.

## 24 Disember 2026 (v21)
- **Admin:** akaun dalam tetapan Cloudflare `GSI_ADMIN_EMAILS` boleh melihat rekod dan maklumat ladang semua pegawai. Pegawai lain kekal melihat data sendiri sahaja.
- API menerima alamat `@gmail.com` hanya jika alamat itu dinamakan dalam `GSI_ADMIN_EMAILS`. Semua Gmail lain ditolak.
- Pemilih akaun Google tidak lagi ditapis kepada domain DVS. Penolakan dibuat oleh API seperti biasa.
- Versi cache: `dvs-gsi-clay-v21`.

## 24 Disember 2026 (v20)
- **Content Security Policy:** hanya kod aplikasi sendiri dan log masuk Google boleh berjalan; data hanya boleh dihantar ke API GSI dan Google.
- Aplikasi enggan berjalan di dalam bingkai laman lain (perlindungan clickjacking).
- Alat pembangunan `wrangler` dikemas kini ke 4.177.0; `npm audit` bersih. Kod API live tidak berubah.
- Versi cache: `dvs-gsi-clay-v20`.

## 24 Disember 2026 (v19)
- **Graf 3D** dalam Sejarah dan laporan cetak. Beberapa ladang: purata GSI dan bilangan ayam ikut julat. Satu ladang: GSI setiap ayam.
- Graf mengikut tapisan ladang dan tarikh, dengan jalur julat rujukan 0.30%–1.10%. Tekan bar untuk butiran. Muka hadapan bar ialah nilai sebenar; kedalaman 3D hanya hiasan.
- Fail baharu: `charts.mjs`, `charts.css`. Versi cache: `dvs-gsi-clay-v19`.

## 24 Disember 2026 (v18)
- Telur muncul sebaik **Teruskan Ambil Data** ditekan, bergoyang sementara maklumat ladang disimpan dan sentiasa pecah sebelum kalkulator keluar. Sebelum ini telur loading hilang tanpa pecah bagi ladang baharu.
- Animasi loading ditukar kepada ayam berlari. Setiap peringkat telur mempunyai tempoh minimum.
- Peranti yang memilih kurang gerakan mendapat gambar pegun selama 1.8 saat.
- Versi cache: `dvs-gsi-clay-v18`.

## 23 Disember 2026 (v17)
- Animasi telur dimainkan peringkat demi peringkat; peringkat seterusnya hanya bermula selepas yang sebelumnya selesai, supaya tidak terpotong pada telefon. Langkau hanya selepas ayam keluar.
- Aplikasi memuatkan versi baharu sendiri jika belum log masuk dan borang kosong. Nombor versi dipaparkan di bawah halaman.
- Versi cache: `dvs-gsi-clay-v17`.

## 23 Disember 2026 (v16 + API 6ad57410)
- **Maklumat ladang:** nama pemilik, no. telefon dan ID Premis diisi semasa memulakan lawatan. ID Premis kosong disimpan sebagai `TIADA`.
- Ladang yang pernah direkod mengisi maklumatnya sendiri dan boleh dibetulkan.
- Laporan satu ladang memaparkan pemilik dan ID Premis; no. telefon tidak dicetak.
- API: laluan baharu `GET/POST /api/farms`, tab `Ladang` dicipta secara automatik pada simpanan pertama.
- Kod sumber Worker kini berada dalam `main` (`worker/`) dan sama dengan versi live; sekatan padam dan diagnostik 403 dikekalkan.
- Versi cache: `dvs-gsi-clay-v16`.

## 23 Disember 2026 (v15)
- Nama penuh pegawai dipaparkan di bahagian atas menggantikan e-mel; medan Nama Pegawai dibuang daripada borang. Nama daripada akaun log masuk tetap disimpan dalam rekod.
- Animasi telur dipanjangkan kepada lebih kurang 4.5 saat dan tamat apabila animasi benar-benar selesai, bukan mengikut jam, supaya tidak terpotong pada telefon.
- Papan kekunci telefon ditutup dahulu; ketikan berganda tidak lagi melangkau animasi.
- Versi cache: `dvs-gsi-clay-v15`.

## 23 Disember 2026 (v14)
- Medan Lokasi / Ladang dibuang daripada borang pemeriksaan; nama ladang diambil daripada pilihan lawatan dan tetap disimpan dalam setiap rekod.
- Versi cache: `dvs-gsi-clay-v14`.

## 23 Disember 2026 (v13)
- Animasi 3D: telur pecah selepas memilih ladang, telur bergolek semasa memuatkan, kad berpusing selepas simpan atau CSV sedia.
- Popup 3D menggantikan kotak amaran pelayar; kegagalan simpan dan sesi tamat kini dipaparkan sebagai popup.
- Popup berjaya tidak menghalang taipan ayam seterusnya. Semua animasi dimatikan jika peranti memilih kurang gerakan.
- Fail baharu: `fx.mjs`, `fx.css`. Versi cache: `dvs-gsi-clay-v13`.

## 23 Disember 2026 (v12)
- Selepas log masuk, hanya kotak **Ladang mana hari ini?** dipaparkan. Kalkulator dan sejarah keluar selepas **Teruskan Ambil Data**.
- Pautan **Lihat sejarah & laporan** membuka rekod lama tanpa memulakan lawatan.
- Animasi ringkas sebelum kalkulator (lebih kurang 1.5 saat, boleh ditekan untuk langkau, dimatikan jika peranti memilih kurang gerakan).
- Versi cache: `dvs-gsi-clay-v12`.

## 23 Disember 2026 (v11)
- Butang **Cetak** bagi setiap ladang dalam ringkasan; butang bawah memaparkan apa yang akan dicetak (nama ladang atau Semua Ladang).
- Laporan satu ladang tidak mengulang lajur Ladang; tarikh dan ID tidak lagi terpotong dua baris.
- Versi cache: `dvs-gsi-clay-v11`.

## 23 Disember 2026 (v10)
- **Mula lawatan:** selepas log masuk, taip nama ladang dan tekan **Teruskan Ambil Data**. Semua rekod menggunakan ladang itu sehingga **Tukar Ladang**.
- Cadangan nama ladang daripada rekod sedia ada. Perbezaan huruf besar/kecil dan ruang dianggap ladang yang sama; singkatan berbeza masih dikira ladang lain.
- Sejarah boleh ditapis ikut ladang dan tarikh, dengan ringkasan bilangan ayam, purata GSI dan julat.
- Eksport CSV dan **Cetak Laporan** mengikut tapisan. Butang CSV dipindahkan ke bahagian Sejarah.
- API dan struktur Google Sheets tidak berubah: semua ladang kekal dalam satu tab.
- Versi cache: `dvs-gsi-clay-v10`.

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
