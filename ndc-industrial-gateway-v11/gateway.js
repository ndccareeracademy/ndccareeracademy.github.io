(()=>{'use strict';
const cards=[...document.querySelectorAll('.tour')], filters=[...document.querySelectorAll('.filter')];
const data=cards.map(card=>({card,ready:card.classList.contains('ready')&&!!card.querySelector('a.cta[href]')}));
const available=data.filter(d=>d.ready).length;
document.querySelector('#total').textContent=String(data.length).padStart(2,'0');
document.querySelector('#available').textContent=String(available).padStart(2,'0');
document.querySelector('#catalog-summary').textContent=available+' destinasi tersedia · '+(data.length-available)+' dalam pengembangan.';
function setFilter(filter){filters.forEach(b=>{let on=b.dataset.filter===filter;b.setAttribute('aria-pressed',String(on));b.classList.toggle('active',on)});data.forEach(d=>{d.card.hidden=filter!=='all'&&(filter==='ready'?!d.ready:d.ready)})}
filters.forEach(b=>b.addEventListener('click',()=>setFilter(b.dataset.filter)));setFilter('all');
const root=document.documentElement,visual=document.querySelector('#immersive-visual'),motion=document.querySelector('#motion'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
let paused=reduce.matches;
function reset(el){el.style.setProperty('--mx','0px');el.style.setProperty('--my','0px');el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')}
function updateMotion(){const stop=paused||reduce.matches;root.classList.toggle('paused',stop);motion.setAttribute('aria-pressed',String(stop));motion.disabled=reduce.matches;motion.querySelector('.motion-label').textContent=reduce.matches?'Gerak dikurangi':paused?'Lanjutkan animasi':'Jeda animasi';motion.querySelector('.pause-icon').textContent=stop?'▶':'Ⅱ';if(stop){reset(visual);cards.forEach(reset)}}
motion.addEventListener('click',()=>{paused=!paused;updateMotion()});reduce.addEventListener('change',()=>{paused=reduce.matches;updateMotion()});updateMotion();
visual.addEventListener('pointermove',e=>{if(paused||reduce.matches||!fine.matches)return;const r=visual.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;visual.style.setProperty('--mx',x*7+'px');visual.style.setProperty('--my',y*6+'px');visual.style.setProperty('--rx',-y*1.3+'deg');visual.style.setProperty('--ry',x*1.6+'deg')});
visual.addEventListener('pointerleave',()=>reset(visual));
for(const c of cards){c.addEventListener('pointermove',e=>{if(paused||reduce.matches||!fine.matches)return;const r=c.getBoundingClientRect();c.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*3+'deg');c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*4+'deg')});c.addEventListener('pointerleave',()=>reset(c))}
})();
