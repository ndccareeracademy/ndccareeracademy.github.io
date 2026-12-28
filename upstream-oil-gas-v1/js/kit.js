// Kit pemodelan: primitif industri, material PBR, penggabungan geometri per material.
import * as T from 'three';
import {waterMats,macro} from './water.js';
import {mergeGeometries} from '../lib/BufferGeometryUtils.js';
const sg=(n,r,v=1)=>n<=6||v===1?n:Math.max(6,Math.round(n*(r<.35?v*.75:v)));
export const C={white:0xeef0ee,cream:0xe6e2d2,grey:0x9aa3aa,dgrey:0x4d565e,black:0x20252a,yellow:0xf0b90b,red:0xb8241c,blue:0x1d5fa8,navy:0x12386b,green:0x2f7d4b,orange:0xd9641a,brown:0x6b4a35,silver:0xc6ccd1,teal:0x2b7f8c,copper:0xb87345,pipe:0xb4babf,crude:0x3a2a1c};
export const MAT={};
export function makeMaterials(loader,aniso){
  const L=(f,s)=>{const t=loader.load('assets/img/'+f);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso;if(s)t.colorSpace=T.SRGBColorSpace;return t};
  const S=(n,o={},r)=>new T.MeshStandardMaterial({map:L('t_'+n+'.jpg',1),normalMap:L('n_'+n+'.jpg'),vertexColors:true,...(r?{roughnessMap:L('r_'+n+'.jpg')}:{}),...o});
  MAT.paint=S('paint',{metalness:.12,roughness:1,normalScale:new T.Vector2(.35,.35)},1);
  MAT.clad=S('clad',{metalness:.72,roughness:1,normalScale:new T.Vector2(.8,.8)},1);
  MAT.steel=S('steel',{metalness:.9,roughness:1,normalScale:new T.Vector2(.25,.25)},1);
  MAT.concrete=S('concrete',{roughness:.93});MAT.asphalt=S('asphalt',{roughness:.95});MAT.gravel=S('gravel',{roughness:1});MAT.grass=S('grass',{roughness:1});
  MAT.rust=S('rust',{roughness:.88,metalness:.2});MAT.corr=S('corr',{metalness:.25,roughness:.55});MAT.brick=S('brick',{roughness:.95});
  const gt=L('grating.png',1);MAT.grating=new T.MeshStandardMaterial({map:gt,alphaTest:.4,side:T.DoubleSide,metalness:.6,roughness:.5,vertexColors:true});
  {const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.strokeStyle='#fff';x.lineWidth=2.6;for(const o of[-64,0,64]){x.beginPath();x.moveTo(o,0);x.lineTo(o+64,64);x.moveTo(o+64,0);x.lineTo(o,64);x.stroke()}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,3);t.anisotropy=aniso;MAT.fence=new T.MeshStandardMaterial({map:t,color:0xa9b1b6,transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false,metalness:.6,roughness:.5,vertexColors:true})}
  MAT.glass=new T.MeshPhysicalMaterial({color:0xbfe0ee,roughness:.06,metalness:0,transparent:true,opacity:.22,vertexColors:true,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.5});
  MAT.wall=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0,emissive:0x2a2824,envMapIntensity:.55});MAT.floor=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:0,emissive:0x15130f,envMapIntensity:.45});
  MAT.plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.05});
  MAT.glow=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
  MAT.fire=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0}},vertexShader:'varying vec2 u;varying vec3 n,e;varying vec3 w;void main(){u=uv;w=position;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:`varying vec2 u;varying vec3 n,e,w;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float v=clamp(u.y*.5,0.,1.),f=abs(dot(normalize(n),normalize(e)));float q=ns(vec2(u.x*1.3,u.y*2.2-t*3.1))*.6+ns(vec2(u.x*2.9,u.y*5.-t*5.2))*.4;float a=pow(f,1.15)*smoothstep(1.02,.45,v+q*.55)*smoothstep(0.,.07,v+.02);vec3 c=mix(vec3(1.,.93,.66),vec3(1.,.52,.10),smoothstep(.12,.55,v+(1.-f)*.45));c=mix(c,vec3(.85,.16,.03),smoothstep(.6,1.05,v+(1.-f)*.4));gl_FragColor=vec4(c*1.25,clamp(a*2.1,0.,1.));
