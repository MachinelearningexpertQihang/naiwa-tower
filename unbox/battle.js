/* ===================== 奶蛙卡牌铺：TCG · 卡牌对战（宝可梦 TCG 核心规则精简版） =====================
   照着宝可梦 TCG 来的：
   - 开局抛硬币决定先攻；先攻方第一回合不能攻击
   - 每回合可以给自己任意一张卡（场上或备战区）贴 1 个能量；招式要贴够卡面上印的能量才能用；用了招式回合就结束
   - 撤退：丢掉和撤退费用一样多的能量，换备战区的卡上场（每回合一次）；换下场的卡异常状态解除
   - 弱点 ×2，抗性 -30
   - 异常状态：中毒（每次回合交替扣 10）、睡眠（每次回合交替抛硬币，正面醒来）、麻痹（下一回合不能攻击和撤退）
   - 击倒一张卡拿 1 张奖赏卡，击倒 SSR 拿 2 张；先拿满 3 张获胜（对方没卡可上场也算赢）
   简化的地方：每人 4 张卡（1 张上场 + 3 张备战区）；能量不用卡，每回合自动有 1 个，属性跟着卡走；没有进化和训练家卡
   卡面上的招式效果全部生效（「抽 1 张卡」在这里是：再给这张卡贴 1 个能量） */
const duelOpen=()=>S.day>=2;
const PRIZES=3,TEAM=4;
const dmgOf=m=>parseInt(m.dmg)||0;
const fxOf=m=>m.fx?FX.indexOf(m.fx):-1;
const prizeOf=f=>CARDS[f.id].r==="SSR"?2:1;
function mkF(c){const I=cardInfo(c.id);return{c,id:c.id,I,hp:I.hp,max:I.hp,en:0,st:"",shield:0,poison:0,ko:0}}
/* 客人的卡组：按你出战卡组的平均稀有度来配，前两局略弱一点 */
function duelTeamAI(rk){const sets=openSets(),out=[];for(let i=0;i<TEAM;i++){const r=wpick(rk<1.6?{R:.6,UR:.4}:rk<2.3?{R:.25,UR:.6,SR:.15}:rk<3.1?{UR:.45,SR:.45,SSR:.1}:{UR:.1,SR:.55,SSR:.35});const p=byRar(r,pick(sets));out.push({id:p[Math.floor(Math.random()*p.length)],sh:0})}return out}
/* 能上场的卡：库存里每种卡取最好的一张（评级卡、闪卡也能上） */
function duelPool(){const seen={};S.inv.forEach(c=>{if(c.u==null)c.u=Date.now()+Math.random()});const out=[];S.inv.slice().sort((a,b)=>tierRank(b)-tierRank(a)).forEach(c=>{if(seen[c.id])return;seen[c.id]=1;out.push(c)});
 return out.sort((a,b)=>cardInfo(b.id).hp+tierRank(b)*30-(cardInfo(a.id).hp+tierRank(a)*30))}
/* ===================== 奶蛙擂台（无尽模式） =====================
   店里柜台右边的擂台，随时能打：一层一层往上爬，越往上对手越强；每 5 层是用奶蛙之塔首领卡的「擂主」
   三档难度：普通 ×1、困难 ×2、地狱 ×3 积分；输一局这轮结束，也可以见好就收；最高分上排行榜（4 号：擂台榜） */
