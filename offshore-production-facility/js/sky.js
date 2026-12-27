// Langit, waktu, dan cahaya. Tekstur prosedural, tanpa berkas luar.
import * as T from 'three';
export const TOD=[
{k:'Matahari terbit',sun:[.80,.17,.42],warm:.8,night:0,col:0xffc58e,int:2.7,fog:0xd9c9bd,fd:.0011,env:1,lamp:1.6},
{k:'Siang',sun:[.45,.62,.55],warm:0,night:0,col:0xfff0d8,int:3.9,fog:0xb9cfde,fd:.0008,env:.92,lamp:.05},
{k:'Matahari terbenam',sun:[-.74,.15,.55],warm:1,night:0,col:0xff9f62,int:2.5,fog:0xc9a893,fd:.0010,env:1,lamp:2.6},
{k:'Malam',sun:[-.4,.55,.6],warm:0,night:1,col:0x9db8e6,int:1.35,fog:0x0d1626,fd:.0018,env:4.3,lamp:5}];
export const skyU={night:{value:0},t:{value:0},sun:{value:new T.Vector3(.45,.62,.55).normalize()},warm:{value:0},oc:{value:0}};
const FS=`varying vec3 d;uniform float night,t,warm,oc;uniform vec3 sun;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);
float s=max(dot(v,sun),0.);float az=.35+.65*pow(.5+.5*dot(normalize(v.xz+1e-4),normalize(sun.xz)),2.);vec3 day=mix(mix(vec3(.74,.83,.90),vec3(1.05,.60,.34)*az+vec3(.42,.36,.42)*(1.-az),warm),mix(vec3(.10,.32,.70),vec3(.22,.30,.52),warm),pow(y,.52));day+=vec3(1.,.42,.12)*warm*pow(s,5.)*.45;day+=vec3(1.,.9,.7)*(pow(s,900.)*14.+pow(s,40.)*.22+pow(s,6.)*.10);
vec3 ng=mix(vec3(.050,.066,.105),vec3(.008,.014,.034),pow(y,.45));ng+=vec3(.16,.085,.03)*exp(-y*9.);
vec2 q=v.xz/(v.y+.14)*1.05;float c=fb(q+t*.006),c2=fb(q*1.9+4.-t*.004);float cl=smoothstep(.54-oc*.5,.84-oc*.3,c*.72+c2*.34)*smoothstep(.015,.22,v.y);
vec3 cc=mix(vec3(.66,.71,.77),vec3(1.05,1.03,1.),smoothstep(.35,.75,c2+.12))+vec3(.3,.22,.12)*pow(s,8.);
cc=mix(cc,vec3(.50,.545,.60)*(.82+.4*c2),oc);day=mix(day,cc,cl*mix(.86,1.,oc));ng=mix(ng,vec3(.036,.044,.066),cl*.7);
vec2 g=floor(v.xz/(v.y+.35)*190.);float st=step(.9965,h(g))*h(g+3.)*smoothstep(.05,.3,v.y)*(1.-cl);ng+=st*.9;
vec3 mo=normalize(vec3(-.4,.55,-.6));float md=dot(v,mo);ng+=vec3(.85,.88,.95)*smoothstep(.99962,.9997,md)+vec3(.10,.12,.16)*pow(max(md,0.),160.);
vec3 col=mix(day,ng,night);if(v.y<0.)col=mix(col,mix(vec3(.30,.44,.50),vec3(.018,.02,.026),night),smoothstep(0.,-.12,v.y));
gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export const skyMat=()=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',fragmentShader:FS});
export function envs(renderer){const g=new T.PMREMGenerator(renderer),s=new T.Scene(),u={night:{value:0},t:{value:4},sun:{value:new T.Vector3()},warm:{value:0},oc:{value:0}};const d=new T.Mesh(new T.SphereGeometry(10,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:u,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FS,toneMapped:false}));d.frustumCulled=false;s.add(d);const r=TOD.map(o=>{u.sun.value.set(...o.sun).normalize();u.warm.value=o.warm;u.night.value=o.night;u.oc.value=o.night?0:o.warm>.5?.25:.62;return g.fromScene(s,.02).texture});g.dispose();return r}
// cahaya di dalam ruangan: panel lampu di plafon, dinding krem, dan lantai netral
export function roomEnv(renderer){const g=new T.PMREMGenerator(renderer),s=new T.Scene(),B=(w,h,d,c,x,y,z,k=1)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);s.add(m)};
  B(12,.1,18,0x7d7a74,0,-1.6,0,.5);B(12,.1,18,0xf2efe8,0,2.2,0,.62);for(const x of[-6,6])B(.1,4,18,0xe9e4da,x,.3,0,.62);for(const z of[-9,9])B(12,4,.1,0xe4e2dc,0,.3,z,.55);for(const x of[-3,3])for(const z of[-6,-2,2,6])B(1.5,.06,.5,0xfff3e0,x,2.1,z,9);B(.08,1.2,3,0xcfe4f2,-5.9,.7,-3,2.2);B(.08,1.2,3,0xcfe4f2,-5.9,.7,3,2.2);
  const r=g.fromScene(s,.03).texture;g.dispose();return r}
