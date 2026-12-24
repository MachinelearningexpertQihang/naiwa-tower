/* ============ 界面：血量 / EX 卡、开场字卡、击倒、死亡进度、结算、三选一、主页、暂停、手机按键 ============
   配色参考和田三造《配色事典》：墨黑、象牙、胭脂红、山吹黄、孔雀蓝、珊瑚粉 */
const PAL={ink:"#1d1a22",ivory:"#f3ead6",red:"#c8323a",gold:"#e9b44c",teal:"#2d6e74",rose:"#e58aa0",mist:"#9aa3ad",deep:"#2b2433"};
var panel=function(x,y,w,h,fill=PAL.ivory,ink=PAL.ink){rect(x-2,y,w+4,h,ink);rect(x,y-2,w,h+4,ink);rect(x,y,w,h,fill);rect(x+2,y+h,w,2,"rgba(0,0,0,.35)")}

/* ---------- 战斗中的 HUD（左下角，和老式横版射击一样） ---------- */
var hud=function(){if(!P)return;const x=8,y=VH-22;
 const low=P.hp<=1;panel(x,y,36,15,low&&Math.floor(G.t*6)%2?PAL.red:PAL.ivory);txt("HP "+P.hp,x+18,y+2,{c:low?"#fff":PAL.ink,align:"center",shadow:false});
 for(let i=0;i<5;i++){const cx=x+44+i*12,full=P.ex>=(i+1)*CARD,part=clamp((P.ex-i*CARD)/CARD,0,1);
  rect(cx-1,y-1,11,17,PAL.ink);if(full){const fl=P.ex>=MAXEX&&Math.floor(G.t*8)%2;rect(cx,y,9,15,fl?"#fff":PAL.gold);rect(cx+2,y+2,5,11,fl?PAL.gold:"#f7d98a");rect(cx+3,y+5,3,5,PAL.red)}
  else{rect(cx,y,9,15,"#3a3342");if(part>0)rect(cx,y+15-15*part,9,15*part,"#8a7a52")}}
 txt(WEAP[P.wep[P.wi]].n,x+108,y+2,{c:PAL.ivory,size:12});
 if(P.ex>=MAXEX&&Math.floor(G.t*4)%2)txt("超必杀就绪！按大招键",x+44,y-15,{c:PAL.gold});
 if((P.frost||0)>1||P.frozen>0){const fx=x,fy=y-12;rect(fx-1,fy-1,38,6,PAL.ink);rect(fx,fy,36*(P.frozen>0?1:P.frost/100),4,P.frozen>0?"#ffffff":"#7fc6ef");txt("冻",fx+40,fy-5,{c:"#bfe4ff"})}
 if(B&&B.mod){const m=MODS[B.mod];txt("塔况："+m.n,VW-8,6,{c:PAL.mist,align:"right"})}}

/* ---------- 开场字卡 ---------- */
const QUIPS=["今天天气真好，适合打一架！","奶蛙从不后退，最多往后跳一下。","输了？那就再来一次嘛。","深呼吸……然后冲！","别眨眼，粉色的可以拍飞！"];
var introDraw=function(t){const s=STAGES[R.cur];
 if(t<1.6){const k=easeOB(t/.35);g.globalAlpha=clamp(1.6-t,0,1)*2>1?1:clamp((1.6-t)*2,0,1);
  rect(0,VH/2-36,VW,72,"rgba(29,26,34,.82)");txt(`第 ${R.fight} 战 · ${s.place}`,VW/2,VH/2-30,{c:PAL.gold,align:"center",size:12});
  g.save();g.translate(VW/2,VH/2+4);g.scale(k,k);txt(s.boss,0,-10,{c:PAL.ivory,align:"center",size:24,thick:true});g.restore();
  txt(R.quip,VW/2,VH/2+20,{c:PAL.mist,align:"center"});g.globalAlpha=1}
 else if(t<2.4){const k=easeOB((t-1.6)/.3);g.save();g.translate(VW/2,VH/2);g.scale(k,k);txt("准备……",0,-12,{c:PAL.ivory,align:"center",size:24,thick:true});g.restore()}
 else if(t<3.1){const k=easeOB((t-2.4)/.22);g.save();g.translate(VW/2,VH/2);g.rotate(-.06);g.scale(k*1.1,k*1.1);txt("开 打 ！",0,-18,{c:PAL.gold,align:"center",size:36,thick:true});g.restore()}}
