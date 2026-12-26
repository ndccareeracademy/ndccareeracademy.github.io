(()=>{'use strict';
const root=document.querySelector('#ndc-daily-intelligence');if(!root)return;
const $=id=>root.querySelector('#'+id),text=(id,v)=>{$(id).textContent=v};
const labels={industry:'Industry & Engineering',environment:'Environment & Sustainability',human:'Human Development',career:'Career & Education'};
const kinds={news:'Wawasan terkini',learning:'Materi edukasi',opportunity:'Peluang'};
const dates=s=>new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Makassar'}).format(new Date(s+'T12:00:00+08:00'));
const times=s=>new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Makassar'}).format(new Date(s))+' WITA';
const el=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e};
const motion=matchMedia('(prefers-reduced-motion: reduce)'),pointer=matchMedia('(hover:hover) and (pointer:fine)');
const DURATION=5000;
let data=null,index=0,cardIndex=0,read=new Set(),manualPause=motion.matches,hover=false,keyFocus=false,visible=true,elapsed=0,last=performance.now(),layer=-1;
function restore(){try{const a=JSON.parse(localStorage.getItem('ndc.weekly.read.v3')||'[]');if(Array.isArray(a))read=new Set(a)}catch{}}
restore();const entry=()=>data?.editions?.[index],card=()=>entry()?.cards?.[cardIndex];
const link=(e,c)=>'./intelligence-article.html?edisi='+encodeURIComponent(e.date)+'&kategori='+encodeURIComponent(c.category);
const effective=()=>manualPause||hover||keyFocus||!visible||document.hidden;
function syncPause(){
 const b=$('nmc-pause');b.setAttribute('aria-pressed',String(manualPause));b.setAttribute('aria-label',manualPause?'Lanjutkan rotasi otomatis':'Jeda rotasi otomatis');b.textContent=manualPause?'▶':'Ⅱ';
 root.classList.toggle('nmc-paused',effective());last=performance.now();
}
function syncRead(){const e=entry(),c=card();if(!e||!c)return;const yes=read.has(e.date+'-'+c.category);$('nmc-read').dataset.read=String(yes);text('nmc-read-status',yes?'✓ Sudah dibaca':'');text('ndi-progress',e.cards.filter(c=>read.has(e.date+'-'+c.category)).length+' dari 4 konten dibaca')}
function resetTime(){elapsed=0;last=performance.now();$('nmc-timer-fill').style.setProperty('--progress','0')}
function renderCard(announce=false){const e=entry(),c=card();if(!e||!c)return;
 const f=$('nmc-feature');f.dataset.active=c.category;const photos=[$('nmc-photo-a'),$('nmc-photo-b')];
 const old=layer;layer=layer===0?1:0;photos[layer].dataset.category=c.category;photos[layer].classList.add('on');if(old>=0)photos[old].classList.remove('on');
 $('nmc-photo-label').textContent='Ilustrasi kategori';text('nmc-category',labels[c.category]);text('nmc-kind',kinds[c.type]+' · '+c.tag);text('nmc-title',c.title);text('nmc-summary',c.summary);text('nmc-source',c.sourceName);text('nmc-source-date',c.sourceDate?dates(c.sourceDate):'');
 const op=c.type==='opportunity'&&c.deadline;$('nmc-deadline').hidden=!op;text('nmc-deadline',op?(Date.parse(c.deadline)>Date.now()?'Batas daftar: ':'Pendaftaran berakhir: ')+times(c.deadline):'');
 const a=$('nmc-read');a.href=link(e,c);a.setAttribute('aria-label','Baca selengkapnya: '+c.title);for(const b of root.querySelectorAll('[data-nmc-category]'))b.setAttribute('aria-pressed',String(b.dataset.nmcCategory===c.category));
 const copy=f.querySelector('.nmc-copy');copy.classList.remove('enter');void copy.offsetWidth;copy.classList.add('enter');syncRead();resetTime();if(announce)text('nmc-live',labels[c.category]+': '+c.title);
}
function render(){
 const e=entry();$('ndi-edition-content').hidden=!e;$('ndi-empty').hidden=!!e;
 for(const b of root.querySelectorAll('[data-ndi-action]'))b.disabled=!e||(b.dataset.ndiAction==='prev'?index>=data.editions.length-1:index===0);
 if(!e){text('ndi-date','Belum ada edisi');text('ndi-date-type','');return}
 text('ndi-date',dates(e.date));text('ndi-date-type',e.date===data.trial.pilot?'Edisi awal':index===0?'Edisi terbaru':'Arsip edisi');cardIndex=0;renderCard();
}
function roles(){const run=data.lastRun,count=data.editions.filter(e=>data.trial.dates.includes(e.date)).length;text('ndi-editorial-status',count+' dari 4 edisi periode awal tersimpan');const holder=$('ndi-editorial-roles');holder.replaceChildren();if(run){for(const r of run.roles){let d=el('div');d.append(el('strong','',r.name),el('p','',r.result));holder.append(d)}text('ndi-editorial-time','Tersimpan: '+times(run.savedAt)+'. Ketiga peran dijalankan oleh satu alur editorial AI.')}else text('ndi-editorial-time','Belum ada pembaruan tersimpan.')}
async function refresh(){try{const r=await fetch('./ndc-weekly-content.json',{cache:'no-store'});if(!r.ok)throw Error('fetch');const next=await r.json();if(next.schemaVersion!==3||!Array.isArray(next.editions)||!next.trial?.dates||next.editions.some(e=>!Array.isArray(e.cards)||e.cards.length!==4||e.cards.some(c=>!labels[c.category])))throw Error('schema');const first=!data,change=data?.revision!==next.revision,selected=entry()?.date,wasLatest=index===0;data=next;if(change){const requested=first?new URLSearchParams(location.search).get('edisi'):null;index=first&&requested?Math.max(0,next.editions.findIndex(e=>e.date===requested)):wasLatest?0:Math.max(0,next.editions.findIndex(e=>e.date===selected));render()}roles()}catch{text('ndi-editorial-status','Data belum tersedia · edisi terakhir dipertahankan');if(!data)text('ndi-empty','Edisi belum dapat dimuat. Muat ulang halaman untuk mencoba lagi.')}}
function choose(i,manual){if(!entry()||i<0)return;cardIndex=(i+4)%4;if(manual){manualPause=true;syncPause()}renderCard(manual)}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='nmc-pause'){manualPause=!manualPause;resetTime();syncPause();return}
 if(!data)return;
 if(b.id==='nmc-prev'){choose(cardIndex-1+4,true);return}if(b.id==='nmc-next'){choose(cardIndex+1,true);return}
 if(b.dataset.nmcCategory){choose(entry()?.cards?.findIndex(c=>c.category===b.dataset.nmcCategory)??-1,true);return}
 if(b.dataset.ndiAction){const a=b.dataset.ndiAction;index=a==='today'?0:a==='prev'?Math.min(data.editions.length-1,index+1):Math.max(0,index-1);manualPause=true;syncPause();render()}
});
const area=$('ndi-edition-content');area.addEventListener('mouseenter',()=>{if(pointer.matches){hover=true;syncPause()}});area.addEventListener('mouseleave',()=>{hover=false;syncPause()});
area.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('button,a')){manualPause=true;syncPause()}});
area.addEventListener('focusin',e=>{keyFocus=e.target.matches(':focus-visible');syncPause()});area.addEventListener('focusout',e=>{if(!area.contains(e.relatedTarget)){keyFocus=false;syncPause()}});
document.addEventListener('visibilitychange',syncPause);motion.addEventListener('change',e=>{if(e.matches)manualPause=true;syncPause()});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;syncPause()},{threshold:.12}).observe(area);
setInterval(()=>{const now=performance.now(),delta=Math.min(now-last,200);last=now;if(!card()||effective())return;elapsed+=delta;if(elapsed>=DURATION)choose(cardIndex+1,false);else $('nmc-timer-fill').style.setProperty('--progress',String(elapsed/DURATION))},100);
window.addEventListener('pageshow',()=>{restore();syncRead()});window.addEventListener('storage',()=>{restore();syncRead()});
syncPause();refresh();setInterval(refresh,60000);
})();
