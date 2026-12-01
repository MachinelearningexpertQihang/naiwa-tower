/* ===================== 奶蛙之塔 6.2 · A：功夫奶蛙 + 普通奶蛙暴击流 =====================
   功夫奶蛙：内伤不再封顶；闪避、连打、反打、引爆内伤的新牌；2 件功夫专属遗物
   普通奶蛙：暴击流（看准了 / 慧眼 / 放大镜 / 单片眼镜），通用遗物「连锁暴击」
   注：原有的「金蝉脱壳」「百裂拳」「连环腿」「借力打力」「蛙眼」都已经有同名牌，
   新牌改叫「蝉蜕步」「千手拳」「回旋连踢」「沾衣十八跌」「慧眼」，免得图鉴里撞名。 */

/* ---------- 1. 内伤不封顶 ----------
   原来有好几处写死了 Math.min(10,…)：接管敌人身上的 inj，凡是「本来已经 ≥10、又被压回 10」的写入，都按 +1 算；
   API.apply 里加的层数照实算；咏春、神龙摆尾直接重写；以柔克刚（+2）在闪开时补回少算的那 1 层 */
let K6_RAW=0,K6_APPLY=0;
function k6InjProp(e){if(!e||e.__k6inj)return;let v=+e.inj||0;try{Object.defineProperty(e,"inj",{configurable:true,enumerable:true,get(){return v},set(n){n=+n||0;if(!K6_RAW&&n===10&&v>=10){if(!K6_APPLY)v+=1;return}v=n}});Object.defineProperty(e,"__k6inj",{value:1})}catch(er){}}
function k6InjSet(e,n){k6InjProp(e);K6_RAW=1;try{e.inj=Math.max(0,Math.floor(n))}finally{K6_RAW=0}}
function k6InjAdd(e,n){if(!e||e.hp<=0||!n)return;k6InjSet(e,(e.inj||0)+n);try{B.statFx(e,"inj",n)}catch(er){}}
{const _al=API.alive;API.alive=function(){try{(this.enemies||[]).forEach(k6InjProp)}catch(er){}return _al.apply(this,arguments)}}
{const _ap=API.apply;API.apply=function(t,s,v){if(s!=="inj"||!t||t===this.p)return _ap.apply(this,arguments);k6InjProp(t);const p0=+t.inj||0;K6_APPLY=1;let r;try{r=_ap.apply(this,arguments)}finally{K6_APPLY=0}k6InjSet(t,p0+(+v||0));return r}}
STMAX.inj=999;
try{STAT.inj.d="每回合结束扣等量生命，层数不会自己消失，也没有上限"}catch(er){}
try{KW_ADD.内伤="每回合结束扣等量生命，层数不会自己消失，也没有上限。功夫奶蛙的「寸劲」「震山掌」「隔山打牛」能引爆。"}catch(er){}
try{CARDS.k_wingchun.fx=(B,u,t)=>{for(let i=0;i<3;i++){if(t.hp<=0)break;B.hit(t,U(u,3,4));if(t.hp>0){k6InjProp(t);k6InjSet(t,(t.inj||0)+1)}}B.statFx(t,"inj",3)}}catch(er){}
try{CARDS.k_dragontail.fx=(B,u)=>{B.alive().forEach(e=>{B.hit(e,U(u,19,25));if(e.hp>0){k6InjProp(e);k6InjSet(e,(e.inj||0)+2)}})}}catch(er){}

