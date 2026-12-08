/* ============ 跑酷射击关（金币小关） ============
   像老式横版射击的「跑跑打打」关：一路往右，镜头跟着走，不能回头太远。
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
  gulls:[300,1000,1500,2000,2400],coins:[[290,166],[590,120],[1210,160],[1490,126],[2480,138]],end:2660},
 rg3:{n:"冰川滑道",W:2900,theme:"ice",ice:1,
  ground:[[0,360,236],[420,260,220],[740,300,236],[1100,220,214],[1380,340,236],[1780,240,220],[2080,280,236],[2420,480,236]],
  plat:[[300,186,60],[600,170,60],[900,178,70],[1200,160,60],[1520,180,70],[1660,150,60],[1900,172,60],[2220,170,70],[2560,176,60]],
  en:[["peng",460],["hop",640],["icecan",860],["peng",1000],["icicle",1150],["peng",1300],["icecan",1450],["hop",1600],["icicle",1800],["peng",1950],["icecan",2150],["peng",2300],["icicle",2500],["hop",2650]],
  gulls:[500,1250,1900,2450],coins:[[330,166],[630,120],[1230,118],[1690,128],[2590,154]],end:2820},
 rg4:{n:"火山矿车",W:3200,theme:"mine",auto:100,
  ground:[[0,520,236],[580,200,236],[840,260,236],[1160,220,236],[1440,300,236],[1800,200,236],[2060,300,236],[2420,240,236],[2720,480,236]],
  plat:[[520,196,90],[780,196,90],[1080,190,110],[1380,196,90],[1740,190,90],[2000,196,90],[2360,190,90],[2660,196,90],[1600,150,80],[2200,150,80]],
  en:[["rock",700],["lavaflow",900],["rock",1250],["lavaflow",1500],["rock",1700],["lavaflow",1950],["rock",2250],["lavaflow",2550],["rock",2850]],
  gulls:[400,800,1200,1600,2000,2400,2800],coins:[[560,176],[1110,150],[1630,126],[2230,126],[2690,176]],end:3100}};
function rgReset(id){const L=RG_LV[id];RG.lv=L;RG.id=id;RG.en=[];RG.trig=L.en.map(([k,x])=>({k,x,sp:0}));RG.gulls=L.gulls.map(x=>({x,sp:0}));RG.got=0;RG.won=false;RG.gullT=0;
 const found=(window.SAVE&&SAVE.found)||{};RG.coins=L.coins.map(([x,y],i)=>({x,y,i,got:!!found[id+"_c"+i]}));
 SOL=L.ground.map(([x,w,y])=>({x,y,w,gnd:1})).concat(L.plat.map(([x,y,w])=>({x,y,w,oneway:true,plat:1})));RG.pads=(L.pads||[]).map(([x,y])=>({x,y,sq:0}));
 CAM.x=0;CAM.W=L.W;CAM.auto=L.auto||0;RG.end=L.end}
function newRun(id){const L=RG_LV[id];return{id,n:L.n,max:L.end,hp:L.end,phase:1,x:-999,y:-999,state:"intro",t:0,dead:false,koT:0,spd:1,wind:0,run:1,
 hurtBox(){return{x:-999,y:-999,w:0,h:0}},parryables(){return[]},targets(){return RG.en}}}
function gndAt(x,y0){let best=null;for(const s of SOL){if(x>=s.x&&x<=s.x+s.w&&s.y>=y0-2&&(best===null||s.y<best))best=s.y}return best}

/* ---------- 小怪 ---------- */
function spawnEn(k,x){const gy=gndAt(x,0)||FLOOR;const base={k,x,y:gy,vx:0,vy:0,hp:6,r:8,hit:0,t:0,dead:false,face:-1,
 onKill(){this.dead=true;SFX.crumble();burst(this.x,this.y,12,{cols:this.cols||["#fff"],s0:50,s1:160});P.stats.dmg+=5}};
 if(k==="crab"||k==="mush")Object.assign(base,{hp:6,r:8,cols:k==="crab"?["#e5612f","#ffb07a"]:["#c8323a","#f3ead6"]});
 if(k==="peng")Object.assign(base,{hp:7,r:8,cols:["#2b2433","#f6f9fc"],slide:1});
 if(k==="icecan")Object.assign(base,{hp:16,r:10,cols:["#bfe4ff","#7fc6ef"],ft:1.2,n:0,fixed:1});
 if(k==="icicle"||k==="rock"||k==="lavaflow"){for(let i=0;i<(k==="rock"?4:3);i++){const x=CAM.x+VW*.3+i*rnd(60,90);if(k==="lavaflow")setTimeout(()=>{if(G.mode==="fight")rgGeyser(x)},i*400);else icicleRG(x,.5+i*.3,k==="rock")}return}
 if(k==="hop")Object.assign(base,{hp:9,r:8,cols:["#2b2433","#5a4a6a"],jt:rnd(.5,1.2)});
 if(k==="cannon"||k==="flower")Object.assign(base,{hp:16,r:10,cols:k==="cannon"?["#3b3a48","#8d877a"]:["#e58aa0","#3d7a34"],ft:1.2,n:0,fixed:1});
 base.hp=Math.round(base.hp*1.4);RG.en.push(base)}
