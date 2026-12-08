/* ============ 奶蛙神龛：弹反试炼 ============
   不能开枪。粉色的灯笼魂会飘向中间的奶蛙神像，跳起来在空中再按一下跳把它们拍散（弹反）。
   神像被碰到 3 次就碎了＝失败；三波都守住＝过关，拿到新的大招。
   第三波开始混进黑色的魂：它们不撞神像，但会撞你，别去拍它。 */
const SH={crack:0,wave:0,left:0,t:0,q:[],done:false,ann:0};
const SHW=[{n:8,gap:1.05,spd:50,dark:0},{n:11,gap:.82,spd:62,dark:2},{n:14,gap:.68,spd:70,dark:5}];
function shrineReset(){SOL=[{x:0,y:FLOOR,w:VW,wood:1},{x:52,y:186,w:70,oneway:true,shelf:1},{x:358,y:186,w:70,oneway:true,shelf:1}];SH.crack=0;SH.wave=0;SH.t=-1.2;SH.q=[];SH.done=false;SH.ann=0;
 const tot=SHW.reduce((a,w)=>a+w.n,0);SH.left=tot}
function newShrine(){const tot=SHW.reduce((a,w)=>a+w.n,0);
 return{id:"shrine",n:"神龛试炼",max:tot,hp:tot,phase:1,x:-999,y:-999,state:"intro",t:0,dead:false,koT:0,spd:1,wind:0,
  hurtBox(){return{x:-999,y:-999,w:0,h:0}},parryables(){return[]},targets(){return[]}}}
const STATUE={x:240,y:FLOOR};
function spirit(dark,spd){const side=Math.random();let x,y;if(side<.4){x=-10;y=rnd(90,200)}else if(side<.8){x=VW+10;y=rnd(90,200)}else{x=rnd(60,VW-60);y=-12}
 EB.push({x,y,vx:0,vy:0,r:7,pink:!dark,dark,life:30,spd,ph:rnd(0,6),keep:0,
  upd(b,dt){const tx=STATUE.x,ty=STATUE.y-34;const a=Math.atan2(ty-b.y,tx-b.x);b.x+=Math.cos(a)*b.spd*dt;b.y+=Math.sin(a)*b.spd*dt+Math.sin(b.t*3+b.ph)*18*dt;
   if(b.dark){if(Math.hypot(tx-b.x,ty-b.y)<30){b.dead=true;b.gone=1;smoke(b.x,b.y,4,"#3a2c44")}return}
   if(Math.hypot(tx-b.x,ty-b.y)<20){b.dead=true;b.hitStatue=1;SH.crack++;SFX.crumble();SFX.hurt();shake(6);flash(.25,"#ff5a6e");burst(tx,ty,16,{cols:["#ff8fc8","#e9dcc0","#8d877a"],s0:60,s1:180});pop(tx,ty-50,SH.crack>=3?"神像碎了！":"神像裂了！"+(3-SH.crack)+"/3","#ff5a6e")}},
  onDie(b){if(!b.dark){SH.left--;B.hp=SH.left}},
  onParry(){this.dead=true;SFX.bell();burst(this.x,this.y,10,{cols:["#ffd1ea","#fff"],s0:40,s1:120,gr:0})},
  draw(b){const f=Math.sin(b.t*6+b.ph)*1.5;if(b.dark){g.globalAlpha=.9;circ(b.x,b.y+f,9,"#160f1c");circ(b.x,b.y+f,8,"#3a2c44");for(let i=0;i<3;i++)rect(b.x-6+i*5,b.y+f+6,3,4+((i+Math.floor(b.t*8))%2)*2,"#3a2c44");circ(b.x-3,b.y+f-1,1.5,"#ff5a6e");circ(b.x+3,b.y+f-1,1.5,"#ff5a6e");g.globalAlpha=1;return}
   // 粉色灯笼魂：小灯笼 + 一圈光
   g.globalAlpha=.25+.1*Math.sin(b.t*8);circ(b.x,b.y+f,13,"#ff8fc8");g.globalAlpha=1;rect(b.x-7,b.y+f-8,14,16,"#160f1c");rect(b.x-6,b.y+f-7,12,14,"#ff8fc8");rect(b.x-6,b.y+f-7,12,2,"#c2508c");rect(b.x-6,b.y+f+5,12,2,"#c2508c");rect(b.x-2,b.y+f-3,4,6,"#ffe2f0");rect(b.x-1,b.y+f-11,2,3,"#160f1c");rect(b.x-1,b.y+f+8,2,4,"#e9b44c")}})}
