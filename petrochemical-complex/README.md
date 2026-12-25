# NDC Petrochemical Complex V1.0
Explore Industry. Experience Knowledge.

Kunjungan industri virtual 3D bersama Naira. 12 zona, 219 alat interaktif, 17 diagram alir, 24 molekul dan polimer, 15 animasi reaksi, 10 penelusuran produk. Fasilitasnya fiktif dan isinya konseptual.

## Menjalankan di komputer
Halaman memakai modul JavaScript, jadi tidak bisa dibuka dengan klik dua kali pada `index.html`. Jalankan server lokal:

    cd NDC_Petrochemical_Complex_V1.0
    python -m http.server 8000

Lalu buka http://localhost:8000. Ekstensi Live Server di VS Code juga bisa.

Tidak ada proses build, kunci API, login, atau layanan berbayar. Satu-satunya sumber luar adalah Google Fonts (Barlow). Tanpa internet, huruf bawaan perangkat dipakai.

## GitHub Pages
Semua alamat berkas relatif, jadi folder ini bisa langsung dipakai di GitHub Pages, termasuk di subfolder.
1. Buat repositori baru dan unggah isi folder ini, dengan `index.html` di tingkat teratas.
2. Buka Settings > Pages, pilih "Deploy from a branch", cabang `main`, folder `/ (root)`.
3. Tunggu sampai alamatnya muncul.

Kompatibilitas ini disimpulkan dari struktur berkasnya. Penerbitan ke GitHub Pages belum dicoba, dan tidak ada repositori yang diubah.

## Isi folder
- `index.html`, `css/`, `js/`: aplikasi dan data
- `js/data-*.js`: isi materi (alat, unit, zona, molekul, kaitan akademik)
- `js/pfd.js`: diagram alir, dari data aliran yang sama dengan pipa di dunia 3D
- `audio/`: 306 berkas narasi (87 kalimat tur, 219 penjelasan alat)
- `img/`: tekstur dan logo asli NDC
- `lib/`: Three.js r180
- `docs/`: matriks validasi, daftar alat, referensi, hasil uji, keterbatasan, lisensi

Model 3D dibuat oleh kode di `js/equip3d.js`, `js/equip2.js`, `js/products.js`, dan `js/world.js`, jadi tidak ada berkas GLB terpisah. Data tubuh Naira ada di `js/naira-data.js`.

## Kontrol
W A S D berjalan, panah menoleh, Shift berjalan cepat, geser mouse melihat sekeliling, E membuka alat di tengah layar, X untuk X-Ray, P narasi, M peta, N catatan, L molekul, Esc menutup. Di layar sentuh, pakai joystick kiri dan geser layar.
