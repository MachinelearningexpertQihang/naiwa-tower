/* ===================== 首领 =====================
   大首领：第 5 / 10 / 15 波各从两个里随机一个，第 20 波固定奶蛙魔王。打倒才算过这一波，掉宝箱。
   小首领：第 3 / 8 / 13 / 18 波中途出场；没打倒的话波末自己走掉。
   每个首领有几段（按血量切换），每段一串招式轮着放；换段时会「狂暴」。
   招式：ring 一圈弹 / fan 扇形瞄准弹 / spiral 螺旋弹幕 / dash 连冲 / jump 跳砸 / summon 叫小弟 / rain 落点轰炸
         pools 地上留毒/火/冰 / trail 边走边留 / sweep 激光扫射 / mines 地雷 / clones 分身 / tele 瞬移 / dark 熄灯 */
const BOSS_DEF={
 b_dog:{n:"巨无霸奶狗",title:"第 5 波首领",spr:"b_dog",hp:600,dmg:2,spd:44,r:22,col:"#F2C14E",music:"boss",move:"chase",
  ph:[{at:1,pat:[{a:"dash",n:2,cd:2.6},{a:"summon",k:"dog",n:4,cd:2.8},{a:"jump",cd:2.8}]},
      {at:.5,spd:1.3,pat:[{a:"dash",n:4,cd:1.8},{a:"ring",n:12,spd:80,kind:"egg",cd:1.6},{a:"jump",cd:2.2},{a:"summon",k:"dog",n:6,cd:2}]}]},
 b_snake:{n:"毒牙奶蛇王",title:"第 5 波首领",spr:"b_snake",hp:560,dmg:2,spd:52,r:20,col:"#7BE0A0",music:"boss",move:"zig",trail:"poison",
  ph:[{at:1,pat:[{a:"fan",n:5,sp:.5,spd:100,kind:"poison",cd:1.8},{a:"summon",k:"snake",n:4,cd:2.4},{a:"pools",kind:"poison",n:5,cd:2.6}]},
      {at:.5,spd:1.25,pat:[{a:"spiral",arms:2,dur:2.2,rate:.11,spd:80,kind:"poison",cd:3},{a:"fan",n:7,sp:.7,spd:110,kind:"poison",cd:1.4},{a:"pools",kind:"poison",n:7,cd:2}]}]},
 b_flame:{n:"烈焰蛙王",title:"第 10 波首领",spr:"b_gate",hp:2400,dmg:4,spd:30,r:26,col:"#FF6A3D",music:"boss",move:"chase",
  ph:[{at:1,pat:[{a:"ring",n:14,spd:72,kind:"fire",cd:2.2},{a:"rain",n:5,kind:"fire",cd:2.4},{a:"summon",k:"mouse",n:6,cd:2.2}]},
      {at:.5,spd:1.2,pat:[{a:"ring",n:20,spd:78,kind:"fire",cd:1.6},{a:"fan",n:3,sp:.3,spd:130,kind:"fire",cd:1},{a:"rain",n:8,kind:"fire",cd:2},{a:"pools",kind:"fire",n:6,cd:2}]}]},
 b_chick:{n:"雷霆奶鸡",title:"第 10 波首领",spr:"b_chick",hp:2200,dmg:4,spd:40,r:22,col:"#9A6AE8",music:"boss",move:"kite",
  ph:[{at:1,pat:[{a:"rain",n:6,kind:"bolt",cd:1.8},{a:"fan",n:5,sp:.5,spd:110,kind:"egg",cd:1.4},{a:"summon",k:"chick",n:3,cd:2.4}]},
      {at:.5,spd:1.2,pat:[{a:"rain",n:11,kind:"bolt",cd:1.6},{a:"ring",n:16,spd:85,kind:"egg",cd:1.4},{a:"tele",cd:1.6},{a:"rain",n:8,kind:"bolt",cd:1.4}]}]},
 b_cat:{n:"冰霜奶猫女王",title:"第 15 波首领",spr:"b_cat",hp:4200,dmg:5,spd:32,r:26,col:"#9FE8FF",music:"boss2",move:"chase",
  ph:[{at:1,pat:[{a:"fan",n:9,sp:1.1,spd:95,kind:"ice",gap:1,cd:1.8},{a:"pools",kind:"ice",n:5,cd:2.2},{a:"clones",n:2,cd:3}]},
      {at:.5,spd:1.25,pat:[{a:"spiral",arms:3,dur:2.4,rate:.12,spd:78,kind:"ice",cd:3},{a:"clones",n:3,cd:2.6},{a:"fan",n:11,sp:1.3,spd:105,kind:"ice",gap:1,cd:1.4},{a:"pools",kind:"ice",n:7,cd:1.6}]}]},
 b_mech:{n:"机械奶团",title:"第 15 波首领",spr:"b_mech",hp:4500,dmg:5,spd:26,r:24,col:"#C9C3D6",music:"boss2",move:"chase",
  ph:[{at:1,pat:[{a:"sweep",dur:2.4,arc:2.6,cd:3},{a:"mines",n:6,cd:2},{a:"ring",n:16,spd:80,kind:"steel",cd:1.6}]},
      {at:.5,spd:1.3,pat:[{a:"sweep",dur:2.6,arc:3.2,two:1,cd:3},{a:"mines",n:9,cd:1.6},{a:"fan",n:5,sp:.4,spd:140,kind:"steel",cd:1},{a:"ring",n:22,spd:85,kind:"steel",cd:1.4}]}]},
 b_king:{n:"奶蛙魔王",title:"最终首领",spr:"b_boss",hp:10000,dmg:6,spd:34,r:26,col:"#B0303A",music:"final",move:"chase",
  ph:[{at:1,pat:[{a:"spiral",arms:2,dur:2.4,rate:.13,spd:72,kind:"dark",cd:3},{a:"tele",cd:1.6},{a:"ring",n:18,spd:80,kind:"dark",cd:1.8}]},
      {at:.66,spd:1.15,msg:"魔王召来了手下！",pat:[{a:"minis",cd:6},{a:"spiral",arms:3,dur:2.4,rate:.11,spd:80,kind:"dark",cd:3},{a:"rain",n:8,kind:"dark",cd:2},{a:"tele",cd:1.4}]},
      {at:.33,spd:1.3,msg:"魔王把灯关了……",dark:1,pat:[{a:"spiral",arms:4,dur:3,rate:.1,spd:86,kind:"dark",cd:3.2},{a:"rain",n:10,kind:"dark",cd:1.8},{a:"dash",n:3,cd:2},{a:"fan",n:9,sp:.9,spd:110,kind:"dark",cd:1.2}]}]},
 /* 小首领 */
 m_gold:{n:"土豪金奶蛙",title:"抱着钱跑了！快追",spr:"m_gold",hp:160,dmg:1,spd:60,r:14,col:"#FFD23E",music:null,move:"flee",mini:1,gold:1,flee:15,
  ph:[{at:1,pat:[{a:"coins",cd:.7}]}]},
 m_kungfu:{n:"功夫奶蛙头目",title:"小首领",spr:"m_kungfu",hp:240,dmg:2,spd:52,r:15,col:"#F2C14E",music:null,move:"chase",mini:1,
  ph:[{at:1,pat:[{a:"dash",n:3,cd:2},{a:"fan",n:5,sp:.6,spd:120,kind:"star",cd:1.6}]},{at:.5,spd:1.3,pat:[{a:"dash",n:4,cd:1.6},{a:"ring",n:10,spd:110,kind:"star",cd:1.2}]}]},
 m_napo:{n:"拿破仑奶蛙",title:"小首领",spr:"m_napo",hp:280,dmg:2,spd:34,r:16,col:"#4FA0E8",music:null,move:"kite",mini:1,
  ph:[{at:1,pat:[{a:"summon",k:"dog",n:4,cd:2.4},{a:"fan",n:3,sp:.25,spd:90,kind:"cannon",cd:1.8},{a:"jump",cd:2.6}]},{at:.5,spd:1.2,pat:[{a:"summon",k:"dog",n:5,cd:2},{a:"fan",n:5,sp:.4,spd:95,kind:"cannon",cd:1.4}]}]},
};
for(const k in BOSS_DEF){const B=BOSS_DEF[k];ENEMIES[k]={n:B.n,spr:B.spr,ai:"bossx",hp:B.hp,hpw:0,dmg:B.dmg,dmgw:0,spd:B.spd,r:B.r,drop:B.mini?(B.gold?0:8):30,col:B.col,boss:B.mini?0:1,mini:B.mini?1:0,B}}
delete ENEMIES.b_king_old;
const BIG_BOSS={5:["b_dog","b_snake"],10:["b_flame","b_chick"],15:["b_cat","b_mech"],20:["b_king"]};
const MINI_BOSS={3:["m_gold"],8:["m_kungfu","m_napo","m_gold"],13:["m_napo","m_kungfu","m_gold"],18:["m_napo","m_kungfu","m_gold"]};
const isBossWave=w=>w%5===0;
const ALL_BIG=["b_dog","b_snake","b_flame","b_chick","b_cat","b_mech","b_king"];
function bigBossFor(w){return BIG_BOSS[w]?pick(BIG_BOSS[w]):pick(ALL_BIG)}

