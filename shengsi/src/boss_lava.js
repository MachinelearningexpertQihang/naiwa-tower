/* ============ 第二章 Boss：熔岩奶蛙（岩浆峡谷） ============
   核心难点：岩浆一直往上涨——踩到岩浆扣血弹起来；平台会沉，不能一直站一个地方
   一阶段（100%–66%）：站在右边岩浆里。抛岩浆球（落地炸开，粉的能弹反）、岩浆喷泉（从平台缝里冒，先冒泡）、拍岩浆浪（贴着岩浆面推过来）
   二阶段（66%–30%）：岩浆涨到地面以上，只剩几块会沉的浮石；天上下火雨（留空隙）；追人的岩浆团（能打掉）
   三阶段（30%–0）：熔岩奶蛙潜进岩浆，从下面任意位置冲出来砸（先在岩浆面上发光）；岩浆一涨一落像潮水；陨石 */
const LV={lvl:VH+10,tlvl:VH+10,gey:[],tide:0,sub:0};
function lavaReset(){SOL=[{x:0,y:FLOOR,w:210,rockF:1},{x:250,y:FLOOR-26,w:80,rockF:1,oneway:true},{x:60,y:FLOOR-60,w:60,oneway:true,rockF:1},{x:180,y:FLOOR-94,w:60,oneway:true,rockF:1}];LV.lvl=LV.tlvl=VH-14;LV.gey=[];LV.tide=0;LV.sub=0}
function newBoss7(mod){const max=Math.round(1800*(mod==="rage"?1.12:1));
 return{id:"lava",n:"熔岩奶蛙",max,hp:max,phase:1,x:400,y:VH+30,baseY:VH+30,state:"intro",t:0,cd:1.4,hit:0,sx:1,sy:1,lean:0,wind:0,mod,spd:mod==="rage"?1.2:1,dead:false,koT:0,bob:0,lastAtk:"",vis:1,
  hurtBox(){if(!this.vis)return{x:-999,y:-999,w:0,h:0};return{x:this.x-52,y:this.y-128,w:104,h:110}},parryables(){return[]},targets(){return EB.filter(e=>e.tgt&&!e.dead)}}}
function magma(x,y,tx,pink){const T=1.05/B.spd,vx=(tx-x)/T,gr=500,ty=Math.min(LV.lvl,FLOOR)-6,vy=(ty-y-.5*gr*T*T)/T;EB.push({x,y,vx,vy,gr,r:7,pink,life:4,
 upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const fl=lvFloorAt(b.x);if(b.vy>0&&b.y>fl-6){b.dead=true;b.boom=1}if(Math.random()<.5)burst(b.x,b.y,1,{cols:["#ffb04a","#e8602a"],s0:5,s1:20,gr:-40,l0:.2,l1:.4})},
 onDie(b){if(!b.boom)return;SFX.boom();const fl=lvFloorAt(b.x);burst(b.x,fl,12,{cols:["#ffd07a","#e8602a","#3a2020"],ang:-1.57,spread:1.2,s0:60,s1:180});for(const s of[-1,1])EB.push({x:b.x,y:fl-6,vx:s*rnd(80,120),vy:-rnd(200,250),gr:600,r:3,life:2,draw(q){circ(q.x,q.y,3,"#1d1a22");circ(q.x,q.y,2,"#ffb04a")}})},
 draw(b){circ(b.x,b.y,b.r+1,"#1d1a22");circ(b.x,b.y,b.r,b.pink?"#ff8fc8":"#e8602a");circ(b.x-1,b.y-1,b.r-3,b.pink?"#ffd1ea":"#ffb04a");rect(b.x-2,b.y-3,2,2,"#fff3c4")}})}
function lvFloorAt(x){let best=LV.lvl;for(const s of SOL){if(s.gone)continue;if(x>=s.x&&x<=s.x+s.w&&s.y<best)best=s.y}return best}
function geyser(x,delay){LV.gey.push({x,t:-delay})}
function lavaWave(){SFX.wave();EB.push({x:VW+30,y:0,r:0,keep:1,life:3.6,h:0,
 upd(b,dt){if(b.t<.6){b.h=easeOut(b.t/.6)*38}else b.x-=250*B.spd*dt},
 box(){const top=LV.lvl-this.h;return this.t>.6?{x:this.x-22,y:top,w:44,h:this.h+30}:{x:-99,y:-99,w:0,h:0}},
 draw(b){const top=Math.min(LV.lvl,VH)-b.h;if(b.t<.6)txt("！",VW-26,top-24,{c:"#ffb04a",size:24,thick:true,align:"center"});for(let i=0;i<50;i++){const x=b.x-25+i,hh=b.h*Math.sin(i/50*3.14)**.6;rect(x,Math.min(LV.lvl,VH)-hh,1,hh+10,i<5?"#ffd07a":i%4?"#d8462a":"#e8602a")}}})}
