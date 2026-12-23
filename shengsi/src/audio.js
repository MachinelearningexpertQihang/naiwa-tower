/* ============ 声音：奶蛙·勇者之歌 ============
   全部 WebAudio 现场合成（不占包体）。
   音乐：仿 30 年代爵士大乐队 / 拉格泰姆（老式横版射击那种味道），每个地方一首自己的曲子：
     主页「勇者之歌」、大地图、异世界小卖部、风暴海（手风琴海盗小调）、水墨山河（古筝 + 二胡 + 大鼓）、
     雾山遗迹（低音铜管 + 特雷门琴）、茶杯精（热爵士单簧管）、神龛（钟琴）、跑酷关（木琴摇摆）
   Boss 战按阶段加层：一阶段节奏组 + 主奏，二阶段加铜管齐奏，三阶段加快、升调、全员上
   音效：每个都由 2–4 层叠出来（瞬态 + 本体 + 尾巴），关键的进混响
   语音：奶蛙笑声、安迪（vox.js 里的 mp3） */
const AU={ctx:null,out:null,sfx:null,mus:null,rev:null,nb:null,vox:{},on:true,musOn:true,MV:.5,
 unlock(){try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}if(this.ctx&&this.ctx.state!=="closed"){if(this.ctx.state!=="running")this.ctx.resume().catch(()=>{});return}try{const C=window.AudioContext||window.webkitAudioContext;const c=this.ctx=new C();
  // 总线：音乐 / 音效 → 压缩 → 输出；混响做成一个共享发送
  const lim=c.createDynamicsCompressor();lim.threshold.value=-8;lim.knee.value=6;lim.ratio.value=6;lim.attack.value=.003;lim.release.value=.15;lim.connect(c.destination);this.out=lim;
  this.sfx=c.createGain();this.sfx.gain.value=.85;this.sfx.connect(lim);
  // 音乐总线：轻微的「老唱片」高频衰减 + 自己的压缩，听起来更像一支乐队
  const mc=c.createDynamicsCompressor();mc.threshold.value=-18;mc.ratio.value=3;mc.attack.value=.01;mc.release.value=.2;
  const tone_=c.createBiquadFilter();tone_.type="highshelf";tone_.frequency.value=6500;tone_.gain.value=-5;
  this.mus=c.createGain();this.mus.gain.value=this.MV;this.mus.connect(tone_);tone_.connect(mc);mc.connect(lim);
  const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=n;
  // 混响：程序生成的房间（前段密集反射 + 指数尾巴），像小舞台
  const L=c.sampleRate*1.8,ir=c.createBuffer(2,L,c.sampleRate);for(let ch=0;ch<2;ch++){const q=ir.getChannelData(ch);for(let i=0;i<L;i++){const k=i/L;q[i]=(Math.random()*2-1)*Math.pow(1-k,2.6)*(i<c.sampleRate*.012?.4:1)}}
  this.rev=c.createConvolver();this.rev.buffer=ir;const rg=c.createGain();rg.gain.value=.32;const rf=c.createBiquadFilter();rf.type="lowpass";rf.frequency.value=5200;this.rev.connect(rf);rf.connect(rg);rg.connect(lim);
  const V=window.__PV||{};for(const k in V){try{const b=atob(V[k]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);c.decodeAudioData(a.buffer,buf=>this.vox[k]=buf,()=>{})}catch(e){}}
  MUS.start()}catch(e){this.on=false}},
 now(){return this.ctx?this.ctx.currentTime:0}};
const mtof=m=>440*Math.pow(2,(m-69)/12);
function tone(f,o={}){const c=AU.ctx;if(!c||!AU.on)return;const t=(o.at||c.currentTime)+(o.dl||0);const os=c.createOscillator(),gn=c.createGain();os.type=o.type||"square";os.frequency.setValueAtTime(f,t);
 if(o.to)os.frequency.exponentialRampToValueAtTime(Math.max(20,o.to),t+(o.glide||o.d||.1));if(o.det)os.detune.value=o.det;const a=o.a||.002,d=o.d||.1,v=o.v||.15;
 gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(v,t+a);gn.gain.exponentialRampToValueAtTime(.0004,t+a+d);os.connect(gn);gn.connect(o.bus||AU.sfx);if(o.wet)gn.connect(AU.rev);os.start(t);os.stop(t+a+d+.05)}
function noise(o={}){const c=AU.ctx;if(!c||!AU.on)return;const t=(o.at||c.currentTime)+(o.dl||0);const s=c.createBufferSource(),f=c.createBiquadFilter(),gn=c.createGain();s.buffer=AU.nb;s.loop=true;
 f.type=o.ft||"bandpass";f.frequency.setValueAtTime(o.f||1200,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+(o.d||.1));f.Q.value=o.q||1;const a=o.a||.002,d=o.d||.1,v=o.v||.2;
 gn.gain.setValueAtTime(0,t);gn.gain.linearRampToValueAtTime(v,t+a);gn.gain.exponentialRampToValueAtTime(.0004,t+a+d);s.connect(f);f.connect(gn);gn.connect(o.bus||AU.sfx);if(o.wet)gn.connect(AU.rev);s.start(t,Math.random()*1.5);s.stop(t+a+d+.05)}
function vox(k,v=.9,rate=1){const c=AU.ctx,b=AU.vox[k];if(!c||!b||!AU.on)return;const s=c.createBufferSource(),gn=c.createGain();s.buffer=b;s.playbackRate.value=rate;gn.gain.value=v;s.connect(gn);gn.connect(AU.sfx);s.start();MUS.duck(.35,b.duration/rate)}

