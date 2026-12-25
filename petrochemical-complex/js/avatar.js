// Naira dan pekerja lain: mesh manusia ber-rig + APD + animasi prosedural.
import * as T from 'three';
import MALE from './avatar-data.js';
import NAIRA from './naira-data.js';
const bin=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer};
const v3=(x,y,z)=>new T.Vector3(x,y,z);
function makeBody(DATA){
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
  if(k==='skin'){ // sarung tangan kerja: warna per-verteks pada tangan
    const c=new Float32Array(F.length);
    for(let i=0;i<S.length/4;i++){let hand=0;for(let j=0;j<4;j++){const n=REST[S[i*4+j]].n;if(/wrist|finger/.test(n))hand+=W[i*4+j]/255}
      const h=hand>.5;c.set(h?[.16,.24,.38]:[1,1,1],i*3)}
    g.setAttribute('color',new T.BufferAttribute(c,3));
  }
  g.boundingSphere=new T.Sphere(v3(0,.9,0),2.2);geos[k]=g;
}
function centre(g){g.computeBoundingBox();return g.boundingBox.getCenter(v3())}
const EYE=centre(geos.eye),eyeBox=geos.eye.boundingBox.clone();
geos.skin.computeBoundingBox();const TOP=geos.skin.boundingBox.max.y;
const chestZ=(x,y)=>{let z=0;const p=geos.suit.attributes.position;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-x)<.035&&Math.abs(p.getY(i)-y)<.035)z=Math.max(z,p.getZ(i));return z};
return{REST,BI,geos,EYE,eyeBox,TOP,chestZ,neckR:geos.hijab?1:0}}
const BODY={};const body=n=>BODY[n]??=makeBody(n==='naira'?NAIRA:MALE);
let TX;
export function loadAvatarTextures(loader,aniso=4){
  const L=(f,srgb=true)=>{const t=loader.load('img/'+f);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;return t};
  TX={suit:L('suit.jpg'),skin:L('skin.jpg'),skinN:L('skin-n.jpg'),hair:L('hair.png'),brow:L('brow.png'),lash:L('lash.png'),eye:L('eye.png'),shoe:L('shoe.png'),teeth:L('teeth.png'),cloth:(()=>{const t=L('n_steel.jpg',false);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(9,9);return t})(),logo:L('ndc-logo.png')};
  return TX;
}
function badgeTexture(logoImg,name,role){
  const c=document.createElement('canvas');c.width=320;c.height=480;const x=c.getContext('2d');
  x.fillStyle='#fff';x.fillRect(0,0,320,480);x.fillStyle='#04214f';x.fillRect(0,0,320,34);x.fillRect(0,440,320,40);x.fillStyle='#0a86e8';x.fillRect(0,34,320,6);
  x.fillStyle='#c9ced6';x.beginPath();x.roundRect(130,10,60,14,7);x.fill();
  if(logoImg)x.drawImage(logoImg,35,54,250,250);
  x.fillStyle='#04214f';x.textAlign='center';x.font='700 58px Arial';x.fillText(name,160,364);x.font='500 25px Arial';x.fillStyle='#2b4a75';x.fillText(role,160,402);
  x.fillStyle='#fff';x.font='600 18px Arial';x.fillText('NDC Petrochemical Complex',160,467);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
const _q=new T.Quaternion(),_q2=new T.Quaternion(),_v=v3(),_m=new T.Matrix4();
export class Human{
  constructor({kind='crew',name='NAIRA',role='Pemandu Kunjungan',suit=0xffffff,helmet=0xf4f6f8,badge=true,skin=0xffffff,scale=1.035,low=false,hijab=0xbcd6ea}={}){
    const{REST,BI,geos,EYE,eyeBox,TOP,chestZ}=this.b=body(kind),fem=kind==='naira';this.fem=fem;
    this.root=new T.Group();this.root.scale.setScalar(scale);
    this.bones=REST.map(b=>{const o=new T.Bone();o.name=b.n;return o});
    REST.forEach((b,i)=>{if(b.p>=0){this.bones[b.p].add(this.bones[i]);this.bones[i].position.copy(b.h).sub(REST[b.p].h)}else{this.bones[i].position.copy(b.h);this.root.add(this.bones[i])}});
    this.root.updateMatrixWorld(true);
    const inv=REST.map(b=>new T.Matrix4().makeTranslation(-b.h.x,-b.h.y,-b.h.z));
    this.skel=new T.Skeleton(this.bones,inv);
    const S=(o)=>new T.MeshStandardMaterial(o);
    const M={suit:S({map:TX.suit,color:suit,roughness:.86}),skin:S({map:TX.skin,color:skin,roughness:.56,vertexColors:true}),
      hair:S({map:TX.hair,color:0x55504c,alphaTest:.45,roughness:.6,side:T.DoubleSide}),brow:S({map:TX.brow,color:0x2a211c,transparent:true,roughness:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
      lash:S({map:TX.lash,color:0x15100e,transparent:true,depthWrite:false,side:T.DoubleSide}),eye:S({map:TX.eye,color:0xd8c4bc,roughness:.12,transparent:true}),shoe:S({map:TX.shoe,color:0x8a7f76,roughness:.55}),teeth:S({map:TX.teeth,roughness:.3}),hijab:new T.MeshPhysicalMaterial({color:hijab,roughness:.82,sheen:.5,sheenRoughness:.6,sheenColor:new T.Color(0xffffff),side:T.DoubleSide,normalMap:TX.cloth,normalScale:new T.Vector2(.25,.25)})};
    if(fem){M.skin.map=TX.skinN;M.skin.roughness=.62;M.brow.color.set(0x1a110d);M.lash.color.set(0x0a0706)}
    this.meshes=[];
    for(const k of['suit','skin','shoe','eye','brow',fem?'hijab':'hair',...(low?[]:['lash','teeth'])]){
      const m=new T.SkinnedMesh(geos[k],M[k]);m.bind(this.skel,new T.Matrix4());m.castShadow=k==='suit'||k==='skin'||k==='shoe'||k==='hijab';m.receiveShadow=true;m.frustumCulled=true;m.name=k;
      if(k==='brow')m.renderOrder=1;if(k==='lash')m.renderOrder=2;this.root.add(m);this.meshes.push(m)}
    this.M=M;this.ppe(helmet,badge,name,role,low);
    this.t=Math.random()*9;this.phase=0;this.speed=0;this.mouth=0;this.talk=0;this.point=0;this.look=0;this.blink=0;this.nextBlink=2;
    this.restDir={};
    const d=(a,b)=>REST[BI[b]].h.clone().sub(REST[BI[a]].h).normalize();
    for(const s of['L','R'])Object.assign(this.restDir,{['upperarm01.'+s]:d('upperarm01.'+s,'lowerarm01.'+s),['lowerarm01.'+s]:d('lowerarm01.'+s,'wrist.'+s),['wrist.'+s]:d('wrist.'+s,'finger3-1.'+s),['upperleg01.'+s]:d('upperleg01.'+s,'lowerleg01.'+s),['lowerleg01.'+s]:d('lowerleg01.'+s,'foot.'+s),['foot.'+s]:d('foot.'+s,'toe1-1.'+s)});
    this.pose(0);
  }
  attach(o,bone){const{BI,REST}=this.b;const i=BI[bone];o.position.sub(REST[i].h);this.bones[i].add(o);return o}
  ppe(col,badge,name,role,low){const{REST,BI,EYE,eyeBox,TOP,chestZ}=this.b,fem=this.fem;
    const hx=0,hy=TOP,hz=EYE.z-.085;
    const H=new T.Group();H.position.set(hx,hy-.075,hz+.0);
    const shell=new T.MeshPhysicalMaterial({color:col,roughness:.32,clearcoat:.6,clearcoatRoughness:.25});
    const pts=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI/2;pts.push(new T.Vector2(Math.cos(a)*.108+.0001,Math.sin(a)*.112))}
    const dome=new T.Mesh(new T.LatheGeometry([new T.Vector2(.112,-.018),...pts],40),shell);dome.scale.set(1,1,1.16);dome.castShadow=true;H.add(dome);
    // pet depan + tepi
    const sh=new T.Shape();for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,f=Math.max(0,Math.sin(a));const r=.118+.036*Math.pow(f,2.2);const X=Math.cos(a)*r,Y=Math.sin(a)*r*1.14;i?sh.lineTo(X,Y):sh.moveTo(X,Y)}
    const ho=new T.Path();for(let i=0;i<=40;i++){const a=-i/40*Math.PI*2;const X=Math.cos(a)*.108,Y=Math.sin(a)*.125;i?ho.lineTo(X,Y):ho.moveTo(X,Y)}sh.holes.push(ho);
    const brim=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.004,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2,curveSegments:10}),shell);brim.rotation.x=Math.PI/2+.05;brim.position.y=-.014;brim.castShadow=true;H.add(brim);
    for(const X of fem?[]:[-.052,.052]){const r=new T.Mesh(new T.TorusGeometry(.117,.006,6,24,Math.PI*.8),shell);r.rotation.y=Math.PI/2;r.rotation.order='YXZ';r.rotation.x=0;r.position.set(X,0,0);r.scale.set(1.1,.985-Math.abs(X)*1.2,1);r.rotation.z=Math.PI*.1;H.add(r)}
    if(TX.logo){const g=new T.SphereGeometry(1,20,16,Math.PI/2-.26,.52,Math.PI/2-.66,.5);const u=g.attributes.uv;const d=new T.Mesh(g,new T.MeshStandardMaterial({map:TX.logo,transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2}));d.scale.set(.1125,.1165,.1295);for(const c of H.children)if(c.geometry.type==='TorusGeometry')c.visible=true;H.add(d);d.renderOrder=3}
    H.rotation.x=-.06;if(fem){H.scale.set(.96,.95,.95);H.position.y+=.004}this.attach(H,'head');
    if(!low&&!fem){const strap=new T.Mesh(new T.TorusGeometry(.082,.0035,6,30,Math.PI),new T.MeshStandardMaterial({color:0x20262e,roughness:.9}));strap.rotation.z=Math.PI;strap.scale.set(.96,1.55,1);strap.position.set(0,TOP-.088,EYE.z-.055);this.attach(strap,'head')}
    // kacamata keselamatan
    const G=new T.Group();G.position.set(0,EYE.y+.001,eyeBox.max.z-.052);
    const lens=new T.MeshPhysicalMaterial({color:0xa9d4ee,roughness:.05,metalness:0,transparent:true,opacity:fem?.1:.27,side:T.DoubleSide,envMapIntensity:fem?.5:1.6,depthWrite:false});
    const lg=new T.CylinderGeometry(.072,.07,.036,28,1,true,-1.02,2.04);const lm=new T.Mesh(lg,lens);lm.scale.z=.92;lm.renderOrder=4;G.add(lm);
    const fr=new T.MeshStandardMaterial({color:0x16202c,roughness:.4});
    const arc=new T.Mesh(new T.TorusGeometry(.0725,.0022,6,30,2.1),fr);arc.rotation.x=Math.PI/2;arc.rotation.z=Math.PI/2-1.05;arc.position.y=.0185;arc.scale.y=.92;G.add(arc);
    for(const s of[1,-1]){const b=new T.Mesh(new T.BoxGeometry(.003,.008,.088),fr);b.position.set(s*.0665,.013,-.008);b.rotation.y=s*.05;G.add(b)}
    
    this.attach(G,'head');
    // kerah coverall
    const nk=REST[BI['neck01']].h;const cg=new T.CylinderGeometry(fem?.083:.069,fem?.094:.086,fem?.058:.05,28,1,true,.16,Math.PI*2-.32);const cl=new T.Mesh(cg,new T.MeshStandardMaterial({color:new T.Color(0x16325c).multiply(this.M.suit.color),roughness:.88,side:T.DoubleSide}));cl.scale.z=.98;cl.position.set(0,nk.y+(fem?.0:.012),nk.z+(fem?.012:0));cl.rotation.x=.2;cl.castShadow=true;this.attach(cl,'spine01');
    if(badge){const y=REST[BI['upperarm01.L']].h.y-.155,x=.098,z=chestZ(x,y);
      this.badgeMat=new T.MeshStandardMaterial({map:badgeTexture(null,name,role),roughness:.35});
      const b=new T.Mesh(new T.BoxGeometry(.058,.087,.002),[fr,fr,fr,fr,this.badgeMat,fr]);b.position.set(x,y,z+.007);b.rotation.set(-.06,.26,0);this.attach(b,'spine01');
      const set=()=>{this.badgeMat.map=badgeTexture(TX.logo.image,name,role);this.badgeMat.needsUpdate=true};
      const w=()=>TX.logo.image&&TX.logo.image.complete?set():setTimeout(w,120);w()}
    // radio HT di pinggang
    const r=new T.Group(),rb=new T.Mesh(new T.BoxGeometry(.05,.1,.03),fr),an=new T.Mesh(new T.CylinderGeometry(.005,.005,.09,8),fr);an.position.set(.015,.09,0);r.add(rb,an);r.position.set(-.178,REST[BI['spine05']].h.y+.0,.02);r.rotation.y=1.5;this.attach(r,'spine05');
  }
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
    this.B('spine05').rotation.set(.02+run*.09,Math.sin(p)*.07*mv,Math.sin(t*.55)*.012*(1-mv));this.B('spine02').rotation.set(.012*br-.02,-Math.sin(p)*.12*mv,0);
    const tk=this.talk*(1-mv),g=Math.sin(t*1.9)*.5+Math.sin(t*3.1+1)*.3;
    for(const s2 of['L','R']){const q=s2==='L'?1:-1,ph=s2==='L'?p:p+Math.PI,sn=Math.sin(ph),cs=Math.cos(ph);
      const sh=mv<.02&&s2==='R'?.03:0;
      this.aim('upperleg01.'+s2,q*(.035+sh),-1,sn*amp+sh*.6);const kn=mv*(Math.max(0,cs)*(.72+.6*run)+.08)+sh*1.2;
      this.aim('lowerleg01.'+s2,q*.0,-1,sn*amp-kn);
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
    const n=this.B('neck02'),h=this.B('head');n.rotation.y=this.look*.45;h.rotation.set(.02+tk*Math.sin(t*2.3)*.035,this.look*.5+Math.sin(t*.7)*.03,tk*Math.sin(t*1.3)*.03);
    this.nextBlink-=dt;if(this.nextBlink<0){this.blink=1;this.nextBlink=2+Math.random()*3.5}this.blink=Math.max(0,this.blink-dt*7);const bl=Math.sin(Math.min(1,this.blink)*Math.PI);
    for(const m of this.meshes){const d=m.morphTargetDictionary;if(!d)continue;const I=m.morphTargetInfluences;if('open'in d)I[d.open]=this.mouth*(this.fem?.5:.6)-(this.fem?.13:0);if('blink'in d)I[d.blink]=bl;if('smile'in d)I[d.smile]=(this.fem?.72:.25)+.15*Math.sin(t*.4);if('purse'in d)I[d.purse]=this.mouth*(.5+.5*Math.sin(t*9))*.45}
  }
}
