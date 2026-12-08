/* ============ Boss：奶蛙船长（风暴海）——他不让奶蛙出海 ============
   船长扔三角帽当回旋镖（摘帽后是光头），炮弹代替原来的海螺
   一阶段（100%–66%）：站在海里。海螺炸弹（落地炸开）、船舵盾回旋（去程贴地要跳、回程齐头要蹲）、泡泡（粉的能弹反）
   二阶段（66%–30%）：海水上涨、守卫沉到腰。触手从码头木板缝里顶上来、跳鱼（粉的能弹反）、墨汁三连
   三阶段（30%–0）：码头被掀翻，只剩三块漂浮木板。龙卷风刮风、落雷（先亮预警线）、盾牌绕场飞、巨浪横扫（要站到高木板上或跳过去） */
const FLOOR=236;
let SOL=[];let B=null;
const SEA={lvl:262,tlvl:262,t:0,dark:0,bolt:0,boltX:0,boltT:0};
function stageReset(){SOL=[{x:0,y:FLOOR,w:300,oneway:false,dock:1}];SEA.lvl=SEA.tlvl=262;SEA.dark=0;SEA.bolt=0}
function newBoss(mod){const max=Math.round(1450*(mod==="rage"?1.12:1)*(R.fight>1?1+(R.fight-1)*.12:1));
 return{id:"sea",n:"奶蛙船长",max,hp:max,phase:1,x:396,y:262,baseY:262,state:"intro",t:0,cd:1.6,hit:0,shield:true,sh:null,lastAtk:"",tent:[],fish:[],sx:1,sy:1,lean:0,wind:0,mod,spd:mod==="rage"?1.2:1,dead:false,koT:0,talk:0,bob:0,
  hurtBox(){return this.phase===2?{x:this.x-36,y:this.y-118,w:72,h:78}:{x:this.x-38,y:this.y-140,w:76,h:118}},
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
  upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=dt*9;if(b.y>=FLOOR-6&&b.vy>0&&b.x<305){b.dead=true;b.boom=1}},
  onDie(b){if(!b.boom)return;SFX.splash();splash(b.x,FLOOR,10);for(const s of[-1,1])EB.push({x:b.x,y:FLOOR-6,vx:s*rnd(70,110),vy:-rnd(200,250),gr:600,r:3,c:"#bfe9ff",life:2})},
  draw(b){g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(b.rot);const c=b.pink?"#ff8fc8":"#3b3a48",d=b.pink?"#c2508c":"#24232e";
   circ(0,0,7,"#160f1c");circ(0,0,6,d);circ(-1,-1,5,c);rect(-3,-4,2,2,b.pink?"#ffd1ea":"#8d8ca0");rect(4,-7,2,3,"#160f1c");if(Math.floor(G.t*20)%2)rect(5,-9,2,2,"#ffcf5a");g.restore()}})}
function bubble(x,y,pink){const by=y;EB.push({x,y,vx:-rnd(62,82)*B.spd,vy:0,r:6,pink,life:7,ph:rnd(0,6),windy:1,
 upd(b,dt){b.t2=(b.t2||0)+dt;b.x+=b.vx*dt;b.y=by+Math.sin(b.t2*2.6+b.ph)*16+Math.min(40,b.t2*14)*(P.y-14>by?1:-1)},
 draw(b){const c=b.pink?"#ff8fc8":"#bfe9ff";circ(b.x,b.y,b.r+1,"#160f1c");circ(b.x,b.y,b.r,c);g.globalAlpha=.55;circ(b.x,b.y,b.r-2,b.pink?"#ffd1ea":"#e9f8ff");g.globalAlpha=1;rect(b.x-3,b.y-4,2,2,"#fff")}})}