/* ---------- 2. 新牌 ---------- */
Object.assign(CARDS,{
 k6_cicada:{n:"蝉蜕步",cost:0,type:"skl",r:"R",fam:"none",img:"n1",hero:"kungfu",d:u=>`获得 ${U(u,2,3)} 层闪避`,fx:(B,u)=>{B.apply(B.p,"evade",U(u,2,3))}},
 k6_lingbo:{n:"凌波微步",cost:1,type:"skl",r:"R",fam:"none",img:"n1",hero:"kungfu",d:u=>`获得 ${U(u,1,2)} 层闪避。到你下回合前，每闪开一次攻击，下回合奶力 +1（最多 +${U(u,2,3)}）`,fx:(B,u)=>{B.apply(B.p,"evade",U(u,1,2));B.p.k6Lingbo=1;B.p.k6LbN=0;B.p.k6LbMax=Math.max(B.p.k6LbMax||0,U(u,2,3))}},
 k6_thousand:{n:"千手拳",cost:1,type:"atk",r:"R",fam:"kungfu",img:"n1",tgt:1,hero:"kungfu",d:u=>`造成 ${U(u,2,3)} 伤害，次数 = 这回合的连击数 + 2（这一张也算）`,fx:(B,u,t)=>{B.hit(t,U(u,2,3),(B.combo||1)+2)}},
 k6_spinkick:{n:"回旋连踢",cost:1,type:"atk",r:"C",fam:"kungfu",img:"n1",tgt:1,hero:"kungfu",d:u=>`造成 ${U(u,7,9)} 伤害。连击 ≥3 时，这张牌再打一遍`,fx:(B,u,t)=>{B.hit(t,U(u,7,9));if((B.combo||0)>=3){if(!t||t.hp<=0)t=B.alive()[0];if(t){fxSay(t,"再来一脚！");B.hit(t,U(u,7,9))}}}},
 k6_stick:{n:"沾衣十八跌",cost:1,type:"skl",r:"R",fam:"none",img:"n1",hero:"kungfu",d:u=>`获得 ${U(u,4,6)} 护盾。到你下回合前，每被攻击一次（闪开也算），对攻击者造成 ${U(u,6,8)} 伤害`,fx:(B,u)=>{B.block(U(u,4,6));B.p.k6Counter=Math.max(B.p.k6Counter||0,U(u,6,8))}},
 k6_after:{n:"后发制人",cost:1,type:"skl",r:"R",fam:"none",img:"n1",hero:"kungfu",d:u=>`获得 ${U(u,5,8)} 护盾。到你下回合前，只要受到攻击，你的下一张攻击牌伤害 ×2`,fx:(B,u)=>{B.block(U(u,5,8));B.p.k6HfArm=1}},
 k6_quake:{n:"震山掌",cost:2,type:"atk",r:"E",fam:"none",img:"n1",hero:"kungfu",d:u=>`引爆所有敌人一半的内伤（向上取整），每引爆 1 层造成 ${U(u,3,4)} 伤害`,fx:(B,u)=>{B.alive().forEach(e=>{k6InjProp(e);const n=Math.ceil((e.inj||0)/2);if(!n)return;k6InjSet(e,(e.inj||0)-n);fxSay(e,`引爆 ${n} 层`);B.hit(e,n*U(u,3,4),1,1)})}},
 k6_ox:{n:"隔山打牛",cost:1,type:"atk",r:"R",fam:"none",img:"n1",tgt:1,hero:"kungfu",d:u=>`引爆目标的内伤：造成 内伤×${U(u,2,3)} 的伤害，然后把这些内伤转给另一个敌人`,fx:(B,u,t)=>{k6InjProp(t);const n=t.inj||0;k6InjSet(t,0);if(n)B.hit(t,n*U(u,2,3),1,1);const o=B.alive().filter(x=>x!==t);if(n&&o.length){const e2=pick(o);k6InjAdd(e2,n);fxSay(e2,`内伤转过来 ${n} 层`)}}},
 n6_aim:{n:"看准了",cost:0,type:"skl",r:"C",fam:"none",img:"nw",hero:"naiwa",d:u=>`你的下一张攻击牌必定暴击${U(u,"","，抽 1 张")}`,fx:(B,u)=>{B.p.k6Aim=1;if(u)B.draw(1);try{const c=center($("#player .body"));fnum(c.x,c.top+30,"看准了！","txt")}catch(er){}}},
 n6_keeneye:{n:"慧眼",cost:1,type:"pow",r:"R",fam:"none",img:"nw",hero:"naiwa",d:u=>`这场战斗暴击率 +${U(u,10,15)}%（暴击率最多 60%）`,fx:(B,u)=>{B.p.critUp=(B.p.critUp||0)+U(u,10,15)/100}}});
POOL_HERO.push("k6_cicada","k6_lingbo","k6_thousand","k6_spinkick","k6_stick","k6_after","k6_quake","k6_ox","n6_aim","n6_keeneye");

/* ---------- 3. 新遗物（专属遗物只会刷给对应主角） ---------- */
Object.assign(RELICS,{
 kf62_scroll:{n:"拳谱残页",img:"n1",r:"R",hero:"kungfu",d:"功夫奶蛙专属：每回合打出的第 3 张攻击牌，让目标内伤 +2"},
 kf62_wraps:{n:"轻功绑腿",img:"n1",r:"R",hero:"kungfu",d:"功夫奶蛙专属：每闪开一次攻击，获得 4 护盾，下一张攻击牌伤害 +3"},
 nw62_lens:{n:"放大镜",img:"nw",r:"E",hero:"naiwa",d:"奶蛙专属：暴击伤害 +150%（暴击从 ×1.5 变成 ×3）"},
 nw62_mono:{n:"单片眼镜",img:"nw",r:"R",hero:"naiwa",d:"奶蛙专属：暴击率 +8%；每回合第一次暴击，回复 2 生命"},
 r62_chaincrit:{n:"连锁暴击",img:"nw",r:"R",d:"每次暴击抽 1 张（每回合最多 3 张）"}});
["kf62_scroll","kf62_wraps","nw62_lens","nw62_mono","r62_chaincrit"].forEach(k=>{if(!RELIC_POOL.includes(k))RELIC_POOL.push(k)});
{const _rr=randRelic;randRelic=function(rar){let r=_rr.apply(this,arguments),g=0;while(r&&RELICS[r]&&RELICS[r].hero&&S&&RELICS[r].hero!==S.hero&&g++<30)r=_rr.apply(this,arguments);if(r&&RELICS[r]&&RELICS[r].hero&&S&&RELICS[r].hero!==S.hero)r=null;return r}}

