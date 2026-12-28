// Satu mesin untuk gate mutu, pemeriksaan kecocokan, mode jalur, dan status aktif tiap aliran.
// Dipakai bersama oleh dunia 3D, diagram alir, panel alat, dan pusat belajar, supaya tidak ada dua logika yang berbeda.
// Prinsip gagal-aman: hanya nilai yang persis benar yang diterima. Nilai lain apa pun berarti HOLD.
// Seluruh izin di sini adalah bagian dari simulasi edukasi, bukan izin operasi.
export const PASS='PASS',FAIL='FAIL',UNKNOWN='UNKNOWN',STALE='STALE';
export const NILAI=[[PASS,'Lulus'],[FAIL,'Gagal'],[UNKNOWN,'Belum ada'],[STALE,'Kedaluwarsa'],['INVALID','Tidak valid']];
const D=(kelas,n,tag,prm,syarat,lepas,tolak,tujuan,ket,x={})=>({kelas,n,tag,prm,syarat,lepas,tolak,tujuan,ket,...x});
const IZ='Petugas berwenang menyetujui (simulasi)';
// kelas 'gate' = gate mutu pelepasan, kelas 'cek' = pemeriksaan kecocokan sebelum aliran internal.
// alih true: aliran dialihkan pada setiap HOLD. alih false: jalur tolak hanya hidup bila ada hasil GAGAL yang pasti.
export const GATES={
crude:D('gate','Gate mutu crude','QC-O',[['bsw','BS&W'],['suhu','Suhu'],['vp','Tekanan uap']],[['sinyal','Sinyal katup alih normal'],['sampel','Sampel mewakili dan identitasnya cocok']],['S064','S065'],['S073'],'tangki floating roof','Crude dialihkan ke TK-OFF hanya bila posisi katup alih terkonfirmasi dan TK-OFF bisa menerima. Bila tidak, crude ditahan dan produksi dibatasi.',{alih:true,lab:'TK-OFF'}),
gas:D('gate','Gate mutu gas ekspor','G-Q',[['komp','Komposisi'],['air','Kadar air'],['h2s','H2S'],['tek','Tekanan']],[['sinyal','Sinyal katup normal'],['sampel','Sampel mewakili dan identitasnya cocok'],['tujuan','Tujuan ekspor siap menerima']],['S104','S105'],[],'batas ekspor gas','Gas mengisi header untuk sementara. Setelah header penuh, produksi ditahan. Tidak ada pembuangan otomatis ke flare atau udara.'),
lp:D('gate','Gate mutu gas LP','G-LQ',[['komp','Komposisi'],['air','Kadar air'],['tek','Tekanan']],[['sinyal','Sinyal katup normal'],['sampel','Sampel mewakili dan identitasnya cocok'],['tujuan','Tujuan bertekanan rendah siap']],['S098'],[],'batas tujuan gas LP','Gas LP ditahan sementara. Tujuannya tetap batas desain.'),
fuel:D('gate','Gate kelayakan fuel gas','G-FQ',[['kalor','Nilai kalor'],['cair','Bebas cairan'],['tek','Tekanan']],[['sinyal','Sinyal katup normal'],['sampel','Sampel mewakili dan identitasnya cocok'],['bms','Sistem manajemen burner siap']],['S109','S110'],[],'burner heater','Fuel gas berhenti. Heater memerlukan sumber lain atau berhenti menurut desainnya.'),
air:D('gate','Gate mutu efluen dan izin lepas','W-QC',[['cod','COD'],['og','Minyak dan lemak'],['s','Sulfida'],['nh','Amonia'],['ph','Fenol'],['t','Suhu'],['pH','pH']],[['visual','Tidak ada kilap minyak, buih, atau padatan'],['sinyal','Sinyal katup normal']],['S152','S153','S154'],['S155','S156'],'marine outfall','Air dialihkan ke sel karantina hanya bila posisi katup alih terkonfirmasi dan sel karantina bisa menerima. Bila tidak, air tertahan di sel penerimaan.',{alih:true,izin:'W-GQ'}),
karantina:D('cek','Kelayakan pengolahan ulang','W-REC',[['jenis','Jenis pencemar bisa diolah ulang'],['kap','Kapasitas degasser tersedia'],['pros','Kondisi proses stabil']],[['batas','Batas jumlah pengolahan ulang belum tercapai']],['S168','S158'],[],'degasser','Air tetap di sel karantina. Bila tidak layak, tujuannya perlu kajian tersendiri.'),
offspec:D('cek','Kelayakan crude off-spec','TK-OFF',[['sebab','Penyebab sudah dievaluasi'],['cocok','Cocok dengan umpan separator HP'],['kap','Kapasitas proses tersedia']],[['batas','Batas jumlah pengolahan ulang belum tercapai']],['S074','S075'],[],'M-INJ','Crude tetap di TK-OFF.'),
slop:D('cek','Pemeriksaan mutu slop','W-SLOPQ',[['bsw','BS&W slop'],['padat','Padatan'],['kimia','Kecocokan bahan kimia']],[],['S148','S149'],['S150'],'M-INJ','Slop tetap di tangki. Slop yang pasti ditolak diserahkan ke pengelola berizin.'),
drain:D('cek','Pemeriksaan drainase berminyak','W-DRY',[['og','Minyak dan lemak'],['kimia','Kecocokan dengan pengolahan']],[],['S129'],['S166'],'degasser','Drainase tetap di bak periksa. Yang pasti ditolak diserahkan ke pengelola berizin.'),
bund:D('cek','Pemeriksaan air bund','FR-04',[['visual','Tidak ada kilap minyak'],['uji','Hasil uji air hujan']],[],['S172'],['S173'],'saluran air hujan bersih','Katup bund tetap tertutup. Air yang pasti tercemar masuk drainase berminyak.')};
export const GID=Object.keys(GATES);
const own=(o,k)=>o!==null&&typeof o==='object'&&Object.prototype.hasOwnProperty.call(o,k);
export const kosong=id=>({v:Object.fromEntries(GATES[id].prm.map(p=>[p[0],UNKNOWN])),p:Object.fromEntries(GATES[id].syarat.map(p=>[p[0],null])),izin:false});
export const G=Object.fromEntries(GID.map(i=>[i,kosong(i)]));
// penilaian murni: tidak membaca apa pun di luar argumennya
export function nilai(def,s){const L={gagal:[],belum:[],basi:[],rusak:[],syarat:[]};
  if(s===null||typeof s!=='object'||!def||!Array.isArray(def.prm)||!def.prm.length)return{ok:false,siap:false,...L,rusak:['Data gate tidak terbaca'],izin:false};
  for(const[k,n]of def.prm){const v=own(s,'v')&&own(s.v,k)?s.v[k]:undefined;if(v===PASS)continue;(v===FAIL?L.gagal:v===UNKNOWN?L.belum:v===STALE?L.basi:L.rusak).push(n)}
  for(const[k,n]of def.syarat)if(!(own(s,'p')&&own(s.p,k)&&s.p[k]===true))L.syarat.push(n);
  const siap=!L.gagal.length&&!L.belum.length&&!L.basi.length&&!L.rusak.length&&!L.syarat.length,izin=own(s,'izin')&&s.izin===true;
  return{ok:siap&&izin,siap,izin,...L}}
