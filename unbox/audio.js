/* ===================== 奶蛙卡牌铺：TCG · 声音 =====================
   合成音效 + 奶蛙语音（vox.js 里的 mp3：笑声、「安迪」） */
const pick=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>v<a?a:v>b?b:v;
/* ---------- 声音：合成音效 + 奶蛙语音（vox.js 里的 mp3） ---------- */
const AU={ctx:null,bufs:{},mute:(()=>{try{return!!localStorage.getItem("nwunbox-mute")}catch(e){return false}})(),
 unlock(){if(this.ctx){if(this.ctx.state==="suspended")this.ctx.resume();return}try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=.8;this.master.connect(this.ctx.destination);this.sfx=this.ctx.createGain();this.sfx.gain.value=this.sfxVol;this.sfx.connect(this.master);this.loadVox()}catch(e){}},
 loadVox(){const V=window.__PV||{};for(const k in V){try{const b=Uint8Array.from(atob(V[k]),c=>c.charCodeAt(0)).buffer;this.ctx.decodeAudioData(b,d=>{this.bufs[k]=d},()=>{})}catch(e){}}},
 ok(){return this.ctx&&!this.mute},
 tone(f,d,type="square",v=.15,t0=0,slide=0){if(!this.ok())return;const c=this.ctx,t=c.currentTime+t0,o=c.createOscillator(),gn=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn);gn.connect(this.sfx);o.start(t);o.stop(t+d+.02)},
 noise(d,v=.2,t0=0,f=2000,q=1,type="bandpass",f2){if(!this.ok())return;const c=this.ctx,t=c.currentTime+t0,n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q;const gn=c.createGain();gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(gn);gn.connect(this.sfx);s.start(t)},
 /* ---------- 背景音乐：合成的 lo-fi 小店循环（84 BPM） ---------- */
 bgOn:false,bgMode:"shop",
 /* 音量：音乐、音效分开（设置里调，存在本机） */
 ...(()=>{let v={m:.42,s:.85};try{Object.assign(v,JSON.parse(localStorage.getItem("nwunbox-vol")||"{}"))}catch(e){}return{bgVol:v.m,sfxVol:v.s}})(),
 setVol(m,s){if(m!=null)this.bgVol=m;if(s!=null)this.sfxVol=s;try{localStorage.setItem("nwunbox-vol",JSON.stringify({m:this.bgVol,s:this.sfxVol}))}catch(e){}if(this.ctx){if(this.bg)this.bg.gain.setTargetAtTime(this.mute?0:this.bgVol,this.ctx.currentTime,.1);if(this.sfx)this.sfx.gain.setTargetAtTime(this.sfxVol,this.ctx.currentTime,.05)}},
 /* 切换曲子：shop 小店 lo-fi / duel 对战 */
 bgmMode(m){if(this.bgMode===m)return;this.bgMode=m;this.bgStep=0;if(this.bg&&this.ctx){const g=this.bg.gain,c=this.ctx;g.cancelScheduledValues(c.currentTime);g.setTargetAtTime(.02,c.currentTime,.08);g.setTargetAtTime(this.mute?0:this.bgVol,c.currentTime+.5,.3)}},
 bgmStart(){if(!this.ctx||this.bgOn)return;this.bgOn=true;const c=this.ctx;if(!this.bg){this.bg=c.createGain();this.bg.gain.value=0;const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=3200;this.bg.connect(lp);lp.connect(this.master)}
  this.bg.gain.cancelScheduledValues(c.currentTime);this.bg.gain.setTargetAtTime(this.mute?0:this.bgVol,c.currentTime,.8);
  const spb=60/84/2;this.bgT=Math.max(this.bgT||0,c.currentTime+.1);this.bgStep=this.bgStep||0;
  const CH=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59],[46,50,53,57],[45,48,52,55],[43,47,50,53],[48,52,55,60]],BS=[41,40,38,36,34,33,31,36],PEN=[72,74,76,79,81,84];
  const nf=m=>440*Math.pow(2,(m-69)/12);
  const ep=(m,t,d,v)=>{const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain();o.type="sine";o2.type="triangle";o.frequency.value=nf(m);o2.frequency.value=nf(m)*2.001;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(v*.35,t+.4);g.gain.exponentialRampToValueAtTime(.0008,t+d);const g2=c.createGain();g2.gain.value=.18;o.connect(g);o2.connect(g2);g2.connect(g);g.connect(this.bg);o.start(t);o2.start(t);o.stop(t+d+.05);o2.stop(t+d+.05)};
  const kick=t=>{const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);g.connect(this.bg);o.start(t);o.stop(t+.3)};
  const hat=(t,v)=>{const n=c.sampleRate*.05|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type="highpass";f.frequency.value=7000;g.gain.value=v;s.connect(f);f.connect(g);g.connect(this.bg);s.start(t)};
  const snare=(t,v)=>{const n=c.sampleRate*.16|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type="bandpass";f.frequency.value=1800;f.Q.value=.7;g.gain.value=v;s.connect(f);f.connect(g);g.connect(this.bg);s.start(t)};
  const bass=(m,t,d,v)=>{const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type="sawtooth";o.frequency.value=nf(m);f.type="lowpass";f.frequency.value=420;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(f);f.connect(g);g.connect(this.bg);o.start(t);o.stop(t+d+.02)};
  /* 对战曲：126 BPM，A 小调（Am F G E），低音八分音符推着走 */
  const DCH=[[57,60,64],[53,57,60],[55,59,62],[52,56,59]],DB=[45,41,43,40],DLEAD=[69,72,76,74,72,71,69,76];
  const tick=()=>{if(!this.bgOn)return;while(this.bgT<c.currentTime+.3){
    if(this.bgMode==="duel"){const sp=60/126/2,st=this.bgStep,t=this.bgT,bar=(st>>3)%4,b=st%8;
     bass(DB[bar],t,sp*.9,.16);if(b%2===0)kick(t);hat(t,b%2?.03:.05);if(b===2||b===6)snare(t,.22);
     if(b===0||b===3)DCH[bar].forEach((m,k)=>ep(m,t+k*.006,sp*(b?1.4:2.2),.035));
     if((st>>5)%2===1&&b%2===0)ep(DLEAD[(st>>1)%8]+(bar===3?-1:0),t,sp*1.6,.03);
     this.bgStep++;this.bgT+=sp;continue}
    const st=this.bgStep,t=this.bgT,bar=(st>>3)%8,b=st%8,sw=b%2?spb*.16:0;
    if(b===0)CH[bar].forEach((m,k)=>ep(m,t+k*.012,spb*7,.05));
    if(b===5)CH[bar].slice(1).forEach((m,k)=>ep(m+12,t+sw,spb*2.5,.022));
    if(b===0||b===5){const o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.value=nf(BS[bar]);g.gain.setValueAtTime(.0001,t+sw);g.gain.linearRampToValueAtTime(.2,t+sw+.03);g.gain.exponentialRampToValueAtTime(.001,t+sw+spb*(b?3:4.5));o.connect(g);g.connect(this.bg);o.start(t+sw);o.stop(t+sw+spb*5)}
    if(b===0||b===4&&Math.random()<.5)kick(t);hat(t+sw,b%2?.05:.025);if(b===2||b===6)hat(t,.06);
    if(st%32>=16&&Math.random()<.28)ep(pick(PEN),t+sw,spb*3,.03);
    this.bgStep++;this.bgT+=spb}this.bgTimer=setTimeout(tick,90)};tick()},
 bgmStop(){this.bgOn=false;clearTimeout(this.bgTimer);if(this.bg)this.bg.gain.setTargetAtTime(0,this.ctx.currentTime,.3)},
 duck(sec=2){if(!this.bg)return;const c=this.ctx,g=this.bg.gain;g.cancelScheduledValues(c.currentTime);g.setTargetAtTime(.04,c.currentTime,.05);g.setTargetAtTime(this.mute?0:this.bgVol,c.currentTime+sec,.6)},
 setMute(m){this.mute=m;try{localStorage.setItem("nwunbox-mute",m?"1":"")}catch(e){}if(this.bg)this.bg.gain.setTargetAtTime(m?0:this.bgVol,this.ctx.currentTime,.1)},
 clip(k,v=1,rate=1,t0=0){if(!this.ok())return;let b=this.bufs[k];if(!b){const alt=Object.keys(this.bufs).filter(x=>x.startsWith(k));if(alt.length)b=this.bufs[pick(alt)]}if(!b)return;const c=this.ctx,s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const gn=c.createGain();gn.gain.value=v;s.connect(gn);gn.connect(this.sfx||this.master);s.start(c.currentTime+t0)},
};
const SFX={omen(rk){AU.tone(110,.9,"sine",.18,0,2);AU.tone(165,.9,"sine",.1,.05,2);if(rk>=4)AU.noise(1,.08,0,800,.8,"lowpass")},
 rub(p){AU.noise(.07,.07+p/1000,0,1800+p*30,1.5)},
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
