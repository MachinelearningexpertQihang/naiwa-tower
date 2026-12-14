/* ===================== 奶蛙幸存者 · 界面（标题 / 升级 / 安迪的小店 / 暂停 / 结算） =====================
   界面画在 720×1280 的舞台上，字号都是像素字体 12px 的整数倍（24 / 36 / 48），放大后不糊。 */
const $=s=>document.querySelector(s);
const ui=$("#ui");
const SAVE_K="naiwa-survivor";
let META={best:0,wins:0,runs:0};try{Object.assign(META,JSON.parse(localStorage.getItem(SAVE_K)||"{}"))}catch(e){}
function saveMeta(){try{localStorage.setItem(SAVE_K,JSON.stringify(META))}catch(e){}}

/* 从图集里切一个精灵，按整数倍放大成 <canvas> */
function sprEl(name,k,cls){const a=ATLAS[name],c=document.createElement("canvas");c.width=a[2];c.height=a[3];c.className="spr "+(cls||"");c.style.width=a[2]*k+"px";c.style.height=a[3]*k+"px";
 const draw=()=>c.getContext("2d").drawImage(atlas,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);if(atlas.complete)draw();else atlas.addEventListener("load",draw);return c}
function wEl(id,k){const s=WIMG[id],c=document.createElement("canvas");c.width=s.width;c.height=s.height;c.getContext("2d").drawImage(s,0,0);c.className="spr";c.style.width=s.width*k+"px";c.style.height=s.height*k+"px";return c}
function h(html){const d=document.createElement("div");d.innerHTML=html.trim();return d.firstChild}
function screen(cls){ui.innerHTML="";const s=h(`<div class="scr ${cls||""}"></div>`);ui.appendChild(s);return s}
const fmtStat=(k,v)=>(v>0?"+":"")+v+(STATS[k].u||"")+" "+STATS[k].n;
const statLines=o=>Object.entries(o).map(([k,v])=>`<i class="${v<0?"neg":""}">${fmtStat(k,v)}</i>`).join("");

