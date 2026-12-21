/* ===================== 1.0：事件 / 阵型 / 隐藏组合 / 成就 / 每日挑战 / 震动 ===================== */
/* ---------- 波次事件 ---------- */
function pickEvent(){const w=G.wave;if(w<4||isBossWave(w))return null;if((G.lastEv||0)>=w-2)return null;if(Math.random()>.45)return null;G.lastEv=w;return pick(EVENTS)}
function startEvent(){const E=WV.ev;if(!E)return;
 if(E.k==="golden"){const hp=60+G.wave*20;let x,y,t=0;do{x=clamp(P.x+rnd(-200,200),40,WW-40);y=clamp(P.y+rnd(-260,260),60,WH-40);t++}while(solidAt(x,y,12)&&t<20);WV.eggs.push({x,y,hp,max:hp,fl:0,sp:0,gold:1})}
 if(E.k==="night")WV.dark=.6;
 if(E.k==="gamble")setTimeout(()=>{if(RUN&&WV&&!WV.done)UI.gamble()},900)}
function eventTick(dt){const E=WV.ev;if(!E||WV.done)return;
 if(E.k==="rain"){WV.rainT=(WV.rainT||0)-dt;if(WV.rainT<=0){WV.rainT=.32;const x=clamp(P.x+rnd(-170,170),14,WW-14),y=clamp(P.y+rnd(-280,280),14,WH-14);WV.drops.push({x,y,v:1,t:0,vy:0,z:-220,vx:0,rain:1})}}}
/* ---------- 出怪阵型：一排压过来 / 一圈围上来 ---------- */
function formation(w,mul){
 const pool=SPAWN.filter(s=>w>=s[2]&&!ENEMIES[s[0]].elite&&!["laser","chick","bomb"].includes(s[0]));const kk=pick(pool)[0];
 if(Math.random()<.5){// 一圈
  const n=Math.min(44,Math.round((10+w*.6)*Math.min(2,mul))),R=220,gap=rnd(0,TAU);let ok=0;for(let i=0;i<n;i++){const a=i/n*TAU;{let da=Math.abs(((a-gap)%TAU+TAU)%TAU);da=Math.min(da,TAU-da);if(da<.61)continue}const x=P.x+Math.cos(a)*R,y=P.y+Math.sin(a)*R*1.2;if(x<14||x>WW-14||y<14||y>WH-14||solidAt(x,y,10))continue;WV.warn.push({x,y,t:1.1,T:1.2,k:kk});ok++}
  if(ok>4){UI.banner("被包围了！","");AU.sfx("warn")}return ok>4}
 // 一排：从屏幕一边推过来
 const n=Math.min(40,Math.round((8+w*.5)*Math.min(2,mul))),side=pick([0,1,2,3]);let ok=0;
 for(let i=0;i<n;i++){const t=(i/(n-1)-.5)*300;let x,y;if(side<2){x=P.x+t;y=P.y+(side?260:-260)}else{x=P.x+(side===2?200:-200);y=P.y+t*1.3}
  if(x<14||x>WW-14||y<14||y>WH-14||solidAt(x,y,10))continue;WV.warn.push({x,y,t:1.1,T:1.2,k:kk});ok++}
 if(ok>4){UI.banner("怪群压过来了！","");AU.sfx("warn")}return ok>4}
/* ---------- 隐藏组合 ---------- */
function hasCombo(k){const C=G.combos;return !!(C&&C[k])}
function checkCombos(){G.combos=G.combos||{};for(const c of COMBOS){if(G.combos[c.k])continue;if(G.items[c.a]&&G.items[c.b]){G.combos[c.k]=1;META.combos=META.combos||{};const first=!META.combos[c.k];META.combos[c.k]=1;saveMeta();achGive("combo");
  setTimeout(()=>{UI.banner("隐藏组合：「"+c.n+"」",c.d);AU.sfx("evolve")},300)}}}
