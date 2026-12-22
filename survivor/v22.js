/* 奶蛙幸存者 2.2
   1) 修锁血：治疗精英以前会给首领回血（每只每 2 秒 12%），一只在旁边魔王就打不死。现在首领、小首领不吃治疗；
      同一只怪 1.8 秒内只能被治疗一次，几只奶妈不再叠加；军团长每次只回 3% + 1.5%。
   2) 奶滴收紧：第 6 波起每只怪掉得更少（dropMul），任务、小目标、小队、军团、宝箱的大笔奖励也按波数打折（goldCut）；经验补回来，升级速度不变。
   3) 精英小队 / 军团：血和伤害更高、人更多、来得更勤；每个词条多一个会主动放的招；军团长有三个招，半血狂暴。
   4) 首领：血、伤害、出招都加强；第 10 波起会「双招齐放」和叫护卫（护卫里没有治疗）。
   大招都有预警：冲刺先亮红线，砸地和轰炸先亮圈。 */

/* ---------- 工具 ---------- */
function goldCut(){const w=G?G.wave:1;return w<=6?1:Math.max(.5,1-(w-6)*.03)}
function sqPow(w){return Math.min(2.8,1.5+Math.max(0,w-10)*.07)}
function canHeal(o){return !(o.E.boss||o.E.mini)&&!(o.healAt>TIME)}
/* 奶滴少了，经验不能跟着少：按新旧掉落比例补回来 */
{const _ax=addXp;addXp=function(n,q){const w=G.wave,old=w<=6?1:1/(1+.07*(w-6));return _ax.call(this,Math.round(n*old/dropMul()),q)}}

/* ---------- 精英主动招 ---------- */
const eFar=e=>hyp(e.x-P.x,e.y-P.y);
function dashAt(e){const d=eFar(e)||1;e.ds={w:.6,t:.42,x:(P.x-e.x)/d,y:(P.y-e.y)/d};AU.sfx("charge")}
function slam(e,x,y,r,k){WV.marks.push({x:clamp(x,14,WW-14),y:clamp(y,14,WH-14),r,t:.95,T:.95,kind:k||"slam",dmg:e.dmg,silent:1})}
function fanAt(e,n,sp,spd,kind){const a=Math.atan2(P.y-6-(e.y-8),P.x-e.x);e.fireSq=.2;for(let i=0;i<n;i++){const b=a+(n>1?(i/(n-1)-.5)*sp*2:0);ebullet(e.x,e.y-8,Math.cos(b),Math.sin(b),spd,Math.max(1,e.dmg-1),kind)}AU.sfx("bshot")}
function ringAt(e,n,spd,kind){const o=Math.random()*6;e.fireSq=.2;for(let i=0;i<n;i++){const a=o+i/n*TAU;ebullet(e.x,e.y-8,Math.cos(a),Math.sin(a),spd,Math.max(1,e.dmg-1),kind)}AU.sfx("bshot")}
const ESK={fast:e=>dashAt(e),tough:e=>slam(e,P.x,P.y,40),bomb:e=>{for(let i=0;i<3;i++)slam(e,P.x+(i?rnd(-80,80):0),P.y+(i?rnd(-90,90):0),26,"fire")},heal:e=>ringAt(e,8,62,"ice"),summon:e=>fanAt(e,5,.5,95,"egg"),split:e=>fanAt(e,3,.25,110,"poison")};
function legionCall(L){const C=L.C;L.n=(L.n||0)+1;const w=G.wave;
 if(L.n%3===1)ringAt(C,Math.min(22,12+Math.floor(w/3)),74,"dark");
 else if(L.n%3===2){slam(C,P.x,P.y,46);for(let i=0;i<3;i++){const a=i/3*TAU+rnd(0,1);slam(C,P.x+Math.cos(a)*78,P.y+Math.sin(a)*78,34)}AU.sfx("warn")}
 else{addTx(C.x,C.y-46,"全军冲锋！","#FF5A5A",1);let n=0;for(const e of WV.en)if(e.legion===C.legion&&e!==C&&e.hp>0&&!has(e,"heal")&&n<5&&eFar(e)<260){dashAt(e);n++}}}
