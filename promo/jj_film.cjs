/* 奶蛙挤挤乐 宣传片：1920×1080 30fps 35 秒，用游戏本体逐帧拍（虚拟时钟），镜头自己摆
   node jj_film.cjs frames            → jjf/0000.jpg …（同时记下所有音效调用 → jj_sfx.json）
   node jj_film.cjs stills 2,6,12     → jjs/s_2.0.jpg … 只拍这几秒看看 */
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const mode=process.argv[2]||'frames';const FPS=30,DUR=35;
const OUT=path.join(__dirname,mode==='frames'?'jjf':'jjs');fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});

/* 字幕：N = 左边解说，R = 右边大字 */
const CAPS=[
 [0.35,3.3,'N','我做了一台<br><b>奶蛙娃娃机</b>'],
 [3.55,6.9,'N','爪子抓起奶蛙<br>松手——<br><b>掉进去</b>'],
 [7.15,10.5,'N','两只一样的<br><b>挤在一起</b><br>就变成更大的一只'],
 [10.75,14.1,'N','每只奶蛙<br>都是一块<br><b>亚克力立牌</b>'],
 [14.35,18.3,'N','从<b>奶蛙蛋</b><br>一路挤到<br><b>奶蛙大魔王</b>'],
 [18.55,21.7,'N','连着合体<br>奶蛙笑得<br><b>越来越大声</b>'],
 [21.95,25.5,'N','快满了？<br>过了红线<br>还有 <b>3 秒</b>抢救'],
 [25.75,29.2,'N','每日目标<br>全站排行榜<br>还能<b>晒成绩卡</b>'],
];
const PUNCH=[[1.1,3.3,'奶蛙挤挤乐','#FF9CC0'],[4.6,6.9,'啵叽！','#FFE27A'],[7.9,10.5,'合体！','#FF9CC0'],[11.6,14.1,'亚克力立牌','#BFE6FF'],
 [15.0,18.3,'14 级进化','#FFD23E'],[19.2,21.7,'连合 ×6','#FF9CC0'],[24.3,25.5,'摇一摇！','#7CFFC8'],[26.6,29.2,'上榜！','#FFD23E']];
const FLASH=[3.4,7.0,10.6,14.2,18.4,21.8,25.6,29.4];

/* 镜头：每段一个函数，k = 段内进度 0~1 → {p:[x,y,z], t:[x,y,z]} */
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,L=(a,b,k)=>a+(b-a)*k;
const orbit=(a,r,y,ty)=>({p:[Math.sin(a)*r,y,Math.cos(a)*r],t:[0,ty,0]});
const SHOTS=[
 [0,3.4,k=>{const e=ease(k);return orbit(L(-.75,-.28,e),L(30,40,e),L(17,12,e),L(13,9.6,e))}],
 [3.4,7.0,k=>({p:[0,L(12.2,12.6,k),L(25,23,k)],t:[0,L(10.2,10.4,k),0]})],
 [7.0,10.6,k=>({p:[L(-.6,.6,k),L(4.6,4.2,k),L(17,14.5,ease(k))],t:[0,2.6,0]})],
 [10.6,14.2,k=>{const e=ease(k),a=L(.8,-.8,e);return{p:[Math.sin(a)*9.5,L(3.0,2.4,e),Math.cos(a)*9.5],t:[0,1.5,0]}}],
 [14.2,18.4,k=>({p:[0,L(8.4,8.8,k),L(33,30,k)],t:[0,L(7.2,7.6,k),0]})],
 [18.4,21.8,k=>({p:[0,L(5.2,4.8,k),L(19,17,k)],t:[0,3.2,0]})],
 [21.8,25.6,k=>({p:[0,9.6,L(42,38,ease(k))],t:[0,9.4,0]})],
 [25.6,29.4,k=>orbit(L(-.35,.05,k),36,12,9.6)],
 [29.4,35,k=>{const e=ease(Math.min(1,k*1.3));return orbit(L(.55,.2,e),L(34,40,e),L(13,12.5,e),L(10,9.6,e))}],
];
const camAt=t=>{const s=SHOTS.find(s=>t>=s[0]&&t<s[1])||SHOTS[SHOTS.length-1];return s[2](Math.min(1,(t-s[0])/(s[1]-s[0])))};

