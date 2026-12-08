/* ============ 第二章 Boss：冰龙奶蛙（冰宫） + 隐藏 Boss：黑龙奶蛙（火山熔炉） ============
   冰龙——核心难点：冻结槽。蓝色寒气打中你不掉血，但会攒冻结，攒满被冻住 1.4 秒（狂按跳挣脱），冻住时被打会掉血
     一阶段：寒气吐息（从低往高扫）、冰晶扇射（粉的能弹反）、地面冰柱（先冒白气）
     二阶段：飞上天，地面结冰（开始打滑）；寒气球（炸成一圈寒气）；俯冲（先亮高度线）
     三阶段：绝对零度——蓄力 2 秒后全屏冻结，只有躲在冰柱后面才没事；冰锥雨更密
   黑龙——核心难点：冰火切换。冰态：地面打滑 + 寒气；火态：岩浆从两边漫进来 + 火球。每次变身前身上闪光
     一阶段 8 秒一换；二阶段飞起来，5 秒一换，招式更密；三阶段 3.5 秒一换，冰火一起来 */
const DG={pillars:[],zero:null,iceF:0,edge:0,elem:"ice",swT:0};
function dragReset(){SOL=[{x:0,y:FLOOR,w:VW,oneway:false,palace:1}];DG.pillars=[];DG.zero=null;DG.iceF=0;DG.edge=0;DG.elem="ice";DG.swT=0;LV.gey=[];LV.lvl=VH+60;LV.tlvl=VH+60}
function newBoss6(mod){const max=Math.round(1800*(mod==="rage"?1.12:1));
 return{id:"icedrag",n:"冰龙奶蛙",max,hp:max,phase:1,x:400,y:FLOOR,baseY:FLOOR,state:"intro",t:0,cd:1.4,hit:0,sx:1,sy:1,lean:0,wind:0,mod,spd:mod==="rage"?1.2:1,dead:false,koT:0,bob:0,lastAtk:"",
  hurtBox(){return{x:this.x-40,y:this.y-130,w:80,h:120}},parryables(){return[]},targets(){return EB.filter(e=>e.tgt&&!e.dead)}}}
function newBoss8(mod){const max=Math.round(2100*(mod==="rage"?1.12:1));
 return{id:"forge",n:"黑龙奶蛙",max,hp:max,phase:1,x:390,y:FLOOR,baseY:FLOOR,state:"intro",t:0,cd:1.4,hit:0,sx:1,sy:1,lean:0,wind:0,mod,spd:mod==="rage"?1.2:1,dead:false,koT:0,bob:0,lastAtk:"",
  hurtBox(){return{x:this.x-50,y:this.y-140,w:100,h:128}},parryables(){return[]},targets(){return EB.filter(e=>e.tgt&&!e.dead)}}}
/* ---------- 子弹 ---------- */
function frostPuff(x,y,vx,vy){EB.push({x,y,vx,vy,r:6,frost:34,life:2.2,keep:0,draw(b){g.globalAlpha=.85-b.t*.3;circ(b.x,b.y,b.r+2,"#7fc6ef");circ(b.x,b.y,b.r,"#dff3ff");g.globalAlpha=1;rect(b.x-1,b.y-2,2,2,"#fff")}})}
function frostBreath(fromHigh){SFX.wave();EB.push({x:B.x-46,y:B.y-100,r:0,keep:1,life:1.6,
 upd(b,dt){b.x=B.x-46;b.y=B.y-100;if(b.t>.4&&Math.random()<.85){const k=(b.t-.4)/1.1,ang=Math.PI+(fromHigh?(-.55+k*.75):(.35-k*.75));frostPuff(b.x,b.y,Math.cos(ang)*240,Math.sin(ang)*240)}},
 box(){return{x:-99,y:-99,w:0,h:0}},draw(b){if(b.t<.4){g.globalAlpha=.4+.4*Math.sin(b.t*40);circ(b.x,b.y,6+b.t*12,"#bfe4ff");g.globalAlpha=1}}})}
function shardFan(n,pinkI){for(let i=0;i<n;i++){const a=Math.atan2(P.y-14-(B.y-90),P.x-(B.x-40))+(i-(n-1)/2)*.2;EB.push({x:B.x-40,y:B.y-90,vx:Math.cos(a)*210*B.spd,vy:Math.sin(a)*210*B.spd,r:4,pink:i===pinkI,life:3,
 draw(b){g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(Math.atan2(b.vy,b.vx));g.fillStyle="#1d1a22";g.beginPath();g.moveTo(8,0);g.lineTo(-6,-4);g.lineTo(-6,4);g.fill();g.fillStyle=b.pink?"#ff8fc8":"#cfe6f2";g.beginPath();g.moveTo(7,0);g.lineTo(-5,-3);g.lineTo(-5,3);g.fill();g.restore()}})}}
