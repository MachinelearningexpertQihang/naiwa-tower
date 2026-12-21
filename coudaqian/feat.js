/* ===================== 奶蛙牌：凑大钱 1.0 · 演出 / 账本 / 安迪决战 / 任务成就 / 每日牌桌 / 装扮 ===================== */

/* ---------- 1. 大牌型演出：牌飞到中间、倍率一层层乘上去、砸进账本 ---------- */
let SHOW_T=0;
UI.showcase=function(r){const now=performance.now();if(now-SHOW_T<6000&&!r.manual)return;if($("#ov").className==="on")return;SHOW_T=now;
 const f=$("#felt"),p=rel(f),hot=hotOf(r.cs,r.t),cs=r.cs.filter(c=>hot.has(c.id)).slice(0,7);if(!cs.length)return;
 const mid=r.L-r.bL-r.hL,box=h(`<div class="show" style="left:${p.x}px;top:${p.y}px;width:${p.w}px;height:${p.h}px">
  <div class="shCards">${cs.map((c,i)=>cardH(c,{w:118,i,cls:"in still"})).join("")}</div>
  <div class="shMath"><span class="m0">牌面 <b>${F(r.bL)}</b></span><span class="m1">× ${HANDS[r.t].n} <b>${F(r.hL)}</b></span><span class="m2">× 加成 <b>${F(mid)}</b></span></div>
  <div class="shTot">+${F(r.L)}</div></div>`);
 $("#fx").appendChild(box);AU.duck&&AU.duck();AU.sfx("big");
 setTimeout(()=>AU.sfx("trips"),420);setTimeout(()=>AU.sfx("pair"),760);setTimeout(()=>{AU.sfx("huge");AU.voice(r.t>=HI.five?"laugh":"big");UI.coins(f,14)},1100);
 setTimeout(()=>{box.classList.add("out");setTimeout(()=>box.remove(),400)},2100)};

/* ---------- 2. 翻牌手感：牌从牌堆里发出来；手动点会轻震 ---------- */
{const _d=UI.drawHand;UI.drawHand=function(T,anim,hot){_d.apply(this,arguments);const e=$("#sl"+T.i);if(!e)return;
 let dk=e.querySelector(".deck");if(!dk){dk=h(`<div class="deck"><i></i><i></i><i></i><span></span></div>`);e.appendChild(dk)}
 dk.querySelector("span").textContent=T.deck.length;
 if(anim&&!LIGHT(T)){const dx=dk.offsetLeft+dk.offsetWidth/2;e.querySelectorAll(".hand .cw").forEach(c=>{c.style.setProperty("--dx",(dx-(c.offsetLeft+c.parentNode.offsetLeft+c.offsetWidth/2))+"px")})}}}
/* 1.1.2：5 张桌以上时，没选中的桌子用轻量发牌动画（不做 3D 翻转、不量位置），手机上不卡 */
function LIGHT(T){return G.tables.length>=5&&T.i!==SEL}
{const _l=UI.layout;UI.layout=function(){const r=_l.apply(this,arguments);document.body.classList.toggle("many",!!G&&G.tables.length>=5);return r}}
{const _d=UI.drawHand;UI.drawHand=function(T,anim,hot){_d.apply(this,arguments);if(anim&&LIGHT(T)){const e=$("#sl"+T.i);e&&e.querySelectorAll(".hand .cw.in").forEach(c=>{c.classList.remove("in");c.classList.add("in2")})}}}
{const _c=UI.coins;UI.coins=function(el,n){if(G.tables.length>=5)n=Math.min(n,2);return _c.call(this,el,n)}}
{const _o=UI.onFlip;UI.onFlip=function(r,manual){_o.apply(this,arguments);if(manual){try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}}
 if(r.t>=HI.quads)UI.showcase(Object.assign({},r,{manual}));QS.on(r,manual);if(G.boss)BOSS.hit(r)}}

/* ---------- 3. 账本中间：下一个目标 / 最赚钱的牌型 / 最近一次大牌型 ---------- */
/* 下一个要追的牌型：没翻出过的里面最小的那个，手牌不够就提示去加牌 */
const MINC={high:1,pair:2,two:4,trips:3,straight:5,flush:5,full:5,quads:4,sflush:5,five:5,ffive:5,six:6,seven:7,fseven:7,eight:8,nine:9,royal:9};
function nextHandH(){let n=-1;for(let i=1;i<HANDS.length;i++)if(!G.seen[i]){n=i;break}if(n<0)return"";const H_=HANDS[n],need=MINC[H_.k]||5,mx=Math.max(...G.tables.map(T=>T.hand));
 return`<div class="lgN"><small>下一个牌型</small><b class="gd">${H_.n} · ×${fmt(Math.log10(H_.m))}</b>${need>mx?`<div class="lgTip">要 ${need} 张牌，先给牌桌加牌</div>`:`<div class="lgTip">多翻几次，它会来的</div>`}</div>`}
