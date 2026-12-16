// 凑大钱宣传片（实时录制版）：游戏按真实时间跑，镜头/字幕/事件在页面里按时间表走，用 CDP 录屏收帧，再按时间戳拼成 30 帧视频
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const DUR=30;const OUT=path.join(__dirname,'crt30');fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
const SHOTS=[[0,3,'open',1.5,1.15,640,330],[3,6.5,'two',1,1.05,640,340],[6.5,10,'auto',1,1.06,640,340],[10,13.5,'big',1.05,1.12,640,330],
 [13.5,16.5,'units',1.25,1.4,330,230],[16.5,20,'eight',1,1.04,640,340],[20,23.5,'prest',1,1.05,640,360],[23.5,27,'boss',1,1.06,700,300],[27,30,'end',1,1,640,360]];
const CAPS=[[.3,2.9,'N','翻一张牌<br>凑一个牌型<br>赚<b>一把奶滴</b>'],[1.3,2.9,'R','放置×卡牌','#FFD23E'],
 [3.1,6.4,'N','欠了安迪<br>一大笔奶滴<br>开局就有 <b>3 张牌</b>'],[3.7,6.4,'R','凑大钱','#FF8A3D'],
 [6.6,9.9,'N','牌桌每 2 秒<br>自己翻一次<br>你只管<b>看钱往上涨</b>'],[7.3,9.9,'R','自动翻牌','#7BE0A0'],
 [10.1,13.4,'N','凑出大牌型<br>一步一步<br><b>算给你看</b>'],[11.1,13.4,'R','同花顺！','#FF8FB1'],
 [13.6,16.4,'N','万、亿、兆、京……<br>一路滚到<br><b>「无量大数」</b>'],[14.2,16.4,'R','无量大数','#FFD23E'],
 [16.6,19.9,'N','最多 <b>8 张牌桌</b><br>一起翻<br>手机也不卡'],[17.2,19.9,'R','8 张牌桌','#6FD3FF'],
 [20.1,23.4,'N','转生换筹码<br>戴上王冠<br>收入<b>永久变多</b>'],[20.8,23.4,'R','转生！','#B57BFF'],
 [23.6,26.9,'N','钱攒够了？<br>和债主安迪<br><b>决一死战</b>'],[24.3,26.9,'R','决战安迪','#FF4A3A']];