/* ---------- 首领 AI ---------- */
function bossScale(B,mini){const d=dangerHp(G.danger),en=G.wave>20?1+(G.wave-20)*.14:1;return(mini?(1+(G.wave-3)*.32)*d:d)*en}
function bossInit(e){const B=e.E.B;const m=bossScale(B,B.mini);e.hp=e.max=B.hp*m;e.dmg=Math.round(B.dmg*(1+(B.mini?G.wave*.05:0))*dangerHp(G.danger));e.ph=0;e.pi=0;e.cd=1.4;e.act=null;e.life=0}
function bossPhase(e){const P0=e.E.B.ph;let p=0;for(let i=0;i<P0.length;i++)if(e.hp/e.max<=P0[i].at+1e-6)p=i;return p}
function bossAI(e,dt,ux,uy,d){const B=e.E.B;e.life+=dt;
 const p=bossPhase(e);if(p!==e.ph){e.ph=p;e.pi=0;e.cd=1.2;e.act=null;const PH=B.ph[p];WV.eb=[];shake(10);HS=.15;AU.sfx("enrage");
  UI.banner(PH.msg||`${B.n} 狂暴了！`,"");WV.fx.push({ring:1,white:1,x:e.x,y:e.y-20,r:120,t:.5,T:.5});if(PH.dark)WV.dark=1}
 const PH=B.ph[e.ph],spd=e.spd*(PH.spd||1);
 // 正在放的招
 if(e.act){const r=bossAct(e,dt,ux,uy,d);if(r)return r}
 e.cd-=dt;if(e.cd<=0){const A=PH.pat[e.pi%PH.pat.length];e.pi++;e.cd=A.cd;bossStart(e,A,ux,uy)}
 // 走位
 if(B.trail&&(e.trT=(e.trT||0)-dt)<=0){e.trT=.35;WV.pools.push({x:e.x,y:e.y,t:3.5,T:3.5,r:12,dmg:Math.max(1,e.dmg-2),kind:B.trail})}
 if(B.move==="flee"){if(e.life>B.flee){e.gone=1;return[0,0,0]}return[-ux+Math.sin(e.life*2)*.5,-uy+Math.cos(e.life*1.7)*.5,spd*(d<160?1.2:.6)]}
 if(B.move==="kite"){if(d<130)return[-ux,-uy,spd];if(d<190)return[-uy*.7,ux*.7,spd];return[ux,uy,spd]}
 if(B.move==="zig"){const w=Math.sin(e.life*3)*.9;return[ux-uy*w,uy+ux*w,spd]}
 return[ux,uy,spd]}