const UI={
 /* ---------- 标题 ---------- */
 title(){RUN=false;G=null;WV=null;AU.music("title");const s=screen("title");
  s.innerHTML=`<div class="logo"><b>奶蛙</b><b class="y">幸存者</b></div><div class="sub">NAIWA SURVIVORS</div>
   <div class="hero"></div>
   <button class="pb big" id="go">开始</button>
   <div class="rec">最远第 ${META.best} 波 · 通关 ${META.wins} 次</div>
   <div class="ver">奶蛙工作室 · v${VER}</div>`;
  const hero=s.querySelector(".hero");hero.append(sprEl("p_xs",6,"bob"));
  s.querySelector("#go").onclick=()=>{AU.unlock();AU.sfx("ui");UI.pickWeapon()}},

 /* ---------- 选开局武器 ---------- */
 pickWeapon(){const s=screen("pick");
  s.innerHTML=`<h2>选一把开局武器</h2><div class="wlist"></div><button class="pb ghost" id="back">返回</button>`;
  const L=s.querySelector(".wlist");
  START_WEAPONS.forEach(id=>{const D=WEAPONS[id];const b=h(`<button class="wcard"><div class="ic"></div><div class="tx"><b>${D.n}</b><span class="tag">${D.cls==="melee"?"近战":"远程"}${D.ser?" · "+SERIES[D.ser].n:""}</span><p>${D.d}</p><p class="num">伤害 ${D.dmg[1]} · 冷却 ${D.cd[1]} 秒 · 射程 ${D.rng}</p></div></button>`);
   b.querySelector(".ic").append(wEl(id,5));b.onclick=()=>{AU.sfx("ui");META.runs++;saveMeta();newRun(id);UI.hud(true);startWave()};L.append(b)});
  s.querySelector("#back").onclick=()=>UI.title()},

 /* ---------- 战斗时的按钮：暂停、奶蛙笑 ---------- */
 hud(on){ui.innerHTML="";if(!on)return;
  const p=h(`<button class="pause">II</button>`);p.onclick=()=>UI.pause();ui.append(p);
  const l=h(`<button class="laugh" id="laugh"><span class="fill"></span><span class="lb">奶蛙笑</span></button>`);l.querySelector(".fill").after(sprEl("andi_s",3));
  l.onpointerdown=e=>{e.stopPropagation();laughNow()};ui.append(l);UI.laughBtn()},
 laughBtn(){const l=$("#laugh");if(!l||!G)return;l.querySelector(".fill").style.height=(G.laugh*100)+"%";l.classList.toggle("ready",G.laugh>=1)},

 pause(){if(!RUN)return;PAUSE=true;AU.music(null);const m=h(`<div class="modal"><div class="box"><h2>暂停</h2>
   <button class="pb" id="c">继续</button><button class="pb ghost" id="st">看属性</button><button class="pb ghost red" id="q">放弃这一局</button></div></div>`);
  ui.append(m);m.querySelector("#c").onclick=()=>{m.remove();PAUSE=false;AU.music(G.wave===10||G.wave===20?"boss":"fight")};
  m.querySelector("#st").onclick=()=>UI.stats();m.querySelector("#q").onclick=()=>{m.remove();RUN=false;UI.over(false,true)}},

 stats(){const s=calcStats();const m=h(`<div class="modal"><div class="box wide"><h2>属性</h2><div class="stats">${STAT_ORDER.map(k=>`<div><span>${STATS[k].n}</span><b class="${s[k]<0?"neg":s[k]>STATS[k].b?"pos":""}">${s[k]}${STATS[k].u||""}</b></div>`).join("")}</div>
   <div class="sets">${Object.keys(SERIES).map(k=>{const n=setCount(k);return`<div class="set ${n>=SET_N?"on":""}" style="--c:${SERIES[k].c}"><b>${SERIES[k].n} ${Math.min(n,SET_N)}/${SET_N}</b><p>${SERIES[k].d}</p></div>`}).join("")}</div>
   <button class="pb" id="ok">好</button></div></div>`);ui.append(m);m.querySelector("#ok").onclick=()=>m.remove()},

 /* ---------- 波次结束：先升级，再进店 ---------- */
 afterWave(){UI.hud(false);if(G.pendLv>0)UI.levelUp();else UI.shop()},
 levelUp(){AU.music("shop");const s=screen("lvup");const tier=rollTier(G.lv*2);
  s.innerHTML=`<h2>升级！</h2><div class="sub2">等级 ${G.lv-G.pendLv+1} · 还有 ${G.pendLv} 次</div><div class="opts"></div>`;
  const pool=LV_OPTS.slice().sort(()=>Math.random()-.5).slice(0,4);
  pool.forEach(o=>{const t=Math.min(4,tier+(Math.random()<.15?1:0)),v=o.v[t];
   const b=h(`<button class="opt" style="--c:${TIER[t].c}"><b>${STATS[o.k].n}</b><i>+${v}${STATS[o.k].u||""}</i></button>`);
   b.onclick=()=>{AU.sfx("lv");G.st[o.k]=(G.st[o.k]||0)+v;G.pendLv--;calcStats();if(o.k==="hp")P.hp+=v;if(G.pendLv>0)UI.levelUp();else UI.shop()};s.querySelector(".opts").append(b)})},

 /* ---------- 安迪的小店 ---------- */
 shop(){AU.music("shop");G.shopN++;G.rerolls=0;P.hp=calcStats().hp;// 进店回满血
  const slots=4+(hasSet("shop")?1:0);
  const kept=(G.offers||[]).filter(o=>o&&o.lock);G.offers=kept;while(G.offers.length<slots)G.offers.push(rollOffer());
  UI.shopDraw(ANDI_LINES[G.shopN%ANDI_LINES.length])},
 shopDraw(say){const s=screen("shop");const S0=calcStats();
  s.innerHTML=`<div class="top"><div class="andi"></div><div class="say">${say}</div><div class="money"><span class="drop"></span>${G.money}</div></div>
   <h2>安迪的小店 <small>下一波：第 ${G.wave} 波${G.wave===10||G.wave===20?" · 首领":""}</small></h2>
   <div class="offers"></div>
   <div class="row"><button class="pb sm" id="rr">刷新 · ${rerollCost()}</button><button class="pb sm ghost" id="st">属性</button></div>
   <div class="lbl">武器 ${G.weapons.length}/6 <small>点武器可以合成或卖掉</small></div><div class="wslots"></div>
   <div class="lbl">卡牌</div><div class="cardbag"></div>
   <button class="pb big" id="next">开始第 ${G.wave} 波</button>`;
  s.querySelector(".andi").append(sprEl("andi",3));
  const O=s.querySelector(".offers");
  G.offers.forEach((o,i)=>{if(!o){O.append(h(`<div class="offer sold">已买</div>`));return}
   const isW=o.type==="w",D=isW?WEAPONS[o.id]:CARDS[o.id],col=isW?TIER[o.t].c:RARE[o.t].c;
   const ser=D.ser?`<span class="ser" style="--c:${SERIES[D.ser].c}">${SERIES[D.ser].n}</span>`:"";
   const body=isW?`<p class="num">伤害 ${D.dmg[o.t]} · 冷却 ${D.cd[o.t]}秒</p><p class="d">${D.d}</p>`:`<div class="st">${statLines(D.s)}</div>`;
   const b=h(`<div class="offer ${o.lock?"locked":""}" style="--c:${col}"><div class="hd"><span class="rk">${isW?TIER[o.t].n:RARE[o.t].n}</span>${ser}<button class="lk">${o.lock?"已锁":"锁"}</button></div>
     <div class="ic"></div><b class="nm">${D.n}</b>${body}<button class="buy ${G.money<o.price?"no":""}">${o.price}<span class="drop"></span></button></div>`);
   b.querySelector(".ic").append(isW?wEl(o.id,5):sprEl(D.ic,3));
   b.querySelector(".lk").onclick=()=>{o.lock=!o.lock;AU.sfx("ui");UI.shopDraw(say)};
   b.querySelector(".buy").onclick=()=>buy(i,say);O.append(b)});
  s.querySelector("#rr").onclick=()=>{const c=rerollCost();if(G.money<c){AU.sfx("no");return}G.money-=c;G.rerolls++;AU.sfx("coin");G.offers=G.offers.map(o=>o&&o.lock?o:rollOffer());UI.shopDraw(pick(ANDI_LINES))};
  s.querySelector("#st").onclick=()=>UI.stats();
  const WS=s.querySelector(".wslots");for(let i=0;i<6;i++){const w=G.weapons[i];
   if(!w){WS.append(h(`<div class="ws empty"></div>`));continue}
   const e=h(`<button class="ws" style="--c:${TIER[w.t].c}"></button>`);e.append(wEl(w.id,3));e.onclick=()=>weaponMenu(i,say);WS.append(e)}
  const CB=s.querySelector(".cardbag");const ids=Object.keys(G.cards);
  if(!ids.length)CB.append(h(`<p class="empty">还没有卡。卡会加属性，凑齐同一个系列 3 件还有套装效果。</p>`));
  ids.forEach(id=>{const c=CARDS[id],e=h(`<div class="cb" style="--c:${RARE[c.r].c}"></div>`);e.append(sprEl(c.ic,2));if(G.cards[id]>1)e.append(h(`<i>×${G.cards[id]}</i>`));CB.append(e)});
  const sets=Object.keys(SERIES).map(k=>[k,setCount(k)]).filter(x=>x[1]>0);
  if(sets.length)CB.append(h(`<div class="setchips">${sets.map(([k,n])=>`<span class="${n>=SET_N?"on":""}" style="--c:${SERIES[k].c}">${SERIES[k].n} ${Math.min(n,SET_N)}/${SET_N}</span>`).join("")}</div>`));
  s.querySelector("#next").onclick=()=>{AU.sfx("ui");startWave()}},

 /* ---------- 结算 ---------- */
 over(win,quit){RUN=false;AU.music(null);if(win){AU.laugh();META.wins++}
  const reached=win?WAVES:G.wave;META.best=Math.max(META.best,win?WAVES:G.wave-1);saveMeta();
  const s=screen("over "+(win?"win":"lose"));
  s.innerHTML=`<h1>${win?"通关！":"奶蛙倒下了"}</h1><div class="hero"></div>
   <div class="sum"><div><span>到达</span><b>第 ${reached} 波</b></div><div><span>打倒</span><b>${G.kills} 只</b></div><div><span>总伤害</span><b>${G.dmgDone}</b></div><div><span>等级</span><b>${G.lv}</b></div></div>
   <div class="wrow"></div>
   <button class="pb big" id="again">再来一局</button><button class="pb ghost" id="home">回标题</button>`;
  s.querySelector(".hero").append(sprEl(win?"andi":"p_xs",win?4:6,win?"bob":"dead"));
  G.weapons.forEach(w=>{const e=h(`<div class="ws" style="--c:${TIER[w.t].c}"></div>`);e.append(wEl(w.id,3));s.querySelector(".wrow").append(e)});
  s.querySelector("#again").onclick=()=>UI.pickWeapon();s.querySelector("#home").onclick=()=>UI.title();
  if(typeof LB!=="undefined")LB.submit(1,META.best)},
};

