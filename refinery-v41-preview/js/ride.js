// Ikuti Setetes Minyak: jalur kamera melewati bagian dalam alat.
import * as T from 'three';
import {RIDE} from './data-ride.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
export class Ride{
  constructor(W,scene){this.W=W;this.scene=scene;const F=(id,i=0,rev)=>{const p=W.eqFlow[id][i].pts.map(q=>q.clone());return rev?p.reverse():p};
    // [titik jalur, jarak kamera, tinggi kamera]
    this.st=[[[...F('TK-301',0,1),V(-78.6,1,-32),V(-78.6,1,-16),V(-64.8,1,-14)],4.2,1.1],
      [[V(-62,1,-13.5),V(-57.6,1,-13.5),V(-54.4,.86,-13.5),...F('P-304'),V(-44.6,3.4,-13.76),V(-43.7,1.05,-13.5),V(-38.6,1.05,-13.5)],2.3,.55],
      [[V(-38.6,5.2,-13.5),V(-38.6,5.2,-22),...F('D-401'),V(-6.4,6.6,-36)],4.4,1.3],
      [[V(-2,6,-30),V(8,3.4,-20),...F('E-501')],2.5,.7],
      [[V(20,3,-10),V(40,3,-36),...F('H-503')],5.2,1.3],
      [[V(38,5.6,-35.5),V(60,5.6,-35.5),...F('C-601')],5.6,1.6],
      [[V(80,15.2,-31.5),V(82,9.2,-31),...F('E-602')],5,1.8],
      [[V(92,2.4,-23.4),V(88.4,5.7,-20),...F('V-603'),V(91.7,.8,-13),V(99,4,-13),V(100,10,-42),V(60,10.3,-44),V(10,10.3,-44),V(-32,10.3,-44)],4.2,1.4],
      [[V(-60,17,-50),V(-110,16,-58),...F('TK-1201')],6,2],
      [[V(-131,2,-58),V(-130.3,5.4,-50),V(-130.3,5.4,-40),...F('LG-1203'),...F('TT-1204')],3.6,1.1]];
    this.off=[[2.6, 1.5, 4.8], [0.5, 0.55, 2.5], [-0.8, 1.3, 6.4], [-0.3, 0.75, 4.3], [-2.2, 1.2, 8.2], [-4.2, 0.2, 8.6], [-3.4, 3, 6.6], [6, 1.6, 5.4], [8, 3.2, 6], [3, 1.2, 6.6]];
    // sambungkan antartahap
    this.st.forEach((s,i)=>{if(i){const p=this.st[i-1][0];s[0].unshift(p[p.length-1].clone())}const P=[s[0][0]];for(const q of s[0])if(q.distanceTo(P[P.length-1])>.25)P.push(q);s.c=new T.CatmullRomCurve3(P,false,'catmullrom',.32);s.c.arcLengthDivisions=400;s.L=s.c.getLength()});
    this.g=new T.Group();this.m=new T.MeshPhysicalMaterial({color:0xb8742a,emissive:0xb8742a,emissiveIntensity:.85,roughness:.08,clearcoat:1,transparent:true,depthTest:false});this.d=new T.Mesh(new T.SphereGeometry(1,32,24),this.m);
    this.halo=new T.Sprite(new T.SpriteMaterial({map:W.haloTex,color:0xffb050,blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false,fog:false,opacity:.8}));this.halo.scale.setScalar(4.2);this.d.renderOrder=51;this.halo.renderOrder=49;this.g.add(this.d,this.halo);
    this.trail=[];for(let i=0;i<22;i++){const q=new T.Sprite(new T.SpriteMaterial({map:W.haloTex,color:0xffc070,blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:false,fog:false}));q.renderOrder=48;this.trail.push(q);scene.add(q)}scene.add(this.g);this.i=0;this.u=0;this.cam=null;this.hist=[];this.c0=new T.Color(RIDE[0].c);this.look=null}
  dispose(){this.scene.remove(this.g);for(const q of this.trail)this.scene.remove(q)}
  at(i,u){const s=this.st[i];const e=u*u*(3-2*u)*.5+u*.5;return s.c.getPointAt(Math.min(1,Math.max(0,e)))}
  jump(i){this.i=i;this.u=0;this.cam=null;this.hist=[]}
  step(dt,dur,cam){const s=this.st[this.i];const D=Math.hypot(...this.off[this.i]);this.u=Math.min(1,this.u+dt/dur);const p=this.at(this.i,this.u),r=D*.034;
    const ahead=this.u<.97?this.at(this.i,this.u+.03):p.clone().multiplyScalar(2).sub(this.at(this.i,this.u-.03));const dir=ahead.clone().sub(p);dir.y*=.35;if(dir.lengthSq()<1e-6)dir.set(1,0,0);dir.normalize();
    // kamera samping: menjaga jarak tetap agar isi alat terlihat
    const O=this.off[this.i],sw=Math.sin(this.W.t*.32)*.22,w=V(p.x+O[0]*Math.cos(sw)+O[2]*Math.sin(sw),Math.max(.4,p.y+O[1]),p.z+O[2]*Math.cos(sw)-O[0]*Math.sin(sw));
    if(!this.cam){this.cam=w.clone();this.look=p.clone()}
    this.cam.lerp(w,Math.min(1,dt*2.6));this.look.lerp(p,Math.min(1,dt*6));cam.position.copy(this.cam);cam.lookAt(this.look);
    const a=RIDE[Math.max(0,this.i-1)].c,b=RIDE[this.i].c;this.m.color.set(a).lerp(this.c0.set(b),Math.min(1,this.u*1.8));this.m.emissive.copy(this.m.color);this.halo.material.color.copy(this.m.color);
    const v=ahead.distanceTo(p);this.d.position.set(0,0,0);this.d.scale.set(r*(1+.07*Math.sin(this.W.t*5)),r*(1-.07*Math.sin(this.W.t*5)),r);this.halo.scale.setScalar(r*11);this.g.position.copy(p);
    this.hist.unshift(p.clone());if(this.hist.length>70)this.hist.pop();this.trail.forEach((q,k)=>{const h=this.hist[(k+1)*3];q.visible=!!h;if(h){q.position.copy(h);q.scale.setScalar(r*4.2*(1-k/24));q.material.opacity=.42*(1-k/22);q.material.color.copy(this.m.color)}});return p}
  temp(){const t=RIDE[this.i].T;return Math.round((t[0]+(t[1]-t[0])*Math.min(1,this.u*1.1))/5)*5}
}
