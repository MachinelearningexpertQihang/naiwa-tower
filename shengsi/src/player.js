/* ============ 主角：奶蛙 ============
   手感要点（照老式横版射击）：起跳快落地重、可变跳高、土狼时间、按键缓冲、
   冲刺锁高度、蹲下躲高处、空中再按跳 = 弹反粉色东西、受伤短暂无敌 */
const PH={gr:1150,jump:372,cut:.42,run:108,acc:1400,airAcc:1100,dash:265,dashT:.17,dashCD:.32,coyote:.09,buf:.11,maxFall:430};
const WEAP={
 pea:{n:"奶泡枪",d:"笔直连射，稳定好用",rate:.088,dmg:4.2,spd:520,ex:"大奶泡：穿透巨弹"},
 spread:{n:"散弹蛙",d:"近距离扇形散射，贴脸伤害最高",rate:.155,dmg:2.5,spd:430,life:.2,ex:"八方喷射"},
 homing:{n:"追踪泡泡",d:"自己找目标，伤害偏低",rate:.12,dmg:2.5,spd:300,ex:"四枚追踪炸弹"},
 bottle:{n:"回旋奶瓶",d:"飞出去再飞回来，穿透",rate:.3,dmg:7.5,spd:330,ex:"巨型奶瓶"},
 ice:{n:"冰弹枪",d:"冰锥能穿过一个敌人，打中会让 Boss 慢一点",rate:.1,dmg:3.4,spd:480,ex:"冰锥风暴"},
 flame:{n:"火焰喷枪",d:"射程短，贴脸伤害最高",rate:.05,dmg:3.6,spd:320,life:.34,ex:"火龙卷"}};
let P=null;const PB=[],EB=[];
function newPlayer(R){const p={x:90,y:220,vx:0,vy:0,face:1,ground:false,coy:0,buf:0,jumps:0,duck:false,dashT:0,dashCD:0,airDash:true,
 hp:R.maxhp,inv:0,hurtT:0,ex:R.ex0||0,shootT:0,wep:R.weps.slice(0,2),wi:0,parryT:0,parryOK:false,land:0,sq:1,sx:1,sy:1,run:0,blink:0,dead:false,superT:0,exT:0,aimX:1,aimY:0,stats:{parry:0,hurt:0,ex:0,sup:0,shots:0,dmg:0},rider:null,trail:[]};
 return p}
const CARD=100,MAXEX=500;
function pBox(p){return p.duck&&p.ground?{x:p.x-6,y:p.y-12,w:12,h:12}:{x:p.x-5,y:p.y-23,w:10,h:22}}
function addEX(v){const before=Math.floor(P.ex/CARD);P.ex=clamp(P.ex+v*(R.mods.fastEX?1.4:1)*(1+((R.b&&R.b.ex)||0)),0,MAXEX);if(Math.floor(P.ex/CARD)>before)SFX.card()}

