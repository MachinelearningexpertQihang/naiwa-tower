/* 奶蛙冒险队 · 战斗原型 v0.0.3（手感升级）
   三条路的怪往下走，路尽头是奶蛙窝。每条路一只守卫伙伴自动打（属性克制）；玩家在下面拉弹弓，把「弹手」伙伴亲手弹出去：
   骑士奶蛙=穿透一排，功夫奶蛙=撞怪反弹连击，茶壶奶蛙=落点爆炸。打怪攒能量放彩虹奶蛙大招，打怪掉弹珠（之后拿去弹珠台）。
   0.0.3：怪会走路（踮步、左右晃、挤压拉伸）、从泥里钻出来、挨打压扁+回弹+歪头、死了炸成烟和星星飞走、咬篱笆有扑咬动作；
          守卫开火会后坐、三种属性弹（水滴/火球/树叶）和各自的命中效果；弹手有拖尾；连击；真实打击音效 + 背景音乐；
          顶栏、关卡卡片、结算页、暂停重做。 */
"use strict";
const VER="0.0.3";
const cv=document.getElementById("cv"),x=cv.getContext("2d");
let W=405,H=720,DPR=1,LX=[],LINE=0,GY=0,SY=0,TOP=86;
function resize(){W=Math.min(innerWidth,480);H=innerHeight;DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+"px";cv.style.height=H+"px";x.setTransform(DPR,0,0,DPR,0,0);
 LX=[W*.2,W*.5,W*.8];LINE=H-240;GY=H-200;SY=H-82;if(window.__built)buildBase()}
resize();addEventListener("resize",resize);
const $=s=>document.querySelector(s);
const rnd=(a,b)=>a+Math.random()*(b-a);

/* ---------- 图片 ---------- */
const IMG={},WHITE={};
function load(k,src){return new Promise(r=>{const i=new Image();i.onload=()=>{IMG[k]=i;r()};i.onerror=()=>r();i.src=src})}
function white(k){if(WHITE[k])return WHITE[k];const i=IMG[k];if(!i)return null;const c=document.createElement("canvas");c.width=i.width;c.height=i.height;const g=c.getContext("2d");g.drawImage(i,0,0);g.globalCompositeOperation="source-in";g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);return WHITE[k]=c}
const KEYS=["kn","n1","pot","xcf","c3","c2","xsr","nw","andi","e_v_ms","e_msg","e_v_pp","e_sne","e_xcs","e_dga","e_xsk","e_v_xc"];
const ready=Promise.all(KEYS.map(k=>load(k,"img/"+k+".webp")).concat([load("bg","bg/swamp.jpg")]));

/* ---------- 属性：水>火>木>土>雷>水 ---------- */
const EL={水:"#4fb8ff",火:"#ff6a3d",木:"#5ed36a",土:"#d0a060",雷:"#c08bff"};
const BEAT={水:"火",火:"木",木:"土",土:"雷",雷:"水"};
const mult=(a,b)=>BEAT[a]===b?1.5:BEAT[b]===a?.7:1;

/* ---------- 数据 ---------- */
const FOES={
 rat:{n:"奶鼠",img:"e_v_ms",hp:34,spd:40,r:24,el:"土",atk:3,step:9},
 ratg:{n:"灰奶鼠",img:"e_msg",hp:44,spd:34,r:26,el:"雷",atk:4,step:8},
 mud:{n:"小泥怪",img:"e_v_xc",hp:18,spd:62,r:19,el:"土",atk:2,step:13},
 snake:{n:"泥沼奶蛇",img:"e_sne",hp:48,spd:48,r:24,el:"木",atk:4,step:5,slither:1},
 dog:{n:"泥巴奶狗",img:"e_dga",hp:70,spd:40,r:30,el:"木",atk:5,step:10},
 poo:{n:"泥巴奶屎",img:"e_v_pp",hp:110,spd:22,r:31,el:"土",atk:6,step:5,jelly:1},
 crawl:{n:"沼泽爬行奶蛙",img:"e_xcs",hp:130,spd:27,r:36,el:"水",atk:7,step:6},
 boss:{n:"沼泽之王",img:"e_xsk",hp:1500,spd:11,r:72,el:"木",atk:12,step:3,boss:1}};
const GUARDS=[{n:"水奶蛙",img:"c3",el:"水"},{n:"火奶蛙",img:"xcf",el:"火"},{n:"木奶蛙",img:"c2",el:"木"}];
const AMMO=[{k:"knight",n:"骑士奶蛙",img:"kn",el:"土",dmg:34,tip:"穿透一排"},{k:"kungfu",n:"功夫奶蛙",img:"n1",el:"雷",dmg:24,tip:"撞怪反弹连击"},{k:"pot",n:"茶壶奶蛙",img:"pot",el:"火",dmg:30,tip:"落点爆炸"}];
const LEVEL={ch:"泥沼",no:"1-5",name:"泥沼深处"};
function makeWaves(){const W=[],P=[["rat","mud"],["rat","snake","mud"],["ratg","snake","dog"],["dog","poo","snake","mud"],["crawl","ratg","poo","dog"]];
 for(let w=0;w<5;w++){const list=[];const n=6+w*3;for(let i=0;i<n;i++){const p=P[w];list.push({k:p[Math.floor(Math.random()*p.length)],lane:Math.floor(Math.random()*3),t:i*(1.5-w*.12)+Math.random()*.5})}
  if(w>=2){const lane=Math.floor(Math.random()*3);for(let i=0;i<4;i++)list.push({k:"mud",lane,t:n*.9+i*.35})}W.push(list)}
 const b=[{k:"boss",lane:1,t:1.5}];for(let i=0;i<10;i++)b.push({k:i%3?"mud":"rat",lane:i%3,t:5+i*2.4});W.push(b);return W}

/* ---------- 状态 ---------- */
let S=null,PAUSE=false;
function newGame(){S={t:0,wave:0,waves:makeWaves(),wt:-2.8,spawned:0,foes:[],dying:[],shots:[],bolts:[],parts:[],texts:[],coins:[],nestHp:100,nestMax:100,energy:0,marbles:0,mBump:0,
 ammoIdx:0,reload:0,aim:null,lastP:0,shake:0,zoom:0,freeze:0,gCd:[.3,.6,.9],gKick:[0,0,0],tut:1,firstShot:false,over:false,bossOn:null,ultT:0,kills:0,flash:0,nestHit:0,
 combo:0,comboT:0,comboPop:0,best:0,snap:0,banner:{s:"第 1 波",sub:LEVEL.name,t:2.2},fog:[0,1,2,3].map(i=>({x:Math.random()*W,y:TOP+60+i*90,w:rnd(160,260),v:rnd(6,14)*(i%2?1:-1)})),
 fly:Array.from({length:16},()=>({x:Math.random()*W,y:rnd(TOP,LINE),p:Math.random()*6,v:rnd(.3,.8)}))};BGM.boss=false}

