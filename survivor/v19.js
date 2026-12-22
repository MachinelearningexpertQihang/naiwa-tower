/* ===================== 奶蛙幸存者 1.9 =====================
   1) 精英配合技：每个词条除了自己的本事，还会帮身边的同伴
      坚硬·护卫：白色光线连着最近的一只精英，那只受到的伤害减半（先打坚硬的，线才断）
      治疗·奶妈：优先给精英回血，回得更多
      疾速·鼓舞：身边一圈的怪都加速 25%
      召唤·点兵：身边有别的精英时，召出来的小怪带上那只精英的词条
      分裂·传承：裂出来的小怪继承附近精英的词条
      自爆·殉爆：炸到别的精英不伤它们，反而让它们狂暴 5 秒（变红、更快、更痛）
   2) 精英小队：第 12 波起，一次来 2～3 只词条互补的精英；小队里死一只，剩下的狂暴；全灭额外给奖励
   3) 结算页「这局的奶滴从哪来」
   4) 省电模式更省（粒子更少、伤害数字更少）
   5) 安迪的高级抽奖：第 8 波起，花一大笔奶滴抽一件史诗/传说
   6) B站 里顶部让位：状态栏和右上角胶囊按钮不再挡血条、波数、小地图 */

/* ---------- 工具 ---------- */
const isElite=e=>!!(e&&e.af&&e.af.length&&e.hp>0);
function liteAffix(m,k){m.af=[k];m.lite=1;m.afT=rnd(0,1);m.hp*=1.5;m.max=m.hp;if(k==="fast")m.spd*=1.4;return m}
function rage(e,t){if(!e||e.hp<=0)return;if(!(e.rageT>0)){e.dmg0=e.dmg;e.dmg=Math.ceil(e.dmg*1.3)}e.rageT=Math.max(e.rageT||0,t);WV.fx.push({ring:1,x:e.x,y:e.y-6,r:26,t:.3,T:.3})}
function rageTick(dt){for(const e of WV.en){if(e.rageT>0){e.rageT-=dt;if(e.rageT<=0&&e.dmg0){e.dmg=e.dmg0;e.dmg0=0}}if(e.hasteT>0)e.hasteT-=dt}}

/* ---------- 1) 配合技 ---------- */
eliteTick=function(dt){rageTick(dt);const now=TIME;
 for(const e of WV.en){if(!isElite(e))continue;e.afT-=dt;e.auT=(e.auT||0)-dt;
  // 持续光环：鼓舞、护卫，每 0.3 秒刷新一次
  if(e.auT<=0){e.auT=.3;
   if(has(e,"fast"))near(e.x,e.y,95,o=>{if(o!==e&&o.hp>0)o.hasteT=.5});
   if(has(e,"tough")&&!e.lite){let best=null,bd=170;for(const o of WV.en){if(o===e||!isElite(o)||has(o,"tough"))continue;const d=hyp(o.x-e.x,o.y-e.y);if(d<bd){bd=d;best=o}}e.link=best;if(best)best.guardUntil=now+.45}}
  if(e.afT>0)continue;
  if(has(e,"heal")){e.afT=2;let n=0;const L=[];near(e.x,e.y,100,o=>{if(o!==e&&o.hp>0&&o.hp<o.max&&canHeal(o))L.push(o)});L.sort((a,b)=>(isElite(b)?1:0)-(isElite(a)?1:0));
   for(const o of L){if(n>=6)break;o.healAt=now+1.8;o.hp=Math.min(o.max,o.hp+o.max*(o.cmd?.03:isElite(o)?.15:.12));n++;WV.fx.push({x:o.x,y:o.y-10,vx:0,vy:-30,t:.4,c:"#9AE38A",sz:2})}if(n)WV.fx.push({ring:1,x:e.x,y:e.y-6,r:100,t:.35,T:.35})}
  else if(has(e,"summon")){e.afT=4.5;if(WV.en.length+WV.warn.length<170){let buddy=null;near(e.x,e.y,150,o=>{if(!buddy&&o!==e&&isElite(o)&&!o.lite){const k=o.af.find(k=>k!=="summon"&&k!=="split");if(k)buddy=k}});
    for(let i=0;i<2;i++){const a=rnd(0,TAU),x=clamp(e.x+Math.cos(a)*30,14,WW-14),y=clamp(e.y+Math.sin(a)*30,14,WH-14);if(solidAt(x,y,8))continue;
     if(buddy){const m=enemyOf("dog",x,y);m.noEl=1;delete m.af;liteAffix(m,buddy);m.sp=1;WV.en.push(m);poof(x,y-4,6,AFX[buddy].c)}else WV.warn.push({x,y,t:.7,T:.9,k:"dog"})}}}
  else e.afT=1}};
