/* ===================== 奶蛙幸存者 · 界面 =====================
   标题 / 选武器 / HUD / 升级三选一 / 安迪的小店 / 暂停 / 结算。
   像素边框是开局时用 canvas 现画的九宫格图（CSS border-image），放大 4 倍。 */
const $=s=>document.querySelector(s);
const ui=$("#ui");
const SAVE_K="naiwa-survivor";
let META={best:0,wins:0,runs:0};try{Object.assign(META,JSON.parse(localStorage.getItem(SAVE_K)||"{}"))}catch(e){}
function saveMeta(){try{localStorage.setItem(SAVE_K,JSON.stringify(META))}catch(e){}}

/* ---------- 像素边框 ---------- */
(function makeFrames(){
 const F={panel:["#2E2838","#463D55","#221D2A"],cream:["#F6F2EA","#FFFFFF","#D6CDBB"],btn:["#F2C14E","#FFE59A","#B8801E"],dark:["#463D55","#5E5272","#2E2838"],
  red:["#E8473B","#FF8A80","#9A2A2A"],green:["#5BBE5A","#9AE38A","#2E7A3A"],blue:["#4FA0E8","#A8DCFF","#1E5C9A"],hud:["#1D1A22","#2E2838","#141218"],
  t1:["#2E2838","#D8D2C4","#6E6A62",1],t2:["#2E2838","#4FB2FF","#1E4F86",1],t3:["#2E2838","#B57BFF","#4D2A86",1],t4:["#2E2838","#FF8A3D","#8A3A12",1]};
 let css="";
 for(const k in F){const[bg,hi,sh,band]=F[k],c=document.createElement("canvas");c.width=c.height=12;const g=c.getContext("2d");
  const ol="#1D1A22";g.fillStyle=ol;g.fillRect(2,0,8,12);g.fillRect(0,2,12,8);g.fillRect(1,1,10,10);
  if(band){g.fillStyle=hi;g.fillRect(2,1,8,10);g.fillRect(1,2,10,8);g.fillStyle=sh;g.fillRect(2,9,8,1);g.fillRect(1,8,1,1);g.fillRect(10,8,1,1);g.fillStyle=ol;g.fillRect(3,3,6,6);g.fillStyle=bg;g.fillRect(3,3,6,5);g.fillStyle="#3A3247";g.fillRect(3,3,6,1)}
  else{g.fillStyle=bg;g.fillRect(2,1,8,10);g.fillRect(1,2,10,8);g.fillStyle=hi;g.fillRect(2,1,8,1);g.fillRect(1,2,1,6);g.fillStyle=sh;g.fillRect(2,9,8,2);g.fillRect(10,3,1,6);g.fillRect(2,10,8,1);g.fillStyle=ol;g.fillRect(2,11,8,1)}
  css+=`.f-${k}{border-style:solid;border-width:16px;border-image:url(${c.toDataURL()}) 4 fill / 16px stretch;image-rendering:pixelated}\n`}
 const st=document.createElement("style");st.textContent=css;document.head.appendChild(st)})();

/* 图集精灵放大成 <canvas> */
function sprEl(name,k,cls){const a=ATLAS[name],c=document.createElement("canvas");c.width=a[2];c.height=a[3];c.className="spr "+(cls||"");c.style.width=a[2]*k+"px";c.style.height=a[3]*k+"px";
 const draw=()=>c.getContext("2d").drawImage(atlas,a[0],a[1],a[2],a[3],0,0,a[2],a[3]);if(atlas.complete&&atlas.naturalWidth)draw();else atlas.addEventListener("load",draw);return c}
