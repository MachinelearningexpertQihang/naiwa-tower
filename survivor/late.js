/* 奶蛙幸存者 1.8：后期加强
   1) 精英小怪：第 5 波起，普通小怪有机会变成精英（血多、伤害高、掉一大堆奶滴），身上带一个词条：
      疾速 / 坚硬 / 分裂 / 自爆 / 治疗 / 召唤。无尽 25 波起会带两个词条。
   2) 紧急任务「护送逃脱」：第 6 波起偶尔触发。一只迷路的奶蛙跟着你，要在倒计时内把它带到逃生点；
      路上会有追兵。成功给一大笔奶滴，失败（超时或它倒下）扣 20% 奶滴。
   3) 后期更难：第 12 波起怪更多；无尽模式血量、伤害、数量涨得更快；后期首领波有时候两个首领一起来。
   4) 后期物价：紫色、橙色的东西从第 8 波起涨得更快，无尽模式每波再贵一点，奶滴不会再花不完。 */

/* ---------- 1) 精英词条 ---------- */
const AFX={
 fast:{n:"疾速",c:"#6FD3FF"},
 tough:{n:"坚硬",c:"#C9C3D6"},
 split:{n:"分裂",c:"#7BE0A0"},
 bomb:{n:"自爆",c:"#FF7A3D"},
 heal:{n:"治疗",c:"#9AE38A"},
 summon:{n:"召唤",c:"#B57BFF"}};
const AFX_K=Object.keys(AFX);
/* 1.8.2：中后期精英越来越多——第 5 波 3%，第 10 波 8%，第 15 波 14%，第 20 波 20%，无尽最高 32%；同屏上限 3 → 16 */
function eliteChance(w){if(w<5)return 0;let p=.03+(w-5)*.011;if(w>20)p+=(w-20)*.006;return Math.min(.32,p)}
function eliteCap(w){return Math.min(16,3+Math.floor(w/3)+(w>20?Math.floor((w-20)/4):0))}
function liveElites(){return WV?WV.en.reduce((a,e)=>a+(e.af?1:0),0):0}
function makeElite(e){const w=G.wave;
 e.E=Object.assign({},e.E,{elite:1,drop:Math.max(2,Math.round((e.E.drop||1)*(w>=12?1.5:2)))});   // 1.8.2：精英掉落 ×4 → ×2（精英变多了）
   // 自己一份类型：原来的精英描边、血条、掉落、音效都能用
 e.hp*=3.5;e.max=e.hp;e.dmg=Math.round(e.dmg*1.4);e.r=Math.round(e.r*1.15);
 const n=w>=25&&G.mode==="endless"?2:1,ks=[...AFX_K].sort(()=>Math.random()-.5).slice(0,n);e.af=ks;e.afT=rnd(0,1);
 if(ks.includes("fast"))e.spd*=1.55;if(ks.includes("tough")){e.hp*=1.2;e.max=e.hp}
 return e}
{const _eo=enemyOf;enemyOf=function(k,x,y){const e=_eo.apply(this,arguments);
  try{if(RUN&&G&&WV&&!WV.done&&!e.E.boss&&!e.E.mini&&!e.E.elite&&!["chick","laser","bomb"].includes(k)&&!e.noEl
   &&Math.random()<eliteChance(G.wave)&&liveElites()<eliteCap(G.wave))makeElite(e)}catch(_){}
  return e}}
const has=(e,k)=>!!(e&&e.af&&e.af.includes(k));
{const _he=hitEnemy;hitEnemy=function(e,dmg){if(has(e,"tough"))arguments[1]=dmg*.6;return _he.apply(this,arguments)}}
{const _k=kill;kill=function(e,w){const r=_k.apply(this,arguments);try{if(e.af&&RUN&&WV&&!WV.done){
  if(has(e,"split"))for(let i=0;i<3;i++){const a=i/3*TAU,m=enemyOf(e.k,e.x+Math.cos(a)*14,e.y+Math.sin(a)*14);m.noEl=1;if(m.af){delete m.af}m.hp=m.max=Math.max(1,m.max*.3);m.r=Math.max(6,Math.round(m.r*.75));m.sp=1;WV.en.push(m)}
  if(has(e,"bomb")){WV.fx.push({ring:1,x:e.x,y:e.y-6,r:52,t:.3,T:.3});poof(e.x,e.y-6,18,"#FF7A3D");AU.sfx("boom");shake(4);if(hyp(P.x-e.x,P.y-e.y)<52)hurt(Math.max(2,Math.round(e.dmg*.8)))}
 }}catch(_){}return r}}
