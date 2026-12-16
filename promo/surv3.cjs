// 奶蛙幸存者 1.2 宣传片（横屏 1920×1080，35 秒，30 帧）
// 真游戏逐帧录：虚拟时间一帧一帧往前走，CSS 动画按虚拟时间对齐。游戏竖屏放中间，两边是燃系大字，背景是游戏画面的模糊放大
// 用法：node surv_cine.cjs [frames|stills t1,t2,...]（先在 naiwa-survivor 根目录起服务：python3 -m http.server 8892）
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const FPS=30,DUR=30;const mode=process.argv[2]||'frames';
const OUT=path.join(__dirname,mode==='frames'?'sf3':'ss3');fs.mkdirSync(OUT,{recursive:true});
// [开始, 结束, 镜头名, 起始缩放, 结束缩放]
const SHOTS=[[0,3.2,'open',1.5,1.15],[3.2,7.0,'elite',1,1.06],[7.0,11.0,'mission',1,1.05],[11.0,14.4,'escort',1.04,1],[14.4,18.6,'shop',1,1],
 [18.6,22.6,'twin',1,1.05],[22.6,25.6,'carnage',1,1.1],[25.6,30,'title',1,1]];
// N=左边的旁白，R=右边的大字（第 5 项是小字）
const CAPS=[[.3,3.1,'N','《奶蛙幸存者》<br>更新到 <b>1.8</b> 啦','','#FFFFFF'],[1.2,3.1,'R','1.8 大更新','','#FFD23E'],
 [3.3,6.9,'N','小怪会变成<b>精英</b><br>头上写着<br>它的本事','','#FFFFFF'],[4.0,6.9,'R','精英词条','疾速 / 分裂 / 自爆 / 召唤','#FF8A3D'],
 [7.1,10.9,'N','紧急任务<br>带着迷路的奶蛙<br><b>限时逃脱</b>','','#FFFFFF'],[7.8,10.9,'R','护送逃脱','失败扣奶滴！','#7BE0A0'],
 [11.1,14.3,'N','救出来的幸存者<br>会<b>跟着你一起打</b>','','#FFFFFF'],[11.8,14.3,'R','幸存者小队','最多带 4 个','#9FE8FF'],
 [14.5,18.5,'N','两把橙色武器<br>合成<b>神话</b><br>三件装备合一件','','#FFFFFF'],[15.3,18.5,'R','神话','吸附范围 +40%','#FF4A4A'],
 [18.7,22.5,'N','后期首领波<br><b>两个首领</b><br>一起来','','#FFFFFF'],[19.5,22.5,'R','双首领','','#FF4A3A'],
 [22.7,25.5,'N','无尽模式<br>越打越强<br><b>停不下来</b>','','#FFFFFF'],[23.2,25.5,'R','无尽','','#FFD23E']];
