// Diagram alir interaktif: tata letak otomatis dari data aliran yang sama dengan pipa di dunia 3D.
import {SUB,ST,MASTER} from './data-units.js';
import {EQ} from './data-equip.js';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const wrap=(s,n)=>{s=s.replace(/ \(.*?\)/,'');const L=[''];for(const w of s.split(' ')){if((L[L.length-1]+w).length>n&&L[L.length-1])L.push('');L[L.length-1]+=w+' '}return L.map(x=>x.trim()).slice(0,3)};
const defs=()=>`<defs>${Object.entries(ST).map(([k,s])=>`<marker id="m-${k}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 8 4 0 8z" fill="${s[1]}"/></marker>`).join('')}</defs>`;
const line=(t,p,l)=>`<g class="ln" data-s="${t}"><polyline points="${p.map(q=>q.join(',')).join(' ')}" stroke="${ST[t][1]}" marker-end="url(#m-${t})"/><polyline class="fl" points="${p.map(q=>q.join(',')).join(' ')}"/>${l?`<text class="pl" x="${l[1]}" y="${l[2]}">${esc(l[0])}</text>`:''}</g>`;
export function pfdSVG(ids){let E=[];for(const u of ids)E.push(...SUB[u].e.map(e=>({...e,u})));
  // sambungkan produk satu subunit ke subunit berikutnya dalam diagram gabungan
  let tc=0;const key=(n,e,side)=>n[0]==='@'?`${n}#${side}${n}${side==='o'?e.a:e.b}`:n;E=E.map(e=>({...e,A:key(e.a,e,'i'),B:key(e.b,e,'o')}));
  if(ids.includes('6B')&&ids.includes('6A'))E=E.map(e=>e.B.startsWith('@Etilena oksida')?{...e,B:'R-611'}:e).filter(e=>!(e.a==='@Etilena oksida'&&e.b==='R-611'));
  if(ids.includes('9B')&&ids.includes('9A'))E=E.map(e=>e.B.startsWith('@Stirena')?{...e,B:'TK-920'}:e).filter(e=>!(e.a==='@Stirena'&&e.b==='TK-920'));
  const N=new Set();E.forEach(e=>{N.add(e.A);N.add(e.B)});
  // lapisan: jalur terpanjang tanpa sisi balik
  const out={};E.forEach(e=>(out[e.A]??=[]).push(e));const state={},back=new Set();const main=[...N];const dfs=n=>{state[n]=1;for(const e of out[n]||[]){if(state[e.B]===1)back.add(e);else if(!state[e.B])dfs(e.B)}state[n]=2};const indeg={};E.forEach(e=>indeg[e.B]=(indeg[e.B]||0)+(e.t==='r'?0:1));main.sort((a,b)=>(indeg[a]||0)-(indeg[b]||0));for(const e of E)if(e.t==='r')back.add(e);const dfs2=n=>{state[n]=1;for(const e of out[n]||[]){if(back.has(e))continue;if(state[e.B]===1)back.add(e);else if(!state[e.B])dfs2(e.B)}state[n]=2};for(const n of main)if(!state[n])dfs2(n);
  const lay={};const fw=E.filter(e=>!back.has(e));for(const n of N)lay[n]=0;for(let i=0;i<N.size;i++){let ch=false;for(const e of fw)if(lay[e.B]<lay[e.A]+1){lay[e.B]=lay[e.A]+1;ch=true}if(!ch)break}
  // simpul yang hanya memberi umpan atau hanya dicapai lewat recycle ditarik mendekati tetangganya
  for(const n of N){const o=fw.filter(e=>e.A===n),i=fw.filter(e=>e.B===n);if(!i.length&&o.length)lay[n]=Math.max(0,Math.min(...o.map(e=>lay[e.B]))-1);if(!i.length&&!o.length){const r=E.find(e=>e.A===n||e.B===n);lay[n]=Math.max(0,lay[r.A===n?r.B:r.A]-(r.A===n?0:-1))}}
  const col=[];for(const n of N)(col[lay[n]]??=[]).push(n);const deg=n=>E.filter(e=>e.A===n||e.B===n).length;const row={};let mr=0;
  for(let c=0;c<col.length;c++){const L=col[c]||[];const want=n=>{const p=fw.filter(e=>e.B===n&&row[e.A]!==undefined);return p.length?p.reduce((a,e)=>a+row[e.A],0)/p.length:(n[0]==='@'?.6:0)};L.sort((a,b)=>(want(a)+(a[0]==='@'?.45:0))-(want(b)+(b[0]==='@'?.45:0)));const used=new Set();for(const n of L){let r=Math.max(0,Math.round(want(n)+(n[0]==='@'?.2:0)));while(used.has(r))r++;used.add(r);row[n]=r;mr=Math.max(mr,r)}}
  {const m0=Math.min(...Object.values(row));for(const n in row)row[n]-=m0;mr-=m0}
  const CW=206,RH=112,BW=158,BH=62,nr=[...back].length;const X=n=>24+lay[n]*CW,Y=n=>20+row[n]*RH;const Wd=24+col.length*CW,Hh=20+(mr+1)*RH+nr*15+8;let ri=0;const cnt={};
  const S=E.map(e=>{const ax=X(e.A),ay=Y(e.A),bx=X(e.B),by=Y(e.B);if(back.has(e)){const y=16+(mr+1)*RH+(ri++)*15;// lewat celah kolom bila ada kotak di bawahnya, supaya garis tidak menembus alat lain
      const bl=n=>[...N].some(o=>o!==n&&lay[o]===lay[n]&&row[o]>row[n]);const A=bl(e.A),Q=bl(e.B);const xa=A?ax+BW+34+(ri%3)*4:ax+BW*.35+(ri%3)*14,xb=Q?bx-12-(ri%3)*4:bx+BW*.3+(ri%4)*11,ya=ay+BH*.86,yb=by+BH*.86;return line(e.t,[...(A?[[ax+BW,ya],[xa,ya]]:[[xa,ay+BH]]),[xa,y],[xb,y],...(Q?[[xb,yb],[bx-1,yb]]:[[xb,by+BH+1]])],e.l?[e.l,(xa+xb)/2,y-4]:null)}
    const k=(cnt[e.A]=(cnt[e.A]||0)+1)-1,ki=(cnt['i'+e.B]=(cnt['i'+e.B]||0)+1)-1;const y1=ay+BH*(.32+.18*k),y2=by+BH*(.32+.18*ki),span=lay[e.B]-lay[e.A];const m=ax+BW+14+k*7;
    if(Math.abs(y1-y2)<1&&span===1)return line(e.t,[[ax+BW,y1],[bx-1,y2]],e.l?[e.l,(ax+BW+bx)/2,ay-5]:null);
    if(span>1){const yy=Math.max(ay,by)>Math.min(ay,by)||true?ay+BH+12+k*7+(row[e.A]%2)*3:0;const mx=bx-14-ki*6;return line(e.t,[[ax+BW,y1],[m,y1],[m,yy],[mx,yy],[mx,y2],[bx-1,y2]],e.l?[e.l,(m+mx)/2,yy-5]:null)}
    return line(e.t,[[ax+BW,y1],[m,y1],[m,y2],[bx-1,y2]],e.l?(row[e.A]===row[e.B]?[e.l,(ax+BW+bx)/2,ay-5]:[e.l,m+4,(y1+y2)/2]):null)}).join('');
  const B=[...N].map(n=>{const x=X(n),y=Y(n);if(n[0]==='@'){const L=wrap(n.slice(1).split('#')[0],20);return `<g class="ex"><rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="31"/>${L.map((s,i)=>`<text x="${x+BW/2}" y="${y+BH/2+5+(i-(L.length-1)/2)*15}">${esc(s)}</text>`).join('')}</g>`}const e=EQ[n],L=wrap(e.n,20);return `<g class="nd" data-id="${n}" tabindex="0" role="button" aria-label="${esc(e.n)} ${n}"><rect x="${x}" y="${y}" width="${BW}" height="${BH}" rx="6"/>${L.slice(0,2).map((s,i)=>`<text x="${x+BW/2}" y="${y+(L.length>1?19:25)+i*15}">${esc(s)}</text>`).join('')}<text class="cd" x="${x+BW/2}" y="${y+BH-7}">${n}</text></g>`}).join('');
  return `<svg viewBox="0 0 ${Wd} ${Hh}" style="width:${Wd}px;max-width:none" role="group" aria-label="Diagram alir">${defs()}${S}${B}</svg>`}
