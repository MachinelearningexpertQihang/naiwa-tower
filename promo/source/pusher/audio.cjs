// 奶蛙推币机 · 宣传片配乐 + 音效：用游戏自己的合成音色离线渲染
// 1) 录画面时把游戏里每一个音效（时间、参数）都记进 sfx_log.json —— 这里原样重放，画面和声音自然对齐
// 2) 再叠一条 128 BPM 的配乐：开场低鸣 → 通电 → 鼓点 → 「就差一个」停鼓只剩心跳 → 大奖全开 → 片名重音
// 用法：node audio.cjs  →  trailer.wav
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const LOG=JSON.parse(fs.readFileSync(path.join(__dirname,'sfx_log.json'),'utf8'));
(async()=>{const b=await chromium.launch();const p=await b.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto('http://localhost:8790/index.html');await p.waitForFunction(()=>window.__cine&&!document.querySelector('#loading'),null,{timeout:90000});
 const b64=await p.evaluate(async LOG=>{const DUR=25,SR=44100;const A=__cine.AU();const O=Object.create(A);const c=O.ctx=new OfflineAudioContext(2,SR*DUR,SR);
  O.comp=c.createDynamicsCompressor();O.comp.threshold.value=-14;O.comp.ratio.value=4;O.comp.attack.value=.003;O.comp.release.value=.15;
  O.out=c.createGain();O.out.gain.value=.95;O.out.connect(O.comp);O.comp.connect(c.destination);
  O.sfx=c.createGain();O.sfx.gain.value=.7;O.sfx.connect(O.out);O.mus=c.createGain();O.mus.gain.value=.55;O.mus.connect(O.out);
  const len=SR*1.6,ir=c.createBuffer(2,len,SR);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.8)}
  O.rev=c.createConvolver();O.rev.buffer=ir;O.revIn=c.createGain();O.revIn.gain.value=.45;O.revIn.connect(O.rev);O.rev.connect(O.out);
  const nb=c.createBuffer(1,SR,SR),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;O.noiseBuf=nb;
  O.bufs={};O.voxP=null;O.loadVox();await O.voxP;
  O.at=0;O.now=()=>O.at;O.ok=()=>true;O.voice=()=>true;O.heat=0;
  /* 游戏里用 setTimeout 排的后续音（一串金币声）：改成直接按时间往后排 */
  const ST=window.setTimeout;window.setTimeout=(fn,ms)=>{const s=O.at;O.at=s+(ms||0)/1000;try{fn()}catch(e){}O.at=s;return 0};
  const T=(f,t,o)=>{O.tone(f,t,Object.assign({dst:O.mus},o))},N=(t,o)=>{O.noise(t,Object.assign({dst:O.mus},o))};
  const kick=(t,g=1)=>{T(150,t,{d:.28,g:.9*g,glide:42});N(t,{d:.02,g:.25*g,type:"highpass",f:3000})};
  const snare=(t,g=1)=>{N(t,{d:.16,g:.45*g,type:"bandpass",f:1900,q:.7});T(190,t,{type:"triangle",d:.1,g:.3*g,glide:140})};
  const hat=(t,g=1)=>N(t,{d:.035,g:.16*g,type:"highpass",f:8000});
  const crash=(t,g=1)=>N(t,{d:1.6,g:.4*g,type:"highpass",f:4500,q:.4});
  const BPM=128,bt=60/BPM;const C2=65.41;const ROOT=[1,1,.8409,.8409,.6674,.6674,.7492,.7492];   /* C C A A F F G G */
  const groove=(t0,t1,lead)=>{let i=0;for(let t=t0;t<t1-1e-3;t+=bt/2,i++){const beat=i%2===0,bi=Math.floor(i/2);
    if(beat){kick(t);if(bi%2===1)snare(t,.9);const r=C2*ROOT[bi%8];T(r,t,{type:"sawtooth",d:bt*.9,g:.14});T(r*2,t,{type:"triangle",d:bt*.5,g:.12})}
    hat(t,beat?.6:1);
    const pen=[0,2,4,7,9,12,9,7];if(lead){const f=523.25*Math.pow(2,pen[i%8]/12)*(lead>1&&i%16>=8?2:1);T(f,t,{type:"triangle",d:.14,g:.06*lead,to:O.revIn})}}};
  /* 0–2.4 低鸣 */
  T(55,0,{d:2.6,g:.18,a:.8});T(82.4,.3,{d:2.3,g:.1,a:.8});T(1046.5,.9,{d:1.4,g:.025,to:O.revIn});
  /* 2.4–5.0 通电：四声开灯 + 上行 + 起风 */
  [2.4,2.87,3.33,3.8].forEach((t,k)=>{N(t,{d:.06,g:.3,type:"lowpass",f:900,q:1.5});T(130.81*Math.pow(2,[0,4,7,12][k]/12),t,{type:"square",d:.25,g:.07});T(523.25*Math.pow(2,[0,4,7,12][k]/12),t,{d:.3,g:.05,to:O.revIn})});
  N(3.8,{d:1.2,g:.22,type:"bandpass",f:400,f2:6000,q:1.2});T(110,3.8,{type:"sawtooth",d:1.2,g:.05,glide:880});
  kick(5.0,1.3);crash(5.0);T(41,5.0,{d:.8,g:.5,glide:30});
  /* 5.0–10.25 鼓点 */
  groove(5.0,10.25,1);
  /* 10.25–14.1 就差一个：只剩心跳和越来越紧的高音 */
  T(55,10.25,{d:3.9,g:.12,a:.5});for(let t=10.25;t<14.1;t+=bt){T(1760,t,{type:"triangle",d:.03,g:.03})}N(12.9,{d:1.2,g:.18,type:"bandpass",f:300,f2:5000,q:1});
  /* 14.1 大奖：全开 */
  kick(14.1,1.4);crash(14.1,1.2);T(41,14.1,{d:1,g:.6,glide:28});groove(14.1+bt*2,19.5,2);
  for(let k=0;k<6;k++){const t=14.1+bt*2+k*bt*4;[0,4,7].forEach(s=>T(261.63*Math.pow(2,s/12),t,{type:"sawtooth",d:.3,g:.035,to:O.revIn}))}
  /* 19.62 片名：重音 + 铜管大和弦 + 余响，最后奶蛙笑、呱一声 */
  kick(19.62,1.5);crash(19.62,1.3);T(36,19.62,{d:1.6,g:.7,glide:26});
  [0,4,7,12,16].forEach(s=>{T(130.81*Math.pow(2,s/12),19.62,{type:"sawtooth",d:2.6,g:.05,a:.02,to:O.revIn});T(261.63*Math.pow(2,s/12),19.7,{d:2.4,g:.03,to:O.revIn})});
  [0,.12,.24,.36].forEach((d,k)=>T(1046.5*Math.pow(2,[0,4,7,12][k]/12),20.5+d,{d:.9,g:.05,to:O.revIn}));
  O.at=21.6;O.clip("laugh2",.9,1);O.at=23.1;O.croak(1.1);
  /* 重放游戏音效（片名以后不放，保持干净） */
  for(const[n,t,a]of LOG){if(t>19.55||typeof O[n]!=="function")continue;O.at=t;try{O[n](...a)}catch(e){}}
  window.setTimeout=ST;
  const buf=await c.startRendering();const L=buf.getChannelData(0),R=buf.getChannelData(1);
  /* 最后 0.8 秒淡出 */
  for(let i=0;i<L.length;i++){const t=i/SR;const g=t>24.2?Math.max(0,1-(t-24.2)/.8):1;L[i]*=g;R[i]*=g}
  const n=L.length,dv=new DataView(new ArrayBuffer(44+n*4));const ws=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
  ws(0,"RIFF");dv.setUint32(4,36+n*4,true);ws(8,"WAVE");ws(12,"fmt ");dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,SR,true);dv.setUint32(28,SR*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);ws(36,"data");dv.setUint32(40,n*4,true);
  for(let i=0;i<n;i++){dv.setInt16(44+i*4,Math.max(-1,Math.min(1,L[i]))*32767,true);dv.setInt16(46+i*4,Math.max(-1,Math.min(1,R[i]))*32767,true)}
  const u=new Uint8Array(dv.buffer);let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)},LOG);
 fs.writeFileSync(path.join(__dirname,'trailer.wav'),Buffer.from(b64,'base64'));console.log('wav ok',LOG.length,'sfx events',er.slice(0,3));await b.close()})();
