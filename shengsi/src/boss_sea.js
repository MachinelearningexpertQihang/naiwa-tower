/* ============ Boss：深海守卫（沉钟岛） ============
   船长扔三角帽当回旋镖（摘帽后是光头），炮弹代替原来的海螺
   一阶段（100%–66%）：站在海里。海螺炸弹（落地炸开）、船舵盾回旋（去程贴地要跳、回程齐头要蹲）、泡泡（粉的能弹反）
   二阶段（66%–30%）：海水上涨、守卫沉到腰。触手从码头木板缝里顶上来、跳鱼（粉的能弹反）、墨汁三连
   三阶段（30%–0）：码头被掀翻，只剩三块漂浮木板。龙卷风刮风、落雷（先亮预警线）、盾牌绕场飞、巨浪横扫（要站到高木板上或跳过去） */
const FLOOR=236;
let SOL=[];let B=null;
const SEA={lvl:262,tlvl:262,t:0,dark:0,bolt:0,boltX:0,boltT:0};
function stageReset(){SOL=[{x:0,y:FLOOR,w:330,oneway:false,dock:1}];SEA.lvl=SEA.tlvl=262;SEA.dark=0;SEA.bolt=0}
function newBoss(mod){const max=Math.round(1450*(mod==="rage"?1.12:1)*(R.fight>1?1+(R.fight-1)*.12:1));
 return{id:"sea",n:"深海守卫",max,hp:max,phase:1,x:396,y:262,baseY:262,state:"intro",t:0,cd:1.6,hit:0,shield:true,sh:null,lastAtk:"",tent:[],fish:[],sx:1,sy:1,lean:0,wind:0,mod,spd:mod==="rage"?1.2:1,dead:false,koT:0,talk:0,bob:0,
  hurtBox(){if(this.phase===3)return{x:this.x-62,y:70,w:140,h:190};if(this.phase===2)return{x:this.x-48,y:84,w:100,h:170};return{x:this.x-40,y:112,w:78,h:130}},
  parryables(){return[]},targets(){return[]}}}

function damageBoss(d,x,y,ex){if(!B||B.dead||B.state==="trans"||B.state==="intro")return;B.hp-=d;if(!(B.hitCD>0)){B.hit=.04;B.hitCD=.11}P.stats.dmg+=d;if(!ex)addEX(d*.42);if(Math.random()<.35)SFX.hit();if(ex){SFX.bigHit();shake(3)}
 if(Math.random()<.3)burst(x,y,2,{cols:["#b7f0dc","#fff"],s0:30,s1:80,gr:200,l0:.15,l1:.3});
 const f=B.hp/B.max;
 if(B.phase===1&&f<=.66)phaseTo(2);else if(B.phase===2&&f<=.30)phaseTo(3);
 if(B.hp<=0){B.hp=0;bossKO()}}
function phaseTo(n){B.phase=n;B.state="trans";B.t=0;B.sh=null;B.shield=true;EB.length=0;SFX.roar();shake(10);flash(.4,"#cfe8ff");slowmo(.35,.4);MUS.set("fight",n)}
function bossKO(){B.dead=true;B.state="ko";B.t=0;EB.length=0;G.mode="ko";hitstop(.35);slowmo(.3,1.2);flash(.8);SFX.ko();shake(12)}

/* ---------- 敌方子弹工厂 ---------- */
function conch(x,y,tx,pink){const T=1.0/B.spd,vx=(tx-x)/T,gr=520,vy=(FLOOR-6-y-.5*gr*T*T)/T;
 EB.push({x,y,vx,vy,gr,r:6,pink,windy:1,kind:"conch",rot:0,
  upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=dt*9;if(b.y>=FLOOR-6&&b.vy>0&&b.x<335){b.dead=true;b.boom=1}},
  onDie(b){if(!b.boom)return;SFX.splash();splash(b.x,FLOOR,10);for(const s of[-1,1])EB.push({x:b.x,y:FLOOR-6,vx:s*rnd(70,110),vy:-rnd(200,250),gr:600,r:3,c:"#bfe9ff",life:2})},
  draw(b){bombDraw(b)}})}
