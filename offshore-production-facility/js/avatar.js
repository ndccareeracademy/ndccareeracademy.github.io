// Alex, pengunjung, dan pekerja: mesh manusia ber-rig + APD 3D yang selalu terpasang + animasi prosedural.
import * as T from 'three';
import MAN from './body-b.js';
// bentuk badan pria B dipakai Alex, wajah pekerja lain dimuat belakangan supaya kawasan cepat terbuka
const DATA_={alex:MAN,priaB:MAN,priaD:MAN};
export async function loadPeople(){const[a,b]=await Promise.all([import('./body-f.js'),import('./body-a.js')]);DATA_.hijab=DATA_.hijabB=a.default;DATA_.priaA=DATA_.priaC=b.default}
export const peopleReady=()=>!!DATA_.priaA;
const bin=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const v3=(x,y,z)=>new T.Vector3(x,y,z);
// Variasi bentuk wajah lewat medan perubahan halus di sekitar kepala:
// [lebar rahang, panjang dagu, tonjolan hidung, pipi, besar mata, tinggi alis, lebar hidung, bibir]
const FACE={alex:[.035,.004,.001,.0005,.05,.001,-.02,.0006],hijabB:[-.05,-.004,.002,-.002,-.04,-.001,.08,0],priaC:[.07,.005,-.002,.003,.04,-.001,.12,.001],priaD:[-.055,-.005,.003,-.002,-.05,.0015,-.08,0]};
const gs=(x,m,s)=>Math.exp(-((x-m)**2)/(2*s*s));
function reshape(geos,EYE,f){const[jw,ch,ns,ck,ey,br,nw,lp]=f;let ex=0,n=0;const e=geos.eye.attributes.position;for(let i=0;i<e.count;i++)if(e.getX(i)>0){ex+=e.getX(i);n++}ex/=n;
  for(const k of['skin','eye','brow','lash','teeth','hijab']){const g=geos[k];if(!g)continue;const P=g.attributes.position;for(let i=0;i<P.count;i++){let x=P.getX(i),y=P.getY(i)-EYE.y,z=P.getZ(i)-EYE.z;if(y<-.17||y>.12)continue;const front=1/(1+Math.exp(-(z+.055)/.012)),s=Math.sign(x)||1,ax=Math.abs(x);
      const E=gs(ax,ex,.021)*gs(y,0,.017)*front;x+=s*(ax-ex)*ey*E;let dy=y*ey*E;
      const J=gs(y,-.075,.032);x*=1+jw*J*(k==='hijab'?.9:1);dy+=ch*gs(y,-.115,.026)*(k==='hijab'?.8:1);dy+=br*gs(y,.024,.012)*front;
      const N=gs(ax,0,.013)*gs(y,-.036,.016)*front;let dz=ns*N;x+=x*nw*gs(ax,.012,.012)*gs(y,-.042,.011)*front;dz+=ck*gs(ax,.04,.017)*gs(y,-.045,.02)*front+lp*gs(ax,0,.02)*gs(y,-.069,.009)*front;P.setXYZ(i,x,y+dy+EYE.y,z+dz+EYE.z)}if(k!=='eye'){const o=g.attributes.normal.array.slice();g.computeVertexNormals();const q=g.attributes.normal.array;for(let i=0;i<q.length;i++)q[i]=o[i]*.6+q[i]*.4}}}
