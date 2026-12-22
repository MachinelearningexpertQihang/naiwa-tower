/* ===================== 奶蛙幸存者 2.0 =====================
   1) 装备叠多了效果递减：护甲、生命、生命恢复、吸血、闪避这五项，装备给的部分超过门槛后，
      再多的只算一半；超过两倍门槛只算四分之一。鼓励凑不同的组合，不再一种防御装备堆到底。
   2) 精英军团（第 18 波起，无尽越来越频繁）：一个军团长带着 6 只精英，机制互相配合——
      · 军团长「号令」：每 6 秒给全军团套一层护盾（军团长自己也有），身边的军团成员伤害 +20%
      · 两只「护卫」（坚硬）用白线连着军团长，军团长受到的伤害减半
      · 两只「奶妈」（治疗）优先给军团长回血
      · 一只「鼓舞」（疾速）给全军团加速，一只「点兵」（召唤）召出带词条的小怪
      · 成员倒下，军团长 4 秒后会叫一只新的精英补位（最多 3 次）
      · 军团长倒下：全军团「军心大乱」——护盾消失、晕 2 秒、不再配合
      打法：先拆护卫和奶妈，再集火军团长。全灭给一大笔奶滴。 */

/* ---------- 1) 装备递减 ---------- */
const DIM={armor:8,hp:40,regen:12,steal:10,dodge:24};
function soft(x,T){if(x<=T)return x;if(x<=2*T)return T+(x-T)*.5;return 1.5*T+(x-2*T)*.25}
function itemSums(){const S={};for(const id in G.items){const it=ITEMS[id];if(!it)continue;const n=iEff(id,G.items[id]);for(const k in it.s)if(DIM[k]!=null)S[k]=(S[k]||0)+it.s[k]*n}return S}
{const _cs=calcStats;calcStats=function(){const s=_cs.apply(this,arguments);try{const S=itemSums();G.dimLost={};
  for(const k in S){const x=S[k];if(x<=DIM[k])continue;const lost=x-soft(x,DIM[k]);s[k]-=lost;G.dimLost[k]=Math.round(lost*10)/10}
  s.hp=Math.max(1,Math.round(s.hp))}catch(e){}return s}}
// 属性面板里注明「叠太多，效果减半」
{const _sd=UI.shopDraw;UI.shopDraw=function(){_sd.apply(this,arguments);try{const L=G.dimLost||{},ks=Object.keys(L).filter(k=>L[k]>0);const old=$(".shop .dimn");if(old)old.remove();if(!ks.length)return;
  const inv=$(".shop .inv");if(inv)inv.insertAdjacentHTML("beforeend",`<div class="dimn">叠太多啦：${ks.map(k=>`${STATS[k].n} 少算 ${L[k]}`).join("，")}（同一项装备给得越多，后面的效果越小，试试凑别的组合）</div>`)}catch(e){}}}

/* ---------- 2) 精英军团 ---------- */
let LGID=1;
function legionGap(w){return Math.max(28,62-(w-16)*2.2)}
function legionOn(){return G&&WV&&!WV.done&&!isBossWave(G.wave)&&G.wave>=16}
function mkElite(k,x,y,af,lg){if(!ENEMIES[k])k="dog";const e=enemyOf(k,x,y);e.noEl=1;const s0=e.spd,h0=e.hp;makeElite(e);e.af=af;e.spd=s0*(af.includes("fast")?1.55:1);e.hp=e.max=h0*3.5*(af.includes("tough")?1.2:1)*sqPow(G.wave);e.dmg=Math.ceil(e.dmg*1.25);e.sk=rnd(2,5);e.legion=lg;e.sp=1;WV.en.push(e);poof(x,y-6,12,AFX[af[0]].c);return e}
function spawnLegion(){const id=LGID++;const a=rnd(0,TAU),_at=WV._at;const cx0=_at?_at.x:clamp(P.x+Math.cos(a)*200,60,WW-60),cy0=_at?_at.y:clamp(P.y+Math.sin(a)*240,60,WH-60);
 const C=mkElite("cat",cx0,cy0,["tough","heal"],id);C.cmd=1;C.hp*=5.5;C.max=C.hp;C.r=Math.round(C.r*1.3);C.scale=1.5;C.spd*=.85;C.afT=99;  // 军团长不自己回血，靠奶妈
 const ring=[["cat",["tough"]],["cat",["tough"]],["dog",["heal"]],["dog",["heal"]],["dog",["fast"]],["purple",["summon"]]];if(G.wave>=20)ring.push(["purple",["bomb"]]);if(G.wave>=25)ring.push(["dog",["fast"]],["cat",["split"]]);
 ring.forEach(([k,af],i)=>{const t=i/ring.length*TAU,x=clamp(cx0+Math.cos(t)*42,14,WW-14),y=clamp(cy0+Math.sin(t)*34,14,WH-14);const e=mkElite(k,x,y,af,id);if(af[0]==="tough")e.guardCmd=C});
 WV.legions=WV.legions||{};WV.legions[id]={C,refill:3+(G.wave>=22?2:0),pend:[],shT:2};
 AU.sfx("boss");shake(8);HS=Math.max(HS||0,.3);UI.banner("精英军团来袭！","先打护卫和奶妈，再打军团长");}