function fireRain(){const gap=clamp(P.x+rnd(-50,50),40,440);for(let i=0;i<16;i++){const x=12+i*30+rnd(-6,6);if(Math.abs(x-gap)<36)continue;EB.push({x,y:-20-rnd(0,120),vx:0,vy:rnd(160,200),r:4,life:5,draw(b){rect(b.x-2,b.y-8,4,10,"#1d1a22");rect(b.x-1,b.y-7,2,8,"#ffb04a");rect(b.x-1,b.y-9,2,3,"#e8602a")},upd(b,dt){b.y+=b.vy*dt;if(b.y>lvFloorAt(b.x)-2){b.dead=true;burst(b.x,b.y,3,{cols:["#ffb04a"],ang:-1.57,spread:1,s0:30,s1:80})}}})}}
function blob(){EB.push({x:B.x-40,y:B.y-90,vx:-60,vy:-60,r:8,life:7,tgt:1,hp:18,
 upd(b,dt){const a=Math.atan2(P.y-14-b.y,P.x-b.x);b.vx+=Math.cos(a)*120*dt;b.vy+=Math.sin(a)*120*dt;const s=Math.hypot(b.vx,b.vy);if(s>85){b.vx*=85/s;b.vy*=85/s}b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.hit>0)b.hit-=dt},
 onKill(){this.dead=true;SFX.crumble();burst(this.x,this.y,12,{cols:["#ffb04a","#e8602a","#3a2020"],s0:40,s1:150})},
 draw(b){const w=b.hit>0,s=1+Math.sin(b.t*10)*.08;circ(b.x,b.y,9*s,"#1d1a22");circ(b.x,b.y,8*s,w?"#fff":"#d8462a");circ(b.x-2,b.y-2,4,w?"#fff":"#ffb04a");rect(b.x-3,b.y-1,2,2,"#1d1a22");rect(b.x+2,b.y-1,2,2,"#1d1a22")}})}
function meteor(){const x=rnd(20,460);EB.push({x:x+120,y:-30,vx:-110,vy:240,r:8,life:4,
 upd(b,dt){b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.random()<.7)smoke(b.x+6,b.y-6,1,"#6a5a5a");if(b.y>lvFloorAt(b.x)-6){b.dead=true;SFX.boom();shake(4);burst(b.x,b.y,14,{cols:["#ffd07a","#e8602a","#3a2020"],ang:-1.57,spread:1.3,s0:60,s1:180})}},
 draw(b){circ(b.x,b.y,b.r+1,"#1d1a22");circ(b.x,b.y,b.r,"#5a3a30");circ(b.x-2,b.y-2,4,"#e8602a")}})}
const ATK7={
 lob(a){a.d=1.8;if(a.t<.4){B.sy=1.07;if(!a.tl){a.tl=1;SFX.tele()}}else if(a.s<3&&a.t>.4+a.s*.28){magma(B.x-50,B.y-110,clamp(P.x+(a.s-1)*36,12,380),a.s===1);a.s++;SFX.throwS()}},
 geyser(a){a.d=2;if(!a.s){a.s=1;SFX.tele();const xs=[clamp(P.x,12,380)];while(xs.length<3){const x=rnd(12,380);if(xs.every(o=>Math.abs(o-x)>45))xs.push(x)}xs.forEach((x,i)=>geyser(x,i*.25))}},
 wave(a){a.d=2.4;if(!a.s){a.s=1;B.sx=1.15;lavaWave()}},
 rain(a){a.d=2.2;if(!a.s){a.s=1;SFX.tele();fireRain()}},
 blob(a){a.d=1.6;if(a.s<2&&a.t>.3+a.s*.5){blob();a.s++}},
 dive(a,dt){a.d=2.6;const b=B;if(!a.s){a.s=1;a.tx=clamp(P.x,40,440);SFX.splash();b.vis=0}
  if(a.t<1){b.y=lerp(b.y,LV.lvl+150,.15);b.x=a.tx;if(Math.random()<.5)burst(a.tx+rnd(-20,20),LV.lvl,1,{cols:["#ffd07a"],ang:-1.57,spread:.4,s0:30,s1:90})}
  else if(a.t<1.35){if(!a.up){a.up=1;b.vis=1;SFX.roar();shake(6);splash(a.tx,LV.lvl,16)}b.y=lerp(b.y,LV.lvl+20,.35);if(overlap(pBox(P),{x:b.x-40,y:b.y-130,w:80,h:130})&&P.inv<=0&&P.superT<=0)playerHurt()}
  else b.y=lerp(b.y,LV.lvl+30,.1)},
 meteor(a){a.d=1.8;if(a.s<3&&a.t>a.s*.35){meteor();a.s++}}};
