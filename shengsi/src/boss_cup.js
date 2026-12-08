/* ============ 隐藏 Boss：茶杯精（宝藏岛） ============
   沙洲尽头的宝藏岛上，一只笑眯眯的茶杯请你喝下午茶——喝不完不准走
   一阶段（100%–66%）：方糖弹弹（落地会弹，粉的能弹反）、泼茶（一串茶珠抛物线）、勺子横扫（低的跳、高的蹲）
   二阶段（66%–30%）：茶杯飞起来倒茶——一道茶柱慢慢追着你；茶包吊在空中来回荡；天上掉下两块饼干当平台
   三阶段（30%–0）：茶开了！茶杯满场蹦（看地上影子躲）；沙滩冒蒸汽（先冒小泡）；粉色泡泡往上飘 */
const CUP={cookies:[],bags:[],vents:[],stream:null,boil:0};
function cupReset(){SOL=[{x:0,y:FLOOR,w:VW,oneway:false,sand:1}];CUP.cookies=[];CUP.bags=[];CUP.vents=[];CUP.stream=null;CUP.boil=0}
function newBoss4(mod){const max=Math.round(1800*(mod==="rage"?1.12:1));
 return{id:"cup",n:"茶杯精",max,hp:max,phase:1,x:390,y:FLOOR,baseY:FLOOR,state:"intro",t:0,cd:1.4,hit:0,sx:1,sy:1,lean:0,wind:0,mod,spd:mod==="rage"?1.2:1,dead:false,koT:0,bob:0,lastAtk:"",
  hurtBox(){return{x:this.x-48,y:this.y-112,w:96,h:104}},parryables(){return[]},targets(){return[]}}}

function sugar(x,y,vx,pink){EB.push({x,y,vx,vy:-rnd(160,240),gr:640,r:6,pink,life:6,rot:0,
 upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=dt*7;if(b.y>FLOOR-b.r&&b.vy>0){b.y=FLOOR-b.r;b.vy=-Math.max(200,Math.abs(b.vy)*.78);SFX.sugar();smoke(b.x,FLOOR,1,"#f3ead6")}if(b.x<-20)b.dead=true},
 draw(b){g.save();g.translate(Math.round(b.x),Math.round(b.y));g.rotate(b.rot);rect(-7,-7,14,14,"#160f1c");rect(-6,-6,12,12,b.pink?"#ff8fc8":"#fbf6ea");rect(-6,-6,12,3,b.pink?"#ffd1ea":"#fff");rect(2,2,3,3,b.pink?"#c2508c":"#d8cfbd");g.restore()}})}
function teaDrop(x,y,vx,vy){EB.push({x,y,vx,vy,gr:520,r:4,life:4,
 upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y>FLOOR-2){b.dead=true;burst(b.x,FLOOR,3,{cols:["#a8642c","#d89a5a"],ang:-1.57,spread:1,s0:30,s1:70})}},
 draw(b){circ(b.x,b.y,b.r+1,"#160f1c");circ(b.x,b.y,b.r,"#b8763a");rect(b.x-2,b.y-3,2,2,"#f2c48a")}})}
function spoon(high){const y=high?FLOOR-30:FLOOR-8;SFX.tele();EB.push({x:VW+60,y,r:0,keep:1,life:1.9,high,
 upd(b,dt){if(b.t>.7){if(!b.f){b.f=1;SFX.dash()}b.x-=520*B.spd*dt}},
 box(){return this.t>.7?{x:this.x-60,y:this.y-4,w:120,h:8}:{x:-99,y:-99,w:0,h:0}},
 draw(b){if(b.t<.7){if(Math.floor(b.t*14)%2){g.globalAlpha=.6;rect(0,b.y-1,VW,2,"#e5191c");g.globalAlpha=1}txt(b.high?"蹲！":"跳！",VW/2-40,b.y-22,{c:"#e5191c",align:"center",thick:true});return}
  rect(b.x-62,b.y-3,92,6,"#160f1c");rect(b.x-61,b.y-2,90,4,"#cfd6de");rect(b.x-61,b.y-2,90,1,"#fff");g.fillStyle="#160f1c";g.beginPath();g.ellipse(b.x+38,b.y,16,9,0,0,7);g.fill();g.fillStyle="#cfd6de";g.beginPath();g.ellipse(b.x+38,b.y,15,8,0,0,7);g.fill();g.fillStyle="#b8763a";g.beginPath();g.ellipse(b.x+38,b.y+1,11,5,0,0,7);g.fill()}})}
