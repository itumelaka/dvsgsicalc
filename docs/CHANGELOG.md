# Changelog — DVS GSI Calculator

## 23 Disember 2026
- **Cache PWA:** versi cache dinaikkan ke `dvs-gsi-clay-v6` dan fail aplikasi kini diambil dari rangkaian dahulu. Peranti yang masih menyimpan versi "baca sahaja" akan dikemas kini selepas aplikasi dibuka semula.
- **Luar talian:** kalkulator boleh dibuka tanpa log masuk apabila tiada internet. Sejarah dan simpanan kekal di sebalik log masuk DVS. Bacaan kekal dalam borang selagi halaman tidak ditutup.
- **Paparan GSI:** perpuluhan tambahan dipaparkan hanya apabila pembundaran dua tempat bercanggah dengan kategori (contoh `0.2996%`, bukan `0.30%` dengan label bawah julat). Formula dan had julat tidak berubah. Google Sheets masih menyimpan dua tempat perpuluhan.
- Ujian: `node --test tests/*.mjs`.
- Worker API tidak diubah.
