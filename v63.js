/* ===================== 奶蛙之塔 6.3 =====================
   1. 专属牌重新分类：没有家族的专属牌一张张看过——
      · 离不开角色机制的（内伤、魔力、流血/吸血、梦魇、蛊、暴击、闪避回报）→ 补上角色家族，能进奶蛙池、能三连
      · 谁拿都能用的 → 移进通用牌池，所有角色都能在常规流程里拿到
   2. 奇招：升到 9 级固定给一次奇招三选一；决战前一张奇招都没拿到的话，再保底一次。奇招牌显示为「传说」
   3. 图鉴：新增「初始与诅咒」「小怪」两页
   4. 奥术乱流：每一下也吃一半魔力
   5. 蛊师：取消蛊的层数上限；回合结束蛊发作后每种蛊自己再长 1 层；噬心、万蛊噬心更快更狠；中蛊的敌人死了会把蛊传染给其他敌人 */
try{VER="6.3"}catch(e){}

/* ---------- 1. 专属牌重新分类 ---------- */
// 移进通用牌池，并配上通用家族（14 张，挑最通用的）
const C63_MOVE={k6_cicada:"cat",k_afterimage:"cat",v_wingcover:"cat",v_nightfog:"cat",k_ironshirt:"horse",k_stance:"horse",k6_after:"horse",m_stoneskin:"horse",k_kick:"chick",v62_frenzy:"chick",m_bubble:"frog",n_holdbreath:"frog",n_pillow:"frog",n_yawn:"egg"};
const C63_FAM={m_mend:"magic",m_rune:"magic",m_resonance:"magic",m_ward:"magic",m_focus:"magic",m_circle:"magic",m_starcat:"magic",m_overload:"magic",
 v_fang:"blood",v_feast:"blood",v_night:"blood",v_wing:"blood",v_moon:"blood",v_rebel:"blood",v_ring:"blood",v_whisper:"blood",v_moonshade:"blood",v_toxicblood:"blood",
 k_inchpunch:"kungfu",k_dragontail:"kungfu",k_softhard:"kungfu",k_huajin:"kungfu",k_borrow:"kungfu",k_redirect:"kungfu",k_qi:"kungfu",k_neigong:"kungfu",k6_quake:"kungfu",k6_ox:"kungfu",
 n6_aim:"frog",n6_keeneye:"frog",g62_double:"gu",g62_burst:"gu",g62_mother:"gu",
 // 留作专属、补上角色家族
 k_lightfoot:"kungfu",k6_lingbo:"kungfu",k6_stick:"kungfu",k_finisher:"kungfu",k_flurry:"kungfu",k_shoryu:"kungfu",m_notes:"magic",m_regen:"magic",
 n_bellydrum:"frog",n_hotbelly:"frog",n_onecut:"frog",n_round:"frog",v_pact:"blood",v_dodge:"blood"};
try{
 for(const k in C63_MOVE){const D=CARDS[k];if(!D)continue;D.wasHero=D.hero;delete D.hero;D.fam=C63_MOVE[k];if(!POOL_HERO.includes(k))POOL_HERO.push(k)}
 for(const k in C63_FAM){if(CARDS[k])CARDS[k].fam=C63_FAM[k]}
 if(CARDS.k_redirect)CARDS.k_redirect.n="借力反打";   // 和能力牌「借力打力」同名，改个名
}catch(e){console.warn(e)}

