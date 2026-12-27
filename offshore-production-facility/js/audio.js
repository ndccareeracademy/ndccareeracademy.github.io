// Narasi (MP3) + suara lingkungan sintetis (WebAudio). Lingkungan otomatis mengecil saat Alex berbicara.
// suara cadangan browser: hanya suara Indonesia, laki-laki bila ada. Tanpa suara Indonesia, hanya teks yang ditampilkan
export function idVoice(){const L=(window.speechSynthesis?.getVoices()||[]).filter(q=>/^(id|in)([-_]|$)/i.test(q.lang));return L.find(q=>/ardi|andika|male|pria|laki/i.test(q.name)&&!/female|wanita|perempuan/i.test(q.name))||L[0]||null}
export class Sound{
  constructor(){this.el=new Audio();this.el.preload='auto';this.vol={voice:1,amb:.7};this.mute=false;this.ctx=null;this.src={};this.level=0;this.talking=false;this.rate=1}
  start(){ // dipanggil dari klik pengguna
    if(this.ctx){this.ctx.resume();return}
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.ctx=new A();c.resume();
    this.master=c.createGain();this.master.connect(c.destination);this.amb=c.createGain();this.duck=c.createGain();this.amb.connect(this.duck).connect(this.master);
    this.voice=c.createGain();this.an=c.createAnalyser();this.an.fftSize=512;this.buf=new Uint8Array(512);this.fq=new Uint8Array(this.an.frequencyBinCount);try{c.createMediaElementSource(this.el).connect(this.an);this.an.connect(this.voice).connect(this.master)}catch(e){this.an=null}
    const n=c.sampleRate*4;const mk=f=>{const b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);f(d);for(let i=0;i<4000;i++){const k=i/4000;d[i]=d[i]*k+d[n-4000+i]*(1-k)}return b};
    this.white=mk(d=>{for(let i=0;i<n;i++)d[i]=Math.random()*2-1});this.brown=mk(d=>{let l=0;for(let i=0;i<n;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*3.5}});
    this.build();this.apply();
  }
  noise(b,type,f,q=.7,g=1){const c=this.ctx,s=c.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=b.duration-.1;const l=c.createBiquadFilter();l.type=type;l.frequency.value=f;l.Q.value=q;const a=c.createGain();a.gain.value=g;s.connect(l).connect(a);s.start(0,Math.random()*3);return a}
  osc(t,f,g,lp){const c=this.ctx,o=c.createOscillator();o.type=t;o.frequency.value=f;const a=c.createGain();a.gain.value=g;let k=o;if(lp){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=lp;o.connect(l);k=l}k.connect(a);o.start();return a}
  lfo(param,f,d){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.value=d;o.connect(g).connect(param);o.start()}
  src_(name,...nodes){const c=this.ctx,g=c.createGain();g.gain.value=0;const p=c.createStereoPanner?c.createStereoPanner():null;for(const n of nodes)n.connect(g);p?g.connect(p).connect(this.amb):g.connect(this.amb);this.src[name]={g,p}}
  build(){const W=this.white,B=this.brown;
    this.src_('pump',this.osc('sawtooth',49,.16,260),this.osc('triangle',98,.11),this.osc('sine',294,.02),this.noise(W,'bandpass',1100,1.2,.05));
    this.src_('compressor',this.osc('sawtooth',74,.13,420),this.osc('triangle',222,.05),this.osc('sine',890,.012),this.noise(W,'bandpass',2300,.8,.05));
    const st=this.noise(W,'highpass',3600,.5,.16);this.lfo(st.gain,.23,.05);this.src_('steam',st);
    const w1=this.noise(W,'bandpass',820,.7,.2),w2=this.noise(W,'bandpass',2600,.9,.11);this.lfo(w1.gain,.9,.06);this.lfo(w2.gain,1.7,.04);this.src_('water',w1,w2);
    const f=this.noise(B,'lowpass',520,.6,.75);this.lfo(f.gain,8.5,.22);this.src_('fan',f,this.osc('triangle',62,.08));
    const v=this.osc('sawtooth',37,.34,170);this.lfo(v.gain,11,.07);this.src_('truck',v,this.noise(B,'lowpass',420,.7,.4));
    // turbin gas: dengung rendah, desis udara, dan siulan tipis di dalam enclosure
    const tr=this.noise(B,'lowpass',300,.6,.7);this.lfo(tr.gain,.43,.08);this.src_('gt',tr,this.osc('triangle',75,.09),this.osc('sine',150,.05),this.osc('sine',1180,.006),this.noise(W,'bandpass',1500,.5,.035));
    this.src_('st',this.osc('triangle',50,.12),this.osc('sine',100,.07),this.osc('sine',760,.007),this.noise(B,'lowpass',380,.6,.34));
    // kipas ACC: denyut sudu besar yang pelan
    const af=this.noise(B,'lowpass',420,.5,.85);this.lfo(af.gain,3.1,.26);const ag=this.noise(W,'bandpass',760,.5,.05);this.lfo(ag.gain,3.1,.03);this.src_('acc',af,ag,this.osc('triangle',41,.07));
    // hujan dan daun di lereng
    const r1=this.noise(W,'highpass',2100,.4,.11),r2=this.noise(W,'bandpass',900,.4,.10);this.lfo(r1.gain,.21,.025);this.src_('rain',r1,r2,this.noise(B,'lowpass',500,.5,.16));
    const l1=this.noise(W,'bandpass',3400,.6,.035);this.lfo(l1.gain,.13,.024);const l2=this.noise(W,'bandpass',1900,.7,.022);this.lfo(l2.gain,.29,.013);this.src_('leaf',l1,l2);
    this.src_('hum',this.osc('sine',100,.09),this.osc('sine',200,.05),this.osc('triangle',300,.012));
    this.src_('shop',this.noise(W,'bandpass',420,.5,.06),this.osc('sine',100,.02));
    this.src_('gen',this.osc('sawtooth',50,.14,300),this.osc('triangle',150,.05),this.noise(W,'bandpass',2900,.7,.05));
    this.src_('control',this.osc('sine',100,.035),this.osc('sine',200,.014),this.noise(W,'lowpass',420,.4,.045));
    this.src_('lab',this.noise(W,'bandpass',330,.5,.10),this.osc('sine',120,.018));
    const se1=this.noise(B,'lowpass',620,.5,.5),se2=this.noise(W,'bandpass',1500,.4,.05);this.lfo(se1.gain,.12,.22);this.lfo(se2.gain,.17,.035);this.src_('sea',se1,se2);
    const hc=this.noise(B,'lowpass',260,.8,.7);this.lfo(hc.gain,11.5,.55);this.src_('heli',hc,this.osc('sawtooth',92,.05,300),this.noise(W,'bandpass',2600,.8,.035));
    this.src_('boat',this.osc('sawtooth',43,.17,190),this.osc('triangle',86,.08),this.noise(B,'lowpass',800,.5,.35));
    const ub=this.noise(B,'lowpass',210,.7,.7);this.lfo(ub.gain,.09,.2);this.src_('under',ub,this.osc('sine',62,.025));
    const wi=this.noise(B,'bandpass',300,.5,.42);this.lfo(wi.gain,.11,.17);this.src_('wind',wi);this.src_('plant',this.noise(B,'lowpass',150,.5,.5),this.osc('sine',55,.03));
  }
  apply(){if(!this.ctx){this.el.volume=this.mute?0:this.vol.voice;return}const t=this.ctx.currentTime;this.master.gain.setTargetAtTime(this.mute?0:1,t,.05);this.voice?.gain.setTargetAtTime(this.vol.voice*1.25,t,.05);this.amb.gain.setTargetAtTime(this.vol.amb,t,.1);if(!this.an)this.el.volume=this.mute?0:this.vol.voice}
  // targets: {nama:[gain,pan]}
  mix(T){if(!this.ctx)return;const t=this.ctx.currentTime;for(const k in this.src){const v=T[k]||[0,0];this.src[k].g.gain.setTargetAtTime(v[0],t,.25);if(this.src[k].p)this.src[k].p.pan.setTargetAtTime(Math.max(-.8,Math.min(.8,v[1])),t,.2)}this.duck.gain.setTargetAtTime(this.talking?.24:1,t,this.talking?.18:.7)}
  hit(freq,dur,g,type='sine',pan=0){if(!this.ctx||this.mute)return;const c=this.ctx,t=c.currentTime,o=c.createOscillator(),a=c.createGain();o.type=type;o.frequency.value=freq;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(a).connect(this.amb);o.start(t);o.stop(t+dur+.02)}
  step(surf,run){if(!this.ctx||this.mute)return;const c=this.ctx,t=c.currentTime,s=c.createBufferSource();s.buffer=this.white;const l=c.createBiquadFilter();const P={beton:['lowpass',900,.16,.09],aspal:['lowpass',760,.14,.09],kerikil:['bandpass',2300,.2,.13],logam:['bandpass',1500,.12,.1],lantai:['lowpass',1250,.11,.07]}[surf]||['lowpass',900,.15,.09];l.type=P[0];l.frequency.value=P[1]*(.85+Math.random()*.3);const a=c.createGain();a.gain.setValueAtTime(P[2]*(run?1.3:1),t);a.gain.exponentialRampToValueAtTime(.0008,t+P[3]);s.connect(l).connect(a).connect(this.duck);s.start(t,Math.random()*3,P[3]+.02);const o=c.createOscillator(),b=c.createGain();o.frequency.setValueAtTime(95,t);o.frequency.exponentialRampToValueAtTime(50,t+.07);b.gain.setValueAtTime(.13,t);b.gain.exponentialRampToValueAtTime(.001,t+.08);o.connect(b).connect(this.duck);o.start(t);o.stop(t+.09);if(surf==='logam')this.hit(410+Math.random()*90,.22,.025,'triangle')}
  // Audio aktivitas lokal: langkah lembut dan radio statis, bukan percakapan manusia.
  workerCue(type,g=.15,pan=0,delay=0){const c=this.ctx;if(!c||this.mute||this.vol.amb<=0||c.state==='closed')return;const t=c.currentTime+delay,radio=type==='radio',dur=radio?.42:.14,n=c.createBufferSource();n.buffer=this.white;
    const f=c.createBiquadFilter();f.type=radio?'bandpass':'lowpass';f.frequency.value=radio?1700:680;f.Q.value=radio?1.7:.65;const a=c.createGain();a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g*(radio?.3:.5),t+.015);a.gain.exponentialRampToValueAtTime(.0001,t+dur);n.connect(f).connect(a);const p=c.createStereoPanner?.();if(p){p.pan.value=pan;a.connect(p).connect(this.amb)}else a.connect(this.amb);n.start(t,.1,dur+.01);
    if(radio){const o=c.createOscillator(),b=c.createGain();o.type='sine';o.frequency.value=1240;b.gain.setValueAtTime(.0001,t);b.gain.linearRampToValueAtTime(g*.1,t+.015);b.gain.exponentialRampToValueAtTime(.0001,t+.075);o.connect(b).connect(this.amb);o.start(t);o.stop(t+.09)}
  }
  bird(){const f=2300+Math.random()*1500;for(let i=0;i<3;i++)setTimeout(()=>this.hit(f*(1+.12*(i%2)),.09,.018),i*110)}
  // ---- narasi
  say(key,text,done){this.stop();this.done=done;this.key=key;this.text=text;this.paused=false;this.talking=true;const tok=this.tok=(this.tok||0)+1;const fin=()=>{if(tok===this.tok&&this.talking){this.talking=false;const d=this.done;this.done=null;d&&d()}};this.fin=fin;
    this.el.onended=fin;this.el.onerror=()=>this.fallback(tok);this.el.src='audio/'+key+'.mp3';this.el.playbackRate=this.el.defaultPlaybackRate=this.rate;const p=this.el.play();p&&p.catch(e=>{if(tok===this.tok&&e.name!=='AbortError')this.fallback(tok)})}
  // cadangan: suara browser bila berkas gagal dimuat, lalu penghitung waktu bila tidak ada suara Indonesia
  fallback(tok){if(tok!==this.tok||this.fb)return;this.silent=true;let left=(this.text.length*68+900)/this.rate;const y=window.speechSynthesis,v=idVoice();this.onfb?.(!!v);if(v&&!this.mute&&this.vol.voice>0){const u=new SpeechSynthesisUtterance(this.text);u.voice=v;u.lang=v.lang;u.rate=.96*this.rate;u.volume=Math.min(1,this.vol.voice);u.onend=()=>{if(this.fb&&tok===this.tok)left=0};y.cancel();y.speak(u);left*=1.6;this.tts=true}this.fb=setInterval(()=>{if(this.paused)return;left-=200;if(left<=0){clearInterval(this.fb);this.fb=0;this.fin()}},200)}
  setRate(r){this.rate=r;this.el.playbackRate=this.el.defaultPlaybackRate=r}
  stop(){if(this.tts){speechSynthesis.cancel();this.tts=false}this.tok=(this.tok||0)+1;clearInterval(this.fb);this.fb=0;this.el.pause();this.talking=false;this.paused=false;this.done=null}
  pause(){if(!this.talking||this.paused)return;this.paused=true;this.tts&&speechSynthesis.pause();this.el.pause()}
  resume(){if(!this.paused)return;this.paused=false;this.tts&&speechSynthesis.resume();if(!this.fb)this.el.play().catch(()=>{})}
  // langkah kaki: hentakan rendah dan gesek singkat, berbeda untuk baja, kisi, lantai, dan batu
  step(k){if(!this.ctx||this.mute||!this.white)return;const c=this.ctx,t=c.currentTime,P={baja:[150,2100,.10,.05,.13],kisi:[260,3800,.07,.09,.17],lantai:[95,900,.08,.03,.08],batu:[80,1500,.05,.08,.09]}[k]||[150,2000,.1,.05,.12];const v=(.85+Math.random()*.3)*.55,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(P[0]*(1+Math.random()*.12),t);o.frequency.exponentialRampToValueAtTime(P[0]*.5,t+.09);g.gain.setValueAtTime(P[2]*v,t);g.gain.exponentialRampToValueAtTime(.0005,t+P[4]);o.connect(g).connect(this.amb);o.start(t);o.stop(t+P[4]+.02);const s=c.createBufferSource();s.buffer=this.white;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=P[1]*(1+Math.random()*.2);f.Q.value=k==='kisi'?3.2:.9;const h=c.createGain();h.gain.setValueAtTime(P[3]*v,t);h.gain.exponentialRampToValueAtTime(.0004,t+P[4]*.8);s.connect(f).connect(h).connect(this.amb);s.start(t,Math.random()*3,P[4])}
  // bentuk mulut sederhana dari spektrum suara: [melebar (i, e), membulat (o, u)]
  shape(){if(!this.talking||this.paused||!this.an||this.fb)return[0,0];this.an.getByteFrequencyData(this.fq);const hz=this.ctx.sampleRate/512,E=(a,b)=>{let s=0,n=0;for(let i=Math.floor(a/hz);i<b/hz;i++){s+=this.fq[i];n++}return s/Math.max(1,n)};const lo=E(250,900),hi=E(1700,3000),k=(hi-lo*.62)/60;return[Math.max(0,Math.min(1,k)),Math.max(0,Math.min(1,-k))]}
  amp(){if(!this.talking||this.paused||(this.fb&&!this.tts))return this.level*=.7;if(!this.an||this.fb)return this.level=.35+.35*Math.abs(Math.sin(performance.now()*.011)*Math.sin(performance.now()*.0043));this.an.getByteTimeDomainData(this.buf);let s=0;for(let i=0;i<512;i+=2){const v=(this.buf[i]-128)/128;s+=v*v}const r=Math.min(1,Math.sqrt(s/256)*4.6);return this.level+=(r-this.level)*(r>this.level?.55:.3)}
}
