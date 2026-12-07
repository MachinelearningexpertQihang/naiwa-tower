/* ============ Boss：雷霆奶蛙（水墨山河） ============
   一阶段（100%–66%）：站在右边山崖。墨点落雷（地上先晕开墨点）、弹跳雷球（粉的能弹反）、闪电鞭（低的要跳、高的要蹲）
   二阶段（66%–30%）：泼墨！半边画面被墨盖住几秒；它踩着云在天上飞，下墨雨（留出空隙）、俯冲（先亮高度线）
   三阶段（30%–0）：黑云压顶。地面会通电（先冒火花），要跳到两朵云上；旋转雷光（带缺口）、粉色雷球 */
const INK={dark:0,blot:null,elec:0,elecT:0};
function inkReset(){SOL=[{x:0,y:FLOOR,w:VW,oneway:false,rock:1}];INK.dark=0;INK.blot=null;INK.elec=0;INK.elecT=0}
function newBoss2(mod){const max=Math.round(1550*(mod==="rage"?1.12:1)*(R.fight>1?1+(R.fight-1)*.12:1));
 return{id:"ink",n:"雷霆奶蛙",max,hp:max,phase:1,x:402,y:FLOOR,baseY:FLOOR,state:"intro",t:0,cd:1.6,hit:0,sx:1,sy:1,lean:0,wind:0,mod,spd:mod==="rage"?1.2:1,dead:false,koT:0,bob:0,fly:0,lastAtk:"",
  hurtBox(){return{x:this.x-40,y:this.y-128,w:80,h:118}},parryables(){return[]},targets(){return[]}}}

/* ---------- 子弹 ---------- */
function inkStrike(x,delay){EB.push({x,y:FLOOR,r:0,keep:1,life:delay+.35,
 upd(b,dt){if(b.t>delay&&!b.f){b.f=1;SFX.thunder();shake(4);flash(.18,"#eef3ff");burst(b.x,FLOOR,10,{cols:["#1a1a22","#3a3a48","#fff"],ang:-1.57,spread:1.2,s0:60,s1:170})}},
 box(){return this.t>delay&&this.t<delay+.22?{x:this.x-8,y:0,w:16,h:VH}:{x:-99,y:-99,w:0,h:0}},
 draw(b){if(b.t<delay){const k=b.t/delay;g.globalAlpha=.25+.55*k;for(let i=0;i<5;i++)circ(b.x+Math.sin(i*2.4)*k*10,FLOOR-1,2+k*7-i,"#1a1a22");g.globalAlpha=1;if(Math.floor(b.t*16)%2){g.globalAlpha=.35;rect(b.x-1,0,2,FLOOR,"#2a2a38");g.globalAlpha=1}}
  else{let x=b.x,y=0;g.strokeStyle="#1a1a22";g.lineWidth=7;g.beginPath();g.moveTo(x,0);while(y<FLOOR){y+=ri(10,22);x=b.x+rnd(-7,7);g.lineTo(x,y)}g.stroke();g.strokeStyle="#fff";g.lineWidth=2;g.stroke()}}})}
function orb(x,y,vx,pink){EB.push({x,y,vx,vy:-rnd(120,200),gr:620,r:6,pink,life:6,bounce:0,
 upd(b,dt){b.vy+=b.gr*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const fl=b.fl||FLOOR;if(b.y>fl-b.r&&b.vy>0){b.y=fl-b.r;b.vy=-Math.max(220,Math.abs(b.vy)*.82);b.bounce++;SFX.hit()}},
 draw(b){const c=b.pink?"#ff8fc8":"#bfe4ff";circ(b.x,b.y,b.r+1,"#1a1a22");circ(b.x,b.y,b.r,c);for(let i=0;i<4;i++){const a=G.t*9+i*1.57;rect(b.x+Math.cos(a)*(b.r+2)-1,b.y+Math.sin(a)*(b.r+2)-1,2,2,"#fff")}rect(b.x-2,b.y-3,2,2,"#fff")}})}