/* ================= 乐器（都画在音乐总线上） ================= */
// 带滤波包络的通用音色：osc 列表 → 低通（包络）→ 音量包络
function voice(t,f,d,v,o){const c=AU.ctx;const g=c.createGain(),lp=c.createBiquadFilter();lp.type="lowpass";lp.Q.value=o.q||.7;
 const f0=o.cut||2000,f1=o.cut2||f0;lp.frequency.setValueAtTime(f0,t);if(f1!==f0)lp.frequency.exponentialRampToValueAtTime(Math.max(60,f1),t+(o.fd||d));
 const a=o.a||.005,rel=o.r||.08;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);
 if(o.sus!=null){g.gain.setTargetAtTime(v*o.sus,t+a,o.dec||.1);g.gain.setTargetAtTime(0,t+d,rel/3)}else g.gain.exponentialRampToValueAtTime(.0005,t+a+d);
 lp.connect(g);g.connect(AU.mus);if(o.wet)g.connect(AU.rev);
 for(const[type,mul,det,amp]of o.osc){const os=c.createOscillator(),og=c.createGain();os.type=type;os.frequency.setValueAtTime(f*mul,t);os.detune.value=det||0;
  if(o.vib&&d>.22){const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=o.vib[0];lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(o.vib[1],t+Math.min(.25,d*.5));lfo.connect(lg);lg.connect(os.detune);lfo.start(t);lfo.stop(t+d+rel+.1)}
  if(o.slide)os.frequency.setValueAtTime(f*mul*Math.pow(2,o.slide/12),t),os.frequency.exponentialRampToValueAtTime(f*mul,t+.06);
  og.gain.value=amp==null?1:amp;os.connect(og);og.connect(lp);os.start(t);os.stop(t+a+d+rel+.2)}}
const INS={
 bass:(t,m,d,v)=>{voice(t,mtof(m),Math.min(d,.5),v*.55,{osc:[["triangle",1],["sine",.5,0,.6],["square",1,0,.12]],cut:900,cut2:300,fd:.25,a:.004})},
 tuba:(t,m,d,v)=>{voice(t,mtof(m),d*.9,v*.42,{osc:[["sawtooth",1],["sawtooth",1,8],["sine",.5,0,.7]],cut:500,cut2:260,a:.03,sus:.6,dec:.12})},
 piano:(t,m,d,v)=>{voice(t,mtof(m),Math.min(1.2,d*1.6),v*.16,{osc:[["triangle",1],["triangle",2,4,.35],["square",1,-6,.12],["sine",3,0,.12]],cut:3400,cut2:900,fd:.5,a:.002,wet:1})},
 brass:(t,m,d,v)=>{voice(t,mtof(m),d,v*.13,{osc:[["sawtooth",1,-7],["sawtooth",1,7],["square",.5,0,.25]],cut:700,cut2:2600,fd:.07,a:.03,sus:.75,dec:.2,q:1.4,vib:[5.5,14],wet:1,slide:-1})},
 trumpet:(t,m,d,v)=>{voice(t,mtof(m),d,v*.12,{osc:[["sawtooth",1],["square",1,5,.3]],cut:1100,cut2:3600,fd:.05,a:.02,sus:.8,dec:.15,q:2,vib:[6,18],wet:1,slide:-.6})},
 clar:(t,m,d,v)=>{voice(t,mtof(m),d,v*.12,{osc:[["square",1],["triangle",2,3,.2]],cut:2200,a:.025,sus:.85,dec:.2,vib:[5.2,16],wet:1})},
 accord:(t,m,d,v)=>{voice(t,mtof(m),d,v*.09,{osc:[["sawtooth",1,-9],["square",1,9,.7],["sawtooth",2,0,.25]],cut:1800,a:.03,sus:.9,dec:.2,vib:[7,9],q:1.1})},
 xylo:(t,m,d,v)=>{voice(t,mtof(m),.28,v*.2,{osc:[["sine",1],["sine",4.01,0,.25],["triangle",2,0,.2]],cut:6000,a:.001,wet:1})},
 bell:(t,m,d,v)=>{voice(t,mtof(m),1.6,v*.12,{osc:[["sine",1],["sine",2.76,0,.35],["sine",5.4,0,.12]],cut:7000,a:.001,wet:1})},
 zheng:(t,m,d,v)=>{voice(t,mtof(m),.9,v*.2,{osc:[["triangle",1],["sawtooth",1,3,.25],["sine",2,0,.3]],cut:4200,cut2:700,fd:.4,a:.001,wet:1,slide:.4})},
 erhu:(t,m,d,v)=>{voice(t,mtof(m),d,v*.11,{osc:[["sawtooth",1],["sawtooth",1,6,.5]],cut:1600,a:.06,sus:.85,dec:.2,q:3,vib:[6.5,28],wet:1,slide:-1.2})},
 theremin:(t,m,d,v)=>{voice(t,mtof(m),d,v*.13,{osc:[["sine",1],["triangle",1,0,.25]],cut:3000,a:.09,sus:.9,dec:.3,vib:[6,35],wet:1,slide:-2})},
 organ:(t,m,d,v)=>{voice(t,mtof(m),d,v*.05,{osc:[["sine",1],["sine",2,0,.5],["sine",4,0,.25],["square",.5,0,.15]],cut:2400,a:.05,sus:.9,dec:.3,wet:1})},
 pad:(t,m,d,v)=>{voice(t,mtof(m),d,v*.05,{osc:[["sawtooth",1,-12],["sawtooth",1,12],["triangle",.5]],cut:900,a:.4,sus:.9,dec:.5,wet:1})}};
