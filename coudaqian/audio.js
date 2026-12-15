/* ===================== 奶蛙牌：凑大钱 · 声音 =====================
   WebAudio 现场合成。音乐：脉冲波主旋律（带延迟回声）+ 贝斯 + 琶音 + 鼓，整体过一个混响和压缩。
   音效：每种武器一种声音，打击、爆开、捡奶滴（越捡音越高）、升级、受伤……笑声是录好的那段。 */
const NOTE=(()=>{const m={C:0,D:2,E:4,F:5,G:7,A:9,B:11};return s=>{const r=/^([A-G])(#|b)?(\d)$/.exec(s);if(!r)return null;return 12*(+r[3]+1)+m[r[1]]+(r[2]==="#"?1:r[2]==="b"?-1:0)}})();
const mf=m=>440*Math.pow(2,(m-69)/12);
/* 旋律写法：每小节 16 格，空格隔开；音名=起音，- =延长，. =休止 */
function parseMel(bars){const ev=[];let i=0,cur=null;bars.join(" ").trim().split(/\s+/).forEach(t=>{if(t==="-"){if(cur)cur.len++}else if(t==="."){cur=null}else{cur={s:i,n:NOTE(t),len:1};ev.push(cur)}i++});return{ev,len:i}}
const SONGS={
 /* 嘉年华小号进行曲：轻快、能一直听 */
 title:{bpm:116,sw:.08,ch:["C3 E4 G4 C5","G2 D4 F4 B4","A2 C4 E4 A4","F2 A3 C4 F4","C3 E4 G4 C5","D3 F4 A4 D5","G2 B3 D4 G4","C3 E4 G4 C5"],
  lead:["G4 . C5 . E5 . G5 - E5 . C5 . D5 - - .","B4 . D5 . F5 . A5 - G5 . F5 . D5 - - .","C5 . E5 . A5 - G5 . E5 . C5 . A4 - - .","A4 . C5 . F5 - E5 . D5 . C5 . A4 . C5 .",
        "E5 . G5 . C6 - B5 . A5 . G5 . E5 - - .","F5 . A5 . D6 - C6 . A5 . F5 . D5 - - .","D5 . G5 . B5 - A5 . G5 . F5 . D5 . B4 .","C5 - - - E5 - - - G5 - - - C6 - - ."],
  drum:["k...s.h.k.k.s.h.","k...s.h.k.k.s.h.","k...s.h.k.k.s.h.","k...s.h.k.kss.ss"],bass:"1...8...1...8...",arp:1,leadW:"pulse25",gain:.85},
 /* 牌桌：慢一点的摇摆，挂机听不烦 */
 table:{bpm:96,sw:.24,ch:["F2 A3 C4 E4","D2 F3 A3 C4","G2 F3 Bb3 D4","C3 E3 G3 Bb3"],
  lead:["A4 - - . C5 . . . E5 - D5 . C5 . A4 .","F4 - - . A4 . . . C5 - - - . . . .","D5 - - . F5 . . . E5 - D5 . Bb4 . G4 .","E4 - - - G4 - - - Bb4 - C5 - . . . ."],
  drum:["k.....h.s.....h.","k.....h.s...k.h.","k.....h.s.....h.","k...k.h.s.s.s.h."],bass:"1...8...1...8.8.",arp:3,leadW:"tri",gain:.8},
 /* 越赚越多：亮一点的版本 */
 rich:{bpm:128,sw:.12,ch:["Bb2 D4 F4 A4","G2 Bb3 D4 F4","Eb3 G3 Bb3 D4","F2 A3 C4 Eb4"],
  lead:["F5 . D5 . Bb4 . D5 . F5 - Bb5 - A5 . F5 .","G5 . D5 . Bb4 . D5 . G5 - - - F5 . D5 .","Eb5 . G5 . Bb5 - G5 . Eb5 . D5 . Eb5 . G5 .","F5 - - - A5 - - - C6 - Bb5 . A5 . F5 ."],
  drum:["k.h.s.h.k.hks.h.","k.h.s.h.k.h.s.hh","k.h.s.h.k.hks.h.","k.h.s.hkk.s.ssss"],bass:"1.8.1.8.1.8.1.8.",arp:1,leadW:"pulse25",gain:.9},
 /* 安迪决战 */
 boss:{bpm:158,sw:0,ch:["E2 E3 G3 B3","C3 C3 E3 G3","A2 A3 C4 E4","B2 B3 D#4 F#4"],
  lead:["E5 . . E5 . . G5 . F#5 . E5 . D#5 - B4 .","C5 . . C5 . . E5 . D5 . C5 . B4 - G4 .","A4 . . C5 . . E5 . A5 . G5 . F#5 . E5 .","D#5 - - - F#5 - - - B5 - - - A5 . F#5 ."],
  drum:["k.hkk.hks.hkk.hs","k.hkk.hks.hkk.hs","k.hkk.hks.hkk.hs","k.hkk.hks.ssk.ss"],bass:"1181118111811181",arp:1,leadW:"saw",gain:1},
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
   case"flip":this.nz(t,.05,.12,{type:"bandpass",f:R(2600,3400),f2:1800,q:1.6});this.tone("tri",R(500,560),t,.04,.06);break;
   case"tap":this.nz(t,.03,.1,{type:"bandpass",f:1800,q:1.2});this.tone("sine",R(300,340),t,.05,.12,null,{slide:160});break;
   case"pair":[784,1046].forEach((f,i)=>this.tone("pulse25",f,t+i*.05,.1,.06,null,{rev:.3}));break;
   case"trips":[784,988,1175].forEach((f,i)=>this.tone("pulse25",f,t+i*.05,.12,.07,null,{rev:.4}));break;
   case"big":[523,659,784,1046,1318].forEach((f,i)=>this.tone("pulse25",f,t+i*.045,.16,.08,null,{rev:.5,dly:.3}));this.nz(t,.3,.08,{type:"highpass",f:5000,rev:.4});break;
   case"huge":[523,659,784,1046,1318,1568,2093].forEach((f,i)=>this.tone("pulse25",f,t+i*.05,.3,.09,null,{rev:.6,dly:.3}));this.nz(t,.6,.15,{type:"highpass",f:4000,rev:.5});this.tone("sine",130,t,.4,.3,null,{slide:60});break;
   case"coin":this.tone("pulse25",R(1500,1800),t,.06,.05);this.tone("pulse25",R(2000,2300),t+.05,.08,.04,null,{rev:.2});break;
   case"buy":this.tone("pulse25",1046,t,.06,.08);this.tone("pulse25",1568,t+.06,.14,.08,null,{rev:.4});this.nz(t,.05,.05,{f:6000});break;
   case"ui":this.tone("pulse25",880,t,.04,.06);break;
   case"no":this.tone("pulse25",180,t,.1,.1);this.tone("pulse25",150,t+.1,.14,.1);break;
   case"unlock":[784,988,1175,1568].forEach((f,i)=>this.tone("pulse25",f,t+i*.08,.25,.08,null,{rev:.5}));break;
   case"chest":this.nz(t,.12,.25,{type:"bandpass",f:900,q:1});this.tone("tri",R(180,240),t,.1,.2,null,{slide:90});break;
   case"open":[523,659,784,1046,1318,1568,2093].forEach((f,i)=>this.tone("pulse25",f,t+i*.05,.25,.08,null,{rev:.6,dly:.25}));this.nz(t,.4,.1,{type:"highpass",f:5000,rev:.5});break;
   case"go":this.tone("tri",300,t,.25,.15,null,{slide:700});this.nz(t,.2,.08,{type:"bandpass",f:800,f2:2400,q:1});break;
   case"stamp":this.nz(t,.25,.45,{type:"lowpass",f:900,f2:80,rev:.4});this.tone("sine",90,t,.3,.5,null,{slide:40});[1046,1318,1568,2093].forEach((f,i)=>this.tone("pulse25",f,t+.18+i*.07,.25,.08,null,{rev:.6,dly:.3}));break;
   case"gift":for(let i=0;i<8;i++)this.tone("pulse25",1046+((i*7)%5)*220,t+i*.05,.08,.06,null,{rev:.4});break;
   case"freeze":this.tone("tri",2093,t,.15,.08,null,{rev:.5});this.nz(t,.12,.08,{type:"highpass",f:6000});break;
   case"merge":[523,784,1046,1568,2093].forEach((f,i)=>this.tone("pulse25",f,t+i*.05,.18,.08,null,{rev:.5}));break;
   case"burn":this.nz(t,.35,.3,{type:"lowpass",f:900,f2:3000});this.tone("saw",90,t,.3,.15,null,{slide:60,lp:800});break;
   case"prestige":[392,523,659,784,1046,1318,1568].forEach((f,i)=>this.tone("pulse25",f,t+i*.08,.35,.09,null,{rev:.6,dly:.3}));this.nz(t,.8,.2,{type:"highpass",f:3000,rev:.6});break;
   case"lose":[392,330,262,196].forEach((f,i)=>this.tone("pulse25",f,t+i*.14,.25,.09,null,{rev:.4}));break;
   case"win":[523,659,784,1046,784,1046,1318].forEach((f,i)=>this.tone("pulse25",f,t+i*.07,.2,.08,null,{rev:.5,dly:.2}));break;
   case"hit":this.nz(t,.06,.26,{type:"bandpass",f:2200,q:1.2});this.tone("sine",300,t,.08,.3,null,{slide:90});break;
  }},
 /* 捡奶滴：连着捡，音一个比一个高（五声音阶） */
 pick(n){if(!this.ctx)return;const now=this.ctx.currentTime;if(this.last.pick&&now-this.last.pick<.025)return;this.last.pick=now;
  const sc=[0,2,4,7,9],i=Math.min(n-1,19),m=72+12*Math.floor(i/5)+sc[i%5];this.tone("pulse25",mf(Math.min(m,103)),now,.07,.06,null,{rev:.2});this.tone("sine",mf(m+12),now,.05,.04)},
 voice(kind){if(!this.ctx||!SET.sfx)return;const map={andi:["andi"],laugh:["laugh1","laugh2","laugh3"],big:["laugh1","laugh3","gaga"],gaga:["gaga"]};const k=pick(map[kind]||["gaga"]);const b=this.vox[k];if(!b)return;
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