function shrineUpdate(dt){const b=B;b.t+=dt;if(b.state==="intro")return;if(b.state==="ko"){b.koT+=dt;return}
 SH.t+=dt;if(SH.ann>0)SH.ann-=dt;
 const W=SHW[SH.wave];if(W){if(SH.q.length===0&&!W.started){W.started=1;SH.ann=1.6;SFX.bell();for(let i=0;i<W.n;i++)SH.q.push({t:SH.t+1.4+i*W.gap,dark:0});for(let i=0;i<W.dark;i++)SH.q.push({t:SH.t+2+i*W.gap*2.4,dark:1})}
  for(const s of SH.q)if(!s.sp&&SH.t>=s.t){s.sp=1;spirit(s.dark,W.spd*(s.dark?1.15:1)*rnd(.9,1.15))}
  if(SH.q.every(s=>s.sp)&&!EB.some(e=>!e.dark&&!e.dead)){SH.q=[];SH.wave++;W.started=0;if(SH.wave<SHW.length){SFX.pick()}}}
 if(SH.crack>=3&&!P.dead){P.dead=true;EB.length=0;playerDie()}
 if(SH.wave>=SHW.length&&!b.dead){b.hp=0;b.dead=true;b.state="ko";EB.length=0;G.mode="ko";G.mt=0;hitstop(.2);flash(.6,"#ffe2f0");SFX.ko();vox("andi",.9)}}
// 神龛里不能开枪
function shrineBack(){rect(0,0,VW,VH,"#2b1a22");
 // 远处木墙 + 格栅窗透出月光
 for(let x=0;x<VW;x+=40){rect(x,0,38,FLOOR,"#3b2430");rect(x+38,0,2,FLOOR,"#22141b")}
 for(const wx of[60,180,300,420]){rect(wx-22,40,44,60,"#160f1c");rect(wx-20,42,40,56,"#6b7fa3");for(let k=0;k<5;k++)rect(wx-20+k*10,42,1,56,"#2b1a22");for(let k=0;k<4;k++)rect(wx-20,42+k*14,40,1,"#2b1a22")}
 // 红柱子
 for(const px of[20,140,340,460]){rect(px-7,0,14,FLOOR,"#160f1c");rect(px-6,0,12,FLOOR,"#a8262f");rect(px-6,0,3,FLOOR,"#c8323a")}
 rect(0,0,VW,18,"#160f1c");rect(0,14,VW,4,"#6b4a2c");
 // 灯笼一排
 for(let i=0;i<8;i++){const x=30+i*60,y=24+Math.sin(G.t*1.5+i)*1.5;g.strokeStyle="#160f1c";g.beginPath();g.moveTo(x,18);g.lineTo(x,y);g.stroke();rect(x-6,y,12,14,"#160f1c");rect(x-5,y+1,10,12,"#e5612f");rect(x-5,y+1,10,2,"#7a2a1a");rect(x-2,y+4,4,6,"#ffd07a");g.globalAlpha=.12;circ(x,y+7,16,"#ffb060");g.globalAlpha=1}
 // 神像（奶蛙坐像）
 const s=STATUE,c=SH.crack;rect(s.x-30,s.y-14,60,14,"#160f1c");rect(s.x-28,s.y-13,56,12,"#6b4a2c");rect(s.x-28,s.y-13,56,3,"#8a5a3a");
 g.fillStyle="#160f1c";g.beginPath();g.ellipse(s.x,s.y-38,22,26,0,0,7);g.fill();g.fillStyle="#c9b98a";g.beginPath();g.ellipse(s.x,s.y-38,21,25,0,0,7);g.fill();g.fillStyle="#e4d6a8";g.beginPath();g.ellipse(s.x-5,s.y-44,11,14,0,0,7);g.fill();
 circ(s.x-7,s.y-52,3,"#160f1c");circ(s.x+7,s.y-52,3,"#160f1c");rect(s.x-4,s.y-44,8,1,"#8a7a52");
 if(SH.ann<=0&&B&&B.state!=="ko"){g.globalAlpha=.2+.1*Math.sin(G.t*4);circ(s.x,s.y-38,34,"#ffe2a0");g.globalAlpha=1}
 g.strokeStyle="#160f1c";g.lineWidth=1;if(c>=1){g.beginPath();g.moveTo(s.x-10,s.y-60);g.lineTo(s.x-4,s.y-44);g.lineTo(s.x-12,s.y-30);g.stroke()}if(c>=2){g.beginPath();g.moveTo(s.x+12,s.y-58);g.lineTo(s.x+5,s.y-40);g.lineTo(s.x+14,s.y-24);g.stroke()}}
