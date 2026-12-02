/* ===================== 6.2 · 蛊师 / 吸血鬼新牌、主角专属塔况、特级遗物 =====================
   只用包裹（wrapper）和 Object.assign，不改原有代码。 */

/* ---------- 小工具 ---------- */
// 失去生命，但这一下不会把自己扣死（最多扣到 1）
function v62Lose(n){if(!B||!S)return 0;const v=Math.max(0,Math.min(n,S.hp-1));if(v>0&&!PREV)B.selfDamage(v);return v}
const v62Alive=()=>B&&!B.over?B.alive():[];

/* ---------- 1. 蛊师：翻倍、引爆 ---------- */
Object.assign(CARDS,{
 g62_double:GU_CARD({n:"蛊变",cost:2,cu:1,type:"skl",r:"E",tgt:1,exh:1,d:u=>`一个敌人身上每种蛊的层数翻倍（每种最多 30 层）。消耗`,
  fx:(B,u,t)=>{const x=guT(B,t);if(!x)return;GU_KEYS.forEach(k=>{const v=x[k]||0;if(v>0)B.apply(x,k,v)});if(!PREV)fxSay(x,"蛊变 ×2")}}),
 g62_burst:GU_CARD({n:"万蛊噬心",cost:1,type:"atk",r:"R",tgt:1,exh:1,d:u=>`引爆一个敌人身上所有的蛊：每 1 层造成 ${u?3:2} 伤害，然后这些蛊全部清掉。消耗`,
  fx:(B,u,t)=>{const x=guT(B,t);if(!x)return;const all=guAll(x);if(!PREV){GU_KEYS.forEach(k=>{x[k]=0});x.poisonT=0}B.hit(x,all*(u?3:2),1,1)}}),
 g62_mother:GU_CARD({n:"蛊母觉醒",cost:2,cu:1,type:"pow",r:"E",d:u=>`每回合你第一次给敌人下蛊时，它身上那种蛊的层数翻倍（每个敌人的每种蛊只能被翻倍一次）`,
  fx:(B,u)=>{PW(B,"gumom",1)}})});
POOL_HERO.push("g62_double","g62_burst","g62_mother");
// 蛊母觉醒：每回合第一次下蛊 → 那种蛊翻倍
{const _ap=API.apply;API.apply=function(t,s,v){const r=_ap.apply(this,arguments);
 try{if(!PREV&&isGu()&&this.p&&this.p.pw2&&this.p.pw2.gumom&&t&&t!==this.p&&GU_KEYS.includes(s)&&v>0&&this.myTurn&&this.gmT!==this.turn&&!(t.gmDone&&t.gmDone[s])){
  this.gmT=this.turn;t.gmDone=t.gmDone||{};t.gmDone[s]=1;const b=t[s]||0,nv=b*2;if(nv>b){t[s]=nv;fxSay(t,"蛊母觉醒 ×2")}}}catch(e){}return r}}

/* ---------- 2. 吸血鬼：扣自己的血换输出 ---------- */
Object.assign(CARDS,{
 v62_oath:{n:"血之献祭",cost:0,type:"skl",r:"C",fam:"blood",img:"v_vamp",hero:"vamp",d:u=>`失去 4 生命，力气 +${U(u,2,3)}`,
  fx:(B,u)=>{v62Lose(4);B.p.str+=U(u,2,3);if(!PREV){const c=center($("#player .body"));fnum(c.x,c.top+40,"力气 +"+U(u,2,3),"txt")}}},
 v62_repay:{n:"以血还血",cost:1,type:"atk",r:"R",fam:"blood",img:"v_vamps",tgt:1,hero:"vamp",ls:1,d:u=>`失去 6 生命，造成「失去的生命 × ${U(u,3,4)}」伤害，吸血`,
  fx:(B,u,t)=>{const lost=PREV?Math.max(0,Math.min(6,S.hp-1)):v62Lose(6);if(lost>0)B.hit(t,lost*U(u,3,4))}},
 v62_frenzy:{n:"狂血",cost:1,cu:0,type:"pow",r:"R",fam:"none",img:"v_vamps",hero:"vamp",d:u=>`生命低于一半时，攻击牌伤害 ×1.5`,
  fx:(B,u)=>{PW(B,"frenzy",1)}}});