export const status=id=>nilai(GATES[id],G[id]);
const dengar=new Set();export const dengarkan=f=>{dengar.add(f);return()=>dengar.delete(f)};let versi=0;const kabar=()=>{versi++;cekUlang();dengar.forEach(f=>f())};
// ---------- ketersediaan jalur dan kegiatan. Terpisah dari mutu: kehilangan jalur sementara tidak mengubah hasil uji
// nilai awal adalah asumsi kondisi awal simulasi, bukan posisi gagal katup di fasilitas nyata
export const SEDIA={crude:[['akt','Pasokan aktuasi katup tersedia'],['pos','Posisi katup QC-O terkonfirmasi'],['jalur','Jalur alih S073 tersedia'],['alih','TK-OFF bisa menerima'],['tuju','Floating roof tank bisa menerima']],air:[['akt','Pasokan udara aktuasi katup tersedia'],['pos','Posisi katup W-DIV dan W-GQ terkonfirmasi'],['jalur','Jalur alih S155 dan S156 tersedia'],['alih','Sel karantina bisa menerima'],['tuju','Marine outfall bisa menerima']],gas:[],lp:[],fuel:[],karantina:[['rute','Jalur S168 dan pompa W-REC tersedia']],offspec:[['rute','Jalur S074 dan pompa P-OFF tersedia']],slop:[],drain:[],bund:[['rute','Saluran tujuan air bund tersedia']]};
const sediaAwal=()=>Object.fromEntries(GID.map(i=>[i,Object.fromEntries(SEDIA[i].map(q=>[q[0],true]))]));
export const A=sediaAwal();
// posisi katup hanya bisa dikonfirmasi bila sinyal dan aktuasinya tersedia. Verifikasi lapangan tidak dimodelkan
export const bisaKonfirmasi=id=>own(A[id],'pos')&&G[id].p.sinyal===true&&A[id].akt===true;
export function sedia(id,k,v){if(!own(SEDIA,id)||!SEDIA[id].some(q=>q[0]===k))return false;v=v===true;if(k==='pos'&&v&&!A[id].pos&&!bisaKonfirmasi(id))return false;A[id][k]=v;
  if(k==='akt'&&!v){A[id].pos=false;G[id].izin=false}// aktuasi hilang: posisi tidak pasti. Pemulihannya tidak mengonfirmasi posisi
  kabar();return true}
export const KEGIATAN={hujan:'Hujan',dermaga:'Pemindahan tetesan dermaga (S174)',kosong:'Pengosongan alat ke closed drain (S175)',dasar:'Pengeluaran air dasar tangki (S127, S128)'};
export const K={hujan:false,dermaga:false,kosong:false,dasar:false};
// hujan baru mengubah isi bund, jadi hasil periksa yang lama tidak mewakili lagi
export function kegiatan(k,v){if(!own(KEGIATAN,k))return false;v=v===true;if(K[k]===v)return true;K[k]=v;if(k==='hujan'&&v)bukaBatch('bund');kabar();return true}
// ---------- izin. Setiap perubahan hasil atau syarat membatalkan izin, kecuali kesiapan tujuan yang hanya menghentikan aliran
const TUJUAN={gas:'tujuan',lp:'tujuan'};
const inti=id=>{const t=TUJUAN[id],d=t?{...GATES[id],syarat:GATES[id].syarat.filter(q=>q[0]!==t)}:GATES[id],g=G[id];return nilai(d,id==='fuel'&&g.v.kalor===PASS&&!kalorCocok()?{...g,v:{...g.v,kalor:STALE}}:g)};
export const lokal=inti;// mutu, sampel, katup, dan izin, tanpa kesiapan tujuan
export function basikan(id,L){let k=false;for(const p of L)if(G[id].v[p]===PASS||G[id].v[p]===FAIL){G[id].v[p]=STALE;k=true}if(k)G[id].izin=false;return k}
// ---------- silsilah data. Nilai kalor adalah data turunan dari satu hasil komposisi tertentu di G-Q, bukan dari tulisan 'Lulus'
export const SAMPEL={no:1,versi:1};// nomor sampel gas di G-Q, dan nomor hasil komposisinya
export const DASAR={kalor:null};
export const dasarSah=()=>(G.gas.v.komp===PASS||G.gas.v.komp===FAIL)&&G.gas.p.sampel===true;
const jejak=()=>({sampel:SAMPEL.no,versi:SAMPEL.versi,titik:M.hp,campur:M.lp==='kompresi'});
export const kalorCocok=()=>{const d=DASAR.kalor,j=jejak();return!!d&&dasarSah()&&Object.keys(j).every(k=>d[k]===j[k])};
const putus=()=>{DASAR.kalor=null;basikan('fuel',['kalor'])};
// batch air: hasil hanya mewakili air yang ada saat sampel diambil. Selama air masih masuk, batch belum bisa diperiksa
export const BATCH={bund:{no:1,masuk:false},drain:{no:1,masuk:false}};
const PRB={bund:['visual','uji'],drain:['og','kimia']};
function bukaBatch(id){if(!BATCH[id].masuk){BATCH[id].no++;BATCH[id].masuk=true}basikan(id,PRB[id])}
// sampel W-QC pada pengolahan kontinu: satu hasil mewakili air selama sumber dan kondisi prosesnya tetap. Bertambahnya volume saja
// tidak membatalkan hasil. Yang membatalkan adalah peristiwa yang mengubah sifat airnya. Interval sampling tidak ditetapkan di sini
export const PERISTIWA={mutu:'mutu air masuk berubah nyata',sumber:'sumber atau identitas sampel berubah',proses:'kondisi proses tidak normal',ulang:'air karantina mulai diolah ulang dan masuk lagi ke sel penerimaan',drainase:'air drainase mulai diolah dan masuk ke jalur pengolahan air'};
export const AIR={no:1,sebab:'',tunggu:{}};
const PRA=GATES.air.prm.map(q=>q[0]);
function batalAir(k){AIR.no++;AIR.sebab=k;basikan('air',PRA);G.air.izin=false;if(G.air.p.visual===true)G.air.p.visual=false;versi++}
export function peristiwaAir(k){if(!own(PERISTIWA,k))return false;batalAir(k);kabar();return true}
// aliran kembali yang masuk ke hulu W-QC: satu peristiwa untuk satu persetujuan, saat alirannya benar-benar mulai.
// Aliran yang berhenti dan jalan lagi di bawah persetujuan yang sama tidak dihitung ulang, jadi tidak ada pembatalan berulang
const KEMBALI={karantina:['S168','ulang'],drain:['S129','drainase']};
function cekUlang(){for(const g in KEMBALI)if(AIR.tunggu[g]&&mengalir(KEMBALI[g][0])){AIR.tunggu[g]=false;batalAir(KEMBALI[g][1])}}
export const batchTerbuka=id=>id==='bund'?K.hujan:id==='drain'?sistem().drainMasuk:false;
// hasil yang dicatat menjadi kedaluwarsa bila dasar datanya tidak ada
const catat=(id,k,v)=>{const h=v===PASS||v===FAIL;if(id==='fuel'&&k==='kalor'){DASAR.kalor=h&&dasarSah()?jejak():null;if(h&&!DASAR.kalor)return STALE}return h&&own(PRB,id)&&batchTerbuka(id)?STALE:v};
export function isi(id,k,v){G[id].v[k]=catat(id,k,v);G[id].izin=false;if(id==='gas'&&k==='komp'){SAMPEL.versi++;putus()}kabar()}
// sampel gas baru: hasil sampel lama tidak dipakai lagi, walaupun dulu lulus. Tekanan adalah data instrumen, jadi tetap
export function sampelBaru(){SAMPEL.no++;SAMPEL.versi++;basikan('gas',['komp','air','h2s']);G.gas.izin=false;if(G.gas.p.sampel===true)G.gas.p.sampel=false;putus();kabar()}
export function syarat(id,k,v){G[id].p[k]=v;if(TUJUAN[id]!==k)G[id].izin=false;
  if(k==='sinyal'&&own(A[id],'pos')&&v!==true)A[id].pos=false;// sinyal hilang: posisi tidak pasti. Sinyal pulih tidak membuktikan posisinya
  if(id==='gas'&&k==='sampel'&&v!==true)putus();
  kabar()}
