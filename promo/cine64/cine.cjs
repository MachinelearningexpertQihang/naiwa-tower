// 奶蛙之塔 6.4 宣传片（横屏 1920×1080，27 秒）
// 真游戏逐帧录：浏览器用「虚拟时间」一帧一帧往前走（计时器、动画都跟着走），CSS 动画按虚拟时间对齐，画面不掉帧
// 用法：node cine.cjs [frames|stills t1,t2,...]（先在 naiwa-tower 根目录起服务：python3 -m http.server 8796）
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const FPS=30,DUR=27;const mode=process.argv[2]||'frames';
const OUT=path.join(__dirname,mode==='frames'?'frames':'stills');fs.mkdirSync(OUT,{recursive:true});
const C=(s,x,y)=>({s,x,y});
// [开始, 结束, 镜头名, 起始镜头, 结束镜头]；s 缩放，x/y 平移（舞台像素）
const SHOTS=[
 [0.0, 3.0,'moon',   C(1.2,-120,40), C(1.42,-260,60)],
 [3.0, 5.6,'heroes', C(1.38,230,30), C(1.38,-230,30)],
 [5.6, 9.4,'battle', C(1.08,40,10),  C(1.22,-20,30)],
 [9.4,10.9,'map',    C(1.25,0,60),   C(1.1,0,-40)],
 [10.9,12.6,'pet',   C(1.45,180,40), C(1.6,170,60)],
 [12.6,16.0,'boss',  C(1.05,0,0),    C(1.2,-80,30)],
 [16.0,17.8,'reveal',C(1.05,0,0),    C(1.15,90,0)],
 [17.8,18.25,'m1',   C(1.15,0,0),    C(1.05,0,0)],
 [18.25,18.7,'m2',   C(1.15,0,0),    C(1.05,0,0)],
 [18.7,19.15,'m3',   C(1.15,0,0),    C(1.05,0,0)],
 [19.15,19.6,'m4',   C(1.15,0,0),    C(1.05,0,0)],
 [19.6,27.0,'title', C(1.12,0,0),    C(1.2,0,0)]];
