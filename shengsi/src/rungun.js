/* ============ 跑酷射击关（金币小关） ============
   像茶杯头的「跑跑打打」关：一路往右，镜头跟着走，不能回头太远。
   小怪：螃蟹/蘑菇怪（地上走）、海鸥/蜜蜂（天上俯冲）、小炮台/吐籽花（定点打，粉的能弹反）、小黑蛙（会跳）
   每关藏 5 枚奶蛙币（拿过的下次不再出现），走到终点旗子就过关。
   掉坑：扣一颗心，回到最后站稳的地方。 */
const RG={lv:null,en:[],coins:[],got:0,trig:[],end:0,gullT:0,won:false,pads:[]};
const RG_LV={
 rg1:{n:"奶泡港·屋顶",W:2620,theme:"port",
  ground:[[0,430,236],[480,300,220],[830,260,236],[1140,200,204],[1390,390,236],[1830,270,220],[2150,470,236]],
  plat:[[300,188,60],[620,170,60],[960,180,70],[1250,156,60],[1560,182,80],[1700,150,60],[2010,170,70],[2310,180,80]],
  en:[["crab",520],["crab",700],["crab",930],["cannon",1010],["hop",1300],["crab",1470],["crab",1620],["cannon",1900],["hop",2040],["crab",2230],["cannon",2380],["crab",2450]],
  gulls:[250,1080,1680,2120],coins:[[330,168],[650,150],[1170,110],[1730,128],[2340,158]],end:2540},
 rg2:{n:"樱花林·蘑菇小径",W:2740,theme:"forest",
  ground:[[0,380,236],[430,250,236],[740,320,222],[1110,240,236],[1400,300,210],[1760,260,236],[2080,660,236]],
  plat:[[260,186,64],[560,176,60],[880,166,70],[1180,180,60],[1470,150,70],[1650,176,60],[1900,170,70],[2250,176,70],[2450,160,60]],
  pads:[[700,236],[1360,236],[2020,236]],
  en:[["mush",470],["mush",620],["flower",820],["hop",980],["mush",1150],["flower",1290],["mush",1500],["hop",1600],["flower",1850],["mush",2120],["hop",2300],["flower",2480],["mush",2560]],
  gulls:[300,1000,1500,2000,2400],coins:[[290,166],[590,120],[1210,160],[1490,126],[2480,138]],end:2660}};
function rgReset(id){const L=RG_LV[id];RG.lv=L;RG.id=id;RG.en=[];RG.trig=L.en.map(([k,x])=>({k,x,sp:0}));RG.gulls=L.gulls.map(x=>({x,sp:0}));RG.got=0;RG.won=false;RG.gullT=0;
 const found=(window.SAVE&&SAVE.found)||{};RG.coins=L.coins.map(([x,y],i)=>({x,y,i,got:!!found[id+"_c"+i]}));
 SOL=L.ground.map(([x,w,y])=>({x,y,w,gnd:1})).concat(L.plat.map(([x,y,w])=>({x,y,w,oneway:true,plat:1})));RG.pads=(L.pads||[]).map(([x,y])=>({x,y,sq:0}));
 CAM.x=0;CAM.W=L.W;RG.end=L.end}
function newRun(id){const L=RG_LV[id];return{id,n:L.n,max:L.end,hp:L.end,phase:1,x:-999,y:-999,state:"intro",t:0,dead:false,koT:0,spd:1,wind:0,run:1,
 hurtBox(){return{x:-999,y:-999,w:0,h:0}},parryables(){return[]},targets(){return RG.en}}}
function gndAt(x,y0){let best=null;for(const s of SOL){if(x>=s.x&&x<=s.x+s.w&&s.y>=y0-2&&(best===null||s.y<best))best=s.y}return best}

/* ---------- 小怪 ---------- */
function spawnEn(k,x){const gy=gndAt(x,0)||FLOOR;const base={k,x,y:gy,vx:0,vy:0,hp:6,r:8,hit:0,t:0,dead:false,face:-1,
 onKill(){this.dead=true;SFX.crumble();burst(this.x,this.y,12,{cols:this.cols||["#fff"],s0:50,s1:160});P.stats.dmg+=5}};
 if(k==="crab"||k==="mush")Object.assign(base,{hp:6,r:8,cols:k==="crab"?["#e5612f","#ffb07a"]:["#c8323a","#f3ead6"]});
 if(k==="hop")Object.assign(base,{hp:9,r:8,cols:["#2b2433","#5a4a6a"],jt:rnd(.5,1.2)});
 if(k==="cannon"||k==="flower")Object.assign(base,{hp:16,r:10,cols:k==="cannon"?["#3b3a48","#8d877a"]:["#e58aa0","#3d7a34"],ft:1.2,n:0,fixed:1});
 base.hp=Math.round(base.hp*1.4);RG.en.push(base)}