function whip(high){const y=high?FLOOR-30:FLOOR-9;SFX.tele();EB.push({x:0,y,r:0,keep:1,life:1.15,
 upd(b,dt){if(b.t>.7&&!b.f){b.f=1;SFX.thunder();shake(4)}},
 box(){return this.t>.7&&this.t<.95?{x:0,y:this.y-4,w:B.x-30,h:8}:{x:-99,y:-99,w:0,h:0}},
 draw(b){if(b.t<.7){if(Math.floor(b.t*14)%2){g.globalAlpha=.6;rect(0,b.y-1,B.x-30,2,"#e5191c");g.globalAlpha=1}txt(high?"蹲！":"跳！",VW/2-60,b.y-22,{c:"#e5191c",align:"center",thick:true})}
  else if(b.t<.95){g.strokeStyle="#1a1a22";g.lineWidth=6;g.beginPath();let x=B.x-30;g.moveTo(x,b.y);while(x>0){x-=ri(10,18);g.lineTo(x,b.y+rnd(-4,4))}g.stroke();g.strokeStyle="#fff";g.lineWidth=2;g.stroke()}}})}
function inkDrop(x){EB.push({x,y:-10,vx:0,vy:rnd(150,190),r:4,life:4,draw(b){rect(b.x-3,b.y-7,6,10,"#1a1a22");rect(b.x-2,b.y-9,4,3,"#1a1a22");rect(b.x-1,b.y-4,2,3,"#4a4a5a")},
 upd(b,dt){b.y+=b.vy*dt;if(b.y>FLOOR-3){b.dead=true;burst(b.x,FLOOR,4,{cols:["#1a1a22"],ang:-1.57,spread:1.2,s0:30,s1:80})}}})}
function spokes(){SFX.tele();const gap=rnd(0,6.283);EB.push({x:B.x,y:B.y-60,r:0,keep:1,life:3.4,a0:gap,
 upd(b,dt){b.x=B.x;b.y=B.y-60},
 box(){return{x:-99,y:-99,w:0,h:0}},
 hitP(b){if(b.t<.8)return false;const a=b.a0+(b.t-.8)*.9*B.spd;const px=P.x,py=P.y-12,ang=Math.atan2(py-b.y,px-b.x);for(let i=0;i<6;i++){if(i===0)continue;let d=ang-(a+i*1.047);while(d>3.14)d-=6.283;while(d<-3.14)d+=6.283;if(Math.abs(d)<.05)return true}return false},
 draw(b){const a=b.a0+Math.max(0,b.t-.8)*.9*B.spd;for(let i=1;i<6;i++){const aa=a+i*1.047,ex=b.x+Math.cos(aa)*560,ey=b.y+Math.sin(aa)*560;
  if(b.t<.8){if(Math.floor(b.t*14)%2){g.globalAlpha=.5;g.strokeStyle="#e5191c";g.lineWidth=1;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(ex,ey);g.stroke();g.globalAlpha=1}}
  else{g.strokeStyle="#1a1a22";g.lineWidth=6;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(ex,ey);g.stroke();g.strokeStyle="#e8f4ff";g.lineWidth=2;g.stroke()}}}})}

/* ---------- 出招表 ---------- */
const ATK2={
 strike(a){a.d=1.7;if(!a.s){a.s=1;B.sy=1.1;SFX.tele();const xs=[clamp(P.x,12,360)];const n=B.mod==="rage"?4:3;while(xs.length<n){const x=rnd(16,360);if(xs.every(o=>Math.abs(o-x)>40))xs.push(x)}xs.forEach((x,i)=>inkStrike(x,.75+i*.12))}},
 orbs(a){a.d=1.8;if(a.t<.4){B.lean=-.08;if(!a.tl){a.tl=1;SFX.tele()}}else if(a.s<3&&a.t>.4+a.s*.3){orb(B.x-40,B.y-90,-rnd(120,170),a.s===1);a.s++;tone(900,{type:"square",to:300,d:.1,v:.06})}},
 whipLo(a){a.d=1.5;if(!a.s){a.s=1;B.lean=.08;whip(false)}},
 whipHi(a){a.d=1.5;if(!a.s){a.s=1;B.lean=-.08;whip(true)}},
 rain(a){a.d=2.6;if(!a.s){a.s=1;a.gap=clamp(P.x+rnd(-60,60),40,440);SFX.tele()}if(a.t>.5&&a.t<2.2&&Math.random()<.6){const x=rnd(8,VW-8);if(Math.abs(x-a.gap)>34)inkDrop(x)}},
 dive(a,dt){a.d=2.2;if(!a.s){a.s=1;a.y=clamp(P.y-14,FLOOR-60,FLOOR-14);a.dir=B.x>240?-1:1;SFX.tele()}
  if(a.t<.8){a.warn=1}else if(a.t<1.8){a.warn=0;if(!a.go){a.go=1;SFX.dash()}const k=(a.t-.8);B.x+=a.dir*360*B.spd*dt;B.y=lerp(B.y,a.y+60,.2);if(Math.random()<.5)smoke(B.x,B.y-60,1,"#2a2a38")}
  else{B.x=clamp(B.x,60,420);B.y=lerp(B.y,FLOOR-70,.1)}},
 orb3(a){a.d=1.7;if(a.s<2&&a.t>.3+a.s*.4){orb(B.x,B.y-60,(P.x>B.x?1:-1)*rnd(100,150),a.s===0);a.s++}},
 spoke(a){a.d=3.6;if(!a.s){a.s=1;spokes()}},
 elec(a){a.d=3.2;if(!a.s){a.s=1;INK.elecT=0;INK.elec=1;pop(VW/2,70,"地面要通电了！跳到云上！","#bfe4ff");SFX.tele()}}};

