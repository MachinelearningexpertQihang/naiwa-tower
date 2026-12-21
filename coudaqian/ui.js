/* ===================== 奶蛙牌：凑大钱 · 界面（横屏 · 像素牌桌） ===================== */
const SET={music:1,sfx:1,sci:0,fx:1};
const pick=a=>a[(Math.random()*a.length)|0];
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const h=html=>{const t=document.createElement("template");t.innerHTML=html.trim();return t.content.firstChild};
const SKEY="naiwa-cash-v1";
let SUB="tree",BULK=1,SW=1280,K=1,ROT=false,PAUSE=false,SEL=0;
const DROP='<i class="drop"></i>';
const CHIP='<svg viewBox="0 0 24 24"><use href="#chip"/></svg>';
const CROWN='<svg viewBox="0 0 24 20"><use href="#crown"/></svg>';
const PX=k=>`img/${k}.webp`;
const F=L=>fmt(L);
const nf=n=>n>=1e4?fmt(Math.log10(n)):String(Math.floor(n));

/* ---------- 画面：横屏 720 高；手机竖着拿就整体转 90° ---------- */
function fit(){let w=innerWidth,hh=innerHeight;ROT=hh>w;if(ROT)[w,hh]=[hh,w];
 SW=Math.max(1280,Math.min(1560,Math.round(720*w/hh)));K=Math.min(w/SW,hh/720);
 const st=$("#stage");st.style.setProperty("--W",SW+"px");const ox=(w-SW*K)/2,oy=(hh-720*K)/2;
 st.style.transform=ROT?`translate(${innerWidth}px,0) rotate(90deg) translate(${ox}px,${oy}px) scale(${K})`:`translate(${ox}px,${oy}px) scale(${K})`;
 if(G&&UI.layout){UI.layout();SWIRL.size()}}
addEventListener("resize",fit);
/* 元素在舞台里的位置（不受缩放/旋转影响） */
function rel(el){let x=0,y=0,e=el;const st=$("#stage");while(e&&e!==st){x+=e.offsetLeft;y+=e.offsetTop;const p=e.offsetParent;let q=e.parentNode;while(q&&q!==p&&q!==st){x-=q.scrollLeft||0;y-=q.scrollTop||0;q=q.parentNode}e=p}return{x,y,w:el.offsetWidth,h:el.offsetHeight}}
const toStage=(dx,dy)=>ROT?[dy/K,-dx/K]:[dx/K,dy/K];

/* ---------- 牌 ---------- */
const CARD_ART={
 0:{2:"nw",3:"m2",4:"n2",5:"n3",6:"m4",7:"m5",8:"c2",9:"c3",10:"fj",11:"n1",12:"c4",13:"timefrog",14:"i5"},
 1:{2:"ct",3:"ctm",4:"ctl",5:"cty",6:"ctcc",7:"ct!",8:"ctm!",9:"ctl!",10:"cty!",11:"ctcc!",12:"ctar",13:"ctf",14:"ct"},
 2:{2:"ck",3:"ckg",4:"ckt",5:"ckb",6:"ckik",7:"cki",8:"ckr",9:"ckg!",10:"ckt!",11:"ckh",12:"ckar",13:"ckf",14:"ck"},
 3:{2:"hr",3:"hrg",4:"hrl",5:"hra",6:"hrc",7:"hrd",8:"hrw",9:"hrn",10:"hrz",11:"hrl!",12:"hrr",13:"hrar",14:"hr"}};
const XART={15:"mg",16:"xs",17:"bx"};
function artOf(c){if(c.r>=15)return[XART[c.r],0];const k=CARD_ART[c.s][c.r];return k.endsWith("!")?[k.slice(0,-1),1]:[k,0]}
const suitSVG=(s,cls)=>`<svg class="sv ${cls}" viewBox="0 0 100 100"><use href="#su${s}"/></svg>`;
const QED=["","ed-foil","ed-foil","ed-gold","ed-gold","ed-poly","ed-poly"];
/* 牌面直接沿用奶蛙牌：角上点数+花色、中间是这张牌的奶蛙；外面一层 .cw 按 --w 缩放 */
function cardH(c,o={}){const w=o.w||96,k=w/96,[a,fl]=artOf(c),red=c.s===1||c.s===3,rk=rankName(c.r);let mid;
 if(c.r>=11&&c.r<=13)mid=`<div class="cCourt k${c.r}"><img src="${PX(a)}"${fl?' class="fl"':""} draggable="false"></div>`;
 else if(c.r===14)mid=`<div class="cAce"><span class="cAceS">${suitSVG(c.s,"big")}</span><img src="${PX(a)}" draggable="false"></div>`;
 else mid=`<div class="cFrog"><img src="${PX(a)}"${fl?' class="fl"':""} draggable="false"></div>`;
 const tag=c.q>=2?`<em class="qTag" style="background:${c.q>=5?"linear-gradient(90deg,#ff6fb5,#ffc63a,#4aa8ff)":QUAL[c.q].c}">${QUAL[c.q].n}</em>`:"";
 return`<div class="cw${o.cls?" "+o.cls:""}" style="--w:${w}px;--k:${k};--i:${o.i||0}"${o.id?` data-id="${c.id}"`:""}>${tag}<div class="card ${c.r>=11&&c.r<=13?"ct":c.r===14?"ac":"nm"}${red?" red":""} ${QED[c.q]}" style="--fc:${SUITS[c.s].c}"><div class="cWob"><i class="cSh"></i><div class="cIn"><i class="cBg"></i>
  <div class="cTL"><b>${rk}</b>${suitSVG(c.s,"cs")}</div>${mid}<div class="cBR"><b>${rk}</b>${suitSVG(c.s,"cs")}</div><i class="cFoil"></i><i class="cGlare"></i></div></div></div></div>`}
const backH=w=>`<div class="cw back" style="--w:${w}px;--k:${w/96}"><div class="card"><div class="cWob"><i class="cSh"></i><div class="cIn"><b>蛙</b></div></div></div></div>`;
function hotOf(cs,t){const k=HANDS[t].k;if(t===0)return new Set();
 if(/flush|sflush|royal|ffive|fseven/.test(k)){const c=[0,0,0,0];cs.forEach(x=>c[x.s]++);const s=c.indexOf(Math.max(...c));return new Set(cs.filter(x=>x.s===s).map(x=>x.id))}
 if(k==="straight")return new Set(cs.map(x=>x.id));
 const n={};cs.forEach(x=>n[x.r]=(n[x.r]||0)+1);return new Set(cs.filter(x=>n[x.r]>=2).map(x=>x.id))}

/* ---------- 存档 ---------- */
function save(){if(!G)return;try{G.saveT=Date.now();const s=JSON.stringify({G,SET,UID},(k,v)=>k==="last"||k==="T"||k==="lastCs"?undefined:v===-Infinity?"__z":v);localStorage.setItem(SKEY,s)}catch(e){}}
function load(){try{const s=localStorage.getItem(SKEY);if(!s)return false;const o=JSON.parse(s,(k,v)=>v==="__z"?-Infinity:v);
 G=o.G;Object.assign(SET,o.SET||{});UID=o.UID||Date.now();SCI=!!SET.sci;
 const F0=freshMeta();for(const k in F0)if(G[k]===undefined)G[k]=F0[k];G.buffs=G.buffs||[];G.tables.forEach(T=>{T.last=null;T.cd=0;T.frozen=0});return true}catch(e){return false}}
setInterval(save,10000);document.addEventListener("visibilitychange",()=>{if(document.hidden)save()});addEventListener("pagehide",save);

const UI={};
/* ---------- 左：账本 ---------- */
let HUDc={},LOG=[];
const BGS=["gate","castle","forest","ice","gears","lava","sea","sky","void","final"];
UI.ledger=function(){$("#ledger").innerHTML=`<div class="lgT">安 迪 的 账 本</div>
 <div class="lgM" id="lgM"><small>手上的奶滴</small><b></b></div><div class="lgI" id="lgI"></div>
 <div class="lgD"><div id="lgDt"></div><div class="bar"><i id="lgDb"></i><em id="lgDp"></em></div></div>
 <div class="lgC" id="lgC"></div><div class="lgB" id="lgB"></div>
 <div class="lgL" id="lgL"></div>
 <div class="lgS"><button class="pbtn w" id="bSet">设置</button><button class="pbtn w" id="bLb">排行榜</button></div>`;
 $("#bSet").onclick=()=>{AU.unlock();AU.sfx("ui");UI.settings()};$("#bLb").onclick=()=>{AU.sfx("ui");LBX.show()}};