export function beriIzin(id){if(!inti(id).siap)return false;const baru=!G[id].izin;G[id].izin=true;if(baru&&own(KEMBALI,id))AIR.tunggu[id]=true;kabar();return true}
export function cabutIzin(id){G[id].izin=false;kabar()}
const INVG={crude:['off'],offspec:['off'],air:['terima','karantina'],karantina:['terima','karantina'],gas:['hp','lp'],lp:['hp','lp'],fuel:['hp','lp'],drain:['drain'],bund:['bund'],slop:[]};
export const inventarisGate=id=>INVG[id];
// pernyataan tentang alat, bukan data uji. Kegagalan yang tercatat tetap ada sampai dinyatakan pulih, tidak dihapus oleh reset lokal
const ALAT=['sinyal','tujuan','bms'];
const dataKosong=id=>{const k=kosong(id);for(const q of ALAT)if(own(k.p,q)&&G[id].p[q]===false)k.p[q]=false;return k};
// reset lokal: hasil uji, pernyataan syarat, dan izin gate ini saja. Katup, isi, neraca, waktu, dan gate lain tidak disentuh
export function reset(id){if(!own(GATES,id))return false;Object.assign(G[id],dataKosong(id));if(id==='gas'){SAMPEL.versi++;putus()}if(id==='fuel')DASAR.kalor=null;kabar();return true}
// contoh hasil laboratorium: hanya mengisi parameter. Syarat proses dan izin tetap kosong, dan status katup tidak diubah
export function contohLab(id,gagal){Object.assign(G[id],dataKosong(id));if(id==='gas'){SAMPEL.versi++;putus()}kabar();GATES[id].prm.forEach(([k],i)=>G[id].v[k]=catat(id,k,gagal&&i===0?FAIL:PASS));kabar()}
// ---------- mode jalur dalam konfigurasi simulator ini. Eksklusivitasnya tidak berlaku umum untuk semua fasilitas
export const MODE={uji:{n:'Sumur di separator uji',o:[['tidak','Tidak ada'],['SRP','SRP'],['HPU','HPU'],['ESP','ESP']]},dingin:{n:'Crude setelah HE-01',o:[['langsung','Langsung ke gate (S063)'],['cooler','Lewat pendingin C-O (S071, S072)']]},lp:{n:'Tujuan gas LP',o:[['kompresi','Kompresi ke header kompatibel'],['langsung','Tujuan LP langsung'],['olah','Tujuan LP lewat pengolahan']]},hp:{n:'Pengolahan gas sebelum gate',o:[['langsung','Langsung ke gate'],['olah','Lewat pengolahan']]},esp:{n:'Separator gas ESP',o:[['tanpa','Tidak dipasang'],['pasang','Dipasang']]}};
const MA={uji:'tidak',dingin:'langsung',lp:'kompresi',hp:'langsung',esp:'tanpa'};
export const M={...MA};
// matriks ketergantungan: perubahan mode apa membuat hasil gate mana perlu diuji ulang
export const DEP=[
{mode:'hp',bila:()=>true,gate:'gas',prm:['komp','air','h2s','tek'],sampel:true,sebab:'Titik ambil sampel berubah dari gas langsung ke gas olahan, atau sebaliknya.'},
{mode:'hp',bila:()=>true,gate:'fuel',prm:['kalor'],sampel:true,sebab:'Nilai kalor dihitung dari komposisi gas setelah G-Q, dan komposisinya bisa berubah.'},
{mode:'lp',bila:()=>true,gate:'lp',prm:['komp','air','tek'],sampel:true,sebab:'Jalur menuju G-LQ berganti, jadi sampel lama tidak mewakili.'},
{mode:'lp',bila:(a,b)=>a==='kompresi'||b==='kompresi',gate:'gas',prm:['komp','air','h2s'],sampel:true,sebab:'Gas LP mulai atau berhenti bercampur ke header kompatibel.'},
{mode:'lp',bila:(a,b)=>a==='kompresi'||b==='kompresi',gate:'fuel',prm:['kalor'],sampel:true,sebab:'Komposisi umpan fuel gas ikut berubah.'},
{mode:'dingin',bila:()=>true,gate:'crude',prm:['suhu'],sampel:false,sebab:'Suhu crude di gate berubah. BS&W dan tekanan uap pada suhu uji tidak berubah karena pendinginan.'}];
export function setMode(k,v){if(!own(MODE,k)||!MODE[k].o.some(o=>o[0]===v))return false;const a=M[k];if(a===v)return true;M[k]=v;
  for(const d of DEP)if(d.mode===k&&d.bila(a,v)){const g=G[d.gate];basikan(d.gate,d.prm);g.izin=false;if(d.sampel&&g.p.sampel===true)g.p.sampel=false}
  kabar();return true}