// g kerja, c tahan kimia, n laboratorium, e isolasi listrik, '' tangan terbuka
const GLOVE={g:[.16,.24,.38],c:[.22,.8,.95],n:[.42,.72,1.15],e:[1.25,.42,.08],'':[1,1,1]};
const gloveGeo=(b,k)=>{const o=b.gg??={};if(o[k])return o[k];const g=b.geos.skin;if(k==='g')return o.g=g;const q=new T.BufferGeometry();for(const a in g.attributes)if(a!=='color')q.setAttribute(a,g.attributes[a]);q.setIndex(g.index);q.morphAttributes=g.morphAttributes;q.morphTargetsRelative=g.morphTargetsRelative;q.boundingSphere=g.boundingSphere;const H=g.userData.hand,c=g.attributes.color.array.slice();for(let i=0;i<H.length;i++)if(H[i])c.set(GLOVE[k],i*3);q.setAttribute('color',new T.BufferAttribute(c,3));return o[k]=q};
// versi ringan untuk tokoh yang jauh: titik yang berdekatan digabung, atribut tetap dipakai bersama
function lite(g,c){if(g.userData.lite)return g.userData.lite;const P=g.attributes.position,I=g.index.array,m=new Map(),r=new Uint32Array(P.count),K=i=>Math.round(P.getX(i)/c)+','+Math.round(P.getY(i)/c)+','+Math.round(P.getZ(i)/c);for(const i of I){const k=K(i);if(!m.has(k))m.set(k,i);r[i]=m.get(k)}const J=[];for(let i=0;i<I.length;i+=3){const a=r[I[i]],b=r[I[i+1]],d=r[I[i+2]];if(a!==b&&b!==d&&a!==d)J.push(a,b,d)}const q=new T.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.morphAttributes={};q.setIndex(J);q.boundingSphere=g.boundingSphere;return g.userData.lite=q}
function makeBody(DATA,vr){
const REST=DATA.bones.map(b=>({n:b[0],p:b[1],h:v3(b[2],b[3],b[4]),t:v3(b[5],b[6],b[7])}));
const BI=Object.fromEntries(REST.map((b,i)=>[b.n,i]));
const geos={};
for(const[k,p]of Object.entries(DATA.parts)){
  const g=new T.BufferGeometry(),P=new Int16Array(bin(p.p)),F=new Float32Array(P.length);
  for(let i=0;i<P.length;i++)F[i]=P[i]/15000;
  g.setAttribute('position',new T.BufferAttribute(F,3));
  g.setAttribute('normal',new T.BufferAttribute(new Int8Array(bin(p.N)).slice(),3,true));
  g.setAttribute('uv',new T.BufferAttribute(new Int16Array(bin(p.u)),2,true));
  const S=new Uint8Array(bin(p.s)),W=new Uint8Array(bin(p.w));
  g.setAttribute('skinIndex',new T.BufferAttribute(S,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4,true));
  g.setIndex(new T.BufferAttribute(new Uint16Array(bin(p.i)),1));
  // int8/uint8 dengan 3 komponen diganti float agar aman di semua GPU
  const N=g.attributes.normal,NF=new Float32Array(N.count*3);for(let i=0;i<N.count;i++){NF[i*3]=N.getX(i);NF[i*3+1]=N.getY(i);NF[i*3+2]=N.getZ(i)}
  g.setAttribute('normal',new T.BufferAttribute(NF,3));
  const mk=Object.keys(p.m);
  if(mk.length){g.morphAttributes.position=mk.map(m=>{const a=new Int16Array(bin(p.m[m])),f=new Float32Array(a.length);for(let i=0;i<a.length;i++)f[i]=a[i]/300000;const at=new T.BufferAttribute(f,3);at.name=m;return at});g.morphTargetsRelative=true}
  if(k==='skin'){ // tangan: warna per-verteks menurut jenis sarung tangan, tanpa sarung tangan = warna kulit
    const c=new Float32Array(F.length);
    for(let i=0;i<S.length/4;i++){let hand=0;for(let j=0;j<4;j++){const n=REST[S[i*4+j]].n;if(/wrist|finger/.test(n))hand+=W[i*4+j]/255}
      const h=hand>.5;c.set(h?GLOVE.g:[1,1,1],i*3)}
    g.setAttribute('color',new T.BufferAttribute(c,3));g.userData.hand=Uint8Array.from({length:c.length/3},(_,i)=>c[i*3]===1&&c[i*3+1]===1?0:1);
  }
  g.boundingSphere=new T.Sphere(v3(0,.9,0),2.2);geos[k]=g;
}
function centre(g){g.computeBoundingBox();return g.boundingBox.getCenter(v3())}
const EYE=centre(geos.eye),eyeBox=geos.eye.boundingBox.clone();
if(FACE[vr])reshape(geos,EYE,FACE[vr]);geos.skin.computeBoundingBox();const TOP=geos.skin.boundingBox.max.y;
const chestZ=(x,y)=>{let z=0;const p=geos.suit.attributes.position;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<.035&&Math.abs(p.getY(i)-y)<.035)z=Math.max(z,p.getZ(i));return z};
if(0){const P=geos.skin.attributes.position,c=geos.skin.attributes.color.array,L=[[0,.062],[.5,.06],[.85,.052],[1.05,.03],[1.25,-.006],[1.42,-.004],[1.5,.03],[1.8,.026],[2.05,-.018],[2.4,-.048],[3.15,-.055]],hl=a=>{for(let i=1;i<L.length;i++)if(a<=L[i][0]){const k=(a-L[i-1][0])/(L[i][0]-L[i-1][0]);return L[i-1][1]+(L[i][1]-L[i-1][1])*k}return L.at(-1)[1]};for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i)-EYE.y,z=P.getZ(i)-EYE.z+.085;if(y<-.06||Math.abs(x)>.079&&y<.035)continue;const k=Math.max(0,Math.min(1,(y-hl(Math.abs(Math.atan2(x,z))))/.008));if(k>0)for(let j=0;j<3;j++)c[i*3+j]=1+([.07,.055,.05][j]-1)*k}}
return{REST,BI,geos,EYE,eyeBox,TOP,chestZ,neckR:geos.hijab?1:0}}
const BODY={};const body=n=>BODY[n]??=makeBody(DATA_[n],n);
let TX;const COL={suit:0x16325c,orange:0xc9581c,grey:0x5d646a,red:0x9a2420,khaki:0x8d7d5a};
export function loadAvatarTextures(loader,aniso=4){
  const L=(f,srgb=true)=>{const t=loader.load('assets/img/'+f);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;return t};
  TX={suit:L('suit.jpg'),orange:L('suit-orange.jpg'),grey:L('suit-grey.jpg'),red:L('suit-red.jpg'),khaki:L('suit-khaki.jpg'),skin:L('skin.jpg'),skinN:L('skin-n.jpg'),hair:L('hair.png'),brow:L('brow.png'),lash:L('lash.png'),eye:L('eye.png'),shoe:L('shoe.png'),teeth:L('teeth.png'),cloth:(()=>{const t=L('n_steel.jpg',false);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(9,9);return t})(),logo:L('ndc-logo.png')};
  return TX;
}
function badgeTexture(logoImg,name,role){
  const c=document.createElement('canvas');c.width=320;c.height=480;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,320,480);x.fillStyle='#04214f';x.fillRect(0,0,320,34);x.fillRect(0,440,320,40);x.fillStyle='#0a86e8';x.fillRect(0,34,320,6);
  x.fillStyle='#c9ced6';x.beginPath();x.roundRect(130,10,60,14,7);x.fill();
  if(logoImg)x.drawImage(logoImg,35,54,250,250);
  x.fillStyle='#04214f';x.textAlign='center';x.font='700 58px Arial';x.fillText(name,160,364);x.fillStyle='#2b4a75';let z=25;do{x.font=`500 ${z}px Arial`;z--}while(x.measureText(role).width>296);x.fillText(role,160,402);
  x.fillStyle='#fff';x.font='600 18px Arial';x.fillText('NDC Offshore',160,467);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
