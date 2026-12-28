// Dasar model 3D pembangkit (meter). shell = kulit luar, int = isi, grp = komponen bernama.
import * as T from 'three';
import {C} from './kit.js';
export const PI=Math.PI,W=0xffffff,HB=.8;
// media aliran pada model: [warna, nama]
export const F={fg:[0xe0a010,'Gas alam'],ai:[0x3fa9ea,'Udara'],ca:[0x2f7fd0,'Udara pendingin sudu'],hg:[0xff5a2a,'Gas panas'],eg:[0xc9713a,'Gas buang'],cd:[0x25a5c4,'Kondensat'],fw:[0x1f6ff0,'Air umpan'],bw:[0x4a6ad8,'Air drum'],wm:[0x8fa4ea,'Campuran air dan uap'],sh:[0xf03a78,'Uap HP'],hr:[0xff7a30,'Uap hot reheat'],cr:[0xd0a050,'Uap cold reheat'],si:[0xb85ad8,'Uap IP'],sl:[0x9a8af0,'Uap LP'],xs:[0xa9bbd0,'Uap bekas turbin'],gs:[0xc09ac4,'Uap penyekat poros'],av:[0x62cde0,'Udara luar'],aw:[0xffa070,'Udara hangat'],nc:[0xb0bcc6,'Udara tak terkondensasi'],ac:[0x2fc48a,'Air pendingin bantu'],lo:[0xc9a02a,'Minyak pelumas'],ia:[0x7fc05a,'Udara bertekanan'],rw:[0x5fae98,'Air baku'],dm:[0x45c0ff,'Air demin'],ch:[0xe05aa0,'Bahan kimia'],ef:[0xa870c0,'Air limbah'],ow:[0x4a3420,'Minyak'],bd:[0x9a84c0,'Blowdown'],sn:[0x9aa050,'Limbah sanitasi'],st:[0x62bfe6,'Air hujan'],fr:[0xf04040,'Air pemadam'],el:[0xffd21f,'Listrik (lambang)'],ht:[0xff8a3a,'Panas'],mf:[0xb070f0,'Medan magnet'],sf:[0x6a7078,'Putaran'],
tw:[0x25a5c4,'Air'],ww:[0xe0a010,'Fluida yang diukur'],od:[0x9fb046,'Gas di udara'],sg:[0xb060d0,'Sinyal'],lt:[0xffd84a,'Cahaya'],ox:[0xe8453a,'Ion atau oksigen'],bg:[0xe0a010,'Gas alam'],cn:[0xc03f74,'Reject'],it:[0x45c0ff,'Permeat'],iw:[0x5fae98,'Air umpan RO'],sd:[0x4a3420,'Cairan drain'],oi:[0x4a3420,'Minyak']};
F.rn=[0x3a8fd8,'Air hujan'];F.pg=[0xc2408a,'Gas pilot'];F.gl=[0x8f9a1c,'Gas LP'];F.gq=[0x5f8f86,'Gas selimut'];
export const fl=(k,p,f,o={})=>{f=k.rm?.[f]||f;k.flow(p,F[f][0],{nm:F[f][1],...o})};
export const B={};
// pemetaan ulang media untuk model yang dipakai lebih dari satu layanan
export const wrapM=(n,m)=>{const f=B[n];B[n]=(k,o={})=>{const r=k.rm;k.rm={...m,...(o._m||{})};f(k,o);k.rm=r}};
export const lat=(k,pts,mat,col,x=0,y=0,z=0,s=48)=>{const P=[];pts.forEach((p,i)=>{P.push(p);if(i&&i<pts.length-1)P.push([p[0],p[1]])});return k.lathe(P,mat,col,x,y,z,{s:k.seg<1?Math.max(20,Math.round(s*k.seg)):s,u:Math.max(...pts.map(p=>p[0]))})};
export const disc=(k,r,mat,y,col=W,x=0,z=0)=>k.cyl(r,.02,mat,col,x,y,z,0,0,0,{s:k.seg<1?24:56});
export const crail=(k,R,y,a0=0,a1=PI*2)=>{const n=Math.round((a1-a0)*R/(k.seg<1?2.6:1.7)),P=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;P.push([Math.cos(a)*R,y,Math.sin(a)*R])}k.free(()=>{for(const h of[1.05,.55])k.pipe(P.map(p=>[p[0],y+h,p[2]]),.024,'paint',C.yellow,{seg:5,bend:1});for(let i=0;i<n;i++)k.cyl(.022,1.05,'paint',C.yellow,P[i][0],y+.52,P[i][2],0,0,0,{s:5})})};
export const by=(k,H)=>k.W?HB-H:0;
export const tub=(k,x0,x1,z0,z1,H,wat,o={})=>{const y=by(k,H),t=o.t||.35,cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0,wl=y+H-(o.fb||.32);
  k.shell(()=>{for(const s of[-1,1]){k.box(w+2*t,H,t,'concrete',0xe9e7e0,cx,y+H/2,cz+s*(d/2+t/2));k.box(t,H,d,'concrete',0xe9e7e0,cx+s*(w/2+t/2),y+H/2,cz)}k.box(w+2*t+.1,.09,t+.12,'concrete',W,cx,y+H+.03,z0-t/2);k.box(w+2*t+.1,.09,t+.12,'concrete',W,cx,y+H+.03,z1+t/2);for(const s of[-1,1])k.box(t+.12,.09,d,'concrete',W,cx+s*(w/2+t/2),y+H+.03,cz);
    if(wat&&!o.nowat)k.box(w,.02,d,wat,W,cx,wl,cz)});
  k.int(()=>{k.box(w,.12,d,'concrete',0xc9c5ba,cx,y+.02,cz);if(o.vol)k.box(w-.02,wl-y-.1,d-.02,'water',o.vol,cx,(wl+y)/2,cz)});
  if(o.rail!==false)k.free(()=>k.rail([[x0-t*.6,y+H,z0-t*.6],[x1+t*.6,y+H,z0-t*.6],[x1+t*.6,y+H,z1+t*.6],[x0-t*.6,y+H,z1+t*.6],[x0-t*.6,y+H,z0-t*.6]],1.05,C.yellow,k.seg<1?3:2));return{y,wl,cx,cz}};
