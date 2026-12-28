// Pantai dan laut: garis pantai, ombak, pulau di kejauhan, palem, burung, kapal, dan suasana waktu.
import * as T from 'three';
import {MAT,Kit,mergeParts} from './kit.js';
import {B} from './eq-r2.js';
export const SEA=-3;
// sungai air tawar di sisi timur, jauh dari outfall
export const riverX=z=>174+9*Math.sin(z*.017)+Math.max(0,-z-100)*.1,riverY=z=>-2.95+Math.max(0,92-z)*.012;
const sm=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)};
// garis pantai di selatan kilang. Bagian tengah lurus karena berupa tanggul batu
export const coastZ=x=>98+(1-sm(-150,-115,x)*(1-sm(150,185,x)))*(Math.sin(x*.021)*6+Math.sin(x*.057)*2.4)-sm(-200,-520,x)*34-sm(220,520,x)*46;
// jarak kasar ke daratan: positif di laut
export function seaDist(x,z){return z-coastZ(x)}
// ---------- daratan pantai, lereng, dan pulau
export function buildLand(root){
  const grid=(nx,nz,f,mat,rec=true)=>{const p=[],u=[],c=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const[x,y,z,r,g,b]=f(i/nx,j/nz);p.push(x,y,z);u.push(x/7,z/7);c.push(r,g,b)}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=rec;m.renderOrder=-1;root.add(m);return m};
  const X=u=>{const s=u*2-1;return Math.sign(s)*Math.pow(Math.abs(s),1.6)*1400};
  const sand=new T.MeshStandardMaterial({vertexColors:true,roughness:1,normalMap:MAT.concrete.normalMap,normalScale:new T.Vector2(.5,.5)});
  grid(200,8,(u,v)=>{const x=X(u),c=coastZ(x),pl=sm(-150,-115,x)*(1-sm(150,185,x)),w=pl*9+(1-pl)*19,y=-.06-Math.pow(v,pl>.5?1:1.35)*7-5*Math.max(0,1-Math.abs(x-riverX(c))/15);const wet=sm(-1.7,-3.2,y);const q=1-wet*.42,g=pl;return[x,y,c+v*w,(.72*(1-g)+.40*g)*q,(.60*(1-g)+.39*g)*q,(.40*(1-g)+.36*g)*q]},sand);
  // pulau berhutan di kejauhan
  for(const[ix,iz,R,h]of[[-330,560,120,30],[-120,700,170,44],[210,620,110,26],[430,520,140,34]])grid(28,14,(u,v)=>{const a=u*Math.PI*2,r=R*(1-v)*(1+.12*Math.sin(a*3+ix)+.07*Math.sin(a*7)),y=-4+h*Math.pow(v,.8)*(1+.12*Math.sin(a*5+v*9));const k=v<.12?0:1;return[ix+Math.cos(a)*r,y,iz-Math.sin(a)*r*.6,k?.42:.78,k?.58:.72,k?.38:.55]},MAT.grass,false);
}
// ---------- laut
export class Sea{
  constructor(root,q){this.u={t:{value:0},nm:{value:MAT.water.normalMap},deep:{value:new T.Color()},shal:{value:new T.Color()},hor:{value:new T.Color()},zen:{value:new T.Color()},fogc:{value:new T.Color()},sunc:{value:new T.Color()},sun:{value:new T.Vector3()},fd:{value:.002},gl:{value:1},amp:{value:1}};
    const nx=q.low?90:q.detail>1?230:160,nz=q.low?70:q.detail>1?170:120;const p=[],d=[],ix=[];const X=u=>{const s=u*2-1;return Math.sign(s)*(Math.abs(s)*210+Math.pow(Math.abs(s),5)*2700)};const Z=v=>50+Math.pow(v,2.1)*2700;
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=X(i/nx),z=Z(j/nz);p.push(x,0,z);d.push(seaDist(x,z))}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('sd',new T.Float32BufferAttribute(d,1));g.setIndex(ix);
    const m=this.mat=new T.ShaderMaterial({uniforms:this.u,transparent:true,defines:q.low?{LOW:1}:{},vertexShader:`attribute float sd;uniform float t,amp;varying vec3 w;varying float d;varying vec3 nn;varying float cr;
void wv(vec2 D,float L,float A,float s,vec2 p,inout float h,inout vec2 g){float k=6.2832/L,f=k*dot(D,p)-t*s;h+=A*sin(f);g+=D*k*A*cos(f);}
void main(){vec3 p=position;d=sd;float k=.34*amp*smoothstep(0.,26.,sd)*(1.-smoothstep(260.,520.,length(p.xz-cameraPosition.xz)))*.9+.1*amp;float h=0.;vec2 g=vec2(0.);wv(normalize(vec2(.3,-1.)),31.,.26,1.35,p.xz,h,g);wv(normalize(vec2(-.55,-1.)),19.,.15,1.75,p.xz,h,g);wv(normalize(vec2(.9,-.6)),11.5,.08,2.2,p.xz,h,g);wv(normalize(vec2(-.1,-1.)),6.8,.035,2.9,p.xz,h,g);p.y+=h*k;cr=h*k;nn=normalize(vec3(-g.x*k,1.,-g.y*k));vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:`uniform float t,fd,gl;uniform sampler2D nm;uniform vec3 deep,shal,hor,zen,fogc,sunc,sun;varying vec3 w;varying float d;varying vec3 nn;varying float cr;
vec3 sky(vec3 r){float y=max(r.y,0.);return mix(hor,zen,pow(y,.5));}
void main(){vec3 V=cameraPosition-w;float L=length(V);V/=L;
vec2 a=texture2D(nm,w.xz*.045+vec2(t*.030,t*.006)).xy-.5,b=texture2D(nm,w.xz*.11+vec2(t*.044,-t*.010)).xy-.5;vec2 n2=a+b*.7;
#ifndef LOW
n2+=(texture2D(nm,w.xz*.31+vec2(t*.05,-t*.04)).xy-.5)*.45;
#endif
float f=1./(1.+L*.010);vec3 N=normalize(vec3(nn.x+n2.x*(.18+.62*f),nn.y,nn.z+n2.y*(.18+.62*f)));
vec3 R=reflect(-V,N);R.y=abs(R.y);float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);F=min(F,.72);
float sh=smoothstep(26.,1.,d);vec3 c=mix(deep,shal,sh*.85+clamp(cr*.35,0.,.12));c*=.72+.35*max(dot(N,sun),0.);
vec3 col=mix(c,sky(R),F);float s=max(dot(R,sun),0.);col+=sunc*(pow(s,420.)*3.2+pow(s,60.)*.22)*gl;
// buih di garis pantai dan puncak ombak
float ed=d-1.2-sin(t*.55+w.x*.05)*1.6-(n2.x+n2.y)*3.;float fo=smoothstep(2.2,0.,abs(ed))*smoothstep(-1.5,.5,d+2.);fo+=smoothstep(1.1,0.,abs(ed-6.-sin(t*.4+w.x*.03)*2.))*.5*smoothstep(.02,.22,n2.x+n2.y+.12);fo+=smoothstep(.36,.62,cr+n2.x*.5)*.35*f;
col=mix(col,vec3(.93,.97,1.)*(.25+.75*max(hor.g,.18))*vec3(.92,.9,.8),clamp(fo,0.,1.)*.34);
float fg=1.-exp(-pow(L*fd,2.));col=mix(col,fogc,fg);gl_FragColor=vec4(col,mix(1.,.80,sh*smoothstep(0.,1.,1.-F)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const me=this.mesh=new T.Mesh(g,m);me.position.y=SEA;me.frustumCulled=false;me.renderOrder=1;root.add(me)}
  mode(q){const u=this.u;for(const k of['deep','shal','hor','zen'])u[k].value.copy(q[k]);u.fogc.value.copy(q.fog);u.sunc.value.copy(q.col);u.sun.value.copy(q.sun);u.fd.value=q.fd*.9;u.gl.value=1-.5*q.night}
  height(x,z,t){const w=(D,L,A,s)=>{const m=Math.hypot(...D);return A*Math.sin(6.2832/L*(D[0]*x+D[1]*z)/m-t*s)};return SEA+.34*(w([.3,-1],31,.26,1.35)+w([-.55,-1],19,.15,1.75))}
}
// ---------- vegetasi pantai: palem bergoyang
export function palms(root,L,q){const wind={value:0};const sway=(m,k)=>{m.onBeforeCompile=s=>{s.uniforms.wt=wind;s.vertexShader='uniform float wt;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n{float ph=instanceMatrix[3].x*.31+instanceMatrix[3].z*.17;float b=pow(max(position.y,0.)/8.,2.);transformed.x+=sin(wt*1.1+ph)*.22*b;transformed.z+=cos(wt*.8+ph)*.14*b;${k}}`)};return m};
  const tr=[];{const P=[];for(let i=0;i<=6;i++){const v=i/6;P.push(new T.Vector3(v*v*1.1,v*8,0))}const g=new T.TubeGeometry(new T.CatmullRomCurve3(P),q.low?6:12,.16,q.low?5:8);const c=new Float32Array(g.attributes.position.count*3);for(let i=0;i<c.length/3;i++){const b=.75+.25*Math.sin(g.attributes.position.getY(i)*14);c[i*3]=.62*b;c[i*3+1]=.52*b;c[i*3+2]=.4*b}g.setAttribute('color',new T.BufferAttribute(c,3));tr.push(g)}
  // pelepah: bilah melengkung bergerigi
  const pos=[],col=[],ix=[];const nf=q.low?9:14;for(let f=0;f<nf;f++){const a=f/nf*6.283+(f%2)*.2,up=.75-(f%3)*.38,len=3.5+(f%2)*.5,n=7;const ca=Math.cos(a),sa=Math.sin(a);const o=pos.length/3;for(let i=0;i<=n;i++){const v=i/n,r=v*len,y=8+Math.sin(up)*r*.8-v*v*2.6,w=.55*Math.sin(Math.PI*Math.min(1,v*.92+.08))*(i%2?1:.72);for(const s of[-1,0,1]){pos.push(1.1+ca*r*Math.cos(up*.6)-sa*w*s,y-Math.abs(s)*.24*(.4+v),sa*r*Math.cos(up*.6)+ca*w*s);const b=.55+.4*v+(s?0:.12);col.push(.17*b,.36*b,.09*b)}}for(let i=0;i<n;i++)for(const s of[0,1]){const p=o+i*3+s;ix.push(p,p+3,p+1,p+1,p+3,p+4)}}
  const lg=new T.BufferGeometry();lg.setAttribute('position',new T.Float32BufferAttribute(pos,3));lg.setAttribute('color',new T.Float32BufferAttribute(col,3));lg.setIndex(ix);lg.computeVertexNormals();
  const M1=sway(new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),''),M2=sway(new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}),'float e=length(position.xz-vec2(1.1,0.));transformed.y+=sin(wt*2.3+ph+position.x*1.4+position.z)*.05*e;');
  const m=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0);const A=new T.InstancedMesh(tr[0],M1,L.length),Bb=new T.InstancedMesh(lg,M2,L.length);L.forEach(([x,z,s],i)=>{Q.setFromAxisAngle(Y,(x*7.3+z*3.1)%6.283);m.compose(new T.Vector3(x,-.1,z),Q,new T.Vector3(s,s,s));A.setMatrixAt(i,m);Bb.setMatrixAt(i,m)});A.castShadow=Bb.castShadow=true;A.frustumCulled=Bb.frustumCulled=false;root.add(A,Bb);return wind}
// ---------- batu pelindung pantai
export function rocks(root,q){const n=q.low?320:980;const g=new T.DodecahedronGeometry(1,0);const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0x8d9094,roughness:.95,flatShading:true}),n);let s=11;const R=()=>(s=s*16807%2147483647)/2147483647;const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler();for(let i=0;i<n;i++){let x,z,y;{x=-118+R()*276;const v=R();if(x>-39&&x<-19)x+=22;if(x>-9&&x<-3)x+=9;z=coastZ(x)+.8+v*6.6;y=-.4-v*4.6}Q.setFromEuler(E.set(R()*3,R()*6,R()*3));const k=.45+R()*.75;M.compose(new T.Vector3(x,y,z),Q,new T.Vector3(k*1.2,k*.8,k));m.setMatrixAt(i,M);const c=.8+R()*.4;m.setColorAt(i,new T.Color(c,c,c*1.02))}m.receiveShadow=true;m.castShadow=false;m.frustumCulled=false;root.add(m)}
// ---------- burung sungai
export class Birds{constructor(root,n){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.32,0,0,.32,-1.05,0,-.12,0,0,.32,0,0,-.32,1.05,0,-.12,-.09,0,-.5,.09,0,-.5,0,.04,.6],3));g.computeVertexNormals();const t=this.t={value:0};const m=new T.MeshBasicMaterial({color:0xf2f5f7,side:T.DoubleSide});m.onBeforeCompile=s=>{s.uniforms.bt=t;s.vertexShader='uniform float bt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat gl=smoothstep(-.2,.6,sin(bt*.35+instanceMatrix[3].x*.05));transformed.y+=abs(position.x)*(.12+.55*sin(bt*7.+instanceMatrix[3].z)*gl);')};this.m=new T.InstancedMesh(g,m,n);this.m.frustumCulled=false;this.n=n;root.add(this.m)}
  update(t){this.t.value=t;const M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0);for(let i=0;i<this.n;i++){const g=i%3,cx=[-60,90,-130][g],cz=[190,150,330][g],r=22+(i*7)%26,w=(i%2?1:-1)*(.13+.02*(i%4)),a=t*w+i*1.7;const x=cx+Math.cos(a)*r*1.5,z=cz+Math.sin(a)*r;Q.setFromAxisAngle(Y,Math.atan2(-Math.sin(a)*1.5*w,Math.cos(a)*w));M.compose(new T.Vector3(x,14+(i*5)%16+Math.sin(t*.4+i)*2,z),Q,new T.Vector3(1,1,1));this.m.setMatrixAt(i,M)}this.m.instanceMatrix.needsUpdate=true}}
