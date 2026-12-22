/* 奶蛙冒险队 · 声音
   1. 真实音效：奶蛙之塔用的 Kenney CC0 采样（sfx/k_*.mp3），同类有几个变体轮着放、音高微微浮动，连打不像复读机
   2. 奶蛙自己的声音：笑声、嘎嘎、安迪（sfx/*.mp3）
   3. 背景音乐：用乐器采样（sfx/ins/*，马林巴、拨弦、贝斯、太鼓、木鱼、长笛、圆号）现场编排，首领战换成紧张版
   同一个声音 35 毫秒内最多叠两层，群体攻击不爆音。 */
"use strict";
try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
const AU={ctx:null,master:null,sfx:null,mus:null,buf:{},gate:{},on:true,bad:0,sus:0,vS:.9,vM:.38,
 vol(s,m){this.vS=s;this.vM=m;if(this.ctx){this.sfx.gain.value=s;this.mus.gain.value=m}},
 build(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;const c=new C;this.ctx=c;const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(c.destination);
  this.master=c.createGain();this.master.connect(comp);this.sfx=c.createGain();this.sfx.gain.value=this.vS;this.sfx.connect(this.master);this.mus=c.createGain();this.mus.gain.value=this.vM;this.mus.connect(this.master);
  c.onstatechange=()=>{if(this.ctx===c&&c.state!=="running"&&!document.hidden&&!this.sus)this.bad=1};
  this.buf={};if(window.AV_FILES)AV_FILES(c,this.buf);const W=window.__AV_SX||{};for(const k in W){try{const bin=atob(W[k]);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);c.decodeAudioData(a.buffer,b=>{this.buf[k]=b},()=>{})}catch(e){}}
  try{c.resume().catch(()=>{})}catch(e){}if(typeof BGM!=="undefined"&&BGM.on){BGM.on=false;BGM.start()}return c},
 /* 每次点屏幕都调：没建就建，停了就 resume，resume 不动就重建（数字门的做法） */
 init(){if(!this.ctx){try{this.build()}catch(e){}return this.ctx}if(document.hidden)return this.ctx;
  if(this.bad){this.bad=0;const o=this.ctx;this.ctx=null;try{o.close().catch(()=>{})}catch(e){}try{this.build()}catch(e){}return this.ctx}
  if(this.ctx.state!=="running"){this.ctx.resume().catch(()=>{});clearTimeout(this._chk);this._chk=setTimeout(()=>{if(this.ctx&&this.ctx.state!=="running"&&!document.hidden)this.bad=1},400)}return this.ctx},
 load(){},preload(){},
 play(name,v=1,rate=1,pan=0,dest,at=0){const c=this.ctx;if(!c||!this.on)return;const b=this.buf[name];if(!b)return;
  const now=c.currentTime,g=this.gate[name]||(this.gate[name]=[]);if(!at){while(g.length&&now-g[0]>.035)g.shift();if(g.length>=2)return;g.push(now)}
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
 INS:{marimba:[48,96],pizzicato_strings:[40,88],acoustic_bass:[28,60],taiko_drum:[36,60],woodblock:[60,84],flute:[55,95],french_horn:[40,80],celesta:[60,100],kalimba:[52,96],orchestral_harp:[40,96],cello:[36,72],harpsichord:[40,92],tubular_bells:[55,91]},
 STEP:{taiko_drum:12,woodblock:12,tubular_bells:6},
 note(ins,midi,at,v=.5,dest){const r=this.INS[ins];if(!r)return;const st=this.STEP[ins]||4;let n=Math.round((midi-r[0])/st)*st+r[0];n=Math.max(r[0],Math.min(r[1],n));
  this.play("ins/"+ins+"_"+n,v,Math.pow(2,(midi-n)/12),0,dest||this.mus,at)},
};

/* 背景音乐：14 首，每首自己的调式、速度、和弦、旋律、主奏乐器；一段 4 小节，按 A A B A' 走，乐器一层层加进来
   mel/melB：32 个八分音符，数字是音阶第几个音（8=高八度），0 是休止；ch：每小节和弦的根音级数 */