function spawnGull(){const th=RG.lv.theme;RG.en.push({k:"gull",x:CAM.x+VW+20,y:rnd(60,130),vx:-rnd(110,140),vy:0,hp:6,r:8,hit:0,t:0,dead:false,dive:0,cols:th==="port"?["#f3ead6","#9aa3ad"]:["#ffd23f","#2b2433"],
 onKill(){this.dead=true;SFX.crumble();burst(this.x,this.y,10,{cols:this.cols,s0:50,s1:140});P.stats.dmg+=3}})}
function seed(x,y,pink){const a=Math.atan2(P.y-16-y,P.x-x);EB.push({x,y,vx:Math.cos(a)*150,vy:Math.sin(a)*150-40,gr:120,r:4,pink,life:4,
 draw(b){circ(b.x,b.y,b.r+1,"#160f1c");circ(b.x,b.y,b.r,b.pink?"#ff8fc8":RG.lv.theme==="port"?"#3b3a48":"#7a4e32");rect(b.x-1,b.y-2,2,1,"#fff")}})}
function rgEnUpdate(dt){for(const e of RG.en){if(e.dead)continue;e.t+=dt;e.hit=Math.max(0,e.hit-dt);
  if(e.k==="crab"||e.k==="mush"){const dir=P.x<e.x?-1:1;e.face=dir;e.vx=lerp(e.vx,dir*48,dt*2);e.x+=e.vx*dt;const gy=gndAt(e.x,e.y-6);if(gy==null){e.x-=e.vx*dt;e.vx=0}else e.y=gy}
  else if(e.k==="hop"){e.vy+=900*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;const gy=gndAt(e.x,e.y-10);if(gy!=null&&e.y>=gy&&e.vy>0){e.y=gy;e.vy=0;e.vx=0;e.jt-=dt;if(e.jt<=0){e.jt=rnd(.8,1.4);e.vy=-rnd(300,380);e.vx=(P.x<e.x?-1:1)*rnd(70,110);SFX.jump()}}if(e.y>VH+30)e.dead=true}
  else if(e.k==="cannon"||e.k==="flower"){e.ft-=dt;e.face=P.x<e.x?-1:1;if(e.ft<=0&&Math.abs(P.x-e.x)<VW*.7){e.ft=1.35;e.n++;seed(e.x+e.face*10,e.y-14,e.n%3===0);if(e.k==="cannon")SFX.cannon();else SFX.sugar();e.rec=.15}e.rec=Math.max(0,(e.rec||0)-dt)}
  else if(e.k==="gull"){if(!e.dive&&Math.abs(e.x-P.x)<110){e.dive=1;e.vy=140;SFX.tele()}if(e.dive){e.vy-=160*dt}else e.y+=Math.sin(e.t*5)*30*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.x<CAM.x-40||e.y<-40)e.dead=true}
  // 碰到主角
  if(!e.dead&&P.inv<=0&&P.superT<=0&&overlap(pBox(P),{x:e.x-e.r,y:e.y-e.r*2,w:e.r*2,h:e.r*2}))playerHurt()}
 RG.en=RG.en.filter(e=>!e.dead&&e.x>CAM.x-80)}

