// Pekerja virtual fasilitas produksi: tokoh fiktif, tanpa layanan eksternal. Jumlah yang digambar mengikuti kemampuan perangkat.
import * as T from 'three';
import {Human,peopleReady} from './avatar.js';
import {PLACE,WALK,PITS,LANE,indoor,zoneAt} from './site.js';
import {COURSES,ppeForLocation,ppeNames} from './data-zones.js';
import {EQ,PROF} from './data-equip.js';
const D={O:'Operasi Produksi',M:'Pemeliharaan',H:'HSSE dan Pemadam',L:'Laboratorium dan Kimia Produksi',E:'Rekayasa dan Lingkungan',T:'Terminal Laut dan Metering'};
const R=(k,dept,duty,skill,course,suit,helmet,act,glove='g')=>({title:PROF[k],short:PROF[k],dept:D[dept],duty,skill,course:course.split(' '),suit,helmet,act,glove});
export const ROLES={
SO:R('SO','H','Menilai bahaya, memberi pengarahan, dan menghentikan pekerjaan yang tidak aman.','Penilaian risiko, izin kerja, komunikasi','HS NM','suit',0x27a455,'brief'),
FT:R('FT','H','Memeriksa kesiapan pompa pemadam, hidran, foam, dan jalur evakuasi.','Proteksi kebakaran, tanggap darurat, pertolongan pertama','HS MF','red',0xb8241c,'inspect'),
PO:R('PO','O','Memantau sumur, separator, heater, dan pompa dari jalur aman.','Pembacaan instrumen, aliran multifase, komunikasi','PT SP MF','suit',0x4e8fc7,'inspect'),
CR:R('CR','O','Memantau tren proses dan berkomunikasi dengan petugas lapangan.','Pengendalian proses, analisis tren, komunikasi','IK OT','khaki',0x4e8fc7,'type',''),
PE:R('PE','E','Mengevaluasi kinerja sumur dan artificial lift dari hasil uji sumur.','Kinerja reservoir, artificial lift, analisis data','PT MF','khaki',0xffffff,'note'),
PR:R('PR','E','Mengevaluasi neraca massa, pemulihan panas, dan kinerja pemisahan.','Neraca massa dan energi, perpindahan panas, termodinamika','PP TD NM','khaki',0xffffff,'note'),
EN:R('EN','E','Memantau pengolahan air dan menilai hasilnya terhadap izin.','Pengolahan air, regulasi, pelaporan','TL QA','khaki',0xffffff,'note'),
PC:R('PC','L','Memantau pemakaian bahan kimia dan membandingkan demulsifier.','Kimia emulsi, korosi, bottle test','KP PM','suit',0x27a455,'sample','c'),
LA:R('LA','L','Menguji crude, gas, dan air, lalu mencatat hasilnya sesuai metode.','Kimia analitik, kalibrasi, integritas data','QA KP','suit',0xf5f5f5,'bench','n'),
MT:R('MT','M','Merawat pompa, kompresor, dan alat berputar yang sudah diisolasi.','Mesin berputar, penyelarasan poros, gambar teknik','MF HS','orange',0xf7bd29,'wrench'),
IT:R('IT','M','Memeriksa transmitter, katup kendali, dan sinyal menuju ruang kendali.','Kalibrasi, sinyal instrumen, sistem kendali','IK TE','orange',0xf7bd29,'inspect'),
ET:R('ET','M','Mencatat pembacaan panel dari luar batas dan merawat motor yang sudah diisolasi.','Sistem tenaga, proteksi, keselamatan listrik','TE HS','orange',0xf7bd29,'note','e'),
MI:R('MI','T','Memeriksa meter dan mencatat jumlah serah terima crude.','Metrologi, koreksi volume, sampling','IK QA','khaki',0xffc13b,'note'),
MO:R('MO','T','Memantau pemuatan kapal, loading arm, dan kesiapan tanggap tumpahan.','Operasi dermaga, komunikasi kapal, keselamatan laut','MF HS','suit',0xffc13b,'radio')};
const ACT={inspect:'Memeriksa kondisi alat dari jalur aman dan mencatatnya di papan catatan.',note:'Meninjau data dan menuliskan pengamatan.',radio:'Berkomunikasi lewat radio dengan rekan satu regu.',brief:'Memberi arahan keselamatan kepada rekan kerja.',wrench:'Mengencangkan sambungan pada alat yang sudah diisolasi.',sample:'Mengisi botol sampel, memberi label, lalu mencatat waktunya.',bench:'Menyiapkan sampel di meja laboratorium.',type:'Memantau layar dan mencatat perubahan tren.',seat:'Memantau tren dari kursi konsol.',carry:'Membawa kotak peralatan melewati jalur hijau.',patrol:'Berkeliling menyusuri jalur hijau untuk memeriksa area.',clean:'Membersihkan lantai di sekitar alat dengan sikat bergagang panjang.'};
// peran@alat:kegiatan. Tanda + berarti berdiskusi dengan pekerja sebelumnya, f = perempuan berhijab
const ROSTER=`SO@HS-05 SOf@HS-01:note SO@HS-02:radio POf@HS-03:note SOf@HS-04 +PE
PO@SR-01 +PEf PO@FL-SRP MT@WH-SRP:note SO@R-SRP:patrol
PO@HU-02 +MT IT@HU-04 PEf@R-HPU:note
ETf@ES-01 +ET PO@FL-ESP PE@R-ESP:note SO@WH-ESP:patrol
MT@HJ-03:note POf@HJ-07 +PO PE@R-HJP:note IT@HJ-MR PCf@HJ-08:sample PO@HJ-01:patrol
PO@M-01 +PEf PO@V-TEST IT@MT-O PCf@M-03:sample SO@M-INJ:radio
PCf@CH-D +PC PC@CH-S:note SO@CH-SF:note PCf@CH-R:note
PO@V-HP +PRf ITf@V-HP
PRf@HE-01 +PR PO@H-01 IT@H-05 SO@H-01:radio
PO@V-LP PRf@TK-ST:note MT@P-CR +PO
PO@V-ED ETf@V-ED:note LAf@QC-O-S:sample PR@QC-O:note PO@TK-OFF:patrol
PO@V-HPS MT@K-LP:note PRf@AC-LP:note IT@G-Q POf@K-VR SO@F-DET:radio PO@G-M:patrol
ENf@W-QC +EN PO@W-DEP POf@W-API EN@W-HOLD:note PCf@W-INJ:sample MT@W-P:note PO@W-ST PO@TK-SLOP SO@W-D:patrol ENf@W-OUT:sample
CR@DCS-01:seat CRf@DCS-01:seat CR@DCS-02 +PR ITf@DCS-03:note LAf@L-02 LA@L-06 LAf@L-08 LA@L-10 LAf@L-05 LA@L-01:type FT@U-03 +FT FTf@U-04:note ET@U-01:note PO@U-02 SO@U-08:patrol
MI@M-R +PO MIf@M-E:note LAf@M-S:sample MT@P-EXP:note SO@TK-FR:radio POf@FR-05:patrol MO@JET-01 MOf@JET-P:note MO@JET-04:note`;
const NM='Andi Bima Fajar Rizky Satria Dewa Yoga Rian Aditya Hafiz Reza Dimas Bayu Bagas Ilham Dani Rangga Rafi Wahyu Irfan Galih Arif Agung Naufal Yudha Rendra Fikri Banu Arya Raka Fahri Aldi Guntur Riko Hendra Dwi Arman Ridho Farhan Rasyid Eko Danu Surya Joko Iqbal Imam Tegar Vino Rama Indra Gilang Haris Bagus Teguh Wisnu Panji Rudi Krisna Galuh Heru Bagja Cakra Damar Elang Jaka Lukman Made Nanda Oka Purnomo Randi Slamet Taufik Umar Wira Yusuf Zaki Candra Doni Erwin Ferdi Hasan Kurnia Luthfi Mahesa Nugroho Pandu Satya Wibowo Yanto'.split(' '),NF='Sari Rina Dewi Putri Nadia Aisyah Laras Intan Maya Citra Wulan Ratna Salma Hana Zahra Fitri Dian Anisa Melati Tika Kirana Lestari Nisa Rahma Vina Yuni Ayu Bunga Desi Erna Febri Gita Hesti Indah Jihan Kartika Lina Mira Novi Okta Puspa'.split(' ');
const SKIN=[0xffffff,0xf0dccb,0xdcc0a8,0xffeee2,0xc9a88c],HJ=[0x2b4a75,0xd8c4b0,0x8fb3c9,0x4a3f55,0x8a9aa8,0x6b3f4a,0x3c3f46];
let a=0,b=0,n=0;
export const WORKERS=[];ROSTER.trim().split(/\s+/).forEach(s=>{const pair=s[0]==='+';let[l,act]=s.replace('+','').split(':'),[r,eq]=l.split('@');const fem=r.endsWith('f');r=r.slice(0,2);const prev=WORKERS[n-1];if(pair)eq=prev.eq;WORKERS.push({id:'NDC-W'+String(n+1).padStart(2,'0'),name:fem?NF[b++%NF.length]:NM[a++%NM.length],fem,role:r,eq,act:act||ROLES[r].act,pair:pair?prev.id:null,zone:EQ[eq].z-1,slot:n,skin:SKIN[(n*3)%SKIN.length],face:fem?n%2:n%4,tall:.975+((n*7)%6)*.012,hijab:HJ[b%HJ.length]});if(pair)prev.mate=WORKERS[n].id;n++});
export const workerActivity=w=>w.pair||w.mate?'Berdiskusi dengan rekan kerja sambil mengamati alat.':ACT[w.act];
// APD tiap pekerja = APD lokasi + sarung tangan sesuai tugas
export const workerPPE=w=>{const p=PLACE[w.eq],r=indoor(p[0],p[1]);let c=ppeForLocation(w.zone,r).replace(/[gcne]/g,'');if(r!=='ccr'&&r!=='brief'&&r!=='safety')c+=ROLES[w.role].glove;if(w.act==='wrench')c+='f';return c};
export const workerCourses=w=>ROLES[w.role].course.map(k=>COURSES[k]).join(', ');
export const workerPPEText=w=>ppeNames(workerPPE(w));
// kursi konsol ruang kendali
const SEAT={'DCS-01':[[-59.1,21.42],[-56.9,21.42]]};
const LZ=[-6,6,-59.8,57,21.3],LX=[-62,18.5,121.5,-13,-114,-29];
const road=(x,z)=>Math.abs(z)<4.6||z>-57.9&&z<-50.3||Math.abs(x-127.2)<3.8&&z<4||Math.abs(x+118.7)<3.6&&z<-4;
// area flare tidak pernah menjadi tempat kerja
const shut=(x,z)=>x>-164&&x<-140&&z<-70;
const pit=(x,z)=>shut(x,z)||PITS.some(p=>x>p[0]-.4&&x<p[1]+.4&&z>p[2]-.4&&z<p[3]+.4);
export function chooseWorksite(w,world,busy=[]){const e=world.eq.find(q=>q.id===w.eq);if(!e)return null;const room=e.in||null,cx=e.c.x,cz=e.c.z,hx=(e.box.max.x-e.box.min.x)/2,hz=(e.box.max.z-e.box.min.z)/2,ry=PLACE[w.eq][2];
  if(w.act==='seat'){const k=w.slot%2,q=SEAT[w.eq][k];return{id:w.id,a:q,b:q,yaw:0,room,seat:1}}
  const free=(x,z,r)=>!world.blocked(x,z,0,r,true)&&!pit(x,z);
  if(w.act==='patrol'){const z=LZ.reduce((p,q)=>Math.abs(q-cz)<Math.abs(p-cz)?q:p),s=w.slot%2?.42:-.42;let x0=Math.max(-148,Math.min(96,cx-11));if(z===57)x0=Math.max(-106,Math.min(100,cx-11));const A=[x0,z+s],B=[x0+24,z+s];for(let i=0;i<=24;i++)if(!free(x0+i,z+s,.34))return null;return{id:w.id,a:A,b:B,yaw:0,room:null,far:1}}
  if(w.pair){const m=busy.find(q=>q.id===w.pair);if(m)for(const t of[0,.6,-.6,1.2,-1.2,2,-2,3.1]){const an=m.yaw+Math.PI/2+t,x=m.a[0]+Math.sin(an)*1.25,z=m.a[1]+Math.cos(an)*1.25;if(free(x,z,.4)&&indoor(x,z)===room&&!road(x,z)){m.b=m.a.slice();m.face=[x,z];return{id:w.id,a:[x,z],b:[x,z],yaw:Math.atan2(m.a[0]-x,m.a[1]-z),room,face:m.a}}}}
  const ok=(x,z)=>indoor(x,z)===room&&!road(x,z)&&free(x,z,.4)&&!busy.some(o=>Math.hypot(o.a[0]-x,o.a[1]-z)<1.6||!o.far&&Math.hypot(o.b[0]-x,o.b[1]-z)<1.6)&&(room||!LZ.some(l=>Math.abs(z-l)<1.05)&&!LX.some(l=>Math.abs(x-l)<1.05))&&(room||z>-49);
  // alat di balik pagar gardu hanya diamati dari tepi jalur, menghadap ke gardu
  if(!room&&cz<-60){for(const d of[0,3,-3,6,-6,9,-9,13,-13]){const x=cx+d,z=-61.25;if(free(x,z,.3)&&!busy.some(o=>Math.hypot(o.a[0]-x,o.a[1]-z)<1.6))return{id:w.id,a:[x,z],b:[x,z],yaw:Math.PI,room:null}}return null}
  const base=ry,front=[.35,-.35,.7,-.7,0,1.1,-1.1,1.6,-1.6,2.4,-2.4,3.1];const R0=['bench','micro','type'].includes(w.act)?[.42,.5,.7,1]:room?[.6,.9,1.3]:[.75,1.1,1.6,2.3,3.2];
  for(const m of R0)for(const t of['bench','micro','type'].includes(w.act)?[0,.2,-.2,...front]:front){const s=Math.sin(base+t),c=Math.cos(base+t),k=Math.min(hx/Math.max(.01,Math.abs(s)),hz/Math.max(.01,Math.abs(c))),x=cx+s*(k+m),z=cz+c*(k+m);if(!ok(x,z))continue;let yaw=Math.atan2(cx-x,cz-z);if(Math.max(hx,hz)>4)yaw=base+Math.PI+t*.4;let q=[x,z];if(!room)for(const d of[3.2,-3.2,2,-2]){const px=x+d*Math.cos(base),pz=z-d*Math.sin(base);let good=true;for(let i=1;i<=8;i++)if(!ok(x+(px-x)*i/8,z+(pz-z)*i/8)){good=false;break}if(good){q=[px,pz];break}}return{id:w.id,a:[x,z],b:q,yaw,room}}
  return null}