const SC={M:[0,2,4,5,7,9,11],m:[0,2,3,5,7,8,10],d:[0,2,3,5,7,9,10],h:[0,2,3,5,7,8,11],p:[0,1,3,5,7,8,10],l:[0,2,4,6,7,9,11]};
const TR={
 map:{k:60,s:"M",b:92,ch:[1,6,4,5],lead:"kalimba",arp:"orchestral_harp",mel:[5,0,3,5,8,0,7,5,6,0,5,3,5,0,0,0,4,0,6,8,9,0,8,6,5,0,3,2,3,0,0,0],melB:[8,0,8,9,10,0,9,8,6,0,8,6,5,0,3,0,4,0,5,6,8,0,6,5,2,0,3,2,1,0,0,0]},
 pin:{k:65,s:"M",b:134,ch:[1,4,2,5],lead:"marimba",arp:"pizzicato_strings",wood:2,mel:[1,3,5,3,8,0,5,0,6,6,5,3,4,0,0,0,2,4,6,4,9,0,6,0,5,4,3,2,1,0,5,0],melB:[8,0,8,7,8,0,5,0,6,0,6,5,6,0,4,0,2,3,4,6,5,0,4,0,3,2,5,0,1,0,0,0]},
 c0:{k:57,s:"m",b:104,ch:[1,6,3,7],lead:"flute",arp:"marimba",mel:[1,0,3,5,4,0,3,2,1,0,-2,0,1,0,0,0,3,0,5,7,6,0,5,3,2,0,3,2,-1,0,0,0],melB:[8,0,7,5,6,0,5,3,4,0,3,1,3,0,0,0,5,0,4,3,2,0,3,4,2,0,0,-1,1,0,0,0]},
 c1:{k:62,s:"d",b:98,ch:[1,4,1,7],lead:"flute",arp:"orchestral_harp",mel:[5,0,0,6,5,4,3,0,4,0,6,8,6,0,0,0,5,0,3,1,2,0,3,0,-1,0,2,3,1,0,0,0],melB:[8,0,9,8,7,0,5,0,6,0,8,6,4,0,0,0,5,6,5,3,1,0,3,0,2,0,-1,0,1,0,0,0]},
 c2:{k:57,s:"h",b:112,ch:[1,4,5,1],lead:"harpsichord",arp:"cello",mel:[1,2,3,1,5,0,3,0,4,3,2,4,6,0,4,0,5,4,3,2,7,0,5,0,8,7,8,5,3,0,1,0],melB:[8,0,7,8,5,0,3,0,6,0,5,6,4,0,1,0,2,4,7,9,8,0,7,0,5,3,2,7,1,0,0,0]},
 c3:{k:64,s:"M",b:82,ch:[1,3,4,5],lead:"celesta",arp:"orchestral_harp",soft:1,mel:[8,0,0,5,10,0,9,0,7,0,0,5,3,0,0,0,6,0,0,8,6,0,4,0,5,0,0,2,5,0,0,0],melB:[10,0,9,8,5,0,0,0,9,0,7,5,3,0,0,0,8,0,6,4,1,0,4,0,2,0,5,0,1,0,0,0]},
 c4:{k:67,s:"M",b:126,ch:[1,2,4,5],lead:"marimba",arp:"pizzicato_strings",wood:2,mel:[1,1,5,0,3,3,8,0,2,2,6,0,4,0,2,0,4,4,8,0,6,5,4,0,5,0,7,0,5,4,3,2],melB:[8,0,5,3,1,0,3,5,6,0,4,2,6,0,0,0,8,6,4,6,8,0,6,0,7,5,2,5,1,0,1,0]},
 c5:{k:52,s:"p",b:124,ch:[1,2,1,7],lead:"french_horn",arp:"cello",drum:2,mel:[8,0,0,0,9,0,8,0,6,0,7,0,8,0,0,0,5,0,0,0,6,0,5,0,3,0,2,0,1,0,0,0],melB:[8,0,10,0,9,8,6,0,7,0,9,0,6,0,0,0,8,0,5,0,6,0,3,0,4,0,2,0,1,0,0,0]},
 c6:{k:65,s:"l",b:74,ch:[1,2,6,3],lead:"orchestral_harp",arp:"celesta",soft:1,mel:[5,0,8,0,7,0,0,0,6,0,4,0,9,0,0,0,8,0,6,0,3,0,0,0,5,0,7,0,3,0,0,0],melB:[10,0,0,8,7,0,5,0,9,0,0,6,4,0,0,0,8,0,0,6,5,0,3,0,2,0,5,0,3,0,0,0]},
 c7:{k:62,s:"M",b:118,ch:[1,5,6,4],lead:"flute",arp:"kalimba",drum:1,mel:[1,0,5,0,8,0,9,10,9,0,7,0,5,0,0,0,6,0,8,0,10,0,9,8,6,0,4,0,5,0,0,0],melB:[10,0,10,9,8,0,5,0,9,0,9,8,7,0,5,0,8,0,8,7,6,0,3,0,4,0,6,8,9,0,0,0]},
 c8:{k:55,s:"h",b:78,ch:[1,6,4,5],lead:"tubular_bells",arp:"cello",soft:1,mel:[8,0,0,0,5,0,0,0,6,0,0,0,3,0,0,0,4,0,0,0,8,0,0,0,7,0,0,0,5,0,0,0],melB:[10,0,0,0,8,0,0,0,8,0,0,0,6,0,0,0,6,0,0,0,4,0,0,0,5,0,0,0,7,0,0,0]},
 c9:{k:59,s:"m",b:130,ch:[1,1,6,7],lead:"cello",arp:"harpsichord",drum:1,mel:[1,0,1,5,0,4,3,0,1,0,1,7,0,5,4,0,6,0,6,8,0,7,6,0,5,0,4,2,0,3,2,0],melB:[8,0,0,7,5,0,8,0,10,0,0,9,8,0,5,0,6,0,0,5,3,0,1,0,2,0,4,0,7,0,0,0]},
 boss:{k:57,s:"h",b:138,ch:[1,6,4,5],lead:"french_horn",arp:"cello",drum:3,mel:[1,0,0,3,5,0,0,0,6,0,5,4,3,0,1,0,4,0,0,6,8,0,0,0,7,0,5,0,2,0,-1,0],melB:[8,0,7,8,5,0,3,0,6,0,5,6,3,0,1,0,4,0,6,8,6,0,4,0,5,0,7,9,7,0,5,0]},
 last:{k:50,s:"h",b:146,ch:[1,4,6,5],lead:"harpsichord",arp:"french_horn",drum:3,mel:[8,7,8,5,3,5,1,0,8,7,8,6,4,6,1,0,10,9,8,6,3,6,1,0,9,7,5,7,2,5,-1,0],melB:[12,0,10,0,8,0,10,0,11,0,10,0,8,0,6,0,10,0,8,0,6,0,8,0,9,0,7,0,5,0,2,0]}};