/* ---------- 输入 ---------- */
const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
const ULT={x:()=>W-54,y:()=>SY+16,r:31};
cv.addEventListener("pointerdown",e=>{AU.init();if(!S||S.over||PAUSE)return;const p=pt(e);
 if(p.x>W-48&&p.y<48){pause(true);return}
 if(Math.hypot(p.x-ULT.x(),p.y-ULT.y())<ULT.r+8){if(S.energy>=100)ult();else AU.k("tick",.3,.8);return}
 if(p.y>LINE+20&&S.reload<=0){S.aim={sx:p.x,sy:p.y,x:p.x,y:p.y};S.lastP=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
cv.addEventListener("pointermove",e=>{if(!S||!S.aim)return;const p=pt(e);S.aim.x=p.x;S.aim.y=p.y;const v=aimVec();if(v&&Math.abs(v.p-S.lastP)>.12){S.lastP=v.p;AU.creak(v.p)}});
const endAim=()=>{if(!S||!S.aim)return;const v=aimVec();S.aim=null;if(v)fire(v)};
cv.addEventListener("pointerup",endAim);cv.addEventListener("pointercancel",()=>{if(S)S.aim=null});
function aimVec(){const a=S.aim;let dx=a.sx-a.x,dy=a.sy-a.y;let L=Math.hypot(dx,dy);if(L<16)return null;L=Math.min(L,120);let ang=Math.atan2(dx,-dy);ang=Math.max(-1.31,Math.min(1.31,ang));
 const p=L/120;return{dx:Math.sin(ang),dy:-Math.cos(ang),p,spd:560+p*820}}

/* ---------- 发射 ---------- */
function fire(v){const a=AMMO[S.ammoIdx];S.ammoIdx=(S.ammoIdx+1)%AMMO.length;S.reload=.42;S.firstShot=true;S.tut=0;S.snap=.35;
 S.shots.push({x:W/2,y:SY-30,vx:v.dx*v.spd,vy:v.dy*v.spd,r:21,a,hit:new Set(),left:a.k==="kungfu"?4:99,wall:0,rot:0,last:null,lastT:0,dmgMul:.75+v.p*.5,trail:[]});
 AU.twang(v.p);AU.k("whoosh",.55,1+v.p*.3);
 for(let i=0;i<6;i++)S.parts.push({k:"dust",x:W/2+rnd(-20,20),y:SY+50,vx:rnd(-60,60),vy:rnd(-40,-10),life:.5,max:.5,c:"#c9a27a",sz:rnd(6,12)})}
function ult(){S.energy=0;S.ultT=1.4;S.flash=.55;shake(12);S.zoom=.05;AU.k("firew",1);AU.play("k_levelup",.7);AU.play("laugh3",.9);
 for(const f of S.foes)if(!f.dead)setTimeout(()=>{if(!f.dead&&S)hurt(f,f.boss?260:90,"水",{ult:1})},250+Math.random()*700)}

/* ---------- 伤害 ---------- */
function hurt(f,base,el,o={}){if(f.dead)return;const m=mult(el,f.el);const crit=Math.random()<.12;let d=Math.round(base*m*(crit?1.8:1));f.hp-=d;f.flash=.13;
 f.kb=Math.min(16,f.kb+(f.boss?1.5:7));f.sq=f.boss?.12:.3;f.sqv=0;f.hr=(Math.random()<.5?-1:1)*(f.boss?.05:.22);f.hrv=0;
 const c=crit?"#ff4d4d":m>1?"#ffe14a":m<1?"#b8b0c8":"#fff";
 S.texts.push({x:f.x+rnd(-14,14),y:f.y-f.r*1.1,vx:rnd(-40,40),s:crit?"暴击 "+d:(m>1?"克制 ":"")+d,c,life:.85,max:.85,sz:crit?26:m>1?21:17});
 if(f.boss)S.energy=Math.min(100,S.energy+d/60);
 impact(o.px??f.x,o.py??f.y,el,crit?1.5:1);
 const pan=(f.x/W-.5)*.8;
 if(!o.quiet){if(crit){AU.play("k_crit",.7,1,pan);AU.k("punchH",.8,1,pan)}else AU.k("punch",.55,f.boss?.8:1,pan);if(m>1)AU.k("glass",.25,1.4,pan)}
 if(crit){S.freeze=Math.max(S.freeze,.06);shake(5)}
 if(f.hp<=0)kill(f)}
function kill(f){f.dead=true;S.kills++;S.energy=Math.min(100,S.energy+(f.boss?40:7));
 S.combo++;S.comboT=1.8;S.comboPop=1;S.best=Math.max(S.best,S.combo);
 const pan=(f.x/W-.5)*.8;AU.pop(480+Math.min(S.combo,20)*40);AU.k("body",.4,1,pan);
 if(S.combo===5||S.combo===10||S.combo===20||(S.combo%25===0)){const b=Math.ceil(S.combo/5);AU.play("k_combo",.7,1+Math.min(S.combo,30)/40);S.texts.push({x:W/2,y:TOP+76,vx:0,s:`${S.combo} 连击！弹珠 +${b}`,c:"#7fd8ff",life:1.2,max:1.2,sz:22});
  for(let i=0;i<b;i++)S.coins.push({x:W/2,y:TOP+76,vx:rnd(-120,120),vy:rnd(-200,-80),t:0});if(S.combo>=10)AU.play(S.combo>=20?"laugh2":"laugh1",.6)}
 S.dying.push({f,t:0,vx:rnd(-80,80)*(f.boss?.2:1),rot:rnd(-1,1)*(f.boss?.5:6)});
 for(let i=0;i<(f.boss?40:10);i++){const a=Math.random()*6.3,v=rnd(40,140)*(f.boss?2:1);S.parts.push({k:"smoke",x:f.x+rnd(-f.r*.5,f.r*.5),y:f.y+rnd(-f.r*.5,f.r*.5),vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:.7,max:.7,c:"#e8e2f0",sz:rnd(10,22)*(f.boss?1.8:1)})}
 for(let i=0;i<(f.boss?14:5);i++){const a=Math.random()*6.3,v=rnd(120,260);S.parts.push({k:"star",x:f.x,y:f.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,life:.7,max:.7,c:i%2?"#ffe14a":"#fff",sz:rnd(6,10),rot:Math.random()*6})}
 const n=f.boss?14:1+(Math.random()<.4);for(let i=0;i<n;i++)S.coins.push({x:f.x,y:f.y,vx:rnd(-90,90),vy:rnd(-260,-140),t:0,gy:f.y+f.r*.8,b:0});
 if(f.boss){shake(20);S.zoom=.06;S.freeze=.35;S.flash=.4;AU.play("k_bigkill",1);AU.k("boomx",1,.7);AU.play("laugh2",1);S.banner={s:"打倒了沼泽之王！",sub:"",t:2.4};BGM.boss=false}
 else if(Math.random()<.07)AU.play(["gaga","laugh1"][Math.floor(Math.random()*2)],.45)}
function impact(px,py,el,k=1){
 S.parts.push({k:"ring",x:px,y:py,life:.22,max:.22,c:EL[el],sz:30*k});
 for(let i=0;i<4;i++){const a=Math.random()*6.3;S.parts.push({k:"spark",x:px,y:py,vx:Math.cos(a)*rnd(200,380),vy:Math.sin(a)*rnd(200,380),life:.18,max:.18,c:"#fff",sz:2})}
 if(el==="水")for(let i=0;i<7;i++)S.parts.push({k:"drop",x:px,y:py,vx:rnd(-140,140),vy:rnd(-260,-60),life:.5,max:.5,c:"#7fd2ff",sz:rnd(3,5)});
 if(el==="火")for(let i=0;i<8;i++)S.parts.push({k:"ember",x:px,y:py,vx:rnd(-120,120),vy:rnd(-200,-40),life:.5,max:.5,c:i%2?"#ffb347":"#ff6a3d",sz:rnd(3,6)});
 if(el==="木")for(let i=0;i<5;i++)S.parts.push({k:"leaf",x:px,y:py,vx:rnd(-120,120),vy:rnd(-180,-40),life:.8,max:.8,c:i%2?"#5ed36a":"#8be06a",sz:rnd(5,8),rot:Math.random()*6});
 if(el==="土")for(let i=0;i<6;i++)S.parts.push({k:"chip",x:px,y:py,vx:rnd(-160,160),vy:rnd(-240,-60),life:.55,max:.55,c:i%2?"#b08050":"#7a5530",sz:rnd(3,6),rot:Math.random()*6});
 if(el==="雷")for(let i=0;i<3;i++)S.parts.push({k:"zap",x:px,y:py,a:Math.random()*6.3,life:.16,max:.16,c:"#e0c8ff",sz:rnd(22,36)})}
const shake=v=>{S.shake=Math.max(S.shake,v)};

/* ---------- 更新 ---------- */
function update(dt){if(S.freeze>0){S.freeze-=dt;return}S.t+=dt;
 // 刷怪
 if(S.wave<S.waves.length){S.wt+=dt;const L=S.waves[S.wave];while(S.spawned<L.length&&L[S.spawned].t<=S.wt){const s=L[S.spawned++];spawn(s.k,s.lane)}
  if(S.spawned>=L.length&&S.foes.every(f=>f.dead)){S.wave++;S.spawned=0;S.wt=-1.4;if(S.wave<S.waves.length){const last=S.wave===S.waves.length-1;S.banner={s:last?"首领来袭！":`第 ${S.wave+1} 波`,sub:last?"沼泽之王":"",t:2.2,boss:last};
   AU.note("taiko_drum",36,0,.9);AU.note("taiko_drum",48,.18,.6);AU.note("french_horn",57,.3,.5);AU.note("french_horn",64,.5,.5);if(last){BGM.boss=true;AU.play("k_boss",.9);S.flash=.25;shake(8)}}}}
 else if(!S.over&&S.foes.every(f=>f.dead)&&!S.dying.length){S.over=true;setTimeout(()=>finish(true),1000)}
 if(S.comboT>0){S.comboT-=dt;if(S.comboT<=0)S.combo=0}S.comboPop=Math.max(0,S.comboPop-dt*4);
 // 怪
 for(const f of S.foes){if(f.dead)continue;
  if(f.sp<1){f.sp=Math.min(1,f.sp+dt*1.6);if(f.sp>.15&&!f.splashed){f.splashed=1;for(let i=0;i<10;i++)S.parts.push({k:"drop",x:f.x+rnd(-f.r,f.r),y:f.y+f.r*.8,vx:rnd(-90,90),vy:rnd(-220,-80),life:.6,max:.6,c:"#6a7a4a",sz:rnd(3,6)});AU.play("k_slime0",.35,rnd(.8,1.2),(f.x/W-.5)*.8)}continue}
  f.flash=Math.max(0,f.flash-dt);
  f.sqv+=(-160*f.sq-14*f.sqv)*dt;f.sq+=f.sqv*dt;f.hrv+=(-120*f.hr-10*f.hrv)*dt;f.hr+=f.hrv*dt;
  if(f.kb>0){f.y-=f.kb*dt*14;f.kb=Math.max(0,f.kb-dt*60)}
  const stop=LINE-f.r*.35;
  if(f.y<stop){f.y+=f.spd*dt*(f.kb>0?.3:1);f.ph+=dt*f.spd*.2*(f.step/8);if(f.ph>f.nextDust){f.nextDust=f.ph+Math.PI;if(!f.slither&&Math.random()<.5)S.parts.push({k:"dust",x:f.x+rnd(-f.r*.4,f.r*.4),y:f.y+f.r*.85,vx:rnd(-20,20),vy:-10,life:.45,max:.45,c:"#a89070",sz:rnd(5,9)})}}
  else{f.y=stop;f.bite-=dt;f.lunge=Math.max(0,f.lunge-dt*5);if(f.bite<=0){f.bite=1.1;f.lunge=1;S.nestHp-=f.atk;AU.play("k_claw",.45,rnd(.9,1.1),(f.x/W-.5)*.8);AU.k("knock",.35,.8);shake(f.boss?10:3);
    for(let i=0;i<5;i++)S.parts.push({k:"chip",x:f.x+rnd(-14,14),y:LINE+14,vx:rnd(-120,120),vy:rnd(-200,-80),life:.5,max:.5,c:"#b07a40",sz:rnd(3,6),rot:Math.random()*6});
    S.texts.push({x:f.x,y:LINE+4,vx:0,s:"-"+f.atk,c:"#ff6a6a",life:.7,max:.7,sz:16});S.nestHit=.3;
    if(S.nestHp<=0&&!S.over){S.nestHp=0;S.over=true;setTimeout(()=>finish(false),800)}}}
  if(f.boss){f.sum-=dt;if(f.sum<.8&&!f.tele){f.tele=1;AU.play("gaga",.6,.6)}if(f.sum<=0){f.sum=5;f.tele=0;shake(6);for(let i=0;i<3;i++)spawn("mud",i,f.x+(i-1)*60,f.y+30)}}}
 S.foes=S.foes.filter(f=>!f.dead);
 for(const d of S.dying)d.t+=dt;S.dying=S.dying.filter(d=>d.t<(d.f.boss?1.2:.45));
 // 守卫
 for(let i=0;i<3;i++){S.gCd[i]-=dt;S.gKick[i]=Math.max(0,S.gKick[i]-dt*5);if(S.gCd[i]<=0){const tg=S.foes.filter(f=>!f.dead&&f.sp>=1&&Math.abs(f.x-LX[i])<70&&f.y>TOP).sort((a,b)=>b.y-a.y)[0];
  if(tg){S.gCd[i]=.85;S.gKick[i]=1;S.bolts.push({x:LX[i],y:GY-34,tx:tg,el:GUARDS[i].el,spd:600,rot:0,trail:[]});
   const pan=(LX[i]/W-.5)*.7;if(GUARDS[i].el==="水")AU.play("k_slime0",.22,1.6,pan);else if(GUARDS[i].el==="火")AU.k("firew",.18,1.5,pan);else AU.k("flip",.25,1.3,pan)}else S.gCd[i]=.2}}
 for(const b of S.bolts){const t=b.tx;if(t.dead){b.dead=true;continue}const dx=t.x-b.x,dy=t.y-b.y,L=Math.hypot(dx,dy);b.trail.push([b.x,b.y]);if(b.trail.length>6)b.trail.shift();b.rot+=dt*14;
  if(L<t.r*.6+6){hurt(t,9,b.el,{quiet:1,px:b.x,py:b.y});AU.k("thud",.25,1.3,(t.x/W-.5)*.8);b.dead=true;continue}b.x+=dx/L*b.spd*dt;b.y+=dy/L*b.spd*dt;
  if(b.el==="火"&&Math.random()<.6)S.parts.push({k:"ember",x:b.x,y:b.y,vx:rnd(-20,20),vy:rnd(10,40),life:.3,max:.3,c:"#ffb347",sz:rnd(2,4)})}
 S.bolts=S.bolts.filter(b=>!b.dead);
 // 弹手
 S.reload=Math.max(0,S.reload-dt);S.snap=Math.max(0,S.snap-dt);
 for(const s of S.shots){s.trail.push([s.x,s.y,s.rot]);if(s.trail.length>7)s.trail.shift();
  const steps=3;for(let k=0;k<steps&&!s.dead;k++){s.x+=s.vx*dt/steps;s.y+=s.vy*dt/steps;s.rot+=dt*9/steps;
   if(s.x<s.r){s.x=s.r;s.vx=Math.abs(s.vx);s.wall++;AU.k("knock",.4,1.2,-.8);impact(s.x,s.y,"土",.5)}if(s.x>W-s.r){s.x=W-s.r;s.vx=-Math.abs(s.vx);s.wall++;AU.k("knock",.4,1.2,.8);impact(s.x,s.y,"土",.5)}
   if(s.y<TOP-40||s.y>H||s.wall>4){s.dead=true;break}
   s.lastT-=dt/steps;
   for(const f of S.foes){if(f.dead||f.sp<1||(s.hit.has(f)&&s.a.k!=="kungfu"))continue;if(s.a.k==="kungfu"&&f===s.last&&s.lastT>0)continue;
    if(Math.hypot(f.x-s.x,f.y-s.y)>f.r*.75+s.r)continue;
    const dm=s.a.dmg*s.dmgMul,pan=(f.x/W-.5)*.8;
    if(s.a.k==="knight"){s.hit.add(f);hurt(f,dm,s.a.el,{px:s.x,py:s.y});AU.k("slash",.55,1,pan);AU.k("schwing",.3,1.2,pan);S.freeze=Math.max(S.freeze,.035);
     S.parts.push({k:"slashfx",x:f.x,y:f.y,a:Math.atan2(s.vy,s.vx),life:.18,max:.18,c:"#fff",sz:f.r*1.6})}
    else if(s.a.k==="kungfu"){hurt(f,dm,s.a.el,{px:s.x,py:s.y});s.last=f;s.lastT=.25;s.left--;const nx=(s.x-f.x),ny=(s.y-f.y),nl=Math.hypot(nx,ny)||1,ux=nx/nl,uy=ny/nl,dot=s.vx*ux+s.vy*uy;
     s.vx-=2*dot*ux;s.vy-=2*dot*uy;if(s.vy>-60)s.vy=-Math.abs(s.vy)-200;
     const hits=4-s.left;S.texts.push({x:s.x,y:s.y-24,vx:0,s:["","啪！","啪啪！","啪啪啪！","哈！"][hits]||"哈！",c:"#e0c8ff",life:.6,max:.6,sz:16+hits*3});AU.k("punchH",.5,1+hits*.12,pan);
     if(s.left<=0)s.dead=true;S.freeze=Math.max(S.freeze,.05);shake(2+hits)}
    else if(s.a.k==="pot"){s.dead=true;boom(s.x,s.y,dm,s.a.el)}
    if(s.dead)break}}}
 S.shots=S.shots.filter(s=>!s.dead);
 // 粒子、飘字、弹珠
 for(const p of S.parts){p.life-=dt;if(p.vx!==undefined){p.x+=p.vx*dt;p.y+=p.vy*dt}
  if(p.k==="drop"||p.k==="chip"||p.k==="star")p.vy+=620*dt;if(p.k==="ember")p.vy-=60*dt;if(p.k==="leaf"){p.vy+=200*dt;p.vx*=.97;p.vy=Math.min(p.vy,60);p.rot+=dt*6}if(p.k==="chip"||p.k==="star")p.rot=(p.rot||0)+dt*10;
  if(p.k==="smoke"||p.k==="dust"){p.vx*=.9;p.vy*=.9;p.sz+=dt*18}}
 S.parts=S.parts.filter(p=>p.life>0);if(S.parts.length>500)S.parts.splice(0,S.parts.length-500);
 for(const t of S.texts){t.y-=46*dt;t.x+=t.vx*dt;t.vx*=.92;t.life-=dt}S.texts=S.texts.filter(t=>t.life>0);
 for(const c of S.coins){c.t+=dt;if(c.t<.7){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=900*dt;if(c.gy!==undefined&&c.y>c.gy&&c.vy>0){c.y=c.gy;c.vy*=-.45;c.vx*=.7;if(c.b++<1)AU.k("tick",.15,2)}}
  else{const tx=W-74,ty=24,k=Math.min(1,(c.t-.7)*3.4);c.x+=(tx-c.x)*k;c.y+=(ty-c.y)*k;if(Math.hypot(tx-c.x,ty-c.y)<10){c.done=true;S.marbles++;S.mBump=1;AU.play("k_coin",.25,1.2+Math.random()*.4)}}}
 S.coins=S.coins.filter(c=>!c.done);S.mBump=Math.max(0,S.mBump-dt*5);
 for(const f of S.fog){f.x+=f.v*dt;if(f.x>W+f.w)f.x=-f.w;if(f.x<-f.w)f.x=W+f.w}for(const f of S.fly){f.p+=dt*f.v;f.x+=Math.sin(f.p*1.3)*12*dt;f.y+=Math.cos(f.p)*8*dt}
 S.nestHit=Math.max(0,S.nestHit-dt);S.shake=Math.max(0,S.shake-dt*40);S.zoom=Math.max(0,S.zoom-dt*.25);S.flash=Math.max(0,S.flash-dt);S.ultT=Math.max(0,S.ultT-dt);if(S.banner)S.banner.t-=dt}
function spawn(k,lane,px,py){const d=FOES[k];const f={...d,k,hp:d.hp,max:d.hp,x:px??LX[lane]+rnd(-8,8),y:py??TOP+d.r*.3,lane,flash:0,kb:0,bite:0,lunge:0,ph:Math.random()*6,nextDust:0,sq:0,sqv:0,hr:0,hrv:0,sp:py?1:0,dead:false,sum:4};
 S.foes.push(f);if(f.boss){S.bossOn=f;shake(12);S.zoom=.04;AU.play("gaga",1,.55);AU.k("boomx",.7,.6)}return f}
function boom(px,py,d,el){shake(9);S.zoom=.03;S.freeze=Math.max(S.freeze,.07);AU.k("boomx",.8);AU.k("sub",.6);AU.play("k_firew0",.4,.8);
 for(const f of S.foes)if(!f.dead&&f.sp>=1&&Math.hypot(f.x-px,f.y-py)<84+f.r*.5)hurt(f,d,el,{quiet:1});
 S.parts.push({k:"flashball",x:px,y:py,life:.16,max:.16,c:"#fff6c0",sz:70});
 for(let i=0;i<22;i++){const a=Math.random()*6.3,v=rnd(100,320);S.parts.push({k:"ember",x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.6,max:.6,c:i%3?"#ffb347":"#fff3b0",sz:rnd(4,8)})}
 for(let i=0;i<12;i++){const a=Math.random()*6.3,v=rnd(40,120);S.parts.push({k:"smoke",x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,life:.9,max:.9,c:"#8a7a6a",sz:rnd(14,26)})}
 for(let i=0;i<8;i++)S.parts.push({k:"drop",x:px,y:py,vx:rnd(-200,200),vy:rnd(-300,-100),life:.6,max:.6,c:"#b8864a",sz:rnd(3,5)});
 S.parts.push({k:"ring",x:px,y:py,life:.35,max:.35,c:"#ffd27a",sz:100})}

/* ---------- 画 ---------- */
function img(k,cx,cy,w,flip){const i=IMG[k];if(!i)return;const h=w*i.height/i.width;x.save();x.translate(cx,cy);if(flip)x.scale(-1,1);x.drawImage(i,-w/2,-h/2,w,h);x.restore()}
function rr(px,py,w,h,r){x.beginPath();x.roundRect?x.roundRect(px,py,w,h,r):x.rect(px,py,w,h)}
function star(r){x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr2=i%2?r*.4:r;x.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2)}x.closePath()}
/* 画一只怪：脚底为锚点，走路踮步+左右晃+挤压，挨打压扁+歪头+闪白 */
function drawFoe(f,o={}){const i=IMG[f.img];if(!i)return;const w=f.r*2.3,h=w*i.height/i.width,feet=f.y+f.r*.9;
 let sx=1,sy=1,rot=f.hr||0,lift=0;
 if(!o.dead){const s=Math.sin(f.ph);if(f.jelly){sx=1+s*.07;sy=1-s*.07}else if(f.slither){rot+=s*.12}else{lift=-Math.abs(s)*f.r*.16;rot+=s*.07;sy=1+Math.abs(Math.cos(f.ph))*.05;sx=1/sy}
  sx*=1+f.sq;sy*=1-f.sq;if(f.lunge>0){lift+=f.lunge*f.r*.25;sy*=1-f.lunge*.08}}
 x.fillStyle="rgba(0,0,0,.3)";x.beginPath();x.ellipse(f.x,feet,f.r*.85*(o.dead?Math.max(0,1-o.k):1),f.r*.26,0,0,6.3);x.fill();
 x.save();
 if(f.sp<1){x.beginPath();x.rect(f.x-w,feet-h*2,w*2,h*2);x.clip();lift+=(1-f.sp)*h;
  x.fillStyle="rgba(40,50,30,.8)";x.beginPath();x.ellipse(f.x,feet,f.r*1.1,f.r*.3,0,0,6.3);x.fill()}
 x.translate(f.x,feet+lift);
 if(o.dead){x.translate(o.dx,-o.up);x.rotate(o.rot);const sc=o.k<.15?1+o.k*2:Math.max(0,1.3-(o.k-.15)*1.6);sx*=sc;sy*=sc;x.globalAlpha=Math.max(0,1-o.k*1.2)}
 x.rotate(rot);x.scale(sx*(f.lane===2?-1:1),sy);
 x.drawImage(i,-w/2,-h,w,h);
 if(f.flash>0||(o.dead&&o.k<.25)){const wi=white(f.img);if(wi){x.globalAlpha=o.dead?.9:f.flash/.13*.85;x.drawImage(wi,-w/2,-h,w,h)}}
 x.restore();x.globalAlpha=1;
 if(o.dead||f.sp<1)return;
 const bx=f.x-f.r*.85,by=feet-h*.95;x.fillStyle="rgba(0,0,0,.45)";x.beginPath();x.arc(bx,by,8,0,6.3);x.fill();x.fillStyle=EL[f.el];x.beginPath();x.arc(bx,by,6,0,6.3);x.fill();
 x.fillStyle="#fff";x.font="900 8px sans-serif";x.textAlign="center";x.fillText(f.el,bx,by+3);
 if(f.hp<f.max&&!f.boss){const bw=f.r*1.5,yy=feet-h-6;x.fillStyle="rgba(0,0,0,.6)";rr(f.x-bw/2-1,yy-1,bw+2,7,4);x.fill();x.fillStyle="#ff8a7a";rr(f.x-bw/2,yy,bw*Math.max(0,f.hp)/f.max,5,3);x.fill()}
 if(f.boss&&f.tele){x.strokeStyle=`rgba(180,255,120,${.5+Math.sin(S.t*20)*.4})`;x.lineWidth=4;x.beginPath();x.ellipse(f.x,feet,f.r*1.3,f.r*.4,0,0,6.3);x.stroke()}}
function drawParts(){for(const p of S.parts){const a=Math.max(0,p.life/p.max);
 if(p.k==="ring"){x.strokeStyle=p.c;x.globalAlpha=a;x.lineWidth=4*a+1;x.beginPath();x.arc(p.x,p.y,p.sz*(1-a)+6,0,6.3);x.stroke()}
 else if(p.k==="spark"){x.strokeStyle=p.c;x.globalAlpha=a;x.lineWidth=2;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);x.stroke()}
 else if(p.k==="smoke"||p.k==="dust"){x.globalAlpha=a*.55;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.sz,0,6.3);x.fill()}
 else if(p.k==="star"){x.save();x.translate(p.x,p.y);x.rotate(p.rot||0);x.globalAlpha=a;x.fillStyle=p.c;star(p.sz);x.fill();x.restore()}
 else if(p.k==="leaf"){x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.globalAlpha=a;x.fillStyle=p.c;x.beginPath();x.ellipse(0,0,p.sz,p.sz*.45,0,0,6.3);x.fill();x.strokeStyle="rgba(30,80,20,.6)";x.lineWidth=1;x.beginPath();x.moveTo(-p.sz,0);x.lineTo(p.sz,0);x.stroke();x.restore()}
 else if(p.k==="chip"){x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.globalAlpha=a;x.fillStyle=p.c;x.fillRect(-p.sz/2,-p.sz/3,p.sz,p.sz*.66);x.restore()}
 else if(p.k==="drop"){x.globalAlpha=a;x.fillStyle=p.c;x.beginPath();x.ellipse(p.x,p.y,p.sz*.7,p.sz,Math.atan2(p.vy,p.vx)+1.57,0,6.3);x.fill()}
 else if(p.k==="ember"){x.globalCompositeOperation="lighter";x.globalAlpha=a;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.sz*a+1,0,6.3);x.fill();x.globalCompositeOperation="source-over"}
 else if(p.k==="zap"){x.globalCompositeOperation="lighter";x.globalAlpha=a;x.strokeStyle=p.c;x.lineWidth=2.5;x.beginPath();x.moveTo(p.x,p.y);for(let i=1;i<=4;i++)x.lineTo(p.x+Math.cos(p.a)*p.sz*i/4+rnd(-6,6),p.y+Math.sin(p.a)*p.sz*i/4+rnd(-6,6));x.stroke();x.globalCompositeOperation="source-over"}
 else if(p.k==="slashfx"){x.save();x.translate(p.x,p.y);x.rotate(p.a);x.globalAlpha=a;x.strokeStyle="#fff";x.lineWidth=5*a+1;x.beginPath();x.moveTo(-p.sz*(1-a),0);x.lineTo(p.sz*(1.2-a),0);x.stroke();x.restore()}
 else if(p.k==="flashball"){const g=x.createRadialGradient(p.x,p.y,1,p.x,p.y,p.sz);g.addColorStop(0,`rgba(255,250,220,${a})`);g.addColorStop(1,"rgba(255,180,80,0)");x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,p.sz,0,6.3);x.fill()}}
 x.globalAlpha=1}