/* ---------- 2. 奇招：显示为传说 + 保底 ---------- */
try{RARN.Q="传说";if(typeof RSTAR!=="undefined")RSTAR.Q=RSTAR.L||5}catch(e){}
(function(){const st=document.createElement("style");st.textContent=`.card.r-Q{--fc:#ffcd4a;--fc2:#ff9a1f}.card.r-Q .cf{background:linear-gradient(115deg,#ffe58a,#ffb02e 30%,#ff7a4a 50%,#ffd23f 70%,#ffb02e);background-size:240% 100%;animation:leg 3s linear infinite}
.qzPick{position:absolute;inset:0;z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;background:rgba(8,4,14,.86)}
.qzPick h2{font-size:54px;color:#ffd23f;text-shadow:0 4px 0 #7a4a00}.qzPick p{font-size:24px;color:#fff;opacity:.85}
.qzRow{display:flex;gap:26px;align-items:flex-start}.qzOpt{display:flex;flex-direction:column;align-items:center;gap:10px;background:none;border:0;cursor:pointer;color:#fff;font:inherit;max-width:260px}
.qzOpt .rl{transform:scale(1.6);margin:30px}.qzOpt span{font-size:22px;line-height:1.4}.qzOpt:hover{transform:translateY(-6px)}
.mobC .mobT{font-size:13px;color:#ffcd4a}.mobInt{font-size:18px;line-height:1.6;text-align:left}`;document.head.appendChild(st)})();
const isQ=k=>CARDS[k]&&CARDS[k].r==="Q";
{const _ac=addCard;addCard=function(c){try{if(c&&isQ(c.id)&&S)S.qzGot=1}catch(e){}return _ac.apply(this,arguments)}}
{const _gr=gainRelic;gainRelic=function(id){try{if(id&&RELICS[id]&&RELICS[id].r==="Q"&&S)S.qzGot=1}catch(e){}return _gr.apply(this,arguments)}}
function qzOptions(){const h=S.hero;const cs=Object.keys(CARDS).filter(k=>isQ(k)&&CARDS[k].hero===h).map(k=>({t:"card",k}));
 const rs=Object.keys(RELICS).filter(k=>RELICS[k].r==="Q"&&RELICS[k].hero===h&&!S.relics.includes(k)).map(k=>({t:"relic",k}));return shuffle([...cs,...rs]).slice(0,3)}
function qzPick(title,sub){return new Promise(res=>{const opts=qzOptions();if(!opts.length)return res();sfx("relic");
 const d=document.createElement("div");d.className="qzPick";d.innerHTML=`<h2>${title}</h2><p>${sub}</p><div class="qzRow">${opts.map((o,i)=>o.t==="card"?`<button class="qzOpt" data-i="${i}">${cardHTML(mk(o.k,0),"mid")}</button>`:`<button class="qzOpt" data-i="${i}">${relicHTML(o.k)}<b>${RELICS[o.k].n}</b><span>${RELICS[o.k].d}</span></button>`).join("")}</div>`;
 d.onclick=e=>{const b=e.target.closest(".qzOpt");if(!b)return;const o=opts[+b.dataset.i];if(o.t==="card"){addCard(mk(o.k,0));toast(`获得奇招 <b>${CARDS[o.k].n}</b>`)}else gainRelic(o.k);S.qzGot=1;saveRun();d.remove();res()};$("#stage").appendChild(d)})}
// 9 级保底
{const _lu=levelUp;levelUp=async function(t){const r=await _lu.apply(this,arguments);try{if(S&&S.lv>=9&&!S.qz11){S.qz11=1;await qzPick("9 级奖励：奇招","升到 9 级，挑一个奇招带走")}}catch(e){console.warn(e)}return r}}
// 决战前保底
{const _sc=startCombat;startCombat=function(kind){try{if(S&&(kind==="F"||kind==="C")&&!S.qzGot&&!S.qz11&&!S.qzFinal&&!S.noSave){S.qzFinal=1;qzPick("决战前：奇招保底","这一局还没拿到奇招，挑一个再上").then(()=>_sc.call(this,kind));return}}catch(e){console.warn(e)}return _sc.apply(this,arguments)}}

