/* ---------- 声音：奶蛙之塔里的真实音效（CC0） + 合成的牌声
   吸取奶蛙之塔的教训：
   1. iPhone/iPad 静音键会把网页声音当铃声 → 告诉系统这是「播放」
   2. 切到后台再回来，有的手机声音会坏掉 → 发现异常就整套重建
   3. 每次点屏幕都检查一次声音是不是还在 */
try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
const AU={ctx:null,buf:{},on:true,vol:.85,fxVol:1,bad:0};
function auBuild(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;const c=new AC;AU.ctx=c;
 const comp=c.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=4;comp.connect(c.destination);
 AU.out=c.createGain();AU.out.gain.value=AU.vol;AU.out.connect(comp);AU.fx=c.createGain();AU.fx.gain.value=AU.fxVol;AU.fx.connect(AU.out);AU.nb=null;
 c.onstatechange=()=>{if(AU.ctx===c&&c.state!=="running"&&!document.hidden&&!AU.sus)AU.bad=1};
 sxLoad();if(c.resume)c.resume().catch(()=>{});if(typeof muReset==="function")muReset();return c}
function auRebuild(){const old=AU.ctx;AU.ctx=null;try{old&&old.close&&old.close().catch(()=>{})}catch(e){}AU.bad=0;auBuild()}
function au(){if(!AU.ctx){try{auBuild()}catch(e){}return AU.ctx}if(document.hidden)return AU.ctx;
 if(AU.bad){auRebuild();return AU.ctx}
 if(AU.ctx.state!=="running"){AU.ctx.resume().catch(()=>{});clearTimeout(AU._chk);AU._chk=setTimeout(()=>{if(AU.ctx&&AU.ctx.state!=="running"&&!document.hidden)AU.bad=1},400)}return AU.ctx}
document.addEventListener("visibilitychange",()=>{const c=AU.ctx;if(!c)return;if(document.hidden){AU.hidAt=Date.now();AU.sus=1;c.suspend&&c.suspend().catch(()=>{})}else{if(Date.now()-(AU.hidAt||0)>800)AU.bad=1;c.resume&&c.resume().then(()=>{AU.sus=0}).catch(()=>{});AU.sus=0;au()}});
addEventListener("pageshow",e=>{if(e.persisted&&AU.ctx)AU.bad=1});
addEventListener("pagehide",()=>{if(AU.ctx)AU.bad=1});
addEventListener("blur",()=>{AU.blurAt=Date.now()});addEventListener("focus",()=>{if(AU.ctx&&AU.blurAt&&Date.now()-AU.blurAt>800)AU.bad=1;AU.blurAt=0});
setInterval(()=>{const n=Date.now();if(AU.beat&&n-AU.beat>2500&&AU.ctx)AU.bad=1;AU.beat=n},1000);   // 页面被冻过（计时器断了一大截）
["pointerdown","touchend","click","keydown"].forEach(ev=>addEventListener(ev,()=>au(),true));
function sxLoad(){const W=window.__NP_SX||{};for(const k in W){if(AU.buf[k])continue;try{const bin=atob(W[k]);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);AU.ctx.decodeAudioData(a.buffer,b=>AU.buf[k]=b,()=>{})}catch(e){}}}
function sx(k,vol=1,rate=1,delay=0){const c=AU.ctx;if(!c||!AU.on)return;let b=AU.buf[k];if(!b){const alt=Object.keys(AU.buf).filter(x=>x.startsWith(k));if(alt.length)b=AU.buf[alt[Math.floor(Math.random()*alt.length)]]}if(!b)return;
 const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=vol;s.connect(g);g.connect(AU.fx||AU.out);s.start(c.currentTime+delay)}
