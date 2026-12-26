"use strict";
const $=s=>document.querySelector(s),fieldMap=Object.fromEntries(FIELDS.map((f,i)=>[f.id,{...f,pos:[["0%","50%","100%"][i%3],i<3?"15%":"85%"].join(" ")}]));
let saved=new Set(),limit=12,activeDetail=null,onlySaved=false,toastTimer=0;
try{const v=JSON.parse(localStorage.getItem("ndc-career-discovery-v1-saved")||"[]");if(Array.isArray(v))saved=new Set(v.filter(id=>CAREERS.some(c=>c.id===id)))}catch{}
const state={field:"all",search:"",sort:"default"};
const esc=x=>String(x).replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[s]));
const pad=n=>String(n).padStart(2,"0");
$("#field-count").textContent=pad(FIELDS.length);$("#career-count").textContent=pad(CAREERS.length);
function announce(t){const a=$("#toast");a.textContent=t;a.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>a.classList.remove("show"),1800)}
function storeSaved(){try{localStorage.setItem("ndc-career-discovery-v1-saved",JSON.stringify([...saved]))}catch{}}
function photo(f){return '<div class="field-photo" style="--pos:'+f.pos+'"></div>'}
$("#field-grid").innerHTML=FIELDS.map(f0=>{const f=fieldMap[f0.id],count=CAREERS.filter(c=>c.field===f.id).length;return '<button class="field-card" type="button" data-field="'+f.id+'" aria-pressed="false" style="--accent:'+f.color+'"><div class="field-image">'+photo(f)+'</div><div class="field-info"><h3>'+esc(f.name)+'</h3><p>'+esc(f.desc)+'</p><div class="field-bottom"><span>'+count+' profesi</span><strong>Jelajahi bidang</strong></div></div></button>'}).join("");
$("#category").innerHTML='<option value="all">Semua bidang</option>'+FIELDS.map(f=>'<option value="'+f.id+'">'+esc(f.name)+'</option>').join("");
function filtered(){let q=state.search.trim().toLocaleLowerCase("id");let list=CAREERS.filter(c=>(state.field==="all"||c.field===state.field)&&(!onlySaved||saved.has(c.id))&&(!q||[c.name,c.indonesia,c.desc,c.majors,...c.skills,...c.tasks,fieldMap[c.field].name].join(" ").toLocaleLowerCase("id").includes(q)));if(state.sort==="az")list.sort((a,b)=>a.name.localeCompare(b.name));return list}
function card(c){const f=fieldMap[c.field],marked=saved.has(c.id);return '<article class="career-card" style="--accent:'+f.color+'"><div class="career-top"><span class="field-label">'+esc(f.name)+'</span><button type="button" data-save="'+c.id+'" class="favorite" aria-pressed="'+marked+'" aria-label="'+(marked?"Hapus dari tersimpan: ":"Simpan: ")+esc(c.name)+'">'+(marked?"♥":"♡")+'</button></div><h3>'+esc(c.name)+'</h3><p>'+esc(c.desc)+'</p><button class="detail-button" type="button" data-detail="'+c.id+'">Kenali profesi</button></article>'}
function render(){let list=filtered();$("#career-grid").innerHTML=list.slice(0,limit).map(card).join("");$("#result-count").textContent=list.length+" profesi"+(onlySaved?" tersimpan":" ditemukan")+" · menampilkan "+Math.min(list.length,limit);$("#empty").hidden=list.length!==0;$("#more").hidden=list.length<=limit;$("#saved-count").textContent=saved.size;$("#saved-toggle").setAttribute("aria-pressed",String(onlySaved));$("#category").value=state.field;$("#clear-search").hidden=!state.search;document.querySelectorAll(".field-card").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.field===state.field)))}
function reset(){state.field="all";state.search="";state.sort="default";onlySaved=false;limit=12;$("#search").value="";$("#sort").value="default";render()}
function scrollCatalog(){ $("#catalog").scrollIntoView({behavior:document.documentElement.classList.contains("paused")||matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"})}
$("#field-grid").addEventListener("click",e=>{const b=e.target.closest("[data-field]");if(!b)return;reset();state.field=b.dataset.field;render();scrollCatalog()});
$("#all-field-link").addEventListener("click",reset);
$("#category").addEventListener("change",e=>{state.field=e.target.value;limit=12;render()});
$("#search").addEventListener("input",e=>{state.search=e.target.value;limit=12;render()});
$("#sort").addEventListener("change",e=>{state.sort=e.target.value;limit=12;render()});
$("#clear-search").addEventListener("click",()=>{state.search="";$("#search").value="";limit=12;render();$("#search").focus()});
$("#saved-toggle").addEventListener("click",()=>{onlySaved=!onlySaved;limit=12;render()});
$("#jump-saved").addEventListener("click",()=>{reset();onlySaved=true;render();scrollCatalog()});
$("#reset-filter").addEventListener("click",reset);$("#empty-reset").addEventListener("click",reset);
$("#more").addEventListener("click",()=>{limit+=12;render()});
function toggleSave(id){const c=CAREERS.find(x=>x.id===id);if(!c)return;if(saved.has(id)){saved.delete(id);announce(c.name+" dihapus dari tersimpan.")}else{saved.add(id);announce(c.name+" disimpan.")}storeSaved();render();if(activeDetail===id)updateDetailSave()}
function updateDetailSave(){const b=$("#detail-save");if(b&&activeDetail){const on=saved.has(activeDetail);b.setAttribute("aria-pressed",String(on));b.textContent=on?"♥ Tersimpan":"♡ Simpan profesi"}}
function detail(c){const f=fieldMap[c.field];activeDetail=c.id;const li=a=>a.map(x=>'<li>'+esc(x)+'</li>').join("");
$("#detail-content").innerHTML='<div class="detail-hero">'+photo(f)+'<div class="detail-hero-copy"><p>'+esc(f.name)+'</p><h2 id="detail-title">'+esc(c.name)+'</h2><p>'+esc(c.indonesia)+'</p></div></div><div class="detail-body"><p class="detail-intro">'+esc(c.desc)+'</p><section class="detail-block"><h3>Aktivitas sehari-hari</h3><ul>'+li(c.tasks)+'</ul></section><section class="detail-block"><h3>Jurusan yang relevan</h3><p>'+esc(c.majors)+'</p></section><section class="detail-block"><h3>Kompetensi yang dapat dikembangkan</h3><div class="skills">'+c.skills.map(s=>'<span class="skill">'+esc(s)+'</span>').join("")+'</div></section><section class="detail-block"><h3>Langkah awal untuk mahasiswa</h3><p>'+esc(c.step)+'</p></section><section class="detail-block"><h3>Contoh perkembangan karier</h3><div class="path-list">'+c.path.map(s=>'<span>'+esc(s)+'</span>').join("")+'</div><p class="detail-note">Jalur ini ilustratif; nama jabatan, persyaratan pendidikan, pengalaman dan sertifikasi berbeda menurut organisasi dan wilayah.</p></section><div class="detail-footer"><button class="secondary detail-save" id="detail-save" type="button" aria-pressed="false"></button><button class="secondary" id="detail-back" type="button">Kembali ke katalog</button></div></div>';
updateDetailSave();$("#detail-save").addEventListener("click",()=>toggleSave(c.id));$("#detail-back").addEventListener("click",()=>$("#detail").close());$("#detail").showModal();$("#detail").scrollTop=0;$("#close-detail").focus()}
let lastDetail=null;
$("#career-grid").addEventListener("click",e=>{const b=e.target.closest("[data-detail],[data-save]");if(!b)return;if(b.dataset.save){const id=b.dataset.save;toggleSave(id);document.querySelector('[data-save="'+id+'"]')?.focus()}else{lastDetail=b.dataset.detail;detail(CAREERS.find(c=>c.id===lastDetail))}});
$("#close-detail").addEventListener("click",()=>$("#detail").close());$("#detail").addEventListener("click",e=>{if(e.target===$("#detail"))$("#detail").close()});$("#detail").addEventListener("close",()=>{activeDetail=null;if(lastDetail)document.querySelector('[data-detail="'+lastDetail+'"]')?.focus();lastDetail=null});
let paused=matchMedia("(prefers-reduced-motion: reduce)").matches;
function motion(){document.documentElement.classList.toggle("paused",paused);$("#motion").setAttribute("aria-pressed",String(paused));$("#motion").innerHTML=paused?'<span aria-hidden="true">▶</span> Putar animasi':'<span aria-hidden="true">Ⅱ</span> Jeda animasi'}
$("#motion").addEventListener("click",()=>{paused=!paused;motion()});motion();render();