function eliteSkills(dt){if(!WV||WV.done)return;WV.skG=Math.max(0,(WV.skG||0)-dt);
 for(const e of WV.en){if(e.hp<=0)continue;
  if(e.ds){const S=e.ds;if(e.stun>0){e.ds=null;continue}if(S.w>0){S.w-=dt;e.x-=S.x*e.spd*dt;e.y-=S.y*e.spd*dt;if(S.w<=0)AU.sfx("dash")}else{S.t-=dt;const ox=e.x,oy=e.y;e.x+=S.x*290*dt;e.y+=S.y*290*dt;pushOut(e,e.r*.7);gridFix(e,ox,oy,e.r*.8);e.x=clamp(e.x,12,WW-12);e.y=clamp(e.y,16,WH-10);if(S.t<=0)e.ds=null}}
  if(e.sk==null||e.sp<1||e.stun>0||!e.af||!e.af.length||e.cmd)continue;
  e.sk-=dt;if(e.sk>0||WV.skG>0||P.hidden||eFar(e)>250)continue;
  e.sk=rnd(3.8,5.6)*(G.wave>20?.8:1)*(e.rageT>0?.7:1);WV.skG=.3;const f=ESK[e.af[0]];if(f)f(e)}
 for(const id in WV.legions||{}){const L=WV.legions[id],C=L.C;if(C.hp<=0||C.stun>0)continue;
  if(!L.rg&&C.hp<C.max*.5){L.rg=1;UI.banner("军团长狂暴了！","它会更快地下命令");shake(8);AU.sfx("enrage");L.refill+=2;for(const e of WV.en)if(e.legion===C.legion)rage(e,8)}
  L.cd=(L.cd==null?3:L.cd)-dt;if(L.cd<=0&&eFar(C)<320){L.cd=L.rg?3:4.6;legionCall(L)}}}
{const _et=eliteTick;eliteTick=function(dt){_et.apply(this,arguments);try{eliteSkills(dt)}catch(e){}}}
/* 冲刺预警：红线 */
{const _ds=drawSpecials;drawSpecials=function(){_ds.apply(this,arguments);try{for(const e of WV.en){const S=e.ds;if(!S||S.w<=0)continue;cx.globalAlpha=.35+.3*Math.sin(TIME*30);cx.strokeStyle="#FF3A3A";cx.lineWidth=e.r*1.2;cx.beginPath();cx.moveTo(e.x,e.y-6);cx.lineTo(e.x+S.x*130,e.y-6+S.y*130);cx.stroke();cx.globalAlpha=1}}catch(_){cx.globalAlpha=1}}}

/* ---------- 首领加强 ---------- */
const BHP=w=>w<5?1.2:w<10?1.25:w<15?1.6:w<20?2.1:w===20?2.6:Math.min(6,2.8+(w-20)*.1);
{const _bi=bossInit;bossInit=function(e){_bi.apply(this,arguments);const w=G.wave,mini=e.E.mini;let m=mini?1+Math.min(1.2,w*.05):BHP(w);
  if(!mini&&WV.twin)m*=.72;   // 双首领：每个血少一点（以前这条没生效）
  if(e.E.B.gold)m=1;e.hp=e.max=e.hp*m;if(w>=8)e.dmg=Math.round(e.dmg*Math.min(1.6,1.15+(w-8)*.02));e.x2=5;e.gd=0}}
const bossRate=(e,w)=>(w<6?.95:w<11?.85:w<16?.78:.7)*(e.hp<e.max*.25?.75:1);
{const _ai=bossAI;bossAI=function(e,dt,ux,uy,d){const c0=e.cd,r=_ai.apply(this,arguments),w=G.wave;if(e.cd>c0)e.cd*=e.E.mini?.9:bossRate(e,w);
  if(e.E.mini||w<10||WV.done)return r;const k=e.hp/e.max;
  // 双招齐放：和原来的招同时出
  e.x2-=dt;if(e.x2<=0){e.x2=(k<.5?4.2:6)*(w>20?.85:1);const q=(e.xi=(e.xi||0)+1)%3;
   if(q===1)bossStart(e,{a:"fan",n:w>=15?7:5,sp:.55,spd:112,kind:"dark"},ux,uy);
   else if(q===2)bossStart(e,{a:"rain",n:w>=15?7:5,kind:"fire"},ux,uy);
   else bossStart(e,{a:"ring",n:w>=15?20:14,spd:66,kind:"egg"},ux,uy)}
  // 护卫：70% 和 35% 血各叫一次。没有治疗，也不会给首领挡伤害
  const want=k<.35?2:k<.7?1:0;if(e.gd<want){e.gd++;UI.banner("护卫出来了！","先躲开，再打首领");AU.sfx("summon");const L=[["cat","tough"],["dog","fast"],["purple","bomb"]];if(w>=20)L.push(["dog","fast"]);
   L.forEach(([kd,af],i)=>{const a=i/L.length*TAU,x=clamp(e.x+Math.cos(a)*46,14,WW-14),y=clamp(e.y+Math.sin(a)*40,14,WH-14);const g=enemyOf(kd,x,y);if(!g.af)makeElite(g);g.noEl=1;g.af=[af];g.sk=rnd(1.5,3);g.sp=0;WV.en.push(g);poof(x,y-6,10,AFX[af].c)})}
  return r}}

/* ---------- 信箱 ---------- */
if(typeof LETTERS!=="undefined")LETTERS.unshift({id:"v22",t:"2.2：精英和首领变强了",p:[
 "<b>修了魔王锁血</b>：以前治疗精英会偷偷给首领回血，站一只在旁边，奶蛙魔王就怎么打都不掉血。现在<b>首领不会再被治疗</b>，几只奶妈的治疗也不会叠加。",
 "<b>精英小队</b>：第 10 波就会来，人更多、更硬，多了一队「炮手组」。每种精英都有自己的招：疾速会<b>冲刺</b>（先亮红线）、坚硬会<b>砸地</b>、自爆会<b>轰炸</b>（先亮圈）、治疗、召唤、分裂会<b>射子弹</b>。",
 "<b>精英军团</b>：第 16 波起。军团长会放弹幕、连环砸地、下令<b>全军冲锋</b>，半血以后会狂暴。",
 "<b>首领</b>：血更多、更痛、出招更快。第 10 波起会两招一起放，还会叫护卫。",
 "<b>奶滴</b>：第 6 波起赚得慢一些，大笔奖励也少一点，要想好再买。<b>升级速度不受影响</b>。"]});