function bubble(x,y,pink){const by=y;EB.push({x,y,vx:-rnd(62,82)*B.spd,vy:0,r:6,pink,life:7,ph:rnd(0,6),windy:1,
 upd(b,dt){b.t2=(b.t2||0)+dt;b.x+=b.vx*dt;b.y=by+Math.sin(b.t2*2.6+b.ph)*16+Math.min(40,b.t2*14)*(P.y-14>by?1:-1)},
 draw(b){bubbleDraw(b)}})}
function ink(x,y,a){EB.push({x,y,vx:Math.cos(a)*150*B.spd,vy:Math.sin(a)*150*B.spd,r:5,life:4,windy:1,draw(b){inkDraw(b)}})}
function fish(pink){const x=VW+10,y=VH;EB.push({x,y,vx:-rnd(150,200),vy:-rnd(330,370),gr:520,r:6,pink,life:4,keep:0,
 upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt},
 draw(b){fishDraw(b)}})}
function bolt(x){EB.push({x,y:0,r:0,life:.95,keep:1,t:0,
 upd(b,dt){if(b.t>.65&&!b.fired){b.fired=1;SFX.thunder();flash(.25,"#e8f0ff");shake(5);splash(b.x,FLOOR,8);SEA.bolt=.15;SEA.boltX=b.x}},
 box(){return this.t>.65&&this.t<.9?{x:this.x-7,y:0,w:14,h:VH}:{x:-99,y:-99,w:0,h:0}},
 draw(b){boltDraw(b)}})}
function wave(){SFX.wave();EB.push({x:VW+40,y:0,r:0,life:3.4,keep:1,h:0,
 upd(b,dt){if(b.t<.8){b.h=easeOut(b.t/.8)*58}else b.x-=330*B.spd*dt},
 box(){return this.t>.8?{x:this.x-30,y:VH-this.h-6,w:60,h:this.h+20}:{x:-99,y:-99,w:0,h:0}},
 draw(b){waveDraw(b)}})}
const HP=(dx,y)=>[B.x+dx,y];
function shieldThrow(mode){B.shield=false;SFX.throwS();const s={x:B.x-46,y:150,t:0,mode,rot:0,hp:999,
 box(){return{x:this.x-20,y:this.y-8,w:40,h:16}}};B.sh=s;
 EB.push({x:s.x,y:s.y,r:0,keep:1,life:9,s,
  upd(b,dt){const S=b.s;S.t+=dt;S.rot+=dt*14;
   if(S.mode==="ground"){// 去程贴地（跳过去），回程齐头（蹲下）
    if(!S.ph){S.vx=-280*B.spd;S.y=lerp(S.y,FLOOR-11,Math.min(1,dt*12));S.x+=S.vx*dt;if(S.x<14){S.ph=1;SFX.throwS()}}
    else if(S.ph===1){S.y=lerp(S.y,FLOOR-29,Math.min(1,dt*10));S.x+=290*B.spd*dt;if(S.x>B.x-30){S.ph=2}}
    else{S.x=lerp(S.x,B.x-4,Math.min(1,dt*9));S.y=lerp(S.y,118,Math.min(1,dt*9));if(dist(S.x,S.y,B.x-4,118)<7){b.dead=true}}}
   else{// 三阶段：绕场大椭圆
    const a=S.t*2.3*B.spd;S.x=240+Math.cos(a)*200;S.y=150+Math.sin(a*2)*55;if(S.t>2.75){S.x=lerp(S.x,B.x-20,.2);S.y=lerp(S.y,60,.2);if(S.t>3.1)b.dead=true}}
   b.x=S.x;b.y=S.y},
  onDie(){B.shield=true;B.sh=null},
  box(){return this.s.box()},
  draw(b){hatSpin(b.x,b.y,b.s.rot,b.s.ph===1?-1:1)}})}