function ink(x,y,a){EB.push({x,y,vx:Math.cos(a)*150*B.spd,vy:Math.sin(a)*150*B.spd,r:5,life:4,windy:1,draw(b){circ(b.x,b.y,b.r+1,"#160f1c");circ(b.x,b.y,b.r,"#5b3f8f");circ(b.x-1,b.y-1,2,"#9d7fd8")}})}
function fish(pink){const x=VW+10,y=VH;EB.push({x,y,vx:-rnd(150,200),vy:-rnd(330,370),gr:520,r:6,pink,life:4,keep:0,
 upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt},
 draw(b){g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(Math.atan2(b.vy,b.vx)+3.14);const c=b.pink?"#ff8fc8":"#7fb4d8";rect(-8,-4,14,8,"#160f1c");rect(-7,-3,12,6,c);rect(5,-5,5,10,"#160f1c");rect(6,-4,3,8,c);rect(-5,-2,2,2,"#160f1c");g.restore()}})}
function bolt(x){EB.push({x,y:0,r:0,life:.95,keep:1,t:0,
 upd(b,dt){if(b.t>.65&&!b.fired){b.fired=1;SFX.thunder();flash(.25,"#e8f0ff");shake(5);splash(b.x,FLOOR,8);SEA.bolt=.15;SEA.boltX=b.x}},
 box(){return this.t>.65&&this.t<.9?{x:this.x-7,y:0,w:14,h:VH}:{x:-99,y:-99,w:0,h:0}},
 draw(b){if(b.t<.65){if(Math.floor(b.t*14)%2===0){g.globalAlpha=.55;rect(b.x-1,0,2,VH,"#ff5a6e");g.globalAlpha=1}rect(b.x-4,0,8,3,"#ff5a6e")}
  else if(b.t<.9){let x=b.x,y=0;g.strokeStyle="#fff";g.lineWidth=5;g.beginPath();g.moveTo(x,0);while(y<VH){y+=ri(10,20);x=b.x+rnd(-6,6);g.lineTo(x,y)}g.stroke();g.strokeStyle="#a9d8ff";g.lineWidth=2;g.stroke()}}})}
function wave(){SFX.wave();EB.push({x:VW+40,y:0,r:0,life:3.4,keep:1,h:0,
 upd(b,dt){if(b.t<.8){b.h=easeOut(b.t/.8)*58}else b.x-=330*B.spd*dt},
 box(){return this.t>.8?{x:this.x-30,y:VH-this.h-6,w:60,h:this.h+20}:{x:-99,y:-99,w:0,h:0}},
 draw(b){const top=VH-b.h-6;if(b.t<.8){txt("！",VW-26,top-24,{c:"#ff5a6e",size:24,thick:true,align:"center"})}
  for(let i=0;i<70;i++){const x=b.x-40+i,hh=b.h*Math.sin(i/70*3.14)**.6;rect(x,VH-hh-6,1,hh+6,i<6?"#e9f6ff":"#2f5872");if(i%3===0)rect(x,VH-hh-6,1,2,"#e9f6ff")}
  for(let i=0;i<6;i++)circ(b.x-30+i*12,VH-b.h-4+Math.sin(G.t*20+i)*2,3,"#e9f6ff")}})}
