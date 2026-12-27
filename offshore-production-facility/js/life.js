// Kehidupan di anjungan: kru yang berbicara, bekerja, makan, bermain, dan berjalan. Orang fiktif, tidak meniru orang nyata.
import * as T from 'three';
import {Human,peopleReady} from './avatar.js';
import {ROLE,PPE} from './people.js';
import {Agent} from './walk.js';
import {KARIR} from './cerita.js';
const PI=Math.PI,Q=PI/2,SK=[0xf2d6bf,0xe2b893,0xcf9e78,0xf5dfcd,0xd8a884],HJ=[0x1f6b6b,0x24466f,0x7a2f4a,0x5a5a62,0x6d5a8a];
// [peran, wanita, x, z, arah hadap, kegiatan, dy]; bicara = pasangan yang bergantian berbicara
const S=[
 {k:'s',c:[424,124],p:[['LB',1,431.4,127.15,PI,'',0,'Penerima tamu'],['KP',0,417.6,125.9,2.2,''],['HS',1,418.9,125.0,-.9,'brief'],['PE',0,414.46,121.42,0,'duduk',.07],['KM',1,416.46,121.42,0,'duduk',.07],['OP',0,415.13,123.42,0,'duduk',.07]],b:[[1,2],[3,4]],a:''},
 // pengarahan sebelum berangkat, di tepi kendaraan, dan ruang induksi di anjungan
 {k:'s2b',p:[['KP',0,407.55,101.75,.62,'brief',0,'Bagas, kru kapal'],['OP',0,409.5,102.48,PI,'duduk',.07,'Peserta kunjungan'],['LB',1,408.6,102.48,PI,'duduk',.07,'Peserta kunjungan'],['PE',1,408.6,103.48,PI,'duduk',.07,'Peserta kunjungan']],b:[]},
 {k:'s2h',p:[['KH',0,407.55,101.75,.62,'brief',0,'Yoga, kru heliport'],['MK',0,409.5,102.48,PI,'duduk',.07,'Peserta kunjungan'],['PE',1,408.6,102.48,PI,'duduk',.07,'Peserta kunjungan'],['LB',0,408.6,103.48,PI,'duduk',.07,'Peserta kunjungan']],b:[]},
 {k:'s3b',p:[['KP',0,385.7,113.3,1.7,'wave9',0,'Bagas, kru kapal'],['LB',1,390.9,112.6,-1.3,'',0,'Peserta kunjungan'],['OP',0,391.9,111.6,-1.2,'',0,'Peserta kunjungan']],b:[]},
 {k:'s3h',p:[['KH',0,431.3,83.2,-.9,'wave9',0,'Yoga, kru heliport'],['PE',1,426.4,87.2,2.2,'',0,'Peserta kunjungan'],['MK',0,425.6,86.1,2.1,'',0,'Peserta kunjungan']],b:[]},
 {k:'i',p:[['HS',1,-47.95,2.95,2.0,'brief',0,'Laras, petugas keselamatan'],['MK',0,-45.6,-.9,-Q,'duduk',.05,'Peserta induksi'],['LB',1,-44.25,-.9,-Q,'duduk',.05,'Peserta induksi'],['OP',0,-42.9,-1.75,-Q,'duduk',.05,'Peserta induksi'],['PE',0,-44.25,1.75,-Q,'duduk',.05,'Peserta induksi']],b:[]},
 {k:'h',c:[-44,5],p:[['OP',0,-43.8,5.4,-2.2,'wave',0,'Kepala fasilitas'],['KH',0,-42.4,6.9,-2.3,'radio'],['HS',1,-45.4,6.6,-2.6,'']],b:[]},
 {k:'b',c:[-6,19.5],p:[['KP',0,-5.4,19.2,-Q,'wave',0,'Kru boat landing'],['OP',0,-4.3,20.1,-Q,'',0,'Kepala fasilitas']],b:[]},
 {k:'m',c:[-16.5,8],r:1,p:[['HS',1,-16.5,6.7,0,'brief'],['OP',0,-15.3,8,-Q,'note'],['MK',0,-17.7,8,Q,''],['LS',0,-16.2,9.3,PI,'']],b:[[0,1],[0,2],[0,3]]},
 {k:'l1',c:[-31,3.6],p:[['CC',0,-34.4,1.2,Q*.8,'',0,'Serah terima giliran'],['CC',1,-33.2,1.9,-Q*1.25,'note',0,'Serah terima giliran'],['PE',1,-29.2,1.2,Q,'type'],['PE',0,-29.2,4.9,Q,'']],b:[[0,1],[2,3]]},
 {k:'l0',c:[-27,-8.6],p:[['LB',1,-27.2,-8.9,1.3,'sample'],['KM',0,-26.0,-8.5,-1.5,'note']],b:[[0,1]]},
 {k:'l2',c:[-27,7],p:[['OP',0,-27.3,6.55,PI,'makan',.075],['LS',0,-26.7,6.55,PI,'makan',.075],['HS',1,-27.3,5.25,0,'makan',.075],['MK',0,-26.1,5.25,0,'makan',.075],['LB',1,-26.7,8.75,PI,'makan',.075],['PE',1,-27.3,7.45,0,'makan',.075]],b:[[0,2],[1,3],[4,5]]},
 {k:'l3',c:[-32,-2],p:[['MK',0,-34.35,-2.7,Q,'main'],['IN',0,-30.85,-2.7,-Q,'main'],['KM',1,-30.1,.66,0,'baca',.05],['CR',0,-29.1,.66,0,'duduk',.05]],b:[[2,3]],bola:1},
 {k:'c',c:[-29,-1.5],p:[['MK',0,-32.4,-2.4,PI,'wrench'],['MK',0,-25.9,-2.2,PI,'inspect'],['IN',0,-26.6,.9,-2.4,'']],b:[[1,2]]},
 {k:'u',c:[5,2],r:1,p:[['PE',1,4.4,2,Q,'note'],['OP',0,5.7,2.2,-Q,'']],b:[[0,1]]}];