function lavaUpdate(dt){const b=B;b.t+=dt;b.hit=Math.max(0,b.hit-dt);b.hitCD=Math.max(0,(b.hitCD||0)-dt);b.sx=lerp(b.sx,1,Math.min(1,dt*8));b.sy=lerp(b.sy,1,Math.min(1,dt*8));b.lean=lerp(b.lean,0,Math.min(1,dt*6));b.bob+=dt;
 // 岩浆：三阶段像潮水一涨一落
 let tl=LV.tlvl;if(b.phase===3&&b.state==="fight"){LV.tide+=dt;tl=LV.tlvl+Math.sin(LV.tide*.9)*22}LV.lvl=lerp(LV.lvl,tl,Math.min(1,dt*.8));
 // 浮石：站上去会慢慢沉，离开会浮回来
 for(const s of SOL){if(!s.sink)continue;const on=P.ground&&P.rider===s;s.dy=clamp((s.dy||0)+(on?18:-14)*dt,0,30);const ny=s.by+s.dy+Math.sin(G.t*1.3+s.x)*2;s.vy=(ny-s.y)/dt;s.y=ny}
 // 踩到岩浆：扣血、弹起来
 if(P&&!P.dead&&P.y>LV.lvl-2&&G.mode==="fight"){if(R.mods.boots&&!P.bootUsed){P.bootUsed=1;pop(P.x,P.y-40,"熔岩靴！","#ffb04a");P.inv=Math.max(P.inv,.6)}else if(P.inv<=0&&P.superT<=0)playerHurt(true);else SFX.splash();P.vy=-PH.jump*1.3;P.y=LV.lvl-4;burst(P.x,LV.lvl,10,{cols:["#ffd07a","#e8602a"],ang:-1.57,spread:1,s0:60,s1:160})}
 // 喷泉
 for(const q of LV.gey){q.t+=dt;if(q.t>0&&q.t<.8){if(Math.random()<.5)burst(q.x+rnd(-5,5),lvFloorAt(q.x),1,{cols:["#ffb04a"],ang:-1.57,spread:.4,s0:20,s1:60})}else if(q.t>=.8&&q.t<1.6){if(!q.f){q.f=1;SFX.boom()}if(overlap(pBox(P),{x:q.x-9,y:0,w:18,h:lvFloorAt(q.x)})&&P.inv<=0&&P.superT<=0)playerHurt()}}LV.gey=LV.gey.filter(q=>q.t<1.7);
 if(b.state==="ko"){b.koT+=dt;b.vis=1;if(Math.random()<dt*14){const hb=b.hurtBox();const x=rnd(hb.x,hb.x+hb.w),y=rnd(hb.y,hb.y+hb.h);burst(x,y,8,{cols:["#fff","#ffb04a","#3a2020"],s0:40,s1:160});ring(x,y,ri(8,18),"#fff",.3,2);if(Math.random()<.5)SFX.boom()}b.y+=dt*(b.koT>1.2?50:4);LV.tlvl=VH+20;return}
 if(b.state==="intro"){b.y=lerp(b.y,VH-6,Math.min(1,dt*2));return}
 if(b.state==="trans"){lavaTrans(dt);return}
 if(b.phase<3&&!(b.atk&&b.atk.k==="dive"))b.y=lerp(b.y,(b.phase===1?VH-6:LV.lvl+30)+Math.sin(b.t*1.4)*4,Math.min(1,dt*2));
 if(b.atk){b.atk.t+=dt;b.atk.f(b.atk,dt);if(b.atk.t>=b.atk.d){b.atk=null;b.cd=rnd(.5,.9)/b.spd;b.vis=1;if(b.phase===3){b.x=lerp(b.x,rnd(300,420),1)}}return}
 b.cd-=dt;if(b.cd>0)return;
 const pool=b.phase===1?["lob","geyser","wave"]:b.phase===2?["rain","blob","lob","geyser"]:["dive","meteor","dive","lob"];
 const k=pick(pool.filter(x=>x!==b.lastAtk||b.phase===3));b.lastAtk=k;b.atk={k,t:0,d:1,f:ATK7[k],s:0}}
