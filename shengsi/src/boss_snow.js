/* ============ 第二章 Boss：雪王（极光雪原） ============
   核心难点：冰面打滑——停不住、转不了急弯，要提前松手、用冲刺来刹车
   一阶段（100%–66%）：滚雪球（越滚越大，打它会变小、打碎）、冰锥雨（先闪光，粉的能弹反）、抛雪球（落地碎成一圈雪块）
   二阶段（66%–30%）：暴风雪——风把你往一边推，左右来回换；雪人小兵从雪王身边跳出来；跺地裂冰（地上冒冰刺，先出裂纹）
   三阶段（30%–0）：雪王把自己团成一个大雪球满场滚、撞墙反弹；天上浮出两块冰台可以躲；冰锥雨更密 */
const SN={plat:[],cracks:[],ball:0,wdir:1};
function snowReset(){SOL=[{x:0,y:FLOOR,w:VW,oneway:false,iceF:1}];SN.plat=[];SN.cracks=[];SN.ball=0;SN.wdir=1}
function newBoss5(mod){const max=Math.round(1750*(mod==="rage"?1.12:1));
 return{id:"snow",n:"雪王",max,hp:max,phase:1,x:396,y:FLOOR,baseY:FLOOR,state:"intro",t:0,cd:1.4,hit:0,sx:1,sy:1,lean:0,wind:0,mod,spd:mod==="rage"?1.2:1,dead:false,koT:0,bob:0,lastAtk:"",rot:0,
  hurtBox(){if(SN.ball)return{x:this.x-34,y:this.y-68,w:68,h:66};return{x:this.x-44,y:this.y-130,w:88,h:120}},parryables(){return[]},targets(){return EB.filter(e=>e.tgt&&!e.dead)}}}

function snowRoll(big){SFX.throwS();const r0=big?12:8;EB.push({x:B.x-50,y:FLOOR,vx:-(big?120:105)*B.spd,r:r0,r0,keep:1,life:9,tgt:1,hp:big?36:24,rot:0,
 upd(b,dt){b.x+=b.vx*dt;b.r=Math.min(b.r0+14,b.r+dt*5);b.rot+=b.vx/b.r*dt;b.y=FLOOR-b.r;if(Math.random()<.4)burst(b.x+b.r*.6,FLOOR,1,{cols:["#fff"],ang:-1.8,spread:.5,s0:20,s1:60});if(b.x<-40)b.dead=true;if(b.hit>0)b.hit-=dt},
 onKill(){this.dead=true;SFX.crumble();burst(this.x,this.y,16,{cols:["#fff","#dfeaf2"],s0:50,s1:180});pop(this.x,this.y-this.r-8,"碎！","#fff")},
 box(){return{x:this.x-this.r*.8,y:this.y-this.r*.8,w:this.r*1.6,h:this.r*1.6}},
 draw(b){g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(b.rot);circ(0,0,b.r+1,"#1d1a22");circ(0,0,b.r,b.hit>0?"#fff":"#eef4f8");circ(-b.r*.3,-b.r*.3,b.r*.45,"#ffffff");for(let k=0;k<3;k++){const a=k*2.1;rect(Math.cos(a)*b.r*.6-1,Math.sin(a)*b.r*.6-1,3,2,"#c6d8e4")}g.restore()}})}
// 受到伤害时雪球会缩小
const _snowHit=(o,d)=>{};
function icicle(x,delay,pink){EB.push({x,y:-12,vy:0,r:5,pink,life:delay+3,keep:0,
 upd(b,dt){if(b.t<delay)return;b.vy+=900*dt;b.y+=b.vy*dt;if(b.y>FLOOR-6){b.dead=true;SFX.sugar();burst(b.x,FLOOR,6,{cols:["#cfe6f2","#fff"],ang:-1.57,spread:1.2,s0:40,s1:120})}},
 draw(b){if(b.t<delay){if(Math.floor(b.t*14)%2){rect(b.x-1,0,2,6,"#fff");g.globalAlpha=.3;rect(b.x-1,0,2,FLOOR,"#bfe4ff");g.globalAlpha=1}return}
  g.fillStyle="#1d1a22";g.beginPath();g.moveTo(b.x-5,b.y-14);g.lineTo(b.x+5,b.y-14);g.lineTo(b.x,b.y+6);g.fill();g.fillStyle=b.pink?"#ff8fc8":"#bfe4ff";g.beginPath();g.moveTo(b.x-4,b.y-13);g.lineTo(b.x+4,b.y-13);g.lineTo(b.x,b.y+4);g.fill();rect(b.x-2,b.y-12,1,8,"#fff")}})}
