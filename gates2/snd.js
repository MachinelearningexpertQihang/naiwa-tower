/* ===================== 奶蛙数字门 2 · 音效（大乱斗那条总线：低音推起来 + 过载 + 限幅） ===================== */
const OPT={s:1,m:1};try{Object.assign(OPT,JSON.parse(localStorage.getItem("g2-vol")||"{}"))}catch(e){}
const setOpt=()=>{AU.vol(OPT.s?.78:0,OPT.m?1.25:0);try{localStorage.setItem("g2-vol",JSON.stringify(OPT))}catch(e){}};AU.vS=OPT.s?.78:0;AU.vM=OPT.m?1.25:0;
{const bd=AU.build;AU.build=function(){const c=bd.call(this);if(c)try{const b=c.createBiquadFilter(),w=c.createWaveShaper(),k=c.createDynamicsCompressor(),n=1024,a=new Float32Array(n);b.type="lowshelf";b.frequency.value=130;b.gain.value=7;for(let i=0;i<n;i++){const x=i/n*2-1;a[i]=Math.tanh(x*2.2)/Math.tanh(2.2)}w.curve=a;w.oversample="2x";k.threshold.value=-12;k.ratio.value=8;k.attack.value=.002;k.release.value=.12;this.sfx.disconnect();this.sfx.connect(b);b.connect(w);w.connect(k);k.connect(this.master)}catch(e){try{this.sfx.connect(this.master)}catch(q){}}if(c&&!BGM.on)BGM.start();return c}}
const bgm=k=>BGM.set(k);const LT={};const lim=(k,ms)=>{const n=performance.now();if(n-(LT[k]||0)<ms)return 1;LT[k]=n};
const SX={
 osc(fn,d,v,type="sine",t0=0){const c=AU.ctx;if(!c||c.state!=="running"||!OPT.s)return;const t=c.currentTime+t0,o=c.createOscillator(),n=c.createGain();o.type=type;fn(o.frequency,t);n.gain.setValueAtTime(.0001,t);n.gain.linearRampToValueAtTime(v,t+.006);n.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(n);n.connect(AU.sfx);o.start(t);o.stop(t+d+.03)},
 tone(f,d,v,type="triangle",t0=0,f2){this.osc((q,t)=>{q.setValueAtTime(f,t);if(f2)q.exponentialRampToValueAtTime(f2,t+d)},d,v,type,t0)},
 nz(d,v,f,f2,type="lowpass",t0=0){const c=AU.ctx;if(!c||c.state!=="running"||!OPT.s)return;if(!this.b||this.c!==c){this.c=c;this.b=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=this.b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+t0;s.buffer=this.b;q.type=type;q.frequency.setValueAtTime(f,t);if(f2)q.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q);q.connect(g);g.connect(AU.sfx);s.start(t,Math.random()*.4,d+.02)},
 boom(v=1){this.osc((f,t)=>{f.setValueAtTime(150,t);f.exponentialRampToValueAtTime(42,t+.16);f.exponentialRampToValueAtTime(30,t+1.1)},1.15,.95*v);this.osc((f,t)=>{f.setValueAtTime(300,t);f.exponentialRampToValueAtTime(60,t+.1)},.22,.5*v,"triangle");this.nz(.12,.5*v,900,120)},
 bonk(r=1,v=.5){this.osc((f,t)=>{f.setValueAtTime(760*r,t);f.exponentialRampToValueAtTime(410*r,t+.05)},.15,v);this.osc((f,t)=>f.setValueAtTime(1240*r,t),.06,v*.4,"triangle")},
 boing(r=1,v=.26){this.osc((f,t)=>{for(let i=0;i<13;i++)f.linearRampToValueAtTime((210+i*17+(i%2?115:-55)*(1-i/14))*r,t+.012+i*.028)},.42,v,"triangle")},
 slide(up,v=.2,d=.55){this.osc((f,t)=>{f.setValueAtTime(up?380:1700,t);f.exponentialRampToValueAtTime(up?1800:230,t+d)},d+.05,v)},
 horn(v=.22){for(const[t,d]of[[0,.10],[.14,.10],[.28,.55]])for(const m of[466,588,698])this.osc((f,q)=>{f.setValueAtTime(m*.94,q);f.linearRampToValueAtTime(m,q+.04);f.linearRampToValueAtTime(m*.98,q+d)},d,v*.6,"sawtooth",t)},
 toot(v=.4){this.osc((f,t)=>{for(let i=0;i<20;i++)f.setValueAtTime(rnd(68,132)-i*1.4,t+i*.018)},.38,v,"sawtooth")},
 /* 1.5.0 用户：「嘎嘎滴辣虾」太多、太吵。打仗时人声排队：普通的 16 秒最多一句，「嘎嘎」只留给打倒首领；big=1 是大场面，不受限 */
 voice(k,v=.9,r=1,t=0,big=0){if(!big&&typeof G!=="undefined"&&G){const n=performance.now();if(n-(this.vt||-1e9)<16000)return;this.vt=n}else this.vt=performance.now();AU.play(k==="laugh"?"laugh"+(1+Math.floor(Math.random()*3)):k,v,r,0,null,t)}};