function eliteTick(dt){for(const e of WV.en){if(!e.af||e.hp<=0)continue;e.afT-=dt;if(e.afT>0)continue;
  if(has(e,"heal")){e.afT=2;let n=0;near(e.x,e.y,90,o=>{if(o!==e&&o.hp>0&&o.hp<o.max&&n<6){o.hp=Math.min(o.max,o.hp+o.max*.12);n++;WV.fx.push({x:o.x,y:o.y-10,vx:0,vy:-30,t:.4,c:"#9AE38A",sz:2})}});if(n)WV.fx.push({ring:1,x:e.x,y:e.y-6,r:90,t:.35,T:.35})}
  else if(has(e,"summon")){e.afT=4.5;if(WV.en.length+WV.warn.length<170)for(let i=0;i<2;i++){const a=rnd(0,TAU),x=clamp(e.x+Math.cos(a)*30,14,WW-14),y=clamp(e.y+Math.sin(a)*30,14,WH-14);if(!solidAt(x,y,8))WV.warn.push({x,y,t:.7,T:.9,k:"dog"})}}
  else e.afT=1}}
function eliteDraw(){for(const e of WV.en){if(!e.af||!vis(e.x,e.y,30))continue;const h=ATLAS[e.E.spr]?ATLAS[e.E.spr][3]:24;
  e.af.forEach((k,i)=>txt(AFX[k].n,Math.round(e.x)+(e.af.length>1?(i?13:-13):0),Math.round(e.y-h-15),AFX[k].c,"center",8))}}

/* ---------- 2) 紧急任务：护送逃脱 ---------- */
const MIS_POOL=["hr","hp","kn","m6","tf","hg","fj"];
function misStart(){const have=new Set((G.esc||[]).map(f=>f.k));const pool=MIS_POOL.filter(k=>k!==G.char&&!have.has(k));const k=pick(pool.length?pool:MIS_POOL);
 let ex=0,ey=0,ok=false;for(let i=0;i<40&&!ok;i++){const a=rnd(0,TAU),d=rnd(380,520)-i*4;ex=clamp(P.x+Math.cos(a)*d,60,WW-60);ey=clamp(P.y+Math.sin(a)*d,100,WH-60);ok=hyp(ex-P.x,ey-P.y)>300&&!solidAt(ex,ey,16)}
 const dist=hyp(ex-P.x,ey-P.y),T=Math.round(clamp(dist/60+14,28,50)),mx=Math.round((14+G.wave*3)*1.6);
 WV.mis={k,ex,ey,T,t:0,vip:{x:P.x+18,y:P.y,hp:mx,max:mx,hurt:0,face:1},chaseT:3,state:"run"};
 AU.sfx("unlock");buzz&&buzz([30,40,30]);UI.banner("紧急任务：护送逃脱！",`${T} 秒内带 ${CHARS[k].n} 到逃生点，失败扣奶滴`);andiSay&&andiSay("chest",1)}
function misEnd(win,why){const M=WV.mis;if(!M||M.state!=="run")return;M.state=win?"win":"fail";M.endT=0;
 if(win){const tot=Math.round((30+G.wave*8)*goldCut());AU.sfx("jackpot");buzz([40,30,60]);UI.banner("逃脱成功！",`奶滴 +${tot}`);
  for(let i=0;i<Math.min(26,tot);i++){const a=rnd(0,TAU),s=rnd(40,120);WV.drops.push({src:"mis",x:M.ex,y:M.ey-6,v:Math.ceil(tot/Math.min(26,tot)),t:0,vx:Math.cos(a)*s,vy:-rnd(80,160),z:-1,pop:.2})}
  heal(Math.max(2,Math.round(ST().hp*.15)));
  G.esc=G.esc||[];if(G.esc.length<ESC.max&&!G.esc.some(f=>f.k===M.k)){const mx=escHp();G.esc.push({k:M.k,hp:mx,max:mx,x:M.vip.x,y:M.vip.y,cd:.5,face:1,hurt:0});setTimeout(()=>addTx(P.x,P.y-40,`${CHARS[M.k].n}决定留下来帮你！`,"#7BE0A0",1),900)}}
 else{const pen=Math.min(G.money,Math.max(5+G.wave*2,Math.round(G.money*.2)));G.money-=pen;AU.sfx("no");buzz([80,40,80]);UI.banner("任务失败……",`${why} · 奶滴 -${pen}`);addTx(P.x,P.y-30,"-"+pen+" 奶滴","#E8473B",1)}
 misHud()}