UI.info=function(){const L=$("#lgX");if(!L)return;
 let nx=null;for(const u of UPS){const lv=upLv(u.id);if(lv<u.max&&reqOk(u,upLv)){const c=costUp(u,lv);if(!nx||c<nx.c)nx={n:u.n,c}}}
 for(const T of G.tables)if(T.hand<handCap()){const c=costHand(T);if(!nx||c<nx.c)nx={n:`${T.i+1}号桌加一张牌`,c}}
 const k=nx?Math.max(0,Math.min(1,G.money===Z?0:Math.pow(10,G.money-nx.c))):0;
 let best=-1,bv=Z;const hl=G.stats.hl||{};for(const t in hl)if(hl[t]>bv){bv=hl[t];best=+t}
 const bl=G.stats.bigLast;
 L.innerHTML=`<div class="lgN"><small>下一个能买</small><b>${nx?nx.n:"都买齐了"}</b>${nx?`<div class="bar"><i style="transform:scaleX(${k})"></i><em>${F(nx.c)}</em></div>`:""}</div>
  <div class="lgN"><small>最赚钱的牌型</small><b>${best>=0?`${HANDS[best].n} · 共 ${F(bv)}`:"还没有"}</b></div>
  ${nextHandH()}
  ${bl?`<div class="lgN"><small>最近一次大牌型</small><b class="gd">${HANDS[bl.t].n} +${F(bl.L)}</b></div>`:""}
  ${QS.html()}`};
{const _l=UI.ledger;UI.ledger=function(){_l();$("#lgL").insertAdjacentHTML("beforebegin",`<div class="lgX" id="lgX"></div>`)}}

/* ---------- 5. 任务（3 个）和成就 ---------- */
const QS={
 ensure(){G.quests=G.quests||[];while(G.quests.length<3){const T=pick(QUESTS),lv=Math.min(2,Math.floor(Math.max(0,G.lifeAll)/12));if(G.quests.some(q=>q.k===T.k)&&G.quests.length<QUESTS.length)continue;G.quests.push({k:T.k,n:T.v[lv],p:0,lv})}},
 add(k,n){if(!G.quests||G.tut<3)return;let done=false;for(const q of G.quests)if(q.k===k&&q.p<q.n){q.p=Math.min(q.n,q.p+(n||1));if(q.p>=q.n)done=true}if(done)this.pay()},
 pay(){for(let i=G.quests.length-1;i>=0;i--){const q=G.quests[i];if(q.p>=q.n){const L=Math.max(G.ips,0)+Math.log10(60*(q.lv+1)*2);earn(L);G.stats.quest=(G.stats.quest||0)+1;AU.sfx("gift");UI.banner("任务完成！",`+${F(L)} 奶滴`,1500);UI.log(`<b>任务完成 +${F(L)}</b>`);G.quests.splice(i,1)}}this.ensure()},
 on(r,manual){this.add("flip");if(r.t>=1)this.add("pair");if(r.t>=3)this.add("trips");if(manual)this.add("tap")},
 html(){if(!G.quests||G.tut<3)return"";return`<div class="lgQ"><small>任务 · 做完自动领奖</small>${G.quests.map(q=>{const T=QUESTS.find(x=>x.k===q.k);return`<p><span>${T.n.replace("{n}",q.n)}</span><em>${q.p}/${q.n}</em></p>`}).join("")}</div>`}};
const ACH={check(){G.ach=G.ach||{};for(const[a,n,d,f]of ACHS){if(G.ach[a])continue;let ok=false;try{ok=f(G)}catch(e){}if(ok){G.ach[a]=1;AU.sfx("unlock");UI.achToast(n,d);UI.log(`<b>成就：${n}</b>`)}}}};
UI.achToast=function(n,d){const t=h(`<div class="achT"><b>🏆 ${n}</b><small>${d} · 收益 +2%</small></div>`);$("#fx").appendChild(t);setTimeout(()=>{t.classList.add("out");setTimeout(()=>t.remove(),400)},2400)};
/* 远征完成、升级都算进任务 */
{const _a=acceptCard;acceptCard=function(){G.stats.exp=(G.stats.exp||0)+1;QS.add("exp");return _a.apply(this,arguments)};
 const _ds=destroyCard;destroyCard=function(){G.stats.exp=(G.stats.exp||0)+1;QS.add("exp");return _ds.apply(this,arguments)};
 const _m=mergeCards;mergeCards=function(){const r=_m.apply(this,arguments);if(r){G.stats.exp=(G.stats.exp||0)+1;QS.add("exp")}return r};
 const _b=buyUp;buyUp=function(){const r=_b.apply(this,arguments);if(r)QS.add("buy");return r};
 const _h=buyHand;buyHand=function(){const r=_h.apply(this,arguments);if(r)QS.add("buy");return r};
 const _au=buyAuto;buyAuto=function(){const r=_au.apply(this,arguments);if(r)QS.add("buy",r);return r};
 const _mm=buyMast;buyMast=function(){const r=_mm.apply(this,arguments);if(r)QS.add("buy");return r}}
