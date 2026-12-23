// 通用实机录屏：node rec.cjs 游戏 [still] → /tmp/rv/out/<游戏>.mp4 + .wav
// 游戏时间由这里一帧一帧推（计时器、rAF、CSS 动画、声音同一个钟），所以机器再慢，成片也是 30 帧、声音对得上。
// 剧本在 plays.cjs：每段 {skip:先快进几秒, until:条件, sec:录几秒, init/bot:页面里跑的函数, cap:大字}
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
let g=process.argv[2];const still=process.argv[3]==='still',P=require('./plays.cjs')[g],D='/tmp/rv/'+g,O='/tmp/rv/out/';fs.mkdirSync(O,{recursive:true});
/* SEG=4 只重录第 5 段，另存 <游戏>_4 */if(process.env.SEG){P.seg=[P.seg[+process.env.SEG]];g+='_'+process.env.SEG}
const W=P.w||405,H=P.h||720,SC=P.sc||2.6667;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:SC,isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile BiliApp'}),p=await c.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n')[1]));
const T={js:'text/javascript',css:'text/css',html:'text/html',webp:'image/webp',jpg:'image/jpeg',png:'image/png',woff2:'font/woff2',woff:'font/woff',mp3:'audio/mpeg'};
await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.pathname.includes('toy-sdk'))return r.fulfill({contentType:T.js,body:'window.toy={getContainerState:async()=>({safeArea:{top:0}}),onContainerChange(){},setContainerMode:async()=>{},getAuthorRelation:async()=>({status:"ok",data:{isFollowing:true}}),getVideoUserActions:async()=>({status:"ok",items:[{status:"ok",data:{like:true,coin:2,favorite:true}}]}),getCloudStorage:async()=>({}),setCloudStorage:async()=>{},submitScore:async()=>{},getRankList:async()=>[],getMyRank:async()=>({ranked:false})}'});if(u.hostname!=='game.localhost')return r.abort();const f=path.join(D,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname));fs.existsSync(f)?r.fulfill({body:fs.readFileSync(f),contentType:T[f.split('.').pop()]||''}):r.abort()});
await p.addInitScript(({LEN})=>{let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};
 let T=0,id=1,Q=new Map(),raf=[];const base=Date.now();performance.now=()=>T;Date.now=()=>base+T;
 window.setTimeout=(f,ms=0,...a)=>{Q.set(++id,{t:T+Math.max(1,+ms||0),f,a});return id};window.setInterval=(f,ms=0,...a)=>{Q.set(++id,{t:T+Math.max(4,+ms||0),f,a,iv:Math.max(4,+ms||0)});return id};window.clearTimeout=window.clearInterval=i=>{Q.delete(i)};
 window.requestAnimationFrame=f=>{raf.push([++id,f]);return id};window.cancelAnimationFrame=i=>{raf=raf.filter(r=>r[0]!==i)};
 const seen=new WeakSet;const run=f=>{try{f()}catch(e){console.error(e);window.__er=(window.__er||[]).concat(e.message+(e.stack||'').split('\n')[1])}};
 window.__step=dt=>{T+=dt;for(let n=0;n<400;n++){let k=0,m=1e18;for(const[i,q]of Q)if(q.t<=T&&q.t<m){m=q.t;k=i}if(!k)break;const q=Q.get(k);if(q.iv)q.t+=q.iv;else Q.delete(k);run(()=>typeof q.f==='function'&&q.f(...q.a))}
  const R=raf;raf=[];for(const[,f]of R)run(()=>f(T));
  for(const a of document.getAnimations()){try{if(!seen.has(a)){seen.add(a);a.pause();if(a.currentTime==null)a.currentTime=0}const e=a.effect.getComputedTiming().endTime,v=(+a.currentTime||0)+dt;v>=e?a.finish():a.currentTime=v}catch(e){}}};
 window.__T=()=>T;
 const OC=OfflineAudioContext,BP=BaseAudioContext.prototype,sus=OC.prototype.suspend,res=OC.prototype.resume;window.__A=null;
 window.AudioContext=window.webkitAudioContext=function(){const c=new OC(2,44100*LEN,44100);for(const[k,v]of[['resume',async()=>{}],['suspend',async()=>{}],['close',async()=>{}]])Object.defineProperty(c,k,{value:v});Object.defineProperty(c,'state',{get:()=>'running'});const t0=T,A={c,t0,hold:sus.call(c,0),done:null};A.done=c.startRendering();
  A.to=async t=>{const x=(t-t0)/1000;if(x<=c.currentTime+.004||x>=LEN-.1)return;await A.hold;A.hold=sus.call(c,x);res.call(c);await A.hold};A.end=async()=>{await A.hold;res.call(c);return A.done};window.__A=A;return c};
 window.__adv=async(n,ms)=>{for(let i=0;i<n;i++){window.__skip=window.__fast||i<n-1;if(window.__bot)run(__bot);__step(ms)}window.__skip=0;if(__A)await __A.to(T)}},{LEN:P.len||200});