function icePillar(x,delay,stay){DG.pillars.push({x,t:-delay,h:0,max:64,stay:stay||2.4})}
function frostOrb(){const tx=clamp(P.x,20,460);EB.push({x:B.x-30,y:B.y-80,vx:(tx-B.x+30)/1.1,vy:-160,gr:300,r:8,life:3,
 upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.t>1.1||b.y>FLOOR-8){b.dead=true;b.boom=1}},
 onDie(b){if(!b.boom)return;SFX.crumble();ring(b.x,b.y,24,"#bfe4ff",.3,2);for(let i=0;i<8;i++){const a=i/8*6.283;frostPuff(b.x,b.y,Math.cos(a)*120,Math.sin(a)*120)}},
 draw(b){circ(b.x,b.y,b.r+1,"#1d1a22");circ(b.x,b.y,b.r,"#7fc6ef");circ(b.x-2,b.y-2,4,"#ffffff")}})}
function fireball(x,y,tx,pink){const T=1/B.spd,vx=(tx-x)/T,gr=520,vy=(FLOOR-6-y-.5*gr*T*T)/T;EB.push({x,y,vx,vy,gr,r:7,pink,life:4,
 upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>FLOOR-6&&b.vy>0){b.dead=true;b.boom=1}if(Math.random()<.5)burst(b.x,b.y,1,{cols:["#ffb04a","#e8602a"],s0:5,s1:20,gr:-40})},
 onDie(b){if(!b.boom)return;SFX.boom();burst(b.x,FLOOR,12,{cols:["#ffd07a","#e8602a"],ang:-1.57,spread:1.2,s0:60,s1:170});for(const s of[-1,1])EB.push({x:b.x,y:FLOOR-6,vx:s*rnd(90,130),vy:-rnd(200,240),gr:600,r:3,life:2,draw(q){circ(q.x,q.y,3,"#1d1a22");circ(q.x,q.y,2,"#ffb04a")}})},
 draw(b){circ(b.x,b.y,b.r+1,"#1d1a22");circ(b.x,b.y,b.r,b.pink?"#ff8fc8":"#e8602a");circ(b.x-1,b.y-1,b.r-3,b.pink?"#ffd1ea":"#ffd07a")}})}
function fireBreath(){SFX.boom();EB.push({x:B.x-50,y:B.y-100,r:0,keep:1,life:1.5,
 upd(b,dt){b.x=B.x-50;b.y=B.y-100;if(b.t>.45&&Math.random()<.8){const a=Math.atan2(P.y-14-b.y,P.x-b.x)+rnd(-.12,.12);EB.push({x:b.x,y:b.y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,r:5,life:1.6,draw(q){g.globalAlpha=1-q.t*.6;circ(q.x,q.y,q.r+1,"#e8602a");circ(q.x,q.y,q.r-1,"#ffd07a");g.globalAlpha=1}})}},
 box(){return{x:-99,y:-99,w:0,h:0}},draw(b){if(b.t<.45){g.globalAlpha=.4+.4*Math.sin(b.t*40);circ(b.x,b.y,6+b.t*12,"#ffb04a");g.globalAlpha=1}}})}
/* ---------- 冰龙出招 ---------- */
const ATK6={
 breath(a){a.d=2;if(!a.s){a.s=1;frostBreath(Math.random()<.5)}},
 fan(a){a.d=1.5;if(a.t<.35){B.lean=-.1;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;shardFan(B.mod==="rage"?6:5,ri(0,4));SFX.throwS()}},
 pillar(a){a.d=2.2;if(!a.s){a.s=1;SFX.tele();const xs=[clamp(P.x,20,360)];while(xs.length<3){const x=rnd(20,360);if(xs.every(o=>Math.abs(o-x)>50))xs.push(x)}xs.forEach((x,i)=>icePillar(x,i*.25))}},
 orb(a){a.d=1.6;if(a.s<2&&a.t>.3+a.s*.5){frostOrb();a.s++;SFX.throwS()}},
 dive(a,dt){a.d=2.3;if(!a.s){a.s=1;a.y=clamp(P.y-20,FLOOR-70,FLOOR-20);a.dir=B.x>240?-1:1;SFX.tele()}if(a.t<.8)a.warn=1;else if(a.t<1.8){a.warn=0;if(!a.go){a.go=1;SFX.dash()}B.x+=a.dir*380*B.spd*dt;B.y=lerp(B.y,a.y+70,.2);if(Math.random()<.6)frostPuff(B.x,B.y-60,-a.dir*30,rnd(-20,20))}else{B.x=clamp(B.x,60,420)}},
 ice(a){a.d=1.6;if(!a.s){a.s=1;SFX.tele();for(let i=0;i<6;i++)icicle(rnd(12,460),.45+i*.1,i===2)}},
 zero(a){a.d=3.4;if(!a.s){a.s=1;DG.zero={t:0};const xs=[90,250];xs.forEach(x=>icePillar(x,0,3.2));SFX.roar();pop(VW/2,60,"绝对零度！躲到冰柱后面！","#bfe4ff")}
  DG.zero.t=a.t;if(a.t>2&&!a.boom){a.boom=1;flash(.8,"#e8f6ff");shake(8);SFX.crumble();const safe=DG.pillars.some(p=>p.h>30&&p.x>P.x&&p.x-P.x<70);if(!safe&&P.inv<=0&&P.superT<=0){P.frost=0;frostHit(100)}else pop(P.x,P.y-40,"躲过了！","#fff")}if(a.t>2.6)DG.zero=null}};