function tone(f,d=.08,type="triangle",v=.1,f2,delay=0){const c=AU.ctx;if(!c||!AU.on)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(AU.fx||AU.out);o.start(t);o.stop(t+d+.02)}
/* 合成的牌声：纸牌「啪」= 一小段过滤过的噪声 */
function nzb(){const c=AU.ctx;if(!AU.nb||AU.nb.sampleRate!==c.sampleRate){const n=c.sampleRate,b=c.createBuffer(1,n,n),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;AU.nb=b}return AU.nb}
function noise(t,d,v,type,f,q=1,f2){const c=AU.ctx;if(!c||!AU.on)return;const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=nzb();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(fl);fl.connect(g);g.connect(AU.fx||AU.out);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
function snap(delay=0,v=.35,f=3200){const c=AU.ctx;if(!c)return;const t=c.currentTime+delay;noise(t,.035,v,"bandpass",f*(.85+Math.random()*.3),1.4);noise(t,.012,v*.6,"highpass",6000)}
const SFX={
 pick:()=>{snap(0,.32,3600);sx("place",.28,1.3)},unpick:()=>{snap(0,.22,2600)},
 deal:i=>{snap(i*.045,.26,3000+i*60);if(i%3===0)sx("card",.18,1.1,i*.045)},
 shuffle:()=>{for(let i=0;i<16;i++)snap(i*.028+Math.random()*.01,.16+.1*Math.sin(i/16*Math.PI),2600+Math.random()*1400)},
 slide:()=>sx("whoosh",.3,1.3),
 slam:()=>{const c=AU.ctx;if(!c)return;snap(0,.45,2400);tone(130,.12,"sine",.28,55);noise(c.currentTime,.09,.18,"lowpass",900)},
 foeplay:n=>{for(let i=0;i<Math.min(n||2,6);i++)snap(.1+i*.05,.22,2200)},
 boom:()=>{const c=AU.ctx;if(!c)return;const t=c.currentTime;tone(95,.7,"sine",.55,28);noise(t,.9,.5,"lowpass",2400,.7,120);noise(t,.18,.3,"highpass",2000);sx("thud",.6,.7)},
 freeze:()=>{tone(1800,.25,"sine",.07,2600);tone(2400,.3,"triangle",.05,3400,.05);sx("glass",.35,1.6,.03)},
 mud:()=>{const c=AU.ctx;if(!c)return;noise(c.currentTime,.28,.3,"lowpass",700,4,120);noise(c.currentTime+.12,.22,.22,"lowpass",500,4,90)},
 burn:()=>{const c=AU.ctx;if(!c)return;noise(c.currentTime,.5,.28,"bandpass",900,.8,2600);tone(300,.3,"sawtooth",.05,120)},
 peek:()=>{snap(0,.3,2000);sx("flip",.35,1.3)},
 chip:n=>{sx("tick",.5,1+n*.08);tone(700+n*55,.05,"square",.03)},
 mult:n=>{sx("knock",.6,1+n*.05);tone(240+n*30,.08,"sawtooth",.035)},
 xmult:()=>{sx("glass",.6,1.2);tone(520,.16,"triangle",.07,1040)},
 // 2.4 消除声更响：咚 + 宝石声 + 按家族音高的三连音，连着消越来越高
 burst:(f,n)=>{const c=AU.ctx;if(!c)return;const k=Math.min(4,Math.max(0,(n||1)-1)),base=[523,659,587,698,784][f||0]*Math.pow(1.122,k);
  tone(150,.16,"sine",.32,60);sx("combo",.75,1+k*.06);sx("gem",.85,1+k*.08,.04);[0,1,2].forEach(i=>tone(base*[1,1.25,1.5][i],.14,"triangle",.09,null,.05+i*.065));tone(base*2,.3,"sine",.06,base*3,.25)},
 beat:()=>{sx("punchH",.5,1);sx("bell",.35,1.4,.05)},
 coin:()=>sx("coin",.6,1),coins:()=>sx("coins",.6,1),
 flip:()=>{snap(0,.3,2400);sx("flip",.5,1)},shine:()=>{sx("levelup",.45,1.3);sx("bell",.3,1.6,.08)},
 click:()=>sx("click",.5,1),bad:()=>{sx("thud",.6,.8);tone(160,.22,"sawtooth",.06,80)},
 /* 伙伴连锁：五声音阶一级级往上爬 */
 chain:n=>{const sc=[0,2,4,7,9];const k=n-1;const m=72+sc[k%5]+12*Math.floor(k/5);const fq=440*Math.pow(2,(Math.min(m,103)-69)/12);tone(fq,.18,"triangle",.09);tone(fq*2,.12,"sine",.04,null,.02);if(n%5===0)sx("bell",.4,1+n*.03)},
 bigBomb:lv=>{const c=AU.ctx;if(!c)return;const t=c.currentTime;tone(70,1.1,"sine",.6,22);noise(t,1.3,.55,"lowpass",3000,.7,90);noise(t+.05,.4,.35,"highpass",1500);sx("thud",.7,.55);for(let i=0;i<lv;i++)tone(220*Math.pow(1.26,i),.35,"sawtooth",.05,null,.12+i*.07);sx("levelup",.45,.8+lv*.08,.15+lv*.07)},
 rocket:()=>{SFX.bigBomb(5);for(let i=0;i<6;i++)sx("bell",.35,1+i*.15,.25+i*.08);sx("tri",.5,1.4,.7)},
 longHand:n=>{for(let i=0;i<n;i++)tone(523*Math.pow(1.122,i),.16,"triangle",.06,null,i*.045);sx("whoosh",.35,1.1)},
 score:()=>sx("combo",.55,1),win:()=>{sx("levelup",.6,1);sx("tri",.5,1.2,.15)}};