/* ---------- 3. 图鉴：初始与诅咒、小怪 ---------- */
{const _me=mkEnemy;mkEnemy=function(id){try{M.mob=M.mob||{};if(!M.mob[id]&&!PREV){M.mob[id]=1;saveMeta()}}catch(e){}return _me.apply(this,arguments)}}
function mobIntents(id){const E=ENEMY[id];const out=[];try{const fake={hp:1,max:1,str:0,block:0,id,seed:0,turn:0};for(let t=0;t<6;t++){const m=E.ai(fake,t,B||{});if(!m)continue;const s=m.k==="atk"?`攻击 ${m.v}${m.x?" ×"+m.x:""}`:m.k==="def"?`护盾 ${m.v}`:m.k==="atkdef"?`攻击 ${m.v} + 护盾 ${m.b||m.v}`:m.k==="buff"?`强化（${(STAT[m.s]||{}).n||m.s} +${m.v}）`:m.k==="debuff"?`给你上${(STAT[m.s]||{}).n||m.s} ${m.v}`:m.k==="heal"?`回血 ${m.v}`:m.k==="summon"?"召唤帮手":m.k==="charge"?"蓄力":"特殊行动";if(!out.includes(s))out.push(s)}}catch(e){}return out}
function mobCodex(back){const ids=Object.keys(ENEMY).filter(k=>!ENEMY[k].boss&&!ENEMY[k].hide);const rec=M.mob||{};const got=ids.filter(k=>rec[k]).length;
 ov(`<div class="bcx"><div class="mgHead"><span class="ribbon b">小怪图鉴</span><small>见过 ${got} / ${ids.length}　在塔里遇到过才会显示</small></div><div class="bcxRow"><div class="bcxGrid">${ids.map(id=>{const k=rec[id];return`<button class="bcxC mobC ${k?"":"lock"}" data-id="${id}"><img src="${IMG(ENEMY[id].img)}"><span>${k?ENEMY[id].n:"？？？"}</span>${ENEMY[id].elite?'<small class="mobT">精英</small>':""}</button>`}).join("")}</div><div class="bcxD" id="bcxD"><p class="bcxHint">点左边的小怪看看</p></div></div><div class="ovFoot"><button class="btn" id="bcxX">返回图鉴</button></div></div>`);
 $$(".bcxC").forEach(b=>b.onclick=()=>{$$(".bcxC").forEach(x=>x.classList.remove("on"));b.classList.add("on");const id=b.dataset.id,E=ENEMY[id],k=rec[id];sfx("click");
  $("#bcxD").innerHTML=k?`<img src="${IMG(E.img)}"><h3>${E.n}${E.elite?"（精英）":""}</h3><div class="bt"><b>生命</b>${E.hp[0]}～${E.hp[1]}（越往上越厚）</div><div class="mobInt"><h4>会做什么</h4>${mobIntents(id).map(x=>`<p>· ${x}</p>`).join("")||"<p>行动不固定</p>"}</div>`:`<img class="sil" src="${IMG(E.img)}"><h3>？？？</h3><p class="bcxHint">还没有遇到过它。</p>`});
 $("#bcxX").onclick=()=>back()}
try{
 const src=codex.toString();
 let s2=src.replace(`pal:["伙伴卡",POOL_PAL],`,`pal:["伙伴卡",POOL_PAL],st:["初始与诅咒",Object.keys(CARDS).filter(k=>(CARDS[k].r==="S"||CARDS[k].type==="cur"||CARDS[k].r==="K")&&!CARDS[k].tok)],mob:["小怪",[]],`)
  .replace(`if(tab==="boss")return bossCodex();`,`if(tab==="boss")return bossCodex();if(tab==="mob")return mobCodex(()=>{tab="fam";d()});`);
 if(s2!==src)codex=(0,eval)("("+s2+")");else console.warn("codex patch miss");
}catch(e){console.warn(e)}

