/* ===================== 奶蛙牌：凑大钱 · 界面 ===================== */
const SET={music:1,sfx:1,sci:0};
const pick=a=>a[(Math.random()*a.length)|0];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const h=html=>{const t=document.createElement("template");t.innerHTML=html.trim();return t.content.firstChild};
const SKEY="naiwa-cash-v1";
let TAB="tables",SUB="tree",BULK=1,STAGE_H=1280,K=1,PAUSE=false;
const DROP='<svg viewBox="0 0 20 24"><use href="#drop"/></svg>';
const CHIP='<svg viewBox="0 0 24 24"><use href="#chip"/></svg>';
const CROWN='<svg viewBox="0 0 24 20"><use href="#crown"/></svg>';
const F=L=>fmt(L);
const nf=n=>n>=1e4?fmt(Math.log10(n)):String(Math.floor(n));

/* ---------- 画面尺寸 ---------- */
function fit(){const w=innerWidth,hh=innerHeight;let H=Math.round(720*hh/w);H=Math.max(1280,Math.min(1600,H));K=Math.min(w/720,hh/H);STAGE_H=H;
 const st=$("#stage");st.style.setProperty("--H",H+"px");st.style.transform=`translate(${(w-720*K)/2}px,${(hh-H*K)/2}px) scale(${K})`}
addEventListener("resize",fit);
const rel=el=>{const r=el.getBoundingClientRect(),s=$("#stage").getBoundingClientRect();return{x:(r.left-s.left)/K,y:(r.top-s.top)/K,w:r.width/K,h:r.height/K}};

/* ---------- 牌 ---------- */
const CARD_ART={
 0:{2:"nw",3:"m2",4:"n2",5:"n3",6:"m4",7:"m5",8:"c2",9:"c3",10:"fj",11:"n1",12:"c4",13:"timefrog",14:"i5"},
 1:{2:"ct",3:"ctm",4:"ctl",5:"cty",6:"ctcc",7:"ct!",8:"ctm!",9:"ctl!",10:"cty!",11:"ctcc!",12:"ctar",13:"ctf",14:"ct"},
 2:{2:"ck",3:"ckg",4:"ckt",5:"ckb",6:"ckik",7:"cki",8:"ckr",9:"ckg!",10:"ckt!",11:"ckh",12:"ckar",13:"ckf",14:"ck"},
 3:{2:"hr",3:"hrg",4:"hrl",5:"hra",6:"hrc",7:"hrd",8:"hrw",9:"hrn",10:"hrz",11:"hrl!",12:"hrr",13:"hrar",14:"hr"}};
const XART={15:"mg",16:"xs",17:"bx"};
function artOf(c){if(c.r>=15)return[XART[c.r],0];const k=CARD_ART[c.s][c.r];return k.endsWith("!")?[k.slice(0,-1),1]:[k,0]}
function cardH(c,o={}){const[a,fl]=artOf(c),red=c.s===1||c.s===3;
 return`<div class="cd q${c.q}${red?" red":""}${o.cls?" "+o.cls:""}" style="--fc:${SUITS[c.s].c};${o.w?`--w:${o.w}px;`:""}--i:${o.i||0}"${o.id?` data-id="${c.id}"`:""}><i class="cg"></i><div class="cr">${rankName(c.r)}<svg><use href="#su${c.s}"/></svg></div><img src="img/${a}.webp"${fl?' class="fl"':""} draggable="false">${c.q?`<span class="cq">${QUAL[c.q].n}</span>`:""}</div>`}
/* 哪几张牌凑成了牌型（发亮） */
function hotOf(cs,t){const k=HANDS[t].k;if(t===0)return new Set();
 if(/flush|sflush|royal|ffive|fseven/.test(k)){const c=[0,0,0,0];cs.forEach(x=>c[x.s]++);const s=c.indexOf(Math.max(...c));return new Set(cs.filter(x=>x.s===s).map(x=>x.id))}
 if(k==="straight"){return new Set(cs.map(x=>x.id))}
 const n={};cs.forEach(x=>n[x.r]=(n[x.r]||0)+1);return new Set(cs.filter(x=>n[x.r]>=2).map(x=>x.id))}
const cardW=n=>Math.min(118,Math.floor((620-(n-1)*8)/n));

/* ---------- 存档 ---------- */
function save(){if(!G)return;try{G.saveT=Date.now();const s=JSON.stringify({G,SET,UID},(k,v)=>k==="last"||k==="T"?undefined:v===-Infinity?"__z":v);localStorage.setItem(SKEY,s)}catch(e){}}
function load(){try{const s=localStorage.getItem(SKEY);if(!s)return false;const o=JSON.parse(s,(k,v)=>v==="__z"?-Infinity:v);
 G=o.G;Object.assign(SET,o.SET||{});UID=o.UID||Date.now();SCI=!!SET.sci;
 const F0=freshMeta();for(const k in F0)if(G[k]===undefined)G[k]=F0[k];G.buffs=G.buffs||[];G.tables.forEach(T=>{T.last=null;T.cd=0;T.frozen=0});return true}catch(e){return false}}
setInterval(save,10000);document.addEventListener("visibilitychange",()=>{if(document.hidden)save()});addEventListener("pagehide",save);

/* ---------- 顶部 ---------- */
const UI={};
UI.hud=function(){$("#hud").innerHTML=`<div class="hRow"><button class="ibtn" id="hSet">⚙</button><div class="pill" id="hChip" hidden>${CHIP}<span></span></div><div class="pill" id="hCrown" hidden>${CROWN}<span></span></div><div class="buffs" id="hBuf"></div></div>
 <div class="money" id="hM">${DROP}<b></b></div><div class="ips" id="hIps"></div>
 <div class="debt" id="hDebt"><i></i><span><em></em><small></small></span></div>
 <div class="andi" id="hAndi"><img src="img/an.webp" draggable="false"></div>`;
 $("#hSet").onclick=()=>{AU.sfx("ui");UI.settings()};$("#hAndi").onclick=()=>{AU.voice("andi");UI.say(pick(ANDI.hello))}};
let HUDc={};
function moneyHTML(L){const s=fmt(L),m=/^([\d.]+(?:e\d+)?)(\D*)$/.exec(s);return m&&m[2]?`${m[1]}<u>${m[2]}</u>`:s}
UI.hudTick=function(){
 const m=fmt(G.money);if(HUDc.m!==m){HUDc.m=m;$("#hM b").innerHTML=moneyHTML(G.money)}
 const ip="每秒 +"+fmt(G.ips);if(HUDc.ip!==ip){HUDc.ip=ip;$("#hIps").textContent=ip}
 const ch=G.chips+"|"+G.chipsGot;if(HUDc.ch!==ch){HUDc.ch=ch;const e=$("#hChip");e.hidden=!G.chipsGot;e.querySelector("span").textContent=nf(G.chips)}
 const cr=G.crownsGot;if(HUDc.cr!==cr){HUDc.cr=cr;const e=$("#hCrown");e.hidden=!cr;e.querySelector("span").textContent=G.crowns+"/"+cr}
 const di=G.debt,prev=DEBTS[di-1]||0,nx=DEBTS[di];
 if(nx!=null){const k=Math.max(0,Math.min(1,(G.lifeAll===Z?0:G.lifeAll-prev)/(nx-prev)));const t=`欠安迪 ${fmt(nx)}`,p=Math.floor(k*100)+"%";
  if(HUDc.d!==t+p){HUDc.d=t+p;$("#hDebt em").textContent=t;$("#hDebt small").textContent="还了 "+p;$("#hDebt i").style.transform=`scaleX(${k})`}}
 else if(HUDc.d!=="done"){HUDc.d="done";$("#hDebt em").textContent="债都还清了！去找安迪算总账";$("#hDebt small").textContent="";$("#hDebt i").style.transform="scaleX(1)"}
 const bf=G.buffs.map(b=>`<i class="${b.c||""}">${b.n} ×${b.m} ${Math.ceil(b.t)}秒</i>`).join("");if(HUDc.bf!==bf){HUDc.bf=bf;$("#hBuf").innerHTML=bf}};