function moneyHTML(L){const s=fmt(L),m=/^([\d.]+(?:e\d+)?)(\D*)$/.exec(s);return m&&m[2]?`${m[1]}<u>${m[2]}</u>`:s}
UI.hudTick=function(){
 const m=fmt(G.money);if(HUDc.m!==m){HUDc.m=m;$("#lgM b").innerHTML=DROP+moneyHTML(G.money)}
 const bgk=BGS[Math.min(BGS.length-1,G.debt)];if(HUDc.bg!==bgk){HUDc.bg=bgk;$("#bg").style.backgroundImage=`url(img/bg/${bgk}.webp)`}
 const ip="每秒 +"+fmt(G.ips);if(HUDc.ip!==ip){HUDc.ip=ip;$("#lgI").textContent=ip}
 const di=G.debt,prev=DEBTS[di-1]||0,nx=DEBTS[di];
 if(nx!=null){const k=Math.max(0,Math.min(1,(G.lifeAll===Z?0:G.lifeAll-prev)/(nx-prev)));const t=`欠安迪：${fmt(nx)}`,p=Math.floor(k*100)+"%";
  if(HUDc.d!==t+p){HUDc.d=t+p;$("#lgDt").textContent=t;$("#lgDp").textContent=p;$("#lgDb").style.transform=`scaleX(${k})`}}
 else if(HUDc.d!=="done"){HUDc.d="done";$("#lgDt").textContent="债都还清了！";$("#lgDp").textContent="";$("#lgDb").style.transform="scaleX(1)"}
 const c=`${G.chipsGot?`<span>${CHIP}${nf(G.chips)}</span>`:""}${G.crownsGot?`<span>${CROWN}${G.crownsGot}</span>`:""}`;if(HUDc.c!==c){HUDc.c=c;$("#lgC").innerHTML=c}
 const bf=G.buffs.map(b=>`<i class="${b.c||""}">${b.n} ×${b.m} · ${Math.ceil(b.t)}秒</i>`).join("");if(HUDc.bf!==bf){HUDc.bf=bf;$("#lgB").innerHTML=bf}};
UI.log=function(html){LOG.unshift(html);if(LOG.length>16)LOG.length=16;const L=$("#lgL");if(!L)return;L.innerHTML=LOG.map((x,i)=>`<p${i===0?' class="new"':""}>${x}</p>`).join("")};
let bumpT=0;UI.bumpMoney=()=>{const now=performance.now();if(now-bumpT<120)return;bumpT=now;const m=$("#lgM");m.classList.remove("bump");void m.offsetWidth;m.classList.add("bump")};

/* ---------- 右：安迪 + 菜单 ---------- */
UI.side=function(){$("#side").innerHTML=`<div class="panel andiBox" id="andi"><b>债主 · 安迪</b><img src="${PX("an")}" draggable="false"></div>
 <div class="menu">
  <button class="pbtn" data-m="up"><img src="${PX("coin")}">升级<i class="dot" hidden></i></button>
  <button class="pbtn b" data-m="mast"><img src="${PX("mg")}">牌型精通<i class="dot" hidden></i></button>
  <button class="pbtn r" data-m="pr">${CHIP}转生<i class="dot" hidden></i></button>
  <button class="pbtn w" data-m="cdx"><img src="${PX("xs")}">图鉴</button></div>`;
 $("#andi").onclick=()=>{AU.unlock();AU.voice("andi");UI.say(pick(ANDI.hello))};
 $$("#side [data-m]").forEach(b=>b.onclick=()=>{AU.unlock();AU.sfx("ui");const m=b.dataset.m;if(m==="up"){SUB="tree";UI.upPanel()}else if(m==="mast"){SUB="mast";UI.upPanel()}else if(m==="pr")UI.prPanel();else UI.cdxPanel()})};
let bubT=0;
UI.say=function(t,ms){const old=$(".bub");if(old)old.remove();const b=h(`<div class="bub">${t}</div>`);$("#stage").appendChild(b);const a=$("#andi");a&&a.classList.add("talk");clearTimeout(bubT);
 bubT=setTimeout(()=>{b.classList.add("out");a&&a.classList.remove("talk");setTimeout(()=>b.remove(),300)},ms||3600)};
UI.dots=function(){const can=UPS.some(u=>{const lv=upLv(u.id);return lv<u.max&&reqOk(u,upLv)&&u.id!=="tables"&&B.ge(G.money,costUp(u,lv))});
 const d=$('#side [data-m=up] .dot');if(d)d.hidden=!can;
 const m=$('#side [data-m=mast] .dot');if(m)m.hidden=!(upLv("mast")&&Object.keys(G.seen).some(t=>B.ge(G.money,costMast(+t))));
 const p=$('#side [data-m=pr] .dot');if(p)p.hidden=!(chipGain()>=Math.max(1,G.chipsGot*.25)||crownGain()>=1)};

/* ---------- 中：牌桌 ---------- */
function gridOf(n){return n<=1?[1,1]:n===2?[1,2]:n<=4?[2,2]:n<=6?[2,3]:[2,4]}
UI.layout=function(){const S=$("#slots");if(!S)return;const n=G.tables.length+(G.tables.length<8&&upLv("auto")?1:0),[c,r]=gridOf(Math.max(1,n));
 S.style.gridTemplateColumns=`repeat(${c},1fr)`;S.style.gridTemplateRows=`repeat(${r},1fr)`;
 S.innerHTML=G.tables.map(T=>`<div class="slot${T.i===SEL?" sel":""}" id="sl${T.i}"><div class="sH"></div><div class="hand"></div><div class="sR"></div><div class="sT"><i></i></div></div>`).join("")+(n>G.tables.length?`<button class="slot newSlot" id="newSl"></button>`:"");
 G.tables.forEach(T=>{const e=$("#sl"+T.i);e.onpointerdown=ev=>{if(ev.target.classList.contains("tbA"))return;AU.unlock();if(SEL!==T.i){SEL=T.i;$$(".slot").forEach(x=>x.classList.toggle("sel",x.id==="sl"+SEL));UI.bar(true)}const r=tap(T);if(!r)return;AU.sfx("tap");UI.onFlip(r,true)};UI.drawHand(T,false)});
 const ns=$("#newSl");if(ns)ns.onclick=()=>{const u=UPI.tables;if(!reqOk(u,upLv))return;if(buyUp("tables")){AU.sfx("unlock");SEL=G.tables.length-1;UI.layout();UI.say("又开一桌？钱可不会自己飞过来哦～")}else AU.sfx("no")};
 UI.slotHeads();UI.bar(true)};
/* 按格子大小算牌宽 */
function slotGeom(T){const e=$("#sl"+T.i);if(!e)return null;const W=e.clientWidth,H=e.clientHeight,n=Math.max(1,T.hand),gap=n>6?4:6;
 const w=Math.max(30,Math.floor(Math.min((W-24-(n-1)*gap)/n,(H-70)/1.396,n<=2?170:132)));return{e,W,H,w,gap,top:Math.max(26,Math.round((H-w*1.4)/2)-6)}}
UI.drawHand=function(T,anim,hot){const g=slotGeom(T);if(!g)return;const hand=g.e.querySelector(".hand");hand.style.top=g.top+"px";hand.style.setProperty("--gap",g.gap+"px");
 const cs=T.lastCs;if(cs)hand.innerHTML=cs.map((c,i)=>cardH(c,{w:g.w,i,cls:(anim?"in":"")+(hot&&hot.has(c.id)?" hot":"")})).join("");
 else hand.innerHTML=Array.from({length:Math.max(1,T.hand)},()=>backH(g.w)).join("")+(G.stats.flips?"":`<div class="hint">点桌子翻牌！</div>`);
 const rs=g.e.querySelector(".sR");rs.style.top=(g.top+g.w*1.4+6)+"px";rs.style.setProperty("--rf",Math.max(18,Math.min(30,Math.round(g.w*.26)))+"px")};
UI.slotHeads=function(){for(const T of G.tables){const e=$("#sl"+T.i);if(!e)continue;const X=T.exp;
 e.querySelector(".sH").innerHTML=`<b>${T.i+1}号桌</b>${T.badge?`<span class="bd">${BADGEI[T.badge].n}</span>`:""}<span class="sp"></span>${X?X.done?`<span class="ex">宝箱回来了！</span>`:`<span class="exr">小奶蛙出门 ${Math.ceil(X.dur-X.t)}s</span>`:""}`;
 e.classList.toggle("frozen",T.frozen>0)}
 const ns=$("#newSl");if(ns){const u=UPI.tables,lv=upLv("tables");const c=costUp(u,lv),ok=B.ge(G.money,c);ns.className="slot newSlot"+(ok?" can":"");ns.innerHTML=`<div>＋ 开第 ${G.tables.length+1} 张牌桌<br>${DROP} ${F(c)}</div>`}};
/* 底部：选中牌桌的操作条 */
let lastBar=0;
UI.bar=function(force){const now=performance.now();if(!force&&now-lastBar<250)return;lastBar=now;const T=G.tables[SEL]||G.tables[0];if(!T)return;
 const B_=$("#bar");if(!B_.dataset.on){B_.dataset.on=1;B_.innerHTML=`<div class="who"></div><button class="pbtn" data-a="hand"></button><button class="pbtn b" data-a="auto"></button><button class="pbtn g" data-a="exp"></button><button class="pbtn w" data-a="bdg"></button>`;
  B_.querySelector("[data-a=hand]").onclick=()=>{const T=G.tables[SEL];if(buyHand(T)){AU.sfx("buy");UI.drawHand(T,false);UI.bar(true);UI.coachCheck()}else AU.sfx("no")};
  B_.querySelector("[data-a=auto]").onclick=()=>{const T=G.tables[SEL];const k=bulkBuy(()=>costAuto(T),()=>buyAuto(T,1)>0);if(k){AU.sfx("buy");UI.bar(true)}else AU.sfx("no")};
  B_.querySelector("[data-a=exp]").onclick=()=>UI.expBtn(G.tables[SEL]);
  B_.querySelector("[data-a=bdg]").onclick=()=>UI.badgePick(G.tables[SEL])}
 B_.querySelector(".who").innerHTML=`${T.i+1}号桌<small>翻了 ${nf(T.flips)} 次<br>牌库 ${T.deck.length} 张</small>`;
 const bh=B_.querySelector("[data-a=hand]"),cap=handCap();
 if(T.hand>=cap){bh.className="pbtn max";bh.innerHTML=`手牌满了<small>${T.hand}/${cap} 张</small>`}
 else{const c=costHand(T),ok=B.ge(G.money,c);bh.className="pbtn"+(ok?" ready":" no");bh.innerHTML=`加一张牌 · ${T.hand}→${T.hand+1}<small>${DROP}${F(c)}</small>`}
 const ba=B_.querySelector("[data-a=auto]"),mul=Math.pow(10,tableL(T));
 {const P=bulkPlan(l=>costAuto(T,l),T.auto),LAt=l=>Math.log10(1+l*CFG.autoM)+MS(l),k=Math.max(1,P.k);ba.className="pbtn b"+(B.ge(G.money,costAuto(T))?"":" no");ba.innerHTML=`牌桌加成 Lv.${T.auto}${P.n>1&&P.k>1?` +${P.k}`:""}<small>×${mulTx(tableL(T))} → ×${mulTx(LAt(T.auto+k))} · ${DROP}${F(P.n>1&&P.k?P.sum:costAuto(T))}</small>`}
 UI.expLabel(T,B_.querySelector("[data-a=exp]"));
 const bd=B_.querySelector("[data-a=bdg]");bd.hidden=!cupLv("cbadge");bd.innerHTML=T.badge?`${BADGEI[T.badge].n}<small>点击更换</small>`:`挂徽章<small>${(G.badges||[]).length} 枚可用</small>`;
 UI.slotHeads()};