function spawnGull(){const th=RG.lv.theme;RG.en.push({k:"gull",x:CAM.x+VW+20,y:rnd(60,130),vx:-rnd(110,140),vy:0,hp:6,r:8,hit:0,t:0,dead:false,dive:0,cols:th==="port"?["#f3ead6","#9aa3ad"]:["#ffd23f","#2b2433"],
 onKill(){this.dead=true;SFX.crumble();burst(this.x,this.y,10,{cols:this.cols,s0:50,s1:140});P.stats.dmg+=3}})}
function icicleRG(x,delay,rock){EB.push({x,y:-12,vy:0,r:6,life:delay+3,rock,
 upd(b,dt){if(b.t<delay)return;b.vy+=900*dt;b.y+=b.vy*dt;const gy=gndAt(b.x,b.y-20);if(gy!=null&&b.y>gy-6||b.y>VH+20){b.dead=true;SFX[b.rock?"rock":"sugar"]();burst(b.x,b.y,6,{cols:b.rock?["#5a4a48","#8a7468"]:["#cfe6f2","#fff"],ang:-1.57,spread:1.2,s0:40,s1:120})}},
 draw(b){if(b.t<delay){if(Math.floor(b.t*14)%2){g.globalAlpha=.35;rect(b.x-1,0,2,VH,b.rock?"#e8602a":"#bfe4ff");g.globalAlpha=1}return}if(b.rock){circ(b.x,b.y,8,"#1d1a22");circ(b.x,b.y,7,"#5a4a48");circ(b.x-2,b.y-2,3,"#8a7468")}else{g.fillStyle="#1d1a22";g.beginPath();g.moveTo(b.x-5,b.y-14);g.lineTo(b.x+5,b.y-14);g.lineTo(b.x,b.y+6);g.fill();g.fillStyle="#bfe4ff";g.beginPath();g.moveTo(b.x-4,b.y-13);g.lineTo(b.x+4,b.y-13);g.lineTo(b.x,b.y+4);g.fill()}}})}
function rgGeyser(x){EB.push({x,y:FLOOR,r:0,keep:1,life:1.7,
 upd(b,dt){if(b.t>.8&&!b.f){b.f=1;SFX.boom()}},box(){return this.t>.8&&this.t<1.6?{x:this.x-9,y:0,w:18,h:FLOOR}:{x:-99,y:-99,w:0,h:0}},
 draw(b){if(b.t<.8){circ(b.x,FLOOR-1,3+Math.sin(b.t*30),"#ffb04a");if(Math.floor(b.t*14)%2){g.globalAlpha=.3;rect(b.x-8,0,16,FLOOR,"#e8602a");g.globalAlpha=1}}else if(b.t<1.6){rect(b.x-9,0,18,FLOOR,"#1d1a22");rect(b.x-8,0,16,FLOOR,"#e8602a");rect(b.x-4,0,6,FLOOR,"#ffb04a")}}})}