function playerUpdate(dt){const p=P;if(p.dead)return;frostUpdate(dt);if(p.frozen>0){p.inv=0;p.vy=Math.min(PH.maxFall,p.vy+PH.gr*dt);p.y+=p.vy*dt;for(const s of SOL){if(s.gone)continue;if(p.vy>=0&&p.y>=s.y&&p.y-p.vy*dt<=s.y+1&&p.x>s.x-4&&p.x<s.x+s.w+4){p.y=s.y;p.vy=0;p.ground=true}}if(p.y>VH+20)p.y=FLOOR;return}
 const L=IN.l,Rr=IN.r,U=IN.u,D=IN.d;p.inv=Math.max(0,p.inv-dt);p.hurtT=Math.max(0,p.hurtT-dt);p.dashCD=Math.max(0,p.dashCD-dt);p.exT=Math.max(0,p.exT-dt);
 if(PR.jump)p.buf=PH.buf;else p.buf=Math.max(0,p.buf-dt);
 if(PR.swap&&p.wep.length>1){p.wi=(p.wi+1)%p.wep.length;SFX.ui();pop(p.x,p.y-34,WEAP[p.wep[p.wi]].n,"#ffe27a")}
 // 超必杀进行中：原地发功
 if(p.superT>0){p.superT-=dt;p.vx=0;p.vy=0;superUpdate(dt);return}
 // 冲刺
 if(PR.dash&&p.dashCD<=0&&p.dashT<=0&&(p.ground||p.airDash)){p.dashT=PH.dashT;p.dashCD=PH.dashCD*(1-((R.b&&R.b.dash)||0))+PH.dashT;if(!p.ground)p.airDash=false;p.face=L?-1:Rr?1:p.face;p.vy=0;SFX.dash();smoke(p.x-p.face*6,p.y-8,5);if(R.mods.dashInv)p.inv=Math.max(p.inv,PH.dashT+.05)}
 if(p.dashT>0){p.dashT-=dt;p.vx=p.face*PH.dash;p.vy=0;p.trail.push({x:p.x,y:p.y,t:0,f:p.face});if(p.dashT<=0)p.vx=p.face*PH.run*.6}
 else{
  // 蹲 / 锁定
  p.duck=D&&p.ground&&!IN.lock;const lock=IN.lock&&p.ground;
  let mx=(Rr?1:0)-(L?1:0);if(p.duck||lock)mx=0;if(CAM.auto)mx=1;   // 矿车关：一直往前
  if(L&&!Rr)p.face=-1;if(Rr&&!L)p.face=1;
  const tgt=mx*PH.run*(R.mods.wind&&!p.ground?1:1);let acc=p.ground?PH.acc:PH.airAcc;
  // 冰面：加速、刹车都很慢（暖暖围巾护符能抓地一点）
  if(p.ground&&(STAGES[R.cur].ice||(DG.iceF&&(R.cur==="icedrag"||R.cur==="forge")))&&(!p.rider||!p.rider.grip))acc*=R.mods.scarf?.45:.16;
  p.vx+=clamp(tgt-p.vx,-acc*dt,acc*dt);
  // 跳：土狼时间 + 缓冲；空中再按 = 弹反 / 二段跳
  if(p.buf>0&&(p.ground||p.coy>0)){p.vy=-PH.jump;p.ground=false;p.coy=0;p.buf=0;p.jumps=1;p.sx=.7;p.sy=1.35;SFX.jump();smoke(p.x,p.y,4)}
  else if(PR.jump&&!p.ground&&p.coy<=0){p.parryT=.22;p.parryOK=true;
   if(R.mods.dbl&&p.jumps<2&&!nearParry()){p.vy=-PH.jump*.86;p.jumps=2;p.sx=.75;p.sy=1.3;SFX.jump();ring(p.x,p.y-4,8,"#fff",.25,1);p.parryT=0}}
  if(!IN.jump&&p.vy<0&&!p.parried)p.vy*=1-(1-PH.cut)*Math.min(1,dt*18);   // 早松手跳得矮
  p.vy=Math.min(PH.maxFall,p.vy+PH.gr*dt*(p.vy>0?1.18:1));
  // 风（第三阶段 / 狂风塔况）
  if(B&&B.wind)p.vx+=B.wind*dt*(p.ground?.55:.9);
 }
 p.parryT=Math.max(0,p.parryT-dt);
 // 移动 + 平台碰撞
 const wasG=p.ground;p.x+=p.vx*dt;const oy=p.y;p.y+=p.vy*dt;p.ground=false;
 p.x=clamp(p.x,CAM.x+8,(CAM.W||VW)-8);if(p.ground&&!p.rider?.float){p.safeX=p.x;p.safeY=p.y}
 for(const s of SOL){if(s.gone)continue;const top=s.y;if(p.vy>=0&&oy<=top+1&&p.y>=top&&p.x>s.x-4&&p.x<s.x+s.w+4&&!(p.duck&&IN.jump&&s.oneway&&PR.jump)){p.y=top;p.vy=0;p.ground=true;p.rider=s}}
 if(p.ground&&p.rider&&p.rider.vx)p.x+=p.rider.vx*dt;
 if(p.ground){p.coy=PH.coyote;p.airDash=true;p.jumps=0;p.parried=false;if(!wasG){p.sx=1.35;p.sy=.7;SFX.land();smoke(p.x,p.y,3,"#c8c2b8")}}else p.coy=Math.max(0,p.coy-dt);
 // 掉进海里：扣血弹回来（和老式横版射击的坑一样）
 if(p.y>VH+20){playerHurt(true);if(CAM.W){/* 跑酷关掉坑：回到最后站稳的地方 */p.x=p.safeX||CAM.x+60;p.y=(p.safeY||FLOOR)-40;p.vy=-PH.jump*.6;p.vx=0;p.inv=Math.max(p.inv,1.6)}else{p.y=VH+10;p.vy=-PH.jump*1.35;p.x=clamp(p.x,30,VW-60);splash(p.x,VH-8,20);SFX.splash()}}
 // 弹反判定
 if(p.parryT>0&&p.parryOK){const box={x:p.x-11,y:p.y-30,w:22,h:34+(R.mods.magnet?10:0)};if(R.mods.magnet){box.x-=6;box.w+=12;box.y-=6}
  for(const b of EB)if(b.pink&&!b.dead&&overlap(box,b.box?b.box():{x:b.x-b.r,y:b.y-b.r,w:b.r*2,h:b.r*2})){doParry(b);break}
  if(B&&B.parryables)for(const o of B.parryables())if(!o.dead&&overlap(box,o.box())){doParry(o);break}}
 // 射击
 aimUpdate();p.shootT-=dt;
 if(IN.shoot&&p.dashT<=0&&p.shootT<=0&&G.mode==="fight"&&!STAGES[R.cur].noShoot){fire();p.stats.shots++}
 // EX / 超必杀
 if(PR.ex&&G.mode==="fight"&&!STAGES[R.cur].noShoot){if(p.ex>=MAXEX){startSuper()}else if(p.ex>=CARD&&p.exT<=0){p.ex-=CARD;fireEX();p.stats.ex++}}
 if(p.freezeT>0)p.freezeT-=dt;
 // 安迪：飞在身边，一直往 Boss / 小怪吐追踪泡泡
 if(p.andiT>0){p.andiT-=dt;p.andiS=(p.andiS||0)-dt;if(p.andiS<=0&&G.mode==="fight"){p.andiS=.13;const ax=p.x-p.face*16,ay=p.y-44;PB.push({k:"homing",x:ax,y:ay,vx:p.face*220,vy:rnd(-60,60),dmg:3.6*DMG(),r:3,life:1.8,t:0,home:2});if(Math.random()<.3)SFX.shoot("pea")}}
 // 动画参数
 p.sx=lerp(p.sx,1,Math.min(1,dt*14));p.sy=lerp(p.sy,1,Math.min(1,dt*14));p.run+=Math.abs(p.vx)*dt*.14;p.blink-=dt;if(p.blink<-3)p.blink=.12;
 for(const t of p.trail)t.t+=dt;while(p.trail.length&&p.trail[0].t>.18)p.trail.shift();
}
function nearParry(){const box={x:P.x-14,y:P.y-34,w:28,h:40};return EB.some(b=>b.pink&&!b.dead&&dist(b.x,b.y,P.x,P.y-12)<20)||(B&&B.parryables&&B.parryables().some(o=>!o.dead&&overlap(box,o.box())))}
function doParry(o){const p=P;p.parryOK=false;p.parryT=0;p.vy=-PH.jump*.92;p.parried=true;p.airDash=true;p.jumps=1;p.stats.parry++;
 if(o.onParry)o.onParry();else o.dead=true;addEX(CARD);hitstop(.12);SFX.parry();ring(o.x,o.y,22,"#ff8fc8",.35,3);ring(o.x,o.y,12,"#fff",.25,2);burst(o.x,o.y,12,{cols:["#ff8fc8","#ffd1ea","#fff"],s0:60,s1:180,gr:0});pop(o.x,o.y-14,"弹反！","#ff8fc8");
 if(R.b&&R.b.parryInv)p.inv=Math.max(p.inv,R.b.parryInv);if(R.mods.parryHeal&&p.stats.parry%3===0&&p.hp<R.maxhp){p.hp++;pop(p.x,p.y-40,"+1 心","#ff6b8a")}}