let bubT=0;
UI.say=function(t,ms){const old=$(".bub");if(old)old.remove();const b=h(`<div class="bub">${t}</div>`);$("#hud").appendChild(b);$("#hAndi").classList.add("talk");clearTimeout(bubT);
 bubT=setTimeout(()=>{b.classList.add("out");$("#hAndi").classList.remove("talk");setTimeout(()=>b.remove(),300)},ms||3600)};

/* ---------- 牌桌 ---------- */
UI.tables=function(){const M=$("#main");M.innerHTML="";G.tables.forEach(T=>M.appendChild(UI.tableEl(T)));
 const nt=G.tables.length<8?UI.newTbEl():null;if(nt)M.appendChild(nt);UI.btns(true)};
UI.newTbEl=function(){const u=UPI.tables,lv=upLv("tables");if(lv>=u.max)return null;
 const e=h(`<div class="newTb" id="newTb"></div>`);e.onclick=()=>{if(!reqOk(u,upLv)){AU.sfx("no");UI.toast("先在「升级」里买「自动翻牌」");return}if(buyUp("tables")){AU.sfx("unlock");UI.tables();UI.say("又开一桌？钱可不会自己飞过来哦～")}else AU.sfx("no")};return e};
UI.tableEl=function(T){const n=Math.max(T.hand,1),w=cardW(n),fh=22+Math.round(w*1.4)+74;
 const e=h(`<div class="tb" id="tb${T.i}"><div class="tbH"><b>${T.i+1} 号桌</b><span class="ipsT"></span><span class="sp"></span><button class="bdg"></button></div>
  <div class="felt" style="--fh:${fh}px;--gap:8px"><div class="hand"></div><div class="tbRes"></div><div class="tbT"><i></i></div></div>
  <div class="tbB"><button class="btn" data-a="hand"></button><button class="btn" data-a="auto"></button><button class="btn" data-a="exp"></button></div></div>`);
 const hand=e.querySelector(".hand");
 if(T.lastCs)hand.innerHTML=T.lastCs.map((c,i)=>cardH(c,{w,i})).join("");else hand.innerHTML=Array.from({length:n},(_,i)=>`<div class="cd back" style="--w:${w}px"></div>`).join("")+(T.flips?"":`<div class="tapHint">点桌子翻牌！</div>`);
 e.querySelector(".felt").onclick=ev=>{AU.unlock();const r=tap(T);if(!r){return}AU.sfx("tap");UI.onFlip(r,ev)};
 e.querySelector("[data-a=hand]").onclick=()=>{if(buyHand(T)){AU.sfx("buy");UI.refreshTable(T);UI.btns(true);UI.coachCheck()}else AU.sfx("no")};
 e.querySelector("[data-a=auto]").onclick=()=>{const k=bulkBuy(()=>costAuto(T),()=>buyAuto(T,1)>0);if(k){AU.sfx("buy");UI.btns(true)}else AU.sfx("no")};
 e.querySelector("[data-a=exp]").onclick=()=>UI.expBtn(T);
 e.querySelector(".bdg").onclick=()=>UI.badgePick(T);
 return e};
UI.refreshTable=function(T){const old=$("#tb"+T.i);if(old)old.replaceWith(UI.tableEl(T))};
/* 批量买：×1 / ×10 / ×100 / 最大 */
function bulkBuy(cost,buy){const n=upLv("bulk")?(BULK==="max"?1e4:BULK):1;let k=0;while(k<n&&B.ge(G.money,cost())&&buy())k++;return k}
function bulkCost(cost,lv,step){/* 估算买 N 级的总价：等比数列 */const n=upLv("bulk")?(BULK==="max"?1:BULK):1;if(n===1)return cost;return cost+Math.log10((Math.pow(10,step*n)-1)/(Math.pow(10,step)-1))}
let lastBtn=0;
UI.btns=function(force){const now=performance.now();if(!force&&now-lastBtn<250)return;lastBtn=now;
 for(const T of G.tables){const e=$("#tb"+T.i);if(!e)continue;
  const bh=e.querySelector("[data-a=hand]"),cap=handCap();
  if(T.hand>=cap){bh.className="btn max";bh.innerHTML=`手牌满了<small>${T.hand}/${cap} 张</small>`}
  else{const c=costHand(T),ok=B.ge(G.money,c);bh.className="btn"+(ok?" ready":" no");bh.innerHTML=`加一张牌<small>${DROP}${F(c)}</small>`}
  const ba=e.querySelector("[data-a=auto]"),ca=bulkCost(costAuto(T),T.auto,Math.log10(CFG.autoG));const mul=Math.pow(10,tableL(T));
  ba.className="btn b"+(B.ge(G.money,costAuto(T))?"":" no");ba.innerHTML=`牌桌加成 Lv.${T.auto}<small>×${mul<1e4?mul.toFixed(mul<10?2:0):fmt(Math.log10(mul))} · ${DROP}${F(ca)}</small>`;
  UI.expLabel(T,e.querySelector("[data-a=exp]"));
  e.querySelector(".ipsT").textContent=T.flips?`翻了 ${nf(T.flips)} 次`:"";
  const bd=e.querySelector(".bdg");if(cupLv("cbadge")){bd.hidden=false;bd.className="bdg"+(T.badge?" on":"");bd.textContent=T.badge?BADGEI[T.badge].n:"挂徽章"}else bd.hidden=true;
  const ft=e.querySelector(".felt");ft.classList.toggle("frozen",T.frozen>0)}
 const nt=$("#newTb");if(nt){const u=UPI.tables,lv=upLv("tables");if(lv>=u.max){nt.remove()}else{const c=costUp(u,lv),ok=reqOk(u,upLv)&&B.ge(G.money,c);nt.className="newTb"+(ok?" can":"");nt.innerHTML=reqOk(u,upLv)?`＋ 开第 ${G.tables.length+1} 张牌桌<br><small>${F(c)} 奶滴</small>`:`＋ 更多牌桌<br><small>先买「自动翻牌」</small>`}}};
/* 每帧：进度条 */
UI.timers=function(){if(TAB!=="tables")return;const on=upLv("auto");for(const T of G.tables){const e=document.querySelector(`#tb${T.i} .tbT`);if(!e)continue;if(!on){e.classList.add("off");continue}e.classList.remove("off");e.firstChild.style.transform=`scaleX(${Math.min(1,T.t/autoInt(T))})`}};

