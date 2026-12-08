/* ============ Boss：岩甲守卫（雾山遗迹） ============
   守着山顶遗迹的老将军，不让任何人上山
   一阶段（100%–66%）：站在悬崖右边。落石（地上先出影子，粉的能弹反）、跺脚地裂波（贴地跑过来要跳）、滚石（能打碎，也能跳过）
   二阶段（66%–30%）：铠甲裂开、起雾（只看得清身边）。地底石柱顶上来（先冒尘土）、飞拳（会拐弯追人，能打掉）、石柱同时当平台
   三阶段（30%–0）：铠甲碎掉，身子轻了，开始满场跳砸（落地两边地裂波）；悬崖两头塌了，只剩中间和两块浮石；碎石天女散花（粉的能弹反） */
const RK={fog:0,cr:0,pil:[],fall:0};
function rockReset(){SOL=[{x:0,y:FLOOR,w:VW,oneway:false,ledge:1}];RK.fog=0;RK.cr=0;RK.pil=[];RK.fall=0}
function newBoss3(mod){const max=Math.round(1700*(mod==="rage"?1.12:1));
 return{id:"rock",n:"岩甲守卫",max,hp:max,phase:1,x:396,y:FLOOR,baseY:FLOOR,state:"intro",t:0,cd:1.5,hit:0,sx:1,sy:1,lean:0,wind:0,mod,spd:mod==="rage"?1.2:1,dead:false,koT:0,bob:0,lastAtk:"",vy:0,air:0,
  hurtBox(){const s=this.phase===3?.82:1;return{x:this.x-40*s,y:this.y-128*s,w:80*s,h:116*s}},parryables(){return[]},
  targets(){return EB.filter(e=>e.tgt&&!e.dead)}}}