/* 触手：从码头缝里顶上来（先冒泡、木板抖、红色预警） */
function tentacle(x){B.tent.push({x,t:0,up:0,hp:40,dead:false})}
function tentUpdate(dt){for(const T of B.tent){T.t+=dt;const tele=.75/B.spd;
 if(T.t<tele){if(Math.random()<.4)burst(T.x+rnd(-8,8),FLOOR,1,{ang:-1.57,spread:.3,s0:40,s1:90,cols:["#bfe9ff"],gr:-50,l0:.2,l1:.4})}
 else if(T.t<tele+.9){if(!T.hitS){T.hitS=1;SFX.splash();shake(4);burst(T.x,FLOOR,8,{cols:["#8a5a3a","#c49060"],ang:-1.57,spread:1,s0:80,s1:180})}T.up=Math.min(1,(T.t-tele)/.12)}
 else T.up=Math.max(0,1-(T.t-tele-.9)/.25);
 if(T.up>.4){const box={x:T.x-10,y:FLOOR-150*T.up,w:20,h:150*T.up};if(overlap(pBox(P),box)&&P.inv<=0&&P.superT<=0)playerHurt()}}
 B.tent=B.tent.filter(T=>T.t<1.9)}
/* ---------- 主循环 ---------- */
function bossUpdate(dt){const b=B;b.t+=dt;b.hit=Math.max(0,b.hit-dt);b.hitCD=Math.max(0,(b.hitCD||0)-dt);b.sx=lerp(b.sx,1,Math.min(1,dt*8));b.sy=lerp(b.sy,1,Math.min(1,dt*8));b.lean=lerp(b.lean,0,Math.min(1,dt*6));b.bob+=dt;
 SEA.t+=dt;SEA.lvl=lerp(SEA.lvl,SEA.tlvl,Math.min(1,dt*1.5));SEA.bolt=Math.max(0,SEA.bolt-dt);
 // 背景随机打闪
 if(Math.random()<dt*(b.phase===3?.35:.12)){SEA.boltT=.18;SEA.boltX=rnd(40,VW-40)}SEA.boltT=Math.max(0,SEA.boltT-dt);
 if(b.state==="ko"){b.koT+=dt;if(Math.random()<dt*14){const hb=b.hurtBox();const x=rnd(hb.x,hb.x+hb.w),y=rnd(hb.y,hb.y+hb.h);burst(x,y,8,{cols:["#fff","#ffe27a","#b7f0dc"],s0:40,s1:160});ring(x,y,ri(8,18),"#fff",.3,2);if(Math.random()<.5)SFX.boom()}b.y+=dt*(b.koT>1.2?40:4);return}
 if(b.state==="intro"){if(b.t>.2&&!b.roared){b.roared=1}return}
 if(b.state==="trans"){transUpdate(dt);return}
 if(b.phase===2)tentUpdate(dt);
 if(b.phase===3){b.wind=Math.sin(b.t*.55)*55+(b.mod==="wind"?30:0);b.y=b.baseY-78+Math.sin(b.t*1.3)*8;for(const s of SOL)if(s.float){s.ph+=dt;const ny=s.by+Math.sin(s.ph)*5;s.vy=(ny-s.y)/dt;s.y=ny;s.vx=Math.sin(s.ph*.6)*10;s.x+=s.vx*dt}}
 else if(b.mod==="wind")b.wind=Math.sin(b.t*.5)*40;
 // 出招
 if(b.atk){b.atk.t+=dt;b.atk.f(b.atk,dt);if(b.atk.t>=b.atk.d){b.atk=null;b.cd=rnd(.7,1.2)/b.spd}return}
 b.cd-=dt;if(b.cd>0)return;
 const pool=b.phase===1?["conch","shield","bubble"]:b.phase===2?["tent","tent2","fish","ink"]:["bolt","spin","bubble3","bolt2"];
 if(typeof dfI!=="undefined"&&(dfI()>=2||b.mad))pool.push("quad","rain8");let k=pick(pool.filter(x=>x!==b.lastAtk));if(b.phase===3&&b.t-(b.waveT||0)>9.5){k="wave";b.waveT=b.t}
 b.lastAtk=k;b.atk={k,t:0,d:1,f:ATK[k],s:0}}
