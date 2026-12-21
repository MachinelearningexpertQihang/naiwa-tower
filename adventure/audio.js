/* 奶蛙冒险队 · 声音
   1. 真实音效：奶蛙之塔用的 Kenney CC0 采样（sfx/k_*.mp3），同类有几个变体轮着放、音高微微浮动，连打不像复读机
   2. 奶蛙自己的声音：笑声、嘎嘎、安迪（sfx/*.mp3）
   3. 背景音乐：用乐器采样（sfx/ins/*，马林巴、拨弦、贝斯、太鼓、木鱼、长笛、圆号）现场编排，首领战换成紧张版
   同一个声音 35 毫秒内最多叠两层，群体攻击不爆音。 */
"use strict";
try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
const AU={ctx:null,master:null,sfx:null,mus:null,buf:{},gate:{},on:true,bad:0,sus:0,
 build(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;const c=new C;this.ctx=c;const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(c.destination);
  this.master=c.createGain();this.master.connect(comp);this.sfx=c.createGain();this.sfx.gain.value=.9;this.sfx.connect(this.master);this.mus=c.createGain();this.mus.gain.value=.38;this.mus.connect(this.master);
  c.onstatechange=()=>{if(this.ctx===c&&c.state!=="running"&&!document.hidden&&!this.sus)this.bad=1};
  this.buf={};const W=window.__AV_SX||{};for(const k in W){try{const bin=atob(W[k]);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);c.decodeAudioData(a.buffer,b=>{this.buf[k]=b},()=>{})}catch(e){}}
  try{c.resume().catch(()=>{})}catch(e){}if(typeof BGM!=="undefined"&&BGM.on){BGM.on=false;BGM.start()}return c},
 /* 每次点屏幕都调：没建就建，停了就 resume，resume 不动就重建（数字门的做法） */
 init(){if(!this.ctx){try{this.build()}catch(e){}return this.ctx}if(document.hidden)return this.ctx;
  if(this.bad){this.bad=0;const o=this.ctx;this.ctx=null;try{o.close().catch(()=>{})}catch(e){}try{this.build()}catch(e){}return this.ctx}
  if(this.ctx.state!=="running"){this.ctx.resume().catch(()=>{});clearTimeout(this._chk);this._chk=setTimeout(()=>{if(this.ctx&&this.ctx.state!=="running"&&!document.hidden)this.bad=1},400)}return this.ctx},
 load(){},preload(){},
 play(name,v=1,rate=1,pan=0,dest,at=0){const c=this.ctx;if(!c||!this.on)return;const b=this.buf[name];if(!b)return;
  const now=c.currentTime,g=this.gate[name]||(this.gate[name]=[]);while(g.length&&now-g[0]>.035)g.shift();if(g.length>=2&&!at)return;g.push(now);
  const s=c.createBufferSource(),gn=c.createGain();s.buffer=b;s.playbackRate.value=rate;gn.gain.value=v;let node=gn;
  if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));gn.connect(p);node=p}
  s.connect(gn);node.connect(dest||this.sfx);s.start(now+at)},
 /* 变体：punch → k_punch0..4 随机一个 */
 VAR:{punch:5,punchH:5,thud:5,body:3,slash:3,schwing:3,whoosh:4,clank:3,glass:3,rock:3,boomx:3,sub:2,firew:2,flip:3,place:3,coins:2,knock:3,tick:3},
 k(name,v=1,rate=1,pan=0){const n=this.VAR[name];const f="k_"+(n?name+Math.floor(Math.random()*n):name);this.play(f,v,rate*(0.94+Math.random()*.12),pan)},
 /* 合成：弹弓皮筋的「嘣」、拉皮筋的吱吱声 */
 twang(p){const c=this.ctx;if(!c||!this.on)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type="triangle";o.frequency.setValueAtTime(180+p*260,t);o.frequency.exponentialRampToValueAtTime(60,t+.22);
  g.gain.setValueAtTime(.22,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);g.connect(this.sfx);o.start(t);o.stop(t+.27)},
 creak(p){const c=this.ctx;if(!c||!this.on)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type="sawtooth";o.frequency.value=90+p*220;f.type="bandpass";f.frequency.value=900+p*1200;f.Q.value=6;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.05,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+.06);o.connect(f);f.connect(g);g.connect(this.sfx);o.start(t);o.stop(t+.08)},
 pop(f=520){const c=this.ctx;if(!c||!this.on)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.4,t+.07);
  g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g);g.connect(this.sfx);o.start(t);o.stop(t+.14)},
 /* 乐器：只采了每隔 4 个半音的音，中间的音用变速补 */
 INS:{marimba:[48,96],pizzicato_strings:[40,88],acoustic_bass:[28,60],taiko_drum:[36,60],woodblock:[60,84],flute:[55,95],french_horn:[40,80],celesta:[60,100]},
 STEP:{taiko_drum:12,woodblock:12},
 note(ins,midi,at,v=.5,dest){const r=this.INS[ins];if(!r)return;const st=this.STEP[ins]||4;let n=Math.round((midi-r[0])/st)*st+r[0];n=Math.max(r[0],Math.min(r[1],n));
  this.play("ins/"+ins+"_"+n,v,Math.pow(2,(midi-n)/12),0,dest||this.mus,at)},
};

