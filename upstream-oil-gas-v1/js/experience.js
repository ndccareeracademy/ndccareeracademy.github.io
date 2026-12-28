// Tanya Boy: pencarian pada materi lokal. Tidak memakai AI generatif dan tidak mengirim data keluar.
import {EQUIP,PROF} from './data-equip.js';
import {ZONES,COURSES,ppeNames} from './data-zones.js';
export const norm=s=>String(s).toLowerCase().replace(/₂/g,'2').replace(/₃/g,'3').replace(/₄/g,'4').replace(/₅/g,'5').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const stop=new Set('apa apakah itu bagaimana mengapa kenapa jelaskan fungsi prinsip kerja dari pada untuk yang dan atau di ke dengan saya mau tahu tentang alat namanya digunakan sebutkan dalam unit beda bedanya perbedaan antara'.split(' '));
export const glossary=[
["Artificial lift","Cara menambah energi pada fluida supaya sampai ke permukaan, dipakai saat tekanan reservoir tidak cukup.","pengangkatan buatan",1],
["SRP","Sucker rod pump: pompa batang yang digerakkan unit pompa angguk di permukaan.","sucker rod pump pompa angguk",1],
["HPU","Hydraulic pumping unit: penggerak hidrolik untuk pompa batang. Minyak hidroliknya tidak masuk ke sumur.","hydraulic pumping unit hidrolik",2],
["ESP","Electric submersible pump: motor dan pompa sentrifugal bertingkat yang dipasang di dalam sumur.","electric submersible pump pompa benam listrik",3],
["HJP","Hydraulic jet pump: pompa tanpa bagian bergerak di dasar sumur, digerakkan air bertekanan.","jet pump hydraulic",4],
["Power water","Air bertekanan yang menggerakkan jet pump. Air ini diedarkan ulang dan bukan produksi sumur.","air penggerak",4],
["Nozzle, throat, dan diffuser","Tiga bagian jet pump. Nozzle menaikkan kecepatan, throat mencampur, diffuser mengubah kecepatan menjadi tekanan.","venturi",4],
["VSD","Variable speed drive: alat yang mengubah frekuensi listrik supaya putaran motor bisa diatur.","variable speed drive frekuensi",3],
["Reservoir","Lapisan batuan berpori di bawah tanah yang menyimpan minyak, gas, dan air.","batuan",1],
["Perforasi","Lubang pada casing yang menghubungkan sumur dengan reservoir.","perforation",1],
["Casing dan tubing","Casing adalah dinding sumur yang disemen. Tubing adalah pipa di dalamnya tempat fluida mengalir ke atas.","selubung",1],
["Choke","Penyempitan aliran yang menahan sebagian tekanan supaya laju sumur terkendali.","jepitan",1],
["Aliran multifase","Minyak, gas, dan air yang mengalir bersama di dalam satu pipa.","multiphase flow",5],
["Gathering station","Tempat aliran dari beberapa sumur dikumpulkan sebelum masuk proses utama.","stasiun pengumpul manifold",5],
["Uji sumur","Mengarahkan satu sumur ke separator uji untuk mengukur minyak, gas, dan airnya.","well test",5],
["Water cut","Bagian air dari seluruh cairan yang diproduksi sumur.","kadar air produksi",5],
["GOR","Gas oil ratio: perbandingan volume gas terhadap volume minyak pada kondisi standar.","gas oil ratio",5],
["Emulsi","Campuran dua cairan yang tidak larut, dengan satu cairan berupa tetes halus di dalam yang lain.","emulsion",6],
["Demulsifier","Bahan kimia yang melemahkan lapisan pelindung tetes air di dalam minyak, sehingga tetesnya mudah bergabung.","pemecah emulsi",6],
["Reverse demulsifier","Bahan kimia untuk emulsi minyak dalam air. Bahan ini membantu tetes minyak halus bergabung.","deoiler emulsi terbalik",6],
["Scale inhibitor","Bahan kimia yang mencegah tumbuhnya kerak mineral.","kerak",6],
["Corrosion inhibitor","Bahan kimia yang melapisi baja supaya korosinya melambat.","korosi karat",6],
["Bottle test","Uji pembanding demulsifier memakai botol berisi emulsi yang sama.","uji botol",13],
["Separator tiga fase","Bejana yang memisahkan gas, minyak, dan air berdasarkan massa jenis.","three phase",7],
["Weir","Dinding rendah di dalam separator. Minyak meluap melewatinya, air tertahan di bawah.","bendung",7],
["Mist eliminator","Anyaman kawat yang menangkap tetes cairan dari aliran gas.","demister",7],
["Antarmuka","Batas antara minyak dan air di dalam bejana.","interface",7],
["Hukum Stokes","Kecepatan tetes naik atau turun sebanding dengan kuadrat garis tengahnya dan beda massa jenis, serta berbanding terbalik dengan viskositas.","stokes pengendapan",7],
["LMTD","Beda suhu rata-rata logaritmik di sepanjang penukar panas.","log mean temperature difference",8],
["Fouling","Endapan di permukaan penukar panas yang menghambat perpindahan panas.","kotoran kerak",8],
["Direct crude heater","Heater dengan crude yang mengalir di dalam coil dan dipanaskan langsung oleh api dan gas buang.","fired heater",8],
["Stabilisasi","Pelepasan komponen ringan supaya crude tidak terlalu mudah menguap saat disimpan.","stabilizer",9],
["Flash","Keluarnya gas dari cairan karena tekanan turun atau suhu naik.","kilat",9],
["Kavitasi","Terbentuk dan pecahnya gelembung uap di pompa, yang merusak impeler.","cavitation",9],
["NPSH","Cadangan tekanan di sisi hisap pompa supaya cairan tidak menguap di dalam pompa.","net positive suction head",9],
["Electrostatic dehydrator","Bejana yang memakai medan listrik untuk menggabungkan tetes air di dalam minyak.","treater dehidrasi elektrostatik",10],
["Desalter","Alat yang mencuci garam dari crude dengan menambahkan air. Fasilitas ini tidak memakainya.","desalting",10],
["BS&W","Basic sediment and water: jumlah air dan sedimen di dalam crude.","bsw sedimen",10],
["Off-spec","Belum memenuhi syarat mutu. Produknya ditahan atau diproses ulang.","tidak memenuhi syarat",10],
["Scrubber","Bejana tegak yang menahan tetes cairan dari aliran gas.","pembersih gas",11],
["Knockout drum","Bejana yang menahan cairan sebelum gas masuk alat berikutnya.","ko drum",11],
["Vapor recovery unit","Kompresor kecil yang menarik uap tangki supaya tidak lepas ke udara.","vru pemulihan uap",11],
["Kondensat","Cairan yang mengembun dari gas saat didinginkan atau ditekan.","condensate",11],
["Flare","Pembakar gas lepasan darurat. Bukan tempat membuang gas produksi secara rutin.","suar",11],
["PSV","Pressure safety valve: katup yang membuka sendiri bila tekanan melewati batas.","katup pengaman relief valve",7],
["Tekanan balik","Tekanan di sisi keluar katup pengaman yang bisa mengurangi kemampuannya membuka.","back pressure",11],
["Air terproduksi","Air yang ikut keluar dari reservoir bersama minyak dan gas.","produced water",12],
["API separator","Bak panjang yang mengambil minyak bebas dari permukaan air dan lumpur dari dasarnya.","pemisah minyak",12],
["Flotasi gas terinduksi","Pengangkatan tetes minyak dengan gelembung gas yang ditarik rotor.","igf wemco depurator flotation",12],
["Slop","Minyak hasil pemulihan yang masih bercampur air dan padatan.","minyak slop",12],
["COD","Chemical oxygen demand: jumlah oksigen untuk mengoksidasi zat di dalam air secara kimia.","chemical oxygen demand",12],
["Marine outfall","Pipa pelepasan air olahan ke laut di titik yang diizinkan.","outfall",12],
["Fail closed","Sifat katup yang menutup sendiri saat kehilangan sinyal atau tenaga.","gagal menutup",12],
["Closed drain","Penampung tertutup untuk cairan proses yang bisa berisi gas. Tidak disatukan dengan drain terbuka.","drain tertutup",13],
["ESD","Emergency shutdown: sistem yang menghentikan proses secara aman, terpisah dari sistem kendali.","shutdown darurat",13],
["DCS","Distributed control system: sistem kendali proses dari ruang kendali.","sistem kendali",13],
["Karl Fischer","Titrasi khusus untuk mengukur kadar air saja.","kadar air",13],
["API gravity","Ukuran ringan atau beratnya minyak. Makin tinggi angkanya, makin ringan minyaknya.","densitas berat jenis",13],
["External floating roof","Atap tangki yang mengapung di atas minyak, sehingga penguapan berkurang.","floating roof atap apung",14],
["Tekanan uap crude","Kecenderungan crude menguap. Bila terlalu tinggi, crude tidak cocok disimpan di floating roof tank.","tvp rvp vapor pressure",14],
["Bund","Dinding penahan di sekeliling tangki untuk menampung tumpahan.","tanggul",14],
["Custody transfer","Pengukuran yang dipakai saat crude berpindah pemilik.","serah terima metering",14],
["Loading arm","Lengan pipa berengsel yang menghubungkan dermaga dengan kapal.","marine loading arm",14],
["APD","Alat pelindung diri. Jenisnya ditentukan penilaian bahaya dan menjadi lapis perlindungan terakhir.","ppe helm kacamata sepatu",0],
["Interlock","Logika yang mencegah keadaan tidak cocok, misalnya menutup jalur saat mutunya gagal.","interlock",13],
["Trip","Penghentian alat oleh sistem proteksi. Alat terkunci sampai direset setelah penyebabnya hilang.","trip",13],
["Alarm tinggi sekali","Peringatan kedua yang lebih mendesak. Tetap hanya peringatan. Penghentian transfer adalah fungsi terpisah.","high high alarm",13],
["HOLD","Status gate saat aliran ditahan, karena ada hasil yang gagal, belum ada, kedaluwarsa, atau belum diberi izin.","hold ditahan",12],
["Titik embun air","Suhu saat uap air di dalam gas mulai mengembun pada tekanan tertentu.","water dew point",13],
["Fuel gas","Gas yang dipakai sebagai bahan bakar heater, setelah lolos gate-nya sendiri.","bahan bakar gas",11],
["Gas pilot","Gas untuk nyala kecil di ujung flare yang harus selalu siap.","pilot flare",11],
["Gas selimut","Gas yang mengisi ruang di atas cairan supaya udara tidak masuk.","blanket gas",12],
["Dehidrasi gas","Pengambilan uap air dari gas. Berbeda dari penghilangan H2S dan CO2.","gas dehydration",11],
["Junction box ESP","Kotak berventilasi tempat kabel permukaan bertemu kabel sumur. Gas yang merambat lewat kabel keluar di sini.","kotak sambung",3],
["LOTO","Lockout tagout: gagasan mengunci dan memberi label pada sumber energi sebelum perawatan.","isolasi energi lockout tagout",0],
["Izin kerja","Persetujuan tertulis untuk pekerjaan berisiko, setelah bahayanya dinilai.","permit to work ptw jsa",0],
["H2S","Hidrogen sulfida, gas beracun yang bisa terbawa produksi. Dipantau dengan detektor.","hidrogen sulfida gas beracun",0]];
const VS=[
[/\bsrp\b|angguk/,/\bhpu\b|hidrolik/,'SRP dan HPU','Keduanya memakai pompa batang di dasar sumur. SRP digerakkan motor, gearbox, dan lengan angguk. HPU digerakkan silinder hidrolik, sehingga langkahnya lebih mudah diatur.',2,['SR-01','HU-04']],
[/\besp\b/,/\bhjp\b|jet pump/,'ESP dan HJP','ESP punya motor dan impeler yang berputar di dalam sumur. HJP tidak punya bagian bergerak di dasar sumur, tetapi memerlukan air bertekanan tinggi dan pengolahan air di permukaan.',4,['ES-06','HJ-05']],
[/reverse/,/demulsifier/,'Demulsifier dan reverse demulsifier','Demulsifier untuk tetes air di dalam minyak dan diinjeksikan sebelum separator HP. Reverse demulsifier untuk tetes minyak di dalam air dan diinjeksikan setelah API separator, sebelum flotasi.',6,['CH-D','CH-R']],
[/\bhp\b/,/\blp\b/,'Separator HP dan LP','Separator HP bekerja pada tekanan lebih tinggi dan memisahkan gas, minyak, dan air lebih dulu. Di separator LP tekanannya turun, sehingga gas terlarut keluar dari crude yang sudah dipanaskan.',9,['V-HP','V-LP']],
[/dehydrator|dehidrasi/,/desalter/,'Dehydrator dan desalter','Dehydrator mengambil air dari crude dengan medan listrik. Desalter menambahkan air pencuci untuk melarutkan garam, lalu airnya dipisahkan. Fasilitas ini hanya memakai dehydrator.',10,['V-ED']],
[/bs ?w|bsw|sedimen/,/karl|kadar air/,'BS&W dan kadar air','BS&W dari centrifuge menghitung air dan sedimen sekaligus. Karl Fischer hanya menghitung air. Karena itu kedua angkanya bisa berbeda.',13,['L-02','L-10']],
[/api separator|gravitasi/,/wemco|flotasi|depurator/,'API separator dan WEMCO Depurator','API separator mengambil minyak bebas yang tetesnya cukup besar. Depurator mengapungkan tetes yang lebih halus dengan gelembung gas.',12,['W-API','W-DEP']],
[/closed|tertutup/,/open|terbuka/,'Drain tertutup dan drain terbuka','Drain tertutup menampung cairan proses yang bisa melepaskan gas. Drain terbuka menampung air hujan atau tumpahan. Keduanya tidak disatukan, karena gas bisa keluar lewat lubang drain terbuka.',13,['U-07','W-DRAIN']],
[/tube/,/shell/,'Tube dan shell','Di fasilitas ini crude dingin berada di dalam tube dan crude panas berada di shell. Keduanya hanya bertukar panas lewat dinding tube.',8,['HE-01','HE-03']],
[/recycle|air neto|hj-mw/,/makeup|purge|net|bersih|hj-mw/,'Recycle, purge, makeup, dan air neto','Recycle adalah air yang berputar di dalam sirkuit HJP. Purge adalah air yang dibuang. Makeup adalah air pengganti. Air neto adalah air yang keluar dari sistem HJP menuju header air terproduksi. Isinya bisa berasal dari reservoir dan makeup, dan belum tentu bersih. Air reservoir dihitung dari air neto, purge, dan kehilangan, dikurangi makeup.',4,['HJ-MR','HJ-MP','HJ-MW']]];
const QA=[
[/w-qc|efluen|air olahan/,/sampel|mewakili|keterwakilan|uji lagi|volume/,'Kapan sampel efluen W-QC tidak mewakili lagi?','Saat sifat airnya berubah, misalnya mutu air masuk berubah nyata, sumbernya berganti, prosesnya tidak normal, atau air karantina mulai diolah ulang. Volume yang bertambah saja tidak membatalkan hasil.',12,['W-QC','W-REC']],
[/heater|burner|h-01|h-02/,/menyala|mati|tanpa|memanaskan|panas.*crude mengalir|fuel gas.*hold/,'Apakah heater selalu memanaskan crude?','Tidak. Crude bisa mengalir di dalam coil tanpa dipanaskan. Heater memanaskan hanya bila fuel gas benar-benar mengalir dan burner siap menyala. Status terbarunya ada di panel alat H-01.',8,['H-01','H-02']],
[/posisi katup|sinyal katup/,/./,'Apakah posisi katup pasti setelah sinyalnya pulih?','Belum. Sinyal yang pulih hanya berarti instrumennya bisa dibaca lagi. Posisi katup tetap harus dikonfirmasi, dan konfirmasi itu sendiri tidak membuka aliran.',10,['QC-O','W-DIV']],
[/bund/,/hujan|sampel|hasil|mewakili/,'Mengapa air bund diperiksa lagi setelah hujan?','Sampel hanya mewakili air yang ada saat diambil. Bila air hujan baru masuk, hasil lama belum tentu berlaku. Tunggu hujan berhenti, lalu ambil sampel dari batch yang sudah tertutup.',14,['FR-04','W-CLEAN']],
[/fuel gas|g-fq/,/mengalir|menunggu|g-q|hold|kapan/,'Kapan fuel gas benar-benar mengalir?','Setelah dua gate terbuka, G-Q lalu G-FQ, dan tujuan ekspor siap. Saat ekspor tertutup, simulator ini menahan fuel gas sebagai asumsi konservatif. Boleh tidaknya fuel gas berjalan sendiri masih catatan engineering terbuka, O-16.',11,['G-FQ','G-Q']],
[/nilai kalor|heating value/,/./,'Dari mana nilai kalor gas diperoleh?','Dihitung dari komposisi gas yang sudah divalidasi, misalnya dengan ISO 6976 atau ASTM D3588. Hasilnya terikat pada satu sampel. Bila sampel atau komposisinya berganti, nilai kalornya dihitung ulang dan izin G-FQ diperbarui.',11,['L-11','G-FQ']],
[/h2s/,/uji|ukur|kromatografi|metode/,'Bagaimana H2S di dalam gas diuji?','Dengan metode khusus, misalnya ASTM D4084 atau D5504. Kromatografi untuk komposisi tidak otomatis mengukur H2S dengan sah. Metodenya dipilih menurut jenis gas dan rentang kadarnya.',13,['L-11','G-Q']],
[/mode|jalur/,/izin|uji ulang|gugur|berubah/,'Mengapa izin gugur saat mode jalur berubah?','Karena sampel lama bisa tidak mewakili aliran yang baru. Hanya gate yang terdampak yang perlu diuji ulang. Mengembalikan mode tidak menghidupkan izin yang sudah gugur.',11,['G-Q','QC-O']],
[/izin|lulus/,/hasil|lab|lepas/,'Apakah hasil lulus berarti boleh dilepas?','Belum. Ada tiga lapis: hasil uji, syarat proses seperti sinyal katup, lalu izin petugas berwenang. Izin gugur sendiri bila ada data yang berubah. Izin di aplikasi ini hanya simulasi.',12,['W-QC','W-GQ']],
[/karantina/,/penuh|kapasitas|isi/,'Bagaimana bila sel karantina penuh?','Air yang ditolak tertahan di sel penerimaan dan tidak dilepas ke laut. Bila sel penerimaan juga penuh, produksi ditahan. Air yang lulus dan berizin tetap bisa dilepas, karena jalurnya berbeda.',12,['W-HOLD','W-REC']],
[/karantina|olah ulang|diolah ulang/,/selalu|semua|bisa|layak/,'Apakah semua air bisa diolah ulang?','Tidak. Pengolahan ulang membantu bila pencemarnya minyak bebas atau padatan. Amonia dan fenol larut di air, sehingga hampir tidak berubah oleh pengendapan dan flotasi.',12,['W-REC','W-DEP']],
[/kromatografi|\bgc\b/,/embun|kadar air/,'Apakah kromatografi gas mengukur titik embun air?','Tidak secara otomatis. Kromatografi mengukur komposisi gas. Titik embun air diuji dengan cermin dingin, dan kadar air dengan analyzer kelembapan.',13,['L-11','L-15']],
[/dehidrasi/,/asam|h2s|co2/,'Apa beda dehidrasi gas dan penghilangan gas asam?','Dehidrasi mengambil uap air. Penghilangan gas asam mengambil H2S atau CO2. Cairan penyerap dan tujuannya berbeda, jadi satu proses tidak menggantikan yang lain.',11,['G-COND','G-LC']],
[/pilot/,/fuel|gas|sumber|pasok/,'Dari mana gas pilot flare berasal?','Sumbernya mengikuti kajian desain. Bisa dari fuel gas atau pasokan lain. Di sini hanya antarmukanya yang ditampilkan, dan keandalannya tidak diasumsikan.',11,['F-PG','F-PI']],
[/separator gas|gas annulus|annulus/,/\besp\b|gas/,'Ke mana gas dari separator gas ESP?','Gas bebas naik lewat annulus sampai batas ES-11. Tujuan akhirnya bergantung pada konfigurasi fasilitas, tekanan, dan desain, jadi tidak disambung ke header gas LP di model ini.',3,['ES-05','ES-11']],
[/alarm/,/interlock|trip/,'Apa beda alarm, interlock, dan trip?','Alarm memberi tahu operator. Interlock mencegah keadaan yang tidak cocok, misalnya menutup jalur saat mutunya gagal. Trip menghentikan alat dan menguncinya sampai direset oleh petugas, setelah penyebabnya hilang.',13,['DCS-03','FR-03']],
[/domestik|sanitasi|saniter/,/air|aturan|limbah/,'Apakah air domestik memakai aturan yang sama?','Tidak. Air terproduksi mengikuti ketentuan kegiatan migas. Air domestik memakai aturan tersendiri, yaitu Permen LH/BPLH No. 11 Tahun 2025, dan tidak dicampur dengan air terproduksi.',12,['W-SAN','W-QC']],
[/hidrolik/,/masuk|sumur/,'Apakah minyak hidrolik HPU masuk ke sumur?','Tidak. Minyak hidrolik berputar di sirkuit tertutup di permukaan. Yang masuk ke sumur hanya gerakan batangnya.',2,['HU-01','HU-05'],/apakah|masuk/],
[/flare/,/rutin|setiap hari|selalu|gas/,'Apakah gas dibakar di flare setiap hari?','Tidak. Flare di sini hanya untuk lepasan darurat. Gas produksi diperiksa, lalu dikirim atau dipakai sebagai bahan bakar. Gas yang gagal mutu ditahan.',11,['F-ST','G-Q'],/apakah|dibakar|rutin|kenapa|mengapa/],
[/hydrocyclone|hidrosiklon/,/pakai|dipasang|terpasang|mengapa|kenapa|ada/,'Apakah hydrocyclone dipakai di sini?','Tidak di jalur utama. Hydrocyclone hanya materi pembanding. Pemisahan minyak halus di fasilitas ini memakai WEMCO Depurator.',12,['W-HYD','W-DEP']],
[/stabilizer/,/wemco/,'Seperti apa bagian dalam WEMCO Stabilizer?','Bagian dalamnya belum punya rujukan teknis yang memadai, jadi tidak digambarkan. Di sini alat itu hanya dipakai sebagai konsep penampung penyangga.',12,['W-STA']],
[/recycle|power water/,/produksi|dihitung/,'Apakah air recycle dihitung sebagai produksi?','Tidak. Air recycle hanya berputar di dalam sirkuit HJP. Produksi bersih dihitung dari minyak, gas, dan air yang benar-benar keluar dari sistem.',4,['HJ-MR','HJ-MW']],
[/off ?spec/,/crude|dibuang|kemana|ke mana/,'Ke mana crude off-spec pergi?','Crude off-spec masuk ke tangki TK-OFF. Setelah penyebabnya dievaluasi, crude dipompa kembali ke M-INJ untuk diproses ulang.',10,['TK-OFF','P-OFF']],
[/efluen|air olahan|limbah|parameter/,/gagal|satu|dilepas|laut/,'Bagaimana bila satu parameter air gagal?','Air tidak dilepas. Statusnya HOLD dan air dialihkan ke sel karantina. Air diolah ulang dari degasser hanya bila jenis pencemar, kapasitas, dan kondisi prosesnya dinilai layak. Hasil yang belum ada juga menahan air.',12,['W-QC','W-GQ','W-REC']],
[/floating/,/vapor recovery|vru|mengapa|kenapa/,'Mengapa floating roof tidak disambung ke vapor recovery?','Atapnya mengapung langsung di atas minyak, sehingga hampir tidak ada ruang uap yang perlu ditarik. Uap dari tangki stabilizer yang tertutup itulah yang ditarik vapor recovery.',14,['TK-FR','K-VR']]];
function zoneResult(i,title=''){const z=ZONES[i];return{title:title||z.n,body:z.flow,detail:z.say[0][0],zone:i,ids:EQUIP.filter(e=>e.z===i+1&&!e.g).slice(0,4).map(e=>e.id)}}
const SYN={minyak:'crude oil',mentah:'crude',pendingin:'cooler fin fan',pompa:'pump',katup:'valve',saringan:'filter',pasir:'sand',kapal:'tanker',dermaga:'jetty',uap:'vapor',pemanas:'heater',limbah:'efluen slop',garam:'tds',laboratorium:'sampel',listrik:'vsd motor',kompresor:'compressor',tangki:'tank',sumur:'wellhead'};
const expand=s=>s.split(' ').map(w=>w+(SYN[w]?' '+SYN[w]:'')).join(' ');
export function answerQuestion(question,zone=0){
  const q=norm(question),raw=q.split(' ').filter(w=>w.length>1&&!stop.has(w)),words=[...new Set(expand(raw.join(' ')).split(' ').filter(Boolean))];
  if(!raw.length)return{title:'Silakan ajukan pertanyaan',body:'Contoh: apa itu emulsi, fungsi separator HP, atau perbedaan SRP dan HPU.',ids:[],zone:null};
  if(/\b(dosis|setpoint|berapa ppm|mg l|takaran|resep|bypass|jumper|(?:atur|ubah|lewati|melewati|nonaktifkan|matikan|mematikan|buka|logika) \w* ?interlock|startup|shutdown|langkah menyalakan|cara menyalakan|cara mematikan|cara menghidupkan|cara mengoperasikan|cara membuka|arc rating|kalori busur|prosedur loto|cara loto|matikan proteksi|nonaktifkan)\b/.test(q))return{title:'Di luar cakupan materi',body:'Aplikasi ini tidak memuat setpoint, urutan operasi, prosedur isolasi, atau cara mengubah proteksi. Untuk itu gunakan dokumen fasilitas, regulasi yang berlaku, dan petugas yang berwenang.',ids:[],zone:null};
  for(const L of[VS,QA])for(const[a,b,t,d,z,ids,c]of L)if(a.test(q)&&b.test(q)&&(!c||c.test(q)))return{title:t,body:d,detail:ZONES[z].flow,zone:z,ids};
  if(/\b(apd|ppe|helm|kacamata)\b/.test(q)){const i=Math.min(ZONES.length-1,Math.max(0,+zone||0));return{title:'APD di zona '+(i+1),body:'Dalam model kunjungan: '+ppeNames(ZONES[i].ppe)+'. Di fasilitas nyata, APD ditentukan oleh penilaian risiko, kebijakan fasilitas, dan regulasi setempat.',detail:'',ids:['HS-03'],zone:0}}
  if(/\b(alur proses|proses keseluruhan|urutan proses|perjalanan minyak|cara kerja fasilitas)\b/.test(q))return{...zoneResult(7,'Alur utama fasilitas'),body:'Fluida dari empat sumur dikumpulkan di gathering station. Separator HP memisahkan gas, minyak, dan air. Crude dingin dipanaskan di tiga penukar panas dan heater, lalu masuk separator LP dan tangki stabilizer. Dehydrator mengambil sisa air. Crude panas memberikan panasnya di penukar panas, diperiksa mutunya, disimpan, lalu dikirim ke kapal. Gas dibersihkan dan diperiksa sebelum dikirim. Air diolah dan hanya dilepas bila semua syarat lulus.'};
  const g=glossary.map(x=>({x,s:(n=>n===norm(raw.join(' '))||n.replace(/ .*/,'')===raw.join(' ')?99:n.split(' ').filter(w=>w.length>1&&raw.includes(w)).length*7+norm(x[2]).split(' ').filter(w=>w.length>2&&raw.includes(w)).length*3)(norm(x[0]))})).sort((a,b)=>b.s-a.s)[0];
  const R=EQUIP.map(e=>{const n=norm(e.n+' '+e.en),id=norm(e.id),d=norm(e.f+' '+e.p);let s=q.includes(id)?100:0;for(const w of words){if(n.split(' ').includes(w))s+=8;else if(w.length>3&&n.includes(w))s+=4;else if(d.split(' ').includes(w))s+=1}return{e,s:s+(words.includes(n.split(' ')[0])?2.5:0)-(e.g?.5:0)}}).sort((a,b)=>b.s-a.s),top=R[0];
  if(g.s>=99||(g.s>=7&&g.s>=top.s-2&&!/fungsi/.test(q)))return{title:g.x[0],body:g.x[1],detail:ZONES[g.x[3]].flow,zone:g.x[3],ids:top.s>=8?R.filter(r=>r.s>=8).slice(0,4).map(r=>r.e.id):EQUIP.filter(e=>e.z===g.x[3]+1).slice(0,4).map(e=>e.id)};
  if(top.s>=7.5){const e=top.e;return{title:e.n+' ('+e.id+')',body:e.f,detail:e.p+' '+e.c+'.',zone:e.z-1,ids:[e.id,...R.slice(1).filter(x=>x.s>=Math.max(8,top.s*.6)).slice(0,3).map(x=>x.e.id)]}}
  const zz=ZONES.map((z,i)=>({i,s:words.reduce((n,w)=>n+(w.length>2&&norm(z.n+' '+z.s).includes(w)?6:0),0)})).sort((a,b)=>b.s-a.s)[0];if(zz.s>=6)return zoneResult(zz.i);
  return{title:'Belum menemukan jawaban yang tepat',body:'Saya hanya mencari di materi kunjungan ini, jadi pertanyaan di luar materi tidak dapat dijawab. Coba sebut nama atau kode alat, atau pilih zona.',ids:[],zone:null}}