POOL_HERO.push("v62_oath","v62_repay","v62_frenzy");
// 狂血：低于半血，攻击 ×1.5（伤害和力气一起放大）
{const _h=API.hit;API.hit=function(t,base,times,raw){try{if(this.p&&this.p.pw2&&this.p.pw2.frenzy&&S&&S.hp<S.max/2&&this.curType==="atk"){
  const st=raw?0:((this.p.str||0)+(this.p.tstr||0));arguments[1]=Math.round(base*1.5+st*.5);if(!PREV&&this.frT!==this.cardSeq){this.frT=this.cardSeq;const c=center($("#player .body"));fnum(c.x,c.top+20,"狂血 ×1.5","txt")}}}catch(e){}return _h.apply(this,arguments)}}

/* ---------- 3. 遗物：破碎的圣杯（吸血鬼专属）+ 4 件特级遗物（史诗） ---------- */
Object.assign(RELICS,{
 x62_grail:{n:"破碎的圣杯",img:"v_vamps",r:"R",hero:"vamp",d:"吸血鬼专属：吸血 +25%；但每回合开始失去 3 生命（不会因此倒下）"},
 x62_bell:{n:"回响之钟",img:"e_timefrog",r:"E",d:"每场战斗每打出第 10 张牌，这一张的效果打三遍"},
 x62_dice:{n:"奶蛙之神的骰子",img:"e_imp",r:"E",d:"每回合开始掷一次骰子：1 点失去 3 生命；2～5 点随机一张手牌这回合 0 费；6 点奶力 +2、抽 2 张"},
 x62_crown:{n:"暴君冠冕",img:"e_v_castlelord",r:"E",d:"每场战斗第一回合：奶力 +3，多抽 3 张"},
 x62_cup:{n:"无底奶茶杯",img:"e_v_cup",r:"E",d:"回合结束时，手里每剩 1 张牌，对随机敌人造成 5 伤害"}});
["x62_grail","x62_bell","x62_dice","x62_crown","x62_cup"].forEach(k=>{if(!RELIC_POOL.includes(k))RELIC_POOL.push(k)});
// 专属遗物只给对应主角
{const _rr=randRelic;randRelic=function(){if(!S||!S.relics)return _rr.apply(this,arguments);const bad=Object.keys(RELICS).filter(k=>RELICS[k].hero&&RELICS[k].hero!==S.hero);
 if(!bad.length)return _rr.apply(this,arguments);const keep=S.relics;S.relics=keep.concat(bad);try{return _rr.apply(this,arguments)}finally{S.relics=keep}}}

/* ---------- 4. 主角专属塔况：只在玩对应主角时出现 ---------- */
const HERO_MOD={naiwa:"m62_frog",kungfu:"m62_dojo",vamp:"m62_moon",knight:"m62_joust",mage:"m62_tide",gushi:"m62_gufest"};
const HMODS={
 m62_frog:{n:"蛙鸣之夜",d:"奶蛙池每消除一次，对随机敌人造成 4 伤害；但敌人生命 +10%"},
 m62_dojo:{n:"武馆擂台",d:"闪避上限 30% → 40%，每场战斗开始敏捷 +1；但普通战斗一半几率多来一个敌人"},
 m62_moon:{n:"血月",d:"吸血 ×1.3；但一开局先失去三分之一生命，之后每回合开始失去 2 生命（不会因此倒下）"},
 m62_joust:{n:"比武大会",d:"每场战斗开始获得 12 护盾，打败精英多拿 40 金币；但精英和首领力气 +2"},
 m62_tide:{n:"魔力潮汐",d:"单数回合（涨潮）奶力 +2；双数回合（退潮）奶力 -1"},
 m62_gufest:{n:"蛊虫狂欢",d:"每场战斗开始，每个敌人随机 2 种蛊各 3 层；但敌人生命 +12%"}};