function misTick(dt){const M=WV.mis;
 if(!M){if(!WV.misRoll&&WV.t>8&&G.wave>=6&&!isBossWave(G.wave)&&WV.len-WV.t>55){WV.misRoll=1;if(Math.random()<(G.wave>20?.45:.32))misStart()}return}
 if(M.state!=="run"){M.endT+=dt;if(M.endT>2.5){WV.mis=null;misHud()}return}
 if(WV.done){WV.mis=null;misHud();return}
 M.t+=dt;const v=M.vip;
 // 迷路的奶蛙跟着你
 const tx=P.x-14,ty=P.y+10,dx=tx-v.x,dy=ty-v.y,dd=hyp(dx,dy);if(dd>3){const sp=Math.min(dd*5,120*(1+(ST().speed||0)/100));v.x+=dx/dd*sp*dt;v.y+=dy/dd*sp*dt;if(Math.abs(dx)>1)v.face=dx>0?1:-1}if(dd>240){v.x=P.x;v.y=P.y}
 // 挨打
 if(v.hurt>0)v.hurt-=dt;
 if(v.hurt<=0)near(v.x,v.y,24,e=>{if(v.hurt>0||e.hp<=0||e.sp<1)return;if(hyp(e.x-v.x,(e.y-v.y)*1.2)<e.r+8){v.hp-=e.dmg;v.hurt=.5;addTx(v.x,v.y-24,"-"+e.dmg,"#FF6A6A")}});
 for(let j=WV.eb.length-1;j>=0;j--){const b=WV.eb[j];if(hyp(b.x-v.x,b.y-(v.y-8))<b.r+8){v.hp-=b.dmg;WV.eb.splice(j,1);addTx(v.x,v.y-24,"-"+b.dmg,"#FF6A6A")}}
 // 追兵
 M.chaseT-=dt;if(M.chaseT<=0){M.chaseT=5;const n=Math.round(3+G.wave*.18);if(WV.en.length+WV.warn.length<170)for(let i=0;i<n;i++){const a=rnd(0,TAU),d=rnd(170,240),x=clamp(P.x+Math.cos(a)*d,14,WW-14),y=clamp(P.y+Math.sin(a)*d,14,WH-14);if(!solidAt(x,y,10))WV.warn.push({x,y,t:.9,T:1.2,k:G.wave>=10&&Math.random()<.3?"cat":"dog"})}}
 if(v.hp<=0){poof(v.x,v.y,14,"#C9C3D6");return misEnd(false,`${CHARS[M.k].n}倒下了`)}
 if(hyp(v.x-M.ex,v.y-M.ey)<36&&hyp(P.x-M.ex,P.y-M.ey)<60)return misEnd(true);
 if(M.t>=M.T)return misEnd(false,"时间到了");
 if(((M.t*4)|0)!==M.hudK){M.hudK=(M.t*4)|0;misHud()}}
function misHud(){let e=ui.querySelector(".mis");const M=WV&&WV.mis;
 if(!M){if(e)e.remove();return}
 if(!e){e=h(`<div class="mis f-panel"><small>紧急任务</small><b></b><i><s></s></i></div>`);ui.append(e)}
 const left=Math.max(0,Math.ceil(M.T-M.t));e.className="mis f-panel"+(M.state==="win"?" ok":M.state==="fail"?" no":left<=10?" hurry":"");
 e.querySelector("b").textContent=M.state==="win"?"逃脱成功！":M.state==="fail"?"任务失败":`带${CHARS[M.k].n}去逃生点 · ${left} 秒`;
 e.querySelector("s").style.transform=`scaleX(${M.state==="run"?Math.max(0,1-M.t/M.T):M.state==="win"?1:0})`}