const CARDS=[[.5,2.8,'爬塔','big'],[3.25,5.4,'六位主角 · 六种打法','low'],[5.9,9.2,'卡牌 · 六百多张自由组牌','low'],[9.55,12.4,'肉鸽 · 每一局都不一样','low'],[13.9,15.9,'一层一层 · 爬到塔顶','low']];
const FLASH=[[3.0,.2],[5.6,.2],[9.4,.2],[10.9,.15],[12.6,.3],[14.2,.12],[15.2,.18],[16.0,.25],[17.8,.12],[18.25,.12],[18.7,.12],[19.15,.12],[19.6,.5]];
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,lerp=(a,b,k)=>a+(b-a)*k,cl=x=>Math.max(0,Math.min(1,x));
const shotAt=t=>SHOTS.find(s=>t>=s[0]&&t<s[1])||SHOTS[SHOTS.length-1];
const camAt=t=>{const s=shotAt(t),k=ease(cl((t-s[0])/(s[1]-s[0])));return{s:lerp(s[3].s,s[4].s,k),x:lerp(s[3].x,s[4].x,k),y:lerp(s[3].y,s[4].y,k)}};
// 时间点上要做的事（游戏里的动作）
const EV=[[6.0,'play'],[6.55,'play'],[7.1,'play'],[7.65,'play'],[8.2,'play'],[8.75,'play'],[11.3,'petHit'],[12.75,'bossTitle'],[14.2,'big'],[15.2,'big2']];
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});const p=await ctx.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(process.env.DBG)console.log('PAGE',m.text().slice(0,200))});
 await p.goto('http://localhost:8796/index.html');
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('nwt-meta',JSON.stringify({tut:1,trainBase:1,train:{kungfu:1},memo:{naiwa:1,kungfu:1,mage:1,knight:1,vamp:1,gu:1},heroRuns:{naiwa:3,kungfu:2,mage:1,knight:1,vamp:1,gu:1},wins:3,boss:{blob:{k:1}},pet:{lv:7,candy:0,on:1}}));localStorage.setItem('nwt-audio',JSON.stringify({music:false,sfx:false}))});
 await p.reload();await p.waitForTimeout(6000);
 await p.evaluate(()=>{const b=document.getElementById('boot');if(b)b.remove();fit();fit=function(){};
  try{M.stSeen=M.stSeen||{};for(const k in STAT)M.stSeen[k]=1}catch(e){}
  const st=document.createElement('style');st.textContent=`
  html,body{background:#000;overflow:hidden!important;width:1280px;height:720px}
  .stTip,#memoTip,.tipBox,.newSt,#toast,.toast,#hint{display:none!important}
  #tl{position:fixed;inset:0;pointer-events:none;z-index:2147483600;font-family:'NWBrush','ZCOOL KuaiLe','PingFang SC',sans-serif}
  #tl .zqb{position:absolute;left:0;right:0;height:62px;background:#000}
  #tl .zqv{position:absolute;inset:0;background:radial-gradient(ellipse 80% 70% at 50% 50%,transparent 55%,rgba(0,0,0,.6) 100%)}
  #tl .zqc{position:absolute;left:0;right:0;top:36%;text-align:center;color:#fff;font-size:96px;font-weight:900;text-shadow:0 0 40px rgba(255,60,60,.5),0 6px 0 rgba(0,0,0,.7)}
  #tl .zqc.low{top:auto;bottom:86px;font-size:46px;letter-spacing:.4em!important}
  #tl .zqd{position:absolute;inset:0;background:#000}#tl .zqf{position:absolute;inset:0;background:#fff}
  #tl .zqt{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 50%,rgba(40,0,0,.55),rgba(5,0,0,.92))}
  #tl .zq1{font-size:170px;font-weight:900;color:#fff;letter-spacing:.08em;-webkit-text-stroke:3px #000;filter:drop-shadow(0 10px 0 #b3001b) drop-shadow(0 0 40px rgba(255,40,60,.55))}
  #tl .zq1 i{font-style:normal;color:#e5191c;-webkit-text-stroke:3px #fff}
  #tl .zqs{margin-top:26px;font-size:40px;color:#fff;letter-spacing:.25em;text-shadow:0 4px 0 rgba(0,0,0,.6)}
  #tl .zqg{margin-top:24px;font-size:28px;color:#fff;background:#e5191c;padding:8px 30px;transform:skewX(-12deg);box-shadow:6px 6px 0 #000}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='tl';document.documentElement.appendChild(d);
  window.__T=0;window.__LOG=[];const wrap=n=>{const f=window[n];if(typeof f!=="function")return;window[n]=function(){__LOG.push([n,+__T.toFixed(3),[...arguments].map(a=>typeof a==="object"?null:a)]);return f.apply(this,arguments)}};
  // 顶栏、提示都不要
  window.CLEAN=()=>{document.querySelectorAll('.stTip,#memoTip,.tipBox,.newSt,.bubble.tip').forEach(e=>e.remove());const t=document.getElementById('talk');if(t)t.classList.remove('on')};
  window.RESET=()=>{try{closeCardInfo()}catch(e){}try{closeOv()}catch(e){}document.querySelectorAll('.qzPick,.petBox').forEach(e=>e.remove());CLEAN()};
  window.BATTLE=(grp,act)=>{RESET();gainXP=async()=>{};if(!S){newRun('kungfu',0)}const o=$('#ov');o.classList.remove('on');o.innerHTML='';S.act=act||1;S.pendGrp=grp;S.hp=S.max;busy=false;startCombat('m')};
  window.SHOT={
   moon(){RESET();show('none');setBg('title');document.querySelectorAll('#top').forEach(e=>e.classList.remove('on'))},
   heroes(){RESET();heroSelect()},
   battle(){S=null;BATTLE(["butler","bride","scream"],2)},
   hatch(){RESET();delete M.pet;M.petPend=0;show('none');setBg('title');petHatch()},
   pet(){RESET();M.pet={lv:7,candy:0,on:1};S=null;BATTLE(["butler","bride","scream"],2)},
   boss(){RESET();S=null;BATTLE(["demon"],4)},
   reveal(){RESET();cardReveal(Object.keys(CARDS).filter(k=>CARDS[k].r==='L'),3)},
   m1(){RESET();codex();const b=document.querySelector('#ov .tabs button[data-t="tal"]');b&&b.click()},
   m2(){RESET();titleScreen();petPanel()},
   m3(){RESET();S=null;BATTLE(["butler","bride","scream"],1);setTimeout(()=>{try{levelUp()}catch(e){}},50)},
   map(){RESET();S=null;gainXP=async()=>{};newRun('kungfu',0);const o=$('#ov');o.classList.remove('on');o.innerHTML='';S.act=2;S.map=genMap();openMap()},
   m4(){RESET();codex();const b=document.querySelector('#ov .tabs button[data-t="rel"]');M.relSeen={};Object.keys(RELICS).slice(0,40).forEach(k=>M.relSeen[k]=1);b&&b.click()},
   title(){RESET();titleScreen()}};
  window.ACT={
   play(){if(!B||B.over)return;busy=false;B.myTurn=true;B.p.energy=9;const cs=B.hand.filter(c=>CARDS[c.id].type==='atk');const c=cs[0]||B.hand[0];if(!c){B.hand.push(mk('k_kick',0));return}const t=B.alive()[0];if(t&&t.hp<20)t.hp=t.max=60;playCard(c,t)},
   petHit(){if(!B)return;B.petAcc=180;B.turn=2;B.myTurn=true;petAct()},
   bossTitle(){bossTitle('demon','第五层首领')},
   big(){if(!B)return;busy=false;B.myTurn=true;B.p.energy=9;B.p.str=(B.p.str||0)+40;const c=B.hand.find(c=>CARDS[c.id].type==='atk')||mk('k_kick',1);if(!B.hand.includes(c))B.hand.push(c);playCard(c,B.alive()[0])},
   big2(){ACT.big()}};
  // 记下音效（配音时重放）
  ['sfx','sxPlay','voiceEgg'].forEach(wrap);
 });
 const cdp=await ctx.newCDPSession(p);console.log('VV',await p.evaluate(()=>JSON.stringify({s:visualViewport.scale,x:visualViewport.offsetLeft,y:visualViewport.offsetTop})));await cdp.send('Emulation.resetPageScaleFactor').catch(e=>console.log(e.message));await cdp.send('Emulation.setVirtualTimePolicy',{policy:'pause'});
 const adv=ms=>new Promise(r=>{cdp.once('Emulation.virtualTimeBudgetExpired',r);cdp.send('Emulation.setVirtualTimePolicy',{policy:'advance',budget:ms})});
 const syncAnim=()=>p.evaluate(()=>{const now=performance.now();for(const a of document.getAnimations()){if(a.__v0==null)a.__v0=now-(a.currentTime||0);if(a.playState!=="finished"){try{a.pause();a.currentTime=now-a.__v0}catch(e){}}}});
 const times=mode==='stills'?process.argv[3].split(',').map(Number):[...Array(FPS*DUR).keys()].map(i=>i/FPS);
 let cur=null,ei=0,vt=0;const t0=Date.now();
 for(let fi=0;fi<times.length;fi++){const t=times[fi];
  while(vt<t-1e-6){const step=Math.min(1/FPS,t-vt);const tt=vt+step;const s=shotAt(tt);
   if(cur!==s){cur=s;await p.evaluate(n=>{try{SHOT[n]()}catch(e){console.log(e)}},s[2]);while(ei<EV.length&&EV[ei][0]<s[0])ei++}
   while(ei<EV.length&&EV[ei][0]<=tt){const k=EV[ei++][1];await p.evaluate(k=>{try{ACT[k]()}catch(e){console.log(e)}},k)}
   await p.evaluate(tt=>{__T=tt;CLEAN()},tt);await adv(step*1000);vt=tt}
  const c=camAt(t);const card=CARDS.find(x=>t>=x[0]&&t<x[1]);const fl=FLASH.reduce((a,[x,d])=>t>=x&&t<x+d?Math.max(a,1-(t-x)/d):a,0);const tt=t>=19.6?t-19.6:-1;
  await p.evaluate(([c,card,fl,tt,t])=>{window.scrollTo(0,0);document.documentElement.scrollLeft=document.body.scrollLeft=0;const sg=document.getElementById('stage');sg.style.transform=`translate(-50%,-50%) translate(${c.x}px,${c.y}px) scale(${c.s})`;
   let h='<div class="zqv"></div>';
   if(card){const k=card.k;h+=`<div class="zqd" style="opacity:${card.kind==='big'?.35:0}"></div><div class="zqc ${card.kind}" style="opacity:${k<.15?k/.15:k>.82?(1-k)/.18:1};transform:scale(${1.08-.08*k});letter-spacing:${.3+.25*k}em">${card.txt}</div>`}
   if(t<19.6)h+='<div class="zqb" style="top:0"></div><div class="zqb" style="bottom:0"></div>';
   if(tt>=0){const e=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);const a=e(tt/.4),b2=e((tt-.7)/.45),c2=e((tt-1.2)/.4);const out=t>26.2?1-(t-26.2)/.8:1;
    h+=`<div class="zqt" style="opacity:${Math.min(1,tt/.2)*out}"><div class="zq1" style="transform:scale(${2.2-1.2*a});opacity:${a}">奶蛙之<i>塔</i></div><div class="zqs" style="opacity:${b2}">肉鸽 · 卡牌 · 爬塔</div><div class="zqg" style="opacity:${c2}">6.4 版本 · 现已上线</div></div>`}
   if(fl)h+=`<div class="zqf" style="opacity:${fl}"></div>`;if(t>26.2)h+=`<div class="zqd" style="opacity:${(t-26.2)/.8}"></div>`;
   document.getElementById('tl').innerHTML=h},[c,card?{txt:card[2],kind:card[3],k:(t-card[0])/(card[1]-card[0])}:null,fl,tt,t]);
  await syncAnim();
  await p.screenshot({path:path.join(OUT,(mode==='stills'?'s_'+t:String(fi).padStart(4,'0'))+'.jpg'),type:'jpeg',quality:90,timeout:15000});
  if(process.env.DBG)console.log('T',t,await p.evaluate(()=>{const cr=document.querySelector('#tl .card');console.log('RECT',innerWidth,innerHeight,document.documentElement.clientWidth,JSON.stringify(document.getElementById('tl').getBoundingClientRect()).slice(0,90));console.log('R2',innerWidth,innerHeight,JSON.stringify(document.getElementById('tl').getBoundingClientRect()),getComputedStyle(document.documentElement).transform,getComputedStyle(document.body).transform,scrollX,scrollY);const o=document.querySelector('#ov');return (o&&o.classList.contains('on'))+' '+(o?o.innerText.slice(0,20).replace(/\n/g,' '):'')+' scr:'+[...document.querySelectorAll('section.on')].map(e=>e.id).join(',')}));if(mode!=='stills'&&fi%90===0)console.log('frame',fi,'/',times.length,((Date.now()-t0)/1000|0)+'s')}
 fs.writeFileSync(path.join(__dirname,'sfx_log.json'),JSON.stringify(await p.evaluate(()=>__LOG)));
 console.log('errors',er.slice(0,5));await b.close()})();