function seed(x,y,pink){const a=Math.atan2(P.y-16-y,P.x-x);EB.push({x,y,vx:Math.cos(a)*150,vy:Math.sin(a)*150-40,gr:120,r:4,pink,life:4,
 draw(b){circ(b.x,b.y,b.r+1,"#160f1c");circ(b.x,b.y,b.r,b.pink?"#ff8fc8":RG.lv.theme==="port"?"#3b3a48":"#7a4e32");rect(b.x-1,b.y-2,2,1,"#fff")}})}
function rgEnUpdate(dt){for(const e of RG.en){if(e.dead)continue;e.t+=dt;e.hit=Math.max(0,e.hit-dt);
  if(e.k==="peng"){const dir=P.x<e.x?-1:1;e.face=dir;e.vx=lerp(e.vx,dir*130,dt*1.2);e.x+=e.vx*dt;const gy=gndAt(e.x,e.y-6);if(gy==null){e.vy=(e.vy||0)+900*dt;e.y+=e.vy*dt;if(e.y>VH+20)e.dead=true}else e.y=gy}
  else if(e.k==="icecan"){e.ft-=dt;e.face=P.x<e.x?-1:1;if(e.ft<=0&&Math.abs(P.x-e.x)<VW*.7){e.ft=1.35;e.n++;const a=Math.atan2(P.y-16-(e.y-14),P.x-e.x);for(const d of[-.15,0,.15])EB.push({x:e.x,y:e.y-14,vx:Math.cos(a+d)*150,vy:Math.sin(a+d)*150,r:5,frost:30,life:3,draw(q){g.globalAlpha=.85;circ(q.x,q.y,q.r+1,"#7fc6ef");circ(q.x,q.y,q.r-1,"#dff3ff");g.globalAlpha=1}});SFX.sugar();e.rec=.15}e.rec=Math.max(0,(e.rec||0)-dt)}
  else if(e.k==="crab"||e.k==="mush"){const dir=P.x<e.x?-1:1;e.face=dir;e.vx=lerp(e.vx,dir*48,dt*2);e.x+=e.vx*dt;const gy=gndAt(e.x,e.y-6);if(gy==null){e.x-=e.vx*dt;e.vx=0}else e.y=gy}
  else if(e.k==="hop"){e.vy+=900*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;const gy=gndAt(e.x,e.y-10);if(gy!=null&&e.y>=gy&&e.vy>0){e.y=gy;e.vy=0;e.vx=0;e.jt-=dt;if(e.jt<=0){e.jt=rnd(.8,1.4);e.vy=-rnd(300,380);e.vx=(P.x<e.x?-1:1)*rnd(70,110);SFX.jump()}}if(e.y>VH+30)e.dead=true}
  else if(e.k==="cannon"||e.k==="flower"){e.ft-=dt;e.face=P.x<e.x?-1:1;if(e.ft<=0&&Math.abs(P.x-e.x)<VW*.7){e.ft=1.35;e.n++;if(e.k==="icecan"){const a=Math.atan2(P.y-16-(e.y-14),P.x-e.x);for(const d of[-.15,0,.15])EB.push({x:e.x,y:e.y-14,vx:Math.cos(a+d)*150,vy:Math.sin(a+d)*150,r:5,frost:30,life:3,draw(q){g.globalAlpha=.85;circ(q.x,q.y,q.r+1,"#7fc6ef");circ(q.x,q.y,q.r-1,"#dff3ff");g.globalAlpha=1}});SFX.sugar()}else{seed(e.x+e.face*10,e.y-14,e.n%3===0);if(e.k==="cannon")SFX.cannon();else SFX.sugar()}e.rec=.15}e.rec=Math.max(0,(e.rec||0)-dt)}
  else if(e.k==="gull"){if(!e.dive&&Math.abs(e.x-P.x)<110){e.dive=1;e.vy=140;SFX.tele()}if(e.dive){e.vy-=160*dt}else e.y+=Math.sin(e.t*5)*30*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.x<CAM.x-40||e.y<-40)e.dead=true}
  // 碰到主角
  if(!e.dead&&P.inv<=0&&P.superT<=0&&overlap(pBox(P),{x:e.x-e.r,y:e.y-e.r*2,w:e.r*2,h:e.r*2}))playerHurt()}
 RG.en=RG.en.filter(e=>!e.dead&&e.x>CAM.x-80)}