/* ---------- 黑龙出招（按当前元素挑） ---------- */
const ATK8={
 breath(a){a.d=2;if(!a.s){a.s=1;DG.elem==="ice"?frostBreath(Math.random()<.5):fireBreath()}},
 lob(a){a.d=1.8;if(a.s<3&&a.t>.35+a.s*.3){if(DG.elem==="ice")frostOrb();else fireball(B.x-50,B.y-110,clamp(P.x+(a.s-1)*40,12,380),a.s===1);a.s++;SFX.throwS()}},
 fan(a){a.d=1.4;if(!a.s&&a.t>.3){a.s=1;shardFan(6,ri(0,5))}},
 rain(a){a.d=1.8;if(!a.s){a.s=1;SFX.tele();for(let i=0;i<7;i++){const x=rnd(12,460);if(DG.elem==="ice")icicle(x,.4+i*.09,i===3);else geyser(x,i*.12)}}},
 dive:ATK6.dive};
function dragUpdate(dt){const b=B;b.t+=dt;b.hit=Math.max(0,b.hit-dt);b.hitCD=Math.max(0,(b.hitCD||0)-dt);b.sx=lerp(b.sx,1,Math.min(1,dt*8));b.sy=lerp(b.sy,1,Math.min(1,dt*8));b.lean=lerp(b.lean,0,Math.min(1,dt*6));b.bob+=dt;const forge=b.id==="forge";
 // 冰柱：冒白气 .6 秒 → 升起（碰到受伤）→ 停一会儿 → 缩回；升起后能站上去
 for(const p of DG.pillars){p.t+=dt;if(p.t<0)continue;if(p.t<.6){if(Math.random()<.5)burst(p.x+rnd(-8,8),FLOOR,1,{cols:["#fff"],ang:-1.57,spread:.5,s0:20,s1:60})}else if(p.t<.75){if(!p.up){p.up=1;SFX.crumble()}p.h=p.max*(p.t-.6)/.15;if(overlap(pBox(P),{x:p.x-10,y:FLOOR-p.h,w:20,h:p.h})&&P.inv<=0&&P.superT<=0)playerHurt()}else if(p.t<.75+p.stay)p.h=p.max;else p.h=Math.max(0,p.max*(1-(p.t-.75-p.stay)/.3))}
 DG.pillars=DG.pillars.filter(p=>p.t<1.1+p.stay);SOL=SOL.filter(s=>!s.pil);for(const p of DG.pillars)if(p.h>8)SOL.push({x:p.x-10,y:FLOOR-p.h,w:20,pil:1,oneway:true,grip:1});
 // 黑龙：岩浆喷泉也要更新
 if(forge){for(const q of LV.gey){q.t+=dt;if(q.t>=.8&&q.t<1.6){if(!q.f){q.f=1;SFX.boom()}if(overlap(pBox(P),{x:q.x-9,y:0,w:18,h:FLOOR})&&P.inv<=0&&P.superT<=0)playerHurt()}}LV.gey=LV.gey.filter(q=>q.t<1.7)}
 // 黑龙：火态时岩浆从两边漫进来
 if(forge){DG.edge=lerp(DG.edge,DG.elem==="fire"&&b.state==="fight"?(b.phase===3?110:80):0,dt*.8);if(DG.edge>8&&(P.x<DG.edge||P.x>VW-DG.edge)&&P.ground&&P.inv<=0&&P.superT<=0){playerHurt();P.vy=-PH.jump;P.vx=P.x<VW/2?120:-120}}
 if(b.state==="ko"){b.koT+=dt;if(Math.random()<dt*14){const hb=b.hurtBox();const x=rnd(hb.x,hb.x+hb.w),y=rnd(hb.y,hb.y+hb.h);burst(x,y,8,{cols:forge?["#fff","#8a6ad8","#e8602a"]:["#fff","#bfe4ff"],s0:40,s1:160});ring(x,y,ri(8,18),"#fff",.3,2);if(Math.random()<.5)SFX.boom()}b.y+=dt*(b.koT>1.2?40:4);DG.edge=0;return}
 if(b.state==="intro")return;
 if(b.state==="trans"){shake(2);if(b.t>.4&&!b.tr){b.tr=1;SFX.roar();if(!forge&&b.phase===2){DG.iceF=1;pop(VW/2,60,"地面冻住了！小心打滑！","#bfe4ff")}}b.y=lerp(b.y,b.phase>=2?FLOOR-70:FLOOR,Math.min(1,dt*1.5));if(b.t>2.2){b.state="fight";b.cd=.7}return}
 if(b.phase>=2&&!(b.atk&&b.atk.k==="dive")){b.y=lerp(b.y,FLOOR-70+Math.sin(b.t*1.6)*10,Math.min(1,dt*2));b.x=lerp(b.x,320+Math.sin(b.t*.5)*110,Math.min(1,dt*.8))}
 // 黑龙变身
 if(forge){DG.swT+=dt;const per=b.phase===1?8:b.phase===2?5:3.5;if(DG.swT>per-.8&&!DG.warn){DG.warn=1;SFX.tele()}if(DG.swT>per){DG.swT=0;DG.warn=0;DG.elem=DG.elem==="ice"?"fire":"ice";flash(.3,DG.elem==="ice"?"#dff3ff":"#ffb04a");SFX.roar();pop(VW/2,60,DG.elem==="ice"?"变成冰龙了！地面打滑！":"变成火龙了！岩浆漫进来了！",DG.elem==="ice"?"#bfe4ff":"#ffb04a")}DG.iceF=DG.elem==="ice"?1:0}
 if(b.atk){b.atk.t+=dt;b.atk.f(b.atk,dt);if(b.atk.t>=b.atk.d){b.atk=null;b.cd=rnd(.45,.85)/b.spd}return}
 b.cd-=dt;if(b.cd>0)return;let pool;
 if(forge)pool=b.phase===1?["breath","lob","fan","rain"]:b.phase===2?["breath","lob","rain","dive","fan"]:["lob","rain","dive","breath"];
 else pool=b.phase===1?["breath","fan","pillar"]:b.phase===2?["orb","dive","fan","breath"]:["zero","ice","orb","fan"];
 let k=pick(pool.filter(x=>x!==b.lastAtk));if(!forge&&b.phase===3&&b.t-(b.zT||0)>10){k="zero";b.zT=b.t}else if(k==="zero")k="ice";
 b.lastAtk=k;b.atk={k,t:0,d:1,f:(forge?ATK8:ATK6)[k],s:0}}