function shieldThrow(mode){B.shield=false;SFX.throwS();const s={x:B.x-34,y:B.y-70,t:0,mode,rot:0,hp:999,
 box(){return{x:this.x-20,y:this.y-8,w:40,h:16}}};B.sh=s;
 EB.push({x:s.x,y:s.y,r:0,keep:1,life:9,s,
  upd(b,dt){const S=b.s;S.t+=dt;S.rot+=dt*14;
   if(S.mode==="ground"){// 去程贴地（跳过去），回程齐头（蹲下）
    if(!S.ph){S.vx=-280*B.spd;S.y=lerp(S.y,FLOOR-11,Math.min(1,dt*12));S.x+=S.vx*dt;if(S.x<14){S.ph=1;SFX.throwS()}}
    else if(S.ph===1){S.y=lerp(S.y,FLOOR-29,Math.min(1,dt*10));S.x+=290*B.spd*dt;if(S.x>B.x-30){S.ph=2}}
    else{S.x=lerp(S.x,B.x-34,Math.min(1,dt*8));S.y=lerp(S.y,B.y-70,Math.min(1,dt*8));if(dist(S.x,S.y,B.x-4,B.y-145)<6){b.dead=true}}}
   else{// 三阶段：绕场大椭圆
    const a=S.t*2.3*B.spd;S.x=240+Math.cos(a)*200;S.y=150+Math.sin(a*2)*55;if(S.t>2.75){S.x=lerp(S.x,B.x-34,.2);S.y=lerp(S.y,B.y-70,.2);if(S.t>3.1)b.dead=true}}
   b.x=S.x;b.y=S.y},
  onDie(){B.shield=true;B.sh=null},
  box(){return this.s.box()},
  draw(b){const k=Math.cos(b.s.rot*.7);spr(SP.shield,b.x,b.y,{ay:.5,rot:Math.sin(b.s.rot)*.25,sx:Math.max(.25,Math.abs(k)),flip:k<0});if(Math.floor(b.s.rot)%3===0){g.globalAlpha=.5;rect(b.x+(b.s.ph===1?-26:22),b.y-1,6,1,"#fff");g.globalAlpha=1}}})}

/* 触手：从码头缝里顶上来（先冒泡、木板抖、红色预警） */
function tentacle(x){B.tent.push({x,t:0,up:0,hp:40,dead:false})}
function tentUpdate(dt){for(const T of B.tent){T.t+=dt;const tele=.75/B.spd;
 if(T.t<tele){if(Math.random()<.4)burst(T.x+rnd(-8,8),FLOOR,1,{ang:-1.57,spread:.3,s0:40,s1:90,cols:["#bfe9ff"],gr:-50,l0:.2,l1:.4})}
 else if(T.t<tele+.9){if(!T.hitS){T.hitS=1;SFX.splash();shake(4);burst(T.x,FLOOR,8,{cols:["#8a5a3a","#c49060"],ang:-1.57,spread:1,s0:80,s1:180})}T.up=Math.min(1,(T.t-tele)/.12)}
 else T.up=Math.max(0,1-(T.t-tele-.9)/.25);
 if(T.up>.4){const box={x:T.x-10,y:FLOOR-150*T.up,w:20,h:150*T.up};if(overlap(pBox(P),box)&&P.inv<=0&&P.superT<=0)playerHurt()}}
 B.tent=B.tent.filter(T=>T.t<1.9)}
function tentDraw(){for(const T of B.tent){const tele=.75/B.spd;if(T.t<tele){if(Math.floor(T.t*12)%2===0){g.globalAlpha=.4;rect(T.x-10,FLOOR-150,20,150,"#ff5a6e");g.globalAlpha=1}continue}
 const h=150*T.up;for(let y=0;y<h;y+=3){const w=10-y/h*5,ox=Math.sin((y+G.t*80)/14)*3;rect(T.x-w+ox-1,FLOOR-y-3,w*2+2,4,"#160f1c");rect(T.x-w+ox,FLOOR-y-3,w*2,3,y%12<6?"#3f8f86":"#4fa79c");if(y%9===0){circ(T.x+ox-w*.5,FLOOR-y-2,1.5,"#bfe9dc")}}
 }}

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
 let k=pick(pool.filter(x=>x!==b.lastAtk));if(b.phase===3&&b.t-(b.waveT||0)>9.5){k="wave";b.waveT=b.t}
 b.lastAtk=k;b.atk={k,t:0,d:1,f:ATK[k],s:0}}