const FLASH=[[3,.2],[6.5,.2],[10,.2],[10.7,.3],[13.5,.2],[16.5,.25],[20,.3],[23.5,.3],[27,.4]];
const EV=[[1.0,'tap'],[1.8,'tap'],[2.5,'tap'],[10.6,'royal'],[13.6,'roll'],[20.2,'prfx'],[23.8,'boss']];
const SLOW=+(process.env.SLOW||0.4);
const INIT=`(()=>{const S=${SLOW};const rp=performance.now.bind(performance);const r0=rp();const vnow=()=>r0+(rp()-r0)*S;performance.now=vnow;
 const rd=Date.now;const d0=rd();Date.now=()=>d0+(rd()-d0)*S;
 const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>raf(()=>cb(vnow()));
 const st=window.setTimeout.bind(window),si=window.setInterval.bind(window);
 window.setTimeout=(f,ms,...a)=>st(f,(ms||0)/S,...a);window.setInterval=(f,ms,...a)=>si(f,(ms||0)/S,...a);
 window.__S=S;window.__R0=r0;
 const fix=()=>{try{for(const a of document.getAnimations())if(a.playbackRate!==S)a.playbackRate=S}catch(e){}};
 si(fix,8);['animationstart','transitionrun','animationiteration'].forEach(ev=>document.addEventListener(ev,fix,true));
 const ea=Element.prototype.animate;Element.prototype.animate=function(){const a=ea.apply(this,arguments);try{a.playbackRate=S}catch(e){}return a};
 try{const AC=window.AudioContext||window.webkitAudioContext;}catch(e){}
})()`;
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1});await ctx.addInitScript(INIT);const p=await ctx.newPage();const er=[];
 p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{const t=m.text();if(/SHOT|ACT/.test(t))console.log('PAGE',t)});
 await p.goto('http://localhost:8880/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(2500/SLOW);
 await p.evaluate(()=>{
  const st=document.createElement('style');st.textContent=`
  @font-face{font-family:FPX;src:url(tools/fusion-pixel.ttf)}
  .coach,#dm{display:none!important}
  #tl{position:fixed;inset:0;pointer-events:none;z-index:2147483600;font-family:FPX,sans-serif}
  #tl .ng{position:absolute;left:0;bottom:0;width:1000px;height:560px;background:radial-gradient(ellipse 100% 100% at 0% 100%,rgba(10,6,4,.96) 0%,rgba(10,6,4,.93) 55%,rgba(10,6,4,0) 100%)}
  #tl .nar{position:absolute;left:70px;bottom:70px;font-size:62px;line-height:1.35;color:#F6F2EA;-webkit-text-stroke:4px #1D1A22;paint-order:stroke fill;text-shadow:5px 5px 0 #1D1A22;white-space:nowrap}
  #tl .nar b{font-weight:normal;color:#FFD23E}#tl .nar span{display:block}
  #tl .pun{position:absolute;right:60px;top:110px;display:flex;flex-direction:column;align-items:flex-end}
  #tl .pun .band{position:absolute;right:-60px;top:50%;width:760px;height:180px;margin-top:-90px;transform:skewY(-5deg);transform-origin:100% 50%}
  #tl .pun b{position:relative;font-weight:normal;font-size:128px;line-height:1.1;-webkit-text-stroke:6px #1D1A22;paint-order:stroke fill;text-shadow:9px 9px 0 #1D1A22;white-space:nowrap}
  #tl .fl{position:absolute;inset:0;background:#FFF6C8}
  #tl .tt{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 45%,rgba(90,40,10,.75),rgba(10,5,2,.95))}
  #tl .tr{position:absolute;left:50%;top:45%;width:2600px;height:2600px;margin:-1300px;background:repeating-conic-gradient(rgba(242,193,78,.16) 0 8deg,transparent 8deg 16deg)}
  #tl .t1{position:relative;font-size:130px;color:#F6F2EA;-webkit-text-stroke:8px #1D1A22;paint-order:stroke fill;text-shadow:10px 10px 0 #1D1A22}
  #tl .t2{position:relative;font-size:230px;line-height:1;color:#F2C14E;-webkit-text-stroke:10px #1D1A22;paint-order:stroke fill;text-shadow:12px 12px 0 #1D1A22,0 0 60px rgba(242,193,78,.6)}
  #tl .t3{position:relative;margin-top:30px;font-size:52px;color:#FFE59A;letter-spacing:.1em}
  #tl .t4{position:relative;margin-top:26px;font-size:40px;color:#1D1A22;background:#F2C14E;padding:10px 34px;box-shadow:8px 8px 0 #1D1A22;transform:skewX(-10deg)}
  #tl .t5{position:relative;margin-top:22px;font-size:34px;color:#9FE8FF;letter-spacing:.04em}
  #tl .bd{position:absolute;inset:0;background:#000}
  #tl .mid{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;font-size:78px;line-height:1.4;color:#F6F2EA;-webkit-text-stroke:4px #1D1A22;paint-order:stroke fill;text-shadow:5px 5px 0 #1D1A22}
  #tl .mid b{font-weight:normal;color:#FFD23E}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='tl';document.documentElement.appendChild(d);
  fit=function(){};window.__T=0;window.__LOG=[];window.__Z=[1,640,360];
  const wr=(o,n)=>{const f=o[n];o[n]=function(){__LOG.push([n,+__T.toFixed(3),[...arguments].map(a=>typeof a==="object"?null:a)]);return f.apply(this,arguments)}};
  wr(AU,'sfx');wr(AU,'voice');wr(AU,'laugh');wr(AU,'music');
  try{navigator.vibrate=()=>{}}catch(e){}
  document.querySelector('#go').click();CB.debt=function(){};
  window.setTables=(n,hand)=>{while(G.tables.length<n)G.tables.push(newTable(G.tables.length));G.tables.length=n;G.tables.forEach(T=>{T.hand=hand;T.t=Math.random()*1.5;T.frozen=0});SEL=0;UI.layout();UI.ledger&&UI.ledger()};
  window.SHOT={
   open(){CFG.autoInt=2},
   two(){G.money=4.3;G.lifeAll=4.4;G.lifeR=4.4;setTables(2,4);G.up.auto=1;G.up.tap=1},
   auto(){G.money=6.8;G.lifeAll=6.9;setTables(4,5);CFG.autoInt=1.1},
   big(){G.money=9.5;G.lifeAll=9.6;setTables(1,5);CFG.autoInt=99},
   units(){CFG.autoInt=1.2;setTables(2,5)},
   eight(){G.money=Math.max(G.money,40);setTables(8,6);CFG.autoInt=.7},
   prest(){CFG.autoInt=1},
   boss(){setTables(4,6);CFG.autoInt=.55},
   detail(){if(G.boss){G.boss=null;UI.side();UI.bossBar&&UI.bossBar()}setTables(1,7);CFG.autoInt=99;const T=G.tables[0];T.deck=[newCard(0,14,5),newCard(1,14,4),newCard(2,13,3),newCard(3,12,6),newCard(0,11,2),newCard(1,10,5),newCard(2,14,6)];T.cd=0;const r=tap(T);if(r)UI.onFlip(r,false)},
   end(){UI.close&&UI.close()}};
  window.ACT={
   tap(){const T=G.tables[0];T.cd=0;const r=tap(T);if(r){AU.sfx("tap");UI.onFlip(r,true)}},
   royal(){const T=G.tables[0];const keep=T.deck;T.deck=[newCard(1,10,3),newCard(1,11,4),newCard(1,12,5),newCard(1,13,6),newCard(1,14,6)];T.cd=0;const r=tap(T);T.deck=keep;if(r)UI.onFlip(r,true)},
   roll(){const t0=__T;const iv=setInterval(()=>{const k=Math.min(1,(__T-t0)/3.3);G.money=12+k*56;G.lifeAll=Math.max(G.lifeAll,G.money+.2);G.lifeR=G.lifeAll;if(k>=1)clearInterval(iv)},50)},
   prfx(){AU.sfx("prestige");AU.voice("laugh");UI.prFx(1)},
   boss(){BOSS.start();const L=(G.tables[0].last&&G.tables[0].last.L)||10;G.boss.hp=G.boss.max=L+1.4;UI.bossBar()}};
 });

 await p.evaluate(async()=>{await document.fonts.load('124px FPX','翻一张牌凑个型赚把奶滴欠了安迪大笔开局就有每秒自己次你只管看钱往上涨出步算给同花顺万亿兆京路滚到无量数最多桌起手机也不卡转生换筹码戴王冠收入永久变攒够债主决死战放置卡奶蛙凑大钱');await document.fonts.ready});await p.waitForTimeout(800);
 await p.evaluate(([SHOTS,CAPS,FLASH,EV])=>{
  const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,lerp=(a,b,k)=>a+(b-a)*k,CL=x=>Math.max(0,Math.min(1,x));
  const shotAt=t=>SHOTS.find(s=>t>=s[0]&&t<s[1])||SHOTS[SHOTS.length-1];
  let cur=null,ei=0;window.__T0=performance.now();
  const loop=()=>{const t=(performance.now()-__T0)/1000;__T=t;if(t>31)return;requestAnimationFrame(loop);
   const s=shotAt(t);if(cur!==s){cur=s;try{SHOT[s[2]]()}catch(e){console.log('SHOT',s[2],e.message)}while(ei<EV.length&&EV[ei][0]<s[0])ei++}
   while(ei<EV.length&&EV[ei][0]<=t){const k=EV[ei++][1];try{ACT[k]()}catch(e){console.log('ACT',k,e.message)}}
   const zk=ease(CL((t-s[0])/(s[1]-s[0]))),z=lerp(s[3],s[4],zk),fx=s[5],fy=s[6];
   const caps=CAPS.filter(c=>t>=c[0]&&t<c[1]).map(c=>({side:c[2],txt:c[3],col:c[4],a:t-c[0],b:c[1]-t}));
   const fl=FLASH.reduce((a,[x,d])=>t>=x&&t<x+d?Math.max(a,1-(t-x)/d):a,0);

   const K=1.5*z,sh=caps.some(c=>c.side==='R'&&c.a<.14)?Math.sin(t*90)*6:0;
   $("#stage").style.transform=`translate(${960-fx*K+sh}px,${540-fy*K}px) scale(${K})`;
   const e=x=>1-Math.pow(1-cl(x),3),cl=x=>Math.max(0,Math.min(1,x));let h='';
   const N=caps.find(c=>c.side==='N');if(N){const out=cl(N.b/.18),L=N.txt.split('<br>');h+=`<div class="ng" style="opacity:${out}"></div><div class="nar" style="opacity:${out}">${L.map((l,k)=>{const q=e((N.a-k*.22)/.25);return`<span style="opacity:${q};transform:translateX(${(1-q)*-60}px)">${l}</span>`}).join('')}</div>`}
   const R=caps.find(c=>c.side==='R');if(R){const ka=e(R.a/.2),out=cl(R.b/.18);h+=`<div class="pun" style="opacity:${out};transform:translateX(${(1-out)*120}px)"><div class="band" style="background:${R.col};opacity:${.25*ka};transform:skewY(-5deg) scaleX(${ka})"></div><b style="color:${R.col};transform:scale(${2.3-1.3*ka}) rotate(${4-2*ka}deg);opacity:${ka}">${R.txt}</b></div>`}
   if(t>=27){const k=t-27,out=t>29.3?1-(t-29.3)/.7:1,m1=0,a=e((k-.1)/.35),b2=e((k-.45)/.35),c2=e((k-.85)/.35),d2=e((k-1.2)/.35);
    h+=`<div class="tt" style="opacity:${cl(k/.15)}"><div class="tr" style="transform:rotate(${k*14}deg)"></div>
     <div class="mid" style="opacity:${m1};transform:translateY(-50%) scale(${1.15-.15*m1})">为了让你在忙碌的间隙<br>也能看着数字变大，<b>开心一下</b></div>
     <div class="t1" style="opacity:${a};transform:translateY(${(1-a)*-200}px)">奶蛙牌</div><div class="t2" style="opacity:${b2};transform:scale(${2.6-1.6*b2})">凑大钱</div><div class="t3" style="opacity:${c2}">翻牌 · 凑牌型 · 数字越滚越大</div><div class="t4" style="opacity:${d2}">B站搜索「奶蛙牌凑大钱」· 现在就能玩</div><div class="t5" style="opacity:${d2}">bilibili.com/toy/naiwapai2</div></div>`;
    if(out<1)h+=`<div class="bd" style="opacity:${1-out}"></div>`}
   if(t<.25)h+=`<div class="bd" style="opacity:${1-t/.25}"></div>`;
   if(fl)h+=`<div class="fl" style="opacity:${fl*.85}"></div>`;
   document.getElementById('tl').innerHTML=h
  };requestAnimationFrame(loop)},[SHOTS,CAPS,FLASH,EV]);
 const cdp=await ctx.newCDPSession(p);const frames=[];
 cdp.on('Page.screencastFrame',async f=>{frames.push({t:f.metadata.timestamp,d:f.data});cdp.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
 const TW=await p.evaluate(()=>[performance.timeOrigin,__R0,__T0,__S]);const vt=w=>{const rp=w*1000-TW[0];const v=TW[1]+(rp-TW[1])*TW[3];return (v-TW[2])/1000};
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:90,maxWidth:1920,maxHeight:1080,everyNthFrame:1});
 await p.waitForTimeout((DUR*1000+600)/SLOW);await cdp.send('Page.stopScreencast');
 fs.writeFileSync(path.join(__dirname,'cash30_sfx.json'),JSON.stringify(await p.evaluate(()=>__LOG)));
 let list='ffconcat version 1.0\n';const fr=frames.map(f=>({...f,t:vt(f.t)})).filter(f=>f.t>-0.2&&f.t<DUR+.2);
 fr.forEach((f,i)=>{const fn=String(i).padStart(5,'0')+'.jpg';fs.writeFileSync(path.join(OUT,fn),Buffer.from(f.d,'base64'));const nx=fr[i+1]?fr[i+1].t:f.t+1/30;list+=`file ${fn}\nduration ${Math.max(.001,nx-f.t).toFixed(4)}\n`});
 fs.writeFileSync(path.join(OUT,'list.ffconcat'),list);
 console.log('frames',fr.length,'first',fr[0]&&fr[0].t.toFixed(3),'errors',er.slice(0,5));await b.close()})();