function bulkBuy(cost,buy){const n=upLv("bulk")?(BULK==="max"?1e4:BULK):1;let k=0;while(k<n&&B.ge(G.money,cost())&&buy())k++;return k}
/* 1.3：批量购买先算清楚——这次一共能升几级、升完倍率是多少、一共花多少 */
function bulkPlan(costAt,lv){const n=upLv("bulk")?(BULK==="max"?1e4:BULK):1;let m=G.money,k=0,sum=Z;while(k<n){const c=costAt(lv+k);if(!B.ge(m,c))break;m=B.sub(m,c);sum=B.add(sum,c);k++}return{n,k,sum,next:costAt(lv+k)}}
const mulTx=L=>{const v=Math.pow(10,L);return L<4?(v<10?v.toFixed(2):String(Math.round(v*10)/10)):fmt(L)};
const bulkName=n=>n>=1e4?"最大":n+" 级";
function bulkCost(cost,lv,step){const n=upLv("bulk")?(BULK==="max"?1:BULK):1;if(n===1)return cost;return cost+Math.log10((Math.pow(10,step*n)-1)/(Math.pow(10,step)-1))}
UI.timers=function(){const on=true;for(const T of G.tables){const e=document.querySelector(`#sl${T.i} .sT`);if(!e)continue;e.style.visibility=on?"":"hidden";if(on)e.firstChild.style.transform=`scaleX(${Math.min(1,T.t/autoInt(T))})`}};

/* ---------- 翻牌结果 ---------- */
let fltN=0,coinN=0,logT=0;
UI.onFlip=function(r,manual){const T=r.T;T.lastCs=r.cs;const e=$("#sl"+T.i);
 if(e){const hot=hotOf(r.cs,r.t);UI.drawHand(T,true,hot);
  const rs=e.querySelector(".sR");rs.className="sR t"+r.t+(r.t>=HI.sflush?" hi":"");void rs.offsetWidth;rs.classList.add("pop");rs.innerHTML=`<b>${HANDS[r.t].n}${r.res>1?` 共鸣×${r.res}`:""}</b><span>+${F(r.L)}</span>`;
  if(fltN<10){fltN++;const p=rel(e);const f=h(`<div class="flt${r.t>=3?" g":""}" style="left:${p.x+p.w/2-50+Math.random()*80}px;top:${p.y+20}px">+${F(r.L)}</div>`);$("#fx").appendChild(f);setTimeout(()=>{f.remove();fltN--},900)}
  if(r.t>=HI.pair)UI.coins(e,r.t>=HI.quads?10:r.t>=HI.trips?5:2);
  if(r.t>=HI.quads){const t=$("#table");t.classList.remove("shake");void t.offsetWidth;t.classList.add("shake")}}
 if(manual||Math.random()<.35)AU.sfx(r.t>=HI.sflush?"huge":r.t>=HI.quads?"big":r.t>=HI.trips?"trips":r.t>=1?"pair":"flip");
 const now=performance.now();if(r.t>=1||manual||now-logT>1500){logT=now;UI.log(`${T.i+1}号桌 ${HANDS[r.t].n} <b>+${F(r.L)}</b>`)}
 if(r.t>=HI.five&&Math.random()<.5){AU.voice("big");UI.say(pick(ANDI.big))}
 if(r.first&&r.t>0)UI.newHand(r.t);
 if(T.badge==="laugh"&&r.t>=HI.quads&&!G.buffs.some(b=>b.n==="奶蛙笑")){G.buffs.push({n:"奶蛙笑",m:2,t:10,c:"p"});AU.laugh()}
 if(r.t>=HI.quads)DM.react(r.t);
 UI.bumpMoney()};
/* 奶滴先在桌上炸开，再飞进账本 */
UI.coins=function(el,n){if(coinN>30)return;const p=rel(el),dd=$("#lgM .drop"),to=dd?rel(dd):{x:60,y:80};
 for(let i=0;i<n;i++){coinN++;const x0=p.x+p.w/2-9,y0=p.y+p.h/2-11,bx=(Math.random()-.5)*p.w*.7,by=(Math.random()-.5)*p.h*.6;
  const c=h(`<i class="drop burst" style="left:${x0}px;top:${y0}px;--bx:${bx}px;--by:${by}px"></i>`);$("#fx").appendChild(c);
  setTimeout(()=>{c.classList.remove("burst");c.classList.add("coinF");c.style.left=(x0+bx)+"px";c.style.top=(y0+by)+"px";void c.offsetWidth;c.style.transform=`translate(${to.x-(x0+bx)}px,${to.y-(y0+by)}px) scale(1.4)`;c.style.opacity=".3"},420+i*40);
  setTimeout(()=>{c.remove();coinN--;if(i===0)AU.sfx("coin")},1000+i*40)}};
UI.banner=function(big,small,ms){const old=$(".ban");if(old)old.remove();const b=h(`<div class="ban"><b>${big}</b>${small?`<small>${small}</small>`:""}</div>`);$("#fx").appendChild(b);setTimeout(()=>{b.classList.add("out");setTimeout(()=>b.remove(),400)},ms||1600)};
UI.toast=t=>UI.banner("",t,1400);
UI.newHand=function(t){AU.sfx(t>=HI.quads?"huge":"big");UI.banner("新牌型！"+HANDS[t].n,`每次 ×${fmt(Math.log10(HANDS[t].m))} 倍 · 全部收益永久 +5%`,2200);UI.log(`<b>新牌型：${HANDS[t].n}</b>`);if(t>=HI.trips)setTimeout(()=>UI.say(pick(ANDI.big)),600)};

/* ---------- 远征 ---------- */
UI.expLabel=function(T,b){
 if(!upLv("explore")){b.className="pbtn no";b.innerHTML=`远征<small>升级「探险家」解锁</small>`;return}
 const X=T.exp;
 if(!X){const c=costExp("explore");b.className="pbtn g"+(B.ge(G.money,c)?"":" no");b.innerHTML=`派小奶蛙出门<small>${DROP}${F(c)} 起</small>`;return}
 if(!X.done){const s=Math.ceil(X.dur-X.t);b.className="pbtn w";b.innerHTML=`${X.kind==="destroy"?"去销毁":X.kind==="merge"?"去合成":"出门探索"}中<small>还要 ${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}</small>`;return}
 b.className="pbtn p ready";b.innerHTML=`宝箱回来了！<small>点我打开</small>`};
UI.expBtn=function(T){AU.unlock();if(!upLv("explore")){AU.sfx("no");UI.toast("在「升级」里买「探险家」");return}
 const X=T.exp;if(X&&!X.done){AU.sfx("ui");UI.toast(`小奶蛙还要 ${Math.ceil(X.dur-X.t)} 秒回来`);return}
 if(X&&X.done)return UI.expOpen(T);
 const kinds=[["explore","探索","带回新牌，挑一张收下（都不要可以免费重来）"],["destroy","销毁","删掉这桌牌库里的一张牌，牌越精越容易出大牌型"],["merge","合成","两张同点数合成一张：点数 +1、品质 +1"]];
 UI.ov(`<div class="box wide"><h2>${T.i+1}号桌 · 派小奶蛙出门</h2><p>牌库现在 ${T.deck.length} 张</p><div style="display:flex;flex-direction:column;gap:14px;margin-top:12px">
  ${kinds.map(([k,n,d])=>{const ok=k==="explore"?1:k==="destroy"?upLv("destroy"):cupLv("cmerge");const c=costExp(k);return`<div class="row${ok?"":" dim"}"><div class="ic"><img src="${PX("xs")}"></div><div class="tx"><b>${n}</b><p>${ok?d:k==="destroy"?"升级「销毁者」解锁":"筹码商店「合成远征」解锁"}</p></div><button class="pbtn ${ok&&B.ge(G.money,c)?"g":"no"}" style="width:200px" data-k="${k}">${Math.round(expDur(k)/6)/10} 分钟<small>${DROP}${F(c)}</small></button></div>`}).join("")}</div>
  <div class="btns"><button class="pbtn w" id="ovX">算了</button></div></div>`);
 $$("#ov [data-k]").forEach(b=>b.onclick=()=>{if(startExp(T,b.dataset.k)){AU.sfx("go");UI.close();UI.bar(true)}else AU.sfx("no")});$("#ovX").onclick=UI.close};