/* ---------- 小店逻辑 ---------- */
function rollTier(bonus){const w=G.wave,l=ST().luck+(bonus||0),r=Math.random()*100;
 const p4=clamp((w-9)*1.5+l*.15,0,10),p3=clamp((w-5)*3+l*.3,0,25),p2=clamp((w-1)*6+l*.5,0,60);
 return r<p4?4:r<p4+p3?3:r<p4+p3+p2?2:1}
const waveMul=()=>1+(G.wave-1)*.16;
const W_MUL=[0,1,1.9,3.6,6.5];
function rollOffer(){const t=rollTier();
 if(Math.random()<.38){const id=pick(Object.keys(WEAPONS));return{type:"w",id,t,price:Math.round(WEAPONS[id].price*W_MUL[t]*waveMul())}}
 let ids=Object.keys(CARDS).filter(k=>CARDS[k].r===t);if(!ids.length)ids=Object.keys(CARDS).filter(k=>CARDS[k].r<=t);
 const id=pick(ids);return{type:"c",id,t:CARDS[id].r,price:Math.round(CARD_PRICE[CARDS[id].r]*waveMul())}}
function rerollCost(){return Math.max(1,1+Math.floor(G.wave*.6)+G.rerolls*Math.max(1,Math.floor(G.wave/3))-(hasSet("shop")?1:0))}
function buy(i,say){const o=G.offers[i];if(!o)return;if(G.money<o.price){AU.sfx("no");return}
 if(o.type==="w"){
  if(G.weapons.length>=6){const j=G.weapons.findIndex(w=>w.id===o.id&&w.t===o.t&&w.t<4);
   if(j<0){UI.shopDraw("武器格满了！先卖掉一把，或者买一样的来合成");AU.sfx("no");return}
   G.weapons[j].t++;G.money-=o.price;G.offers[i]=null;AU.sfx("lv");UI.shopDraw(`合成了 ${TIER[G.weapons[j].t].n}色${WEAPONS[o.id].n}！`);return}
  G.weapons.push({id:o.id,t:o.t})}
 else G.cards[o.id]=(G.cards[o.id]||0)+1;
 G.money-=o.price;G.offers[i]=null;calcStats();AU.sfx("buy");UI.shopDraw(pick(["谢谢惠顾～","好眼光！","这个很适合你","嘎！"]))}
