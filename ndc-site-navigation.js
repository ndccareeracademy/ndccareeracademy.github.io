/* NDC shared navigation V1.0; existing page controls remain intact. */
(()=> {
"use strict";
const init=()=>{
 if(document.getElementById('ndcGlobalMenu'))return;
 const page=location.pathname.split('/').pop()||'index.html';
 const compact=['ebook-preview.html','my-library.html','upstream-classroom.html'].includes(page);
 if(page==='ebook-preview.html'&&window.self!==window.top)return;
 const old=document.querySelector('header #navlinks, header .site-navigation, header .nav-links');
 const anchor=compact?document.querySelector(page==='my-library.html'?'.side nav':page==='upstream-classroom.html'?'.ctrls':'header .tools'):old;
 if(!anchor)return;
 const root=document.createElement('div');root.id='ndcGlobalMenu';root.className=compact?'ndc-gn-compact':'';
 root.innerHTML='<button type="button" class="ndc-gn-menu" aria-expanded="false" aria-controls="ndcGlobalLinks" aria-label="Menu NDC">Menu <span aria-hidden="true">⌄</span></button>'+"<div class=\"ndc-gn-links\" id=\"ndcGlobalLinks\" role=\"navigation\" aria-label=\"Navigasi utama\"><a data-nav=\"home\" href=\"./index.html\">Home</a><a data-nav=\"about\" href=\"./about.html\">Tentang Kami</a><div class=\"ndc-gn-group\" data-group=\"learning\"><button type=\"button\" class=\"ndc-gn-toggle\" aria-expanded=\"false\" aria-controls=\"ndcLearningPanel\">NDC Discovery<span class=\"ndc-gn-caret\" aria-hidden=\"true\"></span></button><div class=\"ndc-gn-panel\" id=\"ndcLearningPanel\" hidden><div class=\"ndc-gn-heading\"><strong>NDC Discovery</strong><small>Jelajahi pengetahuan dan pengalaman baru</small></div><a class=\"ndc-gn-item\" href=\"./library.html\"><span class=\"ndc-gn-symbol book\" aria-hidden=\"true\"></span><span class=\"ndc-gn-copy\"><strong>NDC Digital Library</strong><small>Buku digital dan materi belajar</small></span></a><a class=\"ndc-gn-item\" href=\"./virtual-industrial-tour.html\"><span class=\"ndc-gn-symbol tour\" aria-hidden=\"true\"></span><span class=\"ndc-gn-copy\"><strong>NDC Virtual Industrial Tour</strong><small>Jelajahi dunia industri secara virtual</small></span></a><a class=\"ndc-gn-item\" href=\"./ai-consultant.html\"><span class=\"ndc-gn-symbol engineer\" aria-hidden=\"true\"></span><span class=\"ndc-gn-copy\"><strong>NDC AI Engineer</strong><small>Pembelajaran teknik dan industri</small></span></a><div class=\"ndc-gn-item ndc-gn-planned\" aria-disabled=\"true\"><span class=\"ndc-gn-symbol\" aria-hidden=\"true\">▣</span><span class=\"ndc-gn-copy\"><strong>NDC Virtual Auditorium</strong><small>Kuliah tamu dan seminar virtual</small><span class=\"ndc-gn-status\">Dalam pengembangan</span></span></div><div class=\"ndc-gn-item ndc-gn-planned\" aria-disabled=\"true\"><span class=\"ndc-gn-symbol\" aria-hidden=\"true\">▶</span><span class=\"ndc-gn-copy\"><strong>NDC Cinema</strong><small>Film edukasi dan dokumenter</small><span class=\"ndc-gn-status\">Dalam pengembangan</span></span></div><div class=\"ndc-gn-item ndc-gn-planned\"><span class=\"ndc-gn-symbol quiz\" aria-hidden=\"true\"></span><span class=\"ndc-gn-copy\"><strong>NDC Knowledge Challenge</strong><small>Kuis dan penguatan pengetahuan</small><span class=\"ndc-gn-status\">Dalam pengembangan</span></span></div></div></div><div class=\"ndc-gn-group\" data-group=\"career\"><button type=\"button\" class=\"ndc-gn-toggle\" aria-expanded=\"false\" aria-controls=\"ndcCareerPanel\">NDC Career Academy<span class=\"ndc-gn-caret\" aria-hidden=\"true\"></span></button><div class=\"ndc-gn-panel\" id=\"ndcCareerPanel\" hidden><div class=\"ndc-gn-heading\"><strong>NDC Career Academy</strong><small>Pengembangan karier · Gratis & premium</small></div><a class=\"ndc-gn-item\" href=\"./interview.html\"><span class=\"ndc-gn-symbol interview\" aria-hidden=\"true\"></span><span class=\"ndc-gn-copy\"><strong>NDC Interview Simulator</strong><small>Latihan wawancara bersama Arka dan Naira</small></span></a><a class=\"ndc-gn-item\" href=\"./career-consultant.html\"><span class=\"ndc-gn-symbol consult\" aria-hidden=\"true\"></span><span class=\"ndc-gn-copy\"><strong>NDC AI Consultant</strong><small>Konsultasi dan perencanaan karier</small></span></a><a class=\"ndc-gn-item\" href=\"./training-center.html\"><span class=\"ndc-gn-symbol training\" aria-hidden=\"true\"></span><span class=\"ndc-gn-copy\"><strong>NDC Training Center</strong><small>Pelatihan kompetensi profesional</small></span></a><div class=\"ndc-gn-item ndc-gn-planned\"><span class=\"ndc-gn-symbol cv\" aria-hidden=\"true\"></span><span class=\"ndc-gn-copy\"><strong>NDC CV & Resume Review</strong><small>Pengembangan CV dan resume</small><span class=\"ndc-gn-status\">Dalam pengembangan</span></span></div></div></div><a data-nav=\"contact\" href=\"./contact.html\">Virtual Office</a></div>";
 const links=root.querySelector('#ndcGlobalLinks'),menu=root.querySelector('.ndc-gn-menu'),groups=[...links.querySelectorAll('.ndc-gn-group')], narrow=matchMedia('(max-width:1250px)');
 const legacy=(el)=>{if(el){el.classList.add('ndc-gn-legacy');el.inert=true;el.setAttribute('aria-hidden','true')}};
 if(compact){anchor.append(root)}else{old.before(root);legacy(old);legacy(document.querySelector('header #menuToggle'));}
 if(page==='library.html'){const a=document.createElement('a');a.href='#collection';a.textContent='Jelajahi';links.append(a)}
 const current=links.querySelector('a[href="./'+page+'"]');if(current){current.setAttribute('aria-current','page');current.closest('.ndc-gn-group')?.classList.add('ndc-gn-active')}
 const mobile=()=>compact||narrow.matches;
 const position=()=>{
   const rect=menu.getBoundingClientRect(), vw=document.documentElement.clientWidth||innerWidth;
   if(mobile()){
     const w=Math.min(390,vw-24);
     links.style.setProperty('--ndc-left',Math.max(12,Math.min(rect.right-w,vw-w-12))+'px');
     links.style.setProperty('--ndc-w',w+'px');
     links.style.setProperty('--ndc-top',Math.min(rect.bottom+8,innerHeight-120)+'px');
     links.style.setProperty('--ndc-h',Math.max(100,innerHeight-Math.min(rect.bottom+8,innerHeight-120)-12)+'px');
   }else{
     for(const g of groups){const t=g.querySelector('button').getBoundingClientRect(),p=g.querySelector('.ndc-gn-panel'),w=Math.min(365,vw-24);p.style.setProperty('--ndc-left',Math.max(12,Math.min(t.left,vw-w-12))+'px');p.style.setProperty('--ndc-top',(t.bottom+8)+'px');p.style.setProperty('--ndc-h',Math.max(120,innerHeight-t.bottom-20)+'px')}
   }
 };
 const setGroup=(g,open)=>{g.querySelector('button').setAttribute('aria-expanded',String(open));g.querySelector('.ndc-gn-panel').hidden=!open};
 const closeGroups=(except)=>groups.forEach(g=>{if(g!==except)setGroup(g,false)});
 const close=()=>{closeGroups();root.classList.remove('ndc-gn-open');menu.setAttribute('aria-expanded','false')};
 groups.forEach(g=>{const b=g.querySelector('button');b.addEventListener('click',()=>{const open=b.getAttribute('aria-expanded')!=='true';closeGroups(g);position();setGroup(g,open)})});
 menu.addEventListener('click',()=>{if(root.classList.contains('ndc-gn-open'))close();else{position();root.classList.add('ndc-gn-open');menu.setAttribute('aria-expanded','true')}});
 links.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
 document.addEventListener('click',e=>{if(!root.contains(e.target))close()});
 document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const g=groups.find(g=>g.querySelector('button').getAttribute('aria-expanded')==='true');if(g){setGroup(g,false);g.querySelector('button').focus()}else if(root.classList.contains('ndc-gn-open')){close();menu.focus()}});
 narrow.addEventListener('change',close);window.addEventListener('resize',position);window.addEventListener('scroll',position,{passive:true});
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();