function wEl(id,k){const s=WIMG[id],c=document.createElement("canvas");c.width=s.width;c.height=s.height;c.getContext("2d").drawImage(s,0,0);c.className="spr";c.style.width=s.width*k+"px";c.style.height=s.height*k+"px";return c}
function h(html){const d=document.createElement("div");d.innerHTML=html.trim();return d.firstChild}
function layer(cls){const s=h(`<div class="layer ${cls||""}"></div>`);ui.appendChild(s);return s}
function clearUI(){ui.innerHTML="";HUD.el=null}
const fmtV=(k,v)=>(v>0?"+":"")+v+(STATS[k].u||"");
function statRows(o){return Object.entries(o).map(([k,v])=>`<div class="sr ${v<0?"neg":""}"><i data-ic="${STATS[k].ic}"></i><span>${STATS[k].n}</span><b>${fmtV(k,v)}</b></div>`).join("")}
function fillIcons(root,k){root.querySelectorAll("[data-ic]").forEach(e=>{e.replaceWith(iconEl(e.dataset.ic,k||2))})}
const drop=()=>`<i class="dropic"></i>`;

/* ---------- HUD：只在数值变化时改 DOM ---------- */
const HUD={el:null,c:{},
 build(){const e=h(`<div class="hud">
   <div class="hl"><div class="bar hp f-hud"><i class="fillr"></i><span></span></div><div class="bar xp f-hud"><i class="fillr"></i><span></span></div></div>
   <div class="hc f-hud"><small></small><b></b></div>
   <div class="hr"><div class="money f-hud">${drop()}<b></b></div><button class="pz f-dark"><i></i><i></i></button></div>
   <div class="boss" hidden><span></span><div class="bar f-hud"><i class="fillr"></i></div></div></div>`);
  e.querySelector(".hp").prepend(iconEl("heart",2,"hic"));
  e.querySelector(".pz").onclick=()=>UI.pause();ui.appendChild(e);this.el=e;this.c={};
  this.q={hp:e.querySelector(".hp .fillr"),hpt:e.querySelector(".hp span"),xp:e.querySelector(".xp .fillr"),xpt:e.querySelector(".xp span"),wv:e.querySelector(".hc small"),tm:e.querySelector(".hc b"),mo:e.querySelector(".money b"),boss:e.querySelector(".boss"),bn:e.querySelector(".boss span"),bf:e.querySelector(".boss .fillr")}},
 set(k,v,f){if(this.c[k]===v)return;this.c[k]=v;f(v)},
 tick(){if(!this.el||!G||!WV)return;const q=this.q,s=G.S;
  this.set("hp",Math.ceil(P.hp)+"/"+s.hp,v=>{q.hpt.textContent=v;q.hp.style.width=Math.max(0,P.hp/s.hp*100)+"%"});
  this.set("xp",G.lv+":"+G.xp,v=>{q.xpt.textContent="等级 "+G.lv;q.xp.style.width=(G.xp/need(G.lv)*100)+"%"});
  this.set("wv",G.wave,v=>q.wv.textContent=`第 ${v} 波`);
  const left=G.wave===20?(WV.boss&&WV.boss.hp>0?"魔王":"∞"):Math.max(0,Math.ceil(WV.len-WV.t));
  this.set("tm",left,v=>{q.tm.textContent=v;q.tm.classList.toggle("urg",typeof v==="number"&&v<=5&&v>0)});
  this.set("mo",G.money,v=>{q.mo.textContent=v;q.mo.parentNode.classList.remove("bump");void q.mo.offsetWidth;q.mo.parentNode.classList.add("bump")});
  if(WV.boss&&WV.boss.hp>0)this.set("bh",Math.ceil(WV.boss.hp),v=>q.bf.style.width=Math.max(0,WV.boss.hp/WV.boss.max*100)+"%")}};