/* ---------- 招式 ---------- */
function boulderFall(x,delay,pink,big){EB.push({x,y:-30,vx:0,vy:0,r:big?11:7,pink,life:delay+3,keep:0,big,
 upd(b,dt){if(b.t<delay){b.y=-30;return}b.vy+=900*dt;b.y+=b.vy*dt;b.rot=(b.rot||0)+dt*6;const fl=floorAt(b.x);if(fl&&b.y>fl-b.r){b.dead=true;SFX.rock();shake(b.big?5:3);burst(b.x,fl,10,{cols:["#6d675f","#a7a69c","#3b3a46"],ang:-1.57,spread:1.3,s0:60,s1:180});smoke(b.x,fl-2,4,"#cfcfc8")}if(b.y>VH+30)b.dead=true},
 draw(b){if(b.t<delay+.5&&b.y<20){const fl=floorAt(b.x)||FLOOR;const k=clamp(b.t/delay,0,1);g.globalAlpha=.25+k*.45;g.fillStyle="#000";g.beginPath();g.ellipse(b.x,fl,b.r*(.4+k*.8),2+k,0,0,7);g.fill();g.globalAlpha=1}
  if(b.t<delay)return;g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(b.rot);const c=b.pink?"#ff8fc8":"#8d877a",d=b.pink?"#c2508c":"#5d5850";
  g.fillStyle="#160f1c";g.beginPath();for(let i=0;i<7;i++){const a=i/7*6.283,r=b.r+1+(i%2?1:-1);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();
  g.fillStyle=c;g.beginPath();for(let i=0;i<7;i++){const a=i/7*6.283,r=b.r+(i%2?1:-1);g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();rect(-b.r*.5,-b.r*.5,b.r*.5,b.r*.4,b.pink?"#ffd1ea":"#b9b4a8");rect(1,1,b.r*.4,b.r*.3,d);g.restore()}})}
function floorAt(x){let best=null;for(const s of SOL){if(s.gone)continue;if(x>=s.x&&x<=s.x+s.w&&(best===null||s.y<best))best=s.y}return best}
function quake(dir,x0,spd){SFX.rock();shake(5);EB.push({x:x0,y:FLOOR,r:0,keep:1,life:3,dir,spd:spd||210,
 upd(b,dt){b.x+=b.dir*b.spd*B.spd*dt;if(Math.random()<.5)burst(b.x,FLOOR,1,{cols:["#6d675f","#a7a69c"],ang:-1.57,spread:.5,s0:60,s1:140});if(b.x<-20||b.x>VW+20)b.dead=true;if(!floorAt(b.x))b.dead=true},
 box(){return{x:this.x-7,y:FLOOR-14,w:14,h:14}},
 draw(b){for(let i=0;i<4;i++){const xx=b.x-b.dir*i*5,h=12-i*3;g.fillStyle="#160f1c";g.beginPath();g.moveTo(xx-5,FLOOR);g.lineTo(xx,FLOOR-h-1);g.lineTo(xx+5,FLOOR);g.fill();g.fillStyle=i?"#6d675f":"#a7a69c";g.beginPath();g.moveTo(xx-4,FLOOR);g.lineTo(xx,FLOOR-h);g.lineTo(xx+4,FLOOR);g.fill()}}})}
function rollStone(){SFX.rock();const o={x:B.x-50,y:FLOOR-16,vx:-150*B.spd,vy:0,r:16,keep:1,life:7,tgt:1,hp:70,rot:0,
 upd(b,dt){b.x+=b.vx*dt;b.rot+=b.vx/b.r*dt;if(Math.random()<.3)smoke(b.x+8,FLOOR-2,1,"#cfcfc8");if(b.x<-30)b.dead=true;if(b.hit>0)b.hit-=dt},
 onKill(){this.dead=true;SFX.crumble();shake(3);burst(this.x,this.y,18,{cols:["#6d675f","#a7a69c","#3b3a46"],s0:60,s1:200});pop(this.x,this.y-24,"碎！","#fff")},
 box(){return{x:this.x-13,y:this.y-13,w:26,h:28}},
 draw(b){g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(b.rot);circ(0,0,b.r+1,"#160f1c");circ(0,0,b.r,b.hit>0?"#fff":"#7d776c");circ(-4,-4,b.r*.55,b.hit>0?"#fff":"#9d978a");
  for(let i=0;i<3;i++){const a=i*2.1;rect(Math.cos(a)*8-2,Math.sin(a)*8-1,5,2,"#4d4842")}g.restore()}};EB.push(o)}
function pillar(x,delay){RK.pil.push({x,t:-delay,h:0,max:rnd(54,78),w:22})}
function rockFist(){SFX.throwS();const s=B.x>240?-1:1;EB.push({x:B.x+s*30,y:B.y-80,vx:s*120,vy:-60,r:8,life:5,tgt:1,hp:22,keep:0,
 upd(b,dt){const a=Math.atan2(P.y-14-b.y,P.x-b.x),sp=Math.hypot(b.vx,b.vy)+40*dt;const ca=Math.atan2(b.vy,b.vx);let d=a-ca;while(d>3.14)d-=6.283;while(d<-3.14)d+=6.283;const na=ca+clamp(d,-1.8*dt,1.8*dt);b.vx=Math.cos(na)*Math.min(sp,190);b.vy=Math.sin(na)*Math.min(sp,190);b.x+=b.vx*dt;b.y+=b.vy*dt;if(Math.random()<.4)smoke(b.x-b.vx*.04,b.y,1,"#a7a69c");if(b.hit>0)b.hit-=dt},
 onKill(){this.dead=true;SFX.crumble();burst(this.x,this.y,10,{cols:["#6d675f","#a7a69c"],s0:50,s1:160})},
 draw(b){g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(Math.atan2(b.vy,b.vx));rect(-9,-7,16,14,"#160f1c");rect(-8,-6,14,12,b.hit>0?"#fff":"#8a5a3a");rect(5,-6,4,12,"#160f1c");rect(5,-5,3,10,b.hit>0?"#fff":"#6d675f");for(let i=0;i<3;i++)rect(6,-4+i*3,2,2,"#a7a69c");g.restore()}})}
function shardSpray(n,pinkI){for(let i=0;i<n;i++){const a=-Math.PI/2+(i-(n-1)/2)*.28;EB.push({x:B.x,y:B.y-60,vx:Math.cos(a)*200,vy:Math.sin(a)*260,gr:420,r:5,pink:i===pinkI,life:4,
 upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>VH+10)b.dead=true},
 draw(b){g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(b.t*8);rect(-5,-3,10,6,"#160f1c");rect(-4,-2,8,4,b.pink?"#ff8fc8":"#a7a69c");g.restore()}})}}

