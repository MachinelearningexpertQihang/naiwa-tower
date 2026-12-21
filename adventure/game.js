/* 奶蛙冒险队 · 战斗原型 v0.0.1
   三条路的怪往下走，路尽头是奶蛙窝。每条路一只守卫伙伴自动打（属性克制）；玩家在下面拉弹弓，把「弹手」伙伴亲手弹出去：
   骑士奶蛙=穿透一排，功夫奶蛙=撞怪反弹连击，茶壶奶蛙=落点溅射。打怪攒能量放彩虹奶蛙大招，打怪掉弹珠（之后拿去弹珠台）。 */
"use strict";
const VER="0.0.1";
const cv=document.getElementById("cv"),x=cv.getContext("2d");
let W=405,H=720,DPR=1,LX=[],LINE=0,GY=0,SY=0,TOP=74;
function resize(){W=Math.min(innerWidth,480);H=innerHeight;DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+"px";cv.style.height=H+"px";x.setTransform(DPR,0,0,DPR,0,0);
 LX=[W*.2,W*.5,W*.8];LINE=H-236;GY=H-186;SY=H-88}
resize();addEventListener("resize",resize);

/* ---------- 图片 ---------- */
const IMG={},WHITE={};
function load(k,src){return new Promise(r=>{const i=new Image();i.onload=()=>{IMG[k]=i;r()};i.onerror=()=>r();i.src=src})}
function white(k){if(WHITE[k])return WHITE[k];const i=IMG[k];if(!i)return null;const c=document.createElement("canvas");c.width=i.width;c.height=i.height;const g=c.getContext("2d");g.drawImage(i,0,0);g.globalCompositeOperation="source-in";g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);return WHITE[k]=c}
const KEYS=["kn","n1","pot","xcf","c3","c2","xsr","nw","andi","e_v_ms","e_msg","e_v_pp","e_sne","e_xcs","e_dga","e_xsk","e_v_xc"];
const ready=Promise.all(KEYS.map(k=>load(k,"img/"+k+".webp")).concat([load("bg","bg/swamp.jpg")]));

/* ---------- 声音 ---------- */
let AC=null;const BUF={};
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")AC.resume();return AC}
function loadSfx(k){if(BUF[k]||!ac())return;BUF[k]="…";fetch("sfx/"+k+".mp3").then(r=>r.arrayBuffer()).then(a=>AC.decodeAudioData(a,b=>{BUF[k]=b},()=>{delete BUF[k]})).catch(()=>{delete BUF[k]})}
function sfx(k,v=1,r=1){const c=ac();if(!c)return;const b=BUF[k];if(!b||b==="…"){loadSfx(k);return}const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=r;g.gain.value=v;s.connect(g);g.connect(c.destination);s.start()}
function tone(f,d,v,type="sine",slide=0){const c=ac();if(!c)return;const t=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,v,f=1200){const c=ac();if(!c)return;const n=c.sampleRate*d,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=b;fl.type="lowpass";fl.frequency.value=f;g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(c.destination);s.start()}
const SND={shoot:()=>{tone(520,.12,.08,"triangle",2.2);noise(.06,.05,3000)},hit:()=>tone(180+Math.random()*60,.08,.07,"square",.5),
 boom:()=>{noise(.35,.22,700);tone(90,.3,.18,"sine",.4)},kill:()=>tone(660+Math.random()*200,.09,.05,"triangle",1.5),coin:()=>tone(1400+Math.random()*300,.06,.03,"sine"),
 bite:()=>{noise(.08,.1,500);tone(110,.1,.08,"sawtooth",.6)},bolt:()=>tone(900,.04,.015,"sine",.7),ult:()=>{[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>tone(f,.25,.06,"triangle"),i*60))}};

/* ---------- 属性：水>火>木>土>雷>水 ---------- */
const EL={水:"#4fb8ff",火:"#ff6a3d",木:"#5ed36a",土:"#d0a060",雷:"#c08bff"};
const BEAT={水:"火",火:"木",木:"土",土:"雷",雷:"水"};
const mult=(a,b)=>BEAT[a]===b?1.5:BEAT[b]===a?.7:1;

