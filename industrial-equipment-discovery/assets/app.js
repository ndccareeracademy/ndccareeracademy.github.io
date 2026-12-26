'use strict';
const {equipment,categories}=window.NDC_CATALOG;
const $=id=>document.getElementById(id), short={FT:'Transportasi fluida',HT:'Perpindahan panas',SP:'Pemisahan',RX:'Reaksi',ST:'Penyimpanan',SH:'Padatan',WT:'Air & limbah',IC:'Instrumentasi',UT:'Utilitas',MX:'Pencampuran'};
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let chosen='all';
const visualMeta=Object.fromEntries(equipment.map((e,i)=>{const j=i-4, sheet=i<4?0:Math.floor(j/9)+1,rows=sheet===0||sheet===14?2:3,slot=i<4?i:j%9;return [e.id,{sheet,rows,slot}]}));
function sheetClass(id){const v=visualMeta[id];return 'sheet-'+v.sheet+' cell-'+v.slot+' grid-'+v.rows;}
function visual(e){return '<button class="hologram realistic" data-photo="'+esc(e.id)+'" type="button" aria-label="Perbesar ilustrasi '+esc(e.name_en)+'"><span class="real-photo '+sheetClass(e.id)+'"></span><span class="real-frame" aria-hidden="true"></span><span class="real-light" aria-hidden="true"></span><span class="zoom-label" aria-hidden="true">＋</span></button>';}
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const entry of entries){entry.target.classList.toggle('visible-motion',entry.isIntersecting);if(entry.isIntersecting)entry.target.classList.add('image-ready')}},{rootMargin:'180px'}):null;
$('total').textContent=equipment.length;$('groups').textContent=categories.length;$('ready').textContent=equipment.filter(e=>e.status==='available').length;
for(const c of categories){const o=document.createElement('option');o.value=c.id;o.textContent=c.name_id;$('category').append(o)}
const all=[{id:'all',expected_count:equipment.length},...categories];
for(const c of all){const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.category=c.id;b.innerHTML=esc(c.id==='all'?'Semua alat':short[c.id])+'<span>'+c.expected_count+'</span>';b.addEventListener('click',()=>choose(c.id));$('chips').append(b)}
function choose(id){chosen=id;$('category').value=id;render()}
const indexed=equipment.map(e=>({e,search:normalize([e.id,e.name_en,e.name_id,...(e.aliases||[]),e.function_id,e.visual_cue_id,categories.find(c=>c.id===e.category_id)?.name_id,categories.find(c=>c.id===e.category_id)?.name_en].join(' '))}));
function render(){const q=normalize($('query').value);const words=q.split(/\s+/).filter(Boolean);const matching=indexed.filter(({e,search})=>(chosen==='all'||e.category_id===chosen)&&words.every(w=>search.includes(w))).map(x=>x.e);
$('clear').hidden=!$('query').value;$('resultCount').textContent='Menampilkan '+matching.length+' dari '+equipment.length+' alat';$('empty').hidden=matching.length!==0;
for(const b of $('chips').children){const active=b.dataset.category===chosen;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))}
if(observer)observer.disconnect();
$('catalogList').innerHTML=categories.map(c=>{const list=matching.filter(e=>e.category_id===c.id);if(!list.length)return '';return '<section class="category-section" aria-label="'+esc(c.name_en)+'"><div class="category-heading"><div><h3>'+esc(c.name_en)+'</h3><p>'+esc(c.name_id)+'</p></div><span class="cat-count">'+list.length+' alat</span></div><div class="equipment-grid">'+list.map(e=>'<article class="equipment" data-id="'+esc(e.id)+'">'+visual(e)+'<div class="card-content"><div class="card-top"><span class="equipment-code">'+esc(e.id)+'</span><span class="soon"><i></i> Coming Soon</span></div><h4>'+esc(e.name_en)+'</h4><p class="translation">'+esc(e.name_id)+'</p><p class="function">'+esc(e.function_id)+'</p></div></article>').join('')+'</div></section>'}).join(''); for(const el of document.querySelectorAll('.hologram')){if(observer)observer.observe(el);else el.classList.add('visible-motion','image-ready')}}
function reset(){ $('query').value='';choose('all') }
$('query').addEventListener('input',render);$('category').addEventListener('change',e=>choose(e.target.value));$('clear').addEventListener('click',()=>{$('query').value='';render();$('query').focus()});$('reset').addEventListener('click',reset);$('emptyReset').addEventListener('click',reset);
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let paused=reduced.matches;function applyMotion(){document.body.classList.toggle('paused',paused);$('motion').textContent=paused?'▶ Putar animasi':'Ⅱ Jeda animasi';$('motion').setAttribute('aria-pressed',String(paused))}$('motion').addEventListener('click',()=>{paused=!paused;applyMotion()});applyMotion();$('toTop').addEventListener('click',e=>{e.preventDefault();window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})});render();

const dialog=$('photoDialog');
$('catalogList').addEventListener('click',event=>{const b=event.target.closest('[data-photo]');if(!b)return;const id=b.dataset.photo;const e=equipment.find(x=>x.id===id);if(!e||!visualMeta[id])return;$('photoTitle').textContent=e.name_en;$('dialogPhoto').className='dialog-photo '+sheetClass(id);$('dialogPhoto').setAttribute('aria-label','Ilustrasi realistis '+e.name_en);dialog.showModal();$('closePhoto').focus()});
$('closePhoto').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