function inkUpdate(dt){const b=B;b.t+=dt;b.hit=Math.max(0,b.hit-dt);b.hitCD=Math.max(0,(b.hitCD||0)-dt);b.sx=lerp(b.sx,1,Math.min(1,dt*8));b.sy=lerp(b.sy,1,Math.min(1,dt*8));b.lean=lerp(b.lean,0,Math.min(1,dt*6));b.bob+=dt;
 // 墨块慢慢散开
 if(INK.blot){INK.blot.t+=dt;if(INK.blot.t>INK.blot.d)INK.blot=null}
 // 地面通电：1 秒冒火花预警，然后 1.6 秒带电
 if(INK.elec){INK.elecT+=dt;if(INK.elecT>1&&INK.elecT<2.6){if(P.ground&&P.y>=FLOOR-1&&P.inv<=0&&P.superT<=0)playerHurt();if(Math.random()<.5)burst(rnd(0,VW),FLOOR,1,{cols:["#e8f4ff","#bfe4ff"],ang:-1.57,spread:1,s0:30,s1:90,gr:0})}else if(INK.elecT<1&&Math.random()<.3)burst(rnd(0,VW),FLOOR,1,{cols:["#fff"],ang:-1.57,spread:.6,s0:20,s1:50,gr:0});if(INK.elecT>2.6)INK.elec=0}
 for(const e of EB)if(e.hitP&&e.hitP(e)&&P.inv<=0&&P.superT<=0)playerHurt();
 for(const s of SOL)if(s.cloud){s.ph+=dt;const nx=s.bx+Math.sin(s.ph*.7)*26;s.vx=(nx-s.x)/dt;s.x=nx}
 if(b.state==="ko"){b.koT+=dt;if(Math.random()<dt*14){const hb=b.hurtBox();const x=rnd(hb.x,hb.x+hb.w),y=rnd(hb.y,hb.y+hb.h);burst(x,y,8,{cols:["#fff","#1a1a22","#bfe4ff"],s0:40,s1:160});ring(x,y,ri(8,18),"#1a1a22",.3,2);if(Math.random()<.5)SFX.boom()}b.y+=dt*(b.koT>1.2?50:4);return}
 if(b.state==="intro")return;
 if(b.state==="trans"){inkTrans(dt);return}
 if(b.phase>=2&&!(b.atk&&b.atk.k==="dive")){b.y=lerp(b.y,(b.phase===2?FLOOR-80:FLOOR-110)+Math.sin(b.t*1.6)*8,Math.min(1,dt*2));b.x=lerp(b.x,b.phase===2?300+Math.sin(b.t*.5)*120:250+Math.sin(b.t*.4)*170,Math.min(1,dt*.8))}
 if(b.atk){b.atk.t+=dt;b.atk.f(b.atk,dt);if(b.atk.t>=b.atk.d){b.atk=null;b.cd=rnd(.6,1.1)/b.spd}return}
 b.cd-=dt;if(b.cd>0)return;
 const pool=b.phase===1?["strike","orbs","whipLo","whipHi"]:b.phase===2?["rain","dive","orbs","strike"]:["spoke","orb3","strike","elec"];
 let k=pick(pool.filter(x=>x!==b.lastAtk));if(b.phase===2&&b.t-(b.blotT||0)>8){INK.blot={x:P.x<240?0:VW/2,t:0,d:3.2};b.blotT=b.t;SFX.splash();pop(VW/2,60,"泼墨！","#1a1a22")}
 b.lastAtk=k;b.atk={k,t:0,d:1,f:ATK2[k],s:0}}