const FLASH=[[3.2,.2],[7.0,.2],[10.2,.3],[11.0,.2],[14.4,.2],[16.4,.35],[18.6,.25],[22.6,.3],[25.6,.4]];
const EV=[[1.0,'swarm'],[3.6,'elites'],[5.0,'elites'],[7.3,'mis'],[11.3,'feed'],[12.6,'feed'],[15.4,'wmenu'],[16.4,'wmerge'],[16.9,'skull'],[17.5,'item3'],[18.9,'twin'],[20.4,'feed'],[22.8,'feed'],[23.7,'feed'],[24.6,'feed']];
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,lerp=(a,b,k)=>a+(b-a)*k,cl=x=>Math.max(0,Math.min(1,x));
const shotAt=t=>SHOTS.find(s=>t>=s[0]&&t<s[1])||SHOTS[SHOTS.length-1];
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1});await ctx.addInitScript(()=>{Object.defineProperty(window,'innerWidth',{get:()=>390,configurable:true});Object.defineProperty(window,'innerHeight',{get:()=>844,configurable:true})});const p=await ctx.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{const t=m.text();if(/SHOT|ACT/.test(t))console.log('PAGE',t)});
 await p.goto('http://localhost:8892/index.html');
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('naiwa-survivor',JSON.stringify({tut:1,tutShop:1,wins:3,best:20,runs:9,coins:860,dmax:3,chars:{xs:1,hr:1,hp:1,kn:1,m6:1,tf:1,hg:1,fj:1},ends:{xs:1,hr:2,hp:1,kn:1,m6:1,tf:1,hg:1,fj:1},mailRead:{v12:1,hello:1},unI:Object.keys(UNLOCK_I),unW:Object.keys(UNLOCK_W).concat(START_UNLOCK_W),set:{music:false,sfx:false,vib:false}}))});
 await p.reload();await p.waitForTimeout(2500);
 await p.evaluate(()=>{
  const st=document.createElement('style');st.textContent=`
  @font-face{font-family:FPX;src:url(tools/fusion-pixel.ttf)}
  html,body{background:#0d0a12!important;overflow:hidden!important}
  #bgc{position:fixed;inset:0;width:1920px;height:1080px;z-index:0}
  #stage{z-index:1;box-shadow:0 0 0 6px #1D1A22,0 0 80px rgba(0,0,0,.8)}
  .hint,.follow,#frOv,.chFlash{display:none!important}
  .modal.cdx{animation:none!important;background:rgba(14,10,20,.94)!important}
  #tl{position:fixed;inset:0;pointer-events:none;z-index:2147483600;font-family:FPX,sans-serif}
  #tl .stripes{position:absolute;inset:0;background:repeating-linear-gradient(-60deg,rgba(255,255,255,.035) 0 26px,transparent 26px 60px)}
  #tl .vg{position:absolute;inset:0;background:radial-gradient(ellipse 70% 90% at 50% 50%,transparent 40%,rgba(0,0,0,.75) 100%)}
  #tl .cap{position:absolute;top:0;bottom:0;width:640px;display:flex;flex-direction:column;align-items:center;justify-content:center}
  #tl .cap.L,#tl .cap.N{left:0}#tl .cap.R{right:0}
  #tl .nar{position:relative;padding:0 46px 0 60px;font-size:60px;line-height:1.35;color:#F6F2EA;-webkit-text-stroke:4px #1D1A22;paint-order:stroke fill;text-shadow:5px 5px 0 #1D1A22;white-space:nowrap}
  #tl .nar b{font-weight:normal;color:#FFD23E}#tl .nar span{display:block}
  #tl .band{position:absolute;left:-40px;right:-40px;top:50%;height:210px;margin-top:-105px;transform:skewY(-6deg)}
  #tl .big{position:relative;font-size:124px;line-height:1.1;color:var(--c);-webkit-text-stroke:5px #1D1A22;paint-order:stroke fill;text-shadow:8px 8px 0 #1D1A22,0 0 40px var(--g);white-space:nowrap}
  #tl .sm{position:relative;margin-top:22px;font-size:40px;color:#1D1A22;background:#F6F2EA;padding:6px 22px;box-shadow:6px 6px 0 #1D1A22;transform:skewX(-10deg);white-space:nowrap}
  #tl .fl{position:absolute;inset:0;background:#FFF6C8}
  #tl .tt{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 45%,rgba(60,30,90,.65),rgba(8,5,12,.94))}
  #tl .tr{position:absolute;left:50%;top:45%;width:2600px;height:2600px;margin:-1300px;background:repeating-conic-gradient(rgba(242,193,78,.16) 0 8deg,transparent 8deg 16deg)}
  #tl .t1{position:relative;font-size:150px;color:#F6F2EA;-webkit-text-stroke:8px #1D1A22;paint-order:stroke fill;text-shadow:10px 10px 0 #1D1A22}
  #tl .t2{position:relative;font-size:230px;line-height:1;color:#F2C14E;-webkit-text-stroke:10px #1D1A22;paint-order:stroke fill;text-shadow:12px 12px 0 #1D1A22,0 0 60px rgba(242,193,78,.6)}
  #tl .t3{position:relative;margin-top:34px;font-size:52px;color:#F6F2EA;letter-spacing:.12em}
  #tl .t4{position:relative;margin-top:26px;font-size:40px;color:#1D1A22;background:#F2C14E;padding:10px 34px;box-shadow:8px 8px 0 #1D1A22;transform:skewX(-10deg)}
  #tl .bd{position:absolute;inset:0;background:#000}
  #tl .t5{position:relative;margin-top:22px;font-size:34px;color:#9FE8FF;letter-spacing:.04em}`;document.head.appendChild(st);
  const bc=document.createElement('canvas');bc.id='bgc';bc.width=480;bc.height=270;document.body.prepend(bc);
  const d=document.createElement('div');d.id='tl';document.documentElement.appendChild(d);
  fit=function(){};const sg=$("#stage");window.__K=1080/(H*2);sg.style.transform=`translate(-50%,-50%) scale(${__K})`;
  window.__T=0;window.__LOG=[];
  const wr=(o,n,tag)=>{const f=o[n];o[n]=function(){__LOG.push([tag||n,+__T.toFixed(3),[...arguments].map(a=>typeof a==="object"?null:a)]);return f.apply(this,arguments)}};
  wr(AU,'sfx');wr(AU,'voice');wr(AU,'laugh');wr(AU,'pick');wr(AU,'music');
  hurt=function(){};buzz=function(){};addXp=function(){};try{achGive=function(){}}catch(e){};UI.levelCards=function(){G.lvQ=0};
  window.bot=()=>{INPUT.vec=()=>{const a=__T*1.3;return{x:Math.cos(a)*.55,y:Math.sin(a*.8)*.45}}};
  window.RUNG=(wave,ws,st,map,boss)=>{clearUI();document.querySelectorAll('.modal').forEach(m=>m.remove());TITLE.stop();newRun(ws[0].id,'xs',0);G.map=map||'grass';G.biome=-1;G.wave=wave;G.weapons=ws.map(w=>({id:w.id,t:w.t}));G.st=st||{};G.items=G.items||{};calcStats();P.hp=G.S.hp;
   if(boss){BIG_BOSS[wave]=[boss]}startWave();WV.ev=null;WV.wx=null;WV.goal=null;WV.len=999;document.querySelectorAll('.goal').forEach(e=>e.remove());bot()};
  window.ring=(n,r0,r1,ks)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,d=r0+Math.random()*(r1-r0);const e=enemyOf(ks[i%ks.length],Math.max(20,Math.min(WW-20,P.x+Math.cos(a)*d)),Math.max(20,Math.min(WH-20,P.y+Math.sin(a)*d)));e.sp=1;WV.en.push(e)}};
  const E5=w=>({id:w,t:5});
  window.SHOT={
   open(){RUNG(1,[{id:'pistol',t:2}],{hp:30},'ocean');ring(5,100,170,['dog','mouse'])},
   fight(){RUNG(9,[{id:'shotgun',t:3},{id:'sword',t:3},{id:'orbit',t:3},{id:'boomer',t:3}],{hp:80,dmg:40,aspd:30,crit:15});ring(60,80,260,['dog','mouse','snake','chick','purple'])},
   sea(){RUNG(12,[{id:'flamer',t:4},{id:'orbit',t:4},{id:'gatling',t:4},{id:'boomer',t:4}],{hp:200,dmg:90,aspd:40,crit:20},'ocean');ring(55,80,240,['dog','mouse','nurse','shield','spit','snake'])},
   boss(){RUNG(10,[E5('flamer'),E5('wsword'),E5('sorbit'),E5('sboomer')],{hp:300,dmg:60,aspd:40,crit:20},'ocean','t_boilerdragon');WV.warn=[];WV.bossSpawned=1;ring(24,120,260,['dog','mouse','spit'])},
   chest(){WV.done=false;WV.bossDead=0;document.querySelectorAll('.modal').forEach(m=>m.remove());UI.busy=false;PAUSE=false;const r=Math.random;let n=0;Math.random=()=>(++n<=2?.01:r());openChest({x:P.x,y:P.y-10,big:false});Math.random=r},
   laugh(){document.querySelectorAll('.modal').forEach(m=>m.remove());CHESTQ.on=false;CHESTQ.q=[];PAUSE=false;if(WV.boss){WV.en=WV.en.filter(e=>!e.E.boss);WV.boss=null;UI.bossBar&&UI.bossBar(null)}ring(50,60,200,['dog','mouse','snake','cat']);G.items.sign=1;G.bigLaugh=1;G.laugh=.9},
   carnage(){document.querySelectorAll('.modal').forEach(m=>m.remove());RUNG(17,[E5('gatling'),E5('flamer'),E5('cbomb'),E5('sorbit'),E5('saura'),E5('sboomer')],{hp:400,dmg:260,aspd:70,crit:45,range:40},'ocean');ring(55,80,240,['dog','mouse','snake','cat','purple'])},
   gold(){WV.en=[];WV.tx=[];WV.fx=[];WV.pools=[];WV.shots=[];INPUT.vec=()=>({x:0,y:0});for(let i=0;i<60;i++){const a=Math.random()*6.283,d=30+Math.random()*90;WV.drops.push({x:P.x+Math.cos(a)*d,y:P.y+Math.sin(a)*d*.8,v:i%9===0?9:i%4===0?4:1,t:.4,vx:0,vy:0,z:0})}},
   codex(){RUN=false;clearUI();META.seenE=Object.fromEntries(Object.keys(ENEMIES).map(k=>[k,1]));META.bossK=Object.fromEntries(Object.keys(BOSS_DEF).map(k=>[k,1]));UI.codex('boss')},
   title(){document.querySelectorAll('.modal').forEach(m=>m.remove());clearUI();UI.title()}};
  Object.assign(window.SHOT,{
   elite(){RUNG(12,[{id:'shotgun',t:4},{id:'sword',t:3},{id:'orbit',t:4},{id:'boomer',t:3}],{hp:200,dmg:30,aspd:30,crit:15});ring(40,110,260,['dog','mouse','snake','cat'])},
   mission(){RUNG(14,[{id:'flamer',t:4},{id:'orbit',t:4},{id:'gatling',t:4}],{hp:300,dmg:70,aspd:40},'ocean');ring(26,140,260,['dog','mouse','snake'])},
   escort(){RUNG(13,[{id:'shotgun',t:4},{id:'orbit',t:4},{id:'boomer',t:4}],{hp:300,dmg:50,aspd:30});G.esc=[];for(const k of['hr','kn','m6','tf']){const mx=escHp()*3;G.esc.push({k,hp:mx,max:mx,x:P.x+rnd(-24,24),y:P.y+rnd(-16,16),cd:rnd(0,.6),face:1,hurt:0})}ring(36,110,240,['dog','mouse','snake','cat'])},
   shop(){WV.en=[];WV.drops=[];RUN=false;clearUI();G.wave=14;G.money=380;G.weapons=[{id:'pistol',t:4},{id:'pistol',t:4},{id:'sword',t:3},{id:'orbit',t:4}];G.items={skull:2,apple:1,clover:4,star:1};calcStats();
    G.offers=[{type:'i',id:'skull',t:4,price:96,full:96},{type:'w',id:'gatling',t:3,price:120,full:120},{type:'i',id:'apple',t:4,price:88,full:88},{type:'w',id:'shotgun',t:2,price:64,full:64}];
    try{G.offers=G.offers.map(o=>ITEMS[o.id]||WEAPONS[o.id]?o:null)}catch(e){}UI.shop()},
   twin(){document.querySelectorAll('.modal').forEach(m=>m.remove());clearUI();RUNG(25,[E5('gatling'),E5('flamer'),E5('sorbit'),E5('sboomer')],{hp:600,dmg:160,aspd:60,crit:30},'grass');G.mode='endless';ring(24,140,260,['dog','mouse','snake'])}});
  window.ACT2={
   elites(){let n=0;for(const e of WV.en){if(n>=4)break;if(!e.af&&!e.E.boss&&hyp(e.x-P.x,e.y-P.y)<220){makeElite(e);n++}}},
   mis(){WV.misRoll=1;misStart();const M=WV.mis;const a=-1.1;M.ex=Math.max(60,Math.min(WW-60,P.x+Math.cos(a)*230));M.ey=Math.max(100,Math.min(WH-60,P.y+Math.sin(a)*230));M.T=24;
    INPUT.vec=()=>{const M=WV.mis;if(!M||M.state!=='run')return{x:Math.cos(__T*1.3)*.4,y:Math.sin(__T)*.3};const dx=M.ex-P.x,dy=M.ey-P.y,d=Math.hypot(dx,dy)||1;return d<10?{x:0,y:0}:{x:dx/d*.9,y:dy/d*.9}}},
   wmenu(){weaponMenu(0)},
   wmerge(){const b=document.querySelector('#m');if(b)b.click()},
   skull(){G.items.skull=2;G.offers[0]={type:'i',id:'skull',t:4,price:96,full:96};UI.shopDraw('再来一个骷髅就能合成神话！')},
   item3(){buy(0)},
   twin(){const ks=['b_flame','b_cat'];ks.forEach((k,i)=>{const e=enemyOf(k,P.x+(i?110:-110),P.y-110);e.sp=1;bossInit(e);let hv=e.hp;Object.defineProperty(e,'hp',{get:()=>hv,set:v=>{hv=Math.max(v,e.max*.45)},configurable:true});WV.en.push(e);WV.boss=e});UI.bossBar(WV.boss);AU.sfx('boss');shake(10);UI.banner('双首领来袭！','烈焰蛙王 和 冰霜奶猫女王 一起来了')}};
  window.ACT={
   swarm(){ring(60,110,300,['dog','mouse','snake'])},
   bossin(){const e=enemyOf('t_boilerdragon',P.x,P.y-95);e.sp=1;bossInit(e);{let hv=e.hp;Object.defineProperty(e,'hp',{get:()=>hv,set:v=>{hv=Math.max(v,e.max*.35)},configurable:true})}WV.en.push(e);WV.boss=e;UI.bossBar(e);AU.sfx('boss');shake(10);HS=1.3;CAMZ={t:1.3,T:1.3,e};UI.bossIntro(e)},
   hard(){if(WV.boss){WV.boss.hp=Math.max(WV.boss.hp,WV.boss.max*.6)}},
   laugh(){G.laugh=1;laughNow()},
   drops(){for(const d of WV.drops)d.mag=2},
   feed(){ring(42,90,240,['dog','mouse','snake','cat','purple','chick'])}};
 });
 await p.evaluate(async()=>{await document.fonts.load('124px FPX','奶蛙幸存者更新到大精英词条头上写着它的本事疾速分裂自爆召唤紧急任务带迷路限时逃脱护送失败扣奶滴救出来跟你一起打小队最多两把橙色武器合成神话三件装备合一件吸附范围后期首领波两个起来双无尽模式越强停不下手机电脑横屏都能玩搜索');await document.fonts.ready});await p.waitForTimeout(500);
 const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setVirtualTimePolicy',{policy:'pause'});
 const adv=ms=>new Promise(r=>{cdp.once('Emulation.virtualTimeBudgetExpired',r);cdp.send('Emulation.setVirtualTimePolicy',{policy:'advance',budget:ms})});
 const syncAnim=()=>p.evaluate(()=>{const now=performance.now();for(const a of document.getAnimations()){if(a.__v0==null)a.__v0=now-(a.currentTime||0);if(a.playState!=="finished"){try{a.pause();a.currentTime=now-a.__v0}catch(e){}}}});
 const times=mode==='stills'?process.argv[3].split(',').map(Number):[...Array(FPS*DUR).keys()].map(i=>i/FPS);
 let cur=null,ei=0,vt=0;const t0=Date.now();
 for(let fi=0;fi<times.length;fi++){const t=times[fi];
  while(vt<t-1e-6||(fi===0&&cur===null)){const step=Math.max(1e-3,Math.min(1/FPS,t-vt));const tt=Math.max(vt+step,0);const s=shotAt(Math.min(tt,t));
   if(cur!==s){cur=s;await p.evaluate(n=>{try{SHOT[n]()}catch(e){console.log('SHOT',n,e.message)}},s[2]);while(ei<EV.length&&EV[ei][0]<s[0])ei++}
   while(ei<EV.length&&EV[ei][0]<=tt){const k=EV[ei++][1];await p.evaluate(k=>{try{(window.ACT2[k]||ACT[k])()}catch(e){console.log('ACT',k,e.message)}},k)}
   await p.evaluate(tt=>{__T=tt},tt);await adv(step*1000);vt=tt;if(t===0)break}
  const s=shotAt(t),zk=ease(cl((t-s[0])/(s[1]-s[0]))),zoom=lerp(s[3],s[4],zk);
  const caps=CAPS.filter(c=>t>=c[0]&&t<c[1]).map(c=>({side:c[2],big:c[3],sm:c[4],col:c[5],a:t-c[0],b:c[1]-t}));
  const fl=FLASH.reduce((a,[x,d])=>t>=x&&t<x+d?Math.max(a,1-(t-x)/d):a,0);
  await p.evaluate(([t,zoom,caps,fl])=>{
   const sg=$("#stage");const shk=caps.some(c=>c.a<.14)?(Math.sin(t*90)*6):0;sg.style.transform=`translate(-50%,-50%) translate(${shk}px,0) scale(${__K*zoom})`;
   const bc=document.getElementById('bgc'),g=bc.getContext('2d');g.filter='blur(6px) brightness(.42) saturate(1.4)';const ch=480*cv.height/cv.width;g.drawImage(cv,0,0,cv.width,cv.height,-20,(270-ch)/2-20,520,ch+40);g.filter='none';
   const e=x=>1-Math.pow(1-cl(x),3),cl=x=>Math.max(0,Math.min(1,x));
   let h=`<div class="stripes" style="background-position:${(t*120)%120}px 0"></div><div class="vg"></div>`;
   for(const c of caps){const ka=e(c.a/.2),out=cl(c.b/.18),dir=c.side==='R'?1:-1;
    if(c.side==='N'){const L=c.big.split('<br>');h+=`<div class="cap N" style="opacity:${out};transform:translateX(${-(1-out)*80}px)"><div class="nar">${L.map((l,k)=>{const q=e((c.a-k*.22)/.25);return`<span style="opacity:${q};transform:translateX(${(1-q)*-60}px)">${l}</span>`}).join('')}</div></div>`;continue}
    const glow=c.col==='#FFFFFF'?'rgba(255,255,255,.35)':c.col+'99';
    h+=`<div class="cap ${c.side}" style="opacity:${out};transform:translateX(${dir*(1-out)*120}px)"><div class="band" style="background:${c.col==='#FFFFFF'?'#2A2238':c.col};opacity:${.22*ka};transform:skewY(${dir*6}deg) scaleX(${ka})"></div>
     <div class="big" style="--c:${c.col};--g:${glow};transform:scale(${2.3-1.3*ka}) rotate(${dir*(-4+2*ka)}deg);opacity:${ka}">${c.big}</div>${c.sm?`<div class="sm" style="opacity:${e((c.a-.18)/.2)};transform:skewX(-10deg) translateY(${(1-e((c.a-.18)/.2))*30}px)">${c.sm}</div>`:''}</div>`}
   if(t>=25.6){const k=t-25.6,out=t>29.3?1-(t-29.3)/.7:1;
    const a=e((k)/.35),b2=e((k-.35)/.35),c2=e((k-.8)/.35),d2=e((k-1.2)/.35),f2=e((k-1.6)/.35);
    h+=`<div class="tt" style="opacity:${cl(k/.15)}"><div class="tr" style="transform:rotate(${k*14}deg)"></div>
     <div class="t1" style="opacity:${a};transform:translateY(${(1-a)*-200}px)">奶蛙</div><div class="t2" style="opacity:${b2};transform:scale(${2.6-1.6*b2})">幸存者</div><div class="t3" style="opacity:${c2}">精英、护送、神话、双首领 · 1.8</div><div class="t5" style="opacity:${d2}">手机竖屏、电脑和 iPad 横屏都能玩</div><div class="t4" style="opacity:${f2}">B站搜索「奶蛙幸存者」</div></div>`;
    if(out<1)h+=`<div class="bd" style="opacity:${1-out}"></div>`}
   if(t<.25)h+=`<div class="bd" style="opacity:${1-t/.25}"></div>`;
   if(fl)h+=`<div class="fl" style="opacity:${fl*.85}"></div>`;
   document.getElementById('tl').innerHTML=h},[t,zoom,caps,fl]);
  await syncAnim();
  await p.screenshot({path:path.join(OUT,(mode==='stills'?'s_'+t:String(fi).padStart(4,'0'))+'.jpg'),type:'jpeg',quality:92,timeout:20000});
  if(mode==='stills')console.log(t,await p.evaluate(()=>!G||!WV?'title':JSON.stringify([G.wave,WV.boss&&WV.boss.k,WV.boss&&Math.round(WV.boss.hp),WV.bossDead,WV.en.filter(e=>e.E.boss).map(e=>e.k+':'+Math.round(e.hp)),(__LOG.slice(-3))])));
  if(0)console.log('DBG',t,await p.evaluate(()=>{const m=document.querySelector('.modal.cdx');if(!m)return'none';const r=m.getBoundingClientRect(),b=m.querySelector('.box').getBoundingClientRect(),c=getComputedStyle(m);return JSON.stringify([r.x|0,r.y|0,r.width|0,r.height|0,b.x|0,b.y|0,b.width|0,b.height|0,c.opacity,c.display,c.visibility,getComputedStyle(document.querySelector('#ui')).display,document.querySelector('#stage').style.transform])}));
  if(fi%60===0)console.log('frame',fi,((Date.now()-t0)/1000).toFixed(0)+'s')}
 fs.writeFileSync(path.join(__dirname,'surv3_sfx.json'),JSON.stringify(await p.evaluate(()=>__LOG)));
 console.log('errors',er.slice(0,5));await b.close()})();