const UI={busy:false,
 /* ---------- 标题 ---------- */
 title(){RUN=false;G=null;WV=null;clearUI();AU.music("title");TITLE.start();
  const s=layer("title");
  s.innerHTML=`<div class="logo"><div class="l1">奶蛙</div><div class="l2">幸存者</div><div class="l3">NAIWA SURVIVORS</div></div>
   <div class="hero"></div>
   <button class="pb f-btn big" id="go">开始游戏</button>
   <div class="rec f-panel"><div><small>最远</small><b>第 ${META.best} 波</b></div><div><small>通关</small><b>${META.wins} 次</b></div><div><small>玩过</small><b>${META.runs} 局</b></div></div>
   <div class="ver">奶蛙工作室 · v${VER}</div>`;
  s.querySelector(".hero").append(sprEl("p_xs",6,"bob"));
  s.querySelector("#go").onclick=()=>{AU.unlock();AU.sfx("ui");UI.pickWeapon()}},

 /* ---------- 选开局武器 ---------- */
 pickWeapon(){clearUI();const s=layer("pick");
  s.innerHTML=`<div class="ttl f-cream">选一把开局武器</div><div class="wgrid"></div><button class="pb f-dark" id="back">返回</button>`;
  const L=s.querySelector(".wgrid");
  START_WEAPONS.forEach((id,i)=>{const D=WEAPONS[id],C=CLASSES[D.cls];
   const b=h(`<button class="wcard f-t1" style="--d:${i*.06}s"><div class="tile" style="--c:${C.c}"></div><b>${D.n}</b><span class="chip" style="--c:${C.c}">${C.n} · ${D.m==="melee"?"近战":"远程"}</span><p>${D.d}</p>
     <div class="nums"><div><small>伤害</small><b>${D.dmg[1]}</b></div><div><small>冷却</small><b>${D.cd[1]}s</b></div><div><small>射程</small><b>${D.rng}</b></div></div></button>`);
   b.querySelector(".tile").append(wEl(id,5));b.onclick=()=>{AU.sfx("pickcard");META.runs++;saveMeta();TITLE.stop();newRun(id);startWave()};L.append(b)});
  s.querySelector("#back").onclick=()=>{AU.sfx("ui");UI.title()}},

 /* ---------- 战斗时的界面 ---------- */
 hud(on){clearUI();if(!on)return;HUD.build();
  const l=h(`<button class="laugh f-dark" id="laugh"><span class="fill"></span><span class="lb">奶蛙笑</span></button>`);l.querySelector(".fill").after(sprEl("andi_s",3,"an"));
  l.onpointerdown=e=>{e.stopPropagation();e.preventDefault();laughNow()};ui.append(l);UI.laughBtn()},
 hudTick(){HUD.tick()},
 laughBtn(){const l=$("#laugh");if(!l||!G)return;l.querySelector(".fill").style.height=(G.laugh*100)+"%";l.classList.toggle("ready",G.laugh>=1)},
 bossBar(e){if(!HUD.el)return;const b=HUD.q.boss;if(!e){b.hidden=true;return}b.hidden=false;HUD.q.bn.textContent=e.E.n;HUD.c.bh=null},
 banner(a,b){const old=$(".banner");if(old)old.remove();const e=h(`<div class="banner"><div class="rib">${a}</div>${b?`<div class="sub">${b}</div>`:""}</div>`);ui.appendChild(e);setTimeout(()=>e.classList.add("out"),1700);setTimeout(()=>e.remove(),2200)},

 pause(){if(!RUN||UI.busy)return;PAUSE=true;AU.music(null);const m=h(`<div class="modal"><div class="box f-panel"><div class="ttl f-cream">暂停</div>
   <button class="pb f-btn" id="c">继续</button><button class="pb f-dark" id="st">看属性</button><button class="pb f-dark red" id="q">放弃这一局</button></div></div>`);
  ui.append(m);m.querySelector("#c").onclick=()=>{AU.sfx("ui");m.remove();PAUSE=false;AU.music(G.wave===10||G.wave===20?"boss":"fight")};
  m.querySelector("#st").onclick=()=>UI.stats();m.querySelector("#q").onclick=()=>{m.remove();RUN=false;UI.over(false)}},

 stats(){const s=calcStats();const m=h(`<div class="modal"><div class="box wide f-panel"><div class="ttl f-cream">属性</div><div class="stats">${STAT_ORDER.map(k=>`<div class="st"><i data-ic="${STATS[k].ic}"></i><span>${STATS[k].n}</span><b class="${s[k]<STATS[k].b?"neg":s[k]>STATS[k].b?"pos":""}">${s[k]}${STATS[k].u||""}</b></div>`).join("")}</div>
   <div class="sub2">武器类别</div><div class="clsl">${Object.keys(CLASSES).map(k=>{const n=classCount(k),C=CLASSES[k],lv=Math.min(3,Math.floor(n/2));return`<div class="cl ${lv?"on":""}" style="--c:${C.c}"><b>${C.n} ${n}</b><p>${[1,2,3].map(i=>`<span class="${lv>=i?"on":""}">${i*2}：${Object.entries(C.b[i]).map(([kk,v])=>STATS[kk].n+fmtV(kk,v)).join(" ")}</span>`).join("")}</p></div>`}).join("")}</div>
   <button class="pb f-btn" id="ok">好</button></div></div>`);fillIcons(m,2);ui.append(m);m.querySelector("#ok").onclick=()=>{AU.sfx("ui");m.remove()}},

 /* ---------- 升级：三张加成卡 ---------- */
 levelCards(){UI.busy=true;PAUSE=true;INPUT.id=null;AU.sfx("card");
  const m=h(`<div class="modal lv"><div class="lvh"><div class="rib big">升级！</div><div class="sub">等级 ${G.lv-G.lvQ+1} · 选一张加成</div></div><div class="cards"></div></div>`);
  const opts=LV_OPTS.slice().sort(()=>Math.random()-.5).slice(0,3);const s=calcStats();
  opts.forEach((o,i)=>{const t=rollTier(G.lv*2),v=o.v[t],S=STATS[o.k];
   const c=h(`<button class="lcard f-t${t}" style="--d:${.08+i*.09}s;--c:${TIER[t].c}"><div class="tr">${TIER[t].n}</div><div class="ic"></div><b>${S.n}</b><i>+${v}${S.u||""}</i><small>${s[o.k]}${S.u||""} → ${s[o.k]+v}${S.u||""}</small></button>`);
   c.querySelector(".ic").append(iconEl(S.ic,5));
   c.onclick=()=>{if(m.dataset.done)return;m.dataset.done=1;AU.sfx("pickcard");c.classList.add("chosen");m.querySelectorAll(".lcard").forEach(x=>{if(x!==c)x.classList.add("gone")});
    G.st[o.k]=(G.st[o.k]||0)+v;G.lvQ--;calcStats();if(o.k==="hp")P.hp+=v;
    setTimeout(()=>{m.remove();if(G.lvQ>0)UI.levelCards();else{UI.busy=false;if(UI.afterLv){const f=UI.afterLv;UI.afterLv=null;f()}else{PAUSE=false;P.inv=Math.max(P.inv,.6)}}},420)};
   m.querySelector(".cards").append(c)});
  ui.append(m)},

 /* ---------- 波次结束 → 先补升级 → 小店 ---------- */
 afterWave(){clearUI();if(G.lvQ>0){UI.afterLv=()=>UI.shop();UI.levelCards()}else UI.shop()},

 /* ---------- 安迪的小店 ---------- */
 shop(){clearUI();AU.music("shop");G.shopN++;G.rerolls=0;
  const kept=(G.offers||[]).filter(o=>o&&o.lock);G.offers=kept;while(G.offers.length<4)G.offers.push(rollOffer());
  UI.shopDraw(ANDI_LINES[G.shopN%ANDI_LINES.length],true)},
 shopDraw(say,anim){const old=$(".shop");const keepScroll=old?old.scrollTop:0;if(old)old.remove();calcStats();
  const s=layer("shop"+(anim?" anim":""));
  s.innerHTML=`<div class="top"><div class="andi"></div><div class="say f-cream">${say}</div></div>
   <div class="bar2"><div class="rib">安迪的小店</div><div class="money f-hud">${drop()}<b>${G.money}</b></div></div>
   <div class="offers"></div>
   <div class="row"><button class="pb f-blue sm" id="rr">刷新 ${rerollCost()}${drop()}</button><span class="tip">锁住的商品下次还在</span></div>
   <div class="inv f-panel">
    <div class="lbl">武器 <b>${G.weapons.length}/6</b><small>点一下合成或卖掉</small></div><div class="wslots"></div>
    <div class="lbl">装备 <b>${Object.values(G.items).reduce((a,b)=>a+b,0)}</b></div><div class="bag"></div>
    <div class="cls"></div></div>
   <div class="bottom"><button class="pb f-dark" id="st">属性</button><button class="pb f-btn big" id="next">开始第 ${G.wave} 波${G.wave===10||G.wave===20?" · 首领":""}</button></div>`;
  s.querySelector(".andi").append(sprEl("andi",3,"bob2"));
  const O=s.querySelector(".offers");
  G.offers.forEach((o,i)=>{if(!o){O.append(h(`<div class="offer sold f-panel"><span>已买走</span></div>`));return}
   const isW=o.type==="w",D=isW?WEAPONS[o.id]:ITEMS[o.id],t=o.t,col=TIER[t].c;
   const chip=isW?`<span class="chip" style="--c:${CLASSES[D.cls].c}">${CLASSES[D.cls].n}</span>`:`<span class="chip" style="--c:#C9C3D6">装备</span>`;
   const body=isW?`<div class="nums"><div><small>伤害</small><b>${D.dmg[t]}</b></div><div><small>冷却</small><b>${D.cd[t]}s</b></div></div><p class="d">${D.d}</p>`:`<div class="srs">${statRows(D.s)}</div>`;
   const b=h(`<div class="offer f-t${t} ${o.lock?"locked":""}" style="--c:${col};--d:${i*.05}s"><div class="hd"><span class="tr">${TIER[t].n}</span>${chip}<button class="lk">${o.lock?"已锁":"锁"}</button></div>
     <div class="tile" style="--c:${col}"></div><b class="nm">${D.n}</b>${body}<button class="buy f-${G.money<o.price?"dark":"btn"}">${o.price}${drop()}</button></div>`);
   b.querySelector(".tile").append(isW?wEl(o.id,5):iconEl(D.ic,4));
   b.querySelector(".lk").onclick=e=>{e.stopPropagation();o.lock=!o.lock;AU.sfx("ui");UI.shopDraw(say)};
   b.querySelector(".buy").onclick=()=>buy(i,say);O.append(b)});
  fillIcons(s,2);
  s.querySelector("#rr").onclick=()=>{const c=rerollCost();if(G.money<c){AU.sfx("no");return}G.money-=c;G.rerolls++;AU.sfx("reroll");G.offers=G.offers.map(o=>o&&o.lock?o:rollOffer());UI.shopDraw(pick(ANDI_LINES),true)};
  s.querySelector("#st").onclick=()=>{AU.sfx("ui");UI.stats()};
  const WS=s.querySelector(".wslots");for(let i=0;i<6;i++){const w=G.weapons[i];
   if(!w){WS.append(h(`<div class="ws f-hud"></div>`));continue}
   const canM=w.t<4&&G.weapons.some((x,k)=>k!==i&&x.id===w.id&&x.t===w.t);
   const e=h(`<button class="ws f-t${w.t}">${canM?`<i class="up">合</i>`:""}</button>`);e.append(wEl(w.id,3));e.onclick=()=>weaponMenu(i,say);WS.append(e)}
  const BG=s.querySelector(".bag");const ids=Object.keys(G.items);
  if(!ids.length)BG.append(h(`<p class="empty">还没有装备。装备会加属性，可以叠好几个。</p>`));
  ids.forEach(id=>{const it=ITEMS[id],e=h(`<div class="it f-t${it.r}"></div>`);e.append(iconEl(it.ic,2));if(G.items[id]>1)e.append(h(`<i>${G.items[id]}</i>`));BG.append(e)});
  const CL=s.querySelector(".cls");CL.innerHTML=Object.keys(CLASSES).map(k=>{const n=classCount(k),C=CLASSES[k],lv=Math.min(3,Math.floor(n/2));return`<span class="${lv?"on":""}" style="--c:${C.c}">${C.n} ${n}${lv?` · ${lv}级`:""}</span>`}).join("");
  s.querySelector("#next").onclick=()=>{AU.sfx("ui");startWave()};
  s.scrollTop=keepScroll},

 /* ---------- 结算 ---------- */
 over(win){RUN=false;UI.busy=false;clearUI();AU.music(null);if(win){AU.laugh();AU.sfx("clear");META.wins++}
  const reached=win?WAVES:G.wave;META.best=Math.max(META.best,win?WAVES:G.wave-1);saveMeta();
  const s=layer("over "+(win?"win":"lose"));
  s.innerHTML=`<div class="rib big">${win?"通关！":"奶蛙倒下了…"}</div><div class="hero"></div>
   <div class="sum f-panel"><div><small>到达</small><b>第 ${reached} 波</b></div><div><small>打倒</small><b>${G.kills}</b></div><div><small>总伤害</small><b>${G.dmgDone}</b></div><div><small>等级</small><b>${G.lv}</b></div></div>
   <div class="wrow"></div>
   <button class="pb f-btn big" id="again">再来一局</button><button class="pb f-dark" id="home">回标题</button>`;
  s.querySelector(".hero").append(win?sprEl("andi",4,"bob"):sprEl("p_xs",6,"dead"));
  G.weapons.forEach(w=>{const e=h(`<div class="ws f-t${w.t}"></div>`);e.append(wEl(w.id,3));s.querySelector(".wrow").append(e)});
  s.querySelector("#again").onclick=()=>{AU.sfx("ui");UI.pickWeapon()};s.querySelector("#home").onclick=()=>{AU.sfx("ui");UI.title()}},
};