function lavaTrans(dt){const b=B;shake(2);
 if(b.phase===2){if(b.t>.3&&!b.r){b.r=1;SFX.roar();LV.tlvl=FLOOR+6;pop(VW/2,60,"岩浆涨上来了！","#ffb04a")}
  if(b.t>1.2&&!b.p2){b.p2=1;SOL=[{x:20,y:206,w:56,rockF:1,oneway:true,sink:1,by:206},{x:120,y:182,w:56,rockF:1,oneway:true,sink:1,by:182},{x:220,y:200,w:56,rockF:1,oneway:true,sink:1,by:200},{x:320,y:176,w:56,rockF:1,oneway:true,sink:1,by:176}];if(P.ground){const s=SOL.reduce((a,c)=>Math.abs(c.x+c.w/2-P.x)<Math.abs(a.x+a.w/2-P.x)?c:a);P.x=s.x+s.w/2;P.y=s.y;P.vy=0;P.inv=Math.max(P.inv,1)}}
  if(b.t>2.4){b.state="fight";b.cd=.8}}
 if(b.phase===3){if(b.t>.4&&!b.r3){b.r3=1;SFX.roar();flash(.3,"#ffb04a");LV.tlvl=FLOOR-10;pop(VW/2,60,"它潜进岩浆里了！看岩浆面发光的地方！","#ffb04a")}if(b.t>2.2){b.state="fight";b.cd=.5}}}

/* ---------- 画面 ---------- */
function lavaBack(){const px=P?(P.x-240)*.03:0;g.drawImage(SP.bg_lava,Math.round(-8-px),0,VW+16,VH);g.globalAlpha=.1+.05*Math.sin(G.t*2);rect(0,0,VW,VH,"#ff6a2a");g.globalAlpha=1}
function lavaGround(){for(const s of SOL){if(!s.rockF)continue;const full=s.x===0&&s.w>150;rect(s.x-1,s.y-1,s.w+2,full?VH-s.y:12,"#1d1a22");rect(s.x,s.y,s.w,full?VH-s.y:10,"#3a3034");rect(s.x,s.y,s.w,3,"#5a4a48");for(let x=s.x+4;x<s.x+s.w-4;x+=13)rect(x,s.y+5,5,2,"#2a2224");if(!full){g.fillStyle="#1d1a22";g.beginPath();g.moveTo(s.x+4,s.y+10);g.lineTo(s.x+s.w/2,s.y+24);g.lineTo(s.x+s.w-4,s.y+10);g.fill();g.fillStyle="#2a2224";g.beginPath();g.moveTo(s.x+6,s.y+10);g.lineTo(s.x+s.w/2,s.y+22);g.lineTo(s.x+s.w-6,s.y+10);g.fill()}
  if(s.sink&&s.dy>4){g.globalAlpha=Math.min(1,s.dy/30)*.6;rect(s.x,s.y,s.w,10,"#e8602a");g.globalAlpha=1}}
 for(const q of LV.gey){if(q.t<0)continue;const fl=lvFloorAt(q.x);if(q.t<.8){circ(q.x,fl-1,3+Math.sin(q.t*30),"#ffb04a")}else if(q.t<1.6){const h=fl*Math.min(1,(q.t-.8)/.12);rect(q.x-9,fl-h,18,h,"#1d1a22");rect(q.x-8,fl-h,16,h,"#e8602a");rect(q.x-4,fl-h,6,h,"#ffb04a");for(let y=fl-h;y<fl;y+=12)rect(q.x-2,y+(G.t*200)%12,3,4,"#fff3c4")}}}
function lavaFront(){const L=LV.lvl;if(L<VH+4){for(let i=0;i<2;i++){for(let x=0;x<VW;x+=2){const y=L+i*4+Math.sin(x*.06+G.t*(2+i)+i)*2;rect(x,y,2,VH-y,i?"#b8341e":"#e8602a");if(Math.sin(x*.3+G.t*4+i)>.85)rect(x,y,2,1,"#ffd07a")}}g.globalAlpha=.3;rect(0,L-20,VW,20,"#ff8a3a");g.globalAlpha=1}
 // 三阶段：Boss 潜在岩浆里时，冒出前在岩浆面发光
 if(B&&B.atk&&B.atk.k==="dive"&&B.atk.t<1){const x=B.atk.tx;g.globalAlpha=.4+.4*Math.sin(G.t*20);rect(x-36,L-4,72,6,"#fff3c4");g.globalAlpha=1}}
function lavaBossDraw(){const b=B;if(!b.vis&&!b.dead)return;let im=SP.boss7;if(b.state==="trans"&&Math.floor(G.t*20)%2)im=SP.boss7_r;if(b.dead&&Math.floor(G.t*16)%2)im=SP.boss7_w;
 const br=Math.sin(b.bob*2.2)*.025,o={sx:b.sx*(1-br),sy:b.sy*(1+br),rot:b.lean,alpha:b.dead?clamp(1-(b.koT-1.4),0,1):1};spr(im,b.x,b.y,o);if(b.hit>0&&!b.dead)spr(SP.boss7_w,b.x,b.y,Object.assign({},o,{alpha:.45}));
 if(Math.random()<.4)burst(b.x+rnd(-50,50),b.y-rnd(20,120),1,{cols:["#ffb04a","#ffd07a"],s0:10,s1:40,gr:-60,l0:.3,l1:.6})}