/* ---------- 数据 ---------- */
const FOES={
 rat:{n:"奶鼠",img:"e_v_ms",hp:34,spd:40,r:24,el:"土",atk:3},
 ratg:{n:"灰奶鼠",img:"e_msg",hp:44,spd:34,r:26,el:"雷",atk:4},
 mud:{n:"小泥怪",img:"e_v_xc",hp:18,spd:62,r:19,el:"土",atk:2},
 snake:{n:"泥沼奶蛇",img:"e_sne",hp:48,spd:48,r:24,el:"木",atk:4},
 dog:{n:"泥巴奶狗",img:"e_dga",hp:70,spd:40,r:30,el:"木",atk:5},
 poo:{n:"泥巴奶屎",img:"e_v_pp",hp:110,spd:22,r:31,el:"土",atk:6},
 crawl:{n:"沼泽爬行奶蛙",img:"e_xcs",hp:130,spd:27,r:36,el:"水",atk:7},
 boss:{n:"沼泽之王",img:"e_xsk",hp:1500,spd:11,r:72,el:"木",atk:12,boss:1}};
const GUARDS=[{n:"水奶蛙",img:"c3",el:"水"},{n:"火奶蛙",img:"xcf",el:"火"},{n:"木奶蛙",img:"c2",el:"木"}];
const AMMO=[{k:"knight",n:"骑士奶蛙",img:"kn",el:"土",dmg:34,tip:"穿透"},{k:"kungfu",n:"功夫奶蛙",img:"n1",el:"雷",dmg:24,tip:"反弹连击"},{k:"pot",n:"茶壶奶蛙",img:"pot",el:"火",dmg:30,tip:"溅射"}];
/* 6 波：越往后越多越硬，最后一波首领 */
function makeWaves(){const W=[],P=[["rat","mud"],["rat","snake","mud"],["ratg","snake","dog"],["dog","poo","snake","mud"],["crawl","ratg","poo","dog"]];
 for(let w=0;w<5;w++){const list=[];const n=6+w*3;for(let i=0;i<n;i++){const p=P[w];list.push({k:p[Math.floor(Math.random()*p.length)],lane:Math.floor(Math.random()*3),t:i*(1.5-w*.12)+Math.random()*.5})}
  if(w>=2){const lane=Math.floor(Math.random()*3);for(let i=0;i<4;i++)list.push({k:"mud",lane,t:n*.9+i*.35})}W.push(list)}
 const b=[{k:"boss",lane:1,t:1.5}];for(let i=0;i<10;i++)b.push({k:i%3?"mud":"rat",lane:i%3,t:5+i*2.4});W.push(b);return W}

/* ---------- 状态 ---------- */
let S=null;
function newGame(){S={t:0,wave:0,waves:makeWaves(),wt:-2.5,spawned:0,foes:[],shots:[],bolts:[],parts:[],texts:[],coins:[],nestHp:100,nestMax:100,energy:0,marbles:0,
 ammoIdx:0,reload:0,aim:null,shake:0,freeze:0,gCd:[.3,.6,.9],gKick:[0,0,0],tut:1,firstShot:false,over:false,bossOn:null,ultT:0,kills:0,flash:0,banner:{s:"第 1 波",t:2}}}