function bossStart(e,A,ux,uy){const B=e.E.B,dm=Math.max(1,e.dmg-1);e.fireSq=.2;
 switch(A.a){
  case"ring":{const o=Math.random()*6;for(let i=0;i<A.n;i++){const a=o+i/A.n*TAU;ebullet(e.x,e.y-e.r,Math.cos(a),Math.sin(a),A.spd,dm,A.kind)}AU.sfx(A.kind==="fire"?"fire":"bshot");break}
  case"fan":{const base=Math.atan2(P.y-6-(e.y-e.r),P.x-e.x);const gap=A.gap?Math.floor(Math.random()*(A.n-2))+1:-1;
   for(let i=0;i<A.n;i++){if(i===gap)continue;const a=base+(A.n>1?(i/(A.n-1)-.5)*A.sp*2:0);ebullet(e.x,e.y-e.r,Math.cos(a),Math.sin(a),A.spd,dm,A.kind)}AU.sfx(A.kind==="cannon"?"cannon":"bshot");break}
  case"spiral":e.act={a:"spiral",t:0,A,ang:Math.random()*6,acc:0};break;
  case"dash":e.act={a:"dash",t:0,n:A.n,st:0};break;
  case"jump":{const tx=P.x,ty=P.y;e.act={a:"jump",t:0,x0:e.x,y0:e.y,tx,ty};WV.marks.push({x:tx,y:ty,r:46,t:.9,T:.9,kind:"slam",dmg:e.dmg,silent:1});AU.sfx("jump");break}
  case"summon":for(let i=0;i<A.n;i++)WV.warn.push({x:clamp(e.x+rnd(-70,70),14,WW-14),y:clamp(e.y+rnd(-70,70),14,WH-14),t:.7,T:.7,k:A.k});AU.sfx("summon");break;
  case"rain":for(let i=0;i<A.n;i++){const x=i===0?P.x:clamp(P.x+rnd(-110,110),14,WW-14),y=i===0?P.y:clamp(P.y+rnd(-150,150),14,WH-14);WV.marks.push({x,y,r:A.kind==="bolt"?20:26,t:A.kind==="bolt"?.75+i*.06:1+i*.08,T:A.kind==="bolt"?.75+i*.06:1+i*.08,kind:A.kind,dmg:e.dmg})}AU.sfx("warn");break;
  case"pools":for(let i=0;i<A.n;i++){const x=clamp(P.x+rnd(-120,120),14,WW-14),y=clamp(P.y+rnd(-160,160),14,WH-14);WV.marks.push({x,y,r:18,t:.6,T:.6,kind:"pool_"+A.kind,dmg:Math.max(1,e.dmg-2),silent:1})}break;
  case"sweep":e.act={a:"sweep",t:0,A,ang:Math.atan2(P.y-e.y,P.x-e.x)-A.arc/2};AU.sfx("charge");break;
  case"mines":for(let i=0;i<A.n;i++){const a=rnd(0,TAU),dd=rnd(40,150);WV.mines.push({x:clamp(P.x+Math.cos(a)*dd,14,WW-14),y:clamp(P.y+Math.sin(a)*dd,14,WH-14),t:0,dmg:e.dmg,arm:1})}AU.sfx("mine");break;
  case"clones":for(let i=0;i<A.n;i++){const c=enemyOf(A.k||"decoy",clamp(e.x+rnd(-80,80),20,WW-20),clamp(e.y+rnd(-80,80),20,WH-20));c.sp=1;c.hp=c.max=20+G.wave*3;c.dmg=e.dmg-1;c.cl=e;WV.en.push(c);poof(c.x,c.y,10,"#9FE8FF")}AU.sfx("tele");break;
  case"tele":WV.warn.push({x:clamp(P.x+rnd(-100,100),20,WW-20),y:clamp(P.y+rnd(-120,120),20,WH-20),t:.9,T:.9,k:"tele",tele:e});break;
  case"minis":{const ks=["m_kungfu","m_napo"];ks.forEach((k,i)=>WV.warn.push({x:clamp(e.x+(i?90:-90),20,WW-20),y:e.y,t:1,T:1,k,mini:1}));break}
  case"coins":{WV.drops.push({x:e.x,y:e.y,v:1+(G.wave>8?1:0),t:0,vy:-60,z:0,vx:rnd(-40,40)});AU.sfx("coinDrop");break}
 }}
