/* 奶蛙数字门 2 · 声音（编曲器和冒险队同一套，曲子是新的）
   1. 真实音效：奶蛙之塔用的 Kenney CC0 采样（sfx/k_*.mp3），同类有几个变体轮着放、音高微微浮动，连打不像复读机
   2. 奶蛙自己的声音：笑声、嘎嘎、安迪（sfx/*.mp3）
   3. 背景音乐：用乐器采样（sfx/ins/*，马林巴、拨弦、贝斯、太鼓、木鱼、长笛、圆号）现场编排，每首 72 小节，见下面 BGM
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

/* 背景音乐（1.0.1 重写）：14 首，每首 72 小节，2 到 3 分钟才循环一次。
   曲式：前奏 4 → 主题 A 8 → A' 8 → 副歌 B 8 → A 8 → 间奏 C 8 → 过门 4 → B 8 → B' 8 → 尾 8。
   旋律按规矩写：两小节一个动机，重复、跟着和弦移位、第 8 小节收住；重拍只落和弦里的音，弱拍走相邻的音，所以不会有「跑调」的感觉。
   同一首每次都一样（按名字当种子）。a/b/c 是三段的和弦（1~6 级），lead 主奏、l2 第二主奏 */
const SCL={M:[0,2,4,5,7,9,11],m:[0,2,3,5,7,8,10],d:[0,2,3,5,7,9,10]};
const TR={
 home:{k:62,s:"M",b:112,a:[1,3,4,5,6,3,4,5],bb:[4,5,6,3,4,5,1,1],c:[2,5,3,6,2,5,1,5],lead:"marimba",l2:"flute",arp:"pizzicato_strings",g:3},
 w0:{k:52,s:"m",b:152,f:1,a:[1,1,6,7,1,1,4,5],bb:[6,7,1,1,6,7,5,5],c:[4,4,1,1,6,6,5,5],lead:"marimba",l2:"flute",arp:"pizzicato_strings",g:5},
 w1:{k:57,s:"m",b:148,f:1,a:[1,6,3,7,1,6,4,5],bb:[6,7,3,1,6,7,5,5],c:[6,3,4,1,6,3,4,5],lead:"flute",l2:"kalimba",arp:"orchestral_harp",g:3},
 w2:{k:59,s:"m",b:146,f:1,a:[1,7,6,5,1,7,4,5],bb:[6,3,7,1,6,3,5,5],c:[4,1,5,1,4,1,7,5],lead:"celesta",l2:"flute",arp:"orchestral_harp",g:2},
 w3:{k:55,s:"d",b:150,f:1,a:[1,4,1,4,1,7,4,1],bb:[4,7,1,1,4,7,5,1],c:[7,4,1,1,7,4,1,1],lead:"marimba",l2:"kalimba",arp:"pizzicato_strings",g:4},
 w4:{k:50,s:"m",b:160,f:1,a:[1,6,7,1,1,6,4,5],bb:[6,7,1,3,4,6,5,5],c:[1,4,6,5,1,4,7,5],lead:"harpsichord",l2:"french_horn",arp:"cello",g:6},
 boss:{k:57,s:"m",b:168,f:1,a:[1,1,7,7,6,6,5,5],bb:[1,6,3,7,4,1,5,5],c:[4,4,1,1,6,7,5,5],lead:"harpsichord",l2:"french_horn",arp:"pizzicato_strings",g:6},
 end:{k:60,s:"m",b:158,f:1,a:[1,3,7,6,1,3,4,5],bb:[6,7,1,1,4,7,3,5],c:[6,4,1,7,6,4,5,5],lead:"marimba",l2:"french_horn",arp:"pizzicato_strings",g:5}};