function weaponMenu(i,say){const w=G.weapons[i],D=WEAPONS[w.id];const j=G.weapons.findIndex((x,k)=>k!==i&&x.id===w.id&&x.t===w.t);
 const sell=Math.max(1,Math.round(D.price*W_MUL[w.t]*waveMul()*.25));const canM=j>=0&&w.t<4;
 const m=h(`<div class="modal"><div class="box"><div class="ic"></div><h2 style="color:${TIER[w.t].c}">${TIER[w.t].n}色 ${D.n}</h2>
  <p class="num">伤害 ${Math.round(wDmg(w))} · 冷却 ${wCd(w).toFixed(2)}秒 · 射程 ${Math.round(wRng(w))}</p><p>${D.d}</p>
  ${canM?`<button class="pb" id="m">和另一把合成 → ${TIER[w.t+1].n}色</button>`:""}
  <button class="pb ghost" id="s">卖掉 +${sell}</button><button class="pb ghost" id="x">算了</button></div></div>`);
 m.querySelector(".ic").append(wEl(w.id,5));ui.append(m);
 if(canM)m.querySelector("#m").onclick=()=>{G.weapons.splice(j,1);const k=G.weapons.indexOf(w);G.weapons[k].t++;AU.sfx("lv");m.remove();UI.shopDraw("合成成功！")};
 m.querySelector("#s").onclick=()=>{if(G.weapons.length<=1){m.remove();UI.shopDraw("至少留一把武器呀");return}G.weapons.splice(i,1);G.money+=sell;AU.sfx("coin");m.remove();UI.shopDraw("收下了～")};
 m.querySelector("#x").onclick=()=>m.remove()}

/* ---------- 舞台缩放 ---------- */
function fit(){const st=$("#stage"),vw=Math.min(innerWidth,document.documentElement.clientWidth||innerWidth),vh=innerHeight,SH=H*2;
 st.style.height=SH+"px";cv.style.height=SH+"px";cv.height=H;cx.imageSmoothingEnabled=false;const k=Math.min(vw/720,vh/SH);
 st.style.transform=`translate(-50%,-50%) scale(${k})`}
addEventListener("resize",fit);fit();setTimeout(fit,300);
document.fonts.load("12px FP").finally(()=>UI.title());