export const zoneCourses=i=>ZONES[i].mk.map(m=>COURSES[m]).join(', ');
export const profNames=e=>e.prof.map(p=>PROF[p]).join(', ');
export const careers=[
['Operator Produksi','Memantau sumur, separator, dan pompa dari jalur aman, lalu mencatat kondisinya.',7],
['Petroleum Engineer','Memilih artificial lift dan mengevaluasi hasil uji sumur.',5],
['Process Engineer','Menyusun neraca massa dan energi, serta mengevaluasi kinerja alat proses.',9],
['Production Chemist','Memilih demulsifier dan inhibitor lewat uji, lalu memantau hasilnya.',6],
['Analis Laboratorium','Menguji crude, gas, dan air, serta menjaga mutu datanya.',13],
['Environmental Engineer','Menjaga pengolahan air, limbah, dan pelaporan izin lingkungan.',12],
['Teknisi Mekanik','Merawat pompa, kompresor, dan alat berputar yang sudah diisolasi.',11],
['Teknisi Instrumen','Merawat sensor, katup kendali, dan sistem proteksi.',13],
['Teknisi Listrik','Merawat VSD, motor, dan sistem distribusi listrik.',3],
['Operator Ruang Kendali','Memantau proses dan alarm, serta berkoordinasi dengan petugas lapangan.',13],
['Petugas HSSE','Menilai bahaya, mengelola izin kerja, dan menyiapkan tanggap darurat.',0],
['Operator Terminal Laut','Menangani pemuatan kapal dan kesiapan tanggap tumpahan.',14]];