const ATK3={
 fall(a){a.d=1.9;if(!a.s){a.s=1;B.sy=.86;B.sx=1.1;SFX.rock();shake(4);const n=B.mod==="rage"?5:4,pk=ri(0,n-1);const xs=[clamp(P.x,14,330)];while(xs.length<n){const x=rnd(14,340);if(xs.every(o=>Math.abs(o-x)>34))xs.push(x)}xs.forEach((x,i)=>boulderFall(x,.55+i*.16,i===pk&&Math.random()<.8,i===0))}},
 stomp(a){a.d=1.6;if(a.t<.45){B.sy=1.08+Math.sin(a.t*30)*.02;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;B.sy=.8;B.sx=1.2;quake(-1,B.x-40);hitstop(.04)}else if(B.mod==="rage"&&a.s===1&&a.t>1){a.s=2;quake(-1,B.x-40,260)}},
 roll(a){a.d=2.4;if(a.t<.5){B.lean=-.1;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;rollStone()}},
 pillars(a){a.d=2.4;if(!a.s){a.s=1;SFX.tele();const n=3;const xs=[clamp(P.x,20,330)];while(xs.length<n){const x=rnd(20,330);if(xs.every(o=>Math.abs(o-x)>50))xs.push(x)}xs.forEach((x,i)=>pillar(x,i*.35))}},
 fist(a){a.d=1.9;if(a.t<.4){B.lean=-.12;if(!a.tl){a.tl=1;SFX.tele()}}else if(a.s<(B.mod==="rage"?3:2)&&a.t>.4+a.s*.45){rockFist();a.s++}},
 fall2(a){a.d=1.7;if(!a.s){a.s=1;SFX.rock();shake(3);for(let i=0;i<3;i++)boulderFall(rnd(14,360),.5+i*.2,i===1)}},
 leap(a,dt){a.d=2.2;const b=B;if(!a.s){a.s=1;a.tx=clamp(P.x,140,350);a.x0=b.x;SFX.tele();b.sy=.8}
  if(a.t>.35&&a.t<1.15){const k=(a.t-.35)/.8;b.x=lerp(a.x0,a.tx,k);b.y=RK.base-Math.sin(k*Math.PI)*110;b.sy=1.1}
  else if(a.t>=1.15&&!a.land){a.land=1;b.y=RK.base;b.sy=.7;b.sx=1.3;SFX.boom();shake(8);hitstop(.06);quake(-1,b.x-30,240);quake(1,b.x+30,240);burst(b.x,b.y,20,{cols:["#6d675f","#a7a69c"],ang:-1.57,spread:1.4,s0:80,s1:220})}},
 spray(a){a.d=1.6;if(a.t<.35){b_sq(1.08);if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;SFX.crumble();shardSpray(B.mod==="rage"?7:5,ri(0,4))}}};
function b_sq(v){B.sy=v}

