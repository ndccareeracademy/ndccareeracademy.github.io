(()=>{'use strict';
const cards=[...document.querySelectorAll('.tour')], map=document.querySelector('#map-scene'),pins=document.querySelector('#pins'),filters=[...document.querySelectorAll('.filter')];
const config={
 'oil-refinery':{name:'Oil Refinery',x:17,y:27},
 'lng-plant':{name:'LNG Plant',x:83,y:28},
 'petrochemical':{name:'Petrochemical',x:50,y:27},
 'fertilizer':{name:'Fertilizer',x:17,y:72},
 'wastewater':{name:'Wastewater',x:50,y:72},
 'power':{name:'Power Plant',x:83,y:72}
};
const data=cards.map(card=>({id:card.id,card,title:card.querySelector('h3').textContent,desc:card.querySelector('.body p').textContent,ready:card.classList.contains('ready')&&!!card.querySelector('a.cta[href]'),url:card.querySelector('a.cta[href]')?.href,...config[card.id]}));
document.querySelector('#total').textContent=String(data.length).padStart(2,'0');
const available=data.filter(d=>d.ready).length;document.querySelector('#available').textContent=String(available).padStart(2,'0');
document.querySelector('#catalog-summary').textContent=available+' destinasi tersedia · '+(data.length-available)+' dalam pengembangan.';
let active=data[0],filter='all';
for(const d of data){const b=document.createElement('button');b.type='button';b.className='map-pin'+(d.ready?' ready':'');b.style.setProperty('--x',d.x+'%');b.style.setProperty('--y',d.y+'%');b.setAttribute('aria-label',d.title+' — '+(d.ready?'Tersedia':'Dalam pengembangan'));b.setAttribute('aria-pressed','false');b.dataset.id=d.id;const dot=document.createElement('span');dot.className='marker';dot.setAttribute('aria-hidden','true');b.append(dot,document.createTextNode(d.name));b.addEventListener('click',()=>select(d));pins.append(b)}
const visit=document.querySelector('#selected-visit'),unavailable=document.querySelector('#selected-unavailable'),details=document.querySelector('#selected-details'),status=document.querySelector('#selected-status');
function select(d){active=d;for(const b of pins.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.id===d.id));status.textContent=d.ready?'Tersedia':'Dalam pengembangan';status.classList.toggle('ready',d.ready);document.querySelector('#selected-name').textContent=d.title;document.querySelector('#selected-description').textContent=d.desc;visit.hidden=!d.ready;unavailable.hidden=d.ready;if(d.ready)visit.href=d.url;else visit.removeAttribute('href');details.href='#'+d.id;cards.forEach(c=>c.classList.toggle('highlighted',c.id===d.id))}
function setFilter(next){filter=next;filters.forEach(b=>{const on=b.dataset.filter===filter;b.setAttribute('aria-pressed',String(on));b.classList.toggle('active',on)});for(const d of data)d.card.hidden=filter!=='all'&&(filter==='ready'?!d.ready:d.ready)}
filters.forEach(b=>b.addEventListener('click',()=>setFilter(b.dataset.filter)));
details.addEventListener('click',()=>{if(active.card.hidden)setFilter('all');active.card.setAttribute('tabindex','-1');active.card.focus({preventScroll:true})});
select(data[0]);setFilter('all');
const root=document.documentElement,motion=document.querySelector('#motion'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');let paused=reduce.matches;
function updateMotion(){root.classList.toggle('paused',paused||reduce.matches);motion.setAttribute('aria-pressed',String(paused||reduce.matches));motion.disabled=reduce.matches;motion.querySelector('.motion-label').textContent=reduce.matches?'Gerak dikurangi':paused?'Lanjutkan animasi':'Jeda animasi';motion.querySelector('.pause-icon').textContent=paused?'▶':'Ⅱ';if(paused||reduce.matches){map.style.setProperty('--mx','0px');map.style.setProperty('--my','0px');for(const c of cards){c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')}}}
motion.addEventListener('click',()=>{paused=!paused;updateMotion()});reduce.addEventListener('change',()=>{paused=reduce.matches;updateMotion()});updateMotion();
map.addEventListener('pointermove',e=>{if(paused||reduce.matches||!fine.matches)return;const r=map.getBoundingClientRect();map.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*7+'px');map.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*5+'px')});map.addEventListener('pointerleave',()=>{map.style.setProperty('--mx','0px');map.style.setProperty('--my','0px')});
for(const c of cards){c.addEventListener('pointermove',e=>{if(paused||reduce.matches||!fine.matches)return;const r=c.getBoundingClientRect();c.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*3+'deg');c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*4+'deg')});c.addEventListener('pointerleave',()=>{c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')})}
})();
