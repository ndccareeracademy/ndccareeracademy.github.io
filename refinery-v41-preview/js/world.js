// Dunia kilang fiktif: tata letak, jalan, pipe rack, gedung, langit, tabrakan.
import * as T from 'three';
import {mergeVertices,mergeGeometries} from '../lib/BufferGeometryUtils.js';
import {Kit,C,MAT,mergeParts,buildAnim,animate,buildFlow,stepFlow} from './kit.js';
import {B} from './equip3d.js';
import {EQ,EQUIP} from './data-equip.js';
import {ZONES} from './data-zones.js';
const PI=Math.PI,W=0xffffff,clampN=v=>Math.max(0,Math.min(1,v));
// kode: [x, z, rotasi, opsi]
export const PLACE={
'AC-101':[-150,6.8,PI/2],'WB-102':[-132,-11.4,0],'WS-103':[-134,14,0],
'PPE-201':[-107,19.5,PI],'GD-202':[-101,19.2,PI],'FE-203':[-96.5,20.4,PI],'SS-204':[-86,11,PI],
'TK-301':[-92,-37,PI*.35],'LT-302':[-71,-13,0],'MX-303':[-92,-23.6,-PI/2],'P-304':[-50,-13.5,0],'FT-305':[-42,-13.5,0],'STR-306':[-57.6,-13.5,0],'MOV-307':[-63.4,-13.5,0],'FM-308':[-77,-12.5,0],
'D-401':[-14,-25,0],'MV-402':[-27,-12.5,0],'CI-403':[-20.5,-13,0],'TR-404':[-8,-13,0],'V-405':[0,-22,0],'P-406':[-30,-21,0,{c:C.teal,f:0x59b7f2}],
'E-501':[17,-15,0],'TT-502':[10,-11.5,0],'H-503':[37,-25,0],'BN-504':[25.5,-12,0],'AF-505':[50,-24,0],'V-506':[49,-13.5,0,{r:.75,L:2.6}],
'C-601':[74,-25,0],'E-602':[92,-28,0],'V-603':[92,-18,0],'P-604':[98.5,-12,0,{c:C.green,f:0xf0c860}],'C-605':[84,-15,0],'PT-606':[66,-11.5,0],'FCV-607':[70.5,-11.5,0],'PSV-608':[77,-11.5,0],
'C-701':[72,-65,PI],'J-702':[82,-77.4,PI],'E-703':[95,-76.5,PI],'H-704':[91,-63,PI],'P-705':[63,-77.5,PI],
'R-801':[48.5,-66,PI],'K-802':[46.5,-77,PI],'V-803':[39.5,-66,PI],'R-804':[17,-64,PI],'C-805':[31,-68,PI],'K-806':[36.5,-77,PI],
'B-901':[-5,-64,PI],'CT-902':[-26,-64,0],'K-903':[-30,-77.6,PI],'G-904':[-18,-77.2,PI],'WT-905':[-5,-77.4,PI],'FL-906':[34,-158,0],
'API-1001':[-15,-107,0],'DAF-1002':[-34,-104,0],'AB-1003':[-30,-119,0],'CL-1004':[-53,-110,0],'FP-1005':[-13,-120,0],
'AN-1101':[-88,-116.8,0],'AN-1102':[-84.6,-116.8,0],'AN-1103':[-81.2,-116.8,0],'AN-1104':[-78.6,-116.8,0],'FH-1107':[-74.6,-116.9,0],'DCS-1105':[-101,-110.5,0],'SIS-1106':[-109,-116.6,0],
'TK-1201':[-144,-64,PI*.3,{b:C.blue}],'TK-1202':[-137,-92,0],'LG-1203':[-137,-31,0],'TT-1204':[-136.5,-27.6,0],'VR-1205':[-131,-46,PI/2],'P-1206':[-130,-55,PI/2,{c:C.navy,f:0xe6b84a}]};
// titik berhenti pemandu. via = jalur menuju titik ini dari titik sebelumnya
export const STOPS=[
{p:[-158,3.2],look:[-150,1.9,3],via:[]},
{p:[-101,12.4],look:[-101,1.5,19],via:[[-153,6.1],[-146.5,6.1],[-104,6.1],[-101,7.5]]},
{p:[-73,-6.2],look:[-80,5,-34],via:[[-101,6.5],[-96,-5.9]]},
{p:[-16,-6.4],look:[-14,2.8,-24],via:[[-60,-6]]},
{p:[31,-5.6],look:[34,5,-24],via:[[0,-6]]},
{p:[82,-5],look:[76,12,-25],via:[[60,-6]]},
{p:[80,-84.6],look:[74,10,-65],via:[[95,-5.8],[102.4,-9],[102.4,-81],[98,-84.6]]},
{p:[33,-84.8],look:[33,7,-66],via:[[60,-84.6]]},
{p:[-14,-84.8],look:[-14,4,-66],via:[[10,-84.6]]},
{p:[-35,-95.6],look:[-32,1,-108],via:[[-24,-85],[-28,-95.4]]},
{p:[-81,-107],look:[-82,1.4,-117],via:[[-60,-95.6],[-79,-95.6],[-81,-97],[-81,-102]],sub:{3:{p:[-101,-106.2],look:[-101,1.5,-112],via:[[-84,-102.4],[-98,-102.4]]}}},
{p:[-123.6,-42],look:[-137,3.4,-33],via:[[-101,-101],[-101,-95.6],[-119,-95.6],[-123.6,-88]]}];
export const BUILD=[{n:'safety',x0:-113,x1:-89,z0:9,z1:21},{n:'lab',x0:-91,x1:-70,z0:-118,z1:-98},{n:'ccr',x0:-112,x1:-91,z0:-118,z1:-98}];
export const indoor=(x,z)=>{for(const b of BUILD)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)return b.n;return null};
// area zona (untuk peta dan deteksi lokasi)
export const AREA=[[-172,-138,-16,24],[-138,-76,4.6,26],[-111,-37,-84,4.6],[-37,6,-50,8],[6,56,-50,8],[56,124,-46,8],[56,124,-95,-46],[4,56,-95,-50],[-37,4,-95,-50],[-66,4,-134,-95],[-118,-66,-134,-93],[-172,-118,-134,-16]];
export function zoneAt(x,z){const b=indoor(x,z);if(b==='safety')return 1;if(b)return 10;for(let i=0;i<12;i++){const a=AREA[i];if(x>=a[0]&&x<a[1]&&z>=a[2]&&z<a[3])return i}return -1}

