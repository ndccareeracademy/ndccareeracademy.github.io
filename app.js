(() => {
  // NDC AI Consultant: add the sixth product menu without duplicating static links.
  for(const panel of document.querySelectorAll('#productPanel,.footer-links')){
    if(!panel.querySelector('a[href="./ai-consultant.html"]')||panel.querySelector('a[href="./career-consultant.html"]'))continue;
    const a=document.createElement('a');a.href='./career-consultant.html';a.dataset.nav='career-consultant';a.textContent='NDC AI Consultant';
    if(panel.id==='productPanel'){const s=document.createElement('span');s.textContent='Konsultasi dan perencanaan karier';a.append(s)}panel.append(a);
  }
  // Align shared navigation and homepage with the topic-based catalog.
  document.querySelectorAll('[data-nav="ai-consultant"]').forEach(a=>{
    [...a.childNodes].filter(n=>n.nodeType===3).forEach(n=>{n.nodeValue=n.nodeValue.replace('NDC AI Engineer & Consultant','NDC AI Engineer')});
    const sub=a.querySelector('span');if(sub&&sub.textContent==='Virtual Specialist Network')sub.textContent='Katalog materi interaktif';
  });
  document.querySelectorAll('.product-body').forEach(card=>{
    const title=card.querySelector('h3');if(title?.textContent.trim()!=='NDC AI Engineer & Consultant')return;
    title.textContent='NDC AI Engineer';
    const p=card.querySelector('p');if(p)p.textContent='Pilih materi teknik dan industri bersama satu instruktur virtual NDC.';
    const link=card.querySelector('a[href="./ai-consultant.html"]');if(link){[...link.childNodes].filter(n=>n.nodeType===3).forEach(n=>{n.nodeValue=n.nodeValue.replace('Jelajahi spesialis','Jelajahi materi')})}
  });
  const nav=document.getElementById('navlinks'), menu=document.getElementById('menuToggle');
  const dropdown=document.getElementById('productDropdown'), toggle=document.getElementById('productToggle');
  function shutDropdown(){dropdown?.classList.remove('open');toggle?.setAttribute('aria-expanded','false')}
  function shutMenu(){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false');shutDropdown()}
  menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));if(!open)shutDropdown()});
  toggle?.addEventListener('click',()=>{const open=dropdown.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open))});
  document.addEventListener('click',e=>{if(dropdown&&!dropdown.contains(e.target))shutDropdown();if(nav?.classList.contains('open')&&!nav.contains(e.target)&&!menu.contains(e.target))shutMenu()});
  nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',shutMenu));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&dropdown?.classList.contains('open')){shutDropdown();toggle.focus()}});
  const pages=[...document.querySelectorAll('.preview-page')];
  function routePreview(){
    if(!pages.length)return;
    const path=location.hash.replace(/^#\/?/,'').replace(/\/$/,'')||'home';
    const key=pages.some(p=>p.dataset.page===path)?path:'home';
    pages.forEach(p=>{p.hidden=p.dataset.page!==key});
    document.title=(pages.find(p=>p.dataset.page===key)?.dataset.title||'NDC Career Academy')+' | NDC Career Academy';
    document.querySelectorAll('[data-nav]').forEach(el=>{const active=el.dataset.nav===key || (el.dataset.nav==='products'&&['ebook','interview','ai-consultant'].includes(key));el.classList.toggle('active',active);if(el.tagName==='A'){if(el.dataset.nav===key)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')}});
    shutMenu();window.scrollTo(0,0);
  }
  if(pages.length){window.addEventListener('hashchange',routePreview);routePreview();}
  const reader=document.getElementById('reader'),readerFrame=document.getElementById('readerFrame');
  let lastReader=null;
  document.querySelectorAll('.open-reader').forEach(btn=>btn.addEventListener('click',()=>{
    if(!reader)return;lastReader=btn;
    if(!readerFrame.getAttribute('src')&&!readerFrame.getAttribute('srcdoc')){
      const embedded=document.getElementById('bookData');
      if(embedded){const bytes=Uint8Array.from(atob(embedded.textContent.trim()),c=>c.charCodeAt(0));readerFrame.srcdoc=new TextDecoder().decode(bytes);}
      else{readerFrame.src=readerFrame.dataset.src;}
    }
    reader.showModal();document.body.classList.add('dialog-open');
  }));
  reader?.addEventListener('close',()=>{document.body.classList.remove('dialog-open');lastReader?.focus()});
  const specialistData=document.getElementById('specialistData');
  const specialists=specialistData?JSON.parse(specialistData.textContent):[];
  const profile=document.getElementById('profileDialog');let lastProfile=null;
  document.querySelectorAll('.profile-open').forEach(btn=>btn.addEventListener('click',()=>{
    const t=specialists[Number(btn.dataset.specialist)];if(!profile||!t)return;lastProfile=btn;
    const cardPhoto=btn.closest('.specialist-card').querySelector('.specialist-photo');
    const photo=document.getElementById('profilePhoto');photo.src=cardPhoto.src;photo.alt=cardPhoto.alt;
    for(const [id,val] of Object.entries({profileName:t.name,profileFocus:t.focus,profileTopic:t.topic,profileDesc:t.desc,profileConsult:t.consult,profileMentor:t.mentor}))document.getElementById(id).textContent=val;
    profile.showModal();document.body.classList.add('dialog-open');
  }));
  profile?.addEventListener('close',()=>{document.body.classList.remove('dialog-open');lastProfile?.focus()});
  document.querySelectorAll('[data-close]').forEach(btn=>btn.addEventListener('click',()=>btn.closest('dialog')?.close()));
  const search=document.getElementById('bookSearch'),book=document.getElementById('bookCard'),empty=document.getElementById('bookEmpty');
  search?.addEventListener('input',()=>{const visible=book.dataset.search.toLowerCase().includes(search.value.trim().toLowerCase());book.hidden=!visible;empty.hidden=visible});
  // V0.11: deterministic, local interview practice, not an AI evaluation.
  const studio=document.getElementById('ivSetupForm');
  if(!studio)return;
  const $=id=>document.getElementById(id);
  const role=$('practiceRole'),level=$('practiceLevel'),answer=$('practiceAnswer');
  const labels={hr:'HR Interview',technical:'Technical / User Interview'};
  const bank={
    general:[
      ['Pemecahan masalah','Ceritakan cara Anda mengidentifikasi akar masalah ketika pekerjaan tidak berjalan sesuai rencana.','Mulai dari informasi yang dibutuhkan, alternatif, dan langkah tindak lanjut.'],
      ['Prioritas kerja','Bagaimana Anda menentukan prioritas saat beberapa tugas memiliki tenggat waktu bersamaan?','Pertimbangkan dampak, urgensi, dan sumber daya.'],
      ['Kualitas pekerjaan','Bagaimana Anda memastikan hasil pekerjaan akurat sebelum diserahkan?','Jelaskan pemeriksaan, dokumentasi, dan komunikasi.']
    ],
    engineering:[
      ['Analisis teknik','Bagaimana Anda menganalisis penyimpangan kinerja suatu proses atau peralatan dari kondisi normal?','Jelaskan data yang diperlukan, hipotesis, dan cara memverifikasinya.'],
      ['Pemecahan masalah teknik','Bagaimana Anda menentukan alternatif perbaikan ketika terdapat keterbatasan biaya dan waktu?','Bahas kriteria pemilihan, risiko, dan validasi.'],
      ['Data dan keselamatan','Bagaimana Anda memastikan rekomendasi teknis dapat dipertanggungjawabkan?','Sebutkan langkah verifikasi, batas asumsi, dan komunikasi risiko.']
    ],
    laboratory:[
      ['Quality control','Apa yang akan Anda periksa jika hasil pengujian terlihat tidak konsisten?','Jelaskan pemeriksaan sampel, metode, alat, dan catatan mutu.'],
      ['Ketertelusuran','Bagaimana Anda memastikan data hasil uji dapat ditelusuri kembali?','Sebutkan dokumen, identifikasi sampel, dan catatan instrumen.'],
      ['Ketidaksesuaian','Bagaimana Anda menangani hasil yang tidak memenuhi kriteria kontrol mutu?','Pikirkan verifikasi, pelaporan, dan tindak lanjut sesuai prosedur.']
    ],
    hsse:[
      ['Identifikasi risiko','Bagaimana Anda menilai risiko sebelum memulai suatu aktivitas pekerjaan?','Bahas bahaya, kemungkinan, dampak, serta pengendalian.'],
      ['Budaya keselamatan','Apa pendekatan Anda jika menemukan perilaku kerja yang tidak sesuai prosedur?','Jelaskan komunikasi, penghentian jika tidak aman, dan eskalasi sesuai prosedur.'],
      ['Pembelajaran insiden','Bagaimana Anda mengubah temuan atau insiden menjadi tindakan pencegahan?','Jelaskan fakta, akar masalah, tindakan, dan evaluasi.']
    ],
    admin:[
      ['Akurasi dokumen','Bagaimana Anda mengelola dokumen agar data selalu akurat dan mudah ditemukan?','Bahas standar penamaan, verifikasi, kontrol versi, dan akses.'],
      ['Penanganan informasi','Bagaimana Anda menangani permintaan data yang bersifat rahasia?','Bahas otorisasi, batas akses, dan prosedur yang berlaku.'],
      ['Pelayanan internal','Bagaimana Anda menangani kebutuhan beberapa pemangku kepentingan dalam waktu bersamaan?','Jelaskan prioritas, komunikasi, dan pemantauan hasil.']
    ],
    business:[
      ['Prioritas operasional','Bagaimana Anda menghubungkan target operasional dengan indikator kinerja?','Sebutkan target, ukuran keberhasilan, dan tindak lanjut.'],
      ['Analisis keputusan','Bagaimana Anda menilai dua alternatif bisnis dengan sumber daya terbatas?','Bandingkan manfaat, biaya, risiko, dan asumsi.'],
      ['Perbaikan proses','Bagaimana Anda mengidentifikasi peluang peningkatan efisiensi dalam suatu proses?','Jelaskan kondisi awal, akar masalah, dan pengukuran hasil.']
    ],
    finance:[
      ['Akurasi data','Bagaimana Anda menindaklanjuti selisih dalam rekonsiliasi data?','Jelaskan pemeriksaan sumber, dokumentasi, dan eskalasi.'],
      ['Analisis biaya','Bagaimana Anda menjelaskan penyimpangan biaya aktual terhadap anggaran?','Bahas data, faktor penyebab, dan keterbatasan analisis.'],
      ['Pengendalian','Bagaimana Anda menjaga integritas proses pencatatan dan pelaporan?','Bahas verifikasi, pemisahan tugas, dan audit trail.']
    ],
    it:[
      ['Pemecahan masalah','Bagaimana Anda melakukan investigasi ketika sebuah aplikasi mengalami gangguan?','Bahas reproduksi masalah, log, dugaan penyebab, dan verifikasi.'],
      ['Kualitas data','Bagaimana Anda memeriksa kualitas data sebelum digunakan untuk analisis?','Bahas konsistensi, data hilang, duplikasi, dan dokumentasi.'],
      ['Perlindungan informasi','Bagaimana Anda memastikan perubahan sistem tidak menimbulkan risiko keamanan?','Bahas pengujian, kontrol akses, review, dan rollback.']
    ]
  };
  const levels={
    fresh:['Pengalaman akademik','Ceritakan proyek kuliah, organisasi, atau latihan yang menunjukkan kemampuan Anda.','Jelaskan kontribusi pribadi dan pelajaran yang didapat.'],
    early:['Pengalaman pekerjaan','Ceritakan contoh tugas atau proyek awal karier yang menantang dan bagaimana Anda menyelesaikannya.','Bedakan peran Anda dari kontribusi tim.'],
    experienced:['Pengalaman profesional','Ceritakan situasi ketika Anda harus mengambil keputusan dengan beberapa kepentingan yang berbeda.','Jelaskan pertimbangan, tindakan, hasil, dan pembelajaran.']
  };
  const hrStart=[
    ['Perkenalan diri','Ceritakan tentang diri Anda dan alasan Anda tertarik pada posisi yang dilamar.','Fokus pada latar belakang, kompetensi relevan, dan tujuan karier.'],
    ['Motivasi','Apa yang memotivasi Anda untuk berkarier di bidang ini?','Hubungkan minat dengan pengalaman, pembelajaran, dan kontribusi.']
  ];
  const hrEnd=[
    ['Kolaborasi','Ceritakan contoh ketika Anda bekerja dengan orang lain yang memiliki pandangan berbeda.','Gunakan kerangka Situation, Task, Action, Result jika sesuai.'],
    ['Pengembangan diri','Apa kompetensi yang ingin Anda kembangkan dalam satu tahun ke depan?','Pilih kompetensi relevan dan jelaskan rencana belajar yang realistis.']
  ];
  let items=[],idx=0,answers=[],checks=[],reviewed=[],state='setup';
  const type=()=>studio.querySelector('input[name="ivType"]:checked').value;
  const optionText=el=>el.options[el.selectedIndex].text;
  function sidebar(){
    $('ivTypeDisplay').textContent=labels[type()];$('ivRoleDisplay').textContent=optionText(role);$('ivLevelDisplay').textContent=optionText(level);
  }
  function panel(which){
    state=which;
    for(const [id,key] of [['ivSetup','setup'],['ivPractice','practice'],['ivSummary','summary']])$(id).hidden=key!==which;
    $('ivStateDisplay').textContent={setup:'Belum dimulai',practice:'Latihan berlangsung',summary:'Latihan selesai'}[which];
  }
  function saveAnswer(){if(state==='practice')answers[idx]=answer.value}
  function words(str){const t=str.trim();return t?t.split(/\s+/).length:0}
  function answered(){return answers.filter(a=>a.trim()).length}
  function updateCount(){
    saveAnswer();
    $('ivWordCount').textContent=words(answer.value)+' kata';
    $('ivAnswered').textContent=answered()+' / '+items.length+' dijawab';
    $('ivProgress').value=answered();
  }
  function updateFeedback(){
    const w=words(answer.value);
    $('ivFeedbackText').textContent=w===0?'Anda belum menuliskan jawaban. Isi jawaban dahulu, lalu gunakan checklist.':'Jawaban Anda berisi '+w+' kata. Jumlah kata bukan nilai kualitas; gunakan checklist untuk menilai struktur dan relevansi sendiri.';
    for(const box of $('ivChecks').querySelectorAll('input[data-check]')){
      box.checked=!!checks[idx][box.dataset.check];box.disabled=w===0;
    }
  }
  function showQuestion(focus=true){
    const [topic,question,hint]=items[idx];$('ivQuestionTopic').textContent=topic;$('ivQuestionTitle').textContent=question;$('ivQuestionHint').textContent=hint;
    $('ivProgressLabel').textContent='Pertanyaan '+(idx+1)+' dari '+items.length;
    answer.value=answers[idx];$('ivPrev').disabled=idx===0;$('ivNext').textContent=idx===items.length-1?'Lihat ringkasan →':'Berikutnya →';
    $('ivFeedback').hidden=!reviewed[idx];updateCount();updateFeedback();
    if(focus)$('ivQuestionTitle').focus({preventScroll:true});
  }
  function showSummary(){
    saveAnswer();panel('summary');
    $('ivSummaryAnswers').textContent=answered()+'/'+items.length;
    const checked=checks.reduce((sum,c,i)=>sum+(answers[i].trim()?Object.values(c).filter(Boolean).length:0),0);
    $('ivSummaryChecklist').textContent=checked+'/'+(items.length*3);
    const list=$('ivSummaryList');list.replaceChildren();
    items.forEach((it,i)=>{
      const details=document.createElement('details'),summary=document.createElement('summary'),p=document.createElement('p'),small=document.createElement('small');
      summary.textContent=(i+1)+'. '+it[1];p.textContent=answers[i].trim()||'Belum dijawab.';
      small.textContent=answers[i].trim()?'Checklist mandiri: '+Object.values(checks[i]).filter(Boolean).length+' dari 3 · '+words(answers[i])+' kata':'Belum ditinjau';
      details.append(summary,p,small);list.append(details);
    });
    $('ivSummaryTitle').focus({preventScroll:true});
  }
  studio.addEventListener('change',sidebar);
  studio.addEventListener('submit',e=>{
    e.preventDefault();sidebar();idx=0;
    const lv=levels[level.value],pick=bank[role.value]||bank.general;
    items=type()==='hr'?[...hrStart,lv,...hrEnd]:[...pick,lv,['Komunikasi rekomendasi','Bagaimana Anda menjelaskan hasil analisis atau rekomendasi kepada pihak yang tidak memiliki latar belakang teknis di bidang Anda?','Jelaskan inti masalah, bukti, risiko, dan tindakan berikutnya.']];
    answers=items.map(()=>'');checks=items.map(()=>({relevant:false,example:false,clear:false}));reviewed=items.map(()=>false);
    panel('practice');showQuestion();
  });
  answer.addEventListener('input',()=>{updateCount();if(!answer.value.trim())checks[idx]={relevant:false,example:false,clear:false};if(reviewed[idx])updateFeedback()});
  $('ivReview').addEventListener('click',()=>{saveAnswer();reviewed[idx]=true;$('ivFeedback').hidden=false;updateFeedback()});
  $('ivChecks').addEventListener('change',e=>{if(e.target.matches('input[data-check]')&&answer.value.trim())checks[idx][e.target.dataset.check]=e.target.checked});
  $('ivPrev').addEventListener('click',()=>{if(idx>0){saveAnswer();idx--;showQuestion()}});
  $('ivNext').addEventListener('click',()=>{saveAnswer();if(idx<items.length-1){idx++;showQuestion()}else showSummary()});
  $('ivFinish').addEventListener('click',showSummary);
  $('ivRestart').addEventListener('click',()=>{items=[];answers=[];checks=[];reviewed=[];idx=0;answer.value='';panel('setup');sidebar();role.focus()});
  sidebar();panel('setup');
})();