UI.expOpen=function(T){const X=T.exp;
 if(X.kind==="explore"){const cs=expResult(T),best=Math.max(...cs.map(c=>c.q));let taps=cupLv("cauto")?0:3;
  UI.ov(`<div class="box"><h2>小奶蛙抱回了宝箱！</h2><div class="chestW"><div class="chest q${Math.min(4,best)}${best>=3?" glow":""}" id="chest"><i class="lid"></i><i class="band"></i><i class="bodyc"></i><i class="lock"></i></div></div><p class="taps" id="taps">${taps?`点宝箱 · 还要 ${taps} 下`:"开箱！"}</p></div>`);
  const open=()=>{AU.sfx("open");AU.voice("gaga");let sel=-1;
   UI.ov(`<div class="box wide"><h2>挑一张收下</h2><p>收下的牌放进 ${T.i+1}号桌的牌库${cupLv("cglob")?"（也可以发给别的桌）":""}</p><div class="pick">${cs.map((c,i)=>`<div class="opt" data-i="${i}">${cardH(c,{w:130,i,cls:"in"})}<small>${QUAL[c.q].n} · 价值 ${Math.round(cardVal(c.r)*QUAL[c.q].m*10)/10}</small></div>`).join("")}</div>
    ${cupLv("cglob")&&G.tables.length>1?`<p>发给：${G.tables.map(t=>`<button class="pbtn w" style="display:inline-flex;width:64px;height:44px;margin:4px 6px" data-t="${t.i}">${t.i+1}</button>`).join("")}</p>`:""}
    <div class="btns"><button class="pbtn w" id="no">都不要（免费重来）</button><button class="pbtn no" id="ok">收下</button></div></div>`);
   let to=T;$$("#ov .opt").forEach(o=>o.onclick=()=>{sel=+o.dataset.i;$$("#ov .opt").forEach(x=>x.classList.toggle("sel",x===o));$("#ok").className="pbtn g";AU.sfx("ui")});
   $$("#ov [data-t]").forEach(b=>{b.classList.toggle("g",+b.dataset.t===T.i);b.onclick=()=>{to=G.tables[+b.dataset.t];$$("#ov [data-t]").forEach(x=>x.classList.toggle("g",x===b))}});
   $("#ok").onclick=()=>{if(sel<0)return;acceptCard(to,cs[sel]);T.exp=null;AU.sfx("buy");UI.log(`${to.i+1}号桌收下 <b>${rankName(cs[sel].r)} ${QUAL[cs[sel].q].n}</b>`);UI.close();UI.bar(true);if(cupLv("cauto2"))startExp(T,"explore")};
   $("#no").onclick=()=>{T.exp={kind:"explore",t:0,dur:expDur("explore"),done:false};AU.sfx("go");UI.close();UI.bar(true)}};
  if(!taps)return setTimeout(open,500);
  $("#chest").onclick=()=>{taps--;AU.sfx("chest");const c=$("#chest");c.classList.remove("shk");void c.offsetWidth;c.classList.add("shk");$("#taps").textContent=taps?`点宝箱 · 还要 ${taps} 下`:"开！";if(taps<=0)setTimeout(open,250)};return}
 const merge=X.kind==="merge";let sel=[];const deck=T.deck.slice().sort((a,b)=>a.r-b.r||a.s-b.s);
 UI.ov(`<div class="box wide"><h2>${merge?"挑两张同点数的牌合成":"挑一张牌销毁"}</h2><p>${T.i+1}号桌牌库 ${T.deck.length} 张</p><div class="deckG">${deck.map(c=>cardH(c,{w:60,id:1})).join("")}</div>
  <div class="btns"><button class="pbtn w" id="no">先放着</button><button class="pbtn no" id="ok">${merge?"合成":"销毁"}</button></div></div>`);
 $$("#ov .deckG .cw").forEach(el=>el.onclick=()=>{const id=+el.dataset.id;AU.sfx("ui");
  if(merge){if(sel.includes(id))sel=sel.filter(x=>x!==id);else{sel.push(id);if(sel.length>2)sel.shift()}}else sel=[id];
  $$("#ov .deckG .cw").forEach(x=>x.classList.toggle("sel",sel.includes(+x.dataset.id)));
  const ok=merge?sel.length===2&&T.deck.find(c=>c.id===sel[0]).r===T.deck.find(c=>c.id===sel[1]).r:sel.length===1;$("#ok").className="pbtn "+(ok?(merge?"g":"r"):"no")});
 $("#no").onclick=UI.close;
 $("#ok").onclick=()=>{if(merge){if(sel.length!==2)return;const n=mergeCards(T,sel[0],sel[1]);if(!n){AU.sfx("no");UI.toast("要两张同点数的牌");return}AU.sfx("merge");T.exp=null;UI.ov(`<div class="box"><h2>合成好了！</h2><div class="pick">${cardH(n,{w:150,cls:"in"})}</div><div class="btns"><button class="pbtn g" onclick="UI.close()">好</button></div></div>`)}
  else{if(sel.length!==1)return;if(T.deck.length<=1){UI.toast("至少留一张");return}destroyCard(T,sel[0]);AU.sfx("burn");T.exp=null;UI.close()}UI.bar(true)}};