// 护卫：被连着的精英受到的伤害减半
{const _he=hitEnemy;hitEnemy=function(e,dmg){if(e&&e.guardUntil>TIME)arguments[1]=arguments[1]*.5;return _he.apply(this,arguments)}}

/* ---------- 2) 精英小队 ---------- */
const SQUADS=[
 {k:"wall",n:"铁壁组",d:"坚硬护着治疗——先打坚硬的！",m:[["cat","tough"],["cat","tough"],["dog","heal"]],w:10},
 {k:"rush",n:"冲锋组",d:"加速冲过来自爆，拉开距离！",m:[["dog","fast"],["dog","fast"],["purple","bomb"],["dog","bomb"]],w:10},
 {k:"army",n:"兵团组",d:"召唤一堆加速小怪——先打召唤的！",m:[["cat","summon"],["cat","tough"],["dog","heal"],["dog","fast"]],w:13},
 {k:"undead",n:"不死组",d:"越打越多——先打治疗的！",m:[["cat","split"],["cat","split"],["dog","heal"]],w:13},
 {k:"gun",n:"炮手组",d:"轮流朝你开火，别站着不动！",m:[["cat","tough"],["purple","summon"],["purple","split"],["dog","bomb"]],w:15}];
let SQID=1;
function squadGap(w){return Math.max(9,25-(w-10)*1.1)}
function spawnSquad(){const w=G.wave,pool=SQUADS.filter(s=>w>=s.w),S=pick(pool);const id=SQID++;
 const a=rnd(0,TAU),_at=WV._at,cx0=_at?_at.x:clamp(P.x+Math.cos(a)*190,40,WW-40),cy0=_at?_at.y:clamp(P.y+Math.sin(a)*230,40,WH-40);let n=0;
 const M=[...S.m];if(w>=17)M.push(["cat","tough"]);if(w>=23)M.push(["dog","fast"]);
 M.forEach(([k,af],i)=>{const x=clamp(cx0+(i-1)*26,14,WW-14),y=clamp(cy0+rnd(-12,12),14,WH-14);if(solidAt(x,y,10)||!ENEMIES[k])return;
  const e=enemyOf(k,x,y);e.noEl=1;const s0=e.spd,h0=e.hp;makeElite(e);e.af=[af];e.spd=s0*(af==="fast"?1.55:1);e.hp=e.max=h0*3.5*(af==="tough"?1.2:1)*sqPow(w);e.dmg=Math.ceil(e.dmg*1.25);e.sk=rnd(1.4,3.4);e.squad=id;e.sp=1;WV.en.push(e);poof(x,y-6,12,AFX[af].c);n++});
 if(n){WV.squads=WV.squads||{};WV.squads[id]={S,left:n};AU.sfx("elitedie");UI.banner("精英小队："+S.n+"！",S.d);shake(3)}}
{const _k=kill;kill=function(e,w){const r=_k.apply(this,arguments);try{if(RUN&&WV&&!WV.done){
  // 殉爆：自爆精英炸到的同伴狂暴
  if(has(e,"bomb"))for(const o of WV.en)if(o!==e&&isElite(o)&&hyp(o.x-e.x,o.y-e.y)<72)rage(o,5);
  // 小队：死一只剩下的狂暴；全灭给奖励
  if(e.squad&&WV.squads&&WV.squads[e.squad]){const q=WV.squads[e.squad];q.left--;
   if(q.left>0){for(const o of WV.en)if(o.squad===e.squad&&o.hp>0)rage(o,6)}
   else{delete WV.squads[e.squad];const tot=Math.round((12+G.wave*2)*goldCut());UI.banner("小队全灭！",`奶滴 +${tot}`);AU.sfx("jackpot");
    for(let i=0;i<6;i++){const a=rnd(0,TAU),s=rnd(40,100);WV.drops.push({x:e.x,y:e.y-6,v:Math.ceil(tot/6),t:0,vx:Math.cos(a)*s,vy:-rnd(80,140),z:-1,pop:.2,src:"elite"})}}}
  // 传承：分裂出的小怪带上附近精英的词条
  if(has(e,"split")&&!e.lite){let k=null;near(e.x,e.y,160,o=>{if(!k&&o!==e&&isElite(o)&&!o.lite){k=o.af.find(a=>a!=="split"&&a!=="summon")||null}});
   if(k){let c=0;for(const m of WV.en){if(c>=3)break;if(m.k===e.k&&!m.af&&m.noEl&&hyp(m.x-e.x,m.y-e.y)<22){liteAffix(m,k);c++}}}}
 }}catch(_){}return r}}
{const _ud=updDrops;updDrops=function(dt){if(RUN&&!PAUSE&&G&&WV&&!WV.done&&G.wave>=10&&!isBossWave(G.wave)){WV.sqT=(WV.sqT==null?rnd(8,14):WV.sqT)-dt;
  if(WV.sqT<=0){WV.sqT=squadGap(G.wave)*rnd(.85,1.15);if(liveElites()<eliteCap(G.wave)+5)try{spawnSquad()}catch(e){}}}return _ud.apply(this,arguments)}}