function drawBolt(b){const c=EL[b.el];
 for(let i=0;i<b.trail.length;i++){const t=b.trail[i];x.globalAlpha=i/b.trail.length*.4;x.fillStyle=c;x.beginPath();x.arc(t[0],t[1],3+i*.4,0,6.3);x.fill()}x.globalAlpha=1;
 x.save();x.translate(b.x,b.y);
 if(b.el==="水"){const a=Math.atan2(b.tx.y-b.y,b.tx.x-b.x);x.rotate(a+1.57);x.fillStyle="#bfe8ff";x.beginPath();x.moveTo(0,-9);x.quadraticCurveTo(7,2,0,7);x.quadraticCurveTo(-7,2,0,-9);x.fill();x.fillStyle=c;x.beginPath();x.arc(0,2,4,0,6.3);x.fill()}
 else if(b.el==="火"){x.globalCompositeOperation="lighter";const g=x.createRadialGradient(0,0,1,0,0,11);g.addColorStop(0,"#fff6c0");g.addColorStop(.5,"#ffb347");g.addColorStop(1,"rgba(255,80,30,0)");x.fillStyle=g;x.beginPath();x.arc(0,0,11,0,6.3);x.fill();x.globalCompositeOperation="source-over"}
 else{x.rotate(b.rot);x.fillStyle=c;x.beginPath();x.ellipse(0,0,9,4,0,0,6.3);x.fill();x.strokeStyle="#2a6a20";x.lineWidth=1;x.beginPath();x.moveTo(-9,0);x.lineTo(9,0);x.stroke()}
 x.restore()}
