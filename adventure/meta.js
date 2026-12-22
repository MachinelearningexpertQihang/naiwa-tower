/* 奶蛙冒险队 · 战斗外：存档、选关地图、关卡卡片、结算、队伍升级、首领图鉴、无尽排行榜 */
"use strict";
const TEST=1; /* 试玩包：地图上有「全部解锁」。正式上线前改成 0 */
const KEY="naiwa-adventure",CK="av";
const blankSV=()=>({v:1,t:0,mb:0,star:{},lv:{},book:{},best:0,cur:0,all:0,mute:0});
let SV=blankSV();try{const j=JSON.parse(localStorage.getItem(KEY)||"null");if(j&&j.v)SV=Object.assign(blankSV(),j)}catch(e){}
let upT=0;
function save(){SV.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}clearTimeout(upT);upT=setTimeout(()=>{const t=window.toy;if(t&&t.setCloudStorage)try{t.setCloudStorage({[CK]:JSON.stringify(SV)}).catch(()=>{})}catch(e){}},60)}
/* 合并：弹珠和等级跟较新的一份走；星星、图鉴、无尽最高只往前走 */
function mergeSV(c){if(!c||!c.v)return;const a=SV,n=Object.assign(blankSV(),(c.t||0)>(a.t||0)?c:a);n.star={};n.book={};
 for(const s of[a,c]){for(const k in s.star||{})n.star[k]=Math.max(n.star[k]||0,s.star[k]);for(const k in s.book||{})n.book[k]=Math.max(n.book[k]||0,s.book[k])}n.best=Math.max(a.best||0,c.best||0);SV=n;try{localStorage.setItem(KEY,JSON.stringify(SV))}catch(e){}}
const waitToy=ms=>new Promise(r=>{const t0=Date.now(),f=()=>window.toy?r(window.toy):Date.now()-t0>ms?r(null):setTimeout(f,120);f()});
const tmo=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))]);
let RL=0;const plv=k=>Math.max(SV.lv[k]||1,SV.all?RL:0);
const TEAM=[...GUARDS.map(g=>({...g,role:"守卫，自动打一条路"})),...AMMO.map(a=>({...a,role:"弹手，"+a.tip}))],NEST={k:"nest",n:"奶蛙窝",img:"nw",el:"",role:"窝的血量"};
const esc=s=>String(s==null?"":s).replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));
const pic=(k,c="")=>`<img class="${c}" src="img/${k}.webp" alt="">`,elb=e=>e?`<i class="el" style="background:${EL[e]}">${e}</i>`:"";
const starOf=i=>SV.star[i]||0,open_=i=>!!SV.all||i===0||starOf(i-1)>0,cleared=()=>!!SV.all||starOf(99)>0;
const show=id=>{for(const o of["map","card","end","pause","panel"])$("#"+o).hidden=o!==id&&!(id==="panel"&&o==="map")&&!(id==="card"&&o==="map")};
const click=()=>{AU.init();AU.k("click",.5)};

/* ---------- 选关地图 ---------- */
let mc=0;
/* 十个点从下往上蛇形排，第 5、10 关是首领头像 */
const NP=[[22,91],[50,86],[78,80],[60,70],[32,63],[62,53],[82,45],[56,37],[28,30],[52,15]];
function drawMap(){const C=CH[mc],m=$("#map");m.style.backgroundImage=`linear-gradient(180deg,rgba(8,6,18,.72),rgba(8,6,18,.18) 30%,rgba(8,6,18,.25) 70%,rgba(8,6,18,.9)),url(bg/${C.bg}.jpg)`;
 $("#mbN").textContent=SV.mb;const tot=Object.values(SV.star).reduce((a,b)=>a+b,0);$("#stN").textContent=tot;
 $("#chN").textContent=C.n;$("#chI").textContent=`第 ${mc+1} 章`;let cs=0;for(let l=0;l<10;l++)cs+=starOf(mc*10+l);$("#chS").textContent=`${cs} / 30`;
 $("#prev").disabled=mc===0;$("#next").disabled=mc===9;
 const last=(()=>{for(let l=0;l<10;l++)if(open_(mc*10+l)&&!starOf(mc*10+l))return l;return-1})();
 const pts=NP.map(p=>p.join(",")).join(" ");
 $("#nodes").innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts}" class="p0"/><polyline points="${NP.slice(0,(last<0?(open_(mc*10)?9:0):last)+1).map(p=>p.join(",")).join(" ")}" class="p1"/></svg>`+NP.map((p,l)=>{const i=mc*10+l,ok=open_(i),s=starOf(i),bk=l===4?C.mini:l===9?C.boss:0;
  return`<button class="nd${ok?"":" lock"}${bk?" bs":""}${l===9?" big":""}${l===last?" cur":""}" style="left:${p[0]}%;top:${p[1]}%" data-l="${l}">${bk?`<span class="pt">${pic(BOSS[bk].img)}</span>`:`<span class="num">${l+1}</span>`}<span class="st">${[0,1,2].map(q=>`<b class="${q<s?"on":""}">★</b>`).join("")}</span>${bk?`<em>${BOSS[bk].n}</em>`:""}</button>`}).join("");
 document.querySelectorAll(".nd").forEach(b=>b.onclick=()=>{click();const l=+b.dataset.l;if(!open_(mc*10+l))return toast("先打过前一关");openCard(makeLevel(mc,l))});
 $("#endB").classList.toggle("off",!cleared());$("#endL").textContent=cleared()?(SV.best?`最高第 ${SV.best} 波`:"看能撑几波"):"通关后开";
 $("#upDot").hidden=![...TEAM,NEST].some(p=>COST(SV.lv[p.k]||1)<=SV.mb);
 $("#allB").hidden=!TEST;$("#allB").textContent=SV.all?"试玩：恢复正常进度":"试玩：全部解锁"}
