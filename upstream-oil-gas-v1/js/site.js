// Tata kawasan NDC Upstream Oil & Gas: posisi alat, gedung, zona, titik berhenti Boy, jalur pejalan kaki, dan pencarian rute.
import {EQUIP} from './data-equip.js';
import {HOT} from './hot.js';
const PI=Math.PI,Q=PI/2;
export {HOT};
// tag: [x, z, rotasi]. Utara jalan: sumur, gathering, separasi, heater, dehidrasi, gas. Selatan jalan: ruang kendali, laboratorium, air limbah, tangki, dan dermaga.
export const PLACE={
'HS-01':[-139.6,22,PI],'HS-04':[-127.4,24.6,PI],'HS-05':[-146.5,10.2,Q],'HS-03':[-98.4,21.8,PI],'HS-02':[-79,15.6,PI],
'SR-01':[-93,-77,0],'WH-SRP':[-88.38,-77,0],'R-SRP':[-74,-70,0],'FL-SRP':[-79,-80,0],
'HU-02':[-52.4,-76,0],'WH-HPU':[-44,-76,0],'HU-04':[-44,-76,0],'R-HPU':[-31,-70,0],'FL-HPU':[-36.6,-80,0],
'ES-01':[-12,-74,0],'WH-ESP':[-3,-76,0],'R-ESP':[9,-70,0],'FL-ESP':[4.4,-80,0],'ES-10':[-6.4,-74.6,0],'ES-11':[-6.2,-83.4,0],
'HJ-MR':[26,-67,0],'HJ-MP':[31.6,-67.4,0],'HJ-MW':[37.2,-67,0],'HJ-MG':[42.8,-67,0],'HJ-MO':[48.4,-67,0],'R-HJP':[62,-70,0],'WH-HJP':[54,-78,0],'HJ-09':[26,-75,0],'HJ-03':[43.5,-78,0],'HJ-02':[34.5,-78,0],'HJ-01':[27.4,-87.6,0],'HJ-07':[62.4,-88,0],'HJ-08':[50,-89,0],'FL-HJP':[71,-79,0],
'M-01':[90,-76,0],'V-TEST':[108,-86,0],'MT-O':[103,-70,0],'MT-G':[108,-70,0],'MT-W':[113,-70,0],'M-03':[98.4,-68,0],'M-INJ':[92,-89,0],
'CH-S':[111.5,-15,0],'CH-C':[104,-15,0],'CH-D':[96.5,-15,0],'CH-R':[89,-15,0],'CH-Q':[96,-27,0],'CH-SF':[116.6,-24,0],
'V-HP':[70,-18,0],
'HE-01':[50.6,-13.4,0],'HE-02':[50.6,-21.6,0],'HE-03':[50.6,-29.8,0],'H-01':[34.6,-22,0],'H-05':[25.4,-12.4,0],
'V-LP':[6.4,-17.4,0],'TK-ST':[-9.6,-27,0],'P-CR':[-10,-13,0],
'V-ED':[-29.6,-19,0],'QC-O':[-42.6,-12.4,0],'QC-O-S':[-46.6,-12.6,0],'TK-OFF':[-49.4,-30,0],'P-OFF':[-54.6,-13.4,0],'C-O':[-33.4,-34,0],
'V-HPS':[-67.4,-13,0],'G-Q':[-73.4,-12.4,0],'G-M':[-79.6,-12.4,0],'G-EXP':[-85.6,-12.4,0],'G-FQ':[-91.4,-12.4,0],'G-FS':[-96.4,-13,0],'G-F':[-101.4,-13,0],'F-B':[-107.6,-11.6,0],
'AC-LP':[-69.4,-22.4,0],'V-LPS':[-76.8,-22.4,0],'K-SU':[-82.6,-22.4,0],'K-LP':[-89.2,-22.4,0],'AC-K':[-99.4,-22.4,0],'V-KO':[-107,-22.4,0],
'K-VR':[-67.6,-31.4,0],'GH-L':[-75.8,-31,0],'GH-H':[-83.6,-31,0],'G-COND':[-91.6,-32,0],'G-LC':[-100,-32,0],'V-GD':[-107.4,-31,0],
'G-LQ':[-68,-39.4,0],'G-LE':[-74.4,-39.4,0],'V-CL':[-81,-39.6,0],'F-DET':[-64.6,-10.4,0],
'F-H':[-129.6,-30,0],'F-L':[-129.6,-24,0],'F-KO':[-139,-34,0],'F-CL':[-138,-24,0],'F-ST':[-152,-84,0],'F-PG':[-145.4,-89.6,0],
'W-H':[114.6,12.6,PI],'W-PC':[108.4,12,PI],'W-D':[101.4,13.2,PI],'W-ST':[90.4,13.4,PI],'W-API':[75.4,14.2,PI],'W-INJ':[63,11.6,PI],'W-DEP':[52,13.4,PI],'W-STA':[41,12.6,PI],'W-HOLD':[29,14.4,PI],'W-P':[13.4,12.6,PI],'W-OP':[8.6,11,PI],'W-QC':[4.4,11.8,PI],'W-DIV':[.4,12,PI],'W-GQ':[-3.6,11.8,PI],'W-FQ':[-8.4,11.6,PI],
'W-CLEAN':[114.6,26,PI],'W-DRY':[107,27.4,PI],'W-DRAIN':[99.8,27.4,PI],'W-SC':[91,26.6,PI],'W-WASTE':[82.6,27,PI],'W-DISP':[76,25.4,PI],'TK-SLOP':[66.8,29.4,PI],'W-SLOPQ':[58.6,25.4,PI],'P-SLOP':[53,26,PI],'W-CG':[46,25.6,PI],'W-HYD':[39,25.6,PI],'W-REC':[33.4,26,PI],'W-POL':[28,25.4,PI],'W-SAN':[8,26.6,PI],'W-OUT':[-6,94,0],
'L-01':[-38,27.1,PI],'L-02':[-35.6,27.1,PI],'L-03':[-33.4,27.1,PI],'L-10':[-31.2,27.1,PI],'L-13':[-29,27.1,PI],'L-11':[-26.6,27.1,PI],'L-07':[-24,27.1,PI],'L-05':[-21.8,27.1,PI],'L-04':[-19.6,27.1,PI],'L-08':[-35.4,20.6,PI],'L-06':[-32.6,20.6,PI],'L-12':[-29.8,20.6,PI],'L-09':[-24.8,20.6,PI],'L-14':[-27.4,20.6,PI],'L-15':[-22.2,20.6,PI],
'DCS-01':[-58,22.4,PI],'DCS-02':[-58,27.75,PI],'DCS-03':[-67,27.4,PI],
'U-05':[4.6,68,PI],'U-02':[15.6,63.4,PI],'U-03':[29.4,66.6,PI],'U-04':[43,62,PI],'U-07':[43.6,68.6,PI],'U-06':[49.6,61.6,PI],'U-08':[-1.6,64,PI],'U-01':[56.6,73,PI],
'FR-05':[-68.6,60.6,PI],'M-R':[-62.6,62,PI],'TK-FR':[-88,78,PI],'P-EXP':[-62,72,PI],'M-E':[-51,63,PI],'M-S':[-45.2,61.4,PI],'JET-01':[-50,82,0],'JET-P':[-41.4,82.6,0],'JET-04':[-41,63,PI],'JET-02':[-34,155.6,0],'JET-05':[-29.6,153.4,PI],'JET-03':[-26,172.4,0]};
// titik sorot komponen, relatif terhadap induknya: [dx, y, dz, setengah lebar, setengah tinggi, setengah dalam]
for(const e of EQUIP)if(e.g&&HOT[e.id]){const p=PLACE[e.pa],h=HOT[e.id],c=Math.cos(p[2]),s=Math.sin(p[2]);PLACE[e.id]=[p[0]+h[0]*c+h[2]*s,p[1]-h[0]*s+h[2]*c,p[2]]}
export const NEAR=2.4;
// jalur pejalan kaki tiap zona untuk mendekati alat saat tur: [z jalur, batas x]
export const LANE={1:[-59.8,-104,-68],2:[-59.8,-58,-26],3:[-59.8,-18,14],4:[-59.8,23,74],5:[-59.8,82,116],6:[-6,86,118],7:[-6,62,78],8:[-6,24,56],9:[-6,-14,12],10:[-6,-57,-24],11:[-6,-110,-65],12:[6,-9,118],14:[57,-104,-38]};
export const STOPS=[
{p:[-157,3.6],look:[-149,2.4,6],sub:{1:{p:[-127.4,17.4],look:[-127.4,1.6,24.6]},2:{p:[-98,14.8],look:[-98.4,1.4,21.8]},3:{p:[-98.6,13],look:[-91,1.4,22]},4:{p:[-80,6.6],look:[-79,1.8,15.6]},6:{p:[-143.6,6.2],look:[-146.5,1.2,10.2]}}},
{p:[-86,-59.8],look:[-88,4,-77]},{p:[-44,-59.8],look:[-43,4,-76]},{p:[0,-59.8],look:[2,4,-74]},{p:[48,-59.8],look:[50,3.4,-76]},{p:[96,-59.8],look:[98,3,-78]},
{p:[100,-6],look:[100,2,-16]},{p:[70,-6],look:[70,3.6,-18]},{p:[43,-6],look:[43,4,-22]},{p:[0,-6],look:[0,3.6,-19]},{p:[-34,-6],look:[-33,3.4,-19]},{p:[-84,-6],look:[-85,3.2,-24]},
{p:[62,6],look:[60,2.4,16],sub:{8:{p:[-6,55.4],look:[-6,.6,96]}}},
{p:[-34,17.2],look:[-36,1.1,27],sub:{1:{p:[-33.6,17.6],look:[-34,1.1,27]},2:{p:[-35.4,17.4],look:[-35.4,1.1,20.6]},3:{p:[-26,17.4],look:[-25,1.2,24]},4:{p:[-62,17.8],look:[-67,1.6,27.4]},5:{p:[-56,17.6],look:[-58,1.8,27.7]},6:{p:[28,57],look:[29,2.6,66]},7:{p:[40,57],look:[43,1.4,66]}}},
{p:[-66,57],look:[-78,6,76],sub:{5:{p:[-29,134],look:[-30,6,158]},6:{p:[-29,147],look:[-26,6,170]},7:{p:[-29,128],look:[-34,3,155]}}}];
export const BUILD=[{n:'brief',x0:-143,x1:-118,z0:11,z1:26},{n:'safety',x0:-108,x1:-87,z0:11,z1:24},{n:'ccr',x0:-72,x1:-44,z0:11,z1:28},{n:'lab',x0:-40,x1:-18,z0:11,z1:28},{n:'elec',x0:50,x1:63,z0:64,z1:75}];
export const indoor=(x,z)=>{for(const b of BUILD)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)return b.n;return null};
// daerah zona: [x0, x1, z0, z1, indeks zona]
export const AREA=[[-178,-75,4.6,50,0],[-178,-111,-14,4.6,0],[-111,-63,-106,-53,1],[-63,-21,-106,-53,2],[-21,18.5,-106,-53,3],[18.5,77,-106,-53,4],[77,123,-106,-53,5],[82,123,-50,4.6,6],[58,82,-50,4.6,7],[20,58,-50,4.6,8],[-19,20,-50,4.6,9],[-62,-19,-50,4.6,10],[-111,-62,-50,4.6,11],[-176,-122,-106,-14,11],[-14,123,4.6,50,12],[-13.5,-2.6,50,100,12],[-75,-14,4.6,50,13],[-2.6,66,50,92,13],[-111,-13.5,50,96,14],[-76,24,96,182,14]];
export const zoneAt=(x,z)=>{for(const a of AREA)if(x>=a[0]&&x<a[1]&&z>=a[2]&&z<a[3])return a[4];return x<-111?0:-1};
// wilayah yang boleh dijalani pengunjung
export const WALK=[[-172,122.6,-62.6,58.6],[-111,63,58,60],[-108,121,-97,-62],[52,61,60,74],[-34,-24.6,58,144],[-62,8,144.2,149.4]];
export const DECK={x0:-74,x1:22,z0:142,z1:161,bx0:-38,bx1:-20.4,bz0:92};
export const onDeck=(x,z)=>false;
const H=[[-6,-116,121.5],[6,-152,121.5],[-59.8,-108,121.5],[57,-108,61],[21.3,-13,121.5]],V=[[-62,-59.8,6],[18.5,-59.8,21.3],[121.5,-59.8,21.3],[-114,-6,6],[-13,6,57],[-108,30,57],[-29,57,147]];
const EX=[[-178,3.4,-157,3.4],[-157,3.4,-152,6],[-131,6,-131,17.6],[-131,17.4,-124,17.4],[-98,6,-98,19],[-103,14.8,-91.4,14.8],[-58,6,-58,18.6],[-68,18.6,-49,18.6],[-31,6,-31,17],[-37,17,-20,17],[-20,17,-20,24],[-37.4,24,-20,24],[-108,30,-111,30],[-111,30,-111,6],[-60,147,6,147],[56.6,57,56.6,71]];
export const SEGS=[...H.map(([z,a,b])=>[a,z,b,z]),...V.map(([x,a,b])=>[x,a,x,b]),...EX];
// lubang pada permukaan tanah [x0, x1, z0, z1]
export const PITS=[[40.6,46.6,67.2,70]];
const N=[],E=[];const node=(x,z)=>{let i=N.findIndex(n=>Math.hypot(n[0]-x,n[1]-z)<.6);if(i<0){i=N.length;N.push([x,z]);E.push([])}return i};const link=(a,b)=>{if(a===b)return;const d=Math.hypot(N[a][0]-N[b][0],N[a][1]-N[b][1]);E[a].push([b,d]);E[b].push([a,d])};
for(const s of SEGS){const P=[[s[0],s[1]],[s[2],s[3]]];const dx=s[2]-s[0],dz=s[3]-s[1],L2=dx*dx+dz*dz||1;for(const q of SEGS){if(q===s)continue;const ex=q[2]-q[0],ez=q[3]-q[1],D=dx*ez-dz*ex;if(Math.abs(D)>1e-6){const u=((q[0]-s[0])*ez-(q[1]-s[1])*ex)/D,v=((q[0]-s[0])*dz-(q[1]-s[1])*dx)/D;if(u>-.001&&u<1.001&&v>-.02&&v<1.02)P.push([s[0]+dx*u,s[1]+dz*u])}for(const e of[[q[0],q[1]],[q[2],q[3]]]){const u=((e[0]-s[0])*dx+(e[1]-s[1])*dz)/L2;if(u>=0&&u<=1&&Math.hypot(s[0]+dx*u-e[0],s[1]+dz*u-e[1])<.7)P.push(e)}}P.sort((a,b)=>((a[0]-b[0])*dx+(a[1]-b[1])*dz));let p=-1;for(const q of P){const i=node(...q);if(p>=0)link(p,i);p=i}}
const snap=(x,z)=>{const r=indoor(x,z);let b=null,bd=1e9;for(const s of SEGS){const dx=s[2]-s[0],dz=s[3]-s[1],L=dx*dx+dz*dz||1,u=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/L)),px=s[0]+dx*u,pz=s[1]+dz*u;const d=Math.hypot(px-x,pz-z)+(indoor(px,pz)!==r?25:0);if(d<bd){bd=d;b={p:[px,pz],s}}}return b};
// rute terpendek menyusuri jalur hijau. Hasil: daftar titik termasuk tujuan
export function route(x0,z0,x1,z1){const a=snap(x0,z0),b=snap(x1,z1);const on=(i,s)=>{const[x,z]=N[i],dx=s[2]-s[0],dz=s[3]-s[1],L=dx*dx+dz*dz||1,u=((x-s[0])*dx+(z-s[1])*dz)/L;return u>-.02&&u<1.02&&Math.hypot(s[0]+dx*u-x,s[1]+dz*u-z)<.7};
  const same=a.s===b.s;const dist=new Float64Array(N.length).fill(1e9),prev=new Int32Array(N.length).fill(-1),done=new Uint8Array(N.length);N.forEach((n,i)=>{if(on(i,a.s))dist[i]=Math.hypot(n[0]-a.p[0],n[1]-a.p[1])});
  for(;;){let u=-1;for(let i=0;i<N.length;i++)if(!done[i]&&dist[i]<1e9&&(u<0||dist[i]<dist[u]))u=i;if(u<0)break;done[u]=1;for(const[v,d]of E[u])if(dist[u]+d<dist[v]){dist[v]=dist[u]+d;prev[v]=u}}
  let e=-1,bd=same?Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1]):1e9;N.forEach((n,i)=>{if(on(i,b.s)){const d=dist[i]+Math.hypot(n[0]-b.p[0],n[1]-b.p[1]);if(d<bd){bd=d;e=i}}});const P=[];for(let i=e;i>=0;i=prev[i])P.unshift([...N[i]]);const O=[a.p,...P,b.p,[x1,z1]].map(q=>[...q]),out=[];let q=[x0,z0];for(const p of O)if(Math.hypot(p[0]-q[0],p[1]-q[1])>.35){out.push(p);q=p}if(!out.length)out.push([x1,z1]);return out}
export const pathLen=(x,z,L)=>{let n=0;for(const p of L){n+=Math.hypot(p[0]-x,p[1]-z);[x,z]=p}return n};