export function masterSVG(){const CW=206,RH=74,BW=158,BH=50,P=Object.fromEntries(MASTER.n.map(n=>[n[0],n]));const X=n=>16+n[1]*CW,Y=n=>14+n[2]*RH;const o={},i={};
  const L=MASTER.e.map(e=>{const a=P[e.a],b=P[e.b],k=o[e.a]=(o[e.a]||0)+1,q=i[e.b]=(i[e.b]||0)+1;const y1=Y(a)+10+k*7,y2=Y(b)+10+q*9,x1=X(a)+BW,x2=X(b)-1,m=x1+8+((k*7+q*3)%36);
    // aliran yang melompati kolom memutar di bawah kotak di antaranya
    if(b[1]-a[1]>1&&MASTER.n.some(n=>n[1]>a[1]&&n[1]<b[1]&&Y(n)<y2+4&&Y(n)+BH>y2-4)){const yy=Y(b)+BH+11,xm=x2-14;return line(e.t,[[x1,y1],[m,y1],[m,yy],[xm,yy],[xm,Y(b)+BH-8],[x2,Y(b)+BH-8]])}
    return line(e.t,Math.abs(y1-y2)<2?[[x1,y1],[x2,y1]]:[[x1,y1],[m,y1],[m,y2],[x2,y2]])}).join('');
  const W=16+6*CW,H=14+8.4*RH;return `<svg viewBox="0 0 ${W} ${H}" style="width:${W}px;max-width:none" role="group" aria-label="Rantai nilai utama">${defs()}${L}${MASTER.n.map(n=>{const w=wrap(n[3],20);return `<g class="nd k-${n[5]}" data-u="${n[6]}" tabindex="0" role="button" aria-label="${esc(n[3])}, zona ${n[4]}"><rect x="${X(n)}" y="${Y(n)}" width="${BW}" height="${BH}" rx="${n[5]==='u'?6:25}"/>${w.map((s,i)=>`<text x="${X(n)+BW/2}" y="${Y(n)+BH/2+5+(i-(w.length-1)/2)*15}">${esc(s)}</text>`).join('')}</g>`}).join('')}</svg>`}