/* ---------- 成就 ---------- */
function achGive(k){META.ach=META.ach||{};if(META.ach[k])return;META.ach[k]=1;saveMeta();const A=ACH.find(a=>a.k===k);if(!A)return;AU.sfx("unlock");UI.achToast(A)}
function waveAch(){if(G.wave>=5&&WV.hurtN===0&&!isBossWave(G.wave))achGive("nohit");if(G.kills>=1000)achGive("k1000");if(G.weapons.filter(w=>WEAPONS[w.id].cls==="gun").length>=6)achGive("guns");
 if(G.mode==="endless"&&G.wave>=30)achGive("e30");if(G.daily&&G.wave>=10)achGive("daily")}
/* ---------- 每日挑战：按日期固定角色、武器、地图和今日规则 ---------- */
function todayKey(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function dailySetup(){const k=todayKey();let s=k*9301+49297;const R=()=>(s=(s*16807)%2147483647)/2147483647;R();R();
 const chars=Object.keys(CHARS),ws=START_UNLOCK_W;return{key:k,char:chars[(R()*chars.length)|0],weapon:ws[(R()*ws.length)|0],mod:DAILY_MODS[(R()*DAILY_MODS.length)|0].k,seed:(R()*9999)|0}}
const dailyScore=()=>G.wave*1000+Math.min(999,G.kills);
/* ---------- 手机震动 ---------- */
function buzz(ms){if(!SET.vib)return;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
/* ---------- 小地图 ---------- */
const MM={c:null,t:0,bg:null};
function bakeMini(){const c=document.createElement("canvas");c.width=60;c.height=105;const g=c.getContext("2d");g.fillStyle="rgba(20,18,30,.75)";g.fillRect(0,0,60,105);const k=60/WW;
 g.fillStyle=biomeOf(G.wave).g[1];g.globalAlpha=.55;g.fillRect(1,1,58,103);g.globalAlpha=1;
 const lava=TSTYLE[G.biome].lava;for(let gy=0;gy<GH;gy+=2)for(let gx=0;gx<GW;gx+=2){const i=gy*GW+gx;if(WG[i]){g.fillStyle=lava?"#FF6A2E":"#6FC8F2";g.fillRect(gx*GS*k|0,gy*GS*k|0,1,1)}else if(SOLID[i]===2){g.fillStyle="#3A3446";g.fillRect(gx*GS*k|0,gy*GS*k|0,1,1)}}
 g.strokeStyle="rgba(240,220,170,.5)";g.lineWidth=1;for(const r of ROADS){g.beginPath();r.forEach((p,i)=>i?g.lineTo(p[0]*k,p[1]*k):g.moveTo(p[0]*k,p[1]*k));g.stroke()}
 g.fillStyle="rgba(0,0,0,.45)";for(const o of OBS)if(o.block&&o.kind==="tree")g.fillRect(o.x*k|0,o.y*k|0,1,1);
 if(LANDMARK){g.fillStyle="#FFF6A8";g.fillRect(LANDMARK.x*k-2,LANDMARK.y*k-2,4,4)}MM.bg=c}
function drawMini(){if(!MM.c||!MM.bg||!G||!WV)return;const g=MM.c.getContext("2d"),k=60/WW;g.clearRect(0,0,60,105);g.drawImage(MM.bg,0,0);
 g.strokeStyle="rgba(255,255,255,.5)";g.lineWidth=1;g.strokeRect(CAM.x*k+.5,CAM.y*k+.5,W*k,H*k);
 g.fillStyle="#FF8A3D";for(const e of WV.en)if(e.E.elite)g.fillRect(e.x*k-1,e.y*k-1,2,2);
 g.fillStyle="#FFD23E";for(const c of WV.chests)g.fillRect(c.x*k-2,c.y*k-2,4,4);for(const e of WV.eggs)if(e.gold)g.fillRect(e.x*k-2,e.y*k-2,3,3);
 if(WV.boss&&WV.boss.hp>0){g.fillStyle=(TIME*4|0)%2?"#FF3A3A":"#FFFFFF";g.fillRect(WV.boss.x*k-2,WV.boss.y*k-2,5,5)}
 g.fillStyle="#FFFFFF";g.fillRect(P.x*k-1.5,P.y*k-1.5,3,3)}