export const ruteSumur=w=>M.uji===w?'uji':'produksi';
// ---------- inventaris relatif 0 sampai 1. Bukan volume, laju, atau setpoint fasilitas nyata
// akumulasi = masuk - keluar. lebih dari kapasitas tidak dipotong diam-diam: aliran masuknya yang berhenti
export const NINV={terima:'Sel penerimaan',karantina:'Sel karantina',off:'TK-OFF',hp:'Header gas kompatibel',lp:'Header gas LP',bund:'Air di bund',drain:'Bak drainase W-DRY'};
const AWAL={terima:.35,karantina:.35,off:.2,hp:.3,lp:.3,bund:0,drain:.3},E=1e-6;
export const I=Object.fromEntries(Object.keys(AWAL).map(k=>[k,{isi:AWAL[k],masuk:0,keluar:0}]));
export const Q={get isi(){return I.karantina.isi},get penuh(){return penuh('karantina')}};
export const penuh=k=>I[k].isi>=1-E,kosongI=k=>I[k].isi<=E;
export const LEVEL={tinggi:.8,sekali:.92};// batas gambar untuk belajar, bukan setpoint
export const level=k=>penuh(k)?'penuh':I[k].isi>=LEVEL.sekali?'tinggi sekali':I[k].isi>=LEVEL.tinggi?'tinggi':kosongI(k)?'kosong':'normal';
export function aturInv(k,v){if(!own(I,k)||typeof v!=='number'||!(v>=0&&v<=1))return false;if(own(PRB,k)&&v>I[k].isi)basikan(k,PRB[k]);I[k].isi=v;I[k].masuk=I[k].keluar=0;kabar();return true}
// ---------- sistem: siapa bisa mengalir sekarang. Dihitung sekali untuk setiap perubahan, lalu dipakai semua tampilan
let memo=null,mv=-1;
export function sistem(){if(mv===versi&&memo)return memo;const L=Object.fromEntries(GID.map(i=>[i,inti(i).ok])),s={L};
  // gas: kedua cabang lewat G-Q. Selama O-16 terbuka, cabang fuel gas ikut ditahan bila ekspor tertutup (asumsi konservatif)
  s.ekspor=L.gas&&G.gas.p.tujuan===true;s.hpKeluar=s.ekspor;s.hpTerima=!penuh('hp')||s.hpKeluar;
  s.lpKeluar=M.lp==='kompresi'?s.hpTerima:L.lp&&G.lp.p.tujuan===true;s.lpTerima=!penuh('lp')||s.lpKeluar;
  // crude dan air: jalur mana pun perlu aktuasi dan posisi katup yang pasti
  const kt=i=>A[i].pos===true&&A[i].akt===true,al=i=>!L[i]&&kt(i)&&A[i].jalur===true&&A[i].alih===true;
  s.crudeLepas=L.crude&&kt('crude')&&A.crude.tuju===true;s.crudeAlih=al('crude')&&!penuh('off');s.crudeJalan=s.crudeLepas||s.crudeAlih;
  // karantina yang sedang diolah ulang memberi ruang, jadi pengalihan tetap berjalan dengan laju terbatas
  const ub=L.karantina&&A.karantina.rute===true&&!kosongI('karantina')&&!penuh('terima');
  s.airLepas=L.air&&kt('air')&&A.air.tuju===true;s.airAlih=al('air')&&(!penuh('karantina')||ub);s.airTerima=!penuh('terima')||s.airLepas||s.airAlih;
  s.sebab=[];if(!s.crudeJalan)s.sebab.push(L.crude&&kt('crude')?'floating roof tank tidak bisa menerima':'jalur utama dan jalur alih crude tidak tersedia');if(!s.airTerima)s.sebab.push('sel penerimaan air penuh');if(!s.hpTerima)s.sebab.push('header gas penuh dan G-Q belum membuka jalur');if(!s.lpTerima)s.sebab.push('header gas LP penuh');
  s.produksi=!s.sebab.length;s.airAlih=al('air')&&(!penuh('karantina')||ub&&s.produksi);s.airKeluar=s.airLepas||s.airAlih;
  s.fuel=s.ekspor&&L.fuel&&s.produksi;// fuel gas hanya diperlukan bila ada crude di coil heater
  s.throttle=s.produksi&&((penuh('hp')?'header gas penuh, laju mengikuti gas yang keluar':'')||(penuh('lp')?'header gas LP penuh, laju mengikuti gas yang keluar':'')||(penuh('terima')?'sel penerimaan penuh, laju mengikuti air yang keluar':''));
  s.hpAda=s.produksi||!kosongI('hp');s.lpAda=s.produksi||!kosongI('lp');s.airAda=s.produksi||!kosongI('terima');
  // pengolahan ulang perlu isi, kelayakan, jalur, dan hilir yang bisa menerima. Air olahan ulang kembali ke sel penerimaan
  s.hilirAir=s.produksi&&!penuh('terima');
  s.ulang=L.karantina&&A.karantina.rute===true&&!kosongI('karantina')&&s.hilirAir;
  s.offUlang=L.offspec&&A.offspec.rute===true&&!kosongI('off')&&s.produksi;s.slop=L.slop&&s.produksi;
  // bak drainase dikosongkan per batch: selama batch yang sudah diputuskan belum habis, air baru ditahan
  const dg=inti('drain').gagal.length>0;s.drainUlang=L.drain&&!kosongI('drain')&&s.hilirAir;s.drainTolak=dg&&!kosongI('drain');s.drainBatch=(L.drain||dg)&&!kosongI('drain');s.drainTerima=!penuh('drain')&&!s.drainBatch;
  s.bundLepas=L.bund&&A.bund.rute===true&&!kosongI('bund')&&!K.hujan;s.bundTolak=inti('bund').gagal.length>0&&A.bund.rute===true&&!kosongI('bund')&&!K.hujan&&s.drainTerima;
  s.drainMasuk=s.drainTerima&&(K.dasar||K.dermaga||s.bundTolak);
  s.hujanMasuk=K.hujan&&!penuh('bund');memo=s;mv=versi;return s}