/* ---------- 翻牌结果 ---------- */
let fltN=0,coinN=0;
UI.onFlip=function(r,ev){const T=r.T;T.lastCs=r.cs;const e=$("#tb"+T.i);
 if(e&&TAB==="tables"){const M=$("#main"),y=e.offsetTop-M.scrollTop,vis=y>-400&&y<STAGE_H;
  if(vis){const n=r.cs.length,w=cardW(Math.max(T.hand,1)),hot=hotOf(r.cs,r.t);
   const hand=e.querySelector(".hand");if(hand.children.length!==n||n<=1||r.manual||r.t>=2||Math.random()<.5)hand.innerHTML=r.cs.map((c,i)=>cardH(c,{w,i,cls:"in"+(hot.has(c.id)?" hot":"")})).join("");
   const rs=e.querySelector(".tbRes");rs.className="tbRes t"+r.t+(r.t>=HI.sflush?" hi":"");void rs.offsetWidth;rs.classList.add("pop");rs.innerHTML=`<b>${HANDS[r.t].n}${r.res>1?` · 共鸣×${r.res}`:""}</b><span>+${F(r.L)}</span>`;
   if(fltN<8){fltN++;const p=rel(e.querySelector(".felt"));const f=h(`<div class="flt${r.t>=3?" g":""}" style="left:${p.x+p.w/2-60+Math.random()*120}px;top:${p.y+40}px">+${F(r.L)}</div>`);$("#fx").appendChild(f);setTimeout(()=>{f.remove();fltN--},900)}
   if(r.t>=HI.trips)UI.coins(e.querySelector(".felt"),r.t>=HI.quads?8:4)}}
 if(r.manual||Math.random()<.35)AU.sfx(r.t>=HI.sflush?"huge":r.t>=HI.quads?"big":r.t>=HI.trips?"trips":r.t>=1?"pair":"flip");
 if(r.t>=HI.five&&Math.random()<.5){AU.voice("big");UI.say(pick(ANDI.big))}
 if(r.first&&r.t>0)UI.newHand(r.t);
 if(T.badge==="laugh"&&r.t>=HI.quads&&!G.buffs.some(b=>b.n==="奶蛙笑")){G.buffs.push({n:"奶蛙笑",m:2,t:10,c:"p"});AU.laugh()}
 if(r.t>=HI.quads)DM.react(r.t);
 UI.bumpMoney()};
let bumpT=0;UI.bumpMoney=()=>{const now=performance.now();if(now-bumpT<120)return;bumpT=now;const m=$("#hM");m.classList.remove("bump");void m.offsetWidth;m.classList.add("bump")};
UI.coins=function(el,n){if(coinN>24)return;const p=rel(el),to=rel($("#hM svg"));
 for(let i=0;i<n;i++){coinN++;const c=h(`<svg class="coinF" viewBox="0 0 20 24" style="left:${p.x+p.w/2-15+(Math.random()-.5)*200}px;top:${p.y+p.h/2-18+(Math.random()-.5)*60}px"><use href="#drop"/></svg>`);$("#fx").appendChild(c);
  const dx=to.x-parseFloat(c.style.left),dy=to.y-parseFloat(c.style.top);
  setTimeout(()=>{c.style.transform=`translate(${dx}px,${dy}px) scale(.6)`;c.style.opacity=".2"},40+i*45);setTimeout(()=>{c.remove();coinN--;if(i===0)AU.sfx("coin")},700+i*45)}};
UI.banner=function(big,small,ms){const old=$(".ban");if(old)old.remove();const b=h(`<div class="ban"><b>${big}</b>${small?`<small>${small}</small>`:""}</div>`);$("#fx").appendChild(b);setTimeout(()=>{b.classList.add("out");setTimeout(()=>b.remove(),400)},ms||1600)};
UI.toast=t=>UI.banner("",t,1400);
UI.newHand=function(t){AU.sfx(t>=HI.quads?"huge":"big");UI.banner("新牌型！"+HANDS[t].n,"图鉴 +1 · 全部收益永久 +5%",2000);if(t>=HI.trips)setTimeout(()=>UI.say(pick(ANDI.big)),600)};

/* ---------- 远征 ---------- */
UI.expLabel=function(T,b){
 if(!upLv("explore")){b.className="btn w no";b.innerHTML=`远征<small>升级「探险家」解锁</small>`;return}
 const X=T.exp;
 if(!X){const c=costExp("explore");b.className="btn g"+(B.ge(G.money,c)?"":" no");b.innerHTML=`派小奶蛙<small>${DROP}${F(c)} 起</small>`;return}
 if(!X.done){const s=Math.ceil(X.dur-X.t);b.className="btn w";b.innerHTML=`${X.kind==="destroy"?"去销毁":X.kind==="merge"?"去合成":"出门探索"}中<small>${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}</small>`;return}
 b.className="btn p ready";b.innerHTML=`宝箱回来了！<small>点我打开</small>`};
UI.expBtn=function(T){AU.unlock();if(!upLv("explore")){AU.sfx("no");UI.toast("在「升级」里买「探险家」");return}
 const X=T.exp;if(X&&!X.done){AU.sfx("ui");UI.toast(`小奶蛙还要 ${Math.ceil(X.dur-X.t)} 秒回来`);return}
 if(X&&X.done)return UI.expOpen(T);
 const kinds=[["explore","探索","带回新牌，挑一张收下（都不要可以免费重来）"],["destroy","销毁","删掉这桌牌库里的一张牌（牌越少，越容易出大牌型）"],["merge","合成","两张同点数合成一张：点数 +1、品质 +1"]];
 UI.ov(`<div class="box"><img class="andiP" src="img/xs.webp"><h2>${T.i+1} 号桌 · 派小奶蛙出门</h2><p>牌库现在 ${T.deck.length} 张</p>
  ${kinds.map(([k,n,d])=>{const ok=k==="explore"?1:k==="destroy"?upLv("destroy"):cupLv("cmerge");const c=costExp(k);return`<div class="row${ok?"":" dim"}" style="text-align:left"><div class="tx"><b>${n}</b><p>${ok?d:k==="destroy"?"升级「销毁者」解锁":"筹码商店「合成远征」解锁"}</p></div><button class="btn ${ok&&B.ge(G.money,c)?"g":"no"}" data-k="${k}">${Math.round(expDur(k)/60*10)/10} 分钟<small>${DROP}${F(c)}</small></button></div>`}).join("")}
  <div class="btns"><button class="btn w" id="ovX">算了</button></div></div>`);
 $$("#ov [data-k]").forEach(b=>b.onclick=()=>{if(startExp(T,b.dataset.k)){AU.sfx("go");UI.close();UI.btns(true)}else AU.sfx("no")});$("#ovX").onclick=UI.close};
