/* ===================== 奶蛙卡牌铺：TCG · 声音 =====================
   合成音效 + 奶蛙语音（vox.js 里的 mp3：笑声、「安迪」） */
const pick=a=>a[Math.floor(Math.random()*a.length)],rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>v<a?a:v>b?b:v;
/* ---------- 声音：合成音效 + 奶蛙语音（vox.js 里的 mp3） ---------- */
const AU={ctx:null,bufs:{},mute:(()=>{try{return!!localStorage.getItem("nwracing-mute")}catch(e){return false}})(),
 unlock(){if(this.ctx){if(this.ctx.state==="suspended")this.ctx.resume();return}try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=.8;this.master.connect(this.ctx.destination);this.sfx=this.ctx.createGain();this.sfx.gain.value=this.sfxVol;this.sfx.connect(this.master);setTimeout(()=>this.smpLoad(),0);this.loadVox()}catch(e){}},
 loadVox(){const V=window.__PV||{};for(const k in V){try{const b=Uint8Array.from(atob(V[k]),c=>c.charCodeAt(0)).buffer;this.ctx.decodeAudioData(b,d=>{this.bufs[k]=d},()=>{})}catch(e){}}},
 ok(){return this.ctx&&!this.mute},
 tone(f,d,type="square",v=.15,t0=0,slide=0){if(!this.ok())return;const c=this.ctx,t=c.currentTime+t0,o=c.createOscillator(),gn=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(gn);gn.connect(this.sfx);o.start(t);o.stop(t+d+.02)},
 noise(d,v=.2,t0=0,f=2000,q=1,type="bandpass",f2){if(!this.ok())return;const c=this.ctx,t=c.currentTime+t0,n=c.sampleRate*d|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q;const gn=c.createGain();gn.gain.setValueAtTime(v,t);gn.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(gn);gn.connect(this.sfx);s.start(t)},
 /* ---------- 背景音乐：合成的 lo-fi 小店循环（84 BPM） ---------- */
 bgOn:false,bgMode:"hall",
 /* 音量：音乐、音效分开（设置里调，存在本机） */
 ...(()=>{let v={m:.42,s:.85};try{Object.assign(v,JSON.parse(localStorage.getItem("nwracing-vol")||"{}"))}catch(e){}return{bgVol:v.m,sfxVol:v.s}})(),
 setVol(m,s){if(m!=null)this.bgVol=m;if(s!=null)this.sfxVol=s;try{localStorage.setItem("nwracing-vol",JSON.stringify({m:this.bgVol,s:this.sfxVol}))}catch(e){}if(this.ctx){if(this.bg)this.bg.gain.setTargetAtTime(this.mute?0:this.bgVol,this.ctx.currentTime,.1);if(this.sfx)this.sfx.gain.setTargetAtTime(this.sfxVol,this.ctx.currentTime,.05)}},
 /* 切换曲子：shop 小店 lo-fi / duel 对战 */
 /* 曲目：店铺三首轮换（圣诞期间多一首铃儿响叮当），拆包、交易所、擂台大厅、对战、擂主战各一首 */
 /* 2.3 对战曲的主旋律：两个轻微跑调的锯齿波 + 方波低八度，低通滤波，颤音 + 老磁带那样的慢摇晃 */
 wob(m,t,d,v){const c=this.ctx,out=this.bg;if(!c||!out)return;const f=440*Math.pow(2,(m-69)/12),g=c.createGain(),lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(900,t);lp.frequency.linearRampToValueAtTime(2400,t+.06);lp.frequency.exponentialRampToValueAtTime(1100,t+d);lp.Q.value=3;
  const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=5.2;lg.gain.value=14;lfo.connect(lg);const wow=c.createOscillator(),wg=c.createGain();wow.frequency.value=.35;wg.gain.value=18;wow.connect(wg);
  const os=[["sawtooth",-8,1],["sawtooth",9,1],["square",-1200,.5]].map(([ty,dt,a])=>{const o=c.createOscillator(),og=c.createGain();o.type=ty;o.frequency.value=f;o.detune.value=dt;lg.connect(o.detune);wg.connect(o.detune);og.gain.value=a;o.connect(og);og.connect(lp);return o});
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.setValueAtTime(v*.8,t+Math.max(.04,d-.08));g.gain.linearRampToValueAtTime(0,t+d+.12);lp.connect(g);g.connect(out);
  const end=t+d+.2;[lfo,wow,...os].forEach(o=>{o.start(t);o.stop(end)})},
 SHOPS:["shop","jazz","isle"],shopI:0,
 isShop(m){return m==="shop"||m==="jazz"||m==="isle"||m==="xmas"},
 shopList(){return(typeof xmasOn==="function"&&xmasOn())?["xmas",...this.SHOPS]:this.SHOPS},
 bgmMode(m){if(m==="shop"){if(this.isShop(this.bgMode))return;const L=this.shopList();m=L[this.shopI%L.length]}
  if(this.bgMode===m)return;this.bgMode=m;this.bgStep=0;if(this.bg&&this.ctx){const g=this.bg.gain,c=this.ctx;g.cancelScheduledValues(c.currentTime);g.setTargetAtTime(.02,c.currentTime,.08);g.setTargetAtTime(this.mute?0:this.bgVol,c.currentTime+.5,.3)}},
 shopNext(){const L=this.shopList();this.shopI=(this.shopI+1)%L.length;const m=L[this.shopI];this.bgMode="";this.bgmMode(m)},
 bgmStart(){if(!this.ctx||this.bgOn)return;this.bgOn=true;const c=this.ctx;if(!this.bg){this.bg=c.createGain();this.bg.gain.value=0;const lp=c.createBiquadFilter();lp.type="lowpass";lp.frequency.value=3200;this.bg.connect(lp);lp.connect(this.master)}
  this.bg.gain.cancelScheduledValues(c.currentTime);this.bg.gain.setTargetAtTime(this.mute?0:this.bgVol,c.currentTime,.8);
  const spb=60/104/2;this.bgT=Math.max(this.bgT||0,c.currentTime+.1);this.bgStep=this.bgStep||0;
  const CH=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59],[46,50,53,57],[45,48,52,55],[43,47,50,53],[48,52,55,60]],BS=[41,40,38,36,34,33,31,36],PEN=[72,74,76,79,81,84];
  const nf=m=>440*Math.pow(2,(m-69)/12);
  const ins=(n,m,t,d,v)=>this.ib&&this.ib[n]&&Object.keys(this.ib[n]).length>=1&&this.note(n,m,t,d,v,this.bg,.25);
  const ep=(m,t,d,v)=>{if(ins(this.bgMode==="duel"?"pizzicato_strings":(m>=72?"kalimba":"marimba"),m,t,Math.min(d,2.2),v*(this.bgMode==="duel"?3.2:2.6)))return;const o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain();o.type="sine";o2.type="triangle";o.frequency.value=nf(m);o2.frequency.value=nf(m)*2.001;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(v*.35,t+.4);g.gain.exponentialRampToValueAtTime(.0008,t+d);const g2=c.createGain();g2.gain.value=.18;o.connect(g);o2.connect(g2);g2.connect(g);g.connect(this.bg);o.start(t);o2.start(t);o.stop(t+d+.05);o2.stop(t+d+.05)};
  const kick=t=>{const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(42,t+.18);g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);g.connect(this.bg);o.start(t);o.stop(t+.3)};
  const hat=(t,v)=>{const n=c.sampleRate*.05|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type="highpass";f.frequency.value=7000;g.gain.value=v;s.connect(f);f.connect(g);g.connect(this.bg);s.start(t)};
  const snare=(t,v)=>{const n=c.sampleRate*.16|0,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type="bandpass";f.frequency.value=1800;f.Q.value=.7;g.gain.value=v;s.connect(f);f.connect(g);g.connect(this.bg);s.start(t)};
  const bass=(m,t,d,v)=>{if(ins("acoustic_bass",m+12,t,d,v*2.4))return;const o=c.createOscillator(),g=c.createGain(),f=c.createBiquadFilter();o.type="sawtooth";o.frequency.value=nf(m);f.type="lowpass";f.frequency.value=420;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(f);f.connect(g);g.connect(this.bg);o.start(t);o.stop(t+d+.02)};
  /* 对战曲：126 BPM，A 小调（Am F G E），低音八分音符推着走 */
  const DCH=[[57,60,64],[53,57,60],[55,59,62],[52,56,59]],DB=[45,41,43,40],DLEAD=[69,72,76,74,72,71,69,76];
  const tick=()=>{if(!this.bgOn)return;while(this.bgT<c.currentTime+.3){
    const SG=this.SONGS[this.bgMode];if(SG){const sp=60/SG.bpm/2,st=this.bgStep,t=this.bgT,nb=SG.ch.length,bar=(st>>3)%nb,b=st%8,sw=b%2?sp*(SG.sw||0):0,pass=Math.floor(st/(nb*8));
     const C=SG.ch[bar],R=SG.bs[bar];
     if(SG.pad&&b===0)C.forEach((m,k)=>ins(SG.pad,m,t+k*.01,sp*8,SG.pv||.12));
     if(SG.cp&&SG.cp.includes(b))C.forEach((m,k)=>ins(SG.ci,m+(SG.co||0),t+sw+k*.008,sp*(SG.cd||1.5),SG.cv||.14)||ep(m,t+sw,sp*1.5,.03));
     if(SG.arp){const n=C[(SG.arpP||[0,1,2,1,0,1,2,1])[b]%C.length]+(SG.arpO||12);ins(SG.arp,n,t+sw,sp*2.5,SG.av||.14)}
     const bo=SG.bp[b];if(bo!=null)bass(R+bo,t+sw,sp*(SG.bd||1.6),SG.bv||.16);
     const dr=SG.dr||{};if(dr.k&&dr.k[b]==="x")kick(t);if(dr.s&&dr.s[b]!==".")snare(t+sw,dr.s[b]==="o"?.06:.16);if(dr.h&&dr.h[b]!==".")hat(t+sw,dr.h[b]==="o"?.055:.028);
     if(dr.b&&dr.b[b]!=="."){hat(t+sw,.05);hat(t+sw+.03,.03)}if(dr.w&&dr.w[b]==="x")ins("woodblock",dr.wm||76,t+sw,.1,.22);
     if(SG.tp&&SG.tp[b]==="x")ins("timpani",R<36?R+12:R,t,sp*3,.5);
     const ML=SG.mel[bar%SG.mel.length],mn=ML[b];
     if(mn>0){let k=1;while(b+k<8&&ML[b+k]===-1)k++;const alt=SG.mi2&&pass%2===1;const inst=alt?SG.mi2:SG.mi;if(inst==="wob")this.wob(mn+(alt?SG.mo2||0:0),t+sw,sp*k*.92,alt?(SG.mv2||SG.mv):SG.mv);else if(!ins(inst,mn+(alt?SG.mo2||0:0),t+sw,sp*k*.95,alt?(SG.mv2||SG.mv):SG.mv))ep(mn,t+sw,sp*k,.045);if(SG.dbl&&!alt)ins(SG.dbl,mn+12,t+sw+.01,sp*k*.8,SG.dv||.1)}
     if(SG.spk&&b===6&&Math.random()<.5)ins(SG.spk,pick(C)+24,t+sw,sp*2,.1);
     this.bgStep++;this.bgT+=sp;if(this.isShop(this.bgMode)&&this.bgStep>=nb*8*(SG.loops||3))this.shopNext();continue}
    if(this.bgMode==="duel"){const sp=60/126/2,st=this.bgStep,t=this.bgT,bar=(st>>3)%4,b=st%8;
     bass(DB[bar],t,sp*.9,.16);if(b%2===0)kick(t);hat(t,b%2?.03:.05);if(b===2||b===6)snare(t,.22);if(b===3||b===7)ins("woodblock",72,t,.1,.25);
     if(b===0||b===3)DCH[bar].forEach((m,k)=>ep(m,t+k*.006,sp*(b?1.4:2.2),.035));
     if((st>>5)%2===1&&b%2===0)ep(DLEAD[(st>>1)%8]+(bar===3?-1:0),t,sp*1.6,.03);
     this.bgStep++;this.bgT+=sp;continue}
    /* 店铺曲：104 BPM，前 8 小节是一段好记的主旋律（马林巴 + 卡林巴），后 8 小节换成对位和零星的装饰音，循环 */
    const st=this.bgStep,t=this.bgT,bar=(st>>3)%8,b=st%8,sw=b%2?spb*.14:0,sec=(st>>6)%2;
    const MEL=[[81,0,79,77,0,77,79,81],[79,0,76,72,0,76,79,0],[77,0,74,69,0,72,74,77],[76,0,72,67,0,72,76,79],[77,0,81,79,77,0,74,0],[76,0,72,0,69,72,76,0],[74,0,71,67,0,71,74,77],[76,0,79,0,84,0,0,0]];
    if(b===0)CH[bar].forEach((m,k)=>ep(m,t+k*.012,spb*6,.04));
    if(b===3||b===6)CH[bar].slice(1).forEach((m,k)=>ep(m,t+sw+k*.008,spb*1.6,.022));
    const bn=b===0?BS[bar]:b===3?BS[bar]+7:b===5?BS[bar]+12:b===6?BS[bar]:0;
    if(bn&&!ins("acoustic_bass",bn+12,t+sw,spb*(b?1.6:2.6),.36)){const o=c.createOscillator(),g=c.createGain();o.type="sine";o.frequency.value=nf(bn);g.gain.setValueAtTime(.0001,t+sw);g.gain.linearRampToValueAtTime(.2,t+sw+.02);g.gain.exponentialRampToValueAtTime(.001,t+sw+spb*2);o.connect(g);g.connect(this.bg);o.start(t+sw);o.stop(t+sw+spb*2.2)}
    if(b===0||b===4||(b===7&&bar%2))kick(t);hat(t+sw,b%2?.045:.03);if(b===2||b===6)snare(t,.1);if(b===7&&bar===7)snare(t,.14);
    const mn=MEL[bar][b];
    if(!sec&&mn){if(!ins("marimba",mn,t+sw,spb*1.6,.5))ep(mn,t+sw,spb*1.6,.05);ins("kalimba",mn+12,t+sw+.01,spb*1.2,.16)}
    if(sec){if(b%2===0&&MEL[bar][b])ep(MEL[bar][b]-12,t,spb*2.2,.035);if(b===6&&Math.random()<.6)ep(pick(PEN)+12,t+sw,spb*2,.022)}
    this.bgStep++;this.bgT+=spb;if(this.bgStep>=256)this.shopNext()}this.bgTimer=setTimeout(tick,90)};tick()},
 bgmStop(){this.bgOn=false;clearTimeout(this.bgTimer);if(this.bg)this.bg.gain.setTargetAtTime(0,this.ctx.currentTime,.3)},
 duck(sec=2){if(!this.bg)return;const c=this.ctx,g=this.bg.gain;g.cancelScheduledValues(c.currentTime);g.setTargetAtTime(.04,c.currentTime,.05);g.setTargetAtTime(this.mute?0:this.bgVol,c.currentTime+sec,.6)},
 setMute(m){this.mute=m;try{localStorage.setItem("nwracing-mute",m?"1":"")}catch(e){}if(this.bg)this.bg.gain.setTargetAtTime(m?0:this.bgVol,this.ctx.currentTime,.1)},
 /* ---------- 采样引擎（做法和奶蛙之塔一样） ----------
   采样每种有多个变体轮着放，音高微微浮动；同一个声音 30 毫秒内最多叠两层；带一点小混响；
   乐器采样按 MIDI 音高弹（就近取样再变速） */
 smpLoad(){if(this.smpOk||!this.ctx)return;this.smpOk=1;const c=this.ctx;this.sb={};this.sn={};this.sl={};this.sg={};this.ib={};
  const dec=(b64,cb)=>{try{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const p=c.decodeAudioData(u.buffer,cb,()=>{});if(p&&p.then)p.then(cb).catch(()=>{})}catch(e){}};
  const W=window.__PS||{};for(const k in W){const m=/^([a-zA-Z]+?)(\d*)$/.exec(k);if(m[2]!=="")this.sn[m[1]]=Math.max(this.sn[m[1]]||0,+m[2]+1);dec(W[k],b=>{this.sb[k]=b})}
  const I=Object.assign({},window.__PI||{},window.__PI2||{});for(const n in I){this.ib[n]={};for(const mm in I[n])dec(I[n][mm],b=>{this.ib[n][mm]=b})}
  try{this.rev=c.createGain();const d1=c.createDelay(),d2=c.createDelay(),f1=c.createGain(),f2=c.createGain(),lp=c.createBiquadFilter(),o=c.createGain();d1.delayTime.value=.083;d2.delayTime.value=.127;f1.gain.value=.32;f2.gain.value=.28;lp.type="lowpass";lp.frequency.value=3200;o.gain.value=.45;
   this.rev.connect(lp);lp.connect(d1);lp.connect(d2);d1.connect(f1);f1.connect(d1);d2.connect(f2);f2.connect(d2);d1.connect(o);d2.connect(o);o.connect(this.master)}catch(e){}},
 sKey(k){if(this.sb[k])return k;const n=this.sn[k];if(!n)return null;let i=Math.floor(Math.random()*n);if(n>1&&i===this.sl[k])i=(i+1)%n;this.sl[k]=i;return this.sb[k+i]?k+i:(this.sb[k+"0"]?k+"0":null)},
 /* k 采样名；vol 音量；rate 音高；dt 延迟；o:{jit 音高浮动, lp 低通, pan 左右, wet 混响} */
 smp(k,vol=.5,rate=1,dt=0,o={}){if(!this.ok())return false;this.smpLoad();const key=this.sKey(k);if(!key)return false;const c=this.ctx,at=c.currentTime+dt;
  this.gate=this.gate||{};const g0=this.gate[k];if(g0&&Math.abs(at-g0.t)<.03){g0.n++;if(g0.n>2)return true;vol*=.7}else this.gate[k]={t:at,n:0};
  try{const s=c.createBufferSource();s.buffer=this.sb[key];const j=o.jit==null?.06:o.jit;s.playbackRate.value=rate*(1-j+Math.random()*j*2);const g=c.createGain();g.gain.value=vol*((window.__PSG||{})[key]||1);let n=s;
   if(o.lp){const f=c.createBiquadFilter();f.type="lowpass";f.frequency.value=o.lp;n.connect(f);n=f}n.connect(g);let out=g;if(o.pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=o.pan;g.connect(p);out=p}
   out.connect(this.sfx);if(this.rev&&o.wet!==0){const w=c.createGain();w.gain.value=o.wet==null?.18:o.wet;out.connect(w);w.connect(this.rev)}s.start(at)}catch(e){return false}return true},
 /* 乐器：inst 名字，m MIDI 音高，at 绝对时间，dur 时长，vol 音量，dest 输出（默认音效） */
 note(inst,m,at,dur,vol,dest,wet=.22){const I=this.ib&&this.ib[inst];if(!I)return false;const ks=Object.keys(I);if(!ks.length)return false;let k=+ks[0];for(const x of ks)if(Math.abs(+x-m)<Math.abs(k-m))k=+x;
  const c=this.ctx;try{const s=c.createBufferSource();s.buffer=I[k];s.playbackRate.value=Math.pow(2,(m-k)/12);const g=c.createGain();g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.006);g.gain.setValueAtTime(vol,at+Math.max(.01,dur*.6));g.gain.exponentialRampToValueAtTime(.001,at+dur+.25);
   s.connect(g);g.connect(dest||this.sfx);if(this.rev&&wet){const w=c.createGain();w.gain.value=wet;g.connect(w);w.connect(this.rev)}s.start(at);s.stop(at+dur+.3)}catch(e){return false}return true},
 mel(inst,notes,gap,vol,dt=0,dur){if(!this.ok())return false;this.smpLoad();const t=this.ctx.currentTime+dt;let ok=true;notes.forEach((m,i)=>{if(m>0&&!this.note(inst,m,t+i*gap,dur||Math.max(.3,gap*3),vol))ok=false});return ok},
 clip(k,v=1,rate=1,t0=0){if(!this.ok())return;let b=this.bufs[k];if(!b){const alt=Object.keys(this.bufs).filter(x=>x.startsWith(k));if(alt.length)b=this.bufs[pick(alt)]}if(!b)return;const c=this.ctx,s=c.createBufferSource();s.buffer=b;s.playbackRate.value=rate;const gn=c.createGain();gn.gain.value=v;s.connect(gn);gn.connect(this.sfx||this.master);s.start(c.currentTime+t0)},
};