const ARENA_D=[{k:"n",n:"普通",mul:1,rk:1.3,step:.2,d:"对手从 R、UR 卡开始，适合刚组好卡组"},{k:"h",n:"困难",mul:2,rk:2.1,step:.26,d:"一开局对手就带着 SR"},{k:"x",n:"地狱",mul:3,rk:2.9,step:.3,d:"满场 SR、SSR，打一层算一层"}];
const arenaS=()=>S.arena||(S.arena={best:0,fl:{n:0,h:0,x:0},runs:0});
function arenaFoe(fl){if(fl%5===0){const id=fl===5&&DU.run&&DU.run.boss?DU.run.boss:pick(byRar("SSR","tower"));return{n:"擂主·"+CARDS[id].n,img:CARDS[id].img,boss:id}}const c=pick(CUST);return{n:c.n,img:c.img}}
function arenaTeam(fl,D,foe){const rk=Math.min(4,D.rk+(fl-1)*D.step);const t=duelTeamAI(rk);if(foe.boss)t[0]={id:foe.boss,sh:0};return t}
const arenaScore=(fl,D)=>Math.round((100+fl*10)*D.mul);
const arenaCoins=(fl,D)=>Math.round((6+fl*2)*D.mul);
const DU={
 /* 对战里的延时动作只对当前这一局有效：换了一局（或这局结束）就作废 */
 later(fn,ms){const B=DU.B;setTimeout(()=>{if(DU.B===B&&!(B&&B.over))fn()},ms)},
 lobby(){const A=arenaS();const old=document.getElementById("duel");if(old)old.remove();DU.B=null;const d=document.createElement("div");d.id="duel";d.className="dLobby";stage.appendChild(d);DU.el=d;let sel=DU.lastD||"n";
  const boss=DU.nextBoss||(DU.nextBoss=pick(byRar("SSR","tower")));
  const draw=()=>{const D=ARENA_D.find(x=>x.k===sel);d.innerHTML=`<div class="alCurtain"></div><div class="alSpot"></div>
   <div class="alTop"><button class="dSm" id="alX">回店里</button>${CL.BOARDS&&CL.BOARDS[4]?`<button class="dSm" id="alRank">擂台榜</button>`:""}</div>
   <div class="alHero"><i>VS</i><b>奶蛙擂台</b><small>无 尽 模 式</small></div>
   <div class="alTrophy"><span>最高分</span><b>${A.best}</b><span>${A.runs?`已挑战 ${A.runs} 轮`:"还没挑战过"}</span></div>
   <div class="alDs">${ARENA_D.map((x,k)=>`<button class="alD d${x.k}${x.k===sel?" on":""}" data-d="${x.k}"><u></u><b>${x.n}</b><em>积分 ×${x.mul}</em><span class="fl">${"▲".repeat(k+1)}</span><p>${x.d}</p><small>最高 第 ${A.fl[x.k]||0} 层</small></button>`).join("")}</div>
   <div class="alLadder"><p>爬塔路线 · ${D.n}</p><div class="alSteps">${[1,2,3,4,5].map(n=>`<div class="st${n===5?" boss":""}">${n===5?`<img src="art/${CARDS[boss].img}.webp">`:`<b>${n}</b>`}<span>${n===5?"擂主":"第 "+n+" 层"}</span></div>`).join('<i></i>')}</div><small>第 5 层擂主：${CARDS[boss].n}（奶蛙之塔首领）· 每过一层 +${arenaScore(1,D)} 分起</small></div>
   <div class="alGo"><button class="btn red" id="alGo">开始挑战 · ${D.n}</button><small>输一局这轮就结束，中途可以见好就收</small></div>`;
   $$("#duel .alD").forEach(x=>x.onclick=()=>{SFX.ui();sel=x.dataset.d;draw()});
   $("#alX").onclick=()=>{SFX.ui();d.remove()};const rb=$("#alRank");if(rb)rb.onclick=()=>{UI.rkB=4;UI.sheet("rank")};
   $("#alGo").onclick=()=>{SFX.ui();DU.lastD=sel;const D2=ARENA_D.find(x=>x.k===sel);DU.run={D:D2,fl:1,score:0,coins:0,boss};DU.nextBoss=null;arenaS().runs++;DU.floor()}};draw()},
 /* 下一层：换一个对手 */
 floor(){const R_=DU.run,foe=arenaFoe(R_.fl);DU.ctx={arena:1,foe};const cu={def:{n:foe.n,img:foe.img},o:{pay:arenaCoins(R_.fl,R_.D)}};
  if(DU.team)return DU.start(DU.team,cu);DU.pick(cu,1)},
 /* ---------- 选卡 ---------- */
 pick(cu,arena){if(!arena){DU.ctx=null;DU.run=null;DU.team=null}const pool=duelPool();if(pool.length<TEAM){toast(`库存里要有 ${TEAM} 种不同的卡才能对战`);return}const old=document.getElementById("duel");if(old)old.remove();DU.B=null;
  DU.cu=cu;DU.sel=pool.slice(0,TEAM).map(c=>c.u);const d=document.createElement("div");d.id="duel";d.className="dPick";stage.appendChild(d);DU.el=d;
  const draw=()=>{const sel=DU.sel.map(u=>pool.find(c=>String(c.u)===String(u))).filter(Boolean);
   d.innerHTML=`<div class="dpH"><div><small>卡 牌 对 战</small><b>选 ${TEAM} 张卡出战</b></div><button class="btn paper xb" id="dpX">先不打</button></div>
   <div class="dpVs"><img src="art/${cu.def.img}.webp"><p>${arena?`<b>擂台 · ${DU.run.D.n} · 第 ${DU.run.fl} 层</b>：对手是 <b>${cu.def.n}</b><br><span>这轮会一直用这 ${TEAM} 张卡，每过一层 <em>+${arenaScore(DU.run.fl,DU.run.D)}</em> 分</span>`:`<b>${cu.def.n}</b> 来挑战了：每人 ${TEAM} 张卡，先拿满 ${PRIZES} 张奖赏卡获胜<br><span>赢了奖励 <em>${cu.o.pay}</em> 奶蛙币和粉丝</span>`}</p></div>
   <div class="dpSel">${[...Array(TEAM)].map((_,k)=>`<div class="dpS">${sel[k]?cardOf(sel[k]):""}<span>${k===0?"先上场":"备战区"}</span></div>`).join("")}</div>
   <p class="dpTip">点下面的卡换人。第一张先上场，其余的在备战区</p>
   <div class="dpGrid">${pool.map(c=>{const k=DU.sel.findIndex(x=>String(x)===String(c.u));return`<div class="dpC${k>=0?" on":""}" data-u="${c.u}">${cardOf(c)}${k>=0?`<i>${k+1}</i>`:""}</div>`}).join("")}</div>
   <div class="dpF"><button class="btn red" id="dpGo" ${sel.length===TEAM?"":"disabled"}>开战！</button></div>`;
   $$("#duel .dpC").forEach(b=>b.onclick=()=>{SFX.ui();const u=b.dataset.u;const k=DU.sel.findIndex(x=>String(x)===u);if(k>=0)DU.sel.splice(k,1);else{if(DU.sel.length>=TEAM)DU.sel.shift();DU.sel.push(pool.find(c=>String(c.u)===u).u)}draw()});
   $("#dpX").onclick=()=>{SFX.ui();d.remove();UI.coachOff();if(arena)DU.lobby()};
   $("#dpGo").onclick=()=>{SFX.ui();UI.coachOff();if(arena)DU.team=sel;DU.start(sel,cu)}};
  draw();if(!S.tutDuel)UI.coach("#dpGo",`系统已经帮你挑好了最能打的 ${TEAM} 张卡。<br>直接点<b>「开战！」</b>就行`,{at:"above",pad:6,force:1})},
 /* ---------- 开局：抛硬币决定先攻 ---------- */
 start(sel,cu){cu=cu||DU.cu;DU.cu=cu;if(!DU.el||!document.body.contains(DU.el)){const d=document.createElement("div");d.id="duel";stage.appendChild(d);DU.el=d}const rk=sel.reduce((a,c)=>a+tierRank(c),0)/TEAM;const AR=DU.ctx&&DU.ctx.arena?DU.run:null;
  const B=DU.B={me:{team:sel.map(mkF),a:0,pz:0,nm:"你",side:"me"},op:{team:(AR?arenaTeam(AR.fl,AR.D,DU.ctx.foe):duelTeamAI(Math.max(1,rk-((S.stats.duelW||0)<2?.4:0)))).map(mkF),a:0,pz:0,nm:cu.def.n,img:cu.def.img,side:"op"},turn:"",over:0,busy:0,n:0,log:"",tut:!S.tutDuel};
  if(AR&&AR.fl>12)B.op.team.forEach(f=>{f.max=f.hp=Math.round(f.hp*(1+(AR.fl-12)*.06)/10)*10});
  DU.el.className="dBoard";AU.duck&&AU.duck(1);const meFirst=B.tut?true:Math.random()<.5;B.first=meFirst?"me":"op";
  B.log=`抛硬币……${meFirst?"正面，你先攻！":"反面，"+cu.def.n+" 先攻"}`;DU.draw();SFX.flip();DU.later(()=>DU.turn(B.first),1300)},
 act:s=>s.team[s.a],
 foe:s=>s.side==="me"?DU.B.op:DU.B.me,
 coin:()=>Math.random()<.5,
 /* ---------- 回合开始 ---------- */
 turn(side){const B=DU.B;if(B.over)return;B.ending=0;B.turn=side;B.n++;const s=B[side],f=DU.act(s);s.attached=0;s.retreated=0;f.shield=0;
  B.noAtk=(B.n===1);  // 先攻方第一回合不能攻击
  B.log=side==="me"?(B.noAtk?"你的回合：先贴一个能量。先攻第一回合不能攻击":"你的回合：贴能量，然后出招"):`${s.nm} 的回合`;DU.draw();
  if(side==="op")return DU.later(()=>DU.ai(),1000);
  if(B.tut)DU.later(()=>DU.tutStep(),350)},
 /* 新手第一局：一步一步教 */
 tutStep(){const B=DU.B;if(!B||!B.tut||B.turn!=="me"||B.over||B.busy||B.pickKO)return;const s=B.me,f=DU.act(s);
  if(!s.attached)return UI.coach(".dMe .dAct","每回合可以给<b>一张卡</b>贴 1 个能量。<br>先点你<b>场上这张卡</b>，给它贴上能量",{at:"above",pad:4,force:1});
  if(B.noAtk)return UI.coach("#dPass","先攻的第一回合<b>不能攻击</b>（和宝可梦 TCG 一样）。<br>点<b>「结束回合」</b>",{at:"above",pad:4,force:1});
  const k=f.I.moves.findIndex(m=>f.en>=m.cost.length);if(k>=0)return UI.coach(`#dMv${k}`,"能量够了！招式左边的圆点就是要的能量数。<br>点招式攻击，<b>用完招式回合就结束</b>",{at:"above",pad:4,force:1});
  UI.coach("#dPass","能量还不够用招式，先<b>结束回合</b>，下回合再贴一个",{at:"above",pad:4,force:1})},
 /* ---------- 回合结束：异常状态结算（中毒、睡眠、麻痹） ---------- */
 end(){const B=DU.B;if(!B||B.over||B.busy||B.ending)return;B.ending=1;UI.coachOff();const cur=B[B.turn];let msgs=[],kos=[];
  for(const s of[B.me,B.op]){const f=DU.act(s);if(f.ko)continue;
   if(f.poison){f.hp=Math.max(0,f.hp-10);msgs.push(`${CARDS[f.id].n} 中毒扣了 10`);DU.pop(s.side,"-10","poison");if(f.hp<=0)kos.push(s)}
   if(f.st==="sleep"){if(DU.coin()){f.st="";msgs.push(`${CARDS[f.id].n} 醒了`)}else msgs.push(`${CARDS[f.id].n} 还在睡`)}
   if(f.st==="para"&&s===cur){f.st="";msgs.push(`${CARDS[f.id].n} 的麻痹解除了`)}}
  const nxt=B.turn==="me"?"op":"me";if(msgs.length){B.log=msgs.join("，");DU.draw()}
  const go=()=>{if(B.over)return;if(kos.length){const s=kos.shift();return DU.ko(s,go)}DU.turn(nxt)};DU.later(go,msgs.length?900:150)},
 /* ---------- 贴能量 ---------- */
 attach(side,k){const B=DU.B,s=B[side];if(B.over||B.busy||B.ending||B.turn!==side||s.attached)return;const f=s.team[k];if(!f||f.ko)return;f.en++;s.attached=1;
  B.log=`${side==="me"?"你":s.nm}给 ${CARDS[f.id].n} 贴了 1 个能量`;SFX.coin();DU.draw();const el=DU.el.querySelector(`[data-side="${side}"][data-k="${k}"]`);if(el)el.animate([{transform:"scale(1.12)",filter:"brightness(1.6)"},{transform:"none",filter:"none"}],{duration:420});
  if(side==="me"&&B.tut)DU.later(()=>DU.tutStep(),300)},
 /* ---------- 出招（出完回合结束） ---------- */
 use(side,i){const B=DU.B;if(B.busy||B.over||B.ending||B.turn!==side||B.noAtk)return;const s=B[side],o=DU.foe(s),f=DU.act(s),t=DU.act(o),m=f.I.moves[i];
  if(f.en<m.cost.length||f.st==="sleep"||f.st==="para")return;B.busy=1;UI.coachOff();const fx=fxOf(m);let dmg=dmgOf(m),notes=[];
  if(fx===4){let h=0;for(let k=0;k<2;k++)if(DU.coin())h++;dmg+=h*20;notes.push(`抛硬币 ${h} 次正面`)}
  if(fx===9&&t.hp<t.max){dmg+=30;notes.push("追击 +30")}
  let mul="";if(t.I.weak===f.I.ty){dmg*=2;mul="weak"}else if(t.I.resist===f.I.ty){dmg=Math.max(0,dmg-30);mul="resist"}
  if(t.shield){dmg=Math.max(0,dmg-t.shield);notes.push("被护盾挡掉 20")}
  DU.lunge(side);DU.later(()=>{SFX.flip();t.hp=Math.max(0,t.hp-dmg);DU.pop(o.side,dmg?"-"+dmg:"0",mul);
   if(fx===0){if(DU.coin()){t.st="para";notes.push("对手麻痹了")}else notes.push("抛硬币：反面")}
   if(fx===1){f.hp=Math.min(f.max,f.hp+20);notes.push("回复 20")}
   if(fx===2){const bn=o.team.find((x,k)=>k!==o.a&&!x.ko);if(bn){bn.hp=Math.max(0,bn.hp-10);notes.push("备战区也受到 10 点伤害")}}
   if(fx===3){f.shield=20;notes.push("下回合受到的伤害 -20")}
   if(fx===5){t.st="sleep";notes.push("对手睡着了")}
   if(fx===6){f.en++;notes.push("又贴上 1 个能量")}
   if(fx===7){f.hp=Math.max(0,f.hp-10);notes.push("自己也受到 10 点伤害")}
   if(fx===8){t.poison=1;notes.push("对手中毒了")}
   B.log=`${CARDS[f.id].n} 使用「${m.n}」，造成 ${dmg} 点伤害${mul==="weak"?"，打中弱点！":mul==="resist"?"，被抗性挡掉 30":""}${notes.length?"（"+notes.join("，")+"）":""}`;
   if(mul==="weak")SFX.reveal("SR");DU.draw();
   DU.later(()=>{B.busy=0;const kos=[];if(t.hp<=0)kos.push(o);if(f.hp<=0)kos.push(s);
    o.team.forEach((x,k)=>{if(k!==o.a&&!x.ko&&x.hp<=0){x.ko=1;s.pz=Math.min(PRIZES,s.pz+prizeOf(x))}});
    const go=()=>{if(B.over)return;if(s.pz>=PRIZES)return DU.finish(s.side==="me");if(kos.length)return DU.ko(kos.shift(),go);DU.end()};go()},900)},260)},
 /* ---------- 撤退：丢掉撤退费用的能量，换人 ---------- */
 retreat(side,j){const B=DU.B;const s=B[side],f=DU.act(s);if(B.busy||B.over||B.turn!==side||s.retreated||f.en<f.I.retreat||f.st==="sleep"||f.st==="para"||j===s.a||s.team[j].ko)return;
  f.en-=f.I.retreat;f.st="";f.poison=0;s.a=j;s.retreated=1;B.log=`${side==="me"?"你":s.nm}丢掉 ${f.I.retreat} 个能量撤退，换上了 ${CARDS[s.team[j].id].n}`;SFX.slide();DU.draw()},
 /* ---------- 被击倒：对方拿奖赏卡，自己换人上场 ---------- */
 ko(s,next){const B=DU.B;if(B.over)return;const f=DU.act(s),o=DU.foe(s);f.ko=1;f.hp=0;const p=prizeOf(f);o.pz=Math.min(PRIZES,o.pz+p);
  B.log=`${CARDS[f.id].n} 被击倒了！${o.side==="me"?"你":o.nm}拿到 ${p} 张奖赏卡`;DU.draw();SFX.coin();
  const el=DU.el.querySelector(s.side==="me"?".dMe .dAct":".dOp .dAct");if(el)el.animate([{transform:"none",opacity:1},{transform:"rotate(-12deg) translateY(30px)",opacity:.15}],{duration:600,fill:"forwards"});
  DU.later(()=>{if(o.pz>=PRIZES)return DU.finish(o.side==="me");const left=s.team.map((x,k)=>({x,k})).filter(y=>!y.x.ko);if(!left.length)return DU.finish(o.side==="me");
   if(s.side==="op"){const b=left.sort((a,c)=>(c.x.en*40+c.x.hp)-(a.x.en*40+a.x.hp))[0];s.a=b.k;B.log=`${s.nm}派出了 ${CARDS[s.team[b.k].id].n}`;DU.draw();return DU.later(next,800)}
   B.pickKO=next;B.log="你的卡被击倒了，点一张备战区的卡上场";DU.draw();if(B.tut)UI.coach(".dMe .dBench","场上的卡被击倒了，对手拿走了奖赏卡。<br>点一张<b>备战区的卡</b>换上场",{at:"above",pad:4,force:1})},900)},
 /* ---------- 客人的思路：先贴能量，能打就打最痛的，快倒了就撤退 ---------- */
 ai(){const B=DU.B;if(B.over||B.turn!=="op")return;const s=B.op,o=B.me,f=DU.act(s),t=DU.act(o);
  const sc=(ff,m)=>{let d=dmgOf(m);if(t.I.weak===ff.I.ty)d*=2;else if(t.I.resist===ff.I.ty)d-=30;if(d>=t.hp)d+=200;return d};
  if(!s.attached){let k=s.a;const maxC=Math.max(...f.I.moves.map(m=>m.cost.length));
   if(f.en>=maxC){const b=s.team.map((x,k2)=>({x,k2})).filter(y=>y.k2!==s.a&&!y.x.ko).sort((a,c)=>c.x.hp-a.x.hp)[0];if(b)k=b.k2}
   DU.attach("op",k);return DU.later(()=>DU.ai(),800)}
  const bench=s.team.map((x,k)=>({x,k})).filter(y=>y.k!==s.a&&!y.x.ko).sort((a,b)=>(b.x.en*30+b.x.hp)-(a.x.en*30+a.x.hp))[0];
  if(!s.retreated&&bench&&f.hp<=f.max*.3&&bench.x.hp>f.hp*2&&f.en>=f.I.retreat&&!f.st&&Math.random()<.5){DU.retreat("op",bench.k);return DU.later(()=>DU.ai(),900)}
  const ok=B.noAtk||f.st?[]:f.I.moves.map((m,i)=>({m,i})).filter(x=>x.m.cost.length<=f.en).sort((a,b)=>sc(f,b.m)-sc(f,a.m));
  if(ok.length)return DU.use("op",ok[0].i);
  B.log=B.noAtk?`${s.nm} 先攻第一回合，不能攻击`:f.st?`${s.nm} 的卡动不了`:`${s.nm} 在蓄力`;DU.draw();DU.later(()=>DU.end(),900)},
 /* ---------- 结束 ---------- */
 finish(win){const B=DU.B;if(B.over)return;if(DU.ctx&&DU.ctx.arena)return DU.arenaEnd(win);B.over=1;UI.coachOff();const cu=DU.cu,r=cu.o.pay;S.stats.duelW=(S.stats.duelW||0)+(win?1:0);S.stats.duelL=(S.stats.duelL||0)+(win?0:1);
  if(win){S.coins+=r;L.earned+=r;S.stats.earned+=r;goal("earn",r);if(!cu.hitN){cu.hitN=1;L.hits++}}save();
  const d=DU.el;const box=document.createElement("div");box.className="dEnd "+(win?"win":"lose");
  box.innerHTML=`<b>${win?"胜利！":"输了…"}</b><p>${win?`拿满 ${PRIZES} 张奖赏卡，赢下了和 ${cu.def.n} 的对战<br>奖励 <em>${r}</em> 奶蛙币，粉丝 +6`:`${cu.def.n} 赢了这一局<br>粉丝 +1，下次再来！`}</p><button class="btn red" id="dEndOk">回到店里</button>`;d.appendChild(box);
  if(win){UI.confetti(80);SFX.levelup();try{AU.clip("laugh",.9,1,.1)}catch(e){}}else SFX.miss&&SFX.miss();
  $("#dEndOk").onclick=()=>{SFX.ui();d.remove();DU.B=null;S.tutDuel=1;save();addFans(win?6:1);UI.top();say(cu,win?pick(["你好强！我回去再练练","输得心服口服，下次再来！","这卡组太厉害了"]):pick(["哈哈，我赢啦！","下次再来挑战你～","你的卡还要再练练哦"]));cu.happy=win?0:1;UI.cam(win?"wow":"sad",win?"赢了！":"呜…");dmBurst(win?"SSR":"miss",3);setTimeout(()=>leave(cu),1600)}},
 /* ---------- 擂台：每层结算 ---------- */
 arenaEnd(win){const B=DU.B;B.over=1;UI.coachOff();S.tutDuel=1;const R_=DU.run,D=R_.D,A=arenaS();let gain=0,c=0;
  if(win){gain=arenaScore(R_.fl,D);c=arenaCoins(R_.fl,D);R_.score+=gain;R_.coins+=c;S.coins+=c;S.stats.earned+=c;goal("earn",c);A.fl[D.k]=Math.max(A.fl[D.k]||0,R_.fl)}
  const rec=!win&&R_.score>A.best;const d=DU.el,box=document.createElement("div");box.className="dEnd "+(win?"win":"lose");
  box.innerHTML=win?`<small class="dEndT">${D.n} · 第 ${R_.fl} 层</small><b>通过！</b><p>+${gain} 分　奶蛙币 +${c}<br>这轮累计 <em>${R_.score}</em> 分</p><button class="btn red" id="arNext">挑战第 ${R_.fl+1} 层${(R_.fl+1)%5===0?"（擂主）":""}</button><button class="dEndSub" id="arStop">见好就收</button>`
   :`<small class="dEndT">${D.n} · 第 ${R_.fl} 层</small><b>挑战结束</b><p>这轮爬到了第 ${R_.fl-1} 层<br>总分 <em>${R_.score}</em>${R_.score>A.best?"　新纪录！":""}</p><button class="btn red" id="arOk">回到擂台</button>`;
  d.appendChild(box);save();UI.top();
  if(win){UI.confetti(60);SFX.levelup()}else SFX.miss&&SFX.miss();
  const bank=()=>{if(R_.score>A.best)A.best=R_.score;S.stats.arenaBest=A.best;save();CL.lbAll&&CL.lbAll()};
  if(!win)bank();if(rec){UI.confetti(90);try{AU.clip("laugh",.9,1,.1)}catch(e){}}
  const nx=$("#arNext");if(nx)nx.onclick=()=>{SFX.ui();R_.fl++;box.remove();DU.floor()};
  const st=$("#arStop");if(st)st.onclick=()=>{SFX.ui();const sc=R_.score;bank();box.innerHTML=`<small class="dEndT">${D.n}</small><b>见好就收</b><p>这轮爬到了第 ${R_.fl} 层<br>总分 <em>${sc}</em>${sc>=A.best?"　新纪录！":""}</p><button class="btn red" id="arOk">回到擂台</button>`;$("#arOk").onclick=()=>{SFX.ui();DU.team=null;DU.lobby()}};
  const ok=$("#arOk");if(ok)ok.onclick=()=>{SFX.ui();DU.team=null;DU.lobby()}},
 /* ---------- 画面 ---------- */
 lunge(side){const el=DU.el.querySelector(side==="me"?".dMe .dAct":".dOp .dAct");if(el)el.animate([{transform:"none"},{transform:`translateY(${side==="me"?-70:70}px) scale(1.06)`},{transform:"none"}],{duration:420,easing:"cubic-bezier(.3,0,.3,1)"})},
 pop(side,txt,kind){const host=DU.el.querySelector(side==="me"?".dMe":".dOp");if(!host)return;const p=document.createElement("div");p.className="dPop "+(kind||"");p.innerHTML=txt+(kind==="weak"?"<small>弱点 ×2</small>":kind==="resist"?"<small>抗性 -30</small>":"");host.appendChild(p);setTimeout(()=>p.remove(),1200);
  const a=host.querySelector(".dAct");if(a&&txt!=="0")a.animate([{transform:"translateX(0)",filter:"brightness(2)"},{transform:"translateX(-10px)"},{transform:"translateX(10px)"},{transform:"none",filter:"none"}],{duration:380});if(kind==="weak")stage.animate([{transform:stage.style.transform+" translateY(-6px)"},{transform:stage.style.transform}],{duration:260})},
 ens(f){return`<span class="dEns">${Array.from({length:f.en},()=>`<i style="background:${TYPES[f.I.ty].c1}"></i>`).join("")}</span>`},
 prizes(s){return`<div class="dPz">${[...Array(PRIZES)].map((_,k)=>`<i class="${k<s.pz?"got":""}"></i>`).join("")}<small>奖赏卡 ${s.pz}/${PRIZES}</small></div>`},
 side(s){const B=DU.B,f=DU.act(s),hpP=Math.max(0,f.hp/f.max*100),me=s.side==="me";
  const canAt=me&&B.turn==="me"&&!B.busy&&!B.over&&!s.attached&&!B.pickKO&&!B.pickRet;
  const bench=s.team.map((x,k)=>({x,k})).filter(y=>y.k!==s.a).map(y=>`<div class="dB${y.x.ko?" ko":""}${canAt&&!y.x.ko?" can":""}${(B.pickKO||B.pickRet)&&me&&!y.x.ko?" pickme":""}" data-side="${s.side}" data-k="${y.k}">${cardOf(y.x.c)}<u><i style="width:${y.x.hp/y.x.max*100}%"></i></u>${DU.ens(y.x)}</div>`).join("");
  return`<div class="dBench">${bench}</div><div class="dAct${canAt&&!f.ko?" can":""}" data-side="${s.side}" data-k="${s.a}">${cardOf(f.c)}${f.max-f.hp>0&&!f.ko?`<span class="dDmg">${f.max-f.hp}</span>`:""}${f.st?`<span class="dSt">${f.st==="para"?"麻痹":"睡眠"}</span>`:""}${f.poison?`<span class="dSt p">中毒</span>`:""}${f.shield?`<span class="dSt s">护盾 -20</span>`:""}</div>
   <div class="dHp"><b>${CARDS[f.id].n}</b><u><i class="${hpP<30?"low":""}" style="width:${hpP}%"></i></u><span>HP ${f.hp} / ${f.max}</span>${DU.ens(f)}</div>${DU.prizes(s)}`},
 draw(){const B=DU.B,d=DU.el;if(!B||!d||B.over)return;const me=B.me,f=DU.act(me),my=B.turn==="me"&&!B.busy&&!B.over&&!B.pickKO&&!B.ending;
  const t=DU.act(B.op);const mv=f.I.moves.map((m,i)=>{const ok=my&&!B.noAtk&&!f.st&&f.en>=m.cost.length;const w=t.I.weak===f.I.ty?"弱点！":t.I.resist===f.I.ty?"有抗性":"";
   return`<button class="dMv${ok?"":" off"}" id="dMv${i}" data-mv="${i}" style="--mc:${TYPES[f.I.ty].c1}" ${ok?"":"disabled"}><span class="c">${m.cost.map((_,k)=>`<i class="${k<f.en?"on":""}" style="--tc:${TYPES[f.I.ty].c1}"></i>`).join("")}</span><b>${m.n}${w?`<em class="${w==="弱点！"?"w":""}">${w}</em>`:""}</b><strong>${m.dmg}</strong>${m.fx?`<small>${m.fx}</small>`:""}</button>`}).join("");
  const hint=B.pickKO?"点一张备战区的卡上场":!my?"":B.pickRet?"点一张备战区的卡换上场（点场上的卡取消）":B.noAtk?"先攻第一回合不能攻击，贴好能量就结束回合":f.st?`${f.st==="para"?"麻痹":"睡眠"}中，不能攻击和撤退`:!me.attached?"点一张自己的卡贴能量（亮着的都能贴）":"能量贴好了，出招或者结束回合";
  d.innerHTML=`<div class="dTop"><img src="art/${B.op.img}.webp"><div><small>对战中</small><b>${B.op.nm}</b></div><div class="dTurn ${B.turn}">${B.turn==="me"?"你的回合":B.turn==="op"?"对手回合":"抛硬币"}</div></div>
  <div class="dOp">${DU.side(B.op)}</div><div class="dLog${B.turn==="me"?" me":""}">${B.log}</div><div class="dMe">${DU.side(me)}
  <div class="dBub R${my?"":" wait"}">${mv}</div>
  <div class="dBub L${my?"":" wait"}"><p class="dHint">${hint||(B.turn==="op"?"对手正在思考……":"")}</p><button class="dSm end" id="dPass" ${my?"":"disabled"}>结束回合</button><button class="dSm" id="dRet" ${my&&!B.pickRet&&!me.retreated&&!f.st&&f.en>=f.I.retreat&&me.team.some((x,k)=>k!==me.a&&!x.ko)?"":"disabled"}>撤退<small>丢 ${f.I.retreat} 个能量</small></button></div></div>`;
  $$("#duel [data-mv]").forEach(b=>b.onclick=()=>DU.use("me",+b.dataset.mv));
  $("#dPass").onclick=()=>{if(!my)return;SFX.ui();B.pickRet=0;B.log="你结束了回合";DU.end()};
  $("#dRet").onclick=()=>{if(!my)return;SFX.ui();B.pickRet=1;DU.draw()};
  d.querySelectorAll('[data-side="me"]').forEach(x=>x.onclick=()=>{const k=+x.dataset.k;
   if(B.pickKO){if(me.team[k].ko||k===me.a)return;const nx=B.pickKO;B.pickKO=null;UI.coachOff();me.a=k;B.log=`你派出了 ${CARDS[me.team[k].id].n}`;SFX.slide();DU.draw();return DU.later(nx,500)}
   if(B.pickRet){B.pickRet=0;if(k===me.a||me.team[k].ko){DU.draw();return}DU.retreat("me",k);return}
   if(my)DU.attach("me",k)})}
};
