/* 奶蛙冒险队 · 新手引导：安迪带着玩前 3 关。进度 SV.tu：0 新玩家，3 学会弹珠台和升级，9 教完了（或跳过）。只往前走，跟着存档走 */
"use strict";
const GD={el:null,lock:0,tg:null,rc:null,key:""};
{const d=document.createElement("div");d.id="coach";d.hidden=true;d.innerHTML=`<div class="ring"></div><div class="bub"><img src="img/andi.webp" alt=""><div><p></p><div class="cb"><button class="ck ok">知道了</button><button class="ck skip">跳过教学</button></div></div></div>`;document.body.appendChild(d);GD.el=d;
 d.querySelector(".ok").onclick=()=>{AU.init();AU.k("click",.5);const f=GD.okf;GD.okf=null;if(f)f();gdStep()};
 d.querySelector(".skip").onclick=()=>{AU.init();AU.k("click",.5);SV.tu=9;if(S){S.hold=0;S.guardOff=0;S.lim=0;S.tg=null}save();gdOff();toast("教学关掉了，直接玩吧")}}
const gdRect=()=>{if(GD.tg){const e=document.querySelector(GD.tg);if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return{x:r.left,y:r.top,w:r.width,h:r.height}}return GD.rc?GD.rc():null};
function gdOff(){if(GD.el.hidden)return;GD.hard=0;GD.el.hidden=true;GD.lock=0;GD.key="";GD.tg=null;GD.rc=null;GD.okf=null}
/* o：t 文字，tg 高亮的按钮（选择器），rc 高亮的画面区域，ok 点「知道了」做什么，lock 只能点高亮的地方，top 气泡放顶上 */
function gdSay(o){const n=GD.key!==o.t;GD.key=o.t;GD.tg=o.tg||null;GD.rc=o.rc||null;GD.lock=o.lock?1:0;GD.hard=o.hard;if(o.ok)GD.okf=o.ok;const E=GD.el,B=E.querySelector(".bub"),R=E.querySelector(".ring");
 if(n){E.querySelector("p").innerHTML=o.t;E.querySelector(".ok").hidden=!o.ok;B.classList.remove("pop");void B.offsetWidth;B.classList.add("pop");AU.pop(620)}
 E.hidden=false;const r=gdRect(),H0=innerHeight,cs=getComputedStyle(document.documentElement),sat=parseFloat(cs.getPropertyValue("--sat"))||0,bh=B.offsetHeight;
 R.hidden=!r;if(r){const p=6;R.style.cssText=`left:${r.x-p}px;top:${r.y-p}px;width:${r.w+p*2}px;height:${r.h+p*2}px;border-radius:${o.rc?"50%":"18px"}`}
 R.classList.toggle("dark",!!o.lock);let y=r?(r.y>H0*.5?r.y-bh-22:r.y+r.h+22):sat+92;if(o.top)y=sat+92;if(o.fy)y=H0*o.fy;B.style.top=Math.max(sat+8,Math.min(H0-bh-(sat?90:12),y))+"px"}
/* 锁住的时候，只有高亮的地方和气泡里的按钮能点 */
for(const ev of["pointerdown","click"])document.addEventListener(ev,e=>{if(GD.el.hidden||!GD.lock||e.target.closest("#coach .ck"))return;const r=gdRect();if(r&&e.clientX>=r.x-8&&e.clientX<=r.x+r.w+8&&e.clientY>=r.y-8&&e.clientY<=r.y+r.h+8)return;if(!r&&!GD.okf&&!GD.hard)return;
 e.stopPropagation();e.preventDefault();if(ev==="click"){const R=GD.el.querySelector(".ring");R.classList.remove("nudge");void R.offsetWidth;R.classList.add("nudge")}},true);
const gdVis=id=>!$("#"+id).hidden;
function gdFight(){const L=S.L,i=L.i;if(L.d||L.week||L.endless||i>2||SV.star[i]||S.pick)return gdOff();const g=S.tg||(S.tg={k:0,at:0}),live=S.foes.filter(f=>!f.dead&&f.sp>=1),nx=()=>{g.k++;g.at=S.t;gdOff()},say=(t,s,f)=>{gdSay({t,top:1});if(S.t-g.at>s||(f&&f()))nx()};
 if(i===0){if(g.k===0){S.guardOff=1;S.lim=TOP+(LINE-TOP)*.52;if(S.hitN)return nx();if(live.length)gdSay({t:S.shotN>2?"虚线碰到怪了再松手。往下拉得越长，弹得越快、打得越痛！":"怪来了！<b>按住弹弓往下拉</b>，虚线对准怪，松手！",top:1})}
  else if(g.k===1)say("漂亮！弹弓是反着来的：<b>往左下拉，就往右上飞</b>。",6,()=>S.kills>2);
  else if(g.k===2){S.guardOff=0;S.lim=0;say("三位守卫也来帮忙了，<b>各守一条路，自动打</b>。漏掉的你来补！",5)}
  else if(g.k===3)say("怪走到篱笆就会咬窝，<b>最上面的血条</b>掉光就输了。",5)}
 else if(i===1){if(g.k===0){if(!live.length)return;S.hold=1;gdSay({t:"怪头上的圆点是属性：<b>水克火，火克木，木克土，土克雷，雷克水</b>。打中被克的，伤害 1.5 倍！",rc:()=>{const f=live[0],c=cv.getBoundingClientRect();return{x:c.left+f.x-f.r*1.2,y:c.top+f.y-f.r*1.3,w:f.r*2.4,h:f.r*2.4}},lock:1,ok(){S.hold=0;nx()}})}
  else if(g.k===1){if(S.wave<1||live.length<2)return gdOff();if(S.nUlt)return nx();if(!g.f){g.f=1;S.energy=100}S.hold=1;gdSay({t:"大招满了！<b>点一下彩虹奶蛙</b>，横扫全场！",rc:()=>{const c=cv.getBoundingClientRect();return{x:c.left+ULT.x()-ULT.r,y:c.top+ULT.y()-ULT.r,w:ULT.r*2,h:ULT.r*2}},lock:1})}
  else if(g.k===2)say("打怪就能攒大招，攒满随时放。<b>留给首领最划算</b>。",4.5)}
 else if(g.k===0){if(live.length)say("三个弹手轮流上弹弓，本事都不一样：<b>骑士穿透、功夫反弹、茶壶爆炸</b>。",6)}}