function shrineGround(){for(const s of SOL){if(s.wood){rect(0,FLOOR,VW,VH-FLOOR,"#160f1c");for(let x=0;x<VW;x+=24){rect(x,FLOOR+1,23,VH-FLOOR,x%48?"#6b4a2c":"#5a3a26");rect(x,FLOOR+1,23,2,"#8a5a3a")}}
 else if(s.shelf){rect(s.x-1,s.y-1,s.w+2,7,"#160f1c");rect(s.x,s.y,s.w,5,"#8a5a3a");rect(s.x,s.y,s.w,2,"#a8743e");rect(s.x+6,s.y+5,3,8,"#5a3a26");rect(s.x+s.w-9,s.y+5,3,8,"#5a3a26")}}}
function shrineFront(){if(SH.ann>0&&SH.wave<SHW.length){const k=easeOB(clamp((1.6-SH.ann)/.3,0,1));g.save();g.translate(VW/2,70);g.scale(k,k);txt(`第 ${SH.wave+1} 波`,0,-12,{c:PAL.ivory,align:"center",size:24,thick:true});g.restore();if(SH.wave===2)txt("小心黑色的魂：别碰它！",VW/2,92,{c:"#ff8fc8",align:"center"})}
 // 神像剩几条命
 for(let i=0;i<3;i++){const x=VW-60+i*16,y=10;rect(x-1,y-1,12,12,PAL.ink);rect(x,y,10,10,i<3-SH.crack?"#e4d6a8":"#3a3342")}txt("神像",VW-70,10,{c:PAL.ivory,align:"right"})}
function shrineBossDraw(){}

/* ============ 冰火神龛：弹反连跳 ============
   中间是一池岩浆，左边起点台、右边终点台。空中挂着一串粉色灯笼：跳起来在空中按跳拍到灯笼（弹反），就会再弹高一次，一路踩着灯笼过去。
   掉进岩浆：扣一颗心，回到起点。三轮，一轮比一轮远、灯笼越来越会动。到右边就过这一轮。
   过关奖励：大招「冰冻时间」 */
const SH2={round:0,lanterns:[],ann:0,done:false};
const SH2R=[
 [[110,190],[170,170],[230,180],[290,165],[350,180]],
 [[100,190],[150,160],[205,140],[260,165],[310,135],[360,160],[400,190]],
 [[100,195],[145,165,1],[195,140],[245,120,1],[300,145],[350,120,1],[395,160]]];
function shrine2Reset(){SOL=[{x:0,y:200,w:72,stoneL:1},{x:VW-64,y:200,w:64,stoneL:1}];SH2.round=0;SH2.ann=1.6;SH2.done=false;sh2Build()}
function sh2Build(){EB.length=0;SH2.lanterns=[];for(const[x,y,mv]of SH2R[SH2.round]){const L={x,y,bx:x,by:y,mv:mv?1:0,r:8,pink:true,safe:true,keep:1,life:1e9,used:0,ph:Math.random()*6,
  upd(b,dt){if(b.mv){b.ph+=dt*1.6;b.x=b.bx+Math.sin(b.ph)*18;b.y=b.by+Math.cos(b.ph*1.3)*8}if(b.used>0){b.used-=dt;if(b.used<=0){b.pink=true}}},
  onParry(){this.pink=false;this.used=1.6;SFX.bell();burst(this.x,this.y,10,{cols:["#ffd1ea","#fff"],s0:40,s1:120,gr:0})},
  draw(b){const f=Math.sin(G.t*4+b.ph)*1.5;if(!b.pink){g.globalAlpha=.35}else{g.globalAlpha=.25+.1*Math.sin(G.t*8);circ(b.x,b.y+f,14,"#ff8fc8");g.globalAlpha=1}
   rect(b.x-7,b.y+f-8,14,16,"#160f1c");rect(b.x-6,b.y+f-7,12,14,b.pink?"#ff8fc8":"#8a7a90");rect(b.x-6,b.y+f-7,12,2,"#c2508c");rect(b.x-2,b.y+f-3,4,6,"#ffe2f0");rect(b.x-1,b.y+f-11,2,3,"#160f1c");g.globalAlpha=1}};
 SH2.lanterns.push(L);EB.push(L)}P&&(P.x=36,P.y=200,P.vx=0,P.vy=0)}
