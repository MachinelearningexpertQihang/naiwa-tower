/* ===================== 奶蛙推币机 · 声音（全部实时合成） =====================
   - 硬币相碰：金属「叮」——不协和泛音（1 : 2.76 : 5.4 : 8.9）+ 极短的噪声瞬态，力度决定音量和亮度
   - 硬币砸台面：低一些的「嗒」；推板：低沉的电机嗡声 + 到头「咔」
   - 掉进收集槽：一串「哗啦」+ 五声音阶往上爬（连着掉一格一格升）
   - 金奶蛙：铃铛 + 上行琶音 + 混响；蛋壳裂开、小鸡啾啾、下蛋「啵」
   - 同时最多 16 个声音，挤成一团时不会糊 */
export const AU={ctx:null,on:true,voices:0,MAXV:16,heat:0,
 init(){if(this.ctx)return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=this.ctx=new C();
  this.comp=c.createDynamicsCompressor();this.comp.threshold.value=-16;this.comp.ratio.value=4;this.comp.attack.value=.002;this.comp.release.value=.12;
  this.out=c.createGain();this.out.gain.value=.9;this.out.connect(this.comp);this.comp.connect(c.destination);
  this.sfx=c.createGain();this.sfx.gain.value=.9;this.sfx.connect(this.out);
  this.mus=c.createGain();this.mus.gain.value=.22;this.mus.connect(this.out);
  const len=c.sampleRate*1.4,ir=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
  this.rev=c.createConvolver();this.rev.buffer=ir;this.revIn=c.createGain();this.revIn.gain.value=.4;this.revIn.connect(this.rev);this.rev.connect(this.out);
  const nb=c.createBuffer(1,c.sampleRate,c.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;this.noiseBuf=nb;
  this.motorInit()},
 /* ---------- 语音片段：奶蛙笑声、安迪、嘎嘎滴辣虾 ---------- */
 bufs:{},
 loadVox(){if(this.voxP||!this.ctx)return;const V=window.__PV||{};this.voxP=Promise.all(Object.entries(V).map(([k,b])=>{try{const bin=atob(b),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  return this.ctx.decodeAudioData(u.buffer).then(x=>{this.bufs[k]=x}).catch(()=>{})}catch(e){return null}}))},
 clip(k,vol=1,rate=1,delay=0){if(!this.ok())return;let b=this.bufs[k];if(!b){const alt=Object.keys(this.bufs).filter(x=>x.startsWith(k));if(alt.length)b=this.bufs[alt[Math.floor(Math.random()*alt.length)]]}if(!b)return;
  const s=this.ctx.createBufferSource(),g=this.ctx.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g);g.connect(this.sfx);s.start(this.now()+delay)},
 laugh(v=.8,r=1,d=0){this.clip("laugh",v,r*(.95+Math.random()*.1),d)},
 andi(){this.clip(Math.random()<.5?"andi":"gaga",1,1)},
 unlock(){this.init();this.loadVox();if(this.ctx&&this.ctx.state!=="running")this.ctx.resume();if(this.ctx&&!this.bgmT)this.bgmStart()},
 now(){return this.ctx.currentTime},
 ok(){return this.on&&this.ctx&&this.ctx.state==="running"},
 voice(dur){if(this.voices>=this.MAXV)return false;this.voices++;setTimeout(()=>this.voices--,dur*1000+30);return true},
 tone(f,t,{type="sine",a=.001,d=.3,g=.3,to=null,dst=null,glide=0,pan=0}={}){const c=this.ctx,o=c.createOscillator(),v=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);
  if(glide)o.frequency.exponentialRampToValueAtTime(Math.max(20,glide),t+d*.8);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+a);v.gain.exponentialRampToValueAtTime(.0001,t+a+d);
  let last=v;if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;v.connect(p);last=p}
  o.connect(v);last.connect(dst||this.sfx);if(to)last.connect(to);o.start(t);o.stop(t+a+d+.05)},
 noise(t,{d=.1,g=.2,type="bandpass",f=2000,q=1,f2=null,dst=null}={}){const c=this.ctx,s=c.createBufferSource(),fl=c.createBiquadFilter(),v=c.createGain();s.buffer=this.noiseBuf;fl.type=type;fl.frequency.setValueAtTime(f,t);fl.Q.value=q;
  if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);v.gain.setValueAtTime(g,t);v.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl);fl.connect(v);v.connect(dst||this.sfx);s.start(t,Math.random()*.5);s.stop(t+d+.02)},
 PENTA:[0,2,4,7,9],
 note(i){const s=i<15?this.PENTA[i%5]+12*Math.floor(i/5):24+this.PENTA[[0,1,2,3,4,3,2,1][(i-15)%8]];return 523.25*Math.pow(2,s/12)},
 /* 金属叮：size 越大越低沉 */
 clink(force,size=1,pan=0){if(!this.ok()||!this.voice(.25))return;const t=this.now(),v=Math.min(1,force/40),f=(2600+Math.random()*1500)/size;
  [[1,.16,.12],[2.76,.08,.07],[5.4,.04,.04],[8.93,.02,.025]].forEach(([m,g,d])=>this.tone(f*m,t,{d:d*(.7+v*.6),g:g*(.25+v*.75),pan}));
  this.noise(t,{d:.012,g:.06+.1*v,f:7000,q:.7})},
 thud(force,heavy){if(!this.ok()||!this.voice(.2))return;const t=this.now(),v=Math.min(1,force/40);
  this.tone(heavy?150:240,t,{type:"triangle",d:.09,g:.12+.25*v,glide:heavy?70:120});this.noise(t,{d:.03,g:.05+.08*v,type:"lowpass",f:1600,q:.8});this.clink(force*.6,1.6)},
 motorInit(){const c=this.ctx;this.mg=c.createGain();this.mg.gain.value=0;const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=240;lp.Q.value=2;
  [[48,"sawtooth",.5],[72.3,"sawtooth",.22],[96,"square",.06]].forEach(([f,ty,g])=>{const o=c.createOscillator(),v=c.createGain();o.type=ty;o.frequency.value=f;v.gain.value=g;o.connect(v);v.connect(lp);o.start()});
  lp.connect(this.mg);this.mg.connect(this.sfx);
  const ns=c.createBufferSource();ns.buffer=this.noiseBuf;ns.loop=true;const bp=c.createBiquadFilter();bp.type="bandpass";bp.frequency.value=1400;bp.Q.value=.8;this.sg=c.createGain();this.sg.gain.value=0;ns.connect(bp);bp.connect(this.sg);this.sg.connect(this.sfx);ns.start()},
 motor(spd,fwd){if(!this.ctx)return;const g=this.ok()?.018+Math.min(1,spd/1.6)*.05:0;this.mg.gain.setTargetAtTime(g,this.now(),.05);this.sg.gain.setTargetAtTime(this.ok()&&fwd?Math.min(1,spd/1.6)*.035:0,this.now(),.06)},
 clunk(){if(!this.ok())return;const t=this.now();this.noise(t,{d:.05,g:.1,type:"lowpass",f:800,q:1.5});this.tone(110,t,{type:"triangle",d:.07,g:.1,glide:80})},
 drop(){if(!this.ok())return;const t=this.now();this.noise(t,{d:.14,g:.05,type:"bandpass",f:3000,f2:900,q:1.6})},
 /* 掉进收集槽 */
 score(i,big){if(!this.ok()||!this.voice(.5))return;const t=this.now(),f=this.note(Math.min(i,22));
  this.tone(f,t,{d:.28,g:.22});this.tone(f*2.76,t,{d:.08,g:.05});this.tone(f*2,t+.005,{type:"triangle",d:.12,g:.05,to:this.revIn});
  for(let j=0;j<(big?5:2);j++)this.clink(18+Math.random()*20,1,(Math.random()-.5)*.6);
  this.tone(392,t+.01,{type:"triangle",d:.35,g:.05});this.tone(1176,t+.01,{d:.2,g:.025})},
 gold(){if(!this.ok())return;const t=this.now();[523.25,659.25,783.99,1046.5,1318.5,1568].forEach((f,i)=>this.tone(f,t+i*.06,{d:.6,g:.15,to:this.revIn}));
  [[1,.2,1.6],[2.76,.09,.9],[5.4,.05,.5]].forEach(([m,g,d])=>this.tone(2093*m,t+.38,{d,g,to:this.revIn}));
  for(let j=0;j<10;j++)setTimeout(()=>this.clink(20+Math.random()*25,1,(Math.random()-.5)),j*45)},
 hatch(){if(!this.ok())return;const t=this.now();this.noise(t,{d:.025,g:.3,f:3800,q:3});this.noise(t+.05,{d:.05,g:.22,f:2600,q:2});
  for(let i=0;i<2;i++){const s=t+.12+i*.1;this.tone(1600+i*200,s,{d:.08,g:.12,glide:2600+i*200});this.tone(2000+i*200,s+.05,{d:.06,g:.08,glide:2900})}},
 lay(){if(!this.ok())return;const t=this.now();this.tone(500,t,{d:.12,g:.25,glide:900});this.tone(1800,t+.03,{d:.06,g:.08,glide:2600})},
 crack(gold){if(!this.ok())return;const t=this.now();this.noise(t,{d:.02,g:.14,f:4200,q:4});if(gold)this.tone(2637,t,{d:.2,g:.05,to:this.revIn})},
 bonus(){if(!this.ok())return;const t=this.now();[0,4,7,12,16,19,24].forEach((s,i)=>this.tone(523.25*Math.pow(2,s/12),t+i*.05,{type:"triangle",d:.2,g:.1,to:this.revIn}))},
 /* ---------- 蓄力：按住时一个往上爬的音 + 棘轮「咔咔」 ---------- */
 chargeStart(){if(!this.ok())return;const c=this.ctx,t=this.now();this.chgO=c.createOscillator();this.chgG=c.createGain();this.chgO.type="triangle";this.chgO.frequency.value=320;this.chgG.gain.setValueAtTime(0,t);this.chgG.gain.linearRampToValueAtTime(.035,t+.05);
  this.chgO.connect(this.chgG);this.chgG.connect(this.sfx);this.chgO.start();this.chgStep=0},
 chargeSet(v){if(!this.chgO)return;this.chgO.frequency.setTargetAtTime(320+v*620,this.now(),.03);const st=Math.floor(v*8);if(st>this.chgStep){this.chgStep=st;const t=this.now();this.noise(t,{d:.015,g:.06+v*.05,f:2500+st*300,q:3});if(st===8)this.tone(1760,t,{d:.12,g:.06})}},
 chargeStop(){if(!this.chgO)return;const t=this.now();this.chgG.gain.setTargetAtTime(0,t,.02);this.chgO.stop(t+.1);this.chgO=null},
 launch(pw){if(!this.ok())return;const t=this.now();this.noise(t,{d:.05,g:.12,type:"lowpass",f:900,q:1.2});this.tone(180,t,{type:"triangle",d:.06,g:.12,glide:110});
  this.noise(t+.02,{d:.12+pw*.15,g:.04+pw*.08,type:"bandpass",f:1800+pw*1800,f2:700,q:1.4});if(pw>.5)this.tone(600,t,{d:.15,g:.05*pw,glide:1400})},
 /* 币悬到台边：轻轻的「咔哒」，提醒你再推一下 */
 creak(){if(!this.ok()||!this.voice(.15))return;const t=this.now();this.noise(t,{d:.018,g:.07,f:3000,q:4});this.noise(t+.07,{d:.018,g:.05,f:2400,q:4});this.tone(880,t+.07,{type:"triangle",d:.05,g:.03})},
 /* 一大片一起掉：硬币雨的哗啦声 */
 shower(n){if(!this.ok())return;const k=Math.min(14,n*3);for(let i=0;i<k;i++)setTimeout(()=>this.clink(14+Math.random()*30,.9+Math.random()*.5,(Math.random()-.5)*.8),i*22+Math.random()*30);
  const t=this.now();this.noise(t,{d:.35,g:.05+.015*n,type:"highpass",f:5000,q:.5})},
 /* 奶蛙「呱」：锯齿波 + 两个共振峰 + 颤音 */
 croak(p=1){if(!this.ok())return;const c=this.ctx,t=this.now();for(let s=0;s<2;s++){const t0=t+s*.17,o=c.createOscillator(),v=c.createGain(),f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),lfo=c.createOscillator(),lg=c.createGain();
  o.type="sawtooth";o.frequency.setValueAtTime(230*p*(s?1.12:1),t0);o.frequency.exponentialRampToValueAtTime(150*p,t0+.14);f1.type="bandpass";f1.frequency.value=900;f1.Q.value=4;f2.type="bandpass";f2.frequency.value=1500;f2.Q.value=5;
  lfo.frequency.value=38;lg.gain.value=.5;lfo.connect(lg);const am=c.createGain();am.gain.value=.5;lg.connect(am.gain);
  v.gain.setValueAtTime(0,t0);v.gain.linearRampToValueAtTime(.5,t0+.015);v.gain.exponentialRampToValueAtTime(.001,t0+.15);o.connect(f1);o.connect(f2);f1.connect(am);f2.connect(am);am.connect(v);v.connect(this.sfx);
  o.start(t0);lfo.start(t0);o.stop(t0+.18);lfo.stop(t0+.18)}},
 /* ---------- 特殊币 ---------- */
 hooves(){if(!this.ok())return;const t=this.now();[0,.09,.2,.29].forEach((d,i)=>{this.tone(i%2?260:220,t+d,{type:"triangle",d:.05,g:.22,glide:140});this.noise(t+d,{d:.03,g:.15,f:1800,q:2})});
  this.tone(80,t+.32,{d:.3,g:.45,glide:45});this.noise(t+.32,{d:.15,g:.15,type:"lowpass",f:500})},
 hiya(){if(!this.ok())return;const c=this.ctx,t=this.now();const o=c.createOscillator(),f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),v=c.createGain();o.type="sawtooth";o.frequency.setValueAtTime(330,t);o.frequency.linearRampToValueAtTime(420,t+.06);o.frequency.exponentialRampToValueAtTime(260,t+.25);
  f1.type="bandpass";f1.frequency.value=700;f1.Q.value=5;f2.type="bandpass";f2.frequency.value=1150;f2.Q.value=6;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.55,t+.02);v.gain.exponentialRampToValueAtTime(.001,t+.28);
  o.connect(f1);o.connect(f2);f1.connect(v);f2.connect(v);v.connect(this.sfx);o.start(t);o.stop(t+.3);this.noise(t,{d:.08,g:.12,f:2500,q:1});
  this.tone(70,t+.05,{d:.45,g:.6,glide:38});this.noise(t+.05,{d:.35,g:.25,type:"lowpass",f:700,f2:150});this.noise(t+.05,{d:.3,g:.08,type:"bandpass",f:3000,f2:600,q:1})},
 meow(){if(!this.ok())return;const c=this.ctx,t=this.now(),o=c.createOscillator(),f=c.createBiquadFilter(),v=c.createGain();o.type="sawtooth";o.frequency.setValueAtTime(600,t);o.frequency.linearRampToValueAtTime(900,t+.12);o.frequency.exponentialRampToValueAtTime(520,t+.4);
  f.type="bandpass";f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(1800,t+.15);f.frequency.linearRampToValueAtTime(1000,t+.4);f.Q.value=4;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.3,t+.05);v.gain.exponentialRampToValueAtTime(.001,t+.45);
  o.connect(f);f.connect(v);v.connect(this.sfx);o.start(t);o.stop(t+.5)},
 magic(i=0){if(!this.ok())return;const t=this.now(),b=[0,4,7,11,14][Math.min(4,i)];for(let k=0;k<5;k++)this.tone(1046.5*Math.pow(2,(b+k*3)/12),t+k*.035,{d:.25,g:.07,to:this.revIn});this.noise(t,{d:.3,g:.05,type:"highpass",f:7000,q:.5})},
 chomp(){if(!this.ok())return;const t=this.now();this.noise(t,{d:.05,g:.3,type:"lowpass",f:1200,q:2});this.noise(t+.09,{d:.06,g:.25,type:"lowpass",f:900,q:2});this.tone(1800,t+.2,{d:.1,g:.08,glide:900})},
 bark(){if(!this.ok()||!this.voice(.25))return;const c=this.ctx,t=this.now();for(let k=0;k<2;k++){const t0=t+k*.16,o=c.createOscillator(),f=c.createBiquadFilter(),v=c.createGain();o.type="sawtooth";o.frequency.setValueAtTime(420,t0);o.frequency.exponentialRampToValueAtTime(230,t0+.1);
  f.type="bandpass";f.frequency.value=1100;f.Q.value=3;v.gain.setValueAtTime(0,t0);v.gain.linearRampToValueAtTime(.4,t0+.01);v.gain.exponentialRampToValueAtTime(.001,t0+.12);o.connect(f);f.connect(v);v.connect(this.sfx);o.start(t0);o.stop(t0+.14);this.noise(t0,{d:.04,g:.12,f:1500,q:1.5})}},
 achieve(){if(!this.ok())return;const t=this.now();[[0,0],[7,.09],[12,.18],[16,.27],[19,.36]].forEach(([n,d])=>{const f=659.25*Math.pow(2,n/12);this.tone(f,t+d,{type:"triangle",d:.3,g:.1,to:this.revIn});this.tone(f*2,t+d,{d:.12,g:.03})});this.tone(2637,t+.45,{d:.8,g:.05,to:this.revIn})},
 /* ---------- 中奖洞 + 老虎机 ---------- */
 pocket(){if(!this.ok())return;const t=this.now();this.noise(t,{d:.25,g:.08,type:"bandpass",f:2400,f2:400,q:1.5});
  [[1318.5,0],[1046.5,.13],[1568,.26]].forEach(([f,d])=>{this.tone(f,t+d,{d:.45,g:.16,to:this.revIn});this.tone(f*2.01,t+d,{d:.15,g:.05})});this.tone(130,t+.05,{type:"triangle",d:.2,g:.2,glide:70})},
 spin(){if(!this.ok())return;const t=this.now();this.noise(t,{d:.04,g:.2,type:"lowpass",f:900,q:2});this.tone(220,t,{type:"square",d:.05,g:.05,glide:330});this.noise(t+.03,{d:.25,g:.04,type:"bandpass",f:1200,f2:3000,q:2})},
 reelTick(i){if(!this.ok()||!this.voice(.03))return;this.tone(1500+i*260,this.now(),{type:"square",d:.012,g:.018})},
 reelStop(i){if(!this.ok())return;const t=this.now();this.noise(t,{d:.05,g:.22,type:"lowpass",f:1400,q:1.5});this.tone(330+i*110,t,{type:"triangle",d:.09,g:.2});this.tone(1320+i*220,t,{d:.05,g:.05})},
 /* 就差一个：越来越高的嗡声 + 心跳 */
 reach(){if(!this.ok())return;const c=this.ctx,t=this.now(),o=c.createOscillator(),lp=c.createBiquadFilter(),v=c.createGain();o.type="sawtooth";o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(440,t+2.1);
  lp.type="lowpass";lp.frequency.setValueAtTime(300,t);lp.frequency.exponentialRampToValueAtTime(3000,t+2.1);lp.Q.value=6;v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.07,t+.3);v.gain.setValueAtTime(.07,t+2);v.gain.exponentialRampToValueAtTime(.001,t+2.3);
  o.connect(lp);lp.connect(v);v.connect(this.sfx);o.start(t);o.stop(t+2.4);
  [0,.28,.75,1.0,1.4,1.62,1.95].forEach(d=>this.tone(62,t+d,{d:.14,g:.4,glide:45}));[0,1,2,3].forEach(i=>this.tone(880*Math.pow(2,i/12*4),t+.1+i*.12,{type:"triangle",d:.1,g:.05}))},
 win(lv=1){if(!this.ok())return;const t=this.now(),n=[0,4,7,12,7,12,16,19];const m=lv>1?n.concat([24,19,24,28]):n;
  m.forEach((s,i)=>{const f=523.25*Math.pow(2,s/12);this.tone(f,t+i*.075,{type:"triangle",d:.18,g:.12,to:this.revIn});this.tone(f*2,t+i*.075,{d:.08,g:.04})});
  for(let j=0;j<(lv>1?14:7);j++)setTimeout(()=>this.clink(20+Math.random()*25,1,(Math.random()-.5)),200+j*60)},
 miss(){if(!this.ok())return;const t=this.now();this.tone(523,t,{type:"triangle",d:.12,g:.08});this.tone(392,t+.12,{type:"triangle",d:.22,g:.08})},
 /* 大奖：鼓点 → 镲 → 铜管和弦的上行旋律 → 一长串金币声 */
 fanfare(){if(!this.ok())return;const c=this.ctx,t=this.now();
  for(let i=0;i<10;i++)this.noise(t+i*.05,{d:.05,g:.08+i*.02,type:"bandpass",f:900,q:.8});
  const t1=t+.55;this.noise(t1,{d:1.6,g:.35,type:"highpass",f:4500,q:.4});this.tone(65,t1,{d:.5,g:.6,glide:40});
  const brass=(f,st,d,g)=>{const o=c.createOscillator(),o2=c.createOscillator(),lp=c.createBiquadFilter(),v=c.createGain();o.type="sawtooth";o2.type="sawtooth";o.frequency.value=f;o2.frequency.value=f*1.006;
   lp.type="lowpass";lp.frequency.setValueAtTime(600,st);lp.frequency.linearRampToValueAtTime(2600,st+.08);lp.Q.value=2;v.gain.setValueAtTime(0,st);v.gain.linearRampToValueAtTime(g,st+.04);v.gain.setValueAtTime(g,st+d-.06);v.gain.exponentialRampToValueAtTime(.001,st+d+.15);
   o.connect(lp);o2.connect(lp);lp.connect(v);v.connect(this.sfx);v.connect(this.revIn);o.start(st);o2.start(st);o.stop(st+d+.2);o2.stop(st+d+.2)};
  const C=261.63,st=[[0,.18],[4,.18],[7,.18],[12,.5],[7,.16],[12,.16],[16,.8]];let tt=t1;st.forEach(([s,d])=>{const f=C*Math.pow(2,s/12);brass(f,tt,d,.09);brass(f/2,tt,d,.05);tt+=d});
  [[0,4,7],[5,9,12],[7,11,14],[12,16,19]].forEach((ch,i)=>ch.forEach(s=>brass(C*Math.pow(2,s/12),tt+i*.32,.3,.04)));
  for(let j=0;j<30;j++)setTimeout(()=>this.clink(18+Math.random()*30,.8+Math.random()*.6,(Math.random()-.5)*1.2),900+j*70)},
 tick(){if(!this.ok())return;this.tone(1500,this.now(),{type:"triangle",d:.02,g:.04})},
 bgmStart(){const c=this.ctx,spb=60/112/2;let step=0,nt=c.currentTime+.1;
  const roots=[130.81,110,87.31,98],chords=[[0,4,7],[0,3,7],[0,4,7],[0,4,7]],mel=[0,null,2,4,null,4,2,null,7,null,4,2,null,0,2,null];
  this.bgmT=setInterval(()=>{if(!this.ok()){nt=c.currentTime+.1;return}
   while(nt<c.currentTime+.25){const bar=Math.floor(step/8)%4,s=step%8,r=roots[bar],h=this.heat;
    if(s===0||s===4||(s===6&&h>.3))this.tone(r,nt,{type:"triangle",d:.22,g:.5,dst:this.mus});
    if(s%2===1)chords[bar].forEach(iv=>this.tone(r*2*Math.pow(2,iv/12),nt,{d:.12,g:.11,dst:this.mus}));
    this.noise(nt,{d:.025,g:s%2?.05:.02,f:8000,q:1,type:"highpass",dst:this.mus});
    if(s===4)this.noise(nt,{d:.08,g:.12,f:1800,q:.8,dst:this.mus});
    if(h>.25){const m=mel[step%16];if(m!==null)this.tone(523.25*Math.pow(2,m/12),nt,{d:.16,g:.1*Math.min(1,h*1.5),dst:this.mus})}
    if(h>.6&&s%2===0)this.noise(nt+spb/2,{d:.03,g:.04,f:6000,q:2,dst:this.mus});
    nt+=spb;step++}},60)},
};