function legionTick(dt){if(!WV.legions)return;
 for(const id in WV.legions){const L=WV.legions[id],C=L.C,mem=WV.en.filter(e=>e.legion==+id&&e.hp>0);
  if(!mem.length){delete WV.legions[id];continue}
  if(C.hp>0){
   // 号令：每 6 秒套护盾；身边成员伤害 +20%
   L.shT-=dt;if(L.shT<=0){L.shT=6;for(const e of mem){e.shield=Math.round(e.max*(e.cmd?.08:.18));e.shT=6}WV.fx.push({ring:1,x:C.x,y:C.y-8,r:150,t:.5,T:.5});AU.sfx("shield")}
   for(const e of mem){if(e===C)continue;const near=hyp(e.x-C.x,e.y-C.y)<170;if(near&&!e.cmdBuff){e.cmdBuff=1;e.dmg=Math.ceil(e.dmg*1.2)}else if(!near&&e.cmdBuff){e.cmdBuff=0;e.dmg=Math.max(1,Math.round(e.dmg/1.2))}
    // 护卫：线连军团长；奶妈：优先奶军团长
    if(e.guardCmd===C){e.link=C;C.guardUntil=TIME+.45}}
   // 补位
   for(let i=L.pend.length-1;i>=0;i--){L.pend[i]-=dt;if(L.pend[i]<=0){L.pend.splice(i,1);const af=pick([["tough"],["heal"],["fast"],["bomb"]]);const t=rnd(0,TAU);const e=mkElite(pick(["dog","cat"]),clamp(C.x+Math.cos(t)*40,14,WW-14),clamp(C.y+Math.sin(t)*34,14,WH-14),af,+id);if(af[0]==="tough")e.guardCmd=C;addTx(C.x,C.y-40,"补位！","#FFD23E",1)}}}}}
// 奶妈优先军团长：在 1.9 的治疗之后再给军团长补一口
{const _et=eliteTick;eliteTick=function(dt){_et.apply(this,arguments);try{if(!WV.legions)return;for(const e of WV.en){if(!e.legion||!has(e,"heal")||e.cmd||e.hp<=0)continue;e.lgH=(e.lgH||0)-dt;if(e.lgH>0)continue;e.lgH=2;
   const L=WV.legions[e.legion];if(!L||L.C.hp<=0||L.C.hp>=L.C.max)continue;if(hyp(L.C.x-e.x,L.C.y-e.y)<180){L.C.hp=Math.min(L.C.max,L.C.hp+L.C.max*.015);WV.fx.push({x:L.C.x,y:L.C.y-14,vx:0,vy:-30,t:.5,c:"#9AE38A",sz:3})}}
  legionTick(dt)}catch(err){}}}
// 护盾先挡伤害
{const _he=hitEnemy;hitEnemy=function(e,dmg){if(e&&e.shield>0){const a=Math.min(e.shield,dmg);e.shield-=a;arguments[1]=dmg-a;if(e.shield<=0)WV.fx.push({ring:1,x:e.x,y:e.y-8,r:e.r+8,t:.2,T:.2});if(arguments[1]<=0){e.fl=.05;return}}return _he.apply(this,arguments)}}
// 成员倒下 → 补位；军团长倒下 → 军心大乱；全灭 → 大奖励
{const _k=kill;kill=function(e,w){const r=_k.apply(this,arguments);try{if(e&&e.legion&&WV&&WV.legions&&WV.legions[e.legion]){const L=WV.legions[e.legion];
  if(e.cmd){UI.banner("军团长倒下了！","军心大乱");AU.sfx("bossdie");shake(8);for(const o of WV.en)if(o.legion===e.legion&&o.hp>0){o.shield=0;o.stun=Math.max(o.stun||0,2);o.link=null;o.guardCmd=null;if(o.cmdBuff){o.cmdBuff=0;o.dmg=Math.max(1,Math.round(o.dmg/1.2))}o.af=o.af?[]:o.af;o.legion=-1}
   L.over=1}
  else if(L.C.hp>0&&L.refill>0){L.refill--;L.pend.push(4)}
  const left=WV.en.filter(o=>o.legion===e.legion&&o.hp>0).length;
  if(!left||L.over){delete WV.legions[e.legion];const tot=Math.round((40+G.wave*5)*goldCut());UI.banner(L.over?"军团溃散！":"军团全灭！",`奶滴 +${tot}`);AU.sfx("jackpot");
   for(let i=0;i<10;i++){const a=rnd(0,TAU),s=rnd(50,130);WV.drops.push({x:e.x,y:e.y-6,v:Math.ceil(tot/10),t:0,vx:Math.cos(a)*s,vy:-rnd(80,160),z:-1,pop:.2,src:"elite"})}}}}catch(err){}return r}}
{const _ud=updDrops;updDrops=function(dt){if(RUN&&!PAUSE&&legionOn()){WV.lgT=(WV.lgT==null?rnd(14,22):WV.lgT)-dt;
  if(WV.lgT<=0){WV.lgT=legionGap(G.wave)*rnd(.9,1.1);if(!WV.legions||!Object.keys(WV.legions).length)try{spawnLegion()}catch(e){}}}
  if(WV)for(const e of WV.en){if(e.shT>0){e.shT-=dt;if(e.shT<=0)e.shield=0}}return _ud.apply(this,arguments)}}