var koDraw=function(t){if(t<.3)return;const k=easeOB((t-.3)/.3);g.save();g.translate(VW/2,VH/2-10);g.rotate(-.08);g.scale(k*1.2,k*1.2);rect(-110,-26,220,52,PAL.ink);rect(-106,-22,212,44,PAL.red);txt(STAGES[R.cur].koTxt||"击 倒 ！",0,-18,{c:PAL.ivory,align:"center",size:36,thick:true});g.restore()}

/* ---------- 死亡：老式横版射击那条进度条 ---------- */
function deadDraw(){const s=STAGES[R.cur];rect(0,0,VW,VH,"rgba(20,16,26,.72)");
 const w=300,h=150,x=VW/2-w/2,y=VH/2-h/2-6;panel(x,y,w,h);txt("你被打倒了！",VW/2,y+10,{c:PAL.red,align:"center",size:24,shadow:false});
 txt(pick2(R.deadLine),VW/2,y+40,{c:PAL.deep,align:"center",shadow:false});
 const bx=x+24,bw=w-48,by=y+70,boss=!s.kind;rect(bx,by,bw,4,PAL.ink);if(boss)[.34,.70].forEach(f=>{rect(bx+bw*f-1,by-4,2,12,PAL.ink)});
 const prog=clamp(1-B.hp/B.max,0,1);rect(bx,by,bw*prog,4,PAL.red);
 spr(SP.hero,bx+bw*prog,by-1,{sx:.6,sy:.6});const bi={sea:SP.boss,ink:SP.boss2,rock:SP.boss3,cup:SP.boss4,snow:SP.boss5,icedrag:SP.boss6,lava:SP.boss7,forge:SP.boss8}[B.id];if(bi)spr(bi,bx+bw,by+6,{sx:.16,sy:.16});else{rect(bx+bw-1,by-22,2,22,PAL.ink);rect(bx+bw+1,by-22,12,8,PAL.red)}
 txt(s.kind==="run"?`跑了 ${Math.round(prog*100)}%`:s.kind==="trial"?`守住了 ${Math.round(prog*100)}%`:`打掉了 ${Math.round(prog*100)}%`,VW/2,by+12,{c:PAL.deep,align:"center",shadow:false});
 if(R.lost)txt(`这次出海带的 ${R.lost} 个祝福散了……`,VW/2,y+90,{c:PAL.red,align:"center",shadow:false});
 menuDraw(["重打这一战","回到海上"],VW/2,y+108,true)}
function pick2(a){return a}

/* ---------- 菜单（键盘上下 + 跳/确认；触屏直接点） ---------- */
const MENU={i:0,items:[],rects:[]};
var menuDraw=function(items,cx,y,light){MENU.items=items;MENU.rects=[];items.forEach((s,i)=>{const on=i===MENU.i,w=120,h=16,x=cx-w/2,yy=y+i*20;MENU.rects.push({x,y:yy,w,h,i});
 if(on){rect(x,yy,w,h,light?PAL.ink:PAL.gold);txt(s,cx,yy+2,{c:light?PAL.gold:PAL.ink,align:"center",shadow:false})}else txt(s,cx,yy+2,{c:light?PAL.deep:PAL.ivory,align:"center",shadow:!light})})}
function menuInput(){const n=MENU.items.length;if(!n)return-1;if(PR.u){MENU.i=(MENU.i+n-1)%n;SFX.ui()}if(PR.d){MENU.i=(MENU.i+1)%n;SFX.ui()}
 if(PR.jump||PR.start||PR.shoot&&!TOUCH.on){SFX.pick();const r=MENU.i;consume("jump");consume("start");return r}
 if(TAP){const t=TAP;TAP=null;for(const r of MENU.rects)if(t.x>=r.x&&t.x<=r.x+r.w&&t.y>=r.y-2&&t.y<=r.y+r.h+2){MENU.i=r.i;SFX.pick();return r.i}}return-1}

/* ---------- 结算 ---------- */
function gradeOf(st,time,hp){let pts=0;pts+=time<100?2:time<150?1:0;pts+=Math.min(3,hp);pts+=Math.min(3,st.parry);pts+=Math.min(3,st.ex+st.sup*2);const max=11;
 const gr=pts>=11?"S":pts>=10?"A+":pts>=8?"A":pts>=6?"B+":pts>=4?"B":"C";return{gr,pts,max}}
