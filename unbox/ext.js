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
if(xmasOn())PACKS.splice(1,0,{k:"xmas",set:null,n:"圣诞限定包",price:20,cnt:5,slots:[[2,SLOT_R],[1,SLOT_U],[1,{UR:.55,SR:.40,SSR:.05}],[1,{SR:.72,SSR:.28}]],sh:{SR:.10,SSR:.12},art:"an",theme:"xmas",fans:0,lim:1});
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
   <div class="prMat"><small>${P.borrow?"借来的卡里":"你的库存里"}最能打的 4 张 · 开打前还能换</small><div class="prDeck">${(P.borrow?borrowPool():duelPool()).slice(0,4).map((c,i)=>`<div class="prC" style="--r:${[-5,-1.5,2,5.5][i]}deg">${miniCard(c)}</div>`).join("")||'<p class="prE">还不够 4 张卡</p>'}</div>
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
const _det=UI.txDet;UI.txDet=function(id){const r=_det.apply(this,arguments);const add=()=>{const bt=$(".txDet .tdBtns");if(!bt||bt.querySelector("#tdFut"))return;const p=mkPrice(id),dep=Math.ceil(p*.2);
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