function rockUpdate(dt){const b=B;b.t+=dt;b.hit=Math.max(0,b.hit-dt);b.hitCD=Math.max(0,(b.hitCD||0)-dt);b.sx=lerp(b.sx,1,Math.min(1,dt*8));b.sy=lerp(b.sy,1,Math.min(1,dt*8));b.lean=lerp(b.lean,0,Math.min(1,dt*6));b.bob+=dt;rockFloats(dt);
 RK.fog=lerp(RK.fog,b.phase===2&&b.state!=="ko"?1:0,dt*.8);
 // 石柱：先冒尘 .6 秒，顶起来，停 2.2 秒，缩回去；升起时撞到人会受伤，升起后可以站
 for(const p of RK.pil){p.t+=dt;if(p.t<0)continue;if(p.t<.6){if(Math.random()<.5)burst(p.x+rnd(-8,8),FLOOR,1,{cols:["#a7a69c"],ang:-1.57,spread:.5,s0:30,s1:80})}
  else if(p.t<.75){if(!p.up){p.up=1;SFX.rock();shake(3)}const k=(p.t-.6)/.15;p.h=p.max*k;const box={x:p.x-p.w/2,y:FLOOR-p.h,w:p.w,h:p.h};if(overlap(pBox(P),box)&&P.inv<=0&&P.superT<=0)playerHurt()}
  else if(p.t<3){p.h=p.max}else p.h=Math.max(0,p.max*(1-(p.t-3)/.4))}
 RK.pil=RK.pil.filter(p=>p.t<3.4);
 // 石柱当平台
 SOL=SOL.filter(s=>!s.pil);for(const p of RK.pil)if(p.h>8)SOL.push({x:p.x-p.w/2,y:FLOOR-p.h,w:p.w,pil:1,oneway:true});
 if(b.state==="ko"){b.koT+=dt;if(Math.random()<dt*14){const hb=b.hurtBox();const x=rnd(hb.x,hb.x+hb.w),y=rnd(hb.y,hb.y+hb.h);burst(x,y,8,{cols:["#fff","#a7a69c","#6d675f"],s0:40,s1:160});ring(x,y,ri(8,18),"#fff",.3,2);if(Math.random()<.5)SFX.crumble()}b.y+=dt*(b.koT>1.2?40:4);return}
 if(b.state==="intro"){RK.base=FLOOR;return}
 if(b.state==="trans"){rockTrans(dt);return}
 if(b.atk){b.atk.t+=dt;b.atk.f(b.atk,dt);if(b.atk.t>=b.atk.d){b.atk=null;b.cd=rnd(.55,1)/b.spd}return}
 b.cd-=dt;if(b.cd>0)return;
 const pool=b.phase===1?["fall","stomp","roll"]:b.phase===2?["pillars","fist","fall2","stomp"]:["leap","spray","leap","fall2"];
 const k=pick(pool.filter(x=>x!==b.lastAtk));b.lastAtk=k;b.atk={k,t:0,d:1,f:ATK3[k],s:0}}
function rockTrans(dt){const b=B;shake(2);
 if(b.phase===2){if(b.t>.3&&!b.cr){b.cr=1;RK.cr=1;SFX.crumble();burst(b.x,b.y-80,24,{cols:["#6d675f","#a7a69c","#8a5a3a"],s0:60,s1:200})}if(b.t>2){b.state="fight";b.cd=.8}}
 if(b.phase===3){
  if(b.t>.4&&!b.br){b.br=1;RK.cr=2;SFX.boom();SFX.crumble();flash(.4,"#ffd2a0");burst(b.x,b.y-70,40,{cols:["#6d675f","#a7a69c","#8a5a3a","#c8323a"],s0:80,s1:260,z0:2,z1:4})}
  if(b.t>1&&!b.ledge){b.ledge=1;SFX.rock();shake(8);// 悬崖两头塌掉
   SOL=[{x:110,y:FLOOR,w:260,ledge:1},{x:16,y:200,w:62,float:1,by:200,ph:0,oneway:true},{x:402,y:200,w:62,float:1,by:200,ph:2,oneway:true}];
   burst(50,FLOOR,30,{cols:["#6d675f","#a7a69c"],s0:60,s1:180});burst(430,FLOOR,30,{cols:["#6d675f","#a7a69c"],s0:60,s1:180});
   if(P.x<110||P.x>370){P.x=clamp(P.x,130,350)}}
  b.x=lerp(b.x,330,Math.min(1,dt*2));RK.base=FLOOR;if(b.t>2.4){b.state="fight";b.cd=.6}}}
// 浮石上下飘
function rockFloats(dt){for(const s of SOL)if(s.float){s.ph+=dt;const ny=s.by+Math.sin(s.ph*1.3)*6;s.vy=(ny-s.y)/dt;s.y=ny}}

/* ---------- 画面 ---------- */
function rockBack(){const px=P?(P.x-240)*.03:0;g.drawImage(SP.fog,Math.round(-8-px),0,VW+16,VH);
 // 飘过的雾带
 g.fillStyle="#e6e8e4";for(let i=0;i<5;i++){const x=((G.t*(6+i*3)+i*170)%(VW+300))-150,y=160+i*15;g.globalAlpha=.09;for(let k=0;k<3;k++){g.beginPath();g.ellipse(x,y,90-k*25,9-k*2.5,0,0,7);g.fill()}}g.globalAlpha=1}