/* ---------- 曲库（8 步一小节；旋律里 0 休止、-1 延长） ---------- */
AU.SONGS={
 /* 奶蛙弹珠赛跑：大厅，钢鼓 + 拨弦，轻快 */
 hall:{bpm:104,sw:.10,ch:[[55,59,62],[52,55,59],[60,64,67],[54,57,62],[55,59,62],[59,62,66],[60,64,69],[54,57,62]],bs:[31,40,36,38,31,35,33,38],bp:[0,null,null,7,null,null,12,null],bd:1.4,bv:.15,ci:"orchestral_harp",cp:[0,2,3,5,6],cd:1.1,cv:.13,mi:"marimba",mv:.40,mi2:"vibraphone",mo2:0,mv2:.34,
  mel:[[74,-1,0,71,74,-1,79,-1],[76,-1,74,71,67,-1,0,0],[72,-1,0,76,79,-1,76,72],[74,-1,-1,-1,69,71,72,0],[74,-1,0,71,74,-1,83,-1],[78,-1,0,74,71,-1,74,78],[76,-1,79,-1,76,72,69,72],[74,-1,-1,-1,0,0,62,66]],dr:{k:"x.....x.",s:"....o...",h:"........",w:"x.xx..x."}},
 /* 横穿美国：公路片味道，拨弦走低音，口哨一样的高音 */
 tour:{bpm:126,sw:.05,ch:[[55,59,62],[55,59,62],[60,64,67],[55,59,62],[52,55,59],[60,64,67],[50,54,57],[50,54,57]],bs:[31,31,36,31,40,36,38,38],bp:[0,null,12,null,7,null,12,null],bd:.9,bv:.17,ci:"pizzicato_strings",cp:[1,3,5,7],cd:.5,cv:.20,mi:"steel_drums",mv:.26,mi2:"vibraphone",mo2:12,mv2:.30,mel:[[71,-1,74,71,67,-1,0,62],[67,-1,71,-1,74,-1,-1,0],[76,-1,74,72,71,-1,72,-1],[74,-1,-1,-1,0,0,71,72],[74,-1,79,-1,78,-1,74,-1],[76,-1,72,-1,67,0,72,74],[69,-1,-1,66,69,-1,74,-1],[72,-1,69,-1,0,0,0,0]],dr:{k:"x..xx...",s:"..x...x.",h:"xoxoxoxo",w:"....x..x"}},
 /* 比赛：A 小调，马蹄「哒哒哒」的节奏，定音鼓和小号 */
 race:{bpm:172,ch:[[57,60,64,69],[53,57,60,65],[55,59,62,67],[52,56,59,64],[57,60,64,69],[60,64,67,72],[53,57,60,65],[52,56,59,64]],bs:[33,41,43,40,33,36,41,40],bp:[0,null,0,0,12,null,0,7],bd:.8,bv:.18,pad:"string_ensemble_1",pv:.10,ci:"pizzicato_strings",cp:[0,2,3,4,6,7],cd:.4,cv:.15,mi:"trumpet",mv:.30,mi2:"string_ensemble_1",mo2:0,mv2:.30,tp:"x.xx....",
  mel:[[69,-1,69,69,76,-1,-1,74],[72,-1,69,-1,65,-1,0,0],[67,-1,67,67,74,-1,-1,72],[71,-1,68,-1,64,-1,0,0],[69,-1,72,-1,76,-1,81,-1],[79,-1,-1,76,72,-1,76,79],[77,-1,-1,76,74,-1,72,-1],[71,-1,-1,-1,76,-1,0,0]],dr:{k:"x.xxx.xx",s:"..x...x.",h:"xoxxxoxx"}},
 /* 爵士小店：颤音琴 + 电钢琴，摇摆 */
 jazz:{bpm:96,sw:.3,ch:[[53,57,60,64],[54,57,60,62],[55,58,62,65],[52,55,58,60],[55,57,60,64],[54,57,60,62],[55,58,62,65],[53,57,60,62]],bs:[29,26,31,24,33,26,31,24],
  bp:[0,null,4,null,7,null,9,null],bd:1.8,bv:.15,ci:"electric_piano_1",cp:[1,5],cd:1.2,cv:.16,mi:"vibraphone",mv:.4,mi2:"electric_piano_1",mo2:0,mv2:.34,
  mel:[[72,-1,76,77,79,-1,77,76],[74,-1,72,-1,69,-1,0,0],[70,72,74,-1,77,-1,74,72],[70,-1,67,-1,64,0,67,0],[72,-1,76,-1,79,77,76,74],[78,-1,74,-1,72,-1,69,0],[74,-1,77,-1,76,74,72,70],[69,-1,-1,-1,0,0,72,0]],
  dr:{k:"x...x...",s:"..o...o.",h:"x.ox.xo."},loops:3},
 /* 海岛小铺：钢鼓 + 马林巴，卡利普索 */
 isle:{bpm:112,sw:.08,ch:[[60,64,67],[60,65,69],[59,62,67],[60,64,67],[57,60,64],[60,65,69],[59,62,67],[60,64,67]],bs:[36,41,43,36,45,41,43,36],
  bp:[0,null,null,7,null,null,12,null],bv:.17,ci:"marimba",cp:[2,6],cd:.8,cv:.2,mi:"steel_drums",mv:.34,mi2:"marimba",mo2:0,mv2:.42,
  mel:[[76,0,79,0,0,76,74,72],[77,-1,77,76,77,0,81,-1],[79,0,74,0,0,71,74,77],[76,-1,72,-1,0,0,0,0],[72,0,76,0,0,79,81,79],[77,-1,76,74,72,0,69,-1],[71,0,74,0,77,0,79,0],[84,-1,-1,0,79,0,72,0]],
  dr:{k:"x..x..x.",s:"....x...",h:"xoxoxoxo",w:"..x...x."},loops:3},
 /* 圣诞：铃儿响叮当（公版旋律），钟琴 + 雪橇铃 */
 xmas:{bpm:120,sw:.05,ch:[[60,64,67],[60,64,67],[60,64,67],[60,64,67],[60,65,69],[60,64,67],[62,66,69],[59,62,67],[60,64,67],[60,64,67],[60,64,67],[60,64,67],[60,65,69],[60,64,67],[59,62,67],[60,64,67]],
  bs:[36,36,36,36,41,36,38,43,36,36,36,36,41,36,43,36],bp:[0,null,7,null,0,null,7,null],bv:.17,ci:"pizzicato_strings",cp:[2,6],cd:.6,cv:.22,
  mi:"glockenspiel",mv:.3,dbl:"celesta",dv:.12,mi2:"music_box",mo2:0,mv2:.36,
  mel:[[76,-1,76,-1,76,-1,-1,-1],[76,-1,76,-1,76,-1,-1,-1],[76,-1,79,-1,72,-1,-1,74],[76,-1,-1,-1,-1,-1,-1,-1],[77,-1,77,-1,77,-1,-1,77],[77,-1,76,-1,76,-1,76,76],[76,-1,74,-1,74,-1,76,-1],[74,-1,-1,-1,79,-1,-1,-1],
   [76,-1,76,-1,76,-1,-1,-1],[76,-1,76,-1,76,-1,-1,-1],[76,-1,79,-1,72,-1,-1,74],[76,-1,-1,-1,-1,-1,-1,-1],[77,-1,77,-1,77,-1,-1,77],[77,-1,76,-1,76,-1,76,76],[79,-1,79,-1,77,-1,74,-1],[72,-1,-1,-1,0,0,0,0]],
  dr:{k:"x...x...",h:"........",b:"xxxxxxxx",s:"..o...o."},loops:2},
 /* 拆包：八音盒琶音 + 弦乐垫底，有点紧张、有点期待 */
 pack:{bpm:92,ch:[[57,60,64],[53,57,60],[60,64,67],[55,59,62]],bs:[33,29,36,31],bp:[0,null,null,null,null,null,null,null],bd:6,bv:.13,
  pad:"string_ensemble_1",pv:.09,arp:"music_box",arpP:[0,1,2,1,0,2,1,2],arpO:12,av:.16,mi:"glockenspiel",mv:.0,mel:[[0,0,0,0,0,0,0,0]],spk:"glockenspiel",dr:{k:"x..x...."}},
 /* 交易所：放克电钢琴 + 拨弦贝斯 */
 market:{bpm:100,sw:.12,ch:[[53,57,60,62],[53,55,59,62]],bs:[38,43],bp:[0,null,0,12,null,10,null,7],bd:.9,bv:.17,ci:"electric_piano_1",cp:[1,3,6],cd:.5,cv:.15,
  mi:"electric_piano_1",mv:.32,mi2:"vibraphone",mo2:0,mv2:.38,
  mel:[[74,0,77,0,0,79,77,74],[71,-1,0,74,-1,0,0,0],[69,0,72,74,0,77,0,74],[79,-1,-1,77,74,-1,0,0],[81,0,79,77,0,74,0,77],[79,-1,0,0,74,0,71,0],[74,0,77,0,81,-1,79,0],[77,-1,74,-1,-1,0,0,0]],
  dr:{k:"x..x..x.",s:"..x...x.",h:"xoxxxoxx"}},
 /* 擂台大厅：小号进行曲 */
 lobby:{bpm:112,ch:[[60,64,67],[60,65,69],[59,62,67],[60,64,67],[57,60,64],[60,65,69],[59,62,67],[59,62,67]],bs:[36,41,43,36,45,41,43,43],bp:[0,null,null,null,7,null,null,null],bv:.16,
  pad:"string_ensemble_1",pv:.08,ci:"pizzicato_strings",cp:[2,6],cd:.6,cv:.18,mi:"trumpet",mv:.3,mi2:"vibraphone",mo2:0,mv2:.36,tp:"x.......",
  mel:[[67,-1,72,-1,76,-1,-1,72],[77,-1,-1,76,74,-1,72,-1],[74,-1,79,-1,-1,-1,77,-1],[76,-1,-1,-1,72,0,67,0],[69,-1,72,-1,76,-1,-1,74],[77,-1,81,-1,-1,79,77,-1],[79,-1,-1,77,76,-1,74,-1],[74,-1,-1,-1,79,0,79,0]],
  dr:{k:"x...x...",s:"o.xxo.x.",h:"........"}},
 /* 擂主战：D 小调，弦乐 + 定音鼓 + 小号 */
 boss:{bpm:132,ch:[[50,53,57,62],[46,50,53,58],[48,52,55,60],[49,52,57,61]],bs:[38,34,36,33],bp:[0,0,12,0,0,12,0,0],bd:.8,bv:.17,
  pad:"string_ensemble_1",pv:.12,ci:"pizzicato_strings",cp:[0,3,6],cd:.5,cv:.2,mi:"trumpet",mv:.34,mi2:"string_ensemble_1",mo2:0,mv2:.2,tp:"x...x.x.",
  mel:[[74,-1,-1,77,76,-1,74,-1],[70,-1,-1,-1,0,0,70,72],[72,-1,-1,76,74,-1,72,-1],[73,-1,-1,-1,69,-1,-1,-1],[74,-1,77,-1,81,-1,-1,79],[77,-1,74,-1,70,-1,72,74],[76,-1,79,-1,76,-1,72,-1],[73,-1,-1,-1,76,-1,73,69]],
  dr:{k:"x...x.x.",s:"..x...x.",h:"xxxxxxxx"}},
};
/* ===================== 音效：采样 + 乐器（采样还没加载完时，用合成音兜底） ===================== */
const S_=(k,v,r,dt,o)=>AU.smp(k,v,r,dt,o),M_=(i,n,g,v,dt,d)=>AU.mel(i,n,g,v,dt,d);
const SFX={
 ui(){S_("click",.32,1.08)||AU.tone(880,.05,"triangle",.05)},
 tick(){S_("tick",.28)||AU.tone(1400,.03,"triangle",.04)},
 pop(){S_("click",.3,1.35)||AU.tone(900,.05,"triangle",.05,0,1.6)},
 /* 门铃：钢片琴叮咚 */
 door(){M_("celesta",[88,84],.16,.32,0,.9)||(AU.tone(1318,.12,"triangle",.12),AU.tone(1046,.22,"triangle",.12,.1));S_("knock",.12,1.3,0,{wet:.05})},
 tear(k){S_("whoosh",.08+k*.18,1.5+k*.5,0,{lp:2500+k*5000,jit:.1,wet:0})||AU.noise(.06,.08+k*.08,0,1800+k*3000,3)},
 rip(){S_("slash",.45,1.25);S_("whoosh",.35,.85,.02);M_("kalimba",[79,84],.06,.22,.08,.4)||AU.noise(.35,.35,0,800,1,"bandpass",5000)},
 flip(){S_("flip",.6)||(AU.noise(.05,.15,0,3000,2),AU.tone(660,.05,"triangle",.05))},
 slide(){S_("place",.38,.92);S_("whoosh",.12,1.3,0,{wet:0})||AU.noise(.18,.12,0,1200,1,"bandpass",400)},
 /* 预兆：低沉的一声 + 钢片琴颤音越爬越高 */
 omen(rk){S_("sub",.45,.9,0,{wet:.3});const top=rk>=5?12:rk>=4?9:6;for(let i=0;i<8;i++)AU.mel("celesta",[76+Math.round(i*top/7)],0,.1+i*.025,i*.085,.35);if(rk>=4)S_("whoosh",.28,.55,.2,{wet:.6});if(!AU.ib||!AU.ib.celesta)AU.tone(110,.9,"sine",.18,0,2)},
 rub(p){S_("place",.1+p/700,1.5+p/120,0,{jit:.12,wet:0})||AU.noise(.07,.07+p/1000,0,1800+p*30,1.5)},
 /* 翻出来：按稀有度一层层加料 */
 reveal(t){S_("place",.5,1);if(t==="BR"||t==="BUR"){M_("marimba",[60,64,67,72],.06,.4);S_("bell",.18,.8,.12,{wet:.5});return}if(t==="RSR"||t==="RSSR"){M_("celesta",[84,88,91,96,100,103,108],.04,.3,.55,.6);M_("kalimba",[72,76,79,84],.07,.3,.9);t=t==="RSR"?"FSR":"FSSR"}
  if(t==="UR"){M_("kalimba",[76,83],.07,.32)}
  if(t==="SR"||t==="FSR"){S_("gem",.5);M_("celesta",[76,79,84],.075,.38);S_("bell",.22,1.2,.18,{wet:.4})}
  if(t==="SSR"||t==="FSSR"){S_("bigkill",.5,1.05);S_("firew",.32,1,.12,{wet:.5});M_("celesta",[72,76,79,84,88],.06,.42,.05);M_("kalimba",[60,67,72],.0,.3,.05,1.6);S_("bell",.3,1,.35,{wet:.5});AU.duck&&AU.duck(1.8)}
  if(t==="FSR"||t==="FSSR"){M_("celesta",[88,91,96,100,103],.045,.25,.4,.5);S_("gem",.35,1.4,.45)}
  if(!AU.ib||!AU.ib.celesta){const R={R:[523],UR:[523,659],SR:[523,659,784],SSR:[523,659,784,1046],FSR:[659,784,988,1318],FSSR:[784,988,1175,1568,2093]}[t]||[523];R.forEach((f,i)=>AU.tone(f,.25,"triangle",.1,i*.07))}},
 coin(){S_("coins",.42)||AU.tone(1568,.06,"triangle",.08);M_("kalimba",[88],0,.16,.03,.3)},
 kaching(){S_("coins",.55);S_("coin",.35,1,.08);M_("marimba",[72,76,79,84],.06,.34)||[1046,1318,1568,2093].forEach((f,i)=>AU.tone(f,.1,"triangle",.07,i*.05))},
 cheer(){AU.noise(1.2,.18,0,1500,.6);S_("firew",.28,1,.05,{wet:.5});AU.clip("laugh",.7,1.05,.05);AU.clip("nage",.8,1,.7)},
 boo(){S_("thud",.32,.9);M_("marimba",[67,63,60],.13,.3)||AU.tone(220,.3,"sawtooth",.06,0,.6)},
 gift(){S_("gem",.38,1.2);M_("celesta",[79,83,86],.06,.3)||[784,988,1175].forEach((f,i)=>AU.tone(f,.12,"triangle",.1,i*.06))},
 levelup(){S_("levelup",.5);M_("marimba",[60,64,67,72,76],.07,.38)||[523,659,784,1046,1318].forEach((f,i)=>AU.tone(f,.18,"triangle",.08,i*.08))},
 miss(){S_("thud",.38,.95);M_("marimba",[64,60],.14,.3)},
 /* 对战 */
 energy(){S_("gem",.28,1.5,0,{wet:.3});M_("kalimba",[84],0,.22,.02,.4)},
 hit(dmg,weak){S_(weak?"punchH":"punch",.55,dmg>=80?.85:1);if(dmg>=60)S_("impact",.42,1,.02);if(weak){S_("crit",.5,1,.05,{wet:.4});AU.duck&&AU.duck(.8)}},
 ko(){S_("kill",.55);S_("thud",.4,.8,.1)||AU.tone(200,.3,"sawtooth",.06,0,.5)},
 coinflip(){S_("coin",.45,1.1);S_("coin",.3,1.3,.18)},
};

