/* ===================== 奶蛙卡牌铺 1.8 扩展：圣诞活动 / 练习室 / 每日挑战 / 熟客 / 预约收购 / 行情竞猜 ===================== */

/* ---------- 通用小弹窗 ---------- */
UI.modal=(html,btns,cls="")=>{const old=$(".xm");if(old)old.remove();const m=document.createElement("div");m.className="xm "+cls;
 m.innerHTML=`<div class="xmBox">${html}<div class="xmBtns">${btns.map((b,i)=>`<button class="btn ${b.cls||(i===btns.length-1?"red":"paper")}" data-i="${i}" ${b.off?"disabled":""}>${b.t}</button>`).join("")}</div></div>`;
 stage.appendChild(m);m.querySelectorAll("[data-i]").forEach(x=>x.onclick=()=>{SFX.ui();const b=btns[+x.dataset.i];if(b.keep){b.fn&&b.fn();if(!m.isConnected)setTimeout(UI.qNext,300);return}m.remove();b.fn&&b.fn();setTimeout(UI.qNext,300)});return m};
/* 依次弹出一串弹窗 */
UI.queue=[];UI.qNext=()=>{if($(".xm"))return;const f=UI.queue.shift();if(f)f()};
const qPush=f=>{UI.queue.push(f);setTimeout(UI.qNext,600)};

/* ===================== 圣诞活动（12/1 — 1/7） ===================== */
const xmasOn=()=>{if(window.__xmas!==undefined)return window.__xmas;const d=new Date(),m=d.getMonth()+1,dd=d.getDate();return m===12||(m===1&&dd<=7)};
if(xmasOn())PACKS.splice(1,0,{k:"xmas",set:null,n:"圣诞限定包",price:50,cnt:5,slots:[[2,SLOT_R],[1,SLOT_U],[1,{UR:.55,SR:.40,SSR:.05}],[1,{SR:.72,SSR:.28}]],sh:{SR:.10,SSR:.12},art:"an",theme:"xmas",fans:0,lim:1});
[{k:"wp7",g:"wall",gm:"圣诞限定",n:"雪夜窗景墙",d:"窗外在下雪，墙上挂着雪花和小灯。圣诞活动限定",cost:1200},
 {k:"ct6",g:"ctr",gm:"圣诞限定",n:"圣诞花环柜台",d:"红绿花环加拐杖糖条纹，柜台一下就过节了。圣诞活动限定",cost:1500},
 {k:"xtree",gm:"圣诞限定",n:"柜台圣诞树",d:"一棵挂满小彩球的圣诞树，顶上是星星。圣诞活动限定",cost:800}].forEach(d=>{if(xmasOn()||S.deco[d.k])DECO.push(d)});