function snowLob(x,y,tx){const T=1/B.spd,vx=(tx-x)/T,gr=520,vy=(FLOOR-8-y-.5*gr*T*T)/T;EB.push({x,y,vx,vy,gr,r:7,life:4,rot:0,
 upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=dt*8;if(b.y>=FLOOR-7&&b.vy>0){b.dead=true;b.boom=1}},
 onDie(b){if(!b.boom)return;SFX.crumble();burst(b.x,FLOOR,10,{cols:["#fff","#dfeaf2"],ang:-1.57,spread:1,s0:60,s1:150});for(const s of[-1,-.4,.4,1])EB.push({x:b.x,y:FLOOR-6,vx:s*130,vy:-180-Math.abs(s)*60,gr:600,r:3,life:2,c:"#eef4f8",draw(q){rect(q.x-3,q.y-3,6,6,"#1d1a22");rect(q.x-2,q.y-2,4,4,"#eef4f8")}})},
 draw(b){circ(b.x,b.y,b.r+1,"#1d1a22");circ(b.x,b.y,b.r,"#eef4f8");circ(b.x-2,b.y-2,3,"#fff")}})}
function snowMinion(){SFX.jump();EB.push({x:B.x-40,y:FLOOR,vx:-60,vy:-260,gr:800,r:7,life:9,keep:0,tgt:1,hp:10,jt:.6,
 upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>=FLOOR){b.y=FLOOR;b.vy=0;b.jt-=dt;if(b.jt<=0){b.jt=rnd(.5,.9);b.vy=-rnd(220,300);b.vx=(P.x<b.x?-1:1)*rnd(50,90)}}if(b.hit>0)b.hit-=dt;if(b.x<-30||b.x>VW+30)b.dead=true},
 onKill(){this.dead=true;SFX.crumble();burst(this.x,this.y-8,10,{cols:["#fff","#e5612f"],s0:40,s1:120})},
 box(){return{x:this.x-6,y:this.y-16,w:12,h:16}},
 draw(b){const w=b.hit>0;circ(b.x,b.y-5,6,"#1d1a22");circ(b.x,b.y-5,5,w?"#fff":"#eef4f8");circ(b.x,b.y-13,4,"#1d1a22");circ(b.x,b.y-13,3,w?"#fff":"#f6f9fc");rect(b.x-2,b.y-14,1,1,"#1d1a22");rect(b.x+1,b.y-14,1,1,"#1d1a22");rect(b.x-4,b.y-11,2,1,"#e5612f")}})}
function iceCrack(x,delay){SN.cracks.push({x,t:-delay})}
const ATK5={
 roll(a){a.d=1.8;if(a.t<.45){B.lean=-.1;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;snowRoll(B.phase===2)}},
 ice(a){a.d=1.9;if(!a.s){a.s=1;B.sy=1.08;SFX.tele();const n=B.mod==="rage"?6:5,pk=ri(0,n-1);const xs=[clamp(P.x,12,440)];while(xs.length<n){const x=rnd(12,440);if(xs.every(o=>Math.abs(o-x)>30))xs.push(x)}xs.forEach((x,i)=>icicle(x,.55+i*.12,i===pk))}},
 lob(a){a.d=1.7;if(a.t<.35){B.sy=1.06;if(!a.tl){a.tl=1;SFX.tele()}}else if(a.s<2&&a.t>.35+a.s*.4){snowLob(B.x-40,B.y-110,clamp(P.x+(a.s?40:-20)+P.vx*.4,12,330));a.s++;SFX.throwS()}},
 minion(a){a.d=1.6;if(a.s<2&&a.t>.3+a.s*.5){snowMinion();a.s++}},
 crack(a){a.d=2;if(a.t<.4){B.sy=1.1;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;B.sy=.8;B.sx=1.2;SFX.rock();shake(5);const xs=[clamp(P.x,20,340)];while(xs.length<4){const x=rnd(20,340);if(xs.every(o=>Math.abs(o-x)>40))xs.push(x)}xs.forEach((x,i)=>iceCrack(x,.1+i*.15))}},
 rollball(a,dt){a.d=4.2;const b=B;if(!a.s){a.s=1;a.vx=-260*b.spd;SFX.roar()}b.x+=a.vx*dt;b.rot+=a.vx/34*dt;if(b.x<40&&a.vx<0||b.x>440&&a.vx>0){a.vx=-a.vx;SFX.boom();shake(6);for(let i=0;i<3;i++)icicle(rnd(20,460),.3+i*.1,i===1)}if(a.t>a.d-.4)b.x=lerp(b.x,396,.08)}};