function gdMenu(){const m=gdVis("map"),card=gdVis("card"),pan=gdVis("panel"),T=SV.st;if(gdVis("pick")||$("#boot"))return gdOff();
 if(!SV.star[0]){if(card)return gdSay({t:"上面是会来的怪，下面是你的队伍。<b>出战！</b>",tg:"#go",lock:1});if(m&&!pan&&mc===0)return gdSay({t:"我是安迪！奶蛙窝被怪盯上了，<b>从第 1 关开始</b>，我教你守。",tg:'.nd[data-l="0"]',lock:1});return gdOff()}
 if(SV.tu<3&&SV.star[1]){const up=SV.slot.some(l=>l>1),pin=(T.pin||0)>=3||up||(SV.mb<1&&!P0);
  if(gdVis("end"))return gdSay({t:"打赢了！先<b>回地图</b>，我教你把队伍变强。",tg:"#toMap",lock:1});
  if(gdVis("pin")){if(!pin)return gdSay({t:"<b>按住台面往下拖，松手</b>弹出去，掉进哪格就拿什么。先弹 3 颗试试！",fy:.9});if(P0&&P0.balls.length)return gdSay({t:"看它掉进哪一格……",fy:.9,lock:1,hard:1});return gdSay({t:"拿到东西了！关掉这里，去<b>给队伍升级</b>。",tg:"#pinX",lock:1})}
  if(pan&&$("#pT").textContent.startsWith("队伍")){if(!up)return gdSay({t:"花糖果<b>升一级</b>。等级跟着位置走，以后换人也不掉级。",tg:'[data-u="0"]',lock:1});return gdSay({t:"变强了！每次打完关，都记得来升一升。",tg:"#pX",lock:1})}
  if(m&&!card&&!pan){if(!pin)return gdSay({t:"怪掉的弹珠，拿到<b>弹珠台</b>换糖果和金币。",tg:"#pinB",lock:1});if(!up){const c=COST(SV.slot[0]);if(SV.cd<c){gain({cd:c-SV.cd});drawMap()}return gdSay({t:"糖果够了，去<b>队伍</b>里升级。",tg:"#teamB",lock:1})}SV.tu=3;save();gdOff();toast("学会升级了，继续打第 3 关！")}return gdOff()}
 if(SV.tu===3&&SV.star[2]){const pl=(T.pull||0)>0;
  if(gdVis("end"))return gdSay({t:"能量攒够了！<b>回地图</b>，去扭一个新伙伴。",tg:"#toMap",lock:1});
  if(gdVis("gacha")){if(gBusy)return gdOff();if(gdVis("got"))return gdSay({t:"新伙伴来了！<b>收下</b>它。",tg:"#gOk",lock:1,top:1});if(!pl)return gdSay({t:"一次 50 能量，过关就能攒。<b>扭一次！</b>",tg:"#g1",lock:1});return gdSay({t:"关掉这里，去队伍里看看它。",tg:"#gX",lock:1})}
  if(pan&&$("#pT").textContent.startsWith("队伍"))return gdSay({t:"换人：<b>先点上面一个位置，再点下面的伙伴</b>。守卫和弹手分开排。教完啦，送你弹珠 60、能量 50！",fy:.46,lock:1,ok(){SV.tu=9;gain({mb:60,en:50});AU.play("andi",.8);gdOff();drawTeam(1)}});
  if(m&&!card&&!pan){if(!pl){if(SV.en<PULL)gain({en:PULL-SV.en});return gdSay({t:"能量够了，去<b>扭蛋机</b>扭一个新伙伴！",tg:"#gachaB",lock:1})}return gdSay({t:"去<b>队伍</b>里，把新伙伴换上场。",tg:"#teamB",lock:1})}}
 gdOff()}
function gdStep(){try{if(SV.tu>=9||PAUSE||document.querySelector("#frOv"))return gdOff();if(S&&S.sim)return;if(S&&!S.over)return gdFight();if(CLOUD==="wait"&&!SV.star[0]&&!SV.rev&&performance.now()<9000)return gdOff();gdMenu()}catch(e){gdOff();if(S)S.hold=0}}
setInterval(gdStep,150);
