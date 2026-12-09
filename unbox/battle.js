/* ===================== 奶蛙卡牌铺：TCG · 卡牌对战（正统 TCG 核心规则精简版） =====================
   照着正统 TCG 来的：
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
const ARENA_D=[{k:"n",n:"普通",mul:1,rk:1.3,step:.2,d:"对手从 R、UR 卡开始",img:"e_v_m3",need:null},{k:"h",n:"困难",mul:2,rk:2.1,step:.26,d:"一开局就带着 SR",img:"e_v_m4",need:["n",5]},{k:"x",n:"地狱",mul:3,rk:2.9,step:.3,d:"满场 SR、SSR",img:"e_bx",need:["h",5]}];
const arenaUnlocked=D=>!D.need||(arenaS().fl[D.need[0]]||0)>=D.need[1];
const arenaS=()=>S.arena||(S.arena={best:0,fl:{n:0,h:0,x:0},runs:0});
function arenaFoe(fl){if(fl%5===0){const id=fl===5&&DU.run&&DU.run.boss?DU.run.boss:pick(byRar("SSR","tower"));return{n:"擂主·"+CARDS[id].n,img:CARDS[id].img,boss:id}}const c=pick(CUST);return{n:c.n,img:c.img}}
function arenaTeam(fl,D,foe){const rk=Math.min(4,D.rk+(fl-1)*D.step);const t=duelTeamAI(rk);if(foe.boss)t[0]={id:foe.boss,sh:0};return t}
const arenaScore=(fl,D)=>Math.round((100+fl*10)*D.mul);
const arenaCoins=(fl,D)=>Math.round((3+fl)*D.mul);
/* ===================== 擂台场地：每层一个，改变这一层的打法 ===================== */
const FIELDS=[{k:"fire",n:"烈火场地",d:"火属性招式伤害 +20",ty:"fire",add:20,c:"#E2552A"},{k:"rain",n:"大雨",d:"水属性 +20，火属性 -20",ty:"water",add:20,nerf:"fire",c:"#3B8AD8"},
 {k:"storm",n:"雷暴",d:"雷属性招式伤害 +20",ty:"thunder",add:20,c:"#E8B400"},{k:"meadow",n:"春日草原",d:"草属性 +20，每回合结束场上的卡回复 10",ty:"grass",add:20,heal:10,c:"#4EA83A"},
 {k:"spring",n:"能量泉",d:"贴能量时多贴 1 个",en:1,c:"#5AC8E0"},{k:"fog",n:"浓雾",d:"所有招式伤害 -10",all:-10,c:"#8A8A9A"},
 {k:"rage",n:"狂热擂台",d:"所有招式伤害 +20",all:20,c:"#D9452B"},{k:"weak",n:"弱点放大",d:"打中弱点伤害 ×3",weak:3,c:"#B56BFF"},{k:"night",n:"暗夜",d:"暗属性招式伤害 +20",ty:"dark",add:20,c:"#4F3F78"}];
function fieldDmg(F,ff,base,tt){let d=base,mul="";if(F&&d>0){if(F.ty&&ff.I.ty===F.ty)d+=F.add;if(F.nerf&&ff.I.ty===F.nerf)d=Math.max(0,d-20);if(F.all)d=Math.max(0,d+F.all)}
 if(tt.I.weak===ff.I.ty){d*=(F&&F.weak)||2;mul="weak"}else if(tt.I.resist===ff.I.ty){d=Math.max(0,d-30);mul="resist"}return{d,mul}}