const ATK={
 conch(a){a.d=1.5;if(a.t<.45){B.sx=1.08;B.sy=.92;B.lean=-.06;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;SFX.cannon();B.sx=.9;B.sy=1.12;const n=B.mod==="rage"?4:3,pk=ri(0,n-1);for(let i=0;i<n;i++)conch(B.x-38,B.y-104,clamp(P.x+(i-(n-1)/2)*34,14,290),i===pk&&Math.random()<.7)}},
 shield(a){a.d=3.2/B.spd;if(a.t<.7){B.lean=-.1;if(!a.tl){a.tl=1;SFX.tele()}if(Math.floor(a.t*16)%2)B.glint=.05}else if(!a.s){a.s=1;shieldThrow("ground")}if(B.shield&&a.t>1.2)a.t=a.d},
 bubble(a){a.d=1.6;if(a.t<.4){B.sy=1.06;if(!a.tl){a.tl=1;SFX.tele()}}else if(a.s<3&&a.t>.4+a.s*.28){bubble(B.x-36,B.y-112+a.s*6,a.s===1);a.s++;tone(600+a.s*100,{type:"sine",d:.08,v:.06})}},
 bubble3(a){a.d=1.6;if(a.t>.3&&a.s<3&&a.t>.3+a.s*.25){bubble(B.x-36,B.y-60+a.s*10,a.s===2);a.s++}},
 tent(a){a.d=1.9;if(!a.s){a.s=1;tentacle(clamp(P.x,20,285))}},
 tent2(a){a.d=2.2;if(!a.s){a.s=1;const gap=clamp(P.x+rnd(-40,40),40,260);for(let x=22;x<300;x+=56)if(Math.abs(x-gap)>36)tentacle(x)}},
 fish(a){a.d=1.9;if(a.t>a.s*.42&&a.s<4){fish(a.s===1||a.s===3&&Math.random()<.5);a.s++;SFX.splash();splash(VW-20,VH-6,6)}},
 ink(a){a.d=1.5;if(a.t<.45){B.sy=1.08;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;const x=B.x-30,y=B.y-100,ang=Math.atan2(P.y-14-y,P.x-x);for(const d of[-.22,0,.22])ink(x,y,ang+d);tone(160,{type:"sawtooth",to:80,d:.2,v:.12})}},
 bolt(a){a.d=1.3;if(!a.s){a.s=1;bolt(clamp(P.x,10,VW-90))}},
 bolt2(a){a.d=1.9;if(a.t>a.s*.45&&a.s<3){bolt(clamp(P.x+rnd(-30,30)+(a.s-1)*50,10,VW-90));a.s++}},
 spin(a){a.d=3.4;if(a.t<.5){B.lean=-.12;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;shieldThrow("spin")}},
 wave(a){a.d=3.6;if(!a.s){a.s=1;wave();pop(VW/2,60,"巨浪来了！跳到高处！","#bfe9ff")}}};

function transUpdate(dt){const b=B;
 if(b.phase===2){SEA.tlvl=248;b.y=lerp(b.y,b.baseY+44,Math.min(1,dt*1.6));shake(2);if(b.t>2.4){b.state="fight";b.cd=.8}}
 if(b.phase===3){shake(2.5);SEA.dark=Math.min(1,SEA.dark+dt*.6);
  if(b.t>.6&&!b.broke){b.broke=1;SFX.boom();burst(150,FLOOR,40,{cols:["#8a5a3a","#c49060","#5a3a26"],ang:-1.57,spread:1.4,s0:80,s1:260,z0:2,z1:4});
   SOL=[{x:28,y:212,w:76,by:212,ph:0,float:1},{x:150,y:184,w:76,by:184,ph:1.5,float:1},{x:268,y:210,w:70,by:210,ph:3,float:1}];
   // 主角放到最近的木板上
   const s=SOL.reduce((a,c)=>Math.abs(c.x+c.w/2-P.x)<Math.abs(a.x+a.w/2-P.x)?c:a);P.x=s.x+s.w/2;P.y=s.y;P.vy=0;P.inv=Math.max(P.inv,1)}
  b.y=lerp(b.y,b.baseY-78,Math.min(1,dt*1.4));SEA.tlvl=262;if(b.t>2.6){b.state="fight";b.cd=.9;b.waveT=b.t}}}

