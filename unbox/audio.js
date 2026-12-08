/* ===================== 奶蛙拆卡直播间 · 声音 =====================
   合成音效 + 奶蛙语音（vox.js 里的 mp3：笑声、「安迪」） */
const pick=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>v<a?a:v>b?b:v;
/* ---------- 声音：合成音效 + 奶蛙语音（vox.js 里的 mp3） ---------- */
const AU={ctx:null,bufs:{},mute:false,
 unlock(){if(this.ctx){if(this.ctx.state==="suspended")this.ctx.resume();return}try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=.8;this.master.connect(this.ctx.destination);this.loadVox()}catch(e){}},
 loadVox(){const V=window.__PV||{};for(const k in V){try{const b=Uint8Array.from(atob(V[k]),c=>c.charCodeAt(0)).buffer;this.ctx.decodeAudioData(b,d=>{this.bufs[k]=d},()=>{})}catch(e){}}},
 ok(){return this.ctx&&!this.mute},
 tone(f,d,type="square",v=.15,t0=0,slide=0){if(!this.ok())return;const c=this.ctx,t=c.currentTime+t0,o=c.createOscillator(),gn=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn);gn.connect(this.master);o.start(t);o.stop(t+d+.02)},
 noise(d,v=.2,t0=0,f=2000,q=1,type="bandpass",f2){if(!this.ok())return;const c=this.ctx,t=c.currentTime+t0,n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q;const gn=c.createGain();gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(gn);gn.connect(this.master);s.start(t)},
 clip(k,v=1,rate=1,t0=0){if(!this.ok())return;let b=this.bufs[k];if(!b){const alt=Object.keys(this.bufs).filter(x=>x.startsWith(k));if(alt.length)b=this.bufs[pick(alt)]}if(!b)return;const c=this.ctx,s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const gn=c.createGain();gn.gain.value=v;s.connect(gn);gn.connect(this.master);s.start(c.currentTime+t0)},
};
const SFX={
 ui(){AU.tone(880,.05,"square",.06)},
 tick(){AU.tone(1400,.03,"square",.04)},
 door(){AU.tone(1318,.12,"triangle",.12);AU.tone(1046,.22,"triangle",.12,.1)},
 tear(k){AU.noise(.06,.08+k*.08,0,1800+k*3000,3)},
 rip(){AU.noise(.35,.35,0,800,1,"bandpass",5000);AU.tone(200,.2,"sawtooth",.05,0,.4)},
 flip(){AU.noise(.05,.15,0,3000,2);AU.tone(660,.05,"square",.05)},
 slide(){AU.noise(.18,.12,0,1200,1,"bandpass",400)},
 reveal(t){const R={R:[523],UR:[523,659],SR:[523,659,784],SSR:[523,659,784,1046],FSR:[659,784,988,1318],FSSR:[784,988,1175,1568,2093]}[t]||[523];R.forEach((f,i)=>AU.tone(f,.25+i*.05,"square",.08,i*.07));if(t==="SSR"||t==="FSR"||t==="FSSR"){AU.noise(.8,.2,.1,6000,.5,"highpass");AU.tone(130,.5,"sawtooth",.1,.0,2)}},
 coin(){AU.tone(1568,.06,"square",.08);AU.tone(2093,.12,"square",.08,.05)},
 kaching(){[1046,1318,1568,2093].forEach((f,i)=>AU.tone(f,.1,"square",.07,i*.05))},
 cheer(){AU.noise(1.2,.25,0,1500,.6);AU.clip("laugh",.8,1.05,.05)},
 boo(){AU.tone(220,.3,"sawtooth",.08,0,.6);AU.tone(180,.4,"sawtooth",.08,.2,.6)},
 gift(){[784,988,1175].forEach((f,i)=>AU.tone(f,.12,"triangle",.1,i*.06))},
 levelup(){[523,659,784,1046,1318].forEach((f,i)=>AU.tone(f,.18,"square",.08,i*.08))},
 pop(){AU.tone(900,.05,"square",.06,0,1.6)},
};