function draw(){
 x.save();
 const z=1+S.zoom;if(z!==1){x.translate(W/2,H*.45);x.scale(z,z);x.translate(-W/2,-H*.45)}
 if(S.shake>0)x.translate(rnd(-1,1)*S.shake,rnd(-1,1)*S.shake);
 const bg=IMG.bg;if(bg){const s=Math.max(W/bg.width,(LINE+40)/bg.height);const bw=bg.width*s,bh=bg.height*s;x.drawImage(bg,(W-bw)/2,LINE+40-bh,bw,bh);if(LINE+40-bh>0){x.fillStyle="#1d2a1a";x.fillRect(0,0,W,LINE+40-bh)}}
 let g=x.createLinearGradient(0,0,0,LINE);g.addColorStop(0,"rgba(10,14,20,.6)");g.addColorStop(.3,"rgba(10,14,20,.05)");g.addColorStop(1,"rgba(10,20,10,.3)");x.fillStyle=g;x.fillRect(0,0,W,LINE+40);
 if(BGM.boss){x.fillStyle=`rgba(60,0,20,${.12+Math.sin(S.t*2)*.05})`;x.fillRect(0,0,W,LINE+40)}
 for(let i=0;i<3;i++){g=x.createLinearGradient(0,TOP,0,LINE);g.addColorStop(0,"rgba(255,240,200,0)");g.addColorStop(1,"rgba(255,240,200,.12)");x.fillStyle=g;rr(LX[i]-34,TOP,68,LINE-TOP,30);x.fill()}
 for(const f of S.fog){const gg=x.createRadialGradient(f.x,f.y,4,f.x,f.y,f.w*.5);gg.addColorStop(0,"rgba(220,235,220,.16)");gg.addColorStop(1,"rgba(220,235,220,0)");x.fillStyle=gg;x.beginPath();x.ellipse(f.x,f.y,f.w*.5,f.w*.18,0,0,6.3);x.fill()}
 const fs=S.foes.filter(f=>!f.dead).sort((a,b)=>a.y-b.y);for(const f of fs)drawFoe(f);
 for(const d of S.dying){const k=d.t/(d.f.boss?1.2:.45);drawFoe(d.f,{dead:1,k,dx:d.vx*d.t,up:d.t*d.t*600*(d.f.boss?.1:1)+d.t*120,rot:d.rot*d.t})}
 x.globalCompositeOperation="lighter";for(const f of S.fly){const a=.4+Math.sin(f.p*3)*.35;x.fillStyle=`rgba(220,255,150,${a})`;x.beginPath();x.arc(f.x,f.y,2,0,6.3);x.fill();x.fillStyle=`rgba(220,255,150,${a*.25})`;x.beginPath();x.arc(f.x,f.y,6,0,6.3);x.fill()}x.globalCompositeOperation="source-over";
 for(const b of S.bolts)drawBolt(b);
 x.drawImage(BASE,0,0,W,H);
 if(S.nestHit>0){x.fillStyle=`rgba(255,60,60,${S.nestHit*.5})`;x.fillRect(0,LINE-10,W,50)}
 drawGuards();
 const a=S.aim,v=a&&aimVec(),cx=W/2;drawSling(v);
 if(v){let sx=cx,sy=SY-30,vx=v.dx,vy=v.dy,len=180+v.p*380,b=0,n=0;for(let d=0;d<len;d+=14,n++){sx+=vx*14;sy+=vy*14;if(sx<20||sx>W-20){vx=-vx;b++;if(b>2)break}if(sy<TOP)break;x.globalAlpha=(1-d/len)*.9;x.fillStyle=n%2?"#fff":EL[AMMO[S.ammoIdx].el];x.beginPath();x.arc(sx,sy,3.2,0,6.3);x.fill()}x.globalAlpha=1}
 for(const s of S.shots){for(let i=0;i<s.trail.length;i++){const t=s.trail[i];x.globalAlpha=i/s.trail.length*.28;img(s.a.img,t[0],t[1],40)}x.globalAlpha=1;
  x.save();x.translate(s.x,s.y);x.rotate(s.rot);x.shadowColor=EL[s.a.el];x.shadowBlur=16;img(s.a.img,0,0,46);x.restore()}
 drawParts();
 for(const c of S.coins){const gg=x.createRadialGradient(c.x-2,c.y-2,1,c.x,c.y,7);gg.addColorStop(0,"#ffffff");gg.addColorStop(.4,"#8fe0ff");gg.addColorStop(1,"#2a8ad0");x.fillStyle=gg;x.beginPath();x.arc(c.x,c.y,6.5,0,6.3);x.fill()}
 x.textAlign="center";for(const t of S.texts){const age=t.max-t.life,sc=age<.1?1.6-age*6:1;x.globalAlpha=Math.min(1,t.life*3);x.save();x.translate(t.x,t.y);x.scale(sc,sc);x.font=`900 ${t.sz}px -apple-system,PingFang SC,sans-serif`;x.lineWidth=4;x.lineJoin="round";x.strokeStyle="rgba(20,10,20,.85)";x.strokeText(t.s,0,0);x.fillStyle=t.c;x.fillText(t.s,0,0);x.restore()}x.globalAlpha=1;
 drawUlt();
 if(S.ultT>0){const k=1-S.ultT/1.4,ux=-90+k*(W+180),uy=H*.4;for(let i=0;i<6;i++){x.fillStyle=["#ff6a6a","#ffb347","#ffe14a","#7cf07c","#6ad4ff","#c08bff"][i];x.globalAlpha=.55;x.fillRect(-90,uy-30+i*10,ux+50,10)}x.globalAlpha=1;
  x.save();x.translate(ux,uy+Math.sin(k*30)*6);x.rotate(Math.sin(k*20)*.15);img("xsr",0,0,150);x.restore();
  if(Math.random()<.6)S.parts.push({k:"star",x:ux-40,y:uy+rnd(-40,40),vx:rnd(-80,-20),vy:rnd(-40,40),life:.6,max:.6,c:["#ff6a6a","#ffe14a","#6ad4ff","#c08bff"][Math.floor(Math.random()*4)],sz:rnd(6,10)})}
 x.restore();
 drawHUD();
 if(S.banner&&S.banner.t>0){const t=S.banner.t,k=Math.min(1,t*2.5,(2.4-t)*5),y=H*.33;x.globalAlpha=Math.max(0,k);const sw=W*Math.min(1,(2.4-t)*4),bh=S.banner.sub?72:58;
  const gg=x.createLinearGradient(0,0,W,0);const mid=S.banner.boss?"rgba(90,0,20,.85)":"rgba(0,0,0,.7)";gg.addColorStop(0,"rgba(0,0,0,0)");gg.addColorStop(.2,mid);gg.addColorStop(.8,mid);gg.addColorStop(1,"rgba(0,0,0,0)");
  x.fillStyle=gg;x.fillRect((W-sw)/2,y-34,sw,bh);x.fillStyle=S.banner.boss?"#ff6a8a":"#ffe07a";x.fillRect((W-sw)/2,y-34,sw,2);x.fillRect((W-sw)/2,y-34+bh,sw,2);
  x.textAlign="center";x.font="900 28px -apple-system,PingFang SC,sans-serif";x.lineWidth=5;x.strokeStyle="rgba(0,0,0,.6)";x.strokeText(S.banner.s,W/2,y+6);x.fillStyle=S.banner.boss?"#ffb0c0":"#ffe07a";x.fillText(S.banner.s,W/2,y+6);
  if(S.banner.sub){x.font="700 13px -apple-system,PingFang SC,sans-serif";x.fillStyle="rgba(255,255,255,.8)";x.fillText(S.banner.sub,W/2,y+27)}x.globalAlpha=1}
 if(S.combo>=2){const k=1+S.comboPop*.35;x.save();x.translate(W/2,TOP+36);x.scale(k,k);x.textAlign="center";x.font="900 22px -apple-system,PingFang SC,sans-serif";x.lineWidth=5;x.strokeStyle="rgba(0,0,0,.6)";
  const tx=`${S.combo} 连击`;x.strokeText(tx,0,0);const cg=x.createLinearGradient(0,-16,0,4);cg.addColorStop(0,"#fff6c0");cg.addColorStop(1,S.combo>=10?"#ff6a3d":"#ffb347");x.fillStyle=cg;x.fillText(tx,0,0);
  x.fillStyle="rgba(255,255,255,.25)";rr(-40,6,80,4,2);x.fill();x.fillStyle="#ffd23e";rr(-40,6,80*Math.max(0,S.comboT)/1.8,4,2);x.fill();x.restore()}
 if(S.tut&&!S.firstShot&&S.t>1){img("andi",W/2-96,LINE-60,84);x.fillStyle="#fff";rr(W/2-50,LINE-104,150,46,12);x.fill();x.fillStyle="#4a2a10";x.font="800 13px -apple-system,PingFang SC,sans-serif";x.textAlign="left";x.fillText("按住弹弓往下拉，",W/2-38,LINE-85);x.fillText("松手就弹出去！",W/2-38,LINE-67);
  const k=(S.t*.8)%1;x.fillStyle="rgba(255,255,255,.85)";x.beginPath();x.arc(W/2+k*10,SY-24+k*56,12,0,6.3);x.fill()}
 if(S.flash>0){x.fillStyle=`rgba(255,255,255,${S.flash})`;x.fillRect(0,0,W,H)}}