/* 画：护卫光线、鼓舞风圈、狂暴红光、词条字 */
eliteDraw=function(){
 for(const e of WV.en){if(!isElite(e))continue;
  if(e.link&&e.link.hp>0&&has(e,"tough")){const o=e.link;cx.globalAlpha=.55+.25*Math.sin(TIME*8);cx.strokeStyle="#FFFFFF";cx.lineWidth=2;cx.beginPath();cx.moveTo(Math.round(e.x),Math.round(e.y-10));cx.lineTo(Math.round(o.x),Math.round(o.y-10));cx.stroke();
   cx.strokeStyle="#C9C3D6";cx.lineWidth=1;cx.beginPath();cx.arc(Math.round(o.x),Math.round(o.y-8),o.r+4,0,TAU);cx.stroke();cx.globalAlpha=1}
  if(has(e,"fast")&&vis(e.x,e.y,100)){cx.globalAlpha=.18+.08*Math.sin(TIME*5);cx.strokeStyle="#6FD3FF";cx.lineWidth=2;cx.beginPath();cx.ellipse(Math.round(e.x),Math.round(e.y),95,57,0,0,TAU);cx.stroke();cx.globalAlpha=1}}
 for(const e of WV.en){if(e.rageT>0&&vis(e.x,e.y,30)){cx.globalAlpha=.35+.2*Math.sin(TIME*14);cx.fillStyle="#FF3A3A";cx.beginPath();cx.ellipse(Math.round(e.x),Math.round(e.y-6),e.r+5,e.r+3,0,0,TAU);cx.fill();cx.globalAlpha=1}
  if(!e.af||!vis(e.x,e.y,30))continue;const h=ATLAS[e.E.spr]?ATLAS[e.E.spr][3]:24;
  e.af.forEach((k,i)=>txt(AFX[k].n,Math.round(e.x)+(e.af.length>1?(i?13:-13):0),Math.round(e.y-h-15),e.rageT>0?"#FF5A5A":AFX[k].c,"center",8))}};

/* ---------- 3) 奶滴来源 ---------- */
function srcAdd(k,v){if(!G||!v)return;G.src=G.src||{};G.src[k]=(G.src[k]||0)+v}
// 精英掉的奶滴打上标记
{const _k=kill;kill=function(e,w){const n0=WV?WV.drops.length:0;const r=_k.apply(this,arguments);try{if(e&&e.E&&(e.E.elite||e.E.boss)&&WV)for(let i=n0;i<WV.drops.length;i++)if(!WV.drops[i].src)WV.drops[i].src=e.E.boss?"boss":"elite"}catch(_){}return r}}
const SRC_N={kill:"打怪",elite:"精英",boss:"首领",mis:"任务 · 幸存者",interest:"利息",egg:"金蛋 · 事件",sell:"卖东西"};
{const _ov=UI.over;UI.over=function(win){_ov.apply(this,arguments);try{const S=G.src||{},tot=Object.values(S).reduce((a,b)=>a+b,0);if(!tot)return;const box=$(".over .wdmg");if(!box)return;
  const rows=Object.entries(S).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
  box.insertAdjacentHTML("afterend",`<div class="wdmg f-panel src"><div class="wdh">这局的奶滴从哪来 · 共 ${tot}</div>${rows.map(([k,v])=>`<div class="wdr"><span>${SRC_N[k]||k}</span><div class="bar3"><b style="width:${v/tot*100}%;background:#F2C14E"></b></div><em>${v}</em></div>`).join("")}<div class="wdr"><span>打倒精英</span><em>${G.eliteKills||0} 只</em></div><div class="wdr"><span>最高狂热</span><em>×${(G.feverMax||1).toFixed(1)}</em></div></div>`)}catch(e){}}}
{const _k=kill;kill=function(e,w){if(e&&e.af)G.eliteKills=(G.eliteKills||0)+1;const r=_k.apply(this,arguments);try{G.feverMax=Math.max(G.feverMax||1,frenzyMul())}catch(_){}return r}}