function rgUpdate(dt){const b=B;b.t+=dt;if(b.state==="intro"){return}if(b.state==="ko"){b.koT+=dt;return}
 // 镜头：主角在画面 40% 处，只往前不往后
 const tx=clamp(P.x-VW*.4,0,CAM.W-VW);CAM.x=Math.max(CAM.x,lerp(CAM.x,tx,Math.min(1,dt*5)));
 for(const t of RG.trig)if(!t.sp&&CAM.x+VW+20>t.x){t.sp=1;spawnEn(t.k,t.x)}
 for(const gq of RG.gulls)if(!gq.sp&&CAM.x+VW>gq.x){gq.sp=1;for(let i=0;i<4;i++)setTimeout(()=>{if(G.mode==="fight")spawnGull()},i*560)}
 rgEnUpdate(dt);
 // 弹跳蘑菇
 for(const p of RG.pads){p.sq=Math.max(0,p.sq-dt*4);if(P.vy>=0&&Math.abs(P.x-p.x)<14&&Math.abs(P.y-p.y)<6){P.vy=-PH.jump*1.55;P.ground=false;P.jumps=1;p.sq=1;SFX.jump();tone(200,{type:"sine",to:600,d:.2,v:.12})}}
 // 金币
 for(const c of RG.coins)if(!c.got&&Math.hypot(P.x-c.x,P.y-14-c.y)<16){c.got=1;RG.got++;SFX.coin();pop(c.x,c.y-10,"奶蛙币 +1",PAL.gold);burst(c.x,c.y,12,{cols:[PAL.gold,"#fff"],s0:40,s1:120,gr:0});if(window.SAVE){SAVE.found[RG.id+"_c"+c.i]=1;SAVE.coins++;saveMeta()}}
 b.hp=Math.max(0,RG.end-P.x);
 // 终点
 if(P.x>=RG.end&&!RG.won){RG.won=true;b.dead=true;b.state="ko";G.mode="ko";G.mt=0;EB.length=0;SFX.ko();flash(.5,"#fff4c2");vox("laugh1",.9)}}

/* ---------- 画面 ---------- */
function rgBack(){const th=RG.lv.theme,cx=CAM.x;
 if(th==="port"){rect(0,0,VW,VH,"#9fd0dc");rect(0,0,VW,40,"#7cbcd0");rect(0,40,VW,30,"#8cc6d6");
  for(let i=0;i<5;i++){const x=((i*170-cx*.05)%(VW+200)+VW+200)%(VW+200)-100;circ(x,40+i%2*12,16,"#e8f4f4");circ(x+18,36+i%2*12,20,"#e8f4f4");circ(x+38,42+i%2*12,14,"#e8f4f4")}
  rect(0,140,VW,40,"#3f8a9c");for(let i=0;i<20;i++){const x=((i*53-cx*.15)%VW+VW)%VW;rect(x,150+(i*7)%24,8,1,"#bfe4e8")}
  {const lx=((700-cx*.15)%(VW+300)+VW+300)%(VW+300)-150;rect(lx-4,90,8,50,"#f3ead6");rect(lx-4,104,8,5,"#c8323a");rect(lx-4,120,8,5,"#c8323a");rect(lx-5,84,10,6,"#3b3a48")}
  for(let i=0;i<12;i++){const x=((i*64-cx*.35)%(VW+130)+VW+130)%(VW+130)-65,h=24+(i*23)%26,cl=["#7f9fb2","#9a8fa8","#8fa89a","#a89a86"][i%4];rect(x,200-h,52,h+40,cl);g.fillStyle=["#c8323a","#2d6e74","#e9b44c","#8a5a8a"][i%4];g.globalAlpha=.75;g.beginPath();g.moveTo(x-3,200-h);g.lineTo(x+26,188-h);g.lineTo(x+55,200-h);g.fill();g.globalAlpha=1;for(let k=0;k<2;k++)rect(x+10+k*22,208-h,7,8,"#dfe8ea")}}
 else{rect(0,0,VW,VH,"#f6d6dc");rect(0,0,VW,50,"#eec0cc");
  for(let i=0;i<7;i++){const x=((i*90-cx*.12)%(VW+120)+VW+120)%(VW+120)-60;rect(x+18,120,6,80,"#8a6a7a");for(let k=0;k<5;k++)circ(x+21+Math.cos(k*1.3)*18,110+Math.sin(k*1.7)*10,16,"#f0b0c4")}
  for(let i=0;i<8;i++){const x=((i*80-cx*.35)%(VW+120)+VW+120)%(VW+120)-60;rect(x+10,90,10,150,"#5a3a46");for(let k=0;k<6;k++)circ(x+15+Math.cos(k*1.1)*24,84+Math.sin(k*1.9)*14,20,k%2?"#e58aa0":"#d96f8e")}
  g.globalAlpha=.8;for(let i=0;i<24;i++){const x=((i*41+G.t*20-cx*.6)%VW+VW)%VW,y=(i*37+G.t*30)%VH;rect(x,y,2,2,"#ffd1dc")}g.globalAlpha=1}}