/* 背景音乐：A 小调的冒险小调（Am - F - C - G），首领战加太鼓和圆号、提速 */
const BGM={on:false,boss:false,step:0,t:0,timer:0,
 MEL:[[69,0],[72,2],[76,4],[74,6],[72,8],[71,10],[69,12],[64,14],[65,16],[69,18],[72,20],[74,22],[72,24],[69,26],[67,28],[64,30],
      [69,32],[72,34],[76,36],[79,38],[77,40],[76,42],[74,44],[72,46],[71,48],[72,50],[74,52],[76,54],[74,56],[71,58],[67,60],[69,62]],
 CH:[[45,57,60,64],[41,53,57,60],[48,55,60,64],[43,55,59,62]],
 start(){if(!AU.ctx||this.on)return;this.on=true;this.t=AU.ctx.currentTime+.15;this.step=0;this.gen=(this.gen||0)+1;clearTimeout(this.timer);this.tick(this.gen)},
 stop(){this.on=false;clearTimeout(this.timer)},
 tick(gen){if(!this.on||gen!==this.gen||!AU.ctx)return;const c=AU.ctx;if(this.t<c.currentTime-1)this.t=c.currentTime+.05;const bpm=this.boss?128:108,sp=60/bpm/4;while(this.t<c.currentTime+.35){this.play(this.step,this.t-c.currentTime);this.t+=sp;this.step=(this.step+1)%128}this.timer=setTimeout(()=>this.tick(gen),90)},
 play(s,at){const bar=Math.floor(s/16)%4,ch=this.CH[bar],b=s%16,boss=this.boss;
  if(b===0||b===10)AU.note("acoustic_bass",ch[0]-12+12,at,.55);if(b===6&&!boss)AU.note("acoustic_bass",ch[0]+7,at,.35);
  if(b%2===0)AU.note("woodblock",b%4===0?72:84,at,b%4===0?.14:.08);
  if(b===0||(boss&&b===8))AU.note("taiko_drum",boss?36:48,at,boss?.7:.35);if(boss&&(b===12||b===14))AU.note("taiko_drum",48,at,.45);
  if(b%4===2)AU.note("pizzicato_strings",ch[1+(b>>2)%3]+12,at,.22);
  if(b%2===1&&!boss)AU.note("marimba",ch[1+((b>>1)%3)]+12,at,.16);
  if(s%4===0&&(s>=64||boss)){const m=this.MEL[(s%64)/2];if(m)AU.note(boss?"french_horn":"flute",m[0]+(boss?-12:0),at,boss?.3:.24)}
  if(boss&&b===0)AU.note("french_horn",ch[0]+12,at,.3)}};

["pointerdown","touchend","click"].forEach(ev=>addEventListener(ev,()=>AU.init(),true));
document.addEventListener("visibilitychange",()=>{const c=AU.ctx;if(!c)return;if(document.hidden){AU.sus=1;AU.hid=Date.now();try{c.suspend().catch(()=>{})}catch(e){}}else{if(Date.now()-(AU.hid||0)>800)AU.bad=1;try{c.resume().then(()=>{AU.sus=0}).catch(()=>{})}catch(e){}AU.sus=0;AU.init()}});
addEventListener("pageshow",e=>{if(e.persisted&&AU.ctx)AU.bad=1});