// ---------- satu jam untuk model proses utama. Panel hanya membaca, tidak pernah memajukan waktu
export const LAJU={prodAir:.03,pompa:.05,ulang:.02,hp:.03,lp:.02,ekspor:.08,fuel:.02,lpKeluar:.05,crude:.03,off:.05,hujan:.05,bund:.06,dasar:.03,tetes:.008,drain:.05};// contoh, per satuan waktu isi
export const SATUAN=600;// detik model untuk satu satuan waktu isi. Contoh belajar, bukan waktu tinggal alat nyata
export const CEPAT=[1,60,600];
export const JAM={t:0,jalan:true,cepat:1,n:0};
export function jeda(v){JAM.jalan=v!==true;kabar()}
export function percepat(k){if(!CEPAT.includes(k))return false;JAM.cepat=k;JAM.jalan=true;kabar();return true}
// nyata: detik sejak bingkai sebelumnya. Bingkai yang terlambat dibatasi 0,25 detik, jadi waktu yang hilang tidak dikejar
export function detak(nyata){if(!JAM.jalan||!(nyata>0)||!Number.isFinite(nyata))return 0;const d=Math.min(nyata,.25)*JAM.cepat;JAM.t+=d;JAM.n++;langkah(d/SATUAN);return d}
// perpindahan yang benar-benar terjadi pada langkah terakhir, per nomor aliran
export let PINDAH={};
const rencana=s=>{const T=[],a=(f,x,y,q)=>T.push({f,x,y,q});
  if(s.produksi){a('S138',null,'terima',LAJU.prodAir);a('S087',null,'hp',LAJU.hp);a('S090',null,'lp',LAJU.lp);if(s.crudeAlih)a('S073',null,'off',LAJU.crude+(s.offUlang?LAJU.off:0))}
  if(s.offUlang)a('S074','off',null,LAJU.off);
  if(s.airKeluar&&s.airAda)s.airLepas?a('S154','terima',null,LAJU.pompa):a('S156','terima','karantina',LAJU.pompa);if(s.ulang)a('S168','karantina','terima',LAJU.ulang);
  if(s.ekspor&&s.hpAda)a('S104','hp',null,LAJU.ekspor);if(s.fuel)a('S107','hp',null,LAJU.fuel);if(s.lpKeluar&&s.lpAda)M.lp==='kompresi'?a('S095','lp','hp',LAJU.lpKeluar):a('S098','lp',null,LAJU.lpKeluar);
  if(s.hujanMasuk)a('S171',null,'bund',LAJU.hujan);if(s.bundLepas)a('S172','bund',null,LAJU.bund);if(s.bundTolak)a('S173','bund','drain',LAJU.bund);
  if(s.drainMasuk){if(K.dasar)a('S127',null,'drain',LAJU.dasar);if(K.dermaga)a('S174',null,'drain',LAJU.tetes)}
  if(s.drainUlang)a('S129','drain','terima',LAJU.drain);if(s.drainTolak)a('S166','drain',null,LAJU.drain);return T};
function maju(d){const s=sistem(),T=rencana(s);for(const t of T)t.q*=d;const jml=(k,z)=>T.reduce((a,t)=>t[z]===k?a+t.q:a,0);
  // laju diperkecil bersama-sama sampai tidak ada isi yang kurang dari kosong atau lebih dari penuh. Tidak ada angka yang dipotong
  for(let i=0,ub=true;ub&&i<80;i++){ub=false;for(const k in I){let m=jml(k,'y'),o=jml(k,'x');if(o>0&&I[k].isi+m-o<-1e-12){const r=Math.max(0,(I[k].isi+m)/o);for(const t of T)if(t.x===k)t.q*=r;ub=true;o*=r}if(m>0&&I[k].isi+m-o>1+1e-12){const r=Math.max(0,(1-I[k].isi+o)/m);for(const t of T)if(t.y===k)t.q*=r;ub=true}}}
  for(const k in I){const m=jml(k,'y'),o=jml(k,'x');I[k].isi+=m-o;I[k].masuk+=m;I[k].keluar+=o;
    // sisa pembulatan bilangan pecahan (di bawah 1e-9) dibukukan pada sisi yang sama, jadi neracanya tetap tepat
    if(I[k].isi>1){I[k].masuk-=I[k].isi-1;I[k].isi=1}else if(I[k].isi<0){I[k].keluar+=I[k].isi;I[k].isi=0}}
  for(const id of['bund','drain'])if(jml(id,'y')>0)bukaBatch(id);else if(!(id==='bund'&&K.hujan))BATCH[id].masuk=false;
  for(const t of T)PINDAH[t.f]=(PINDAH[t.f]||0)+t.q;versi++;cekUlang()}