function rgGround(){const th=RG.lv.theme;
 for(const s of SOL){if(s.gnd){if(th==="port"){// 屋顶：瓦片 + 下面的墙和窗
    rect(s.x,s.y,s.w,VH-s.y,"#160f1c");rect(s.x+1,s.y+10,s.w-2,VH-s.y,"#e8dcc4");for(let x=s.x+10;x<s.x+s.w-14;x+=34)rect(x,s.y+18,12,14,"#7fb4d8"),rect(x,s.y+18,12,2,"#3b3a48");
    const roof=((s.x/10)|0)%2?"#c8323a":"#2d6e74";rect(s.x,s.y,s.w,10,roof);for(let x=s.x;x<s.x+s.w;x+=6)rect(x,s.y+((x/6)%2?4:6),5,1,"#160f1c");rect(s.x,s.y,s.w,2,"#f3ead6")}
   else{rect(s.x,s.y,s.w,VH-s.y,"#160f1c");rect(s.x+1,s.y+1,s.w-2,VH-s.y,"#7a4e32");for(let x=s.x+4;x<s.x+s.w;x+=11)rect(x,s.y+10+((x*7)%12),3,2,"#5a3a26");rect(s.x+1,s.y+1,s.w-2,5,"#6fb04f");rect(s.x+1,s.y+1,s.w-2,2,"#93c46c");for(let x=s.x+3;x<s.x+s.w-3;x+=5)rect(x,s.y-1,1,2,"#6fb04f")}}
  else if(s.plat){if(th==="port"){rect(s.x-1,s.y-1,s.w+2,7,"#160f1c");rect(s.x,s.y,s.w,5,"#8a5a3a");rect(s.x,s.y,s.w,2,"#a8743e");g.strokeStyle="#f3ead6";g.beginPath();g.moveTo(s.x+4,s.y+5);g.lineTo(s.x+4,s.y+24);g.moveTo(s.x+s.w-4,s.y+5);g.lineTo(s.x+s.w-4,s.y+24);g.stroke()}
   else{rect(s.x-1,s.y-1,s.w+2,8,"#160f1c");rect(s.x,s.y,s.w,6,"#8a5a3a");rect(s.x,s.y,s.w,2,"#6fb04f");for(let k=8;k<s.w;k+=14)circ(s.x+k,s.y-2,3,"#e58aa0")}}}
 for(const p of RG.pads){const sq=1-p.sq*.4;rect(p.x-2,p.y-8,4,8,"#f3ead6");g.fillStyle="#160f1c";g.beginPath();g.ellipse(p.x,p.y-8*sq-2,14,7*sq+1,0,Math.PI,0);g.fill();g.fillStyle="#c8323a";g.beginPath();g.ellipse(p.x,p.y-8*sq-2,13,6*sq,0,Math.PI,0);g.fill();circ(p.x-5,p.y-10*sq-2,2,"#fff");circ(p.x+4,p.y-12*sq-1,1.5,"#fff")}
 // 金币
 for(const c of RG.coins){if(c.got)continue;const s=Math.abs(Math.cos(G.t*3+c.i));const w=Math.max(1,7*s);g.fillStyle="#160f1c";g.beginPath();g.ellipse(c.x,c.y+Math.sin(G.t*3)*2,w+1,8,0,0,7);g.fill();g.fillStyle=PAL.gold;g.beginPath();g.ellipse(c.x,c.y+Math.sin(G.t*3)*2,w,7,0,0,7);g.fill();if(w>3)rect(c.x-1,c.y-3+Math.sin(G.t*3)*2,2,6,"#fff3c4")}
 // 终点旗
 const ex=RG.end+20,ey=gndAt(ex,0)||FLOOR;rect(ex-1,ey-60,3,60,"#160f1c");g.fillStyle=PAL.red;g.beginPath();g.moveTo(ex+2,ey-60);g.lineTo(ex+28+Math.sin(G.t*6)*3,ey-52);g.lineTo(ex+2,ey-44);g.fill();txt("终点",ex+4,ey-40,{c:PAL.ivory})}