// ---------- kapal kecil bergerak
export class Boats{constructor(root,q){this.L=[];const mk=(fn)=>{const k=Object.assign(new Kit(1),{seg:q.low?.5:.7});fn(k);const g=new T.Group();for(const[m,o]of mergeParts([...k.parts.filter(p=>p.tag!=='int')]))g.add(new T.Mesh(o,MAT[m]));root.add(g);return g};
    this.L.push({g:mk(k=>B.tug(k,{})),P:[[-120,214],[0,200],[170,196],[260,250],[110,290],[-60,276]],sp:3.6,u:0});
    this.L.push({g:mk(k=>{k.shell(()=>{for(const s of[-1,1])k.box(8,1.2,.2,'paint',0xf4f7f9,0,.4,s*1.2,0,s*.0);k.box(8,.15,2.6,'paint',0x2a5f9f,0,1,0)});k.box(2.8,1.5,2,'paint',0xf6f8f9,-1,1.8,0);k.box(2.9,.6,2.1,'plain',0x16283a,-1,2,0);k.box(2,1.1,1.6,'paint',0xf4f7f9,4,.5,0,0,0,.2);k.cyl(.04,2,'paint',0xffffff,-1,3.4,0)}),P:[[120,150],[250,170],[290,300],[60,350],[-150,330],[-190,220],[-60,206],[60,190]],sp:6,u:.4});
    for(const b of this.L){b.c=new T.CatmullRomCurve3(b.P.map(p=>new T.Vector3(p[0],0,p[1])),true,'catmullrom',.6);b.len=b.c.getLength()}}
  update(dt,t,sea){for(const b of this.L){b.u=(b.u+b.sp*dt/b.len)%1;const p=b.c.getPointAt(b.u),d=b.c.getTangentAt(b.u);b.x=p.x;b.z=p.z;b.g.position.set(p.x,sea.height(p.x,p.z,t),p.z);b.g.rotation.set(Math.sin(t*.9)*.03,Math.atan2(-d.z,d.x),Math.sin(t*.7+1)*.025)}}}