/* ---------- 小店逻辑 ---------- */
function rollTier(bonus){const w=G.wave,l=ST().luck+(bonus||0),r=Math.random()*100;
 const p4=clamp((w-9)*1.5+l*.15,0,10),p3=clamp((w-5)*3+l*.3,0,25),p2=clamp((w-1)*6+l*.5,0,60);
 return r<p4?4:r<p4+p3?3:r<p4+p3+p2?2:1}
const waveMul=()=>1+(G.wave-1)*.2;
const W_MUL=[0,1,1.9,3.6,6.5];
function rollOffer(){const t=rollTier();
 if(Math.random()<.4){const id=pick(Object.keys(WEAPONS));return{type:"w",id,t,price:Math.round(WEAPONS[id].price*W_MUL[t]*waveMul())}}
 let ids=Object.keys(ITEMS).filter(k=>ITEMS[k].r===t);if(!ids.length)ids=Object.keys(ITEMS).filter(k=>ITEMS[k].r<=t);
 const id=pick(ids);return{type:"i",id,t:ITEMS[id].r,price:Math.round(ITEM_PRICE[ITEMS[id].r]*waveMul())}}
function rerollCost(){return Math.max(1,1+Math.floor(G.wave*.6)+G.rerolls*Math.max(1,Math.floor(G.wave/3)))}
function buy(i,say){const o=G.offers[i];if(!o)return;if(G.money<o.price){AU.sfx("no");UI.shopDraw("奶滴不够呀～");return}
 if(o.type==="w"){
  if(G.weapons.length>=6){const j=G.weapons.findIndex(w=>w.id===o.id&&w.t===o.t&&w.t<4);
   if(j<0){AU.sfx("no");UI.shopDraw("武器格满了！先卖掉一把，或者买一样的来合成");return}
   G.weapons[j].t++;G.money-=o.price;G.offers[i]=null;AU.sfx("merge");UI.shopDraw(`合成了${TIER[G.weapons[j].t].n}${WEAPONS[o.id].n}！`);return}
  G.weapons.push({id:o.id,t:o.t})}
 else G.items[o.id]=(G.items[o.id]||0)+1;
 G.money-=o.price;G.offers[i]=null;calcStats();AU.sfx("buy");UI.shopDraw(pick(["谢谢惠顾～","好眼光！","这个很适合你","嘎！"]))}