const motorV=(k,x,y,z,s=1)=>{k.cyl(.3*s,.18*s,'paint',C.dgrey,x,y+.09*s,z,0,0,0,{s:16});k.cyl(.22*s,.55*s,'paint',0x2f6fae,x,y+.45*s,z,0,0,0,{s:18});k.cyl(.24*s,.1*s,'paint',C.navy,x,y+.76*s,z,0,0,0,{s:18});k.box(.16*s,.18*s,.12*s,'paint',C.dgrey,x+.26*s,y+.45*s,z)};
export {motorV};
// ---------- geometri khusus
const geo=(P,I,U)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U||new Array(P.length/3*2).fill(0),2));if(I)g.setIndex(I);g.computeVertexNormals();return g};
export {geo};
// deret sudu berpenampang melengkung mengelilingi sumbu x
export function blades(x,n,r0,r1,ch,o={}){const{st=.6,tw=.35,cam=.16,th=.09,a0=0,a1=PI*2}=o,P=[],I=[];const US=[0,.35,.7,1],SS=[0,.5,1];
  for(let b=0;b<n;b++){const f=a0+(a1-a0)*b/n,cf=Math.cos(f),sf=Math.sin(f);for(const sd of[1,-1]){const o0=P.length/3;for(const s of SS){const r=r0+(r1-r0)*s,a=st+tw*(s-.5),ca=Math.cos(a),sa=Math.sin(a);for(const u of US){const cx=(u-.5)*ch,cy=cam*ch*4*u*(1-u)+sd*th*ch*(1-Math.abs(2*u-.7)*.8)*.5,dx=cx*ca-cy*sa,t=cx*sa+cy*ca;P.push(x+dx,r*cf-t*sf,r*sf+t*cf)}}
      for(let i=0;i<2;i++)for(let j=0;j<3;j++){const p=o0+i*4+j,q=p+4;sd>0?I.push(p,p+1,q,q,p+1,q+1):I.push(p,q,p+1,q,q+1,p+1)}}}
  return geo(P,I)}
export const row=(k,x,n,r0,r1,ch,col,o)=>k.add(blades(x,k.seg<1?Math.max(8,Math.round(n*.6)):n,r0,r1,ch,o),'steel',col);
// rumah putar berdinding tebal di sekitar sumbu x, bisa terbuka sebagian. prof: [[x, r luar], ...]
export function hull(prof,th,a0=0,a1=PI*2,seg=40){const P=[],I=[],U=[],N=prof.length,S=Math.max(8,Math.round(seg*(a1-a0)/(PI*2)));const pt=(x,r,a)=>P.push(x,Math.sin(a)*r,Math.cos(a)*r);
  for(const q of[0,1])for(let i=0;i<N-1;i++){const[x0,r0]=prof[i],[x1,r1]=prof[i+1],o=P.length/3;for(let j=0;j<=S;j++){const a=a0+(a1-a0)*j/S;pt(x0,r0-q*th,a);pt(x1,r1-q*th,a);U.push(x0,a*r0,x1,a*r1)}for(let j=0;j<S;j++){const p=o+j*2;q?I.push(p,p+2,p+1,p+1,p+2,p+3):I.push(p,p+1,p+2,p+1,p+3,p+2)}}
  for(const[i,s]of[[0,-1],[N-1,1]]){const[x,r]=prof[i],o=P.length/3;for(let j=0;j<=S;j++){const a=a0+(a1-a0)*j/S;pt(x,r,a);pt(x,r-th,a);U.push(r,a,r-th,a)}for(let j=0;j<S;j++){const p=o+j*2;s<0?I.push(p,p+2,p+1,p+1,p+2,p+3):I.push(p,p+1,p+2,p+1,p+3,p+2)}}
  if(a1-a0<PI*2-.01)for(const[a,s]of[[a0,1],[a1,-1]]){for(let i=0;i<N-1;i++){const o=P.length/3,[x0,r0]=prof[i],[x1,r1]=prof[i+1];pt(x0,r0,a);pt(x1,r1,a);pt(x0,r0-th,a);pt(x1,r1-th,a);U.push(x0,r0,x1,r1,x0,r0-th,x1,r1-th);s>0?I.push(o,o+2,o+1,o+1,o+2,o+3):I.push(o,o+1,o+2,o+1,o+3,o+2)}}
  return geo(P,I,U)}
// pelat dengan ketebalan nol tetapi terlihat dari dua sisi, untuk kain, kisi, dan bidang miring
export const ang=(k,x,y,z,col=C.grey)=>k.box(.5,.1,.5,'concrete',W,x,.05,z);
// kaki baja
export const legs=(k,L,h,s=.22,col=0x7f8b95)=>{for(const[x,z]of L){k.ib(x,.1,z,x,h,z,s,col);k.box(s*2.6,.16,s*2.6,'concrete',W,x,.08,z)}};
export const door=(k,x,z,ry=0,h=2.1,col=C.navy)=>k.at(x,0,z,ry,()=>{k.box(1,h,.06,'paint',col,0,h/2+.1,0);k.box(.06,.2,.08,'steel',C.silver,.36,h*.5,.04)});
