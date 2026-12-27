// Permukaan air prosedural. Satu tekstur derau dipakai bersama supaya ringan di HP.
// Jenis: raw influen, eq ekualisasi, pri primer, ano anoksik, aer aerasi, sec sekunder, fil filtrat, tre air olahan, slu lumpur, riv sungai, fal air terjun.
import * as T from 'three';
export const WT={value:0};let NZ=null;
export function noiseTex(){if(NZ)return NZ;const n=256,d=new Uint8Array(n*n*4);let s=11;const R=()=>(s=s*16807%2147483647)/2147483647;
  for(let c=0;c<4;c++){const F=new Float32Array(n*n);let amp=.5;for(let o=[4,5,6,8][c],k=0;k<5;k++,o*=2,amp*=.52){const G=new Float32Array(o*o);for(let i=0;i<o*o;i++)G[i]=R();for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*o,v=y/n*o,i=Math.floor(u),j=Math.floor(v);let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const g=(p,q)=>G[(q%o)*o+(p%o)];F[y*n+x]+=amp*((g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b)}}
    let lo=9,hi=-9;for(const v of F){lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<n*n;i++)d[i*4+c]=(F[i]-lo)/(hi-lo)*255}
  NZ=new T.DataTexture(d,n,n,T.RGBAFormat);NZ.wrapS=NZ.wrapT=T.RepeatWrapping;NZ.minFilter=T.LinearMipmapLinearFilter;NZ.magFilter=T.LinearFilter;NZ.generateMipmaps=true;NZ.needsUpdate=true;return NZ}
// [warna dalam, warna dangkal, kuat buih, skala buih, kecepatan, kuat riak, kekasaran, opasitas, arus x, arus z]
const P={raw:[0x3a3222,0x5a4e35,.42,.16,.5,.5,.22,1,.25,0],eq:[0x39372a,0x565340,.16,.10,.35,.38,.16,1,.06,.04],pri:[0x1c2a26,0x33443c,.02,.2,.12,.12,.07,1,.01,.0],ano:[0x2c1d10,0x4a3119,.10,.11,.28,.30,.2,1,.09,.02],aer:[0x4a2f18,0x7a5530,1,.20,1,.85,.34,1,.03,.02],sec:[0x0d2530,0x1f4450,.0,.2,.10,.10,.05,1,.008,0],fil:[0x12404a,0x2c7079,.0,.2,.2,.22,.06,1,.08,0],tre:[0x0f4a63,0x2f86a0,.0,.2,.2,.2,.05,1,.05,.02],slu:[0x1d150e,0x33261a,.05,.12,.12,.1,.32,1,.02,0],riv:[0x26382e,0x4b5f48,.05,.03,.35,.42,.09,1,.55,0]};
// variasi warna skala besar supaya tanah tidak tampak seragam
export function macro(m,lo,hi){m.onBeforeCompile=s=>{s.uniforms.nz={value:noiseTex()};s.vertexShader='varying vec3 wM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwM=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 wM;uniform sampler2D nz;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\n{vec2 q=wM.xz+wM.y*vec2(.7,.4);float a=texture2D(nz,q*.0113).r*.55+texture2D(nz,q*.047).g*.3+texture2D(nz,q*.21).b*.15;diffuseColor.rgb*=mix(${lo.toFixed(2)},${hi.toFixed(2)},smoothstep(.25,.75,a));}`)};m.customProgramCacheKey=()=>'mac'+lo+hi}
export function waterMats(M,nm){const nz=noiseTex();
  for(const k in P){const[a,b,fo,fs,sp,nr,ro,op,dx,dz]=P[k];const m=M['w_'+k]=new T.MeshStandardMaterial({vertexColors:true,roughness:ro,metalness:.0,envMapIntensity:k==='riv'?.2:.5,transparent:op<1,opacity:op});
    m.onBeforeCompile=s=>{Object.assign(s.uniforms,{wt:WT,nz:{value:nz},wA:{value:new T.Color(a)},wB:{value:new T.Color(b)},wP:{value:new T.Vector4(fo,fs,sp,nr)},wD:{value:new T.Vector2(dx,dz)}});
      s.vertexShader='varying vec3 wW;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nwW=(modelMatrix*vec4(position,1.)).xyz;${k==='aer'?'transformed.y+=0.;':''}`);
      s.fragmentShader='varying vec3 wW;uniform float wt;uniform sampler2D nz;uniform vec3 wA,wB;uniform vec4 wP;uniform vec2 wD;float wFoam=0.;vec3 wN=vec3(0.,1.,0.);\n'+s.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
{vec2 p=wW.xz;float t=wt*wP.z;float ds=length(cameraPosition-wW);vec2 q=p-wD*wt;
vec4 n1=texture2D(nz,q*.031+vec2(t*.006,-t*.004)),n2=texture2D(nz,q*.093+vec2(-t*.011,t*.013));
vec3 base=mix(wA,wB,clamp(n1.r*.75+n2.g*.35-.1,0.,1.));
if(wP.x>0.){vec2 w=(n2.rg-.5)*2.;vec2 s1=q*wP.y;float b1=texture2D(nz,s1*.55+w*.11+vec2(t*.010,t*.007)).r,b2=texture2D(nz,s1*1.35+w*.09-vec2(t*.016,-t*.012)).g,b3=texture2D(nz,s1*3.1+w*.05+vec2(t*.03,t*.02)).b;
float l1=1.-abs(b1*2.-1.),l2=1.-abs(b2*2.-1.);float web=smoothstep(.62,1.,l1)*.62+smoothstep(.74,1.,l2)*.4;float pat=smoothstep(.56,.78,n1.b*.6+b1*.5);web+=pat*.5*b3;wFoam=clamp(web*(.55+.9*b3)*wP.x,0.,1.);
base=mix(base,mix(vec3(.43,.34,.23),vec3(.70,.62,.49),clamp(b3*.7+wP.x*.35,0.,1.)),wFoam);}
diffuseColor.rgb*=base;}`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.92,wFoam);')
      .replace('#include <normal_fragment_maps>',`{vec2 q=wW.xz-wD*wt;float t=wt*wP.z;float ds=length(cameraPosition-wW);float fd=1./(1.+ds*.02);vec2 e=(texture2D(nz,q*.11+vec2(t*.02,t*.014)).rg+texture2D(nz,q*.37-vec2(t*.035,-t*.03)).ba-1.)*wP.w*fd;e+=(texture2D(nz,q*1.1+vec2(t*.05,-t*.06)).rg-.5)*wP.w*.5*fd;e*=1.+wFoam;normal=normalize((viewMatrix*vec4(e.x,1.,e.y,0.)).xyz);}`)};m.customProgramCacheKey=()=>'w_'+k}
  // tirai air di weir dan outfall
  const f=M.w_fal=new T.MeshStandardMaterial({vertexColors:true,color:0xdfeef2,roughness:.25,transparent:true,opacity:.62,side:T.DoubleSide,depthWrite:false});f.onBeforeCompile=s=>{Object.assign(s.uniforms,{wt:WT,nz:{value:nz}});s.vertexShader='varying vec3 wW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwW=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 wW;uniform float wt;uniform sampler2D nz;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float a=atan(wW.z,wW.x)*3.+wW.x*.5+wW.z*.5;float b=texture2D(nz,vec2(a*1.3,wW.y*.35+wt*.9)).r*.6+texture2D(nz,vec2(a*4.1,wW.y*.8+wt*1.6)).g*.5;diffuseColor.a*=smoothstep(.25,.85,b);diffuseColor.rgb*=.75+.45*b;}')};f.customProgramCacheKey=()=>'w_fal'}