/* 每首的音量补偿：离线渲染量过响度，拉到差不多大 */
const TV={home:2.7,w0:2.3,w1:2.1,w2:2.6,w3:3.7,w4:2,boss:2.1,end:2.1};for(const k in TR)TR[k].v=TV[k]||1;
/* 动机节奏：两小节 16 个八分音符，数字是每个音占几格，负数是休止 */
const RY={0:[[4,2,2,6,-2],[3,1,4,4,4],[6,2,4,-4],[4,4,2,2,4]],1:[[3,1,2,2,4,2,2],[2,2,2,2,6,-2],[3,3,2,4,4],[2,1,1,4,4,4]],2:[[2,1,1,2,2,3,1,4],[3,3,2,3,3,2],[1,1,2,2,2,4,2,2],[2,2,1,1,2,6,-2]]};
const FORM=[["i",4],["a",8],["a2",8],["b",8],["a",8],["c",8],["r",4],["b",8],["b2",8],["o",8]],BARS=72;
function compose(T,key){let sd=0;for(const c of key)sd=sd*31+c.charCodeAt(0)|0;const R=(()=>{let s=sd*7919+17|0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
 const slow=T.b<90,busy=T.b>120,pool=RY[slow?0:busy?2:1];
 const line=(ch,lo,hi,den)=>{const m1=pool[Math.floor(R()*4)],m2=RY[den][Math.floor(R()*4)],cont=Array.from({length:12},()=>Math.floor(R()*3)-1);let p=lo+Math.floor((hi-lo)*.4);const out=[];
  for(let h=0;h<4;h++){const m=h===2?m2:h===3?(slow?[4,4,8]:[2,2,4,8]):m1;let at=0,q=0;for(const d0 of m){const d=Math.abs(d0);if(d0>0){const bar=h*2+(at>>3),r=ch[bar],strong=at%4===0||d>=3,tones=[r-1,r+1,r+3];let want=p+(h===3&&at>=8?0:cont[q%12]*(strong?2:1));if(want>hi)want=hi-1;if(want<lo)want=lo+1;
     if(strong){let b=null;for(let n=lo;n<=hi;n++)if(tones.some(t=>((n-t)%7+7)%7===0)){const c=Math.abs(n-want)+(n===p?.6:0);if(!b||c<b.c)b={n,c}}want=b.n}else if(Math.abs(want-p)>1)want=p+Math.sign(want-p);
     p=want;out.push({s:h*32+at*2,n:p,d,bar});q++}at+=d}}return out};
 return{a:line(T.a,0,8,slow?0:1),b:line(T.bb,3,11,slow?0:2),c:line(T.c,-1,7,0)}}
const BGM={on:false,key:"home",step:0,t:0,timer:0,mute:0,mel:{},
 get boss(){return this._b},set boss(v){this._b=v},
 /* 战斗曲不慢慢起：跳过前奏前两小节，鼓直接进 */set(k){if(k===this.key)return;this.key=k;this.step=TR[k]&&TR[k].f?32:0},
 start(){if(!AU.ctx||this.on)return;this.on=true;this.t=AU.ctx.currentTime+.12;this.step=0;this.gen=(this.gen||0)+1;clearTimeout(this.timer);this.tick(this.gen)},
 stop(){this.on=false;clearTimeout(this.timer)},
 tick(gen){if(!this.on||gen!==this.gen||!AU.ctx)return;const c=AU.ctx;if(this.t<c.currentTime-1)this.t=c.currentTime+.05;
  while(this.t<c.currentTime+.35){const T=TR[this.key];if(!this.mute)this.play(T,this.step,this.t-c.currentTime);this.t+=60/T.b/4;this.step=(this.step+1)%(BARS*16)}this.timer=setTimeout(()=>this.tick(gen),90)},
 /* d：从 0 起的音阶级数；小调的 5 级和弦用升高的 7 音，收束才有力 */
 deg(T,d,r){const S7=SCL[T.s],oc=Math.floor(d/7),i=((d%7)+7)%7;return T.k+S7[i]+12*oc+(T.s==="m"&&r===5&&i===6?1:0)},
 /* 沙锤、镲：用噪声现合成 */
 hat(at,v,f=7000,d=.05){const c=AU.ctx;if(!c||!AU.on)return;if(!this.nz||this.nc!==c){this.nc=c;const b=this.nz=c.createBuffer(1,c.sampleRate*.4|0,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime+Math.max(0,at);s.buffer=this.nz;q.type="highpass";q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);s.connect(q);q.connect(g);g.connect(AU.mus);s.start(t,Math.random()*.2,d+.02)},
 /* 1.5.0 战斗曲的摇滚底子：底鼓、军鼓、镲、失真吉他、合成主奏。一次算好存成短样本，播的时候很省 */
 kit(c){if(this.kc===c)return this.kb;const R=22050,B={},mk=(n,d,f)=>{const b=c.createBuffer(1,d*R|0,R),a=b.getChannelData(0);let z=0;for(let i=0;i<a.length;i++){const t=i/R;a[i]=f(t,i)*Math.min(1,(d-t)*60)}B[n]=b;return a},T2=6.28318,N=()=>Math.random()*2-1;let ph=0,l=0,h=0;
  mk("kick",.3,t=>{ph+=T2*(46+150*Math.exp(-t*42))/R;return Math.tanh(Math.sin(ph)*2.4)*Math.exp(-t*11)+(t<.006?N()*.5:0)});
  mk("snare",.24,t=>{const n=N();h=n-l;l=n;return Math.tanh((h*.75*Math.exp(-t*17)+(Math.sin(T2*192*t)+Math.sin(T2*286*t)*.6)*.7*Math.exp(-t*26))*1.6)});
  l=0;mk("crash",1.5,t=>{const n=N(),o=n-l;l=n;return o*.5*Math.exp(-t*3.2)});
  /* 强力和弦（根音 + 五度 + 八度，E2 起），先过载再削高频；闷音和长音两份 */const gt=(d,k)=>{let y=0,y2=0,hp=0,px=0;return t=>{let s=0;for(const[f,v]of[[82.41,1],[82.7,.8],[123.6,.8],[164.8,.6]])s+=((t*f)%1*2-1)*v;s=Math.tanh(s*2.6);y+=(s-y)*.42;y2+=(y-y2)*.5;hp=.985*(hp+y2-px);px=y2;return hp*(k?Math.exp(-t*k):Math.min(1,t*200)*Math.exp(-t*1.1))}};
  mk("chug",.2,gt(.2,15));mk("gtr",1.3,gt(1.3,0));
  /* 主奏：两把锯齿叠一把方波，带一点揉弦，A4 */let y=0,p1=0;mk("lead",1.6,t=>{const vb=1+.006*Math.sin(t*36)*Math.min(1,t*4);p1+=440*vb/R;const s=((p1%1)*2-1)*.6+(((p1*1.006)%1)*2-1)*.5+((p1*.5)%1<.5?.3:-.3);y+=(Math.tanh(s*1.5)-y)*.4;return y*Math.min(1,t*120)*Math.exp(-t*.9)});
  this.kc=c;return this.kb=B},
 syn(n,at,v,midi,len){const c=AU.ctx;if(!c||!AU.on||at<0)return;const b=this.kit(c)[n],s=c.createBufferSource(),q=c.createGain(),t=c.currentTime+at;s.buffer=b;if(midi!=null)s.playbackRate.value=Math.pow(2,(midi-(n==="lead"?69:40))/12);q.gain.setValueAtTime(v,t);if(len){q.gain.setValueAtTime(v,t+len*.75);q.gain.linearRampToValueAtTime(.0001,t+len)}s.connect(q);q.connect(AU.mus);s.start(t);if(len)s.stop(t+len+.02)},
 rock(T,V,two,bar,len,b,at,W,ro){const thin=V==="c",last=bar===len-1,B_=V==="b",sus=B_||two,g=ro>45?ro-12:ro,boss=T.b>164,K=(n,v,m,l)=>this.syn(n,at,v*.62,m,l);
  if(bar===0&&b===0&&V!=="i")K("crash",.3);
  /* 底鼓四下踩满，副歌加双踩 */if(thin?b===0||b===10:b%4===0||(sus||boss)&&(b===6||b===14)||boss&&b===11)K("kick",thin?.42:.6);
  /* 军鼓二四拍，段尾滚一串 */if(last&&b>=8){if(b%2===0||b>11)K("snare",.2+(b-8)*.035)}else if(!thin&&(b===4||b===12))K("snare",.42);else if(V==="r"&&b%2===0)K("snare",.1+(bar*16+b)*.004);
  if(!thin&&b%2===0)this.hat(Math.max(0,at),b%4===2?.07:.04,8200,b%4===2?.09:.035);
  /* 吉他：主歌闷着扫，副歌放开 */if(thin){if(b===0)K("gtr",.13,g,W*15)}else if(sus){if(b===0||b===8&&bar%2)K("gtr",.27,g,W*(bar%2?7.6:15));if(b%8===3||b%8===6)K("chug",.16,g)}else if([1,0,1,1,1,0,1,0,1,0,1,1,1,0,1,1][b])K("chug",b%8===0?.32:.23,g)},
 play(T,s,at){let bar=s>>4,b=s&15,sec,len;for(const[q,n]of FORM){if(bar<n){sec=q;len=n;break}bar-=n}const V=sec[0],two=sec[1]==="2",M=this.mel[this.key+T.k]||(this.mel[this.key+T.k]=compose(T,this.key));
  const ch=V==="b"?T.bb:V==="c"?T.c:T.a,r=V==="r"?[4,4,5,5][bar]:V==="i"?T.a[bar]:ch[bar%8],G=T.g,soft=G===0,big=G>=5,full=V==="b"||two,thin=V==="i"||V==="c"||V==="o"&&bar>3,W=60/T.b/4;
  const n=(i,m,v,a=0)=>AU.note(i,m,at+a+(v<.3?Math.random()*.006:0),v*T.v);
  let ro=this.deg(T,r-1,r);while(ro>47)ro-=12;while(ro<33)ro+=12;const fi=this.deg(T,r+3,r)-this.deg(T,r-1,r),ct=(i,o=0)=>this.deg(T,r-1+[0,2,4,7,9,11][i]+o*7,r);
  /* 低音 */if(!(V==="i"&&bar<2)){if(soft){if(b===0)n("acoustic_bass",ro,.55);if(b===8&&!thin)n("acoustic_bass",ro+fi>52?ro+fi-12:ro+fi,.34)}
   else if(G===3){if(b===0||b===8)n("acoustic_bass",b?(ro+fi>50?ro+fi-12:ro+fi):ro,.5)}
   else if(big&&!thin){if(b%2===0)n("acoustic_bass",b===6||b===14?ro+12:ro,b%8===0?.55:.34)}
   else{if(b===0)n("acoustic_bass",ro,.56);if(b===6&&!thin)n("acoustic_bass",ro,.32);if(b===10)n("acoustic_bass",ro+fi>50?ro+fi-12:ro+fi,.42);if(b===14&&full)n("acoustic_bass",ro+12,.3)}}
  /* 伴奏：每段换一种织体 */const lowA=T.arp==="cello",o=lowA?-1:T.k<56?0:0;
  if(V==="c"||soft&&!full){const p=[0,1,2,3,4,3,2,1];if(b%2===0)n(T.arp,ct(p[b>>1],o),b?.15:.2)}
  else if(full){if(G===3){if(b%4===2)for(const i of[0,1,2])n(T.arp,ct(i),.13)}else{const p=big?[0,2,3,2,0,2,3,2]:[0,2,1,2,3,2,1,2];if(b%2===0)n(T.arp,ct(p[b>>1],o),b%4?.14:.2)}if(b===0)[0,1,2].forEach(i=>n("orchestral_harp",ct(i),.13,i*.035))}
  else if(V!=="i"||bar>1){if(b===4||b===12)for(const i of[0,1,2])n(T.arp,ct(i,o),.13);if(b===7||b===15)n(T.arp,ct(1,o),.10)}else if(b%4===0)n(T.arp,ct([0,1,2,3][b>>2],o),.17);
  /* 铺底长音 */if((full||V==="r")&&b===0){n("cello",ct(0,-1),.20);n("cello",ct(2,-1),.15)}if(V==="b"&&two&&b===0)n("french_horn",ct(1,-1),.13);
  /* 鼓 */if(G&&!(V==="i"&&bar<2)&&V!=="c"){const last=bar===len-1;if(b===0||b===8&&G!==2||G===2&&b===10)n("taiko_drum",36,(big?.5:.3)*(b?.8:1));if((b===4||b===12)&&!thin)n("woodblock",b===4?72:76,.16);if(big&&!thin&&(b===6||b===11||b===14))n("taiko_drum",48,.26);if(last&&b>=8&&b%2===0)n("taiko_drum",b<12?48:36,.2+b*.012);
   if(!thin&&at>=0){if(b%4===2)this.hat(at,.05*(big?1.4:1));else if(b%2===0)this.hat(at,.026);else if(full&&G>2)this.hat(at,.014);if(full&&bar===0&&b===0)this.hat(at,.09,4500,.38)}}
  else if(V==="c"&&G&&b%4===0)n("woodblock",b?79:72,.08);
  if(this.hot>.5&&G&&b%2===0&&V!=="c")n("taiko_drum",b%8===0?36:48,.2*this.hot);
  if(V==="r"){if(bar>1&&G&&b%2===0)n("taiko_drum",48,.14+(bar*16+b)*.006);if(b%4===0)n(T.l2,ct([0,1,2,3][b>>2],0),.22)}
  if(T.f)this.rock(T,V,two,bar,len,b,at,W,ro);
  /* 旋律 */const L=V==="a"?M.a:V==="b"?M.b:V==="c"?M.c:V==="o"?(bar<4?M.a:null):null;if(L){const st=(bar%8)*16+b;for(const q of L){if(q.s!==st)continue;const ins=V==="c"?T.l2:V==="b"&&!two?T.l2:T.lead,lo=ins==="french_horn"||ins==="cello",up=ins==="celesta"||ins==="kalimba"?12:0;let m=this.deg(T,q.n,r);if(T.k<56&&!lo)m+=12;if(lo&&m>74)m-=12;m+=up&&T.k<63?12:0;
    n(ins,m,(lo?.36:.31)*(q.s%8===0?1.08:.95));if(T.f&&V!=="c")this.syn("lead",at,(V==="b"?.19:.13),m-(m>79?12:0),q.d*2*W*.95);if(two&&V==="a"&&q.d>=2)n(T.l2,m-(m>76?12:0)-0,.10);if(two&&V==="b"){n(T.l2,m,.17);if(q.d>=2)n("orchestral_harp",this.deg(T,q.n-2,r)+(T.k<56?12:0),.10)}if(V==="o"&&q.d>=3)n("celesta",m+12,.07)}}
  if(V==="o"&&bar===7&&b===0)[0,1,2,3].forEach(i=>n("orchestral_harp",ct(i),.2,i*.07))}};
["pointerdown","touchend","click"].forEach(ev=>addEventListener(ev,()=>AU.init(),true));
document.addEventListener("visibilitychange",()=>{const c=AU.ctx;if(!c)return;if(document.hidden){AU.sus=1;AU.hid=Date.now();try{c.suspend().catch(()=>{})}catch(e){}}else{if(Date.now()-(AU.hid||0)>800)AU.bad=1;try{c.resume().then(()=>{AU.sus=0}).catch(()=>{})}catch(e){}AU.sus=0;AU.init()}});
addEventListener("pageshow",e=>{if(e.persisted&&AU.ctx)AU.bad=1});