function rgBossDraw(){for(const e of RG.en){const w=e.hit>0;const x=Math.round(e.x),y=Math.round(e.y),f=e.face||-1;
 if(e.k==="crab"){const lg=Math.floor(e.t*10)%2;rect(x-10,y-10,20,9,"#160f1c");rect(x-9,y-9,18,7,w?"#fff":"#e5612f");rect(x-7,y-12,3,3,"#160f1c");rect(x+4,y-12,3,3,"#160f1c");rect(x-6,y-11,1,1,"#fff");rect(x+5,y-11,1,1,"#fff");for(let k=0;k<3;k++){rect(x-9+k*3,y-2+(lg+k)%2,2,3,"#160f1c");rect(x+5+k*2,y-2+(lg+k+1)%2,2,3,"#160f1c")}rect(x+f*12-3,y-12,6,5,"#160f1c");rect(x+f*12-2,y-11,4,3,w?"#fff":"#ff8a5a")}
 else if(e.k==="mush"){const b=Math.abs(Math.sin(e.t*8))*2;g.fillStyle="#160f1c";g.beginPath();g.ellipse(x,y-12-b,12,8,0,Math.PI,0);g.fill();g.fillStyle=w?"#fff":"#c8323a";g.beginPath();g.ellipse(x,y-12-b,11,7,0,Math.PI,0);g.fill();circ(x-4,y-15-b,2,"#fff");circ(x+5,y-14-b,1.5,"#fff");rect(x-6,y-12-b,12,10+b,"#160f1c");rect(x-5,y-12-b,10,9+b,w?"#fff":"#f3ead6");rect(x-3+f,y-9-b,2,2,"#160f1c");rect(x+1+f,y-9-b,2,2,"#160f1c")}
 else if(e.k==="hop"){g.fillStyle="#160f1c";g.beginPath();g.ellipse(x,y-8,11,9,0,0,7);g.fill();g.fillStyle=w?"#fff":"#4a3a5a";g.beginPath();g.ellipse(x,y-8,10,8,0,0,7);g.fill();circ(x-4,y-15,3,"#160f1c");circ(x+4,y-15,3,"#160f1c");circ(x-4,y-15,2,"#ffe27a");circ(x+4,y-15,2,"#ffe27a");rect(x-4,y-5,8,1,"#ff5a6e")}
 else if(e.k==="cannon"){const r=e.rec*20;rect(x-11,y-10,22,10,"#160f1c");rect(x-10,y-9,20,8,"#6b4a2c");circ(x-6,y-1,4,"#160f1c");circ(x+6,y-1,4,"#160f1c");g.save();g.translate(x,y-12);g.rotate(f<0?Math.PI+.35:-.35);rect(-2-r,-5,18,10,"#160f1c");rect(-1-r,-4,16,8,w?"#fff":"#3b3a48");rect(12-r,-5,3,10,"#160f1c");g.restore()}
 else if(e.k==="flower"){const op=e.rec>0?4:0;rect(x-1,y-20,3,20,"#3d7a34");rect(x-8,y-8,6,3,"#5a9a40");rect(x+3,y-12,6,3,"#5a9a40");for(let k=0;k<6;k++){const a=k*1.047+e.t;circ(x+Math.cos(a)*8,y-24+Math.sin(a)*8,5,w?"#fff":"#e58aa0")}circ(x,y-24,6,"#160f1c");circ(x,y-24,5,"#ffd23f");rect(x+f*3-2,y-25,4,2+op,"#160f1c")}
 else if(e.k==="gull"){const fl=Math.sin(e.t*16)*4;if(RG.lv.theme==="port"){g.strokeStyle="#160f1c";g.lineWidth=3;g.beginPath();g.moveTo(x-12,y-fl);g.quadraticCurveTo(x-5,y-6,x,y);g.quadraticCurveTo(x+5,y-6,x+12,y-fl);g.stroke();g.strokeStyle=w?"#fff":"#f3ead6";g.lineWidth=1.5;g.stroke();rect(x-2,y-1,5,3,"#ffb04a")}
  else{circ(x,y,7,"#160f1c");circ(x,y,6,w?"#fff":"#ffd23f");rect(x-3,y-6,2,12,"#2b2433");rect(x+1,y-6,2,12,"#2b2433");g.globalAlpha=.7;circ(x-2,y-8-fl*.5,4,"#fff");circ(x+3,y-8+fl*.5,4,"#fff");g.globalAlpha=1}}}}
function rgFront(){}
function rgHud(){txt(`奶蛙币 ${RG.coins.filter(c=>c.got).length} / 5`,VW-10,8,{c:PAL.gold,align:"right"});const k=clamp(P.x/RG.end,0,1);rect(VW/2-80,10,160,4,PAL.ink);rect(VW/2-79,11,158*k,2,PAL.gold);txt("终",VW/2+86,4,{c:PAL.gold})}