function bubbleUp(x,pink){EB.push({x,y:FLOOR,vx:0,vy:-rnd(50,70),r:6,pink,life:6,ph:rnd(0,6),
 upd(b,dt){b.y+=b.vy*dt;b.x+=Math.sin(b.t*3+b.ph)*30*dt;if(b.y<-20)b.dead=true},
 draw(b){const c=b.pink?"#ff8fc8":"#e8c69a";circ(b.x,b.y,b.r+1,"#160f1c");circ(b.x,b.y,b.r,c);g.globalAlpha=.5;circ(b.x,b.y,b.r-2,"#fff4e0");g.globalAlpha=1;rect(b.x-3,b.y-4,2,2,"#fff")}})}

const ATK4={
 sugar(a){a.d=1.9;if(a.t<.35){B.sy=1.08;if(!a.tl){a.tl=1;SFX.tele()}}else if(a.s<3&&a.t>.35+a.s*.3){sugar(B.x-40,B.y-110,-rnd(110,190)*B.spd,a.s===1);a.s++;SFX.sugar()}},
 splash(a){a.d=1.7;if(a.t<.45){B.lean=-.14;if(!a.tl){a.tl=1;SFX.tele()}}else if(!a.s){a.s=1;SFX.pour();B.lean=-.3;const n=B.mod==="rage"?8:6;for(let i=0;i<n;i++)teaDrop(B.x-46,B.y-108,-rnd(90,300)*B.spd,-rnd(120,300))}},
 spoonLo(a){a.d=2;if(!a.s){a.s=1;spoon(false)}},
 spoonHi(a){a.d=2;if(!a.s){a.s=1;spoon(true)}},
 pourBeam(a,dt){a.d=3.4;if(!a.s){a.s=1;CUP.stream={x:P.x,t:0,on:0};SFX.tele()}const S=CUP.stream;if(!S)return;S.t+=dt;if(S.t>.8&&!S.on){S.on=1;SFX.pour()}S.x+=clamp(P.x-S.x,-1,1)*(S.on?62:0)*B.spd*dt;if(a.t>3.2)CUP.stream=null},
 bags(a){a.d=1.2;if(!a.s){a.s=1;SFX.throwS();const xs=[rnd(70,160),rnd(240,340)];CUP.bags=xs.map((x,i)=>({x,ph:i*1.6,t:0,L:rnd(110,150)}))}},
 hop(a,dt){a.d=3.1;const b=B;if(!a.s){a.s=1;a.n=0;a.x0=b.x}const per=.9,k=a.t/per,i=Math.floor(k);if(i>=3){b.y=CUP.base;return}
  if(i!==a.n){a.n=i;b.y=CUP.base;b.sy=.75;b.sx=1.25;SFX.boom();shake(6);burst(b.x,CUP.base,14,{cols:["#e8d3a0","#cdb07a"],ang:-1.57,spread:1.3,s0:60,s1:160});for(const s of[-1,1])sugar(b.x+s*30,CUP.base-20,s*rnd(60,120),false)}
  if(a.n===i&&!a["tx"+i]){a["tx"+i]=clamp(P.x+(P.x<b.x?-10:10),60,420);a["fx"+i]=b.x}
  const u=k-i;b.x=lerp(a["fx"+i],a["tx"+i],u);b.y=CUP.base-Math.sin(u*Math.PI)*120;b.rot=(u-.5)*.6},
 vent(a){a.d=2.2;if(!a.s){a.s=1;SFX.tele();const xs=[clamp(P.x,20,440)];while(xs.length<3){const x=rnd(20,440);if(xs.every(o=>Math.abs(o-x)>50))xs.push(x)}CUP.vents.push(...xs.map((x,i)=>({x,t:-i*.25})))}},
 bubbles(a){a.d=1.8;if(a.s<4&&a.t>a.s*.3){bubbleUp(rnd(30,VW-30),a.s===2);a.s++}}};