function snowUpdate(dt){const b=B;b.t+=dt;b.hit=Math.max(0,b.hit-dt);b.hitCD=Math.max(0,(b.hitCD||0)-dt);b.sx=lerp(b.sx,1,Math.min(1,dt*8));b.sy=lerp(b.sy,1,Math.min(1,dt*8));b.lean=lerp(b.lean,0,Math.min(1,dt*6));b.bob+=dt;
 // 冰刺：先出裂纹 .7 秒，再冒出来 .6 秒
 for(const c of SN.cracks){c.t+=dt;if(c.t>.7&&c.t<1.3){if(!c.f){c.f=1;SFX.crumble()}if(overlap(pBox(P),{x:c.x-8,y:FLOOR-28,w:16,h:28})&&P.inv<=0&&P.superT<=0)playerHurt()}}SN.cracks=SN.cracks.filter(c=>c.t<1.4);
 // 二阶段暴风雪：风向来回换
 if(b.phase===2&&b.state==="fight"){SN.wt=(SN.wt||0)+dt;if(SN.wt>4.5){SN.wt=0;SN.wdir*=-1;pop(VW/2,60,SN.wdir>0?"风往右吹！":"风往左吹！","#dfeaf2")}b.wind=lerp(b.wind,SN.wdir*70,dt*1.5)}else if(b.phase!==2)b.wind=lerp(b.wind,b.mod==="wind"?Math.sin(b.t*.5)*40:0,dt*2);
 for(const s of SOL)if(s.float){s.ph+=dt;const ny=s.by+Math.sin(s.ph*1.2)*5;s.vy=(ny-s.y)/dt;s.y=ny}
 if(b.state==="ko"){b.koT+=dt;SN.ball=0;if(Math.random()<dt*14){const hb=b.hurtBox();const x=rnd(hb.x,hb.x+hb.w),y=rnd(hb.y,hb.y+hb.h);burst(x,y,8,{cols:["#fff","#bfe4ff","#e9b44c"],s0:40,s1:160});ring(x,y,ri(8,18),"#fff",.3,2);if(Math.random()<.5)SFX.crumble()}b.y+=dt*(b.koT>1.2?40:4);return}
 if(b.state==="intro")return;
 if(SN.ball&&b.state==="fight"&&overlap(pBox(P),b.hurtBox())&&P.inv<=0&&P.superT<=0)playerHurt();
 if(b.state==="trans"){snowTrans(dt);return}
 if(b.atk){b.atk.t+=dt;b.atk.f(b.atk,dt);if(b.atk.t>=b.atk.d){b.atk=null;b.cd=rnd(.5,.9)/b.spd}return}
 b.cd-=dt;if(b.cd>0)return;
 const pool=b.phase===1?["roll","ice","lob"]:b.phase===2?["minion","crack","roll","ice"]:["rollball","ice","rollball","lob"];
 const k=pick(pool.filter(x=>x!==b.lastAtk||b.phase===3));b.lastAtk=k;b.atk={k,t:0,d:1,f:ATK5[k],s:0}}
function snowTrans(dt){const b=B;shake(2);
 if(b.phase===2){if(b.t>.4&&!b.bz){b.bz=1;SFX.wave();pop(VW/2,60,"暴风雪来了！","#dfeaf2")}if(b.t>2){b.state="fight";b.cd=.8;SN.wt=0}}
 if(b.phase===3){b.wind=lerp(b.wind,0,dt*3);if(b.t>.5&&!b.bl){b.bl=1;SN.ball=1;SFX.roar();flash(.3,"#eaf6ff");SOL.push({x:70,y:180,w:70,float:1,by:180,ph:0,oneway:true,grip:1},{x:300,y:168,w:70,float:1,by:168,ph:2,oneway:true,grip:1});pop(VW/2,60,"雪王团成了大雪球！跳到冰台上！","#dfeaf2")}if(b.t>2.2){b.state="fight";b.cd=.5}}}

/* ---------- 画面 ---------- */
function snowBack(){const px=P?(P.x-240)*.03:0;g.drawImage(SP.bg_snow,Math.round(-8-px),0,VW+16,VH);
 if(B&&B.phase===2&&B.state!=="ko"){g.globalAlpha=.18;rect(0,0,VW,VH,"#eaf4fa");g.globalAlpha=1}}