/* 每首的音量补偿：离线渲染量过响度，拉到差不多大（安静的曲子略小一点） */
const TV={map:4.3,pin:4.2,c0:3.2,c1:3.5,c2:3.8,c3:4.3,c4:4.8,c5:2.2,c6:5.0,c7:2.9,c8:3.8,c9:2.7,boss:1.8,last:2.1};for(const k in TR)TR[k].v=TV[k];
const BGM={on:false,key:"map",step:0,t:0,timer:0,mute:0,
 get boss(){return this._b},set boss(v){this._b=v},
 set(k){if(k===this.key)return;this.key=k;this.step=0},
 start(){if(!AU.ctx||this.on)return;this.on=true;this.t=AU.ctx.currentTime+.12;this.step=0;this.gen=(this.gen||0)+1;clearTimeout(this.timer);this.tick(this.gen)},
 stop(){this.on=false;clearTimeout(this.timer)},
 tick(gen){if(!this.on||gen!==this.gen||!AU.ctx)return;const c=AU.ctx;if(this.t<c.currentTime-1)this.t=c.currentTime+.05;
  while(this.t<c.currentTime+.35){const T=TR[this.key];if(!this.mute)this.play(T,this.step,this.t-c.currentTime);this.t+=60/T.b/4;this.step=(this.step+1)%256}this.timer=setTimeout(()=>this.tick(gen),90)},
 deg(T,d,o=0){const S7=SC[T.s];d=d>0?d-1:d;const oc=Math.floor(d/7);return T.k+S7[((d%7)+7)%7]+12*(oc+o)},
 play(T,s,at){const sec=s>>6,bar=(s>>4)&3,b=s&15,root=T.ch[bar],B=T===TR.boss||T===TR.last,full=sec>0||B,n=(i,m,v,a=0)=>AU.note(i,m,at+a,v*T.v);
  let r=this.deg(T,root,-1);while(r>50)r-=12;while(r<34)r+=12;
  if(b===0||b===10||(B&&b===6))n("acoustic_bass",r,b?.4:.55);if(b===6&&!B&&!T.soft)n("acoustic_bass",r+7,.3);
  if(b%2===0&&full){const tri=[root,root+2,root+4,root+2,root+7,root+4,root+2,root+4][b>>1];n(T.arp,this.deg(T,tri,T.arp==="cello"||T.arp==="french_horn"?-1:0),T.soft?.2:.17)}
  if(T.soft&&b===0)for(const d of[0,2,4])n("orchestral_harp",this.deg(T,root+d),.16,d*.05);
  if(T.wood&&b%T.wood===0)n("woodblock",b%8===4?84:72,b%8===4?.16:.08);else if(!T.soft&&!B&&b%4===0)n("woodblock",b===4||b===12?84:72,.09);
  const D=T.drum||0;if(D){if(b===0)n("taiko_drum",36,.5);if(D>1&&b===8)n("taiko_drum",36,.5);if(D>2&&(b===6||b===12||b===14))n("taiko_drum",48,.4);if(D>0&&full&&b===12)n("taiko_drum",48,.28)}
  if(b%2===0){const d=(sec===2?T.melB:T.mel)[bar*8+(b>>1)];if(d){let m=this.deg(T,d,T.k<58?1:0);if(T.lead==="cello"||T.lead==="french_horn")m-=12;n(T.lead,m,T.lead==="french_horn"?.34:T.soft?.34:.28);if(sec===3)n(T.soft?"celesta":"pizzicato_strings",m+12,.12)}}}};
["pointerdown","touchend","click"].forEach(ev=>addEventListener(ev,()=>AU.init(),true));
document.addEventListener("visibilitychange",()=>{const c=AU.ctx;if(!c)return;if(document.hidden){AU.sus=1;AU.hid=Date.now();try{c.suspend().catch(()=>{})}catch(e){}}else{if(Date.now()-(AU.hid||0)>800)AU.bad=1;try{c.resume().then(()=>{AU.sus=0}).catch(()=>{})}catch(e){}AU.sus=0;AU.init()}});
addEventListener("pageshow",e=>{if(e.persisted&&AU.ctx)AU.bad=1});