function rgUpdate(dt){const b=B;b.t+=dt;if(b.state==="intro"){return}if(b.state==="ko"){b.koT+=dt;return}
 // 镜头：主角在画面 40% 处，只往前不往后
 if(CAM.auto){CAM.x=Math.min(CAM.W-VW,CAM.x+CAM.auto*dt);if(P.x<CAM.x+16){P.x=CAM.x+16}}else{const tx=clamp(P.x-VW*.4,0,CAM.W-VW);CAM.x=Math.max(CAM.x,lerp(CAM.x,tx,Math.min(1,dt*5)))}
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
 else if(th==="ice"){rect(0,0,VW,VH,"#2a3a5a");for(let b=0;b<3;b++){g.globalAlpha=.18;g.fillStyle=["#7fe0c0","#9fd0ff","#c8a6e6"][b];g.beginPath();for(let x=0;x<=VW;x+=12){const y=40+b*14+Math.sin(x*.02+G.t*.5+b-cx*.003)*14;x?g.lineTo(x,y):g.moveTo(x,y)}for(let x=VW;x>=0;x-=12)g.lineTo(x,70+b*14+Math.sin(x*.02+G.t*.5+b+.5)*8);g.fill()}g.globalAlpha=1;
  for(let i=0;i<7;i++){const x=((i*110-cx*.12)%(VW+160)+VW+160)%(VW+160)-80;g.fillStyle="#6b8aa0";g.beginPath();g.moveTo(x-60,180);g.lineTo(x,90+(i%3)*14);g.lineTo(x+60,180);g.fill();g.fillStyle="#eaf6fc";g.beginPath();g.moveTo(x-16,118+(i%3)*14);g.lineTo(x,90+(i%3)*14);g.lineTo(x+16,118+(i%3)*14);g.fill()}
  rect(0,170,VW,VH,"#9fc6dc");for(let i=0;i<9;i++){const x=((i*70-cx*.35)%(VW+100)+VW+100)%(VW+100)-50;g.fillStyle="#2f5e4f";g.beginPath();g.moveTo(x-10,200);g.lineTo(x,160);g.lineTo(x+10,200);g.fill();g.fillStyle="#f6f9fc";g.beginPath();g.moveTo(x-5,175);g.lineTo(x,160);g.lineTo(x+5,175);g.fill()}
  for(let i=0;i<40;i++){const x=((i*41+G.t*14-cx*.6)%VW+VW)%VW,y=(i*37+G.t*30)%VH;rect(x,y,1,1,"#fff")}}
 else if(th==="mine"){rect(0,0,VW,VH,"#1d1414");{const gr=g.createLinearGradient(0,0,0,VH);gr.addColorStop(0,"#2a1818");gr.addColorStop(1,"#5a2218");g.fillStyle=gr;g.fillRect(0,0,VW,VH)}
  for(let i=0;i<8;i++){const x=((i*80-cx*.2)%(VW+120)+VW+120)%(VW+120)-60;rect(x,0,14,VH,"#2a1a18");rect(x+2,0,2,VH,"#3a2420");g.fillStyle="#3a2420";g.beginPath();g.moveTo(x-30,0);g.lineTo(x+7,40+i%3*10);g.lineTo(x+44,0);g.fill()}
  for(let i=0;i<6;i++){const x=((i*120-cx*.45)%(VW+140)+VW+140)%(VW+140)-70;rect(x,60+(i%2)*40,4,VH,"#e8602a");rect(x+1,60+(i%2)*40,2,VH,"#ffb04a")}
  g.globalAlpha=.6;for(let i=0;i<20;i++){const x=((i*53-cx*.7)%VW+VW)%VW,y=VH-((G.t*40+i*31)%VH);rect(x,y,1,2,"#ffb04a")}g.globalAlpha=1}
 else{rect(0,0,VW,VH,"#f6d6dc");rect(0,0,VW,50,"#eec0cc");
  for(let i=0;i<7;i++){const x=((i*90-cx*.12)%(VW+120)+VW+120)%(VW+120)-60;rect(x+18,120,6,80,"#8a6a7a");for(let k=0;k<5;k++)circ(x+21+Math.cos(k*1.3)*18,110+Math.sin(k*1.7)*10,16,"#f0b0c4")}
  for(let i=0;i<8;i++){const x=((i*80-cx*.35)%(VW+120)+VW+120)%(VW+120)-60;rect(x+10,90,10,150,"#5a3a46");for(let k=0;k<6;k++)circ(x+15+Math.cos(k*1.1)*24,84+Math.sin(k*1.9)*14,20,k%2?"#e58aa0":"#d96f8e")}
  g.globalAlpha=.8;for(let i=0;i<24;i++){const x=((i*41+G.t*20-cx*.6)%VW+VW)%VW,y=(i*37+G.t*30)%VH;rect(x,y,2,2,"#ffd1dc")}g.globalAlpha=1}}
