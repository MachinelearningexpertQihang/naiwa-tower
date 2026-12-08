/* ===================== 奶蛙拆卡直播间 · 界面 ===================== */
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const stage=$("#stage");
function fit(){const s=Math.min(innerWidth/720,innerHeight/1280);stage.style.transform=`translate(-50%,-50%) scale(${s})`;stage.style.left="50%";stage.style.top="50%";stage.style.transformOrigin="50% 50%"}
addEventListener("resize",fit);fit();
const esc=s=>String(s).replace(/[<>&]/g,"");
function packHTML(P,o={}){const S_=P.set?SETS[P.set]:{n:"全系列精选",sub:"限定"};
 return`<div class="bp th-${P.theme}"${o.id?` id="${o.id}"`:""}><div class="bpTop"><i class="bpCrimp top"></i><div class="face">NAIWA CARDS</div></div><div class="bpSeam"><i class="bpSlit"></i></div>
 <div class="bpBody"><i class="bpRays"></i>${P.theme==="tower"?'<i class="tw"></i>':""}<i class="bpGlow"></i><img class="bpArt" src="art/${P.art}.webp" draggable="false"><div class="bpLogo"><b>奶蛙卡牌</b><small>${S_.sub||""} · ${S_.n}</small></div><div class="bpName">${P.n}</div><div class="bpBadge">${P.cnt} 张卡牌</div><i class="bpSheen"></i></div><i class="bpCrimp bot"></i></div>`}
const cardOf=(c,cls="")=>cardHTML(c.id,tierOf(c));
/* ---------- 弹幕 / 礼物 / 提示 / 特效 ---------- */
const DML=[];
function dmSay(s){const box=$("#dm");if(!box||box.children.length>16)return;s=String(s).replace(/\{w\}|\{c\}/g,"这张");const lanes=7;let lane=ri(0,lanes-1);const now=performance.now();for(let k=0;k<lanes;k++){const l=(lane+k)%lanes;if(!DML[l]||now-DML[l]>900){lane=l;break}}DML[lane]=now;
 const e=document.createElement("div");e.className="dmL";e.textContent=s;e.style.top=(8+lane*40)+"px";const col=Math.random()<.75?"#fff":pick(DM_COLS);e.style.color=col;box.appendChild(e);const w=e.offsetWidth,dur=rnd(5,7.5);
 e.animate([{transform:`translateX(720px)`},{transform:`translateX(${-w-20}px)`}],{duration:dur*1000,easing:"linear"}).onfinish=()=>e.remove()}