export function langkah(dt){if(!(dt>0))return;let d=Math.min(dt,.25);PINDAH={};const n=Math.ceil(d/.05-1e-9);for(let i=0;i<n;i++)maju(d/n)}
// reset simulasi menyeluruh: satu-satunya cara mengembalikan katup, isi, neraca, dan waktu ke kondisi awal ilustratif. Semua izin mati
export function resetSemua(){for(const i of GID){Object.assign(G[i],kosong(i));Object.assign(A[i],Object.fromEntries(SEDIA[i].map(q=>[q[0],true])))}Object.assign(AIR,{no:1,sebab:'',tunggu:{}});Object.assign(M,MA);Object.assign(K,{hujan:false,dermaga:false,kosong:false,dasar:false});Object.assign(JAM,{t:0,jalan:true,cepat:1,n:0});SAMPEL.no=SAMPEL.versi=1;DASAR.kalor=null;for(const b of Object.values(BATCH))Object.assign(b,{no:1,masuk:false});PINDAH={};for(const k in I)Object.assign(I[k],{isi:AWAL[k],masuk:0,keluar:0});kabar()}
// ---------- kelas aliran (sifatnya) dan keadaan aliran (sedang apa sekarang) adalah dua hal yang berbeda
const set=s=>new Set(s.split(' ')),rent=(a,b)=>Array.from({length:b-a+1},(_,i)=>'S'+String(a+i).padStart(3,'0'));
const NON=set('S157'),RELIEF=set('S117 S118 S119 S120 S121 S122 S123 S164 S165'),UJI=set('S040 S041 S042 S043 S044 S045 S046 S047 S048'),SELA=set('S127 S128 S171 S174 S175');
const ALT={S063:['dingin','langsung'],S071:['dingin','cooler'],S072:['dingin','cooler'],S091:['lp','kompresi'],S092:['lp','kompresi'],S093:['lp','kompresi'],S094:['lp','kompresi'],S095:['lp','kompresi'],S113:['lp','kompresi'],S114:['lp','kompresi'],S096:['lp','olah'],S097:['lp','olah'],S098:['lp','langsung','olah'],S099:['lp','langsung'],S102:['hp','olah'],S103:['hp','olah'],S106:['hp','langsung'],S169:['esp','pasang']};
const LEPAS={},TOLAK={};for(const i of GID){for(const f of GATES[i].lepas)LEPAS[f]=i;for(const f of GATES[i].tolak)TOLAK[f]=i}
const FUEL=set('S107 S108 S115');
// tidak bergantung pada produksi sumur
const LUAR=new Set([...rent(66,70),'S139','S140','S147','S151','S163','S162',...rent(152,158),'S170']);
export const kelas=f=>NON.has(f)?'inactive':RELIEF.has(f)?'relief':SELA.has(f)?'intermittent':UJI.has(f)||f==='S049'||ALT[f]?'alternative':LEPAS[f]||TOLAK[f]||FUEL.has(f)||f==='S147'?'conditional':'';
export const NKELAS={'':'Kontinu normal',intermittent:'Intermiten',conditional:'Bersyarat',alternative:'Mode alternatif',relief:'Relief darurat',inactive:'Nonaktif'};
export const gateAliran=f=>LEPAS[f]||TOLAK[f]||null;
const hulu=(s,f)=>s.produksi?null:[false,'produksi ditahan: '+s.sebab.join(', '),'tahan'];
const HOLD=i=>[false,GATES[i].tag+' HOLD','hold'];
// [aktif, penjelasan singkat, jenis]. jenis: jalan, transien, dibatasi, hold, tunggu, tahan, mati
// waktu model dijeda: jalurnya tetap tersedia, tetapi tidak ada yang berpindah
export const mengalir=f=>JAM.jalan&&dasarKeadaan(f)[0];// benar-benar berpindah menurut waktu model
export function keadaan(f){const q=dasarKeadaan(f);return q[0]&&!JAM.jalan?[true,q[1]+' (waktu model dijeda)','jeda']:q}
function dasarKeadaan(f){const s=sistem(),ya=(t='aktif',j='jalan')=>[true,t,j],no=(t,j='mati')=>[false,t,j];
  if(NON.has(f))return no('nonaktif, tidak dipakai sebagai jalur proses');if(RELIEF.has(f))return no('kosong saat normal, hanya untuk keadaan darurat');
  // intermiten
  if(f==='S171')return!K.hujan?no('hanya saat hujan'):s.hujanMasuk?ya('hujan sedang turun, mengisi bund'):no('bund penuh, air ditahan di atap','tahan');
  if(f==='S127')return!K.dasar?no('intermiten, tidak ada pengeluaran air dasar'):!s.drainTerima?no(tahanBak(),'tahan'):ya('pengeluaran air dasar berlangsung');
  if(f==='S128'){return s.drainMasuk?ya('mengikuti drainase yang masuk'):no('intermiten, tidak ada drainase yang masuk')}
  if(f==='S174')return!K.dermaga?no('intermiten, dipindahkan dengan wadah'):!s.drainTerima?no(tahanBak(),'tahan'):ya('wadah tetesan sedang dipindahkan');
  if(f==='S175')return K.kosong?ya('pengosongan alat berlangsung'):no('intermiten, tidak ada pengosongan alat');
  // gate dan pemeriksaan
  if(LEPAS[f]){const i=LEPAS[f];if(ALT[f]&&!ALT[f].slice(1).includes(M[ALT[f][0]]))return no('mode lain dipilih');if(!s.L[i])return HOLD(i);const a=alir(i,s,f);return a===true?ya(GATES[i].kelas==='gate'?'dilepas dalam simulasi':'dinilai layak dan berjalan'):no('menunggu: '+a,'tunggu')}
  if(f==='S073'||f==='S155'||f==='S156'){const c=f==='S073',i=c?'crude':'air';if(s.L[i])return no('gate terbuka ke tujuan');if(A[i].akt!==true)return no('pasokan aktuasi katup tidak tersedia','tunggu');if(A[i].pos!==true)return no('posisi katup belum terkonfirmasi','tunggu');if(A[i].jalur!==true)return no('jalur alih tidak tersedia','tunggu');if(A[i].alih!==true)return no(c?'TK-OFF tidak bisa menerima':'sel karantina tidak bisa menerima','tunggu');if(c?penuh('off'):!s.airAlih)return no(c?'TK-OFF penuh':'karantina penuh','tahan');if(!(c?s.produksi:s.airAda))return c?hulu(s):no('sel penerimaan kosong','tunggu');return!c&&penuh('karantina')?ya('dibatasi: mengikuti ruang dari pengolahan ulang','dibatasi'):ya('dialihkan karena HOLD')}
  if(f==='S150')return inti('slop').gagal.length?ya('ditolak, ke pengelola berizin'):no('tidak ada hasil gagal');
  if(f==='S166')return s.drainTolak?ya('ditolak, ke pengelola berizin'):no(inti('drain').gagal.length?'bak drainase kosong':'tidak ada hasil gagal');
  if(f==='S173')return s.bundTolak?ya('tercemar, ke drainase berminyak'):no(!inti('bund').gagal.length?'tidak ada hasil gagal':kosongI('bund')?'tidak ada air di bund':A.bund.rute!==true?'jalur tujuan tidak tersedia':tahanBak());
  if(f==='S147')return s.slop||inti('slop').gagal.length?ya('menuju pemeriksaan slop'):no('slop tersimpan di TK-SLOP, W-SLOPQ HOLD','hold');
  if(FUEL.has(f))return!s.L.gas?no('menunggu G-Q','hold'):!s.L.fuel?no('ditahan, G-FQ HOLD','hold'):s.fuel?ya():no('menunggu: '+alir('fuel',s),'tunggu');
  if(f==='S139'||f==='S140')return!s.airAda?no('sel penerimaan kosong','tunggu'):s.airKeluar?ya(s.airLepas?'menuju gate lalu outfall':'menuju gate lalu karantina'):no(penuh('karantina')&&!s.L.air?'karantina penuh, pompa efluen berhenti':'tidak ada jalur keluar, pompa efluen berhenti','tahan');
  // mode
  if(UJI.has(f)){if(M.uji==='tidak')return no('tidak ada sumur yang diuji');return hulu(s)||ya('mode uji, sumur '+M.uji)}
  if(ALT[f]&&!ALT[f].slice(1).includes(M[ALT[f][0]]))return no('mode lain dipilih');
  if(f==='S102'||f==='S103'||f==='S106')return!s.hpKeluar?no(s.L.gas?'menunggu: tujuan ekspor belum siap':'ditahan, G-Q HOLD','hold'):s.hpAda?ya('menuju G-Q'):no('header kosong','tunggu');
  if(f==='S096'||f==='S097'||f==='S099')return!s.lpKeluar?no(s.L.lp?'menunggu: tujuan LP belum siap':'ditahan, G-LQ HOLD','hold'):s.lpAda?ya():no('header LP kosong','tunggu');
  if(/^S09[1-5]$|^S11[34]$/.test(f))return!s.lpKeluar?no('header gas kompatibel penuh','tahan'):s.lpAda?(s.hpKeluar?ya():ya('transien, mengisi header kompatibel untuk sementara','transien')):no('header LP kosong','tunggu');
  if(LUAR.has(f))return ya();
  const h=hulu(s);if(h)return h;
  if(f==='S049')return ya(M.uji==='tidak'?'mode produksi, semua sumur':'mode produksi, sumur selain '+M.uji);
  if(f==='S086'||f==='S087')return s.throttle?ya('dibatasi: '+s.throttle,'dibatasi'):s.hpKeluar?ya():ya('transien, mengisi header untuk sementara','transien');
  if(/^S08[89]$|^S090$|^S10[01]$|^S03[34]$/.test(f))return s.throttle?ya('dibatasi: '+s.throttle,'dibatasi'):s.lpKeluar?(M.lp==='kompresi'&&!s.hpKeluar?ya('transien, ikut mengisi header kompatibel untuk sementara','transien'):ya()):ya('transien, mengisi header LP untuk sementara','transien');
  if(f==='S056'&&!s.throttle&&!s.fuel)return ya('mengalir tanpa pemanasan di heater');
  if(f==='S138')return s.airKeluar?ya(penuh('terima')?'dibatasi: mengikuti air yang keluar':'aktif',penuh('terima')?'dibatasi':'jalan'):ya('transien, mengisi sel penerimaan','transien');
  return s.throttle?ya('dibatasi: '+s.throttle,'dibatasi'):ya()}