UI.expOpen=function(T){const X=T.exp;
 if(X.kind==="explore"){const cs=expResult(T),best=Math.max(...cs.map(c=>c.q));let taps=cupLv("cauto")?0:3;
  UI.ov(`<div class="box"><h2>小奶蛙带回了宝箱！</h2><div class="chestW"><div class="chest q${Math.min(4,best)}" id="chest"><i class="lid"></i><i class="bodyc"></i><i class="lock"></i></div></div><p class="taps" id="taps">${taps?`再点 ${taps} 下`:"开箱！"}</p></div>`);
  const open=()=>{AU.sfx("open");AU.voice("gaga");let sel=-1;
   UI.ov(`<div class="box"><h2>挑一张收下</h2><p>收下的牌放进 ${T.i+1} 号桌的牌库${cupLv("cglob")?"（也可以发给别的桌）":""}</p><div class="pick">${cs.map((c,i)=>`<div class="opt" data-i="${i}">${cardH(c,{w:150,i,cls:"in"})}<small>${QUAL[c.q].n} · 价值 ${Math.round(cardVal(c.r)*QUAL[c.q].m*10)/10}</small></div>`).join("")}</div>
    ${cupLv("cglob")&&G.tables.length>1?`<p>发给：${G.tables.map(t=>`<button class="btn w" style="display:inline-flex;width:70px;min-height:44px;margin:4px" data-t="${t.i}">${t.i+1}</button>`).join("")}</p>`:""}
    <div class="btns"><button class="btn w" id="no">都不要（免费重来）</button><button class="btn no" id="ok">收下</button></div></div>`);
   let to=T;$$("#ov .opt").forEach(o=>o.onclick=()=>{sel=+o.dataset.i;$$("#ov .opt").forEach(x=>x.classList.toggle("sel",x===o));$("#ok").className="btn g";AU.sfx("ui")});
   $$("#ov [data-t]").forEach(b=>{b.classList.toggle("g",+b.dataset.t===T.i);b.onclick=()=>{to=G.tables[+b.dataset.t];$$("#ov [data-t]").forEach(x=>x.classList.toggle("g",x===b))}});
   $("#ok").onclick=()=>{if(sel<0)return;acceptCard(to,cs[sel]);T.exp=null;AU.sfx("buy");UI.close();UI.btns(true);if(cupLv("cauto2"))startExp(T,"explore")};
   $("#no").onclick=()=>{T.exp={kind:"explore",t:0,dur:expDur("explore"),done:false};AU.sfx("go");UI.close();UI.btns(true)}};
  if(!taps)return setTimeout(open,500);
  $("#chest").onclick=()=>{taps--;AU.sfx("chest");const c=$("#chest");c.classList.remove("shake");void c.offsetWidth;c.classList.add("shake");$("#taps").textContent=taps?`再点 ${taps} 下`:"开！";if(taps<=0)setTimeout(open,250)};return}
 // 销毁 / 合成：挑牌
 const merge=X.kind==="merge";let sel=[];const deck=T.deck.slice().sort((a,b)=>a.r-b.r||a.s-b.s);
 UI.ov(`<div class="box" style="top:46%"><h2>${merge?"挑两张同点数的牌合成":"挑一张牌销毁"}</h2><p>${T.i+1} 号桌牌库 ${T.deck.length} 张</p><div class="deckG">${deck.map((c,i)=>cardH(c,{w:74,id:1})).join("")}</div>
  <div class="btns"><button class="btn w" id="no">先放着</button><button class="btn no" id="ok">${merge?"合成":"销毁"}</button></div></div>`);
 $$("#ov .deckG .cd").forEach(el=>el.onclick=()=>{const id=+el.dataset.id;AU.sfx("ui");
  if(merge){if(sel.includes(id))sel=sel.filter(x=>x!==id);else{sel.push(id);if(sel.length>2)sel.shift()}}else sel=[id];
  $$("#ov .deckG .cd").forEach(x=>x.classList.toggle("sel",sel.includes(+x.dataset.id)));
  const ok=merge?sel.length===2&&T.deck.find(c=>c.id===sel[0]).r===T.deck.find(c=>c.id===sel[1]).r:sel.length===1;$("#ok").className="btn "+(ok?(merge?"g":"r"):"no")});
 $("#no").onclick=UI.close;
 $("#ok").onclick=()=>{if(merge){if(sel.length!==2)return;const n=mergeCards(T,sel[0],sel[1]);if(!n){AU.sfx("no");UI.toast("要两张同点数的牌");return}AU.sfx("merge");T.exp=null;UI.close();UI.ov(`<div class="box"><h2>合成好了！</h2><div class="pick">${cardH(n,{w:170,cls:"in"})}</div><div class="btns"><button class="btn g" onclick="UI.close()">好</button></div></div>`)}
  else{if(sel.length!==1)return;if(T.deck.length<=1){UI.toast("至少留一张");return}destroyCard(T,sel[0]);AU.sfx("burn");T.exp=null;UI.close()}UI.btns(true)}};