function bossAct(e,dt,ux,uy,d){const S=e.act;S.t+=dt;
 if(S.a==="spiral"){S.ang+=dt*2.3;S.acc+=dt;if(S.acc>S.A.rate){S.acc=0;for(let k=0;k<S.A.arms;k++){const a=S.ang+k*TAU/S.A.arms;ebullet(e.x,e.y-e.r,Math.cos(a),Math.sin(a),S.A.spd,Math.max(1,e.dmg-2),S.A.kind)}AU.sfx("orb")}
  if(S.t>S.A.dur)e.act=null;return[0,0,0]}
 if(S.a==="dash"){if(S.st===0){if(S.t>.55){S.st=1;S.t=0;AU.sfx("dash")}else{S.dx=ux;S.dy=uy;e.cx=ux;e.cy=uy;e.dashW=1;return[0,0,0]}}
  e.dashW=0;if(S.t<.38)return[S.dx,S.dy,330];S.n--;S.st=0;S.t=0;if(S.n<=0)e.act=null;return[0,0,0]}
 if(S.a==="jump"){const k=Math.min(1,S.t/.9);e.x=S.x0+(S.tx-S.x0)*k;e.y=S.y0+(S.ty-S.y0)*k;e.z=-Math.sin(k*Math.PI)*90;if(k>=1){e.z=0;e.act=null}return[0,0,0]}
 if(S.a==="sweep"){const A=S.A,k=S.t/A.dur;e.beam=[S.ang+k*A.arc];if(A.two)e.beam.push(S.ang+k*A.arc+Math.PI);
  for(const a of e.beam){const qx=P.x-e.x,qy=P.y-6-(e.y-e.r),pr=qx*Math.cos(a)+qy*Math.sin(a);if(pr>0&&pr<300&&Math.abs(qx*Math.sin(a)-qy*Math.cos(a))<8)hurt(e.dmg)}
  if(S.t>A.dur){e.act=null;e.beam=null}return[0,0,0]}
 return null}