function aimUpdate(){const p=P;let ax=(IN.r?1:0)-(IN.l?1:0),ay=(IN.d?1:0)-(IN.u?1:0);
 // 手机：射击方向和移动分开
 if(TOUCH.on&&CTRL!=="classic"){let dx=0,dy=0;
  if(CTRL==="twin"&&TOUCH.aimOn){dx=TOUCH.ax;dy=TOUCH.ay}
  else if(CTRL==="auto"&&B&&!B.dead&&B.state!=="intro"){const hb=B.hurtBox();dx=hb.x+hb.w/2-p.x;dy=hb.y+hb.h*.45-(p.y-15)}
  else{dx=p.face;dy=0}
  // 吸附到 8 个方向（和老式横版射击一样）
  let a=Math.round(Math.atan2(dy,dx)/(Math.PI/4))*(Math.PI/4);ax=Math.round(Math.cos(a));ay=Math.round(Math.sin(a));
  if(p.duck&&ay)ay=0;if(ay>0&&p.ground&&!ax)ax=p.face,ay=0;if(ay>0&&p.ground)ay=0;if(!ax&&!ay)ax=p.face;
  if(ax&&(IN.shoot||TOUCH.aimOn))p.face=ax<0?-1:1;const m=Math.hypot(ax,ay)||1;p.aimX=ax/m;p.aimY=ay/m;return}
 if(p.duck){ax=p.face;ay=0}else if(ay>0&&p.ground&&!IN.lock)ay=0;
 if(!ax&&!ay)ax=p.face;if(!ax&&ay<0&&!IN.lock&&!p.ground)ax=0;
 if(ax)p.face=ax<0?-1:1;const m=Math.hypot(ax,ay)||1;p.aimX=ax/m;p.aimY=ay/m}
