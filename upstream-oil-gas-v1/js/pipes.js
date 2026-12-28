// Jaringan pipa dari data aliran: tiap segmen register menjadi satu pipa nyata dengan warna menurut jenisnya.
// Pipa naik di belakang alat, menyusuri rak pipa, lalu turun di alat tujuan. Jalur yang sama dipakai partikel aliran pada mode X-Ray.
import {SUBS,LINKS,ST} from './data-units.js';
import {EQ} from './data-equip.js';
import {PLACE} from './site.js';
// rak: [sumbu, posisi tetap, awal, akhir, tinggi]
export const RACK={N2:['x',-99,-108,120,5.4],N1:['x',-46.6,-142,121,6],S:['x',36.4,-17,120,5.4],T:['x',88.4,-74,-14,4.4],C1:['z',78.6,-99,-46.6,7.2],C2:['z',20.6,-46.6,36.4,7.2],C3:['z',-15.4,36.4,88.4,6.6]};
const RZ={2:'N2',3:'N2',4:'N2',5:'N2',6:'N2',7:'N1',8:'N1',9:'N1',10:'N1',11:'N1',12:'N1',13:'S',14:'S',15:'T'},CH=['N2','C1','N1','C2','S','C3','T'];
const AL={lg:'gs',fu:'gs',pg:'gs',bg:'gs'};// jenis gas yang memakai sambungan gas yang sama
const own=id=>{id=EQ[id].pa||id;return id.startsWith('R-')?'WH-'+id.slice(2):id};
// titik sambung tiap model: [arah i|o|*, jenis aliran, x, y, z, arah keluar x, arah keluar z, tujuan khusus]
const SPR={hj:[.75,3.6,.72],test:[.85,4.6,.72],hp:[1.35,8.4,1],lp:[1.5,8.4,1]},SCR={hp:[.7,3.2],lp:[.7,2.8],ko:[.65,2.6],su:[.7,2.8],fs:[.42,1.7]},CON={pw:[2.6,5.4],off:[3.4,6.6],slop:[3,5.6]};
const ends=(x,y,z=0,k='*')=>[['*',k,-x,y,z,-1,0],['*',k,x,y,z,1,0]];
function ports(e){const m=e.o.m;switch(e.t){
case'wellhd':return[...(m==='hjp'?[['i','pw',-1.2,2.4,0,-1,0],['o','mr',1.2,.98,0,1,0]]:[['o','mp',1.2,m==='esp'?2.4:1.42,0,1,0]]),['i','cm',-1,.45,0,-1,0],...(m==='esp'?[['o','lg',0,.45,-1.15,0,-1]]:[])];
case'flowln':return[['i','mp',-3.2,.95,0,-1,0],['o','mp',3.2,.95,0,1,0],['i','cm',1.9,2.05,0,0,0]];
case'oilln':return[['i','co',-2.6,.95,0,-1,0],['o','co',2.6,.95,0,1,0],['i','cm',1.3,1.95,0,0,0]];
case'conetk':{const[r,H]=CON[m];return[['i','*',-.5,H+r*.2+.7,-r-.6,0,-1],['o','*',-r-1,.8,0,-1,0]]}
case'cartflt':return[['i','*',-2,2.85,0,-1,0],['o','*',2,.45,-.7,1,0]];
case'triplex':return[['i','*',-2.2,.75,-1.6,0,-1],['o','*',-2.75,1.45,-1.6,0,-1]];
case'sep3':{const[r,L,S]=SPR[m],y=r+1.35,h=L/2,w=h*.42,b=r>1;return[['i','*',-h-.9,y+r*.45,0,-1,0],['o','gs',b?h+1.4:h-.9*S,y+r+1.1,-r-.6,b?1:0,b?0:-1],['o','co cc',b?h+1.7:h+.9,b?.9:.55,b?-1.2:0,b?0:1,b?-1:0],['o','ww pw',w-.8,.5,-r-.7,0,-1],['o','rl',-L*.3-.5,y+r+1.6,0,0,0]]}
case'condsk':return[['i','*',-2.05,1.2,0,-1,0],['o','pw',2.6,1.2,.35,1,0],['o','ww',2.6,1.2,-.35,1,0]];
case'meter':return ends(1.7,1);case'meter2':return[...ends(1.7,1,.6,'pw'),...ends(1.7,1,-.6,'ww')];
case'bnd':return m==='limbah'?[['i','*',-.3,1.6,-.1,0,0]]:ends(1.6,.95);
case'manifold':return[['i','mp',-3.6,.6,1.9,0,1],['i','mp',-1.2,.6,1.9,0,1],['i','mp',1.2,.6,1.9,0,1],['i','co',5,.6,1.9,0,1],['o','mp',3.2,2.6,-1.9,0,-1,'V-TEST'],['o','*',6,1,-1.2,1,0,'M-INJ']];
case'injpt':return[['i','mp ww',-2.8,1.1,0,-1,0],['i','co cx so',-2.2,1.1,-1.1,0,-1],['i','co cx so',-1.8,1.1,-1.1,0,-1],['i','cm',-1.2,2.2,0,0,0],['o','*',2.8,1.1,0,1,0]];
case'chem':return[['o','*',2.5,1.6,-1.5,0,-1]];
case'he':return[['i','cc',-3,.45,-1.5,0,-1],['o','cc',-3,2.95,-1.5,0,-1],['i','ch',2.6,2.95,-1.5,0,-1],['o','ch co',-1.8,.45,-1.5,0,-1]];
case'dheater':return[['i','cc',-3.1,.8,-2.8,0,-1],['o','*',3.1,.8,-2.8,0,-1],['i','gs',1.6,1.2,3.2,1,0]];
case'closedtk':return[['i','*',-.5,.8,-3.4,0,-1],['o','co',3.6,1.5,0,1,0],['o','gs',.6,8.1,-3.6,0,-1],['o','rl',1.3,7.8,.4,0,0]];
case'pumpset':return[['i','*',-3.4,.8,-1,-1,0],['o','*',3,2,-1.2,1,0]];case'pumpset3':return[['i','*',-5.6,.8,-1,-1,0],['o','*',5.6,2,-1.2,1,0]];
case'pump':return[['i','*',-1.9,.8,-.9,0,-1],['o','*',-.72,2,-.9,0,-1]];
case'edh':return[['i','*',-6.2,.7,-1.9,0,-1],['o','ch',-.05,5.65,-2.1,0,-1],['o','ww',4.4,.55,-2.1,0,-1],['o','rl',.9,6.25,0,0,0]];
case'gate':return ends(1.9,.95,.1);case'pcv':return ends(2,1);case'regskid':return ends(2.4,1);case'mskid':return ends(3.2,1.1);case'jpipe':return ends(3,1.2);case'wsta':return[['i','*',-3.3,2.6,0,-1,0],['o','*',3.3,1.7,0,1,0]];
case'fincool':return[['i','*',-4.3,5.2,-1.9,0,-1],['o','*',4.2,.8,-1.9,0,-1]];
case'scrub':{const[r,L]=SCR[m],b=1.25,y=b+L/2;return[['i','*',-r-1,y-L*.12,0,-1,0],['o','gs',r+1,b+L+r*.5+.55,-.8,0,-1],['o','cd',r+.9,.5,-.8,0,-1]]}
case'recip':return[['i','*',-2.4,2.45,-2.2,0,-1],['o','*',1.3,.62,-2.4,0,-1]];case'vrus':return[['i','*',-3,1.5,0,-1,0],['o','*',.2,2.3,-1.5,0,-1]];
case'gashd':case'wathd':return[-2,-2/3,2/3,2].map(x=>['*','*',x,2.3,-1,0,-1]);case'relhd':case'vaphd':return[-2,0,2].map(x=>['*','*',x,2.3,-1,0,-1]);
case'gcond':return[['i','*',-3,1.4,0,-1,0],['o','*',-3,(m==='l'?4.2:6)+1.8,-1,0,-1]];
case'hdrum':{const ko=m==='ko',r=ko?1.15:.62,L=ko?5:2.8,y=r+.9;return[['i','*',-L*.36,y+r+.7,-r-.6,0,-1],['o','cd',L*.2,.4,-r-.6,0,-1],['o','rl',L*.36,y+r+1.3,-r-.6,0,-1]]}
case'divert':return[['i','*',-1.2,1,0,-1,0],['o','*',0,1,-1.2,0,-1]];
case'degas':return[['i','*',-4,3,0,-1,0],['o','ww',2.4,.5,-2.25,0,-1],['o','vp',1.6,4.75,-2.25,0,-1]];
case'strap':return[['i','*',-4.9,.4,0,-1,0],['o','ww',5,.4,0,1,0],['o','sd',-2.3,1.1,-2.4,0,-1]];
case'sclass':return[['i','*',-3.4,1.3,0,-1,0],['o','ww',-1.6,1.1,-1.6,0,-1],['o','sd',1.95,.5,-.6,0,-1]];
case'waste':return[['i','*',-1.7,2.6,-1.4,0,-1,'W-SC'],['i','*',1.5,2.6,-1.4,0,-1,'W-API']];
case'apisep':return[['i','*',-8.2,.4,0,-1,0],['o','ww',8.2,.4,0,1,0],['o','so',5,.5,3.6,0,1],['o','sd',-5.4,.5,-3.4,0,-1]];
case'igf':return[['i','*',-6.6,1.75,0,-1,0],['o','ww',6.7,1.25,0,1,0],['o','so',4.1,.4,2.2,0,1],['o','vp',5.1,3.75,-1.8,0,-1]];
case'hold2':return[['i','ww',-4.5,1.7,-2.7,0,-1],['i','ex',4.5,1.7,-2.7,0,-1],['o','ww',-2.1,.6,-3,0,-1],['o','ex',2.1,.6,-3,0,-1]];
case'sump':return m==='p'?[['i','*',-3,.3,0,-1,0],['o','*',1.6,1.6,-1.8,0,-1]]:[['i','*',-3,.3,0,-1,0],['o','*',3,.3,0,1,0]];
case'froof':return[['*','ca',-13.4,1,-3,0,0],['*','ca',13.4,1,-3,0,0],['o','od',2.2,.4,13.4,0,1],['o','rw od',7,.4,15,0,1]];
case'cdrain':return[['i','*',-1.2,3.3,-1.6,0,-1],['o','so',.7,2.8,-1.6,0,-1]];
case'board':return[['i','*',-.8,2.75,-.1,0,0],['i','*',.8,2.75,-.1,0,0]]}
return null}
const VIA={S025:'HJ-MP',S032:'HJ-MP'};
export function network(box){// box: kotak alat menurut tag
  const use={},alloc=(r,a,b)=>{if(a>b)[a,b]=[b,a];const L=use[r]??=[];let k=0;for(;;k++){const q=L[k]??=[];if(!q.some(([c,d])=>a<d+.7&&b>c-.7)){q.push([a,b]);break}}return{off:(k%7-3)*.34,y:RACK[r][4]+.24+Math.floor(k/7)*.62}};
  const ids=Object.keys(box),out=[],P_={},cnt={};let E=[...SUBS.flatMap(s=>s.e),...LINKS].filter(e=>e.f);
  E=E.flatMap(e=>VIA[e.f]?[{...e,b:VIA[e.f]},{...e,a:VIA[e.f]}]:[e]);
  const wp=(id)=>P_[id]??=(ports(EQ[id])||[['*','*',0,1,(box[id].min.z-PLACE[id][1])*(Math.cos(PLACE[id][2])>=0?1:-1),0,-1]]).map(q=>{const[p,z,ry]=PLACE[id],c=Math.cos(ry),s=Math.sin(ry);return{io:q[0],k:q[1],x:p+q[2]*c+q[4]*s,y:q[3],z:z-q[2]*s+q[4]*c,ox:Math.round(q[5]*c+q[6]*s),oz:Math.round(-q[5]*s+q[6]*c),to:q[7],n:0,id}});
  const cand=(id,io,t,o)=>{const L=wp(id).filter(p=>(p.io==='*'||p.io===io)&&(p.k==='*'||p.k.split(' ').some(k=>k===t||k===AL[t]))&&(!p.to||p.to===o));return L.length?L:wp(id)};
  const free=(id,x,z0,z1,y)=>ids.every(q=>{const b=box[q];return q===id||b.max.y<y-.3||x+.25<b.min.x||x-.25>b.max.x||Math.max(z0,z1)<b.min.z||Math.min(z0,z1)>b.max.z});
  const clear=(a,b,Q)=>{for(let i=1;i<Q.length;i++){const p=Q[i-1],q=Q[i];for(const id of ids){const c=box[id],m=id===a||id===b?.5:-.12;if(Math.max(p[0],q[0])>c.min.x+m&&Math.min(p[0],q[0])<c.max.x-m&&Math.max(p[2],q[2])>c.min.z+m&&Math.min(p[2],q[2])<c.max.z-m&&Math.min(p[1],q[1])<c.max.y&&Math.max(p[1],q[1])>c.min.y)return false}if([-6,6,21.3,-59.8,57].some(v=>(p[2]-v)*(q[2]-v)<0||Math.abs(p[2]-v)<1.1))return false}return true};
  const legs_={};// jarak antar pipa rendah
  for(const e of E){const o={e,t:e.t,c:parseInt(ST[e.t][1].slice(1),16),r:e.t==='cm'?.04:ST[e.t][2]==='m'?.13:.085},a=own(e.a),b=own(e.b),k=e.a+'>'+e.b;out.push(o);
    if(k==='W-FQ>W-OUT'){o.pts=[[-10.1,1,11.6],[-10.9,.6,11.8],[-10.9,.6,54.6],[-10.9,-.5,55.4],[-10.9,-.5,58.6],[-10.9,.6,59.4],[-10.9,.6,88],[-6,.9,89.4],[-6,.9,91.4]];o.own=1;continue}
    if(k==='F-PG>F-ST'){o.pts=[[-147,.95,-89.6],[-147.9,.95,-89.6],[-147.9,.45,-89.6],[-150.1,.45,-89.6],[-150.1,.45,-86.6],[-150.1,1.05,-86.6],[-150.1,1.05,-86]];o.own=1;continue}
    if(k==='F-KO>F-ST'){o.pts=[[-137.2,4.5,-35.75],[-137.2,4.5,-66],[-152,4.5,-78],[-152,1.6,-82.4]];o.own=1;continue}
    if(k==='JET-01>JET-02'){o.pts=[[-47,1.2,82],[-45.6,1.2,82],[-45.6,.75,90],[-36,.75,93.4],[-36,.75,150],[-34,1,152.6]];o.own=1;continue}
    if(a===b||!box[a]||!box[b]||e.t==='ho'||e.b==='JET-03'||e.f==='S157'||e.f==='S174')continue;// S157 nonaktif tidak punya pipa, S174 dipindahkan dengan wadah
    let best=null,bd=1e9;for(const p of cand(a,'o',e.t,b))for(const q of cand(b,'i',e.t,a)){if(p===q)continue;const d=Math.hypot(p.x+p.ox-q.x-q.ox,p.z+p.oz-q.z-q.oz)+(p.n+q.n)*9;if(d<bd){bd=d;best=[p,q]}}const[p,q]=best;const sh=(u)=>{const n=u.n++,m=(n%2?-1:1)*Math.ceil(n/2)*.3;return{...u,x:u.x+(u.oz||!u.ox?m:0),z:u.z+(u.ox?m:0)}},A=sh(p),B=sh(q),L=.45;
    const A0=[A.x,A.y,A.z],B0=[B.x,B.y,B.z],A1=[A.x+A.ox*L,A.y,A.z+A.oz*L],B1=[B.x+B.ox*L,B.y,B.z+B.oz*L],D=Math.hypot(A1[0]-B1[0],A1[2]-B1[2]);
    // garis lurus bila kedua sambungan berhadapan
    if(A.ox&&B.ox===-A.ox&&Math.abs(A.z-B.z)<.25&&(B.x-A.x)*A.ox>0&&D<14&&clear(a,b,[A0,B0])){o.pts=Math.abs(A.y-B.y)<.02?[A0,B0]:[A0,[(A.x+B.x)/2,A.y,A.z],[(A.x+B.x)/2,B.y,B.z],B0];o.low=1;continue}
    if(D<13){const lk=Math.round(A1[0]/6)+','+Math.round(A1[2]/6),n=legs_[lk]=(legs_[lk]??-1)+1;let ok=0;for(const h of[.34+(n%3)*.26,3.3+(n%3)*.3])for(const w of[0,1]){const Q=[A0,A1,[A1[0],h,A1[2]],w?[A1[0],h,B1[2]]:[B1[0],h,A1[2]],[B1[0],h,B1[2]],B1,B0];if(clear(a,b,Q)){o.pts=Q;o.low=h<1.2;ok=1;break}else if(ok)break}if(ok){o.pts=o.pts.filter((p,i,T)=>!i||Math.hypot(p[0]-T[i-1][0],p[1]-T[i-1][1],p[2]-T[i-1][2])>.05);continue}}
    const za=RZ[EQ[a].z],zb=RZ[EQ[b].z],br=(id,u,rk)=>{const R=RACK[rk],j=cnt[id]=(cnt[id]??-1)+1,y=R[4]+1.9+(j%3)*.22;let x=u[0];for(let k=0;k<44;k++){const c=u[0]+(k%2?1:-1)*Math.ceil(k/2)*.6;if(free(id,c,u[2],R[1],y)){x=c;break}}return{x,y,u}},U=br(a,A1,za),V=br(b,B1,zb);
    const i0=CH.indexOf(za),i1=CH.indexOf(zb),step=i1>=i0?1:-1,seq=[];for(let i=i0;;i+=step){seq.push(CH[i]);if(i===i1)break}
    const P=[A0,A1,[A1[0],U.y,A1[2]]];if(Math.abs(U.x-A1[0])>.1)P.push([U.x,U.y,A1[2]]);o.i0=P.length-1;
    let cx=U.x,cz=0;seq.forEach((r,i)=>{const R=RACK[r];if(R[0]==='x'){const tx=i===seq.length-1?V.x:RACK[seq[i+1]][1],s=alloc(r,cx,tx);const z=R[1]+s.off;if(i===0)P.push([cx,U.y,z],[cx,s.y,z]);else P.push([cx,s.y,z]);P.push([tx,s.y,z]);cx=tx;cz=z;o.ry=s.y}else{const n=RACK[seq[i+1]],tz=n[1],s=alloc(r,cz,tz),x=R[1]+s.off;const l=P[P.length-1];l[0]=x;P.push([x,s.y,cz],[x,s.y,tz]);cx=x;cz=tz}});
    P.push([V.x,V.y,P[P.length-1][2]],[V.x,V.y,B1[2]]);if(Math.abs(V.x-B1[0])>.1)P.push([B1[0],V.y,B1[2]]);P.push(B1,B0);
    o.pts=P.filter((p,i)=>!i||Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1],p[2]-P[i-1][2])>.05)}
  return out}