/* ---------- 4. 暴击：看准了、单片眼镜 ---------- */
{const _cr=critRate;critRate=function(){const r=_cr.apply(this,arguments);if(!B)return r;if(B.p&&B.p.k6Aim&&B.curType==="atk")return 1;if(r<1&&typeof has==="function"&&has("nw62_mono"))return Math.min(.6,r+.08);return r}}

/* ---------- 5. 伤害结算：放大镜、连锁暴击、单片眼镜回血、后发制人 ---------- */
{const _de=dealEnemy;dealEnemy=function(t,d,i){try{if(B&&!PREV&&t){
  if(B.curType==="atk"){B._k6atk=1;if(B._k6hfOn&&d>0)d=d*2}
  if(B._crit&&d>0){
   if(has("nw62_lens"))d=Math.floor(d*2);
   if(B._k6ct!==B.turn){B._k6ct=B.turn;B._k6cn=0;B._k6mono=0}
   if(has("r62_chaincrit")&&B._k6cn<3){B._k6cn++;relicPulse("r62_chaincrit");setTimeout(()=>{if(B&&!B.over)B.draw(1)},60)}
   if(has("nw62_mono")&&!B._k6mono){B._k6mono=1;relicPulse("nw62_mono");B.heal(2)}}}}catch(er){console.warn(er)}
 return _de.call(this,t,d,i)}}

/* ---------- 6. 出牌：后发制人 / 看准了 用掉；拳谱残页 ---------- */
{const _pc=playCard;playCard=async function(c,target){const D=c&&CARDS[c.id];const atk=!!(D&&D.type==="atk"&&B&&!PREV);
 if(atk){B._k6atk=0;B._k6hfOn=!!B.p.k6HfReady}
 const c0=B?B.combo||0:0;
 try{return await _pc.apply(this,arguments)}finally{try{if(atk&&B&&!B.over){
  if(B._k6atk){if(B._k6hfOn){B.p.k6HfReady=0;toast("后发制人：这张牌伤害 ×2")}B.p.k6Aim=0}
  B._k6hfOn=0;
  if(has("kf62_scroll")&&(B.combo||0)===3&&c0===2){const tt=target&&target.hp>0?target:pick(B.alive());if(tt){relicPulse("kf62_scroll");k6InjAdd(tt,2);renderBattle()}}}}catch(er){console.warn(er)}}}}

/* ---------- 7. 挨打：沾衣十八跌、后发制人、凌波微步、轻功绑腿、以柔克刚补层 ---------- */
{const _dp=dmgPlayer;dmgPlayer=function(v,src,raw){const p=B&&B.p;const atk=!!(p&&src&&!raw&&!PREV);const d0=(S.stats&&S.stats.dodged)||0;const pre=src?(+src.inj||0):0;
 const r=_dp.apply(this,arguments);
 try{if(atk&&B&&!B.over){const dodged=((S.stats&&S.stats.dodged)||0)>d0;
  if(p.k6Counter&&src.hp>0){const n=p.k6Counter;setTimeout(()=>{if(!B||B.over||src.hp<=0)return;dealEnemy(src,n);fxSay(src,"沾衣十八跌 "+n);renderBattle();if(!B.alive().length)win()},170)}
  if(p.k6HfArm&&!p.k6HfReady){p.k6HfReady=1;try{const c=center($("#player .body"));fnum(c.x,c.top+70,"后发制人：蓄力","txt")}catch(er){}}
  if(dodged){
   if(p.k6Lingbo&&(p.k6LbN||0)<(p.k6LbMax||2)){p.k6LbN=(p.k6LbN||0)+1;p.nextEnergy=(p.nextEnergy||0)+1;try{const c=center($("#player .body"));fnum(c.x,c.top+90,"凌波微步：下回合奶力 +1","txt")}catch(er){}}
   if(has("kf62_wraps")){relicPulse("kf62_wraps");p.block+=4;p.nextAtk=(p.nextAtk||0)+3}
   if(p.pw2&&p.pw2.flow&&pre>=9){setTimeout(()=>{if(B&&!B.over&&src.hp>0)k6InjSet(src,(src.inj||0)+1)},190)}}
  renderBattle()}}catch(er){console.warn(er)}
 return r}}

/* ---------- 8. 回合开始：「到你下回合前」的效果结束 ---------- */
{const _st=startTurn;startTurn=async function(){try{if(B&&B.p){B.p.k6Counter=0;B.p.k6HfArm=0;B.p.k6Lingbo=0;B.p.k6LbN=0;B.p.k6LbMax=0}}catch(er){}return _st.apply(this,arguments)}}
