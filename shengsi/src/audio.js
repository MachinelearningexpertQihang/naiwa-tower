/* ============ 声音 ============
   全部用 WebAudio 现场合成（不占包体）：音效 + 一套会随阶段加码的战斗曲
   语音：奶蛙笑声、安迪（vox.js 里的 mp3） */
const AU={ctx:null,out:null,sfx:null,mus:null,rev:null,nb:null,vox:{},on:true,musOn:true,
 unlock(){if(this.ctx){if(this.ctx.state==="suspended")this.ctx.resume();return}try{const C=window.AudioContext||window.webkitAudioContext;const c=this.ctx=new C();
  this.out=c.createDynamicsCompressor();this.out.threshold.value=-10;this.out.ratio.value=4;this.out.connect(c.destination);
  this.sfx=c.createGain();this.sfx.gain.value=.9;this.sfx.connect(this.out);this.mus=c.createGain();this.mus.gain.value=.42;this.mus.connect(this.out);
  const n=c.createBuffer(1,c.sampleRate,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=n;
  const L=c.sampleRate*1.4,ir=c.createBuffer(2,L,c.sampleRate);for(let ch=0;ch<2;ch++){const q=ir.getChannelData(ch);for(let i=0;i<L;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/L,3)}
  this.rev=c.createConvolver();this.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.25;this.rev.connect(rg);rg.connect(this.out);
  const V=window.__PV||{};for(const k in V){try{const b=atob(V[k]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);c.decodeAudioData(a.buffer,buf=>this.vox[k]=buf,()=>{})}catch(e){}}
  MUS.start()}catch(e){this.on=false}},
 now(){return this.ctx?this.ctx.currentTime:0}};
function tone(f,o={}){const c=AU.ctx;if(!c||!AU.on)return;const t=(o.at||c.currentTime)+(o.dl||0);const os=c.createOscillator(),gn=c.createGain();os.type=o.type||"square";os.frequency.setValueAtTime(f,t);
 if(o.to)os.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+(o.glide||o.d||.1));if(o.det)os.detune.value=o.det;const a=o.a||.002,d=o.d||.1,v=o.v||.15;
 gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(v,t+a);gn.gain.exponentialRampToValueAtTime(.0004,t+a+d);os.connect(gn);gn.connect(o.bus||AU.sfx);if(o.wet)gn.connect(AU.rev);os.start(t);os.stop(t+a+d+.05)}
function noise(o={}){const c=AU.ctx;if(!c||!AU.on)return;const t=(o.at||c.currentTime)+(o.dl||0);const s=c.createBufferSource(),f=c.createBiquadFilter(),gn=c.createGain();s.buffer=AU.nb;s.loop=true;
 f.type=o.ft||"bandpass";f.frequency.setValueAtTime(o.f||1200,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+(o.d||.1));f.Q.value=o.q||1;const a=o.a||.002,d=o.d||.1,v=o.v||.2;
 gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(v,t+a);gn.gain.exponentialRampToValueAtTime(.0004,t+a+d);s.connect(f);f.connect(gn);gn.connect(o.bus||AU.sfx);if(o.wet)gn.connect(AU.rev);s.start(t,Math.random());s.stop(t+a+d+.05)}
