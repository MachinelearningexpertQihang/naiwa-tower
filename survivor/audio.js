/* ===================== 奶蛙幸存者 · 声音 =====================
   WebAudio 现场合成。音乐：脉冲波主旋律（带延迟回声）+ 贝斯 + 琶音 + 鼓，整体过一个混响和压缩。
   音效：每种武器一种声音，打击、爆开、捡奶滴（越捡音越高）、升级、受伤……笑声是录好的那段。 */
const NOTE=(()=>{const m={C:0,D:2,E:4,F:5,G:7,A:9,B:11};return s=>{const r=/^([A-G])(#|b)?(\d)$/.exec(s);if(!r)return null;return 12*(+r[3]+1)+m[r[1]]+(r[2]==="#"?1:r[2]==="b"?-1:0)}})();
const mf=m=>440*Math.pow(2,(m-69)/12);
/* 旋律写法：每小节 16 格，空格隔开；音名=起音，- =延长，. =休止 */
function parseMel(bars){const ev=[];let i=0,cur=null;bars.join(" ").trim().split(/\s+/).forEach(t=>{if(t==="-"){if(cur)cur.len++}else if(t==="."){cur=null}else{cur={s:i,n:NOTE(t),len:1};ev.push(cur)}i++});return{ev,len:i}}
const SONGS={
 title:{bpm:108,sw:.12,ch:["A2 C4 E4 A4","E2 B3 E4 G4","F2 A3 C4 F4","G2 B3 D4 G4"],
  lead:["E5 - - - A5 - - - G5 - E5 - D5 - C5 -","B4 - - - G4 - - - E5 - - - D5 - - -","C5 - - - F5 - - - E5 - C5 - A4 - - -","B4 - - - D5 - G5 - - - - - . . . ."],
  drum:["k...h...s...h..h","k...h...s...h...","k...h...s...h..h","k...h.k.s...s.ss"],bass:"1...1...1...8...",arp:2,leadW:"pulse25",gain:.9},
 fight:{bpm:142,sw:0,ch:["A2 A3 C4 E4","F2 F3 A3 C4","C3 G3 C4 E4","G2 G3 B3 D4","D3 D4 F4 A4","A2 A3 C4 E4","F2 F3 A3 C4","E2 E3 G#3 B3"],
  lead:["A4 . C5 . E5 . A5 - G5 . E5 . C5 . D5 .","C5 - - . A4 . F4 . A4 . C5 . F5 - E5 .","E5 . G5 . C6 - - . B5 . G5 . E5 . D5 .","D5 - - - B4 . G4 . B4 . D5 . G5 - - .",
        "F5 . F5 . E5 . D5 . A5 - - . F5 . D5 .","E5 - - . C5 . A4 . C5 . E5 . A5 - - .","G5 . F5 . E5 . C5 . D5 . E5 . F5 - - .","E5 - - - G#5 - - - B5 - - - E6 - - ."],
  drum:["k.h.s.hkk.h.s.h.","k.h.s.hkk.h.s.h.","k.h.s.hkk.h.s.h.","k.h.s.hkk.s.ssss"],bass:"1.1.8.1.1.1.8.1.",arp:1,leadW:"pulse25",gain:1},
 boss:{bpm:162,sw:0,ch:["E2 E3 G3 B3","C3 C3 E3 G3","A2 A3 C4 E4","B2 B3 D#4 F#4"],
  lead:["E5 . . E5 . . G5 . F#5 . E5 . D#5 - B4 .","C5 . . C5 . . E5 . D5 . C5 . B4 - G4 .","A4 . . C5 . . E5 . A5 . G5 . F#5 . E5 .","D#5 - - - F#5 - - - B5 - - - A5 . F#5 ."],
  drum:["k.hkk.hks.hkk.hs","k.hkk.hks.hkk.hs","k.hkk.hks.hkk.hs","k.hkk.hks.ssk.ss"],bass:"1181118111811181",arp:1,leadW:"saw",gain:1},
 fight2:{bpm:136,sw:.1,ch:["D3 D4 F4 A4","Bb2 Bb3 D4 F4","F2 F3 A3 C4","C3 C4 E4 G4"],
  lead:["A4 - D5 - F5 - E5 D5 C5 - A4 - . . C5 .","D5 - - - F5 - - - A5 - G5 - F5 - E5 -","F5 - A5 - C6 - A5 - G5 - F5 - E5 - C5 -","E5 - - - G5 - - - C6 - - - . . . ."],
  drum:["k.h.s.hkk.hks.h.","k.h.s.hkk.h.s.hh","k.h.s.hkk.hks.h.","k.hks.hks.ssssss"],bass:"1.1.8.1.1.1.8.18",arp:1,leadW:"pulse25",gain:1},
 night:{bpm:122,sw:.16,ch:["E3 B3 E4 G4","C3 G3 C4 E4","A2 E3 A3 C4","B2 F#3 B3 D#4"],
  lead:["B4 - - E5 - - G5 - F#5 - E5 - D#5 - B4 -","C5 - - E5 - - G5 - A5 - G5 - E5 - . .","A4 - - C5 - - E5 - D5 - C5 - B4 - A4 -","B4 - - - D#5 - - - F#5 - - - B5 - - -"],
  drum:["k...h.s...k.h.s.","k...h.s...k.h.sh","k...h.s...k.h.s.","k.k.h.s.k.k.s.ss"],bass:"1...1.8.1...1.8.",arp:2,leadW:"tri",gain:1},
 demon:{bpm:150,sw:0,ch:["C3 C3 Eb3 G3","Ab2 Ab3 C4 Eb4","Bb2 Bb3 D4 F4","G2 G3 B3 D4"],
  lead:["C5 . C5 Eb5 . C5 G5 . F5 . Eb5 . D5 . Eb5 .","C5 . C5 Eb5 . C5 Ab5 . G5 . F5 . Eb5 - . .","D5 . D5 F5 . D5 Bb5 . Ab5 . G5 . F5 . G5 .","B4 - - - D5 - - - G5 - - - F5 . D5 ."],
  drum:["kkhskkhskkhskkhs","kkhskkhskkhskkhs","kkhskkhskkhskkhs","kkhskkhss.sss.ss"],bass:"1118111811181118",arp:1,leadW:"saw",gain:1},
 boss2:{bpm:170,sw:0,ch:["D3 D3 F3 A3","Bb2 Bb2 D3 F3","C3 C3 E3 G3","A2 A3 C#4 E4"],
  lead:["D5 . A4 . D5 . F5 . E5 . D5 . C#5 . A4 .","Bb4 . F4 . Bb4 . D5 . C5 . Bb4 . A4 . F4 .","C5 . G4 . C5 . E5 . D5 . C5 . Bb4 . G4 .","A4 - - - C#5 - - - E5 - - - A5 . G5 ."],
  drum:["k.hkk.hks.hkk.hs","k.hkk.hks.hkk.hs","k.hkk.hks.hkk.hs","kkhkkkhks.ssk.ss"],bass:"1181118111811181",arp:1,leadW:"saw",gain:1},
 final:{bpm:176,sw:0,ch:["C3 C3 Eb3 G3","Db3 Db3 F3 Ab3","Bb2 Bb2 D3 F3","B2 B2 D3 G3","C3 C3 Eb3 G3","Ab2 Ab3 C4 Eb4","F2 F3 Ab3 C4","G2 G3 B3 D4"],
  lead:["C5 . . G5 . . Eb5 . D5 . C5 . B4 . C5 .","Db5 . . Ab5 . . F5 . Eb5 . Db5 . C5 . Db5 .","Bb4 . . F5 . . D5 . C5 . Bb4 . A4 . Bb4 .","B4 - - - D5 - - - G5 - - - F5 . D5 .","Eb5 . G5 . C6 - - . B5 . G5 . Eb5 . C5 .","Ab5 . G5 . F5 . Eb5 . C5 . Eb5 . Ab5 - - .","F5 . Eb5 . D5 . C5 . Ab4 . C5 . F5 - - .","G5 - - - B5 - - - D6 - - - G6 - - ."],
  drum:["kkhskkhskkhskkhs","kkhskkhskkhskkhs","kkhskkhskkhskkhs","kkhskkhss.sss.ss"],bass:"1181118111811181",arp:1,leadW:"saw",gain:1},
 shop:{bpm:90,sw:.22,ch:["C3 E4 G4 B4","A2 C4 E4 G4","F2 A3 C4 E4","G2 B3 D4 F4"],
  lead:["E5 - - . G5 . . . B5 - - - A5 . G5 .","E5 - - - C5 . . . D5 . E5 . C5 - - .","A4 - - . C5 . . . F5 - - - E5 . C5 .","D5 - - - - - . . G4 . A4 . B4 . D5 ."],
  drum:["k......kh.s.....","k.......h.s...h.","k......kh.s.....","k.......h.s.h.h."],bass:"1.....1.8...1...",arp:3,leadW:"tri",gain:.85},
};
for(const k in SONGS){const S=SONGS[k];S.mel=parseMel(S.lead);S.chN=S.ch.map(c=>c.split(" ").map(NOTE))}

const AU={ctx:null,cur:null,want:null,step:0,next:0,last:{},vox:{},waves:{},
 unlock(){if(this.ctx){if(this.ctx.state==="suspended")this.ctx.resume();return}
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.ctx=new C();
  const comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.12;comp.connect(c.destination);
  this.master=c.createGain();this.master.gain.value=.9;this.master.connect(comp);
  this.mus=c.createGain();this.mus.gain.value=.36;this.mus.connect(this.master);
  this.sfxG=c.createGain();this.sfxG.gain.value=.6;this.sfxG.connect(this.master);
  // 混响：一段衰减的噪声当冲激响应
  const len=c.sampleRate*1.6,ir=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
  this.rev=c.createConvolver();this.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.28;this.rev.connect(rg);rg.connect(this.master);
  this.revSend=c.createGain();this.revSend.gain.value=1;this.revSend.connect(this.rev);
  // 主旋律的回声
  this.dly=c.createDelay(1);this.dlyFb=c.createGain();this.dlyFb.gain.value=.32;const dlp=c.createBiquadFilter();dlp.type="lowpass";dlp.frequency.value=2200;
  this.dly.connect(dlp);dlp.connect(this.dlyFb);this.dlyFb.connect(this.dly);const dOut=c.createGain();dOut.gain.value=.35;dlp.connect(dOut);dOut.connect(this.mus);
  const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;this.noise=nb;
  const pw=d=>{const n=32,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++)re[k]=2/(k*Math.PI)*Math.sin(k*Math.PI*d);return c.createPeriodicWave(re,im)};
  this.waves.pulse25=pw(.25);this.waves.pulse12=pw(.125);this.waves.pulse50=pw(.5);
  for(const k in window.__VOX||{}){const b=Uint8Array.from(atob(__VOX[k]),ch=>ch.charCodeAt(0));c.decodeAudioData(b.buffer.slice(0),buf=>this.vox[k]=buf,()=>{})}
  setInterval(()=>this.tick(),30);this.setVol();if(this.want)this.music(this.want)},
 osc(type,f){const o=this.ctx.createOscillator();if(this.waves[type])o.setPeriodicWave(this.waves[type]);else o.type=type==="tri"?"triangle":type==="saw"?"sawtooth":type;o.frequency.value=f;return o},
 /* 一个音：波形、频率、开始、时长、音量、输出；opt: slide 滑到的频率、a 起音、lp 低通、rev 混响量、dly 回声量、vib 颤音 */
 tone(type,f,t,d,v,out,o){o=o||{};const c=this.ctx,os=this.osc(type,f),g=c.createGain();
  if(o.slide)os.frequency.exponentialRampToValueAtTime(Math.max(20,o.slide),t+(o.st||d));
  if(o.vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=5.5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.012,t+.25);l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+d+.2)}
  const a=o.a||.004;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);
  if(o.sus){g.gain.setValueAtTime(v,t+Math.max(a,d-.05));g.gain.linearRampToValueAtTime(0,t+d+(o.rel||.06))}else g.gain.exponentialRampToValueAtTime(.0008,t+d);
  let node=os;if(o.lp){const f2=c.createBiquadFilter();f2.type="lowpass";f2.frequency.value=o.lp;if(o.q)f2.Q.value=o.q;os.connect(f2);node=f2}
  node.connect(g);g.connect(out||this.sfxG);if(o.rev){const s=c.createGain();s.gain.value=o.rev;g.connect(s);s.connect(this.revSend)}if(o.dly){const s=c.createGain();s.gain.value=o.dly;g.connect(s);s.connect(this.dly)}
  os.start(t);os.stop(t+d+(o.rel||.06)+.05)},
 nz(t,d,v,o,out){o=o||{};const c=this.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;s.playbackRate.value=o.rate||1;
  f.type=o.type||"highpass";f.frequency.setValueAtTime(o.f||1000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+d);f.Q.value=o.q||.7;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.a||.002));g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f);f.connect(g);g.connect(out||this.sfxG);
  if(o.rev){const r=c.createGain();r.gain.value=o.rev;g.connect(r);r.connect(this.revSend)}s.start(t,Math.random()*.5);s.stop(t+d+.05)},
 /* ---------- 音效 ---------- */
 sfx(k){if(!this.ctx)return;const now=this.ctx.currentTime,gap={hit:.035,pop:.03,pick:.02,egghit:.06}[k]||.045;if(this.last[k]&&now-this.last[k]<gap)return;this.last[k]=now;const t=now+.004,R=(a,b)=>a+Math.random()*(b-a);
  switch(k){
   // 武器
   case"pistol":this.tone("pulse25",R(780,860),t,.07,.11,null,{slide:380});this.nz(t,.03,.08,{f:3000});break;
   case"shotgun":this.nz(t,.16,.3,{type:"lowpass",f:2600,f2:300});this.tone("sine",120,t,.12,.35,null,{slide:50});break;
   case"laser":this.tone("saw",1800,t,.28,.09,null,{slide:220,lp:4000,rev:.3});this.tone("pulse12",2400,t,.12,.05,null,{slide:600});break;
   case"knife":this.nz(t,.05,.14,{type:"bandpass",f:5000,f2:2000,q:2});break;
   case"stab":this.nz(t,.06,.16,{type:"bandpass",f:3500,f2:1200,q:1.5});break;
   case"swing":this.nz(t,.16,.2,{type:"bandpass",f:600,f2:2400,q:1.2});break;
   case"dart":this.nz(t,.08,.12,{type:"bandpass",f:2000,f2:6000,q:3});break;
   case"sling":this.tone("tri",320,t,.09,.18,null,{slide:900});this.nz(t,.03,.08,{f:4000});break;
   case"throw":this.nz(t,.14,.12,{type:"bandpass",f:400,f2:1600,q:2});break;
   // 打中
   case"hit":this.nz(t,.05,.2,{type:"bandpass",f:R(1400,1900),q:1.4});this.tone("sine",R(210,250),t,.07,.28,null,{slide:80});break;
   case"crit":this.nz(t,.06,.26,{type:"bandpass",f:2200,q:1.2});this.tone("sine",300,t,.08,.3,null,{slide:90});this.tone("pulse25",1568,t+.01,.12,.07,null,{rev:.4});break;
   case"bosshit":this.nz(t,.06,.2,{type:"lowpass",f:1200});this.tone("sine",120,t,.08,.3,null,{slide:60});break;
   case"pop":this.tone("sine",R(380,440),t,.09,.25,null,{slide:R(1000,1200),st:.06});this.nz(t,.07,.12,{type:"bandpass",f:3000,q:1});break;
   case"elitedie":this.tone("sine",300,t,.25,.35,null,{slide:1400,st:.2,rev:.4});this.nz(t,.3,.25,{type:"lowpass",f:1800,f2:200,rev:.3});break;
   case"boom":this.nz(t,.4,.45,{type:"lowpass",f:1400,f2:80});this.tone("sine",110,t,.35,.5,null,{slide:35});break;
   case"egghit":this.tone("tri",R(900,1000),t,.05,.12);break;
   case"eggbreak":this.nz(t,.12,.2,{type:"highpass",f:2500});[1046,1318,1568].forEach((f,i)=>this.tone("pulse25",f,t+i*.04,.1,.06,null,{rev:.3}));break;
   // 主角
   case"hurt":this.tone("saw",220,t,.22,.2,null,{slide:70,lp:1800});this.nz(t,.14,.22,{type:"lowpass",f:1200});break;
   case"dodge":this.nz(t,.12,.1,{type:"bandpass",f:1500,f2:5000,q:2});break;
   case"heal":[784,988,1175].forEach((f,i)=>this.tone("pulse25",f,t+i*.05,.12,.07,null,{rev:.4}));break;
   case"lvready":[523,659,784,1046,1318].forEach((f,i)=>this.tone("pulse25",f,t+i*.045,.16,.08,null,{rev:.5,dly:.3}));break;
   case"card":this.nz(t,.08,.1,{type:"bandpass",f:2500,f2:5000,q:2});this.tone("tri",660,t,.06,.1);break;
   case"pickcard":[784,1046,1568].forEach((f,i)=>this.tone("pulse25",f,t+i*.06,.2,.08,null,{rev:.5,dly:.25}));this.tone("tri",196,t,.3,.2);break;
   // 怪
   case"heart":this.tone("sine",62,t,.12,.55,null,{slide:45});this.tone("sine",58,t+.16,.12,.4,null,{slide:42});break;
   case"charge":this.tone("pulse12",300,t,.9,.05,null,{slide:1600});break;
   case"elaser":this.tone("saw",1200,t,.3,.1,null,{slide:300,lp:3000,rev:.3});this.nz(t,.2,.12,{type:"bandpass",f:3000,q:2});break;
   case"evolve":[523,659,784,1046,1318,1568,2093].forEach((f,i)=>this.tone("pulse25",f,t+i*.06,.3,.08,null,{rev:.6,dly:.3}));this.nz(t,.6,.15,{type:"highpass",f:4000,rev:.5});break;
   case"unlock":[784,988,1175,1568].forEach((f,i)=>this.tone("pulse25",f,t+i*.08,.25,.08,null,{rev:.5}));break;
   case"enrage":this.tone("saw",70,t,.9,.3,null,{slide:140,lp:900,rev:.5});this.tone("saw",71,t,.9,.3,null,{slide:142,lp:900});this.nz(t,.6,.25,{type:"lowpass",f:600,rev:.5});break;
   case"bshot":this.tone("pulse25",R(600,700),t,.07,.07,null,{slide:300});break;
   case"cannon":this.nz(t,.25,.35,{type:"lowpass",f:800,f2:100});this.tone("sine",90,t,.2,.4,null,{slide:40});break;
   case"jump":this.tone("tri",200,t,.35,.2,null,{slide:700});break;
   case"slam":this.nz(t,.5,.5,{type:"lowpass",f:900,f2:60,rev:.4});this.tone("sine",80,t,.4,.6,null,{slide:30});break;
   case"summon":this.tone("pulse12",300,t,.4,.08,null,{slide:900,rev:.5});this.tone("pulse12",450,t+.08,.35,.06,null,{slide:1200});break;
   case"warn":[0,1,2].forEach(i=>this.tone("pulse25",1320,t+i*.09,.05,.06));break;
   case"mine":this.tone("pulse25",1760,t,.05,.06);this.tone("pulse25",1760,t+.12,.05,.06);break;
   case"zap":this.nz(t,.15,.25,{type:"bandpass",f:4000,q:3});this.tone("saw",1800,t,.12,.08,null,{slide:400});break;
   case"freeze":this.tone("tri",2093,t,.15,.08,null,{rev:.5});this.nz(t,.12,.08,{type:"highpass",f:6000});break;
   case"chestDrop":this.nz(t,.2,.3,{type:"lowpass",f:600});[1046,1318,1568].forEach((f,i)=>this.tone("pulse25",f,t+.1+i*.07,.2,.07,null,{rev:.5}));break;
   case"chest":[523,659,784,1046,1318,1568,2093].forEach((f,i)=>this.tone("pulse25",f,t+i*.05,.25,.08,null,{rev:.6,dly:.25}));this.nz(t,.4,.1,{type:"highpass",f:5000,rev:.5});break;
   case"jackpot":for(let i=0;i<10;i++)this.tone("pulse25",1046+((i*7)%5)*200,t+i*.05,.08,.06,null,{rev:.4});break;
   case"coinDrop":this.tone("pulse25",R(1500,1800),t,.06,.05);break;
   case"miniboss":this.tone("saw",110,t,.5,.2,null,{lp:900,rev:.5});this.tone("pulse25",440,t+.1,.3,.08,null,{slide:220});break;
   case"sizzle":this.nz(t,.2,.12,{type:"highpass",f:3000});break;
   case"crate":this.nz(t,.15,.3,{type:"bandpass",f:900,q:1});this.tone("tri",180,t,.1,.2,null,{slide:90});break;
   case"apple":this.tone("tri",700,t,.1,.12,null,{slide:400});break;
   case"block":this.tone("pulse25",1200,t,.1,.1,null,{slide:1800,rev:.4});break;
   case"thorn":this.nz(t,.1,.15,{type:"bandpass",f:3500,q:2});break;
   case"shield":this.tone("sine",880,t,.25,.08,null,{slide:1320,rev:.5});break;
   case"revive":[392,523,659,784,1046,1318].forEach((f,i)=>this.tone("pulse25",f,t+i*.07,.3,.09,null,{rev:.6,dly:.3}));break;
   case"bite":this.tone("pulse25",R(500,600),t,.05,.08,null,{slide:250});break;
   case"thunder":this.nz(t,1.4,.55,{type:"lowpass",f:600,f2:60,rev:.6});this.tone("sine",50,t,1,.4,null,{slide:30});break;
   case"streak":[784,988,1175,1568].forEach((f,i)=>this.tone("pulse25",f,t+i*.04,.12,.07,null,{rev:.4}));break;
   case"spit":this.tone("tri",500,t,.08,.12,null,{slide:250});break;
   case"dash":this.nz(t,.25,.18,{type:"bandpass",f:400,f2:2000,q:1});break;
   case"fire":this.nz(t,.35,.3,{type:"lowpass",f:900,f2:3000});this.tone("saw",90,t,.3,.15,null,{slide:60,lp:800});break;
   case"orb":this.tone("sine",R(500,560),t,.08,.07,null,{slide:300});break;
   case"tele":this.tone("pulse12",200,t,.3,.1,null,{slide:1200,rev:.5});break;
   case"boss":this.tone("saw",55,t,1.2,.3,null,{lp:600,rev:.6});this.tone("saw",56.5,t,1.2,.3,null,{lp:600});this.nz(t,1,.3,{type:"lowpass",f:300,rev:.5});break;
   case"bossdie":this.nz(t,1.4,.5,{type:"lowpass",f:2000,f2:60,rev:.6});[784,659,523,392,262].forEach((f,i)=>this.tone("pulse25",f,t+.2+i*.11,.3,.1,null,{rev:.5}));break;
   // 流程
   case"clear":[523,659,784,1046,784,1046,1318].forEach((f,i)=>this.tone("pulse25",f,t+i*.07,.2,.08,null,{rev:.5,dly:.2}));break;
   case"die":[392,330,262,196,131].forEach((f,i)=>this.tone("pulse25",f,t+i*.16,.3,.1,null,{rev:.5}));break;
   case"buy":this.tone("pulse25",1046,t,.06,.08);this.tone("pulse25",1568,t+.06,.14,.08,null,{rev:.4});this.nz(t,.05,.05,{f:6000});break;
   case"merge":[523,784,1046,1568,2093].forEach((f,i)=>this.tone("pulse25",f,t+i*.05,.18,.08,null,{rev:.5}));break;
   case"ui":this.tone("pulse25",880,t,.04,.06);break;
   case"no":this.tone("pulse25",180,t,.1,.1);this.tone("pulse25",150,t+.1,.14,.1);break;
   case"reroll":for(let i=0;i<5;i++)this.tone("pulse25",600+i*120,t+i*.03,.04,.05);break;
  }},
 /* 捡奶滴：连着捡，音一个比一个高（五声音阶） */
 pick(n){if(!this.ctx)return;const now=this.ctx.currentTime;if(this.last.pick&&now-this.last.pick<.025)return;this.last.pick=now;
  const sc=[0,2,4,7,9],i=Math.min(n-1,19),m=72+12*Math.floor(i/5)+sc[i%5];this.tone("pulse25",mf(Math.min(m,103)),now,.07,.06,null,{rev:.2});this.tone("sine",mf(m+12),now,.05,.04)},
 voice(kind){if(!this.ctx||!SET.sfx)return;const map={lv:["gaga","laugh3"],chest:["andi","laugh1"],shop:["andi","gaga"],boss:["andi"],bosskill:["laugh1","laugh2","laugh3"],streak:["gaga","laugh3"]};const k=pick(map[kind]||["gaga"]);const b=this.vox[k];if(!b)return;
  const s=this.ctx.createBufferSource();s.buffer=b;s.playbackRate.value=kind==="boss"?.9:1+Math.random()*.15;const g=this.ctx.createGain();g.gain.value=kind==="bosskill"?1.1:.85;s.connect(g);g.connect(this.master);s.start()},
 laugh(){if(!this.ctx||!SET.sfx)return;const b=this.vox[Math.random()<.5?"laugh1":"laugh2"];if(!b)return;const s=this.ctx.createBufferSource();s.buffer=b;const g=this.ctx.createGain();g.gain.value=1.2;s.connect(g);g.connect(this.master);s.start()},
 /* ---------- 音乐 ---------- */
 setVol(){if(!this.ctx)return;this.mus.gain.value=SET.music?.36:0;this.sfxG.gain.value=SET.sfx?.6:0},
 music(k){this.want=k;if(!this.ctx)return;if(this.cur===k)return;this.cur=k;this.step=0;this.next=this.ctx.currentTime+.1},
 tick(){if(!this.ctx||!this.cur)return;const S=SONGS[this.cur],c=this.ctx,sp=60/S.bpm/4,out=this.mus;
  while(this.next<c.currentTime+.12){const i=this.step,pos=i%16,bar=Math.floor(i/16),t=this.next+(pos%2?sp*S.sw:0),ch=S.chN[bar%S.chN.length],G=S.gain;
   // 贝斯
   const b=S.bass[pos];if(b==="1"||b==="8"){const f=mf(ch[0]+(b==="8"?12:0));this.tone("pulse50",f,t,sp*1.7,.2*G,out,{lp:900,sus:1,rel:.03});this.tone("sine",f,t,sp*1.7,.22*G,out,{sus:1,rel:.03})}
   // 琶音
   if(S.arp===1){const n=ch[1+pos%3]+12;this.tone("pulse12",mf(n),t,sp*.8,.035*G,out,{lp:3500})}
   else if(S.arp===2&&pos%2===0){this.tone("pulse12",mf(ch[1+(pos/2)%3]+12),t,sp*1.6,.03*G,out,{rev:.6})}
   else if(S.arp===3&&(pos===0||pos===6||pos===10)){ch.slice(1).forEach(n=>this.tone("sine",mf(n),t,sp*3,.05*G,out,{rev:.6,a:.01}));ch.slice(1).forEach(n=>this.tone("tri",mf(n+12),t,sp*1.5,.02*G,out))}
   // 主旋律
   const mi=i%S.mel.len;for(const e of S.mel.ev)if(e.s===mi){const lead=S.leadW;this.tone(lead,mf(e.n),t,sp*e.len*.95,(lead==="saw"?.05:lead==="tri"?.14:.075)*G,out,{lp:lead==="saw"?2600:5000,sus:1,rel:.08,vib:e.len>=3,dly:.5,rev:.25})}
   // 鼓
   const d=S.drum[bar%S.drum.length][pos];
   if(d==="k"){this.tone("sine",150,t,.16,.75*G,out,{slide:42,st:.1});this.nz(t,.01,.15*G,{f:2000},out)}
   else if(d==="s"){this.nz(t,.14,.32*G,{type:"bandpass",f:1900,q:.8,rev:.3},out);this.tone("tri",200,t,.07,.2*G,out,{slide:140})}
   else if(d==="h")this.nz(t,.035,.09*G,{f:8000},out);
   this.step++;this.next+=sp}},
};