/* 落点轰炸 / 地雷 / 首领宝箱 */
function updHazards(dt){
 for(let i=WV.marks.length-1;i>=0;i--){const m=WV.marks[i];m.t-=dt;if(m.t>0)continue;WV.marks.splice(i,1);
  if(m.kind.startsWith("pool_")){WV.pools.push({x:m.x,y:m.y,t:5,T:5,r:m.r,dmg:m.dmg,kind:m.kind.slice(5)});continue}
  const hit=hyp(P.x-m.x,(P.y-m.y)*1.2)<m.r+4;
  if(m.kind==="bolt"){WV.fx.push({bolt:1,x:m.x,y:m.y,t:.22});AU.sfx("zap");shake(2)}
  else{WV.fx.push({ring:1,x:m.x,y:m.y,r:m.r,t:.3,T:.3});WV.fx.push({blast:1,x:m.x,y:m.y,r:m.r,t:.12,T:.12});AU.sfx(m.kind==="slam"?"slam":"boom");shake(m.kind==="slam"?6:3)}
  if(hit)hurt(m.dmg)}
 for(let i=WV.mines.length-1;i>=0;i--){const m=WV.mines[i];m.t+=dt;const near_=hyp(P.x-m.x,P.y-m.y)<28;
  if((m.t>1&&near_)||m.t>7){WV.mines.splice(i,1);WV.fx.push({ring:1,x:m.x,y:m.y,r:30,t:.3,T:.3});WV.fx.push({blast:1,x:m.x,y:m.y,r:30,t:.12,T:.12});AU.sfx("boom");if(hyp(P.x-m.x,P.y-m.y)<34)hurt(m.dmg)}}
 for(let i=WV.chests.length-1;i>=0;i--){const c=WV.chests[i];c.t+=dt;if(c.t>.6&&hyp(P.x-c.x,P.y-c.y)<16){WV.chests.splice(i,1);openChest(c)}}}
function bossDie(e){const B=e.E.B;WV.dark=0;
 if(B.gold){const n=14+G.wave*2;for(let k=0;k<n;k++)WV.drops.push({x:e.x+rnd(-10,10),y:e.y+rnd(-10,10),v:2,t:0,vy:-rnd(60,120),z:0,vx:rnd(-80,80)});AU.sfx("jackpot");UI.banner("抓到土豪了！","奶滴撒了一地");return}
 WV.chests.push({x:e.x,y:e.y,t:0,big:!B.mini});AU.sfx("chestDrop");
 if(!B.mini){WV.en.forEach(o=>{if(o!==e){poof(o.x,o.y,6,o.E.col);splat(o.x,o.y,o.E.col)}});WV.en=WV.en.filter(o=>o===e);WV.eb=[];WV.marks=[];WV.mines=[]}}