/* ---------- 4. 奥术乱流 ---------- */
try{const D=CARDS.m_arcane;if(D){D.d=u=>`随机打敌人 2 + 魔力 次（最多 ${U(u,7,9)} 次），每次 3 + 魔力一半 法术伤害`;
 D.fx=(B,u)=>{const m=B.p.mana||0;const n=Math.min(U(u,7,9),2+m);const v=3+Math.floor(m/2);for(let i=0;i<n;i++){const al=B.alive();if(!al.length)break;B.spell(pick(al),v,1,1)}}}}catch(e){console.warn(e)}

/* ---------- 5. 蛊师 ---------- */
try{
 // 蛊变：不封顶，1 费
 const G2=CARDS.g62_double;if(G2){G2.cost=1;G2.cu=0;G2.d=u=>`一个敌人身上每种蛊的层数翻倍（不封顶）。消耗`}
 // 万蛊噬心：每层 3（升级 4），不再消耗
 const G3=CARDS.g62_burst;if(G3){G3.exh=0;G3.d=u=>`引爆一个敌人身上所有的蛊：每 1 层造成 ${u?4:3} 伤害，然后这些蛊全部清掉`;
  G3.fx=(B,u,t)=>{const x=guT(B,t);if(!x)return;const all=guAll(x);GU_KEYS.forEach(k=>{x[k]=0});x.poisonT=0;B.hit(x,all*(u?4:3),1,1)}}
 // 噬心：1 费，每层 3（升级 4），每种蛊再 +5
 const G1=CARDS.gu_devour;if(G1){G1.cost=1;G1.d=u=>`吃掉一个敌人身上所有的蛊，每 1 层造成 ${u?4:3} 伤害，每种不同的蛊再加 5`;
  G1.fx=(B,u,t)=>{const x=guT(B,t);if(!x)return;const n=guKinds(x),all=guAll(x);GU_KEYS.forEach(k=>{x[k]=0});x.poisonT=0;B.hit(x,all*(u?4:3)+5*n,1,1)}}
 HEROES.forEach(h=>{if(h.id==="gushi")h.d="不出拳，靠下蛊。蛊没有上限，每回合还会自己长。敌人身上蛊的种类越多，每回合扣的血越多。「噬心」吃掉全部蛊，打一大下；中蛊的敌人死了会传染给同伴。"});
}catch(e){console.warn(e)}
// 养蛊：回合结束发作以后，每种蛊自己长 1 层
{const _et=endTurn;endTurn=function(){const was=B&&B.myTurn&&!B.over;const r=_et.apply(this,arguments);try{if(was&&B&&!B.myTurn&&isGu()&&!PREV){B.alive().forEach(e=>{GU_KEYS.forEach(k=>{if((e[k]||0)>0)e[k]++})});renderBattle()}}catch(e){}return r}}
// 传染：中蛊的敌人死了，身上每种蛊的一半传给其他活着的敌人
{const _de=dealEnemy;dealEnemy=function(t,d){const alive=t&&t.hp>0;const r=_de.apply(this,arguments);try{if(alive&&t.hp<=0&&isGu()&&!PREV&&B){const o=B.alive().filter(x=>x!==t);if(o.length&&guKinds(t)>0){GU_KEYS.forEach(k=>{const v=Math.floor((t[k]||0)/2);if(v>0)o.forEach(x=>{x[k]=(x[k]||0)+v})});fxSay(o[0],"蛊传染了！");setTimeout(()=>{try{renderBattle()}catch(e){}},50)}}}catch(e){}return r}}
// 发作伤害 3 → 4：在原来的结算上，每种蛊再补 1
{const _et2=endTurn;endTurn=function(){const was=B&&B.myTurn&&!B.over;const pre=was&&isGu()&&!PREV?B.enemies.map(e=>[e,e.hp>0?guKinds(e):0]):null;const r=_et2.apply(this,arguments);try{if(pre&&B)pre.forEach(([e,n])=>{if(n>0&&e.hp>0)dealEnemy(e,n)})}catch(e){}return r}}