function cupUpdate(dt){const b=B;b.t+=dt;b.hit=Math.max(0,b.hit-dt);b.hitCD=Math.max(0,(b.hitCD||0)-dt);b.sx=lerp(b.sx,1,Math.min(1,dt*8));b.sy=lerp(b.sy,1,Math.min(1,dt*8));b.lean=lerp(b.lean,0,Math.min(1,dt*5));b.bob+=dt;b.rot=lerp(b.rot||0,0,Math.min(1,dt*6));
 // 茶柱
 const S=CUP.stream;if(S&&S.on){const box={x:S.x-7,y:0,w:14,h:FLOOR};if(overlap(pBox(P),box)&&P.inv<=0&&P.superT<=0)playerHurt();if(Math.random()<.6)burst(S.x,FLOOR,1,{cols:["#b8763a","#d89a5a"],ang:-1.57,spread:1.2,s0:40,s1:120})}
 // 茶包：吊在空中荡
 for(const g_ of CUP.bags){g_.t+=dt;g_.ph+=dt*1.6;const ax=g_.x,ay=0,bx=ax+Math.sin(g_.ph)*60,by=ay+g_.L;g_.bx=bx;g_.by=by;if(overlap(pBox(P),{x:bx-9,y:by-8,w:18,h:18})&&P.inv<=0&&P.superT<=0)playerHurt()}
 CUP.bags=CUP.bags.filter(g_=>g_.t<6);
 // 蒸汽口
 for(const v of CUP.vents){v.t+=dt;if(v.t>0&&v.t<.8){if(Math.random()<.4)burst(v.x+rnd(-5,5),FLOOR,1,{cols:["#fff"],ang:-1.57,spread:.4,s0:20,s1:50,gr:-30})}
  else if(v.t>=.8&&v.t<1.5){if(!v.f){v.f=1;SFX.pour()}if(overlap(pBox(P),{x:v.x-9,y:FLOOR-90,w:18,h:90})&&P.inv<=0&&P.superT<=0)playerHurt()}}
 CUP.vents=CUP.vents.filter(v=>v.t<1.6);
 // 饼干平台慢慢左右飘
 for(const c of CUP.cookies){c.ph+=dt;const nx=c.bx+Math.sin(c.ph*.8)*22;c.vx=(nx-c.x)/dt;c.x=nx}
 if(b.state==="ko"){b.koT+=dt;if(Math.random()<dt*14){const hb=b.hurtBox();const x=rnd(hb.x,hb.x+hb.w),y=rnd(hb.y,hb.y+hb.h);burst(x,y,8,{cols:["#fff","#b8763a","#ffe2a0"],s0:40,s1:160});ring(x,y,ri(8,18),"#fff",.3,2);if(Math.random()<.5)SFX.boom()}b.y+=dt*(b.koT>1.2?40:4);return}
 if(b.state==="intro"){CUP.base=FLOOR;return}
 if(b.state==="trans"){cupTrans(dt);return}
 if(b.phase===2&&!(b.atk&&b.atk.k==="hop")){b.y=lerp(b.y,FLOOR-70+Math.sin(b.t*1.5)*8,Math.min(1,dt*2));b.x=lerp(b.x,330+Math.sin(b.t*.6)*90,Math.min(1,dt*.8))}
 if(b.atk){b.atk.t+=dt;b.atk.f(b.atk,dt);if(b.atk.t>=b.atk.d){b.atk=null;b.cd=rnd(.5,.95)/b.spd}return}
 b.cd-=dt;if(b.cd>0)return;
 const pool=b.phase===1?["sugar","splash","spoonLo","spoonHi"]:b.phase===2?["pourBeam","bags","sugar","splash"]:["hop","vent","bubbles","hop"];
 const k=pick(pool.filter(x=>x!==b.lastAtk));b.lastAtk=k;b.atk={k,t:0,d:1,f:ATK4[k],s:0}}
function cupTrans(dt){const b=B;shake(2);
 if(b.phase===2){b.y=lerp(b.y,FLOOR-70,Math.min(1,dt*1.5));if(b.t>.6&&!b.ck){b.ck=1;SFX.rock();CUP.cookies=[{x:90,y:186,w:56,bx:90,ph:0,oneway:true,cookie:1},{x:250,y:168,w:56,bx:250,ph:2,oneway:true,cookie:1}];SOL.push(...CUP.cookies)}if(b.t>2.2){b.state="fight";b.cd=.8}}
 if(b.phase===3){b.y=lerp(b.y,FLOOR,Math.min(1,dt*3));CUP.base=FLOOR;CUP.boil=Math.min(1,CUP.boil+dt);CUP.stream=null;CUP.bags=[];if(b.t>.5&&!b.bl){b.bl=1;SFX.pour();flash(.3,"#fff4e0")}if(b.t>2.2){b.state="fight";b.cd=.6}}}