/* 事件：[时刻, 要在页面里跑的代码] */
const EV=[
 [0,`toTitle();`],
 [3.4,`$("#title").classList.add("hide");restart();clearAll();
   for(const[lv,x]of[[3,-3.6],[1,-1.9],[4,0.2],[0,2.2],[2,3.9]])mkBall(lv,x,1.5+lv*.3,false);settle(600);setHeld(1);aimX=3.2`],
 [3.9,`aimX=-1.9`],[4.6,`drop()`],
 [5.0,`setHeld(0)`],[5.3,`aimX=2.2`],[6.0,`drop()`],[6.4,`setHeld(2)`],[6.5,`aimX=3.9`],
 [7.0,`drop()`],
 [7.6,`mkBall(3,-3.0,7,false)`],[8.3,`mkBall(4,0.6,7.5,false)`],
 [9.1,`mkBall(1,-1.4,6,false)`],[9.45,`mkBall(1,-1.2,8,false)`],[10.0,`mkBall(5,2.8,8,false)`],[10.3,`mkBall(5,3.2,10,false)`],
 [10.6,`clearAll();for(const[lv,x]of[[6,-3.2],[3,-.7],[8,1.6],[1,3.9],[5,-1.6]])mkBall(lv,x,2+lv*.4,false);settle(900);if(held){held.o.visible=false}`],
 [14.2,`clearAll();if(held)held.o.visible=true;mkBall(2,-4,1,false);mkBall(4,4,1,false);settle(400);mkBall(7,-1.2,8,false);mkBall(7,1.2,10,false)`],
 [15.2,`mkBall(9,-1.5,9,false);mkBall(9,1.5,12,false)`],
 [16.2,`mkBall(11,-1.8,9,false);mkBall(11,1.8,12.5,false)`],
 [17.1,`mkBall(12,-1.8,9,false);mkBall(12,2,13,false)`],
 [18.4,`clearAll();$("#newCard").hidden=true;for(const[lv,x]of[[2,-4],[3,4]])mkBall(lv,x,1,false);settle(300)`],
 ...[[18.6,0,-2.6],[19.05,1,0],[19.5,2,2.4],[19.95,0,-3.2],[20.4,3,0.4],[20.85,1,2.6]].flatMap(([t,lv,x])=>[[t,`mkBall(${lv},${x}-.25,5,false);mkBall(${lv},${x}+.25,6.4,false)`]]),
 [21.8,`clearAll();$("#newCard").hidden=true;const L=[8,5,9,2,7,4,6,1,3,10,0,11,12,1,6,10,3,9,0,4];L.forEach((lv,i)=>mkBall(lv,-3.6+(i%5)*1.8,2+i*1.4,false));settle(2200);for(const b of balls)b.age=9;shakes=1;$("#shakeN").textContent=1;$("#shake").disabled=false`],
 [24.25,`dangerT=0;FILM.holdD=0;$("#shake").click();for(const b of balls.filter(b=>!b.held&&b.y>8).slice(0,4)){burst(b.x,b.y,"#FFC8D6",10,b.r);fkill(b)}`],
 [25.6,`clearAll();for(const[lv,x]of[[6,-3],[9,1.2],[4,-.6],[2,3.8]])mkBall(lv,x,2,false);settle(800);dangerT=0;state="title";LB.show()`],
 [27.5,`(async()=>{const u=await shareCard();modal("晒成绩",'<img class="shareImg" src="'+u+'" alt=""><p class="shareTip">长按图片保存，发动态晒一晒～</p>')})()`],
 [29.4,`$("#modal").hidden=true;toTitle();$("#title").classList.add("filmT")`],
];