/* ---------- 画面 ---------- */
function stageDrawBack(){const px=P?(P.x-240)*.03:0;
 g.drawImage(SP.storm,Math.round(-8-px),0,VW+16,VH);
 if(SEA.dark>0){g.globalAlpha=SEA.dark*.45;rect(0,0,VW,VH,"#140d24");g.globalAlpha=1}
 if(SEA.boltT>0){g.globalAlpha=SEA.boltT*3;rect(0,0,VW,VH,"#dfe8ff");g.globalAlpha=1;let x=SEA.boltX,y=0;g.strokeStyle="#fff";g.lineWidth=2;g.beginPath();g.moveTo(x,0);while(y<140){y+=ri(8,16);x+=rnd(-8,8);g.lineTo(Math.round(x),y)}g.stroke()}
 // 龙卷风（三阶段）
 if(B&&B.phase===3&&B.state!=="intro"){const k=B.state==="trans"?clamp(B.t/2,0,1):1;g.globalAlpha=.55*k;for(let y=40;y<VH;y+=4){const w=8+(VH-y)*.22+Math.sin(y*.1+G.t*8)*3,cx=B.x+Math.sin(y*.03+G.t*1.5)*12;rect(cx-w,y,w*2,3,y%8?"#6b7488":"#8790a4")}g.globalAlpha=1}}
function dockDraw(){for(const s of SOL){if(s.dock){for(let x=0;x<s.w;x+=20){rect(s.x+x,s.y,19,9,"#160f1c");rect(s.x+x,s.y+1,18,7,x%40?"#8a5a3a":"#7a4e32");rect(s.x+x,s.y+1,18,2,"#b07a4e");rect(s.x+x+3,s.y+4,2,2,"#3a2418")}
  for(let x=10;x<s.w;x+=60){rect(s.x+x,s.y+9,6,40,"#160f1c");rect(s.x+x+1,s.y+9,4,40,"#5a3a26")}rect(s.x+s.w-4,s.y-14,6,14,"#160f1c");rect(s.x+s.w-3,s.y-13,4,13,"#7a4e32")}
 else{rect(s.x-1,s.y-1,s.w+2,9,"#160f1c");rect(s.x,s.y,s.w,7,"#8a5a3a");rect(s.x,s.y,s.w,2,"#b07a4e");for(let x=6;x<s.w;x+=14)rect(s.x+x,s.y+3,2,2,"#3a2418");rect(s.x+4,s.y+7,4,5,"#5a3a26");rect(s.x+s.w-8,s.y+7,4,5,"#5a3a26")}}}
function seaDraw(){const L=SEA.lvl;for(let i=0;i<3;i++){const y0=L+i*5,amp=2+i;for(let x=0;x<VW;x+=2){const y=y0+Math.sin(x*.05+SEA.t*(2+i*.7)+i)*amp;rect(x,y,2,VH-y,["#3c5f78","#2f4d63","#22394b"][i]);if(Math.sin(x*.21+SEA.t*3+i*2)>.86)rect(x,y,2,1,"#d8eef8")}}}
function bossDraw(){const b=B;if(!b)return;
 if(b.phase===2)tentDraw();
 let im=b.shield?SP.boss:SP.boss_noshield;
 const br=Math.sin(b.bob*2.2)*.025;let sx=b.sx*(1-br),sy=b.sy*(1+br);
 if(b.state==="trans"&&Math.floor(G.t*20)%2)im=b.shield?SP.boss_r:SP.boss_noshield_r;
 if(b.dead&&Math.floor(G.t*16)%2)im=SP.boss_w;
 // 一二阶段在海里：脚被海水挡住（海在后面画）
 const o={sx,sy,rot:b.lean+(b.dead?Math.sin(G.t*30)*.03:0),alpha:b.dead?clamp(1-(b.koT-1.4),0,1):1};spr(im,b.x,b.y,o);if(b.hit>0&&!b.dead)spr(b.shield?SP.boss_w:SP.boss_noshield_w,b.x,b.y,Object.assign({},o,{alpha:.45}));
 if(b.glint>0){b.glint-=1/60;circ(b.x-14,b.y-150,3,"#fff")}}
function drawHealthFlag(){}