Object.assign(SPOT,{wp7:[470,470],ct6:[230,598],xtree:[60,520]});
Object.assign(ICON,{xtree:'<path d="M12 3l5 7h-3l4 6H6l4-6H7z"/><path d="M12 16v4"/>'});
/* 下雪、圣诞帽 */
function xmasRoom(){const r=$("#room");if(!r)return;let sn=$("#snow");if(xmasOn()&&!sn){sn=document.createElement("div");sn.id="snow";r.appendChild(sn)}
 const t=$("#onCounter");if(S.deco.xtree&&t&&!t.querySelector(".d-xtree")){const e=document.createElement("div");e.className="deco d-xtree";e.dataset.k="xtree";
  e.innerHTML=`<svg viewBox="0 0 80 120"><rect x="34" y="96" width="12" height="16" fill="#7A4A26"/><path d="M40 8 70 52H54l18 26H50l20 22H10l20-22H8l18-26H10z" fill="#2E7D4A"/><path d="M40 8 70 52H54l18 26H50l20 22H40z" fill="#256B3E"/>${[[30,46,"#E8473B"],[50,60,"#F2C14E"],[26,74,"#6FB3FF"],[56,86,"#E8473B"],[38,92,"#F2C14E"],[44,36,"#fff"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`).join("")}<path d="M40 0l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L31 7l6-1z" fill="#FFD84A"/><rect x="22" y="108" width="36" height="8" rx="2" fill="#B83A2E"/></svg>`;
  e.onclick=ev=>{if(stage.classList.contains("dmode"))return;ev.stopPropagation();e.classList.remove("jig");void e.offsetWidth;e.classList.add("jig");AU.mel&&AU.mel("celesta",[84,83,81,79],.09,.35);dmSay(pick(["圣诞快乐！","Merry Christmas！","主播圣诞快乐","许个愿：出彩虹卡"]))};t.appendChild(e)}
 const cam=$("#cam");if(xmasOn()&&cam&&!cam.querySelector(".hatC"))cam.insertAdjacentHTML("beforeend",SANTA.replace('class="hat"','class="hat hatC"'))}
const SANTA='<svg class="hat" viewBox="0 0 100 80"><path d="M14 62C22 30 44 8 70 10c14 1 22 12 20 26-6-8-14-10-20-6 4 10 2 22-2 32z" fill="#D7302A"/><path d="M70 10c14 1 22 12 20 26-6-8-14-10-20-6" fill="#B8241F"/><rect x="6" y="56" width="74" height="18" rx="9" fill="#fff"/><circle cx="88" cy="40" r="10" fill="#fff"/></svg>';
const hatPos={};function hatFor(img,el){const k=img.getAttribute("src");const put=p=>{if(!p||!el.isConnected)return;let h=el.querySelector(".hat");if(!h){el.insertAdjacentHTML("beforeend",SANTA);h=el.querySelector(".hat")}
  const r=img.getBoundingClientRect(),c=el.getBoundingClientRect(),s=(parseFloat(stage.style.transform.replace(/[^0-9.]/g,""))||1)||1,sc=r.width/c.width;
  const w=Math.max(54,p.w*img.offsetWidth*.62);h.style.width=w+"px";h.style.left=(img.offsetLeft-img.offsetWidth/2+p.x*img.offsetWidth-w*.42)+"px";h.style.top=(img.offsetTop+p.y*img.offsetHeight-w*.58)+"px"};
 if(hatPos[k])return put(hatPos[k]);const go=()=>{try{const cv=document.createElement("canvas"),W=64,H=Math.round(64*img.naturalHeight/img.naturalWidth);cv.width=W;cv.height=H;const x=cv.getContext("2d");x.drawImage(img,0,0,W,H);const d=x.getImageData(0,0,W,H).data;
  for(let y=0;y<H;y++){let a=-1,b=-1;for(let i=0;i<W;i++)if(d[(y*W+i)*4+3]>40){if(a<0)a=i;b=i}if(a>=0){let y2=Math.min(H-1,y+Math.round(H*.12)),a2=-1,b2=-1;for(let i=0;i<W;i++)if(d[(y2*W+i)*4+3]>40){if(a2<0)a2=i;b2=i}
   hatPos[k]={x:((a2+b2)/2)/W,y:y/H,w:(b2-a2)/W};return put(hatPos[k])}}}catch(e){}};if(img.complete&&img.naturalWidth)go();else img.addEventListener("load",go,{once:true})}
const _custIn=UI.custIn;UI.custIn=function(){const r=_custIn.apply(this,arguments);if(xmasOn()){if(Math.random()<.25)setTimeout(()=>dmSay(pick(["圣诞快乐！","客人戴圣诞帽了","圣诞包冲冲冲","Merry Christmas！","许愿出彩虹卡"])),900)}return r};
const _room=UI.room;UI.room=function(){const r=_room.apply(this,arguments);try{xmasRoom()}catch(e){}return r};

/* ===================== 练习室 ===================== */
const PRAC_D=[{n:"轻松",rk:1.3,d:"对手只带 R、UR 卡",img:"ck"},{n:"普通",rk:2.2,d:"对手会带 SR",img:"ms"},{n:"较难",rk:3.2,d:"SR、SSR 一起上",img:"hg"}];
const pracS=()=>{const P=S.prac||(S.prac={d:1,borrow:0,w:0,day:0,n:0});if(P.day!==S.day){P.day=S.day;P.w=0}return P};
function borrowPool(){return Object.keys(S.album).filter(id=>CARDS[id]).map(id=>({id,sh:0,u:"b_"+id})).sort((a,b)=>cardInfo(b.id).hp+tierRank(b)*30-(cardInfo(a.id).hp+tierRank(a)*30))}
DU.practice=()=>{const old=document.getElementById("duel");if(old)old.remove();DU.B=null;DU.run=null;DU.team=null;const d=document.createElement("div");d.id="duel";d.className="lb pr";stage.appendChild(d);DU.el=d;AU.bgmMode&&AU.bgmMode("duel");
 const P=pracS();const draw=()=>{const nA=Object.keys(S.album).length,nI=duelPool().length;
  d.innerHTML=`<div class="lbTabs"><button id="prX">← 擂台大厅</button></div><div class="lbBoard"><h2>练习室</h2><p class="lbSub">随便打 · 不掉卡 · 不算战绩</p>
   <div class="lbSlips">${PRAC_D.map((x,k)=>`<button class="lbSlip${k===P.d?" on":""}" data-d="${k}" style="--r:${[-2,1.5,-1][k]}deg"><img src="art/${x.img}.webp"><small>陪练 No.0${k+1}</small><b>${x.n}</b><p>${x.d}</p>${k===P.d?'<i class="pin"></i>':""}</button>`).join("")}</div>
   <div class="prPool"><small>用哪些卡</small><div>${[[0,"我的库存",`${nI} 种卡`,duelPool()],[1,"借图鉴里的卡",`收集过的 ${nA} 种都能用`,borrowPool()]].map(([v,n,s,pl])=>`<button data-b="${v}" class="${+!!P.borrow===v?"on":""}"><span class="prFan">${pl.slice(0,3).map((c,i)=>`<i style="--i:${i}">${miniCard(c,{bare:1})}</i>`).join("")}</span><b>${n}</b><span>${s}</span></button>`).join("")}</div></div>
   <div class="prMat"><small>${P.borrow?"借来的卡里":"你的库存里"}最能打的 4 张 · 开打前还能换</small><div class="prDeck">${(P.borrow?borrowPool():duelPool()).slice(0,TEAM).map((c,i)=>`<div class="prC" style="--r:${[-6,-3,0,3,6][i]}deg">${miniCard(c)}</div>`).join("")||`<p class="prE">还不够 ${TEAM} 张卡</p>`}</div>
    <div class="prStat"><span>练了 <b>${P.n||0}</b> 局</span><span>赢了 <b>${S.stats.pracW||0}</b> 局</span><span>今天胜利奖励 <b>${Math.max(0,10-P.w)}</b>/10</span></div></div></div>
   <div class="lbDesk"><button class="btn red" id="prGo">开始练习 · ${PRAC_D[P.d].n}</button><small>${P.w<10?`今天还能拿 ${10-P.w} 次胜利奖励（每次 +3 奶蛙币）`:"今天的胜利奖励领完了，还可以继续练"}</small></div>`;
  $$("#duel .lbSlip").forEach(x=>x.onclick=()=>{SFX.ui();P.d=+x.dataset.d;draw()});$$("#duel [data-b]").forEach(x=>x.onclick=()=>{SFX.ui();P.borrow=+x.dataset.b;draw()});
  $("#prX").onclick=()=>{SFX.ui();DU.lobby()};
  $("#prGo").onclick=()=>{const pool=P.borrow?borrowPool():duelPool();if(pool.length<TEAM)return toast(P.borrow?`图鉴里要收集过 ${TEAM} 种卡才能借`:`库存里要有 ${TEAM} 种不同的卡`);SFX.ui();save();
   DU.ctx={practice:{rk:PRAC_D[P.d].rk,n:PRAC_D[P.d].n,borrow:!!P.borrow}};const c=pick(CUST.filter(x=>!x.troll));DU.cu={def:{n:"陪练·"+c.n,img:c.img},o:{pay:P.w<10?3:0}};DU.pick(DU.cu,0,1)}};draw()};
DU.pracEnd=win=>{const B=DU.B;B.over=1;UI.coachOff();const P=pracS(),cu=DU.cu;P.n++;let r=0;if(win&&cu.o.pay&&P.w<10){r=cu.o.pay;P.w++;S.coins+=r;S.stats.earned+=r}S.stats.pracW=(S.stats.pracW||0)+(win?1:0);save();UI.top();
 const box=document.createElement("div");box.className="dEnd "+(win?"win":"lose");
 box.innerHTML=`<small class="dEndT">练习室 · ${DU.ctx.practice.n}</small><b>${win?"练习胜利！":"再练练！"}</b><p>${win?(r?`奶蛙币 +${r}`:"今天的胜利奖励领完了"):"练习室输了不掉卡，调整一下卡组再来"}</p><button class="btn red" id="prAgain">再来一局</button><button class="dEndSub" id="prBack">回练习室</button>`;
 DU.el.appendChild(box);if(win){UI.confetti(50);SFX.levelup()}else SFX.miss&&SFX.miss();
 $("#prAgain").onclick=()=>{SFX.ui();const c=pick(CUST.filter(x=>!x.troll));DU.cu={def:{n:"陪练·"+c.n,img:c.img},o:{pay:pracS().w<10?3:0}};DU.pick(DU.cu,0,1)};$("#prBack").onclick=()=>{SFX.ui();DU.practice()}};

/* ===================== 每日挑战：所有人今天打同一组 5 位对手 ===================== */
const DAILY_D={k:"daily",n:"每日挑战",mul:1.5,rk:1.9,step:.35};
const dailyS=()=>{const D=S.daily||(S.daily={date:"",best:0,tries:0,clear:0});if(D.date!==today()){D.date=today();D.best=0;D.tries=0;D.clear=0}return D};
function dailyFoes(){const seed=daySeed(),boss=withSeed(seed,()=>pick(byRar("SSR","tower")));const keep=DU.run;DU.run={boss};
 const L_=[1,2,3,4,5].map(fl=>{const sd=seed+fl*7919;return{fl,foe:withSeed(sd,()=>arenaFoe(fl)),field:withSeed(sd+3,()=>pick(FIELDS))}});DU.run=keep;return{seed,boss,L:L_}}
DU.daily=()=>{const old=document.getElementById("duel");if(old)old.remove();DU.B=null;const d=document.createElement("div");d.id="duel";d.className="lb dy";stage.appendChild(d);DU.el=d;AU.bgmMode&&AU.bgmMode("duel");
 const DS=dailyS(),F=dailyFoes();const dt=new Date();
 d.innerHTML=`<div class="lbTabs"><button id="dyX">← 擂台大厅</button></div><div class="lbBoard dyB"><div class="dyHead"><div class="dyCal"><small>${dt.getMonth()+1} 月</small><b>${dt.getDate()}</b><span>星期${"日一二三四五六"[dt.getDay()]}</span></div><div class="dyT"><h2>每日挑战</h2><p>所有人今天打的都是这 5 位</p></div></div>
  <div class="lbScore"><div><small>今日最佳</small><b>${DS.best}</b></div><div><small>今天挑战</small><b>${DS.tries}<small class="u">次</small></b></div><div><small>距离刷新</small><b id="dyCd" style="font-size:24px">--:--</b></div></div>
  <div class="dyList">${F.L.map(x=>`<div class="dyRow${x.fl===5?" boss":""}" style="--fc:${x.field.c}"><span class="n">${x.fl===5?"擂主":x.fl}</span><img src="art/${x.foe.img}.webp"><div class="dyI"><b>${x.foe.n}</b><em>${x.field.n}</em><small>${x.field.d}</small></div></div>`).join("")}</div>
  <div class="dyRw${DS.clear?" got":""}"><b>${DS.clear?"今天已通关":"通关奖励"}</b><span>免费补充包 ×1</span><span><i class="cn"></i>30</span></div></div>
  <div class="lbDesk"><button class="btn red" id="dyGo">开始挑战</button><small>每关拿到的分 = 层数分 + 没被拿走的奖赏卡 ×40　输一关这次就结束，可以重来</small></div>`;
 $("#dyX").onclick=()=>{SFX.ui();clearInterval(DU.cdT);DU.lobby()};const cd=()=>{const e_=$("#dyCd");if(!e_)return clearInterval(DU.cdT);const n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n;e_.textContent=[t/36e5|0,(t/6e4|0)%60,(t/1e3|0)%60].map(v=>String(v).padStart(2,"0")).join(":")};clearInterval(DU.cdT);DU.cdT=setInterval(cd,1000);cd();
 $("#dyGo").onclick=()=>{SFX.ui();DS.tries++;save();DU.team=null;DU.run={D:DAILY_D,fl:1,score:0,coins:0,boss:F.boss,daily:{seed:F.seed}};DU.floor()}};
DU.dailyEnd=win=>{const B=DU.B;B.over=1;UI.coachOff();S.tutDuel=1;const R_=DU.run,D=R_.D,DS=dailyS();let gain=0;const from=R_.score;
 if(win){gain=arenaScore(R_.fl,D)+(PRIZES-B.op.pz)*40;R_.score+=gain;const c=Math.round(4+R_.fl*2);R_.coins+=c;S.coins+=c;S.stats.earned+=c}
 const done=win&&R_.fl>=5,over=!win||done;let rec=0,first=0;if(over){rec=R_.score>DS.best;if(rec)DS.best=R_.score;if(done&&!DS.clear){DS.clear=1;first=1;S.tickets++;S.coins+=30}}save();UI.top();
 const lad=`<div class="arLad">${[1,2,3,4,5].map(n=>`<div class="${n<R_.fl||(n===R_.fl&&win)?"done":n===R_.fl?"lost":""}${n===5?" boss":""}"><b>${n===5?"擂主":n}</b></div>`).join("<i></i>")}</div>`;
 const box=document.createElement("div");box.className="dEnd ar "+(win?"win":"lose");
 box.innerHTML=`<small class="dEndT">每日挑战 · 第 ${R_.fl} 关</small><b>${done?"全部通关！":win?"通过！":"挑战结束"}</b>${lad}<div class="arSc"><span>${over?"今日得分":"累计"}</span><strong id="dyNum">${from}</strong>${win?`<em>+${gain}</em>`:""}${rec?'<em class="rec">今日新高！</em>':""}</div>
  <p>${win?`其中奖赏卡奖励 +${(PRIZES-B.op.pz)*40}`:"输一关这次就结束了，可以再挑战一次"}${first?"<br><b>首次通关奖励：免费补充包 +1，奶蛙币 +30</b>":""}</p>
  ${over?`<button class="btn red" id="dyAgain">再挑战一次</button><button class="dEndSub" id="dyBack">回擂台大厅</button>`:`<button class="btn red" id="dyNext">第 ${R_.fl+1} 关${R_.fl+1===5?" · 擂主":""}</button>`}`;
 DU.el.appendChild(box);const n=$("#dyNum"),t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/700);n.textContent=Math.round(from+gain*k);if(k<1)requestAnimationFrame(f)})(t0);
 if(win){UI.confetti(done?110:50);SFX.levelup();if(done)try{AU.clip("laugh",.9,1,.1)}catch(e){}}else SFX.miss&&SFX.miss();
 const nx=$("#dyNext");if(nx)nx.onclick=()=>{SFX.ui();R_.fl++;box.remove();DU.floor()};
 const ag=$("#dyAgain");if(ag)ag.onclick=()=>{SFX.ui();DU.team=null;DU.daily()};const bk=$("#dyBack");if(bk)bk.onclick=()=>{SFX.ui();DU.team=null;DU.lobby()}};

/* ===================== 熟客：常来的客人有好感度，解锁小故事，出价更高 ===================== */
const REG_NEED=[2,5,9,14,20];
const REG_STORY={
 horse:["其实我每天都在赶时间……赶着来你这儿拆卡。","上次你包的卡太快了，比我跑得还快！奖励你一个马蹄印。","跟你说个秘密：我小时候跑步，从来没赢过。","今天我不急。就想在店里多待一会儿。","你是我见过最靠谱的老板，以后我只来你这儿。"],
 gold:["钱嘛，花在喜欢的东西上才值。","我家里有一整面墙的卡，都是从你这儿拆的。","以前大家只认我的钱，你认的是我这个人。","下次开新店，记得叫我剪彩！","这条金链子送你，戴着拆卡运气好。"],
 dog:["哼，今天不是来砸场子的……就是路过。","你家的卡……确实是真的。我服。","其实我也想有一张属于自己的闪卡。","昨天有人说你坏话，我帮你吼回去了。","以后谁敢来砸场子，先过我这关。"],
 cat:["这是我的收藏清单，你看，划掉了好多。","你给的卡品相都很好，我很满意。","我在集的那套，是我奶奶当年没集齐的。","还差最后三张。我相信你能帮我找到。","等集齐了，第一个给你看。"],
 chick:["老板，我今天又来啦！","我把你拆给我的卡贴在床头了！","我在学校交到朋友了，因为我有一张闪卡！","长大以后我也想开一家卡牌铺。","老板，你教我认卡好不好？"],
 mouse:["老板，你这儿的价格最实在。","说实话，有几张我没舍得卖，自己留着了。","倒卖卡是为了攒钱……我想开一家自己的小店。","我把交易所的门道都告诉你吧，算交个朋友。","以后我们一起做大生意！"],
 kid:["我又攒够零花钱了！","妈妈说我拆卡的时候最乖。","我画了一张卡送给你，上面是你！","今天考试考了一百分，奖励自己拆一包！","老板，你是我最喜欢的大人。"],
 elder:["年轻人，你让我想起三十年前的自己。","我年轻时也开过一家卡铺，后来关了。","收藏不是为了值多少钱，是为了记住那些年。","这张老卡送你，它陪了我二十年。","这家店，会开很久很久的。我看得出来。"]};
const regS=k=>{S.reg=S.reg||{};return S.reg[k]||(S.reg[k]={n:0,x:0,h:0})};
const regLv=x=>REG_NEED.filter(v=>x>=v).length;
const hearts=h=>`<span class="hearts">${"♥".repeat(h)}<span class="e">${"♥".repeat(5-h)}</span></span>`;
const _nc=newCustomer;newCustomer=function(){const cu=_nc.apply(this,arguments);if(cu&&REG_STORY[cu.def.k]){const R=regS(cu.def.k);R.n++;cu.reg=R.h;if(R.h&&cu.o&&cu.o.pay)cu.o.pay=Math.round(cu.o.pay*(1+.08*R.h))}return cu};
const _leave=leave;leave=function(cu){if(cu&&!cu.leaving&&cu.hitN&&REG_STORY[cu.def.k]&&!cu.regDone){cu.regDone=1;const R=regS(cu.def.k);R.x++;const h=regLv(R.x);if(h>R.h){R.h=h;save();const def=cu.def;qPush(()=>regStory(def,h))}}return _leave.apply(this,arguments)};
function regStory(def,h){const gift=10*h;S.coins+=gift;save();UI.top();SFX.levelup();
 UI.modal(`<div class="regC"><img src="art/${def.img}.webp"><small>熟客 · 好感度提升</small><b>${def.n}</b>${hearts(h)}<p>「${REG_STORY[def.k][h-1]}」</p><em>它送了你 ${gift} 奶蛙币${h<5?`　·　以后出价 +${h*8}%`:"　·　好感度满了！出价 +40%"}</em></div>`,[{t:"收下"}],"reg")}

/* ===================== 交易所：预约收购（锁价，3 天后拿卡）+ 行情竞猜 ===================== */
const FUT_MAX=3,FUT_DAYS=3;
const tierPrice=(id,t)=>Math.max(1,Math.round(RAR[t].v*mktMul(id)));
const futS=()=>S.fut||(S.fut=[]);
function futNew(id){const t=mkTier(id),p0=mkPrice(id),dep=Math.ceil(p0*.2);if(futS().length>=FUT_MAX)return"max";if(S.coins<dep)return"coins";S.coins-=dep;futS().push({id,t,p0,dep,due:S.day+FUT_DAYS,d0:S.day});save();SFX.coin();return"ok"}
function futView(){const F=futS();const row=f=>{const now=tierPrice(f.id,f.t),pl=now-f.p0;return`<div class="ftRow"><div class="ftC">${miniCard({id:f.id,sh:RAR[f.t].rb?2:RAR[f.t].shiny?1:0},{bare:1})}</div><div class="ftI"><b>${CARDS[f.id].n}</b><small>${RAR[f.t].n} · 第 ${f.due} 天到期（还有 ${Math.max(0,f.due-S.day)} 天）</small><span>锁定价 <u>${f.p0}</u>　定金 ${f.dep}　现价 <u>${now}</u></span></div><div class="ftP ${pl>=0?"up":"dn"}">${pl>=0?"+":""}${pl}</div></div>`};
 UI.modal(`<div class="ftW"><small>交 易 所</small><b>预约收购</b><p class="ftD">现在付 <em>20% 定金</em> 锁定今天的价格，<em>${FUT_DAYS} 天后</em>按锁定价拿卡。到期时市价更高，你就赚了差价；市价跌了，最多损失定金。最多同时 ${FUT_MAX} 份。<br>在行情里点开一张卡，就能预约。</p>
  ${F.length?F.map(row).join(""):`<p class="ftE">还没有预约。去行情里挑一张你看好的卡吧</p>`}</div>`,[{t:"知道了"}],"ft")}
function futDue(){const F=futS(),due=F.filter(f=>f.due<=S.day);due.forEach(f=>qPush(()=>{const now=tierPrice(f.id,f.t),rest=f.p0-f.dep,cash=Math.max(0,f.dep+Math.round(now*.9)-f.p0);
 UI.modal(`<div class="ftDue"><small>预约收购到期</small><div class="ftBig">${cardHTML(f.id,f.t)}</div><b>${CARDS[f.id].n}</b><p>锁定价 <u>${f.p0}</u>　→　现在市价 <u class="${now>=f.p0?"up":"dn"}">${now}</u><br>${now>=f.p0?`涨了 ${now-f.p0}，这份预约赚了！`:`跌了 ${f.p0-now}，按锁定价拿卡不划算`}</p></div>`,
  [{t:`直接结算差价（拿回 ${cash}）`,cls:"paper",fn:()=>{S.coins+=cash;S.stats.earned+=Math.max(0,cash-f.dep);F.splice(F.indexOf(f),1);save();UI.top();toast(`结算完成，拿回 ${cash} 奶蛙币`);cash>f.dep&&SFX.kaching()}},
   {t:`补 ${rest} 币拿卡`,off:S.coins<rest||S.inv.length>=invCap(),fn:()=>{S.coins-=rest;const c={id:f.id,sh:RAR[f.t].rb?2:RAR[f.t].shiny?1:0,u:Date.now()+Math.random()};S.inv.push(c);addAlbum(c);F.splice(F.indexOf(f),1);save();UI.top();SFX.kaching();toast(`「${CARDS[f.id].n}」到货，放进库存了`)}}],"ft")}))}
/* 行情竞猜：每天一题，猜明天开盘涨还是跌 */
const quizS=()=>S.quiz;
function quizToday(){const L_=S.mkt&&S.mkt.list;if(!L_||!L_.length)return null;const c=L_.filter(q=>RAR[q.t||CARDS[q.id].r].v>=20);return withSeed(daySeed()+S.day,()=>pick(c.length?c:L_))}
function quizView(){const Q=S.quiz;if(Q&&Q.day===S.day&&!Q.res){return UI.modal(`<div class="qzW"><small>行 情 竞 猜</small><b>已经猜好了</b><div class="qzC">${miniCard({id:Q.id,sh:Q.sh||0},{bare:1})}</div><p>你猜「${CARDS[Q.id].n}」明天开盘会<em class="${Q.dir>0?"up":"dn"}">${Q.dir>0?"涨":"跌"}</em>，押了 <u>${Q.stake}</u> 奶蛙币<br>明天开播时揭晓</p></div>`,[{t:"好"}],"qz")}
 const x=quizToday();if(!x)return toast("交易所还没开盘");const id=x.id,p=mkPrice(id),sh=mkSh(id);let stake=Math.min(100,Math.max(20,Math.floor(S.coins/4/10)*10)),dir=0;
 const m=UI.modal(`<div class="qzW"><small>行 情 竞 猜</small><b>明天开盘，它会涨还是跌？</b><div class="qzC">${miniCard({id,sh},{bare:1})}</div><p class="qzQ">「${CARDS[id].n}」现价 <u>${p}</u><br>收藏家老王：「我看它要变，你怎么看？」</p>
  <div class="qzDir"><button data-dir="1" class="up">涨</button><button data-dir="-1" class="dn">跌</button></div>
  <div class="qzStake">${[20,50,100,200].map(v=>`<button data-st="${v}" ${S.coins<v?"disabled":""}>${v}</button>`).join("")}</div>
  <p class="qzRule">猜对拿回 1.9 倍；涨跌不到 2% 算平局，原数退回；猜错押的币归老王。</p></div>`,
  [{t:"先不猜"},{t:"确定",keep:1,fn:()=>{if(!dir)return toast("先选涨还是跌");if(S.coins<stake)return toast("奶蛙币不够");S.coins-=stake;S.quiz={day:S.day,id,sh,dir,stake,p0:p};save();UI.top();SFX.coin();m.remove();toast("押好了，明天开播揭晓")}}],"qz");
 const sync=()=>{m.querySelectorAll("[data-dir]").forEach(b=>b.classList.toggle("on",+b.dataset.dir===dir));m.querySelectorAll("[data-st]").forEach(b=>b.classList.toggle("on",+b.dataset.st===stake))};
 m.querySelectorAll("[data-dir]").forEach(b=>b.onclick=()=>{SFX.ui();dir=+b.dataset.dir;sync()});m.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{if(b.disabled)return;SFX.ui();stake=+b.dataset.st;sync()});sync()}
function quizResolve(){const Q=S.quiz;if(!Q||Q.res||Q.day>=S.day)return;const now=tierPrice(Q.id,Q.sh===2?(CARDS[Q.id].r==="SR"?"RSR":"RSSR"):Q.sh===1?(CARDS[Q.id].r==="SR"?"FSR":"FSSR"):CARDS[Q.id].r),ch=now/Q.p0-1;
 let res,back;if(Math.abs(ch)<.02){res="draw";back=Q.stake}else if((ch>0)===(Q.dir>0)){res="win";back=Math.round(Q.stake*1.9)}else{res="lose";back=0}Q.res=res;Q.now=now;S.coins+=back;if(res==="win")S.stats.earned+=back-Q.stake;save();
 qPush(()=>{UI.top();if(res==="win"){SFX.kaching();UI.confetti(50)}else if(res==="lose")SFX.miss&&SFX.miss();
  UI.modal(`<div class="qzW"><small>行 情 竞 猜 · 揭 晓</small><b>${res==="win"?"猜对了！":res==="draw"?"平局":"猜错了"}</b><div class="qzC">${miniCard({id:Q.id,sh:Q.sh||0},{bare:1})}</div><p>「${CARDS[Q.id].n}」${Q.p0} → <u class="${ch>=0?"up":"dn"}">${now}</u>（${ch>=0?"+":""}${(ch*100).toFixed(1)}%）<br>你猜的是<em class="${Q.dir>0?"up":"dn"}">${Q.dir>0?"涨":"跌"}</em>　${res==="win"?`拿回 ${back} 奶蛙币`:res==="draw"?`退回 ${back} 奶蛙币`:`押的 ${Q.stake} 奶蛙币归老王了`}</p></div>`,[{t:"好"}],"qz")})}
const _ss=startStream;startStream=function(){const r=_ss.apply(this,arguments);try{quizResolve();futDue()}catch(e){console.warn(e)}return r};
/* 行情页：两个入口；单卡详情：预约收购按钮 */
const _sheet=UI.sheet;UI.sheet=function(k){const r=_sheet.apply(this,arguments);if(k==="mkt"){const nw=$("#sheet .txNews");const host=nw||$("#sheet .txTape");if(host&&!$("#sheet .txMore")){const Q=S.quiz,qd=Q&&Q.day===S.day&&!Q.res;
  host.insertAdjacentHTML("afterend",`<div class="txMore"><button id="txFut"><b>预约收购</b><small>${futS().length}/${FUT_MAX} 份 · 锁价 ${FUT_DAYS} 天后拿卡</small></button><button id="txQz" class="${qd?"":"qzNew"}"><b>行情竞猜</b><small>${qd?"已押好，明天揭晓":"今天的题目来了"}</small></button></div>`);
  $("#txFut").onclick=()=>{SFX.ui();futView()};$("#txQz").onclick=()=>{SFX.ui();quizView()}}}return r};
const _det=UI.txDet;UI.txDet=function(id){const r=_det.apply(this,arguments);const add=()=>{const bt=$(".txDet .tdBtns");if(!bt||document.querySelector(".txDet #tdFut"))return;/* 2.1.2：原来在按钮行里找自己，找不到就一直加，卖卡后页面卡死 */const p=mkPrice(id),dep=Math.ceil(p*.2);
  bt.insertAdjacentHTML("afterend",`<button class="tdFut" id="tdFut"><b>预约收购</b><span>付 ${dep} 定金锁定 ${p}，${FUT_DAYS} 天后拿卡</span></button>`);
  $("#tdFut").onclick=()=>{const k=futNew(id);if(k==="max")return toast(`最多同时 ${FUT_MAX} 份预约`);if(k==="coins")return toast("定金不够");toast(`预约好了：第 ${S.day+FUT_DAYS} 天按 ${p} 拿「${CARDS[id].n}」`);UI.top()}};
 add();const box=$(".txDet");if(box)new MutationObserver(add).observe(box,{childList:true,subtree:true});return r};

/* 信箱红点、圣诞装饰：进店后刷新一次 */
setTimeout(()=>{try{xmasRoom()}catch(e){}},500);
try{const v=document.querySelector("#title .ver");if(v)v.textContent="VERSION "+VER}catch(e){}

/* ===== 2.0 全屏拆包场景：整个屏幕切进拆包，聚光 + 旋转光束 + 飘浮光点，卡包颜色定场景色调 ===== */
/* 2.0.1：手机上太卡，全屏拆包场景先关掉（SCENE=false），拆包回到店里进行 */
const SCENE=false;
(function(){const pl=document.getElementById("play"),st=document.getElementById("stage");if(!SCENE||!pl||!st)return;st.appendChild(pl);
 const deco=()=>{if(!pl.querySelector(".scSp")){pl.insertAdjacentHTML("afterbegin",'<i class="scSp"></i><i class="scRay"></i><div class="scAn"><img src="art/an.webp" alt=""><b></b></div>')}};
 const tint=()=>{const bp=pl.querySelector(".bp");let c=bp?getComputedStyle(bp).getPropertyValue("--b").trim():"";if(!c)return;pl.style.setProperty("--sc",c)};
 const say=(t)=>{const b=pl.querySelector(".scAn b");if(!b)return;b.textContent=t||"";b.parentNode.classList.toggle("on",!!t)};
 const T=UI.tear,R=UI.reveal,Su=UI.summary,cam=UI.cam;
 UI.tear=function(){pl.style.removeProperty("--sc");const r=T.apply(this,arguments);pl.classList.add("scene","enter");setTimeout(()=>pl.classList.remove("enter"),700);tint();deco();say("撕开看看！");return r};
 UI.reveal=function(){const r=R.apply(this,arguments);pl.classList.add("scene");deco();say("");return r};
 UI.summary=function(){const r=Su.apply(this,arguments);if(pl.classList.contains("on")){pl.classList.add("scene");deco();say("这包不错嘛")}return r};
 UI.cam=function(m,t){if(pl.classList.contains("scene"))say(t);return cam.apply(this,arguments)};
})();

/* ===== 2.0 音乐跟着场景走：拆包 / 交易所 / 擂台大厅 / 对战 / 擂主战 / 店里（多首轮换） ===== */
(function(){let last="";setInterval(()=>{if(!AU.bgOn)return;const pl=document.getElementById("play"),du=document.getElementById("duel"),sh=document.getElementById("sheet");let m="shop";
 if(pl&&pl.classList.contains("on"))m="pack";
 else if(du){if(du.classList.contains("lb"))m="lobby";else if(DU.B)m=DU.run&&DU.run.fl%5===0?"boss":"duel";else m=last||"lobby"}
 else if(sh&&sh.classList.contains("on")&&UI.cur==="ex")m="market";
 if(m!==last){last=m;AU.bgmMode(m)}},400)})();

/* 2.1.1 装修页：底部加一个明显的「完成装修」返回键（原来右上角的「完成」会被热点挡住） */
(function(){const DP=UI.dpanel;UI.dpanel=function(){const r=DP.apply(this,arguments);const P=document.getElementById("panel");
 if(P&&document.getElementById("stage").classList.contains("dmode")&&!P.querySelector("#dBack")){P.insertAdjacentHTML("beforeend",'<button id="dBack" class="dBack"><b>←</b>完成装修，回到店里</button>');P.querySelector("#dBack").onclick=()=>{SFX.ui();UI.deco(false)}}return r}})();

/* 2.1.2 卡图预加载：卡牌框先出、图片晚一秒才出，是因为图片按需下载。
   撕包时先把这包的卡图下载并解码好；进游戏后空闲时分批把其余卡图也下好 */
(function(){const got={},keep=[];
 const load=img=>{if(!img||got[img])return Promise.resolve();got[img]=1;const im=new Image();im.decoding="async";im.src="art/"+img+".webp";keep.push(im);return(im.decode?im.decode():Promise.resolve()).catch(()=>{})};
 window.artPre=ids=>Promise.all((ids||[]).map(id=>CARDS[id]&&load(CARDS[id].img)));
 const T=UI.tear;UI.tear=function(){try{L.open&&artPre(L.open.cards.map(c=>c.id))}catch(e){}return T.apply(this,arguments)};
 let started=0;const idle=f=>(window.requestIdleCallback?requestIdleCallback(f,{timeout:1500}):setTimeout(f,300));
 window.artWarm=()=>{if(started)return;started=1;
  const first=[...new Set([...(S.inv||[]).map(c=>c.id),...Object.keys(S.dex||{})])],rest=Object.keys(CARDS).filter(id=>!first.includes(id));
  const q=[...first,...rest].map(id=>CARDS[id]&&CARDS[id].img).filter(Boolean);let i=0;
  const step=()=>{if(i>=q.length)return;Promise.all(q.slice(i,i+6).map(load)).then(()=>{i+=6;idle(step)})};setTimeout(step,2500)};
 document.addEventListener("click",function f(){window.artWarm();document.removeEventListener("click",f)},true);
})();

/* ===================== 2.2 新手课堂（练习室）+ 教程手册 =====================
   5 节课，每节一局固定卡组的对战：开打前一张讲解卡，打的时候在关键按钮上提示；第一次过关有奖励 */
const LESSONS=[
 {n:"攻击和能量",d:"每回合给一张卡贴 1 个能量，能量够了就出招；用完招式回合结束。",prize:{coins:30},
  pages:["每回合可以给<b>自己的一张卡</b>贴 1 个能量（场上、备战区都行）。","招式左边的小圆点就是要贴几个能量。够了就能出招，<b>出完招回合就结束</b>。","把对手的卡打倒拿 1 分，<b>先拿 3 分的人赢</b>。"]},
 {n:"属性克制",d:"火→冰→草→雷→水→火，前一个克后一个；光和暗互相克；奶谁也不怕。",prize:{card:"UR",ty:"fire"},
  pages:["卡面右上角是属性。<b>五角循环：火克冰、冰克草、草克雷、雷克水、水克火</b>。","<b>光和暗互相克</b>。奶属性谁也不克、也没有弱点，但血多一点。","打中弱点<b>伤害 ×2</b>；对手有抗性就减 30。招式按钮上会写「弱点！」。"]},
 {n:"撤退和换人",d:"被克制了别硬打：撤退把备战区克制对手的卡换上来。",prize:{coins:40},
  pages:["每回合可以<b>撤退一次</b>，不占回合：丢掉撤退费那么多能量，换备战区的卡上场。","撤退费看职业：<b>刺客 0、战士和辅助 1、坦克 2</b>。剩下的能量会留着。","能量可以提前贴给备战区的卡，换上来就能直接出招。"]},
 {n:"职业和备战区",d:"坦克、战士、刺客、辅助：备战区里的卡也在帮忙。",prize:{coins:50},
  pages:["卡面左上角是职业。<b>坦克</b>血厚、上场有护盾；<b>战士</b>伤害稳；<b>刺客</b>血薄但能打对手备战区；<b>辅助</b>能回血、充能。","坐在<b>备战区</b>时也有用：战士让场上队友伤害 +10，坦克让队友受伤 -10，辅助每回合给队友回 10，刺客在对手撤退时追打 10。","你这边生效的加成会显示在血条下面的彩色小标签里。"]},
 {n:"羁绊和召唤师",d:"同家族的卡带在一起有加成；召唤师每局能放一次大招。",prize:{card:"SR"},
  pages:["同家族（奶蛙、奶鸡、奶猫……）带 <b>2 张：血 +10</b>；带 <b>3 张：伤害再 +10</b>。组卡时左边会写。","每套卡组带一位<b>召唤师</b>。<b>主播安迪</b>：每回合场上的卡回 10，大招全队回 30。<b>店员小咪</b>（请了店员后解锁）：每回合能贴 2 次能量。","<b>召唤师大招每局只能用一次</b>，按钮在「撤退」下面，挑血少的时候放。"]}];
const lessonS=()=>S.lessons||(S.lessons={});
/* 每节课的固定卡组（从卡池里按条件挑，结果固定） */
function lessonTeams(k){const ids=CARD_IDS.slice().sort(),I=id=>cardInfo(id),r=id=>CARDS[id].r;
 const find=(f,n,ex=[])=>ids.filter(id=>!ex.includes(id)&&f(id,I(id))).slice(0,n);
 let me=[],op=[];
 if(k===1){me=find((id,i)=>r(id)==="UR"&&i.role!=="sup",5);op=find((id,i)=>r(id)==="R",5,me)}
 if(k===2){me=[...find((id,i)=>i.ty==="fire"&&r(id)==="UR",1),...find((id,i)=>i.ty==="fire"&&r(id)==="R",4)];op=[...find((id,i)=>i.ty==="ice"&&r(id)==="UR",1),...find((id,i)=>i.ty==="ice"&&r(id)==="R",4)]}
 if(k===3){me=[...find((id,i)=>i.ty==="water"&&r(id)==="UR"&&i.role==="asn",1),...find((id,i)=>i.ty==="grass"&&r(id)==="UR",1),...find((id,i)=>r(id)==="R"&&i.ty!=="water",3)];op=[...find((id,i)=>i.ty==="thunder"&&r(id)==="UR",1),...find((id,i)=>r(id)==="R",4,me)]}
 if(k===4){me=["tank","asn","war","sup","war"].map((ro,j)=>find((id,i)=>i.role===ro&&r(id)==="UR",j+1).pop());op=find((id,i)=>r(id)==="UR",5,me)}
 if(k===5){const fam="frog";me=[...find((id,i)=>CARDS[id].fam===fam&&r(id)==="UR",3),...find((id,i)=>CARDS[id].fam!==fam&&r(id)==="UR",2)];op=find((id,i)=>r(id)==="UR",5,me)}
 return{me:me.filter(Boolean),op:op.filter(Boolean)}}
/* 开课：讲解卡 → 直接开打（不用选卡） */
DU.lesson=function(k){const L_=LESSONS[k-1],T=lessonTeams(k);if(T.me.length<5||T.op.length<5)return toast("这节课的卡还没准备好");
 UI.handbook(k-1,()=>{const old=document.getElementById("duel");if(old)old.remove();DU.B=null;DU.run=null;DU.team=null;
  DU.ctx={practice:{rk:1,n:"第 "+k+" 课",borrow:1,lesson:k},opTeam:T.op};const c=pick(CUST.filter(x=>!x.troll));DU.cu={def:{n:"老师·"+c.n,img:c.img},o:{pay:0}};
  DU.el=null;DU.start(T.me.map(id=>({id,sh:0,u:"b_"+id})),DU.cu)},"开始上课")};
/* 打的时候的提示 */
DU.lessonTip=function(){const B=DU.B;if(!B||B.over||B.turn!=="me"||B.tipped)return;const k=B.lesson,f=DU.act(B.me),t=DU.act(B.op);
 const say=(sel,html)=>{B.tipped=1;UI.coach(sel,html,{at:"above",pad:4,force:1})};
 if(k===2&&!B.noAtk&&f.en>=1&&t.I.weak===f.I.ty)return say(".dMe .dBub.R","对手是<b>冰属性</b>，弱点是<b>火</b>。<br>招式上写着「弱点！」，打它伤害 ×2");
 if(k===3&&t.I.weak!==f.I.ty&&f.I.weak===t.I.ty)return say("#dRet","你场上的卡怕对手的属性。<br>点<b>「撤退」</b>，换上备战区里克制它的卡");
 if(k===4)return say(".dBuff.me","这些彩色标签是<b>备战区的队友</b>在帮忙。<br>刺客的第一招还能<b>改打对手的备战区</b>");
 if(k===5&&B.n>=3)return say("#dUlt","血少的时候点<b>召唤师大招</b>：主播安迪让全队回复 30。<br>每局只能放一次")};
/* 练习结束：课程过关发奖 */
{const _pe=DU.pracEnd;DU.pracEnd=function(win){const B=DU.B,k=B&&B.lesson;const r=_pe.apply(this,arguments);
 if(k&&win){const LS=lessonS();if(!LS[k]){LS[k]=1;const P=LESSONS[k-1].prize;let msg="";
  if(P.coins){S.coins+=P.coins;msg=`奶蛙币 +${P.coins}`}
  if(P.card){const pool=CARD_IDS.filter(id=>CARDS[id].r===P.card&&(!P.ty||cardInfo(id).ty===P.ty));const id=pick(pool);S.inv.push({id,u:Date.now()+Math.random(),sh:0});S.album[id]=(S.album[id]||0)+1;msg=`获得 ${P.card} 卡「${CARDS[id].n}」`}
  save();UI.top();setTimeout(()=>toast(`第 ${k} 课过关！${msg}`),400)}}return r}}
/* 练习室页面最上面加「新手课堂」 */
{const _pr=DU.practice;DU.practice=function(){const r=_pr.apply(this,arguments);const box=document.querySelector("#duel .lbBoard");if(box&&!box.querySelector(".lsW")){const LS=lessonS();const nx=LESSONS.findIndex((x,i)=>!LS[i+1]);
  box.querySelector(".lbSub").insertAdjacentHTML("afterend",`<div class="lsW"><small>新手课堂 · 过关有奖励</small><div class="lsRow">${LESSONS.map((x,i)=>`<button class="ls${LS[i+1]?" done":""}${i===nx?" nx":""}" data-ls="${i+1}"><em>${i+1}</em><b>${x.n}</b></button>`).join("")}</div></div>`);
  $$("#duel [data-ls]").forEach(b=>b.onclick=()=>{SFX.ui();DU.lesson(+b.dataset.ls)})}
 const m=document.querySelector("#duel .prMat small");if(m)m.textContent=m.textContent.replace("4 张",TEAM+" 张");return r}}

/* ---------- 教程手册：随时翻看所有教学 ---------- */
const HANDBOOK=[
 {n:"开店和订单",pages:["客人会走到柜台说想要什么卡，看订单上的要求。","从货架进货拆包，拆出来的卡放进库存，再从库存「发货」给客人。","客人有耐心条，等太久会走掉。卖出去赚奶蛙币、涨粉丝。"]},
 {n:"拆卡包",pages:["按住卡包上的虚线，往右划开。","一张一张翻；有「好东西」的时候，按住卡牌往上慢慢搓开。","闪卡、彩虹卡、黑白卡都是稀有变种，价格更高。"]},
 ...LESSONS.map(x=>({n:"对战 · "+x.n,pages:x.pages})),
 {n:"奶蛙擂台",pages:["一层一层往上打，每 5 层是擂主；每层有不同的场地效果。","输一局这一轮结束，也可以见好就收，分数进排行榜。","每日挑战：所有人同一组对手，一天一次。"]},
 {n:"交易所和行情",pages:["每天有几张卡涨价、几张跌价，低买高卖赚差价。","收藏家求购：按挂单把卡卖给收藏家，价格更好。","预约收购：先付定金锁定价格，过几天拿卡。"]}];
UI.handbook=function(start,done,okTxt){const m=document.createElement("div");m.className="hbW";stage.appendChild(m);let ti=start==null?-1:start,pg=0;
 const topics=start==null?HANDBOOK:null;
 const draw=()=>{if(ti<0){m.innerHTML=`<div class="hbBox"><div class="hbH"><small>随 时 翻 看</small><b>教程手册</b></div><div class="hbList">${HANDBOOK.map((x,i)=>`<button data-t="${i}"><em>${i+1}</em>${x.n}</button>`).join("")}</div><button class="btn paper" id="hbX">合上手册</button></div>`;
   $$(".hbW [data-t]").forEach(b=>b.onclick=()=>{SFX.ui();ti=+b.dataset.t;pg=0;draw()});$("#hbX").onclick=()=>{SFX.ui();m.remove()};return}
  const T=topics?HANDBOOK[ti]:{n:"第 "+(ti+1)+" 课 · "+LESSONS[ti].n,pages:LESSONS[ti].pages},last=pg>=T.pages.length-1;
  m.innerHTML=`<div class="hbBox"><div class="hbH"><small>${topics?"教 程 手 册":"新 手 课 堂"}</small><b>${T.n}</b></div><div class="hbPage"><p>${T.pages[pg]}</p></div><div class="hbDots">${T.pages.map((_,i)=>`<i class="${i===pg?"on":""}"></i>`).join("")}</div>
   <div class="hbBtns">${pg>0?'<button class="btn paper" id="hbP">上一页</button>':topics?'<button class="btn paper" id="hbB">← 目录</button>':""}<button class="btn red" id="hbN">${last?(okTxt||"知道了"):"下一页"}</button></div></div>`;
  const p=$("#hbP");if(p)p.onclick=()=>{SFX.ui();pg--;draw()};const bk=$("#hbB");if(bk)bk.onclick=()=>{SFX.ui();ti=-1;draw()};
  $("#hbN").onclick=()=>{SFX.ui();if(!last){pg++;return draw()}if(topics){ti=-1;return draw()}m.remove();done&&done()}};draw()};
/* 设置里加「教程手册」 */
{const _sh=UI.sheet;UI.sheet=function(k){const r=_sh.apply(this,arguments);if(k==="set"){const t=document.getElementById("setTut");if(t&&!document.getElementById("setHb")){t.insertAdjacentHTML("afterend",'<button class="btn paper" id="setHb" style="margin-left:10px">翻教程手册</button>');document.getElementById("setHb").onclick=()=>{SFX.ui();UI.handbook()}}}return r}}

/* ===================== 2.3 经营节奏：营业时间、客人耐心、口碑 =====================
   - 一天 9:00 开门、21:00 打烊；有客人在等的时候钟才走（每秒 3 分钟），拆包、对战时停
   - 每位客人有耐心条（实打实的秒数，越往后越急）；等不及就走，口碑 -8、掉粉
   - 口碑 0~100：成交 +3（给得比要的好 +4），赶走 -3，让客人等跑 -8，刁难客人不赔 -10
     口碑高：多来一位客人、打赏多；口碑低（<30）：少来两位，下播时掉粉
   - 刁难客人：点名要一张你多半没有的卡，拿不出来要你赔钱
   - 包场客人拆出 SR 以上：可以花钱买下来，或者约一局对战赌这张 */
const OPEN_H=9,CLOSE_H=21;
const xModal=o=>UI.modal(`<h3 class="xmT">${o.title}</h3>${o.html}`,o.btns,o.cls||"");
const repS=()=>{if(S.rep==null)S.rep=60;return S.rep};
const repName=r=>r>=85?"爆火":r>=65?"很好":r>=45?"一般":r>=30?"变差":"很差";
function repAdd(n,why){const r=repS();S.rep=Math.max(0,Math.min(100,r+n));if(n&&why)setTimeout(()=>toast(`口碑 ${n>0?"+":""}${n}　${why}`),n>0?600:200);UI.repShow&&UI.repShow()}
const clockTxt=m=>{const h=Math.floor(m/60),mm=Math.floor(m%60);return`${h<12?"上午":h<18?"下午":"晚上"}${h>12?h-12:h}:${String(mm).padStart(2,"0")}`};
const custPat=cu=>Math.max(24,Math.round((46-Math.min(14,S.day*.9))*(cu.def.pat>=3?1.15:1)*(S.up.clerk?1.12:1)*(cu.o.type==="duel"||cu.o.type==="party"?1.3:1)));
/* 开播：钟拨到 9 点，今天能来的客人数跟口碑走 */
{const _ss=startStream;startStream=function(){const r=_ss.apply(this,arguments);if(L){repS();L.clock=OPEN_H*60;L.max=8+S.up.sign+(S.rep>=80?1:0)-(S.rep<30?2:0);UI.panel&&UI.panel()}UI.repShow&&UI.repShow();return r}}
/* 新客人：出价打八折、按口碑浮动；部分客人变成刁难客人；装上耐心计时 */
{const _nc=newCustomer;newCustomer=function(){const cu=_nc.apply(this,arguments);const O=cu.o,rm=.85+repS()/100*.3;
 if(O.type==="rar"||O.type==="card"){const rr=O.type==="rar"?O.want:CARDS[O.id].r;O.pay=Math.max(2,Math.round(O.pay*.8*rm*(MK_X[rr]||1)))}/* UR、SR 的单子跟着卡价涨到 250%；整体打八折 */
 if(O.type==="party"){O.fee=Math.round(O.fee*.8*rm);O.pay=PACKS.find(p=>p.k===O.pack).price*O.n+O.fee}
 if(S.tut>=2&&S.day>=3&&(O.type==="rar"||O.type==="card")&&Math.random()<.14&&!cu.def.gm){const own=new Set(S.inv.map(c=>c.id));const pool=CARD_IDS.filter(id=>(CARDS[id].r==="UR"||CARDS[id].r==="SR")&&!own.has(id)&&openSets().includes(CARDS[id].set));
  if(pool.length){const id=pick(pool);cu.o={type:"card",id,pay:Math.round(RAR[CARDS[id].r].v*rnd(2.2,2.8)*rm)+5,demand:1,comp:Math.round(RAR[CARDS[id].r].v*1.6)+8};cu.say=pick([`我就要「${CARDS[id].n}」！拿不出来的话，你得赔我！`,`听说你这儿什么卡都有？那给我来张「${CARDS[id].n}」，没有就赔钱`,`「${CARDS[id].n}」，现在、马上。拿不出来别怪我不客气`])}}
 cu.tmax=cu.time=custPat(cu);return cu}}
/* 钟和耐心：每 250ms 走一次 */
const shopPaused=()=>!L||!!L.open||!!document.getElementById("duel")||!!document.querySelector(".xm,.hbW,#sheet.on")||document.hidden||!document.getElementById("title")||!document.getElementById("title").classList.contains("hide");
setInterval(()=>{if(!L||L.clock==null)return;const c=document.getElementById("clock");const cu=L.cust;
 if(!shopPaused()&&cu&&!cu.leaving){L.clock=Math.min(CLOSE_H*60,L.clock+.75);if(cu.time!=null){cu.time-=.25;if(cu.time<=0){cu.time=0;custTimeout(cu)}}}
 if(c)c.textContent=clockTxt(L.clock);const bar=document.querySelector("#panel .tTime b");if(bar&&cu&&cu.tmax){const p=cu.time/cu.tmax;bar.style.width=(p*100)+"%";bar.parentNode.classList.toggle("hurry",p<.3)}
 const room=document.getElementById("room");if(room){const h=L.clock/60;room.dataset.tod=h<11?"am":h<16?"noon":h<19?"pm":"night"}},250);
/* 打烊：到 21 点，送走最后一位客人就下播 */
{const _nx=nextCustomer;nextCustomer=function(){if(L&&L.clock!=null&&L.clock>=CLOSE_H*60-20&&!L.cust){toast("21:00 打烊啦，今天辛苦了");L.max=L.n;return endStream()}return _nx.apply(this,arguments)}}
function custTimeout(cu){if(!L||L.cust!==cu||cu.leaving||cu.toDone)return;cu.toDone=1;
 if(cu.o.demand)return demandComp(cu,"等太久了");
 say(cu,pick(["太慢了吧……我去别家了","等不及了，下次再说","老板你是不是睡着了？走了走了"]));addFans(-2);repAdd(-8,"客人等太久走了");SFX.boo();dmBurst("miss",3);setTimeout(()=>leave(cu),1100)}
/* 刁难客人：拿不出来 → 赔钱 or 不赔 */
function demandComp(cu,why){const c=cu.o.comp;say(cu,`${why}？那就赔我 ${c} 奶蛙币！`);
 xModal({cls:"demand",title:`${cu.def.n} 要你赔钱`,html:`<p>点名要的「${CARDS[cu.o.id].n}」你拿不出来。<br>他要你赔 <b>${c}</b> 奶蛙币。</p><p class="sm">不赔的话：口碑 -10、掉 5 个粉</p>`,
  btns:[{t:`赔 ${c} 币`,cls:"red",fn:()=>{if(S.coins<c){toast("奶蛙币不够……只能不赔了");return noPay()}S.coins-=c;UI.top();repAdd(1,"花钱买个安心");say(cu,"算你识相，下次备着点货");save();setTimeout(()=>leave(cu),900)}},{t:"不赔",cls:"paper",fn:()=>noPay()}]});
 const noPay=()=>{addFans(-5);repAdd(-10,"客人在直播间骂你");say(cu,"什么黑店！我要去网上说你！");SFX.boo();dmBurst("miss",5);save();setTimeout(()=>leave(cu),1100)}}
/* 口碑变化：成交、赶走 */
{const _dv=deliver;deliver=function(cu,c){const need=cu.o.type==="rar"?RAR[cu.o.want].rank:RAR[CARDS[cu.o.id].r].rank;const r=_dv.apply(this,arguments);repAdd(tierRank(c)>need?4:3);return r}}
{const _dm=dismiss;dismiss=function(){const cu=L&&L.cust;if(cu&&cu.o.demand&&!cu.leaving&&!L.open){cu.toDone=1;return demandComp(cu,"想赶我走")}const before=cu&&cu.leaving;const r=_dm.apply(this,arguments);if(cu&&!before&&cu.leaving!==undefined)repAdd(-3,"赶走了客人");return r}}
/* 拆包没中、客人耐心用完走掉，也扣口碑 */
{const _fp=finishPack;finishPack=function(){const cu=L&&L.cust,party=L&&L.open&&L.open.party,grab=party&&L.open.cards.filter(c=>RAR[tierOf(c)].rank>=3).sort((a,b)=>RAR[tierOf(b)].v-RAR[tierOf(a)].v)[0];
 const r=_fp.apply(this,arguments);if(cu&&!party&&cu.leaving&&!cu.happy)repAdd(-4,"客人没等到想要的卡");if(grab&&cu)setTimeout(()=>grabBack(cu,grab),900);return r}}
/* 包场客人拆出好卡：买下来，或者赌一局 */
function grabBack(cu,c){if(!c||c.grabbed)return;c.grabbed=1;const t=tierOf(c),price=Math.round(RAR[t].v*1.3);
 xModal({cls:"grab",title:"抢回来？",html:`<div class="grC">${cardOf(c)}</div><p>${cu.def.n} 拆出了 <b>${RAR[t].n}</b>「${CARDS[c.id].n}」！</p><p class="sm">花钱买下来，或者约一局对战：赢了这张归你，输了不亏</p>`,
  btns:[{t:`花 ${price} 币买下`,cls:"red",fn:()=>{if(S.coins<price)return toast("奶蛙币不够");S.coins-=price;addInv(c);addAlbum(c);UI.top();save();toast(`「${CARDS[c.id].n}」收进库存了`);say(cu,"行吧，看在老板的面子上")}},
   {t:"约一局赌这张",fn:()=>{if(new Set(S.inv.map(x=>x.id)).size<TEAM)return toast(`库存里要有 ${TEAM} 种卡才能对战`);DU.stake=c;DU.pick({def:cu.def,o:{pay:0},say:`想要我的「${CARDS[c.id].n}」？赢了我就给你！`})}},{t:"算了",cls:"paper"}]})}
{const _fi=DU.finish;DU.finish=function(win){const st=DU.stake;DU.stake=null;const r=_fi.apply(this,arguments);if(st&&win){addInv(st);addAlbum(st);save();setTimeout(()=>toast(`赢了！「${CARDS[st.id].n}」归你了`),600)}else if(st)setTimeout(()=>toast("输了……那张卡被顾客带走了"),600);return r}}
/* 下播：口碑低就掉粉；战报里加一行口碑 */
{const _es=endStream;endStream=function(){if(L&&repS()<30){const n=Math.max(2,Math.round(S.fans*.03));S.fans=Math.max(0,S.fans-n);L.fans-=n;L.repLoss=n}return _es.apply(this,arguments)}}
{const _rp=UI.report;UI.report=function(){const r=_rp.apply(this,arguments);try{const tb=document.querySelector("#sheet .res .rows");if(tb&&!tb.querySelector(".repRow")){tb.insertAdjacentHTML("beforeend",`<div class="row repRow"><span>店铺口碑${L&&L.repLoss?`（太差，掉了 ${L.repLoss} 粉）`:""}</span><b class="${S.rep<30?"r":S.rep>=65?"g":""}">${S.rep} · ${repName(S.rep)}</b></div>`);setTimeout(()=>{const x=tb.querySelector(".repRow");x&&x.classList.add("on")},300+tb.querySelectorAll(".row").length*260)}}catch(e){}return r}}
/* 口碑小牌子：挂在顶栏名字下面 */
UI.repShow=function(){const v=document.getElementById("view");if(!v)return;let el=document.getElementById("repB");if(!el){el=document.createElement("span");el.id="repB";v.parentNode.appendChild(el)}const r=repS();el.className="rep r"+(r>=65?"hi":r>=30?"md":"lo");el.textContent=`口碑${repName(r)}`};
/* 订单上加耐心条 */
{const _pn=UI.panel;UI.panel=function(){const r=_pn.apply(this,arguments);const tk=document.querySelector("#panel .ticket:not(.empty)");if(tk&&L&&L.cust&&L.cust.tmax&&!tk.querySelector(".tTime")){tk.insertAdjacentHTML("beforeend",'<i class="tTime"><b></b></i>');if(L.cust.o.demand)tk.classList.add("demand")}return r}}

/* ===================== 2.3 踢馆主线 =====================
   四家馆，一家一个属性、一个场地、一位馆主召唤师。按顺序踢；踢下来拿徽章、解锁馆主当召唤师，
   还能接手经营那家店：每天开播有分店营业额，店里还能换成那家馆的风格（烈焰馆是红色） */
const GYMS=[
 {k:"fire",n:"烈焰馆",ty:"fire",field:"fire",sum:"blaze",c:"#D9452B",bg:"#3A1410",d:"满场火属性，越打越热",rk:2.0,pay:60,inc:40},
 {k:"water",n:"潮汐馆",ty:"water",field:"rain",sum:"tide",c:"#3B8AD8",bg:"#0F2238",d:"水属性血厚，拖得越久越难打",rk:2.4,pay:90,inc:60},
 {k:"thunder",n:"雷鸣馆",ty:"thunder",field:"storm",sum:"volt",c:"#E8B400",bg:"#2E2608",d:"雷属性出手快，还会让你麻痹",rk:2.8,pay:130,inc:80},
 {k:"grass",n:"森语馆",ty:"grass",field:"meadow",sum:"leaf",c:"#4EA83A",bg:"#10260F",d:"草属性会回血，打不死就被耗死",rk:3.2,pay:180,inc:100}];
const gymS=()=>S.gyms||(S.gyms={});
function gymTeam(G){const rk=G.rk,ids=CARD_IDS.filter(id=>cardInfo(id).ty===G.ty).sort();const want=rk<2.3?["SR","UR","UR","UR","R"]:rk<2.7?["SR","SR","UR","UR","UR"]:rk<3?["SSR","SR","SR","UR","UR"]:["SSR","SSR","SR","SR","UR"];
 const used=new Set();return want.map(r=>{const p=ids.filter(id=>CARDS[id].r===r&&!used.has(id));const id=p.length?p[Math.floor(seedN(G.k.length*97+used.size*13)()*p.length)]:pick(byRar(r,"zhua"));used.add(id);return id})}
const gymOpen=i=>i===0?(arenaS().runs>=1&&!!lessonS()[1]):!!gymS()[GYMS[i-1].k];
DU.gyms=function(){const old=document.getElementById("duel");if(old)old.remove();DU.B=null;DU.run=null;DU.team=null;const d=document.createElement("div");d.id="duel";d.className="lb gy";stage.appendChild(d);DU.el=d;AU.bgmMode&&AU.bgmMode("lobby");
 const draw=()=>{const G_=gymS();d.innerHTML=`<div class="lbTabs"><button id="gyX">← 擂台大厅</button></div><div class="gyH"><small>主 线 · 踢 馆</small><b>四家卡牌馆</b><p>踢下一家馆，拿徽章、收馆主当召唤师，还能接手经营那家店</p></div>
  <div class="gyList">${GYMS.map((G,i)=>{const won=G_[G.k],open=gymOpen(i),L_=CARDS[gymLeaderCard(G.ty)];return`<div class="gyC${won?" won":""}${open?"":" lock"}" style="--gc:${G.c};--gb:${G.bg}">
   <img class="ld" src="art/${L_.img}.webp" alt=""><div class="gyT"><small>第 ${i+1} 馆 · ${TYPES[G.ty].n}属性</small><b>${G.n}</b><p>${G.d}</p><em>馆主召唤师：${SUMMONERS[G.sum].pas}</em></div>
   ${won?`<div class="gyBadge">徽章</div><div class="gyBr"><span>分店每天 +${G.inc} 币</span><button data-th="${G.k}" class="${S.theme===G.k?"on":""}">${S.theme===G.k?"店里正用这个风格":`店里换成${G.n}风格`}</button></div>`:open?`<button class="btn red gyGo" data-g="${i}">挑战馆主 · 赢了 +${G.pay} 币</button>`:`<div class="gyLk">${i===0?"先在擂台打一局、上完新手课堂第 1 课":"先踢下"+GYMS[i-1].n}</div>`}</div>`}).join("")}</div>`;
  $("#gyX").onclick=()=>{SFX.ui();DU.lobby()};
  $$("#duel [data-g]").forEach(b=>b.onclick=()=>{SFX.ui();const G=GYMS[+b.dataset.g],L_=CARDS[gymLeaderCard(G.ty)];
   DU.ctx={gym:G.k,foeSum:G.sum,field:FIELDS.find(f=>f.k===G.field),opTeam:gymTeam(G)};DU.cu={def:{n:G.n+"馆主·"+L_.n,img:L_.img},o:{pay:G.pay},say:`想踢${G.n}？先过我这关！`};DU.pick(DU.cu,0,0)});
  $$("#duel [data-th]").forEach(b=>b.onclick=()=>{SFX.ui();S.theme=S.theme===b.dataset.th?"":b.dataset.th;save();shopTheme();draw()})};draw()};
/* DU.pick 不是擂台/练习时会清空 DU.ctx：踢馆的上下文先存起来，开打时还原 */
{const _pk=DU.pick;DU.pick=function(cu,arena,prac){const keep=DU.ctx&&DU.ctx.gym?DU.ctx:null;const r=_pk.apply(this,arguments);if(keep)DU.ctx=keep;return r}}
{const _fi2=DU.finish;DU.finish=function(win){const g=DU.ctx&&DU.ctx.gym;const r=_fi2.apply(this,arguments);if(g&&win&&!gymS()[g]){gymS()[g]=1;S.branches=S.branches||{};S.branches[g]=1;save();const G=GYMS.find(x=>x.k===g);
  setTimeout(()=>xModal({cls:"gymWin",title:`踢下${G.n}！`,html:`<div class="gyBadge big" style="--gc:${G.c}">${TYPES[G.ty].n}</div><p>拿到了 <b>${G.n}徽章</b>。<br>馆主成了你的召唤师：<b>${SUMMONERS[G.sum].pas}</b></p><p>${G.n}现在归你经营：每天开播有 <b>${G.inc}</b> 奶蛙币分店营业额，店里还能换成${G.n}的风格。</p>`,btns:[{t:"太好了"}]}),900)}
 if(g)DU.ctx=null;return r}}
/* 分店营业额、店铺风格 */
function shopTheme(){const r=document.getElementById("room");if(!r)return;GYMS.forEach(G=>r.classList.remove("th-"+G.k));if(S.theme)r.classList.add("th-"+S.theme)}
{const _ss2=startStream;startStream=function(){const r=_ss2.apply(this,arguments);shopTheme();const B=S.branches||{};const inc=GYMS.filter(G=>B[G.k]).reduce((a,G)=>a+G.inc,0);if(inc){S.coins+=inc;save();UI.top();setTimeout(()=>toast(`分店营业额 +${inc} 奶蛙币`),2600)}return r}}

/* ===================== 2.3 卡牌酒馆：每天 6 位酒客，赢了拿卡牌分，卡牌分换卡 ===================== */
const tavS=()=>{const td=today();if(!S.tav||S.tav.date!==td)S.tav={date:td,beat:{},cp:(S.tav&&S.tav.cp)||0};return S.tav};
function tavPatrons(){const sd=daySeed();return withSeed(sd+77,()=>[1,1,2,3,4,5].map((st,i)=>{const c=pick(CUST);return{i,st,n:["醉醺醺的","刚下班的","不服气的","老练的","传说中的","酒馆之王"][i]+c.n.replace(/^.*的/,""),img:c.img,rk:.9+st*.55,cp:st*10+(st>=5?20:0)}}))}
const TAV_SHOP=[{n:"免费补充包券",cost:30,fn:()=>{S.tickets=(S.tickets||0)+1;return"拿到 1 张免费补充包券"}},{n:"随机 UR 卡",cost:80,r:"UR"},{n:"随机 SR 卡",cost:200,r:"SR"},{n:"随机 SSR 卡",cost:600,r:"SSR"}];
DU.tavern=function(){const old=document.getElementById("duel");if(old)old.remove();DU.B=null;DU.run=null;DU.team=null;const d=document.createElement("div");d.id="duel";d.className="lb tv";stage.appendChild(d);DU.el=d;AU.bgmMode&&AU.bgmMode("jazz");
 const draw=()=>{const T=tavS(),P=tavPatrons();d.innerHTML=`<div class="lbTabs"><button id="tvX">← 擂台大厅</button></div><div class="tvH"><small>今 晚 营 业</small><b>卡牌酒馆</b><p>每天 6 位酒客，打赢拿<b>卡牌分</b>，在吧台换卡</p><div class="tvCp">卡牌分 <b>${T.cp}</b></div></div>
  <div class="tvList">${P.map(p=>`<button class="tvP${T.beat[p.i]?" done":""}" data-p="${p.i}"><img src="art/${p.img}.webp"><span><b>${p.n}</b><i>${"★".repeat(p.st)}<s>${"★".repeat(5-p.st)}</s></i></span><em>${T.beat[p.i]?"今天赢过了":"+"+p.cp+" 分"}</em></button>`).join("")}</div>
  <div class="tvBar"><small>吧 台 兑 换</small><div>${TAV_SHOP.map((x,k)=>`<button data-x="${k}" ${T.cp>=x.cost?"":"disabled"}><b>${x.n}</b><span>${x.cost} 分</span></button>`).join("")}</div></div>`;
  $("#tvX").onclick=()=>{SFX.ui();DU.lobby()};
  $$("#duel [data-p]").forEach(b=>b.onclick=()=>{const p=P[+b.dataset.p];if(T.beat[p.i])return toast("今天已经赢过他了，明天再来");SFX.ui();DU.ctx={tavern:p.i,practice:{rk:p.rk,n:"酒馆",borrow:0}};DU.cu={def:{n:p.n,img:p.img},o:{pay:0},say:pick(["喝完这杯，来一局！","听说你卡打得不错？","输了请我喝一杯"])};DU.pick(DU.cu,0,1)});
  $$("#duel [data-x]").forEach(b=>b.onclick=()=>{const x=TAV_SHOP[+b.dataset.x];if(T.cp<x.cost)return;SFX.coin();T.cp-=x.cost;let msg;if(x.fn)msg=x.fn();else{const id=pick(CARD_IDS.filter(i=>CARDS[i].r===x.r&&openSets().includes(CARDS[i].set)));S.inv.push({id,u:Date.now()+Math.random(),sh:0});S.album[id]=S.album[id]||{n:0,sh:0};S.album[id].n++;msg=`换到 ${x.r}「${CARDS[id].n}」`}save();UI.top();toast(msg);draw()})};draw()};
/* 酒馆的对局走练习室那套（不掉卡）；赢了记卡牌分，打完回酒馆 */
{const _pe2=DU.pracEnd;DU.pracEnd=function(win){const tv=DU.ctx&&DU.ctx.tavern;const r=_pe2.apply(this,arguments);if(tv!=null){const T=tavS(),p=tavPatrons()[tv];if(win&&!T.beat[tv]){T.beat[tv]=1;T.cp+=p.cp;save();setTimeout(()=>toast(`赢了！卡牌分 +${p.cp}`),500)}
  const back=document.querySelector("#duel .dEnd button, #duel .dEnd .btn");DU.tavBack=1}return r}}
{const _pr2=DU.practice;DU.practice=function(){if(DU.tavBack){DU.tavBack=0;return DU.tavern()}return _pr2.apply(this,arguments)}}

/* ===================== 2.3 主线任务：今日目标的便签下面多一行，点了直接带你去 ===================== */
const MAIN=[{n:"去奶蛙擂台打一局",done:()=>arenaS().runs>=1,go:()=>DU.lobby()},{n:"练习室上完新手课堂第 1 课",done:()=>!!lessonS()[1],go:()=>DU.practice()},
 ...GYMS.map(G=>({n:"踢馆：挑战"+G.n,done:()=>!!gymS()[G.k],go:()=>DU.gyms()})),{n:"主线全部完成！去酒馆称王吧",done:()=>false,go:()=>DU.tavern()}];
const mainNow=()=>MAIN.find(m=>!m.done());
{const _g=UI.goals;UI.goals=function(){const r=_g&&_g.apply(this,arguments);const box=document.getElementById("goals");if(box&&S.tut>=2&&typeof duelOpen==="function"&&duelOpen()){let el=box.querySelector(".mainQ");const m=mainNow();if(!el){el=document.createElement("button");el.className="mainQ";box.appendChild(el)}
  el.innerHTML=`<small>主线</small>${m.n}`;el.onclick=e=>{e.stopPropagation();SFX.ui();const m2=mainNow();m2&&m2.go()}}return r}}
/* 强制指引：第一次能打擂台的那天，开播就带你去打一局 */
{const _ss3=startStream;startStream=function(){const r=_ss3.apply(this,arguments);if(S.tut>=2&&duelOpen()&&arenaS().runs<1&&!S.mainForce&&new Set(S.inv.map(x=>x.id)).size>=TEAM){S.mainForce=1;save();
  setTimeout(()=>UI.qPush?UI.qPush(()=>xModal({cls:"mainF",title:"主线任务开启",html:`<p>柜台右边的<b>奶蛙擂台</b>开张了！<br>先去打一局，熟悉一下卡牌对战。</p><p class="sm">之后还有新手课堂、四家卡牌馆等你去踢</p>`,btns:[{t:"去擂台",fn:()=>{DU.lobby();setTimeout(()=>UI.coach("#alGo","点这里报名，打你的第一局擂台",{at:"above",pad:6,force:1}),600)}}]})):0,3200)}return r}}
/* 擂台大厅顶上加「酒馆」「踢馆」两个入口 */
{const _lb=DU.lobby;DU.lobby=function(){const r=_lb.apply(this,arguments);const t=document.querySelector("#duel.lb .lbTabs");if(t&&!t.querySelector("#toTav")){t.insertAdjacentHTML("beforeend",'<button id="toTav">卡牌酒馆</button><button id="toGym">踢馆</button>');$("#toTav").onclick=()=>{SFX.ui();DU.tavern()};$("#toGym").onclick=()=>{SFX.ui();DU.gyms()}}return r}}

/* ===================== 2.3 排行榜：前三名领奖台 + 名次列表 ===================== */
UI.rkList=function(list,b){const nm=r=>String(r.nickname||"奶蛙").replace(/[<>&"]/g,"").slice(0,10),sc=r=>(+r.score||0).toLocaleString(),av=i=>["xs","ck","ct","ms","hr","dg","hg","m6"][i%8];
 const t3=list.slice(0,3),rest=list.slice(3),order=[1,0,2];
 const pod=`<div class="rkPod">${order.filter(i=>t3[i]).map(i=>`<div class="pd p${i+1}"><div class="pdAv"><img src="art/${av(i)}.webp" alt=""><i>${i+1}</i></div><b>${nm(t3[i])}</b><em>${sc(t3[i])}</em><span class="pdBase">${["冠军","亚军","季军"][i]}</span></div>`).join("")}</div>`;
 return pod+`<div class="rkList">${rest.map((r,i)=>`<div class="rkR"><b>${r.rank||i+4}</b><img src="art/${av(i+3)}.webp" alt=""><span>${nm(r)}</span><em>${sc(r)}</em></div>`).join("")}</div>`};
/* 2.5：对战/擂台盖住店里时，店里的动画先停 */
(function(){const st=document.getElementById("stage")||document.body;const f=()=>document.body.classList.toggle("induel",!!document.getElementById("duel"));new MutationObserver(f).observe(st,{childList:true});f()})();
