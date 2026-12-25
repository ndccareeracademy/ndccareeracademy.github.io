# Keterbatasan V1.0
**Visual**
- Gayanya realistis yang disederhanakan, bukan fotorealistis. Model alat dibuat secara prosedural, bukan hasil pindai atau CAD pabrik.
- Gerak mulut Naira mengikuti kuat suara, bukan fonem.
- Hijab Naira model dalam yang masuk ke kerah agar cocok dengan helm, tanpa simulasi kain.
- Bayangan dimatikan pada kualitas rendah.

**Suara**
- Narasi memakai sintesis suara. Beberapa istilah Inggris dan singkatan bisa terdengar kaku.
- Suara lingkungan disintesis, bukan rekaman pabrik.

**Materi**
- Sumber dibaca lewat ringkasan hasil pencarian. Isi perlu ditinjau dosen atau ahli proses sebelum dijadikan bahan ajar resmi.
- Polistirena, emulsi polimer, utilitas, dan sebagian peralatan pendukung bersandar pada pengetahuan umum. Lihat kolom status di MATRIKS_VALIDASI.csv.
- Diagram alir bersifat konseptual, tanpa neraca massa atau energi, kondisi operasi, dan ukuran alat.
- Animasi ikat silang SAP dan polimerisasi emulsi bersifat skematik.

**Teknis**
- Perlu WebGL 2. Tanpa itu, tampil mode baca dengan teks dan suara.
- Pengujian dilakukan di Chromium tanpa GPU dengan ukuran layar yang disimulasikan. Belum diuji di ponsel fisik, Safari, Firefox, atau pembaca layar.
- Laju bingkai di perangkat nyata belum diukur.
- Kemajuan dan catatan tersimpan di browser perangkat, tidak tersinkron.