function goMap(c){if(c!==undefined)mc=c;BGM.stop();S=null;x.clearRect(0,0,W,H);show("map");drawMap()}
$("#prev").onclick=()=>{click();mc=Math.max(0,mc-1);drawMap()};$("#next").onclick=()=>{click();mc=Math.min(9,mc+1);drawMap()};
{let sx=null;const n=$("#nodes");n.addEventListener("pointerdown",e=>{sx=e.clientX});n.addEventListener("pointerup",e=>{if(sx===null)return;const d=e.clientX-sx;sx=null;if(Math.abs(d)>70)$(d>0?"#prev":"#next").click()})}
$("#allB").onclick=()=>{click();SV.all=SV.all?0:1;save();drawMap();toast(SV.all?"100 关、无尽都开了，伙伴按关卡推荐等级出战":"已恢复正常进度")};
let tT=0;function toast(s){const t=$("#toast");t.textContent=s;t.classList.add("on");clearTimeout(tT);tT=setTimeout(()=>t.classList.remove("on"),2200)}

/* ---------- 关卡卡片 ---------- */
let LV=null;
function openCard(L){LV=L;show("card");const b=L.boss&&BOSS[L.boss],ks=[...new Set(L.waves.flat().map(e=>e.k))].filter(k=>FOES[k]),el=[...new Set(L.waves.flat().map(e=>e.elite).filter(Boolean))];
 $("#cCh").textContent=L.endless?"无尽模式":`第 ${L.c+1} 章 · ${L.ch}`;$("#cT").textContent=L.endless?"能撑几波？":`${L.no} ${L.name}`;
 $("#cBoss").innerHTML=b?`<div class="bossc">${pic(b.img)}<div><b>${b.n}${elb(b.el)}</b><span>${b.t}</span><p>${b.how}</p></div></div>`:L.endless?`<p class="tip">每 5 波来一个首领，29 个轮着来，怪一波比一波硬。每过一波窝回一点血。</p>`:el.length?`<p class="tip">这关有精英怪：${el.map(k=>`<b style="color:${TRAIT[k].c}">${TRAIT[k].n}</b>`).join("、")}</p>`:"";
 $("#foes").innerHTML=ks.slice(0,7).map(k=>`<div class="fo">${pic(FOES[k].img)}${elb(FOES[k].el)}</div>`).join("");
 RL=SV.all?RECLV(L.endless?60:L.i):0;
 $("#team").innerHTML=TEAM.map(p=>`<div class="fo tm">${pic(p.img)}${elb(p.el)}<small>${plv(p.k)} 级</small></div>`).join("");
 const rec=RECLV(L.i),avg=TEAM.reduce((s,p)=>s+plv(p.k),0)/6;$("#cRec").innerHTML=L.endless?"":`推荐等级 ${rec}${avg<rec-1.5?`，<b class="warn">你的队伍平均 ${avg.toFixed(1)} 级，先去升级</b>`:""}`;
 need(TEAMIMG.concat(levelImgs(L)))}
$("#cX").onclick=()=>{click();goMap()};
$("#go").onclick=async()=>{click();const L=LV;$("#go").textContent="准备中……";await need(TEAMIMG.concat(levelImgs(L)));$("#go").textContent="出 战";show("");newGame(L);BGM.start();AU.note("taiko_drum",36,0,.9);AU.note("french_horn",57,.25,.5);AU.note("french_horn",64,.45,.6)};