function misDraw(){const M=WV.mis;if(!M)return;const x=M.ex,y=M.ey;
 // 逃生点：一圈会转的绿光 + 旗子
 const r=26+Math.sin(TIME*4)*3;cx.globalAlpha=.25;cx.fillStyle="#7BE0A0";cx.beginPath();cx.ellipse(x,y,r,r*.45,0,0,TAU);cx.fill();cx.globalAlpha=1;
 cx.strokeStyle="#BFF5D0";cx.lineWidth=2;cx.setLineDash([6,5]);cx.lineDashOffset=-TIME*20;cx.beginPath();cx.ellipse(x,y,r,r*.45,0,0,TAU);cx.stroke();cx.setLineDash([]);
 cx.fillStyle="#1D1A22";cx.fillRect(x-1,y-40,3,40);cx.fillStyle="#7BE0A0";const wv=Math.sin(TIME*6)*2;cx.beginPath();cx.moveTo(x+2,y-40);cx.lineTo(x+20,y-35+wv);cx.lineTo(x+2,y-28);cx.fill();
 txt("逃生点",x,y-56,"#BFF5D0","center",10);
 // 迷路的奶蛙
 if(M.state==="run"){const v=M.vip;shadow(v.x,v.y,7);if(!(v.hurt>.3&&(TIME*20|0)%2))spr(CHARS[M.k].spr,v.x,v.y,v.face<0,.78,.78,0);
  const w=22,k=Math.max(0,v.hp/v.max);cx.fillStyle="#1D1A22";cx.fillRect(v.x-w/2-1,v.y-32,w+2,4);cx.fillStyle=k>.5?"#7BE0A0":k>.25?"#F2C14E":"#E8473B";cx.fillRect(v.x-w/2,v.y-31,w*k,2);
  cx.fillStyle="#FFD23E";const by=v.y-44+Math.sin(TIME*6)*2;cx.fillRect(v.x-1,by,3,7);cx.fillRect(v.x-1,by+9,3,3)}
 // 不在屏幕里：边缘箭头指向逃生点
 if(M.state==="run"&&(x<CAM.x||x>CAM.x+W||y<CAM.y||y>CAM.y+H)){const a=Math.atan2(y-P.y,x-P.x),ax=clamp(P.x+Math.cos(a)*150,CAM.x+14,CAM.x+W-14),ay=clamp(P.y+Math.sin(a)*150,CAM.y+70,CAM.y+H-30);
  cx.save();cx.translate(ax,ay);cx.rotate(a);const s=1+.15*Math.sin(TIME*8);cx.scale(s,s);cx.fillStyle="#1D1A22";cx.beginPath();cx.moveTo(13,0);cx.lineTo(-9,-10);cx.lineTo(-9,10);cx.fill();cx.fillStyle="#FFD23E";cx.beginPath();cx.moveTo(10,0);cx.lineTo(-6,-7);cx.lineTo(-6,7);cx.fill();cx.restore()}}

/* 每帧：挂在奶滴更新上（和护送幸存者一样，暂停时不会跑） */
{const _ud=updDrops;updDrops=function(dt){if(RUN&&!PAUSE&&G&&WV){try{eliteTick(dt)}catch(e){}try{misTick(dt)}catch(e){}}return _ud.apply(this,arguments)}}
{const _ds=drawSpecials;drawSpecials=function(){_ds.apply(this,arguments);try{eliteDraw()}catch(e){}try{misDraw()}catch(e){}}}
{const _sw=startWave;startWave=function(){const r=_sw.apply(this,arguments);try{misHud()}catch(e){}return r}}

/* ---------- 5) 双首领：后期首领波有时候两个大首领一起来 ----------
   第 15 波 35%；无尽模式的首领波（25、30……）50% 起，越往后越常见；普通模式第 20 波（最终波）不会。
   两个首领各 80% 血；都打倒才算这波结束。 */
