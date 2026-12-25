import * as T from "./three.module.min.js";
const mount=document.getElementById('three-room'),fallback=document.querySelector('.office'),notice=document.getElementById('three-notice'),control=document.getElementById('meeting-mode'),reset=document.getElementById('camera-reset'),libButton=document.getElementById('library-demo'),visionButton=document.getElementById('vision-camera'),zin=document.getElementById('zoom-in'),zout=document.getElementById('zoom-out');
const scene=new T.Scene();scene.background=new T.Color(0x0a1828);scene.fog=new T.Fog(0x0a1828,28,65);
const camera=new T.PerspectiveCamera(43,1,.1,100);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.65));renderer.setClearColor(0x0a1828);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.4;renderer.shadowMap.enabled=innerWidth>=700;renderer.shadowMap.type=T.PCFSoftShadowMap;mount.append(renderer.domElement)}catch(e){throw Error('WebGL tidak tersedia')}
const canvas=renderer.domElement;canvas.setAttribute('aria-label','Kantor virtual 3D: seret untuk memutar kamera');canvas.setAttribute('tabindex','0');
const amb=new T.HemisphereLight(0xc7e8ff,0x253145,2.05);scene.add(amb);
const key=new T.DirectionalLight(0xffe8d0,3.5);key.position.set(-7,12,10);key.castShadow=true;key.shadow.mapSize.set(innerWidth<700?512:1024,innerWidth<700?512:1024);key.shadow.camera.left=-12;key.shadow.camera.right=12;key.shadow.camera.top=12;key.shadow.camera.bottom=-12;key.shadow.normalBias=.025;scene.add(key);
const rim=new T.DirectionalLight(0x53c9ff,2.8);rim.position.set(5,6,-8);scene.add(rim);
const mat=(color,metalness=.18,roughness=.55,emissive=0,intensity=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:intensity});
const navy=mat(0x162b43,.35,.43),dark=mat(0x0b1928,.4,.4),steel=mat(0xb5c6d7,.72,.32),joint=mat(0x182838,.6,.34),glass=mat(0x102a40,.2,.25),floor=mat(0x25384b,.45,.53),wall=mat(0x1b2b40,.2,.65),cyan=mat(0x5de2ff,.2,.25,0x39d4ff,2.0),white=mat(0xb9defb,.25,.4,0x385d72,.15),wood=mat(0x556271,.32,.45);
const geoCache=new Map();
function geometry(type,args){const k=type+args.join(',');if(!geoCache.has(k))geoCache.set(k,new T[type](...args));return geoCache.get(k)}
function mesh(parent,type,args,m,x,y,z){const obj=new T.Mesh(geometry(type,args),m);obj.position.set(x,y,z);obj.castShadow=true;obj.receiveShadow=true;parent.add(obj);return obj}
const box=(p,x,y,z,w,h,d,m=navy)=>mesh(p,'BoxGeometry',[w,h,d],m,x,y,z);
const sphere=(p,x,y,z,rx,ry,rz,m=steel)=>{const o=mesh(p,'SphereGeometry',[1,16,12],m,x,y,z);o.scale.set(rx,ry,rz);return o};
const cyl=(p,x,y,z,r,h,m=joint)=>mesh(p,'CylinderGeometry',[r,r,h,16],m,x,y,z);
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
function strip(p,x,y,z,w,h,d=.018,m=cyan){return box(p,x,y,z,w,h,d,m)}
function planeText(parent,text,w,h,x,y,z,opts={}){
 const c=document.createElement('canvas');c.width=1024;c.height=256;const q=c.getContext('2d');q.clearRect(0,0,1024,256);if(opts.bg){q.fillStyle=opts.bg;q.fillRect(0,0,1024,256)}
 q.font=(opts.font||'bold 85px Arial');q.textAlign='center';q.textBaseline='middle';q.fillStyle=opts.color||'#d6f4ff';q.fillText(text,512,128,1000);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide});const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.position.set(x,y,z);parent.add(o);return o
}
// Open-front office architecture
box(scene,0,-.18,0,17.8,.32,11.8,floor);
for(let x=-8;x<=8;x+=2)box(scene,x,-.009,0,.018,.012,11.6,dark);
for(let z=-5;z<=5;z+=2)box(scene,0,-.009,z,17.7,.012,.018,dark);
box(scene,0,2.7,-5.85,17.8,5.4,.16,wall);strip(scene,0,4.82,-5.73,17,.045,.08);
for(let x=-8;x<=8;x+=2.7)box(scene,x,2.7,-5.72,.035,5.2,.06,dark);
for(const x of [-8.65,8.65]){box(scene,x,1.2,-2.1,.16,2.4,6.8,wall); box(scene,x,4.55,-2.1,.16,.2,6.8,navy); for(let z=-5.2;z<1;z+=1.7)box(scene,x,3.4,z,.16,2.4,.13,navy)}
// wall logo and name, original logo asset reused
const logoImg=document.querySelector('.wall-brand img');if(logoImg){new T.TextureLoader().load(logoImg.src,tex=>{tex.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});const o=new T.Mesh(new T.PlaneGeometry(.86,.86),m);o.position.set(0,4.63,-5.50);scene.add(o)})}
planeText(scene,'Empowering People. Shaping the Future.',8.9,.49,0,3.94,-5.49,{font:'bold 75px Arial'});
// plant pots and shelves
const leaves=mat(0x4c897d,.05,.8);for(const x of [-7.8,7.8]){cyl(scene,x,.38,-4.6,.33,.75,navy);for(let i=0;i<8;i++){const ang=i*2.4;const o=sphere(scene,x+Math.cos(ang)*.23,1.05+(i%3)*.19,-4.6+Math.sin(ang)*.22,.26,.43,.13,leaves);o.rotation.z=Math.sin(ang)*.65}}
// NDC Future Learning & Human Development: architectural furniture and concept symbols.
const brass=mat(0x97845e,.6,.49),fabric=mat(0x233d58,.06,.89),oak=mat(0x796746,.18,.66),pageMat=mat(0xdde1db,.05,.9),paleBlue=mat(0xadcce3,.18,.62),slat=mat(0x45556a,.45,.54),softLight=mat(0xafdfff,.1,.45,0x83bdff,1.15);
const displayPanels=[],symbolRigs=[],symbolHits=[];
function line3(parent,p1,p2,r=.026,m=cyan){
 const a=new T.Vector3(...p1),b=new T.Vector3(...p2),v=b.clone().sub(a),len=v.length();
 const o=mesh(parent,'CylinderGeometry',[r,r,len,8],m,...a.clone().add(b).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;
}
function torusAt(p,x,y,z,r,t=.023,m=cyan){const o=mesh(p,'TorusGeometry',[r,t,8,32],m,x,y,z);o.castShadow=false;return o}
function border(p,w,h,z,m=softLight){strip(p,0,h/2,z,w,.025,.018,m);strip(p,0,-h/2,z,w,.025,.018,m);strip(p,-w/2,0,z,.025,h,.018,m);strip(p,w/2,0,z,.025,h,.018,m)}
// Rear wall panels and accent lights. Limited height, so the office remains open and readable.
const wallFeature=group(scene,0,0,-5.70);
box(wallFeature,0,2.75,0,12.3,4.95,.09,navy);
box(wallFeature,0,2.77,.07,11.8,4.72,.065,dark);
for(const x of [-6.2,6.2])for(let j=0;j<6;j++)box(wallFeature,x+(j-2.5)*.085,2.75,.1,.042,4.86,.12,slat);
strip(wallFeature,0,5.08,.13,12.6,.028,.05,softLight);
strip(wallFeature,0,.44,.13,12.3,.022,.04,softLight);
// Five symbols, each constructed from recognizable geometric objects rather than a flat icon.
const values=[
 {name:'KNOWLEDGE',id:'Pengetahuan',desc:'Materi berkualitas, mudah diakses, dan relevan dengan kebutuhan karier.'},
 {name:'HUMAN DEVELOPMENT',id:'Pengembangan SDM',desc:'Mendukung peningkatan kompetensi dan persiapan dunia kerja.'},
 {name:'INTELLIGENCE',id:'Kecerdasan Buatan',desc:'Teknologi AI membantu latihan mandiri serta umpan balik yang berguna.'},
 {name:'COLLABORATION',id:'Kolaborasi',desc:'Menghubungkan pengetahuan, komunitas, dan peluang belajar.'},
 {name:'CAREER GROWTH',id:'Pertumbuhan Karier',desc:'Membantu pengguna menyiapkan langkah karier yang lebih terarah.'}
];
function openBook(p,scale=1,m=cyan){
 const book=group(p);book.scale.setScalar(scale);
 book.add(new T.Mesh(new T.BoxGeometry(.045,.64,.045),m));
 for(let side of [-1,1]){const v=group(book,0,0,0);v.rotation.y=side*.35;box(v,side*.25,0,0,.50,.59,.045,m);box(v,side*.25,.015,.035,.43,.53,.025,pageMat);for(let j=0;j<4;j++)strip(v,side*.25,.15-j*.10,.05,.34,.013,.008,m)}
 return book;
}
function human(p,x,y,z,s=1){const g=group(p,x,y,z);g.scale.setScalar(s);sphere(g,0,.24,0,.12,.12,.12,cyan);sphere(g,0,-.02,0,.17,.17,.095,softLight);box(g,0,-.13,0,.3,.16,.13,cyan);return g;}
function graphNodes(p,pts,edges){for(const [a,b] of edges)line3(p,pts[a],pts[b],.023,softLight);pts.forEach((v,j)=>sphere(p,...v,j===0?.095:.067,j===0?.095:.067,j===0?.095:.067,cyan))}
for(let i=0;i<5;i++){
 const x=(i-2)*2.31,pl=group(wallFeature,x,2.71,.18);pl.userData.symbolIndex=i;
 box(pl,0,0,0,2.05,1.56,.08,navy);box(pl,0,0,.056,1.93,1.44,.035,glass);border(pl,1.98,1.49,.106,softLight);
 const rig=group(pl,0,.16,.28);symbolRigs.push(rig);symbolHits.push(pl);
 const ring=torusAt(pl,0,.17,.14,.51,.012,softLight);ring.scale.y=.81;
 switch(i){
  case 0:openBook(rig,.78);break;
  case 1:human(rig,-.21,-.01,0,.85);human(rig,.21,-.01,0,.85);break;
  case 2:graphNodes(rig,[[0,.04,.08],[-.31,.32,0],[0,.38,.01],[.31,.30,0],[-.33,-.17,0],[0,-.31,0],[.33,-.17,0]],[[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[1,2],[2,3],[4,5],[5,6],[1,4],[3,6]]);break;
  case 3:graphNodes(rig,[[0,.02,.12],[-.37,.18,0],[.37,.18,0],[-.25,-.32,0],[.25,-.32,0],[0,.38,0]],[[0,1],[0,2],[0,3],[0,4],[0,5],[1,5],[5,2],[1,3],[2,4],[3,4]]);break;
  case 4:{for(let j=0;j<3;j++)box(rig,-.28+j*.27,-.28+(.13+j*.10)/2,0,.17,.13+j*.20,.12,softLight);line3(rig,[-.39,.02,.08],[-.10,.16,.08],.035,cyan);line3(rig,[-.10,.16,.08],[.09,.09,.08],.035,cyan);line3(rig,[.09,.09,.08],[.39,.40,.08],.035,cyan);line3(rig,[.39,.40,.08],[.18,.40,.08],.035,cyan);line3(rig,[.39,.40,.08],[.39,.19,.08],.035,cyan);break}
 }
 planeText(pl,values[i].name,1.84,.29,0,-.48,.14,{font:'bold 72px Arial',color:'#dcf4ff'});
}
// Storage, pair of bookshelves, and a modest lounge
function bookcase(x){
 const p=group(scene,x,0,-5.05);box(p,0,1.51,0,1.83,3.02,.57,dark);box(p,-.91,1.51,.05,.075,3.04,.67,oak);box(p,.91,1.51,.05,.075,3.04,.67,oak);
 for(let i=0;i<5;i++){const y=.24+i*.54;box(p,0,y,.06,1.81,.065,.68,oak);strip(p,0,y+.05,.415,1.73,.018,.018,softLight);
 for(let j=0;j<7;j++){let h=.25+((j+i*2)%4)*.042;let m=[navy,paleBlue,brass,joint,fabric][(j+i)%5];box(p,-.75+j*.24,y+.04+h/2,.13,.19,h,.31,m);strip(p,-.75+j*.24,y+.11,.295,.13,.018,.009,white)}}
 planeText(p,'NDC LIBRARY',1.68,.26,0,2.92,.38,{font:'bold 80px Arial',bg:'rgba(9,24,39,.9)'});
}
bookcase(-7.12);bookcase(7.12);
function cabinet(x){
 const p=group(scene,x,0,-5.12);box(p,0,.48,0,3.15,.85,.65,navy);box(p,0,.94,0,3.25,.09,.76,oak);
 for(let j=0;j<3;j++){box(p,-1.02+j*1.02,.48,.34,.96,.74,.045,fabric);box(p,-1.02+j*1.02,.75,.38,.22,.035,.035,brass);box(p,-1.40+j*1.02,.07,.03,.08,.12,.4,joint)}
 // binders, paper trays and a small desk lamp
 for(let j=0;j<4;j++)box(p,-1.20+j*.24,1.13,.08,.17,.33,.23,[paleBlue,navy,brass,fabric][j]);
 box(p,.6,1.00,.04,.51,.06,.30,steel);cyl(p,1.1,1.23,.05,.035,.48,brass);const shade=mesh(p,'ConeGeometry',[.18,.22,16],softLight,1.1,1.5,.05);shade.rotation.z=Math.PI;
}
cabinet(-3.8);cabinet(3.8);
const lounge=group(scene,-6.72,0,-2.73);lounge.rotation.y=Math.PI/2;
box(lounge,0,.26,0,2.2,.37,.84,fabric);box(lounge,0,.67,-.34,2.22,.67,.17,fabric);for(const x of [-.98,.98])box(lounge,x,.55,0,.25,.53,.89,navy);
for(const x of [-.52,.0,.52]){box(lounge,x,.49,.03,.49,.145,.65,paleBlue);const cushion=box(lounge,x,.81,-.21,.39,.37,.14,fabric);cushion.rotation.x=-.18}
for(const x of [-.78,.78])for(const z of [-.25,.25])box(lounge,x,.06,z,.10,.12,.11,brass);
const ctable=group(scene,-5.8,0,-3.55);box(ctable,0,.47,0,1.15,.10,.67,oak);for(let x of [-.45,.45])for(let z of [-.24,.24])box(ctable,x,.23,z,.055,.44,.055,brass);box(ctable,.1,.55,0,.34,.06,.27,navy);
// Meeting carpet and side high stools, arranged away from robot walking routes.
const carpet=cyl(scene,0,.006,-3.65,2.20,.012,fabric);carpet.castShadow=false;
for(const x of [-1.36,1.36]){const stool=group(scene,x,0,-4.93);cyl(stool,0,.20,0,.045,.34,steel);cyl(stool,0,.035,0,.22,.06,joint);cyl(stool,0,.41,0,.25,.12,fabric)}
// Center wall display: historical facts, not live activity or fabricated metrics.
const board=group(wallFeature,0,1.19,.18);
box(board,0,0,0,3.38,.92,.09,navy);border(board,3.26,.81,.075,softLight);
const dc=document.createElement('canvas');dc.width=1024;dc.height=256;const dx=dc.getContext('2d'),dtex=new T.CanvasTexture(dc);dtex.colorSpace=T.SRGBColorSpace;
let boardData=window.NDC_ACTIVITY?.getSnapshot()||null;
window.addEventListener('ndc:activitychange',()=>{boardData=window.NDC_ACTIVITY?.getSnapshot()||null;drawBoard(0)});
function drawBoard(t){dx.fillStyle='#0b1c2d';dx.fillRect(0,0,1024,256);dx.fillStyle='#b5e9ff';dx.font='bold 30px Arial';dx.fillText('DIGITAL LIBRARY  •  SNAPSHOT',32,42);
const x=boardData?.products.find(p=>p.id==='DL');if(!x){dx.fillStyle='#a5c5dc';dx.font='bold 42px Arial';dx.fillText('Data belum tersedia',32,137)}else{dx.fillStyle='#ffffff';dx.font='bold 79px Arial';dx.fillText(String(x.metrics.series),36,145);dx.fillText(String(x.metrics.linked),426,145);dx.fillText(String(x.metrics.samplePages),762,145);dx.fillStyle='#a5c5dc';dx.font='25px Arial';dx.fillText('seri katalog',35,182);dx.fillText('buku bertaut',425,182);dx.fillText('halaman contoh',760,182)}
dx.fillStyle='#6edaf4';dx.fillRect(32,206,960,3);dx.fillStyle='#86adcc';dx.font='18px Arial';dx.fillText(x?'CATATAN '+x.date+' • R'+boardData.revision:'MENUNGGU SNAPSHOT',32,236);dx.fillStyle='#a6f0ff';dx.fillRect(32+(t*105)%950,203,14,8);dtex.needsUpdate=true}
drawBoard(0);const db=new T.Mesh(new T.PlaneGeometry(3.2,.79),new T.MeshBasicMaterial({map:dtex}));db.position.z=.09;board.add(db);displayPanels.push(drawBoard);

const screens=[];
function screenTexture(kind){const c=document.createElement('canvas');c.width=512;c.height=256;const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;function draw(t){ctx.fillStyle='#071a2d';ctx.fillRect(0,0,512,256);ctx.strokeStyle='#254864';for(let i=0;i<512;i+=32){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,256);ctx.stroke()}for(let i=0;i<256;i+=32){ctx.beginPath();ctx.moveTo(0,i);ctx.lineTo(512,i);ctx.stroke()}ctx.fillStyle='#9deaff';ctx.font='bold 18px Arial';ctx.fillText(['PROJECT ROADMAP','DEVELOPMENT','LEARNING STUDIO'][kind],18,27);ctx.font='12px Arial';ctx.fillStyle='#77bdd7';ctx.fillText('VISUALISASI',18,45);if(kind===0){for(let i=0;i<5;i++){ctx.fillStyle='#234b65';ctx.fillRect(20,65+i*33,468,18);ctx.fillStyle='#63d6ed';ctx.fillRect(20+i*38,65+i*33,100+(i*57)%160+Math.sin(t*.9+i)*8,18)}}else if(kind===1){for(let i=0;i<9;i++){ctx.fillStyle=i%3===0?'#8de3d2':'#62b6de';ctx.fillRect(22+(i%3)*25,64+i*19,65+(i*91)%260,5)}ctx.fillStyle='#ffebbb';ctx.fillRect(22+(Math.floor(t*2)%2)*4,237,8,10)}else{ctx.strokeStyle='#7bdcff';ctx.lineWidth=2;for(let j=0;j<3;j++){const x=95+j*150;ctx.strokeRect(x-42,125,84,66);ctx.beginPath();ctx.ellipse(x,125,42,12,0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(x-42,190);ctx.lineTo(x-42,125);ctx.moveTo(x+42,190);ctx.lineTo(x+42,125);ctx.stroke()}ctx.strokeStyle='#56e3ed';ctx.beginPath();ctx.moveTo(95,100);ctx.lineTo(95,85);ctx.lineTo(395,85);ctx.lineTo(395,100);ctx.stroke()}tex.needsUpdate=true}draw(0);screens.push(draw);return tex}
const stationX=[-5.1,0,5.1],names=['ATLAS','NEXUS','NOVA'];
function desk(x,k){const d=group(scene,x,0,1.15);box(d,0,.92,0,3.85,.13,1.42,wood);box(d,0,.45,.49,3.85,.86,.14,navy);box(d,-1.86,.45,0,.15,.85,1.42,navy);box(d,1.86,.45,0,.15,.85,1.42,navy);strip(d,0,.72,.568,3.55,.018,.018);box(d,1.30,1.025,-.12,.47,.075,.38,navy);strip(d,1.30,1.067,-.12,.42,.009,.34,pageMat);cyl(d,-1.44,1.09,.15,.086,.20,white);planeText(d,names[k],1.75,.43,0,.40,.58,{font:'bold 95px Arial'});box(d,0,1.04,.20,1.45,.055,.45,dark);for(let i=0;i<10;i++)strip(d,-.62+i*.135,1.075,.20,.085,.009,.25,white);
 const screen=group(d,0,1.62,.31);screen.rotation.x=-.1;box(screen,0,0,0,1.86,1.03,.055,navy);const p=new T.Mesh(new T.PlaneGeometry(1.78,.95),new T.MeshBasicMaterial({map:screenTexture(k),side:T.DoubleSide}));p.position.z=.034;screen.add(p);strip(screen,0,-.50,.037,1.80,.018);
 const pback=p.clone();pback.rotation.y=Math.PI;pback.position.z=-.034;screen.add(pback);
 box(d,0,1.13,.31,.12,.25,.12,steel);box(d,.0,1.005,.31,.7,.025,.4,navy);
 // Each robot has an office chair.
 const ch=group(scene,x,0,-.20);cyl(ch,0,.28,0,.085,.47,steel);cyl(ch,0,.06,0,.40,.09,joint);box(ch,0,.56,0,.72,.14,.64,navy);box(ch,0,.93,-.29,.69,.67,.14,navy);box(ch,-.43,.77,0,.08,.07,.5,joint);box(ch,.43,.77,0,.08,.07,.5,joint);
}
stationX.forEach(desk);
const meeting=group(scene,0,0,-3.65);cyl(meeting,0,.79,0,1.57,.13,wood);cyl(meeting,0,.39,0,.25,.71,navy);cyl(meeting,0,.865,0,.54,.034,glass);const holo=group(meeting,0,.9,0);for(let i=0;i<4;i++){const ring=new T.Mesh(new T.TorusGeometry(.42+i*.13,.012,8,44),cyan);ring.rotation.x=Math.PI/2;ring.position.y=.15+i*.095;holo.add(ring)}const poly=openBook(holo,.92);poly.position.y=.55;poly.rotation.x=-.22;const flip=group(poly,0,0,.06);box(flip,.19,.0,0,.38,.45,.012,pageMat);planeText(meeting,'MEETING',1.4,.3,0,.54,1.57,{font:'bold 85px Arial'});
// Original articulated humanoid robots built from meshes, no remote models.
const agents=[];
function robot(x,id){const root=group(scene,x,.68,-.08);root.userData.agent=names[id];const core=group(root);const accent=[cyan,mat(0x79acf9,.2,.2,0x509dff,1.7),mat(0x8ee1d7,.2,.2,0x45d8ca,1.7)][id];
 sphere(core,0,0,0,.26,.17,.19,navy);cyl(core,0,.19,0,.14,.23,joint);sphere(core,0,.40,0,.35,.32,.22,steel);sphere(core,0,.43,.16,.245,.245,.095,navy);strip(core,0,.42,.255,.15,.035,.026,accent);cyl(core,0,.71,0,.10,.14,steel);
 const head=group(core,0,.91,0);sphere(head,0,0,0,.24,.25,.215,steel);sphere(head,0,.018,.145,.207,.126,.104,navy);sphere(head,0,.035,.216,.165,.039,.045,accent);for(let side of [-1,1]){const e=cyl(head,side*.236,0,0,.09,.07,navy);e.rotation.z=Math.PI/2;const t=cyl(head,side*.277,0,0,.045,.012,accent);t.rotation.z=Math.PI/2}sphere(head,0,-.12,.13,.12,.072,.085,steel);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const shoulder=group(core,side*.355,.58,0);sphere(shoulder,0,0,0,.15,.15,.15,joint);sphere(shoulder,0,-.12,0,.13,.21,.13,steel);sphere(shoulder,0,-.16,.05,.11,.16,.10,navy);
  const elbow=group(shoulder,0,-.32,0);sphere(elbow,0,0,0,.105,.105,.105,joint);sphere(elbow,0,-.13,0,.105,.18,.105,steel);sphere(elbow,0,-.27,0,.10,.083,.10,navy);for(let f=0;f<3;f++)box(elbow,-.052+f*.047,-.326,.016,.033,.09,.045,steel);arms.push({shoulder,elbow,side});
  const hip=group(core,side*.145,-.045,0);sphere(hip,0,0,0,.13,.13,.13,joint);sphere(hip,0,-.18,0,.13,.22,.13,steel);const knee=group(hip,0,-.40,0);sphere(knee,0,0,0,.105,.105,.105,joint);sphere(knee,0,-.18,0,.105,.21,.11,steel);box(knee,0,-.39,.076,.20,.11,.32,navy);strip(knee,0,-.36,.24,.15,.018,.018,accent);legs.push({hip,knee});
 }
 const tag=planeText(root,names[id],1.3,.31,0,1.37,0,{font:'bold 100px Arial',bg:'rgba(5,24,42,.76)'});tag.renderOrder=2;
 agents.push({root,head,arms,legs,tag,home:new T.Vector3(x,0,-.08),dest:new T.Vector3([-2.2,0,2.2][id],0,-2.5),id});
}
stationX.forEach(robot);
let angle=0,elevation=.40,radius=14.5,target=new T.Vector3(0,1.55,-.35),active='ATLAS',time=0,meetingStart=-1,libraryStart=-1,lastAuto=0,paused=false,lastScreen=0;
function updateCamera(){camera.position.set(target.x+Math.sin(angle)*radius*Math.cos(elevation),target.y+Math.sin(elevation)*radius,target.z+Math.cos(angle)*radius*Math.cos(elevation));camera.lookAt(target)}
function resize(){const r=mount.getBoundingClientRect();if(r.width<1||r.height<1)return;camera.aspect=r.width/r.height;camera.updateProjectionMatrix();renderer.setSize(r.width,r.height,false);updateCamera()}
if(window.ResizeObserver)new ResizeObserver(resize).observe(mount);else window.addEventListener('resize',resize);
function resetCamera(){angle=0;elevation=.40;radius=mount.clientWidth<600?15.4:Math.min(22,Math.max(13.8,13.8*1.55/Math.max(.8,mount.clientWidth/Math.max(1,mount.clientHeight))));target.set(0,1.55,-.35);updateCamera()}
function zoom(f){radius=T.MathUtils.clamp(radius*f,10,33);updateCamera()}
function meetingNow(){if(meetingStart<0&&libraryStart<0){meetingStart=time;control.textContent='Rapat berlangsung (demo)';control.disabled=true;libButton.disabled=true}}
function libraryNow(){if(libraryStart<0&&meetingStart<0){libraryStart=time;libButton.textContent='NOVA menuju pustaka';libButton.disabled=true;control.disabled=true}}
const ease=x=>x*x*(3-2*x),mix=T.MathUtils.lerp;
function pose(a,seat,walking,meet,t){
 const {root,head,arms,legs,id}=a;
 root.position.y=mix(.94,.68,seat)+(walking?Math.abs(Math.sin(t*7+id))*0.035:0);
 legs.forEach(({hip,knee},j)=>{let swing=walking?Math.sin(t*7+j*Math.PI+id)*.52:0;hip.rotation.x=mix(swing,-1.38,seat);knee.rotation.x=mix(walking?Math.max(0,-swing)*.82:.02,1.4,seat)});
 arms.forEach(({shoulder,elbow,side},j)=>{shoulder.rotation.z=side*(.12+.08*seat);shoulder.rotation.x=seat?-.88+Math.sin(t*4+j*2+id)*.08:walking?Math.sin(t*7+j*Math.PI+id)*.4:meet?-.20+Math.sin(t*2.7+j*2+id)*.22:-.05;elbow.rotation.x=seat?-.87+Math.sin(t*5.5+j*3+id)*.12:meet?-.80+Math.sin(t*2+j)*.30:-.30;});
 head.rotation.y=seat?Math.sin(t*.8+id)*.13:meet?Math.sin(t*1.2+id)*.6:0;head.rotation.x=seat?.13+Math.sin(t*1.3+id)*.04:0;
}
function animate(t){let elapsed=meetingStart<0?-1:t-meetingStart;let move=0,seat=1,walk=false,meet=false;
 if(elapsed>=0){if(elapsed<1.4){seat=1-ease(elapsed/1.4)}else if(elapsed<6.4){seat=0;move=ease((elapsed-1.4)/5);walk=true}else if(elapsed<12.4){seat=0;move=1;meet=true}else if(elapsed<17.4){seat=0;move=1-ease((elapsed-12.4)/5);walk=true}else if(elapsed<18.8){seat=ease((elapsed-17.4)/1.4)}else{meetingStart=-1;lastAuto=t;control.disabled=false;libButton.disabled=false;control.textContent='Demo rapat'}}
 for(const a of agents){if(a.id===2&&libraryStart>=0)continue;a.root.position.x=mix(a.home.x,a.dest.x,move);a.root.position.z=mix(a.home.z,a.dest.z,move);let yaw=0;if(walk){const dir=elapsed<6.4?1:-1;yaw=Math.atan2((a.dest.x-a.home.x)*dir,(a.dest.z-a.home.z)*dir)}else if(meet){yaw=Math.atan2(-a.dest.x,-3.65-a.dest.z)}const delta=Math.atan2(Math.sin(yaw-a.root.rotation.y),Math.cos(yaw-a.root.rotation.y));a.root.rotation.y+=delta*.2;pose(a,seat,walk,meet,t);a.tag.quaternion.copy(a.root.quaternion.clone().invert().multiply(camera.quaternion));}
 if(libraryStart>=0){
 const a=agents[2],elapsed=t-libraryStart,there=new T.Vector3(6.30,0,-3.75);let q=0,chair=1,walkLib=false,read=false;
 if(elapsed<1.4)chair=1-ease(elapsed/1.4);
 else if(elapsed<6.4){chair=0;q=ease((elapsed-1.4)/5);walkLib=true}
 else if(elapsed<10.4){chair=0;q=1;read=true}
 else if(elapsed<15.4){chair=0;q=1-ease((elapsed-10.4)/5);walkLib=true}
 else if(elapsed<16.8)chair=ease((elapsed-15.4)/1.4);
 else{libraryStart=-1;lastAuto=t;libButton.disabled=false;control.disabled=false;libButton.textContent='Demo pustaka'}
 a.root.position.x=mix(a.home.x,there.x,q);a.root.position.z=mix(a.home.z,there.z,q);
 let yaw=0;if(walkLib){const dir=elapsed<6.4?1:-1;yaw=Math.atan2((there.x-a.home.x)*dir,(there.z-a.home.z)*dir)}else if(read)yaw=Math.atan2(7.12-there.x,-5.05-there.z);
 const delta=Math.atan2(Math.sin(yaw-a.root.rotation.y),Math.cos(yaw-a.root.rotation.y));a.root.rotation.y+=delta*.36;pose(a,chair,walkLib,read,t);a.tag.quaternion.copy(a.root.quaternion.clone().invert().multiply(camera.quaternion));
 }
 holo.rotation.y=Math.sin(t*.55)*.28;poly.rotation.x=-.22+Math.sin(t*.9)*.06;flip.rotation.y=(1-Math.cos(t*.8))*1.48;
 symbolRigs.forEach((g,i)=>{g.rotation.y=Math.sin(t*.65+i*.75)*.23;g.position.y=.16+Math.sin(t*1.1+i*.7)*.035});
 
 if(t-lastScreen>.12){screens.forEach(draw=>draw(t));displayPanels.forEach(draw=>draw(t));lastScreen=t}
 if(meetingStart<0&&libraryStart<0&&t-lastAuto>34&&!matchMedia('(prefers-reduced-motion: reduce)').matches)meetingNow();
}
let prev=performance.now(),frame=0;
function loop(now){if(document.hidden){prev=now;requestAnimationFrame(loop);return}const dt=Math.min((now-prev)/1000,.05);prev=now;paused=document.body.classList.contains('paused');if(!paused)time+=dt;if(!paused||frame===0)animate(time);renderer.render(scene,camera);frame++;requestAnimationFrame(loop)}
const ray=new T.Raycaster(),pointer=new T.Vector2();
function hit(event){const r=canvas.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hits=ray.intersectObjects([...agents.map(a=>a.root),...symbolHits],true);for(let h of hits){let o=h.object;while(o&&!o.userData.agent&&o.userData.symbolIndex===undefined)o=o.parent;if(o?.userData.symbolIndex!==undefined){const id=o.userData.symbolIndex;document.getElementById('vision-details').open=true;document.getElementById('vision-focus').textContent=values[id].id+' — '+values[id].desc;return}if(o?.userData.agent){document.querySelector('[data-agent="'+o.userData.agent+'"]')?.click();return}}}
let drag=null;canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,a:angle,h:elevation};canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!drag)return;angle=T.MathUtils.clamp(drag.a-(e.clientX-drag.x)*.007,-1.02,1.02);elevation=T.MathUtils.clamp(drag.h+(e.clientY-drag.y)*.005,.18,.83);updateCamera()});canvas.addEventListener('pointerup',e=>{if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)hit(e);drag=null});canvas.addEventListener('pointercancel',()=>{drag=null});canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.08:.92)},{passive:false});canvas.addEventListener('keydown',e=>{let used=true;if(e.key==='ArrowLeft')angle=Math.max(-1.02,angle-.12);else if(e.key==='ArrowRight')angle=Math.min(1.02,angle+.12);else if(e.key==='ArrowUp')elevation=Math.min(.83,elevation+.08);else if(e.key==='ArrowDown')elevation=Math.max(.18,elevation-.08);else if(e.key==='+')zoom(.9);else if(e.key==='-')zoom(1.1);else used=false;if(used){e.preventDefault();updateCamera()}});
control.addEventListener('click',()=>{if(document.body.classList.contains('paused'))document.getElementById('motion').click();meetingNow()});libButton.addEventListener('click',()=>{if(document.body.classList.contains('paused'))document.getElementById('motion').click();libraryNow()});visionButton.addEventListener('click',()=>{angle=0;elevation=.11;radius=10.5;target.set(0,2.93,-5.43);updateCamera();document.getElementById('vision-details').open=true});reset.addEventListener('click',resetCamera);zin.addEventListener('click',()=>zoom(.88));zout.addEventListener('click',()=>zoom(1.14));
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();mount.classList.remove('ready');notice.textContent='WebGL terhenti · gambar cadangan aktif';document.getElementById('three-controls').hidden=true;});
mount.classList.add('ready');resize();resetCamera();animate(0);renderer.render(scene,camera);notice.textContent='Ruang 3D · Seret untuk memutar kamera';document.getElementById('three-controls').hidden=false;requestAnimationFrame(loop);
