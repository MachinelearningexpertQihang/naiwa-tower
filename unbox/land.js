/* ===================== 奶蛙卡牌铺 · 电脑 / iPad 横屏外框（2.6） =====================
   游戏本体仍是 720×1280 竖屏，缩放到满屏高放在中间；屏幕够宽时，左右两边放店铺面板：
   左：店铺招牌、奶币/粉丝/第几天、图鉴进度、今日目标
   右：安迪和小贴士、最佳出货（卡面）、拆包战绩
   只读游戏数据，不改游戏逻辑。窄屏 / 竖屏时完全不出现。 */
(function(){
 const $=s=>document.querySelector(s);
 const TIPS=["往上搓卡能一张张慢慢看，越慢越刺激～","交易所的价格每天都在变，低买高卖！","彩虹卡、闪卡都是好东西，记得拿去评级","客人点单的卡包拆给他看，会有打赏哦","擂台打赢了能拿奖励，卡组记得存一套","装修越好，来的客人越多","电脑上直接用鼠标点就能玩"];
 let tipI=0,tipT=0,on=false,last="";
 function build(){
  const L=document.createElement("div");L.id="landL";L.className="land";
  L.innerHTML=`<div class="lw">
   <div class="lgo"><b>奶蛙卡牌铺</b><i>TCG</i><small>NAIWA CARD SHOP</small></div>
   <div class="lp lst"><div class="lr"><img src="art/coin.webp" alt=""><span>奶币</span><b id="lCoin">0</b></div>
    <div class="lr"><em class="lic">粉</em><span>粉丝</span><b id="lFans">0</b></div>
    <div class="lr"><em class="lic">日</em><span>营业</span><b id="lDay">第 1 天</b></div></div>
   <div class="lp"><div class="lh">图鉴收集<span id="lAlb">0 / 0</span></div><div class="lbar"><i id="lAlbB"></i></div></div>
   <div class="lp" id="lGoalW"><div class="lh">今日目标</div><div id="lGoal"></div></div>
  </div>`;
  const R=document.createElement("div");R.id="landR";R.className="land";
  R.innerHTML=`<div class="lw">
   <div class="lan"><img src="art/an.webp" alt=""><div class="lsay" id="lSay"></div></div>
   <div class="lp lbest"><div class="lh">最佳出货</div><div class="lcard" id="lCard"><div class="lnone">还没开出好卡</div></div><div class="lbv" id="lBv"></div></div>
   <div class="lp lst"><div class="lr"><span>拆过的卡包</span><b id="lPk">0</b></div><div class="lr"><span>SSR 以上</span><b id="lSsr">0</b></div><div class="lr"><span>闪卡</span><b id="lSh">0</b></div></div>
  </div>`;
  document.body.appendChild(L);document.body.appendChild(R)}
 const fmt=n=>Math.floor(n||0).toLocaleString("zh-CN");
 function size(){const W=innerWidth,H=innerHeight,s=Math.min(W/720,H/1280),side=(W-720*s)/2;
  on=W/H>1.15&&side>=200;document.body.classList.toggle("landOn",on);if(!on)return;
  const k=Math.min(side/360,H/860,1.25);for(const id of["#landL","#landR"]){const el=$(id);el.style.width=side+"px";el.querySelector(".lw").style.transform=`scale(${k})`}}
 function upd(dt){if(!on||typeof S==="undefined")return;
  $("#lCoin").textContent=fmt(S.coins);$("#lFans").textContent=fmt(S.fans);$("#lDay").textContent=`第 ${S.day||1} 天`;
  const tot=(typeof CARD_IDS!=="undefined"?CARD_IDS.length:0),got=Object.keys(S.album||{}).length;$("#lAlb").textContent=`${got} / ${tot}`;$("#lAlbB").style.width=(tot?got/tot*100:0)+"%";
  if(S.goals&&S.goals.list&&typeof GOALS!=="undefined"){$("#lGoalW").hidden=false;$("#lGoal").innerHTML=S.goals.list.map(x=>{const g=GOALS.find(q=>q.k===x.k);return g?`<p class="${x.done?"ok":""}"><i></i>${g.t(x.n)}<span>${x.done?"✓":(x.p||0)+"/"+x.n}</span></p>`:""}).join("")}else $("#lGoalW").hidden=true;
  const st=S.stats||{};$("#lPk").textContent=fmt(st.packs);$("#lSsr").textContent=fmt(st.ssr);$("#lSh").textContent=fmt(st.shiny);
  const key=st.bestId+"|"+st.bestT;if(st.bestId&&key!==last&&typeof cardHTML==="function"&&typeof CARDS!=="undefined"&&CARDS[st.bestId]){last=key;try{$("#lCard").innerHTML=cardHTML(st.bestId,st.bestT||undefined)}catch(e){}$("#lBv").textContent=`${CARDS[st.bestId].n} · 估价 ${fmt(st.bestV)} 奶币`}
  tipT-=dt;if(tipT<=0){tipT=7;const s=$("#lSay");s.classList.remove("in");void s.offsetWidth;s.textContent=TIPS[tipI++%TIPS.length];s.classList.add("in")}}
 function start(){build();size();addEventListener("resize",size);addEventListener("orientationchange",()=>setTimeout(size,300));setInterval(()=>upd(1),1000);upd(0)}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