/* ---------- 画面 ---------- */
function cupBack(){const px=P?(P.x-240)*.03:0;g.drawImage(SP.beach,Math.round(-8-px),0,VW+16,VH)}
function cupGround(){rect(0,FLOOR,VW,VH-FLOOR,"#160f1c");rect(0,FLOOR+1,VW,VH-FLOOR,"#d9bd86");for(let x=0;x<VW;x+=7)rect(x+((x*13)%5),FLOOR+4+((x*7)%9),2,1,"#b99a64");rect(0,FLOOR,VW,2,"#f0dcae");
 // 宝箱（装饰）
 const cx=36,cy=FLOOR;rect(cx-13,cy-16,26,16,"#160f1c");rect(cx-12,cy-15,24,15,"#8a5a3a");rect(cx-12,cy-15,24,4,"#a8743e");rect(cx-2,cy-11,4,5,"#e9b44c");
 for(const s of SOL)if(s.cookie){const cx=s.x+s.w/2,cy=s.y+5;g.fillStyle="#160f1c";g.beginPath();g.ellipse(cx,cy,s.w/2+1,8,0,0,7);g.fill();g.fillStyle="#c98b45";g.beginPath();g.ellipse(cx,cy,s.w/2,7,0,0,7);g.fill();g.fillStyle="#e8b46a";g.beginPath();g.ellipse(cx,cy-2,s.w/2-3,4,0,0,7);g.fill();for(let k=-2;k<=2;k++)rect(cx+k*9-1,cy-2+(k%2?2:0),3,2,"#5a3a26")}
 for(const v of CUP.vents){if(v.t<0)continue;if(v.t<.8){circ(v.x,FLOOR-1,3,"#fff")}else if(v.t<1.5){const h=90*Math.min(1,(v.t-.8)/.12);g.globalAlpha=.75;for(let k=0;k<h;k+=8)circ(v.x+Math.sin(k*.3+G.t*20)*3,FLOOR-k,7+k*.04,"#f8f4ee");g.globalAlpha=1}}}
function cupFront(){const S=CUP.stream;if(S){if(!S.on){if(Math.floor(S.t*14)%2){g.globalAlpha=.5;rect(S.x-1,0,2,FLOOR,"#e5191c");g.globalAlpha=1}}else{rect(S.x-7,0,14,FLOOR,"#160f1c");rect(S.x-6,0,12,FLOOR,"#b8763a");rect(S.x-3,0,3,FLOOR,"#e0a66a");for(let y=(G.t*300)%20;y<FLOOR;y+=20)rect(S.x+1,y,2,6,"#f2c48a")}}
 for(const g_ of CUP.bags){if(g_.bx==null)continue;g.strokeStyle="#f3ead6";g.lineWidth=1;g.beginPath();g.moveTo(g_.x,0);g.lineTo(g_.bx,g_.by);g.stroke();rect(g_.bx-9,g_.by-8,18,18,"#160f1c");rect(g_.bx-8,g_.by-7,16,16,"#e8dcc4");rect(g_.bx-8,g_.by+3,16,6,"#a8642c");rect(g_.bx-3,g_.by-13,6,6,"#c8323a")}
 if(CUP.boil>0){g.globalAlpha=.15*CUP.boil;rect(0,0,VW,VH,"#ff9a6a");g.globalAlpha=1}}
function cupBossDraw(){const b=B;let im=SP.boss4;if(b.state==="trans"&&Math.floor(G.t*20)%2)im=SP.boss4_r;if(b.dead&&Math.floor(G.t*16)%2)im=SP.boss4_w;
 const br=Math.sin(b.bob*3)*.03;if(b.y<(CUP.base||FLOOR)-4){g.globalAlpha=.35;g.fillStyle="#000";g.beginPath();g.ellipse(b.x,FLOOR,36*(1-(FLOOR-b.y)/240),4,0,0,7);g.fill();g.globalAlpha=1}
 const o={sx:b.sx*(1-br),sy:b.sy*(1+br),rot:b.lean+(b.rot||0),alpha:b.dead?clamp(1-(b.koT-1.4),0,1):1};spr(im,b.x,b.y,o);if(b.hit>0&&!b.dead)spr(SP.boss4_w,b.x,b.y,Object.assign({},o,{alpha:.45}));
 // 冒热气
 if(!b.dead&&Math.random()<(b.phase===3?.5:.15))smoke(b.x+rnd(-30,20),b.y-116,1,"#f6f2ea")}
