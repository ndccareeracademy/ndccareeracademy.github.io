(()=>{'use strict';
const $=id=>document.getElementById(id),text=(id,v)=>{$(id).textContent=v};
const labels={industry:'Industry & Engineering',environment:'Environment & Sustainability',human:'Human Development',career:'Career & Education'};
const kinds={news:'Wawasan terkini',learning:'Materi edukasi',opportunity:'Peluang'};
const q=new URLSearchParams(location.search),category=q.get('kategori'),requested=q.get('edisi');
const date=s=>new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Makassar'}).format(new Date(s+'T12:00:00+08:00'));
const times=s=>new Intl.DateTimeFormat('id-ID',{dateStyle:'long',timeStyle:'short',timeZone:'Asia/Makassar'}).format(new Date(s))+' WITA';
function element(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function safeLink(e,url){try{const u=new URL(url);if(u.protocol!=='https:'||u.username||u.password)throw Error();e.href=u.href;return true}catch{e.removeAttribute('href');return false}}
const pilot={
 industry:{title:'Melihat efisiensi dari sudut pandang mahasiswa',paras:[
 'Perkembangan ini dapat menjadi contoh bagaimana sebuah masalah industri diterjemahkan menjadi pertanyaan riset. Apa saja tahapan produksi yang mengonsumsi energi dan material, di mana limbah timbul, dan bagaimana proses kerja dapat dirancang agar lebih efisien? Pertanyaan seperti ini membantu menghubungkan konsep kuliah dengan kebutuhan industri tanpa mengasumsikan hasil penelitian yang belum diumumkan.',
 'Dalam konteks teknik, efisiensi bukan berarti sekadar mempercepat pekerjaan. Mahasiswa dapat membandingkan penggunaan sumber daya, mutu hasil, waktu pengerjaan serta keselamatan sebagai tujuan yang saling terkait. Perbaikan pada satu indikator belum tentu menghasilkan manfaat keseluruhan apabila indikator lain terabaikan.',
 'Sebagai latihan belajar, buat peta sederhana yang memuat bahan baku, energi dan aktivitas utama suatu proses manufaktur. Identifikasi potensi kehilangan material dan titik yang memerlukan pengukuran. Kemudian tentukan indikator kinerja yang dapat dipakai untuk menilai usulan perbaikan. Gunakan contoh hipotetis, bukan angka produksi atau penghematan aktual dari proyek riset tersebut.',
 'Perspektif ini juga berguna untuk persiapan karier. Seorang calon engineer dapat belajar menjelaskan bagaimana data awal diperoleh, mengapa satu solusi dipilih, serta bagaimana keberhasilannya akan diukur. Sebelum membuat kesimpulan, periksa publikasi penelitian atau laporan resmi berikutnya. Pengumuman kerja sama sendiri bukan bukti bahwa target efisiensi telah tercapai.'
 ]},
 environment:{title:'Menghubungkan proses dengan kualitas air',paras:[
 'Bagi mahasiswa, memahami pengolahan air limbah dimulai dari mengenali sifat pencemarnya. Air limbah dapat memiliki material kasar, padatan yang dapat mengendap, bahan organik, serta komponen lain. Setiap jenis pencemar memerlukan pendekatan yang sesuai. Rangkaian pengolahan tidak dapat dipilih hanya berdasarkan nama unit atau kemiripan fasilitas.',
 'Bayangkan sebuah diagram alir sederhana: air masuk, proses pemisahan, pengolahan lanjutan dan air keluar. Di setiap bagian, tanyakan apa yang dipisahkan, apa yang berubah, serta residu apa yang perlu dikelola. Diagram ini membantu membedakan fungsi proses fisik, kimia, dan biologis dalam pembelajaran teknik lingkungan dan teknik kimia.',
 'Latihan mandiri yang bermanfaat adalah membuat tabel berisi parameter kualitas air, tujuan pengolahan, serta jenis proses yang perlu dipelajari. Bedakan antara pengolahan untuk mengurangi padatan dan pengolahan untuk mengurangi bahan organik. Gunakan data latihan, bukan klaim bahwa satu susunan alat cocok untuk seluruh jenis limbah.',
 'Di dunia kerja, seorang engineer atau analis perlu membiasakan diri membaca data, mengenali keterbatasan pengukuran, dan mendiskusikan solusi dengan tim lain. Pembahasan ini merupakan pengantar konsep, bukan prosedur pengoperasian instalasi atau penetapan baku mutu. Desain nyata memerlukan karakterisasi, evaluasi profesional, serta persyaratan lingkungan yang berlaku.'
 ]},
 human:{title:'Melatih komunikasi sebelum memasuki dunia kerja',paras:[
 'Kerja kelompok di perkuliahan merupakan kesempatan untuk melatih kebiasaan profesional. Komunikasi yang baik tidak hanya berarti menyampaikan banyak informasi. Tujuannya agar anggota tim memahami persoalan yang sama, mengetahui tanggung jawab masing-masing, dan memiliki cara yang disepakati untuk menyelesaikan pekerjaan.',
 'Mulailah dengan merumuskan tujuan bersama. Dalam pertemuan singkat, tanyakan pekerjaan apa yang harus selesai, siapa yang bertanggung jawab, kapan hasil diperlukan, dan apa yang menjadi kendala. Setelah pertemuan, buat ringkasan singkat yang dapat diperiksa semua anggota. Cara ini membantu tim membedakan asumsi dari kesepakatan.',
 'Ketika muncul perbedaan pendapat, dengarkan penjelasan anggota lain terlebih dahulu. Tanyakan alasan, data atau pengalaman yang mendasari usulannya. Berikan umpan balik pada pekerjaan dan proses, bukan menyerang pribadi. Jika belum ada keputusan, catat pilihan yang tersedia dan langkah untuk memperoleh informasi tambahan.',
 'Mahasiswa dapat membuat latihan sederhana selama satu pekan. Pilih satu proyek, susun pembagian peran, dokumentasikan perkembangan, lalu evaluasi hasil bersama. Catat contoh ketika komunikasi membantu mengurangi kesalahpahaman dan contoh ketika cara penyampaian masih perlu diperbaiki. Refleksi tersebut dapat menjadi bahan persiapan wawancara kerja yang jujur, berdasarkan pengalaman sendiri. Tidak perlu mengklaim capaian yang tidak pernah terjadi.'
 ]},
 career:{title:'Mempersiapkan aplikasi secara sistematis',paras:[
 'Bagi mahasiswa yang tertarik melanjutkan studi di luar negeri, pengumuman resmi merupakan titik awal, bukan akhir proses persiapan. Baca ketentuan program yang sesuai dengan jenjang studi dan pastikan informasi yang dipakai berasal dari penyelenggara. Program, persyaratan, jalur nominasi, dan jadwal seleksi dapat memiliki ketentuan berbeda.',
 'Susun daftar pemeriksaan pribadi berisi dokumen yang perlu dikumpulkan, persyaratan akademik, informasi bahasa, serta jadwal penyelesaian. Tandai hal yang belum diketahui dan rujuk langsung pada pengumuman resmi. Hindari menggunakan daftar pengalaman pelamar lain sebagai pengganti persyaratan yang berlaku untuk program yang sedang dipilih.',
 'Saat menyiapkan dokumen, luangkan waktu untuk menjelaskan tujuan studi secara spesifik. Pertimbangkan hubungan bidang studi dengan minat akademik dan rencana kontribusi setelah menyelesaikan pendidikan. Mintalah umpan balik dari pihak yang memahami perjalanan akademik Anda. Pastikan narasi tetap berdasarkan pengalaman sebenarnya.',
 'Tenggat yang tercantum pada artikel ini adalah informasi dari edisi awal. Periksa ulang waktu penutupan, zona waktu, dan status aplikasi pada situs resmi sebelum mengirimkan dokumen. Jangan menunggu hingga menit terakhir. Apabila terdapat perubahan atau persyaratan yang belum jelas, gunakan kanal komunikasi resmi penyelenggara. Pengajuan tidak menjamin keberhasilan seleksi.'
 ]}
};
const general={
 industry:['Hubungkan berita dengan konsep proses, peralatan, kualitas, efisiensi atau keselamatan yang relevan. Identifikasi fakta dari sumber dan bedakan dengan rencana atau target yang belum terbukti.','Sebagai latihan, susun pertanyaan tentang data apa yang diperlukan untuk menilai teknologi atau keputusan yang dibahas. Periksa referensi sebelum menarik kesimpulan.'],
 environment:['Identifikasi aspek lingkungan yang dijelaskan sumber, tujuan pengelolaannya, dan parameter yang perlu dipahami. Kaitkan dengan konsep kuliah tanpa mengasumsikan bahwa satu teknologi selalu cocok untuk semua kondisi.','Buat catatan singkat tentang pertanyaan lanjutan yang ingin dipelajari. Untuk penerapan nyata, periksa sumber resmi dan persyaratan terkait.'],
 human:['Pilih satu kompetensi yang relevan dengan topik ini dan kaitkan dengan tugas kelompok, organisasi atau pengalaman kerja yang pernah Anda jalani.','Buat rencana latihan sederhana dan evaluasi perkembangan menggunakan contoh pengalaman nyata, bukan klaim yang belum terbukti.'],
 career:['Periksa persyaratan, kualifikasi, jadwal dan kanal komunikasi melalui sumber resmi. Buat daftar hal yang perlu disiapkan berdasarkan kondisi pribadi.','Untuk kesempatan dengan tenggat, pastikan status pendaftaran masih aktif. Peluang dan persiapan tidak menjamin hasil seleksi.']
};
async function load(){
 try{
 const r=await fetch('./ndc-weekly-content.json',{cache:'no-store'});if(!r.ok)throw Error();const data=await r.json();if(data.schemaVersion!==3||!Array.isArray(data.editions))throw Error();
 const e=requested?data.editions.find(x=>x.date===requested):data.editions[0];const c=e?.cards?.find(x=>x.category===category);if(!c||!labels[c.category]){text('nia-status','Artikel tidak ditemukan. Kembali ke Media Center untuk memilih edisi yang tersedia.');return}
 const key=e.date+'-'+c.category,back='./index.html?edisi='+encodeURIComponent(e.date)+'#ndc-daily-intelligence';
 for(const id of ['nia-back','nia-top-back','nia-bottom-back'])$(id).href=back;
 document.title=c.title+' | NDC Intelligence Media Center';text('nia-category',labels[c.category]);text('nia-kind',kinds[c.type]+' · '+c.tag);text('nia-title',c.title);text('nia-summary',c.summary);text('nia-edition','Edisi '+date(e.date));text('nia-source-date',c.sourceDate?'Sumber terbit '+date(c.sourceDate):'Materi berdasarkan referensi');
 $('nia-photo').dataset.category=c.category;$('nia-photo').setAttribute('aria-label','Ilustrasi kategori '+labels[c.category]);
 $('nia-context').append(element('p','',c.more));
 const insight=e.date===data.trial?.pilot?pilot[c.category]:{title:'Wawasan untuk mahasiswa',paras:general[c.category]};
 $('nia-insight').append(element('h2','',insight.title),...insight.paras.map(p=>element('p','',p)));
 text('nia-source',c.sourceName);safeLink($('nia-source'),c.sourceUrl);text('nia-source-detail',c.sourceDate?'Tanggal publikasi: '+date(c.sourceDate):'Referensi edukasi');
 if(c.type==='opportunity'&&c.deadline){$('nia-opportunity').hidden=false;const active=Date.parse(c.deadline)>Date.now();text('nia-deadline',(active?'Batas pendaftaran: ':'Pendaftaran telah berakhir: ')+times(c.deadline));if(active&&safeLink($('nia-apply'),c.applicationUrl))$('nia-apply').hidden=false}
 for(const other of e.cards.filter(x=>x.category!==c.category)){const a=element('a');a.href='./intelligence-article.html?edisi='+encodeURIComponent(e.date)+'&kategori='+encodeURIComponent(other.category);const pic=element('span','nmc-photo');pic.dataset.category=other.category;pic.setAttribute('aria-hidden','true');const desc=element('span');desc.append(element('small','',labels[other.category]),element('span','',other.title));a.append(pic,desc);$('nia-related').append(a)}
 let read=new Set();try{const v=JSON.parse(localStorage.getItem('ndc.weekly.read.v3')||'[]');if(Array.isArray(v))read=new Set(v)}catch{}
 function sync(){const yes=read.has(key);$('nia-read').setAttribute('aria-pressed',String(yes));text('nia-read',yes?'✓ Sudah dibaca':'Tandai dibaca')}
 $('nia-read').addEventListener('click',()=>{read.has(key)?read.delete(key):read.add(key);try{localStorage.setItem('ndc.weekly.read.v3',JSON.stringify([...read]))}catch{}sync()});sync();$('nia-status').hidden=true;$('nia-content').hidden=false;
 }catch{ text('nia-status','Artikel belum dapat dimuat. Silakan muat ulang atau kembali ke Media Center.')}
}
load();
})();