/* ---------- 4) 卡了更省：游戏本来就会自动开省电模式（设置里的「自动省电」）；1.9 让省电模式更狠——粒子上限更低、伤害数字只留大的 ---------- */
{const _ud=updDrops;updDrops=function(dt){if(SET.lite&&WV&&WV.fx.length>160)WV.fx.splice(0,WV.fx.length-160);return _ud.apply(this,arguments)}}
{const _tx=addTx;addTx=function(x,y,s,c,big){if(SET.lite&&!big&&WV&&WV.en.length>30&&Math.random()<.7)return;return _tx.apply(this,arguments)}}

/* ---------- 5) 安迪的高级抽奖 ---------- */
function lotteryCost(){return Math.round(ITEM_PRICE[4]*waveMul()*lateMul(4)*1.4*Math.pow(1.5,G.lot||0))}
function lotteryRoll(){const T=Math.random()<.35?4:3;const rt=rollTier;rollTier=()=>T;let o;try{o=rollOffer()}finally{rollTier=rt}if(o.type==="w")o.t=T;o.price=0;o.full=0;o.lot=1;return o}
{const _sd=UI.shopDraw;UI.shopDraw=function(say,anim){_sd.apply(this,arguments);try{if(!G||G.wave<8)return;const row=$(".shop .row");if(!row||row.querySelector("#lot"))return;const c=lotteryCost();
  const b=h(`<button class="pb f-${G.money<c?"dark":"btn"} sm" id="lot">高级抽奖 ${c}${drop()}</button>`);row.insertBefore(b,row.querySelector(".tip"));
  b.onclick=()=>{const c=lotteryCost();if(G.money<c){AU.sfx("no");UI.shopDraw(`高级抽奖要 ${c} 奶滴哦，史诗起步，35% 出传说！`);return}
   G.money-=c;G.lot=(G.lot||0)+1;const o=lotteryRoll();let i=G.offers.findIndex(x=>!x);if(i<0){G.offers.push(o);i=G.offers.length-1}else G.offers[i]=o;
   AU.sfx(o.t===4?"jackpot":"reroll");UI.shopDraw(o.t===4?"传说！！！手气太好了吧！点它拿走～":"史诗！点它拿走～",true)}}catch(e){}}}
// 抽中的东西免费拿，一家店里抽奖价越抽越贵，下一波重置
{const _sh=UI.shop;UI.shop=function(){if(G)G.lot=0;return _sh.apply(this,arguments)}}

/* ---------- 6) B站 里顶部让位 ---------- */
const IN_BILI=/BiliApp|bili-universal|bilibili/i.test(navigator.userAgent);
function safeTop(){try{const d=document.createElement("div");d.style.cssText="position:fixed;top:0;padding-top:env(safe-area-inset-top,0px)";document.body.appendChild(d);const v=parseFloat(getComputedStyle(d).paddingTop)||0;d.remove();return v}catch(e){return 0}}
function hudShift(){const st=$("#stage");if(!st)return;const m=/scale\(([\d.]+)\)/.exec(st.style.transform||"");const k=m?+m[1]:1;
 const bili=IN_BILI||!!window.toy;const css=bili?Math.max(safeTop(),44)+62:safeTop();
 // 舞台比屏幕矮时（上下有空），空出来的部分先抵掉
 const gap=Math.max(0,(innerHeight-st.offsetHeight*k)/2);const px=Math.max(0,css-gap)/k;document.documentElement.style.setProperty("--hudT",Math.round(px)+"px")}
{const _f=fit;fit=function(){_f.apply(this,arguments);try{hudShift()}catch(e){}}}
setTimeout(()=>{try{hudShift()}catch(e){}},300);setTimeout(()=>{try{hudShift()}catch(e){}},1800);
{const s=document.createElement("style");s.textContent=`.hud{top:var(--hudT,0px)!important}.goal,.mis,.acht{margin-top:var(--hudT,0px)}.over .src .wdr span{min-width:7em}.over .src .wdr em{min-width:3em;text-align:right}`;document.head.appendChild(s)}