function resultDraw(t){const r=R.last,S=STAGES[r.stage];rect(0,0,VW,VH,"rgba(20,16,26,.8)");const w=340,h=214,x=VW/2-w/2,y=VH/2-h/2-4;panel(x,y,w,h);
 txt(S.kind==="run"?"到 终 点 ！":S.kind==="tut"?"毕 业 ！":S.kind==="trial"?"试 炼 成 功 ！":"胜 利 ！",VW/2,y+8,{c:PAL.red,align:"center",size:24,shadow:false});txt(S.kind?S.place:S.boss+" 被打败了",VW/2,y+34,{c:PAL.deep,align:"center",shadow:false});
 const rows=[["用时",fmtT(r.time)],["剩余生命",r.hp+" / "+R.maxhp],["弹反",r.st.parry+" 次"],["EX / 超必杀",r.st.ex+" / "+r.st.sup]];
 rows.forEach(([a,b],i)=>{const k=clamp((t-.3-i*.15)/.2,0,1);if(k<=0)return;g.globalAlpha=k;txt(a,x+26,y+54+i*16,{c:PAL.deep,shadow:false});txt(b,x+w-26,y+54+i*16,{c:PAL.ink,align:"right",shadow:false});rect(x+26,y+67+i*16,w-52,1,"#d8cdb4");g.globalAlpha=1});
 const L=r.lines.length?r.lines:["这次没有新的奶蛙币（首杀和第一次 A 才给）"];L.slice(0,3).forEach((l,i)=>{const k=clamp((t-1-i*.2)/.2,0,1);if(k<=0)return;g.globalAlpha=k;txt(l,x+26,y+122+i*15,{c:r.lines.length?"#a8743e":"#8b8090",shadow:false});g.globalAlpha=1});
 if(t>1.4){const k=easeOB((t-1.4)/.3);g.save();g.translate(x+w-38,y+24);g.rotate(-.18);g.scale(k*1.25,k*1.25);rect(-22,-16,44,32,PAL.red);rect(-20,-14,40,28,PAL.ivory);txt(r.gr.gr,0,-12,{c:PAL.red,align:"center",size:24,shadow:false});g.restore()}
 if(t>1.9)menuDraw([S.kind==="trial"||S.kind==="tut"||SAVE.bless.length>=5?"回到海上":"挑一个祝福，回到海上"],VW/2,y+h-24,true)}
function fmtT(s){s=Math.floor(s);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}

/* ---------- 三选一（肉鸽） ---------- */
const PICKS=[
 {k:"heart",n:"多一颗心",d:"生命上限 +1",f:R=>{R.maxhp++}},
 {k:"dbl",n:"二段跳",d:"空中还能再跳一次",f:R=>R.mods.dbl=1,once:1},
 {k:"dashInv",n:"烟雾冲刺",d:"冲刺时无敌",f:R=>R.mods.dashInv=1,once:1},
 {k:"magnet",n:"弹反磁铁",d:"弹反判定变大",f:R=>R.mods.magnet=1,once:1},
 {k:"fastEX",n:"能量饮料",d:"EX 能量涨得快 40%",f:R=>R.mods.fastEX=1,once:1},
 {k:"smile",n:"笑一笑",d:"受伤时 25% 机率笑着躲开",f:R=>R.mods.smile=1,once:1},
 {k:"dmgUp",n:"辣椒奶",d:"所有伤害 +20%",f:R=>R.mods.dmgUp=1,once:1},
 {k:"parryHeal",n:"弹反回血",d:"每弹反 3 次回 1 颗心",f:R=>R.mods.parryHeal=1,once:1},
 {k:"w_spread",n:"散弹蛙",d:"新武器：近距离扇形散射",f:R=>R.weps.push("spread"),wep:"spread"},
 {k:"w_homing",n:"追踪泡泡",d:"新武器：自动追着打",f:R=>R.weps.push("homing"),wep:"homing"},
 {k:"w_bottle",n:"回旋奶瓶",d:"新武器：飞出去再飞回来",f:R=>R.weps.push("bottle"),wep:"bottle"},
 {k:"ex1",n:"一张 EX 卡",d:"下一战开场就有 2 张卡",f:R=>R.ex0=200}];