// 画：军团长更大、头顶皇冠和血条；护盾气泡
{const _de=drawEnemy;drawEnemy=function(e){if(e.scale&&e.sp>=1){cx.save();cx.translate(e.x,e.y);cx.scale(e.scale,e.scale);cx.translate(-e.x,-e.y);_de.apply(this,arguments);cx.restore()}else _de.apply(this,arguments);
  try{if(e.shield>0&&vis(e.x,e.y,40)){cx.globalAlpha=.35+.1*Math.sin(TIME*6);cx.strokeStyle="#9FE8FF";cx.lineWidth=2;cx.beginPath();cx.arc(Math.round(e.x),Math.round(e.y-e.r*.8),e.r*(e.scale||1)+6,0,TAU);cx.stroke();cx.globalAlpha=.12;cx.fillStyle="#9FE8FF";cx.fill();cx.globalAlpha=1}
   if(e.cmd&&e.hp>0){const h=(ATLAS[e.E.spr]?ATLAS[e.E.spr][3]:24)*(e.scale||1),x=Math.round(e.x),y=Math.round(e.y-h-24);
    cx.fillStyle="#1D1A22";cx.fillRect(x-22,y,44,6);cx.fillStyle="#FF4A3A";cx.fillRect(x-21,y+1,Math.max(0,42*e.hp/e.max),4);
    cx.fillStyle="#1D1A22";cx.fillRect(x-7,y-11,14,9);cx.fillStyle="#FFD23E";cx.fillRect(x-6,y-6,12,3);cx.fillRect(x-6,y-10,2,4);cx.fillRect(x-1,y-10,2,4);cx.fillRect(x+4,y-10,2,4);
    txt("军团长",x,y-24,"#FFD23E","center",9)}}catch(err){}}}
// 1.9 的护卫线：军团护卫连军团长（eliteDraw 里按 e.link 画）

/* ---------- 样式 ---------- */
{const s=document.createElement("style");s.textContent=`.shop .dimn{margin-top:8px;font-size:18px;line-height:1.4;color:#FFB86B}`;document.head.appendChild(s)}

/* ---------- 信箱 ---------- */
if(typeof LETTERS!=="undefined")LETTERS.unshift({id:"v20",t:"2.0：精英军团来了！",p:[
 "<b>精英军团</b>：第 18 波起，一个头戴皇冠的<b>军团长</b>会带着 6 只精英出现。军团长每 6 秒给全军团套<b>护盾</b>，身边的成员更痛；两只护卫用白线替它挡一半伤害，两只奶妈专门给它回血，还有加速和召唤；成员倒下，军团长会叫新的精英来<b>补位</b>。",
 "<b>怎么打</b>：先拆护卫和奶妈，再集火军团长。军团长一倒，全军团<b>军心大乱</b>——护盾消失、晕 2 秒、不再配合。打掉有一大笔奶滴！",
 "<b>装备叠多了效果递减</b>：护甲、生命、生命恢复、吸血、闪避，同一项堆得越多，后面的效果越小。小店里会提示你哪项叠太多了，试试凑不同的组合吧。"]});

/* ---------- 2.0.1：修「出发」底栏在 iPhone B站 里跑到屏幕中间 ----------
   原来 .goBar 用 position:sticky 贴底，但整个舞台被 transform 缩放过，iOS 会把贴底位置算错。
   改成 absolute，滚动时用 translateY 跟着滚动距离，始终停在可见区域底部。 */
function pinGo(){const l=document.querySelector(".layer.pick");if(!l)return;const g=l.querySelector(".goBar");if(!g)return;
 if(!g.dataset.pin){g.dataset.pin=1;const cs=getComputedStyle(l);g.style.cssText+=`;position:absolute;top:auto;bottom:0;left:${cs.paddingLeft};right:${cs.paddingRight};width:auto;z-index:5`}
 g.style.transform=`translateY(${l.scrollTop}px)`}
{const _pp=UI.prep;UI.prep=function(){const r=_pp.apply(this,arguments);try{const l=document.querySelector(".layer.pick");if(l&&!l.dataset.pinOn){l.dataset.pinOn=1;l.addEventListener("scroll",pinGo,{passive:true});new MutationObserver(pinGo).observe(l,{childList:true,subtree:true})}pinGo()}catch(e){}return r}}
{const s=document.createElement("style");s.textContent=`.layer.pick::after{content:"";display:block;height:200px}`;document.head.appendChild(s)}