const J=[{k:'m',r:'OP',f:0,w:[[-17,3.2],[18,2.4],[33,12],[-8,17.6]]},{k:'u',r:'IN',f:1,w:[[-12,1],[16,2.6],[33,-6],[0,17.4]]},{k:'c',r:'MK',f:0,w:[[-18,2],[10,2.6],[18,14],[-14,17]]},{k:'u',r:'LS',f:0,w:[[30,2.6],[-6,2],[-16,-4]]}];
const nk=k=>k[0]==='s'?'s':k;
const code=(r,k)=>k==='i'?'':k==='s'?'l'+(ROLE[r][3]||''):k[0]==='l'?(k==='l0'?'jkn':''):k==='b'||k==='h'?'hl'+ROLE[r][3]:'hk'+(k==='c'?'':'t')+'d'+ROLE[r][3];
// tempat berdiri kru di suatu lantai, supaya pengunjung tidak ditempatkan tepat di depan wajah orang
export const orang=k=>(S.find(s=>s.k===k)?.p||[]).map(p=>[p[2],p[3]]);
export class Life{
  constructor(scene,W,nav,q){Object.assign(this,{scene,W,nav,q});this.on=[];this.pool=[];this.cur='';this.t=0;this.jk=[];this.ball=new T.Mesh(new T.SphereGeometry(.024,12,8),new T.MeshStandardMaterial({color:0xffa030,roughness:.5}));this.ball.visible=false;scene.add(this.ball)}
  get(fem,i){let p=this.pool.find(p=>p.fem===fem&&!p.busy);if(!p){p={fem,h:new Human({kind:'crew',fem,face:fem?i%2:i%4,name:'KRU',role:'',low:this.q.low,skin:SK[i%5]})};this.scene.add(p.h.root);this.pool.push(p)}p.busy=1;p.h.root.visible=true;p.h.seat=false;p.h.talk=0;p.h.speed=0;p.ag=null;return p}
  dress(p,r,k9,i,title){const k=nk(k9);const R=ROLE[r],sm=k==='s';p.h.setWorkerIdentity((sm?'T':'C')+String(i+1).padStart(2,'0'),title||R[0],sm&&r==='LB'?'khaki':R[1],R[2],SK[(i*3+1)%5],HJ[(i*2+1)%5]);p.h.setPPE(sm&&(r==='LB')?'':code(r,k));p.w={r,role:title||R[0],does:KARIR[r]?.[2]||R[4],id:'NDC-L'+(i+1),z:0,ppe:sm&&r==='LB'?'':code(r,k),life:1}}
  load(k){this.cur=k;for(const p of this.on)p.busy=0,p.h.root.visible=false;this.on=[];this.bi=[];this.ball.visible=false;this.sc=null;if(!k||!peopleReady())return;const max=Math.max(this.q.crew*3+(this.q.crew>1?1:0),this.alt||k==='i'?4:0),s=S.find(s=>s.k===k);let y=null;if(s){this.sc=s;let ox=0,oz=0;const g=this.nav.g[k],Y=this.lv(nk(k));if(s.r){const n=this.nav.near(k,...s.c);if(n){ox=g.a+n[0]*.4-s.c[0];oz=g.c+n[1]*.4-s.c[1]}}s.p.slice(0,max).forEach(([r,f,x,z,ry,a,dy,ti],i)=>{x+=ox;z+=oz;if(s.r&&!this.nav.free(k,x,z)){const n=this.nav.near(k,x,z);x=g.a+n[0]*.4;z=g.c+n[1]*.4}const p=this.get(!!f,i);this.dress(p,r,k,i,ti);p.h.root.position.set(x,Y+(dy||0),z);p.h.root.rotation.set(0,ry,0);p.b=ry;p.h.seat=a==='duduk'||a==='makan'||a==='baca';p.h.workerAction=a==='duduk'?'':a;p.i=i;p.act=a;this.on.push(p)});this.bi=s.b.filter(b=>b.every(i=>i<this.on.length))}
    for(const j of J.filter(j=>j.k===k&&!this.alt).slice(0,this.q.crew>2?2:this.q.crew>1?1:0)){const p=this.get(!!j.f,this.on.length+2);this.dress(p,j.r,k,this.on.length,'');p.h.workerAction='';p.ag=new Agent(p.h);p.j=j;p.n=0;p.wait=0;const n=this.nav.near(k,...j.w[0]),g=this.nav.g[k];p.ag.p.set(g.a+n[0]*.4,this.lv(k),g.c+n[1]*.4);p.i=this.on.length;p.act='jalan';this.on.push(p)}}
  lv(k){return this.nav.lvY(k)}
  eye(h,c,dt,k=1){const r=h.root,p=r.position;let a=Math.atan2(c.x-p.x,c.z-p.z)-r.rotation.y;a=((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;const g=Math.abs(a)<1.75?Math.max(-1,Math.min(1,a))*k:0;h.look+=(g-h.look)*Math.min(1,dt*3.5)}
  update(dt,k,v,cam,quiet){this.t+=dt;if(this.alt&&k&&nk(this.alt)===k)k=this.alt;if((k||'')!==this.cur||this.late&&peopleReady()){this.late=!peopleReady();this.load(k||'')}const t=this.t;
    for(const p of this.on){const h=p.h,q=h.root.position,d=Math.hypot(q.x-cam.x,q.y-cam.y,q.z-cam.z);if(d>46){h.root.visible=false;if(!p.ag)continue}else h.root.visible=!(this.fp&&d<1.15);h.setFar(d>15);const dv=Math.hypot(q.x-v.x,q.z-v.z);
      if(p.ag){const a=p.ag;if(!a.path){if((p.wait-=dt)<0){p.n=(p.n+1)%p.j.w.length;const n=this.nav.near(k,...p.j.w[p.n]),g=this.nav.g[k],R=this.nav.route([q.x,q.y,q.z],[g.a+n[0]*.4,q.y,g.c+n[1]*.4]);p.wait=3+Math.random()*4;if(R&&R.length>1)a.go(R,1.35,()=>{h.workerAction='note'})}}else h.workerAction='';a.step(dt,dv<1.5?0:1)}
      // percakapan bergantian, menoleh ke lawan bicara, dan sesekali ke pengunjung yang mendekat
      let talk=0,to=null;for(const b of this.bi)if(b.includes(p.i)){const o=this.on[b[0]===p.i?b[1]:b[0]];to=o.h.root.position;talk=((t*.23+b[0]*.37)%1<.52)===(b[0]===p.i)?1:0;break}
      if(dv<3.4&&(!to||(t+p.i*2)%9<3.4))to=cam;h.talk+=((talk&&!p.ag?p.act==='makan'?.35:.85:0)-h.talk)*Math.min(1,dt*3);h.mouth=talk?Math.max(0,Math.sin(t*9+p.i)*.5+Math.sin(t*14.3)*.35)*.55:h.mouth*.8;if(to)this.eye(h,to,dt,to===cam?1:.85);else h.look+=(Math.sin(t*.27+p.i*2)*.45-h.look)*Math.min(1,dt*2);
      if(p.act==='wave9')h.workerAction=(t%5)<2.6?'wave':'';if(p.act==='wave')h.workerAction=dv<9&&(t%7)<3.2?'wave':'';p.ac=(p.ac||0)+dt;const n=d>26?4:d>13?2:1;if(((p.fr=(p.fr||0)+1)+p.i)%n===0){h.pose(Math.min(.12,p.ac));p.ac=0}}
    // percakapan kru terdengar sekali saat pengunjung mendekat
    const vo={l1:['serah','Operator ruang kendali',0],m:['rapat','Petugas HSSE',0]}[this.sc?.k];if(vo&&!this.told?.has(vo[0])&&this.on[vo[2]]&&!quiet){const q=this.on[vo[2]].h.root.position;if(Math.hypot(q.x-v.x,q.z-v.z)<5&&this.say?.('k-'+vo[0],vo[1]))(this.told??=new Set()).add(vo[0])}
    if(this.sc?.bola&&this.on.length>1){const u=(t*1.05)%2,f=u<1?u:2-u,b=this.ball;b.visible=this.on[0].h.root.visible;const h=Math.abs(Math.sin((u%1)*PI*1.5+.35))*.26;b.position.set(-34+f*2.8,this.lv('l3')+.81+h,-2.7+Math.sin(t*1.7)*.28)}else this.ball.visible=false}
}