/* ---------- 结算、暂停 ---------- */
function reward(L,first){return first?Math.round(26+L.i*1.9+(L.boss?24:0)):0}
function finish(win){if(S.sim){S.res=win?1:-1;return}const L=S.L;BGM.stop();for(const k of S.bossDown||[])SV.book[k]=(SV.book[k]||0)+1;
 let st=0,bonus=0,ttl="";
 if(L.endless){const w=S.wave,nb=w>SV.best;ttl=`撑过 ${w} 波`;if(nb){SV.best=w;if(w>0&&!SV.all)submitBest()}$("#endP").textContent=nb?"新纪录！":`最高 ${SV.best} 波`;st=-1}
 else{const r=S.nestHp/S.nestMax;st=win?(r>=.8?3:r>=.45?2:1):0;const first=win&&!starOf(L.i);bonus=reward(L,first);if(win)SV.star[L.i]=Math.max(starOf(L.i),st);
  ttl=win?"胜利！":"奶蛙窝被攻破了";const b=L.boss&&BOSS[L.boss];$("#endP").textContent=win?(L.i===99?"塔顶到了！无尽模式已经打开":L.boss?`${b.n}收进首领图鉴了`:""):b?b.how:"弹珠照样归你，升级队伍再来一次"}
 SV.mb+=S.marbles+bonus;save();
 $("#endT").textContent=ttl;$("#end").className="ov end "+(win||L.endless?"win":"lose");$("#endS").hidden=st<0;$("#endS").innerHTML=[0,1,2].map(i=>`<b class="${i<st?"on":""}" style="animation-delay:${.35+i*.3}s">★</b>`).join("");
 $("#endR").innerHTML=`<div><em id="cntM">0</em><small><span class="mb"></span>弹珠${bonus?"，含首通 "+bonus:""}</small></div><div><em>${S.kills}</em><small>打倒</small></div><div><em>${S.best}</em><small>最高连击</small></div>`;
 const nx=win&&!L.endless&&L.i<99;$("#nextL").hidden=!nx;$("#again").className="ob"+(nx?" dim":"");show("end");
 if(win){AU.play("k_levelup",.8);for(let i=0;i<st;i++)setTimeout(()=>{AU.play("k_bell",.6,1+i*.25);AU.pop(700+i*200)},350+i*300);setTimeout(()=>AU.play("laugh2",1),1400)}else AU.play("gaga",1,.8);
 let c=0;const tgt=S.marbles+bonus,iv=setInterval(()=>{c=Math.min(tgt,c+Math.max(1,Math.ceil(tgt/20)));const e=$("#cntM");if(e)e.textContent=c;if(c%3===0)AU.play("k_coin",.15,1.6);if(c>=tgt)clearInterval(iv)},50)}
function pause(on){if(!S)return;PAUSE=on;$("#pause").hidden=!on;if(on){AU.k("click",.5);BGM.stop()}else{AU.init();BGM.start()}}
const endless=()=>({endless:1,c:0,l:0,i:62,no:"无尽",ch:CH[0].n,name:"能撑几波？",bg:CH[0].bg,waves:[0,1,2,3,4].map(endlessWave),boss:null,hpk:HPK(40),atkk:ATKK(40)});
const relevel=()=>LV.endless?endless():makeLevel(LV.c,LV.l);
$("#again").onclick=()=>{click();openCard(relevel())};
$("#nextL").onclick=()=>{click();const i=LV.i+1;mc=Math.floor(i/10);S=null;goMap();openCard(makeLevel(mc,i%10))};
$("#toMap").onclick=()=>{click();goMap()};$("#toMap2").onclick=()=>{PAUSE=false;click();goMap()};
$("#resume").onclick=()=>pause(false);$("#restart").onclick=()=>{pause(false);LV=relevel();newGame(LV)};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&S&&!S.over&&!PAUSE)pause(true)});
$("#endB").onclick=()=>{click();if(!cleared())return toast("打通 100 关后开");openEndless()};

