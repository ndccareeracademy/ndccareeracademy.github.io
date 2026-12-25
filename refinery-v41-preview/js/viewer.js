// Penampil 3D satu alat: putar, perbesar, X-Ray, animasi aliran.
import * as T from 'three';
import {Kit,MAT,mergeParts,buildAnim,animate,buildFlow,stepFlow} from './kit.js';
import {B} from './equip3d.js';
import {PLACE} from './world.js';
let sway=1.2,tall=false,t0=0,cutEnd=matchMedia('(prefers-reduced-motion:reduce)').matches,R,scene,cam,G,anims=[],flows=[],vm='utuh',cut=0,plane=new T.Plane(new T.Vector3(0,0,-1),0),zmax=1,zmid=0,run=true,raf=0,yaw=.65,pitch=.32,dist=5,rad=1,cen=new T.Vector3(),idle=0,canvas,last=0,clock=0,cur=null,hasInt=false;
export function initViewer(cv,env){canvas=cv;R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.localClippingEnabled=true;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.95;scene=new T.Scene();
  // latar studio lembut sebagai pantulan
  const s=new T.Scene();const dome=new T.Mesh(new T.SphereGeometry(10,32,16),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){vec3 v=normalize(d);float b=smoothstep(.55,.95,v.y)*2.6+smoothstep(.2,.0,abs(v.x-.6))*smoothstep(-.1,.3,v.y)*1.6;gl_FragColor=vec4(mix(vec3(.30,.34,.40),vec3(.72,.80,.9),v.y*.5+.5)+b,1.);}'}));s.add(dome);const p=new T.PMREMGenerator(R);scene.environment=p.fromScene(s,.03).texture;scene.environmentIntensity=.8;
  const l=new T.DirectionalLight(0xfff2df,2.2);l.position.set(3,5,4);scene.add(l);cam=new T.PerspectiveCamera(34,1,.01,900);
  const P=new Map();let pd=0;cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);idle=0;if(P.size===2){const a=[...P.values()];pd=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])}});
  cv.addEventListener('pointermove',e=>{const q=P.get(e.pointerId);if(!q)return;const dx=e.clientX-q[0],dy=e.clientY-q[1];P.set(e.pointerId,[e.clientX,e.clientY]);idle=0;if(P.size===2){const a=[...P.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);zoom(pd/d);pd=d}else{yaw-=dx*.008;pitch=Math.max(-.5,Math.min(1.45,pitch+dy*.007))}});
  const up=e=>P.delete(e.pointerId);cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',e=>{e.preventDefault();idle=0;zoom(Math.exp(e.deltaY*.0011))},{passive:false})}
export function zoom(k){dist=Math.max(rad*.35,Math.min(rad*6,dist*k));idle=0}
const cache={};
function mf(m,tag){if(tag==='shell'&&vm==='xray'&&m!=='glass')return cache['x'+m]??=Object.assign(MAT[m].clone(),{transparent:true,opacity:.14,depthWrite:false});
  if(tag==='shell'&&vm==='potong'&&m!=='glass')return cache['c'+m]??=Object.assign(MAT[m].clone(),{side:T.DoubleSide,clippingPlanes:[plane]});
  if(tag==='int'&&(m==='oil'||m==='water'))return cache['l'+m]??=Object.assign(MAT[m].clone(),{transparent:true,opacity:.5,depthWrite:false});return MAT[m]}
export function show(id,type){close();cur=[id,type];const k=new Kit(2);B[type](k,PLACE[id]?.[3]||{});hasInt=k.parts.some(p=>p.tag==='int')||k.anims.some(a=>a.tag==='int')||(k.flows.length>0&&k.parts.some(p=>p.tag==='shell'));
  G=new T.Group();const open_=vm!=='utuh';
  for(const tag of['part','shell','int']){if(tag==='int'&&!open_)continue;for(const[m,g]of mergeParts(k.parts.filter(p=>p.tag===tag))){const q=new T.Mesh(g,mf(m,tag));if(tag==='shell'&&vm==='xray')q.renderOrder=9;G.add(q)}}
  anims=buildAnim(k,a=>a.tag!=='int'||open_,mf);anims.forEach(a=>G.add(a.holder));
  const b=new T.Box3(),sb=new T.Box3();for(const p of k.parts){p.g.computeBoundingBox();b.union(p.g.boundingBox);if(p.tag==='shell'&&!p.seg)sb.union(p.g.boundingBox)}if(sb.isEmpty())sb.copy(b);b.getCenter(cen);{const z=b.getSize(new T.Vector3());rad=z.length()/2;tall=z.y>1.9*Math.max(z.x,z.z)}zmax=sb.max.z+.05;zmid=Math.min(.02,sb.max.z*.05);
  flows=k.flows.map(f=>{const q=buildFlow(f);G.add(q.G);q.G.visible=run;return q});scene.add(G);return{flow:flows.length>0,int:hasInt,cols:[...new Set(k.flows.map(f=>f.col))]}}