function openChest(c){AU.sfx("chest");const t=c.big?(Math.random()<.35+G.danger*.05?4:3):(Math.random()<.4?3:2);
 const ids=Object.keys(ITEMS).filter(k=>ITEMS[k].r===t&&(!UNLOCK_I[k]||META.unI.includes(k)));const id=pick(ids.length?ids:Object.keys(ITEMS));
 G.items[id]=(G.items[id]||0)+1;META.seenI[id]=1;calcStats();const m=c.big?20+G.wave*2:6+G.wave;G.money+=m;addXp(m);
 for(let k=0;k<14;k++){const a=rnd(0,TAU),s=rnd(40,120);WV.fx.push({x:c.x,y:c.y-8,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,g:1,t:rnd(.4,.8),c:pick(["#FFD23E","#FFF6C8","#FF8FB1"]),sz:2})}
 UI.chest(id,m)}
/* 宝箱 / 落点 / 地雷 / 激光 / 黑暗 的画法 */
function drawHazards(){
 for(const m of WV.marks){const k=1-m.t/m.T,on=(TIME*(8+k*16)|0)%2;const col=m.kind==="bolt"?"#9FE8FF":m.kind==="dark"?"#B67CFF":m.kind.startsWith("pool_ice")?"#9FE8FF":m.kind.startsWith("pool_poison")?"#7BE0A0":"#FF5A3A";
  cx.globalAlpha=.18+k*.3;cx.fillStyle=col;cx.beginPath();cx.ellipse(m.x,m.y,m.r,m.r*.6,0,0,TAU);cx.fill();cx.globalAlpha=on?.95:.55;cx.strokeStyle=col;cx.lineWidth=2;cx.beginPath();cx.ellipse(m.x,m.y,m.r*k,m.r*.6*k,0,0,TAU);cx.stroke();cx.globalAlpha=1}
 for(const m of WV.mines){const armed=m.t>1,on=(TIME*(armed?10:3)|0)%2;cx.fillStyle="#1D1A22";cx.fillRect(m.x-4,m.y-4,9,7);cx.fillStyle="#5C5C6E";cx.fillRect(m.x-3,m.y-3,7,5);cx.fillStyle=armed&&on?"#FF3A3A":"#7A2A2A";cx.fillRect(m.x-1,m.y-5,3,2)}
 for(const c of WV.chests){const bob=Math.sin(TIME*4)*1.5,x=c.x|0,y=(c.y+bob)|0,w=c.big?16:12,hh=c.big?12:9;shadow(c.x,c.y+2,w*.6);
  cx.fillStyle="#1D1A22";cx.fillRect(x-w/2-1,y-hh-1,w+2,hh+2);cx.fillStyle=c.big?"#C9862E":"#8A5A3A";cx.fillRect(x-w/2,y-hh,w,hh);cx.fillStyle=c.big?"#FFD23E":"#C9C3D6";cx.fillRect(x-w/2,y-hh+3,w,2);cx.fillRect(x-1,y-hh+2,3,4);
  if((TIME*3|0)%2){cx.fillStyle="#FFF6C8";cx.fillRect(x+w/2-3,y-hh-3,2,2)}}}
function drawBossExtra(e){const B=e.E.B;
 if(e.dashW){cx.globalAlpha=.3+.3*Math.sin(TIME*30);cx.strokeStyle="#FF3A3A";cx.lineWidth=e.r;cx.beginPath();cx.moveTo(e.x,e.y-6);cx.lineTo(e.x+e.cx*150,e.y-6+e.cy*150);cx.stroke();cx.globalAlpha=1}
 if(e.beam)for(const a of e.beam){const x0=e.x,y0=e.y-e.r,x1=x0+Math.cos(a)*300,y1=y0+Math.sin(a)*300;cx.strokeStyle="#FF3A5A";cx.lineWidth=10;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x1,y1);cx.stroke();cx.strokeStyle="#FFFFFF";cx.lineWidth=3;cx.stroke()}
 if(e.z)shadow(e.x,e.y,e.r)}