const ATK={
 conch(a){a.d=1.5;if(a.t<.45){B.sx=1.08;B.sy=.92;B.lean=-.06;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;SFX.cannon();B.sx=.9;B.sy=1.12;const n=B.mod==="rage"?4:3,pk=ri(0,n-1);for(let i=0;i<n;i++)conch(...HP(-46,176),clamp(P.x+(i-(n-1)/2)*34,14,290),i===pk&&Math.random()<.7)}},
 shield(a){a.d=3.2/B.spd;if(a.t<.7){B.lean=-.1;if(!a.tl){a.tl=1;SFX.tele()}if(Math.floor(a.t*16)%2)B.glint=.05}else if(!a.s){a.s=1;shieldThrow("ground")}if(B.shield&&a.t>1.2)a.t=a.d},
 bubble(a){a.d=1.6;if(a.t<.4){B.sy=1.06;if(!a.tl){a.tl=1;SFX.tele()}}else if(a.s<3&&a.t>.4+a.s*.28){bubble(B.x-38,(B.phase===2?100:140)+a.s*7,a.s===1);a.s++;tone(600+a.s*100,{type:"sine",d:.08,v:.06})}},
 bubble3(a){a.d=1.6;if(a.t>.3&&a.s<3&&a.t>.3+a.s*.25){bubble(B.x-88,96+a.s*12,a.s===2);a.s++}},
 tent(a){a.d=1.9;if(!a.s){a.s=1;tentacle(clamp(P.x,20,285))}},
 tent2(a){a.d=2.2;if(!a.s){a.s=1;const gap=clamp(P.x+rnd(-40,40),40,260);for(let x=22;x<300;x+=56)if(Math.abs(x-gap)>36)tentacle(x)}},
 fish(a){a.d=1.9;if(a.t>a.s*.42&&a.s<4){fish(a.s===1||a.s===3&&Math.random()<.5);a.s++;SFX.splash();splash(VW-20,VH-6,6)}},
 ink(a){a.d=1.5;if(a.t<.45){B.sy=1.08;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;const x=B.x-46,y=222,ang=Math.atan2(P.y-14-y,P.x-x);for(const d of[-.22,0,.22])ink(x,y,ang+d);tone(160,{type:"sawtooth",to:80,d:.2,v:.12})}},
 bolt(a){a.d=1.3;if(!a.s){a.s=1;bolt(clamp(P.x,10,VW-90))}},
 bolt2(a){a.d=1.9;if(a.t>a.s*.45&&a.s<3){bolt(clamp(P.x+rnd(-30,30)+(a.s-1)*50,10,VW-90));a.s++}},
 spin(a){a.d=3.4;if(a.t<.5){B.lean=-.12;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;shieldThrow("spin")}},
 wave(a){a.d=3.6;if(!a.s){a.s=1;wave();pop(VW/2,60,"跳起来！","#bfe9ff")}}};

function transUpdate(dt){const b=B;
 if(b.phase===2){SEA.tlvl=248;b.y=lerp(b.y,b.baseY+44,Math.min(1,dt*1.6));shake(2);if(b.t>2.4){b.state="fight";b.cd=.8}}
 if(b.phase===3){shake(2.5);SEA.dark=Math.min(1,SEA.dark+dt*.6);
  if(b.t>.6&&!b.broke){b.broke=1;SFX.boom();burst(150,FLOOR,40,{cols:["#c9f6ff","#4a6a6a","#1fb8b0"],ang:-1.57,spread:1.4,s0:80,s1:260,z0:2,z1:4});
   SOL=[{x:20,y:212,w:74,by:212,ph:0,float:1},{x:122,y:184,w:72,by:184,ph:1.5,float:1},{x:222,y:212,w:72,by:212,ph:3,float:1}];
   // 主角放到最近的木板上
   const s=SOL.reduce((a,c)=>Math.abs(c.x+c.w/2-P.x)<Math.abs(a.x+a.w/2-P.x)?c:a);P.x=s.x+s.w/2;P.y=s.y;P.vy=0;P.inv=Math.max(P.inv,1)}
  b.y=lerp(b.y,b.baseY-78,Math.min(1,dt*1.4));SEA.tlvl=262;if(b.t>2.6){b.state="fight";b.cd=.9;b.waveT=b.t}}}