function weaponMenu(i,say){AU.sfx("ui");const w=G.weapons[i],D=WEAPONS[w.id];const j=G.weapons.findIndex((x,k)=>k!==i&&x.id===w.id&&x.t===w.t);
 const sell=Math.max(1,Math.round(D.price*W_MUL[w.t]*waveMul()*.25));const canM=j>=0&&w.t<4;
 const m=h(`<div class="modal"><div class="box f-t${w.t}"><div class="tile" style="--c:${TIER[w.t].c}"></div><div class="wn" style="color:${TIER[w.t].c}">${TIER[w.t].n} · ${D.n}</div>
  <div class="nums"><div><small>伤害</small><b>${Math.round(wDmg(w))}</b></div><div><small>冷却</small><b>${wCd(w).toFixed(2)}s</b></div><div><small>射程</small><b>${Math.round(wRng(w))}</b></div></div><p>${D.d}</p>
  ${canM?`<button class="pb f-green" id="m">合成 → ${TIER[w.t+1].n}</button>`:""}
  <button class="pb f-dark" id="s">卖掉 +${sell}</button><button class="pb f-dark" id="x">算了</button></div></div>`);
 m.querySelector(".tile").append(wEl(w.id,5));ui.append(m);
 if(canM)m.querySelector("#m").onclick=()=>{G.weapons.splice(j,1);const k=G.weapons.indexOf(w);G.weapons[k].t++;AU.sfx("merge");m.remove();UI.shopDraw("合成成功！")};
 m.querySelector("#s").onclick=()=>{if(G.weapons.length<=1){m.remove();AU.sfx("no");UI.shopDraw("至少留一把武器呀");return}G.weapons.splice(i,1);G.money+=sell;AU.sfx("buy");m.remove();UI.shopDraw("收下了～")};
 m.querySelector("#x").onclick=()=>{AU.sfx("ui");m.remove()}}