const SCALE=[0,2,4,7,9,12,14,16,19,21,24,26,28,31,33];
const SND={
 /* 开炮：咚 + 奶瓶塞「啵」；炮越大越沉 */
 shot(n){if(lim("s",n>3?120:85))return;const p=n>8?.62:n>3?.8:n>1?.92:1.05;SX.osc((f,t)=>{f.setValueAtTime(260*p,t);f.exponentialRampToValueAtTime(58*p,t+.09)},.14,n>3?.5:.34);SX.osc((f,t)=>{f.setValueAtTime(420*p,t);f.exponentialRampToValueAtTime(1150*p,t+.05)},.07,.12);SX.nz(.05,.2,2600*p,300);if(n>8)AU.k("thud",.3,.8);},
 /* 过门（1.4.0 用户：越来越高、尖锐、吵）：不再往上爬，低低的「啵」，一直过门就自己变轻 */
 gate(){if(lim("g",120))return;const n=performance.now();this.gk=n-(this.gt||0)<700?Math.min(12,(this.gk||0)+1):0;this.gt=n;const f=[262,294,330,294][this.gi=((this.gi||0)+1)%4],v=.17*Math.pow(.86,this.gk)+.028;SX.osc((q,t)=>{q.setValueAtTime(f*.72,t);q.exponentialRampToValueAtTime(f*1.18,t+.07)},.13,v,"sine")},
 elite(){SX.horn(.16);AU.k("boss",.6,1.1);SX.boom(.6)},eldie(){SX.boom(1);AU.k("bigkill",.7,1);AU.k("glass",.5,.8);SX.voice(Math.random()<.5?"laugh":"andi",.9,1.05,.12)},
 /* 撞上：拳头 + 敲头 + 被撞飞的怪叫，连着打越来越高 */
 pop(x){if(lim("p",42))return;const n=performance.now();this.pk=n-(this.pt||0)<260?Math.min(20,(this.pk||0)+1):0;this.pt=n;const u=1+this.pk*.006,pan=clamp((x-2.5)/5,-.7,.7);AU.k(Math.random()<.25?"punchH":"punch",.4,1.1*u,pan);if(Math.random()<.35)SX.bonk(rnd(1.1,1.7)*u,.2);if(Math.random()<.05)SX.boing(rnd(1.1,1.7),.12)},
 big(){if(lim("bg",120))return;SX.boom(.7);AU.k("crit",.4,.9);AU.k("body",.6,.8);if(Math.random()<.4)SX.slide(0,.12,.6)},
 ihit(h){if(lim("i",55))return;AU.k("knock",.55,1+h*.35);AU.k("clank",.16,1.2+h*.5);SX.tone(300+h*620,.06,.08)},
 unlock(k){SX.boom(1);AU.k("glass",.8,.85);AU.k("bigkill",.5,1.1);[523,659,784,1047,1319].forEach((f,i)=>SX.tone(f,.26,.13,"triangle",.1+i*.065));AU.k("levelup",.5,1);SX.voice(Math.random()<.55?"laugh":"andi",1,rnd(1,1.12),.22)},
 clunk(){AU.k("clank",.7,.7);AU.k("thud",.7,.9);SX.boom(.45)},
 bomb(){SX.boom(1);AU.k("boomx",1,.75);AU.k("boomx",.7,1.1);SX.nz(1.1,.5,2400,90);SX.slide(0,.16,.8);SX.voice("laugh",1,1.15,.4)},
 ice(){AU.k("glass",.9,1.3);AU.k("glass",.6,.7);[2100,2600,3200].forEach((f,i)=>SX.tone(f,.4,.07,"sine",i*.07));SX.nz(.7,.2,6000,2000,"highpass")},
 giant(){if(lim("gi",250))return;SX.boom(.55);SX.toot(.3);SX.voice("laugh",.5,.62)},
 leak(){if(lim("l",110))return;SX.boom(.6);AU.k("rock",.8,.9);SX.tone(180,.3,.25,"sawtooth",0,55)},
 stomp(){SX.boom(.5);AU.k("thud",.6,.6)},wave(){SX.horn(.2);AU.k("sub",.6,.9)},
 boss(){SX.horn(.3);SX.osc((f,t)=>{f.setValueAtTime(52,t);f.linearRampToValueAtTime(36,t+1.4)},1.5,.7,"sawtooth",.5);AU.k("boss",.9,.9);SX.voice("laugh",1,.5,.7,1)},
 bhit(){if(lim("b",60))return;AU.k("punchH",.5,rnd(.7,.95));AU.k("body",.35,.8);if(Math.random()<.2)SX.bonk(rnd(.6,.9),.3)},
 bdie(){SX.boom(1);AU.k("bigkill",.9,.8);AU.k("boomx",1,.7);SX.slide(0,.2,1.1);SX.horn(.22);SX.voice("gaga",.85,.9,.3,1)},
 mile(i){AU.k("combo",.6,1+i*.05);for(let q=0;q<4;q++)SX.tone(523*Math.pow(1.0595,SCALE[Math.min(14,q*2+i)]),.16,.1,"triangle",q*.05)},
 win(){BGM.duck&&0;SX.horn(.28);[523,659,784,1047,784,1047,1319].forEach((f,i)=>SX.tone(f,.3,.14,"triangle",.5+i*.11));SX.nz(1.6,.16,1400,2200,"bandpass",.4);SX.voice(Math.random()<.5?"laugh":"andi",.95,1.05,.6,1)},
 lose(){SX.boom(.8);[392,349,311,233].forEach((f,i)=>SX.tone(f,.42,.2,"sawtooth",.15+i*.26));SX.toot(.35);SX.voice("laugh",.7,.62,1.1,1)},
 star(i){AU.k("bell",.7,1+i*.18);SX.boom(.4)},ui(){AU.k("click",.6,1)},buy(){AU.k("coins",.8,1);AU.k("levelup",.4,1.2)},bad(){SX.toot(.25)},heal(){SX.tone(880,.14,.08,"sine",0,1320)}};