// 不可枚举：普通随机抽塔况时抽不到，只有对应主角会换到它
for(const k in HMODS)Object.defineProperty(MODS,k,{value:HMODS[k],enumerable:false,configurable:true,writable:true});
Object.assign(MOD_ST,{m62_frog:"蛙",m62_dojo:"擂",m62_moon:"血",m62_joust:"比",m62_tide:"潮",m62_gufest:"虫"});
Object.assign(MOD_GB,{
 m62_frog:["奶蛙池每消除一次，对随机敌人造成 4 伤害","敌人生命 +10%"],
 m62_dojo:["闪避上限 30% → 40%；每场战斗开始敏捷 +1","普通战斗有一半几率多来一个敌人"],
 m62_moon:["吸血 ×1.3","一开局先失去三分之一生命；之后每回合开始失去 2 生命（不会因此倒下）"],
 m62_joust:["每场战斗开始获得 12 护盾；打败精英多拿 40 金币","精英和首领力气 +2"],
 m62_tide:["单数回合（涨潮）奶力 +2","双数回合（退潮）奶力 -1"],
 m62_gufest:["每场战斗开始，每个敌人随机 2 种蛊各 3 层","敌人生命 +12%"]});
const V62_HMOD_P=.18;
{const _nr=newRun;newRun=function(){const p=_nr.apply(this,arguments);
 try{if(S){const k=HERO_MOD[S.hero];if(k&&S.mod!=="xp"&&rnd()<V62_HMOD_P){S.mod=k;M.lastMod=k}}}catch(e){}return p}}
const hmod=k=>S&&S.mod===k&&HERO_MOD[S.hero]===k;

/* ---------- 5. 接到战斗里 ---------- */
// 吸血倍率：圣杯 +50%、血月 ×1.5
{const _vl=vampLs;vampLs=function(loss,tg){if(!B)return _vl.apply(this,arguments);const m0=B.lsMul;let k=1;if(has("x62_grail"))k*=1.25;if(hmod("m62_moon"))k*=1.3;if(k===1)return _vl.apply(this,arguments);
 B.lsMul=(m0||1)*k;try{return _vl.apply(this,arguments)}finally{B.lsMul=m0}}}
// 战斗开始
{const _sc=startCombat;startCombat=function(kind){const r=_sc.apply(this,arguments);try{if(!B||!S||PREV)return r;const E=B.enemies;
 // 血月：这一局第一场战斗前，先失去三分之一生命（一局只扣一次）
 if(hmod("m62_moon")&&!(S.flags&&S.flags.m62moon)){S.flags=S.flags||{};S.flags.m62moon=1;const cut=Math.floor(S.hp/3);if(cut>0){S.hp-=cut;setTimeout(()=>{try{toast(`血月升起：失去 <b>${cut}</b> 生命（三分之一）`);renderTop()}catch(e){}},700)}}
 if(hmod("m62_frog"))E.forEach(e=>{e.max=Math.round(e.max*1.1);e.hp=e.max});
 if(hmod("m62_gufest")){E.forEach(e=>{e.max=Math.round(e.max*1.12);e.hp=e.max;shuffle(["burn","bleed","poison","frost","mud","inj"]).slice(0,2).forEach(k=>B.apply(e,k,3))})}
 if(hmod("m62_joust")){B.p.block+=12;E.forEach(e=>{const D=ENEMY[e.id]||{};if(D.elite||D.boss)e.str=(e.str||0)+2})}
 if(hmod("m62_dojo")){B.p.dex=(B.p.dex||0)+1;if(kind==="m"&&E.length&&E.length<3&&rnd()<.5){const id=E[0].id;const ne=mkEnemy(id,E.length);ne.max=Math.max(8,Math.round(ne.max*.6));ne.hp=ne.max;ne.n="擂台上的"+ne.n;try{ne.intent=ne.waitTurns>0?{k:"wait"}:ENEMY[id].ai(ne,0)}catch(e){}E.push(ne);setTimeout(()=>{try{toast("武馆擂台：又上来一个对手！")}catch(e){}},900)}}
 renderBattle()}catch(e){console.warn(e)}return r}}
