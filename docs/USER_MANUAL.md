# Manual Penggunaan — DVS GSI Calculator 3D

**Alamat:** https://itumelaka.github.io/dvsgsicalc/  
**Kemas kini:** 24 Disember 2026 — Versi 24.

**Versi bergambar:** [Manual-GSI-Calculator.pdf](Manual-GSI-Calculator.pdf) · **Slaid latihan:** [Slaid-GSI-Calculator.pptx](Slaid-GSI-Calculator.pptx)

## 1. Log masuk
1. Buka laman dalam Chrome, Edge atau Safari semasa internet tersedia.
2. Pilih log masuk Google dan gunakan akaun DVS `@dvs.gov.my` yang dibenarkan.
3. Selepas login berjaya, kotak **Ladang mana hari ini?** dipaparkan. Nama penuh pegawai daripada akaun login dipaparkan di atas dan disimpan dalam setiap rekod.

**Jika tidak boleh login:** pastikan akaun DVS yang betul dipilih, sambungan internet aktif dan cuba muat semula halaman. Jangan kongsi token/kod akses kepada orang lain.

**Bar sambungan** di atas halaman menunjukkan masa tindak balas sebenar pelayan GSI: hijau (Laju/Baik), oren (Perlahan), merah (Lemah) atau Tiada sambungan. Bacaan dikemas kini setiap 20 saat dan mungkin berbeza daripada bar isyarat telefon.

## 2. Isi maklumat pemeriksaan
Isi **nama ladang**, **nama pemilik**, **no. telefon pemilik** dan **ID Premis**, kemudian tekan **Teruskan Ambil Data**. Biarkan ID Premis kosong jika tiada; sistem menyimpan `TIADA`. Jika ladang pernah direkod, pilih nama yang dicadangkan dan maklumat lain terisi sendiri; betulkan jika telah berubah. Untuk ke ladang lain, tekan **Tukar Ladang**. Untuk melihat atau mencetak rekod lama sahaja, tekan **Lihat sejarah & laporan**.

1. Masukkan **ID Ayam**, **Baka**, **Umur (bulan)** dan **Tarikh Pemeriksaan**.
2. Masukkan **Berat Badan Ayam (g)**, **Testis Kiri (g)** dan **Testis Kanan (g)**. Gunakan gram untuk ketiga-tiga ukuran.
3. Sistem memaparkan **Jumlah Berat Testis**, **GSI (%)** dan kategori julat secara LIVE.
4. Jika **DATA TIDAK SAH** muncul, semak medan kosong, berat badan sifar/negatif, ukuran bukan angka atau jumlah testis yang melebihi berat badan.

Formula: `GSI (%) = (Testis kiri + Testis kanan) / Berat badan × 100`.

## 3. Simpan rekod ke Google Sheets
1. Pastikan akaun DVS masih login dan sambungan internet aktif.
2. Semak semua butiran pemeriksaan **sebenar** sebelum menyimpan.
3. Klik **Simpan Rekod**.
   - Untuk beberapa ekor ayam dari buku catatan, guna **Simpan & Ayam Seterusnya**. Baka, tarikh dan lokasi dikekalkan; semak **Tarikh Pemeriksaan** ikut catatan buku.
4. Tunggu mesej hijau seperti **“Rekod [ID] disahkan tersimpan dalam Google Sheets.”**. Mesej ini menandakan permintaan simpan telah disahkan oleh backend.
5. Semak rekod di bahagian **Sejarah Pemeriksaan**; klik **Muat Semula Sejarah** untuk memuatkan data terkini.

**Jangan tekan Simpan berulang kali tanpa sebab** jika sambungan lambat. Jika permintaan gagal, semak mesej ralat sebelum mencuba semula. Tiada rekod dummy patut dimasukkan ke pangkalan data production.

## 4. Sejarah, CSV, PDF dan Reset
- **Sejarah Pemeriksaan:** memaparkan rekod cloud yang dibenarkan kepada akaun semasa; bukan semestinya semua baris spreadsheet.
- **Muat Semula Sejarah:** baca data semasa dari Google Sheets.
- **Tapisan dan ringkasan:** pilih ladang dan julat tarikh; purata GSI dan bilangan ayam dikira daripada rekod yang dipaparkan.
- **Graf 3D:** untuk semua ladang, graf membandingkan purata GSI dan bilangan ayam ikut julat. Pilih satu ladang untuk melihat GSI setiap ayam. Tekan bar untuk butiran.
- **Cetak:** tekan **Cetak** di sebelah nama ladang untuk laporan ladang itu sahaja, atau **Cetak Semua Ladang** di bawah ringkasan. Julat tarikh yang dipilih turut digunakan.
- **Eksport CSV:** muat turun rekod mengikut tapisan; lindungi fail eksport kerana boleh mengandungi nama pegawai dan nama ladang.
- **Cetak / PDF:** buka fungsi cetak/pengesahan pelayar.
- **Reset:** kosongkan borang untuk pemeriksaan seterusnya; **tidak memadam rekod yang telah disimpan**.
- **Rekod tersilap:** hubungi admin utama untuk membetulkan atau membatalkannya. Rekod tidak dipadam daripada Google Sheets.

## 5. Tanpa internet dan pemasangan PWA
- Tanpa internet, kalkulator boleh dibuka selepas aplikasi pernah dibuka semasa ada talian, tetapi **rekod tidak boleh disimpan**. Catat bacaan dalam buku, kemudian masukkan ke sistem apabila ada talian.
- Android: Chrome → **Install app / Add to Home screen**. iPhone: Safari → **Share → Add to Home Screen**.
- **Log masuk, sejarah, simpan dan eksport CSV memerlukan internet.**
- Nombor versi dipaparkan di bawah halaman. Jika versi pada telefon lebih lama, tutup dan buka semula aplikasi, atau tekan **Ctrl + Shift + R** pada komputer.
- Animasi telur keluar selepas **Teruskan Ambil Data**. Tekan skrin selepas ayam keluar untuk terus ke kalkulator.

## 6. Urus Sistem (admin utama sahaja)
Tekan **Urus Sistem** di atas halaman. Butang ini hanya dipaparkan kepada admin utama.

- **Pengguna:** taip e-mel `@dvs.gov.my` untuk melantik admin. Untuk menyekat, pilih pegawai daripada senarai (pegawai yang pernah log masuk) atau pilih **E-mel lain**. Admin yang dilantik boleh melihat semua rekod, tetapi tidak boleh membuka Urus Sistem. Perubahan berkuat kuasa dalam masa 30 saat.
- **Rekod:** cari rekod, kemudian tekan **Betulkan** atau **Batalkan** dan tulis sebabnya. Rekod batal boleh dipulihkan.
- **Tetapan:** tukar julat GSI untuk rekod baharu dan urus senarai baka. Jika senarai baka kosong, pegawai menaip baka sendiri.
- **Log:** 200 perubahan terkini. Log penuh berada dalam tab `Log Admin`; jangan ubah tab itu dengan tangan.

## 7. Perhatian keselamatan dan saintifik
- Gunakan peranti dan akaun yang dibenarkan, kemudian **Log Keluar** pada peranti berkongsi.
- Jangan kongsi token login, kata laluan, private key atau fail data rasmi secara terbuka.
- Ikut SOP pensampelan, kebajikan haiwan, bioselamatan dan arahan pentadbir.
- Label 0.30%–1.10% ialah julat **sementara**, bukan diagnosis kesuburan atau kualiti sperma.

Baca juga [Integrasi Sheets](GOOGLE_SHEETS.md) dan [Checkpoint LIVE](CHECKPOINT_2026-11-22.md).