function muzzle(){const p=P;const by=p.duck&&p.ground?p.y-6:p.y-15;return{x:p.x+p.aimX*11,y:by+p.aimY*11}}
function fire(){const p=P,w=p.wep[p.wi],W=WEAP[w],m=muzzle(),dm=DMG();p.shootT=W.rate*(1-((R.b&&R.b.rate)||0));
 if(w==="pea"){const wob=(Math.random()-.5)*.06;const a=Math.atan2(p.aimY,p.aimX)+wob;PB.push({k:w,x:m.x,y:m.y,vx:Math.cos(a)*W.spd,vy:Math.sin(a)*W.spd,dmg:W.dmg*dm,r:3,life:1.2,t:0});SFX.shoot("pea")}
 else if(w==="spread"){const a0=Math.atan2(p.aimY,p.aimX);for(const da of [-.32,-.14,0,.14,.32])PB.push({k:w,x:m.x,y:m.y,vx:Math.cos(a0+da)*W.spd,vy:Math.sin(a0+da)*W.spd,dmg:W.dmg*dm,r:2,life:W.life,t:0});SFX.shoot("spread")}
 else if(w==="homing"){const a=Math.atan2(p.aimY,p.aimX)+rnd(-.5,.5);PB.push({k:w,x:m.x,y:m.y,vx:Math.cos(a)*W.spd,vy:Math.sin(a)*W.spd,dmg:W.dmg*dm,r:3,life:1.6,t:0,home:1});SFX.shoot("pea")}
 else if(w==="ice"){const a=Math.atan2(p.aimY,p.aimX);PB.push({k:w,x:m.x,y:m.y,vx:Math.cos(a)*W.spd,vy:Math.sin(a)*W.spd,dmg:W.dmg*dm,r:3,life:1.1,t:0,pc:1,chill:1});SFX.shoot("pea")}
 else if(w==="flame"){const a=Math.atan2(p.aimY,p.aimX)+rnd(-.18,.18);PB.push({k:w,x:m.x,y:m.y,vx:Math.cos(a)*W.spd*rnd(.85,1.1),vy:Math.sin(a)*W.spd*rnd(.85,1.1)-10,dmg:W.dmg*dm,r:4,life:W.life,t:0});if(Math.random()<.4)SFX.shoot("spread")}
 else if(w==="bottle"){PB.push({k:w,x:m.x,y:m.y,vx:p.aimX*W.spd,vy:p.aimY*W.spd,dmg:W.dmg*dm,r:5,life:1.5,t:0,pierce:1,hitCD:{},ret:1,ox:p.aimX,oy:p.aimY});SFX.shoot("bottle")}
 rect(m.x-2,m.y-2,4,4,"#fff")}