CB.grow=function(T,c){UI.log(`${T.i+1}号桌的成长牌长成了 <b>${rankName(c.r)}</b>`);if(c.r>=14)UI.banner("成长牌长大了！",`变成了 ${rankName(c.r)}`,1500)};

/* ---------- 4. 安迪决战 ---------- */
const BOSS={
 can(){return G.debt>=DEBTS.length},
 start(){const round=(G.bossRound||0)+1;const hp=G.lifeAll+Math.log10(3)+(round-1)*8;G.boss={hp,max:hp,ph:1,round};AU.music("boss");AU.voice("andi");UI.say(pick(ANDI_BOSS.start),4000);UI.side();UI.bossBar();UI.log(`<b>安迪决战 · 第 ${round} 轮</b>`)},
 hit(r){const B_=G.boss;if(!B_)return;let d=r.L+(r.t>=HI.quads?Math.log10(5):0)+(B_.ph===3?1:0);B_.hp=B.sub(B_.hp,d);
  const k=B_.hp===Z?0:Math.pow(10,B_.hp-B_.max);
  if(B_.ph===1&&k<.6){B_.ph=2;UI.say(pick(ANDI_BOSS.p2),3500);AU.sfx("freeze");for(const T of G.tables)if(Math.random()<.35)T.frozen=12;UI.slotHeads()}
  if(B_.ph===2&&k<.2){B_.ph=3;UI.say(pick(ANDI_BOSS.p3),3500);G.buffs.push({n:"狂欢",m:10,t:60,c:"p"});UI.banner("狂欢模式！","收入 ×10，伤害也变大了",1800)}
  if(Math.random()<.12){const a=$("#andi");if(a){a.classList.remove("hurt");void a.offsetWidth;a.classList.add("hurt")}if(Math.random()<.3)UI.say(pick(ANDI_BOSS.hit),1200)}
  if(B_.hp===Z||B_.hp<=B_.max-30)this.win();UI.bossBar()},
 win(){const B_=G.boss;G.boss=null;G.bossRound=B_.round;G.stats.bossWin=(G.stats.bossWin||0)+1;G.crowns+=5;G.crownsGot+=5;AU.sfx("stamp");AU.laugh();UI.side();
  UI.ov(`<div class="box wide"><img class="andiP" src="${PX("an")}"><h2>${B_.round===1?"你赢了！奶蛙自由了！":`第 ${B_.round} 轮也赢了！`}</h2><div class="stampU">赎身</div><p>${pick(ANDI_BOSS.lose)}</p>
   <p>奖励：<b>5 顶奶蛙王冠</b>（永久收入 ×${Math.pow(10,CFG.crownM*5).toFixed(0)}）</p><p class="note" style="text-align:center">安迪说下一轮他会更硬（血量 ×1 亿），想打随时来。</p>
   <p class="note" style="text-align:center">奶蛙牌：凑大钱 · 奶蛙工作室 · 谢谢你一路翻到这里</p><div class="btns"><button class="pbtn" id="ovX">继续凑钱</button></div></div>`);$("#ovX").onclick=UI.close;AU.music("rich");LBX.submitAll();save()}};
UI.bossBar=function(){const a=$("#andi");if(!a)return;let b=a.querySelector(".bossHp");const B_=G.boss;if(!B_){b&&b.remove();return}
 if(!b){b=h(`<div class="bossHp"><i></i><em></em></div>`);a.appendChild(b)}const k=B_.hp===Z?0:Math.max(0,Math.pow(10,B_.hp-B_.max));b.firstChild.style.transform=`scaleX(${k})`;b.lastChild.textContent=`安迪 ${F(B_.hp)}`};
{const _s=UI.side;UI.side=function(){_s();if(BOSS.can()&&!G.boss){const m=$("#side .menu");const b=h(`<button class="pbtn v ready" data-m="boss"><img src="${PX("an")}">决战安迪</button>`);m.insertBefore(b,m.firstChild);
  b.onclick=()=>{AU.sfx("ui");UI.ov(`<div class="box"><img class="andiP" src="${PX("an")}"><h2>决战安迪</h2><p>债都还清了，可安迪还是不放人。</p><p>决战期间每一次翻牌赚到的奶滴，都会变成打在安迪身上的伤害；四条以上暴击 ×5。</p><p>安迪血量：<b>${F(G.lifeAll+Math.log10(3)+(G.bossRound||0)*8)}</b></p><div class="btns"><button class="pbtn w" id="ovX">再攒攒</button><button class="pbtn r" id="ok">开打！</button></div></div>`);$("#ovX").onclick=UI.close;$("#ok").onclick=()=>{UI.close();BOSS.start()}}}
 if(G.boss)UI.bossBar()}}