/* ---------- 徽章 ---------- */
UI.badgePick=function(T){if(!cupLv("cbadge"))return;const own=G.badges||[];
 UI.ov(`<div class="box"><h2>${T.i+1} 号桌 · 挂哪枚徽章？</h2>${own.length?own.map(id=>{const b=BADGEI[id],used=G.tables.find(t=>t.badge===id);return`<div class="row" style="text-align:left"><div class="ic">🏅</div><div class="tx"><b style="color:${QUAL[b.q].c==="#fff"?"#333":QUAL[b.q].c}">${b.n}</b><p>${b.d}${used&&used!==T?` · 现在挂在 ${used.i+1} 号桌`:""}</p></div><button class="btn ${T.badge===id?"g":""}" data-b="${id}">${T.badge===id?"已挂上":"挂这桌"}</button></div>`}).join(""):`<p>还没有徽章。去「升级 → 徽章摊」买。</p>`}
  <div class="btns">${T.badge?`<button class="btn r" id="bOff">摘下来</button>`:""}<button class="btn w" id="ovX">关上</button></div></div>`);
 $$("#ov [data-b]").forEach(b=>b.onclick=()=>{const id=b.dataset.b;G.tables.forEach(t=>{if(t.badge===id)t.badge=null});T.badge=id;AU.sfx("buy");UI.close();UI.btns(true)});
 if($("#bOff"))$("#bOff").onclick=()=>{T.badge=null;UI.close();UI.btns(true)};$("#ovX").onclick=UI.close};

/* ---------- 弹窗 ---------- */
UI.ov=function(html){const o=$("#ov");o.innerHTML=html;o.className="on";o.onclick=e=>{if(e.target===o&&!o.dataset.lock)UI.close()}};
UI.close=function(){const o=$("#ov");o.className="";o.innerHTML="";delete o.dataset.lock};

/* ---------- 底部导航与抽屉 ---------- */
UI.nav=function(){const tabs=[["tables","🃏","牌桌"],["up","⬆","升级"],["pr","🎰","转生"],["cdx","📖","图鉴"]];
 $("#nav").innerHTML=tabs.map(([k,ic,n])=>`<button data-t="${k}" class="${TAB===k?"on":""}"><span class="ic">${ic}</span>${n}<i class="dot" hidden></i></button>`).join("");
 $$("#nav button").forEach(b=>b.onclick=()=>{AU.unlock();AU.sfx("ui");UI.tab(b.dataset.t)})};
UI.tab=function(t){TAB=t;$$("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));const sh=$("#sheet");
 if(t==="tables"){sh.className="";sh.innerHTML="";UI.tables();return}
 sh.className="on";if(t==="up")UI.upPanel();else if(t==="pr")UI.prPanel();else UI.cdxPanel();UI.coachCheck()};
UI.dots=function(){const can=UPS.some(u=>{const lv=upLv(u.id);return lv<u.max&&reqOk(u,upLv)&&u.id!=="tables"&&B.ge(G.money,costUp(u,lv))});
 const d=$('#nav [data-t=up] .dot');if(d)d.hidden=!can;const p=$('#nav [data-t=pr] .dot');if(p)p.hidden=!(chipGain()>=Math.max(1,G.chipsGot*.25)||crownGain()>=1)};

/* 升级 */
let TREE={x:0,y:0,sel:null};
UI.upPanel=function(){const sh=$("#sheet");
 sh.innerHTML=`<div class="panel"><div class="pHead"><h2>升级</h2><div class="tabs"><button data-s="tree">升级树</button><button data-s="mast">牌型精通</button>${cupLv("cbadge")?`<button data-s="badge">徽章摊</button>`:""}</div></div><div class="pBody" id="pB"></div></div>`;
 $$(".tabs [data-s]").forEach(b=>{b.classList.toggle("on",b.dataset.s===SUB);b.onclick=()=>{AU.sfx("ui");SUB=b.dataset.s;UI.upPanel()}});
 if(SUB==="badge"&&!cupLv("cbadge"))SUB="tree";
 if(SUB==="tree")UI.tree();else if(SUB==="mast")UI.mast();else UI.bshop()};
const NX=166,NY=150;
UI.tree=function(){const B_=$("#pB");B_.style.padding="0";B_.innerHTML=`<div class="tree" id="tree"><div class="plane" id="plane"></div></div>`;
 const xs=UPS.map(u=>u.x),ys=UPS.map(u=>u.y),minX=Math.min(...xs);
 const P=$("#plane"),pos=u=>({x:(u.x-minX)*NX+90,y:u.y*NY+80});
 const vis=u=>upLv(u.id)>0||reqOk(u,upLv)||(u.req||[]).some(r=>upLv(r)>0);
 let svg=`<svg width="1" height="1">`;for(const u of UPS){if(!vis(u))continue;for(const r of u.req||[]){const a=pos(UPI[r]),b=pos(u);svg+=`<path class="${upLv(r)?"ok":""}" d="M${a.x} ${a.y}L${b.x} ${b.y}"/>`}}svg+="</svg>";
 P.innerHTML=svg+UPS.map(u=>{if(!vis(u))return"";const p=pos(u),lv=upLv(u.id),full=lv>=u.max,ok=reqOk(u,upLv),c=costUp(u,lv);
  return`<div class="nd ${full?"full":!ok?"lock":B.ge(G.money,c)?"can":""}${TREE.sel===u.id?" sel":""}" data-u="${u.id}" style="left:${p.x}px;top:${p.y}px">${u.max>1?`<span class="lv">${lv}/${u.max}</span>`:""}<b>${ok?u.n:"？？"}</b><small>${full?"已满":ok?F(c):"先解锁前面的"}</small></div>`}).join("");
 const W=(Math.max(...xs)-minX)*NX+180,Hh=Math.max(...ys)*NY+200;
 if(!TREE.init){TREE.init=1;TREE.x=Math.min(0,(640-W)/2);TREE.y=0}
 const tr=$("#tree"),ap=()=>P.style.transform=`translate(${TREE.x}px,${TREE.y}px)`;ap();
 let d=null;tr.onpointerdown=e=>{d={x:e.clientX,y:e.clientY,ox:TREE.x,oy:TREE.y,m:0};tr.setPointerCapture(e.pointerId)};
 tr.onpointermove=e=>{if(!d)return;const dx=(e.clientX-d.x)/K,dy=(e.clientY-d.y)/K;if(Math.abs(dx)+Math.abs(dy)>8)d.m=1;TREE.x=Math.max(Math.min(40,640-W),Math.min(40,d.ox+dx));TREE.y=Math.max(Math.min(0,tr.clientHeight-Hh),Math.min(40,d.oy+dy));ap()};
 tr.onpointerup=e=>{const was=d&&d.m;d=null;if(was)return;const n=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.classList&&x.classList.contains("nd"));if(n){TREE.sel=n.dataset.u;AU.sfx("ui");UI.tree()}};
 if(TREE.sel){const u=UPI[TREE.sel],lv=upLv(u.id),full=lv>=u.max,ok=reqOk(u,upLv),c=costUp(u,lv);
  const det=h(`<div class="ndDet"><div class="tx"><b>${ok?u.n:"？？"}${u.max>1?` · ${lv}/${u.max}`:""}</b><p>${ok?u.d:"先买连着它的上一格"}</p></div><button class="btn ${full?"max":ok&&B.ge(G.money,c)?"":"no"}">${full?"满了":"买"}<small>${full?"":DROP+F(c)}</small></button></div>`);
  $("#tree").appendChild(det);det.querySelector(".btn").onclick=()=>{if(full||!ok)return AU.sfx("no");if(buyUp(u.id)){AU.sfx(u.max===1?"unlock":"buy");if(u.id==="tables")UI.say("又开一桌？");UI.tree();UI.coachCheck();UI.dots()}else AU.sfx("no")}}};
UI.mast=function(){const B_=$("#pB");B_.style.padding="";
 if(!upLv("mast")){B_.innerHTML=`<p class="note">在升级树里买「牌型精通」后开放：每种打出过的牌型都能单独升级，越练越值钱。</p>`;return}
 const unseen=HANDS.length-Object.keys(G.seen).length;B_.innerHTML=`<div class="hRow" style="justify-content:space-between;margin-bottom:8px"><span class="note" style="margin:0">每级 +${Math.round(mastStep()*100)}%，每 25 级再翻倍</span>${UI.bulkH()}</div>`+(unseen?`<p class="note">还有 ${unseen} 种牌型没打出过，打出来就能在这里练。</p>`:"")+HANDS.map((H,t)=>{if(!G.seen[t])return"";
  const lv=mastLv(t),c=costMast(t),m=Math.pow(10,handL(t));return`<div class="row"><div class="ic">${t+1}</div><div class="tx"><b>${H.n} · Lv.${lv}</b><p>倍率 ×${m<1e4?Math.round(m*10)/10:fmt(Math.log10(m))}</p></div><button class="btn ${B.ge(G.money,c)?"":"no"}" data-m="${t}">升一级<small>${DROP}${F(bulkCost(c,lv,Math.log10(CFG.mastG)))}</small></button></div>`}).join("");
 UI.bulkBind(UI.mast);$$("#pB [data-m]").forEach(b=>b.onclick=()=>{const t=+b.dataset.m;if(bulkBuy(()=>costMast(t),()=>buyMast(t))){AU.sfx("buy");UI.mast()}else AU.sfx("no")})};
UI.bulkH=()=>upLv("bulk")?`<div class="bulk">${[1,10,100,"max"].map(n=>`<button data-n="${n}" class="${BULK==n?"on":""}">${n==="max"?"最大":"×"+n}</button>`).join("")}</div>`:"";
UI.bulkBind=fn=>$$("#pB .bulk button").forEach(b=>b.onclick=()=>{BULK=b.dataset.n==="max"?"max":+b.dataset.n;AU.sfx("ui");fn()});
UI.bshop=function(){const B_=$("#pB");B_.style.padding="";G.badges=G.badges||[];
 if(!G.bshop||!G.bshop.length)G.bshop=rollBadges();const cost=badgeCost(),rr=rerollCost();
 B_.innerHTML=`<p class="note">每张牌桌能挂一枚徽章，翻牌时满足条件就触发。在牌桌上点「挂徽章」换。</p>`+G.bshop.map((id,i)=>{const b=BADGEI[id],own=G.badges.includes(id);return`<div class="row${own?" dim":""}"><div class="ic">🏅</div><div class="tx"><b style="color:${QUAL[b.q].c==="#fff"?"#333":QUAL[b.q].c}">${b.n} · ${QUAL[b.q].n}</b><p>${b.d}</p></div><button class="btn ${own?"max":B.ge(G.money,cost)?"":"no"}" data-i="${i}">${own?"有了":"买下"}<small>${own?"":DROP+F(cost)}</small></button></div>`}).join("")+
  `<button class="btn w" id="rr" style="width:100%;margin-top:6px">换一批<small>${DROP}${F(rr)}</small></button>`;
 $$("#pB [data-i]").forEach(b=>b.onclick=()=>{const id=G.bshop[+b.dataset.i];if(G.badges.includes(id))return;if(!spend(cost))return AU.sfx("no");G.badges.push(id);G.badgeN=(G.badgeN||0)+1;AU.sfx("unlock");UI.bshop()});
 $("#rr").onclick=()=>{if(!spend(rr))return AU.sfx("no");G.rerollN=(G.rerollN||0)+1;G.bshop=rollBadges();AU.sfx("ui");UI.bshop()}};
function rollBadges(){const pool=BADGES.map(b=>b.id).filter(id=>!(G.badges||[]).includes(id));const out=[];while(out.length<Math.min(5,pool.length)){const id=pick(pool);if(!out.includes(id))out.push(id)}return out}
const badgeCost=()=>12+(G.badgeN||0)*1.5;            // 第一枚 1 兆（log 12），越买越贵
const rerollCost=()=>10+(G.rerollN||0)*.3;

/* 转生 */
UI.prPanel=function(){const sh=$("#sheet");const g=chipGain(),cg=crownGain();
 const bonus=G.chips*(CFG.chipBonus+.005*cupLv("cboost"));
 sh.innerHTML=`<div class="panel"><div class="pHead"><h2>和安迪做交易</h2></div><div class="pBody" id="pB">
  <div class="big3"><div class="stat"><small>手上筹码</small><b>${nf(G.chips)}</b></div><div class="stat"><small>没花的筹码加成</small><b>+${bonus<1e4?Math.round(bonus*100):fmt(Math.log10(bonus*100))}%</b></div></div>
  ${G.lifeK<CFG.chipDiv?`<p class="note">这一轮攒到 <b>1 亿</b> 奶滴后，安迪愿意拿筹码换你全部的钱。</p>`:`<p class="note">现在转生能拿 <b style="color:var(--red)">${nf(g)}</b> 枚筹码（按历史总收入算，越往后越难拿）。</p>`}
  <button class="btn big ${g>=1?"r ready":"no"}" id="doP" style="width:100%">${g>=1?`转生 · 拿 ${nf(g)} 枚筹码`:"还拿不到筹码"}</button>
  <div class="sec">筹码商店（转生不清空）</div>${CUPS.map(u=>{const lv=cupLv(u.id),full=lv>=u.max,ok=reqOk(u,cupLv),c=Math.round(u.c*Math.pow(u.g,lv));
   return`<div class="row${ok?"":" dim"}"><div class="ic">${CHIP}</div><div class="tx"><b>${u.n}${u.max>1?` · ${lv}/${u.max}`:""}</b><p>${ok?u.d:"先买前一项"}</p></div><button class="btn ${full?"max":ok&&G.chips>=c?"":"no"}" data-c="${u.id}">${full?"满了":"买"}<small>${full?"":nf(c)+" 筹码"}</small></button></div>`}).join("")}
  <div class="sec">奶蛙王冠</div>
  ${G.crownsGot||G.lifeAll>=CFG.crownAt-2?`<p class="note">历史总收入到 1 穰（10^28）起，每多一个数量级多一顶王冠。每顶王冠永久让收入 ×3.16。王冠转生会清空筹码和筹码商店。现在能拿 <b style="color:var(--red)">${cg}</b> 顶。</p>
   <button class="btn big ${cg>=1?"p ready":"no"}" id="doK" style="width:100%">${cg>=1?`王冠转生 · 拿 ${cg} 顶`:"还拿不到王冠"}</button>
   ${KUPS.map(u=>{const lv=kupLv(u.id),full=lv>=u.max,ok=reqOk(u,kupLv),c=Math.round(u.c*Math.pow(u.g,lv));return`<div class="row${ok?"":" dim"}"><div class="ic">${CROWN}</div><div class="tx"><b>${u.n}${u.max>1?` · ${lv}/${u.max}`:""}</b><p>${u.d}</p></div><button class="btn ${full?"max":ok&&G.crowns>=c?"p":"no"}" data-k="${u.id}">${full?"满了":"买"}<small>${full?"":c+" 顶"}</small></button></div>`}).join("")}`
   :`<p class="note">很久很久以后才会开放。</p>`}
 </div></div>`;
 $("#doP").onclick=()=>{if(chipGain()<1)return AU.sfx("no");UI.confirmP()};
 if($("#doK"))$("#doK").onclick=()=>{if(crownGain()<1)return AU.sfx("no");UI.confirmK()};
 $$("#pB [data-c]").forEach(b=>b.onclick=()=>{if(buyCup(b.dataset.c)){AU.sfx("unlock");UI.prPanel();UI.hudTick()}else AU.sfx("no")});
 $$("#pB [data-k]").forEach(b=>b.onclick=()=>{if(buyKup(b.dataset.k)){AU.sfx("unlock");UI.prPanel()}else AU.sfx("no")})};
UI.confirmP=function(){const g=chipGain();UI.ov(`<div class="box"><img class="andiP" src="img/an.webp"><h2>成交？</h2><p>安迪拿走：全部奶滴、升级树、牌桌、牌库、精通</p><p>你留下：筹码、筹码商店、图鉴、王冠</p><p style="font-size:30px;margin-top:12px">拿到 ${CHIP.replace("<svg",'<svg style="width:30px;height:30px;vertical-align:-6px"')} <b>${nf(g)}</b> 枚筹码</p>
 <div class="btns"><button class="btn w" id="ovX">再想想</button><button class="btn r" id="ok">成交！</button></div></div>`);
 $("#ovX").onclick=UI.close;$("#ok").onclick=()=>{UI.close();if(prestige()){AU.sfx("prestige");AU.voice("laugh");UI.prFx();UI.say(pick(ANDI.prestige));LBX.submitAll();save()}}};
UI.confirmK=function(){const g=crownGain();UI.ov(`<div class="box"><img class="andiP" src="img/an.webp"><h2>王冠转生</h2><p>这次连筹码和筹码商店也一起交给安迪</p><p style="font-size:30px;margin-top:12px">拿到 <b>${g}</b> 顶奶蛙王冠（永久收入 ×${Math.pow(10,CFG.crownM*g).toFixed(1)}）</p>
 <div class="btns"><button class="btn w" id="ovX">再想想</button><button class="btn p" id="ok">戴上王冠！</button></div></div>`);
 $("#ovX").onclick=UI.close;$("#ok").onclick=()=>{UI.close();if(crown()){AU.sfx("prestige");AU.voice("laugh");UI.prFx(true);LBX.submitAll();save()}}};
UI.prFx=function(k){UI.tab("tables");UI.banner(k?"戴上王冠！":"转生！",k?"收入永久变多了":"筹码到手，从头再来",2200);HUDc={}};

/* 图鉴 */
UI.cdxPanel=function(){const sh=$("#sheet"),S=G.stats,pt=S.play;
 sh.innerHTML=`<div class="panel"><div class="pHead"><h2>图鉴</h2><button class="ibtn" id="lbB" style="width:auto;padding:0 12px;font-size:20px">排行榜</button></div><div class="pBody" id="pB">
  <div class="big3"><div class="stat"><small>历史总收入</small><b>${F(G.lifeAll)}</b></div><div class="stat"><small>一共翻牌</small><b>${nf(S.flips)}</b></div><div class="stat"><small>玩了</small><b>${Math.floor(pt/3600)}时${Math.floor(pt%3600/60)}分</b></div></div>
  <div class="sec">牌型（打出过的每种 +5% 收益）</div><div class="grid">${HANDS.map((H,t)=>`<div class="hc${G.seen[t]?"":" no"}">${G.seen[t]?H.n:"？？？"}<small>${G.seen[t]?`打出 ${nf(S.hands[t]||0)} 次`:`倍率 ×${H.m>=1e4?fmt(Math.log10(H.m)):H.m}`}</small></div>`).join("")}</div>
  <div class="sec">数量级印章（每个 +2% 收益）</div><div class="unitG">${UNITS.slice(1).map((u,i)=>`<div class="un${G.units>=i+1?" on":""}">${u.length>2?u.slice(0,2):u}</div>`).join("")}</div>
  <div class="sec">记录</div><p class="note">转生 ${S.prest} 次 · 王冠转生 ${S.crown} 次 · 手动翻牌 ${nf(S.taps)} 次 · 最高单手 ${HANDS[Math.max(0,...G.tables.map(t=>t.best))].n}</p>
 </div></div>`;$("#lbB").onclick=()=>{AU.sfx("ui");LBX.show()}};

/* ---------- 设置 ---------- */
UI.settings=function(){const t=(k,n)=>`<button data-k="${k}" class="${SET[k]?"on":""}">${n}：${SET[k]?"开":"关"}</button>`;
 UI.ov(`<div class="box"><h2>设置</h2><div class="set">${t("music","音乐")}${t("sfx","音效")}${t("sci","科学计数法")}</div><p class="note">奶蛙牌：凑大钱 v${VER} · 奶蛙工作室</p><div class="btns"><button class="btn r" id="rst">清空存档</button><button class="btn w" id="ovX">关上</button></div></div>`);
 $$("#ov [data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;SET[k]=SET[k]?0:1;SCI=!!SET.sci;AU.unlock();AU.setVol();HUDc={};save();UI.settings()});
 $("#ovX").onclick=UI.close;$("#rst").onclick=()=>{UI.ov(`<div class="box"><h2>真的清空？</h2><p>所有进度都会没有，不能恢复。</p><div class="btns"><button class="btn w" id="ovX">算了</button><button class="btn r" id="ok">清空</button></div></div>`);$("#ovX").onclick=UI.close;$("#ok").onclick=()=>{localStorage.removeItem(SKEY);location.reload()}}};

/* ---------- 弹幕 / 礼物 / 嘉年华事件 ---------- */
const DM={lanes:[0,0],
 pool:["来了来了","这把能翻出同花吗","奶蛙冲！","安迪又来催债了","前排","这桌手气好好","蹲一个四条","小奶蛙好可爱","今天还了多少","主播再翻一把","666","钱钱钱","我也想要奶滴","这牌型绝了","打卡","奶猫牌真好看","奶马！奶马！","继续继续"],
 big:["卧槽！！","这也能翻出来？","666666","主播起飞","欧皇附体","截图了截图了","大牌型！","安迪脸都绿了"],
 say(t,o={}){const L=$("#dm");if(!L)return;const now=performance.now();let lane=this.lanes.indexOf(Math.min(...this.lanes));if(now-this.lanes[lane]<3200&&!o.gift)return;this.lanes[lane]=now;
  const e=h(`<div class="dmL${o.hl?" hl":""}${o.gift?" gift":""}" style="top:${3+lane*34}px;--d:${o.d||7+Math.random()*2}s">${t}</div>`);L.appendChild(e);e.addEventListener("animationend",()=>e.remove());if(o.gift)e.onclick=o.gift;return e},
 react(t){for(let i=0;i<(t>=HI.sflush?4:2);i++)setTimeout(()=>this.say(pick(this.big),{hl:1}),i*260)}};
const EV={dm:3,gift:70,gold:300,gamble:240,tease:420,idle:90};
function evTick(dt){if(!G)return;for(const k in EV)EV[k]-=dt;
 if(EV.dm<=0){EV.dm=2+Math.random()*3;DM.say(pick(DM.pool))}
 if(EV.gift<=0){EV.gift=60+Math.random()*60;if(upLv("auto")){let got=false;DM.say("🎁 粉丝送礼物啦！点我领",{gift:e=>{if(got)return;got=true;const m=pick([2,2,3,3,5,10]);G.buffs.push({n:"礼物",m,t:30,c:"p"});AU.sfx("gift");UI.banner(`礼物 ×${m}`,"30 秒内收入翻倍",1400);e.target.remove()},d:9})}}
 if(EV.gold<=0){EV.gold=240+Math.random()*180;if(G.lifeAll>=5){G.buffs.push({n:"黄金一分钟",m:5,t:60,c:"g"});AU.sfx("gift");UI.banner("黄金一分钟！","所有牌桌收入 ×5",1800);UI.say("哼，便宜你了")}}
 if(EV.gamble<=0){EV.gamble=300;if(G.lifeAll>=4&&G.ips>Z)UI.gambleOffer()}
 if(EV.tease<=0){EV.tease=360+Math.random()*240;if(G.tables.length>=2){const T=pick(G.tables);T.frozen=25;AU.sfx("freeze");UI.say(pick(ANDI.tease));UI.btns(true);UI.teaseIcon(T)}}
 if(EV.idle<=0){EV.idle=80+Math.random()*60;if(Math.random()<.6)UI.say(pick(ANDI.idle.concat(ANDI.hello)))}}
UI.teaseIcon=function(T){if(TAB!=="tables")return;const e=$("#tb"+T.i);if(!e)return;const a=h(`<img class="tbA" src="img/an.webp">`);e.querySelector(".felt").appendChild(a);
 a.onclick=ev=>{ev.stopPropagation();T.frozen=0;a.remove();AU.sfx("hit");AU.voice("andi");UI.say("好好好，我走～");UI.btns(true)};setTimeout(()=>a.remove(),25000)};
UI.gambleOffer=function(){if($("#ov").className==="on"||G.ips<1)return;const stake=G.ips+Math.log10(60);if(!B.ge(G.money,stake))return;
 UI.ov(`<div class="box"><img class="andiP" src="img/an.webp"><h2>安迪：赌一把？</h2><p>押上 <b>${F(stake)}</b> 奶滴（大约 1 分钟的收入）</p><p>猜对了拿回 <b>2.2 倍</b>，猜错了归安迪</p><div class="coinFlip" id="cf">?</div>
  <div class="btns"><button class="btn w" id="ovX">不赌</button><button class="btn" data-g="0">奶蛙面</button><button class="btn r" data-g="1">安迪面</button></div></div>`);
 $("#ovX").onclick=UI.close;$$("#ov [data-g]").forEach(b=>b.onclick=()=>{if(!spend(stake)){UI.close();return}const guess=+b.dataset.g,res=Math.random()<.5?0:1;$$("#ov .btns button").forEach(x=>x.disabled=true);const cf=$("#cf");cf.classList.add("spin");AU.sfx("chest");
  setTimeout(()=>{cf.classList.remove("spin");cf.textContent=res?"安":"蛙";if(guess===res){earn(stake+Math.log10(2.2));AU.sfx("win");AU.voice("laugh");$("#ov h2").textContent=`赢了！+${F(stake+Math.log10(2.2))}`}else{AU.sfx("lose");$("#ov h2").textContent="安迪：嘿嘿，归我了～"}setTimeout(UI.close,1500)},1200)})};

/* ---------- 还债 / 数量级 ---------- */
CB.debt=function(d){if(!G.stats.play||UI.quiet)return;setTimeout(()=>{AU.sfx("stamp");AU.voice("andi");const nx=DEBTS[d];
 UI.ov(`<div class="box"><img class="andiP" src="img/an.webp"><h2>还清了 ${fmt(DEBTS[d-1])}！</h2><div class="stampU">还清<small></small></div><p>${pick(ANDI.debt)}</p>${nx!=null?`<p>下一笔：<b style="color:var(--red)">${fmt(nx)}</b> 奶滴</p>`:`<p>最后一笔也还清了……可安迪不打算放你走！</p>`}<div class="btns"><button class="btn" id="ovX">继续翻牌</button></div></div>`);$("#ovX").onclick=UI.close;LBX.submitAll();if(d>=3)AU.music(d>=8?"rich":"table")},300)};
CB.unit=function(u){if(!G.stats.play)return;setTimeout(()=>{if($("#ov").className==="on")return;AU.sfx("stamp");UI.banner("1 "+UNITS[u],"新的数量级！全部收益永久 +2%",2200)},600)};
CB.expDone=function(T){AU.sfx("chest");if(TAB==="tables")UI.btns(true);if(cupLv("cauto2")&&T.exp&&T.exp.kind==="explore"){}};

/* ---------- 离线收益 ---------- */
function offline(){const now=Date.now();if(!G.saveT||G.ips===Z)return;let s=(now-G.saveT)/1000;if(s<60)return;const cap=(8+2*cupLv("coff"))*3600;s=Math.min(s,cap);
 const rate=FOLLOWED?1:.5,L=G.ips+Math.log10(s*rate);UI.quiet=1;earn(L);UI.quiet=0;
 UI.ov(`<div class="box"><img class="andiP" src="img/an.webp"><h2>你不在的时候……</h2><p>${pick(ANDI.back)}</p><p>离开了 ${Math.floor(s/3600)} 小时 ${Math.floor(s%3600/60)} 分</p><p style="font-size:34px;margin:10px 0">+${F(L)} 奶滴</p>
  <p class="note">${FOLLOWED?"感谢关注！离线收益 100%":"离线收益 50%（关注 UP 主后变成 100%）"}</p><div class="btns">${FOLLOWED||!window.FOLLOW_REV?"":`<button class="btn p" id="fol">关注 UP 主</button>`}<button class="btn" id="ovX">收下</button></div></div>`);
 $("#ovX").onclick=()=>{AU.unlock();AU.sfx("coin");UI.close()};if($("#fol"))$("#fol").onclick=()=>{FOLLOW_REV.offer({ok:()=>{FOLLOWED=1;G.followed=1;earn(L);UI.toast("感谢关注！再送一份离线收益");save()},no:()=>{},what:"离线收益翻倍"})||UI.toast("请在 B站 里打开")}}
let FOLLOWED=0;

/* ---------- 新手引导 ---------- */
UI.coach=function(el,txt,up){$$(".coach").forEach(x=>x.remove());if(!el)return;const p=rel(el);const c=h(`<div class="coach${up?" up":""}">${txt}</div>`);$("#fx").appendChild(c);
 const w=Math.min(420,c.offsetWidth),x=Math.max(10,Math.min(710-w,p.x+p.w/2-w/2));c.style.left=x+"px";c.style.setProperty("--ax",(p.x+p.w/2-x)+"px");c.style.top=(up?p.y+p.h+18:p.y-c.offsetHeight-18)+"px"};
UI.coachCheck=function(){if(!G)return;const t=G.tut||0;$$(".coach").forEach(x=>x.remove());
 if(t===0){if(G.stats.flips>0){G.tut=1;return UI.coachCheck()}if(TAB==="tables")UI.coach($("#tb0 .felt"),"点绿桌子翻一张牌，翻出来的点数就是奶滴！",true);return}
 if(t===1){if(upLv("tap")){G.tut=2;return UI.coachCheck()}if(B.ge(G.money,costUp(UPI.tap,0))){if(TAB==="tables")UI.coach($('#nav [data-t=up]'),"攒够了！去「升级」买「用力翻」");else if(TAB==="up"&&SUB==="tree")UI.coach($('.nd[data-u=tap]'),"点它，再点「买」",true)}return}
 if(t===2){if(upLv("auto")){G.tut=3;UI.say("牌桌会自己翻了～你可以发会儿呆");return UI.coachCheck()}if(B.ge(G.money,costUp(UPI.auto,0))){if(TAB==="tables")UI.coach($('#nav [data-t=up]'),"去买「自动翻牌」，牌桌就会自己翻");else if(TAB==="up"&&SUB==="tree")UI.coach($('.nd[data-u=auto]'),"买「自动翻牌」",true)}return}
 if(t===3){if(G.tables[0].hand>=2){G.tut=4;return}if(TAB==="tables"&&B.ge(G.money,costHand(G.tables[0])))UI.coach($('#tb0 [data-a=hand]'),"多一张牌，就能翻出「一对」！")}};

/* ---------- 排行榜（B站） ---------- */
const LBX={ok(){return !!(window.toy&&toy.getRankList&&toy.submitScore)},
 to(p,ms){return Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))])},
 /* 1 号：历史总收入（数量级 ×100，例如 12.34 → 1234）；2 号：最快还清 1 亿（秒，越小越好 → 100000-秒）；3 号：转生次数 */
 submit(b,score){if(!this.ok()||!(score>0))return;this.to(toy.submitScore({board:b,score:Math.floor(score)}),10000).catch(()=>{})},
 submitAll(){if(!G)return;this.submit(1,Math.round(Math.max(0,G.lifeAll)*100));if(G.y8T)this.submit(2,Math.max(1,100000-Math.round(G.y8T)));this.submit(3,G.stats.prest+G.stats.crown*100)},
 show(){if(!this.ok()){UI.ov(`<div class="box"><h2>排行榜</h2><p>在 B站 里打开才能看排行榜。</p><div class="btns"><button class="btn" onclick="UI.close()">好</button></div></div>`);return}
  UI.ov(`<div class="box"><h2>排行榜</h2><div class="tabs" style="justify-content:center;margin:6px 0 12px"><button data-b="1" class="on">最有钱</button><button data-b="2">最快还清 1 亿</button><button data-b="3">转生次数</button></div><div id="lbL"><p>加载中……</p></div><div class="btns"><button class="btn w" onclick="UI.close()">关上</button></div></div>`);
  const ld=b=>{$$("#ov .tabs button").forEach(x=>x.classList.toggle("on",+x.dataset.b===b));$("#lbL").innerHTML="<p>加载中……</p>";
   this.to(toy.getRankList({board:b,count:30}),10000).then(r=>{const L=(r&&(r.list||r.data||r))||[];$("#lbL").innerHTML=L.length?L.slice(0,30).map((x,i)=>{const v=+x.score||0;const s=b===1?fmt(v/100):b===2?`${Math.floor((100000-v)/60)} 分钟`:`${v%100} 次${v>=100?` · 王冠 ${Math.floor(v/100)}`:""}`;return`<div class="row" style="padding:6px 10px;margin-bottom:6px"><div class="ic" style="width:40px;height:40px;font-size:20px">${i+1}</div><div class="tx"><b style="font-size:20px">${(x.nickname||x.name||"奶蛙").slice(0,10)}</b></div><b style="font-size:22px;font-weight:normal">${s}</b></div>`}).join(""):"<p>还没有人上榜</p>"}).catch(()=>$("#lbL").innerHTML="<p>暂时连不上</p>")};
  $$("#ov .tabs button").forEach(x=>x.onclick=()=>ld(+x.dataset.b));ld(1)}};