function fireEX(){const p=P,w=p.wep[p.wi],m=muzzle(),dm=DMG();p.exT=.35;SFX.ex();shake(3);hitstop(.05);p.vx-=p.aimX*60;ring(m.x,m.y,14,"#ffe27a",.25,2);
 if(w==="pea")PB.push({k:"exPea",x:m.x,y:m.y,vx:p.aimX*380,vy:p.aimY*380,dmg:30*dm,r:9,life:1.5,t:0,pierce:1,hitCD:{},ex:1});
 else if(w==="spread")for(let i=0;i<8;i++){const a=i/8*6.283;PB.push({k:"exSp",x:p.x,y:p.y-12,vx:Math.cos(a)*300,vy:Math.sin(a)*300,dmg:6*dm,r:5,life:.5,t:0,ex:1})}
 else if(w==="homing")for(let i=0;i<4;i++)PB.push({k:"exHom",x:m.x,y:m.y,vx:p.aimX*120+rnd(-90,90),vy:-120-i*30,dmg:9*dm,r:5,life:2.4,t:0,home:2,ex:1});
 else if(w==="ice")for(let i=0;i<6;i++){const a=Math.atan2(p.aimY,p.aimX)+(i-2.5)*.14;PB.push({k:"exIce",x:m.x,y:m.y,vx:Math.cos(a)*400,vy:Math.sin(a)*400,dmg:7*dm,r:5,life:1.2,t:0,pierce:1,hitCD:{},ex:1,chill:1})}
 else if(w==="flame")PB.push({k:"exFl",x:m.x,y:m.y-10,vx:p.aimX*150,vy:p.aimY*150,dmg:4*dm,r:14,life:1.6,t:0,pierce:1,hitCD:{},ex:1});
 else PB.push({k:"exBot",x:m.x,y:m.y,vx:p.aimX*260,vy:p.aimY*260,dmg:12*dm,r:11,life:2,t:0,pierce:1,hitCD:{},ret:1,ox:p.aimX,oy:p.aimY,ex:1})}
function startSuper(){const p=P;if(R.sup==="freeze"){p.ex=0;p.freezeT=4.5;p.inv=Math.max(p.inv,.8);p.stats.sup++;SFX.superGo();flash(.5,"#dff3ff");pop(p.x,p.y-44,"冰冻时间！","#bfe4ff");vox("laugh2",.8,.8);return}if(R.sup==="andi"){p.ex=0;p.andiT=6;p.inv=Math.max(p.inv,.8);p.stats.sup++;SFX.superGo();vox("andi",1);flash(.4,"#fff5cc");pop(p.x,p.y-44,"安迪，来帮忙！","#ffe27a");return}p.ex=0;p.superT=1.6;p.inv=Math.max(p.inv,1.8);p.stats.sup++;p.vx=0;p.vy=0;SFX.superGo();vox(pick(["laugh1","laugh2","laugh3"]),1);flash(.5,"#fff5cc");shake(6);hitstop(.15);slowmo(.5,.25)}
function superUpdate(dt){const p=P;const k=1.6-p.superT;if(k>.25&&k<1.45){shake(2.5);if(B&&!B.dead){const bx=B.hurtBox();const beam={x:p.face>0?p.x:CAM.x,y:p.y-60,w:p.face>0?CAM.x+VW-p.x:p.x-CAM.x,h:70};if(B.targets)for(const o of B.targets())if(!o.dead&&overlap(beam,{x:o.x-o.r,y:o.y-o.r,w:o.r*2,h:o.r*2})){o.hp-=60*dt;o.hit=.05;if(o.hp<=0&&o.onKill)o.onKill()}if(overlap(beam,bx))damageBoss(150*dt/1.2*DMG(),bx.x+bx.w/2,p.y-25,true)}
  for(const b of EB)if(!b.dead&&Math.abs(b.y-(p.y-25))<38&&(p.face>0?b.x>p.x:b.x<p.x)){b.dead=true;burst(b.x,b.y,4,{cols:["#fff","#ffe27a"]})}}}

function playerHurt(fell){const p=P;if(p.inv>0&&!fell||p.dead)return;if(R.mods.smile&&!fell&&Math.random()<.25){p.inv=.8;pop(p.x,p.y-36,"哈！没打中","#ffe27a");vox("laugh2",.6,1.2);return}
 if(p.shield>0&&!fell){p.shield--;p.inv=1.2;hitstop(.1);SFX.crumble();ring(p.x,p.y-14,18,"#bfe4ff",.3,2);pop(p.x,p.y-38,"护盾碎了！","#bfe4ff");return}
 p.hp--;p.stats.hurt++;p.inv=1.6;p.hurtT=.35;p.vy=fell?p.vy:-180;p.vx=-p.face*80;hitstop(.18);shake(7);flash(.35,"#ff5a6e");SFX.hurt();burst(p.x,p.y-12,14,{cols:["#ffd23f","#fff","#ff6b8a"]});
 if(p.hp<=0){p.dead=true;p.hp=0;playerDie()}}