/* ---------- 输入 ---------- */
const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
const ULT={x:()=>W-46,y:()=>SY+2,r:30};
cv.addEventListener("pointerdown",e=>{ac();if(!S||S.over)return;const p=pt(e);
 if(Math.hypot(p.x-ULT.x(),p.y-ULT.y())<ULT.r+8){if(S.energy>=100)ult();return}
 if(p.y>LINE+20&&S.reload<=0){S.aim={sx:p.x,sy:p.y,x:p.x,y:p.y};try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
cv.addEventListener("pointermove",e=>{if(!S||!S.aim)return;const p=pt(e);S.aim.x=p.x;S.aim.y=p.y});
const endAim=()=>{if(!S||!S.aim)return;const v=aimVec();S.aim=null;if(v)fire(v)};
cv.addEventListener("pointerup",endAim);cv.addEventListener("pointercancel",()=>{if(S)S.aim=null});
/* 拉的反方向就是发射方向；只能往上打，最多偏 75° */
function aimVec(){const a=S.aim;let dx=a.sx-a.x,dy=a.sy-a.y;let L=Math.hypot(dx,dy);if(L<16)return null;L=Math.min(L,120);let ang=Math.atan2(dx,-dy);ang=Math.max(-1.31,Math.min(1.31,ang));
 const p=L/120;return{dx:Math.sin(ang),dy:-Math.cos(ang),p,spd:560+p*820}}

/* ---------- 发射 ---------- */
function fire(v){const a=AMMO[S.ammoIdx];S.ammoIdx=(S.ammoIdx+1)%AMMO.length;S.reload=.42;S.firstShot=true;S.tut=0;
 S.shots.push({x:W/2,y:SY-26,vx:v.dx*v.spd,vy:v.dy*v.spd,r:21,a,hit:new Set(),left:a.k==="kungfu"?4:99,wall:0,rot:0,last:null,lastT:0,dmgMul:.75+v.p*.5});
 SND.shoot();sfx("flip1",.35,1.4)}
function ult(){S.energy=0;S.ultT=1.4;S.flash=.5;SND.ult();sfx("laugh3",.9);shake(10);
 for(const f of S.foes)if(!f.dead)setTimeout(()=>{if(!f.dead)hurt(f,f.boss?260:90,"水",{ult:1})},200+Math.random()*700)}

/* ---------- 伤害 ---------- */
function hurt(f,base,el,o={}){if(f.dead)return;const m=mult(el,f.el);const crit=Math.random()<.12;let d=Math.round(base*m*(crit?1.8:1));f.hp-=d;f.flash=.12;f.kb=Math.min(14,f.kb+(f.boss?1:6));
 const c=crit?"#ff4d4d":m>1?"#ffe14a":m<1?"#b8b0c8":"#fff";S.texts.push({x:f.x+(Math.random()-.5)*20,y:f.y-f.r,s:(m>1&&!crit?"克制 ":"")+d,c,life:.8,sz:crit?26:m>1?22:18});
 if(f.boss)S.energy=Math.min(100,S.energy+d/60);
 for(let i=0;i<5;i++)S.parts.push({x:f.x,y:f.y,vx:(Math.random()-.5)*220,vy:(Math.random()-.8)*200,life:.4,c:EL[el],sz:3+Math.random()*3});
 if(!o.quiet)SND.hit();
 if(f.hp<=0){f.dead=true;S.kills++;S.energy=Math.min(100,S.energy+(f.boss?40:7));SND.kill();
  for(let i=0;i<14;i++)S.parts.push({x:f.x,y:f.y,vx:(Math.random()-.5)*320,vy:(Math.random()-.5)*320,life:.6,c:i%2?"#fff":EL[f.el],sz:4+Math.random()*4});
  const n=f.boss?12:1+(Math.random()<.4);for(let i=0;i<n;i++)S.coins.push({x:f.x,y:f.y,vx:(Math.random()-.5)*160,vy:-120-Math.random()*120,t:0});
  if(f.boss){shake(16);S.freeze=.25;sfx("laugh2",1);S.banner={s:"打倒了沼泽之王！",t:2.2}}else if(Math.random()<.08)sfx(["gaga","laugh1"][Math.floor(Math.random()*2)],.5)}}
const shake=v=>{S.shake=Math.max(S.shake,v)};

/* ---------- 更新 ---------- */
function update(dt){if(S.freeze>0){S.freeze-=dt;return}S.t+=dt;
 // 刷怪
 if(S.wave<S.waves.length){S.wt+=dt;const L=S.waves[S.wave];while(S.spawned<L.length&&L[S.spawned].t<=S.wt){const s=L[S.spawned++],d=FOES[s.k];
   const f={...d,k:s.k,hp:d.hp,max:d.hp,x:LX[s.lane]+(Math.random()-.5)*16,y:TOP-d.r,lane:s.lane,flash:0,kb:0,bite:0,bob:Math.random()*6,dead:false,sum:4};S.foes.push(f);
   if(f.boss){S.bossOn=f;S.banner={s:"首领：沼泽之王",t:2.4};shake(8);sfx("gaga",1,.6)}}
  if(S.spawned>=L.length&&S.foes.every(f=>f.dead)){S.wave++;S.spawned=0;S.wt=-1.2;if(S.wave<S.waves.length){S.banner={s:S.wave===S.waves.length-1?"最后一波！":`第 ${S.wave+1} 波`,t:1.8};sfx("tin2",.6)}}}
 else if(!S.over&&S.foes.every(f=>f.dead)){S.over=true;setTimeout(()=>finish(true),900)}
 // 怪
 for(const f of S.foes){if(f.dead)continue;f.bob+=dt*8;f.flash=Math.max(0,f.flash-dt);if(f.kb>0){f.y-=f.kb*dt*14;f.kb=Math.max(0,f.kb-dt*60)}
  const stop=LINE-f.r*.35;if(f.y<stop)f.y+=f.spd*dt;else{f.y=stop;f.bite-=dt;if(f.bite<=0){f.bite=1.1;S.nestHp-=f.atk;SND.bite();shake(f.boss?9:3);S.texts.push({x:f.x,y:LINE+6,s:"-"+f.atk,c:"#ff6a6a",life:.7,sz:16});if(S.nestHp<=0&&!S.over){S.nestHp=0;S.over=true;setTimeout(()=>finish(false),700)}}}
  if(f.boss){f.sum-=dt;if(f.sum<=0){f.sum=5;for(let i=0;i<3;i++){const d=FOES.mud;S.foes.push({...d,k:"mud",hp:d.hp,max:d.hp,x:f.x+(i-1)*60,y:f.y+20,lane:i,flash:0,kb:0,bite:0,bob:0,dead:false})}sfx("gaga",.7,.8)}}}
 S.foes=S.foes.filter(f=>!f.dead||false);
 // 守卫自动打：打本路最前面的怪
 for(let i=0;i<3;i++){S.gCd[i]-=dt;S.gKick[i]=Math.max(0,S.gKick[i]-dt*6);if(S.gCd[i]<=0){const tg=S.foes.filter(f=>!f.dead&&Math.abs(f.x-LX[i])<70&&f.y>TOP).sort((a,b)=>b.y-a.y)[0];
  if(tg){S.gCd[i]=.85;S.gKick[i]=1;S.bolts.push({x:LX[i],y:GY-30,tx:tg,el:GUARDS[i].el,spd:620});SND.bolt()}else S.gCd[i]=.2}}
 for(const b of S.bolts){const t=b.tx;if(t.dead){b.dead=true;continue}const dx=t.x-b.x,dy=t.y-b.y,L=Math.hypot(dx,dy);if(L<t.r*.6+6){hurt(t,9,b.el,{quiet:1});b.dead=true;continue}b.x+=dx/L*b.spd*dt;b.y+=dy/L*b.spd*dt}
 S.bolts=S.bolts.filter(b=>!b.dead);
 // 弹手
 S.reload=Math.max(0,S.reload-dt);
 for(const s of S.shots){const steps=3;for(let k=0;k<steps&&!s.dead;k++){s.x+=s.vx*dt/steps;s.y+=s.vy*dt/steps;s.rot+=dt*8/steps;
   if(s.x<s.r){s.x=s.r;s.vx=Math.abs(s.vx);s.wall++;SND.hit()}if(s.x>W-s.r){s.x=W-s.r;s.vx=-Math.abs(s.vx);s.wall++;SND.hit()}
   if(s.y<TOP-40||s.y>H||s.wall>4){s.dead=true;break}
   s.lastT-=dt/steps;
   for(const f of S.foes){if(f.dead||s.hit.has(f)&&s.a.k!=="kungfu")continue;if(s.a.k==="kungfu"&&f===s.last&&s.lastT>0)continue;
    if(Math.hypot(f.x-s.x,f.y-s.y)>f.r*.75+s.r)continue;
    const dm=s.a.dmg*s.dmgMul;
    if(s.a.k==="knight"){s.hit.add(f);hurt(f,dm,s.a.el);S.freeze=.03}
    else if(s.a.k==="kungfu"){hurt(f,dm,s.a.el);s.last=f;s.lastT=.25;s.left--;const nx=(s.x-f.x),ny=(s.y-f.y),nl=Math.hypot(nx,ny)||1,ux=nx/nl,uy=ny/nl,dot=s.vx*ux+s.vy*uy;
     s.vx-=2*dot*ux;s.vy-=2*dot*uy;if(s.vy>-60)s.vy=-Math.abs(s.vy)-200; /* 别往家里弹 */
     S.texts.push({x:s.x,y:s.y-20,s:"连击×"+(4-s.left),c:"#c08bff",life:.6,sz:15});if(s.left<=0)s.dead=true;S.freeze=.04}
    else if(s.a.k==="pot"){s.dead=true;boom(s.x,s.y,dm,s.a.el)}
    if(s.dead)break}}}
 S.shots=S.shots.filter(s=>!s.dead);
 // 粒子、飘字、弹珠
 for(const p of S.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;p.life-=dt}S.parts=S.parts.filter(p=>p.life>0);
 for(const t of S.texts){t.y-=40*dt;t.life-=dt}S.texts=S.texts.filter(t=>t.life>0);
 for(const c of S.coins){c.t+=dt;if(c.t<.45){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=420*dt}else{const tx=W-60,ty=28,k=Math.min(1,(c.t-.45)*3.2);c.x+=(tx-c.x)*k;c.y+=(ty-c.y)*k;if(Math.hypot(tx-c.x,ty-c.y)<10){c.done=true;S.marbles++;SND.coin()}}}
 S.coins=S.coins.filter(c=>!c.done);
 S.shake=Math.max(0,S.shake-dt*40);S.flash=Math.max(0,S.flash-dt);S.ultT=Math.max(0,S.ultT-dt);if(S.banner)S.banner.t-=dt}
function boom(px,py,d,el){shake(7);S.freeze=.06;SND.boom();for(const f of S.foes)if(!f.dead&&Math.hypot(f.x-px,f.y-py)<84+f.r*.5)hurt(f,d,el,{quiet:1});
 for(let i=0;i<26;i++){const a=Math.random()*6.3,v=120+Math.random()*260;S.parts.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.55,c:i%3?"#ffb347":"#fff3b0",sz:5+Math.random()*5})}
 S.parts.push({ring:1,x:px,y:py,life:.35,c:"#ffd27a"})}

/* ---------- 画 ---------- */
function img(k,cx,cy,w,flip){const i=IMG[k];if(!i)return;const h=w*i.height/i.width;x.save();x.translate(cx,cy);if(flip)x.scale(-1,1);x.drawImage(i,-w/2,-h/2,w,h);x.restore()}
function rr(px,py,w,h,r){x.beginPath();x.roundRect?x.roundRect(px,py,w,h,r):x.rect(px,py,w,h)}
function draw(){x.save();if(S.shake>0)x.translate((Math.random()-.5)*S.shake,(Math.random()-.5)*S.shake);
 // 背景：沼泽图铺满（裁中间），往下渐暗
 const bg=IMG.bg;if(bg){const s=Math.max(W/bg.width,(LINE+40)/bg.height);const bw=bg.width*s,bh=bg.height*s;x.drawImage(bg,(W-bw)/2,LINE+40-bh,bw,bh);if(LINE+40-bh>0){x.fillStyle="#1d2a1a";x.fillRect(0,0,W,LINE+40-bh)}}
 let g=x.createLinearGradient(0,0,0,LINE);g.addColorStop(0,"rgba(10,14,20,.55)");g.addColorStop(.25,"rgba(10,14,20,.05)");g.addColorStop(1,"rgba(10,20,10,.25)");x.fillStyle=g;x.fillRect(0,0,W,LINE+40);
 // 三条小路
 for(let i=0;i<3;i++){g=x.createLinearGradient(0,TOP,0,LINE);g.addColorStop(0,"rgba(255,240,200,0)");g.addColorStop(1,"rgba(255,240,200,.13)");x.fillStyle=g;rr(LX[i]-34,TOP,68,LINE-TOP,30);x.fill()}
 // 怪
 const fs=S.foes.filter(f=>!f.dead).sort((a,b)=>a.y-b.y);
 for(const f of fs){const w=f.r*2.3,bob=Math.sin(f.bob)*2;x.fillStyle="rgba(0,0,0,.28)";x.beginPath();x.ellipse(f.x,f.y+f.r*.9,f.r*.85,f.r*.28,0,0,6.3);x.fill();
  img(f.img,f.x,f.y+bob,w,f.lane===2);if(f.flash>0){const wi=white(f.img);if(wi){const h=w*wi.height/wi.width;x.globalAlpha=f.flash/.12*.85;x.drawImage(wi,f.x-w/2,f.y+bob-h/2,w,h);x.globalAlpha=1}}
  // 属性点 + 血条
  x.fillStyle=EL[f.el];x.beginPath();x.arc(f.x-f.r*.9,f.y-f.r*.9,6,0,6.3);x.fill();x.strokeStyle="#fff";x.lineWidth=1.5;x.stroke();
  if(f.hp<f.max&&!f.boss){const bw=f.r*1.6;x.fillStyle="rgba(0,0,0,.55)";rr(f.x-bw/2,f.y-f.r*1.15,bw,5,3);x.fill();x.fillStyle=f.hp/f.max>.4?"#7cf07c":"#ff6a6a";rr(f.x-bw/2,f.y-f.r*1.15,bw*f.hp/f.max,5,3);x.fill()}}
 // 守卫的光弹
 for(const b of S.bolts){x.fillStyle=EL[b.el];x.shadowColor=EL[b.el];x.shadowBlur=10;x.beginPath();x.arc(b.x,b.y,5,0,6.3);x.fill();x.shadowBlur=0}
 // 篱笆（奶蛙窝的防线）
 for(let px=6;px<W;px+=22){x.fillStyle="#8a5a2a";rr(px,LINE+6,14,34,5);x.fill();x.fillStyle="#b07a40";rr(px+2,LINE+6,10,6,3);x.fill()}
 x.fillStyle="#6a4018";x.fillRect(0,LINE+16,W,6);x.fillRect(0,LINE+30,W,5);
 // 下半部：奶蛙窝的地面
 g=x.createLinearGradient(0,LINE+40,0,H);g.addColorStop(0,"#3a2a1c");g.addColorStop(1,"#1a120c");x.fillStyle=g;x.fillRect(0,LINE+40,W,H-LINE-40);
 // 守卫
 for(let i=0;i<3;i++){const gd=GUARDS[i],k=S.gKick[i];x.fillStyle="rgba(0,0,0,.3)";x.beginPath();x.ellipse(LX[i],GY+26,26,8,0,0,6.3);x.fill();img(gd.img,LX[i],GY-k*6+Math.sin(S.t*3+i)*1.5,56);
  x.fillStyle=EL[gd.el];x.beginPath();x.arc(LX[i]+24,GY-24,8,0,6.3);x.fill();x.fillStyle="#fff";x.font="900 10px sans-serif";x.fillText(gd.el,LX[i]+24,GY-20.5)}
 // 弹弓
 const cx=W/2;x.strokeStyle="#7a4a1a";x.lineCap="round";x.lineWidth=11;x.beginPath();x.moveTo(cx,SY+60);x.lineTo(cx,SY+14);x.moveTo(cx,SY+14);x.lineTo(cx-30,SY-26);x.moveTo(cx,SY+14);x.lineTo(cx+30,SY-26);x.stroke();
 x.strokeStyle="#a8703a";x.lineWidth=5;x.beginPath();x.moveTo(cx-2,SY+56);x.lineTo(cx-2,SY+16);x.stroke();
 let px=cx,py=SY-26;const a=S.aim,v=a&&aimVec();if(v){px=cx-v.dx*v.p*70;py=SY-26-v.dy*v.p*70}
 x.strokeStyle="#ffcf8a";x.lineWidth=3;x.beginPath();x.moveTo(cx-30,SY-26);x.lineTo(px,py);x.lineTo(cx+30,SY-26);x.stroke();
 const cur=AMMO[S.ammoIdx];if(S.reload<=0){img(cur.img,px,py,48)}else{x.globalAlpha=.35;img(cur.img,cx,SY-26,40);x.globalAlpha=1;x.strokeStyle="#ffd23e";x.lineWidth=3;x.beginPath();x.arc(cx,SY-26,24,-1.57,-1.57+6.28*(1-S.reload/.42));x.stroke()}
 // 后面两只弹手
 for(let i=1;i<3;i++){const am=AMMO[(S.ammoIdx+i)%3];x.globalAlpha=.85;img(am.img,cx-60-(i-1)*44,SY+30,36);x.globalAlpha=1}
 x.fillStyle="rgba(255,255,255,.75)";x.font="800 11px -apple-system,PingFang SC,sans-serif";x.fillText(`${cur.n}·${cur.tip}`,cx,SY+70);
 // 瞄准线（模拟反弹）
 if(v){let sx=cx,sy=SY-26,vx=v.dx,vy=v.dy,len=180+v.p*380,b=0;x.fillStyle="rgba(255,255,255,.85)";for(let d=0;d<len;d+=14){sx+=vx*14;sy+=vy*14;if(sx<20||sx>W-20){vx=-vx;b++;if(b>2)break}if(sy<TOP)break;x.globalAlpha=1-d/len;x.beginPath();x.arc(sx,sy,3.2,0,6.3);x.fill()}x.globalAlpha=1}
 // 飞出去的弹手
 for(const s of S.shots){x.save();x.translate(s.x,s.y);x.rotate(s.rot);x.shadowColor=EL[s.a.el];x.shadowBlur=14;img(s.a.img,0,0,46);x.restore()}
 // 粒子
 for(const p of S.parts){if(p.ring){x.strokeStyle=p.c;x.globalAlpha=p.life/.35;x.lineWidth=6;x.beginPath();x.arc(p.x,p.y,(.35-p.life)*300,0,6.3);x.stroke();x.globalAlpha=1;continue}x.globalAlpha=Math.min(1,p.life*2.5);x.fillStyle=p.c;x.fillRect(p.x-p.sz/2,p.y-p.sz/2,p.sz,p.sz)}x.globalAlpha=1;
 for(const c of S.coins){x.fillStyle="#7fd8ff";x.beginPath();x.arc(c.x,c.y,6,0,6.3);x.fill();x.fillStyle="#fff";x.beginPath();x.arc(c.x-2,c.y-2,2,0,6.3);x.fill()}
 // 飘字
 x.textAlign="center";for(const t of S.texts){x.globalAlpha=Math.min(1,t.life*2);x.font=`900 ${t.sz}px -apple-system,PingFang SC,sans-serif`;x.lineWidth=4;x.strokeStyle="rgba(0,0,0,.7)";x.strokeText(t.s,t.x,t.y);x.fillStyle=t.c;x.fillText(t.s,t.x,t.y)}x.globalAlpha=1;
 // 大招按钮
 const ux=ULT.x(),uy=ULT.y(),full=S.energy>=100;x.fillStyle="rgba(0,0,0,.5)";x.beginPath();x.arc(ux,uy,ULT.r,0,6.3);x.fill();
 x.strokeStyle=full?"#fff":"rgba(255,255,255,.25)";x.lineWidth=4;x.beginPath();x.arc(ux,uy,ULT.r,-1.57,-1.57+6.28*S.energy/100);x.stroke();
 x.globalAlpha=full?1:.45;img("xsr",ux,uy+(full?Math.sin(S.t*8)*2:0),44);x.globalAlpha=1;if(full){x.fillStyle="#fff";x.font="900 10px sans-serif";x.fillText("大招!",ux,uy+ULT.r+12)}
 // 大招：彩虹奶蛙横扫
 if(S.ultT>0){const k=1-S.ultT/1.4;img("xsr",-80+k*(W+160),H*.4,150);for(let i=0;i<6;i++){x.fillStyle=["#ff6a6a","#ffb347","#ffe14a","#7cf07c","#6ad4ff","#c08bff"][i];x.globalAlpha=.6;x.fillRect(-80,H*.4-30+i*10,k*(W+160)-40,10)}x.globalAlpha=1}
 x.restore();
 // 顶栏（不跟着震）
 g=x.createLinearGradient(0,0,0,70);g.addColorStop(0,"rgba(0,0,0,.65)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,W,70);
 x.textAlign="left";x.fillStyle="#fff";x.font="900 15px -apple-system,PingFang SC,sans-serif";x.fillText("泥沼 1-5",14,30);
 x.font="700 11px -apple-system,PingFang SC,sans-serif";x.fillStyle="rgba(255,255,255,.7)";x.fillText(`第 ${Math.min(S.wave+1,S.waves.length)}/${S.waves.length} 波`,14,47);
 const bw=W-210;x.fillStyle="rgba(255,255,255,.18)";rr(105,38,bw,8,4);x.fill();x.fillStyle="#ffd23e";rr(105,38,bw*Math.min(1,(S.wave+(S.spawned/Math.max(1,(S.waves[S.wave]||[]).length)))/S.waves.length),8,4);x.fill();
 x.fillStyle="#7fd8ff";x.beginPath();x.arc(W-60,28,8,0,6.3);x.fill();x.fillStyle="#fff";x.font="900 16px -apple-system,PingFang SC,sans-serif";x.fillText(S.marbles,W-46,34);
 // 奶蛙窝血量
 const hw=W-210;x.textAlign="left";x.fillStyle="rgba(255,255,255,.18)";rr(105,18,hw,10,5);x.fill();x.fillStyle=S.nestHp>50?"#7cf07c":S.nestHp>25?"#ffd23e":"#ff5a5a";rr(105,18,hw*Math.max(0,S.nestHp)/S.nestMax,10,5);x.fill();
 x.font="800 10px -apple-system,PingFang SC,sans-serif";x.fillStyle="#fff";x.fillText(`奶蛙窝 ${Math.max(0,Math.ceil(S.nestHp))}`,105+hw+6,27);
 // 首领血条
 const B=S.bossOn;if(B&&!B.dead){x.fillStyle="rgba(0,0,0,.6)";rr(20,56,W-40,14,7);x.fill();x.fillStyle="#ff5a7a";rr(20,56,(W-40)*B.hp/B.max,14,7);x.fill();x.fillStyle="#fff";x.font="900 11px sans-serif";x.textAlign="center";x.fillText(B.n,W/2,67)}
 // 横幅
 if(S.banner&&S.banner.t>0){const k=Math.min(1,S.banner.t*2,(2.4-S.banner.t)*4);x.globalAlpha=Math.max(0,k);x.fillStyle="rgba(0,0,0,.55)";x.fillRect(0,H*.3-28,W,56);x.textAlign="center";x.font="900 26px -apple-system,PingFang SC,sans-serif";x.fillStyle="#ffe07a";x.fillText(S.banner.s,W/2,H*.3+9);x.globalAlpha=1}
 // 教学：安迪 + 手势
 if(S.tut&&!S.firstShot&&S.t>1){img("andi",58,SY-40,86);x.fillStyle="#fff";rr(100,SY-118,170,48,12);x.fill();x.fillStyle="#4a2a10";x.font="800 13px -apple-system,PingFang SC,sans-serif";x.textAlign="left";x.fillText("按住弹弓往下拉，",112,SY-98);x.fillText("松手就弹出去！",112,SY-80);
  const k=(S.t*.8)%1;x.fillStyle="rgba(255,255,255,.85)";x.beginPath();x.arc(W/2+k*10,SY-20+k*60,12,0,6.3);x.fill()}
 if(S.flash>0){x.fillStyle=`rgba(255,255,255,${S.flash})`;x.fillRect(0,0,W,H)}}

/* ---------- 结算 ---------- */
function finish(win){const st=win?(S.nestHp>=80?3:S.nestHp>=45?2:1):0;$("#endT").textContent=win?"胜利！":"奶蛙窝被攻破了";
 $("#endS").innerHTML=[0,1,2].map(i=>i<st?"<b>★</b>":"★").join("");$("#endR").innerHTML=`<span style="color:#7fd8ff">●</span> 弹珠 +${S.marbles}　打倒 ${S.kills} 只`;
 $("#endP").textContent=win?"（正式版：弹珠拿去弹珠台换糖果和扭蛋）":"试试先打克制的属性、用茶壶奶蛙炸怪堆";$("#end").hidden=false;sfx(win?"laugh2":"gaga",1)}
const $=s=>document.querySelector(s);
$("#go").onclick=()=>{ac();["laugh1","laugh2","laugh3","gaga","tin2","flip1","andi"].forEach(loadSfx);$("#start").hidden=true;newGame()};
$("#again").onclick=()=>{$("#end").hidden=true;newGame()};

let last=performance.now();
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000);last=t;if(!S)return;if(!S.over||S.foes.length)update(dt);draw()}
ready.then(()=>requestAnimationFrame(loop));
