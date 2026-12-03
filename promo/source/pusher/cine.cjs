// 奶蛙推币机 · 宣传片：用真游戏逐帧录（地址里带 ?cine），镜头 / 事件 / 字幕都按时间表走
// 用法：node cine.cjs [frames|stills t1,t2,...]   （需要先在 dist/ 起一个本地服务器：python3 -m http.server 8790）
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const FPS=30,DUR=25,W=1920,H=1080;const mode=process.argv[2]||'frames';
const OUT=path.join(__dirname,mode==='frames'?'frames':'stills');fs.mkdirSync(OUT,{recursive:true});
const stills=mode==='stills'?process.argv[3].split(',').map(Number):null;
/* ---------- 镜头（位置、看向、视角） ---------- */
const S=(t0,t1,a,b,ease='io')=>({t0,t1,a,b,ease});
const shots=[
 S(0,2.4,{pos:[.9,1.1,5.6],look:[0,.15,2.6],fov:30},{pos:[.5,.85,4.9],look:[0,.1,2.6],fov:28}),          // 黑暗里落下一枚金币
 S(2.4,5.0,{pos:[0,2.2,7.5],look:[0,3.2,-3.6],fov:42},{pos:[0,7.2,10],look:[0,2.2,-2.6],fov:44}),        // 通电，镜头拉起看到整台机器
 S(5.0,5.9,{pos:[2.2,4.8,.2],look:[0,2.6,-3],fov:36},{pos:[1.8,4.4,-.4],look:[0,2.2,-3],fov:34}),        // 投币口
 S(5.9,7.3,{pos:[.5,1.3,7.6],look:[0,-.2,2.9],fov:34},{pos:[-.3,1.1,6.9],look:[0,-.3,2.9],fov:32}),      // 前沿：一片币哗啦掉下去
 S(7.3,8.4,{pos:[4.4,5.2,2.8],look:[0,.1,-.2],fov:38},{pos:[3.9,4.7,2.1],look:[0,.1,-.4],fov:35}),         // 奶马冲撞
 S(8.4,9.4,{pos:[-4.2,5.3,3.2],look:[0,.1,-.4],fov:38},{pos:[-3.7,4.8,2.5],look:[0,.1,-.4],fov:35}),       // 功夫奶蛙一掌
 S(9.4,10.25,{pos:[0,13.5,1.8],look:[0,0,.2],fov:44},{pos:[0,12.5,1.4],look:[0,0,.1],fov:42}),           // 俯拍：特殊币下雨
 S(10.25,14.1,{pos:[0,2.45,2.2],look:[0,2.3,-4.2],fov:30},{pos:[0,2.35,.3],look:[0,2.3,-4.2],fov:30},'in'),// 老虎机：就差一个
 S(14.1,15.4,{pos:[0,3.2,1.2],look:[0,3.4,-4],fov:36},{pos:[0,6.5,10.5],look:[0,3,-3],fov:50},'out'),     // 大奖！拉远
 S(15.4,17.3,{pos:[0,9.5,11.5],look:[0,.8,-.4],fov:46},{pos:[1.5,8.5,10.5],look:[0,.6,-.4],fov:46}),      // 币雨
 S(17.3,19.5,{pos:[-2.2,.9,6.8],look:[0,.1,3.2],fov:36},{pos:[-1.2,.7,6.2],look:[0,.0,3.2],fov:34}),      // 前沿：大批掉进收集槽
 S(19.5,25,{pos:[0,8,12],look:[0,2,-2],fov:48},{pos:[0,7.4,11],look:[0,2,-2],fov:47}),                   // 片名
];
/* ---------- 时间点上发生的事 ---------- */
const ev=[
 [.35,'add',['gold',.25,3.4,2.5,{x:0,y:-1,z:0},{x:2.5,y:0,z:1.5}]],
 [5.05,'drop',['frog',.2,.25]],[5.3,'drop',['egg',-1.4,.35]],[5.55,'drop',['frog',1.3,.3]],
 [5.95,'rain',[['frog','frog','frog','frog','gold','frog'],30]],[6.25,'push',[2.4,3.2]],[6.8,'push',[2.9,2.6]],
 [7.3,'drop',['horse',0,.78]],
 [8.4,'drop',['kungfu',.3,.62]],
 [9.35,'rain',[['rainbow','cat','mage','pinkck','horse','goldegg','dog','kungfu','frog','frog'],40]],
 [10.25,'spin',['jack']],
 [17.35,'push',[2.3,3.4]],[18.2,'push',[2.6,3]],
];
/* ---------- 慢动作 / 灯光 ---------- */
const lerp=(a,b,k)=>a+(b-a)*k,cl=x=>Math.max(0,Math.min(1,x));
const tscale=t=>t<2.4?.4:(t>6.2&&t<7.0)?.45:(t>14.1&&t<14.6)?.5:1;
const light=t=>t<2.4?.06:t<4.4?lerp(.06,1,cl((t-2.4)/2)):(t>11.4&&t<14.1)?.55:1;
const bulbs=t=>{if(t<2.4)return 0;if(t<4.3){return [2.4,2.87,3.33,3.8].filter(x=>t>=x).length/4}return 1};
const expo=t=>t<2.4?.85:t>=24.2?lerp(1,0,cl((t-24.2)/.8)):1;
/* ---------- 字幕卡 ---------- */
const cards=[[1.0,2.3,'一枚硬币'],[3.3,4.8,'一台机器'],[11.0,12.9,'一次心跳']];
function ease(e,k){return e==='in'?k*k:e==='out'?1-(1-k)*(1-k):k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2}
function camAt(t){const s=shots.find(s=>t>=s.t0&&t<s.t1)||shots[shots.length-1];const k=ease(s.ease,cl((t-s.t0)/(s.t1-s.t0)));const m=(a,b)=>a.map((v,i)=>lerp(v,b[i],k));return{pos:m(s.a.pos,s.b.pos),look:m(s.a.look,s.b.look),fov:lerp(s.a.fov,s.b.fov,k)}}
function overlay(t){const c=cards.find(c=>t>=c[0]&&t<c[1]);let card=null;if(c){const k=(t-c[0])/(c[1]-c[0]);card={txt:c[2],op:k<.15?k/.15:k>.8?(1-k)/.2:1,sc:1.12-.12*k,sp:.5+.25*k}}
 const title=t>=19.62?{k:cl((t-19.62)/.35),t:t-19.62}:null;const cut=shots.some(s=>Math.abs(t-s.t0)<1/FPS/2&&s.t0>0);
 const flash=[[5.0,.25],[14.1,.5],[19.62,.4]].reduce((a,[x,d])=>t>=x&&t<x+d?Math.max(a,1-(t-x)/d):a,0);
 return{card,title,flash,bars:t<19.5}}
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:1});const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto('http://localhost:8790/index.html');await p.evaluate(()=>localStorage.clear());await p.reload();
 await p.waitForFunction(()=>window.__cine&&!document.querySelector('#loading'),null,{timeout:90000});await p.waitForTimeout(1500);
 await p.evaluate(()=>{__cine.start();const st=document.createElement('style');st.textContent=`
  #tmBtn,#adBtn,#tmBar,#regen{display:none!important}
  #tl{position:fixed;inset:0;pointer-events:none;z-index:50;font-family:'ZCOOL KuaiLe','Noto Sans SC',sans-serif}
  #tl .bar{position:absolute;left:0;right:0;height:96px;background:#000}#tl .bt{top:0}#tl .bb{bottom:0}
  #tl .card{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;color:#fff;font-size:92px;text-shadow:0 0 30px rgba(255,200,80,.7),0 6px 0 rgba(0,0,0,.6)}
  #tl .fl{position:absolute;inset:0;background:#fff}
  #tl .ttl{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 50%,rgba(30,15,60,.35),rgba(10,5,24,.85))}
  #tl .lg{font-size:190px;line-height:1;background:linear-gradient(180deg,#fffbe0,#ffe05a 40%,#ffab1a 75%,#ff7a10);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 10px 0 #5a2a10) drop-shadow(0 0 40px rgba(255,190,60,.6));-webkit-text-stroke:3px #3a1206}
  #tl .sub{margin-top:34px;font-size:46px;color:#ffe9f4;letter-spacing:.3em;text-shadow:0 4px 0 rgba(0,0,0,.6)}
  #tl .tag{margin-top:22px;font-size:34px;color:#1a0e2e;background:linear-gradient(180deg,#ffe27a,#ffb84d);padding:8px 34px;border-radius:999px;box-shadow:0 6px 0 #b9772a}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='tl';document.body.appendChild(d)});
 const N=stills?0:FPS*DUR;let ei=0,vt=0;const times=stills||[...Array(N).keys()].map(i=>i/FPS);const t0=Date.now();
 for(let i=0;i<times.length;i++){const t=times[i];
  /* 还没到这个时间点的事件，按顺序补上（截图模式也一样按时间推进） */
  while(vt<t-1e-6){const step=Math.min(1/FPS,t-vt);const tt=vt+step;while(ei<ev.length&&ev[ei][0]<=tt){const[,fn,args]=ev[ei++];await p.evaluate(([fn,args])=>__cine[fn](...args),[fn,args])}
   const c=camAt(tt);await p.evaluate(([dt,c,L,B,E,vt])=>{__cine.cam(c);__cine.set({light:L,bulbs:B,expo:E,vt});__cine.frame(dt)},[step*tscale(tt),c,light(tt),bulbs(tt),expo(tt),tt]);vt=tt}
  if(t===0){const c=camAt(0);await p.evaluate(([c])=>{__cine.cam(c);__cine.set({light:.06,bulbs:0,expo:.85});__cine.frame(1/30)},[c])}
  const o=overlay(t);await p.evaluate(o=>{const d=document.getElementById('tl');let h='';
   if(o.card)h+=`<div class="card" style="opacity:${o.card.op};transform:translateY(-50%) scale(${o.card.sc});letter-spacing:${o.card.sp}em">${o.card.txt}</div>`;
   if(o.title){const k=o.title.k,s=k<1?2.6-1.6*(1-Math.pow(1-k,3)):1+Math.sin(o.title.t*2)*.01;const sub=Math.min(1,Math.max(0,(o.title.t-.6)/.4)),tag=Math.min(1,Math.max(0,(o.title.t-1.1)/.35));
    h+=`<div class="ttl"><div class="lg" style="transform:scale(${s});opacity:${Math.min(1,k*2)}">奶蛙推币机</div><div class="sub" style="opacity:${sub}">推 到 停 不 下 来</div><div class="tag" style="opacity:${tag};transform:scale(${.8+.2*tag})">B站 Toy 新作</div></div>`}
   if(o.bars)h+='<div class="bar bt"></div><div class="bar bb"></div>';if(o.flash)h+=`<div class="fl" style="opacity:${o.flash}"></div>`;d.innerHTML=h},o);
  await p.screenshot({path:path.join(OUT,(stills?'s_'+t:String(i).padStart(4,'0'))+'.jpg'),type:'jpeg',quality:92});
  if(!stills&&i%60===0)console.log('frame',i,'/',N,((Date.now()-t0)/1000|0)+'s',await p.evaluate(()=>__cine.count()))}
 if(!stills)fs.writeFileSync(path.join(__dirname,'sfx_log.json'),JSON.stringify(await p.evaluate(()=>__cine.log())));
 console.log('errors',er.slice(0,5));await b.close()})();