function bulletsUpdate(dt){
 for(let i=PB.length-1;i>=0;i--){const b=PB[i];b.t+=dt;
  if(b.home&&B&&!B.dead){let hb=B.hurtBox();if(hb.x<-500&&B.targets){let best=null,bd=1e9;for(const o of B.targets()){if(o.dead)continue;const d=Math.hypot(o.x-b.x,o.y-b.y);if(d<bd){bd=d;best=o}}hb=best?{x:best.x-2,y:best.y-2,w:4,h:6}:{x:b.x+b.vx,y:b.y+b.vy,w:1,h:1}}const tx=hb.x+hb.w/2,ty=hb.y+hb.h*.4,a=Math.atan2(ty-b.y,tx-b.x),sp=Math.hypot(b.vx,b.vy)+(b.home===2?260*dt:0),ca=Math.atan2(b.vy,b.vx);let da=a-ca;while(da>3.14)da-=6.283;while(da<-3.14)da+=6.283;const na=ca+clamp(da,-6*dt,6*dt);b.vx=Math.cos(na)*sp;b.vy=Math.sin(na)*sp}
  if(b.ret&&b.t>.42){const tx=P.x,ty=P.y-14,a=Math.atan2(ty-b.y,tx-b.x);b.vx+=Math.cos(a)*1100*dt;b.vy+=Math.sin(a)*1100*dt;const s=Math.hypot(b.vx,b.vy);if(s>420){b.vx*=420/s;b.vy*=420/s}if(b.t>.7&&dist(b.x,b.y,tx,ty)<12)b.life=0}
  b.x+=b.vx*dt;b.y+=b.vy*dt;
  let dead=b.t>=b.life||b.x<CAM.x-20||b.x>CAM.x+VW+20||b.y<-30||b.y>VH+20;
  if(!dead&&B&&!B.dead){const hb=B.hurtBox();if(b.x>hb.x&&b.x<hb.x+hb.w&&b.y>hb.y&&b.y<hb.y+hb.h){
   if(b.pierce){const id=B.id;if(!b.hitCD[id]||b.t-b.hitCD[id]>.12){b.hitCD[id]=b.t;damageBoss(b.dmg,b.x,b.y,b.ex)}}
   else{damageBoss(b.dmg,b.x,b.y,b.ex);if(b.chill&&B)B.chill=Math.min(1,(B.chill||0)+.03);if(b.pc>0){b.pc--;b.x+=b.vx*.06;b.y+=b.vy*.06}else dead=true;burst(b.x,b.y,3,{cols:["#fff","#fff4c2"],s0:30,s1:90,gr:0,l0:.1,l1:.2});if(b.ex){ring(b.x,b.y,14,"#ffe27a",.25,2)}}}
   // 打到能打的东西（海螺、触手等）
   else if(B.targets)for(const o of B.targets())if(!o.dead&&b.x>o.x-o.r&&b.x<o.x+o.r&&b.y>o.y-o.r&&b.y<o.y+o.r){o.hp-=b.dmg;o.hit=.06;if(!b.pierce)dead=true;if(o.hp<=0&&o.onKill)o.onKill();break}}
  if(dead)PB.splice(i,1)}
 const edt=dt*(P&&P.freezeT>0?.35:1);for(let i=EB.length-1;i>=0;i--){const b=EB[i];b.t=(b.t||0)+edt;if(b.upd)b.upd(b,edt);else{b.vy+=(b.gr||0)*edt;b.x+=b.vx*edt;b.y+=b.vy*edt}
  if(B&&B.wind&&b.windy)b.vx+=B.wind*dt*.6;
  if(!b.dead&&!P.dead&&!b.safe){const pb=pBox(P);const bb=b.box?b.box():{x:b.x-b.r*.75,y:b.y-b.r*.75,w:b.r*1.5,h:b.r*1.5};if(overlap(pb,bb)&&P.inv<=0&&P.superT<=0){if(b.frost)frostHit(b.frost);else playerHurt();if(!b.keep)b.dead=true}}
  if(b.dead||b.t>(b.life||8)||b.x<CAM.x-60||b.x>CAM.x+VW+60||b.y>VH+40||b.y<-120){if(b.dead&&b.onDie)b.onDie(b);EB.splice(i,1)}}}