export class World{
  constructor(scene,q){this.scene=scene;this.q=q;this.cols=new Map();this.floors=[];this.anims=[];this.eq=[];this.lamps=[];this.indoorLamps=[];this.root=new T.Group();scene.add(this.root);this.waters=[];this.shells=[];this.lazy=[];this.flowDefs=[];this.eqFlow={};this.xray=false;this.t=0}
  *build(){ // generator agar layar muat tetap responsif
    this.sky();yield['Langit dan pencahayaan',.06];
    this.ground();yield['Jalan dan lahan',.14];
    this.atlas();
    for(let z=1;z<=12;z++){this.zone(z);yield['Zona '+z+': '+ZONES[z-1].n,.14+z*.062]}
    this.rack();yield['Pipe rack',.92];this.surround();this.plumes();yield['Lingkungan',.97];
  }
  // ---------- tabrakan
  addCol(x0,x1,z0,z1,y0,y1,c){const o={x0,x1,z0,z1,y0,y1,c};for(let i=Math.floor((x0-.4)/4);i<=Math.floor((x1+.4)/4);i++)for(let j=Math.floor((z0-.4)/4);j<=Math.floor((z1+.4)/4);j++){const k=i+','+j;let a=this.cols.get(k);if(!a)this.cols.set(k,a=[]);a.push(o)}}
  collide(parts){for(const p of parts){if(p.nocol||p.tag==='int'||p.mat==='glow')continue;
    if(p.seg){for(let i=0;i<p.seg.length-1;i++){const a=p.seg[i],b=p.seg[i+1],r=p.sr;this.addCol(Math.min(a.x,b.x)-r,Math.max(a.x,b.x)+r,Math.min(a.z,b.z)-r,Math.max(a.z,b.z)+r,Math.min(a.y,b.y)-r,Math.max(a.y,b.y)+r)}continue}
    p.g.computeBoundingBox();const b=p.g.boundingBox;if(b.max.y<.36)continue;this.addCol(b.min.x,b.max.x,b.min.z,b.max.z,b.min.y,b.max.y,p.circ>.25?[p.cx,p.cz,p.circ]:null)}}
  floorY(x,z,y){let h=0;for(const f of this.floors){if(x<f.x0||x>f.x1||z<f.z0||z>f.z1)continue;const t=f.ax==='z'?(z-f.z0)/(f.z1-f.z0):(x-f.x0)/(f.x1-f.x0);const v=f.y0+(f.y1-f.y0)*t;if(v<=y+.62&&v>h)h=v}return h}
  // geser posisi keluar dari penghalang
  resolve(p,y,r=.32){for(let it=0;it<3;it++){const L=this.cols.get(Math.floor(p.x/4)+','+Math.floor(p.z/4));if(!L)break;let hit=false;for(const o of L){if(o.y1<y+.36||o.y0>y+1.75)continue;
      if(o.c){const dx=p.x-o.c[0],dz=p.z-o.c[1],d=Math.hypot(dx,dz),m=o.c[2]+r;if(d<m){const k=d>1e-4?m/d:1;p.x=o.c[0]+(d>1e-4?dx*k:m);p.z=o.c[1]+dz*k;hit=true}}
      else{const nx=Math.max(o.x0,Math.min(o.x1,p.x)),nz=Math.max(o.z0,Math.min(o.z1,p.z));const dx=p.x-nx,dz=p.z-nz,d=Math.hypot(dx,dz);if(d<r){hit=true;if(d>1e-4){p.x=nx+dx/d*r;p.z=nz+dz/d*r}else{const a=[p.x-o.x0,o.x1-p.x,p.z-o.z0,o.z1-p.z],i=a.indexOf(Math.min(...a));if(i===0)p.x=o.x0-r;else if(i===1)p.x=o.x1+r;else if(i===2)p.z=o.z0-r;else p.z=o.z1+r}}}}if(!hit)break}
    p.x=Math.max(-170,Math.min(122.5,p.x));p.z=Math.max(-132.5,Math.min(26.5,p.z));return p}
  blocked(x,z,y=0,r=.34){const p={x,z};this.resolve(p,y,r);return Math.hypot(p.x-x,p.z-z)>.05}
  // ---------- langit
  sky(){
    this.skyU={night:{value:0},t:{value:0},sun:{value:new T.Vector3(.45,.62,.55).normalize()}};
    const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:this.skyU,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader:`varying vec3 d;uniform float night,t;uniform vec3 sun;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);
vec3 day=mix(vec3(.74,.83,.90),vec3(.16,.37,.70),pow(y,.52));float s=max(dot(v,sun),0.);day+=vec3(1.,.9,.7)*(pow(s,900.)*14.+pow(s,40.)*.22+pow(s,6.)*.10);
vec3 ng=mix(vec3(.050,.066,.105),vec3(.008,.014,.034),pow(y,.45));ng+=vec3(.16,.085,.03)*exp(-y*9.);
vec2 q=v.xz/(v.y+.14)*1.05;float c=fb(q+t*.006),c2=fb(q*1.9+4.-t*.004);float cl=smoothstep(.50,.80,c*.72+c2*.34)*smoothstep(.015,.22,v.y);
vec3 cc=mix(vec3(.66,.71,.77),vec3(1.05,1.03,1.),smoothstep(.35,.75,c2+.12))+vec3(.3,.22,.12)*pow(s,8.);
day=mix(day,cc,cl*.86);ng=mix(ng,vec3(.036,.044,.066),cl*.7);
vec2 g=floor(v.xz/(v.y+.35)*190.);float st=step(.9965,h(g))*h(g+3.)*smoothstep(.05,.3,v.y)*(1.-cl);ng+=st*.9;
vec3 mo=normalize(vec3(-.4,.55,-.6));float md=dot(v,mo);ng+=vec3(.85,.88,.95)*smoothstep(.99962,.9997,md)+vec3(.10,.12,.16)*pow(max(md,0.),160.);
vec3 col=mix(day,ng,night);if(v.y<0.)col=mix(col,mix(vec3(.36,.35,.32),vec3(.018,.02,.026),night),smoothstep(0.,-.12,v.y));
gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
    this.dome=new T.Mesh(new T.SphereGeometry(10,48,32),m);this.dome.frustumCulled=false;this.dome.renderOrder=-10;this.scene.add(this.dome);
    this.sun=new T.DirectionalLight(0xfff0d8,3.1);this.sun.castShadow=true;const s=this.sun.shadow;s.mapSize.set(this.q.shadow,this.q.shadow);s.autoUpdate=false;const c=s.camera;c.left=c.bottom=-46;c.right=c.top=46;c.near=1;c.far=190;s.bias=-.0004;s.normalBias=.05;s.radius=2.2;this.scene.add(this.sun,this.sun.target);
    this.scene.fog=new T.FogExp2(0xbccddb,.0021);
    this.pool=[];for(let i=0;i<this.q.lights;i++){const l=new T.PointLight(0xffdcae,0,26,1.6);this.pool.push(l);this.scene.add(l)}
  }
  env(renderer){const g=new T.PMREMGenerator(renderer);const s=new T.Scene();const d=new T.Mesh(new T.SphereGeometry(10,48,32),this.dome.material.clone());d.material.uniforms={night:{value:0},t:{value:4},sun:this.skyU.sun};d.material.vertexShader='varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';d.material.toneMapped=false;d.frustumCulled=false;s.add(d);
    const mk=n=>{d.material.uniforms.night.value=n;return g.fromScene(s,.02).texture};this.envDay=mk(0);this.envNight=mk(1);g.dispose()}
  setNight(n){this.night=n;this.skyU.night.value=n?1:0;this.scene.environment=n?this.envNight:this.envDay;this.scene.environmentIntensity=n?2.4:1.0;
    this.sun.color.set(n?0x9db8e6:0xfff0d8);this.sun.intensity=n?.42:3.1;this.sunDir=n?new T.Vector3(-.4,.55,-.6).normalize():this.skyU.sun.value;this.scene.fog.color.set(n?0x0b1220:0xbccddb);this.scene.fog.density=n?.0034:.0021;
    MAT.lamp.emissiveIntensity=n?5:.05;this.halo.visible=n;if(this.plumeMat)this.plumeMat.color.set(n?0x4a5464:0xffffff);this.sunAt=null}
  // ---------- tanah
  plane(x0,x1,z0,z1,y,mat,t,col=W){const g=new T.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);g.translate((x0+x1)/2,y,(z0+z1)/2);const u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/t,p.getZ(i)/t);const c=new T.Color(col),a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(a,3));(this.gp??=[]).push({g,mat});}
  ground(){
    const P=(...a)=>this.plane(...a);
    P(-900,900,-900,-134,-.06,'grass',7);P(-900,900,28,900,-.06,'grass',7);P(-900,-172,-134,28,-.06,'grass',7);P(124,900,-134,28,-.06,'grass',7);P(-172,124,-134,28,-.03,'gravel',3,0xe4dfd4);
    P(-172,-150,-16,28,-.02,'grass',7);
    const road=(x0,x1,z0,z1)=>P(x0,x1,z0,z1,.012,'asphalt',5);
    road(-420,112.5,-4.5,4.5);road(103.5,112.5,-94.5,-4.5);road(-122.5,103.5,-94.5,-85.5);road(-122.5,-113.5,-85.5,-4.5);road(-146,-122.5,-37,-24);road(-146,-119,-14,-4.5);
    const slab=(x0,x1,z0,z1,y=.02)=>P(x0,x1,z0,z1,y,'concrete',4);
    // trotoar
    slab(-113.4,103.4,-7.2,-4.7);slab(-148,103.4,4.7,7.2);slab(-160,-150,4.7,9);slab(101,103.4,-83,-7.2);slab(-113,103.4,-85.4,-83);slab(-122.4,103,-97,-94.6);slab(-125.2,-122.6,-97,-37);slab(-125.2,-122.6,-24,-7);
    // pad unit
    slab(-110,-38,-17.5,-7.2);slab(-36,5,-39,-7.2);slab(7,55,-39,-7.2);slab(57,101,-39,-7.2);slab(57,101,-83,-51);slab(6,55,-83,-51);slab(-36,4,-83,-51);slab(-64,-4,-128,-97);slab(-116,-66,-122,-97);slab(-128,-122,-60,-41);slab(-148,-125.2,-60,-37);
    // garis marka
    const ln=(x0,x1,z0,z1,c=0xf1f1ea)=>P(x0,x1,z0,z1,.028,'plain',9,c);
    for(let x=-400;x<100;x+=7)ln(x,x+3,-.08,.08);for(let x=-108;x<98;x+=7)ln(x,x+3,-90.08,-89.92);for(let z=-82;z<-8;z+=7){ln(107.92,108.08,z,z+3);ln(-118.08,-117.92,z,z+3)}
    const yl=0xe9b416;for(const z of[-7.12,-4.8])ln(-113,103,z,z+.1,yl);for(const z of[4.75,7.05])ln(-148,103,z,z+.1,yl);for(const z of[-85.35,-83.1,-94.7,-96.9])ln(-113,101,z,z+.1,yl);
    for(const cx of[-98.5,56,-26]){const z0=cx===-26?-94.5:-4.5;for(let i=0;i<8;i++)ln(cx-1.7,cx+1.7,z0+.4+i*1.12,z0+1+i*1.12)}
    // bund tank farm
    const by={};for(const p of this.gp)(by[p.mat]??=[]).push({mat:p.mat,g:p.g});
    for(const m in by)for(const[k,g]of mergeParts(by[m])){const q=new T.Mesh(g,MAT[k]);q.receiveShadow=true;q.renderOrder=-1;this.root.add(q)}
  }
  // ---------- papan nama
  atlas(){
    const mk=(w,h,cols,rows,n,draw)=>{const c=document.createElement('canvas');c.width=w*cols;c.height=h*rows;const x=c.getContext('2d');for(let i=0;i<n;i++){x.save();x.translate((i%cols)*w,Math.floor(i/cols)*h);x.beginPath();x.rect(0,0,w,h);x.clip();draw(x,i);x.restore()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.45})};
    const fit=(x,s,max,sz,f)=>{do{x.font=f.replace('$',sz);sz-=2}while(x.measureText(s).width>max&&sz>12)};
    this.nameMat=mk(256,128,8,Math.ceil(EQUIP.length/8),EQUIP.length,(x,i)=>{const e=EQUIP[i];x.fillStyle='#062a5e';x.fillRect(0,0,256,128);x.fillStyle='#f7fafc';x.fillRect(5,60,246,63);x.textAlign='center';x.fillStyle='#fff';x.font='700 44px Arial';x.fillText(e.id,128,48);x.fillStyle='#08264f';const w=e.n.replace(/\(.*\)/,'').trim().split(' ');let a='',b='';for(const q of w)(a+q).length<17&&!b?a+=q+' ':b+=q+' ';if(b){fit(x,a,240,30,'700 $px Arial');x.fillText(a.trim(),128,86);fit(x,b,240,30,'700 $px Arial');x.fillText(b.trim(),128,112)}else{fit(x,a,240,34,'700 $px Arial');x.fillText(a.trim(),128,100)}});
    const logo=this.logoImg;
    this.signMat=mk(768,384,2,6,12,(x,i)=>{x.fillStyle='#06285a';x.fillRect(0,0,768,384);x.fillStyle='#0a86e8';x.fillRect(0,300,768,10);x.fillStyle='#fff';x.beginPath();x.arc(140,150,112,0,7);x.fill();if(logo)x.drawImage(logo,28,38,224,224);x.textAlign='left';x.fillStyle='#a9d8ff';x.font='600 40px Arial';x.fillText('Zona '+(i+1),282,92);x.fillStyle='#fff';const w=ZONES[i].n.split(' ');const L=[''];for(const q of w){if((L[L.length-1]+q).length>18)L.push('');L[L.length-1]+=q+' '}L.forEach((s,j)=>{fit(x,s,470,48,'700 $px Arial');x.fillText(s.trim(),282,150+j*54)});x.fillStyle='#dcecfb';x.font='500 32px Arial';x.fillText('NDC Oil Refinery',30,356)});
  }
  cell(mat,i,cols,rows,w,h,x,y,z,ry,rx=0){const g=new T.PlaneGeometry(w,h),u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,(i%cols+u.getX(k))/cols,1-(Math.floor(i/cols)+1-u.getY(k))/rows);g.rotateX(rx);g.rotateY(ry);g.translate(x,y,z);(mat._g??=[]).push(g);return g}
  sign(k,z,x,zz,ry){const s=Math.sin(ry),c=Math.cos(ry);for(const o of[-1.35,1.35])k.box(.12,3.4,.12,'paint',C.silver,x+o*c,1.7,zz-o*s);k.at(x,2.6,zz,ry,()=>k.box(3.3,1.72,.09,'paint',C.navy,0,0,0));this.cell(this.signMat,z,2,6,3.2,1.6,x+s*.055,2.6,zz+c*.055,ry);this.cell(this.signMat,z,2,6,3.2,1.6,x-s*.055,2.6,zz-c*.055,ry+PI)}
  // ---------- zona
  zone(z){
    const k=new Kit(this.q.detail);const list=[];
    for(const e of EQUIP)if(e.z===z&&PLACE[e.id]){const[x,zz,ry,o]=PLACE[e.id];const kk=new Kit(this.q.detail);kk.at(x,0,zz,ry,()=>B[e.t](kk,o||{}));list.push(kk);this.eqFlow[e.id]=kk.flows;
      const b=new T.Box3();for(const p of kk.parts){if(p.tag==='int')continue;p.g.computeBoundingBox();b.union(p.g.boundingBox)}for(const a of kk.anims)if(a.tag!=='int')for(const p of a.parts){p.g.computeBoundingBox();b.union(p.g.boundingBox.clone().applyMatrix4(a.m))}
      this.eq.push({id:e.id,e,box:b,c:b.getCenter(new T.Vector3()),x,z:zz,in:indoor(x,zz)});this.plate(k,e.id,b,ry,x,zz)}
    this['z'+z]?.(k);
    list.push(k);const parts=[],anims=[];
    for(const q of list){this.collide(q.parts);parts.push(...q.parts.filter(p=>p.tag!=='int'));for(const a of buildAnim(q,a=>a.tag!=='int'))anims.push(a)}
    const G=new T.Group();this.addParts(G,parts);const ints=[],ia=[];for(const q of list){ints.push(...q.parts.filter(p=>p.tag==='int'));ia.push(...q.anims.filter(a=>a.tag==='int'));this.flowDefs.push(...q.flows)}this.lazy.push({ints,ia});
    for(const a of anims)G.add(a.holder);const bb=new T.Box3().setFromObject(G);this.anims.push({list:anims,c:bb.getCenter(new T.Vector3()),r:bb.getSize(new T.Vector3()).length()/2});this.root.add(G);
    for(const[mat,name]of[[this.nameMat,'n'],[this.signMat,'s']])if(mat._g){for(const g of mat._g)this.root.add(new T.Mesh(g,mat));mat._g=null}
  }
  addParts(G,parts){for(const sh of[false,true])for(const[m,g]of mergeParts(parts.filter(p=>(p.tag==='shell')===sh))){const q=new T.Mesh(g,MAT[m]);q.castShadow=!['glass','glow','lamp','water','fire','fence'].includes(m);q.receiveShadow=!['glow','glass','fire'].includes(m);if(m==='glass')q.renderOrder=5;G.add(q);if(sh&&m!=='glass')this.shells.push([q,m,q.castShadow])}}
  // kilang tembus pandang: kulit alat transparan, isi dan aliran terlihat
  setXray(on){this.xray=on;if(on&&!this.inner){const I=this.inner=new T.Group();this.root.add(I);this.innerAnims=[];const gm=(m)=>m==='oil'||m==='water'?(this['g'+m]??=Object.assign(MAT[m].clone(),{transparent:true,opacity:.5,depthWrite:false})):MAT[m];
      for(const z of this.lazy){const G=new T.Group();for(const[m,g]of mergeParts(z.ints))G.add(new T.Mesh(g,gm(m)));const A=buildAnim({anims:z.ia},()=>true,gm);for(const a of A)G.add(a.holder);I.add(G);const b=new T.Box3().setFromObject(G);if(!b.isEmpty())this.innerAnims.push({list:A,c:b.getCenter(new T.Vector3()),r:b.getSize(new T.Vector3()).length()/2})}
      this.flows=this.flowDefs.map(d=>{const f=buildFlow(d,{lo:true,k:1.5,n:Math.min(d.n,this.q.low?18:this.q.detail>1?60:30)});f.c=new T.Vector3();for(const p of d.pts)f.c.add(p);f.c.divideScalar(d.pts.length);f.rad=Math.max(...d.pts.map(p=>p.distanceTo(f.c)));I.add(f.G);return f});this.lazy=[]}
    if(this.inner)this.inner.visible=on;this.ghost??={};for(const[q,m,c]of this.shells){if(on)this.ghost[m]??=Object.assign(MAT[m].clone(),{transparent:true,opacity:.15,depthWrite:false,color:new T.Color(0xbfe2ff),metalness:.1,roughness:.35});q.material=on?this.ghost[m]:MAT[m];q.castShadow=on?false:c;q.renderOrder=on?4:0}this.sunAt=null}
  plate(k,id,b,ry,x,z){if(id==='FL-906')return;const i=EQUIP.findIndex(e=>e.id===id),R=Math.ceil(EQUIP.length/8);const e=EQ[id];
    if(e.z===11||e.z===2&&id!=='SS-204'){const f=ry?-1:1;const zz=f>0?Math.min(b.max.z+.02,z+.43):Math.max(b.min.z-.02,z-.62);const y=['DCS-1105'].includes(id)?.45:id==='PPE-201'?2.62:id==='FE-203'?1.62:id==='SIS-1106'?2.02:id==='FH-1107'?2.4:id==='GD-202'?.6:.52;const q=id==='DCS-1105'?z+.56:id==='FE-203'?z+.0-.18:id==='PPE-201'?z-.0-.27:id==='SIS-1106'?z+.4:id==='FH-1107'?z+.44:id==='GD-202'?z-.27:z+.38;this.cell(this.nameMat,i,8,R,.56,.28,x,y,q,ry);return}
    // tiang nama di sisi depan alat
    const dx=Math.round(Math.sin(ry)),dz=Math.round(Math.cos(ry));let px=x,pz=z;const big={ 'TK-301':[-86,-19.6,0],'TK-1201':[-131.6,-59,PI/2],'TK-1202':[-128.5,-88,PI/2],'LG-1203':[-127.2,-37.6,PI/2],'TT-1204':[-127.2,-24,PI/2],'C-601':[74,-19.6,0],'E-602':[97.6,-22.6,0],'V-603':[92,-14.6,0],'AC-101':[-152.2,9.4,-PI/2],'WB-102':[-132,-8.2,0],'MX-303':[-95,-19.6,0],'H-503':[37,-19.4,0],'D-401':[-17,-20.6,0],'CT-902':[-26,-81.6,PI],'B-901':[-10,-81.6,PI],'C-701':[72,-81.4,PI],'H-704':[88.5,-81.6,PI],'R-801':[51.5,-81.6,PI],'V-803':[41.5,-81.4,PI],'R-804':[17,-77.4,PI],'C-805':[31,-81.4,PI],'AB-1003':[-22,-114.2,0],'API-1001':[-15,-101.6,0],'CL-1004':[-53,-102.4,0],'E-501':[17,-11.6,0],'C-605':[84,-12.6,0],'AF-505':[53,-18,0],'V-405':[0,-17.4,0],'P-1206':[-126.6,-55,PI/2],'VR-1205':[-127.6,-46,PI/2]}[id];
    let r=ry;if(big){px=big[0];pz=big[1];r=big[2]}else{px=x+dx*1.35;pz=z+dz*1.35}
    k.free(()=>k.cyl(.03,1,'paint',C.silver,px,.5,pz,0,0,0,{s:6}));const s=Math.sin(r),c=Math.cos(r);k.at(px,1.1,pz,r,()=>k.free(()=>k.box(.66,.36,.03,'paint',C.navy,0,0,0,-.25)));this.cell(this.nameMat,i,8,R,.62,.31,px+s*.022,1.106,pz+c*.022,r,-.25)}
  building(k,b,H,doors,{glassZ,name}){const{x0,x1,z0,z1}=b,cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0;
    k.box(w,.04,d,'plain',0xd5dbe0,cx,.04,cz);for(let x=x0+2;x<x1;x+=2)k.box(.012,.005,d,'plain',0xb4bdc6,x,.062,cz);for(let z=z0+2;z<z1;z+=2)k.box(w,.005,.012,'plain',0xb4bdc6,cx,.062,z);
    k.box(w+1.2,.4,d+1.2,'concrete',W,cx,H+.2,cz);k.box(w+1.4,.55,.12,'paint',C.navy,cx,H+.22,z0-.62);k.box(w+1.4,.55,.12,'paint',C.navy,cx,H+.22,z1+.62);k.box(w-.2,.05,d-.2,'plain',0xf2f4f6,cx,H-.02,cz);
    const back=glassZ===z0?z1:z0;k.box(w,H,.24,'plain',0xe6ebef,cx,H/2,back);{const n=back===z1?-1:1;k.box(w,.16,.02,'plain',C.navy,cx,1.02,back+n*.13);k.box(w,.05,.02,'plain',0x0a86e8,cx,1.15,back+n*.13);k.box(w,.12,.03,'plain',0x5b6b7c,cx,.12,back+n*.13)}for(let x=x0+1.2;x<x1;x+=1.2)k.box(.015,.01,d,'plain',0xc3cbd2,x,H-.045,cz);for(let z=z0+1.2;z<z1;z+=1.2)k.box(w,.01,.015,'plain',0xc3cbd2,cx,H-.045,z);
    // fasad kaca dengan bukaan pintu
    let xs=[x0];for(const q of doors)xs.push(q-1.25,q+1.25);xs.push(x1);for(let i=0;i<xs.length;i+=2){const a=xs[i],c=xs[i+1],W2=c-a,m=(a+c)/2;k.box(W2,.7,.2,'paint',0xe9edf0,m,.35,glassZ);k.box(W2,H-1.3,.05,'glass',W,m,.7+(H-1.3)/2,glassZ);k.box(W2,.6,.2,'paint',0xe9edf0,m,H-.3,glassZ);for(let x=a;x<=c+.01;x+=Math.max(1.5,W2/Math.round(W2/2)))k.box(.09,H,.14,'paint',C.navy,x,H/2,glassZ)}
    for(const q of doors){k.box(2.7,.9,.2,'paint',C.navy,q,H-.45,glassZ);for(const s of[-1,1])k.box(.1,H,.24,'paint',C.navy,q+s*1.3,H/2,glassZ)}
    for(let x=x0+2.5;x<x1-1;x+=4)for(let z=z0+3;z<z1-1;z+=5){k.box(1.6,.04,.5,'glow',0xf4f8ff,x,H-.06,z)}this.indoorLamps.push([cx-w*.22,H-1.1,cz],[cx+w*.22,H-1.1,cz])}
  banner(k,txt,x,y,z,ry,w,h,o={}){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');g.fillStyle=o.bg||'#06285a';g.fillRect(0,0,c.width,c.height);let lx=c.width/2;if(o.logo&&this.logoImg){const s=c.height*.86;g.fillStyle='#fff';g.beginPath();g.arc(s*.62,c.height/2,s*.5,0,7);g.fill();g.drawImage(this.logoImg,s*.12,c.height*.07,s,s);lx=s*1.2+(c.width-s*1.2)/2}g.textAlign='center';g.textBaseline='middle';g.fillStyle=o.fg||'#fff';const L=txt.split('\n');const mw=(c.width-(o.logo?c.height*1.15:60));L.forEach((s,i)=>{let sz=Math.min(c.height/(L.length+.5)*.72,150)*(i?(o.sub||1):1);do{g.font=`700 ${sz}px Arial`;sz-=2}while(g.measureText(s).width>mw);g.fillText(s,lx,c.height*(i+.5+(o.off||0))/(L.length))});const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.5,emissive:o.glow?W:0,emissiveMap:o.glow?t:null,emissiveIntensity:o.glow||0}));m.position.set(x,y,z);m.rotation.y=ry;this.root.add(m);return m}
  z1(k){
    // gapura
    for(const z of[-6,5,10])k.box(.7,6.2,.7,'paint',C.navy,-150,3.1,z);k.free(()=>{k.box(3.4,.5,18.4,'paint',C.navy,-150,6.3,2);k.box(3.6,.14,18.6,'paint',0x0a86e8,-150,6.02,2);k.box(3,.05,17,'lamp',W,-150,5.93,2)});this.lamps.push([-150,5.4,0]);
    this.banner(k,'NDC OIL REFINERY\nFasilitas pembelajaran NDC Learning',-152,7.75,2,-PI/2,13,2.6,{logo:1,sub:.5});this.banner(k,'NDC OIL REFINERY\nTerima kasih atas kunjungan Anda',-148,7.75,2,PI/2,13,2.6,{logo:1,sub:.5});k.free(()=>k.box(3.8,2.8,13.2,'paint',C.navy,-150,7.75,2));
    // palang
    k.box(.5,1.1,.5,'paint',C.yellow,-150,.55,-4.9);k.free(()=>{for(let i=0;i<8;i++)k.box(.09,.13,.55,'plain',i%2?C.red:W,-150,1,-4.4+i*.55)});k.box(.5,1.1,.5,'paint',C.yellow,-150,.55,.2);
    // resepsionis
    const x0=-162,x1=-152.6;k.box(9.4,3.6,8.4,'paint',0xeef1f3,-157.3,1.8,15.2);k.box(10.6,.4,9.8,'concrete',W,-157.3,3.8,15);k.box(10.8,.5,.12,'paint',C.navy,-157.3,3.8,10.05);k.box(7,1.6,.06,'glass',W,-157.3,1.9,10.96);k.box(7,1.6,.03,'plain',0x1b3044,-157.3,1.9,10.99);k.box(7.4,.1,.6,'plain',0x24405f,-157.3,1.05,10.8);
    this.banner(k,'RECEPTION',-157.3,3.1,10.94,PI,3.2,.5,{bg:'#0a5fb4'});
    for(const z of[24]){k.box(3,.5,.8,'concrete',W,-157,.25,9.3)}
    // pagar gerbang
    this.fence(k,[[-150,10.4],[-150,28],[124,28],[124,-134],[-172,-134],[-172,-16],[-150,-16],[-150,-6.4]]);
    for(let i=0;i<6;i++){k.free(()=>k.box(2.2,.5,.5,'concrete',W,-168+i*3,.25,-7.6));}
    this.sign(k,0,-145,-8.6,-PI/2);this.lampRow(k,[[-160,-6.4],[-141,8.6],[-121,8.6]]);
    this.board(k,-145.5,9.6,PI,'PERATURAN KUNJUNGAN',['Gunakan APD lengkap','Ikuti pemandu dan jalur hijau','Dilarang merokok','Dilarang menyentuh peralatan','Kenali titik kumpul terdekat']);
  }
  fence(k,P){for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],L=Math.hypot(c-a,d-b),n=Math.round(L/4);for(let j=0;j<=n;j++)k.cyl(.04,2.5,'paint',C.silver,a+(c-a)*j/n,1.25,b+(d-b)*j/n,0,0,0,{s:6});const g=(y,r)=>k.pipe([[a,y,b],[c,y,d]],r,'paint',C.silver,{seg:5});g(2.45,.03);g(.12,.02);const pl=new T.PlaneGeometry(L,2.4);const u=pl.attributes.uv;for(let q=0;q<4;q++)u.setXY(q,u.getX(q)*L*.8,u.getY(q)*2);k.free(()=>k.add(pl,'fence',W,(a+c)/2,1.25,(b+d)/2,0,-Math.atan2(d-b,c-a)))}}
  lampRow(k,L){for(const[x,z]of L){k.cyl(.09,7,'paint',C.silver,x,3.5,z,0,0,0,{rt:.055,s:10});k.box(.4,.3,.4,'concrete',W,x,.15,z);const s=z>-45?(z>0?-1:1)*(Math.abs(z)<12?1:0):(z>-90?-1:1);k.free(()=>{k.box(.07,.07,1.6,'paint',C.silver,x,7,z+s*.75);k.box(.3,.1,.7,'lamp',W,x,6.96,z+s*1.5)});this.lamps.push([x,6.8,z+s*1.5])}}
  board(k,x,z,ry,t,L){for(const o of[-1,1])k.at(x,0,z,ry,()=>k.box(.08,2.3,.08,'paint',C.silver,o,1.15,0));const c=document.createElement('canvas');c.width=768;c.height=512;const g=c.getContext('2d');g.fillStyle='#f6fafd';g.fillRect(0,0,768,512);g.fillStyle='#06285a';g.fillRect(0,0,768,104);g.fillStyle='#fff';g.font='700 46px Arial';g.textAlign='center';g.fillText(t,384,69);g.textAlign='left';g.font='600 37px Arial';L.forEach((s,i)=>{const y=172+i*70;g.fillStyle='#0a86e8';g.beginPath();g.arc(56,y-12,15,0,7);g.fill();g.fillStyle='#0b2347';g.fillText(s,92,y)});const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;const m=new T.Mesh(new T.PlaneGeometry(2.4,1.6),new T.MeshStandardMaterial({map:tx,roughness:.5}));m.position.set(x+Math.sin(ry)*.05,1.75,z+Math.cos(ry)*.05);m.rotation.y=ry;this.root.add(m);k.at(x,1.75,z,ry,()=>k.box(2.5,1.7,.05,'paint',C.navy,0,0,0))}
  z2(k){const b=BUILD[0];this.building(k,b,3.7,[-101],{glassZ:9});for(const x of[-113,-89])k.box(.24,3.7,12,'plain',0xe9edf0,x,1.85,15);this.banner(k,'SAFETY INDUCTION CENTER',-101,4.35,8.2,PI,12,.95,{logo:1});k.free(()=>k.box(12.2,1.1,.1,'paint',C.navy,-101,4.35,8.27));
    this.board(k,-111.6,12.4,PI/2,'GOLDEN RULES',['Izin kerja sebelum bekerja','Isolasi energi (LOTO)','Uji gas ruang terbatas','Pelindung jatuh di ketinggian','Hentikan bila tidak aman']);
    this.board(k,-90.4,13.6,-PI/2,'JIKA ALARM BERBUNYI',['Hentikan pekerjaan','Lihat arah windsock','Jalan ke titik kumpul','Lapor pada pemandu','Tunggu pernyataan aman']);
    for(let r=0;r<2;r++)for(const x of[-109.4,-107.8,-94.4,-92.8]){k.box(.5,.05,.5,'plain',C.navy,x,.46,11+r*1.4);k.box(.5,.55,.05,'plain',C.navy,x,.78,10.76+r*1.4);for(const s of[-.2,.2])k.box(.03,.45,.4,'steel',C.silver,x+s,.23,11+r*1.4)}
    // titik kumpul
    k.cyl(.05,3,'paint',C.silver,-79,1.5,12);this.banner(k,'TITIK KUMPUL\nASSEMBLY POINT',-79,3.2,11.93,PI,1.9,1.2,{bg:'#0f7a43',sub:.7});k.box(2,1.3,.05,'paint',0x0f7a43,-79,3.2,12);
    this.sign(k,1,-116.2,9,PI);this.lampRow(k,[[-88,8.6],[-70,8.6]])}
  z3(k){const t=(x,z,r)=>k.at(x,0,z,r,()=>B.tankfloat(k));t(-58,-37,PI*.2);t(-75,-66,PI*1.1);
    const w=(x0,z0,x1,z1)=>k.box(Math.abs(x1-x0)+.3,1.05,Math.abs(z1-z0)+.3,'concrete',W,(x0+x1)/2,.52,(z0+z1)/2);w(-110,-18.6,-40,-18.6);w(-110,-82,-40,-82);w(-110,-82,-110,-18.6);w(-40,-82,-40,-18.6);
    // tangga lewat tanggul
    k.pipe([[-78.6,1,-32],[-78.6,1,-16],[-64.8,1,-16],[-64.8,1,-13.5]],.22);k.pipe([[-62.1,1,-13.5],[-58.9,1,-13.5]],.16);k.pipe([[-56.3,1,-13.5],[-54.4,1,-13.5],[-54.4,.86,-13.5],[-52.5,.86,-13.5]],.15);k.pipe([[-50.72,3,-13.76],[-50.72,3.4,-13.76],[-44.6,3.4,-13.76],[-44.6,1.05,-13.5],[-43.7,1.05,-13.5]],.12);k.pipe([[-40.3,1.05,-13.5],[-38.6,1.05,-13.5],[-38.6,5.2,-13.5],[-38.6,5.2,-40],[-30,7.2,-43]],.14);
    k.at(-46,0,-20.0,0,()=>0);for(const x of[-105,-46])k.at(x,0,-16.2,0,()=>B.monitor(k));
    this.sign(k,2,-83.5,-9.2,0);this.lampRow(k,[[-105,-8.6],[-80.5,-8.6],[-55,-8.6]]);
    // parkir & taman sisi selatan
    this.tree(k,[[-66,16],[-58,20],[-50,15],[-42,21],[-33,16],[-24,20],[-15,15],[-6,21],[4,16],[13,20],[22,15],[31,21],[40,16],[50,20],[60,15],[70,21],[80,16],[90,20],[100,15],[112,18]])}
  z4(k){k.pipe([[-31.2,.86,-21],[-34,.86,-21]],.1,'paint',C.green);k.pipe([[-29.3,3,-21.26],[-27,3,-21.26],[-28.3,3,-14],[-28.3,1,-12.5]],.08,'paint',C.green);k.pipe([[-25.7,1,-12.5],[-23.6,1,-12.5],[-23.6,.75,-20],[-20.9,.7,-22.4]],.18,'clad',W);k.pipe([[-6.4,6.6,-28],[-6.4,6.6,-44]],.2,'clad',W);k.pipe([[2.6,.6,-22],[2.6,.6,-28],[2.6,7.4,-28],[2.6,7.4,-44]],.18,'clad',W);this.sign(k,3,-34.6,-9,0);this.lampRow(k,[[-36.5,-9],[-3,-8.6]]);k.at(-26.5,0,-24,0,()=>B.pump(k,{c:C.teal}));this.trench(k,-35,4,-8.4)}
  trench(k,x0,x1,z){k.free(()=>k.deck(x0,z-.25,x1,z+.25,.035))}
  z5(k){k.at(17,0,-21,0,()=>B.hx(k));k.at(17,0,-27,0,()=>B.hx(k,{m:'paint'}));k.pipe([[43.6,3,-31],[43.6,3,-34],[43.6,7.4,-34],[43.6,7.4,-44]],.2,'clad',W);k.pipe([[30.4,3.2,-31],[30.4,3.2,-35.5],[30.4,5.6,-35.5],[73.7,5.6,-35.5],[73.7,5.6,-29]],.3,'clad',W);for(const x of[38,46,54,62,70])k.ib(x,0,-35.5,x,5.3,-35.5,.22);k.pipe([[13.8,3.5,-13],[13.8,5.5,-13],[12.6,5.5,-30],[12.6,7.4,-44]],.17,'clad',W);this.sign(k,4,7.6,-9.4,0);this.lampRow(k,[[21.5,-9],[43,-9]]);this.trench(k,7,55,-8.4)}
  z6(k){ // platform pandang yang bisa dinaiki
    const x0=56.8,x1=61.6,z0=-27,z1=-17.4,H=4.2;k.deck(x0,z0,x1,z1,H);for(const x of[x0+.2,x1-.2])for(const z of[z0+.2,-22.2,z1-.2])k.ib(x,0,z,x,H-.1,z,.24,C.grey);k.rail([[58.1,H,z1],[x0,H,z1],[x0,H,z0],[x1,H,z0],[x1,H,z1],[60.3,H,z1]]);k.free(()=>k.stairs(59.2,-12.2,1.7,H,5.2,PI));
    for(const x of[58.2,60.2])this.addCol(x-.05,x+.05,-17.4,-12.2,0,H+1);this.floors.push({x0:58.3,x1:60.1,z0:-17.45,z1:-12.2,ax:'z',y0:H,y1:0},{x0,x1,z0,z1:-17.4,ax:'z',y0:H,y1:H});this.addCol(58.3,60.1,-17.3,-15.2,1.0,2.2);
    this.cols.forEach(()=>0);k.box(1.2,.6,.05,'paint',C.navy,57.4,1.6,-12.2);k.cyl(.03,1.4,'paint',C.silver,57.4,.7,-12.2);this.banner(k,'PLATFORM PANDANG\nPegang handrail',57.4,1.6,-12.17,0,1.1,.5,{sub:.8});
    k.pipe([[70.9,15.2,-28],[70.9,15.2,-31.5],[80,15.2,-31.5],[80,9.2,-31.5],[86,9.2,-28]],.42,'clad',W);k.pipe([[97,1,-25],[97,1,-23.4],[88.4,1,-23.4],[88.4,5.7,-23.4],[88.4,5.7,-18]],.18,'clad',W);k.pipe([[91.7,.7,-15.8],[91.7,.7,-13],[97.2,.86,-12]],.15,'clad',W);k.pipe([[97.78,3,-12.26],[97.78,6.2,-12.26],[79.6,6.2,-12.26],[79.6,6.2,-30.4],[76,30,-26]],.1,'clad',W);
    this.sign(k,5,63.5,-9.2,0);this.lampRow(k,[[60,-8.6],[87.5,-8.6]]);this.trench(k,57,101,-8.4)}
  z7(k){k.pipe([[72,8.9,-59.5],[72,4,-59.5],[84.4,3.2,-57]],.5,'clad',W);k.pipe([[76.1,12,-65],[76.1,6,-65],[83.6,3.35,-77.4]],.3,'clad',W);k.pipe([[79,.6,-77.4],[91,.6,-75]],.2,'clad',W);this.sign(k,6,57.6,-82,PI);this.lampRow(k,[[86,-81.8],[66,-81.8]])}
  z8(k){k.pipe([[51.5,4,-66],[51.5,2.2,-66],[53.4,2.2,-66],[53.4,7.4,-47]],.24,'clad',W);k.pipe([[35.9,5.7,-66],[33,5.7,-66],[33.35,13.5,-68]],.13,'clad',W);k.pipe([[48.4,4,-77],[48.4,5,-77],[44,5,-70],[43.1,5.7,-66]],.2,'clad',W);this.sign(k,7,26.4,-81.4,PI);this.lampRow(k,[[53,-81.8],[24,-81.8],[6.5,-81.8]])}
  z9(k){k.pipe([[-6,9.2,-68],[-6,9.2,-72],[-13.4,9.2,-72],[-13.4,4,-74.7]],.2,'clad',W);k.pipe([[-34.8,.8,-62.5],[-36,.8,-62.5],[-36,7.2,-60],[-30,7.2,-47]],.35,'paint',C.green);this.sign(k,8,-22.6,-81.6,PI);this.lampRow(k,[[-13.5,-81.8],[-34,-81.8]])}
  z10(k){k.pipe([[-24,.5,-107],[-27,.5,-107],[-27,.5,-104],[-29.8,.5,-104]],.2,'paint',C.green);k.pipe([[-38.8,.4,-104],[-40.6,.4,-104],[-40.6,.4,-112],[-44,.4,-119]],.2,'paint',C.green);this.sign(k,9,-43,-99,0);this.lampRow(k,[[-26,-98.4],[-45.6,-98.4],[-62,-98.4]]);k.box(6,.8,5,'concrete',W,-53,.4,-123);k.box(5.4,.05,4.4,'water',0x5fa7bd,-53,.78,-123);k.rail([[-56,.8,-120.4],[-50,.8,-120.4]])}
  z11(k){this.building(k,{x0:-112,x1:-70,z0:-118,z1:-98},3.7,[-101,-81],{glassZ:-98});for(const x of[-112,-70])k.box(.24,3.7,20,'plain',0xe9edf0,x,1.85,-108);k.box(.2,3.7,12.4,'plain',0xe9edf0,-91,1.85,-111.8);k.box(.2,3.7,2.4,'plain',0xe9edf0,-91,1.85,-99.3);k.box(.2,1,5.2,'plain',0xe9edf0,-91,3.2,-103);
    this.banner(k,'LABORATORY',-80.5,4.35,-97.2,0,8,.95,{logo:1});this.banner(k,'CENTRAL CONTROL ROOM',-101.5,4.35,-97.2,0,11,.95,{logo:1});
    // dinding video ruang kendali
    const c=document.createElement('canvas');c.width=1536;c.height=512;this.wall={c,x:c.getContext('2d'),t:new T.CanvasTexture(c)};this.wall.t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(9,2.5),new T.MeshBasicMaterial({map:this.wall.t,toneMapped:false}));m.position.set(-101,2.2,-117.8);this.root.add(m);k.box(9.3,2.75,.06,'plain',C.black,-101,2.2,-117.85);this.drawWall(0);
    // meja kerja dan tanaman ruang kendali
    for(const x of[-107.5,-94.8]){k.box(2.4,.05,1,'plain',0x24405f,x,.76,-104);for(const o of[-1.1,1.1])k.box(.06,.74,.9,'plain',C.dgrey,x+o,.37,-104);for(const o of[-.55,.55]){k.box(.8,.46,.04,'plain',C.black,x+o,1.1,-104.3);k.box(.76,.42,.01,'glow',0x12385a,x+o,1.1,-104.27);for(let i=0;i<5;i++)k.box(.05,.05+((i*3)%4)*.06,.004,'glow',[0x4fc3f7,0x66e0a0,0xffc857][i%3],x+o-.25+i*.12,1.02+((i*3)%4)*.03,-104.26)}k.cyl(.28,.05,'plain',C.black,x,.1,-102.9);k.cyl(.03,.4,'steel',C.silver,x,.3,-102.9);k.box(.5,.08,.5,'plain',0x1b2b3c,x,.5,-102.9);k.box(.5,.6,.07,'plain',0x1b2b3c,x,.85,-102.65)}
    for(const[x,z]of[[-111,-99],[-92,-117],[-71,-99]]){k.cyl(.28,.5,'plain',0xf2f4f6,x,.3,z,0,0,0,{rt:.34});for(let i=0;i<11;i++){const a=i*2.4;k.pipe([[x,.5,z],[x+Math.cos(a)*.14,1+.05*(i%4),z+Math.sin(a)*.14],[x+Math.cos(a)*.42,1.25+.1*(i%3),z+Math.sin(a)*.42]],.028,'plain',i%2?0x3c7a3f:0x2f6635,{seg:4})}}
    // meja tengah lab
    for(const x of[-85.6,-76]){k.box(3.6,.05,1.3,'plain',0x2d3a45,x,.92,-111.4);k.box(3.4,.88,1.1,'plain',0xe4eaef,x,.45,-111.4);for(const f of[-1,1])for(let i=0;i<5;i++)k.box(.62,.66,.012,'plain',0xc6d6e4,x-1.36+i*.68,.47,-111.4+f*.555);for(let i=0;i<9;i++){const a=x-1.5+i*.36,r=.05+.02*(i%3);k.cyl(r,.16+.04*(i%2),'glass',W,a,1.04,-111.4+(i%2?.2:-.25),0,0,0,{rt:i%3?r:r*.4});k.cyl(r*.9,.07,'oil',[0xe8c25a,0x7a4a1c,0xd9803a,0xf2e2a0][i%4],a,.99,-111.4+(i%2?.2:-.25),0,0,0,{rt:i%3?r*.9:r*.7})}k.box(1.6,.5,.02,'glass',W,x,1.3,-111.4);k.box(2.4,.03,.3,'plain',W,x,1.55,-111.4);for(let i=0;i<8;i++)k.cyl(.045,.18,'plain',[0xb5651d,0xe9edf0,0x2a6fb0][i%3],x-1+i*.28,1.66,-111.4)}
    this.board(k,-71.2,-104,-PI/2,'UJI MUTU PRODUK',['Densitas: ASTM D1298','Distilasi: ASTM D86','Titik nyala: ASTM D93','Viskositas: ASTM D445','Air dan sedimen: ASTM D4007']);
    this.sign(k,10,-67.2,-99.6,PI/2);this.lampRow(k,[[-91,-96],[-114.5,-97.6]])}
  drawWall(t){const{c,x}=this.wall;x.fillStyle='#071c33';x.fillRect(0,0,1536,512);x.strokeStyle='#123a61';x.lineWidth=2;for(let i=1;i<3;i++){x.beginPath();x.moveTo(i*512,0);x.lineTo(i*512,512);x.stroke()}x.font='600 26px Arial';x.fillStyle='#bfe3ff';x.fillText('Unit distilasi (data simulasi)',24,40);x.fillText('Tren proses',536,40);x.fillText('Status unit',1048,40);
    x.strokeStyle='#5fb8f0';x.lineWidth=5;x.strokeRect(70,180,90,120);x.beginPath();x.roundRect(260,80,70,380,34);x.stroke();x.beginPath();x.moveTo(20,240);x.lineTo(70,240);x.moveTo(160,240);x.lineTo(210,240);x.lineTo(210,400);x.lineTo(260,400);x.moveTo(295,80);x.lineTo(295,62);x.lineTo(420,62);x.lineTo(420,110);[150,230,310].forEach(y=>{x.moveTo(330,y);x.lineTo(470,y)});x.stroke();x.strokeRect(385,110,70,30);x.fillStyle='#ffb347';x.font='600 24px Arial';const f=(b,a,s)=>(b+Math.sin(t*.4+s)*a).toFixed(1);x.fillText(f(355,1.4,0)+' °C',62,335);x.fillStyle='#8ff0c0';x.fillText(f(118,.6,1)+' °C',350,52);
    ['Nafta','Kerosin','Gasoil'].forEach((s,i)=>{x.fillStyle='#cfe8fa';x.font='500 20px Arial';x.fillText(s,400,140+i*80)});
    [['#ffb347',150],['#5fd0ff',260],['#7ff0b0',370]].forEach(([k,y],j)=>{x.strokeStyle='#123a61';x.lineWidth=1;x.beginPath();x.moveTo(536,y+40);x.lineTo(1000,y+40);x.stroke();x.strokeStyle=k;x.lineWidth=3;x.beginPath();for(let i=0;i<=92;i++){const u=t*.6+i*.13;const v=y+Math.sin(u+j)*14+Math.sin(u*2.7+j*2)*7;i?x.lineTo(536+i*5,v):x.moveTo(536,v)}x.stroke()});
    ['Desalter','Fired heater','ADU','VDU','FCC','Utilitas'].forEach((s,i)=>{x.fillStyle='#2fd08a';x.beginPath();x.arc(1070,100+i*66,12,0,7);x.fill();x.fillStyle='#e6f3fd';x.font='600 28px Arial';x.fillText(s,1100,110+i*66);x.fillStyle='#8fb8d8';x.font='500 24px Arial';x.fillText('Normal',1360,110+i*66)});this.wall.t.needsUpdate=true}
  z12(k){k.at(-161,0,-64,PI*.3,()=>B.tankcone(k,{b:C.green,l:0xd9a03a}));k.at(-161,0,-44,PI*.3,()=>B.tankcone(k,{b:C.orange}));k.at(-155,0,-93,0,()=>B.sphere(k));k.at(-137.5,0,-34.4,0,()=>B.truck(k));k.at(-130,0,-58.5,PI/2,()=>B.pump(k,{c:C.navy}));const w=(x0,z0,x1,z1)=>k.box(Math.abs(x1-x0)+.3,1,Math.abs(z1-z0)+.3,'concrete',W,(x0+x1)/2,.5,(z0+z1)/2);w(-171,-34.6,-151,-34.6);w(-151,-34.6,-151,-54);w(-151,-54,-134,-54);w(-134,-54,-134,-75);w(-134,-75,-171,-75);
    k.pipe([[-130.26,3,-54.3],[-130.26,5.4,-54.3],[-130.26,5.4,-38],[-143.5,5.4,-38],[-143.5,.45,-31]],.12);k.pipe([[-131,4.9,-42.6],[-131,5.8,-42.6],[-131,5.8,-36.6]],.12,'paint',C.yellow);this.sign(k,11,-126.6,-64,PI/2);this.lampRow(k,[[-126.4,-39.4],[-126.4,-70],[-126.4,-20]])}
  // ---------- pipe rack utama
  rack(){const k=new Kit(this.q.detail);const z0=-47.5,z1=-41,x0=-34,x1=101;for(let x=x0;x<=x1+1;x+=9){for(const z of[z0,z1])k.ib(x,0,z,x,10,z,.34,C.grey);for(const y of[6.6,9.6])k.ib(x,y,z0,x,y,z1,.34,C.grey);if(((x-x0)/9)%3===0)k.pipe([[x,.4,z0],[x,6,z1]],.04,'steel',C.silver)}for(const z of[z0,z1])for(const y of[6.6,9.6])k.ib(x0,y,z,x1,y,z,.28,C.grey);
    const L=[[.32,'clad',W],[.24,'clad',W],[.2,'paint',C.green],[.16,'paint',C.yellow],[.22,'clad',W],[.14,'paint',C.red],[.28,'paint',C.pipe]];let z=z0+.75;for(const[r,m,c]of L){k.pipe([[x0-.8,6.8+r,z],[x1,6.8+r,z]],r,m,c);z+=.86}z=z0+.8;for(const[r,m,c]of[[.38,'clad',W],[.2,'paint',C.blue],[.26,'clad',W],[.18,'paint',C.pipe],[.3,'clad',W]]){k.pipe([[x0-.8,9.8+r,z],[x1,9.8+r,z]],r,m,c);z+=1.15}
    k.box(x1-x0,.12,.6,'grating',W,(x0+x1)/2,9.7,z1+.4);
    // header ke flare
    k.pipe([[4,10.6,-44],[4,10.6,-100],[4,8,-128],[28,4.6,-158]],.5,'paint',C.pipe);for(const zz of[-50,-60,-70,-112,-125])k.ib(4,0,zz,4,10.1,zz,.3);for(const zz of[-82,-98.4])k.ib(4,0,zz,4,10.1,zz,.3);
    [0xe0963a,0xf2783a,0x59b7f2,0xffd24a,0xffb347,0xff6a4a,0xe6b84a].forEach((c,i)=>{const r=L[i][0],z=z0+.75+i*.86,d=i%2?[x1,x0]:[x0,x1];k.flow([[d[0],6.8+r,z],[(x0+x1)/2,6.8+r,z],[d[1],6.8+r,z]],c,{n:60,sp:3,r:r*.5})});this.flowDefs.push(...k.flows);
    this.collide(k.parts);const G=new T.Group();this.addParts(G,k.parts);this.root.add(G)}
  tree(k,L){this.trees=(this.trees||[]).concat(L);for(const[x,z]of L)this.addCol(x-.25,x+.25,z-.25,z+.25,0,3)}
  surround(){
    // pohon: batang + tajuk bergerigi
    const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();const L=(this.trees||[]).map(p=>[p[0],p[1],.8+rnd()*.35]);const N=this.q.low?150:420;for(let i=0;i<N;i++){const side=i%4,a=rnd(),b=rnd()**1.5;let x,z;if(side===0){x=-300+a*560;z=36+b*150}else if(side===1){x=-300+a*560;z=-142-b*150;if(Math.hypot(x-34,z+158)<26)continue}else if(side===2){x=132+b*150;z=-160+a*220}else{x=-182-b*150;z=-160+a*220;if(Math.abs(z)<12)continue}L.push([x,z,1+rnd()*.9])}
    const cl=[];for(const[ox,oy,oz,r]of[[0,4.3,0,1.75],[1.25,3.6,.4,1.25],[-1.05,3.7,.7,1.3],[.1,3.5,-1.2,1.3],[.5,5.3,-.2,1.15]]){let g=new T.IcosahedronGeometry(1,this.q.low?2:4);g.deleteAttribute('uv');g.deleteAttribute('normal');g=mergeVertices(g,1e-3);const p=g.attributes.position,c=new Float32Array(p.count*3),u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i);const n=Math.sin(v.x*5.1+ox*9+v.y*3)*Math.sin(v.y*6.3+v.z*2+oz*7)*Math.sin(v.z*5.7+v.x*4);const m=Math.sin(v.x*17+oz)*Math.sin(v.y*19)*Math.sin(v.z*15+ox);const s=r*(1+n*.2+m*.11);u[i*2]=Math.atan2(v.z,v.x)*r*.28;u[i*2+1]=v.y*r*.5;const k=clampN(.42+.42*v.y+n*.35+m*.35+(oy-4)*.12);p.setXYZ(i,ox+v.x*s,oy+v.y*s*.85,oz+v.z*s);c[i*3]=.34+k*.75;c[i*3+1]=.42+k*.78;c[i*3+2]=.26+k*.4}g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.computeVertexNormals();cl.push(g)}const blob=mergeGeometries(cl);
    const tr=new T.CylinderGeometry(.13,.22,3.2,9);tr.translate(0,1.5,0);const cw=new Float32Array(tr.attributes.position.count*3).fill(1);tr.setAttribute('color',new T.BufferAttribute(cw,3));
    const A=new T.InstancedMesh(blob,MAT.grass,L.length),Bm=new T.InstancedMesh(tr,MAT.rust,L.length);const m=new T.Matrix4(),q=new T.Quaternion();L.forEach(([x,z,s],i)=>{q.setFromAxisAngle(new T.Vector3(0,1,0),rnd()*6.3);m.compose(new T.Vector3(x,-.1,z),q,new T.Vector3(s,s*(.9+rnd()*.35),s));A.setMatrixAt(i,m);Bm.setMatrixAt(i,m);A.setColorAt(i,new T.Color().setHSL(.24+rnd()*.05,.3,.62+rnd()*.2))});A.castShadow=true;A.receiveShadow=true;A.frustumCulled=Bm.frustumCulled=false;this.root.add(A,Bm);
    // perbukitan jauh
    const hg=new T.BufferGeometry(),hp=[],hi=[],hc=[];const n=160;for(let r=0;r<2;r++)for(let i=0;i<=n;i++){const a=i/n*PI*2,R=[560,700][r],h=[26,58][r]*(.45+.55*Math.abs(Math.sin(a*3.1+r)*Math.sin(a*7.3+r*2)+.35*Math.sin(a*17+r)));const o=hp.length/3;hp.push(Math.cos(a)*R,-4,Math.sin(a)*R,Math.cos(a)*R,h,Math.sin(a)*R);const v=[.13,.2][r];hc.push(v,v*1.35,v*.95,v*1.1,v*1.5,v*1.15);if(i<n)hi.push(o,o+1,o+2,o+1,o+3,o+2)}hg.setAttribute('position',new T.Float32BufferAttribute(hp,3));hg.setAttribute('color',new T.Float32BufferAttribute(hc,3));hg.setIndex(hi);hg.computeVertexNormals();const hm=new T.Mesh(hg,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));hm.frustumCulled=false;this.root.add(hm);
    // halo lampu malam
    const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,1,32,32,32);gr.addColorStop(0,'rgba(255,238,205,1)');gr.addColorStop(.25,'rgba(255,214,150,.45)');gr.addColorStop(1,'rgba(255,200,130,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;this.haloTex=tx;
    const pg=new T.BufferGeometry();const extra=[[74,38.6,-25],[37,30,-25],[91,30,-63],[72,27.5,-65],[17,27,-64],[48.5,16,-66],[59,5.4,-22],[12,8,-61],[22,15,-61],[34,14,-22]];pg.setAttribute('position',new T.Float32BufferAttribute([...this.lamps,...extra].flat(),3));this.halo=new T.Points(pg,new T.PointsMaterial({map:tx,size:3.4,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffe0b0,fog:false}));this.root.add(this.halo);
    this.fire=new T.Sprite(new T.SpriteMaterial({map:tx,color:0xff9a4a,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:false}));this.fire.position.set(34,52,-158);this.fire.scale.setScalar(26);this.root.add(this.fire);
  }
  plumes(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,255,255,.5)');r.addColorStop(.5,'rgba(255,255,255,.2)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);this.plumeMat=new T.SpriteMaterial({map:t,transparent:true,opacity:.3,depthWrite:false});this.puffs=[];for(const[x,y,z,s,n]of[[-29.5,10.6,-64,5,12],[-22.5,10.6,-64,5,12],[37,30.5,-25,2,7],[91,30.5,-63,2,7],[-10,15.4,-64,1.8,6]])for(let i=0;i<(this.q.low?n/2:n);i++){const q=new T.Sprite(this.plumeMat.clone());this.root.add(q);this.puffs.push({q,x,y,z,s,ph:i/n*(this.q.low?2:1)})}}
  // ---------- per bingkai
  update(dt,cam){const t=this.t+=dt;this.skyU.t.value=t;this.dome.position.copy(cam);
    for(const a of this.anims)if(Math.hypot(a.c.x-cam.x,a.c.z-cam.z)<a.r+70)animate(a.list,t);
    if(this.xray){for(const a of this.innerAnims)if(Math.hypot(a.c.x-cam.x,a.c.z-cam.z)<a.r+45)animate(a.list,t);for(const f of this.flows){const d=Math.hypot(f.c.x-cam.x,f.c.z-cam.z)-f.rad;f.G.visible=d<48;if(f.G.visible)stepFlow(f,t,cam,this.fk||1)}}
    if(MAT.water.normalMap){MAT.water.normalMap.offset.set(t*.012,t*.009)}
    if(!this.sunAt||Math.hypot(this.sunAt.x-cam.x,this.sunAt.z-cam.z)>5){const s=92/2048*4;const x=Math.round(cam.x/s)*s,z=Math.round(cam.z/s)*s;this.sunAt={x:cam.x,z:cam.z};this.sun.target.position.set(x,0,z);this.sun.position.set(x,0,z).addScaledVector(this.sunDir,95);this.sun.shadow.needsUpdate=true}
    for(const p of this.puffs){const u=(t*.09+p.ph)%1,s=p.s*(.7+u*2.4);p.q.position.set(p.x+u*u*p.s*3.2,p.y+u*p.s*3.6,p.z-u*u*p.s*1.2);p.q.scale.setScalar(s);p.q.material.opacity=.3*Math.sin(Math.min(1,u*5)*PI/2)*(1-u);if(this._n!==this.night)p.q.material.color.copy(this.plumeMat.color)}this._n=this.night;
    const f=1+.12*Math.sin(t*13)+.08*Math.sin(t*23);this.fire.scale.setScalar((this.night?30:11)*f);this.fire.material.opacity=this.night?1:.45;
    // lampu terdekat
    this.lt=(this.lt||0)-dt;if(this.lt<0){this.lt=.35;const inn=indoor(cam.x,cam.z);const c=[];for(const l of this.indoorLamps)c.push([l,Math.hypot(l[0]-cam.x,l[2]-cam.z)-(inn?20:0),1]);if(this.night)for(const l of this.lamps)c.push([l,Math.hypot(l[0]-cam.x,l[2]-cam.z),0]);c.sort((a,b)=>a[1]-b[1]);this.pool.forEach((p,i)=>{const o=c[i];const on=o&&o[1]<48;if(!on)p.intensity=0;else{p.position.set(...o[0]);p.color.set(o[2]?0xf2f6ff:0xffd9a6);p.intensity=o[2]?11:95;p.distance=o[2]?22:32}});
      if(this.wall&&(inn==='ccr'))this.drawWall(t)}
  }
}