// 鼓组
const DR={
 kick(t,v=1){tone(130,{type:"sine",to:42,glide:.12,d:.16,v:.5*v,at:t,bus:AU.mus});noise({f:180,d:.03,v:.12*v,ft:"lowpass",at:t,bus:AU.mus})},
 snare(t,v=1){noise({f:2400,q:.6,d:.12,v:.22*v,at:t,bus:AU.mus});tone(210,{type:"triangle",to:150,d:.06,v:.14*v,at:t,bus:AU.mus})},
 brush(t,v=1){noise({f:3200,q:.4,d:.16,v:.07*v,a:.03,at:t,bus:AU.mus})},
 hat(t,v=1){noise({f:9000,q:.9,d:.025,v:.07*v,ft:"highpass",at:t,bus:AU.mus})},
 ohat(t,v=1){noise({f:8000,q:.9,d:.18,v:.06*v,ft:"highpass",at:t,bus:AU.mus})},
 ride(t,v=1){noise({f:7200,q:3,d:.28,v:.045*v,at:t,bus:AU.mus});tone(5200,{type:"square",d:.08,v:.006*v,at:t,bus:AU.mus})},
 crash(t,v=1){noise({f:6000,q:.5,d:1.3,v:.14*v,ft:"highpass",at:t,bus:AU.mus,wet:1})},
 tom(t,m,v=1){tone(mtof(m),{type:"sine",to:mtof(m)*.6,glide:.2,d:.25,v:.28*v,at:t,bus:AU.mus})},
 taiko(t,v=1){tone(90,{type:"sine",to:50,glide:.25,d:.4,v:.45*v,at:t,bus:AU.mus,wet:1});noise({f:300,d:.12,v:.15*v,ft:"lowpass",at:t,bus:AU.mus})},
 sleigh(t,v=1){for(let k=0;k<3;k++)noise({f:9000+k*1200,q:6,d:.05,v:.035*v,at:t+k*.012,bus:AU.mus});tone(2637,{type:"sine",d:.08,v:.01*v,at:t,bus:AU.mus})},
 block(t,v=1){tone(1250,{type:"sine",d:.04,v:.08*v,at:t,bus:AU.mus});tone(2600,{type:"sine",d:.02,v:.03*v,at:t,bus:AU.mus})},
 timp(t,m,v=1){tone(mtof(m),{type:"sine",d:.7,v:.3*v,at:t,bus:AU.mus,wet:1});noise({f:mtof(m)*2,q:2,d:.3,v:.08*v,at:t,bus:AU.mus})}};

/* ================= 和弦 / 旋律记谱 =================
   和弦：Dm A7 Gm7 Fmaj7 Bb6 Edim …（每个 2 拍或 4 拍）
   旋律：每小节 8 个八分音符位，空格分开；音名如 d5 f#4 bb4；「-」延长上一个音；「.」休止 */