function drawBullets(){
 for(const b of PB){const k=b.k;
  if(k==="pea"){const a=Math.atan2(b.vy,b.vx);for(let j=3;j>0;j--)circ(b.x-Math.cos(a)*j*3,b.y-Math.sin(a)*j*3,1.5-j*.3,"rgba(255,255,255,"+(.5-j*.12)+")");pball(b.x,b.y,2.5,"#fffbe8")}
  else if(k==="spread")pball(b.x,b.y,2,"#ffe27a");
  else if(k==="homing"){pball(b.x,b.y,3,"#a9e6ff");rect(b.x-1,b.y-1,2,2,"#fff")}
  else if(k==="bottle"||k==="exBot"){g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(b.t*18);const s=k==="exBot"?2:1;rect(-3*s-1,-6*s-1,6*s+2,12*s+2,"#160f1c");rect(-3*s,-6*s,6*s,12*s,"#f4f1e6");rect(-3*s,-6*s,6*s,3*s,"#ff8fc8");rect(-1*s,-8*s,2*s,2*s,"#f4c27a");g.restore()}
  else if(k==="exPea"){pball(b.x,b.y,9+Math.sin(b.t*30),"#fff6d0");circ(b.x,b.y,5,"#fff");for(let j=1;j<5;j++)circ(b.x-sgn(b.vx)*j*6,b.y,6-j,"rgba(255,240,190,.4)")}
  else if(k==="exSp")pball(b.x,b.y,4,"#ffd23f");
  else if(k==="ice"||k==="exIce"){g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(Math.atan2(b.vy,b.vx));const s=k==="exIce"?1.6:1;g.fillStyle="#1d1a22";g.beginPath();g.moveTo(7*s,0);g.lineTo(-6*s,-3*s);g.lineTo(-6*s,3*s);g.fill();g.fillStyle="#bfe4ff";g.beginPath();g.moveTo(6*s,0);g.lineTo(-5*s,-2*s);g.lineTo(-5*s,2*s);g.fill();g.restore()}
  else if(k==="flame"){const u=b.t/b.life;g.globalAlpha=1-u*.6;circ(b.x,b.y,3+u*5,u<.4?"#ffd07a":"#e8602a");g.globalAlpha=1}
  else if(k==="exFl"){for(let i=0;i<5;i++){const a=b.t*12+i*1.26;circ(b.x+Math.cos(a)*10,b.y+Math.sin(a)*14,5,i%2?"#e8602a":"#ffb04a")}circ(b.x,b.y,6,"#fff3c4")}
  else if(k==="exHom"){pball(b.x,b.y,4.5,"#7fd8ff");circ(b.x,b.y,2,"#fff")}}
 for(const b of EB){if(b.draw){b.draw(b);continue}const c=b.pink?"#ff8fc8":(b.c||"#e9f3ff");pball(b.x,b.y,b.r,c);if(b.pink){g.globalAlpha=.5+.5*Math.sin(G.t*20);circ(b.x,b.y,b.r*.45,"#fff");g.globalAlpha=1}}}