function newShrine2(){return{id:"shrine2",n:"弹反连跳",max:3,hp:3,phase:1,x:-999,y:-999,state:"intro",t:0,dead:false,koT:0,spd:1,wind:0,hurtBox(){return{x:-999,y:-999,w:0,h:0}},parryables(){return[]},targets(){return[]}}}
function shrine2Update(dt){const b=B;b.t+=dt;if(b.state==="intro"){if(P&&P.x<30)P.x=36;return}if(b.state==="ko"){b.koT+=dt;return}
 if(SH2.ann>0)SH2.ann-=dt;
 // 掉进岩浆：扣血，回起点
 if(P&&!P.dead&&P.y>236){if(R.mods.boots&&!P.bootUsed){P.bootUsed=1;pop(P.x,200,"熔岩靴！","#ffb04a")}else playerHurt(true);if(!P.dead){P.x=36;P.y=200;P.vy=0;P.vx=0;P.inv=Math.max(P.inv,1);for(const L of SH2.lanterns){L.pink=true;L.used=0}}}
 // 到终点台
 if(P&&P.ground&&P.x>VW-64&&!SH2.done){SH2.round++;b.hp=3-SH2.round;SFX.pick();if(SH2.round>=SH2R.length){SH2.done=true;b.dead=true;b.state="ko";G.mode="ko";G.mt=0;EB.length=0;SFX.ko();flash(.6,"#dff3ff");vox("andi",.9)}else{SH2.ann=1.6;sh2Build()}}}
function shrine2Back(){const gr=g.createLinearGradient(0,0,VW,0);gr.addColorStop(0,"#2a3a5a");gr.addColorStop(.5,"#3a2a40");gr.addColorStop(1,"#5a2a22");g.fillStyle=gr;g.fillRect(0,0,VW,VH);
 for(const px of[30,450]){rect(px-8,0,16,200,"#160f1c");rect(px-7,0,14,200,px<240?"#5f7e94":"#7a3a2a")}
 rect(0,0,VW,16,"#160f1c");for(let i=0;i<8;i++){const x=30+i*60,y=20+Math.sin(G.t*1.5+i)*1.5;rect(x-5,y,10,12,"#160f1c");rect(x-4,y+1,8,10,i<4?"#7fc6ef":"#e8602a");rect(x-1,y+4,2,4,"#fff3c4")}
 // 岩浆池
 const L=236;for(let x=0;x<VW;x+=2){const y=L+Math.sin(x*.06+G.t*2)*2;rect(x,y,2,VH-y,"#e8602a");if(Math.sin(x*.3+G.t*4)>.85)rect(x,y,2,1,"#ffd07a")}g.globalAlpha=.25;rect(0,L-16,VW,16,"#ff8a3a");g.globalAlpha=1}
function shrine2Ground(){for(const s of SOL)if(s.stoneL){rect(s.x-1,s.y-1,s.w+2,VH-s.y,"#160f1c");rect(s.x,s.y,s.w,VH-s.y,s.x<100?"#6b8aa0":"#6a3a30");rect(s.x,s.y,s.w,3,s.x<100?"#dff3ff":"#ffb04a")}
 txt("起点",36,206,{c:PAL.ivory,align:"center"});txt("终点",VW-32,206,{c:PAL.gold,align:"center"})}
function shrine2Front(){if(SH2.ann>0&&!SH2.done){const k=easeOB(clamp((1.6-SH2.ann)/.3,0,1));g.save();g.translate(VW/2,70);g.scale(k,k);txt(`第 ${SH2.round+1} 轮`,0,-12,{c:PAL.ivory,align:"center",size:24,thick:true});g.restore();if(SH2.round===0)txt("跳起来，在空中再按跳拍灯笼！一路拍到右边",VW/2,96,{c:"#ff8fc8",align:"center"})}
 for(let i=0;i<3;i++){const x=VW-70+i*16,y=10;rect(x-1,y-1,12,12,PAL.ink);rect(x,y,10,10,i<SH2.round?PAL.gold:"#3a3342")}}