function rollPicks(){const pool=PICKS.filter(p=>!(p.once&&R.mods[p.k])&&!(p.wep&&R.weps.includes(p.wep)));const out=[];while(out.length<3&&pool.length)out.push(pool.splice(ri(0,pool.length-1),1)[0]);return out}
function pickDraw(t){rect(0,0,VW,VH,"rgba(20,16,26,.78)");txt("挑一个带进下一战",VW/2,22,{c:PAL.gold,align:"center",size:24,thick:true});txt("左右选择 · 跳 / 回车确认（手机直接点）",VW/2,50,{c:PAL.mist,align:"center"});
 MENU.rects=[];R.picks.forEach((p,i)=>{const w=124,h=150,x=VW/2-((w+12)*3-12)/2+i*(w+12),k=easeOB(clamp((t-i*.08)/.3,0,1)),on=i===MENU.i;const y=78+(1-k)*60-(on?6:0);g.globalAlpha=clamp(k,0,1);
  panel(x,y,w,h,on?"#fff8e6":PAL.ivory,on?PAL.red:PAL.ink);rect(x+8,y+8,w-16,52,p.wep?PAL.teal:p.k==="heart"?PAL.red:PAL.deep);
  if(p.wep){g.save();g.translate(x+w/2,y+34);g.scale(2,2);if(p.wep==="spread")[-6,0,6].forEach(d=>pball(d*1.4,d*.4,2,"#ffe27a"));else if(p.wep==="homing")pball(0,0,4,"#a9e6ff");else{rect(-3,-6,6,12,"#f4f1e6");rect(-3,-6,6,3,"#ff8fc8")}g.restore()}
  else spr(SP.hero,x+w/2,y+56,{sx:1.3,sy:1.3});
  txt(p.n,x+w/2,y+68,{c:PAL.ink,align:"center",shadow:false});const words=wrap(p.d,9);words.forEach((l,j)=>txt(l,x+w/2,y+88+j*14,{c:PAL.deep,align:"center",shadow:false}));
  MENU.rects.push({x,y,w,h,i});g.globalAlpha=1})}
function wrap(s,n){const o=[];for(let i=0;i<s.length;i+=n)o.push(s.slice(i,i+n));return o}
function pickInput(){if(PR.l){MENU.i=(MENU.i+2)%3;SFX.ui()}if(PR.r){MENU.i=(MENU.i+1)%3;SFX.ui()}
 if(PR.jump||PR.start){consume("jump");return MENU.i}if(TAP){const t=TAP;TAP=null;for(const r of MENU.rects)if(t.x>=r.x&&t.x<=r.x+r.w&&t.y>=r.y&&t.y<=r.y+r.h){if(MENU.i===r.i||TOUCH.on)return r.i;MENU.i=r.i;SFX.ui()}}return-1}

/* ---------- 主页 ---------- */
var titleDraw=function(t){g.drawImage(SP.storm,0,0,VW,VH);rect(0,0,VW,VH,"rgba(20,16,26,.45)");rainDraw(1/60,0,.7);
 if(Math.random()<.01){SEA.boltT=.15;SEA.boltX=rnd(40,VW-40)}if(SEA.boltT>0){SEA.boltT-=1/60;g.globalAlpha=SEA.boltT*3;rect(0,0,VW,VH,"#dfe8ff");g.globalAlpha=1}
 spr(SP.boss,VW-110,VH+20,{sx:1.1,sy:1.1,alpha:.95});spr(SP.hero,230,236+Math.sin(t*3)*2,{sx:2,sy:2});
 const k=easeOB(clamp(t/.6,0,1));g.save();g.translate(150,70);g.rotate(-.05);g.scale(k,k);txt("奶蛙",-58,-34,{c:PAL.ivory,size:24,thick:true});txt("勇者之歌",-58,-8,{c:PAL.gold,size:36,thick:true});g.restore();
 txt("—— 第一座岛：奶黄岛 ——",150,106,{c:PAL.mist,align:"center"});
 menuDraw([SAVE.talked.andi?"继续冒险":"开始冒险","操作说明"],150,140,false);
 txt("键盘：方向键移动 Z跳 X射 C冲刺 V大招 Q换枪",VW/2,VH-16,{c:PAL.mist,align:"center"})}
