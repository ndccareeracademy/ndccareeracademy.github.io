"use strict";
const $=id=>document.getElementById(id);
const industries=[
['NDC Oil Refinery','oil-refinery','Refining Mission','Crude oil hingga produk energi.'],
['NDC LNG Plant','lng-plant','LNG Production Mission','Gas alam hingga produk LNG.'],
['NDC Petrochemical Complex','petrochemical','Petrochemical Mission','Bahan baku hidrokarbon hingga produk petrokimia.'],
['NDC Fertilizer Plant','fertilizer','Fertilizer Mission','Gas alam hingga amonia dan urea.'],
['NDC Wastewater Treatment Plant','wastewater','Water Treatment Mission','Air limbah hingga air olahan sesuai spesifikasi.'],
['NDC Power Plant','power','Power Generation Mission','Konversi energi hingga listrik.'],
['NDC Offshore Production Facility','offshore-production','Offshore Production Mission','Fluida produksi lepas pantai hingga pengiriman.'],
['NDC Upstream Oil & Gas Industry','upstream-oil-gas','Production Mission','Fluida produksi darat hingga crude oil siap dikirim.',true],
['NDC Laboratory','oil-gas-laboratory','Analytical Mission','Sampel hingga hasil uji yang valid.']
];
const imageMap={"fertilizer": "assets/fertilizer.webp", "power": "assets/power.webp", "oil-gas-laboratory": "assets/oil-gas-laboratory.webp", "offshore-production": "assets/offshore-production.webp", "petrochemical": "assets/petrochemical.webp", "oil-refinery": "assets/oil-refinery.webp", "wastewater": "assets/wastewater.webp", "industrial-immersive": "assets/industrial-immersive.webp", "lng-plant": "assets/lng-plant.webp", "upstream-oil-gas": "assets/upstream-oil-gas.webp"};
const category=['process','process','process','process','production','process','production','production','lab'];
const dialog=$('modal');let focusBack=null;function openModal(title,html){focusBack=document.activeElement;$('modalTitle').textContent=title;$('modalContent').innerHTML=html;if(!dialog.open)dialog.showModal()}
function closeModal(){if(dialog.open)dialog.close()}
$('modalClose').onclick=closeModal;dialog.addEventListener('click',e=>{if(e.target===dialog)closeModal()});dialog.addEventListener('close',()=>focusBack?.focus());
function render(filter='all'){ $('catalog').innerHTML=industries.map((v,i)=>{let visible=filter==='all'||category[i]===filter;return '<article class="industry'+(visible?'':' is-hidden')+'"><div class="industry-art"><img loading="lazy" src="'+imageMap[v[1]]+'" alt="Ilustrasi '+v[0]+'"><span class="status">Pengenalan industri</span></div><div class="industry-body"><h3>'+v[0]+'</h3><p>'+v[3]+'</p><button type="button" class="outline" data-industry="'+i+'">Detail industri</button></div></article>'}).join('');$('catalogText').textContent=(filter==='all'?'9':category.filter(x=>x===filter).length)+' kawasan industri · Pengenalan saja, tidak ada misi aktif.';}
$('navToggle').onclick=()=>{let open=$('navigation').classList.toggle('mobile-nav');$('navToggle').setAttribute('aria-expanded',String(open));$('navToggle').setAttribute('aria-label',open?'Tutup navigasi':'Buka navigasi');$('navToggle').textContent=open?'×':'☰'};function navClose(){$('navigation').classList.remove('mobile-nav');$('navToggle').setAttribute('aria-expanded','false');$('navToggle').setAttribute('aria-label','Buka navigasi');$('navToggle').textContent='☰'}document.querySelectorAll('nav a').forEach(a=>a.onclick=navClose);
$('motion').onclick=()=>{const paused=document.body.classList.toggle('pausing');$('motion').textContent=paused?'▶':'Ⅱ';$('motion').setAttribute('aria-pressed',String(paused));$('motion').setAttribute('aria-label',paused?'Lanjutkan animasi':'Jeda animasi')};
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});render(b.dataset.filter)});
$('catalog').onclick=e=>{const b=e.target.closest('[data-industry]');if(!b)return;const v=industries[Number(b.dataset.industry)];if(!v)return;openModal(v[0],'<img class="dialog-image" src="'+imageMap[v[1]]+'" alt="Ilustrasi '+v[0]+'"><p class="dialog-copy">'+v[3]+'</p><div class="notice">Katalog pengenalan saja. Tema event, misi, dan pertanyaan akan disiapkan saat event resmi dijadwalkan.</div><button class="primary" disabled>Game belum dibuka</button>')};
$('rulesOpen').textContent='Tentang kompetisi';$('rulesOpen').onclick=()=>openModal('Tentang kompetisi','<p class="dialog-copy">NDC Industrial Quest adalah fasilitas kompetisi virtual engineering bagi mahasiswa. Peserta nantinya menjalankan misi industri, menjawab pertanyaan dan meraih peringkat sesuai aturan yang disahkan NDC.</p><div class="notice">Belum ada jadwal, materi atau event aktif. Pendaftaran, mode latihan, dan kompetisi belum dibuka. Juara 1, 2 dan 3 diumumkan setelah verifikasi hasil.</div>');
render();