/* ---------- 信箱 ---------- */
try{TMAILS.unshift({id:"m63",t:"6.3 · 牌池整理、奇招保底、蛊师加强",date:"12月2日",body:[
 "<b>专属牌重新分类</b>：没有家族的专属牌我们一张张看了一遍——和角色玩法绑得紧的都补上了角色家族，现在能进奶蛙池、能三连；最通用的 14 张（蝉蜕步、残影步、铁布衫、马步、狂血、夜雾、蝠翼遮蔽、泡泡结界……）移进了通用牌池并配上了奶猫、奶马、奶鸡、奶蛙、奶蛋家族，所有角色都能拿到。",
 "<b>法师</b>：法术牌本来就算「魔法」家族；冥想、魔力过载、星光小猫、魔法笔记这些不是法术的牌，现在也补上了魔法家族。",
 "<b>奇招保底</b>：升到 9 级，固定给一次奇招三选一；决战前要是一张奇招都没拿到，再保底给一次。奇招牌显示为「传说」，掉率不变。",
 "<b>图鉴</b>：新增「初始与诅咒」和「小怪」两页，小怪遇到过才会显示，能看到它会做什么。",
 "<b>奥术乱流</b>：每一下也吃一半魔力，魔力 5 时一共 35 伤害。",
 "<b>蛊师</b>：蛊不再有层数上限；回合结束蛊发作后，每种蛊自己再长 1 层，发作伤害也更高；噬心降到 1 费、每层伤害更高；万蛊噬心不再消耗；蛊变 1 费且不封顶；蛊母觉醒改成每个敌人的每种蛊只能被它翻倍一次（鼓励换着下不同的蛊）；中蛊的敌人死了，会把一半的蛊传染给它的同伴。",
 "「借力打力」技能牌和能力牌同名，技能牌改叫「借力反打」。"]})}catch(e){}

/* ===================== 6.3.1 · 信：第四部《数字门 · 奶蛙军团》已发布（附 记忆碎片 ×10） ===================== */
try{VER="6.3.1"}catch(e){}
try{TMAILS.unshift({id:"m631gates",t:"奶蛙工作室的第四部作品《数字门 · 奶蛙军团》已发布！",date:"12月2日",body:[
 "爬塔的各位，好久不见！奶蛙工作室的第四部作品<b>《数字门 · 奶蛙军团》</b>已经发布啦！",
 "你是不是也被那种「穿过数字门、队伍越滚越大」的广告骗过？点进去发现根本不是那么回事。这次我们自己把它做出来了——真的能玩的那种。",
 "选门、带着奶蛙军团一路壮大、撞飞小怪和首领，一千只奶蛙还会合体成一只超大的奶蛙。",
 "纯粹的 28 个关卡，每关的地形和天气都不一样；通过第二关后开放无尽模式，可以冲排行榜。",
 "在 B站 搜「数字门 奶蛙军团」就能玩到。",
 "——奶蛙工作室 · 龙井茉莉 & 乔乔",
 `<span class="gGiftW"></span>`]})}catch(e){}
{const GN=10;const paint=()=>{const w=document.querySelector(".gGiftW");if(!w||w.dataset.ok)return;w.dataset.ok=1;const got=!!M.gGift;
  w.innerHTML=`<button class="btn" id="gGift" ${got?"disabled":""}>${got?"已领取 · 记忆碎片 ×"+GN:"领取 · 记忆碎片 ×"+GN}</button>`;
  w.querySelector("#gGift").onclick=()=>{if(M.gGift)return;M.gGift=1;M.shards=(M.shards||0)+GN;M.shardsAll=(M.shardsAll||0)+GN;saveMeta();try{sfx("gold")}catch(e){}const b=w.querySelector("#gGift");b.disabled=true;b.textContent="已领取 · 记忆碎片 ×"+GN}};
 new MutationObserver(paint).observe(document.body,{childList:true,subtree:true})}