function rgGround(){const th=RG.lv.theme;
 for(const s of SOL){if(s.gnd){if(th==="port"){// 屋顶：瓦片 + 下面的墙和窗
    rect(s.x,s.y,s.w,VH-s.y,"#160f1c");rect(s.x+1,s.y+10,s.w-2,VH-s.y,"#e8dcc4");for(let x=s.x+10;x<s.x+s.w-14;x+=34)rect(x,s.y+18,12,14,"#7fb4d8"),rect(x,s.y+18,12,2,"#3b3a48");
    const roof=((s.x/10)|0)%2?"#c8323a":"#2d6e74";rect(s.x,s.y,s.w,10,roof);for(let x=s.x;x<s.x+s.w;x+=6)rect(x,s.y+((x/6)%2?4:6),5,1,"#160f1c");rect(s.x,s.y,s.w,2,"#f3ead6")}
   else if(th==="ice"){rect(s.x,s.y,s.w,VH-s.y,"#160f1c");rect(s.x+1,s.y+1,s.w-2,VH-s.y,"#7fa8c0");for(let x=s.x+6;x<s.x+s.w-6;x+=19)rect(x,s.y+12+((x*7)%10),10,1,"#a9cfe4");rect(s.x+1,s.y+1,s.w-2,5,"#dff3ff");rect(s.x+1,s.y+1,s.w-2,2,"#ffffff")}
   else if(th==="mine"){rect(s.x,s.y,s.w,VH-s.y,"#160f1c");rect(s.x+1,s.y+3,s.w-2,VH-s.y,"#3a2a24");for(let x=s.x;x<s.x+s.w;x+=10)rect(x,s.y+2,6,3,"#6b4a2c");rect(s.x,s.y,s.w,2,"#8d877a");for(let x=s.x+20;x<s.x+s.w;x+=60){rect(x,s.y+5,3,VH-s.y,"#5a3a26")}}
   else{rect(s.x,s.y,s.w,VH-s.y,"#160f1c");rect(s.x+1,s.y+1,s.w-2,VH-s.y,"#7a4e32");for(let x=s.x+4;x<s.x+s.w;x+=11)rect(x,s.y+10+((x*7)%12),3,2,"#5a3a26");rect(s.x+1,s.y+1,s.w-2,5,"#6fb04f");rect(s.x+1,s.y+1,s.w-2,2,"#93c46c");for(let x=s.x+3;x<s.x+s.w-3;x+=5)rect(x,s.y-1,1,2,"#6fb04f")}}
  else if(s.plat){if(th==="ice"){rect(s.x-1,s.y-1,s.w+2,7,"#160f1c");rect(s.x,s.y,s.w,5,"#bfe4ff");rect(s.x,s.y,s.w,2,"#fff")}else if(th==="mine"){rect(s.x-1,s.y-1,s.w+2,6,"#160f1c");rect(s.x,s.y,s.w,2,"#8d877a");for(let x=s.x;x<s.x+s.w;x+=10)rect(x,s.y+2,6,3,"#6b4a2c");rect(s.x+4,s.y+5,3,14,"#5a3a26");rect(s.x+s.w-7,s.y+5,3,14,"#5a3a26")}else if(th==="port"){rect(s.x-1,s.y-1,s.w+2,7,"#160f1c");rect(s.x,s.y,s.w,5,"#8a5a3a");rect(s.x,s.y,s.w,2,"#a8743e");g.strokeStyle="#f3ead6";g.beginPath();g.moveTo(s.x+4,s.y+5);g.lineTo(s.x+4,s.y+24);g.moveTo(s.x+s.w-4,s.y+5);g.lineTo(s.x+s.w-4,s.y+24);g.stroke()}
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
 else if(e.k==="peng"){rect(x-8,y-14,16,14,"#160f1c");rect(x-7,y-13,14,13,w?"#fff":"#2b2433");rect(x-4,y-11,9,10,w?"#fff":"#f6f9fc");rect(x+f*3-1,y-11,2,2,"#160f1c");rect(x+f*6,y-8,3,2,"#e9b44c");rect(x-6,y-1,5,2,"#e9b44c");rect(x+1,y-1,5,2,"#e9b44c")}
 else if(e.k==="icecan"){rect(x-11,y-10,22,10,"#160f1c");rect(x-10,y-9,20,8,"#7fa8c0");g.save();g.translate(x,y-12);g.rotate(f<0?Math.PI+.35:-.35);rect(-2-(e.rec||0)*20,-5,18,10,"#160f1c");rect(-1-(e.rec||0)*20,-4,16,8,w?"#fff":"#bfe4ff");g.restore()}
 else if(e.k==="gull"&&RG.lv.theme==="mine"){const fl=Math.sin(e.t*16)*5;circ(x,y,5,"#160f1c");circ(x,y,4,w?"#fff":"#5a2a2a");g.fillStyle="#160f1c";g.beginPath();g.moveTo(x-3,y);g.lineTo(x-14,y-fl-3);g.lineTo(x-8,y+3);g.fill();g.beginPath();g.moveTo(x+3,y);g.lineTo(x+14,y-fl-3);g.lineTo(x+8,y+3);g.fill();rect(x-2,y-1,1,1,"#ffb04a");rect(x+1,y-1,1,1,"#ffb04a")}
 else if(e.k==="gull"&&RG.lv.theme==="ice"){const fl=Math.sin(e.t*16)*4;g.strokeStyle="#160f1c";g.lineWidth=3;g.beginPath();g.moveTo(x-12,y-fl);g.quadraticCurveTo(x-5,y-6,x,y);g.quadraticCurveTo(x+5,y-6,x+12,y-fl);g.stroke();g.strokeStyle=w?"#fff":"#bfe4ff";g.lineWidth=1.5;g.stroke()}
 else if(e.k==="gull"){const fl=Math.sin(e.t*16)*4;if(RG.lv.theme==="port"){g.strokeStyle="#160f1c";g.lineWidth=3;g.beginPath();g.moveTo(x-12,y-fl);g.quadraticCurveTo(x-5,y-6,x,y);g.quadraticCurveTo(x+5,y-6,x+12,y-fl);g.stroke();g.strokeStyle=w?"#fff":"#f3ead6";g.lineWidth=1.5;g.stroke();rect(x-2,y-1,5,3,"#ffb04a")}
  else{circ(x,y,7,"#160f1c");circ(x,y,6,w?"#fff":"#ffd23f");rect(x-3,y-6,2,12,"#2b2433");rect(x+1,y-6,2,12,"#2b2433");g.globalAlpha=.7;circ(x-2,y-8-fl*.5,4,"#fff");circ(x+3,y-8+fl*.5,4,"#fff");g.globalAlpha=1}}}}
function rgFront(){if(CAM.auto&&P&&!P.dead){const x=P.x,y=P.y;rect(x-14,y-12,28,12,"#160f1c");rect(x-13,y-11,26,10,"#6b4a2c");rect(x-13,y-11,26,2,"#8a5a3a");for(const dx of[-8,8]){circ(x+dx,y,4,"#160f1c");circ(x+dx,y,3,"#8d877a");rect(x+dx-1,y-1,2,2,"#3a3440")}if(P.ground&&Math.random()<.4)burst(x-12,y,1,{cols:["#ffb04a","#fff3c4"],s0:20,s1:80,gr:300})}}
function rgHud(){txt(`奶蛙币 ${RG.coins.filter(c=>c.got).length} / 5`,VW-10,8,{c:PAL.gold,align:"right"});const k=clamp(P.x/RG.end,0,1);rect(VW/2-80,10,160,4,PAL.ink);rect(VW/2-79,11,158*k,2,PAL.gold);txt("终",VW/2+86,4,{c:PAL.gold})}