/* ---------- 标题 ---------- */
UI.title=function(cont){const fan=[{s:1,r:14,q:0},{s:0,r:13,q:2},{s:2,r:15,q:4},{s:3,r:11,q:1},{s:0,r:17,q:5}];
 const t=h(`<div class="title"><h1>奶蛙牌<em>凑大钱</em></h1><div class="fan">${fan.map((c,i)=>cardH({...c,id:"t"+i},{w:150,i}).replace('style="','style="transform:rotate('+((i-2)*14)+'deg);')).join("")}</div>
  <button class="btn big" id="go">${cont?"继续凑钱":"开始凑钱"}</button><p class="ver">v${VER} · 奶蛙工作室</p></div>`);$("#stage").appendChild(t);
 $("#go").onclick=()=>{AU.unlock();AU.sfx("go");t.remove();AU.music(G.debt>=8?"rich":G.debt>=3?"table":"title");PAUSE=false;if(cont)offline();else setTimeout(()=>UI.say("欠我的 1 万，翻牌还吧～ 先翻一张试试？",5000),600);UI.coachCheck()}};

/* ---------- 主循环 ---------- */
let lastT=performance.now(),coachT=0;
function frame(now){requestAnimationFrame(frame);let dt=(now-lastT)/1000;lastT=now;if(PAUSE||!G)return;if(dt>1){bigStep(dt);return}dt=Math.min(dt,.25);
 const rs=tick(dt);for(const r of rs)UI.onFlip(r);evTick(dt);UI.hudTick();UI.timers();UI.btns();
 if(G.lifeR>=8&&!G.y8T)G.y8T=G.stats.play;
 coachT-=dt;if(coachT<=0){coachT=1;UI.coachCheck();UI.dots();if(TAB==="up"&&SUB!=="tree"&&!document.querySelector("#ov.on"))0}}
/* 切回来：按 0.5 秒一步快进（最多 5 分钟，更久的走离线收益） */
function bigStep(dt){dt=Math.min(dt,300);let n=0;while(dt>0&&n<600){const s=Math.min(.5,dt);tick(s);dt-=s;n++}HUDc={};if(TAB==="tables")UI.tables()}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){lastT=performance.now()}});

/* ---------- 启动 ---------- */
(function boot(){fit();const had=load();if(!had)newRun();SCI=!!SET.sci;
 UI.hud();UI.nav();UI.tables();UI.hudTick();PAUSE=true;UI.title(had&&G.stats.flips>0);requestAnimationFrame(frame);
 setTimeout(()=>{try{if(window.FOLLOW_REV&&FOLLOW_REV.check)FOLLOW_REV.check().then(v=>{if(v)FOLLOWED=1})}catch(e){}if(G.followed)FOLLOWED=1},1500)})();