function dmBurst(k,n,O,c){const L_=DM[k]||DM.idle;for(let i=0;i<n;i++)setTimeout(()=>{let s=pick(L_);if(O)s=s.replace(/\{w\}/g,wantText(O).replace(/[「」]/g,""));if(c)s=s.replace(/\{c\}/g,CARDS[c.id].n);dmSay(s)},i*rnd(90,240))}
function giftFrom(who,v){let gift=GIFTS[0];for(const q of GIFTS)if(v>=q.v)gift=q;const cnt=Math.max(1,Math.round(v/gift.v));const e=document.createElement("div");e.className="gift";e.innerHTML=`<div><b>${esc(who)}</b><br><span>送出 ${gift.n}</span></div><em>${gift.e}</em><i>×${cnt}</i>`;$("#gifts").appendChild(e);setTimeout(()=>e.remove(),3300);SFX.gift();dmBurst("gift",2);UI.top()}
function toast(s){const e=document.createElement("div");e.className="toast";e.textContent=s;const b=$("#toast");if(b.children.length>2)b.firstChild.remove();b.appendChild(e);setTimeout(()=>e.remove(),3600)}
/* 彩纸（画在直播间上的 canvas） */
const PFX={p:[],cv:null,g:null};
function fxLoop(){requestAnimationFrame(fxLoop);if(!PFX.g)return;const g=PFX.g;g.clearRect(0,0,720,620);const dt=1/60;PFX.p=PFX.p.filter(p=>(p.t+=dt)<p.l);for(const p of PFX.p){p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.globalAlpha=Math.min(1,(p.l-p.t)*2);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);g.restore()}}
/* ---------- 界面 ---------- */
const UI={
 title(){$("#title").classList.remove("hide");const ids=[byRar("SSR","zhua")[3],byRar("SR","tower")[2],byRar("SSR","tower")[0],byRar("UR","zhua")[5],byRar("SSR","zhua")[10]];const tiers=["FSSR","SR","SSR","UR","FSR"];
  $("#title .fan").innerHTML=ids.map((id,i)=>`<div style="position:absolute;left:50%;top:30px;margin-left:-145px;transform:rotate(${(i-2)*10}deg) translateY(${Math.abs(i-2)*16}px) scale(.82);transform-origin:50% 150%;z-index:${5-Math.abs(i-2)}">${cardHTML(id,tiers[i])}</div>`).join("");
  $("#tStart").textContent=S.day>1?`继续直播（第 ${S.day} 天）`:"开始直播！";$("#tInfo").textContent=`粉丝 ${S.fans} · ${rankName(S.fans)} · 奶蛙币 ${S.coins}`},
 live(){$("#title").classList.add("hide");UI.top();UI.room();UI.panel()},
 top(){$("#coins").textContent=S.coins;$("#fans").textContent=S.fans;$("#rank").textContent=rankName(S.fans);$("#view").textContent="👁 "+(12+Math.round(S.fans*1.6)+(L?Math.max(0,L.fans)*3:0))},
 room(){/* 镇店之宝：库存里最稀有的一张（锁住的优先） */const best=S.inv.slice().sort((a,b)=>(b.lock?1:0)-(a.lock?1:0)||tierRank(b)-tierRank(a))[0];
  $("#trophy").innerHTML=(best&&tierRank(best)>=3?`<div class="tc">${cardOf(best)}</div>`:`<div class="none">拆到 SR 以上的好卡<br>会摆在这里</div>`)+`<div class="plq">镇店之宝</div>`;
  const ps=PACKS.filter(packOpen);$("#shelf1").innerHTML=[0,1,2].map(i=>packHTML(ps[i%ps.length])).join("");$("#shelf2").innerHTML=[0,1,2].map(i=>packHTML(ps[(i+1)%ps.length])).join("")},
 custIn(){const cu=L.cust,el=$("#cust");el.className="";el.innerHTML=`<img src="art/${cu.def.img}.webp">`;void el.offsetWidth;el.className="in";UI.bubble(cu.say)},
 custOut(){$("#cust").className="out";$("#bubble").classList.remove("on")},
 bubble(s){const b=$("#bubble");b.textContent=s;b.classList.remove("on");void b.offsetWidth;b.classList.add("on");if(L&&L.cust&&L.cust.happy)$("#cust").classList.add("happy")},
 coinFly(s){const e=document.createElement("div");e.className="fly";e.textContent=s;e.style.left="420px";e.style.top="18px";stage.appendChild(e);setTimeout(()=>e.remove(),1500);UI.top()},
 fanPop(n){const e=document.createElement("div");e.className="fly fan";e.textContent=(n>0?"粉丝 +":"粉丝 ")+n;e.style.left="560px";e.style.top="70px";stage.appendChild(e);setTimeout(()=>e.remove(),1500)},
 confetti(n,cols){cols=cols||["#ffd86a","#ff6ab0","#6aeac0","#fff","#9a6aff"];for(let i=0;i<n;i++)PFX.p.push({x:360+rnd(-80,80),y:300,vx:rnd(-420,420),vy:rnd(-700,-250),r:rnd(0,6),vr:rnd(-10,10),s:rnd(8,14),c:pick(cols),t:0,l:rnd(1.2,2)})},
 panel(){const P=$("#panel");const cu=L&&L.cust,op=L&&L.open;let h="";
  if(cu&&!cu.leaving){const O=cu.o;const want=O.type==="card"?`<div class="tWant">${cardHTML(O.id,CARDS[O.id].r)}</div>`:O.type==="rar"?`<div class="tWant"><div class="rbadge" style="background:${RAR[O.want].c}">${RAR[O.want].n}<small>以上</small></div></div>`:`<div class="tWant">${packHTML(PACKS.find(p=>p.k===O.pack)).replace('class="bp','style="zoom:.26" class="bp')}</div>`;
   const meta=O.type==="party"?`<span>已付 ${O.pay}（手续费 ${O.fee}）</span><span>还剩 ${O.left} 包</span>`:`<span>💰 出价 ${O.pay}</span><span class="hearts">${Array.from({length:cu.patMax},(_,i)=>`<i class="${i<cu.pat?"":"off"}"></i>`).join("")}</span>`;
   h+=`<div class="ticket"><div class="tAv"><img src="art/${cu.def.img}.webp"></div><div class="tInfo"><div class="nm">${cu.def.n}<span class="mood">${cu.def.mood}</span></div><div class="want">想要：${wantText(O)}</div><div class="meta">${meta}</div></div>${want}</div>`}
  else h+=`<div class="ticket empty">${L&&L.n>=L.max?"今天的顾客都招待完了":"等下一位顾客进店……"}</div>`;
  h+=`<div class="shop">${PACKS.map(Pk=>{const lock=!packOpen(Pk),party=cu&&cu.o.type==="party",want=party&&Pk.k===cu.o.pack,off=!cu||cu.leaving||op||lock||(party&&!want);const free=Pk.k==="basic"&&S.tickets>0&&!party;
   return`<button class="prod${lock?" lock":""}${off&&!lock?" off":""}${want?" want":""}" data-pack="${Pk.k}" ${off?"disabled":""}><div class="pw">${packHTML(Pk)}</div>${lock?`<div class="lk"><b>🔒</b>粉丝 ${Pk.fans}<br>解锁</div>`:`<div class="price${free?" free":""}">${party?(want?"顾客已付":"—"):free?`免费 ×${S.tickets}`:Pk.price+" 币"}</div>`}</button>`}).join("")}</div>`;
  const m=cu&&!cu.leaving&&!op?stockMatch(cu.o):null;
  h+=`<div class="acts"><button class="btn teal" id="aShip" ${m?"":"disabled"}>${m?`库存发货：${CARDS[m.c.id].n}`:"库存里没有合适的卡"}</button><button class="btn gray" id="aBye" ${cu&&!cu.leaving&&!op?"":"disabled"}>请顾客离开</button></div>`;
  const k=L?L.n/L.max:0,nx=rankNext(S.fans);h+=`<div class="prog">第 ${S.day} 天 · 顾客 ${L?Math.min(L.n+1,L.max):0}/${L?L.max:0}<div class="bar"><i style="width:${k*100}%"></i></div>${nx?`离「${nx[1]}」还差 ${nx[0]-S.fans} 粉`:"已是最高段位"}</div>`;
  h+=`<div class="nav"><button data-ov="inv"><em>🗃️</em>库存<small>${S.inv.length}/${invCap()}</small></button><button data-ov="album"><em>📖</em>图鉴<small>${Object.keys(S.album).length}/${CARD_IDS.length}</small></button><button data-ov="up"><em>🏪</em>店铺</button><button data-ov="odds"><em>🎲</em>概率</button></div>`;
  P.innerHTML=h;UI.top();
  $$(".prod").forEach(b=>b.onclick=()=>{SFX.ui();buyPack(PACKS.find(p=>p.k===b.dataset.pack))});
  $("#aShip").onclick=()=>{SFX.ui();shipStock()};$("#aBye").onclick=()=>{SFX.ui();dismiss()};
  $$(".nav button").forEach(b=>b.onclick=()=>{SFX.ui();UI.sheet(b.dataset.ov)})},
 /* ---------- 撕包 ---------- */
 tear(){const op=L.open,pl=$("#play");pl.className="on";pl.innerHTML=`<div class="ctr">${op.P.n}</div>${packHTML(op.P,{id:"tp"})}<div class="hint">👆 手指按住虚线，往右划开卡包</div>`;dmBurst("tear",2);
  const pk=$("#tp"),top=pk.querySelector(".bpTop"),slit=pk.querySelector(".bpSlit");let down=false,p=0,done=false,tick=0;
  const setP=v=>{p=Math.max(p,Math.min(1,v));slit.style.width=(p*100)+"%";top.style.transform=`rotate(${-p*9}deg) translateY(${-p*10}px)`;const t=Math.floor(p*10);if(t!==tick){tick=t;SFX.tear(p)}};
  const pos=e=>{const r=pk.getBoundingClientRect();return(e.clientX-r.left)/r.width};
  const finish=()=>{if(done)return;done=true;SFX.rip();top.style.transition="transform .5s cubic-bezier(.3,.6,.4,1),opacity .5s";top.style.transform="translate(160px,-300px) rotate(40deg)";top.style.opacity="0";pk.querySelector(".bpSeam").style.opacity=0;const f=document.createElement("i");f.className="flash";pl.appendChild(f);setTimeout(()=>f.remove(),600);dmBurst("tear",2);setTimeout(()=>UI.reveal(),520)};
  pk.onpointerdown=e=>{down=true;pk.classList.add("tearing");try{pk.setPointerCapture(e.pointerId)}catch(x){}setP(Math.max(.04,pos(e)*.3))};
  pk.onpointermove=e=>{if(!down||done)return;setP(pos(e));if(p>=.85)finish()};
  pk.onpointerup=pk.onpointercancel=()=>{down=false;if(done)return;if(p>=.45||p<.06){/* 撕过一半、或者只是点了一下：自动撕完 */let v=p;const tm=setInterval(()=>{v+=.07;setP(v);if(v>=1){clearInterval(tm);finish()}},22)}}},
 /* ---------- 翻牌 ---------- */
 reveal(){const op=L.open,pl=$("#play");const n=op.cards.length;
  pl.innerHTML=`<div class="ctr">${op.P.n} · <span id="rvN">1/${n}</span></div><button class="skip" id="rvSkip">⏩ 全部翻开</button><div class="stack" id="stk">${op.cards.map((c,i)=>`<div class="rv r${tierRank(c)}" data-i="${i}" style="z-index:${n-i};transform:translate(${Math.min(i,4)*4}px,${Math.min(i,4)*-4}px) rotate(${(i%3-1)*1.2}deg)"><div class="rvIn"><div class="rvF">${cardOf(c)}</div><div class="rvB"><i><img src="art/an.webp"></i><b>奶蛙卡牌</b></div></div></div>`).join("")}</div><div class="hint" id="rvHint">点一下翻牌</div>`;
  let i=0,opened=false;const cur=()=>pl.querySelector(`.rv[data-i="${i}"]`);
  const flip=()=>{const c=op.cards[i],el=cur();el.style.transform="translate(0,0) scale(1.08)";el.classList.add("open");SFX.flip();setTimeout(()=>onFlip(c),180);opened=true;
   const t=tierOf(c),R=RAR[t];pl.querySelectorAll(".rays,.tierTag,.hitTag,.newTag").forEach(x=>x.remove());
   if(R.rank>=3){const r=document.createElement("i");r.className="rays";r.style.setProperty("--rc",R.rank>=5?"#bff8ff":RAR[t].c);pl.appendChild(r);const tg=document.createElement("div");tg.className="tierTag";tg.style.background=R.rank>=5?"linear-gradient(90deg,#ff6ab0,#ffd84a,#6af0a8,#5aa8ff,#b06aff)":RAR[t].c;tg.textContent=R.n+"！";pl.appendChild(tg);UI.confetti(R.rank>=4?70:30);stage.animate([{transform:stage.style.transform+" translateX(-6px)"},{transform:stage.style.transform+" translateX(6px)"},{transform:stage.style.transform}],{duration:300})}
   setTimeout(()=>{if(op.hit===i){const h=document.createElement("div");h.className="hitTag";h.textContent="命中订单！";pl.appendChild(h)}if(c.isNew){const nw=document.createElement("div");nw.className="newTag";nw.textContent="NEW";el.querySelector(".rvF").appendChild(nw)}},220);
   $("#rvHint").textContent=i<n-1?"再点一下，下一张":"再点一下，看整包"};
  const next=()=>{const el=cur();el.classList.add("gone");pl.querySelectorAll(".rays,.tierTag,.hitTag").forEach(x=>x.remove());i++;opened=false;if(i>=n)return setTimeout(()=>UI.summary(),300);$("#rvN").textContent=(i+1)+"/"+n;cur().style.transform="translate(0,0)";$("#rvHint").textContent="点一下翻牌";SFX.slide()};
  $("#stk").onclick=()=>opened?next():flip();
  $("#rvSkip").onclick=e=>{e.stopPropagation();for(let k=opened?i+1:i;k<n;k++)onFlip(op.cards[k]);const best=op.cards.slice(i).reduce((a,c)=>tierRank(c)>tierRank(a)?c:a,op.cards[i]);if(tierRank(best)>=3){UI.confetti(50);SFX.reveal(tierOf(best))}UI.summary()}},
 summary(){const op=L.open,pl=$("#play");const give=op.hit>=0&&!op.party?op.cards.filter(c=>matchCard(L.cust.o,c)).sort((a,b)=>tierRank(a)-tierRank(b))[0]:null;
  const order=op.cards.map((c,i)=>({c,i})).sort((a,b)=>tierRank(b.c)-tierRank(a.c));
  pl.innerHTML=`<div class="ctr">${op.P.n} · 整包一览</div><div class="sum">${order.map(({c},k)=>`<div class="s${c===give?" hit":""}" style="--i:${k}">${cardOf(c)}${c.isNew?'<span class="newTag" style="font-size:12px">NEW</span>':""}</div>`).join("")}</div>
  <div class="sumBar"><button class="btn" id="sumOk">${op.party?"交给顾客":give?"把卡交给顾客":"收进库存"}</button></div>`;
  $("#sumOk").onclick=()=>{SFX.ui();pl.className="";pl.innerHTML="";finishPack();UI.room()}},
 showDeliver(c){toast(`交给顾客：「${CARDS[c.id].n}」${RAR[tierOf(c)].n}`)},
 /* ---------- 弹出层 ---------- */
 sheet(k,arg){const sh=$("#sheet");sh.className="on";UI.cur=k;UI.arg=arg||UI.arg;
  const close=`<button class="x" id="shX">×</button>`;let h="";
  if(k==="inv"){const f=UI.invF||"all";const L_=S.inv.map((c,i)=>({c,i})).filter(x=>f==="all"||tierOf(x.c)===f||(f==="FS"&&x.c.sh)).sort((a,b)=>tierRank(b.c)-tierRank(a.c)||CARDS[a.c.id].n.localeCompare(CARDS[b.c.id].n,"zh"));
   h=`<div class="sh"><div class="shH"><b>库存 ${S.inv.length}/${invCap()}</b>${close}</div><div class="tabs">${[["all","全部"],["SSR","SSR"],["SR","SR"],["UR","UR"],["R","R"],["FS","闪卡"]].map(([a,b])=>`<button data-f="${a}" class="${f===a?"on":""}">${b}</button>`).join("")}</div>
   <div class="shB"><div class="grid">${L_.slice(0,150).map(x=>`<div class="cell" data-i="${x.i}">${cardOf(x.c)}${x.c.lock?'<span class="lk">🔒</span>':""}</div>`).join("")||'<p style="grid-column:1/6;text-align:center;color:#8a7a98;font:900 18px NW Black">库存是空的。拆出来没用上的卡会放在这里</p>'}</div></div>
   <div class="shF"><button class="btn pink" id="giftR">R 卡送粉丝（今天 ${S.fanGift}/10）</button></div></div>`}
  else if(k==="album"){const set=UI.albSet||"zhua";const ids=CARD_IDS.filter(id=>CARDS[id].set===set).sort((a,b)=>(SETNO[a][0]-SETNO[b][0]));const pg=UI.albPg||0,per=40,pages=Math.ceil(ids.length/per);const got=ids.filter(id=>S.album[id]).length;
   h=`<div class="sh"><div class="shH"><b>图鉴 · ${SETS[set].n} ${got}/${ids.length}</b>${close}</div><div class="tabs">${Object.keys(SETS).map(s=>`<button data-set="${s}" class="${s===set?"on":""}">${SETS[s].n}</button>`).join("")}<button data-pg="-1" ${pg<=0?"disabled":""}>‹ 上一页</button><button disabled>${pg+1}/${pages}</button><button data-pg="1" ${pg>=pages-1?"disabled":""}>下一页 ›</button></div>
   <div class="shB"><div class="grid">${ids.slice(pg*per,pg*per+per).map(id=>{const a=S.album[id];const t=a&&a.sh?(CARDS[id].r==="SR"?"FSR":CARDS[id].r==="SSR"?"FSSR":CARDS[id].r):CARDS[id].r;return`<div class="cell${a?"":" unk"}" data-id="${a?id:""}">${cardHTML(id,t)}${a&&a.n>1?`<span class="cnt">×${a.n}</span>`:""}</div>`}).join("")}</div></div>
   <div class="shF" style="font:900 15px NW Black;color:#c8b8d8;justify-content:center">${["R","UR","SR","SSR"].map(r=>`${r} ${byRar(r,set).filter(id=>S.album[id]).length}/${byRar(r,set).length}${S.rewards[set+r]?" ✓":""}`).join("　")}</div></div>`}
  else if(k==="up"){h=`<div class="sh"><div class="shH"><b>店铺升级 · 奶蛙币 ${S.coins}</b>${close}</div><div class="shB">${UPS.map(u=>{const l=S.up[u.k],max=l>=u.max,c=max?0:u.cost[l];return`<div class="upRow"><em>${u.ic}</em><div class="u"><b>${u.n} Lv.${l}/${u.max}</b><p>现在：${u.d(l)}</p>${max?"":`<p class="nx">下一级：${u.d(l+1)}</p>`}</div><button class="btn" data-up="${u.k}" ${max||S.coins<c?"disabled":""}>${max?"满级":c+" 币"}</button></div>`}).join("")}
   <p style="font:900 15px/1.6 NW Black;color:#b8a8c8;text-align:center">粉丝 ${S.fans} · ${rankName(S.fans)}<br>粉丝越多，解锁的卡包和来的顾客越高级</p></div></div>`}
  else if(k==="odds"){const sl=P=>{const out=[];let idx=1;for(const[n,o]of P.slots){out.push(`第 ${idx}${n>1?"～"+(idx+n-1):""} 张：`+Object.entries(o).map(([t,p])=>`${t} ${(p*100).toFixed(p<.1?1:0)}%`).join(" / "));idx+=n}return out.join("<br>")};
   h=`<div class="sh"><div class="shH"><b>概率公示</b>${close}</div><div class="shB">${PACKS.map(P=>`<div class="odds"><b>${P.n}</b> · ${P.price} 币 · ${P.cnt} 张${packOpen(P)?"":`（粉丝 ${P.fans} 解锁）`}<br><span class="s">${sl(P)}</span><br>SR 变闪卡SR：${(P.sh.SR*100).toFixed(0)}%　SSR 变闪卡SSR：${(P.sh.SSR*100).toFixed(0)}%</div>`).join("")}
   <div class="odds">保底：连续 ${PITY.ssr} 包没出 SSR，下一包最后一张必出 SSR（现在 ${S.pity.ssr}/${PITY.ssr}）<br>连续 ${PITY.shiny} 包没出闪卡，下一包必出闪卡（现在 ${S.pity.sh}/${PITY.shiny}）</div></div></div>`}
  else if(k==="report"){h=`<div class="sh"><div class="shH"><b>第 ${S.day-1} 天 · 下播战报</b></div><div class="shB rep">
   <div class="row"><span>招待顾客</span><span>${L.n} 位</span></div><div class="row"><span>收入（含打赏）</span><span>${L.earned} 币</span></div><div class="row"><span>其中打赏</span><span>${L.tips} 币</span></div><div class="row"><span>涨粉</span><span>${L.fans>=0?"+":""}${L.fans}</span></div>${L.clerkGift?`<div class="row"><span>店员把多余的 R 卡送给粉丝</span><span>${L.clerkGift} 张</span></div>`:""}${L.overflow?`<div class="row"><span>库存满了直接回收</span><span>${L.overflow} 张</span></div>`:""}<div class="row"><span>现在</span><span>${rankName(S.fans)} · 粉丝 ${S.fans}</span></div>
   ${L.best?`<p style="font:900 18px NW Black;color:#c8b8d8;margin:20px 0 8px">今日最欧一抽</p><div style="display:flex;justify-content:center"><div style="zoom:.85">${cardOf(L.best)}</div></div>`:""}</div><div class="shF"><button class="btn" id="nextDay">明天继续开播</button></div></div>`}
  sh.innerHTML=h;const x=$("#shX");if(x)x.onclick=()=>{SFX.ui();sh.className="";UI.panel();UI.room()};
  $$("#sheet .tabs button[data-f]").forEach(b=>b.onclick=()=>{UI.invF=b.dataset.f;UI.sheet("inv")});
  $$("#sheet .tabs button[data-set]").forEach(b=>b.onclick=()=>{UI.albSet=b.dataset.set;UI.albPg=0;UI.sheet("album")});
  $$("#sheet .tabs button[data-pg]").forEach(b=>b.onclick=()=>{UI.albPg=(UI.albPg||0)+(+b.dataset.pg);UI.sheet("album")});
  $$("#sheet .cell[data-i]").forEach(b=>b.onclick=()=>UI.big({inv:+b.dataset.i}));
  $$("#sheet .cell[data-id]").forEach(b=>{if(b.dataset.id)b.onclick=()=>UI.big({id:b.dataset.id})});
  $$("#sheet [data-up]").forEach(b=>b.onclick=()=>{if(buyUp(b.dataset.up)){UI.sheet("up");UI.top()}});
  const gr=$("#giftR");if(gr)gr.onclick=()=>{const n=sellAllR();toast(n?`送出 ${n} 张 R 卡，粉丝 +${n}`:"今天送够了，或者没有可送的 R 卡");UI.sheet("inv");UI.top()};
  const nd=$("#nextDay");if(nd)nd.onclick=()=>{SFX.ui();sh.className="";startStream()}},
 report(){UI.sheet("report")},
 /* 看大图：能倾斜反光 */
 big(o){const c=o.inv!=null?S.inv[o.inv]:{id:o.id,sh:S.album[o.id]&&S.album[o.id].sh};if(!c)return;const t=tierOf(c);const d=document.createElement("div");d.className="big";
  d.innerHTML=`<div class="pcW">${cardOf(c)}</div>${o.inv!=null?`<div class="acts2"><button class="btn" id="bSell" ${c.lock?"disabled":""}>${t==="R"?"送给粉丝（粉丝 +1）":"卖给回收商 +"+RECYCLE[t]}</button><button class="btn gray" id="bLock">${c.lock?"解锁":"🔒 锁住珍藏"}</button></div>`:""}<button class="btn gray" id="bX" style="flex:none;width:300px">关闭</button>`;
  stage.appendChild(d);const pc=d.querySelector(".pc");d.querySelector(".pcW").onpointermove=e=>{const r=pc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;pc.style.setProperty("--mx",x*100+"%");pc.style.setProperty("--my",y*100+"%");pc.style.transform=`rotateY(${(x-.5)*22}deg) rotateX(${(.5-y)*16}deg)`};
  d.querySelector(".pcW").onpointerleave=()=>{pc.style.transform=""};
  $("#bX").onclick=()=>{d.remove()};if(o.inv!=null){$("#bSell").onclick=()=>{t==="R"?giftCard(o.inv):sellCard(o.inv);d.remove();UI.sheet("inv");UI.top()};$("#bLock").onclick=()=>{c.lock=!c.lock;save();d.remove();UI.sheet("inv")}}},
};
/* ---------- 启动 ---------- */
(async()=>{PFX.cv=$("#fx");PFX.g=PFX.cv.getContext("2d");fxLoop();
 try{await Promise.race([Promise.all([document.fonts.load("900 20px 'NW Black'","奶蛙卡牌"),document.fonts.load("40px 'Zhi Mang Xing'","奶蛙卡牌")]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 UI.title();$("#tStart").onclick=()=>{AU.unlock();SFX.ui();startStream()};
 setInterval(()=>{if(L&&!$("#title").classList.contains("hide"))return;if(L&&Math.random()<.5)dmSay(pick(DM.idle.concat(DM.enter)));UI.top()},2600)})();
document.addEventListener("pointerdown",()=>AU.unlock(),{once:true});