function inkTrans(dt){const b=B;shake(2);
 if(b.phase===2){INK.dark=Math.min(.25,INK.dark+dt*.2);b.y=lerp(b.y,FLOOR-80,Math.min(1,dt*1.5));b.x=lerp(b.x,330,Math.min(1,dt*1.5));if(b.t>.4&&!b.sp){b.sp=1;INK.blot={x:0,t:0,d:1.6,full:1}}if(b.t>2.2){b.state="fight";b.cd=.8}}
 if(b.phase===3){INK.dark=Math.min(.6,INK.dark+dt*.4);b.y=lerp(b.y,FLOOR-110,Math.min(1,dt*1.5));if(b.t>.6&&!b.cl){b.cl=1;SOL.push({x:70,y:196,w:84,bx:70,ph:0,cloud:1,oneway:true},{x:300,y:178,w:84,bx:300,ph:2,cloud:1,oneway:true});SFX.boom()}if(b.t>2.4){b.state="fight";b.cd=.8}}}

/* ---------- 画面 ---------- */
function inkBack(){const px=P?(P.x-240)*.03:0;g.drawImage(SP.ink,Math.round(-8-px),0,VW+16,VH);
 if(INK.dark>0){g.globalAlpha=INK.dark;rect(0,0,VW,VH,"#151320");g.globalAlpha=1}
 if(B&&B.phase===3){g.globalAlpha=.8;for(let i=0;i<12;i++){const x=i*44+Math.sin(G.t*.6+i)*10;circ(x,8+Math.sin(i*1.7)*6,26,"#1d1b26")}g.globalAlpha=1}}
function inkGround(){for(const s of SOL){if(s.rock){rect(0,FLOOR,VW,VH-FLOOR,"#160f1c");for(let x=0;x<VW;x+=4){const h=3+((x*37)%7);rect(x,FLOOR,4,h,"#3b3a46")}rect(0,FLOOR,VW,2,INK.elec&&INK.elecT>1?(Math.floor(G.t*30)%2?"#fff":"#bfe4ff"):"#6b6a78");for(let x=6;x<VW;x+=31)rect(x,FLOOR+8,8,2,"#2a2934")}
 else if(s.cloud){for(let i=0;i<6;i++)circ(s.x+8+i*13,s.y+4+Math.sin(i*1.3)*2,9,"#160f1c");for(let i=0;i<6;i++)circ(s.x+8+i*13,s.y+3+Math.sin(i*1.3)*2,8,"#eceae2");rect(s.x+2,s.y,s.w-4,3,"#fff")}}}
function inkFront(){if(INK.blot){const k=INK.blot.t/INK.blot.d,a=k<.15?k/.15:k>.75?(1-k)/.25:1;g.globalAlpha=a*.93;const x0=INK.blot.full?0:INK.blot.x,w=INK.blot.full?VW:VW/2;
 for(let i=0;i<18;i++){const cx=x0+w*(((i*53)%97)/97),cy=VH*(((i*31)%89)/89);circ(cx,cy,40+((i*13)%30),"#141220")}rect(x0+20,20,w-40,VH-40,"#141220");g.globalAlpha=1}}
function inkBossDraw(){const b=B;let im=SP.boss2;if(b.state==="trans"&&Math.floor(G.t*20)%2)im=SP.boss2_r;if(b.dead&&Math.floor(G.t*16)%2)im=SP.boss2_w;
 const br=Math.sin(b.bob*2.4)*.03;if(b.phase>=2){g.globalAlpha=.85;for(let i=0;i<5;i++)circ(b.x-30+i*15,b.y+2+Math.sin(G.t*3+i)*2,11,"#2a2834");g.globalAlpha=1}
 const o={sx:b.sx*(1-br),sy:b.sy*(1+br),rot:b.lean,flip:b.atk&&b.atk.k==="dive"&&b.atk.dir>0,alpha:b.dead?clamp(1-(b.koT-1.4),0,1):1};spr(im,b.x,b.y,o);if(b.hit>0&&!b.dead)spr(SP.boss2_w,b.x,b.y,Object.assign({},o,{alpha:.45}));
 if(b.atk&&b.atk.k==="dive"&&b.atk.warn){g.globalAlpha=.5;rect(0,b.atk.y,VW,2,"#e5191c");g.globalAlpha=1}
 if(Math.random()<.15&&!b.dead){const x=b.x+rnd(-40,40),y=b.y-rnd(20,120);g.strokeStyle="#e8f4ff";g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-8,8),y+rnd(4,10));g.lineTo(x+rnd(-8,8),y+rnd(10,18));g.stroke()}}