// saat hujan hanya keamanan, HSSE, dan regu pemadam yang tetap bertugas di luar
const RAINOK=new Set(['SE','SO','FT']);
const angle=x=>Math.atan2(Math.sin(x),Math.cos(x));
export class Workforce{
  constructor(scene,world,quality,reduced){this.scene=scene;this.world=world;this.reduced=reduced;this.max={tinggi:16,sedang:10,rendah:5}[quality.name];this.lowq=quality.low;this.pool=[];this.active=[];this.sites=new Map();this.t=0;this.scan=0;this.enabled=true;this.box=new T.Box3();this.tmp=new T.Vector3()}
  site(w){if(this.sites.has(w.id))return this.sites.get(w.id);if(w.pair&&!this.sites.has(w.pair))this.site(WORKERS.find(q=>q.id===w.pair));const s=chooseWorksite(w,this.world,[...this.sites.values()].filter(Boolean));this.sites.set(w.id,s);return s}
  take(w){const face=this.lowq&&!w.fem?w.face%2:this.lowq?0:w.face;let h=this.pool.find(m=>!m.worker&&m.fem===w.fem&&m.face===face);if(!h){h=new Human({kind:'crew',fem:w.fem,face,name:'NDC',role:'Crew',low:true,scale:w.fem?1.03:1.015});h.face=face;h.root.visible=false;this.scene.add(h.root);this.pool.push(h)}const r=ROLES[w.role];h.worker=w;h.setWorkerIdentity(w.name.toUpperCase(),r.short,r.suit,r.helmet,w.skin,w.hijab);h.setPPE(workerPPE(w));h.root.scale.setScalar((w.fem?1.03:1.015)*w.tall);h.root.visible=true;h.speed=0;h.point=0;h.talk=0;h.fresh=true;return h}
  clear(){for(const h of this.pool){h.root.visible=false;h.worker=null}this.active=[]}
  scanNear(pl,cam,mode){if(!this.enabled||!mode||!peopleReady()){this.clear();return}const o=mode==='air'?cam.position:pl,want=[],R=this.lowq?36:50;
    for(const w of WORKERS){const p=PLACE[w.eq];if(!p||Math.hypot(p[0]-o.x,p[1]-o.z)>R+18||!this.world.built.has(EQ[w.eq].z))continue;const s=this.site(w);if(!s)continue;if(this.world.weather==='rain'&&!s.room&&!RAINOK.has(w.role))continue;const d=Math.hypot(s.a[0]-o.x,s.a[1]-o.z);if(d<R)want.push({w,s,d})}
    want.sort((p,q)=>p.d-q.d);const keep=want.slice(0,this.max);for(const h of this.pool)if(h.worker&&!keep.some(k=>k.w.id===h.worker.id)){h.worker=null;h.root.visible=false}
    // tokoh baru dimunculkan satu per satu supaya tidak ada bingkai yang tersendat
    let add=0;this.active=[];for(const k of keep){let h=this.pool.find(h=>h.worker?.id===k.w.id);if(!h){if(add++>1)continue;h=this.take(k.w)}this.active.push({...k,h})}if(add>2)this.scan=.08}
  update(dt,pl,cam,mode,veh=[]){this.t+=dt;this.scan-=dt;if(this.scan<=0){this.scan=.4;this.scanNear(pl,cam,mode)}
    for(const o of this.active){const{w,s,h}=o,T0=s.far?52:15+w.slot%7,ph=(this.t+w.slot*4.7)%T0,L=Math.hypot(s.b[0]-s.a[0],s.b[1]-s.a[1]),W0=Math.max(1,L/1.05);const go=!this.reduced&&L>.6&&!s.face;
      let u=0,mv=0;if(go){const m=T0*.5;if(ph<W0){u=ph/W0;mv=1}else if(ph<m)u=1;else if(ph<m+W0){u=1-(ph-m)/W0;mv=-1}}
      let x=s.a[0]+(s.b[0]-s.a[0])*u,z=s.a[1]+(s.b[1]-s.a[1])*u;const near=Math.hypot(pl.x-x,pl.z-z)<1.1||veh.some(v=>Math.hypot(v.x-x,v.z-z)<4.5);if(near&&!h.fresh&&!s.seat){x=h.root.position.x;z=h.root.position.z;mv=0}
      let yaw=s.yaw;if(mv)yaw=Math.atan2((s.b[0]-s.a[0])*mv,(s.b[1]-s.a[1])*mv);else if(s.face)yaw=Math.atan2(s.face[0]-x,s.face[1]-z);
      h.seat=!!s.seat;h.root.position.set(x,this.world.floorY(x,z,.1)+(s.room?.06:.02),z);h.root.rotation.y=h.fresh?yaw:h.root.rotation.y+angle(yaw-h.root.rotation.y)*Math.min(1,dt*5);h.fresh=false;h.speed+=((mv?1.05:0)-h.speed)*Math.min(1,dt*7);
      const cd=Math.hypot(cam.position.x-x,cam.position.z-z);if(cd>13&&!h.far)h.setFar(true);else if(cd<11&&h.far)h.setFar(false);
      const dp=Math.hypot(pl.x-x,pl.z-z),greet=dp<4.2&&!mv?Math.max(-.9,Math.min(.9,angle(Math.atan2(pl.x-x,pl.z-z)-h.root.rotation.y))):null;const lk=greet??Math.sin(this.t*.43+w.slot*2)*.3;h.look+=(lk-h.look)*Math.min(1,dt*2.5);h.mouth=0;const chat=s.face&&!this.reduced,turn=chat&&Math.sin(this.t*.35+(w.pair?Math.PI:0))>0;h.talk+=((turn?1:0)-h.talk)*Math.min(1,dt*3);if(turn)h.mouth=.35*Math.abs(Math.sin(this.t*7+w.slot));
      const act=s.far?'patrol':w.act;h.workerAction=mv||this.reduced?(s.far&&w.slot%3===0?'carry':''):chat?(turn?'':'note'):(act==='radio'&&ph%9<4.5?'':act==='patrol'?'note':act);
      // tokoh yang jauh cukup diperbarui sebagian bingkai
      o.sk=(o.sk||0)+dt;if(cd<16||o.sk>(cd<30?.05:.1)){h.pose(this.reduced?0:o.sk);o.sk=0}o.x=x;o.z=z;o.walk=!!mv;o.action=h.workerAction}}
  pick(ray,maxDist=Infinity,room=null){let best=null,near=maxDist;for(const o of this.active){if(!o.h.root.visible||indoor(o.x,o.z)!==room)continue;const p=o.h.root.position;this.box.min.set(p.x-.34,p.y,p.z-.34);this.box.max.set(p.x+.34,p.y+1.9,p.z+.34);const v=ray.intersectBox(this.box,this.tmp);if(!v)continue;const d=v.distanceTo(ray.origin);if(d<near&&d<30){near=d;best=o.w}}return best}
}
