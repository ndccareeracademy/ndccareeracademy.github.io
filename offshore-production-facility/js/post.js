// Olah gambar akhir untuk mutu Tinggi: bayangan sela (GTAO), kilau cahaya halus, dan koreksi warna.
import * as T from 'three';
import {EffectComposer} from '../lib/EffectComposer.js';
import {RenderPass} from '../lib/RenderPass.js';
import {GTAOPass} from '../lib/GTAOPass.js';
import {ShaderPass} from '../lib/ShaderPass.js';
import {OutputPass} from '../lib/OutputPass.js';
const GRADE={uniforms:{tDiffuse:{value:null},px:{value:new T.Vector2()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position,1.);gl_Position.z=0.;}',
fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 px;void main(){vec3 c=texture2D(tDiffuse,u).rgb,b=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*2.4,r=2.+float(i)*2.1;vec3 s=texture2D(tDiffuse,u+vec2(cos(a),sin(a))*r*px).rgb;b+=max(s-1.15,0.);}c+=min(b/12.,vec3(3.))*.55;
float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.06);vec2 q=u-.5;c*=1.-dot(q,q)*.42;gl_FragColor=vec4(c,1.);}`};
export function makePost(R,scene,cam,w,h){
  const c=new EffectComposer(R,new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4}));c.addPass(new RenderPass(scene,cam));
  const ao=new GTAOPass(scene,cam,w,h);ao.blendIntensity=1.0;ao.updateGtaoMaterial({radius:.75,distanceExponent:1.3,thickness:1.2,scale:1.25,samples:12,screenSpaceRadius:false});ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,rings:2,samples:12});
  // benda tembus pandang tidak ikut dihitung
  ao._overrideVisibility=function(){const C=this._visibilityCache;this.scene.traverse(o=>{if(o.visible&&(o.isPoints||o.isLine||o.isMesh&&(o.material.transparent||o.material.isShaderMaterial||o.material.alphaTest>0))){o.visible=false;C.push(o)}})};
  c.addPass(ao);const g=new ShaderPass(GRADE);c.addPass(g);c.addPass(new OutputPass());
  return{render(aoOn){ao.enabled=aoOn;c.render()},size(w,h,pr){c.setPixelRatio(pr);c.setSize(w,h);g.uniforms.px.value.set(1.4/w,1.4/h)}}}