function drawHUD(){const g=x.createLinearGradient(0,0,0,84);g.addColorStop(0,"rgba(8,6,16,.85)");g.addColorStop(1,"rgba(8,6,16,0)");x.fillStyle=g;x.fillRect(0,0,W,84);
 x.fillStyle="rgba(255,255,255,.1)";rr(10,10,78,36,12);x.fill();x.strokeStyle="rgba(255,224,122,.5)";x.lineWidth=1.5;x.stroke();
 x.textAlign="left";x.fillStyle="#ffe07a";x.font="900 15px -apple-system,PingFang SC,sans-serif";x.fillText(LEVEL.no,20,30);x.fillStyle="rgba(255,255,255,.75)";x.font="700 10px -apple-system,PingFang SC,sans-serif";x.fillText(LEVEL.ch,20,42);
 const hx=98,hw=W-98-122;x.save();x.translate(hx+8,22);x.fillStyle=S.nestHit>0?"#fff":"#ff5a7a";x.beginPath();x.moveTo(0,6);x.bezierCurveTo(-11,-3,-6,-12,0,-6);x.bezierCurveTo(6,-12,11,-3,0,6);x.fill();x.restore();
 x.fillStyle="rgba(0,0,0,.5)";rr(hx+20,16,hw,11,6);x.fill();const pr=Math.max(0,S.nestHp)/S.nestMax;x.fillStyle=pr>.5?"#7cf07c":pr>.25?"#ffd23e":"#ff5a5a";rr(hx+20,16,hw*pr,11,6);x.fill();
 x.fillStyle="#fff";x.font="800 9px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText(`奶蛙窝 ${Math.max(0,Math.ceil(S.nestHp))}`,hx+20+hw/2,25);
 const n=S.waves.length,sw=(hw-26)/n;for(let i=0;i<n;i++){const done=i<S.wave,cur=i===S.wave;x.fillStyle=done?"#ffd23e":cur?"rgba(255,210,62,.35)":"rgba(255,255,255,.15)";rr(hx+20+i*sw,34,sw-3,6,3);x.fill();
  if(cur){const L=S.waves[i]||[];x.fillStyle="#ffd23e";rr(hx+20+i*sw,34,(sw-3)*Math.min(1,S.spawned/Math.max(1,L.length)),6,3);x.fill()}}
 x.save();x.beginPath();x.arc(hx+hw+10,37,10,0,6.3);x.fillStyle="#3a0a14";x.fill();x.clip();img("e_xsk",hx+hw+10,38,26);x.restore();x.strokeStyle=S.wave>=n-1?"#ff6a8a":"rgba(255,255,255,.4)";x.lineWidth=1.5;x.beginPath();x.arc(hx+hw+10,37,10,0,6.3);x.stroke();
 const mx=W-98,bump=1+S.mBump*.3;x.fillStyle="rgba(255,255,255,.1)";rr(mx,12,54,24,12);x.fill();x.save();x.translate(mx+12,24);x.scale(bump,bump);const mg=x.createRadialGradient(-2,-2,1,0,0,8);mg.addColorStop(0,"#fff");mg.addColorStop(.4,"#8fe0ff");mg.addColorStop(1,"#2a8ad0");x.fillStyle=mg;x.beginPath();x.arc(0,0,7.5,0,6.3);x.fill();x.restore();
 x.fillStyle="#fff";x.font="900 13px -apple-system,PingFang SC,sans-serif";x.textAlign="left";x.fillText(S.marbles,mx+24,29);
 x.fillStyle="rgba(255,255,255,.12)";x.beginPath();x.arc(W-24,24,14,0,6.3);x.fill();x.fillStyle="#fff";x.fillRect(W-29,18,3.5,12);x.fillRect(W-22,18,3.5,12);
 const B=S.bossOn;if(B&&!B.dead&&B.sp>=1){const by=54;x.fillStyle="rgba(0,0,0,.65)";rr(44,by,W-88,16,8);x.fill();x.fillStyle="#ff5a7a";rr(46,by+2,(W-92)*Math.max(0,B.hp)/B.max,12,6);x.fill();x.fillStyle="rgba(255,255,255,.25)";rr(46,by+2,(W-92)*Math.max(0,B.hp)/B.max,4,2);x.fill();
  x.save();x.beginPath();x.arc(40,by+8,16,0,6.3);x.fillStyle="#3a0a14";x.fill();x.clip();img(B.img,40,by+10,40);x.restore();x.strokeStyle="#ff6a8a";x.lineWidth=2;x.beginPath();x.arc(40,by+8,16,0,6.3);x.stroke();
  x.fillStyle="#fff";x.font="900 10px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText(`${B.n}  ${Math.max(0,Math.ceil(B.hp))}`,W/2,by+12)}}

/* ---------- 开场卡片 / 暂停 / 结算 ---------- */
function introCard(){const fk=["rat","mud","snake","dog","poo","crawl"];
 $("#foes").innerHTML=fk.map(k=>{const f=FOES[k];return`<div class="fo"><img src="img/${f.img}.webp" alt=""><i style="background:${EL[f.el]}">${f.el}</i></div>`}).join("")+`<div class="fo boss"><img src="img/e_xsk.webp" alt=""><i style="background:${EL.木}">木</i><b>首领</b></div>`;
 $("#team").innerHTML=GUARDS.map(g=>`<div class="tm"><img src="img/${g.img}.webp" alt=""><i style="background:${EL[g.el]}">${g.el}</i><small>守卫</small></div>`).join("")+AMMO.map(a=>`<div class="tm"><img src="img/${a.img}.webp" alt=""><i style="background:${EL[a.el]}">${a.el}</i><small>${a.tip}</small></div>`).join("")}
function pause(on){PAUSE=on;$("#pause").hidden=!on;if(on){AU.k("click",.5);BGM.stop()}else{AU.init();BGM.start()}}
function finish(win){const st=win?(S.nestHp>=80?3:S.nestHp>=45?2:1):0;BGM.stop();
 $("#endT").textContent=win?"胜利！":"奶蛙窝被攻破了";$("#end").className="ov end "+(win?"win":"lose");$("#endS").innerHTML=[0,1,2].map(i=>`<b class="${i<st?"on":""}" style="animation-delay:${.35+i*.3}s">★</b>`).join("");
 $("#endR").innerHTML=`<div><span class="mb"></span><em id="cntM">0</em><small>弹珠</small></div><div><em>${S.kills}</em><small>打倒</small></div><div><em>${S.best}</em><small>最高连击</small></div>`;
 $("#endP").textContent=win?"正式版里，弹珠拿去弹珠台换糖果和扭蛋":"先打克制属性；用茶壶奶蛙炸怪堆；连击能多拿弹珠";$("#end").hidden=false;
 if(win){AU.play("k_levelup",.8);for(let i=0;i<st;i++)setTimeout(()=>{AU.play("k_bell",.6,1+i*.25);AU.pop(700+i*200)},350+i*300);setTimeout(()=>AU.play("laugh2",1),1400)}else AU.play("gaga",1,.8);
 let c=0;const tgt=S.marbles,iv=setInterval(()=>{c=Math.min(tgt,c+Math.max(1,Math.ceil(tgt/20)));const e=$("#cntM");if(e)e.textContent=c;if(c%3===0)AU.play("k_coin",.15,1.6);if(c>=tgt)clearInterval(iv)},50)}
$("#go").onclick=()=>{AU.init();$("#start").hidden=true;newGame();setTimeout(()=>{BGM.start();AU.note("taiko_drum",36,0,.9);AU.note("french_horn",57,.25,.5);AU.note("french_horn",64,.45,.6)},200)};
$("#again").onclick=()=>{AU.init();$("#end").hidden=true;newGame();BGM.start()};
$("#resume").onclick=()=>pause(false);$("#restart").onclick=()=>{pause(false);newGame()};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&S&&!S.over&&!PAUSE)pause(true)});