function snowGround(){rect(0,FLOOR,VW,VH-FLOOR,"#1d1a22");rect(0,FLOOR+1,VW,VH-FLOOR,"#9fc6dc");for(let x=0;x<VW;x+=24)rect(x+((x*7)%9),FLOOR+5+((x*13)%10),14,1,"#cfe6f2");rect(0,FLOOR,VW,2,"#eaf6fc");
 // 冰面反光
 g.globalAlpha=.35;for(let i=0;i<6;i++){const x=((i*90+G.t*14)%(VW+60))-30;g.fillStyle="#fff";g.beginPath();g.moveTo(x,FLOOR+2);g.lineTo(x+18,FLOOR+2);g.lineTo(x+10,VH);g.lineTo(x-8,VH);g.fill()}g.globalAlpha=1;
 for(const s of SOL)if(s.float){rect(s.x-1,s.y-1,s.w+2,9,"#1d1a22");rect(s.x,s.y,s.w,7,"#bfe4ff");rect(s.x,s.y,s.w,2,"#fff");g.fillStyle="#1d1a22";g.beginPath();g.moveTo(s.x+6,s.y+7);g.lineTo(s.x+s.w/2,s.y+20);g.lineTo(s.x+s.w-6,s.y+7);g.fill();g.fillStyle="#9fc6dc";g.beginPath();g.moveTo(s.x+8,s.y+7);g.lineTo(s.x+s.w/2,s.y+18);g.lineTo(s.x+s.w-8,s.y+7);g.fill()}
 for(const c of SN.cracks){if(c.t<0)continue;if(c.t<.7){g.strokeStyle="#1d1a22";g.lineWidth=1;g.beginPath();g.moveTo(c.x-8,FLOOR+1);g.lineTo(c.x-2,FLOOR+3);g.lineTo(c.x+3,FLOOR+1);g.lineTo(c.x+8,FLOOR+3);g.stroke();if(Math.floor(c.t*14)%2){g.globalAlpha=.4;rect(c.x-8,FLOOR-28,16,28,"#bfe4ff");g.globalAlpha=1}}
  else if(c.t<1.3){const k=Math.min(1,(c.t-.7)/.08);for(const dx of[-5,0,5]){const h=(dx?18:28)*k;g.fillStyle="#1d1a22";g.beginPath();g.moveTo(c.x+dx-4,FLOOR);g.lineTo(c.x+dx,FLOOR-h-1);g.lineTo(c.x+dx+4,FLOOR);g.fill();g.fillStyle="#cfe6f2";g.beginPath();g.moveTo(c.x+dx-3,FLOOR);g.lineTo(c.x+dx,FLOOR-h);g.lineTo(c.x+dx+3,FLOOR);g.fill()}}}}
function snowFront(){if(B&&(B.phase===2||B.phase===3)){g.globalAlpha=.8;for(let i=0;i<80;i++){const x=((i*53+G.t*(60+B.wind*2))%VW+VW)%VW,y=(i*37+G.t*(80+i%5*20))%VH;rect(x,y,i%3?1:2,i%3?1:2,"#ffffff")}g.globalAlpha=1}}
function snowBossDraw(){const b=B;
 if(SN.ball&&!b.dead){g.save();g.translate(Math.round(b.x),Math.round(b.y-34));g.rotate(b.rot);circ(0,0,35,"#1d1a22");circ(0,0,34,b.hit>0?"#fff":"#eef4f8");circ(-10,-10,14,"#ffffff");for(let k=0;k<5;k++){const a=k*1.25;rect(Math.cos(a)*22-2,Math.sin(a)*22-1,5,3,"#c6d8e4")}g.restore();
  // 王冠露在外面
  const cx=b.x+Math.sin(b.rot)*20,cy=b.y-34-Math.cos(b.rot)*30;g.fillStyle="#1d1a22";g.beginPath();g.moveTo(cx-9,cy+3);g.lineTo(cx-9,cy-6);g.lineTo(cx-4,cy-2);g.lineTo(cx,cy-9);g.lineTo(cx+4,cy-2);g.lineTo(cx+9,cy-6);g.lineTo(cx+9,cy+3);g.fill();g.fillStyle="#e9dcc0";g.beginPath();g.moveTo(cx-8,cy+2);g.lineTo(cx-8,cy-4);g.lineTo(cx-4,cy-1);g.lineTo(cx,cy-7);g.lineTo(cx+4,cy-1);g.lineTo(cx+8,cy-4);g.lineTo(cx+8,cy+2);g.fill();return}
 let im=SP.boss5;if(b.state==="trans"&&Math.floor(G.t*20)%2)im=SP.boss5_r;if(b.dead&&Math.floor(G.t*16)%2)im=SP.boss5_w;
 const br=Math.sin(b.bob*2.4)*.025,o={sx:b.sx*(1-br),sy:b.sy*(1+br),rot:b.lean,alpha:b.dead?clamp(1-(b.koT-1.4),0,1):1};spr(im,b.x,b.y,o);if(b.hit>0&&!b.dead)spr(SP.boss5_w,b.x,b.y,Object.assign({},o,{alpha:.45}))}