/* ---------- 画面 ---------- */
function dragBack(){const px=P?(P.x-240)*.03:0;const forge=B&&B.id==="forge";g.drawImage(forge?SP.bg_forge:SP.bg_icepal,Math.round(-8-px),0,VW+16,VH);
 if(forge){g.globalAlpha=.12;rect(0,0,VW,VH,DG.elem==="ice"?"#7fc6ef":"#ff6a2a");g.globalAlpha=1;
  // 飘雪 + 火星：冰火同时在场
  for(let i=0;i<34;i++){const x=((i*53+G.t*(DG.elem==="ice"?22:8)-px*3)%VW+VW)%VW,y=(i*41+G.t*26)%VH;rect(x,y,1,1,"#eef6ff")}
  for(let i=0;i<16;i++){const x=((i*71+Math.sin(G.t+i)*10)%VW+VW)%VW,y=VH-((G.t*(DG.elem==="fire"?46:22)+i*29)%VH);g.globalAlpha=.8;rect(x,y,1,2,i%3?"#ff8a3a":"#ffd07a");g.globalAlpha=1}}
 if(DG.zero){const k=clamp(DG.zero.t/2,0,1);g.globalAlpha=k*.35;rect(0,0,VW,VH,"#dff3ff");g.globalAlpha=1}}