function helpDraw(){rect(0,0,VW,VH,"rgba(20,16,26,.9)");const L=[["移动 / 瞄准","方向键（手机：左边摇杆）"],["跳","Z / 空格"],["射击","X（手机默认自动连射）"],["冲刺","C / Shift（冲刺时可以穿过子弹要靠护符）"],["蹲","下（躲高处的攻击）"],["弹反","空中碰到粉色东西时再按一次跳"],["EX","V：用 1 张卡放大招"],["超必杀","5 张卡全满时按 V"],["换枪","Q"],["锁定原地瞄准","E"]];
 txt("操作说明",VW/2,14,{c:PAL.gold,align:"center",size:24,thick:true});L.forEach(([a,b],i)=>{txt(a,90,52+i*18,{c:PAL.ivory});txt(b,190,52+i*18,{c:PAL.mist})});txt("按跳 / 点屏幕返回",VW/2,VH-20,{c:PAL.gold,align:"center"})}
function pauseDraw(){rect(0,0,VW,VH,"rgba(20,16,26,.75)");txt("暂停",VW/2,70,{c:PAL.gold,align:"center",size:24,thick:true});menuDraw(["继续","重打这一战",TOUCH.on?"操作："+CTRLS[CTRL]:"回到海上"].concat(TOUCH.on?["回到海上"]:[]),VW/2,112,false)}
function clearDraw(t){rect(0,0,VW,VH,"rgba(20,16,26,.85)");const k=easeOB(clamp(t/.5,0,1));g.save();g.translate(VW/2,64);g.scale(k,k);txt("这一局通关了！",0,-14,{c:PAL.gold,align:"center",size:24,thick:true});g.restore();
 txt(`一共用时 ${fmtT(R.total)} · 弹反 ${R.parry} 次 · 奶蛙币 +${R.coins}`,VW/2,96,{c:PAL.ivory,align:"center"});
 txt("样章就到这里，后面的 Boss 正在做～",VW/2,118,{c:PAL.mist,align:"center"});spr(SP.hero,VW/2,190+Math.sin(t*6)*3,{sx:2.2,sy:2.2});menuDraw(["再来一局","回主页"],VW/2,206,false)}

/* ---------- 手机按键 ---------- */
let TAP=null;
function setupTouch(){const box=document.getElementById("touch");
 const tapAt=(cx,cy)=>{const l=toLocal(cx,cy);return{x:(l.x-cv.offsetLeft)/cv.offsetWidth*VW,y:(l.y-cv.offsetTop)/cv.offsetHeight*VH}};
 for(const n of["touchend","click"])addEventListener(n,()=>AU.unlock());cv.addEventListener("pointerdown",e=>{AU.unlock();TAP=tapAt(e.clientX,e.clientY)});
 const isTouch="ontouchstart"in window||navigator.maxTouchPoints>0;if(!isTouch){box.style.display="none";return}TOUCH.on=true;document.body.classList.add("touch");
 const stick=document.getElementById("stick"),knob=stick.querySelector("i");let sid=null,c0=null;
 const setDir=(dx,dy)=>{const m=Math.hypot(dx,dy),dz=12;TOUCH.l=dx<-dz&&Math.abs(dx)>Math.abs(dy)*.45;TOUCH.r=dx>dz&&Math.abs(dx)>Math.abs(dy)*.45;TOUCH.u=dy<-dz*1.6&&Math.abs(dy)>Math.abs(dx)*.45;TOUCH.d=dy>dz*1.6&&Math.abs(dy)>Math.abs(dx)*.45;const k=Math.min(1,46/(m||1));knob.style.transform=`translate(${dx*k}px,${dy*k}px)`};
 stick.addEventListener("pointerdown",e=>{e.preventDefault();sid=e.pointerId;stick.setPointerCapture(sid);const r=stick.getBoundingClientRect();c0={x:r.left+r.width/2,y:r.top+r.height/2};setDir(...rotD(e.clientX-c0.x,e.clientY-c0.y));AU.unlock()});
 stick.addEventListener("pointermove",e=>{if(e.pointerId===sid)setDir(...rotD(e.clientX-c0.x,e.clientY-c0.y))});
 const end=e=>{if(e.pointerId!==sid)return;sid=null;setDir(0,0);knob.style.transform=""};stick.addEventListener("pointerup",end);stick.addEventListener("pointercancel",end);
 // 右边瞄准摇杆（双摇杆方案）：按住就朝那个方向射
 const aim=document.getElementById("aim"),ak=aim.querySelector("i");let aid=null,a0=null;
 const setAim=(dx,dy)=>{const m=Math.hypot(dx,dy);if(m>10){TOUCH.ax=dx/m;TOUCH.ay=dy/m}const k=Math.min(1,46/(m||1));ak.style.transform=`translate(${dx*k}px,${dy*k}px)`};
 aim.addEventListener("pointerdown",e=>{e.preventDefault();aid=e.pointerId;aim.setPointerCapture(aid);const r=aim.getBoundingClientRect();a0={x:r.left+r.width/2,y:r.top+r.height/2};TOUCH.aimOn=1;TOUCH.ax=P?P.face:1;TOUCH.ay=0;setAim(...rotD(e.clientX-a0.x,e.clientY-a0.y));AU.unlock()});
 aim.addEventListener("pointermove",e=>{if(e.pointerId===aid)setAim(...rotD(e.clientX-a0.x,e.clientY-a0.y))});
 const aend=e=>{if(e.pointerId!==aid)return;aid=null;TOUCH.aimOn=0;ak.style.transform=""};aim.addEventListener("pointerup",aend);aim.addEventListener("pointercancel",aend);
 setCtrl(CTRL);
 for(const b of box.querySelectorAll("[data-k]")){const k=b.dataset.k;b.addEventListener("pointerdown",e=>{e.preventDefault();AU.unlock();b.setPointerCapture(e.pointerId);b.classList.add("on");if(k==="auto"){autoFire=!autoFire;b.classList.toggle("off",!autoFire);return}if(k==="ctrl"){pop(P?P.x:VW/2,P?P.y-40:VH/2,"操作："+nextCtrl(),"#ffe27a");SFX.ui();return}TOUCH[k]=1});
  const up=e=>{b.classList.remove("on");if(k!=="auto"&&k!=="ctrl")TOUCH[k]=0};b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up)}}