await p.goto('http://game.localhost/');await new Promise(r=>setTimeout(r,1500));await p.evaluate(()=>{window.__fast=1});if(P.boot)await p.evaluate(P.boot);for(let i=0;i<50;i++){await p.evaluate(()=>__adv(3,33.333));await new Promise(r=>setTimeout(r,60))}
await p.touchscreen.tap(3,H-3).catch(()=>0);
const cd=await c.newCDPSession(p),shot=async()=>Buffer.from((await cd.send('Page.captureScreenshot',{format:'jpeg',quality:92,optimizeForSpeed:true,clip:{x:0,y:0,width:W,height:H,scale:SC}})).data,'base64');
for(let i=0;i<10;i++){await p.evaluate(()=>__adv(3,33.333));await new Promise(r=>setTimeout(r,50))}
let ff;if(!still){ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-vf','scale='+(W>H?'1920:1080':'1080:1920')+':in_range=pc:out_range=tv','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p',O+'t_'+g+'.mp4'])}
const cuts=[],t1=Date.now();let fr=0,k=0;for(const s of P.seg){await p.evaluate(()=>{window.__bot=null});if(s.init)await p.evaluate(s.init,s.arg&&JSON.parse(JSON.stringify(s.arg)));await p.evaluate(f=>{window.__bot=f?(0,eval)('('+f+')'):null},s.bot?s.bot.toString():null);
 /* 图还在下载的话给点真实时间 */await new Promise(r=>setTimeout(r,s.wait||150));
 await p.evaluate(()=>{window.__fast=1});for(let i=0;i<Math.round((s.skip||0)*30);i+=6){await p.evaluate(()=>__adv(6,33.333));await new Promise(r=>setTimeout(r,5))}
 if(s.mid)await p.evaluate(s.mid);if(s.until)for(let i=0;i<900;i++){if(await p.evaluate(s.until))break;await p.evaluate(()=>__adv(2,33.333));if(i===899)console.log('没等到',k)}
 await p.evaluate(()=>{window.__fast=0});const a=await p.evaluate(()=>__A?__T()-__A.t0:0),N=Math.round(s.sec*30);cuts.push([a/1000,s.sec]);
 for(let i=0;i<N;i++){if(s.at&&s.at[i])await p.evaluate(s.at[i]);await p.evaluate(()=>__adv(2,16.6667));if(still){if(i===Math.round(N*.3)||i===Math.round(N*.8))fs.writeFileSync(`${O}s_${g}_${k}_${i>N/2?1:0}.jpg`,await shot())}else{const d=await shot();if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r));fr++}}
 console.log(g,k++,'段好',((Date.now()-t1)/1000|0)+'s',fr)}
if(!still){ff.stdin.end();await new Promise(r=>ff.on('close',r));fs.renameSync(O+'t_'+g+'.mp4',O+g+'.mp4');
const n=await p.evaluate(async cuts=>{const B=await __A.end(),R=44100,tot=cuts.reduce((a,c)=>a+Math.round(c[1]*R),0),o=new Int16Array(tot*2);let w=0;const F=R*.04|0;for(const[a,s]of cuts){const n=Math.round(s*R),st=Math.round(a*R);for(let ch=0;ch<2;ch++){const d=B.getChannelData(ch);for(let i=0;i<n;i++){const g=Math.min(1,i/F,(n-i)/F);o[(w+i)*2+ch]=Math.max(-1,Math.min(1,(d[st+i]||0)*g))*32767}}w+=n}window.__o=new Uint8Array(o.buffer);return __o.length},cuts);
const L=[];for(let i=0;i<n;i+=3e6)L.push(Buffer.from(await p.evaluate(i=>{const u=__o.subarray(i,i+3e6);let s='';for(let j=0;j<u.length;j+=32766)s+=btoa(String.fromCharCode(...u.subarray(j,j+32766)));return s},i),'base64'));const d=Buffer.concat(L),h=Buffer.alloc(44);h.write('RIFF');h.writeUInt32LE(36+d.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(44100,24);h.writeUInt32LE(176400,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(d.length,40);fs.writeFileSync(O+g+'.wav',Buffer.concat([h,d]))}
console.log('脚本错误',await p.evaluate(()=>window.__er||[]));await b.close()})().catch(e=>{console.error(e.message);process.exit(1)});