/* ---------- 6. 每日牌桌：所有人同一副牌，比谁先翻到 10 万 ---------- */
const DAILY={key(){const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()},
 deck(k){let s=k*9301+49297;const R_=()=>(s=(s*16807)%2147483647)/2147483647;const d=[];for(let i=0;i<24;i++){const r=2+Math.floor(R_()*13),q=R_()<.15?Math.floor(R_()*4)+1:0;d.push({id:9e6+i,s:Math.floor(R_()*4),r,q})}return d},
 open(){const k=this.key();if(!G.daily||G.daily.k!==k)G.daily={k,earn:0,t:0,flips:0,done:false};const D=G.daily,deck=this.deck(k);
  UI.openWin("daily",UI.winH(`每日牌桌 · ${String(k).slice(4,6)}月${String(k).slice(6)}日`));
  const B_=$("#pB");B_.innerHTML=`<p class="note">今天所有人都用这副 24 张的牌，每次翻 5 张，<b>手动</b>翻牌，看谁用最少的次数凑到 <b>10 万</b>。这里赚的分不算进你的奶滴。${G.dailyBest&&G.dailyBest.k===k?` 你今天最好：<b>${G.dailyBest.f} 次</b>`:""}</p>
   <div class="dyT" id="dyT"><div class="dyH" id="dyH"></div><div class="dyR" id="dyR"></div></div>
   <div style="display:flex;gap:16px;align-items:center"><div class="stat"><small>已凑</small><b id="dyE">${Math.floor(D.earn)}</b></div><div class="stat"><small>翻了几次</small><b id="dyF">${D.flips}</b></div><button class="pbtn r" id="dyGo" style="width:240px;height:70px;font-size:26px">${D.done?"今天完成了":"翻牌！"}</button><button class="pbtn w" id="dyRe" style="width:160px;height:70px">重来</button></div>`;
  const draw=(cs,t)=>{$("#dyH").innerHTML=(cs||[]).map((c,i)=>cardH(c,{w:110,i,cls:"in still"})).join("")||Array.from({length:5},()=>backH(110)).join("");if(cs)$("#dyR").textContent=`${HANDS[t].n} +${Math.round(cs.reduce((a,c)=>a+cardVal(c.r)*QUAL[c.q].m,0)*HANDS[t].m)}`};draw();
  $("#dyGo").onclick=()=>{if(D.done)return;const pool=deck.slice(),cs=[];for(let i=0;i<5;i++){const j=Math.floor(Math.random()*pool.length);cs.push(pool.splice(j,1)[0])}
   const t=evalHand(cs),v=cs.reduce((a,c)=>a+cardVal(c.r)*QUAL[c.q].m,0)*HANDS[t].m;D.earn+=v;D.flips++;AU.sfx(t>=3?"trips":t>=1?"pair":"flip");draw(cs,t);$("#dyE").textContent=Math.floor(D.earn);$("#dyF").textContent=D.flips;
   if(D.earn>=1e5){D.done=true;AU.sfx("win");AU.laugh();if(!G.dailyBest||G.dailyBest.k!==k||D.flips<G.dailyBest.f)G.dailyBest={k,f:D.flips};LBX.submitAll();UI.banner("每日牌桌完成！",`${D.flips} 次`,2000);$("#dyGo").textContent="今天完成了";save()}};
  $("#dyRe").onclick=()=>{G.daily={k,earn:0,t:0,flips:0,done:false};AU.sfx("ui");this.open()}}};

