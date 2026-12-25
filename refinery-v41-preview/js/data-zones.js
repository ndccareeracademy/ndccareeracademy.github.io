// 12 zona kunjungan. say: [narasi Arka, kode alat yang ditunjuk]
export const COURSES={NM:'Neraca Massa dan Energi',TD:'Termodinamika',MF:'Mekanika Fluida',PP:'Perpindahan Panas',PM:'Perpindahan Massa',RK:'Teknik Reaksi Kimia',OT:'Operasi Teknik Kimia',IP:'Instrumentasi dan Pengendalian Proses',KA:'Kimia Analitik',KL:'Keselamatan dan Lingkungan Industri'};
export const ZONES=[
{n:'Main Gate & Reception',s:'Pintu masuk',mk:['KL','NM'],flow:'Titik awal kunjungan. Pekerja, tamu, dan kendaraan tercatat di sini sebelum masuk area.',
say:[
['Selamat datang di NDC Oil Refinery. Nama saya Arka, dan hari ini saya yang akan memandu kunjungan industri Anda.'],
['Kilang minyak adalah pabrik yang mengubah minyak mentah menjadi produk bernilai, seperti LPG, bensin, avtur, solar, dan residu. Prinsip dasarnya tiga: memisahkan, mengubah, lalu memurnikan.'],
['Kita akan berjalan mengikuti arah aliran minyak. Mulai dari tangki penerimaan, pretreatment, pemanasan, distilasi, pengolahan lanjutan, sampai produk siap dikirim.'],
['Setiap orang wajib melewati pintu akses ini. Dengan begitu, jumlah orang di dalam area selalu diketahui, terutama ketika terjadi keadaan darurat.','AC-101'],
['Di sampingnya ada jembatan timbang. Selisih berat truk isi dan truk kosong menjadi data awal neraca massa. Mari kita lanjut ke induksi keselamatan.','WB-102']]},
{n:'Safety Induction Center',s:'Induksi keselamatan',mk:['KL'],flow:'Syarat masuk area proses. Semua pengunjung memahami bahaya, APD, dan jalur evakuasi.',
say:[
['Sebelum masuk area proses, kita wajib mengikuti induksi keselamatan. Di kilang, keselamatan adalah syarat untuk bekerja, bukan pelengkap.'],
['Alat pelindung diri minimum adalah helm, kacamata keselamatan, coverall tahan api, sarung tangan, dan sepatu keselamatan. Di area bising, tambahkan pelindung telinga.','PPE-201'],
['Bahaya utama di sini adalah hidrokarbon yang mudah terbakar, suhu dan tekanan tinggi, serta gas H2S yang beracun. Karena itu petugas membawa detektor gas portabel.','GD-202'],
['Kebakaran hanya terjadi bila bahan bakar, oksigen, dan sumber panas bertemu. Karena itu dilarang merokok, dan ponsel biasa tidak boleh dipakai di area berbahaya.','FE-203'],
['Kalau alarm berbunyi, hentikan kegiatan, lihat arah angin, lalu berjalan menuju titik kumpul dengan arah melintang atau melawan angin. Ingat juga letak safety shower ini.','SS-204']]},
{n:'Crude Oil Receiving & Storage',s:'Penerimaan minyak mentah',mk:['MF','NM','IP'],flow:'Minyak mentah diterima, diukur, diendapkan, lalu dipompa stabil ke unit pretreatment.',
say:[
['Inilah tank farm. Minyak mentah datang lewat pipa atau kapal, lalu disimpan di tangki besar ini agar pasokan ke unit proses selalu stabil.','TK-301'],
['Perhatikan atapnya. Atap ini mengapung di atas permukaan minyak, sehingga ruang uap hampir tidak ada. Hasilnya, kehilangan karena penguapan dan risiko kebakaran jauh berkurang.','TK-301'],
['Selama penyimpanan, sebagian air bebas dan sedimen mengendap karena beda densitas. Air ini dibuang dari dasar tangki sebelum minyak dikirim.','MX-303'],
['Dari tangki, minyak dialirkan pompa sentrifugal. Impeller menambah energi kinetik, lalu rumah pompa mengubahnya menjadi tekanan. Di sinilah persamaan Bernoulli dan konsep NPSH dipakai.','P-304'],
['Laju alir dan level selalu diukur, karena data ini menjadi basis neraca massa seluruh kilang. Berikutnya kita ikuti minyak menuju desalter.','FT-305']]},
{n:'Crude Oil Pretreatment & Desalting',s:'Penghilangan garam dan air',mk:['PM','OT','TD'],flow:'Garam, air, dan padatan dikeluarkan agar unit pemanasan dan distilasi terlindung dari korosi dan kerak.',
say:[
['Minyak mentah masih membawa air, garam, dan padatan halus. Kalau dibiarkan, garam klorida terhidrolisis menjadi asam klorida yang menyebabkan korosi di puncak kolom distilasi.'],
['Pertama, minyak dipanaskan sampai sekitar seratus dua puluh hingga seratus lima puluh derajat Celsius. Viskositasnya turun, sehingga butiran air lebih mudah mengendap.'],
['Air pencuci dan demulsifier ditambahkan, lalu dicampur di mixing valve ini. Air tawar melarutkan garam, sedangkan demulsifier melemahkan lapisan emulsi.','MV-402'],
['Di dalam desalter, medan listrik bertegangan tinggi membuat butiran air saling tarik dan bergabung. Butiran besar lalu mengendap mengikuti hukum Stokes.','D-401'],
['Minyak bersih keluar dari atas, sedangkan air asin keluar dari bawah menuju pengolahan air limbah. Minyak yang sudah bersih siap dipanaskan lebih lanjut.','V-405']]},
{n:'Heating & Heat Recovery',s:'Pemanasan dan pemulihan panas',mk:['PP','TD','NM'],flow:'Panas dari produk dipakai kembali, lalu fired heater menaikkan suhu minyak hingga siap didistilasi.',
say:[
['Distilasi membutuhkan panas yang sangat besar. Karena itu, kilang memanfaatkan kembali panas dari produk yang keluar dari kolom.'],
['Di heat exchanger ini, produk panas mendinginkan diri sambil memanaskan minyak mentah. Keduanya tidak bercampur, hanya bertukar panas lewat dinding tube.','E-501'],
['Secara umum, rangkaian pemanas awal dapat menaikkan suhu minyak sampai sekitar dua ratus lima puluh derajat Celsius, tanpa bahan bakar tambahan.','TT-502'],
['Sisanya dikerjakan fired heater. Minyak mengalir di dalam tube, dipanaskan nyala api secara radiasi, lalu gas buang secara konveksi.','H-503'],
['Suhu keluarnya dijaga sekitar tiga ratus empat puluh sampai tiga ratus tujuh puluh derajat Celsius. Lebih dari itu, minyak mulai mengalami cracking dan membentuk kokas di dalam tube.','BN-504']]},
{n:'Atmospheric Distillation Unit',s:'Distilasi atmosferik',mk:['PM','OT','TD'],flow:'Pemisahan utama berdasarkan titik didih: gas, nafta, kerosin, gasoil, dan residu atmosferik.',
say:[
['Di hadapan Anda adalah jantung kilang, yaitu kolom distilasi atmosferik. Minyak panas masuk ke flash zone di bagian bawah dalam bentuk campuran uap dan cairan.','C-601'],
['Uap naik melewati puluhan tray, sementara cairan turun. Di setiap tray terjadi kontak dan perpindahan massa, sehingga komponen ringan makin kaya di atas.','C-601'],
['Suhu berkurang dari bawah ke atas. Karena itu setiap fraksi terambil di ketinggian berbeda: nafta di puncak, lalu kerosin, gasoil ringan, dan gasoil berat.'],
['Uap dari puncak diembunkan di kondensor pendingin udara, lalu ditampung di reflux drum. Sebagian cairan dikembalikan sebagai refluks untuk mempertajam pemisahan.','E-602'],
['Produk samping dimurnikan di side stripper dengan steam. Sedangkan residu dari dasar kolom masih berharga, dan akan kita ikuti ke unit distilasi vakum.','C-605']]},
{n:'Vacuum Distillation Unit',s:'Distilasi vakum',mk:['TD','PM','PP'],flow:'Residu atmosferik dipisahkan lagi pada tekanan rendah menjadi vacuum gasoil dan residu vakum.',
say:[
['Residu atmosferik masih mengandung gasoil berat yang bernilai. Namun pada tekanan atmosfer, titik didihnya terlalu tinggi dan minyak akan terurai lebih dulu.'],
['Solusinya adalah menurunkan tekanan. Menurut termodinamika, titik didih turun ketika tekanan turun, sehingga fraksi berat dapat menguap tanpa cracking berlebihan.','C-701'],
['Perhatikan diameter kolomnya yang besar. Pada tekanan rendah, volume uap sangat besar, jadi kolom dibuat lebar dan memakai packing dengan pressure drop kecil.','C-701'],
['Kondisi vakum dihasilkan oleh steam ejector. Steam berkecepatan tinggi menghisap gas dari puncak kolom, lalu diembunkan di kondensor.','J-702'],
['Hasilnya adalah vacuum gasoil untuk umpan unit konversi, dan residu vakum untuk aspal atau unit coking. Mari kita lihat bagaimana molekul berat itu diubah.','P-705']]},
{n:'Secondary Processing Unit',s:'Pengolahan sekunder',mk:['RK','TD','PM'],flow:'Reaksi kimia memecah molekul berat dan membuang sulfur agar produk memenuhi spesifikasi.',
say:[
['Sampai di sini, pemisahan hanya memanfaatkan perbedaan titik didih. Di unit sekunder, struktur molekulnya benar-benar diubah melalui reaksi kimia.'],
['Ini reaktor hydrotreating. Umpan dan hidrogen melewati unggun katalis, lalu sulfur organik berubah menjadi H2S yang mudah dipisahkan.','R-801'],
['Hidrogen yang tidak bereaksi disirkulasikan kembali oleh kompresor. Daur ulang ini adalah contoh nyata neraca massa dengan aliran recycle dan purge.','K-802'],
['Yang tinggi di sana adalah unit fluid catalytic cracking. Katalis panas memecah vacuum gasoil menjadi LPG dan bensin dalam hitungan detik.','R-804'],
['Kokas yang menempel pada katalis dibakar di regenerator, dan panasnya dipakai untuk reaksi cracking berikutnya. H2S diserap larutan amina di absorber ini.','C-805']]},
{n:'Utility System',s:'Sistem utilitas',mk:['TD','PP','MF'],flow:'Menyediakan steam, listrik, air pendingin, dan udara instrumen untuk seluruh unit.',
say:[
['Tanpa utilitas, tidak ada satu pun unit yang dapat berjalan. Area ini memasok steam, listrik, air pendingin, dan udara instrumen.'],
['Boiler mengubah air menjadi steam bertekanan. Airnya harus dimurnikan lebih dulu, karena mineral akan membentuk kerak dan menghambat perpindahan panas.','B-901'],
['Steam bertekanan tinggi memutar turbin dan generator. Setelah tekanannya turun, steam yang sama masih dipakai untuk pemanasan. Konsep ini disebut kogenerasi.','G-904'],
['Cooling tower mendinginkan air dengan menguapkan sebagian kecil air ke udara. Batas pendinginannya adalah suhu bola basah udara.','CT-902'],
['Di kejauhan ada flare. Fungsinya membakar gas lebih secara aman ketika tekanan sistem harus dilepas. Flare adalah pengaman, bukan tempat pembuangan rutin.','FL-906']]},
{n:'Wastewater Treatment Plant',s:'Pengolahan air limbah',mk:['KL','PM','OT'],flow:'Air berminyak dari seluruh unit diolah bertahap sampai memenuhi baku mutu sebelum dilepas.',
say:[
['Air asin dari desalter, air drainase tangki, dan air hujan yang berminyak semuanya bermuara di sini. Tidak boleh ada yang langsung dibuang ke lingkungan.'],
['Tahap pertama adalah API separator. Aliran dibuat tenang, sehingga minyak bebas mengapung dan padatan mengendap karena beda densitas.','API-1001'],
['Butiran minyak yang lebih halus diangkat oleh gelembung udara kecil di unit dissolved air flotation, lalu disisihkan oleh skimmer.','DAF-1002'],
['Selanjutnya, mikroorganisme di bak aerasi menguraikan bahan organik terlarut. Udara dihembuskan terus-menerus agar bakteri tetap hidup.','AB-1003'],
['Di clarifier, lumpur biologis mengendap dan air jernih meluap ke tepi. Air ini diuji, dan hanya dilepas bila memenuhi baku mutu.','CL-1004']]},
{n:'Laboratory & Central Control Room',s:'Laboratorium dan ruang kendali',mk:['KA','IP'],flow:'Laboratorium memastikan mutu, ruang kendali menjaga kondisi operasi. Keduanya saling memberi data.',
say:[
['Gedung ini adalah mata dan otak kilang. Di sisi laboratorium, sampel dari setiap unit diuji untuk memastikan mutunya.'],
['Alat distilasi ASTM ini mengukur rentang titik didih produk. Dari kurvanya, kita tahu apakah pemisahan di kolom berjalan baik.','AN-1101'],
['Kromatografi gas memisahkan komponen dalam kolom kapiler, sehingga komposisi gas dan nafta dapat dihitung dari luas puncaknya.','AN-1102'],
['Di ruang kendali, operator memantau seluruh pabrik lewat distributed control system. Kalau suhu menyimpang, pengendali PID mengubah bukaan control valve secara otomatis.','DCS-1105'],
['Terpisah dari itu, ada safety instrumented system. Sistem ini akan menghentikan unit secara otomatis ketika kondisi menjadi berbahaya.','SIS-1106']]},
{n:'Product Storage & Distribution',s:'Penyimpanan dan distribusi',mk:['NM','MF','KL'],flow:'Produk disimpan, dicampur sesuai spesifikasi, diuji, lalu dikirim lewat truk, kapal, atau pipa.',
say:[
['Kita tiba di zona terakhir. Produk yang lolos uji laboratorium disimpan di tangki masing-masing, lalu dicampur sesuai spesifikasi.','TK-1201'],
['LPG disimpan dalam tangki berbentuk bola. Bentuk bola membagi tegangan secara merata, sehingga cocok untuk menahan tekanan.','TK-1202'],
['Di loading gantry, truk diisi dari bawah atau lewat loading arm. Kabel pembumian wajib terpasang untuk mencegah percikan listrik statis.','LG-1203'],
['Uap yang terdorong keluar saat pengisian ditangkap oleh vapor recovery unit, lalu dikembalikan menjadi produk. Lebih hemat dan lebih bersih.','VR-1205'],
['Itulah perjalanan minyak mentah menjadi produk. Semoga kunjungan ini membuat mata kuliah Anda terasa lebih nyata. Terima kasih, dan sampai jumpa di industri.']]}
];