/* ---------- 标题背景：草地上几只奶蛙走来走去 ---------- */
const TITLE={on:false,mobs:[],
 start(){bakeGround(0,1234);bakeVig(0);this.on=true;this.mobs=[];const ks=["e_dog","e_mouse","e_snake","e_chick","e_cat","e_purple"];
  for(let i=0;i<9;i++)this.mobs.push({s:ks[i%ks.length],x:rnd(20,W-20),y:rnd(H*.5,H-20),vx:rnd(12,26)*(Math.random()<.5?-1:1),t:rnd(0,6)})},
 stop(){this.on=false},
 draw(dt){cx.drawImage(ground,200,300,W,H,0,0,W,H);const L=this.mobs.slice().sort((a,b)=>a.y-b.y);
  for(const m of L){m.t+=dt;m.x+=m.vx*dt;if(m.x<-20)m.x=W+20;if(m.x>W+20)m.x=-20;const w=Math.sin(m.t*10);shadow(m.x,m.y,8);spr(m.s,m.x,m.y-Math.abs(w)*2,m.vx<0,1,1,w*.08)}cx.drawImage(VIG,0,0)}};
const _draw=draw;draw=function(dt){if(TITLE.on&&!WV){cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=false;TITLE.draw(dt||1/60);return}_draw(dt)};

/* ---------- 舞台缩放 ---------- */
function fit(){const st=$("#stage"),vw=Math.min(innerWidth,document.documentElement.clientWidth||innerWidth),vh=innerHeight,SH=H*2;
 st.style.height=SH+"px";cv.style.height=SH+"px";if(cv.height!==H)cv.height=H;cx.imageSmoothingEnabled=false;const k=Math.min(vw/720,vh/SH);
 st.style.transform=`translate(-50%,-50%) scale(${k})`}
addEventListener("resize",fit);fit();setTimeout(fit,300);
document.fonts.load("12px FP").finally(()=>{if(atlas.complete)UI.title();else atlas.onload=(o=>()=>{o&&o();UI.title()})(atlas.onload)});