const tahanBak=()=>penuh('drain')?'bak drainase penuh':'bak drainase sedang dikosongkan, air baru ditahan sampai batch ini habis';
const katupSiap=i=>A[i].akt!==true?'pasokan aktuasi katup tidak tersedia':A[i].pos!==true?'posisi katup belum terkonfirmasi':'';
// true bila jalur utama gate benar-benar mengalir, atau alasan mengapa belum
function alir(i,s,f){
  if(i==='crude')return katupSiap(i)||(s.crudeLepas?s.produksi||'sumber crude tidak ada, produksi ditahan':'floating roof tank tidak bisa menerima');
  if(i==='gas')return!s.ekspor?'tujuan ekspor belum siap':s.hpAda||'sumber gas kosong';
  if(i==='lp')return M.lp==='kompresi'?'jalur LP ke G-LQ tidak dipilih, gas LP sedang dikompresi':G.lp.p.tujuan!==true?'tujuan LP belum siap':s.lpAda||'sumber gas LP kosong';
  if(i==='fuel')return!s.L.gas?'sumber gasnya belum ada karena G-Q masih HOLD':!s.ekspor?'ekspor gas tertutup. Model menahan cabang fuel gas, karena operasinya saat ekspor tertutup belum punya dasar desain (O-16)':s.produksi||'tidak ada crude yang mengalir di coil heater, jadi burner tidak memerlukan fuel gas';
  if(i==='air')return katupSiap(i)||(!s.airLepas?'marine outfall tidak bisa menerima':s.airAda||'sel penerimaan kosong');
  if(i==='karantina')return s.ulang||(kosongI('karantina')?'sel karantina kosong':A.karantina.rute!==true?'jalur S168 atau pompa W-REC tidak tersedia':penuh('terima')?'hilir penuh, sel penerimaan tidak bisa menerima':'proses hilir sedang ditahan');
  if(i==='offspec')return s.offUlang||(kosongI('off')?'TK-OFF kosong':A.offspec.rute!==true?'jalur S074 atau pompa P-OFF tidak tersedia':'proses hilir sedang ditahan');
  if(i==='slop')return s.slop||'proses hilir sedang ditahan';
  if(i==='drain')return s.drainUlang||(kosongI('drain')?'bak drainase kosong':'degasser atau sel penerimaan tidak bisa menerima');
  return s.bundLepas||(kosongI('bund')?'tidak ada air di bund':K.hujan?'hujan masih mengisi bund':'saluran tujuan tidak tersedia')}
export const aktif=f=>keadaan(f)[0];
// status yang ditampilkan di semua tempat. LEPAS hanya bila alirannya benar-benar berjalan
export function efektif(id){const d=GATES[id],s=sistem(),g=inti(id),gt=d.kelas==='gate';
  if(!g.ok)return{kode:g.siap?'SIAP':'HOLD',judul:g.siap?'HOLD, siap menunggu izin':'HOLD',buka:false,ket:''};
  const a=alir(id,s);if(a===true&&!JAM.jalan)return{kode:'JEDA',judul:'JALUR TERBUKA, WAKTU DIJEDA',buka:true,ket:'Mutu, izin, dan jalurnya tetap berlaku, tetapi tidak ada yang berpindah selama waktu model dijeda.'};
  if(a===true)return{kode:'ALIR',judul:gt?'LEPAS (simulasi)':'LAYAK, berjalan',buka:true,ket:id==='gas'&&!s.fuel?(s.L.fuel?'Cabang fuel gas menunggu: '+alir('fuel',s)+'.':'Cabang fuel gas masih menunggu G-FQ.'):''};
  return{kode:'TUNGGU',judul:'MENUNGGU ALIRAN',buka:false,ket:'Mutu dan izin lengkap, tetapi '+a+'.'+(id==='gas'&&!s.ekspor?' Cabang fuel gas ikut ditahan sebagai asumsi konservatif (O-16).':'')}}
// delapan status yang dipisahkan. nilai true, false, atau null bila tidak berlaku
export function rinci(id){const d=GATES[id],g=inti(id),n=nilai(d,G[id]),s=sistem(),p=G[id].p,e=efektif(id),q=!g.gagal.length&&!g.belum.length&&!g.basi.length&&!g.rusak.length,pk=k=>own(p,k)?p[k]===true:null,a=A[id];
  const hl={crude:s.produksi,gas:s.hpAda,lp:s.lpAda,fuel:s.L.gas&&s.hpAda,air:s.airAda,karantina:!kosongI('karantina'),offspec:!kosongI('off'),slop:true,drain:!kosongI('drain'),bund:!kosongI('bund')}[id];
  const rt={crude:true,gas:true,lp:M.lp!=='kompresi',fuel:s.ekspor,air:true,karantina:a.rute===true,offspec:a.rute===true,slop:true,drain:true,bund:a.rute===true}[id];
  const tj={crude:a.tuju===true,gas:p.tujuan===true,lp:p.tujuan===true,fuel:p.bms===true,air:a.tuju===true,karantina:s.hilirAir,offspec:s.produksi,slop:s.produksi,drain:s.hilirAir,bund:a.rute===true}[id];
  const al=pk('sinyal')===null&&pk('bms')===null?null:pk('sinyal')!==false&&pk('bms')!==false&&(!own(a,'pos')||a.pos&&a.akt);
  return[['Mutu',q,g.gagal.length?'gagal':q?'memenuhi':'belum lengkap'],['Sampel dan data',g.basi.length||g.rusak.length?false:pk('sampel')===null?(g.belum.length?false:true):pk('sampel')&&!g.belum.length,g.basi.length?'kedaluwarsa':g.rusak.length?'tidak valid':g.belum.length?'belum tersedia':pk('sampel')===false?'keterwakilan belum dipastikan':'berlaku'],['Izin petugas',g.izin,g.izin?'diberikan':'belum'],['Sumber di hulu',hl,hl?'tersedia':'tidak tersedia'],['Jalur',rt,rt?'tersedia':'tidak dipilih atau tidak tersedia'],['Kesiapan alat',al,al===null?'tidak dimodelkan':al?'siap':'belum siap'],['Tujuan',tj,tj?'bisa menerima':'belum bisa menerima'],['Aliran efektif',e.kode==='JEDA'?null:e.buka,e.kode==='JEDA'?'dibekukan, waktu model dijeda':e.buka?'mengalir':n.ok||g.ok?'menunggu':'ditahan']]}