// 回合开始
{const _st=startTurn;startTurn=async function(){const r=await _st.apply(this,arguments);try{if(!B||B.over||PREV)return r;let any=0;
 if(has("x62_grail")){v62Lose(3);relicPulse("x62_grail");any=1}
 if(hmod("m62_moon")){v62Lose(2);any=1}
 if(hmod("m62_tide")){if(B.turn%2===1){B.gainEnergy(2);toast("涨潮：奶力 +2")}else{B.p.energy=Math.max(0,(B.p.energy||0)-1);toast("退潮：奶力 -1")}any=1}
 if(has("x62_crown")&&B.turn===1){B.gainEnergy(3);B.draw(3);relicPulse("x62_crown");toast("暴君冠冕：奶力 +3，多抽 3 张");any=1}
 if(has("x62_dice")){const d=1+ri(6);relicPulse("x62_dice");if(d===1){v62Lose(3);toast("骰子：1 点，失去 3 生命")}else if(d===6){B.gainEnergy(2);B.draw(2);toast("骰子：6 点！奶力 +2，抽 2 张")}else{const h=B.hand.filter(c=>curCost(c)>0);if(h.length){const c=pick(h);c.tmp=0;toast(`骰子：${d} 点，「${CARDS[c.id].n}」这回合 0 费`)}else toast(`骰子：${d} 点`)}any=1}
 if(any){renderTop();renderBattle()}}catch(e){console.warn(e)}return r}}
// 回合结束：无底奶茶杯
{const _et=endTurn;endTurn=function(){try{if(B&&!B.over&&B.myTurn&&!PREV&&has("x62_cup")&&B.hand.length){const n=B.hand.length;relicPulse("x62_cup");
 for(let i=0;i<n;i++){const e=pick(v62Alive());if(!e)break;dealEnemy(e,5)}renderBattle();toast(`无底奶茶杯：手里 ${n} 张，泼出 ${n} 杯（每杯 5 伤害）`);if(!B.alive().length){win();return}}}catch(e){console.warn(e)}return _et.apply(this,arguments)}}
// 回响之钟：第 10、20、30……张牌打三遍
{const _pc=playCard;playCard=async function(c,target){let D=null,orig=null;try{if(B&&!PREV&&!B.over&&B.myTurn&&has("x62_bell")&&c&&CARDS[c.id]&&((B.played||0)+1)%10===0&&curCost(c)<=B.p.energy){
  D=CARDS[c.id];orig=D.fx;D.fx=function(){for(let i=0;i<3;i++){if(i&&D.tgt&&arguments[2]&&arguments[2].hp<=0)arguments[2]=B.alive()[0];if(i&&D.tgt&&!arguments[2])break;orig.apply(this,arguments)}};relicPulse("x62_bell");toast(`回响之钟：第 ${(B.played||0)+1} 张，「${D.n}」打三遍！`)}}catch(e){}
 try{return await _pc.apply(this,arguments)}finally{if(D)D.fx=orig}}}
// 蛙鸣之夜：奶蛙池消除 → 随机敌人 4 伤害
{const _pf=API.poolFx;API.poolFx=function(f){const r=_pf.apply(this,arguments);try{if(!PREV&&f!=="mud"&&hmod("m62_frog")&&B&&!B.over){const e=pick(v62Alive());if(e){dealEnemy(e,4);fxSay(e,"蛙鸣 -4")}}}catch(e){}return r}}
// 比武大会：打败精英多拿 40 金币
{const _w=win;win=async function(){try{if(B&&!B.over&&B.kind==="E"&&hmod("m62_joust")){S.gold+=40;toast("比武大会：打败精英，多拿 <b>40</b> 金币")}}catch(e){}return _w.apply(this,arguments)}}
// 武馆擂台：闪避上限 30% → 40%（从正常的闪避判定走，所以「闪开时……」的效果都照常触发）
{const _dp=dmgPlayer;dmgPlayer=function(v,src,raw){let restore=null;try{if(!raw&&src&&B&&hmod("m62_dojo")){const dx=B.p.dex||0,c=Math.min(.4,.03*dx);if(c>.3&&Math.random()<(c-.3)/(1-.3)){const R=Math.random;let used=0;Math.random=function(){if(!used){used=1;return 0}return R()};restore=R}}}catch(e){}
 try{return _dp.apply(this,arguments)}finally{if(restore)Math.random=restore}}}