/* 固定种子的随机数（每日挑战：所有人同一组对手） */
function seeded(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function withSeed(seed,fn){const r=Math.random;Math.random=seeded(seed);try{return fn()}finally{Math.random=r}}
const daySeed=()=>{const s=today();let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
const DU={
 /* 对战里的延时动作只对当前这一局有效：换了一局（或这局结束）就作废 */
 later(fn,ms){const B=DU.B;setTimeout(()=>{if(DU.B===B&&!(B&&B.over))fn()},ms)},
 lobby(){const A=arenaS();const old=document.getElementById("duel");if(old)old.remove();DU.B=null;const d=document.createElement("div");d.id="duel";d.className="lb";stage.appendChild(d);DU.el=d;
  let sel=DU.lastD&&arenaUnlocked(ARENA_D.find(x=>x.k===DU.lastD))?DU.lastD:"n";const boss=DU.nextBoss||(DU.nextBoss=pick(byRar("SSR","tower")));
  const draw=()=>{const D=ARENA_D.find(x=>x.k===sel);const top=Math.max(0,...Object.values(A.fl));
   const dy=dailyS(),dyDone=dy.date===today()&&dy.best;
   d.innerHTML=`<div class="lbTabs"><button id="alX">← 回店里</button>${CL.BOARDS&&CL.BOARDS[4]?`<button id="alRank">擂台榜</button>`:""}</div>
   <div class="lb2Hero"><i class="lb2Spot l"></i><i class="lb2Spot r"></i><div class="lb2Sign"><b>奶蛙擂台</b></div>
    <div class="lb2Boss"><img src="art/${CARDS[boss].img}.webp" alt=""></div>
    <div class="lb2Ring"><i></i><i></i><i></i><span class="p l"></span><span class="p r"></span></div>
    <div class="lb2Plate"><small>第 5 层擂主</small><b>${CARDS[boss].n}</b></div>
    <div class="lb2Steps">${[1,2,3,4].map(n=>`<b${n<=Math.min(4,A.fl[sel]||0)?' class="ok"':""}>${n}</b>`).join("")}<b class="k">主</b></div></div>
   <div class="lb2Stat"><div><b>${A.best}</b><small>最高分</small></div><div><b>${top}</b><small>最高层</small></div><div><b>${A.runs||0}</b><small>挑战次数</small></div></div>
   <div class="lb2Diff">${ARENA_D.map((x,k)=>{const ok=arenaUnlocked(x);return`<button class="lbSlip${x.k===sel?" on":""}${ok?"":" lock"}" data-d="${x.k}" ${ok?"":"disabled"}><img src="art/${x.img}.webp" alt=""><b>${x.n}</b><em>${ok?"积分 ×"+x.mul:`${ARENA_D.find(q=>q.k===x.need[0]).n}第 ${x.need[1]} 层解锁`}</em></button>`}).join("")}</div>
   <div class="lbMore"><button id="alPr" class="lb4 pr"><i class="tape"></i><img class="fg" src="art/n1.webp" alt=""><b>练习室</b><small>随便打，不掉卡</small></button><button id="alDy" class="lb4 dy${dyDone?" done":""}"><i class="tape"></i><img class="fg" src="art/m4.webp" alt=""><b>每日挑战</b><small>${dyDone?`今日最佳 ${dy.best} 分`:"今天的 5 位对手已就位"}</small><span class="dt">${new Date().getMonth()+1}/${new Date().getDate()}</span></button></div>
   <div class="lbDesk"><button id="alGo" class="lb3Tk"><span class="main"><small>奶蛙擂台 · 入场券</small><b>报名挑战</b><em>${D.n}难度 · 积分 ×${D.mul}</em></span><span class="stub"><small>No.</small><b>${String((A.runs||0)+1).padStart(4,"0")}</b><em>撕票入场</em></span></button><small>每过一层 +${arenaScore(1,D)} 分起 · 输一局结束 · 可以见好就收</small></div>`;
   $$("#duel .lbSlip").forEach(x=>x.onclick=()=>{if(x.disabled)return;SFX.ui();sel=x.dataset.d;draw()});
   $("#alX").onclick=()=>{SFX.ui();d.remove();AU.bgmMode&&AU.bgmMode("shop")};$("#alPr").onclick=()=>{SFX.ui();DU.practice()};$("#alDy").onclick=()=>{SFX.ui();DU.daily()};const rb=$("#alRank");if(rb)rb.onclick=()=>{UI.rkB=4;UI.sheet("rank")};
   $("#alGo").onclick=()=>{SFX.ui();DU.lastD=sel;const D2=ARENA_D.find(x=>x.k===sel);DU.run={D:D2,fl:1,score:0,coins:0,boss};DU.nextBoss=null;arenaS().runs++;DU.floor()}};draw()},
 /* VS 登场：你的卡 vs 对手，擂主层是红色 */
 vs(cu,mine,cb){const R_=DU.run,boss=R_.fl%5===0;const v=document.createElement("div");v.className="vsS"+(boss?" boss":"");
  v.innerHTML=`<div class="vsBand t"></div><div class="vsBand b"></div><div class="vsL">${cardOf(mine)}</div><div class="vsR"><img src="art/${cu.def.img}.webp"></div><div class="vsMid"><small>${R_.D.n} · ${boss?"擂 主 登 场":"挑 战 者"}</small><b>第 ${R_.fl} 层</b><i>VS</i><span>${cu.def.n}</span>${DU.ctx&&DU.ctx.field?`<em class="vsF" style="--fc:${DU.ctx.field.c}">场地 · ${DU.ctx.field.n}<small>${DU.ctx.field.d}</small></em>`:""}</div>`;
  stage.appendChild(v);SFX.door();if(boss){try{AU.tone(70,1.2,"sawtooth",.06,0,1.4)}catch(e){}}setTimeout(()=>{v.classList.add("out");setTimeout(()=>v.remove(),400);cb()},(boss?2100:1600)+(DU.ctx&&DU.ctx.field?500:0))},
 /* 下一层：换一个对手 */
 floor(){const R_=DU.run,sd=R_.daily?R_.daily.seed+R_.fl*7919:0;const foe=sd?withSeed(sd,()=>arenaFoe(R_.fl)):arenaFoe(R_.fl);const field=R_.fl<2&&!R_.daily?null:sd?withSeed(sd+3,()=>pick(FIELDS)):pick(FIELDS);DU.ctx={arena:1,foe,field};const cu={def:{n:foe.n,img:foe.img},o:{pay:arenaCoins(R_.fl,R_.D)}};
  if(DU.team)return DU.vs(cu,DU.team[0],()=>DU.start(DU.team,cu));DU.pick(cu,1)},
 /* ---------- 选卡 ---------- */
 pick(cu,arena,prac){if(!arena&&!prac){DU.ctx=null;DU.run=null;DU.team=null}const pool=prac&&DU.ctx&&DU.ctx.practice&&DU.ctx.practice.borrow?borrowPool():duelPool();if(pool.length<TEAM){toast(`库存里要有 ${TEAM} 种不同的卡才能对战`);return}const old=document.getElementById("duel");if(old)old.remove();DU.B=null;
  DU.cu=cu;DU.sel=pool.slice(0,TEAM).map(c=>c.u);S.decks=S.decks||[];DU.dk=S.deckLast||0;
  /* 保存的卡组：存的是卡的种类，换成库存里那张最好的 */
  const loadDeck=n=>{const ids=S.decks[n];if(!ids)return false;const u=ids.map(id=>pool.find(c=>c.id===id)).filter(Boolean).map(c=>c.u);if(!u.length)return false;DU.sel=u.slice(0,TEAM);return true};
  if(S.decks[DU.dk])loadDeck(DU.dk);const d=document.createElement("div");d.id="duel";d.className="dPick";stage.appendChild(d);DU.el=d;
  const line=prac?pick(["来练练手吧，输了也不掉卡","今天想试什么卡组？","陪你打，不客气！"]):arena?(cu.def.n.startsWith("擂主")?"我就是这一层的擂主。想往上走，先过我这关！":pick(["擂台上见真章！","这一层归我管，来吧！","听说你在往上爬？我来拦一拦"])):(cu.say||"老板，来一局！");
  const draw=()=>{const sel=DU.sel.map(u=>pool.find(c=>String(c.u)===String(u))).filter(Boolean);
   d.className="dPick2";
   d.innerHTML=`<div class="pkFoe"><img src="art/${cu.def.img}.webp"><div class="pkSay">${line}</div><div class="pkSlip"><small>${prac?`练习室 · ${DU.ctx.practice.n}${DU.ctx.practice.borrow?" · 借卡":""}`:arena?`${DU.run.D.n} · 第 ${DU.run.fl} 层${DU.ctx&&DU.ctx.field?" · "+DU.ctx.field.n:""}`:"对战邀请"}</small><b>${cu.def.n}</b><p>${prac?`练习不掉卡，赢了 <em>+${cu.o.pay}</em> 奶蛙币`:arena?`过了这层 <em>+${arenaScore(DU.run.fl,DU.run.D)}</em> 分`:`赢了奖励 <em>${cu.o.pay}</em> 奶蛙币`}<br>每人 ${TEAM} 张卡 · 先拿 ${PRIZES} 张奖赏卡赢</p></div></div>
   <div class="pkMat"><span class="pkLbl a">上场</span><span class="pkLbl b">备战区</span>
    <div class="pkSlot act">${sel[0]?`<div class="pkC" data-u="${sel[0].u}">${cardOf(sel[0])}</div>`:""}</div>
    <div class="pkBench">${[1,2,3].map(k=>`<div class="pkSlot">${sel[k]?`<div class="pkC" data-u="${sel[k].u}">${cardOf(sel[k])}</div>`:""}</div>`).join("")}</div></div>
   <div class="pkTray"><div class="pkDecks">${[0,1,2].map(n=>`<button data-dk="${n}" class="${DU.dk===n?"on":""}">卡组 ${n+1}<small>${S.decks[n]?"已保存":"空"}</small></button>`).join("")}<button id="pkSave" ${sel.length===TEAM?"":"disabled"}>存到卡组 ${DU.dk+1}</button></div><div class="pkRow">${pool.map(c=>{const k=DU.sel.findIndex(x=>String(x)===String(c.u));return`<div class="pkT${k>=0?" on":""}" data-u="${c.u}">${cardOf(c)}${k>=0?`<i>${k===0?"上场":"备战"}</i>`:""}</div>`}).join("")}</div></div>
   <div class="pkBtns"><button class="btn paper" id="dpX">先不打</button><button class="btn red" id="dpGo" ${sel.length===TEAM?"":"disabled"}>${sel.length===TEAM?"开打！":`还差 ${TEAM-sel.length} 张卡`}</button></div>`;
   const toggle=u=>{SFX.ui();const k=DU.sel.findIndex(x=>String(x)===u);if(k>=0)DU.sel.splice(k,1);else{if(DU.sel.length>=TEAM)return toast("桌上已经放满 4 张了，先拿回一张");DU.sel.push(pool.find(c=>String(c.u)===u).u)}draw()};
   $$("#duel .pkT").forEach(b2=>b2.onclick=()=>toggle(b2.dataset.u));$$("#duel .pkC").forEach(b2=>b2.onclick=()=>toggle(b2.dataset.u));
   $$("#duel [data-dk]").forEach(b2=>b2.onclick=()=>{SFX.ui();const n=+b2.dataset.dk;DU.dk=n;S.deckLast=n;if(S.decks[n]){loadDeck(n);toast(`换上了卡组 ${n+1}`)}draw()});
   $("#pkSave").onclick=()=>{if(sel.length<TEAM)return;if(prac&&DU.ctx.practice.borrow)return toast("借来的卡不能存成卡组");SFX.coin();S.decks[DU.dk]=sel.map(c=>c.id);S.deckLast=DU.dk;save();toast(`已保存为卡组 ${DU.dk+1}，下次直接点它就能换上`);draw()};
   $("#dpX").onclick=()=>{SFX.ui();d.remove();UI.coachOff();if(prac)return DU.practice();if(arena)DU.lobby();else AU.bgmMode&&AU.bgmMode("shop")};
   $("#dpGo").onclick=()=>{SFX.ui();UI.coachOff();if(arena){DU.team=sel;return DU.vs(cu,sel[0],()=>DU.start(sel,cu))}DU.start(sel,cu)}};
  draw();if(!S.tutDuel)UI.coach("#dpGo",`系统已经帮你挑好了最能打的 ${TEAM} 张卡。<br>直接点<b>「开战！」</b>就行`,{at:"above",pad:6,force:1})},
 /* ---------- 开局：抛硬币决定先攻 ---------- */
 start(sel,cu){cu=cu||DU.cu;DU.cu=cu;if(!DU.el||!document.body.contains(DU.el)){const d=document.createElement("div");d.id="duel";stage.appendChild(d);DU.el=d}const rk=sel.reduce((a,c)=>a+tierRank(c),0)/TEAM;const AR=DU.ctx&&DU.ctx.arena?DU.run:null;
  const B=DU.B={me:{team:sel.map(mkF),a:0,pz:0,nm:"你",side:"me"},op:{team:(AR?(AR.daily?withSeed(AR.daily.seed+AR.fl*31,()=>arenaTeam(AR.fl,AR.D,DU.ctx.foe)):arenaTeam(AR.fl,AR.D,DU.ctx.foe)):DU.ctx&&DU.ctx.practice?duelTeamAI(DU.ctx.practice.rk):duelTeamAI(Math.max(1,rk+((S.stats.duelW||0)<2?-.4:(S.stats.duelW||0)>=4?.45:.15)))).map(mkF),a:0,pz:0,nm:cu.def.n,img:cu.def.img,side:"op"},turn:"",over:0,busy:0,n:0,log:"",tut:!S.tutDuel,field:DU.ctx&&DU.ctx.field||null};
  if(AR&&AR.fl>12)B.op.team.forEach(f=>{f.max=f.hp=Math.round(f.hp*(1+(AR.fl-12)*.06)/10)*10});
  DU.el.className="dBoard";AU.bgmMode&&AU.bgmMode("duel");const meFirst=B.tut?true:Math.random()<.5;B.first=meFirst?"me":"op";
  B.log=`抛硬币……${meFirst?"正面，你先攻！":"反面，"+cu.def.n+" 先攻"}`;DU.draw();SFX.coinflip();DU.later(()=>DU.turn(B.first),1300)},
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
  if(B.noAtk)return UI.coach("#dPass","先攻的第一回合<b>不能攻击</b>（正统 TCG 规则）。<br>点<b>「结束回合」</b>",{at:"above",pad:4,force:1});
  const k=f.I.moves.findIndex(m=>f.en>=m.cost.length);if(k>=0)return UI.coach(`#dMv${k}`,"能量够了！招式左边的圆点就是要的能量数。<br>点招式攻击，<b>用完招式回合就结束</b>",{at:"above",pad:4,force:1});
  UI.coach("#dPass","能量还不够用招式，先<b>结束回合</b>，下回合再贴一个",{at:"above",pad:4,force:1})},
 /* ---------- 回合结束：异常状态结算（中毒、睡眠、麻痹） ---------- */
 end(){const B=DU.B;if(!B||B.over||B.busy||B.ending)return;B.ending=1;UI.coachOff();const cur=B[B.turn];let msgs=[],kos=[];
  for(const s of[B.me,B.op]){const f=DU.act(s);if(f.ko)continue;if(B.field&&B.field.heal&&f.hp<f.max){f.hp=Math.min(f.max,f.hp+B.field.heal);msgs.push(`${CARDS[f.id].n} 在草原上回复了 ${B.field.heal}`)}
   if(f.poison){f.hp=Math.max(0,f.hp-10);msgs.push(`${CARDS[f.id].n} 中毒扣了 10`);DU.pop(s.side,"-10","poison");if(f.hp<=0)kos.push(s)}
   if(f.st==="sleep"){if(DU.coin()){f.st="";msgs.push(`${CARDS[f.id].n} 醒了`)}else msgs.push(`${CARDS[f.id].n} 还在睡`)}
   if(f.st==="para"&&s===cur){f.st="";msgs.push(`${CARDS[f.id].n} 的麻痹解除了`)}}
  const nxt=B.turn==="me"?"op":"me";if(msgs.length){B.log=msgs.join("，");DU.draw()}
  const go=()=>{if(B.over)return;if(kos.length){const s=kos.shift();return DU.ko(s,go)}DU.turn(nxt)};DU.later(go,msgs.length?900:150)},
 /* ---------- 贴能量 ---------- */
 attach(side,k){const B=DU.B,s=B[side];if(B.over||B.busy||B.ending||B.turn!==side||s.attached)return;const f=s.team[k];if(!f||f.ko)return;f.en+=1+(B.field&&B.field.en||0);s.attached=1;
  B.log=`${side==="me"?"你":s.nm}给 ${CARDS[f.id].n} 贴了 1 个能量`;SFX.energy();DU.draw();const el=DU.el.querySelector(`[data-side="${side}"][data-k="${k}"]`);if(el)el.animate([{transform:"scale(1.12)",filter:"brightness(1.6)"},{transform:"none",filter:"none"}],{duration:420});
  if(side==="me"&&B.tut)DU.later(()=>DU.tutStep(),300)},
 /* ---------- 出招（出完回合结束） ---------- */
 use(side,i){const B=DU.B;if(B.busy||B.over||B.ending||B.turn!==side||B.noAtk)return;const s=B[side],o=DU.foe(s),f=DU.act(s),t=DU.act(o),m=f.I.moves[i];
  if(f.en<m.cost.length||f.st==="sleep"||f.st==="para")return;B.busy=1;UI.coachOff();const fx=fxOf(m);let dmg=dmgOf(m),notes=[];
  if(fx===4){let h=0;for(let k=0;k<2;k++)if(DU.coin())h++;dmg+=h*20;notes.push(`抛硬币 ${h} 次正面`)}
  if(fx===9&&t.hp<t.max){dmg+=30;notes.push("追击 +30")}
  const F=B.field;if(F&&dmgOf(m)>0&&((F.ty&&f.I.ty===F.ty)||(F.nerf&&f.I.ty===F.nerf)||F.all))notes.push(F.n);const fd=fieldDmg(F,f,dmg,t);dmg=fd.d;const mul=fd.mul;
  if(t.shield){dmg=Math.max(0,dmg-t.shield);notes.push("被护盾挡掉 20")}
  DU.lunge(side);DU.later(()=>{SFX.hit(dmg,mul==="weak");t.hp=Math.max(0,t.hp-dmg);DU.pop(o.side,dmg?"-"+dmg:"0",mul);
   if(fx===0){if(DU.coin()){t.st="para";notes.push("对手麻痹了")}else notes.push("抛硬币：反面")}
   if(fx===1){f.hp=Math.min(f.max,f.hp+20);notes.push("回复 20")}
   if(fx===2){const bn=o.team.find((x,k)=>k!==o.a&&!x.ko);if(bn){bn.hp=Math.max(0,bn.hp-10);notes.push("备战区也受到 10 点伤害")}}
   if(fx===3){f.shield=20;notes.push("下回合受到的伤害 -20")}
   if(fx===5){t.st="sleep";notes.push("对手睡着了")}
   if(fx===6){f.en++;notes.push("又贴上 1 个能量")}
   if(fx===7){f.hp=Math.max(0,f.hp-10);notes.push("自己也受到 10 点伤害")}
   if(fx===8){t.poison=1;notes.push("对手中毒了")}
   B.log=`${CARDS[f.id].n} 使用「${m.n}」，造成 ${dmg} 点伤害${mul==="weak"?(B.field&&B.field.weak?"，弱点 ×3！":"，打中弱点！"):mul==="resist"?"，被抗性挡掉 30":""}${notes.length?"（"+notes.join("，")+"）":""}`;
   DU.draw();
   DU.later(()=>{B.busy=0;const kos=[];if(t.hp<=0)kos.push(o);if(f.hp<=0)kos.push(s);
    o.team.forEach((x,k)=>{if(k!==o.a&&!x.ko&&x.hp<=0){x.ko=1;s.pz=Math.min(PRIZES,s.pz+prizeOf(x))}});
    const go=()=>{if(B.over)return;if(s.pz>=PRIZES)return DU.finish(s.side==="me");if(kos.length)return DU.ko(kos.shift(),go);DU.end()};go()},900)},260)},
 /* ---------- 撤退：丢掉撤退费用的能量，换人 ---------- */
 retreat(side,j){const B=DU.B;const s=B[side],f=DU.act(s);if(B.busy||B.over||B.turn!==side||s.retreated||f.en<f.I.retreat||f.st==="sleep"||f.st==="para"||j===s.a||s.team[j].ko)return;
  f.en-=f.I.retreat;f.st="";f.poison=0;s.a=j;s.retreated=1;B.log=`${side==="me"?"你":s.nm}丢掉 ${f.I.retreat} 个能量撤退，换上了 ${CARDS[s.team[j].id].n}`;SFX.slide();DU.draw()},
 /* ---------- 被击倒：对方拿奖赏卡，自己换人上场 ---------- */
 ko(s,next){const B=DU.B;if(B.over)return;const f=DU.act(s),o=DU.foe(s);f.ko=1;f.hp=0;const p=prizeOf(f);o.pz=Math.min(PRIZES,o.pz+p);
  B.log=`${CARDS[f.id].n} 被击倒了！${o.side==="me"?"你":o.nm}拿到 ${p} 张奖赏卡`;DU.draw();SFX.ko();
  const el=DU.el.querySelector(s.side==="me"?".dMe .dAct":".dOp .dAct");if(el)el.animate([{transform:"none",opacity:1},{transform:"rotate(-12deg) translateY(30px)",opacity:.15}],{duration:600,fill:"forwards"});
  DU.later(()=>{if(o.pz>=PRIZES)return DU.finish(o.side==="me");const left=s.team.map((x,k)=>({x,k})).filter(y=>!y.x.ko);if(!left.length)return DU.finish(o.side==="me");
   if(s.side==="op"){const b=left.sort((a,c)=>(c.x.en*40+c.x.hp)-(a.x.en*40+a.x.hp))[0];s.a=b.k;B.log=`${s.nm}派出了 ${CARDS[s.team[b.k].id].n}`;DU.draw();return DU.later(next,800)}
   B.pickKO=next;B.log="你的卡被击倒了，点一张备战区的卡上场";DU.draw();if(B.tut)UI.coach(".dMe .dBench","场上的卡被击倒了，对手拿走了奖赏卡。<br>点一张<b>备战区的卡</b>换上场",{at:"above",pad:4,force:1})},900)},
 /* ---------- 客人的思路：先贴能量，能打就打最痛的，快倒了就撤退 ---------- */
 ai(){const B=DU.B;if(B.over||B.turn!=="op")return;const s=B.op,o=B.me,f=DU.act(s),t=DU.act(o);
  const dmgVs=(ff,m,tt)=>fieldDmg(B.field,ff,dmgOf(m),tt).d;
  const best=(ff,en)=>ff.I.moves.filter(m=>m.cost.length<=en).reduce((a,m)=>Math.max(a,dmgVs(ff,m,t)),0);
  const minC=ff=>Math.min(...ff.I.moves.map(m=>m.cost.length)),maxC=ff=>Math.max(...ff.I.moves.map(m=>m.cost.length));
  const bench=s.team.map((x,k)=>({x,k})).filter(y=>y.k!==s.a&&!y.x.ko);
  const threat=x=>o.team.some((y,k)=>!y.ko&&(x.I.weak===y.I.ty))?1:0;   // 被你的卡克制
  /* 1. 贴能量：场上的卡还差能量就贴场上；场上已经满了，就提前给备战区里最有用的卡贴 */
  if(!s.attached){let k=s.a;
   if(f.en>=maxC(f)||(f.I.weak===t.I.ty&&bench.length)){const cand=bench.slice().sort((a,c)=>{const sa=best(a.x,a.x.en+1)*(a.x.I.weak===t.I.ty?.4:1)+(a.x.en<minC(a.x)?20:0)+a.x.hp*.1,sc=best(c.x,c.x.en+1)*(c.x.I.weak===t.I.ty?.4:1)+(c.x.en<minC(c.x)?20:0)+c.x.hp*.1;return sc-sa})[0];if(cand&&(f.en>=maxC(f)||cand.x.I.weak!==t.I.ty))k=cand.k}
   DU.attach("op",k);return DU.later(()=>DU.ai(),800)}
  /* 2. 换人：场上的卡被你克制（或快倒了），备战区有不怕你、能量够出招的卡，就撤退换它上 */
  if(!s.retreated&&!f.st&&f.en>=f.I.retreat&&bench.length){const weakNow=f.I.weak===t.I.ty,low=f.hp<=f.max*.3;
   const sw=bench.filter(y=>y.x.I.weak!==t.I.ty&&y.x.en>=minC(y.x)&&y.x.hp>f.hp).sort((a,c)=>best(c.x,c.x.en)-best(a.x,a.x.en))[0];
   const kill=f.I.moves.some(m=>m.cost.length<=f.en&&!B.noAtk&&dmgVs(f,m,t)>=t.hp);
   if(sw&&!kill&&(weakNow||low)&&Math.random()<.8){DU.retreat("op",sw.k);return DU.later(()=>DU.ai(),900)}}
  /* 3. 出招：能击倒就用能击倒的里面最省能量的；否则打最痛的 */
  const ok=B.noAtk||f.st?[]:f.I.moves.map((m,i)=>({m,i,d:dmgVs(f,m,t)})).filter(x=>x.m.cost.length<=f.en);
  const ko=ok.filter(x=>x.d>=t.hp).sort((a,c)=>a.m.cost.length-c.m.cost.length)[0];
  const pickM=ko||ok.sort((a,c)=>c.d-a.d)[0];
  if(pickM)return DU.use("op",pickM.i);
  B.log=B.noAtk?`${s.nm} 先攻第一回合，不能攻击`:f.st?`${s.nm} 的卡动不了`:`${s.nm} 在蓄力`;DU.draw();DU.later(()=>DU.end(),900)},
 /* ---------- 结束 ---------- */
 finish(win){const B=DU.B;if(B.over)return;if(DU.ctx&&DU.ctx.practice)return DU.pracEnd(win);if(DU.ctx&&DU.ctx.arena)return DU.run&&DU.run.daily?DU.dailyEnd(win):DU.arenaEnd(win);B.over=1;UI.coachOff();const cu=DU.cu,r=cu.o.pay;S.stats.duelW=(S.stats.duelW||0)+(win?1:0);S.stats.duelL=(S.stats.duelL||0)+(win?0:1);
  if(win){S.coins+=r;L.earned+=r;S.stats.earned+=r;goal("earn",r);if(!cu.hitN){cu.hitN=1;L.hits++}}save();
  const d=DU.el;const box=document.createElement("div");box.className="dEnd "+(win?"win":"lose");
  box.innerHTML=`<b>${win?"胜利！":"输了…"}</b><p>${win?`拿满 ${PRIZES} 张奖赏卡，赢下了和 ${cu.def.n} 的对战<br>奖励 <em>${r}</em> 奶蛙币，粉丝 +6`:`${cu.def.n} 赢了这一局<br>粉丝 +1，下次再来！`}</p><button class="btn red" id="dEndOk">回到店里</button>`;d.appendChild(box);
  if(win){UI.confetti(80);SFX.levelup();try{AU.clip("laugh",.9,1,.1)}catch(e){}}else SFX.miss&&SFX.miss();
  $("#dEndOk").onclick=()=>{SFX.ui();d.remove();DU.B=null;AU.bgmMode&&AU.bgmMode("shop");S.tutDuel=1;save();addFans(win?6:1);UI.top();say(cu,win?pick(["你好强！我回去再练练","输得心服口服，下次再来！","这卡组太厉害了"]):pick(["哈哈，我赢啦！","下次再来挑战你～","你的卡还要再练练哦"]));cu.happy=win?0:1;UI.cam(win?"wow":"sad",win?"赢了！":"呜…");dmBurst(win?"SSR":"miss",3);setTimeout(()=>leave(cu),1600)}},
 /* ---------- 擂台：每层结算 ---------- */
 arenaEnd(win){const B=DU.B;B.over=1;UI.coachOff();S.tutDuel=1;const R_=DU.run,D=R_.D,A=arenaS();let gain=0,c=0,bossW=0;const from=R_.score;
  if(win){gain=arenaScore(R_.fl,D);c=arenaCoins(R_.fl,D);R_.score+=gain;R_.coins+=c;S.coins+=c;S.stats.earned+=c;goal("earn",c);A.fl[D.k]=Math.max(A.fl[D.k]||0,R_.fl);if(R_.fl%5===0){bossW=1;S.tickets++}}
  const d=DU.el,box=document.createElement("div");box.className="dEnd ar "+(win?"win":"lose");
  const ladder=()=>{const a=Math.floor((R_.fl-1)/5)*5+1;return`<div class="arLad">${[0,1,2,3,4].map(k=>{const n=a+k;return`<div class="${n<R_.fl||(n===R_.fl&&win)?"done":n===R_.fl?"lost":""}${n%5===0?" boss":""}"><b>${n%5===0?"擂主":n}</b></div>`}).join("<i></i>")}</div>`};
  const unlock=win&&R_.fl===5&&(D.k==="n"||D.k==="h")?ARENA_D.find(x=>x.need&&x.need[0]===D.k):null;
  box.innerHTML=win?`<small class="dEndT">${D.n} · 第 ${R_.fl} 层</small><b>${bossW?"击败擂主！":"通过！"}</b>${ladder()}<div class="arSc"><span>本轮累计</span><strong id="arNum">${from}</strong><em>+${gain}</em></div><p>奶蛙币 +${c}${bossW?"　<b>擂主奖励：免费补充包 +1</b>":""}${unlock?`<br><b>解锁了「${unlock.n}」难度！</b>`:""}</p><button class="btn red" id="arNext">挑战第 ${R_.fl+1} 层${(R_.fl+1)%5===0?" · 擂主":""}</button><button class="dEndSub" id="arStop">见好就收，带走 ${R_.score} 分</button>`
   :`<small class="dEndT">${D.n} · 第 ${R_.fl} 层</small><b>挑战结束</b>${ladder()}<div class="arSc"><span>本轮总分</span><strong>${R_.score}</strong>${R_.score>A.best?'<em class="rec">新纪录！</em>':""}</div><p>这轮爬到了第 ${R_.fl-1} 层</p><button class="btn red" id="arOk">回到擂台</button>`;
  d.appendChild(box);save();UI.top();
  if(win){const n=$("#arNum");const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/700);n.textContent=Math.round(from+gain*k);if(k<1)requestAnimationFrame(f)})(t0);UI.confetti(bossW?100:60);SFX.levelup();if(bossW)try{AU.clip("laugh",.9,1,.1)}catch(e){}}else SFX.miss&&SFX.miss();
  const rec=!win&&R_.score>A.best;const bank=()=>{if(R_.score>A.best)A.best=R_.score;S.stats.arenaBest=A.best;save();CL.lbAll&&CL.lbAll()};
  if(!win)bank();if(rec){UI.confetti(90);try{AU.clip("laugh",.9,1,.1)}catch(e){}}
  const nx=$("#arNext");if(nx)nx.onclick=()=>{SFX.ui();R_.fl++;box.remove();DU.floor()};
  const st=$("#arStop");if(st)st.onclick=()=>{SFX.ui();const sc=R_.score,isRec=sc>A.best;bank();box.innerHTML=`<small class="dEndT">${D.n}</small><b>见好就收</b>${ladder()}<div class="arSc"><span>本轮总分</span><strong>${sc}</strong>${isRec?'<em class="rec">新纪录！</em>':""}</div><p>这轮爬到了第 ${R_.fl} 层</p><button class="btn red" id="arOk">回到擂台</button>`;$("#arOk").onclick=()=>{SFX.ui();DU.team=null;DU.lobby()}};
  const ok=$("#arOk");if(ok)ok.onclick=()=>{SFX.ui();DU.team=null;DU.lobby()}},
 /* ---------- 画面 ---------- */
 lunge(side){const el=DU.el.querySelector(side==="me"?".dMe .dAct":".dOp .dAct");if(el)el.animate([{transform:"none"},{transform:`translateY(${side==="me"?-70:70}px) scale(1.06)`},{transform:"none"}],{duration:420,easing:"cubic-bezier(.3,0,.3,1)"})},
 pop(side,txt,kind){const host=DU.el.querySelector(side==="me"?".dMe":".dOp");if(!host)return;const p=document.createElement("div");p.className="dPop "+(kind||"");p.innerHTML=txt+(kind==="weak"?"<small>弱点 ×2</small>":kind==="resist"?"<small>抗性 -30</small>":"");host.appendChild(p);setTimeout(()=>p.remove(),1200);
  const a=host.querySelector(".dAct");if(a&&txt!=="0")a.animate([{transform:"translateX(0)",filter:"brightness(2)"},{transform:"translateX(-10px)"},{transform:"translateX(10px)"},{transform:"none",filter:"none"}],{duration:380});if(kind==="weak")stage.animate([{transform:stage.style.transform+" translateY(-6px)"},{transform:stage.style.transform}],{duration:260})},
 ens(f){return`<span class="dEns">${Array.from({length:f.en},()=>`<i style="background:${TYPES[f.I.ty].c1}"></i>`).join("")}</span>`},
 prizes(s){return`<div class="dPz">${[...Array(PRIZES)].map((_,k)=>`<i class="${k<s.pz?"got":""}"></i>`).join("")}<small>奖赏卡 ${s.pz}/${PRIZES}</small></div>`},
 side(s){const B=DU.B,f=DU.act(s),hpP=Math.max(0,f.hp/f.max*100),me=s.side==="me";
  const canAt=me&&B.turn==="me"&&!B.busy&&!B.over&&!s.attached&&!B.pickKO&&!B.pickRet;
  const bench=s.team.map((x,k)=>({x,k})).filter(y=>y.k!==s.a).map(y=>`<div class="dB${y.x.ko?" ko":""}${canAt&&!y.x.ko?" can":""}${(B.pickKO||B.pickRet)&&me&&!y.x.ko?" pickme":""}" data-side="${s.side}" data-k="${y.k}">${miniCard(y.x.c)}<u><i style="width:${y.x.hp/y.x.max*100}%"></i></u>${DU.ens(y.x)}</div>`).join("");
  return`<div class="dBench">${bench}</div><div class="dAct${canAt&&!f.ko?" can":""}" data-side="${s.side}" data-k="${s.a}">${cardOf(f.c)}${f.max-f.hp>0&&!f.ko?`<span class="dDmg">${f.max-f.hp}</span>`:""}${f.st?`<span class="dSt">${f.st==="para"?"麻痹":"睡眠"}</span>`:""}${f.poison?`<span class="dSt p">中毒</span>`:""}${f.shield?`<span class="dSt s">护盾 -20</span>`:""}</div>
   <div class="dHp"><b>${CARDS[f.id].n}</b><u><i class="${hpP<30?"low":""}" style="width:${hpP}%"></i></u><span>HP ${f.hp} / ${f.max}</span>${DU.ens(f)}</div>${DU.prizes(s)}`},
 draw(){const B=DU.B,d=DU.el;if(!B||!d||B.over)return;if(B.field)d.dataset.field=B.field.k;else delete d.dataset.field;const me=B.me,f=DU.act(me),my=B.turn==="me"&&!B.busy&&!B.over&&!B.pickKO&&!B.ending;
  const t=DU.act(B.op);const mv=f.I.moves.map((m,i)=>{const ok=my&&!B.noAtk&&!f.st&&f.en>=m.cost.length;const w=t.I.weak===f.I.ty?"弱点！":t.I.resist===f.I.ty?"有抗性":"";
   return`<button class="dMv${ok?"":" off"}" id="dMv${i}" data-mv="${i}" style="--mc:${TYPES[f.I.ty].c1}" ${ok?"":"disabled"}><span class="c">${m.cost.map((_,k)=>`<i class="${k<f.en?"on":""}" style="--tc:${TYPES[f.I.ty].c1}"></i>`).join("")}</span><b>${m.n}${w?`<em class="${w==="弱点！"?"w":""}">${w}</em>`:""}</b><strong>${m.dmg}</strong>${m.fx?`<small>${m.fx}</small>`:""}</button>`}).join("");
  const hint=B.pickKO?"点一张备战区的卡上场":!my?"":B.pickRet?"点一张备战区的卡换上场（点场上的卡取消）":B.noAtk?"先攻第一回合不能攻击，贴好能量就结束回合":f.st?`${f.st==="para"?"麻痹":"睡眠"}中，不能攻击和撤退`:!me.attached?"点一张自己的卡贴能量（亮着的都能贴）":"能量贴好了，出招或者结束回合";
  const AR=DU.ctx&&DU.ctx.arena&&DU.run;
  d.innerHTML=`<div class="dTop${AR&&AR.fl%5===0?" boss":""}"><img src="art/${B.op.img}.webp"><div><small>${AR?`擂台 · ${AR.D.n} · 第 ${AR.fl} 层${AR.fl%5===0?" · 擂主":""}`:"对战中"}</small><b>${B.op.nm}</b></div>${AR?`<div class="dRun"><small>本轮</small><b>${AR.score}</b></div>`:""}<div class="dTurn ${B.turn}">${B.turn==="me"?"你的回合":B.turn==="op"?"对手回合":"抛硬币"}</div></div>
  ${B.field?`<div class="dField" style="--fc:${B.field.c}"><b>${B.field.n}</b><small>${B.field.d}</small></div>`:""}<div class="dOp">${DU.side(B.op)}</div><div class="dLog${B.turn==="me"?" me":""}">${B.log}</div><div class="dMe">${DU.side(me)}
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