const NN={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
function pn(s){const m=/^([a-g])([#b]?)(-?\d)$/.exec(s);if(!m)return null;return 12*(+m[3]+1)+NN[m[1]]+(m[2]==="#"?1:m[2]==="b"?-1:0)}
const QL={"":[0,4,7],"m":[0,3,7],"7":[0,4,7,10],"m7":[0,3,7,10],"maj7":[0,4,7,11],"6":[0,4,7,9],"m6":[0,3,7,9],"dim":[0,3,6,9],"aug":[0,4,8],"sus":[0,5,7],"9":[0,4,7,10,14]};
function chd(s){const m=/^([A-G])([#b]?)(.*)$/.exec(s);const r=NN[m[1].toLowerCase()]+(m[2]==="#"?1:m[2]==="b"?-1:0);return{r,q:QL[m[3]]||QL[""]}}
function mel(str){const out=[];let bar=0;for(const b of str.trim().split("|")){const tk=b.trim().split(/\s+/);let last=null;tk.forEach((x,i)=>{const pos=bar*8+i;if(x==="-"){if(last)last.len++}else if(x==="."){last=null}else{last={pos,m:pn(x),len:1};out.push(last)}});bar++}return{ev:out,bars:bar}}

/* ================= 曲库 ================= */
const SONGS={
 title:{bpm:128,sw:.6,key:0,chords:"Dm Dm Bb A7 Dm Dm Gm A7 F F C C Bb Gm A7 A7",
  mel:mel("d5 - f5 a5 - g5 f5 e5|d5 - - . a4 - d5 e5|f5 - g5 f5 e5 d5 c#5 d5|e5 - - - . . a4 .|d5 - f5 a5 - c6 bb5 a5|g5 - - . f5 e5 d5 e5|f5 - e5 d5 c#5 - e5 -|d5 - - - . . . .|f5 - a5 c6 - a5 f5 g5|a5 - - . g5 f5 e5 f5|g5 - e5 c5 - e5 g5 a5|g5 - - - . . . .|bb5 - a5 g5 f5 - d5 -|g5 - f5 e5 d5 - bb4 -|a4 - c#5 e5 g5 - e5 c#5|a5 - - - . . . ."),lead:"trumpet",lead2:"clar",style:"swing"},
 map:{bpm:118,sw:.62,chords:"F F D7 D7 G7 G7 C7 C7 F A7 Dm Bb F C7 F C7",
  mel:mel("a4 c5 f5 a5 - g5 f5 d5|c5 - - . a4 bb4 b4 c5|d5 - f#5 a5 - c6 a5 f#5|g5 - - . . d5 e5 f5|g5 - bb5 g5 e5 - c5 d5|e5 - g5 e5 c5 - bb4 -|a4 - c5 e5 g5 - bb5 g5|a5 - - - . . c5 .|a4 c5 f5 a5 - g5 f5 e5|c#5 - e5 g5 - f5 e5 d5|a5 - f5 d5 - a4 d5 f5|f5 - d5 bb4 - d5 f5 -|a5 - c6 a5 g5 f5 e5 f5|g5 - - . c5 d5 e5 g5|f5 - - . c6 - a5 -|f5 - - - . . . ."),lead:"clar",style:"rag"},
 shop:{bpm:92,sw:.66,chords:"Cmaj7 Am7 Dm7 G7 Em7 A7 Dm7 G7",
  mel:mel("e5 - g5 b5 - a5 g5 e5|c5 - - - . . a4 c5|d5 - f5 a5 - g5 f5 d5|b4 - - - . . g4 b4|e5 - g5 b5 - d6 c6 b5|a5 - g5 e5 c#5 - . .|d5 - e5 f5 a5 - g5 f5|e5 - - - . . . ."),lead:"piano",style:"lounge"},
 sea:{bpm:146,sw:.58,chords:"Dm Dm A7 A7 Dm Dm Gm A7 F F C C Bb Bb A7 A7",
  mel:mel("a4 - d5 - d5 e5 f5 d5|a4 - d5 - d5 e5 f5 -|e5 - c#5 - a4 - c#5 e5|g5 - f5 - e5 - c#5 -|a4 - d5 - d5 e5 f5 d5|a5 - - g5 f5 - d5 -|bb4 - d5 g5 - f5 e5 d5|c#5 - - - . . a4 -|c5 - f5 - f5 g5 a5 f5|c6 - - a5 f5 - c5 -|e5 - g5 - c6 - bb5 a5|g5 - - - e5 - c5 -|d5 - f5 bb5 - a5 g5 f5|d5 - - . bb4 - d5 f5|e5 - g5 bb5 - a5 g5 e5|a5 - - - . . . ."),lead:"accord",lead2:"brass",style:"shanty"},
 ink:{bpm:136,sw:.5,chords:"Am Am G G F F G Em Am Am C C D D Em Em",
  mel:mel("a4 - c5 d5 e5 - g5 e5|d5 - c5 a4 - - . .|g4 - a4 c5 d5 - e5 d5|c5 - a4 g4 - - . .|a4 - c5 d5 e5 - a5 g5|e5 - d5 e5 - - . .|d5 - e5 g5 a5 - g5 e5|e5 - - - . . . .|a5 - g5 e5 d5 - e5 g5|a5 - - - c6 - a5 -|g5 - e5 d5 c5 - d5 e5|g5 - - - . . . .|a5 - c6 a5 g5 - e5 g5|a5 - - - d5 - e5 -|g5 - e5 d5 b4 - d5 e5|e5 - - - . . . ."),lead:"erhu",lead2:"zheng",style:"taiko"},
 rock:{bpm:124,sw:.55,chords:"Em Em C C Am Am B7 B7 Em Em G G Am C B7 B7",
  mel:mel("e5 - - - g5 - f#5 e5|b4 - - - . . . .|e5 - - - g5 - a5 b5|c6 - b5 a5 g5 - . .|a5 - - - c6 - b5 a5|e5 - - - . . . .|d#5 - f#5 - a5 - f#5 d#5|b4 - - - . . . .|e5 - - - b5 - - .|g5 - f#5 e5 - - . .|d5 - - - g5 - b5 d6|b5 - - - . . . .|c6 - b5 a5 - - e5 .|e6 - d6 c6 - - g5 .|f#5 - a5 - c6 - b5 a5|b5 - - - . . . ."),lead:"theremin",lead2:"tuba",style:"march"},
 cup:{bpm:172,sw:.62,chords:"Bb Bb G7 G7 C7 C7 F7 F7 Bb Bb7 Eb Ebm Bb G7 C7 F7",
  mel:mel("d5 f5 bb5 - a5 - f5 d5|c5 - bb4 - . . f4 g4|b4 - d5 f5 - g5 f5 d5|g5 - - - . . . .|e5 g5 c6 - bb5 - g5 e5|d5 - c5 - . . g4 a4|c5 - eb5 f5 - a5 g5 f5|f5 - - - . . . .|d5 f5 bb5 - d6 - bb5 ab5|g5 - f5 - eb5 - d5 c5|eb5 - g5 bb5 - c6 bb5 g5|gb5 - - - . . . .|f5 - d5 bb4 - d5 f5 g5|b4 - d5 f5 - g5 - .|e5 - g5 bb5 - g5 e5 c5|f5 - - - . . . ."),lead:"clar",lead2:"trumpet",style:"hot"},
 shrine:{bpm:84,sw:.5,chords:"Am Am F F C C G E7",
  mel:mel("e5 - a5 - b5 - c6 -|b5 - - - a5 - - -|c6 - - - b5 - a5 -|e5 - - - - - - -|g5 - e5 - g5 - c6 -|b5 - g5 - - - - -|d5 - g5 - b5 - d6 -|g#5 - - - - - - -"),lead:"bell",style:"calm"},
 map2:{bpm:112,sw:.6,chords:"D D Bm Bm G G A7 A7 D D7 G Gm D B7 Em A7",
  mel:mel("f#5 - a5 d6 - c#6 b5 a5|f#5 - - . d5 e5 f#5 -|d5 - f#5 b5 - a5 f#5 d5|b4 - - - . . a4 b4|d5 - g5 b5 - a5 g5 e5|c#5 - e5 g5 - f#5 e5 c#5|a4 - c#5 e5 g5 - e5 c#5|d5 - - - . . a4 .|f#5 - a5 d6 - f#6 e6 d6|c6 - - - . . a5 .|b5 - g5 d5 - g5 b5 d6|bb5 - - - . . . .|a5 - f#5 d5 - f#5 a5 -|d#5 - f#5 a5 - b5 - .|g5 - e5 c#5 - e5 g5 b5|a5 - - - . . . ."),lead:"bell",lead2:"clar",style:"rag"},
 snow:{bpm:168,sw:.62,chords:"Em Em Am Am B7 B7 Em E7 Am Am Em Em F#7 F#7 B7 B7",
  mel:mel("e5 g5 b5 - a5 g5 f#5 e5|d#5 - f#5 - b4 - . .|e5 a5 c6 - b5 a5 g5 e5|c6 - - - . . . .|b4 d#5 f#5 - a5 - f#5 d#5|e5 - g5 b5 - e6 - .|c6 - a5 e5 - a5 c6 e6|d6 - c6 b5 a5 - . .|e6 - d6 b5 - g5 e5 g5|b5 - - - . . . .|g5 - e5 b4 - e5 g5 b5|e6 - - - . . . .|f#5 - a#5 c#6 - e6 c#6 a#5|f#5 - - - . . . .|b5 - a5 f#5 d#5 - b4 d#5|e5 - - - . . . ."),lead:"xylo",lead2:"brass",style:"sleigh"},
 lava:{bpm:150,sw:.55,chords:"Cm Cm Cm Cm Ab Ab G7 G7 Cm Cm Fm Fm Ab Bb G7 G7",
  mel:mel("c5 - - eb5 - g5 - .|f5 - eb5 c5 - - . .|c5 - - eb5 - g5 - c6|bb5 - g5 - . . . .|ab5 - - g5 - f5 - eb5|d5 - - - b4 - . .|g5 - f5 - eb5 - d5 -|b4 - - - g4 - . .|c6 - - bb5 - g5 - eb5|g5 - - - . . . .|f5 - ab5 c6 - f6 - .|eb6 - c6 - ab5 - . .|ab5 - c6 eb6 - c6 - ab5|bb5 - d6 f6 - d6 - bb5|b5 - d6 f6 - d6 - b5|g5 - - - . . . ."),lead:"trumpet",lead2:"tuba",style:"jungle"},
 icedrag:{bpm:132,sw:.5,chords:"Bm Bm G G Em Em F#7 F#7 Bm Bm D D Em G F#7 F#7",
  mel:mel("b5 - - a5 f#5 - d5 -|f#5 - - - e5 - d5 -|b4 - d5 g5 - f#5 e5 d5|e5 - - - . . . .|g5 - - f#5 e5 - b4 -|e5 - - g5 - b5 - .|a#5 - - - f#5 - c#6 -|f#6 - - - . . . .|b5 - d6 - f#6 - e6 d6|c#6 - - - b5 - a5 -|d6 - - c#6 b5 - a5 f#5|a5 - - - . . . .|g5 - b5 - e6 - d6 c#6|b5 - g5 - e5 - g5 -|f#5 - a#5 - c#6 - e6 -|f#6 - - - . . . ."),lead:"bell",lead2:"organ",style:"march"},
 forge:{bpm:158,sw:.55,chords:"Dm Dm Bb Bb Gm Gm A7 A7 Dm Dm F F Bb Gm A7 A7",
  mel:mel("d5 - f5 a5 - d6 - .|c6 - a5 - f5 - . .|bb5 - - a5 - g5 - f5|d5 - - - . . . .|g5 - bb5 d6 - c6 bb5 a5|g5 - - - e5 - . .|c#5 - e5 a5 - c#6 - .|a5 - - - . . . .|d6 - - c6 - a5 - f5|d5 - - - f5 - a5 -|c6 - - a5 - f5 - c5|f5 - - - . . . .|bb5 - d6 f6 - d6 - bb5|g5 - bb5 d6 - bb5 - g5|a5 - c#6 e6 - g6 - e6|d6 - - - . . . ."),lead:"trumpet",lead2:"erhu",style:"jungle"},
 rungun:{bpm:160,sw:.6,chords:"G G E7 E7 A7 A7 D7 D7 G G7 C Cm G E7 A7 D7",
  mel:mel("b4 d5 g5 - b5 - g5 d5|e5 - d5 b4 - g4 a4 b4|g#5 - - e5 - d5 b4 g#4|a4 - - - . . e5 f5|g5 - c#5 e5 - g5 - a5|bb5 - a5 g5 e5 - c#5 -|f#5 - a5 - c6 - a5 f#5|d5 - - - . . . .|b4 d5 g5 - b5 - d6 b5|f5 - - - . . . .|e5 g5 c6 - e6 - c6 g5|eb5 - - - . . . .|d5 - g5 - b5 - d6 -|g#5 - e5 - b4 - g#4 -|c#5 - e5 g5 - e5 c#5 a4|d5 - - - . . . ."),lead:"xylo",lead2:"clar",style:"swing"}};

/* ================= 音乐调度 ================= */
const MUS={song:"none",lvl:1,step:0,next:0,tm:null,bpm:120,fadeV:1,
 start(){if(this.tm)return;this.next=AU.now()+.1;this.tm=setInterval(()=>this.sched(),35)},
 set(song,lvl){if(song==="fight")song=this.song;   // 只改阶段
  if(song!==this.song){const c=AU.ctx;this.song=song;this.step=0;if(c)this.next=Math.max(this.next,c.currentTime+.06);if(song!=="none"&&c&&lvl&&lvl>1)DR.crash(c.currentTime+.05)}
  if(lvl!=null&&lvl!==this.lvl){const up=lvl>this.lvl;this.lvl=lvl;if(up&&AU.ctx){const t=AU.ctx.currentTime+.02;DR.crash(t,1.2);DR.timp(t,38,1);DR.timp(t+.18,45,1)}}},
 duck(v,d){if(!AU.ctx)return;const t=AU.now(),G_=AU.mus.gain;G_.cancelScheduledValues(t);G_.setTargetAtTime(AU.MV*v,t,.03);G_.setTargetAtTime(AU.musOn?AU.MV:0,t+d,.25)},
 sched(){const c=AU.ctx;if(!c||c.state!=="running")return;const S=SONGS[this.song];if(!S){this.next=c.currentTime+.05;return}
  const bpm=S.bpm*(this.lvl>=3?1.08:1),e8=60/bpm/2;
  while(this.next<c.currentTime+.22){const s=this.step;const sw=s%2?(S.sw-.5)*2*e8:0;   // 摇摆：反拍往后推
   if(AU.musOn)try{this.play(S,s,this.next+sw,e8)}catch(e){}this.step++;this.next+=e8}},
 play(S,s,t,e8){const L=this.lvl,nb=S.mel.bars,bar=Math.floor(s/8)%nb,i=s%8,beat=i>>1,on=i%2===0;
  const ch=S.chords.split(" "),C=chd(ch[bar%ch.length]),Cn=chd(ch[(bar+1)%ch.length]);
  const tr=(L>=3&&S.style!=="calm"?2:0)+(S.key||0);   // 三阶段升调
  const root=36+((C.r+tr)%12);   // 低音区
  const st=S.style;
  // ---- 节奏组 ----
  if(st==="swing"||st==="hot"||st==="rag"){
   if(st==="rag"){// 拉格泰姆跨步钢琴：1、3 拍低音，2、4 拍和弦
    if(on&&(beat===0||beat===2))INS.piano(t,root+12+(beat===2?C.q[2]:0)-12,e8*2,.9);
    if(on&&(beat===1||beat===3))C.q.slice(0,3).forEach(k=>INS.piano(t,60+((C.r+tr+k)%12),e8*1.4,.55));
    if(on)DR.brush(t,beat%2?1:.6);if(!on)DR.hat(t,.5);if(on&&beat===0)DR.kick(t,.6)}
   else{// 摇摆鼓 + 行进贝斯 + 钢琴切分和弦
    if(on)DR.ride(t,beat%2?1:.75);else if(i===3||i===7)DR.ride(t,.55);
    if(on&&beat%2===1)DR.hat(t,.9);
    if(on&&(beat===0||(L>=2&&beat===2)))DR.kick(t,.75);
    if(on&&beat===3&&(bar%2===1||L>=2))DR.snare(t,.55);
    if(st==="hot"&&on&&beat%2===1)DR.snare(t,.35);
    if(on){const walk=[0,C.q[1],C.q[2],(Cn.r-C.r+12)%12-1];INS.bass(t,root+walk[beat]-(walk[beat]>9?12:0),e8*2,1)}
    if((i===1&&bar%2===0)||i===4||(L>=2&&i===7))C.q.forEach(k=>INS.piano(t,60+((C.r+tr+k)%12),e8,.5))}}
  else if(st==="sleigh"){if(on)DR.ride(t,beat%2?1:.7);if(!on)DR.sleigh(t,.8);else DR.sleigh(t,.5);if(on&&(beat===0||beat===2))DR.kick(t,.8);if(on&&beat%2===1)DR.snare(t,.6);
   if(on){const walk=[0,C.q[1],C.q[2],(Cn.r-C.r+12)%12-1];INS.bass(t,root+walk[beat]-(walk[beat]>9?12:0),e8*2,1)}if(i===1||i===5)C.q.forEach(k=>INS.piano(t,60+((C.r+tr+k)%12),e8,.45))}
  else if(st==="jungle"){const tp=[1,0,1,1,0,1,0,1];if(tp[i])DR.tom(t,[45,43,45,47,43,45,41,43][i],.9);if(i===0||i===4)DR.kick(t,1);if(i===2||i===6)DR.snare(t,.7);if(!on)DR.hat(t,.6);
   if(on)INS.tuba(t,root+[0,0,3,5][beat],e8*1.6,1);if(i===3||i===7)C.q.slice(0,3).forEach(k=>INS.brass(t,60+((C.r+tr+k)%12),e8*.8,.6))}
  else if(st==="shanty"){// 海盗小调：嗒——嗒嗒的进行曲节奏 + 大号
   if(on&&beat%2===0)INS.tuba(t,root+(beat===2?7:0),e8*1.6,1);
   if(on&&beat%2===1)C.q.forEach(k=>INS.accord(t,57+((C.r+tr+k)%12),e8*.9,.45));
   if(on&&beat===0)DR.kick(t,.9);if(on&&beat===2)DR.kick(t,.6);if(on&&beat%2===1)DR.snare(t,.6);if(!on)DR.hat(t,.5);if(L>=2&&i===7)DR.snare(t,.3)}
  else if(st==="taiko"){// 大鼓 + 古筝分解和弦
   if(i===0||i===3||(L>=2&&i===6))DR.taiko(t,i===0?1:.7);if(on)DR.block(t,beat===0?1:.5);if(L>=3&&!on)DR.hat(t,.6);
   if(on)INS.bass(t,root+(beat===2?7:0),e8*2,.8);
   {const arp=[0,1,2,1,0,2,1,2];const k=C.q[arp[i]%C.q.length];INS.zheng(t,57+((C.r+tr+k)%12)+(i>3?12:0),e8,.35)}}
  else if(st==="march"){// 低沉进行曲：定音鼓 + 大号固定低音
   if(on){INS.tuba(t,root+[0,7,0,7][beat]-12+12,e8*1.8,1)}
   if(on&&(beat===0||beat===2))DR.timp(t,38+((C.r+tr)%12),.7);if(on&&beat===3)DR.snare(t,.4);if(!on&&L>=2)DR.snare(t,.18);
   if(i===0)C.q.forEach(k=>INS.organ(t,52+((C.r+tr+k)%12),e8*8,1))}
  else if(st==="lounge"){if(on)DR.brush(t,beat%2?1:.5);if(on&&beat===0)DR.kick(t,.4);if(on)INS.bass(t,root+[0,C.q[1],C.q[2],7][beat],e8*2,.8);if(i===1||i===5)C.q.forEach(k=>INS.piano(t,60+((C.r+tr+k)%12),e8*1.5,.35))}
  else if(st==="calm"){if(i===0)C.q.forEach(k=>INS.pad(t,52+((C.r+k)%12),e8*8,1));if(i===0)INS.bass(t,root,e8*6,.5);if(L>=2&&on)DR.block(t,.3)}
  // ---- 主旋律 ----
  const ev=S.mel.ev;const base=(Math.floor(s/8)%nb)*8+i;
  for(const n of ev)if(n.pos===base){const lead=INS[S.lead];const len=n.len*e8*.92;
   if(st==="calm"||L>=1||st!=="taiko")lead(t,n.m+tr,len,1);
   if(L>=2&&S.lead2){const l2=INS[S.lead2];l2(t,n.m+tr-12,len,.8)}   // 二阶段：铜管/低音齐奏
   if(L>=3){INS.brass(t,n.m+tr+(st==="calm"?0:7),len,.55)}}   // 三阶段：五度和声
  // 二阶段起：铜管齐奏重音（每两小节一句）
  if(L>=2&&st!=="calm"&&st!=="lounge"&&(i===0&&bar%2===0||i===3&&bar%4===1))C.q.slice(0,3).forEach(k=>INS.brass(t,60+((C.r+tr+k)%12),e8*(i===0?1.6:.7),.7));
  // 每 8 小节一个过门
  if(bar%8===7&&i>=4&&st!=="calm"&&st!=="lounge")DR.tom(t,[50,47,45,43][i-4],.8);
  if(bar%8===0&&i===0&&s>0&&st!=="calm")DR.crash(t,.6)}};

/* ================= 音效 ================= */
let _shotT=0;
const SFX={
 shoot(k){const t=AU.now();if(t-_shotT<.05)return;_shotT=t;
  if(k==="spread"){noise({f:2200,q:.7,d:.06,v:.13});tone(260,{type:"square",to:120,d:.05,v:.05});noise({f:7000,d:.02,v:.05})}
  else if(k==="bottle"){tone(520,{type:"triangle",to:980,d:.09,v:.08});noise({f:3000,f2:1200,d:.08,v:.05,q:3})}
  else{tone(1150+Math.random()*120,{type:"square",to:520,d:.03,v:.04});tone(300,{type:"triangle",to:160,d:.04,v:.05});noise({f:6000,d:.015,v:.05})}},
 hit(){tone(320+Math.random()*80,{type:"square",to:140,d:.035,v:.045});noise({f:3800,q:1.5,d:.025,v:.06})},
 bigHit(){tone(180,{type:"square",to:50,d:.2,v:.2});noise({f:1100,d:.22,v:.3,ft:"lowpass"});noise({f:5000,d:.06,v:.12})},
 jump(){tone(330,{type:"square",to:700,d:.07,v:.06});tone(660,{type:"triangle",to:1100,d:.05,v:.03,dl:.02})},
 land(){noise({f:450,d:.06,v:.12,ft:"lowpass"});tone(90,{type:"sine",d:.05,v:.08})},
 dash(){noise({f:700,f2:4800,d:.15,v:.2,q:1.5});tone(200,{type:"sawtooth",to:80,d:.12,v:.05});noise({f:300,d:.08,v:.08,ft:"lowpass",dl:.08})},
 parry(){tone(1568,{type:"square",d:.05,v:.12});tone(2093,{type:"square",d:.3,v:.12,dl:.04,wet:1});tone(3136,{type:"triangle",d:.5,v:.09,dl:.08,wet:1});tone(4186,{type:"sine",d:.6,v:.05,dl:.12,wet:1});noise({f:8000,d:.1,v:.12})},
 hurt(){tone(480,{type:"sawtooth",to:110,d:.32,v:.18});noise({f:700,d:.28,v:.28,ft:"lowpass"});tone(80,{type:"square",d:.28,v:.16});tone(1200,{type:"square",to:400,d:.12,v:.05})},
 ex(){tone(180,{type:"sawtooth",to:900,d:.2,v:.12});noise({f:500,f2:6000,d:.28,v:.22});tone(90,{type:"sine",d:.2,v:.2})},
 superGo(){for(let i=0;i<7;i++)tone(262*Math.pow(2,[0,4,7,12,16,19,24][i]/12),{type:"square",d:.3,v:.07,dl:i*.045,wet:1});noise({f:300,f2:7000,d:.7,v:.3});tone(55,{type:"sawtooth",d:1,v:.15,a:.1})},
 card(){tone(1046,{type:"square",d:.05,v:.06});tone(1568,{type:"square",d:.12,v:.06,dl:.05,wet:1})},
 tele(){tone(700,{type:"square",d:.045,v:.055});tone(700,{type:"square",d:.045,v:.055,dl:.09})},
 throwS(){noise({f:500,f2:2800,d:.22,v:.18,q:2});tone(140,{type:"triangle",to:320,d:.2,v:.08})},
 boom(){tone(95,{type:"square",to:28,d:.4,v:.28});noise({f:600,d:.5,v:.42,ft:"lowpass"});noise({f:3000,d:.1,v:.1})},
 cannon(){tone(70,{type:"sine",to:30,d:.35,v:.45});noise({f:900,f2:200,d:.35,v:.4,ft:"lowpass"});noise({f:4000,d:.05,v:.15})},
 splash(){noise({f:1400,f2:350,d:.38,v:.25,q:.6});noise({f:5000,d:.14,v:.08});tone(600,{type:"sine",to:200,d:.12,v:.05})},
 roar(){tone(72,{type:"sawtooth",to:45,d:1.1,v:.24,a:.08});tone(108,{type:"sawtooth",to:60,d:1,v:.14,a:.08});noise({f:320,d:1.1,v:.3,ft:"lowpass",a:.08});noise({f:2000,q:4,d:.8,v:.06,a:.2})},
 thunder(){noise({f:2600,f2:180,d:1,v:.5,ft:"lowpass"});tone(52,{type:"sawtooth",d:.8,v:.2});noise({f:7000,d:.05,v:.2})},
 wave(){noise({f:300,f2:1900,d:1.4,v:.35,a:.4,q:.5})},
 rock(){noise({f:400,f2:120,d:.35,v:.45,ft:"lowpass"});tone(60,{type:"square",to:35,d:.25,v:.22});noise({f:1800,q:2,d:.08,v:.12})},
 crumble(){for(let i=0;i<5;i++)noise({f:600+i*300,q:2,d:.08,v:.12,dl:i*.05})},
 slurp(){tone(300,{type:"sine",to:900,d:.25,v:.1});noise({f:1200,f2:3000,d:.2,v:.06,q:4})},
 pour(){noise({f:1800,q:3,d:.8,v:.12,a:.1});tone(400,{type:"sine",to:700,d:.8,v:.03,a:.2})},
 sugar(){tone(1800,{type:"square",d:.03,v:.05});tone(2400,{type:"square",d:.03,v:.04,dl:.03})},
 coin(){tone(988,{type:"square",d:.06,v:.07});tone(1319,{type:"square",d:.25,v:.07,dl:.06,wet:1})},
 kaching(){noise({f:5000,q:2,d:.12,v:.15});tone(1568,{type:"triangle",d:.35,v:.1,dl:.08,wet:1});tone(2093,{type:"triangle",d:.4,v:.08,dl:.12,wet:1})},
 blip(){tone(620+Math.random()*80,{type:"square",d:.025,v:.03})},
 step(){noise({f:700,d:.03,v:.04,ft:"lowpass"})},
 door(){tone(220,{type:"triangle",to:150,d:.15,v:.1});noise({f:500,d:.12,v:.1,ft:"lowpass"})},
 bell(){[0,7,12,16].forEach((s,i)=>tone(523*Math.pow(2,s/12),{type:"triangle",d:1.3,v:.11,dl:i*.03,wet:1}))},
 ko(){this.boom();setTimeout(()=>this.boom(),170);const c=AU.ctx;if(c){const t=c.currentTime+.32;[[0,"trumpet"],[4,"trumpet"],[7,"brass"],[12,"brass"]].forEach(([s],i)=>INS.trumpet(t+i*.08,67+s,.5,1.2));DR.crash(t,1.3);DR.timp(t,43,1.2)}},
 die(){const c=AU.ctx;if(!c)return;const t=c.currentTime;[0,-1,-2,-3].forEach((s,i)=>INS.trumpet(t+i*.28,67+s,.26,.9));INS.trumpet(t+1.15,58,.9,1);DR.timp(t+1.15,34,1)},
 win(){const c=AU.ctx;if(!c)return;const t=c.currentTime;[[0,.14],[4,.14],[7,.14],[12,.42],[9,.14],[12,.7]].reduce((tt,[s,d])=>{INS.trumpet(tt,67+s,d,1.1);INS.clar(tt,55+s,d,.8);return tt+d},t);DR.crash(t+.98,1);DR.kick(t+.98)},
 ui(){tone(880,{type:"square",d:.035,v:.05});tone(1320,{type:"square",d:.03,v:.025,dl:.02})},
 pick(){[0,4,7,12].forEach((s,i)=>tone(659*Math.pow(2,s/12),{type:"square",d:.12,v:.06,dl:i*.05,wet:1}))},
 ready(){const c=AU.ctx;if(!c)return;const t=c.currentTime;INS.trumpet(t,62,.18,1);INS.trumpet(t+.22,62,.18,1);DR.snare(t);DR.snare(t+.22)},
 go(){const c=AU.ctx;if(!c)return;const t=c.currentTime;[0,4,7,12].forEach(s=>INS.brass(t,62+s,.55,1.2));DR.crash(t,1.2);DR.kick(t);noise({f:6000,d:.3,v:.1})}};

/* 每次碰屏幕都查一遍声音：iPhone 切出去再回来会停 */
for(const e of["pointerdown","touchend","click"])addEventListener(e,()=>AU.unlock(),{capture:true,passive:true});