let last=performance.now();
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(!S)return;if(!PAUSE&&(!S.over||S.foes.length||S.dying.length||S.parts.length))update(dt);draw()}
ready.then(()=>{window.__built=1;buildBase();introCard();requestAnimationFrame(loop)});

/* ---------- 备战区：木台、篱笆、守卫台、弹弓、弹手托盘、大招 ---------- */
const BASE=document.createElement("canvas");
function buildBase(){BASE.width=W*DPR;BASE.height=H*DPR;const g=BASE.getContext("2d");g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
 const top=LINE+26;
 // 木地板：一条条木板，错缝，越往下越暗
 const pl=22;for(let y=top,row=0;y<H;y+=pl,row++){const sh=row%2?"#8b5a33":"#94623a";g.fillStyle=sh;g.fillRect(0,y,W,pl);
  g.fillStyle="rgba(255,220,170,.10)";g.fillRect(0,y,W,2);g.fillStyle="rgba(40,20,8,.55)";g.fillRect(0,y+pl-2,W,2);
  for(let xx=(row%3)*47-20;xx<W;xx+=118+((row*37)%40)){g.fillStyle="rgba(40,20,8,.5)";g.fillRect(xx,y,2,pl-2);g.fillStyle="rgba(60,30,10,.35)";g.beginPath();g.ellipse(xx+50,y+pl/2,5,2.2,0,0,6.3);g.fill()}
  g.strokeStyle="rgba(60,30,10,.18)";g.lineWidth=1;for(let k=0;k<3;k++){g.beginPath();const yy=y+5+k*5;g.moveTo(0,yy);for(let xx=0;xx<=W;xx+=40)g.lineTo(xx,yy+Math.sin(xx*.05+row)*1.2);g.stroke()}}
 let gr=g.createLinearGradient(0,top,0,H);gr.addColorStop(0,"rgba(20,10,4,.05)");gr.addColorStop(1,"rgba(20,10,4,.6)");g.fillStyle=gr;g.fillRect(0,top,W,H-top);
 gr=g.createRadialGradient(W/2,SY,10,W/2,SY,W*.7);gr.addColorStop(0,"rgba(255,200,120,.28)");gr.addColorStop(1,"rgba(255,200,120,0)");g.fillStyle=gr;g.fillRect(0,top,W,H-top);
 // 草边
 g.fillStyle="#3f6a2a";g.fillRect(0,top-6,W,8);for(let xx=0;xx<W;xx+=6){const h=6+((xx*13)%9);g.fillStyle=xx%12?"#4f8434":"#5f9a3e";g.beginPath();g.moveTo(xx,top+2);g.lineTo(xx+3,top-h);g.lineTo(xx+6,top+2);g.fill()}
 // 篱笆：尖头木桩 + 两道横杆 + 麻绳，三条路口留出门
 const gate=i=>Math.abs(i-LX[0])<40||Math.abs(i-LX[1])<40||Math.abs(i-LX[2])<40;
 const fy=LINE-8;
 for(const yy of [fy+14,fy+28]){for(let xx=0;xx<W;xx+=2){if(gate(xx))continue;g.fillStyle="#6a4220";g.fillRect(xx,yy,2,6)}g.fillStyle="rgba(255,220,160,.25)";for(let xx=0;xx<W;xx+=2){if(!gate(xx))g.fillRect(xx,yy,2,1.5)}}
 for(let xx=8;xx<W;xx+=19){if(gate(xx)||gate(xx+12))continue;
  gr=g.createLinearGradient(xx,0,xx+13,0);gr.addColorStop(0,"#7a4a22");gr.addColorStop(.45,"#b07a44");gr.addColorStop(1,"#6a3c18");g.fillStyle=gr;
  g.beginPath();g.moveTo(xx,fy+40);g.lineTo(xx,fy+4);g.lineTo(xx+6.5,fy-6);g.lineTo(xx+13,fy+4);g.lineTo(xx+13,fy+40);g.closePath();g.fill();g.strokeStyle="#3a2008";g.lineWidth=1.5;g.stroke();
  g.fillStyle="#d8b070";g.fillRect(xx-1,fy+15,15,3);g.fillRect(xx-1,fy+29,15,3)}
 // 门柱：每个路口两根粗柱子 + 小灯笼
 for(let i=0;i<3;i++)for(const sd of [-1,1]){const px=LX[i]+sd*42-7;gr=g.createLinearGradient(px,0,px+14,0);gr.addColorStop(0,"#6a3c18");gr.addColorStop(.5,"#c08a50");gr.addColorStop(1,"#5a3010");g.fillStyle=gr;g.beginPath();g.roundRect?g.roundRect(px,fy-12,14,56,4):g.rect(px,fy-12,14,56);g.fill();g.strokeStyle="#3a2008";g.lineWidth=1.5;g.stroke();
  g.fillStyle="#3a2008";g.fillRect(px-2,fy-14,18,5);
  gr=g.createRadialGradient(px+7,fy-22,1,px+7,fy-22,18);gr.addColorStop(0,"rgba(255,220,130,.9)");gr.addColorStop(1,"rgba(255,180,60,0)");g.fillStyle=gr;g.beginPath();g.arc(px+7,fy-22,18,0,6.3);g.fill();
  g.fillStyle="#ffcf6a";g.beginPath();g.ellipse(px+7,fy-21,4,5,0,0,6.3);g.fill();g.fillStyle="#7a3a10";g.fillRect(px+4,fy-28,6,2)}
 // 守卫台：树桩 + 属性色光圈
 for(let i=0;i<3;i++){const cx=LX[i],cy=GY+26;gr=g.createLinearGradient(cx-30,0,cx+30,0);gr.addColorStop(0,"#5a3214");gr.addColorStop(.5,"#9a6236");gr.addColorStop(1,"#4a2810");
  g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy+12,30,9,0,0,6.3);g.fill();g.fillRect(cx-30,cy,60,12);
  g.fillStyle="#c08a56";g.beginPath();g.ellipse(cx,cy,30,9,0,0,6.3);g.fill();g.strokeStyle="#7a4a22";g.lineWidth=1.2;for(let r=4;r<28;r+=6){g.beginPath();g.ellipse(cx,cy,r,r*.3,0,0,6.3);g.stroke()}
  g.strokeStyle=EL[GUARDS[i].el];g.lineWidth=3;g.globalAlpha=.85;g.beginPath();g.ellipse(cx,cy,31,9.5,0,0,6.3);g.stroke();g.globalAlpha=1}
 // 弹弓底座：一块石头
 const bx=W/2,by=SY+62;gr=g.createRadialGradient(bx-10,by-8,4,bx,by,40);gr.addColorStop(0,"#9a948a");gr.addColorStop(1,"#4a463e");g.fillStyle=gr;g.beginPath();g.ellipse(bx,by,40,15,0,0,6.3);g.fill();g.strokeStyle="#2a2620";g.lineWidth=2;g.stroke();
 // 弹手托盘：编织篮
 const tx=62,ty=SY+30;g.fillStyle="rgba(0,0,0,.3)";g.beginPath();g.ellipse(tx,ty+20,50,10,0,0,6.3);g.fill();
 gr=g.createLinearGradient(0,ty-6,0,ty+18);gr.addColorStop(0,"#d9a85e");gr.addColorStop(1,"#8a5a28");g.fillStyle=gr;g.beginPath();g.ellipse(tx,ty+8,48,13,0,0,3.14);g.lineTo(tx-48,ty+2);g.ellipse(tx,ty+2,48,12,0,3.14,6.28);g.closePath();g.fill();
 g.strokeStyle="rgba(90,50,16,.6)";g.lineWidth=1.2;for(let k=-42;k<=42;k+=8){g.beginPath();g.moveTo(tx+k,ty);g.lineTo(tx+k*1.02,ty+18);g.stroke()}
 g.fillStyle="rgba(0,0,0,.25)";g.beginPath();g.ellipse(tx,ty+2,44,9,0,0,6.3);g.fill();
 g.font="800 10px -apple-system,PingFang SC,sans-serif";g.textAlign="center";g.fillStyle="rgba(255,240,210,.8)";g.fillText("下一个",tx,ty+40);
 // 大招台座
 const ux=ULT.x(),uy=ULT.y();gr=g.createRadialGradient(ux,uy+8,10,ux,uy+8,48);gr.addColorStop(0,"rgba(0,0,0,.45)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.beginPath();g.arc(ux,uy+8,48,0,6.3);g.fill()}
function drawGuards(){for(let i=0;i<3;i++){const gd=GUARDS[i],k=S.gKick[i],cx=LX[i],cy=GY+26;
 const gl=x.createRadialGradient(cx,cy,4,cx,cy,40);gl.addColorStop(0,EL[gd.el]+"66");gl.addColorStop(1,EL[gd.el]+"00");x.fillStyle=gl;x.beginPath();x.ellipse(cx,cy,40,14,0,0,6.3);x.fill();
 x.fillStyle="rgba(0,0,0,.35)";x.beginPath();x.ellipse(cx,cy+1,20,6,0,0,6.3);x.fill();
 const br=Math.sin(S.t*3+i*2)*.03,st=k>.7?1+(k-.7)*.5:1-k*.08;x.save();x.translate(cx,cy-2);x.scale(1/(st+br),st+br);const i0=IMG[gd.img];if(i0){const w=54,h=w*i0.height/i0.width;x.drawImage(i0,-w/2,-h,w,h)}x.restore();
 if(k>.6){x.globalCompositeOperation="lighter";const mg=x.createRadialGradient(cx,GY-40,1,cx,GY-40,16*k);mg.addColorStop(0,"#fff");mg.addColorStop(.4,EL[gd.el]);mg.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=mg;x.beginPath();x.arc(cx,GY-40,16*k,0,6.3);x.fill();x.globalCompositeOperation="source-over"}
 x.fillStyle="rgba(0,0,0,.55)";rr(cx-16,cy+14,32,14,7);x.fill();x.fillStyle=EL[gd.el];x.font="900 10px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText(gd.el+"·守",cx,cy+24.5)}}
function band(x1,y1,x2,y2,w){x.strokeStyle="#5a1410";x.lineWidth=w+2;x.lineCap="round";x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();x.strokeStyle="#c43a2a";x.lineWidth=w;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();x.strokeStyle="rgba(255,180,160,.5)";x.lineWidth=Math.max(1,w*.3);x.beginPath();x.moveTo(x1,y1-1);x.lineTo(x2,y2-1);x.stroke()}
function branch(pts,w){const seg=(c,lw)=>{x.strokeStyle=c;x.lineWidth=lw;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))x.lineTo(p[0],p[1]);x.stroke()};
 seg("#3a1e08",w+4);seg("#8a5428",w);seg("#b07a44",w*.45);x.save();x.translate(-w*.18,-1);seg("rgba(255,220,170,.35)",w*.15);x.restore()}
function drawSling(v){const cx=W/2,jy=SY+10,ty=SY-30,L=[cx-34,ty],R=[cx+34,ty];
 let px=cx,py=SY-30,pull=0;if(v){pull=v.p;px=cx-v.dx*v.p*74;py=SY-30-v.dy*v.p*74}else if(S.snap>0){py=SY-30+Math.sin(S.snap*60)*S.snap*30}
 const cur=AMMO[S.ammoIdx],ready=S.reload<=0;
 // 后面那根皮筋 → 弹手 → 皮兜 → 前面的皮筋 → 弹弓叉
 band(R[0],R[1],px+10,py,6-pull*3);
 branch([[cx,SY+60],[cx,jy],[R[0]-4,jy-18],R],11);
 if(ready){x.save();x.translate(px,py);x.rotate(v?Math.atan2(v.dx,-v.dy)*.4:Math.sin(S.t*2)*.06);img(cur.img,0,-4,50);x.restore()}
 x.fillStyle="#6a3a18";x.strokeStyle="#3a1e08";x.lineWidth=1.5;x.beginPath();x.ellipse(px,py+14,17,7,0,0,6.3);x.fill();x.stroke();x.fillStyle="#8a5428";x.beginPath();x.ellipse(px,py+12,12,4,0,0,6.3);x.fill();
 band(L[0],L[1],px-10,py,6-pull*3);
 branch([[cx,SY+60],[cx,jy],[L[0]+4,jy-18],L],11);
 // 缠绳把手 + 叉尖
 x.strokeStyle="#e8d3a0";x.lineWidth=2;for(let k=0;k<5;k++){const yy=jy+14+k*7;x.beginPath();x.moveTo(cx-6,yy);x.lineTo(cx+6,yy+3);x.stroke()}
 for(const t of [L,R]){x.fillStyle="#3a1e08";x.beginPath();x.arc(t[0],t[1],7,0,6.3);x.fill();x.fillStyle="#c08a50";x.beginPath();x.arc(t[0]-1,t[1]-1,4.5,0,6.3);x.fill()}
 if(!ready){x.strokeStyle="rgba(0,0,0,.4)";x.lineWidth=5;x.beginPath();x.arc(cx,SY-34,22,0,6.3);x.stroke();x.strokeStyle="#ffd23e";x.lineWidth=4;x.beginPath();x.arc(cx,SY-34,22,-1.57,-1.57+6.28*(1-S.reload/.42));x.stroke()}
 // 篮子里排队的弹手
 for(let i=2;i>=1;i--){const am=AMMO[(S.ammoIdx+i)%3];const tx=62+(i===1?-16:20),ty=SY+20+(i===1?2:-2);img(am.img,tx,ty,i===1?40:34)}
 // 当前弹手的名字和本事
 const tip=`${cur.n} · ${cur.tip}`;x.font="800 12px -apple-system,PingFang SC,sans-serif";const tw=x.measureText(tip).width+30;x.fillStyle="rgba(0,0,0,.55)";rr(cx-tw/2,SY+66,tw,20,10);x.fill();
 x.fillStyle=EL[cur.el];x.beginPath();x.arc(cx-tw/2+11,SY+76,4.5,0,6.3);x.fill();x.fillStyle="#fff";x.textAlign="center";x.fillText(tip,cx+6,SY+80)}
function drawUlt(){const ux=ULT.x(),uy=ULT.y(),r=ULT.r,full=S.energy>=100,e=S.energy/100;
 x.save();x.beginPath();x.arc(ux,uy,r,0,6.3);x.clip();x.fillStyle="#1a1428";x.fillRect(ux-r,uy-r,r*2,r*2);
 const gg=x.createLinearGradient(0,uy+r,0,uy-r);["#ff6a6a","#ffb347","#ffe14a","#7cf07c","#6ad4ff","#c08bff"].forEach((c,i)=>gg.addColorStop(i/5,c));x.globalAlpha=.75;x.fillStyle=gg;
 const lv=uy+r-e*r*2;x.beginPath();x.moveTo(ux-r,uy+r);for(let xx=-r;xx<=r;xx+=4)x.lineTo(ux+xx,lv+Math.sin(xx*.25+S.t*5)*2.5);x.lineTo(ux+r,uy+r);x.fill();x.globalAlpha=1;x.restore();
 x.lineWidth=4;x.strokeStyle=full?"#fff3a0":"#8a6a30";x.beginPath();x.arc(ux,uy,r,0,6.3);x.stroke();x.lineWidth=1.5;x.strokeStyle="#3a2008";x.beginPath();x.arc(ux,uy,r+2.5,0,6.3);x.stroke();
 if(full){x.shadowColor="#fff";x.shadowBlur=18+Math.sin(S.t*8)*8}x.globalAlpha=full?1:.55;img("xsr",ux,uy-2+(full?Math.sin(S.t*8)*2:0),46);x.globalAlpha=1;x.shadowBlur=0;
 x.fillStyle=full?"#fff3a0":"rgba(255,255,255,.6)";x.font="900 11px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText(full?"点我放大招！":`大招 ${Math.floor(S.energy)}%`,ux,uy+r+15)}