#include <colorspace_fragment>
}`});
  MAT.lamp=new T.MeshStandardMaterial({vertexColors:true,color:0x99a0a6,emissive:0xffe2b0,emissiveIntensity:0,roughness:.3});
  const wn=L('n_water.jpg');MAT.water=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.1,metalness:0,normalMap:wn,normalScale:new T.Vector2(.35,.35),transparent:true,opacity:.86});
  MAT.oil=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.12,normalMap:wn,normalScale:new T.Vector2(.08,.08)});
  waterMats(MAT,wn);macro(MAT.grass,.72,1.32);macro(MAT.concrete,.80,1.08);macro(MAT.asphalt,.82,1.15);macro(MAT.gravel,.8,1.12);MAT.concrete.normalScale.set(.45,.45);MAT.grass.normalScale.set(.6,.6);
  for(const k in MAT)MAT[k].name=k;
}
const TILE={paint:4,clad:4,steel:1.5,concrete:4,asphalt:5,gravel:3,grass:7,rust:3,corr:4,brick:2.6,grating:.5,water:5,oil:5};
const V=(x,y,z)=>new T.Vector3(x,y,z),_c=new T.Color();
function tint(g,c){_c.set(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=_c.r;a[i*3+1]=_c.g;a[i*3+2]=_c.b}g.setAttribute('color',new T.BufferAttribute(a,3));return g}
function uvs(g,su,sv){const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*su,u.getY(i)*sv);return g}
function boxUV(g,t){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));if(ay>.6)u.setXY(i,p.getX(i)/t,p.getZ(i)/t);else if(ax>.6)u.setXY(i,p.getZ(i)/t,p.getY(i)/t);else u.setXY(i,p.getX(i)/t,p.getY(i)/t)}return g}
export function sweep(pts,r,seg=10,bend=2.6){ // pipa dengan siku membulat
  const P=pts.map(p=>p.isVector3?p.clone():V(...p));const R=[P[0]];
  for(let i=1;i<P.length-1;i++){const a=P[i-1],b=P[i],c=P[i+1],d1=a.clone().sub(b),d2=c.clone().sub(b);const l=Math.min(r*bend,d1.length()*.48,d2.length()*.48);d1.setLength(l);d2.setLength(l);const s=b.clone().add(d1),e=b.clone().add(d2);
    const m=Math.abs(d1.clone().normalize().dot(d2.clone().normalize()))>.995?1:5;for(let j=0;j<=m;j++){const t=j/m;R.push(s.clone().multiplyScalar((1-t)**2).addScaledVector(b,2*t*(1-t)).addScaledVector(e,t*t))}}
  R.push(P[P.length-1]);
  const n=R.length,pos=[],nor=[],uv=[],ix=[];let N=null,L=0;
  for(let i=0;i<n;i++){const t=(i===0?R[1].clone().sub(R[0]):i===n-1?R[i].clone().sub(R[i-1]):R[i+1].clone().sub(R[i-1])).normalize();
    if(!N){N=Math.abs(t.y)<.9?V(0,1,0):V(1,0,0);N.sub(t.clone().multiplyScalar(N.dot(t))).normalize()}else N.sub(t.clone().multiplyScalar(N.dot(t))).normalize();
    const B=t.clone().cross(N);if(i)L+=R[i].distanceTo(R[i-1]);
    for(let j=0;j<=seg;j++){const a=j/seg*Math.PI*2,x=Math.cos(a),y=Math.sin(a);const q=N.clone().multiplyScalar(x).addScaledVector(B,y);nor.push(q.x,q.y,q.z);pos.push(R[i].x+q.x*r,R[i].y+q.y*r,R[i].z+q.z*r);uv.push(L,j/seg*Math.max(.25,r*6.28))}}
  for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.userData.seg=P;g.userData.r=r;return g;
}
const EU=new T.Euler(),M4=new T.Matrix4(),Q=new T.Quaternion(),ONE=V(1,1,1);
export class Kit{
  constructor(detail=1){this.parts=[];this.anims=[];this.flows=[];this.tag='part';this.cur=null;this.d=detail;this.base=null;this.nocol=false;this.floors=[];this.lights=[];this.decals=[];this.gr=null;this.W=false}
  // bagian bernama, supaya komponen bisa disorot dan diklik sendiri
  grp(n,fn){const g=this.gr;this.gr=n;fn();this.gr=g;return this}
  at(x,y,z,ry,fn){const b=this.base;const m=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(EU.set(0,ry||0,0)),ONE);this.base=b?b.clone().multiply(m):m;fn();this.base=b;return this}
  sc(q,fn){const b=this.base,o=this._s||1;const m=new T.Matrix4().makeScale(q,q,q);this.base=b?b.clone().multiply(m):m;this._s=o*q;fn();this.base=b;this._s=o;return this}
  shell(fn){const t=this.tag;this.tag='shell';fn();this.tag=t;return this}
  int(fn){const t=this.tag;this.tag='int';fn();this.tag=t;return this}
  free(fn){const t=this.nocol;this.nocol=true;fn();this.nocol=t;return this}
  add(g,mat,col,x=0,y=0,z=0,rx=0,ry=0,rz=0,circ=0){
    if(mat[1]!=='_'&&mat!=='fire'&&mat!=='fence'&&mat!=='glow'&&mat!=='plain'&&mat!=='wall'&&mat!=='floor'&&mat!=='lamp'&&mat!=='glass'){const t=TILE[mat]||2;if(!g.userData.fit)uvs(g,1/t,1/t)}
    tint(g,col);M4.compose(V(x,y,z),Q.setFromEuler(EU.set(rx,ry,rz)),ONE);if(this.base&&!this.cur)M4.premultiply(this.base);g.applyMatrix4(M4);
    const seg=g.userData.seg?g.userData.seg.map(q=>q.clone().applyMatrix4(M4)):null;const p={g,mat,seg,sr:g.userData.r*(this._s||1),tag:this.tag,circ:(rx||rz)?0:circ*(this._s||1),cx:M4.elements[12],cz:M4.elements[14],nocol:this.nocol,grp:this.gr};
    if(this.cur)this.cur.parts.push(p);else this.parts.push(p);return g}
  move(type,o,fn){const m=new T.Matrix4().compose(V(...(o.p||[0,0,0])),new T.Quaternion().setFromEuler(EU.set(...(o.r||[0,0,0]))),ONE);if(this.base)m.premultiply(this.base);const a={type,axis:o.axis||'y',speed:o.speed||1,amp:o.amp||0,phase:o.phase||0,fn:o.fn,m,tag:this.tag,grp:this.gr,parts:[]};this.anims.push(a);const c=this.cur;this.cur=a;fn();this.cur=c;return this}
  box(w,h,d,mat,col,x,y,z,rx,ry,rz){const g=new T.BoxGeometry(w,h,d);boxUV(g,1);return this.add(g,mat,col,x,y,z,rx,ry,rz)}
  // this.seg<1 menyederhanakan lengkungan benda kecil pada kualitas sedang/rendah
  cyl(r,h,mat,col,x,y,z,rx,ry,rz,o={}){const s=sg(o.s||Math.max(10,Math.min(40,Math.round(10+r*9))),r,this.seg);const g=new T.CylinderGeometry(o.rt??r,r,h,s,1,!!o.open,o.a||0,o.b||Math.PI*2);uvs(g,Math.max(1,Math.round(r*6.28/(TILE[mat]||2)))*(TILE[mat]||2),h);return this.add(g,mat,col,x,y,z,rx,ry,rz,Math.max(r,o.rt||0))}
  sph(r,mat,col,x,y,z,o={}){const g=new T.SphereGeometry(r,sg(o.s||24,r,this.seg),sg(o.h||16,r,this.seg),0,Math.PI*2,o.a||0,o.b||Math.PI);if(o.sy)g.scale(1,o.sy,1);uvs(g,r*6.28,r*3.14);return this.add(g,mat,col,x,y,z,o.rx||0,o.ry||0,o.rz||0,r)}
  tor(r,t,mat,col,x,y,z,rx,ry,rz,o={}){const g=new T.TorusGeometry(r,t,this.seg<1?Math.min(o.t||8,t<.12?4:6):o.t||8,sg(o.s||32,r,this.seg),o.a||Math.PI*2);uvs(g,r*6.28,t*6.28);return this.add(g,mat,col,x,y,z,rx,ry,rz,0)}
  lathe(pts,mat,col,x,y,z,o={}){const g=new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),o.s||32);uvs(g,(o.u||pts[1][0])*6.28,2);return this.add(g,mat,col,x,y,z,o.rx||0,0,o.rz||0,Math.max(...pts.map(p=>p[0])))}
  pipe(pts,r,mat='paint',col=C.pipe,o={}){const t=this.tag;if(t==='part'&&!this.cur&&r>=.065&&(mat==='clad'||mat==='paint'))this.tag='shell';const g=this.add(sweep(pts,r,this.seg<1&&!o.seg?(r>.25?10:r>.08?7:5):o.seg||(r>.25?14:r>.08?10:7),o.bend),mat,col);this.tag=t;return g}
  // axis 'x','y','z'
  rot(a){return a==='x'?[0,0,Math.PI/2]:a==='z'?[Math.PI/2,0,0]:[0,0,0]}
  flange(r,x,y,z,a='y',col=C.grey){const R=this.rot(a);this.cyl(r*1.62,.05+r*.12,'paint',col,x,y,z,...R,{s:18});if(this.d>1)for(let i=0;i<8;i++){const t=i/8*6.283,u=Math.cos(t)*r*1.36,v=Math.sin(t)*r*1.36,L=.14+r*.3;a==='y'?this.cyl(.012+r*.07,L,'steel',C.dgrey,x+u,y,z+v,...R,{s:6}):a==='x'?this.cyl(.012+r*.07,L,'steel',C.dgrey,x,y+u,z+v,...R,{s:6}):this.cyl(.012+r*.07,L,'steel',C.dgrey,x+u,y+v,z,...R,{s:6})}}
  valve(r,x,y,z,a='x',col=C.blue){const R=this.rot(a),d=r*1.5;const q=(s)=>a==='x'?[x+s,y,z]:a==='z'?[x,y,z+s]:[x,y+s,z];
    this.sph(r*1.45,'paint',col,x,y,z,{s:14,h:10});this.flange(r,...q(d*1.35),a,col);this.flange(r,...q(-d*1.35),a,col);this.cyl(r*1.02,d*2.7,'paint',col,x,y,z,...R,{s:14});
    if(a==='y'){this.cyl(r*.35,r*2.6,'steel',C.silver,x,y,z+r*2,Math.PI/2);this.tor(r*1.5,r*.13,'paint',C.red,x,y,z+r*3.4,0,0,0,{s:20,t:6})}
    else{this.cyl(r*.75,r*1.5,'paint',col,x,y+r*1.7,z);this.cyl(r*.22,r*2.4,'steel',C.silver,x,y+r*3,z);this.tor(r*1.45,r*.13,'paint',C.red,x,y+r*3.8,z,Math.PI/2,0,0,{s:20,t:6});this.box(r*2.8,r*.14,r*.14,'paint',C.red,x,y+r*3.8,z);this.box(r*.14,r*.14,r*2.8,'paint',C.red,x,y+r*3.8,z)}}
  gauge(x,y,z,f='z'){const R=f==='z'?[Math.PI/2,0,0]:f==='-z'?[Math.PI/2,0,0]:[0,0,Math.PI/2],s=f[0]==='-'?-1:1;this.cyl(.075,.05,'steel',C.black,x,y,z,...R,{s:18});const o=.028*s;this.cyl(.064,.006,'plain',0xf6f7f5,x+(f.endsWith('x')?o:0),y,z+(f.endsWith('z')?o:0),...R,{s:18});this.box(f.endsWith('z')?.045:.008,.006,f.endsWith('z')?.008:.045,'plain',C.red,x+(f.endsWith('x')?o*1.2:0),y+.01,z+(f.endsWith('z')?o*1.2:0));this.cyl(.012,.14,'steel',C.silver,x,y-.12,z)}
  vessel(r,L,mat,col,x,y,z,a='x'){ // bejana dengan head elips
    if(a==='y'){this.cyl(r,L,mat,col,x,y,z);this.sph(r,mat,col,x,y+L/2,z,{sy:.5,b:Math.PI/2,s:32});this.sph(r,mat,col,x,y-L/2,z,{sy:.5,a:Math.PI/2,b:Math.PI/2,s:32})}
    else{const z9=a==='z';const g=new T.CylinderGeometry(r,r,L,36,1,true);uvs(g,Math.round(r*6.28/4)*4||4,L);this.add(g,mat,col,x,y,z,z9?Math.PI/2:0,0,z9?0:Math.PI/2);
      for(const s of[1,-1]){const h=new T.SphereGeometry(r,32,10,0,Math.PI*2,0,Math.PI/2);h.scale(1,.5,1);uvs(h,r*6.28,r*1.5);if(z9)this.add(h,mat,col,x,y,z+s*L/2,s>0?Math.PI/2:-Math.PI/2);else this.add(h,mat,col,x+s*L/2,y,z,0,0,s>0?-Math.PI/2:Math.PI/2)}}}
  saddle(r,x,y,z,a='x',h=y-r){const w=r*1.7;a==='x'?(this.box(.3,h+r*.5,w,'concrete',0xffffff,x,(h+r*.5)/2,z)):(this.box(w,h+r*.5,.3,'concrete',0xffffff,x,(h+r*.5)/2,z))}
  ib(x0,y0,z0,x1,y1,z1,s=.22,col=C.grey){ // profil baja
    const a=V(x0,y0,z0),b=V(x1,y1,z1),d=b.clone().sub(a),L=d.length();const g=[new T.BoxGeometry(s,L,s*.12),new T.BoxGeometry(s,L,s*.12),new T.BoxGeometry(s*.1,L,s*.9)];g[0].translate(0,0,s*.45);g[1].translate(0,0,-s*.45);const m=mergeGeometries(g);boxUV(m,1);
    const q=new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize());const e=new T.Euler().setFromQuaternion(q);const c=a.add(b).multiplyScalar(.5);return this.add(m,'paint',col,c.x,c.y,c.z,e.x,e.y,e.z)}
  rail(pts,h=1.1,col=C.yellow,step=1.6){const P=pts.map(p=>V(...p));for(const k of[h,h*.55])this.pipe(P.map(p=>p.clone().add(V(0,k,0))),.024,'paint',col,{seg:6,bend:3});
    for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],n=Math.max(1,Math.round(a.distanceTo(b)/step));for(let j=i?1:0;j<=n;j++){const q=a.clone().lerp(b,j/n);this.cyl(.022,h,'paint',col,q.x,q.y+h/2,q.z,0,0,0,{s:6})}
      if(Math.abs(a.y-b.y)<.01){const m=a.clone().lerp(b,.5),d=b.clone().sub(a);this.box(d.length(),.1,.012,'paint',col,m.x,m.y+.06,m.z,0,-Math.atan2(d.z,d.x),0)}}}
  deck(x0,z0,x1,z1,y,col=0xffffff){const g=new T.PlaneGeometry(x1-x0,z1-z0);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(x1-x0),u.getY(i)*(z1-z0));this.add(g,'grating',col,(x0+x1)/2,y,(z0+z1)/2,-Math.PI/2);
    const c=C.grey;this.box(x1-x0,.16,.07,'paint',c,(x0+x1)/2,y-.09,z0);this.box(x1-x0,.16,.07,'paint',c,(x0+x1)/2,y-.09,z1);this.box(.07,.16,z1-z0,'paint',c,x0,y-.09,(z0+z1)/2);this.box(.07,.16,z1-z0,'paint',c,x1,y-.09,(z0+z1)/2)}
  ring(R0,R1,y,x=0,z=0,a=0,b=6.283){const g=new T.RingGeometry(R0,R1,32,1,a,b);const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i),p.getY(i));this.add(g,'grating',0xffffff,x,y,z,-Math.PI/2);
    const P=[],n=Math.max(6,Math.round(b*R1/1.3));for(let i=0;i<=n;i++){const t=a+b*i/n;P.push([x+Math.cos(t)*R1,y,z-Math.sin(t)*R1])}
    for(const k of[1.1,.6,.06])this.pipe(P.map(p=>V(p[0],y+k,p[2])),k<.1?.045:.022,'paint',C.yellow,{seg:5,bend:1});for(const p of P)this.cyl(.02,1.1,'paint',C.yellow,p[0],y+.55,p[2],0,0,0,{s:5})}
  ladder(x,y0,y1,z,ry=0,cage=true){this.at(x,0,z,ry,()=>{const h=y1-y0,m=(y0+y1)/2;for(const s of[-.22,.22])this.box(.05,h,.03,'paint',C.yellow,s,m,0);for(let y=y0+.3;y<y1;y+=.32)this.cyl(.014,.44,'steel',C.silver,0,y,0,0,0,Math.PI/2,{s:5});
    if(cage)for(let y=y0+2.3;y<y1;y+=1)this.tor(.36,.014,'paint',C.yellow,0,y,.3,Math.PI/2,0,0,{s:14,t:4});if(cage)for(let i=0;i<5;i++){const t=i/4*Math.PI;this.box(.03,h-2.3,.012,'paint',C.yellow,Math.cos(t)*.36,(y0+2.3+y1)/2,.3+Math.sin(t)*.36)}})}
  stairs(x,z,w,rise,run,ry=0,y=0){this.at(x,y,z,ry,()=>{const n=Math.round(rise/.19),dy=rise/n,dz=run/n,a=Math.atan2(rise,run),L=Math.hypot(rise,run);for(let i=0;i<n;i++){this.box(w,.035,dz*1.1,'steel',C.grey,0,(i+1)*dy-.02,(i+.5)*dz);this.box(w,.02,.03,'paint',C.yellow,0,(i+1)*dy,(i+.04)*dz)}for(const s of[-w/2,w/2]){this.box(.06,.24,L,'paint',C.grey,s,rise/2-.02,run/2,-a);this.rail([[s,0,0],[s,rise,run]],1.05,C.yellow,1.5)}})}
  motor(r,L,x,y,z,a='x',col=0x476a86){const R=this.rot(a);this.cyl(r,L,'paint',col,x,y,z,...R,{s:24});for(let i=0;i<(this.d>1?18:9);i++){const t=i/(this.d>1?18:9)*6.283;const u=Math.cos(t)*r*1.05,v=Math.sin(t)*r*1.05;a==='x'?this.box(L*.82,.02+r*.05,r*.16,'paint',col,x,y+u,z+v,-t+Math.PI/2):a==='y'?this.box(r*.16,L*.82,.02+r*.05,'paint',col,x+v,y,z+u,0,t):0}
    if(a==='x'){this.box(L*.4,r*.55,r*.7,'paint',col,x,y+r*1.1,z);this.cyl(r*.98,L*.12,'paint',C.dgrey,x+L*.55,y,z,...R,{s:24});this.box(L*.7,r*.4,r*1.7,'paint',col,x,y-r*.95,z)}}
  liq(r,L,y,mat,col,f=.0){this.cyl(r*.97,L,mat,col,0,y,0,0,0,Math.PI/2,{a:Math.PI,b:Math.PI,s:20});this.box(L,.02,r*1.92,mat,col,0,y,0)}
  plinth(w,d,h=.25,x=0,z=0){this.box(w,h,d,'concrete',0xf2f0ea,x,h/2,z)}
  tag2(txt,x,y,z,ry=0,s=1){this.decals.push({txt,m:new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(EU.set(0,ry,0)),ONE).premultiply(this.base||new T.Matrix4()),s})}
  flow(pts,col,o={}){this.flows.push({pts:pts.map(p=>{const v=V(...p);return this.base?v.applyMatrix4(this.base):v}),col,nm:o.nm||'',n:o.n||26,sp:o.sp||1,r:(o.r||.07)*(this._s||1),on:o.on||null})}
}
// gabungkan part per material
export function mergeParts(parts){const by={};for(const p of parts)(by[p.mat]??=[]).push(p.g.index?p.g:indexed(p.g));const out=[];for(const m in by){const g=mergeGeometries(by[m]);if(!g){console.error('gagal merge',m);continue}out.push([m,g])}return out}
function indexed(g){const n=g.attributes.position.count,a=new Uint32Array(n);for(let i=0;i<n;i++)a[i]=i;g.setIndex(new T.BufferAttribute(a,1));return g}
export function animate(list,t){MAT.fire.uniforms.t.value=t;for(const a of list){const p=a.obj;if(a.type==='spin')p.rotation[a.axis]=t*a.speed+a.phase;else if(a.type==='slide')p.position[a.axis]=Math.sin(t*a.speed+a.phase)*a.amp;else if(a.type==='rock')p.rotation[a.axis]=Math.sin(t*a.speed+a.phase)*a.amp;else if(a.type==='fn')a.fn(p,t);else if(a.type==='flick'){const s=1+.13*Math.sin(t*19*a.speed+a.phase)+.09*Math.sin(t*31*a.speed+a.phase*2);p.scale.set(1+(s-1)*.4,s,1+(s-1)*.4)}}}
export function buildAnim(k,filter=()=>true,matFn=m=>MAT[m]){return k.anims.filter(filter).map(a=>{const o=new T.Group(),h=new T.Group();h.matrixAutoUpdate=false;h.matrix.copy(a.m);for(const[m,g]of mergeParts(a.parts)){const q=new T.Mesh(g,matFn(m,a.tag));q.castShadow=m!=='glow'&&m!=='fire'&&m[1]!=='_'&&m!=='glass';o.add(q)}h.add(o);a.obj=o;return{...a,holder:h,obj:o}})}

// partikel aliran + jejak jalurnya
const fm=new Map();
export function buildFlow(f,o={}){const G=new T.Group(),c=new T.CatmullRomCurve3(f.pts,false,'catmullrom',.08),L=c.getLength();
  const key=f.col+'';let M=fm.get(key);if(!M)fm.set(key,M=[new T.MeshStandardMaterial({color:f.col,emissive:f.col,emissiveIntensity:.75,roughness:.35}),new T.MeshBasicMaterial({color:f.col,transparent:true,opacity:.26,depthWrite:false})]);
  const n=o.n||f.n,m=new T.InstancedMesh(new T.SphereGeometry(f.r*(o.k||1.15),o.lo?9:12,o.lo?7:9),M[0],n);m.frustumCulled=false;const tube=new T.Mesh(new T.TubeGeometry(c,Math.min(200,Math.max(24,f.pts.length*9)),f.r*.62,6),M[1]);tube.renderOrder=3;G.add(tube,m);
  const S=o.lo?120:240;return{G,m,tube,P:c.getSpacedPoints(S),S,n,v:f.sp/Math.max(3,L/2.2),curve:c,L,col:f.col,on:f.on||null}}
const _M=new T.Matrix4(),_v=new T.Vector3();
export function stepFlow(f,t,cam,k=1){for(let i=0;i<f.n;i++){const u=((t*f.v+i/f.n)%1)*f.S,a=Math.floor(u);_v.copy(f.P[a]).lerp(f.P[Math.min(f.S,a+1)],u-a);let s=k;if(cam){const d=_v.distanceTo(cam);if(d<3)s*=Math.max(0,d/3)**2}_M.makeScale(s,s,s).setPosition(_v);f.m.setMatrixAt(i,_M)}f.m.instanceMatrix.needsUpdate=true}