function drawPlayer(){const p=P;if(!p)return;
 for(const t of p.trail){g.globalAlpha=.35*(1-t.t/.18);spr(SP.hero_w,t.x,t.y,{flip:t.f<0,sx:1.1,sy:.9});g.globalAlpha=1}
 if(p.inv>0&&p.superT<=0&&!p.dead&&Math.floor(G.t*20)%2===0)return;
 let sx=p.sx,sy=p.sy,rot=0,yo=0;
 if(p.ground&&Math.abs(p.vx)>20){yo=-Math.abs(Math.sin(p.run*3.2))*2;rot=p.vx/PH.run*.12}
 else if(!p.ground){rot=clamp(p.vx/PH.run*.15,-.2,.2);if(p.parried)rot=G.t*25}
 
 if(p.duck&&p.ground){sx*=1.25;sy*=.62}
 if(p.dashT>0){sx*=1.3;sy*=.8;rot=p.face*.2}
 if(p.ground&&Math.abs(p.vx)<10&&!p.duck){sy*=1+Math.sin(G.t*5)*.03;sx*=1-Math.sin(G.t*5)*.03}  // 待机呼吸
 if(p.superT>0){sx*=1+Math.sin(G.t*40)*.06;sy*=1+Math.cos(G.t*40)*.06}
 const im=p.hurtT>0?SP.hero_r:SP.hero;
 // 影子
 if(p.ground)g.globalAlpha=.35,rect(p.x-8,p.y,16,2,"#000"),g.globalAlpha=1;
 spr(im,p.x,p.y+yo,{flip:p.face<0,sx,sy,rot});
 if(p.parryT>0&&p.parryOK&&!p.ground){g.globalAlpha=.6;ring(0,0,0);g.strokeStyle="#ff8fc8";g.lineWidth=1;g.beginPath();g.arc(Math.round(p.x),Math.round(p.y-14),15,0,7);g.stroke();g.globalAlpha=1}
 // 安迪
 if(p.andiT>0&&SP.npc_andi){const k=Math.min(1,p.andiT,6-p.andiT);g.globalAlpha=Math.min(1,k*3);spr(SP.npc_andi,p.x-p.face*16,p.y-30+Math.sin(G.t*6)*3,{sx:.62,sy:.62,flip:p.face<0});g.globalAlpha=1;if(Math.random()<.3)burst(p.x-p.face*16,p.y-40,1,{cols:["#fff3c4","#fff"],s0:10,s1:40,gr:0})}
 if(p.frozen>0){rect(p.x-13,p.y-34,26,34,"#1d1a22");g.globalAlpha=.75;rect(p.x-12,p.y-33,24,32,"#bfe4ff");g.globalAlpha=1;rect(p.x-10,p.y-31,4,26,"#ffffff");rect(p.x+4,p.y-30,2,10,"#ffffff")}
 // 枪口火光
 if(IN.shoot&&p.shootT>WEAP[p.wep[p.wi]].rate*.5&&p.dashT<=0&&G.mode==="fight"){const m=muzzle();circ(m.x,m.y,3,"#fff");circ(m.x+p.aimX*2,m.y+p.aimY*2,2,"#ffe9a8")}
 // 超必杀光柱
 if(p.superT>0){const k=1.6-p.superT;if(k>.25&&k<1.45){const y=p.y-25,h=26+Math.sin(G.t*60)*4,x0=p.face>0?p.x+8:CAM.x,w=p.face>0?CAM.x+VW-p.x:p.x-8-CAM.x;rect(x0,y-h/2-3,w,h+6,"#ffb84d");rect(x0,y-h/2,w,h,"#fff3c4");rect(x0,y-h/4,w,h/2,"#fff");for(let i=0;i<10;i++)rect(x0+rnd(0,w),y+rnd(-h,h),ri(3,8),2,"#fff")}
  else if(k<=.25){circ(p.x+p.face*10,p.y-25,4+k*40,"rgba(255,243,196,.8)")}}}

/* ---------- 冻结槽（第二章）：寒气打中不掉血，攒满整个人冻住 1.4 秒，狂按跳能挣脱；冻住的时候被打会掉血 ---------- */
function frostHit(v){const p=P;if(p.frozen>0)return;p.frost=Math.min(100,(p.frost||0)+v*(R.mods.scarf?.5:1));p.inv=Math.max(p.inv,.25);SFX.sugar();burst(p.x,p.y-14,6,{cols:["#bfe4ff","#fff"],s0:30,s1:90,gr:0});
 if(p.frost>=100){p.frost=0;p.frozen=1.4;p.inv=0;SFX.crumble();shake(4);pop(p.x,p.y-40,"冻住了！狂按跳！","#bfe4ff")}}
function frostUpdate(dt){const p=P;if(!p)return;if(p.frozen>0){p.frozen-=dt;p.vx=0;if(p.ground)p.vy=0;if(PR.jump){p.frozen-=.18;SFX.hit();burst(p.x+rnd(-8,8),p.y-rnd(4,26),2,{cols:["#bfe4ff","#fff"],s0:30,s1:80})}if(p.frozen<=0){p.frozen=0;p.inv=Math.max(p.inv,.8);SFX.crumble();burst(p.x,p.y-14,14,{cols:["#bfe4ff","#fff"],s0:50,s1:150})}}
 else p.frost=Math.max(0,(p.frost||0)-dt*12)}