function dragGround(){const forge=B&&B.id==="forge";rect(0,FLOOR,VW,VH-FLOOR,"#1d1a22");
 if(DG.iceF){rect(0,FLOOR+1,VW,VH-FLOOR,"#9fc6dc");rect(0,FLOOR,VW,2,"#eaf6fc");g.globalAlpha=.3;for(let i=0;i<5;i++){const x=((i*110+G.t*12)%(VW+60))-30;g.fillStyle="#fff";g.beginPath();g.moveTo(x,FLOOR+2);g.lineTo(x+16,FLOOR+2);g.lineTo(x+8,VH);g.lineTo(x-8,VH);g.fill()}g.globalAlpha=1}
 else{rect(0,FLOOR+1,VW,VH-FLOOR,forge?"#3a3034":"#6b8aa0");for(let x=0;x<VW;x+=20)rect(x,FLOOR+1,19,VH,x%40?(forge?"#3a3034":"#6b8aa0"):(forge?"#342a2e":"#5f7e94"));rect(0,FLOOR,VW,2,forge?"#5a4a48":"#a9c6d8")}
 if(DG.edge>2){for(const side of[0,1]){const w=DG.edge,x0=side?VW-w:0;rect(x0,FLOOR-4,w,VH-FLOOR+4,"#e8602a");for(let x=0;x<w;x+=2){const y=FLOOR-4+Math.sin((x0+x)*.2+G.t*5)*2;rect(x0+x,y,2,3,"#ffb04a")}}}
 for(const p of DG.pillars){if(p.t<0)continue;if(p.t<.6){circ(p.x,FLOOR-1,3,"#fff");continue}if(p.h<=0)continue;const y=FLOOR-p.h;rect(p.x-11,y-1,22,p.h+1,"#1d1a22");rect(p.x-10,y,20,p.h,"#bfe4ff");rect(p.x-10,y,6,p.h,"#ffffff");rect(p.x+5,y+4,3,p.h-4,"#7fc6ef");g.fillStyle="#1d1a22";g.beginPath();g.moveTo(p.x-11,y);g.lineTo(p.x,y-12);g.lineTo(p.x+11,y);g.fill();g.fillStyle="#dff3ff";g.beginPath();g.moveTo(p.x-9,y);g.lineTo(p.x,y-10);g.lineTo(p.x+9,y);g.fill()}
 if(forge)for(const q of LV.gey){if(q.t<0)continue;if(q.t<.8){circ(q.x,FLOOR-1,3+Math.sin(q.t*30),"#ffb04a")}else if(q.t<1.6){const h=FLOOR*Math.min(1,(q.t-.8)/.12);rect(q.x-9,FLOOR-h,18,h,"#1d1a22");rect(q.x-8,FLOOR-h,16,h,"#e8602a");rect(q.x-4,FLOOR-h,6,h,"#ffb04a")}}}
function dragFront(){if(DG.zero&&DG.zero.t<2){const k=DG.zero.t/2;g.globalAlpha=.5*k;for(let i=0;i<40;i++){const a=i/40*6.283+G.t;rect(B.x-40+Math.cos(a)*(120*(1-k)+10),B.y-90+Math.sin(a)*(80*(1-k)+10),2,2,"#ffffff")}g.globalAlpha=1}}
function dragBossDraw(){const b=B,forge=b.id==="forge",base=forge?SP.boss8:SP.boss6;let im=base;if(b.state==="trans"&&Math.floor(G.t*20)%2)im=SP[(forge?"boss8":"boss6")+"_r"];if(b.dead&&Math.floor(G.t*16)%2)im=SP[(forge?"boss8":"boss6")+"_w"];
 const br=Math.sin(b.bob*2.2)*.025,o={sx:b.sx*(1-br),sy:b.sy*(1+br),rot:b.lean,flip:b.atk&&b.atk.k==="dive"&&b.atk.dir>0,alpha:b.dead?clamp(1-(b.koT-1.4),0,1):1};
 if(b.phase>=2&&!forge){g.globalAlpha=.6;for(let i=0;i<5;i++)circ(b.x-30+i*15,b.y+2+Math.sin(G.t*3+i)*2,10,"#dff3ff");g.globalAlpha=1}
 spr(im,b.x,b.y,o);
 if(forge&&!b.dead){g.globalAlpha=.32+(DG.warn?.3*Math.sin(G.t*30):0);spr(SP[(DG.elem==="ice")?"boss8_w":"boss8_r"],b.x,b.y,Object.assign({},o,{alpha:undefined}));g.globalAlpha=1}
 if(b.hit>0&&!b.dead)spr(SP[(forge?"boss8":"boss6")+"_w"],b.x,b.y,Object.assign({},o,{alpha:.45}));
 if(b.atk&&b.atk.k==="dive"&&b.atk.warn){g.globalAlpha=.5;rect(0,b.atk.y,VW,2,"#e5191c");g.globalAlpha=1}}