/* ---------- 7. 牌背 / 桌布 ---------- */
const achN=()=>Object.keys(G.ach||{}).length;
UI.dress=function(){const B_=$("#pB"),n=achN();G.dress=G.dress||{back:0,cloth:0};
 B_.innerHTML=`<p class="note">完成成就解锁牌背和桌布。现在 <b>${n}</b> / ${ACHS.length} 个成就。</p><div class="sec">牌背</div><div class="dressG">${BACKS.map((b,i)=>`<button class="dr${G.dress.back===i?" on":""}${n<b.need?" lock":""}" data-b="${i}"><i style="background:${b.bg}"></i><small>${n<b.need?`成就 ${b.need}`:b.n}</small></button>`).join("")}</div>
  <div class="sec">桌布（流动颜色）</div><div class="dressG">${CLOTHS.map((c,i)=>{const P=c.p<0?null:SWIRL.PAL[c.p];return`<button class="dr${G.dress.cloth===i?" on":""}${n<c.need?" lock":""}" data-c="${i}"><i style="background:${P?`linear-gradient(135deg,rgb(${P[0].map(x=>x*255|0)}),rgb(${P[1].map(x=>x*255|0)}))`:"conic-gradient(#de443b,#006bb4,#9a5cff,#ffc83d,#de443b)"}"></i><small>${n<c.need?`成就 ${c.need}`:c.n}</small></button>`}).join("")}</div>
  <div class="sec">成就</div><div class="achG">${ACHS.map(([a,nm,d])=>`<div class="ac${G.ach&&G.ach[a]?" on":""}"><b>${G.ach&&G.ach[a]?"🏆":"🔒"} ${nm}</b><small>${d}</small></div>`).join("")}</div>`;
 $$("#pB [data-b]").forEach(b=>b.onclick=()=>{const i=+b.dataset.b;if(n<BACKS[i].need)return AU.sfx("no");G.dress.back=i;applyDress();AU.sfx("buy");UI.dress()});
 $$("#pB [data-c]").forEach(b=>b.onclick=()=>{const i=+b.dataset.c;if(n<CLOTHS[i].need)return AU.sfx("no");G.dress.cloth=i;AU.sfx("buy");UI.dress()})};
function applyDress(){const d=G.dress||{back:0};document.documentElement.style.setProperty("--back",BACKS[d.back||0].bg)}
{const _dr=SWIRL.draw.bind(SWIRL);SWIRL.draw=function(now){if(G&&G.dress&&G.dress.cloth){const c=CLOTHS[G.dress.cloth];if(c&&c.p>=0){const keep=G.debt;G.debt=c.p;_dr(now);G.debt=keep;return}}_dr(now)}}

/* ---------- 8. 图鉴：每种牌型配示例牌，没打出过的是剪影；加「装扮」「每日」 ---------- */
const EXAMPLE={high:[[0,13],[1,9],[2,6],[3,4],[0,2]],pair:[[0,9],[1,9]],two:[[0,9],[1,9],[2,5],[3,5]],trips:[[0,7],[1,7],[2,7]],straight:[[0,5],[1,6],[2,7],[3,8],[0,9]],
 flush:[[1,3],[1,7],[1,9],[1,11],[1,13]],full:[[0,8],[1,8],[2,8],[0,4],[3,4]],quads:[[0,12],[1,12],[2,12],[3,12]],sflush:[[2,9],[2,10],[2,11],[2,12],[2,13]],five:[[0,14],[1,14],[2,14],[3,14],[0,14]],
 ffive:[[3,10],[3,10],[3,10],[3,10],[3,10]],six:[[0,11],[1,11],[2,11],[3,11],[0,11],[1,11]],seven:[[0,6],[1,6],[2,6],[3,6],[0,6],[1,6],[2,6]],fseven:[[1,14],[1,14],[1,14],[1,14],[1,14],[1,14],[1,14]],
 eight:[[0,13],[1,13],[2,13],[3,13],[0,13],[1,13],[2,13],[3,13]],nine:[[0,15],[1,15],[2,15],[3,15],[0,15],[1,15],[2,15],[3,15],[0,15]],royal:[[0,13],[0,14],[0,15],[0,16],[0,17]]};
UI.cdxPanel=function(){const S=G.stats,pt=S.play;UI.openWin("cdx",UI.winH("图鉴",`<div class="tabs"><button data-s="h" class="on">牌型</button><button data-s="d">装扮与成就</button><button data-s="y">每日牌桌</button></div>`));
 const show=s=>{$$(".wH .tabs button").forEach(b=>b.classList.toggle("on",b.dataset.s===s));if(s==="d")return UI.dress();if(s==="y"){UI.close();return DAILY.open()}
  $("#pB").innerHTML=`<div class="stats"><div class="stat"><small>历史总收入</small><b>${F(G.lifeAll)}</b></div><div class="stat"><small>一共翻牌</small><b>${nf(S.flips)}</b></div><div class="stat"><small>玩了</small><b>${Math.floor(pt/3600)}时${Math.floor(pt%3600/60)}分</b></div><div class="stat"><small>转生 / 王冠</small><b>${S.prest} / ${S.crown}</b></div></div>
   <div class="sec">牌型（打出过的每种 +5% 收益）</div><div class="hx">${HANDS.map((H,t)=>{const on=G.seen[t];return`<div class="hxr${on?"":" no"}"><div class="hxc">${(EXAMPLE[H.k]||[]).map(([s,r],i)=>cardH({id:"x"+t+i,s,r,q:0},{w:44,cls:"still"})).join("")}</div><div class="hxt"><b>${on?H.n:"？？？"}</b><small>倍率 ×${H.m>=1e4?fmt(Math.log10(H.m)):H.m}${on?` · 打出 ${nf(S.hands[t]||0)} 次`:""}</small></div></div>`}).join("")}</div>
   <div class="sec">数量级印章（每个 +2% 收益）</div><div class="unitG">${UNITS.slice(1).map((u,i)=>`<div class="un${G.units>=i+1?" on":""}">${u.length>2?u.slice(0,2):u}</div>`).join("")}</div>`};
 $$(".wH .tabs button").forEach(b=>b.onclick=()=>{AU.sfx("ui");show(b.dataset.s)});show("h")};

/* ---------- 9. 升级树：打开时滚到能买的那格；买下有点亮动画 ---------- */
{const _t=UI.tree;let justBought=null;UI.tree=function(){const first=!document.querySelector("#tree");_t.apply(this,arguments);
  if(first){const u=UPS.find(x=>reqOk(x,upLv)&&upLv(x.id)<x.max&&B.ge(G.money,costUp(x,upLv(x.id))))||UPS.find(x=>reqOk(x,upLv)&&upLv(x.id)<x.max);
   if(u){TREE.sel=TREE.sel||u.id;const tr=$("#tree"),px=u.y*NX+100,py=(u.x+2)*NY+84;TREE.x=Math.max(Math.min(0,tr.clientWidth-(Math.max(...UPS.map(v=>v.y))*NX+220)),Math.min(30,tr.clientWidth/2-px));TREE.y=Math.min(30,Math.max(-400,tr.clientHeight/2-60-py));$("#plane").style.transform=`translate(${TREE.x}px,${TREE.y}px)`}}
  if(justBought){const n=$(`.nd[data-u=${justBought}]`);n&&n.classList.add("pop");justBought=null}
  const btn=$(".ndDet .pbtn");if(btn){const o=btn.onclick;btn.onclick=()=>{justBought=TREE.sel;o()}}}}

/* ---------- 10. 转生过场：牌飞向安迪，筹码落下来 ---------- */
{const _p=UI.prFx;UI.prFx=function(k){const a=$("#andi"),to=a?rel(a):{x:1100,y:100};
 $$("#slots .cw").forEach((c,i)=>{if(i>30)return;const p=rel(c),cl=c.cloneNode(true);cl.classList.remove("in","hot");cl.style.cssText+=`;position:absolute;left:${p.x}px;top:${p.y}px;transition:transform .7s cubic-bezier(.5,-.3,.7,.3),opacity .7s;transition-delay:${i*25}ms`;$("#fx").appendChild(cl);
  requestAnimationFrame(()=>{cl.style.transform=`translate(${to.x+100-p.x}px,${to.y+100-p.y}px) scale(.2) rotate(${(Math.random()-.5)*720}deg)`;cl.style.opacity="0"});setTimeout(()=>cl.remove(),1400)});
 setTimeout(()=>{_p.call(this,k);for(let i=0;i<24;i++){const c=h(`<i class="chipF" style="left:${300+Math.random()*(SW-560)}px;--d:${.8+Math.random()*.8}s;--r:${(Math.random()-.5)*720}deg"><svg viewBox="0 0 24 24"><use href="#${k?"crown":"chip"}"/></svg></i>`);$("#fx").appendChild(c);setTimeout(()=>c.remove(),1800)}},800)}}

/* ---------- 11. 音乐：跟着债务阶段换；大牌型时音乐停一拍 ---------- */
const stageSong=()=>G.boss?"boss":G.debt>=12?"grand":G.debt>=8?"rich":G.debt>=3?"table":"title";
AU.duck=function(){if(!this.ctx||!this.mus)return;const g=this.mus.gain,t=this.ctx.currentTime,v=SET.music?.36:0;g.cancelScheduledValues(t);g.setValueAtTime(v,t);g.linearRampToValueAtTime(0,t+.05);g.setValueAtTime(0,t+1.05);g.linearRampToValueAtTime(v,t+1.25)};
SONGS.grand={bpm:120,sw:.1,ch:["C3 E4 G4 C5","A2 E4 A4 C5","F2 C4 F4 A4","G2 D4 G4 B4"],lead:["G5 - E5 - C5 - E5 - G5 - C6 - B5 - G5 -","A5 - E5 - C5 - E5 - A5 - C6 - B5 - A5 -","F5 - C5 - A4 - C5 - F5 - A5 - G5 - F5 -","G5 - - - B5 - - - D6 - - - C6 - - -"],drum:["k.h.s.h.k.hks.h.","k.h.s.h.k.h.s.hh","k.h.s.h.k.hks.h.","k.hks.hks.ssssss"],bass:"1.8.1.8.1.8.1.8.",arp:1,leadW:"pulse25",gain:.9};
SONGS.grand.mel=parseMel(SONGS.grand.lead);SONGS.grand.chN=SONGS.grand.ch.map(c=>c.split(" ").map(NOTE));

/* ---------- 每秒检查一次：成就、账本、音乐 ---------- */
setInterval(()=>{if(!G||PAUSE)return;QS.ensure();ACH.check();UI.info();const s=stageSong();if(AU.cur&&AU.cur!==s)AU.music(s)},1000);
{const _go=UI.title;UI.title=function(c){_go.apply(this,arguments);applyDress()}}

BOOT();

/* ---------- 关注门：开第 3 张牌桌、看排行榜都要先关注主播（只在 B站 里生效） ---------- */
{const _bu=buyUp;buyUp=function(id){if(id==="tables"&&upLv("tables")===1&&!G.followed&&typeof window.FOLLOW_GATE==="function"&&!buyUp.busy){buyUp.busy=1;
  window.FOLLOW_GATE({title:"关注主播，开第三张牌桌",desc:"前两张牌桌免费～<br>关注 {who}，<br>就能一直开下去！",noTxt:"先不开了",
   ok:()=>{buyUp.busy=0;G.followed=1;FOLLOWED=1;save();if(_bu("tables")){AU.sfx("unlock");SEL=G.tables.length-1;UI.layout();UI.say("谢谢关注！第三张桌子给你摆好了～")}},no:()=>{buyUp.busy=0}});return false}
 return _bu.apply(this,arguments)}}
{const _sh=LBX.show.bind(LBX);LBX.show=function(b){if(!G.followed&&typeof window.FOLLOW_GATE==="function"){window.FOLLOW_GATE({title:"关注主播，看排行榜",desc:"关注 {who}，<br>就能看全服排行榜，和大家比谁更有钱！",noTxt:"先不看了",ok:()=>{G.followed=1;FOLLOWED=1;save();_sh(b)},no:()=>{}});return}_sh(b)}}

/* ---------- 只能在 B站 App 里玩：微信、QQ、浏览器里打开会挡住（打包时才开启） ---------- */
const BILI_ONLY=!!document.querySelector('script[src*="toy-sdk"]');
function biliBlock(why){if($("#biliOnly"))return;PAUSE=true;const t=h(`<div class="title" id="biliOnly" style="z-index:200"><div class="tl"><h1 style="font-size:64px">请在<em style="font-size:84px">B站 App</em>里打开</h1>
 <p style="font-size:24px;color:#e8d4b8;text-align:center;line-height:1.6;margin-top:24px">${why}<br>打开 B站 App → 搜索「奶蛙牌：凑大钱」<br>或者在 UP 主主页的「小游戏」里找到它</p></div></div>`);$("#stage").appendChild(t)}
if(BILI_ONLY){const ua=navigator.userAgent||"";
 if(/MicroMessenger|QQ\/|MQQBrowser|Weibo|DingTalk|AlipayClient/i.test(ua))biliBlock("这个游戏只能在 B站 里玩～");
 else setTimeout(()=>{if(!(window.toy&&typeof toy.getAuthorRelation==="function"))biliBlock("没有检测到 B站 环境～")},6000)}

/* ---------- 信箱 + 赞赏码（账本底下第二排按钮） ---------- */
const LETTERS=[
 {id:"v122",t:"1.2.2：批量购买说清楚了，升级不会再点错",p:[
  "谢谢玩家的建议！这次改了两处：",
  "· <b>批量购买</b>：按钮从「×10 / ×100」改成「一次买 10 级 / 100 级 / 最大」。选了以后，每一行都会写清楚<b>现在的钱能升几级、升完倍率变成多少、一共花多少</b>，比如「买 10 级：能升 6 级 → ×3.2」。",
  "· <b>升级树</b>：以前连着点「买」的时候，手指有时会点到后面的另一格（比如想买翻牌加速，却选中了小奶蛙跑得快）。现在点购买框不会再选中后面的格子，按钮上也会写着「买「翻牌加速」」，买之前看得清清楚楚。"]},
 {id:"v11",t:"1.1：一开局就自动翻牌！",p:[
  "听了大家的意见，前几分钟改了很多：",
  "· 每手从 <b>3 张牌</b>起步，第一分钟就能翻出对子、两对、三条。",
  "· 一开局牌桌就会<b>自己翻牌（2 秒一次）</b>；升级树里的「自动翻牌」变成了「双倍翻牌」。",
  "· 前期的升级更便宜、更密，几乎每半分钟都有东西可买。",
  "· 账本里多了「下一个牌型」，告诉你接下来该追什么。",
  "· 手机吃力时会自动省电；切出去再回来，声音会自己恢复。"]},
 {id:"v10",t:"1.0 来了：大牌演出、安迪决战、每日牌桌",p:[
  "《奶蛙牌：凑大钱》1.0 正式上线啦！这一版加了很多东西：",
  "· 凑出大牌型会有<b>计分演出</b>，一步一步算给你看。",
  "· 还清一定的债以后，可以<b>和安迪决战</b>，赢了还有无尽轮。",
  "· <b>每日牌桌</b>：今天所有人用同一副牌，比谁翻得最少就凑到 10 万。",
  "· 45 个<b>成就</b>、任务、会长大的<b>成长牌</b>、可以换的牌背和桌布。",
  "· 第三张牌桌和排行榜要先关注 UP 主，前两张桌子一直免费。",
  "玩得开心！有 bug 或者想法都告诉我们。"]},
 {id:"hello",t:"给新来的你",p:[
  "欢迎来到《奶蛙牌：凑大钱》！",
  "安迪借了你一大笔奶滴。你的任务很简单：翻牌、凑牌型、赚奶滴，把债还清。",
  "牌型越大赚得越多；钱够了就去买升级、开新牌桌、请自动翻牌的帮手。",
  "数字会越变越大，从「万」一路涨到「无量大数」。转生会清空奶滴，但能换来永久的加成。",
  "如果你玩过《奶蛙牌》，会认出这些牌和老朋友。",
  "B站搜索<b>乔乔 奶蛙工作室</b>、<b>龙井茉莉 奶蛙工作室</b>，继续关注我们。"]}];
const MKEY="naiwa-cash-mail";
function mailRead(){try{return JSON.parse(localStorage.getItem(MKEY)||"{}")}catch(e){return{}}}
function mailUnread(){const r=mailRead();return LETTERS.some(l=>!r[l.id])}
UI.mail=function(){const r=mailRead();UI.openWin("mail",UI.winH("信箱"));
 $("#pB").innerHTML=`<div class="mlL">${LETTERS.map((L,i)=>`<button class="pbtn ${r[L.id]?"w":""} mlI" data-i="${i}">${r[L.id]?"":"<i class='dot'></i>"}${L.t}</button>`).join("")}</div>`;
 $$("#pB .mlI").forEach(b=>b.onclick=()=>{AU.sfx("ui");UI.letter(LETTERS[+b.dataset.i])})};
UI.letter=function(L){const r=mailRead();r[L.id]=1;try{localStorage.setItem(MKEY,JSON.stringify(r))}catch(e){}mailDot();UI.openWin("mail",UI.winH("信箱"));
 $("#pB").innerHTML=`<div class="letter"><div class="ltH"><b>${L.t}</b><span>来自 奶蛙工作室</span></div>${L.p.map(x=>`<p>${x}</p>`).join("")}<div class="ltS">—— 奶蛙工作室</div>
  <div class="btns"><button class="pbtn w" id="ltB">返回信箱</button></div></div>`;$("#ltB").onclick=()=>{AU.sfx("ui");UI.mail()}};
UI.zan=function(){UI.openWin("zan",UI.winH("赞赏作者"));
 $("#pB").innerHTML=`<div class="zsBox"><div class="zsL"><img src="img/zanshang.jpg" alt="赞赏码"><p>微信扫一扫</p></div><div class="zsR"><h3>作者的话</h3>
  <p>做《奶蛙牌：凑大钱》的时候，我们白天上班，晚上熬夜，一张牌一张牌地画，一个数字一个数字地调。</p><p>如果你喜欢这个游戏，可以扫左边的码<b>支持</b>我们。也非常欢迎<b>提建议</b>，每一条我们都会认真看。</p>
  <p>B站搜索<b>乔乔 奶蛙工作室</b>、<b>龙井茉莉 奶蛙工作室</b>，继续关注我们。</p></div></div>`};
function mailDot(){const b=$("#bMail");if(!b)return;const d=b.querySelector(".dot");if(mailUnread()){if(!d)b.insertAdjacentHTML("afterbegin","<i class='dot'></i>")}else if(d)d.remove()}
function addMailRow(){if($("#lgS2")||!$("#ledger .lgS"))return;$("#ledger .lgS").insertAdjacentHTML("afterend",`<div class="lgS" id="lgS2"><button class="pbtn w" id="bMail">信箱</button><button class="pbtn w" id="bZan">赞赏</button></div>`);
 $("#bMail").onclick=()=>{AU.unlock();AU.sfx("ui");UI.mail()};$("#bZan").onclick=()=>{AU.unlock();AU.sfx("ui");UI.zan()};mailDot()}
{const _lg=UI.ledger;UI.ledger=function(){_lg.apply(this,arguments);addMailRow()}}addMailRow();

/* ---------- 手机吃力时自动降级：先让流动背景变粗、变慢，再关掉它和牌面的晃动 ---------- */
{let n=0,sum=0,last=0,lv=0;const loop=now=>{requestAnimationFrame(loop);if(last&&!document.hidden&&!PAUSE){const d=now-last;if(d<500){sum+=d;n++}}last=now;
 if(n>=120){const avg=sum/n;n=0;sum=0;if(avg>40&&lv<2){lv++;
  if(lv===1){SWIRL.div=9;SWIRL.iv=90;SWIRL.size()}
  else{document.body.classList.add("lite");if(SET.fx){SET.fx=false;try{save()}catch(e){}UI.say("手机有点吃力，已经自动打开省电模式～",3500)}}}}};requestAnimationFrame(loop)}

/* ---------- 切出去再回来：声音自动恢复 ---------- */
(function(){const wake=()=>{const c=AU.ctx;if(!c)return;if(c.state!=="running"){try{c.resume()}catch(e){}}};
 document.addEventListener("visibilitychange",()=>{const c=AU.ctx;if(!c)return;if(document.hidden){try{c.suspend()}catch(e){}}else{wake();setTimeout(wake,300)}});
 addEventListener("pageshow",wake);addEventListener("focus",wake);
 ["pointerdown","touchend","keydown"].forEach(t=>addEventListener(t,wake,{capture:true,passive:true}))})();

/* 老存档：牌桌至少 3 张牌（1.1 起开局就是 3 张） */
if(G&&G.tables)G.tables.forEach(T=>{if(T.hand<3)T.hand=3});