function vox(k,v=.9,rate=1){const c=AU.ctx,b=AU.vox[k];if(!c||!b||!AU.on)return;const s=c.createBufferSource(),gn=c.createGain();s.buffer=b;s.playbackRate.value=rate;gn.gain.value=v;s.connect(gn);gn.connect(AU.sfx);s.start();MUS.duck(.35,b.duration/rate)}
let _shotT=0;
const SFX={
 shoot(k){const t=AU.now();if(t-_shotT<.05)return;_shotT=t;if(k==="spread"){noise({f:2400,q:.8,d:.05,v:.12});tone(220,{type:"square",to:110,d:.05,v:.05})}else if(k==="bottle"){tone(520,{type:"triangle",to:900,d:.08,v:.08})}else{tone(880+Math.random()*120,{type:"square",to:420,d:.035,v:.045});noise({f:5000,d:.02,v:.05})}},
 hit(){tone(240+Math.random()*60,{type:"square",to:120,d:.04,v:.05});noise({f:3200,d:.025,v:.06})},
 bigHit(){tone(160,{type:"square",to:50,d:.18,v:.22});noise({f:900,d:.2,v:.3,ft:"lowpass"})},
 jump(){tone(300,{type:"square",to:620,d:.08,v:.07})},
 land(){noise({f:400,d:.05,v:.1,ft:"lowpass"})},
 dash(){noise({f:800,f2:4000,d:.14,v:.18,q:1.4});tone(180,{type:"sawtooth",to:90,d:.1,v:.04})},
 parry(){tone(1568,{type:"square",d:.06,v:.12});tone(2093,{type:"square",d:.25,v:.12,dl:.05,wet:1});tone(3136,{type:"triangle",d:.4,v:.08,dl:.09,wet:1});noise({f:7000,d:.08,v:.1})},
 hurt(){tone(440,{type:"sawtooth",to:110,d:.3,v:.18});noise({f:600,d:.25,v:.25,ft:"lowpass"});tone(90,{type:"square",d:.25,v:.18})},
 ex(){tone(200,{type:"sawtooth",to:800,d:.2,v:.12});noise({f:600,f2:5000,d:.25,v:.2})},
 superGo(){for(let i=0;i<6;i++)tone(262*Math.pow(2,[0,4,7,12,16,19][i]/12),{type:"square",d:.25,v:.08,dl:i*.05,wet:1});noise({f:300,f2:6000,d:.6,v:.28})},
 card(){tone(1046,{type:"square",d:.05,v:.06});tone(1568,{type:"square",d:.1,v:.06,dl:.05})},
 tele(){tone(660,{type:"square",d:.05,v:.06});tone(660,{type:"square",d:.05,v:.06,dl:.1})},
 throwS(){noise({f:500,f2:2500,d:.2,v:.18,q:2});tone(140,{type:"triangle",to:300,d:.2,v:.08})},
 boom(){tone(90,{type:"square",to:30,d:.35,v:.3});noise({f:500,d:.45,v:.4,ft:"lowpass"})},
 splash(){noise({f:1400,f2:400,d:.35,v:.25,q:.6});noise({f:5000,d:.12,v:.08})},
 roar(){tone(70,{type:"sawtooth",to:45,d:1.1,v:.25,a:.08});tone(105,{type:"sawtooth",to:60,d:1,v:.15,a:.08});noise({f:300,d:1.1,v:.3,ft:"lowpass",a:.08})},
 thunder(){noise({f:2500,f2:200,d:.9,v:.5,ft:"lowpass"});tone(55,{type:"sawtooth",d:.7,v:.2})},
 wave(){noise({f:300,f2:1800,d:1.4,v:.35,a:.4,q:.5})},
 bell(){[0,7,12].forEach((s,i)=>tone(523*Math.pow(2,s/12),{type:"triangle",d:1.2,v:.12,dl:i*.02,wet:1}))},
 ko(){this.boom();setTimeout(()=>{this.boom()},180);[0,4,7,12].forEach((s,i)=>tone(392*Math.pow(2,s/12),{type:"square",d:.5,v:.09,dl:.35+i*.09,wet:1}))},
 die(){[0,-3,-7,-12].forEach((s,i)=>tone(392*Math.pow(2,s/12),{type:"square",d:.3,v:.1,dl:i*.16}))},
 ui(){tone(880,{type:"square",d:.04,v:.06})},
 pick(){[0,4,7,12].forEach((s,i)=>tone(659*Math.pow(2,s/12),{type:"square",d:.12,v:.07,dl:i*.05}))},
 ready(){tone(392,{type:"square",d:.15,v:.1});tone(392,{type:"square",d:.15,v:.1,dl:.2})},
 go(){[0,4,7,12,16].forEach((s,i)=>tone(523*Math.pow(2,s/12),{type:"square",d:.35,v:.1,dl:i*.03,wet:1}));noise({f:6000,d:.3,v:.1})},
};
/* ---------- 战斗曲：小调摇摆，阶段越高层数越多 ---------- */
const MUS={on:false,bpm:152,step:0,next:0,lvl:1,song:"fight",tm:null,duckUntil:0,
 start(){if(this.tm)return;this.next=AU.now()+.1;this.tm=setInterval(()=>this.sched(),40)},
 set(song,lvl){if(song!==this.song){this.song=song;this.step=0;this.next=Math.max(this.next,AU.now()+.05)}if(lvl!=null)this.lvl=lvl},
 duck(v,d){if(!AU.ctx)return;const t=AU.now();AU.mus.gain.cancelScheduledValues(t);AU.mus.gain.setTargetAtTime(.42*v,t,.03);AU.mus.gain.setTargetAtTime(AU.musOn?.42:0,t+d,.2)},
 sched(){const c=AU.ctx;if(!c||c.state!=="running")return;const bt=60/this.bpm/2;
  while(this.next<c.currentTime+.25){const s=this.step,t=this.next+(s%2?bt*.18:0);   // 摇摆：反拍往后挪
   if(AU.musOn&&this.song!=="none")this.note(s,t,bt);this.step++;this.next+=bt}},
 note(s,t,bt){const B=AU.mus,L=this.lvl,song=this.song,bar=Math.floor(s/8)%8,i=s%8;
  const prog=[0,0,5,5,3,3,7,7];const roots=[110,110,146.8,146.8,130.8,130.8,164.8,164.8];const root=roots[bar];
  if(song==="title"){if(i===0)tone(root/2,{type:"triangle",d:bt*6,v:.12,at:t,bus:B});if(i%2===0)tone([root*2,root*2.4,root*3,root*2.4][i/2],{type:"square",d:bt*.9,v:.03,at:t,bus:B,wet:1});return}
  if(song==="camp"){if(i%4===0)tone(root/2,{type:"triangle",d:bt*3,v:.1,at:t,bus:B});if(i%2===0)tone(root*[2,2.5,3,2.5][i/2],{type:"triangle",d:bt*.8,v:.035,at:t,bus:B});return}
  // 鼓
  if(i===0||i===4||(L>=3&&i===6))noise({f:150,d:.08,v:.32,ft:"lowpass",at:t,bus:B}),tone(110,{type:"sine",to:45,d:.1,v:.35,at:t,bus:B});
  if(i===2||i===6)noise({f:2200,q:.7,d:.09,v:.22,at:t,bus:B});
  noise({f:8000,d:.025,v:i%2?.06:.1,at:t,bus:B});
  // 行进贝斯
  const walk=[0,7,12,7,0,5,7,10];tone(root/2*Math.pow(2,walk[i]/12),{type:"triangle",d:bt*.85,v:.2,at:t,bus:B});
  // 铜管和弦（方波模仿）
  if(i===0||i===3&&L>=2)[0,3,7].forEach(k=>tone(root*2*Math.pow(2,k/12),{type:"square",d:bt*(i===0?1.6:.6),v:.025,at:t,bus:B,det:k*3}));
  // 主旋律：海盗小调
  const mel=[[12,0,15,12,10,0,7,0],[12,0,15,17,19,17,15,12],[10,0,12,10,8,0,5,0],[10,12,8,7,5,0,7,0]];
  if(L>=2){const m=mel[(bar>>1)%4][i];if(m)tone(220*Math.pow(2,m/12),{type:"square",d:bt*.7,v:.05,at:t,bus:B,wet:1})}
  if(L>=3&&i%2===1)tone(220*Math.pow(2,(mel[(bar>>1)%4][i-1]+12)/12),{type:"square",d:bt*.3,v:.022,at:t,bus:B});
 }};
