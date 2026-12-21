/* ===================== 奶蛙幸存者 · 界面 =====================
   标题 / 选武器 / HUD / 升级三选一 / 安迪的小店 / 暂停 / 结算。
   像素边框是开局时用 canvas 现画的九宫格图（CSS border-image），放大 4 倍。 */
const $=s=>document.querySelector(s);
const ui=$("#ui");
const SAVE_K="naiwa-survivor";
let META={best:0,wins:0,runs:0,coins:0,unW:[],unI:[],chars:{xs:1},dmax:0,seenE:{},seenW:{},seenI:{},tut:0,set:{},bestTime:0,lastChar:"xs",lastDanger:0,save:null,lbBest:0};
try{Object.assign(META,JSON.parse(localStorage.getItem(SAVE_K)||"{}"))}catch(e){}
START_UNLOCK_W.forEach(id=>{if(!META.unW.includes(id))META.unW.push(id)});Object.assign(SET,META.set||{});
function saveMeta(){try{localStorage.setItem(SAVE_K,JSON.stringify(META))}catch(e){}}

/* ---------- 像素边框 ---------- */
(function makeFrames(){
 const F={panel:["#2E2838","#463D55","#221D2A"],cream:["#F6F2EA","#FFFFFF","#D6CDBB"],btn:["#F2C14E","#FFE59A","#B8801E"],dark:["#463D55","#5E5272","#2E2838"],
  red:["#E8473B","#FF8A80","#9A2A2A"],green:["#5BBE5A","#9AE38A","#2E7A3A"],blue:["#4FA0E8","#A8DCFF","#1E5C9A"],hud:["#1D1A22","#2E2838","#141218"],
  t1:["#2E2838","#D8D2C4","#6E6A62",1],t2:["#2E2838","#4FB2FF","#1E4F86",1],t3:["#2E2838","#B57BFF","#4D2A86",1],t4:["#2E2838","#FF8A3D","#8A3A12",1],t5:["#3A2A12","#FFD23E","#B8801E",1],t6:["#3A1418","#FF4A4A","#8A1212",1]};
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
   <div class="boss" hidden><span></span><div class="bar f-hud"><i class="fillr"></i></div></div><canvas class="mini" width="60" height="105"></canvas><div class="evchip" hidden></div></div>`);
  e.querySelector(".hp").prepend(iconEl("heart",2,"hic"));
  e.querySelector(".pz").onclick=()=>UI.pause();ui.appendChild(e);this.el=e;this.c={};MM.c=e.querySelector(".mini");const ev=e.querySelector(".evchip");if(WV&&WV.ev&&!isBossWave(G.wave)){ev.hidden=false;ev.textContent=WV.ev.n}else if(G&&G.daily){ev.hidden=false;ev.textContent=(G.daily.weekly?"本周：":"今日：")+(G.daily.mods||[G.daily.mod]).map(k=>DAILY_MODS.find(m=>m.k===k).n).join("+")}
  this.q={hp:e.querySelector(".hp .fillr"),hpt:e.querySelector(".hp span"),xp:e.querySelector(".xp .fillr"),xpt:e.querySelector(".xp span"),wv:e.querySelector(".hc small"),tm:e.querySelector(".hc b"),mo:e.querySelector(".money b"),boss:e.querySelector(".boss"),bn:e.querySelector(".boss span"),bf:e.querySelector(".boss .fillr")}},
 set(k,v,f){if(this.c[k]===v)return;this.c[k]=v;f(v)},
 tick(){if(!this.el||!G||!WV)return;const q=this.q,s=G.S;
  this.set("hp",Math.ceil(P.hp)+"/"+s.hp,v=>{q.hpt.textContent=v;q.hp.style.width=Math.max(0,P.hp/s.hp*100)+"%"});
  this.set("xp",G.lv+":"+G.xp,v=>{q.xpt.textContent="等级 "+G.lv;q.xp.style.width=(G.xp/need(G.lv)*100)+"%"});
  this.set("wv",G.wave,v=>q.wv.textContent=`第 ${v} 波`);
  const left=isBossWave(G.wave)?(WV.bossDead?"胜利":"首领"):Math.max(0,Math.ceil(WV.len-WV.t));
  this.set("tm",left,v=>{q.tm.textContent=v;q.tm.classList.toggle("urg",typeof v==="number"&&v<=5&&v>0)});
  this.set("mo",G.money,v=>{q.mo.textContent=v;q.mo.parentNode.classList.remove("bump");void q.mo.offsetWidth;q.mo.parentNode.classList.add("bump")});
  if(WV.boss&&WV.boss.hp>0)this.set("bh",Math.ceil(WV.boss.hp),v=>q.bf.style.width=Math.max(0,WV.boss.hp/WV.boss.max*100)+"%")}};

const UI={busy:false,
 /* ---------- 标题 ---------- */
 title(){RUN=false;G=null;WV=null;UI.busy=false;clearUI();AU.music("title");TITLE.start();
  const s=layer("title");const sv=META.save;
  s.innerHTML=`<div class="logo"><div class="l1">奶蛙</div><div class="l2">幸存者</div><div class="l3">NAIWA SURVIVORS</div></div>
   <div class="hero"></div>
   ${sv?`<button class="pb f-green big" id="cont">继续 · 第 ${sv.G.wave} 波</button>`:""}
   <button class="pb f-btn ${sv?"":"big"}" id="go">${sv?"新的一局":"开始游戏"}</button>
   <div class="trow"><button class="pb f-dark sm" id="col">收藏馆</button><button class="pb f-dark sm" id="rk">排行榜</button><button class="pb f-dark sm" id="set">设置</button></div>
   <div class="rec f-panel"><div><small>最远</small><b>第 ${META.best} 波</b></div><div><small>通关</small><b>${META.wins} 次</b></div><div><small>奶蛙币</small><b>${META.coins}</b></div></div>
   <div class="ver">奶蛙工作室 · v${VER}</div>`;
  s.querySelector(".hero").append(sprEl(CHARS[META.lastChar||"xs"].spr,6,"bob"));
  const au=()=>{AU.unlock();AU.sfx("ui")};
  s.querySelector("#go").onclick=()=>{au();if(META.save){UI.confirm("开新的一局，上一局的存档就没了。确定吗？",()=>{META.save=null;saveMeta();UI.prep()})}else UI.prep()};
  if(sv)s.querySelector("#cont").onclick=()=>{au();loadRun()};
  s.querySelector("#col").onclick=()=>{au();UI.collection("unlock")};s.querySelector("#rk").onclick=()=>{au();UI.rank(1)};s.querySelector("#set").onclick=()=>{au();UI.settings()}},
 confirm(msg,yes){const m=h(`<div class="modal"><div class="box f-panel"><p class="big">${msg}</p><button class="pb f-red" id="y">确定</button><button class="pb f-dark" id="n">算了</button></div></div>`);ui.append(m);
  m.querySelector("#y").onclick=()=>{AU.sfx("ui");m.remove();yes()};m.querySelector("#n").onclick=()=>{AU.sfx("ui");m.remove()}},

 /* ---------- 出发准备：选角色 / 危险等级 / 开局武器 ---------- */
 prep(){clearUI();const s=layer("pick");let ch=charUnlocked(META.lastChar||"xs")?(META.lastChar||"xs"):"xs",dg=Math.min(META.lastDanger||0,META.dmax),mode=META.lastMode||"normal";if(mode==="endless"&&!META.wins)mode="normal";
  const owned=hatsOwned();let hat=owned.includes(META.hat)?META.hat:"none";let wp=META.lastW||"pistol",full=META.runs>0,showHat=false,map=META.lastMap||"grass";const wOk=(id,c)=>META.unW.includes(id)&&(CHARS[c].rule!=="melee"||WEAPONS[id].m==="melee");const fixW=()=>{if(!wOk(wp,ch))wp=START_WEAPONS.find(id=>wOk(id,ch))};fixW();
  const go=(id,c,d,daily)=>{AU.sfx("pickcard");META.runs++;if(!daily){META.lastChar=c;META.lastDanger=d;META.lastW=id}META.lastMode=mode;META.hat=hat;META.seenW[id]=1;saveMeta();TITLE.stop();newRun(id,c,d);G.mode=daily?"daily":mode;G.map=daily?"grass":map;if(!daily)META.lastMap=map;G.hat=hat;
   if(daily){G.daily=daily;G.seed=daily.seed;if(daily.weekly)G.mode="weekly";if(hasMod("rich"))G.money=80;calcStats();P.hp=G.S.hp}charStart();P.hp=G.S.hp;STREAK.n=0;TUTS.step=0;TUTS.t=0;TUTS.mv=0;TUTS.laughShown=META.tut?2:0;startWave()};
  const draw=()=>{const D0=mode==="daily"?dailySetup():mode==="weekly"?weeklySetup():null;
   if(!full){s.innerHTML=`<div class="ttl f-cream">第一次出发</div><div class="first f-panel"><div class="pt"></div><b>${CHARS.xs.n} · ${WEAPONS.pistol.n}</b>
     <p>拖动屏幕来走路，<b>武器会自己打</b>。</p><p>每打完一波，去安迪的小店买武器和装备。</p><p>撑过 20 波就赢了！</p></div>
     <button class="pb f-btn big" id="fgo">出发！</button><button class="pb f-dark sm" id="fmore">我想自己选</button><button class="pb f-dark sm" id="back">返回</button>`;
    s.querySelector(".first .pt").append(sprEl(CHARS.xs.spr,5,"bob"));s.querySelector("#fgo").onclick=()=>go("pistol","xs",0);
    s.querySelector("#fmore").onclick=()=>{AU.sfx("ui");full=true;draw()};s.querySelector("#back").onclick=()=>{AU.sfx("ui");UI.title()};return}
   s.innerHTML=`<div class="ttl f-cream">出发准备</div>
   <div class="modes" ${META.runs>0?"":"hidden"}>${Object.keys(MODES).map(k=>`<button class="md ${k===mode?"on":""} ${k==="endless"&&!META.wins?"lock":""}" data-m="${k}"><b>${MODES[k].n}</b><small>${k==="endless"&&!META.wins?MODES[k].lock:MODES[k].d}</small></button>`).join("")}</div>
   ${D0?`<div class="daily f-panel"><div class="dh">${D0.weekly?`每周挑战 · ${String(D0.key).slice(0,4)} 年第 ${String(D0.key).slice(4)} 周`:`今日挑战 · ${String(D0.key).slice(4,6)} 月 ${String(D0.key).slice(6)} 日`}</div><div class="dr"><div class="pt"></div><div class="tx">${(D0.mods||[D0.mod]).map(k=>{const M=DAILY_MODS.find(m=>m.k===k);return`<b>${D0.weekly?"本周":"今日"}规则：${M.n}</b><p>${M.d}</p>`}).join("")}<p>角色：${CHARS[D0.char].n} · 武器：${WEAPONS[D0.weapon].n} · 危险 1</p><p class="best">${D0.weekly?"本周":"今日"}最好：${(D0.weekly?META.weeklyBest:META.dailyBest)&&(D0.weekly?META.weeklyBest:META.dailyBest).k===D0.key?"第 "+Math.floor((D0.weekly?META.weeklyBest:META.dailyBest).s/1000)+" 波":"还没打"}</p></div></div><button class="pb f-btn big" id="dgo">开始${D0.weekly?"每周":"今日"}挑战</button></div>`:`
   <div class="maps">${Object.keys(MAPS).map(k=>`<button class="mp mp-${k} ${k===map?"on":""}" data-mp="${k}"><b>${MAPS[k].n}</b><small>${MAPS[k].d}</small>${k==="ocean"?"<i>新</i>":""}</button>`).join("")}</div>
   <div class="lbl2"><i class="stp">1</i>选角色</div><div class="chars"></div>
   <div ${META.dmax>0?"":"hidden"}><div class="lbl2">危险等级 <small>${DANGER[dg].d}</small></div><div class="dgs">${DANGER.map((D,i)=>`<button class="dg ${i===dg?"on":""} ${i>META.dmax?"lock":""}" data-i="${i}">${i}</button>`).join("")}</div></div>`}
   <button class="pb f-dark sm hatT" ${owned.length>1&&!showHat?"":"hidden"}>帽子：${hat==="none"?"不戴":HATS[hat].n} ›</button><div ${owned.length>1&&showHat?"":"hidden"}><div class="lbl2">帽子 <small>${owned.length>1?"完成成就解锁更多":"完成成就就能解锁帽子"}</small></div><div class="hats">${Object.keys(HATS).map(k=>`<button class="ht ${k===hat?"on":""} ${owned.includes(k)?"":"lock"}" data-h="${k}" title="${HATS[k].n}"></button>`).join("")}</div></div>
   ${D0?"":`<div class="lbl2"><i class="stp">2</i>选开局武器</div><div class="wgrid"></div><div class="goBar"><button class="pb f-dark sm" id="back">返回</button><button class="pb f-btn big" id="pgo">出发！<small>${CHARS[ch].n} · ${WEAPONS[wp]?WEAPONS[wp].n:""}</small></button></div>`}${D0?`<button class="pb f-dark" id="back">返回</button>`:""}`;
   s.querySelectorAll(".md").forEach(b=>b.onclick=()=>{const m=b.dataset.m;if(m==="endless"&&!META.wins){AU.sfx("no");UI.banner("还没解锁","先通关一次普通模式");return}AU.sfx("ui");mode=m;draw()});
   s.querySelectorAll(".ht").forEach(b=>{const k=b.dataset.h;if(k!=="none"&&hatImg(k)){const c=document.createElement("canvas"),im=hatImg(k);c.width=im.width;c.height=im.height;c.getContext("2d").drawImage(im,0,0);c.className="spr";c.style.width=im.width*4+"px";c.style.height=im.height*4+"px";b.append(c)}else b.textContent="不戴";
    b.onclick=()=>{if(!owned.includes(k)){AU.sfx("no");const A=ACH.find(a=>a.hat===k);UI.banner(HATS[k].n,A?`成就「${A.n}」：${A.d}`:"12 月限定");return}AU.sfx("ui");hat=k;draw()}});
   s.querySelectorAll(".mp").forEach(b=>b.onclick=()=>{AU.sfx("ui");map=b.dataset.mp;draw()});
   const hT=s.querySelector(".hatT");if(hT)hT.onclick=()=>{AU.sfx("ui");showHat=true;draw()};
   s.querySelector("#back").onclick=()=>{AU.sfx("ui");UI.title()};
   if(D0){s.querySelector(".daily .pt").append(sprEl(CHARS[D0.char].spr,3));s.querySelector("#dgo").onclick=()=>go(D0.weapon,D0.char,1,D0);return}
   const C=s.querySelector(".chars");for(const k in CHARS){const c=CHARS[k],un=charUnlocked(k);const e=h(`<button class="ch f-${k===ch?"t4":"t1"} ${un?"":"lock"}"><div class="pt"></div><b>${un?c.n:"？？？"}</b><small>${un?c.d:c.lock.d}</small></button>`);
    e.querySelector(".pt").append(sprEl(c.spr,3,un?"":"sil"));e.onclick=()=>{if(!un){if(c.lock.t==="coin"){if(META.coins>=c.lock.v){META.coins-=c.lock.v;META.chars[k]=1;saveMeta();AU.sfx("unlock");ch=k;draw()}else{AU.sfx("no");UI.banner("奶蛙币不够",`要 ${c.lock.v}，现在有 ${META.coins}`)}return}AU.sfx("no");UI.banner(c.n,c.lock.d);return}AU.sfx("ui");ch=k;fixW();draw()};C.append(e)}
   /* 2.1.1：手机上角色介绍会被截断——下面单独放一块，写完整的介绍和属性 */
   {const c=CHARS[ch],st=Object.entries(c.s||{}).map(([k,v])=>STATS[k]?`<i class="${v>0?"up":"dn"}">${STATS[k].n} ${v>0?"+":""}${v}${STATS[k].u||""}</i>`:"").join("");
    const det=h(`<div class="chDet f-panel"><b>${c.n}</b><p>${c.d}</p>${st?`<div class="chSt">${st}</div>`:""}</div>`);C.after(det)}
   s.querySelector("#pgo").onclick=()=>go(wp,ch,dg);
   s.querySelectorAll(".dg").forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(i>META.dmax){AU.sfx("no");UI.banner("还没解锁",`通关危险 ${i-1} 才能开`);return}AU.sfx("ui");dg=i;draw()});
   const W2=s.querySelector(".wgrid");START_WEAPONS.filter(id=>CHARS[ch].rule!=="melee"||WEAPONS[id].m==="melee").forEach((id,i)=>{const D=WEAPONS[id],C2=CLASSES[D.cls],un=META.unW.includes(id);
    const b=h(`<button class="wcard sm ${id===wp?"f-t4 on":"f-t1"} ${un?"":"lock"}" style="--d:${i*.03}s"><div class="tile" style="--c:${C2.c}"></div><b>${un?D.n:"未解锁"}</b><span class="chip" style="--c:${C2.c}">${C2.n}</span></button>`);
    b.querySelector(".tile").append(wEl(id,4));b.onclick=()=>{if(!un){AU.sfx("no");UI.banner("还没解锁","去收藏馆用奶蛙币解锁");return}AU.sfx("ui");wp=id;draw()};W2.append(b)})};draw()},

 /* ---------- 收藏馆：解锁 + 图鉴 ---------- */
 collection(tab){clearUI();const s=layer("col");
  const draw=()=>{s.innerHTML=`<div class="ttl f-cream">收藏馆</div><div class="coins f-hud"><i data-ic="coin"></i><b>${META.coins}</b><small>奶蛙币：每局结束按成绩发</small></div>
   <div class="tabs">${[["tal","天赋"],["unlock","解锁"],["ach","成就"],["end","结局"],["wpn","武器"],["itm","装备"],["enm","怪物"]].map(([k,n])=>`<button class="pb sm f-${k===tab?"btn":"dark"}" data-t="${k}">${n}</button>`).join("")}</div>
   <div class="colbody"></div><button class="pb f-dark" id="back">返回</button>`;
   s.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{AU.sfx("ui");tab=b.dataset.t;draw()});
   const B=s.querySelector(".colbody");
   if(tab==="end")UI.endTab(B);
   else if(tab==="tal"){META.tal=META.tal||{};TALENTS.forEach(T=>{const n=talentLv(T.k),full=n>=T.max,c=full?0:T.cost[n];const e=h(`<div class="ul f-panel tl"><div class="tx"><b>${T.n} <i>${"■".repeat(n)}${"□".repeat(T.max-n)}</i></b><p>${T.d}${T.max>1?"（每级）":""}</p></div>${full?`<span class="ok">满级</span>`:`<button class="pb sm f-${META.coins>=c?"btn":"dark"}">${c}</button>`}</div>`);
     if(!full)e.querySelector("button").onclick=()=>{if(T.req&&!talentLv(T.req)){AU.sfx("no");UI.banner("还不能点","要先点「"+TALENTS.find(x=>x.k===T.req).n+"」");return}if(META.coins<c){AU.sfx("no");return}META.coins-=c;META.tal[T.k]=n+1;saveMeta();AU.sfx("unlock");draw()};B.append(e)})}
   else if(tab==="ach"){const ok=ACH.filter(a=>META.ach&&META.ach[a.k]).length;B.append(h(`<p class="dexn">成就 ${ok} / ${ACH.length}</p>`));
    ACH.forEach(A=>{const got=META.ach&&META.ach[A.k];const e=h(`<div class="ul f-panel ${got?"":"done"}"><div class="ic"></div><div class="tx"><b>${A.n}</b><p>${A.d}</p></div><span class="ok">${got?"已完成":"未完成"}</span></div>`);const im=hatImg(A.hat);if(im){const c=document.createElement("canvas");c.width=im.width;c.height=im.height;c.getContext("2d").drawImage(im,0,0);c.className="spr"+(got?"":" sil");c.style.width=im.width*5+"px";c.style.height=im.height*5+"px";e.querySelector(".ic").append(c)}B.append(e)});
    const cn=Object.keys(META.combos||{}).length;B.append(h(`<p class="dexn" style="margin-top:14px">隐藏组合 ${cn} / ${COMBOS.length}</p>`));COMBOS.forEach(c=>{const got=META.combos&&META.combos[c.k];B.append(h(`<div class="ul f-panel ${got?"":"done"}"><div class="tx"><b>${got?c.n:"？？？"}</b><p>${got?`${ITEMS[c.a].n} + ${ITEMS[c.b].n}：${c.d}`:"把两件特定装备凑在一起试试"}</p></div></div>`))})}
   else if(tab==="unlock"){const rows=[...Object.entries(UNLOCK_W).map(([id,c])=>({t:"w",id,c,n:WEAPONS[id].n,d:WEAPONS[id].d,un:META.unW.includes(id)})),...Object.entries(UNLOCK_I).map(([id,c])=>({t:"i",id,c,n:ITEMS[id].n,d:Object.entries(ITEMS[id].s).map(([k,v])=>STATS[k].n+fmtV(k,v)).join(" "),un:META.unI.includes(id)}))];
    rows.forEach(r=>{const e=h(`<div class="ul f-panel ${r.un?"done":""}"><div class="ic"></div><div class="tx"><b>${r.n}</b><p>${r.d}</p></div>${r.un?`<span class="ok">已解锁</span>`:`<button class="pb sm f-${META.coins>=r.c?"btn":"dark"}">${r.c}</button>`}</div>`);
     e.querySelector(".ic").append(r.t==="w"?wEl(r.id,3):iconEl(ITEMS[r.id].ic,3));
     if(!r.un)e.querySelector("button").onclick=()=>{if(META.coins<r.c){AU.sfx("no");return}META.coins-=r.c;(r.t==="w"?META.unW:META.unI).push(r.id);saveMeta();AU.sfx("unlock");draw()};B.append(e)})}
   else{const G2=h(`<div class="dex"></div>`);B.append(G2);
    const list=tab==="wpn"?Object.keys(WEAPONS):tab==="itm"?Object.keys(ITEMS):Object.keys(ENEMIES);
    const seen=tab==="wpn"?META.seenW:tab==="itm"?META.seenI:META.seenE;let n=0;
    list.forEach(id=>{const ok=!!seen[id];if(ok)n++;const e=h(`<button class="dx f-${ok?(tab==="wpn"&&WEAPONS[id].evo?"t4":"t1"):"hud"}"></button>`);
     if(tab==="wpn")e.append(wEl(id,3));else if(tab==="itm")e.append(iconEl(ITEMS[id].ic,3));else e.append(sprEl(ENEMIES[id].spr,id.startsWith("b_")?1:2));
     if(!ok)e.classList.add("unk");
     e.onclick=()=>{AU.sfx("ui");if(!ok){UI.banner("？？？","还没遇到过");return}
      let t,d;if(tab==="wpn"){const D=WEAPONS[id];t=D.n;d=D.evo?`进化武器：${WEAPONS[D.evo].n}（红色）+ ${ITEMS[EVOS.find(x=>x.to===id).item].n}。${D.d}`:D.d+(EVOS.find(x=>x.from===id)?`　红色时配「${ITEMS[EVOS.find(x=>x.from===id).item].n}」可以进化。`:"")}
      else if(tab==="itm"){const I=ITEMS[id];t=I.n;d=Object.entries(I.s).map(([k,v])=>STATS[k].n+fmtV(k,v)).join("　")}
      else{const E=ENEMIES[id];t=E.n;d=({chase:"直直地冲过来",zig:"走 S 形",shoot:"远远地吐蛋",charge:"蓄力后猛冲，看到红线快躲开",plague:"走过的地方留下毒圈",summon:"会召唤奶鼠",bomb:"贴近后鼓起来自爆，红圈里别站",laser:"瞄准一秒后放激光",boss1:"第 10 波首领，喷火圈",boss2:"最终首领，会瞬移、放弹幕"})[E.ai]+(E.split?"，死了分成两只小的":"")}
      UI.banner(t,d)};G2.append(e)});
    B.prepend(h(`<p class="dexn">已收集 ${n} / ${list.length}</p>`))}
   fillIcons(s,2);s.querySelector("#back").onclick=()=>{AU.sfx("ui");UI.title()}};draw()},

 /* ---------- 排行榜 ---------- */
 rank(board){const m=h(`<div class="modal"><div class="box wide f-panel rank"></div></div>`);ui.append(m);const box=m.querySelector(".box");
  const draw=async()=>{box.innerHTML=`<div class="ttl f-cream">排行榜</div><div class="tabs">${[[1,"最远"],[2,"最快"],[3,"无尽"],[6,"无尽周榜"],[4,"今日"],[5,"本周"]].map(([k,n])=>`<button class="pb sm f-${k===board?"btn":"dark"}" data-b="${k}">${n}</button>`).join("")}</div>
   <p class="me">我的：<b>${board===1?LBX.fmt1(META.lbBest||0):board===2?(META.bestTime?LBX.fmtT(META.bestTime):"还没通关"):board===3||board===6?(META.endlessBest?"第 "+META.endlessBest+" 波":"还没打"):board===4?(META.dailyBest&&META.dailyBest.k===todayKey()?"第 "+Math.floor(META.dailyBest.s/1000)+" 波":"今天还没打"):(META.weeklyBest&&META.weeklyBest.k===weekKey()?"第 "+Math.floor(META.weeklyBest.s/1000)+" 波":"本周还没打")}</b></p><div class="rkl">${LBX.ok()?"<p>正在读取……</p>":"<p>在 B站 里打开游戏，就能看到全服排行榜。</p>"}</div><button class="pb f-btn" id="ok">关上</button>`;
   box.querySelectorAll(".tabs button").forEach(b=>b.onclick=()=>{AU.sfx("ui");board=+b.dataset.b;draw()});box.querySelector("#ok").onclick=()=>{AU.sfx("ui");m.remove()};
   if(!LBX.ok())return;const o=await LBX.get(board);const el=box.querySelector(".rkl");if(!el)return;if(o.err){el.innerHTML="<p>全服榜暂时连不上，稍后再试。</p>";return}
   el.innerHTML=o.list.length?o.list.map((r,i)=>`<div class="rr"><b>${r.rank||i+1}</b><span>${String(r.nickname||"奶蛙").replace(/[<>&"]/g,"").slice(0,12)}</span><em>${board===1?LBX.fmt1(r.score):board===2?LBX.fmtT(LBX.decT(r.score)):board===3||board===6?"第 "+r.score+" 波":"第 "+Math.floor(r.score/1000)+" 波 · "+(r.score%1000)+" 只"}</em></div>`).join(""):"<p>还没有人上榜，第一名就是你。</p>"};draw()},

 /* ---------- 设置 ---------- */
 settings(){const m=h(`<div class="modal"><div class="box f-panel"><div class="ttl f-cream">设置</div><div class="sets"></div><button class="pb f-btn" id="ok">好</button></div></div>`);ui.append(m);
  const rows=[["music","音乐"],["sfx","音效"],["shake","屏幕震动"],["vib","手机震动"],["fixedStick","固定摇杆","摇杆固定在左下角，不跟手"],["dmgNum","伤害数字","打怪时飘出来的数字"],["lite","省电模式","少画粒子、伤害数字"],["liteAuto","卡顿时自动省电"]];
  const draw=()=>{m.querySelector(".sets").innerHTML=rows.map(([k,n,d])=>`<button class="sw" data-k="${k}"><span>${n}${d?`<small>${d}</small>`:""}</span><i class="${SET[k]?"on":""}">${SET[k]?"开":"关"}</i></button>`).join("");
   m.querySelectorAll(".sw").forEach(b=>b.onclick=()=>{const k=b.dataset.k;SET[k]=!SET[k];META.set=Object.assign({},SET);saveMeta();AU.setVol();AU.sfx("ui");draw()})};draw();
  m.querySelector("#ok").onclick=()=>{AU.sfx("ui");m.remove()}},

 /* ---------- 新手提示 ---------- */
 hint(t,kind){let e=$(".hint");if(!t){if(e){e.classList.add("out");setTimeout(()=>e.remove(),250)}return}if(e)e.remove();
  e=h(`<div class="hint ${kind||""}"><div class="b f-cream">${t}</div></div>`);if(kind==="move")e.append(h(`<div class="hand"></div>`));ui.appendChild(e)},

 hud(on){clearUI();if(!on)return;HUD.build();
  const l=h(`<button class="laugh f-dark" id="laugh"><span class="fill"></span><span class="lb">奶蛙笑</span></button>`);l.querySelector(".fill").after(sprEl("andi_s",3,"an"));
  l.onpointerdown=e=>{e.stopPropagation();e.preventDefault();laughNow()};ui.append(l);UI.laughBtn()},
 hudTick(){HUD.tick()},
 laughBtn(){const l=$("#laugh");if(!l||!G)return;l.querySelector(".fill").style.height=(G.laugh*100)+"%";l.classList.toggle("ready",G.laugh>=1)},
 bossBar(e){if(!HUD.el)return;const b=HUD.q.boss;if(!e){b.hidden=true;return}b.hidden=false;HUD.q.bn.textContent=e.E.n;HUD.c.bh=null},
 banner(a,b,c){const old=$(".banner");if(old)old.remove();const e=h(`<div class="banner"><div class="rib">${a}</div>${b?`<div class="sub">${b}</div>`:""}${c?`<div class="sub s2">${c}</div>`:""}</div>`);ui.appendChild(e);setTimeout(()=>e.classList.add("out"),1700);setTimeout(()=>e.remove(),2200)},

 pause(){if(!RUN||UI.busy)return;PAUSE=true;AU.music(null);const m=h(`<div class="modal"><div class="box f-panel"><div class="ttl f-cream">暂停</div>
   <button class="pb f-btn" id="c">继续</button><button class="pb f-dark" id="st">看属性</button><button class="pb f-dark" id="sg">设置</button><button class="pb f-dark red" id="q">放弃这一局</button></div></div>`);
  ui.append(m);m.querySelector("#c").onclick=()=>{AU.sfx("ui");m.remove();PAUSE=false;AU.music(G.wave===10||G.wave===20?"boss":"fight")};
  m.querySelector("#st").onclick=()=>UI.stats();m.querySelector("#sg").onclick=()=>UI.settings();m.querySelector("#q").onclick=()=>{m.remove();RUN=false;UI.over(false)}},

 stats(){const s=calcStats();const m=h(`<div class="modal"><div class="box wide f-panel"><div class="ttl f-cream">属性</div><div class="stats">${STAT_ORDER.map(k=>`<div class="st"><i data-ic="${STATS[k].ic}"></i><span>${STATS[k].n}</span><b class="${s[k]<STATS[k].b?"neg":s[k]>STATS[k].b?"pos":""}">${s[k]}${STATS[k].u||""}</b></div>`).join("")}</div>
   <div class="sub2">武器类别</div><div class="clsl">${Object.keys(CLASSES).map(k=>{const n=classCount(k),C=CLASSES[k],lv=Math.min(3,Math.floor(n/2));return`<div class="cl ${lv?"on":""}" style="--c:${C.c}"><b>${C.n} ${n}</b><p>${[1,2,3].map(i=>`<span class="${lv>=i?"on":""}">${i*2}：${Object.entries(C.b[i]).map(([kk,v])=>STATS[kk].n+fmtV(kk,v)).join(" ")}</span>`).join("")}</p></div>`}).join("")}</div>
   <button class="pb f-btn" id="ok">好</button></div></div>`);fillIcons(m,2);ui.append(m);m.querySelector("#ok").onclick=()=>{AU.sfx("ui");m.remove()}},

 /* ---------- 升级：三张加成卡 ---------- */
 levelCards(){UI.busy=true;PAUSE=true;INPUT.id=null;AU.sfx("card");andiSay("lv");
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
 afterWave(){clearUI();UI.hint(null);if(G.wave>2&&!META.tut){META.tut=1;saveMeta()}if(G.lvQ>0){UI.afterLv=()=>UI.shop();UI.levelCards()}else UI.shop()},

 /* ---------- 安迪的小店 ---------- */
 shop(){clearUI();AU.music("shop");G.shopN++;G.rerolls=0;
  const kept=(G.offers||[]).filter(o=>o&&o.lock);G.offers=kept;while(G.offers.length<4+talentLv('slot'))G.offers.push(rollOffer());AU.voice('shop');
  const msg=G.interestMsg?`利息到账！${G.interestMsg} 奶滴～`:ANDI_LINES[G.shopN%ANDI_LINES.length];G.interestMsg=null;UI.shopDraw(msg,true)},
 shopDraw(say,anim){saveRun();if(!META.tutShop){META.tutShop=1;saveMeta();say="第一次来？买武器和装备变强。两把一样的武器能合成，锁住的商品下次还在！"}const old=$(".shop");const keepScroll=old?old.scrollTop:0;if(old)old.remove();calcStats();
  const s=layer("shop"+(anim?" anim":""));
  s.innerHTML=`<div class="top"><div class="andi"></div><div class="say f-cream">${say}</div></div>
   <div class="bar2"><div class="rib">安迪的小店${earlyDisc()<1?`<em class="sale">开业特价 ${+(earlyDisc()*10).toFixed(1)} 折</em>`:""}</div><div class="money f-hud">${drop()}<b>${G.money}</b></div></div>
   <div class="offers"></div>
   <div class="row"><button class="pb f-blue sm" id="rr">刷新 ${rerollCost()}${drop()}</button><span class="tip">锁住的商品下次还在</span></div>
   <div class="inv f-panel">
    <div class="lbl">武器 <b>${G.weapons.length}/${maxSlots()}</b><small>点一下合成或卖掉</small></div><div class="wslots"></div>
    <div class="lbl">装备 <b>${Object.values(G.items).reduce((a,b)=>a+b,0)}</b></div><div class="bag"></div>
    <div class="cls"></div></div>
   <div class="bottom"><button class="pb f-dark" id="st">属性</button><button class="pb f-btn big" id="next">开始第 ${G.wave} 波${G.wave===10||G.wave===20?" · 首领":""}</button></div>`;
  s.querySelector(".andi").append(sprEl("andi",3,"bob2"));
  const O=s.querySelector(".offers");
  G.offers.forEach((o,i)=>{if(!o){O.append(h(`<div class="offer sold f-panel"><span>已买走</span></div>`));return}
   const isW=o.type==="w",D=isW?WEAPONS[o.id]:ITEMS[o.id],t=o.t,col=TIER[t].c;
   const tg=!isW&&D.fx?TAGS[Object.keys(D.fx)[0]]:null;const chip=isW?`<span class="chip" style="--c:${CLASSES[D.cls].c}">${CLASSES[D.cls].n}</span>`:tg?`<span class="chip" style="--c:${TAG_COL[tg]}">${tg}</span>`:`<span class="chip" style="--c:#C9C3D6">装备</span>`;
   const body=isW?`<div class="nums"><div><small>伤害</small><b>${D.dmg[t]}</b></div><div><small>冷却</small><b>${D.cd[t]}s</b></div></div><p class="d">${D.d}</p>`:`${D.d?`<p class="fxd">${D.d}</p>`:""}<div class="srs">${statRows(D.s)}</div>`;
   const hint=offerHint(o);
   const b=h(`<div class="offer f-t${t} ${o.lock?"locked":""}" style="--c:${col};--d:${i*.05}s"><div class="hd"><span class="tr">${TIER[t].n}</span>${chip}<button class="lk">${o.lock?"已锁":"锁"}</button></div>
     <div class="tile" style="--c:${col}"></div>${hint?`<div class="ohint">${hint}</div>`:""}<b class="nm">${D.n}</b>${body}<button class="buy f-${G.money<o.price?"dark":"btn"}">${o.full&&o.full>o.price?`<s>${o.full}</s>`:""}${o.price}${drop()}</button></div>`);
   b.querySelector(".tile").append(isW?wEl(o.id,5):iconEl(D.ic,4));
   b.querySelector(".lk").onclick=e=>{e.stopPropagation();o.lock=!o.lock;AU.sfx("ui");UI.shopDraw(say)};
   b.querySelector(".buy").onclick=()=>buy(i,say);O.append(b)});
  fillIcons(s,2);
  s.querySelector("#rr").onclick=()=>{const c=rerollCost();if(G.money<c){AU.sfx("no");return}G.money-=c;G.rerolls++;AU.sfx("reroll");G.offers=G.offers.map(o=>o&&o.lock?o:rollOffer());UI.shopDraw(pick(ANDI_LINES),true)};
  s.querySelector("#st").onclick=()=>{AU.sfx("ui");UI.stats()};
  const WS=s.querySelector(".wslots");if(maxSlots()>6)WS.classList.add("w8");for(let i=0;i<maxSlots();i++){const w=G.weapons[i];
   if(!w){WS.append(h(`<div class="ws f-hud"></div>`));continue}
   const canM=canMergeT(w)&&G.weapons.some((x,k)=>k!==i&&x.id===w.id&&x.t===w.t),canE=evoOf(w);
   const e=h(`<button class="ws f-t${w.t}">${canE?`<i class="up evo">进化</i>`:canM?`<i class="up">合</i>`:""}</button>`);e.append(wEl(w.id,3));e.onclick=()=>weaponMenu(i,say);WS.append(e)}
  const BG=s.querySelector(".bag");const ids=Object.keys(G.items);
  if(!ids.length)BG.append(h(`<p class="empty">还没有装备。装备会加属性，可以叠好几个。</p>`));
  ids.forEach(id=>{const it=ITEMS[id];iPieces(id,G.items[id]).forEach((c,k)=>{if(!c)return;const t=tierAt(it.r,k);const e=h(`<div class="it f-t${t}${t===6?" myth":""}"></div>`);e.append(iconEl(it.ic,2));if(c>1)e.append(h(`<i>${c}</i>`));if(k===0&&c===2)e.append(h(`<em class="nx">2/3</em>`));BG.append(e)})});
  const CL=s.querySelector(".cls");CL.innerHTML=Object.keys(CLASSES).map(k=>{const n=classCount(k),C=CLASSES[k],lv=Math.min(3,Math.floor(n/2));return`<span class="${lv?"on":""}" style="--c:${C.c}">${C.n} ${n}${lv?` · ${lv}级`:""}</span>`}).join("");
  s.querySelector("#next").onclick=()=>{AU.sfx("ui");startWave()};
  s.scrollTop=keepScroll},

 /* ---------- 结算 ---------- */
 over(win){RUN=false;UI.busy=false;clearUI();UI.hint(null);AU.music(null);const md=G.mode||"normal";if(win){AU.laugh();AU.sfx("clear");META.wins++;achGive("win");if(G.danger>=3)achGive("d3")}
  const reached=win?WAVES:G.wave,done=win?WAVES:G.wave-1;META.best=Math.max(META.best,Math.min(WAVES,done));META.save=null;
  const earned=Math.round((done*3+G.kills/40+(win?40:0))*(1+G.danger*.25)*(md==="daily"||md==="weekly"?1.5:1));META.coins+=earned;
  const news=[];for(const k in CHARS){const c=CHARS[k];if(c.lock&&c.lock.t!=="coin"&&!META.chars[k]&&charUnlocked(k))news.push("新角色："+c.n)}
  if(win&&md==="normal"&&G.danger===META.dmax&&META.dmax<5){META.dmax++;news.push("危险等级 "+META.dmax+" 解锁")}
  if(win&&md!=="daily"&&(!META.bestTime||G.time<META.bestTime))META.bestTime=Math.round(G.time);
  let sc=0;try{if(md==="normal"){sc=G.danger*100+Math.min(WAVES,done);if(sc>(META.lbBest||0))META.lbBest=sc;if(sc>0)LBX.submit(1,sc);if(win)LBX.submit(2,LBX.encT(G.time))}
   else if(md==="endless"){if(done>(META.endlessBest||0))META.endlessBest=done;LBX.submit(3,done)}
   else if(md==="weekly"){sc=Math.max(1,done)*1000+Math.min(999,G.kills);const k=G.daily.key;if(!META.weeklyBest||META.weeklyBest.k!==k||sc>META.weeklyBest.s)META.weeklyBest={k,s:sc};LBX.submit(5,sc);if(done>=15)achGive("weekly")}
   else{sc=Math.max(1,done)*1000+Math.min(999,G.kills);const k=G.daily.key;if(!META.dailyBest||META.dailyBest.k!==k||sc>META.dailyBest.s)META.dailyBest={k,s:sc};LBX.submit(4,sc)}}catch(e){}
  waveAch();saveMeta();
  const tot=Object.values(G.wdmg||{}).reduce((x,y)=>x+y,0)||1,wd=Object.entries(G.wdmg||{}).sort((x,y)=>y[1]-x[1]).slice(0,6);
  const s=layer("over "+(win?"win":"lose"));
  s.innerHTML=`<div class="rib big">${win?"通关！":md==="endless"?"无尽之旅结束":"奶蛙倒下了…"}</div><div class="hero"></div>
   <div class="sum f-panel"><div><small>${md==="daily"?"今日挑战":md==="weekly"?"每周挑战":"到达"}</small><b>第 ${reached} 波</b></div><div><small>打倒</small><b>${G.kills}</b></div><div><small>总伤害</small><b>${G.dmgDone}</b></div><div><small>用时</small><b>${LBX.fmtT(G.time)}</b></div></div>
   <div class="wdmg f-panel"><div class="wdh">伤害统计</div>${wd.map(([id,v])=>`<div class="wdr"><i data-w="${id}"></i><span>${WEAPONS[id].n}</span><div class="bar3"><b style="width:${v/tot*100}%;background:${CLASSES[WEAPONS[id].cls].c}"></b></div><em>${Math.round(v/tot*100)}%</em></div>`).join("")||"<p>这局没打出伤害</p>"}</div>
   <div class="earn f-hud"><i data-ic="coin"></i>奶蛙币 <b>+${earned}</b></div>
   ${news.map(n=>`<div class="newun">${n}</div>`).join("")}
   ${win&&md==="normal"?`<button class="pb f-green big" id="endless">继续 · 无尽模式</button>`:""}
   <button class="pb f-btn ${win&&md==="normal"?"":"big"}" id="again">再来一局</button><div class="trow"><button class="pb f-blue sm" id="shr">分享</button><button class="pb f-dark sm" id="col">收藏馆</button><button class="pb f-dark sm" id="home">回标题</button></div>`;
  s.querySelector(".hero").append(win?sprEl("andi",4,"bob"):sprEl(CHARS[G.char].spr,6,"dead"));fillIcons(s,2);if(news.length)setTimeout(()=>AU.sfx("unlock"),600);
  s.querySelectorAll("[data-w]").forEach(e=>e.replaceWith(wEl(e.dataset.w,2)));
  if(win&&md==="normal")s.querySelector("#endless").onclick=()=>{AU.sfx("pickcard");G.mode="endless";G.win=false;G.wave=21;RUN=false;UI.travel(biomeOf(21),()=>UI.afterWave())};
  s.querySelector("#shr").onclick=()=>{AU.sfx("ui");UI.share(win)};s.querySelector("#again").onclick=()=>{AU.sfx("ui");UI.prep()};s.querySelector("#home").onclick=()=>{AU.sfx("ui");UI.title()};s.querySelector("#col").onclick=()=>{AU.sfx("ui");UI.collection("unlock")}},
 /* ---------- 换地图过场 ---------- */
 travel(B,cb){clearUI();AU.music(null);AU.sfx("clear");const i=BIOMES.indexOf(B);const m=h(`<div class="travel" style="--g1:${B.g[0]};--g2:${B.g[3]};--e:${B.edge}"><div class="sky"></div><div class="hills"></div><div class="hills h2"></div><div class="road"></div><div class="walker"></div><div class="tt"><small>第 ${G.wave} 波起</small><b>${B.n}</b></div></div>`);
  m.querySelector(".walker").append(sprEl(CHARS[G.char].spr,4,"walk"));ui.appendChild(m);let done=false;const fin=()=>{if(done)return;done=true;m.remove();cb()};m.onclick=fin;setTimeout(fin,2600)},
 /* ---------- 安迪的赌局（波次事件） ---------- */
 gamble(){PAUSE=true;INPUT.id=null;UI.busy=true;const bet=Math.max(5,Math.floor(G.money*.3)),box=Math.max(20,Math.round(30*waveMul()));
  const m=h(`<div class="modal"><div class="box f-panel gmb"><div class="andi"></div><div class="ttl f-cream">安迪的赌局</div><p>「来玩一把？」</p>
   <button class="pb f-btn" id="g1" ${G.money<5?"disabled":""}>押 ${bet} 奶滴：一半机会翻倍</button><button class="pb f-blue" id="g2" ${G.money<box?"disabled":""}>买神秘盲盒：${box} 奶滴</button><button class="pb f-dark" id="g3">不赌，接着打</button></div></div>`);
  m.querySelector(".andi").append(sprEl("andi",2,"bob2"));ui.append(m);
  const close=(t,d)=>{m.remove();UI.busy=false;PAUSE=false;P.inv=Math.max(P.inv,.8);if(t)UI.banner(t,d||"")};
  m.querySelector("#g1").onclick=()=>{if(G.money<5)return;if(Math.random()<.5){G.money+=bet;AU.sfx("jackpot");close("赢了！",`+${bet} 奶滴`)}else{G.money-=bet;AU.sfx("no");close("输了……",`-${bet} 奶滴，安迪笑得很开心`);AU.laugh()}};
  m.querySelector("#g2").onclick=()=>{if(G.money<box)return;G.money-=box;const t=Math.random()<.25?4:Math.random()<.6?3:2;const ids=Object.keys(ITEMS).filter(k=>ITEMS[k].r===t&&(!UNLOCK_I[k]||META.unI.includes(k)));const id=pick(ids);G.items[id]=(G.items[id]||0)+1;META.seenI[id]=1;calcStats();AU.sfx("chest");close();UI.chest(id,0)};
  m.querySelector("#g3").onclick=()=>{AU.sfx("ui");close()}},
 /* ---------- 成就提示 ---------- */
 achToast(A){const e=h(`<div class="acht f-cream"><div class="ic"></div><div><small>成就达成</small><b>${A.n}</b><p>解锁帽子：${HATS[A.hat].n}</p></div></div>`);const im=hatImg(A.hat);if(im){const c=document.createElement("canvas");c.width=im.width;c.height=im.height;c.getContext("2d").drawImage(im,0,0);c.className="spr";c.style.width=im.width*4+"px";c.style.height=im.height*4+"px";e.querySelector(".ic").append(c)}ui.appendChild(e);setTimeout(()=>e.classList.add("out"),2600);setTimeout(()=>e.remove(),3000)},
};

function hatsOwned(){const L=["none"];for(const A of ACH)if(META.ach&&META.ach[A.k])L.push(A.hat);if(new Date().getMonth()===11||META.xmas){META.xmas=1;L.push("xmas")}return L}
function offerHint(o){if(o.type==="i"&&G.items[o.id]&&G.items[o.id]%3===2){const t=iMergedTo(o.id,G.items[o.id]+1);if(t)return`再来一个合成${TIER[t].n}`}if(o.type==="w"){if(G.weapons.some(w=>w.id===o.id&&w.t===o.t&&canMergeT(w)))return"可合成";return""}
 const ev=EVOS.find(e=>e.item===o.id&&G.weapons.some(w=>w.id===e.from&&(w.t===4||w.t===6))&&!G.items[o.id]);if(ev)return"可进化";
 const c=COMBOS.find(c=>(c.a===o.id&&G.items[c.b]&&!G.items[c.a])||(c.b===o.id&&G.items[c.a]&&!G.items[c.b]));if(c)return(META.combos&&META.combos[c.k])?"组合「"+c.n+"」":"凑成隐藏组合";return""}
function charUnlocked(k){const c=CHARS[k];if(!c.lock)return true;if(META.chars[k])return true;const L=c.lock;let ok=false;if(L.t==="wave")ok=META.best>=L.v;else if(L.t==="ach")ok=!!(META.ach&&META.ach[L.v]);if(ok){META.chars[k]=1;saveMeta()}return ok}
/* ---------- 小店逻辑 ---------- */
function rollTier(bonus){const w=G.wave,l=ST().luck+(bonus||0),r=Math.random()*100;
 const p4=clamp((w-9)*1.5+l*.15,0,10),p3=clamp((w-5)*3+l*.3,0,25),p2=clamp((w-1)*6+l*.5,0,60);
 return r<p4?4:r<p4+p3?3:r<p4+p3+p2?2:1}
const waveMul=()=>1+(G.wave-1)*.2;
/* 开业特价：前几波钱少，商品打折（第 1 波 5 折 → 第 5 波 95 折），第 6 波起原价 */
const EARLY=[1,.5,.6,.72,.85,.95];const earlyDisc=()=>G.wave<EARLY.length?EARLY[G.wave]:1;
const W_MUL=[0,1,1.9,3.6,6.5,6.5,11];
function rollOffer(){const t=rollTier();const noW=CHARS[G.char].rule==="noweapon";
 if(!noW&&Math.random()<.4){const ws=Object.keys(WEAPONS).filter(k=>!WEAPONS[k].evo&&META.unW.includes(k)&&offerAllowed("w",k));const id=pick(ws);const full=Math.round(WEAPONS[id].price*W_MUL[t]*waveMul());return{type:"w",id,t,price:Math.max(1,Math.round(full*earlyDisc())),full}}
 const okI=k=>!UNLOCK_I[k]||META.unI.includes(k);
 let ids=Object.keys(ITEMS).filter(k=>ITEMS[k].r===t&&okI(k));if(!ids.length)ids=Object.keys(ITEMS).filter(k=>ITEMS[k].r<=t&&okI(k));
 const id=pick(ids);const full=Math.round(ITEM_PRICE[ITEMS[id].r]*waveMul()*(noW?.75:1)*(hasMod('rich')?1.3:1));return{type:"i",id,t:ITEMS[id].r,price:Math.max(1,Math.round(full*earlyDisc())),full}}
function rerollCost(){return Math.max(1,1+Math.floor(G.wave*.6)+G.rerolls*Math.max(1,Math.floor(G.wave/3))-talentLv('reroll'))}
function buy(i,say){const o=G.offers[i];if(!o)return;if(G.money<o.price){AU.sfx("no");UI.shopDraw("奶滴不够呀～");return}
 if(o.type==="w"){META.seenW[o.id]=1;
  if(G.weapons.length>=maxSlots()){const j=G.weapons.findIndex(w=>w.id===o.id&&w.t===o.t&&canMergeT(w));
   if(j<0){AU.sfx("no");UI.shopDraw("武器格满了！先卖掉一把，或者买一样的来合成");return}
   G.weapons[j].t=nextT(G.weapons[j].t);G.money-=o.price;G.offers[i]=null;AU.sfx(G.weapons[j].t===6?"evolve":"merge");UI.shopDraw(G.weapons[j].t===6?`神话${WEAPONS[o.id].n}诞生！奶滴吸附范围 +${MYTH_PICK}%`:`合成了${TIER[G.weapons[j].t].n}${WEAPONS[o.id].n}！`);return}
  G.weapons.push({id:o.id,t:o.t})}
 else{G.items[o.id]=(G.items[o.id]||0)+1;META.seenI[o.id]=1;const mt=iMergedTo(o.id,G.items[o.id]);if(mt){G.money-=o.price;G.offers[i]=null;calcStats();AU.sfx(mt===6?"evolve":"merge");UI.shopDraw(mt===6?`三合一！神话${ITEMS[o.id].n}诞生！奶滴吸附范围 +${MYTH_PICK}%`:`三个合成一个${TIER[mt].n}${ITEMS[o.id].n}！`);return}}
 G.money-=o.price;G.offers[i]=null;calcStats();AU.sfx("buy");const ev=G.weapons.find(evoOf);UI.shopDraw(ev?`你的${WEAPONS[ev.id].n}可以进化了！点它看看`:pick(["谢谢惠顾～","好眼光！","这个很适合你","嘎！"]))}
function evoOf(w){if(w.t!==4&&w.t!==6)return null;const e=EVOS.find(x=>x.from===w.id);return e&&G.items[e.item]?e:null}
function weaponMenu(i,say){AU.sfx("ui");const w=G.weapons[i],D=WEAPONS[w.id];const j=G.weapons.findIndex((x,k)=>k!==i&&x.id===w.id&&x.t===w.t);
 const sell=Math.max(1,Math.round((D.evo?WEAPONS[D.evo].price*12:D.price*W_MUL[w.t])*waveMul()*.25));const canM=j>=0&&canMergeT(w);const ev=evoOf(w),evN=EVOS.find(x=>x.from===w.id);
 const m=h(`<div class="modal"><div class="box f-t${w.t===6?6:Math.min(4,w.t)}"><div class="tile" style="--c:${TIER[w.t].c}"></div><div class="wn" style="color:${TIER[w.t].c}">${TIER[w.t].n} · ${D.n}</div>
  <div class="nums"><div><small>伤害</small><b>${Math.round(wDmg(w))}</b></div><div><small>冷却</small><b>${wCd(w).toFixed(2)}s</b></div><div><small>射程</small><b>${Math.round(wRng(w))}</b></div></div><p>${D.d}</p>
  ${ev?`<button class="pb f-btn evob" id="e">进化 → ${WEAPONS[ev.to].n}</button>`:evN&&!D.evo?`<p class="evh">橙色或红色时配「${ITEMS[evN.item].n}」可以进化</p>`:""}
  ${canM?`<button class="pb f-green" id="m">合成 → ${TIER[nextT(w.t)].n}${nextT(w.t)===6?`（吸附 +${MYTH_PICK}%）`:""}</button>`:""}
  <button class="pb f-dark" id="s">卖掉 +${sell}</button><button class="pb f-dark" id="x">算了</button></div></div>`);
 m.querySelector(".tile").append(wEl(w.id,5));ui.append(m);
 if(ev)m.querySelector("#e").onclick=()=>{w.id=ev.to;w.t=5;META.seenW[ev.to]=1;saveMeta();AU.sfx("evolve");m.remove();UI.evolveFx(ev);UI.shopDraw(`${WEAPONS[ev.to].n}！太帅了！`)};
 if(canM)m.querySelector("#m").onclick=()=>{G.weapons.splice(j,1);const k=G.weapons.indexOf(w);G.weapons[k].t=nextT(G.weapons[k].t);const my=G.weapons[k].t===6;AU.sfx(my?"evolve":"merge");m.remove();UI.shopDraw(my?`神话${D.n}诞生！奶滴吸附范围 +${MYTH_PICK}%`:"合成成功！")};
 m.querySelector("#s").onclick=()=>{if(G.weapons.length<=1){m.remove();AU.sfx("no");UI.shopDraw("至少留一把武器呀");return}G.weapons.splice(i,1);G.money+=sell;try{srcAdd("sell",sell)}catch(_){}AU.sfx("buy");m.remove();UI.shopDraw("收下了～")};
 m.querySelector("#x").onclick=()=>{AU.sfx("ui");m.remove()}}
UI.streak=function(n){const old=document.querySelector(".streak");if(old)old.remove();const e=h(`<div class="streak s${n>=100?3:n>=50?2:1}"><b>${n}</b><small>连杀！</small></div>`);ui.appendChild(e);setTimeout(()=>e.classList.add("out"),1400);setTimeout(()=>e.remove(),1800)};
UI.andiBubble=function(t){const old=document.querySelector(".andib");if(old)old.remove();const e=h(`<div class="andib"><div class="pt"></div><div class="tx f-cream">${t}</div></div>`);e.querySelector(".pt").append(sprEl("andi_s",3));ui.appendChild(e);setTimeout(()=>e.classList.add("out"),1900);setTimeout(()=>e.remove(),2300)};
UI.share=function(win){const url=shareCard(win);const m=h(`<div class="modal"><div class="box f-panel share"><div class="ttl f-cream">分享结算图</div><img src="${url}"><p>长按图片保存，发到动态给朋友看～</p><button class="pb f-btn" id="ok">好</button></div></div>`);ui.append(m);m.querySelector("#ok").onclick=()=>{AU.sfx("ui");m.remove()}};
UI.bossIntro=function(e){const B=e.E.B;const m=h(`<div class="bossin"><div class="bar1"></div><div class="card"><div class="pt"></div><div class="tx"><small>${B.title}</small><b>${B.n}</b></div></div><div class="bar1 b"></div></div>`);m.querySelector(".pt").append(sprEl(B.spr,2));ui.appendChild(m);setTimeout(()=>m.classList.add("out"),1500);setTimeout(()=>m.remove(),2000)};
UI.chest=function(id,money){andiSay("chest",1);const it=ITEMS[id];const m=h(`<div class="chestpop f-t${it.r}"><small>宝箱</small><div class="ic"></div><b style="color:${TIER[it.r].c}">${it.n}</b><p>${it.d||Object.entries(it.s).map(([k,v])=>STATS[k].n+fmtV(k,v)).join(" ")}</p><i>奶滴 +${money}</i></div>`);m.querySelector(".ic").append(iconEl(it.ic,4));ui.appendChild(m);setTimeout(()=>m.classList.add("out"),2300);setTimeout(()=>m.remove(),2800)};
UI.evolveFx=function(ev){const m=h(`<div class="modal evofx"><div class="rays"></div><div class="ic"></div><div class="rib big">进化！</div><div class="nm">${WEAPONS[ev.to].n}</div><p>${WEAPONS[ev.to].d}</p></div>`);m.querySelector(".ic").append(wEl(ev.to,8));ui.append(m);m.onclick=()=>m.remove();setTimeout(()=>m.remove(),2400)};

/* ---------- 中途存档：每次进小店存一次 ---------- */
function saveRun(){if(!G)return;const g=JSON.parse(JSON.stringify(G,(k,v)=>k==="S"||k==="hit"?undefined:v));g.weapons=G.weapons.map(w=>({id:w.id,t:w.t}));META.save={G:g,hp:P.hp,v:VER,t:Date.now()};saveMeta()}
function loadRun(){const sv=META.save;if(!sv)return;TITLE.stop();G=sv.G;G.biome=-1;G.lvQ=0;calcStats();P={x:WW/2,y:WH/2,hp:Math.max(1,sv.hp||G.S.hp),inv:0,face:1,mv:0,hurt:0,rg:0,dust:0,tilt:0};WV=null;
 TUTS.laughShown=META.tut?2:0;TUTS.step=6;clearUI();AU.music("shop");UI.shopDraw("欢迎回来！接着打吧～",true)}

/* ---------- B站 排行榜：1 号榜 最远波数（危险等级×100+波数），2 号榜 最快通关（越快分越高） ---------- */
const LBX={cache:{},ok(){return !!(window.toy&&toy.getRankList&&toy.submitScore)},
 to(p,ms){return Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))])},
 encT(sec){return Math.max(1,100000-Math.round(sec))},decT(v){return 100000-v},
 fmtT(sec){sec=Math.round(sec||0);return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0")},
 fmt1(v){v=+v||0;const d=Math.floor(v/100),w=v%100;return(d?`危险${d} · `:"")+`第 ${w} 波`},
 submit(b,score){if(!this.ok()||!(score>0))return;META.lbPend=META.lbPend||{};if(score>(META.lbPend[b]||0))META.lbPend[b]=score;saveMeta();
  this.to(toy.submitScore({board:b,score:Math.floor(score)}),10000).then(()=>{if(META.lbPend[b]<=score)delete META.lbPend[b];saveMeta();this.cache={}}).catch(()=>{})},
 resend(){if(!this.ok())return;for(const b in(META.lbPend||{}))this.submit(+b,META.lbPend[b])},
 async get(b){const c=this.cache[b];if(c&&Date.now()-c.t<60000)return c;const o={t:Date.now(),list:[]};
  try{o.list=await this.to(toy.getRankList({board:b===6?3:b,period:b===4?"day":b===5||b===6?"week":"all",limit:50}),8000)||[]}catch(e){o.err=1}if(!o.err)this.cache[b]=o;return o}};
addEventListener("load",()=>setTimeout(()=>{try{LBX.resend()}catch(e){}},3000));

/* ---------- 标题背景：草地上几只奶蛙走来走去 ---------- */
const TITLE={on:false,mobs:[],
 start(){bakeGround(0,1234);bakeVig(0);this.on=true;this.mobs=[];const ks=["e_dog","e_mouse","e_snake","e_chick","e_cat","e_purple"];
  for(let i=0;i<9;i++)this.mobs.push({s:ks[i%ks.length],x:rnd(20,W-20),y:rnd(H*.5,H-20),vx:rnd(12,26)*(Math.random()<.5?-1:1),t:rnd(0,6)})},
 stop(){this.on=false},
 draw(dt){cx.drawImage(ground,Math.min(200,ground.width-W),300,W,H,0,0,W,H);const L=this.mobs.slice().sort((a,b)=>a.y-b.y);
  for(const m of L){m.t+=dt;m.x+=m.vx*dt;if(m.x<-20)m.x=W+20;if(m.x>W+20)m.x=-20;const w=Math.sin(m.t*10);shadow(m.x,m.y,8);spr(m.s,m.x,m.y-Math.abs(w)*2,m.vx<0,1,1,w*.08)}cx.drawImage(VIG,0,0)}};
const _draw=draw;draw=function(dt){if(TITLE.on&&!WV){cx.setTransform(1,0,0,1,0,0);cx.imageSmoothingEnabled=false;TITLE.draw(dt||1/60);return}_draw(dt)};

/* ---------- 舞台缩放 ---------- */
function fit(){const st=$("#stage"),vw=Math.min(innerWidth,document.documentElement.clientWidth||innerWidth),vh=innerHeight,SH=H*2;
 const SW=W*2;st.style.width=SW+"px";cv.style.width=SW+"px";st.style.height=SH+"px";cv.style.height=SH+"px";if(cv.width!==W)cv.width=W;if(cv.height!==H)cv.height=H;cx.imageSmoothingEnabled=false;const k=Math.min(vw/SW,vh/SH);
 st.style.transform=`translate(-50%,-50%) scale(${k})`}
addEventListener("resize",()=>{fit();if(isLand()!==LAND&&!RUN)setTimeout(()=>{if(isLand()!==LAND&&!RUN)location.reload()},400)});fit();setTimeout(fit,300);
document.fonts.load("12px FP").finally(()=>{if(atlas.complete)UI.title();else atlas.onload=(o=>()=>{o&&o();UI.title()})(atlas.onload)});