(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const ctx=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1});
 await ctx.addInitScript(()=>{window.__T=1000;window.__Q=[];performance.now=()=>window.__T;window.requestAnimationFrame=cb=>{window.__Q.push(cb);return 1};
  window.__tick=t=>{window.__T=t;const q=window.__Q;window.__Q=[];for(const cb of q)cb(t)};
  window.toy={getRankList:async()=>[{nickname:'奶蛙大王',score:12840,rank:1},{nickname:'乔乔',score:9620,rank:2},{nickname:'茉莉茶',score:8410,rank:3},{nickname:'路过的蛙',score:6200,rank:4},{nickname:'小鼠鼠',score:5880,rank:5},{nickname:'挤挤怪',score:4710,rank:6},{nickname:'今天也要挤',score:3960,rank:7}],
   getMyRank:async()=>({rank:4,score:6200}),submitScore:async()=>1,getAuthorProfile:async()=>({status:'ok',data:{nickname:'乔乔'}})}});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:8895/index.html');
 await p.evaluate(()=>localStorage.setItem('naiwa-merge',JSON.stringify({v:5,tut:1,followed:1,games:12,best:6200,dex:[0,1,2,3,4,5,6],mail:{v10:1,hello:1,v11:1,v12:1}})));
 await p.reload();await p.waitForTimeout(3000);
 await p.evaluate(async()=>{await document.fonts.ready;
  window.FILM={t:0,log:[],holdD:1};
  /* 记下所有声音：之后用游戏自己的音频引擎按时间重放 */
  const wrap=(obj,on)=>{for(const k of Object.keys(obj)){if(typeof obj[k]!=='function'||['ok','noise','tone','nz'].includes(k))continue;const f=obj[k];obj[k]=function(...a){if(k!=='motor'||!FILM.mt||FILM.t-FILM.mt>.1){if(k==='motor')FILM.mt=FILM.t;FILM.log.push([on,k,+FILM.t.toFixed(3),a])}return f.apply(this,a)}}};
  wrap(SFX,'SFX');wrap(SX,'SX');
  const _v=voice;voice=function(k,v){FILM.log.push(['voice',k,+FILM.t.toFixed(3),[k,v]]);return _v(k,v)};
  /* 帮手 */
  window.clearAll=()=>{for(const x of balls){if(x.held)continue;scene.remove(x.o);scene.remove(x.sh)}balls=balls.filter(x=>x.held);merges=[];dangerT=0;combo=0};
  window.settle=n=>{for(let i=0;i<n;i++){step(1/480);if(i%8===0)doMerges()}for(const x of balls)x.age=Math.max(x.age,1)};
  window.setHeld=lv=>{if(held){scene.remove(held.o);scene.remove(held.sh);balls=balls.filter(x=>x!==held);held=null}cur=lv;newHeld()};
  window.fkill=x=>{scene.remove(x.o);scene.remove(x.sh);x.dead=true;balls=balls.filter(y=>y!==x)};
  /* 镜头：换成片子的机位 */
  camPose=function(dt,now){const c=FILM.cam;camera.position.set(...c.p);if(camShake>0){camera.position.x+=(Math.random()-.5)*camShake*.8;camera.position.y+=(Math.random()-.5)*camShake*.8}camera.lookAt(...c.t)};
  const st=document.createElement('style');st.textContent=`
   @font-face{font-family:FPX;src:url(tools/fusion-pixel.ttf)}
   #hud,#bot,#andiTip,#title .tPanel,#title .tTop,#pauseM{display:none!important}
   #title{background:none!important;pointer-events:none}
   #film{position:fixed;inset:0;pointer-events:none;z-index:50;font-family:FPX,PX,sans-serif}
   #film .lg{position:absolute;left:0;top:0;bottom:0;width:760px;background:linear-gradient(90deg,rgba(18,8,18,.78),rgba(18,8,18,.45) 60%,rgba(18,8,18,0))}
   #film .rg{position:absolute;right:0;top:0;bottom:0;width:720px;background:linear-gradient(270deg,rgba(18,8,18,.55),rgba(18,8,18,0))}
   #film .n{position:absolute;left:110px;top:50%;font-size:64px;line-height:1.38;color:#FFF4F7;-webkit-text-stroke:9px #2A1020;paint-order:stroke fill;text-shadow:6px 6px 0 #2A1020}
   #film .n b{font-weight:normal;color:#FF9CC0}
   #film .r{position:absolute;right:120px;top:44%;font-size:112px;-webkit-text-stroke:12px #2A1020;paint-order:stroke fill;text-shadow:10px 10px 0 #2A1020;white-space:nowrap;transform-origin:100% 50%}
   #film .fl{position:absolute;inset:0;background:#FFF2F6}
   #film .bk{position:absolute;inset:0;background:#000}
   #film .end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 46%,rgba(70,30,56,.72),rgba(16,6,14,.95))}
   #film .end>div{position:relative;z-index:1;text-align:center}
   #film .end .t1{font-size:44px;color:#FBE9EE;-webkit-text-stroke:6px #2A1020;paint-order:stroke fill}
   #film .end .t2{font-size:180px;line-height:1.05;color:#FFF1F4;-webkit-text-stroke:12px #2A1020;paint-order:stroke fill;text-shadow:10px 10px 0 #2A1020,0 0 60px rgba(255,140,180,.75)}
   #film .end .t3{margin-top:18px;font-size:40px;color:#F3C3AE}
   #film .end .t3 b{font-weight:normal;color:#FF9CC0}
   #film .end .t4{display:inline-block;margin-top:30px;font-size:40px;color:#fff;background:#FB7299;padding:14px 40px;border-radius:18px;box-shadow:0 8px 0 #B94468}
   #film .end img{position:absolute;bottom:0;filter:drop-shadow(0 20px 30px rgba(0,0,0,.6))}
   #newCard{transform:scale(1.6)!important;top:30%!important}
   #combo{font-size:96px!important;top:58%!important}
   #cdn{font-size:300px!important}
   #modal .box,#modal .mBox{transform:scale(1.35);transform-origin:50% 50%}`;document.head.appendChild(st);
  const f=document.createElement('div');f.id='film';document.body.appendChild(f)});
 let T=1000;
 const runEV=async t=>{for(const e of EV)if(e[0]<=t+1e-6&&!e.done){e.done=1;await p.evaluate(c=>{try{(0,eval)(c)}catch(err){console.error('EV',err.message)}},e[1])}};
 const times=mode==='stills'?process.argv[3].split(',').map(Number):null;
 const N=FPS*DUR;let fi=0;const t0=Date.now();
 for(let i=0;i<N;i++){const t=i/FPS;
  if(times&&!times.some(x=>x>=t-1e-6)&&t>Math.max(...times))break;
  await runEV(t);
  const cam=camAt(t);
  await p.evaluate(({t,cam,CAPS,PUNCH,FLASH})=>{FILM.t=t;FILM.cam=cam;
   if(FILM.holdD&&t>22.3&&t<24.25)dangerT=Math.min(2.4,t-22.3);   // 红线倒计时 3、2、1，停在 1 等摇一摇
   const f=document.getElementById('film');let h='';
   if(t<29.4)h+=`<div class="lg"></div><div class="rg"></div>`;
   const c=CAPS.find(c=>t>=c[0]&&t<c[1]);if(c){const k=Math.min(1,(t-c[0])/.25),o=Math.min(k,Math.min(1,(c[1]-t)/.2));h+=`<div class="n" style="opacity:${o};transform:translateY(calc(-50% + ${(1-k)*24}px))">${c[3]}</div>`}
   const pu=PUNCH.find(x=>t>=x[0]&&t<x[1]);if(pu){const k=Math.min(1,(t-pu[0])/.18),o=Math.min(1,(pu[1]-t)/.2);h+=`<div class="r" style="color:${pu[3]};opacity:${o};transform:translateY(-50%) scale(${2.1-1.1*k}) rotate(${-5+3*k}deg)">${pu[2]}</div>`}
   for(const ft of FLASH){if(t>=ft&&t<ft+.2)h+=`<div class="fl" style="opacity:${.7*(1-(t-ft)/.2)}"></div>`}
   if(t<.45)h+=`<div class="bk" style="opacity:${1-t/.45}"></div>`;
   if(t>=29.4){const k=t-29.4,a=e=>Math.max(0,Math.min(1,e)),e1=a(k/.35),e2=a((k-.3)/.35),e3=a((k-.75)/.35),e4=a((k-1.2)/.35),ch=a((k-.2)/.6),out=t>34.3?1-(t-34.3)/.7:1;
    h+=`<div class="end" style="opacity:${a(k/.3)}"><img src="img/l9.png" style="left:70px;height:430px;transform:translateY(${(1-ch)*520}px)"><img src="img/l14.png" style="right:40px;height:470px;transform:translateY(${(1-ch)*560}px)">
     <div><div class="t1" style="opacity:${e1}">两只一样的奶蛙，挤一挤就变大</div><div class="t2" style="opacity:${e2};transform:scale(${2.3-1.3*e2})">奶蛙挤挤乐</div>
     <div class="t3" style="opacity:${e3}">从<b>奶蛙蛋</b>一路挤到<b>奶蛙大魔王</b></div><div class="t4" style="opacity:${e4};transform:translateY(${(1-e4)*20}px)">B站搜索「奶蛙挤挤乐」就能玩</div></div></div>`;
    if(out<1)h+=`<div class="bk" style="opacity:${1-out}"></div>`}
   f.innerHTML=h},{t,cam,CAPS,PUNCH,FLASH});
  T+=1000/FPS;await p.evaluate(t=>{__tick(t);for(const an of document.getAnimations()){try{if(an.playState!=='paused')an.pause();an.currentTime=(an.currentTime||0)+1000/30}catch(e){}}},T);
  if(times){if(times.some(x=>Math.abs(x-t)<.5/FPS))await p.screenshot({path:path.join(OUT,'s_'+t.toFixed(1)+'.jpg'),type:'jpeg',quality:88})}
  else{await p.screenshot({path:path.join(OUT,String(fi).padStart(4,'0')+'.jpg'),type:'jpeg',quality:92});fi++;if(fi%150===0)console.log('frame',fi,Math.round((Date.now()-t0)/1000)+'s')}}
 const log=await p.evaluate(()=>FILM.log);
 if(!times)fs.writeFileSync(path.join(__dirname,'jj_sfx.json'),JSON.stringify(log));
 console.log('sounds',log.length,'errors',errs.slice(0,5));await b.close()})();