/* ---------- 队伍升级 ---------- */
function openPanel(t,h){$("#pT").textContent=t;$("#pB").innerHTML=h;show("panel");$("#pB").scrollTop=0}
$("#pX").onclick=()=>{click();show("map");drawMap()};
function drawTeam(){const top=$("#pB").scrollTop;openPanel("队伍",`<div class="mbar"><span class="mb"></span><b>${SV.mb}</b>弹珠</div>`+[...TEAM,NEST].map(p=>{const lv=SV.lv[p.k]||1,c=COST(lv),ne=p.k==="nest";
  const base=p.dmg||9,now=ne?NESTK(lv):Math.round(base*DMGK(lv)),nxt=ne?NESTK(lv+1):Math.round(base*DMGK(lv+1));
  return`<div class="up"><span class="fo">${pic(p.img)}${elb(p.el)}</span><div><b>${p.n}<small>${lv} 级</small></b><p>${p.role}</p><p class="nm">${ne?"血量":"伤害"} ${now} <i>升级后 ${nxt}</i></p></div><button class="ub${c>SV.mb?" no":""}" data-k="${p.k}">升级<small>${c} 弹珠</small></button></div>`}).join(""));$("#pB").scrollTop=top;
 document.querySelectorAll(".ub").forEach(b=>b.onclick=()=>{AU.init();const k=b.dataset.k,lv=SV.lv[k]||1,c=COST(lv);if(c>SV.mb){AU.k("tick",.5,.7);return toast("弹珠不够，多打几关")}SV.mb-=c;SV.lv[k]=lv+1;save();AU.play("k_levelup",.5,1.1);drawTeam()})}
$("#teamB").onclick=()=>{click();drawTeam()};

/* ---------- 首领图鉴 ---------- */
function drawBook(){const ks=Object.keys(BOSS),got=ks.filter(k=>SV.book[k]).length;const where={};CH.forEach((c,i)=>{where[c.mini]=`${i+1}-5`;where[c.boss]=`${i+1}-10`});
 openPanel(`首领图鉴 ${got} / ${ks.length}`,`<div class="bk">${ks.map(k=>{const b=BOSS[k],g=SV.book[k];return`<button class="${g?"":"un"}" data-k="${k}">${pic(b.img)}<b>${g?b.n:"？？？"}</b><small>${where[k]||"无尽"}</small></button>`}).join("")}</div>`);
 document.querySelectorAll(".bk button").forEach(b=>b.onclick=()=>{click();const k=b.dataset.k,o=BOSS[k],g=SV.book[k];if(!g)return toast(where[k]?`在 ${where[k]} 等你`:"在无尽模式里出现");const lo=(window.LORE||{})[k];
  openPanel(o.n,`<div class="bd">${pic(o.img)}</div><div class="bossc"><div><b>${o.t}${elb(o.el)}</b><p>${o.how}</p></div></div><p class="cnt">打倒过 ${g} 次</p>${(lo||[]).map(t=>`<p class="lo">${esc(t)}</p>`).join("")}`);$("#pX").onclick=()=>{click();drawBook();$("#pX").onclick=()=>{click();show("map");drawMap()}}})}
$("#bookB").onclick=()=>{click();drawBook()};

/* ---------- 无尽：1 号榜记最高波数 ---------- */
async function submitBest(){const t=await waitToy(3000);if(t&&t.submitScore)try{await t.submitScore({board:1,score:SV.best})}catch(e){}}
async function openEndless(){openPanel("无尽模式",`<div class="bossc"><div><b>我的最高：${SV.best} 波</b><p>每 5 波一个首领，29 个轮着来。</p></div></div><button class="ob" id="eGo">开始</button><h3>排行榜</h3><div id="eL"><p class="cnt">正在读取……</p></div>`);
 $("#eGo").onclick=()=>{click();openCard(endless())};const t=await waitToy(2500);let L=null;if(t&&t.getRankList)try{L=await tmo(t.getRankList({board:1,period:"all",limit:50}),5000)}catch(e){}
 const b=$("#eL");if(!b)return;b.innerHTML=!t?`<p class="cnt">在 B站 里打开才能看排行榜</p>`:!L||!L.length?`<p class="cnt">还没人上榜，你来当第一个</p>`:L.map(r=>`<div class="rk"><i>${r.rank}</i><img src="${esc(r.avatar)}" alt=""><b>${esc(r.nickname)}</b><span>${r.score} 波</span></div>`).join("")}

/* ---------- 声音开关、开场 ---------- */
function mute(m){SV.mute=m;AU.on=!m;$("#muB").classList.toggle("off",!!m)}
$("#muB").onclick=()=>{AU.init();mute(SV.mute?0:1);save()};mute(SV.mute);
ready.then(()=>{window.__built=1;for(let i=0;i<100;i++)if(starOf(i)&&i<99)mc=Math.floor((i+1)/10);buildBase();goMap(mc);requestAnimationFrame(loop)});
(async()=>{const t=await waitToy(4000);if(!t||!t.getCloudStorage)return;try{const r=await tmo(t.getCloudStorage([CK]),4000);if(r&&r[CK]){mergeSV(JSON.parse(r[CK]));mute(SV.mute);if(!S&&!$("#map").hidden)drawMap()}}catch(e){}})();