function rockGround(){for(const s of SOL){
 if(s.ledge){rect(s.x,s.y,s.w,VH-s.y,"#160f1c");for(let x=s.x;x<s.x+s.w;x+=6){const h=4+((x*31)%6);rect(x,s.y,6,h,"#5d5850");rect(x,s.y,6,2,"#8d877a")}
  for(let x=s.x+8;x<s.x+s.w-8;x+=37)rect(x,s.y+12,10,3,"#3b3a46");if(s.x>0){rect(s.x-2,s.y,4,VH-s.y,"#160f1c")}if(s.x+s.w<VW)rect(s.x+s.w-2,s.y,4,VH-s.y,"#160f1c")}
 else if(s.float){rect(s.x-1,s.y-1,s.w+2,10,"#160f1c");rect(s.x,s.y,s.w,8,"#7d776c");rect(s.x,s.y,s.w,2,"#a7a69c");g.fillStyle="#160f1c";g.beginPath();g.moveTo(s.x+4,s.y+8);g.lineTo(s.x+s.w/2,s.y+22);g.lineTo(s.x+s.w-4,s.y+8);g.fill();g.fillStyle="#5d5850";g.beginPath();g.moveTo(s.x+6,s.y+8);g.lineTo(s.x+s.w/2,s.y+20);g.lineTo(s.x+s.w-6,s.y+8);g.fill()}}
 for(const p of RK.pil){if(p.h<=0)continue;const x=p.x-p.w/2,y=FLOOR-p.h;rect(x-1,y-1,p.w+2,p.h+1,"#160f1c");rect(x,y,p.w,p.h,"#8d877a");rect(x,y,p.w,3,"#b9b4a8");for(let k=8;k<p.h;k+=10)rect(x+2,y+k,p.w-4,1,"#6d675f");rect(x+p.w-4,y+3,3,p.h-3,"#6d675f")}}
function rockFront(){if(RK.fog>.02&&P){const gr=g.createRadialGradient(P.x,P.y-14,30,P.x,P.y-14,170);gr.addColorStop(0,"rgba(214,218,212,0)");gr.addColorStop(1,`rgba(214,218,212,${.9*RK.fog})`);g.fillStyle=gr;g.fillRect(-10,-10,VW+20,VH+20);
  // Boss 的眼睛在雾里发光，至少知道它在哪
  if(B&&!B.dead){g.globalAlpha=RK.fog;circ(B.x-14,B.y-118*(B.phase===3?.82:1),2.5,"#ff5a4e");circ(B.x+6,B.y-118*(B.phase===3?.82:1),2.5,"#ff5a4e");g.globalAlpha=1}}}
function rockBossDraw(){const b=B;let im=SP.boss3;if(b.state==="trans"&&Math.floor(G.t*20)%2)im=SP.boss3_r;if(b.dead&&Math.floor(G.t*16)%2)im=SP.boss3_w;
 const s=b.phase===3?.82:1,br=Math.sin(b.bob*2)*.02;const o={sx:b.sx*(1-br)*s,sy:b.sy*(1+br)*s,rot:b.lean,flip:b.phase===3&&P&&P.x>b.x,alpha:b.dead?clamp(1-(b.koT-1.4),0,1):1};
 if(b.y<RK.base-4){g.globalAlpha=.4;g.fillStyle="#000";g.beginPath();g.ellipse(b.x,RK.base,30*(1-(RK.base-b.y)/220),4,0,0,7);g.fill();g.globalAlpha=1}
 spr(im,b.x,b.y,o);if(b.hit>0&&!b.dead)spr(SP.boss3_w,b.x,b.y,Object.assign({},o,{alpha:.45}));
 // 铠甲裂纹（二阶段）/ 熔岩光（三阶段）
 if(RK.cr>=1&&!b.dead){const c=RK.cr===2?(Math.sin(G.t*8)>0?"#ff8a3a":"#c8323a"):"#2a2026";g.strokeStyle=c;g.lineWidth=1;const cx=b.x,cy=b.y-70*s;g.beginPath();g.moveTo(cx-20*s,cy-20*s);g.lineTo(cx-8*s,cy-6*s);g.lineTo(cx-14*s,cy+10*s);g.moveTo(cx+18*s,cy-26*s);g.lineTo(cx+6*s,cy-4*s);g.lineTo(cx+16*s,cy+16*s);g.stroke()}}