export function setView(o){if(o.vm&&o.vm!==vm){vm=o.vm;t0=performance.now();if(cur){const r=[yaw,pitch,dist];show(...cur);[yaw,pitch,dist]=r}}if('run'in o)run=o.run;flows.forEach(f=>f.G.visible=run)}
export function open(id,type){yaw=.5;pitch=.3;vm='potong';t0=performance.now()+150;run=true;let r=show(id,type);if(!r.int){vm='utuh';r=show(id,type)}dist=rad*(tall?3.35:2.9);clock=0;idle=9;last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);return{...r,vm}}
export function stop(){cancelAnimationFrame(raf);raf=0;close();cur=null}
function close(){if(!G)return;scene.remove(G);G.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.isInstancedMesh)o.dispose()});G=null;anims=[];flows=[]}
export function frame(dt){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!G)return;const d=Math.min(devicePixelRatio||1,2);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){R.setPixelRatio(d);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
  idle+=dt;if(idle>3.5&&!matchMedia('(prefers-reduced-motion:reduce)').matches){if(vm==='potong'){sway+=dt;yaw+=(Math.sin(sway*.35)*.75+.12-yaw)*Math.min(1,dt*.9)}else yaw+=dt*.14}cut=cutEnd?1:Math.min(1,Math.max(0,(performance.now()-t0-350)/1200));{const e=cut*cut*(3-2*cut);plane.constant=zmax+(zmid-zmax)*e}if(run)clock+=dt;animate(anims,clock);
  const fit=cam.aspect<1?1/cam.aspect*.86:1;cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(dist*fit).add(cen);cam.lookAt(cen);cam.near=dist*.01;cam.far=dist*20;cam.updateProjectionMatrix();
  if(run)for(const f of flows)stepFlow(f,clock);
  R.render(scene,cam)}
function loop(t){raf=requestAnimationFrame(loop);const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;frame(dt)}

const NAMA={0xe0963a:'Minyak',0xc98a3c:'Minyak mentah',0xf2783a:'Minyak di dalam tube',0xf6d7a0:'Uap hidrokarbon',0xd5ecf7:'Gas dan uap',0x9fd8ff:'Udara',0x59b7f2:'Air',0x8fd0ff:'Air',0xb9f0ff:'Hidrogen',0xffffff:'Steam',0xe6f4fb:'Udara',0xe6b84a:'Produk',0xf0c860:'Nafta',0xc06a26:'Cairan turun',0x8a4a1c:'Residu',0x7a5a36:'Lumpur',0xffe0a0:'Umpan dan produk',0xffa04a:'Katalis',0xf6b26b:'Gas terhisap',0xf2503a:'Produk panas',0xbfe3f0:'LPG cair',0xb9c4cc:'Gas buang',0xffb347:'Produk samping',0xffc04a:'Gas bahan bakar',0xffd84a:'Arus listrik',0xf0e8c8:'Serbuk pemadam',0xe0a53a:'Demulsifier',0x58c7ff:'Gelombang radar'};
const KH={'C-601|7fd0ff':'Kerosin','C-601|ffb347':'Gasoil','C-701|ffb347':'Vacuum gasoil','AN-1102|ffc04a':'Sampel dalam kolom','AN-1101|f6d7a0':'Uap lalu kondensat','K-903|b9f0ff':'Udara tekan','API-1001|c06a26':'Minyak mengapung','DAF-1002|e6f4fb':'Air dan gelembung','FH-1107|9fd8ff':'Aliran udara','V-405|d5ecf7':'Uap ringan','H-704|f2783a':'Residu di dalam tube','E-703|e0963a':'Air pendingin','E-703|f2503a':'Steam dan uap','P-1206|e6b84a':'Produk','P-406|59b7f2':'Air pencuci','R-804|9fd8ff':'Udara dan gas buang','PT-606|e0963a':'Tekanan proses','D-401|59b7f2':'Air asin','VR-1205|f6d7a0':'Uap BBM','C-805|e0963a':'Larutan amina','C-805|d5ecf7':'Gas','B-901|59b7f2':'Air sirkulasi','MV-402|e0963a':'Minyak dan air pencuci','PSV-608|f6d7a0':'Uap yang dilepas'};
export const legend=(id,cols)=>cols.map(c=>{const h=c.toString(16).padStart(6,'0');return[h,KH[id+'|'+h]||NAMA[c]||'Aliran']});
