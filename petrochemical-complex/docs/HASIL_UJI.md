# Ringkasan hasil uji V1.0 (25 Desember 2026)
Lingkungan: Chromium tanpa GPU (perender perangkat lunak), ukuran layar disimulasikan.

| Uji | Hasil |
|---|---|
| Memuat 12 zona dan 219 alat | Lulus, tanpa galat JavaScript |
| Guided Tour dari zona 1 sampai 12 dengan waktu dipercepat | Lulus, 87 kalimat tersampaikan, tidak macet. Ada 2 lompatan posisi sekitar 3 m di tikungan |
| Setiap alat terlihat dan dapat diklik dari titik datangnya | 219 dari 219 |
| Panel detail, potongan, dan X-Ray setiap alat | 219 dari 219 terbuka tanpa galat |
| Tabrakan, 30.000 langkah acak di beberapa zona | Tidak pernah menembus benda |
| Diagram alir | 17 diagram dan rantai utama tampil, tidak ada teks keluar kotak |
| Alat pada diagram dibandingkan dengan dunia 3D | 185 simpul, semuanya ada |
| Kesetaraan atom dan muatan reaksi | 13 dari 13 reaksi berpersamaan setara, 2 animasi lain skematik |
| Molekul dan penelusuran produk | 24 dan 10 tampil |
| Narasi: putar, jeda, lanjut, ulang, lewati, bisu | Lulus |
| Narasi: pemeriksaan ucapan dengan pengenal suara otomatis | 306 berkas diperiksa, belum didengar manusia satu per satu |
| Catatan tersimpan dan laporan terunduh | Lulus |
| Keyboard: W, X, M, N, L, Esc | Lulus |
| Layar 320, 360, 390, 430, 740 lanskap, 820, 1366, 1920 px | Tidak ada elemen keluar layar |
| Tanpa WebGL | Mode baca tampil dengan 219 alat |
| Mode malam | Diperiksa secara visual di 6 titik (zona 1 sampai 4) |

Beban gambar per titik pandang: sekitar 0,15 sampai 0,76 juta segitiga (rendah) dan 0,28 sampai 1,08 juta (sedang).

Belum diuji: ponsel fisik, Safari, Firefox, pembaca layar, laju bingkai dengan GPU, dan penerbitan ke GitHub Pages.