// rincian tambahan: katup dipisah menurut sinyal, aktuasi, posisi, jalur, dan penerima. Cabang gas dipisah menurut kesiapan dan aliran
export function rinciLain(id){const s=sistem(),a=A[id],y=(n,v,t,f)=>v&&t==='mengalir'&&!JAM.jalan?[n,null,'dibekukan, waktu model dijeda']:[n,v,v?t:f];
  if(id==='crude'||id==='air'){const f=id==='crude'?'S073':'S156';return[y('Sinyal instrumen katup',G[id].p.sinyal===true,'normal',G[id].p.sinyal===false?'hilang':'belum dinyatakan normal'),y('Aktuasi katup',a.akt,'tersedia','tidak tersedia'),y('Posisi katup',a.pos,'terkonfirmasi','belum terkonfirmasi'),y('Jalur alih',a.jalur,'tersedia','tidak tersedia'),y('Penerima alih',a.alih&&!penuh(id==='crude'?'off':'karantina'),'bisa menerima','penuh atau tidak tersedia'),y('Aliran alih efektif',aktif(f),'mengalir','tidak mengalir'),...(id==='air'?[y('Sampel air',!AIR.sebab||!inti('air').basi.length,`nomor ${AIR.no}`,'tidak mewakili, '+(PERISTIWA[AIR.sebab]||''))]:[])]}
  if(id==='gas'||id==='fuel'){const d=DASAR.kalor;return[y('Cabang ekspor',G.gas.p.tujuan===true,'siap menerima','belum siap'),y('Aliran cabang ekspor',s.ekspor&&s.hpAda,'mengalir','tidak mengalir'),y('Cabang fuel gas',s.L.fuel,'G-FQ terbuka','G-FQ HOLD'),y('Aliran cabang fuel gas',s.fuel,'mengalir','tidak mengalir'),y('Dasar nilai kalor',kalorCocok(),d?`sampel ${d.sampel}, hasil komposisi ke-${d.versi}`:'','belum ada dasar yang berlaku')]}
  if(id==='bund'||id==='drain')return[y('Batch air',!batchTerbuka(id),`batch ${BATCH[id].no}, tertutup dan bisa diperiksa`,`batch ${BATCH[id].no}, air masih masuk`)];return[]}
// ---------- heater H-01. Crude yang mengalir di coil tidak sama dengan crude yang dipanaskan
// penyederhanaan tampilan, bukan interlock: burner digambar menyala hanya bila ada crude, fuel gas efektif, dan kesiapan burner
export function heater(){const crude=aktif('S055'),gas=aktif('S110'),siap=G.fuel.p.bms===true,nyala=crude&&gas&&siap;
  return{crude,gas,siap,nyala,kode:nyala?'PANAS':crude?'LEWAT':'DIAM',teks:(JAM.jalan?'':'Kondisi terakhir, dibekukan karena waktu model dijeda. ')+(nyala?'Burner menyala dan heater memanaskan crude.':crude?'Crude mengalir di coil tanpa pemanasan, karena fuel gas '+keadaan('S110')[1].replace(' (waktu model dijeda)','')+'.':'Tidak ada crude yang mengalir di coil, dan burner tidak menyala.'),baris:[['Crude di dalam coil',crude,crude?'mengalir':'tidak mengalir'],['Fuel gas ke burner',gas,gas?'mengalir':'tidak mengalir'],['Kesiapan burner',siap,siap?'siap':'belum dinyatakan siap'],['Nyala burner',nyala,nyala?'menyala':'tidak menyala'],['Pemanasan crude',nyala,nyala?'berlangsung':'tidak ada']].map(q=>q[1]&&!JAM.jalan&&q[0]!=='Kesiapan burner'?[q[0],null,'terakhir '+q[2]+', dibekukan']:q)}}
// ringkasan seluruh keadaan, supaya tampilan tahu kapan harus digambar ulang
const SEMUA=rent(1,175);export const tanda=()=>SEMUA.map(f=>{const q=keadaan(f);return(q[0]?1:0)+q[2]}).join()+heater().kode+JAM.jalan+AIR.no;
// sumber data tiap parameter gate gas: [jenis, sumber, alat, metode atau dasar, catatan]
export const SUMBER={
gas:{komp:['Hasil laboratorium','Kromatografi gas','L-11','ASTM D1945','Komposisi hidrokarbon, N2, dan CO2. Tidak otomatis mencakup H2S atau uap air.'],air:['Hasil laboratorium','Analyzer kelembapan dan cermin dingin','L-15','ASTM D5454 untuk kadar air, ASTM D1142 untuk titik embun','Kadar air adalah jumlah uap air. Titik embun air adalah suhu pengembunan pada tekanan tertentu. Keduanya berhubungan, tetapi bukan angka yang sama.'],h2s:['Hasil laboratorium khusus','Uji H2S yang terpisah dari kromatografi komposisi','L-11','ASTM D4084 (reaksi timbal asetat), atau ASTM D5504 (GC dengan detektor chemiluminescence)','Metodenya dipilih menurut matriks gas, rentang kadar, dan tujuan uji. Simulator belum punya simulasi uji H2S, jadi hasilnya dimasukkan sebagai data luar.'],tek:['Data instrumen proses','Transmitter tekanan di sekitar G-Q','G-Q','Kalibrasi instrumen','Bukan hasil laboratorium.']},
lp:{komp:['Hasil laboratorium','Kromatografi gas','L-11','ASTM D1945','Diambil dari jalur menuju G-LQ, bukan dari header HP.'],air:['Hasil laboratorium','Analyzer kelembapan dan cermin dingin','L-15','ASTM D5454, ASTM D1142','Titik embun harus disertai tekanan ujinya.'],tek:['Data instrumen proses','Transmitter tekanan di sekitar G-LQ','G-LQ','Kalibrasi instrumen','Bukan hasil laboratorium.']},
fuel:{kalor:['Perhitungan dari hasil laboratorium','Komposisi gas yang sudah tervalidasi','L-11','ISO 6976 atau ASTM D3588','Terikat pada satu sampel dan satu hasil komposisi di G-Q. Bila salah satunya berubah, nilai kalor harus dihitung ulang, walaupun hasil barunya juga lulus.'],cair:['Verifikasi kondisi alat','Level dan beda tekanan filter cairan','G-FS','Pemeriksaan alat','Bukan hasil laboratorium. Memeriksa cairan yang terbawa, bukan uap air.'],tek:['Data instrumen proses','Transmitter tekanan sesudah pengatur','G-F','Kalibrasi instrumen','Bukan hasil laboratorium.']}};