/* ---------- 徽章 ---------- */
UI.badgePick=function(T){if(!cupLv("cbadge"))return;const own=G.badges||[];
 UI.ov(`<div class="box wide"><h2>${T.i+1}号桌 · 挂哪枚徽章？</h2><div class="cols" style="margin-top:12px">${own.length?own.map(id=>{const b=BADGEI[id],used=G.tables.find(t=>t.badge===id);return`<div class="row"><div class="tx"><b style="color:${b.q>=4?"#c98a1b":QUAL[b.q].c}">${b.n}</b><p>${b.d}${used&&used!==T?` · 在 ${used.i+1}号桌`:""}</p></div><button class="pbtn ${T.badge===id?"g":""}" data-b="${id}">${T.badge===id?"已挂上":"挂这桌"}</button></div>`}).join(""):`<p>还没有徽章。去「升级 → 徽章摊」买。</p>`}</div>
  <div class="btns">${T.badge?`<button class="pbtn r" id="bOff">摘下来</button>`:""}<button class="pbtn w" id="ovX">关上</button></div></div>`);
 $$("#ov [data-b]").forEach(b=>b.onclick=()=>{const id=b.dataset.b;G.tables.forEach(t=>{if(t.badge===id)t.badge=null});T.badge=id;AU.sfx("buy");UI.close();UI.bar(true)});
 if($("#bOff"))$("#bOff").onclick=()=>{T.badge=null;UI.close();UI.bar(true)};$("#ovX").onclick=UI.close};

/* ---------- 弹窗 ---------- */
UI.ov=function(html){const o=$("#ov");o.innerHTML=html;o.className="on";UI.win=null;o.onclick=e=>{if(e.target===o)UI.close()}};
UI.close=function(){const o=$("#ov");o.className="";o.innerHTML="";UI.win=null};
UI.winH=(title,tabs)=>`<div class="win"><div class="wH"><h2>${title}</h2>${tabs||""}<button class="pbtn r x" id="wX">✕</button></div><div class="wB" id="pB"></div></div>`;
UI.openWin=function(name,html){UI.ov(html);UI.win=name;$("#wX").onclick=()=>{AU.sfx("ui");UI.close()}};

/* 升级 */
let TREE={x:0,y:0,sel:null};
UI.upPanel=function(){if(SUB==="badge"&&!cupLv("cbadge"))SUB="tree";
 UI.openWin("up",UI.winH("升级",`<div class="tabs"><button data-s="tree">升级树</button><button data-s="mast">牌型精通</button>${cupLv("cbadge")?`<button data-s="badge">徽章摊</button>`:""}</div>`));
 $$(".tabs [data-s]").forEach(b=>{b.classList.toggle("on",b.dataset.s===SUB);b.onclick=()=>{AU.sfx("ui");SUB=b.dataset.s;UI.upPanel()}});
 if(SUB==="tree")UI.tree();else if(SUB==="mast")UI.mast();else UI.bshop()};
const NX=170,NY=158;
const UPART={tap:"n1",auto:"timefrog",speed:"hrn",mast:"mg",lucky:"ckh",explore:"xs",destroy:"bx",expfast:"hrz",expopt:"ckf",cat1:"ctcc",cat2:"ctcc",cat3:"ctcc",cat4:"ctcc",ace:"i5",hand6:"c4",hand7:"c4",stats:"cup",bulk:"ckb",tables:"nw"};
UI.tree=function(){const B_=$("#pB");if(!B_)return;B_.style.padding="0";B_.innerHTML=`<div class="tree" id="tree"><div class="plane" id="plane"></div></div>`;
 const P=$("#plane"),pos=u=>({x:u.y*NX+100,y:(u.x+2)*NY+84});
 const vis=u=>upLv(u.id)>0||reqOk(u,upLv)||(u.req||[]).some(r=>upLv(r)>0);
 let svg=`<svg width="1" height="1">`;for(const u of UPS){if(!vis(u))continue;for(const r of u.req||[]){const a=pos(UPI[r]),b=pos(u);svg+=`<path class="${upLv(r)?"ok":""}" d="M${a.x} ${a.y}H${(a.x+b.x)/2}V${b.y}H${b.x}"/>`}}svg+="</svg>";
 P.innerHTML=svg+UPS.map(u=>{if(!vis(u))return"";const p=pos(u),lv=upLv(u.id),full=lv>=u.max,ok=reqOk(u,upLv),c=costUp(u,lv);
  return`<div class="nd ${full?"full":!ok?"lock":B.ge(G.money,c)?"can":""}${TREE.sel===u.id?" sel":""}" data-u="${u.id}" style="left:${p.x}px;top:${p.y}px">${u.max>1?`<span class="lv">${lv}/${u.max}</span>`:""}<i class="art"><img src="${PX(UPART[u.id]||"nw")}" draggable="false"></i><b>${ok?u.n:"？？"}</b><small>${full?"已满":ok?DROP+F(c):"先买前一格"}</small></div>`}).join("");
 const W=Math.max(...UPS.map(u=>u.y))*NX+220,Hh=5*NY+180;
 const tr=$("#tree"),ap=()=>P.style.transform=`translate(${TREE.x}px,${TREE.y}px)`;ap();
 let d=null;tr.onpointerdown=e=>{if(e.target.closest(".ndDet"))return;d={x:e.clientX,y:e.clientY,ox:TREE.x,oy:TREE.y,m:0};tr.setPointerCapture(e.pointerId)};
 tr.onpointermove=e=>{if(!d)return;const[dx,dy]=toStage(e.clientX-d.x,e.clientY-d.y);if(Math.abs(dx)+Math.abs(dy)>8)d.m=1;TREE.x=Math.max(Math.min(0,tr.clientWidth-W),Math.min(30,d.ox+dx));TREE.y=Math.max(Math.min(0,tr.clientHeight-Hh-90),Math.min(30,d.oy+dy));ap()};
 tr.onpointerup=e=>{if(e.target.closest&&e.target.closest(".ndDet")){d=null;return}if(!d){return}const was=d.m;d=null;if(was||Date.now()<(TREE.lock||0))return;const n=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.classList&&x.classList.contains("nd"));if(n){TREE.sel=n.dataset.u;AU.sfx("ui");UI.tree()}};
 if(!TREE.sel){const f=UPS.find(u=>reqOk(u,upLv)&&upLv(u.id)<u.max);TREE.sel=f?f.id:"tap"}
 const u=UPI[TREE.sel],lv=upLv(u.id),full=lv>=u.max,ok=reqOk(u,upLv),c=costUp(u,lv);
 const det=h(`<div class="ndDet"><img src="${PX(UPART[u.id]||"nw")}"><div class="tx"><b>${ok?u.n:"？？"}${u.max>1?` · ${lv}/${u.max}`:""}</b><p>${ok?u.d:"先买连着它的前一格"}</p></div><button class="pbtn ${full?"max":ok&&B.ge(G.money,c)?"":"no"}">${full?"满了":ok?"买「"+u.n+"」":"买"}<small>${full?"":DROP+" "+F(c)}</small></button></div>`);
 tr.appendChild(det);det.addEventListener("pointerdown",e=>e.stopPropagation());det.querySelector(".pbtn").onclick=()=>{if(full||!ok)return AU.sfx("no");if(buyUp(u.id)){TREE.lock=Date.now()+400;AU.sfx(u.max===1?"unlock":"buy");UI.log(`买了 <b>${u.n}</b>`);if(u.id==="tables"){SEL=G.tables.length-1;UI.say("又开一桌？")}if(["auto","tables","hand6","hand7"].includes(u.id))UI.layout();UI.tree();UI.coachCheck();UI.dots()}else AU.sfx("no")}};
UI.mast=function(){const B_=$("#pB");B_.style.padding="";
 if(!upLv("mast")){B_.innerHTML=`<p class="note">在升级树里买「牌型精通」后开放：每种打出过的牌型都能单独升级，越练越值钱。</p>`;return}
 const unseen=HANDS.length-Object.keys(G.seen).length;
 B_.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><span class="note" style="margin:0">每级 +${Math.round(mastStep()*100)}%，每 25 级再翻倍${unseen?` · 还有 ${unseen} 种牌型没打出过`:""}</span>${UI.bulkH()}</div><div class="cols">`+HANDS.map((H,t)=>{if(!G.seen[t])return"";
  const lv=mastLv(t),c=costMast(t),L0=handL(t),cAt=l=>SC(lg(CFG.mastBase)+t*lg(CFG.mastTF)+l*lg(CFG.mastG)),LAt=l=>Math.log10(HANDS[t].m)+Math.log10(1+l*mastStep())+MS(l),P=bulkPlan(cAt,lv);const many=P.n>1;return`<div class="row"><div class="ic">${t+1}</div><div class="tx"><b>${H.n} · Lv.${lv}</b><p>倍率 ×${mulTx(L0)}${many?(P.k?`<em class="bk">买 ${bulkName(P.n)}：能升 ${P.k} 级 → ×${mulTx(LAt(lv+P.k))}</em>`:`<em class="bk no">钱不够升 1 级</em>`):`<em class="bk">下一级 → ×${mulTx(LAt(lv+1))}</em>`}</p></div><button class="pbtn ${B.ge(G.money,c)?"":"no"}" data-m="${t}">${many&&P.k>1?`升 ${P.k} 级`:"升级"}<small>${DROP} ${F(many&&P.k?P.sum:c)}</small></button></div>`}).join("")+`</div>`;
 UI.bulkBind(UI.mast);$$("#pB [data-m]").forEach(b=>b.onclick=()=>{const t=+b.dataset.m;if(bulkBuy(()=>costMast(t),()=>buyMast(t))){AU.sfx("buy");UI.mast()}else AU.sfx("no")})};
UI.bulkH=()=>upLv("bulk")?`<div class="bulk"><span class="bkT">一次买</span>${[1,10,100,"max"].map(n=>`<button data-n="${n}" class="${BULK==n?"on":""}">${n==="max"?"最大":n+" 级"}</button>`).join("")}</div>`:"";
UI.bulkBind=fn=>$$("#pB .bulk button").forEach(b=>b.onclick=()=>{BULK=b.dataset.n==="max"?"max":+b.dataset.n;AU.sfx("ui");fn()});
UI.bshop=function(){const B_=$("#pB");B_.style.padding="";G.badges=G.badges||[];
 if(!G.bshop||!G.bshop.length)G.bshop=rollBadges();const cost=badgeCost(),rr=rerollCost();
 B_.innerHTML=`<p class="note">每张牌桌能挂一枚徽章，翻牌时满足条件就触发。选中牌桌后点下面的「挂徽章」换。</p><div class="cols">`+G.bshop.map((id,i)=>{const b=BADGEI[id],own=G.badges.includes(id);return`<div class="row${own?" dim":""}"><div class="tx"><b style="color:${b.q>=4?"#c98a1b":QUAL[b.q].c}">${b.n} · ${QUAL[b.q].n}</b><p>${b.d}</p></div><button class="pbtn ${own?"max":B.ge(G.money,cost)?"":"no"}" data-i="${i}">${own?"有了":"买下"}<small>${own?"":DROP+" "+F(cost)}</small></button></div>`}).join("")+
  `</div><button class="pbtn w" id="rr" style="width:100%;height:56px;margin-top:18px">换一批<small>${DROP} ${F(rr)}</small></button>`;
 $$("#pB [data-i]").forEach(b=>b.onclick=()=>{const id=G.bshop[+b.dataset.i];if(G.badges.includes(id))return;if(!spend(cost))return AU.sfx("no");G.badges.push(id);G.badgeN=(G.badgeN||0)+1;AU.sfx("unlock");UI.bshop();UI.bar(true)});
 $("#rr").onclick=()=>{if(!spend(rr))return AU.sfx("no");G.rerollN=(G.rerollN||0)+1;G.bshop=rollBadges();AU.sfx("ui");UI.bshop()}};
function rollBadges(){const pool=BADGES.map(b=>b.id).filter(id=>!(G.badges||[]).includes(id));const out=[];while(out.length<Math.min(6,pool.length)){const id=pick(pool);if(!out.includes(id))out.push(id)}return out}
const badgeCost=()=>12+(G.badgeN||0)*1.5;
const rerollCost=()=>10+(G.rerollN||0)*.3;

/* 转生 */
UI.prPanel=function(){const g=chipGain(),cg=crownGain(),bonus=G.chips*(CFG.chipBonus+.005*cupLv("cboost"));
 UI.openWin("pr",UI.winH("和安迪做交易"));
 $("#pB").innerHTML=`<div class="stats"><div class="stat"><small>手上筹码</small><b>${nf(G.chips)}</b></div><div class="stat"><small>没花的筹码加成</small><b>+${bonus<1e4?Math.round(bonus*100):fmt(Math.log10(bonus*100))}%</b></div><div class="stat"><small>奶蛙王冠</small><b>${G.crownsGot}</b></div></div>
  <div style="display:flex;gap:16px;align-items:center;margin-bottom:6px"><p class="note" style="flex:1;margin:0">${G.lifeK<CFG.chipDiv?`这一轮攒到 <b>1 亿</b> 奶滴后，安迪愿意拿筹码换你全部的钱。`:`现在转生能拿 <b style="color:var(--red)">${nf(g)}</b> 枚筹码（按历史总收入算，越往后越难拿）。`}</p>
  <button class="pbtn ${g>=1?"r ready":"no"}" id="doP" style="width:300px;height:68px;font-size:26px">${g>=1?`转生 · 拿 ${nf(g)} 枚`:"还拿不到筹码"}</button></div>
  <div class="sec">筹码商店（转生不清空）</div><div class="cols">${CUPS.map(u=>{const lv=cupLv(u.id),full=lv>=u.max,ok=reqOk(u,cupLv),c=Math.round(u.c*Math.pow(u.g,lv));
   return`<div class="row${ok?"":" dim"}"><div class="ic">${CHIP}</div><div class="tx"><b>${u.n}${u.max>1?` · ${lv}/${u.max}`:""}</b><p>${ok?u.d:"先买前一项"}</p></div><button class="pbtn ${full?"max":ok&&G.chips>=c?"":"no"}" data-c="${u.id}">${full?"满了":"买"}<small>${full?"":nf(c)+" 筹码"}</small></button></div>`}).join("")}</div>
  <div class="sec">奶蛙王冠</div>
  ${G.crownsGot||G.lifeAll>=CFG.crownAt-2?`<div style="display:flex;gap:16px;align-items:center;margin-bottom:12px"><p class="note" style="flex:1;margin:0">历史总收入到 1 穰起，每多一个数量级多一顶王冠，每顶永久收入 ×3.16。王冠转生会清空筹码和筹码商店。现在能拿 <b style="color:var(--red)">${cg}</b> 顶。</p>
   <button class="pbtn ${cg>=1?"v ready":"no"}" id="doK" style="width:300px;height:68px;font-size:26px">${cg>=1?`王冠转生 · ${cg} 顶`:"还拿不到王冠"}</button></div>
   <div class="cols">${KUPS.map(u=>{const lv=kupLv(u.id),full=lv>=u.max,ok=reqOk(u,kupLv),c=Math.round(u.c*Math.pow(u.g,lv));return`<div class="row${ok?"":" dim"}"><div class="ic">${CROWN}</div><div class="tx"><b>${u.n}${u.max>1?` · ${lv}/${u.max}`:""}</b><p>${u.d}</p></div><button class="pbtn ${full?"max":ok&&G.crowns>=c?"v":"no"}" data-k="${u.id}">${full?"满了":"买"}<small>${full?"":c+" 顶"}</small></button></div>`}).join("")}</div>`
   :`<p class="note">很久很久以后才会开放。</p>`}`;
 $("#doP").onclick=()=>{if(chipGain()<1)return AU.sfx("no");UI.confirmP()};
 if($("#doK"))$("#doK").onclick=()=>{if(crownGain()<1)return AU.sfx("no");UI.confirmK()};
 $$("#pB [data-c]").forEach(b=>b.onclick=()=>{if(buyCup(b.dataset.c)){AU.sfx("unlock");UI.prPanel();UI.hudTick()}else AU.sfx("no")});
 $$("#pB [data-k]").forEach(b=>b.onclick=()=>{if(buyKup(b.dataset.k)){AU.sfx("unlock");UI.prPanel()}else AU.sfx("no")})};
UI.confirmP=function(){const g=chipGain();UI.ov(`<div class="box"><img class="andiP" src="${PX("an")}"><h2>成交？</h2><p>安迪拿走：全部奶滴、升级树、牌桌、牌库、精通</p><p>你留下：筹码、筹码商店、徽章、图鉴、王冠</p><p style="font-size:32px;margin-top:12px">拿到 <b style="color:var(--red)">${nf(g)}</b> 枚筹码</p>
 <div class="btns"><button class="pbtn w" id="ovX">再想想</button><button class="pbtn r" id="ok">成交！</button></div></div>`);
 $("#ovX").onclick=UI.close;$("#ok").onclick=()=>{UI.close();if(prestige()){AU.sfx("prestige");AU.voice("laugh");UI.prFx();UI.say(pick(ANDI.prestige));LBX.submitAll();save()}}};
UI.confirmK=function(){const g=crownGain();UI.ov(`<div class="box"><img class="andiP" src="${PX("an")}"><h2>王冠转生</h2><p>这次连筹码和筹码商店也一起交给安迪</p><p style="font-size:30px;margin-top:12px">拿到 <b>${g}</b> 顶奶蛙王冠（永久收入 ×${Math.pow(10,CFG.crownM*g).toFixed(1)}）</p>
 <div class="btns"><button class="pbtn w" id="ovX">再想想</button><button class="pbtn v" id="ok">戴上王冠！</button></div></div>`);
 $("#ovX").onclick=UI.close;$("#ok").onclick=()=>{UI.close();if(crown()){AU.sfx("prestige");AU.voice("laugh");UI.prFx(true);LBX.submitAll();save()}}};
UI.prFx=function(k){SEL=0;UI.layout();UI.banner(k?"戴上王冠！":"转生！",k?"收入永久变多了":"筹码到手，从头再来",2200);HUDc={};LOG=[];UI.log(k?"<b>王冠转生</b>":"<b>转生</b>")};

/* 图鉴 */
UI.cdxPanel=function(){const S=G.stats,pt=S.play;UI.openWin("cdx",UI.winH("图鉴"));
 $("#pB").innerHTML=`<div class="stats"><div class="stat"><small>历史总收入</small><b>${F(G.lifeAll)}</b></div><div class="stat"><small>一共翻牌</small><b>${nf(S.flips)}</b></div><div class="stat"><small>玩了</small><b>${Math.floor(pt/3600)}时${Math.floor(pt%3600/60)}分</b></div><div class="stat"><small>转生 / 王冠</small><b>${S.prest} / ${S.crown}</b></div></div>
  <div class="sec">牌型（打出过的每种 +5% 收益）</div><div class="grid">${HANDS.map((H,t)=>`<div class="hc${G.seen[t]?"":" no"}">${G.seen[t]?H.n:"？？？"}<small>${G.seen[t]?`打出 ${nf(S.hands[t]||0)} 次`:`倍率 ×${H.m>=1e4?fmt(Math.log10(H.m)):H.m}`}</small></div>`).join("")}</div>
  <div class="sec">数量级印章（每个 +2% 收益）</div><div class="unitG">${UNITS.slice(1).map((u,i)=>`<div class="un${G.units>=i+1?" on":""}">${u.length>2?u.slice(0,2):u}</div>`).join("")}</div>`};

/* ---------- 设置 ---------- */
UI.settings=function(){const t=(k,n)=>`<button data-k="${k}" class="${SET[k]?"on":""}">${n}：${SET[k]?"开":"关"}</button>`;
 UI.ov(`<div class="box"><h2>设置</h2><div class="set">${t("music","音乐")}${t("sfx","音效")}${t("sci","科学计数")}${t("fx","流动桌面")}</div><p>奶蛙牌：凑大钱 v${VER} · 奶蛙工作室</p><div class="btns"><button class="pbtn r" id="rst">清空存档</button><button class="pbtn w" id="ovX">关上</button></div></div>`);
 $$("#ov [data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k;SET[k]=SET[k]?0:1;SCI=!!SET.sci;AU.unlock();AU.setVol();HUDc={};save();UI.settings()});
 $("#ovX").onclick=UI.close;$("#rst").onclick=()=>{UI.ov(`<div class="box"><h2>真的清空？</h2><p>所有进度都会没有，不能恢复。</p><div class="btns"><button class="pbtn w" id="ovX">算了</button><button class="pbtn r" id="ok">清空</button></div></div>`);$("#ovX").onclick=UI.close;$("#ok").onclick=()=>{localStorage.removeItem(SKEY);location.reload()}}};

/* ---------- 弹幕 / 礼物 / 嘉年华事件 ---------- */
const DM={lanes:[0],
 pool:["来了来了","这把能翻出同花吗","奶蛙冲！","安迪又来催债了","前排","这桌手气好好","蹲一个四条","小奶蛙好可爱","今天还了多少","主播再翻一把","666","钱钱钱","我也想要奶滴","奶猫牌真好看","奶马！奶马！","继续继续","打卡"],
 big:["卧槽！！","这也能翻出来？","666666","主播起飞","欧皇附体","截图了截图了","大牌型！","安迪脸都绿了"],
 say(t,o={}){const L=$("#dm");if(!L)return;const now=performance.now();let lane=this.lanes.indexOf(Math.min(...this.lanes));if(now-this.lanes[lane]<3000&&!o.gift)return;this.lanes[lane]=now;
  const e=h(`<div class="dmL${o.hl?" hl":""}${o.gift?" gift":""}" style="top:${2+lane*32}px;--d:${o.d||7+Math.random()*2}s;--dw:${L.clientWidth}px">${t}</div>`);L.appendChild(e);e.addEventListener("animationend",()=>e.remove());if(o.gift)e.onclick=o.gift;return e},
 react(t){for(let i=0;i<(t>=HI.sflush?3:2);i++)setTimeout(()=>this.say(pick(this.big),{hl:1}),i*400)}};
const EV={dm:3,gift:70,gold:300,gamble:240,tease:420,idle:90};
function evTick(dt){if(!G)return;for(const k in EV)EV[k]-=dt;
 if(EV.dm<=0){EV.dm=2+Math.random()*3;DM.say(pick(DM.pool))}
 if(EV.gift<=0){EV.gift=60+Math.random()*60;if(upLv("auto")){let got=false;DM.say("🎁 粉丝送礼物啦！点我领",{gift:e=>{if(got)return;got=true;const m=pick([2,2,3,3,5,10]);G.buffs.push({n:"礼物",m,t:30,c:"p"});AU.sfx("gift");UI.banner(`礼物 ×${m}`,"30 秒内收入翻倍",1400);UI.log(`<b>粉丝礼物 ×${m}</b>`);e.target.remove()},d:9})}}
 if(EV.gold<=0){EV.gold=240+Math.random()*180;if(G.lifeAll>=5){G.buffs.push({n:"黄金一分钟",m:5,t:60,c:"g"});AU.sfx("gift");UI.banner("黄金一分钟！","所有牌桌收入 ×5",1800);UI.say("哼，便宜你了");UI.log("<b>黄金一分钟</b>")}}
 if(EV.gamble<=0){EV.gamble=300;if(G.lifeAll>=4&&G.ips>Z)UI.gambleOffer()}
 if(EV.tease<=0){EV.tease=360+Math.random()*240;if(G.tables.length>=2){const T=pick(G.tables);T.frozen=25;AU.sfx("freeze");UI.say(pick(ANDI.tease));UI.slotHeads();UI.teaseIcon(T)}}
 if(EV.idle<=0){EV.idle=80+Math.random()*60;if(Math.random()<.6)UI.say(pick(ANDI.idle.concat(ANDI.hello)))}}
UI.teaseIcon=function(T){const e=$("#sl"+T.i);if(!e)return;const a=h(`<img class="tbA" src="${PX("an")}">`);e.appendChild(a);
 a.onpointerdown=ev=>{ev.stopPropagation();T.frozen=0;a.remove();AU.sfx("hit");AU.voice("andi");UI.say("好好好，我走～");UI.slotHeads()};setTimeout(()=>{a.remove();UI.slotHeads()},25000)};
UI.gambleOffer=function(){if($("#ov").className==="on"||G.ips<1)return;const stake=G.ips+Math.log10(60);if(!B.ge(G.money,stake))return;
 UI.ov(`<div class="box"><img class="andiP" src="${PX("an")}"><h2>安迪：赌一把？</h2><p>押上 <b>${F(stake)}</b> 奶滴（大约 1 分钟的收入）</p><p>猜对了拿回 <b>2.2 倍</b>，猜错了归安迪</p><div class="coinFlip" id="cf">?</div>
  <div class="btns"><button class="pbtn w" id="ovX">不赌</button><button class="pbtn" data-g="0">奶蛙面</button><button class="pbtn r" data-g="1">安迪面</button></div></div>`);
 $("#ovX").onclick=UI.close;$$("#ov [data-g]").forEach(b=>b.onclick=()=>{if(!spend(stake)){UI.close();return}const guess=+b.dataset.g,res=Math.random()<.5?0:1;$$("#ov .btns button").forEach(x=>x.disabled=true);const cf=$("#cf");cf.classList.add("spin");AU.sfx("chest");
  setTimeout(()=>{cf.classList.remove("spin");cf.textContent=res?"安":"蛙";if(guess===res){earn(stake+Math.log10(2.2));AU.sfx("win");AU.voice("laugh");$("#ov h2").textContent=`赢了！+${F(stake+Math.log10(2.2))}`;UI.log(`<b>赌赢了 +${F(stake+Math.log10(2.2))}</b>`)}else{AU.sfx("lose");$("#ov h2").textContent="安迪：嘿嘿，归我了～";UI.log("赌输了")}setTimeout(UI.close,1500)},1200)})};

/* ---------- 还债 / 数量级 ---------- */
CB.debt=function(d){if(!G.stats.play||UI.quiet)return;setTimeout(()=>{AU.sfx("stamp");AU.voice("andi");const nx=DEBTS[d];UI.log(`<b>还清 ${fmt(DEBTS[d-1])}</b>`);
 UI.ov(`<div class="box"><img class="andiP" src="${PX("an")}"><h2>还清了 ${fmt(DEBTS[d-1])}！</h2><div class="stampU">还清</div><p>${pick(ANDI.debt)}</p>${nx!=null?`<p>下一笔：<b style="color:var(--red)">${fmt(nx)}</b> 奶滴</p>`:`<p>最后一笔也还清了……可安迪不打算放你走！</p>`}<div class="btns"><button class="pbtn" id="ovX">继续翻牌</button></div></div>`);$("#ovX").onclick=UI.close;LBX.submitAll();if(d>=3)AU.music(d>=8?"rich":"table")},300)};
CB.unit=function(u){if(!G.stats.play)return;setTimeout(()=>{if($("#ov").className==="on")return;AU.sfx("stamp");UI.banner("1 "+UNITS[u],"新的数量级！全部收益永久 +2%",2200)},600)};
CB.expDone=function(T){AU.sfx("chest");UI.log(`${T.i+1}号桌的小奶蛙回来了`);UI.bar(true)};

/* ---------- 离线收益 ---------- */
let FOLLOWED=0;
function offline(){const now=Date.now();if(!G.saveT||G.ips===Z)return;let s=(now-G.saveT)/1000;if(s<60)return;const cap=(8+2*cupLv("coff"))*3600;s=Math.min(s,cap);
 const rate=FOLLOWED?1:.5,L=G.ips+Math.log10(s*rate);UI.quiet=1;earn(L);UI.quiet=0;
 UI.ov(`<div class="box"><img class="andiP" src="${PX("an")}"><h2>你不在的时候……</h2><p>${pick(ANDI.back)}</p><p>离开了 ${Math.floor(s/3600)} 小时 ${Math.floor(s%3600/60)} 分</p><p style="font-size:34px;margin:10px 0">+${F(L)} 奶滴</p>
  <p>${FOLLOWED?"感谢关注！离线收益 100%":"离线收益 50%（关注 UP 主后变成 100%）"}</p><div class="btns">${FOLLOWED||!window.FOLLOW_REV?"":`<button class="pbtn p" id="fol">关注 UP 主</button>`}<button class="pbtn" id="ovX">收下</button></div></div>`);
 $("#ovX").onclick=()=>{AU.unlock();AU.sfx("coin");UI.close()};if($("#fol"))$("#fol").onclick=()=>{FOLLOW_REV.offer({ok:()=>{FOLLOWED=1;G.followed=1;earn(L);UI.toast("感谢关注！再送一份离线收益");save()},no:()=>{},what:"离线收益翻倍"})||UI.toast("请在 B站 里打开")}}

/* ---------- 新手引导 ---------- */
UI.coach=function(el,txt,below){$$(".coach").forEach(x=>x.remove());if(!el)return;const p=rel(el);const c=h(`<div class="coach${below?" up":""}">${txt}</div>`);$("#fx").appendChild(c);
 const w=c.offsetWidth,x=Math.max(10,Math.min(SW-w-10,p.x+p.w/2-w/2));c.style.left=x+"px";c.style.setProperty("--ax",(p.x+p.w/2-x)+"px");c.style.top=(below?p.y+p.h+18:p.y-c.offsetHeight-18)+"px"};
UI.coachCheck=function(){if(!G)return;const t=G.tut||0;$$(".coach").forEach(x=>x.remove());const W=UI.win,ovOn=$("#ov").className==="on";
 if(t===0){if(G.stats.flips>0){G.tut=1;return UI.coachCheck()}if(!ovOn){const s=$("#sl0");s&&UI.coach(s.querySelector(".hand"),"牌桌每 2 秒自己翻一次～点它可以翻得更快！",true)}return}
 if(t===1){if(upLv("tap")){G.tut=2;return UI.coachCheck()}if(B.ge(G.money,costUp(UPI.tap,0))){if(!ovOn)UI.coach($('#side [data-m=up]'),"攒够了！去「升级」买「用力翻」");else if(W==="up"&&SUB==="tree")UI.coach($('.ndDet .pbtn'),"点「买」")}return}
 if(t===2){if(upLv("auto")){G.tut=3;UI.say("翻得快一倍了！你可以发会儿呆～");return UI.coachCheck()}if(B.ge(G.money,costUp(UPI.auto,0))){if(!ovOn)UI.coach($('#side [data-m=up]'),"去买「双倍翻牌」，自动翻得快一倍");else if(W==="up"&&SUB==="tree"){if(TREE.sel!=="auto"&&$('.nd[data-u=auto]'))UI.coach($('.nd[data-u=auto]'),"点「双倍翻牌」",true);else UI.coach($('.ndDet .pbtn'),"点「买」")}}return}
 if(t===3){if(G.tables[0].hand>=4){G.tut=4;return}if(!ovOn&&B.ge(G.money,costHand(G.tables[0])))UI.coach($('#bar [data-a=hand]'),"多一张牌，更容易凑出「两对」「三条」！")}};

/* ---------- 排行榜（B站）：跟奶蛙卡牌铺同一套写法 ---------- */
const LBX={
 /* 分数都换成整数，单个分数上限 16777215 */
 BOARDS:{1:{n:"最有钱",p:"all",v:()=>Math.round(Math.max(0,G.lifeAll)*100),show:v=>fmt(v/100)},
  2:{n:"最快还清 1 亿",p:"all",v:()=>G.y8T?Math.max(1,100000-Math.round(G.y8T)):0,show:v=>{const s=100000-v;return`${Math.floor(s/3600)}时${Math.floor(s%3600/60)}分`}},
  3:{n:"转生次数",p:"all",v:()=>G.stats.prest+G.stats.crown*100,show:v=>`${v%100} 次${v>=100?` · 王冠 ${Math.floor(v/100)}`:""}`},
  4:{n:"今日牌桌",p:"day",v:()=>G.dailyBest&&G.dailyBest.k===DAILY.key()?Math.max(1,10000-G.dailyBest.f):0,show:v=>`${10000-v} 次`}},
 TO(p,ms){return Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))])},
 ok(){return !!(window.toy&&toy.getRankList&&toy.submitScore)},
 submit(b,score){if(!this.ok())return;const v=Math.min(16777215,Math.floor(score||0));G.lbSent=G.lbSent||{};const key=b===4?b+"_"+DAILY.key():b;if(v<=0||v<=(G.lbSent[key]||0))return;
  this.TO(toy.submitScore({board:b,score:v}),10000).then(()=>{G.lbSent[key]=Math.max(G.lbSent[key]||0,v)}).catch(()=>{})},
 submitAll(){if(!G)return;for(const b in this.BOARDS)this.submit(+b,this.BOARDS[b].v())},
 async get(b){const o={list:[],me:null};if(!this.ok()){o.off=1;return o}const p=this.BOARDS[b].p;
  try{o.list=await this.TO(toy.getRankList({board:+b,period:p,limit:50}),8000)||[];o.me=toy.getMyRank?await this.TO(toy.getMyRank({board:+b,period:p}),8000).catch(()=>null):null}catch(e){o.err=1}return o},
 list(list,b){const B_=this.BOARDS[b],nm=r=>String(r.nickname||"奶蛙").replace(/[<>&"]/g,"").slice(0,10),sc=r=>B_.show(+r.score||0),av=i=>["xs","ck","ct","hr","mg","nw","i5","timefrog"][i%8];
  const t3=list.slice(0,3),rest=list.slice(3),order=[1,0,2];
  return`<div class="rkPod">${order.filter(i=>t3[i]).map(i=>`<div class="pd p${i+1}"><div class="pdAv"><img src="${PX(av(i))}"><i>${i+1}</i></div><b>${nm(t3[i])}</b><em>${sc(t3[i])}</em><span class="pdBase">${["冠军","亚军","季军"][i]}</span></div>`).join("")}</div>
   <div class="rkList">${rest.map((r,i)=>`<div class="rkR"><b>${r.rank||i+4}</b><img src="${PX(av(i+3))}"><span>${nm(r)}</span><em>${sc(r)}</em></div>`).join("")}</div>`},
 show(b){b=b||1;this.submitAll();UI.openWin("rank",UI.winH("排行榜",`<div class="tabs">${Object.keys(this.BOARDS).map(k=>`<button data-b="${k}" class="${+k===b?"on":""}">${this.BOARDS[k].n}</button>`).join("")}</div>`));
  $$(".wH .tabs button").forEach(x=>x.onclick=()=>{AU.sfx("ui");this.show(+x.dataset.b)});
  const B_=$("#pB");B_.innerHTML=`<div class="rkMe" id="rkMe"></div><div class="rk"><p class="note" style="text-align:center">读取中……</p></div>`;
  this.get(b).then(o=>{if(UI.win!=="rank")return;const el=$("#pB .rk");
   el.innerHTML=o.off?'<p class="note" style="text-align:center">在 B站 App 里打开游戏，就能看到全服排行榜</p>':o.err?'<p class="note" style="text-align:center">读取失败，稍后再试</p>':!o.list.length?'<p class="note" style="text-align:center">还没有人上榜，第一名就是你！</p>':this.list(o.list,b);
   const mine=this.BOARDS[b].v();$("#rkMe").innerHTML=`<span>我的成绩</span><b>${mine>0?this.BOARDS[b].show(mine):"还没有"}</b>${o.me&&o.me.rank?`<em>第 ${o.me.rank} 名</em>`:""}`})}};
setInterval(()=>{try{LBX.submitAll()}catch(e){}},60000);

/* ---------- 标题 ---------- */
UI.title=function(cont){const fan=[{s:1,r:14,q:0},{s:0,r:13,q:2},{s:2,r:15,q:4},{s:3,r:11,q:1},{s:0,r:17,q:5}];
 const t=h(`<div class="title"><div class="fan">${fan.map((c,i)=>cardH({...c,id:"t"+i},{w:130,i,cls:"still"}).replace('style="','style="transform:rotate('+((i-2)*13)+'deg);')).join("")}</div>
  <div class="tl"><h1>奶蛙牌<em>凑大钱</em></h1><button class="pbtn" id="go">${cont?"继续凑钱":"开始凑钱"}</button></div><img class="andiT" src="${PX("an")}"><p class="ver">v${VER} · 奶蛙工作室</p></div>`);$("#stage").appendChild(t);
 $("#go").onclick=()=>{AU.unlock();AU.sfx("go");t.remove();AU.music(stageSong());PAUSE=false;if(cont)offline();else setTimeout(()=>UI.say("欠我的 1 万，翻牌还吧～ 先翻一张试试？",5000),600);UI.coachCheck()}};


/* ---------- 牌桌底：像小丑牌那样一直流动的颜色（WebGL，小画布放大，很省） ---------- */
const SWIRL={on:false,gl:null,t0:performance.now(),last:0,
 PAL:[[[.86,.27,.23],[.0,.42,.71],[.09,.14,.15]],[[.55,.18,.62],[.95,.62,.15],[.08,.05,.12]],[[.12,.55,.45],[.92,.35,.45],[.05,.1,.1]],[[.25,.5,.95],[.6,.9,1.],[.05,.08,.18]],
  [[.95,.55,.1],[.55,.25,.1],[.12,.07,.03]],[[.95,.25,.1],[1.,.75,.2],[.15,.03,.02]],[[.0,.6,.75],[.2,.25,.8],[.02,.08,.15]],[[.9,.5,.9],[.4,.7,1.],[.1,.08,.2]],[[.5,.2,.9],[.1,.0,.25],[.02,.0,.06]],[[1.,.8,.2],[.9,.2,.3],[.1,.03,.05]]],
 init(){const f=$("#felt");if(!f||this.cv)return;const cv=this.cv=document.createElement("canvas");cv.id="swirl";f.insertBefore(cv,f.firstChild);
  const gl=cv.getContext("webgl",{antialias:false,premultipliedAlpha:false});if(!gl)return;this.gl=gl;
  const vs=`attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
  const fs=`precision mediump float;uniform float t;uniform vec2 r;uniform vec3 a,b,c;
   void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;float l=length(uv);float an=atan(uv.y,uv.x)+t*.12-l*2.6;uv=l*vec2(cos(an),sin(an))*5.;vec2 q=uv;
    for(int i=0;i<5;i++){q+=vec2(sin(q.y*1.2+t*.5),cos(q.x*1.05-t*.45))*.55;}
    float v=sin(q.x*.55+q.y*.45)*.5+.5,w=sin(length(q)*.9-t*.8)*.5+.5;
    vec3 col=mix(a,b,smoothstep(.25,.75,v));col=mix(col,c,smoothstep(.45,1.,w)*.75);
    col=floor(col*14.)/14.;gl_FragColor=vec4(col,1.);}`;
  const sh=(ty,s)=>{const o=gl.createShader(ty);gl.shaderSource(o,s);gl.compileShader(o);return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){this.gl=null;return}
  gl.useProgram(pr);const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const lp=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  this.u={t:gl.getUniformLocation(pr,"t"),r:gl.getUniformLocation(pr,"r"),a:gl.getUniformLocation(pr,"a"),b:gl.getUniformLocation(pr,"b"),c:gl.getUniformLocation(pr,"c")};this.on=true;this.size()},
 size(){if(!this.cv)return;const f=$("#felt"),dv=this.div||5;const w=Math.max(40,Math.round(f.clientWidth/dv)),h=Math.max(30,Math.round(f.clientHeight/dv));this.cv.width=w;this.cv.height=h;if(this.gl)this.gl.viewport(0,0,w,h)},
 draw(now){if(!this.gl||!SET.fx||document.hidden)return;if(now-this.last<(this.iv||40))return;this.last=now;const gl=this.gl,P=this.PAL[Math.min(this.PAL.length-1,G?G.debt:0)];
  gl.uniform1f(this.u.t,(now-this.t0)/1000);gl.uniform2f(this.u.r,this.cv.width,this.cv.height);gl.uniform3fv(this.u.a,P[0]);gl.uniform3fv(this.u.b,P[1]);gl.uniform3fv(this.u.c,P[2]);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}};

/* ---------- 主循环 ---------- */
let lastT=performance.now(),coachT=0;const FQ=[];
function frame(now){requestAnimationFrame(frame);SWIRL.draw(now);let dt=(now-lastT)/1000;lastT=now;if(PAUSE||!G)return;if(dt>1){bigStep(dt);return}dt=Math.min(dt,.25);
 const rs=tick(dt);for(const r of rs)FQ.push(r);   // 1.1.2：多桌同时翻牌时，结算照旧同时算，画面分几帧依次画，避免一帧里重建几十张牌
 {const t0=performance.now();let n=0;while(FQ.length&&(n<1||performance.now()-t0<6||FQ.length>24)){UI.onFlip(FQ.shift());n++}}
 evTick(dt);UI.hudTick();UI.timers();UI.bar();
 if(G.lifeR>=8&&!G.y8T)G.y8T=G.stats.play;
 coachT-=dt;if(coachT<=0){coachT=1;UI.coachCheck();UI.dots()}}
function bigStep(dt){dt=Math.min(dt,300);let n=0;while(dt>0&&n<600){const s=Math.min(.5,dt);tick(s);dt-=s;n++}HUDc={};UI.layout()}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)lastT=performance.now()});

/* ---------- 启动 ---------- */
function BOOT(){const had=load();if(!had)newRun();SCI=!!SET.sci;
 UI.ledger();UI.side();fit();SWIRL.init();UI.layout();UI.hudTick();PAUSE=true;UI.title(had&&G.stats.flips>0);requestAnimationFrame(frame);
 setTimeout(()=>{if(G.followed)FOLLOWED=1},500)}