function twinChance(w){if(!isBossWave(w))return 0;if(w===20&&G.mode!=="endless")return 0;if(w>20)return Math.min(.85,.5+(w-25)*.02);if(w>=15)return .35;return 0}
{const _sw=startWave;startWave=function(){const r=_sw.apply(this,arguments);try{
  if(Math.random()<twinChance(G.wave)){const k1=WV.bossK;const pool=ALL_BIG.filter(k=>k!==k1&&ENEMIES[k]);const k2=pick(pool.length?pool:ALL_BIG);
   WV.twin={k2,left:2};WV.warn.push({x:clamp(P.x+(P.x<WW/2?190:-190),40,WW-40),y:clamp(P.y-120,60,WH-40),t:4.2,T:4.2,k:k2,boss:1});
   setTimeout(()=>{if(RUN&&WV&&WV.twin)UI.banner("双首领来袭！",`${ENEMIES[k1]?ENEMIES[k1].n:"首领"} 和 ${ENEMIES[k2].n} 一起来了`)},2600)}}catch(e){}return r}}
{const _eo2=enemyOf;enemyOf=function(k){const e=_eo2.apply(this,arguments);try{if(WV&&WV.twin&&e.E.boss&&!e.E.mini){e.hp*=.8;e.max=e.hp}}catch(_){}return e}}
/* 打倒一个首领时，原来会清空全场——双首领时把另一个首领留下 */
{const _bd=bossDie;bossDie=function(e){const keep=WV&&WV.twin?WV.en.filter(o=>o!==e&&o.E.boss&&!o.E.mini&&o.hp>0):[];const r=_bd.apply(this,arguments);if(keep.length)for(const o of keep)if(!WV.en.includes(o))WV.en.push(o);return r}}
{const _k2=kill;kill=function(e){const was=WV&&WV.twin&&e.E&&e.E.boss&&!e.E.mini;const r=_k2.apply(this,arguments);
  try{if(was){WV.twin.left--;const other=WV.en.find(o=>o!==e&&o.E.boss&&!o.E.mini&&o.hp>0);
   if(WV.twin.left>0||other){WV.bossDead=0;if(other){WV.boss=other;UI.bossBar(other)}setTimeout(()=>UI.banner("还剩一个首领！","撑住，马上就赢了"),600)}}}catch(_){}return r}}

/* ---------- 4) 后期物价 ---------- */
const LATE_K=[0,0,.01,.035,.06,0,0];
function lateMul(t){const w=G.wave;let m=1+Math.max(0,w-8)*(LATE_K[t]||0);if(w>20)m*=Math.pow(1.06,w-20);return m}
{const _ro=rollOffer;rollOffer=function(){const o=_ro.apply(this,arguments);if(o){const m=lateMul(o.t);if(m>1){o.full=Math.round(o.full*m);o.price=Math.max(1,Math.round(o.price*m))}}return o}}

/* 1.8 更新信 */
if(typeof LETTERS!=="undefined")LETTERS.unshift({id:"v18",t:"1.8：后期更刺激！",p:[
 "<b>精英小怪</b>：第 5 波起，普通小怪会变成精英，头上写着它的本事——<b>疾速、坚硬、分裂、自爆、治疗、召唤</b>。血厚伤害高，但打死掉一大堆奶滴。无尽 25 波以后，精英会带两个本事！",
 "<b>紧急任务·护送逃脱</b>：第 6 波起偶尔触发。一只迷路的奶蛙会跟着你，要在倒计时内把它带到<b>逃生点</b>（跟着黄色箭头走），路上有追兵。成功奖励一大笔奶滴，它还可能留下来帮你；失败（超时或它倒下）会<b>扣 20% 奶滴</b>。",
 "<b>后期更难</b>：第 12 波起怪更多；无尽模式里怪的血量、伤害、数量都涨得更快。",
 "<b>双首领</b>：后期的首领波，有时候会<b>两个大首领一起来</b>（每个血少一点），两个都打倒才算赢。",
 "<b>后期物价</b>：紫色、橙色的东西从第 8 波起越来越贵，无尽模式每波再涨一点。奶滴要省着花啦！"]});