/* ---------- 1.9.1：中后期更难 ---------- */
/* 怪更肉：第 10 波起血量每波 ×1.05（第 15 波 +34%，第 20 波 +71%，第 25 波 +118%）；首领不变 */
/* 怪更痛：第 12 波起伤害每波 ×1.04（第 20 波 +37%，第 30 波 +103%） */
function hpUp(w){return w<10?1:Math.pow(1.05,w-9)}
function dmgUp(w){return w<12?1:Math.pow(1.04,w-11)}
{const _eo=enemyOf;enemyOf=function(k){const e=_eo.apply(this,arguments);try{if(G&&!e.E.boss&&!e.E.mini){const w=G.wave;e.hp*=hpUp(w);e.max=e.hp;e.dmg=Math.max(1,Math.round(e.dmg*dmgUp(w)))}}catch(_){}return e}}
{const _eb=ebullet;ebullet=function(x,y,ux,uy,sp,dmg,kind){if(G)arguments[5]=Math.round(dmg*dmgUp(G.wave));return _eb.apply(this,arguments)}}
/* 吸血上限：每秒最多回几次血。前 9 波基本不限；第 10 波起每秒最多 4 次，之后每波少一点，最低每秒 1.5 次 */
const STL={tok:6,last:0};
function stealRate(w){return w<10?20:Math.max(1.5,4-(w-10)*.15)}
function stealOk(){const now=performance.now()/1000,r=stealRate(G.wave||1);STL.tok=Math.min(r*1.5,STL.tok+(now-STL.last)*r);STL.last=now;if(STL.tok>=1){STL.tok-=1;return true}return false}

/* ---------- 信箱 ---------- */
if(typeof LETTERS!=="undefined")LETTERS.unshift({id:"v19",t:"1.9：精英会配合了！",p:[
 "<b>中后期精英更多</b>：第 10 波约 8%，第 20 波 20%，无尽最高 32%，同屏最多 16 只。",
 "<b>精英配合技</b>：坚硬会用白线<b>护卫</b>一只同伴（伤害减半，先打坚硬的！）；治疗优先奶精英；疾速给身边的怪<b>加速</b>；召唤出来的小怪会带上同伴的词条；分裂出来的小怪也会继承；自爆炸到同伴会让它们<b>狂暴</b>。",
 "<b>精英小队</b>：第 12 波起，铁壁组、冲锋组、兵团组、不死组成队出现。小队里死一只剩下的会狂暴，全灭额外给奶滴。",
 "<b>奶滴不再爆炸</b>：精英掉落减半，第 7 波起普通掉落随波数慢慢变少。第 8 波起小店有<b>安迪的高级抽奖</b>，花一大笔奶滴抽史诗/传说。",
 "<b>其他</b>：结算页能看到奶滴从哪来；奶滴不再一闪一闪；省电模式更省；在 B站 里顶部不再被挡住。"]});
if(typeof LETTERS!=="undefined")LETTERS.unshift({id:"v191",t:"1.9.1：后期更硬核",p:[
 "<b>怪更肉</b>：第 10 波起怪的血量每波多 5%，第 20 波大约 1.7 倍。",
 "<b>怪更痛</b>：第 12 波起怪的伤害每波多 4%，第 20 波大约 1.4 倍，子弹也一样。",
 "<b>吸血有上限了</b>：第 10 波起每秒最多回 4 次血，越往后越少（最低 1.5 次），站着不动吸血扛不住啦。",
 "<b>后期升级更慢</b>：15 级以后每级要的经验更多。"]});