/* 按键上的提示：大招攒了多少、冲刺还要等多久、有两把枪才出「换枪」。只在变了的时候改网页 */
const PADQ={};function padTick(){if(!TOUCH.on||!P)return;const q=(k,v,f)=>{if(PADQ[k]!==v){PADQ[k]=v;f(v)}},el=k=>PADQ["_"+k]||(PADQ["_"+k]=document.querySelector("#touch [data-k="+k+"]")),rg=(k,v)=>q("r"+k,Math.round(v*50)*2,n=>{const c=el(k).querySelector(".rg circle");c.setAttribute("stroke-dasharray",n+" 200");c.style.opacity=n?1:0});
 const n=Math.floor(P.ex/CARD);rg("ex",P.ex>=MAXEX?1:P.ex%CARD/CARD||(n?1:0));q("n",n,v=>{el("ex").classList.toggle("rdy",v>0);el("ex").classList.toggle("max",P.ex>=MAXEX);el("ex").querySelector("u").textContent=v>0&&P.ex<MAXEX?"大招 "+v:"大招"});
 const cd=PH.dashCD+PH.dashT;rg("dash",P.dashCD>0?1-P.dashCD/cd:0);q("w",P.wep.length>1,v=>document.getElementById("touch").classList.toggle("w2",v));q("af",autoFire,v=>el("shoot").classList.toggle("dim",v))}

/* Boss 台词气泡：在 Boss 头的左上方，尾巴指向头 */
var sayDraw=function(s){if(!B)return;const hb=B.hurtBox(),hx=hb.x+hb.w*.35,hy=hb.y+6;g.font=`12px ${FONT}`;const w=Math.ceil(g.measureText(s).width)+14,h=18;
 const x=clamp(hx-w-4,6,VW-w-6),y=G.mode==="intro"?Math.min(hy-h-20,VH/2-36-h-8):clamp(hy-h-20,24,VH-60);
 g.fillStyle=PAL.ink;g.beginPath();g.moveTo(x+w-18,y+h);g.lineTo(hx,hy);g.lineTo(x+w-6,y+h);g.fill();
 panel(x,y,w,h,PAL.ivory);g.fillStyle=PAL.ivory;g.beginPath();g.moveTo(x+w-16,y+h-1);g.lineTo(hx-3,hy-4);g.lineTo(x+w-9,y+h-1);g.fill();
 txt(s,x+7,y+3,{c:PAL.ink,shadow:false})}