// wajah: garis rambut halus, bayangan rongga mata, rona pipi, bibir, dan bekas cukur dihitung per piksel dari posisi asli
function faceMat(m,EYE,ex,man){m.normalMap=TX.cloth;m.normalScale=new T.Vector2(.10,.10);m.onBeforeCompile=s=>{Object.assign(s.uniforms,{eY:{value:EYE},eX:{value:ex}});s.vertexShader='varying vec3 bP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbP=position;');
  s.fragmentShader='varying vec3 bP;uniform vec3 eY;uniform float eX;float hR=0.;float fh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+1.),f.x),f.y);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 q=bP-eY;float ax=abs(q.x),fr=smoothstep(-.075,-.035,q.z);if(q.y>-.16){vec3 c=diffuseColor.rgb;
float so=exp(-(pow((ax-eX)/.021,2.)+pow((q.y-.006)/.013,2.)))*fr;c*=1.-so*.20;float ck=exp(-(pow((ax-.042)/.02,2.)+pow((q.y+.045)/.018,2.)))*fr;c=mix(c,c*vec3(1.09,.90,.86),ck*.55);
float ns=exp(-(pow(q.x/.012,2.)+pow((q.y+.05)/.006,2.)))*fr;c*=1.-ns*.22;float lp=exp(-(pow(q.x/.024,4.)+pow((q.y+.0695)/.0082,2.)))*smoothstep(-.03,-.012,q.z);c=mix(c,c*vec3(.92,.66,.62),lp*.55);
c*=.965+.07*fn(q.xy*420.);c*=1.-smoothstep(-.105,-.135,q.y)*.22;
${man?`float bd=smoothstep(-.052,-.068,q.y)*smoothstep(-.135,-.115,q.y)*smoothstep(-.10,-.05,q.z)*(1.-lp);bd+=exp(-(pow(q.x/.026,4.)+pow((q.y+.057)/.007,2.)))*fr*.8;c=mix(c,c*vec3(.74,.75,.79),clamp(bd,0.,1.)*(.28+.22*fn(q.xy*900.)));
float a=abs(atan(q.x,q.z+.085)),hl=a<.85?mix(.062,.053,a/.85):a<1.25?mix(.053,.0,(a-.85)/.40):a<1.42?mix(.0,-.012,(a-1.25)/.17):a<1.56?mix(-.012,.030,(a-1.42)/.14):a<1.82?.030:a<2.4?mix(.026,-.048,(a-1.82)/.58):-.053;
float hk=smoothstep(-.009,.006,q.y-hl+.003+(fn(vec2(a*90.,q.y*60.))-.5)*.004);if(ax>.0795&&q.y<.034&&q.z>-.12)hk=0.;float st=fn(vec2(a*150.,q.y*34.));c=mix(c,vec3(.030,.024,.021)*(.65+.8*st),hk);hR=hk*.12;`:''}
float lm=dot(c,vec3(.3,.59,.11));c=mix(vec3(lm),c,.84)*vec3(.99,.995,1.0);diffuseColor.rgb=c;}}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+hR,.1,1.);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float w=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance+=diffuseColor.rgb*vec3(.05,.022,.016)*w*(1.-hR*8.);}')};m.customProgramCacheKey=()=>'fc1'+(man?1:0);return m}
const _q=new T.Quaternion(),_q2=new T.Quaternion(),_v=v3(),_m=new T.Matrix4();
export class Human{
  constructor({kind='crew',fem=false,face=0,name='ALEX',role='Pemandu Kunjungan',suit='suit',helmet=0xf4f6f8,badge=true,skin=0xffffff,scale=1.035,low=false,hijab=0x1f6b6b,tamu=false}={}){
    this.kind9=tamu;
    const{REST,BI,geos,EYE,eyeBox,TOP,chestZ}=this.b=body(kind==='alex'?'alex':fem?(face?'hijabB':'hijab'):['priaA','priaB','priaC','priaD'][face]),lead=kind==='alex';if(lead){fem=false;if(skin===0xffffff)skin=0xf7e2d0}this.fem=fem;this.lead=lead;this.student=kind==='student';this.dynamicPPE=lead||this.student||kind==='crew';
    this.suitKey=suit;this.root=new T.Group();this.root.scale.setScalar(scale);
    this.bones=REST.map(b=>{const o=new T.Bone();o.name=b.n;return o});
    REST.forEach((b,i)=>{if(b.p>=0){this.bones[b.p].add(this.bones[i]);this.bones[i].position.copy(b.h).sub(REST[b.p].h)}else{this.bones[i].position.copy(b.h);this.root.add(this.bones[i])}});
    this.root.updateMatrixWorld(true);
    const inv=REST.map(b=>new T.Matrix4().makeTranslation(-b.h.x,-b.h.y,-b.h.z));
    this.skel=new T.Skeleton(this.bones,inv);
    const S=(o)=>new T.MeshStandardMaterial(o);
    const M={suit:S({map:TX[suit]||TX.suit,color:0xffffff,roughness:.86}),skin:S({map:TX.skin,color:skin,roughness:.56,vertexColors:true}),
      hair:S({map:TX.hair,color:0x55504c,alphaTest:.45,roughness:.6,side:T.DoubleSide}),brow:S({map:TX.brow,color:0x2a211c,transparent:true,roughness:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
      lash:S({map:TX.lash,color:0x15100e,transparent:true,depthWrite:false,side:T.DoubleSide}),eye:S({map:TX.eye,color:0xd8c4bc,roughness:.12,transparent:true}),shoe:S({map:TX.shoe,color:0x8a7f76,roughness:.55}),teeth:S({map:TX.teeth,roughness:.3}),hijab:new T.MeshPhysicalMaterial({color:hijab,roughness:.82,sheen:.14,sheenRoughness:.7,sheenColor:new T.Color(0xffffff),side:T.DoubleSide,normalMap:TX.cloth,normalScale:new T.Vector2(.25,.25)})};
    {let e=0,n=0;const p=geos.eye.attributes.position;for(let i=0;i<p.count;i+=7)if(p.getX(i)>0){e+=p.getX(i);n++}faceMat(M.skin,EYE,e/n,!fem)}if(fem){M.skin.map=TX.skinN;M.skin.roughness=.62;M.brow.color.set(0x1a110d);M.lash.color.set(0x0a0706)}
    this.meshes=[];
    for(const k of['suit','skin','shoe','eye','brow',fem?'hijab':'hair',...(low?[]:['lash','teeth'])]){
      const m=new T.SkinnedMesh(geos[k],M[k]);m.bind(this.skel,new T.Matrix4());m.castShadow=k==='suit'||k==='skin'||k==='shoe'||k==='hijab';m.receiveShadow=true;m.frustumCulled=true;m.name=k;
      if(k==='brow')m.renderOrder=1;if(k==='lash')m.renderOrder=2;this.root.add(m);this.meshes.push(m)}
    this.M=M;this.ppe(helmet,badge,name,role,low);
    this.t=Math.random()*9;this.phase=0;this.speed=0;this.mouth=0;this.talk=0;this.point=0;this.look=0;this.blink=0;this.nextBlink=2;this.vs=[0,0];
    this.restDir={};
    const d=(a,b)=>REST[BI[b]].h.clone().sub(REST[BI[a]].h).normalize();
    for(const s of['L','R'])Object.assign(this.restDir,{['upperarm01.'+s]:d('upperarm01.'+s,'lowerarm01.'+s),['lowerarm01.'+s]:d('lowerarm01.'+s,'wrist.'+s),['wrist.'+s]:d('wrist.'+s,'finger3-1.'+s),['upperleg01.'+s]:d('upperleg01.'+s,'lowerleg01.'+s),['lowerleg01.'+s]:d('lowerleg01.'+s,'foot.'+s),['foot.'+s]:d('foot.'+s,'toe1-1.'+s)});
    this.pose(0);
  }
  attach(o,bone){const{BI,REST}=this.b;const i=BI[bone];o.position.sub(REST[i].h);this.bones[i].add(o);return o}
  ppe(col,badge,name,role,low){const{REST,BI,EYE,eyeBox,TOP,chestZ}=this.b,fem=this.fem;
    const hx=0,hy=TOP,hz=EYE.z-.085;
    const H=new T.Group();H.name='Safety helmet';H.position.set(hx,hy-.069,hz);
    const shell=this.helmetMaterial=new T.MeshPhysicalMaterial({color:col,roughness:.32,clearcoat:.6,clearcoatRoughness:.25});
    const pts=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;pts.push(new T.Vector2(Math.cos(a)*.108+.0001,Math.sin(a)*.112))}
    const dome=new T.Mesh(new T.LatheGeometry([new T.Vector2(.112,-.018),...pts],40),shell);dome.scale.set(1,1,1.16);dome.castShadow=true;H.add(dome);
    // pet depan + tepi
    const sh=new T.Shape();for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,f=Math.max(0,Math.sin(a));const r=.118+.036*Math.pow(f,2.2);const X=Math.cos(a)*r,Y=Math.sin(a)*r*1.14;i?sh.lineTo(X,Y):sh.moveTo(X,Y)}
    const ho=new T.Path();for(let i=0;i<=40;i++){const a=-i/40*Math.PI*2;const X=Math.cos(a)*.108,Y=Math.sin(a)*.125;i?ho.lineTo(X,Y):ho.moveTo(X,Y)}sh.holes.push(ho);
    const brim=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.004,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2,curveSegments:10}),shell);brim.rotation.x=Math.PI/2+.05;brim.position.y=-.014;brim.castShadow=true;H.add(brim);
    for(const X of fem?[]:[-.052,.052]){const r=new T.Mesh(new T.TorusGeometry(.117,.006,6,24,Math.PI*.8),shell);r.rotation.y=Math.PI/2;r.rotation.order='YXZ';r.rotation.x=0;r.position.set(X,0,0);r.scale.set(1.1,.985-Math.abs(X)*1.2,1);r.rotation.z=Math.PI*.1;H.add(r)}
    if(TX.logo){const g=new T.PlaneGeometry(.065,.065,8,8),v=g.attributes.position;for(let i=0;i<v.count;i++){const x=v.getX(i),y=v.getY(i)+.037;v.setXYZ(i,x,y,.133*Math.sqrt(Math.max(.01,1-(x/.115)**2-(y/.117)**2))+.0025)}g.computeVertexNormals();const d=new T.Mesh(g,new T.MeshStandardMaterial({map:TX.logo,transparent:true,alphaTest:.06,roughness:.55,polygonOffset:true,polygonOffsetFactor:-3,side:T.DoubleSide}));d.name='Logo NDC asli - helmet';H.add(d)}
    this.pH=[H];H.rotation.x=-.06;if(fem){H.scale.set(.96,.95,.95);H.position.y+=.004}this.attach(H,'head');
    if(!low&&!fem){const strap=new T.Mesh(new T.TorusGeometry(.082,.0035,6,30,Math.PI),new T.MeshStandardMaterial({color:0x20262e,roughness:.9}));strap.rotation.z=Math.PI;strap.scale.set(.96,1.55,1);strap.position.set(0,TOP-.088,EYE.z-.055);this.pH.push(strap);this.attach(strap,'head')}
    // kacamata keselamatan
    const G=new T.Group();G.name='Safety glasses';G.position.set(0,EYE.y+.001,eyeBox.max.z-.039);
    const lens=new T.MeshPhysicalMaterial({color:0xa9d4ee,roughness:.05,metalness:0,transparent:true,opacity:fem?.16:.28,side:T.DoubleSide,envMapIntensity:fem?.5:1.6,depthWrite:false});
    const lg=new T.CylinderGeometry(.072,.07,.036,28,1,true,-1.02,2.04);const lm=new T.Mesh(lg,lens);lm.scale.z=.92;lm.renderOrder=4;G.add(lm);
    const fr=new T.MeshStandardMaterial({color:0x16202c,roughness:.4});
    for(const y of[-.0185,.0185]){const pts=[];for(let i=0;i<=32;i++){const a=-1.02+2.04*i/32;pts.push(new T.Vector3(Math.sin(a)*.073,y,Math.cos(a)*.0675))}const edge=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),32,y>0?.0019:.0011,8,false),fr);G.add(edge)}
    const bridge=new T.Mesh(new T.BoxGeometry(.018,.004,.006),fr);bridge.position.set(0,-.0165,.0665);G.add(bridge);
    for(const s of[1,-1]){const b=new T.Mesh(new T.BoxGeometry(.003,.008,.088),fr);b.position.set(s*.067,.013,-.005);b.rotation.y=s*.05;G.add(b);const sd=new T.Mesh(new T.BoxGeometry(.0022,.031,.04),new T.MeshPhysicalMaterial({color:0xa9d4ee,roughness:.08,transparent:true,opacity:.42,depthWrite:false,envMapIntensity:1.2}));sd.name='Pelindung samping';sd.position.set(s*.0668,.0,.014);sd.rotation.y=s*.06;sd.renderOrder=4;G.add(sd)}
    
    this.pK=[G];this.attach(G,'head');
    // kerah coverall
    const nk=REST[BI['neck01']].h;const cg=new T.CylinderGeometry(fem?.083:.069,fem?.094:.086,fem?.058:.05,28,1,true,.16,Math.PI*2-.32);this.collar=new T.MeshStandardMaterial({color:COL[this.suitKey]||COL.suit,roughness:.88,side:T.DoubleSide});const cl=new T.Mesh(cg,this.collar);cl.scale.z=.98;cl.position.set(0,nk.y+(fem?.0:.012),nk.z+(fem?.012:0));cl.rotation.x=.2;cl.castShadow=true;this.attach(cl,'spine01');
    // penutup kepala hijab, tampil saat helm dilepas
    if(fem){const g=this.b.geos.skin,P=g.attributes.position,N=g.attributes.normal,ix=g.index.array,CI=[],ln=z=>.04+.014*Math.max(0,Math.min(1,(z+.075)/.05))-.03*Math.max(0,Math.min(1,-(z+.08)/.05)),hd=v=>P.getY(v)-EYE.y>ln(P.getZ(v)-EYE.z);for(let i=0;i<ix.length;i+=3)if(hd(ix[i])||hd(ix[i+1])||hd(ix[i+2]))CI.push(ix[i],ix[i+1],ix[i+2]);const v=g.clone();v.morphAttributes={};v.setIndex(CI);const Q=v.attributes.position;for(let i=0;i<Q.count;i++)Q.setXYZ(i,P.getX(i)+N.getX(i)*.0105,Math.max(EYE.y+ln(P.getZ(i)-EYE.z),P.getY(i)+N.getY(i)*.0095),P.getZ(i)+N.getZ(i)*.0095);v.computeVertexNormals();const m=new T.SkinnedMesh(v,this.M.hijab);m.name='Penutup kepala';m.bind(this.skel,new T.Matrix4());m.castShadow=true;m.visible=false;this.root.add(m);this.pC=[m]}
    if(badge){const y=REST[BI['upperarm01.L']].h.y-.155,x=.098,z=chestZ(x,y);
      this.badgeMat=new T.MeshStandardMaterial({map:badgeTexture(null,name,role),roughness:.35});
      const b=new T.Mesh(new T.BoxGeometry(.058,.087,.002),[fr,fr,fr,fr,this.badgeMat,fr]);b.position.set(x,y,z+.007);b.rotation.set(-.06,.26,0);this.attach(b,'spine01');b.userData.z=b.position.z;this.badgeB=b;
      this.badgeIdentity=[name,role];const set=()=>{const old=this.badgeMat.map;this.badgeMat.map=badgeTexture(TX.logo.image,...this.badgeIdentity);old?.dispose();this.badgeMat.needsUpdate=true};
      const w=()=>TX.logo.image&&TX.logo.image.complete?set():setTimeout(w,120);w()}
    if(this.kind9){const y=REST[BI['upperarm01.L']].h.y-.135,P=this.b.geos.suit.attributes.position;let z=0;for(let i=0;i<P.count;i++)if(Math.abs(P.getX(i))<.05&&Math.abs(P.getY(i)-y)<.05)z=Math.min(z,P.getZ(i));const c=document.createElement('canvas');c.width=512;c.height=224;const x=c.getContext('2d');const dr=()=>{x.clearRect(0,0,512,224);x.fillStyle='#f4f8fa';x.beginPath();x.roundRect(4,4,504,216,20);x.fill();const g=TX.logo.image;if(g?.complete&&g.naturalWidth)x.drawImage(g,16,24,176,176);x.fillStyle='#04214f';x.textAlign='center';x.font='700 74px Arial';x.fillText('TAMU',346,104);x.font='600 34px Arial';x.fillText('NDC Offshore',346,162);t.needsUpdate=true};const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;dr();const w9=()=>TX.logo.image?.complete?dr():setTimeout(w9,150);w9();const g=new T.PlaneGeometry(.25,.11,10,4),V=g.attributes.position;for(let i=0;i<V.count;i++){const u=V.getX(i);V.setZ(i,-u*u*1.1)}g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({map:t,roughness:.7,transparent:true,alphaTest:.4}));m.position.set(0,y,z-.019);m.rotation.y=Math.PI;m.rotation.order='YXZ';m.rotation.x=-.07;this.attach(m,'spine01');this.pB=[m]}
    // pelindung telinga dan jaket pelampung, dipakai di zona yang memerlukannya
    if(this.dynamicPPE){const e=new T.Group();e.name='Hearing protection';e.position.set(0,EYE.y-.012,EYE.z-.09);const em=new T.MeshPhysicalMaterial({color:0xd9301c,roughness:.4,clearcoat:.5}),ed=new T.MeshStandardMaterial({color:0x16202c,roughness:.8});for(const s of[-1,1]){const c=new T.Mesh(new T.SphereGeometry(.034,20,14),em);c.scale.set(.62,1.12,.95);c.position.x=s*.092;const p=new T.Mesh(new T.CylinderGeometry(.03,.03,.014,20),ed);p.rotation.z=Math.PI/2;p.position.x=s*.078;const b=new T.Mesh(new T.BoxGeometry(.006,.075,.012),ed);b.position.set(s*.104,.05,0);b.rotation.z=s*.12;e.add(c,p,b)}this.pT=[e];this.attach(e,'head');
      const{REST,BI,geos,chestZ}=this.b,g=geos.suit,P=g.attributes.position,N=g.attributes.normal,ix=g.index.array,y0=REST[BI['spine05']].h.y-.02,y1=REST[BI['neck01']].h.y-.03,xs=Math.abs(REST[BI['upperarm01.L']].h.x)*.96;
      // potongan pakaian yang dibentuk dari permukaan baju, tepinya dirapikan dengan menjepit titik luar
      const shape=(lo,hi,off,mat)=>{const I=[],inn=v=>P.getY(v)>lo&&P.getY(v)<hi&&Math.abs(P.getX(v))<xs;for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]];if(t.some(inn)&&t.every(v=>Math.abs(P.getX(v))<xs+.05))I.push(...t)}const v=g.clone();v.setIndex(I);const Q=v.attributes.position;for(let i=0;i<Q.count;i++)Q.setXYZ(i,Math.max(-xs-.012,Math.min(xs+.012,Q.getX(i)+N.getX(i)*off)),Math.max(lo,Math.min(hi,Q.getY(i))),Q.getZ(i)+N.getZ(i)*off);v.computeVertexNormals();const m=new T.SkinnedMesh(v,mat);m.name='Life jacket';m.bind(this.skel,new T.Matrix4());m.castShadow=true;this.root.add(m);(this.pV??=[]).push(m)};
      shape(y0,y1,.028,new T.MeshStandardMaterial({color:0xe3c313,roughness:.8,side:T.DoubleSide}));const st=new T.MeshStandardMaterial({color:0xdfe5e8,roughness:.35,side:T.DoubleSide});for(const q of[.24,.55])shape(y0+(y1-y0)*q,y0+(y1-y0)*q+.034,.034,st);
      // Jas lab putih: gunakan mesh skinned asli di atas coverall, dengan bukaan depan dan lengan panjang.
      const coat=g.clone(),CP=coat.attributes.position,CI=[],bottom=REST[BI['root']].h.y-.10;
      const inside=v=>P.getY(v)>bottom||Math.abs(P.getX(v))>xs+.025&&P.getY(v)>bottom-.15;
      for(let i=0;i<ix.length;i+=3){const tri=[ix[i],ix[i+1],ix[i+2]];if(tri.every(inside)&&!tri.every(v=>{const h=P.getY(v)-(REST[BI['neck01']].h.y-.13);return N.getZ(v)>.1&&h>0&&Math.abs(P.getX(v))<h*.42}))CI.push(...tri)}
      coat.setIndex(CI);for(let i=0;i<CP.count;i++)CP.setXYZ(i,P.getX(i)+N.getX(i)*.008,P.getY(i)+N.getY(i)*.008,P.getZ(i)+N.getZ(i)*.008);coat.computeVertexNormals();
      const cm=new T.SkinnedMesh(coat,new T.MeshStandardMaterial({color:0xf5f7f8,roughness:.84,side:T.DoubleSide}));cm.name='Jas laboratorium';cm.bind(this.skel,new T.Matrix4());cm.castShadow=true;this.root.add(cm);this.pLab=[cm];
      const bg=new T.Group(),bm=new T.MeshStandardMaterial({color:0x8d979d,roughness:.4}),sm=new T.MeshStandardMaterial({color:0xcfd6d9,roughness:.9});for(let i=0;i<4;i++){const y=REST[BI['neck01']].h.y-.17-i*.085,z=chestZ(0,y)+.012,b=new T.Mesh(new T.CylinderGeometry(.0065,.0065,.004,12),bm);b.rotation.x=Math.PI/2;b.position.set(.012,y,z);const l=new T.Mesh(new T.BoxGeometry(.003,.086,.002),sm);l.position.set(-.006,y,z-.001);bg.add(b,l)}this.attach(bg,'spine01');this.pLab.push(bg);}
    // detektor gas personal di dada kanan dan pelindung wajah bening di helm
    if(this.dynamicPPE){const{REST,BI,EYE,eyeBox,chestZ}=this.b,y=REST[BI['upperarm01.L']].h.y-.13,x=-.095,z=chestZ(x,y),g=new T.Group();g.name='Detektor gas personal';const ye=new T.MeshStandardMaterial({color:0xf2b90c,roughness:.45}),dk=new T.MeshStandardMaterial({color:0x1a222b,roughness:.5});g.add(new T.Mesh(new T.BoxGeometry(.044,.066,.02),ye));const sc=new T.Mesh(new T.BoxGeometry(.03,.02,.002),new T.MeshBasicMaterial({color:0x9fd8c4}));sc.position.set(0,.012,.011);g.add(sc);for(const s of[-1,1]){const q=new T.Mesh(new T.CylinderGeometry(.007,.007,.004,12),dk);q.rotation.x=Math.PI/2;q.position.set(s*.011,-.016,.011);g.add(q)}const cp=new T.Mesh(new T.BoxGeometry(.018,.022,.008),dk);cp.position.set(0,.04,0);g.add(cp);g.position.set(x,y,z+.013);g.rotation.y=-.24;this.pD=[g];this.attach(g,'spine01');
      const f=new T.Group();f.name='Pelindung wajah';const sh=new T.Mesh(new T.CylinderGeometry(.128,.12,.21,32,1,true,-1.15,2.3),new T.MeshPhysicalMaterial({color:0xcfe8f5,roughness:.05,transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.6}));sh.renderOrder=6;const br=new T.Mesh(new T.TorusGeometry(.128,.007,6,30,2.4),dk);br.rotation.x=Math.PI/2;br.rotation.z=Math.PI/2-1.2;br.position.y=.105;f.add(sh,br);f.position.set(0,EYE.y-.05,eyeBox.max.z-.095);this.pF=[f];this.attach(f,'head')}

    // radio HT di pinggang
    const r=new T.Group(),rb=new T.Mesh(new T.BoxGeometry(.05,.1,.03),fr),an=new T.Mesh(new T.CylinderGeometry(.005,.005,.09,8),fr);an.position.set(.015,.09,0);r.add(rb,an);r.position.set(-.178,REST[BI['spine05']].h.y+.0,.02);r.rotation.y=1.5;this.attach(r,'spine05');
    if(this.dynamicPPE)this.setPPE('hk');
    if(!this.lead&&!this.student){const c=new T.Group(),base=new T.Mesh(new T.BoxGeometry(.105,.145,.009),new T.MeshStandardMaterial({color:0x253e55,roughness:.6})),paper=new T.Mesh(new T.BoxGeometry(.082,.12,.003),new T.MeshStandardMaterial({color:0xe7e7d9,roughness:.9}));paper.position.z=.006;c.add(base,paper);c.position.set(.01,-.035,.035);c.rotation.x=-.7;this.B('wrist.L').add(c);c.visible=false;this.workerPad=c;
      const mm=(c,r=.6,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,...o}),bt=new T.Group(),bo=new T.Mesh(new T.CylinderGeometry(.034,.034,.12,18),mm(0xb9d8e6,.1,{transparent:true,opacity:.55})),wt=new T.Mesh(new T.CylinderGeometry(.031,.031,.07,18),mm(0x7d8a6a,.3)),cp=new T.Mesh(new T.CylinderGeometry(.022,.022,.022,16),mm(0x1f6fb5));wt.position.y=-.022;cp.position.y=.07;bt.add(wt,bo,cp);bt.position.set(-.012,-.07,.045);
      const wr=new T.Group(),ba=new T.Mesh(new T.BoxGeometry(.02,.24,.008),mm(0xaab3ba,.35,{metalness:.8})),hd=new T.Mesh(new T.TorusGeometry(.024,.009,8,16,4.6),mm(0xaab3ba,.35,{metalness:.8}));hd.position.y=.135;hd.rotation.z=2.3;wr.add(ba,hd);wr.position.set(0,-.08,.03);wr.rotation.x=1.25;
      const bx=new T.Group(),bb=new T.Mesh(new T.BoxGeometry(.3,.19,.2),mm(0x2a6fb0)),lid=new T.Mesh(new T.BoxGeometry(.31,.05,.21),mm(0xf1f4f6)),hn=new T.Mesh(new T.TorusGeometry(.06,.009,8,18,Math.PI),mm(0x23282d));lid.position.y=.11;hn.position.y=.14;bx.add(bb,lid,hn);bx.position.set(0,-.29,.01);
      const pl=new T.Group(),st=new T.Mesh(new T.CylinderGeometry(.011,.011,1.5,8),mm(0xd9b04a)),bh=new T.Mesh(new T.BoxGeometry(.26,.05,.07),mm(0x2b5d8c));st.position.y=-.32;bh.position.y=-1.07;pl.add(st,bh);
      this.props={sample:bt,wrench:wr,carry:bx,clean:pl};for(const k in this.props){this.props[k].visible=false;this.B('wrist.R').add(this.props[k])}}
  }
  // jauh = true memakai jaring ringan. APD tetap terlihat
  setFar(f){if(this.far===f)return;this.far=f;this.root.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.userData.full??o.geometry;if(f&&g.index.count>1500){o.userData.full=g;o.geometry=lite(g,/skin|hijab|Penutup/.test(o.name)?.016:.03)}else if(!f&&o.userData.full){o.geometry=o.userData.full;o.userData.full=null}});for(const m of this.meshes)if(/eye|brow/.test(m.name))m.visible=!f}
  setWorkerIdentity(name,role,suit,helmet,skin,hijab){if(skin)this.M.skin.color.set(skin);if(hijab)this.M.hijab.color.set(hijab);this.badgeIdentity=[name,role];this.M.suit.map=TX[suit]||TX.suit;this.collar?.color.set(COL[suit]||COL.suit);this.helmetMaterial.color.set(helmet);if(this.badgeMat){const old=this.badgeMat.map;this.badgeMat.map=badgeTexture(TX.logo?.image?.complete?TX.logo.image:null,name,role);old?.dispose();this.badgeMat.needsUpdate=true}}
  // kode APD: h helm, k kacamata, t telinga, l pelampung, j jas lab, d detektor gas personal, f pelindung wajah, g/c/n/e jenis sarung tangan. Tanpa kode h helm dilepas, misalnya di laboratorium dan ruang kendali
  setPPE(c){if(!this.dynamicPPE)return;if(this.far)this.setFar(false);const gl=['c','e','n','g'].find(k=>String(c||'').includes(k))||'';c=['h','k'].filter(k=>String(c||'').includes(k)).join('')+['t','l','j','d','f'].filter(k=>String(c||'').includes(k)).join('')+gl;const sk=this.meshes.find(m=>m.name==='skin');if(sk)sk.geometry=gloveGeo(this.b,gl);this.ppeNow=c;const on=(L,v)=>L?.forEach(o=>o.visible=v);on(this.pH,c.includes('h'));for(const m of this.meshes)if(m.name==='hair')m.visible=!c.includes('h');on(this.pK,c.includes('k'));on(this.pC,!c.includes('h'));on(this.pT,c.includes('t'));on(this.pV,c.includes('l'));on(this.pB,!c.includes('l')&&!c.includes('j'));on(this.pLab,c.includes('j'));on(this.pD,c.includes('d'));on(this.pF,c.includes('f'));if(this.badgeB)this.badgeB.position.z=this.badgeB.userData.z+(c.includes('l')?.03:c.includes('j')?.014:0)}
  aim(name,x,y,z,k=1){const{BI}=this.b; // arahkan tulang (ruang model) lalu ubah ke rotasi lokal
    const b=this.bones[BI[name]];_v.set(x,y,z).normalize();_q.setFromUnitVectors(this.restDir[name],_v);
    if(k<1)_q.slerp(_q2.identity(),1-k);
    const p=this.modelQ(b.parent);b.quaternion.copy(p.invert().multiply(_q));
  }
  modelQ(b){const q=new T.Quaternion();const l=[];while(b&&b.isBone){l.push(b);b=b.parent}for(let i=l.length-1;i>=0;i--)q.multiply(l[i].quaternion);return q}
  B(n){const{BI}=this.b;return this.bones[BI[n]]}
  pose(dt){const{REST}=this.b;
    this.t+=dt;const t=this.t,s=this.speed,mv=Math.min(1,s/1.3);this.phase+=dt*(s>0.05?(4.6+s*1.25):0);const p=this.phase,run=Math.min(1,Math.max(0,(s-2.6)/3));
    const br=Math.sin(t*1.5);const amp=(.38+.14*run)*mv;
    this.B('root').position.y=REST[0].h.y-(mv*.018)+Math.abs(Math.sin(p))*.032*mv+br*.0008;
    this.B('spine05').rotation.set(.02+run*.09+(this.climb||0)*.13*mv,Math.sin(p)*.07*mv,Math.sin(t*.55)*.012*(1-mv));this.B('spine02').rotation.set(.012*br-.02,-Math.sin(p)*.12*mv,0);
    const tk=this.talk*(1-mv),g=Math.sin(t*1.9)*.5+Math.sin(t*3.1+1)*.3;
    for(const s2 of['L','R']){const q=s2==='L'?1:-1,ph=s2==='L'?p:p+Math.PI,sn=Math.sin(ph),cs=Math.cos(ph);
      const sh=mv<.02&&s2==='R'?.03:0;
      const cu=Math.max(0,this.climb||0)*mv,cd=Math.max(0,-(this.climb||0))*mv,li=Math.max(0,sn);this.aim('upperleg01.'+s2,q*(.035+sh),-1+li*cu*.55,sn*amp*(1-cd*.35)+sh*.6+li*cu*.75);const kn=mv*(Math.max(0,cs)*(.72+.6*run)+.08)+sh*1.2+li*cu*1.15+Math.max(0,-sn)*cd*.45;
      this.aim('lowerleg01.'+s2,q*.0,-1,sn*amp*(1-cd*.35)+li*cu*.55-kn);
      this.aim('foot.'+s2,q*.16,-.42+(-sn*.22-Math.max(0,cs)*.28)*mv,.9);
      let ax=q*.2,ay=-1,az=-sn*amp*.85-.02,bx=q*.09,by=-1,bz=-sn*amp*.85+.24+mv*(.22+run*.9);
      // gestur bicara: tangan kanan terbuka, tangan kiri tenang
      if(s2==='R'&&tk>0){const k=tk*(.65+.35*Math.sin(t*.43));ax=T.MathUtils.lerp(ax,q*.26,k);az=T.MathUtils.lerp(az,.2+g*.05,k);bx=T.MathUtils.lerp(bx,q*(.16+g*.18),k);by=T.MathUtils.lerp(by,.02+g*.28,k);bz=T.MathUtils.lerp(bz,1,k)}
      if(s2==='L'&&tk>0){const k=tk*Math.max(0,Math.sin(t*.31+2))*.8;az=T.MathUtils.lerp(az,.14,k);bx=T.MathUtils.lerp(bx,q*(.05-g*.14),k);by=T.MathUtils.lerp(by,-.15+g*.2,k);bz=T.MathUtils.lerp(bz,1,k)}
      if(s2==='L'&&this.point>0){const k=this.point*(1-mv);ax=T.MathUtils.lerp(ax,.95,k);ay=T.MathUtils.lerp(ay,-.12,k);az=T.MathUtils.lerp(az,.1,k);bx=T.MathUtils.lerp(bx,1,k);by=T.MathUtils.lerp(by,.1,k);bz=T.MathUtils.lerp(bz,.12,k)}
      this.aim('upperarm01.'+s2,ax,ay,az);this.aim('lowerarm01.'+s2,bx,by,bz);
      const pt=s2==='L'?this.point:0;
      for(let f=1;f<=5;f++)for(let j=1;j<=3;j++){const b=this.B(`finger${f}-${j}.${s2}`);if(!b)continue;const c=(f===1?.1:.24+.03*f)*(1-tk*.55)*(f===2?1-pt*.8:1+pt*.5);b.rotation.set(f===1?0:c*.35,0,f===1?0:-q*c)}
    }
    const wa=this.speed>.4&&this.workerAction!=='carry'?'':this.workerAction;if(this.workerPad)this.workerPad.visible=wa==='note'||wa==='inspect';if(this.props)for(const k in this.props)this.props[k].visible=wa===k||k==='sample'&&wa==='bench';if(wa==='carry'){this.aim('upperarm01.R',-.14,-1,.02);this.aim('lowerarm01.R',-.08,-1,.12)}if(wa&&wa!=='carry'&&mv<.15){const q2=Math.sin(t*2.1);if(wa==='radio'){this.aim('upperarm01.R',-.22,-.7,.34);this.aim('lowerarm01.R',-.05,.75,.48)}else if(wa==='wrench'){this.B('spine05').rotation.x=.3;this.aim('upperarm01.R',-.16,-.72,.55);this.aim('lowerarm01.R',.1+q2*.16,-.22+q2*.2,.9);this.aim('upperarm01.L',.2,-.8,.5);this.aim('lowerarm01.L',-.12,-.12,.9)}else if(wa==='sample'){this.B('spine05').rotation.x=.12;this.aim('upperarm01.R',-.12,-.75,.42);this.aim('lowerarm01.R',.14,.18+q2*.05,.9);this.aim('upperarm01.L',.14,-.72,.4);this.aim('lowerarm01.L',-.24,.32,.85)}else if(wa==='bench'){this.B('spine05').rotation.x=.14;this.aim('upperarm01.R',-.16,-.8,.4);this.aim('lowerarm01.R',.05+q2*.12,.1+q2*.06,.95);this.aim('upperarm01.L',.16,-.8,.4);this.aim('lowerarm01.L',-.1,.02,.95)}else if(wa==='micro'){this.B('spine05').rotation.x=.34;this.B('spine02').rotation.x=.16;this.aim('upperarm01.R',-.2,-.8,.42);this.aim('lowerarm01.R',.12+q2*.02,.12,.95);this.aim('upperarm01.L',.2,-.8,.42);this.aim('lowerarm01.L',-.12,.12+q2*.02,.95)}else if(wa==='type'||wa==='seat'){const k=wa==='seat'?.55:.42;this.aim('upperarm01.R',-.1,-.8,k);this.aim('lowerarm01.R',.06,-.02+Math.sin(t*9)*.02,1);this.aim('upperarm01.L',.1,-.8,k);this.aim('lowerarm01.L',-.06,-.02+Math.cos(t*8)*.02,1)}else if(wa==='clean'){this.B('spine05').rotation.x=.16;this.aim('upperarm01.R',-.1,-.8,.45+q2*.12);this.aim('lowerarm01.R',.14,-.35,.8+q2*.2);this.aim('upperarm01.L',.05,-.85,.35+q2*.1);this.aim('lowerarm01.L',-.4,-.5,.6+q2*.2)}else if(wa==='wave'){this.aim('upperarm01.R',-.62,.25,.32);this.aim('lowerarm01.R',-.16+Math.sin(t*7.5)*.42,1,.2);for(let f=2;f<=5;f++)for(let j=1;j<=3;j++)this.B(`finger${f}-${j}.R`)?.rotation.set(0,0,0)}else if(wa==='main'){const w=Math.sin(t*3.3+(this.phase0??=Math.random()*3));this.B('spine05').rotation.x=.2;this.aim('upperarm01.R',-.34,-.75,.4+w*.2);this.aim('lowerarm01.R',.2+w*.55,.05+w*.15,.95);this.aim('upperarm01.L',.26,-.9,.2);this.aim('lowerarm01.L',-.1,-.25,.9)}else if(wa==='makan'){const w=Math.max(0,Math.sin(t*.9+(this.phase0??=Math.random()*6)));this.aim('upperarm01.R',-.2,-.8,.42);this.aim('lowerarm01.R',.25,-.1+w*.85,.9-w*.35);this.aim('upperarm01.L',.2,-.84,.4);this.aim('lowerarm01.L',-.25,-.12,.9)}else if(wa==='baca'){for(const[s3,q3]of[['L',1],['R',-1]]){this.aim('upperarm01.'+s3,q3*.12,-.85,.34);this.aim('lowerarm01.'+s3,-q3*.18,.22,.9)}}else if(wa==='brief'){this.aim('upperarm01.R',-.35,-.7,.35);this.aim('lowerarm01.R',-.28,.2,.85+Math.sin(t*1.6)*.12)}else{this.aim('upperarm01.L',.16,-.72,.3);this.aim('lowerarm01.L',.05,.25,.9);this.aim('upperarm01.R',-.2,-.73,.31);this.aim('lowerarm01.R',-.12,.12+Math.sin(t*2)*.13,.85)}}
    if(this.seat){this.B('root').position.y=REST[0].h.y-.33;for(const s2 of['L','R']){const q=s2==='L'?1:-1;this.aim('upperleg01.'+s2,q*.14,-.1,1);this.aim('lowerleg01.'+s2,q*.03,-1,-.08);this.aim('foot.'+s2,q*.12,-.42,.9)}}
    const n=this.B('neck02'),h=this.B('head');n.rotation.y=this.look*.45;h.rotation.set((this.nod||0)+(wa==='baca'?.32:wa==='makan'?.12:wa==='micro'?.35:wa==='wrench'||wa==='bench'||wa==='sample'?.24:.02)+tk*Math.sin(t*2.3)*.035,this.look*.5+Math.sin(t*.7)*.03,tk*Math.sin(t*1.3)*.03);
    this.nextBlink-=dt;if(this.nextBlink<0){this.blink=1;this.nextBlink=2+Math.random()*3.5}this.blink=Math.max(0,this.blink-dt*7);const bl=Math.sin(Math.min(1,this.blink)*Math.PI);
    for(const m of this.meshes){const d=m.morphTargetDictionary;if(!d||this.far||!m.morphTargetInfluences)continue;const I=m.morphTargetInfluences;if('open'in d)I[d.open]=this.mouth*(this.fem?.5:.6)*(1-.35*this.vs[1])-(this.fem?.13:0);if('blink'in d)I[d.blink]=bl;if('smile'in d)I[d.smile]=(this.lead?.85:this.fem?.6:.25)+.12*Math.sin(t*.4)+this.mouth*this.vs[0]*.2;if('purse'in d)I[d.purse]=this.mouth*this.vs[1]*.85}
  }
}
