/* ===================== 奶蛙之塔 6.4 =====================
   1. 省电：手机发烫——不操作 25 秒，所有一直在动的小动画先停下（一碰屏幕就恢复）
      （另外：测帧率的循环改成隔一会儿测一下、音乐调度降频、传说牌的流光改成静态；图片改成单独文件，不再一次解析 17MB）
   2. 图鉴：新增「天赋」「遗物」「塔况」三页
   3. 宠物「小安迪」：打倒第一个首领后孵出来，局外养成，每回合开始跟着打一下
   4. 不再强制关注：每局第一次倒下时，关注 UP 主（已关注直接送）复活一次（在 follow.js 里） */
try{VER="6.4"}catch(e){}

/* ---------- 1. 省电：闲置时暂停循环动画 ---------- */
(function(){const st=document.createElement("style");
 /* 6.4.2 修「进关只有背景」：以前闲置时连界面的淡入动画也一起暂停了，新界面就卡在透明度 0。
    现在：界面、弹窗、对话框永远不暂停；画面上一出现新东西（进战斗、弹窗、出牌）就马上醒来 */
 st.textContent="body.nwIdle *,body.nwIdle *::before,body.nwIdle *::after{animation-play-state:paused!important}"+
  "body.nwIdle .scr,body.nwIdle .scr.on,body.nwIdle #ov,body.nwIdle #talk,body.nwIdle .ov,body.nwIdle #top{animation-play-state:running!important}";document.head.appendChild(st);
 let t=0;const arm=()=>{clearTimeout(t);t=setTimeout(()=>{try{if(typeof busy!=="undefined"&&busy)return arm()}catch(e){}document.body.classList.add("nwIdle")},25000)};
 const wake=()=>{if(document.body.classList.contains("nwIdle"))document.body.classList.remove("nwIdle");arm()};
 ["pointerdown","keydown","wheel","touchstart"].forEach(e=>addEventListener(e,wake,{passive:true,capture:true}));
 const watch=()=>{arm();try{new MutationObserver(ms=>{if(!document.body.classList.contains("nwIdle"))return;for(const m of ms){if([...m.addedNodes].some(n=>n.nodeType===1&&!(m.target.closest&&m.target.closest("#fx,#tPlay"))&&!(n.classList&&n.classList.contains("bubble")))||m.attributeName==="class"&&m.target.classList&&(m.target.classList.contains("scr")||m.target.id==="ov"||m.target.id==="talk")){wake();return}}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]})}catch(e){}};
 window.nwWake=wake;
 if(document.body)watch();else addEventListener("DOMContentLoaded",watch)})();
/* 切界面一定先醒 */
{const _sh=show;show=function(){try{window.nwWake&&window.nwWake()}catch(e){}return _sh.apply(this,arguments)}}

/* ---------- 2. 图鉴：天赋 / 遗物 / 塔况 ---------- */
{const _gr=gainRelic;gainRelic=function(id){try{if(id&&!PREV){M.relSeen=M.relSeen||{};if(!M.relSeen[id]){M.relSeen[id]=1;saveMeta()}}}catch(e){}return _gr.apply(this,arguments)}}
function relSeenSeed(){try{M.relSeen=M.relSeen||{};if(S&&S.relics)S.relics.forEach(k=>M.relSeen[k]=1)}catch(e){}}
const RAR64={S:"初始",C:"普通",U:"少见",R:"稀有",E:"史诗",L:"传说",Q:"传说",B:"首领",K:"熟练",X:"特殊"};
function listCodex(kind,back){relSeenSeed();let items=[],title="",tip="";
 const esc=s=>String(s==null?"":s);
 if(kind==="tal"){title="天赋";tip="升级时三选一，这一局一直有效";
  items=Object.keys(PERKS).map(k=>{const P=PERKS[k],sc=(typeof PSCH!=="undefined"&&PSCH[k])||{n:"通用"};const fi=sc.f&&typeof TOKEN!=="undefined"&&TOKEN[sc.f];
   return{k,n:P.n,d:P.d+(P.max>1?`（最多 ${P.max} 级）`:""),tag:sc.n,img:fi?IMG(TOKEN[sc.f]):"",ic:(typeof ICON!=="undefined"&&ICON[P.ic])||"",open:1}})}
 else if(kind==="rel"){title="遗物";tip="拿到过才会显示";const seen=M.relSeen||{};
  items=Object.keys(RELICS).filter(k=>!RELICS[k].hide&&RELICS[k].img).map(k=>{const R=RELICS[k];const hero=R.hero&&typeof HEROES!=="undefined"&&HEROES[R.hero]?HEROES[R.hero].n:"";
   return{k,n:R.n,d:R.d,tag:(RAR64[R.r]||"")+(hero?" · "+hero:""),img:IMG(R.img),open:!!seen[k]}})}
 else{title="塔况";tip="每一局的塔都不太一样";
  items=[...Object.keys(MODS).map(k=>({k,n:MODS[k].n,d:MODS[k].d,tag:"塔况",open:1})),
   ...(typeof EMODS!=="undefined"?Object.keys(EMODS).map(k=>({k:"e_"+k,n:EMODS[k].n,d:EMODS[k].d,tag:"无尽之塔",open:1})):[])]}
 const got=items.filter(x=>x.open).length;
 ov(`<div class="bcx"><div class="mgHead"><span class="ribbon b">${title}图鉴</span><small>${kind==="rel"?`见过 ${got} / ${items.length}　`:`共 ${items.length} 种　`}${tip}</small></div><div class="bcxRow"><div class="bcxGrid">${items.map((x,i)=>`<button class="bcxC cx64 ${x.open?"":"lock"}" data-i="${i}">${x.img?`<img src="${x.img}">`:`<span class="cx64i">${x.ic||"✦"}</span>`}<span>${x.open?esc(x.n):"？？？"}</span><small class="mobT">${esc(x.tag)}</small></button>`).join("")}</div><div class="bcxD" id="bcxD"><p class="bcxHint">点左边的看看</p></div></div><div class="ovFoot"><button class="btn" id="bcxX">返回图鉴</button></div></div>`);
 $$(".cx64").forEach(b=>b.onclick=()=>{$$(".cx64").forEach(x=>x.classList.remove("on"));b.classList.add("on");const x=items[+b.dataset.i];sfx("click");
  $("#bcxD").innerHTML=x.open?`${x.img?`<img src="${x.img}">`:`<div class="cx64big">${x.ic||"✦"}</div>`}<h3>${esc(x.n)}</h3><div class="bt"><b>${esc(x.tag)}</b></div><div class="mobInt"><p>${esc(x.d)}</p></div>`:`${x.img?`<img class="sil" src="${x.img}">`:""}<h3>？？？</h3><p class="bcxHint">还没有拿到过。</p>`});
 $("#bcxX").onclick=()=>back()}
(function(){const st=document.createElement("style");st.textContent=`.cx64 img{max-height:84px;object-fit:contain}.cx64i{display:flex;width:64px;height:64px;align-items:center;justify-content:center}.cx64i svg{width:56px;height:56px}.cx64big{width:120px;height:120px;margin:0 auto}.cx64big svg{width:100%;height:100%}`;document.head.appendChild(st)})();
try{const src=codex.toString();
 let s2=src.replace(`mob:["小怪",[]],`,`mob:["小怪",[]],tal:["天赋",[]],rel:["遗物",[]],tmod:["塔况",[]],`)
  .replace(`if(tab==="mob")return mobCodex(()=>{tab="fam";d()});`,`if(tab==="mob")return mobCodex(()=>{tab="fam";d()});if(tab==="tal"||tab==="rel"||tab==="tmod")return listCodex(tab,()=>{tab="fam";d()});`);
 if(s2!==src)codex=(0,eval)("("+s2+")");else console.warn("codex 6.4 patch miss")}catch(e){console.warn(e)}

/* ---------- 3. 宠物「小安迪」 ----------
   · 打倒第一个首领后孵出来（老玩家打过首领的，回主页就孵），一个存档只有一只
   · 每回合开始跟着打一下：上一回合你打出伤害的 15%（10 级 30%）+ 一点保底；不吃暴击、不吃遗物加成
   · 每 3 回合「护主」给你护盾；10 级解锁「舔舔」：每 4 回合回一点血
   · 局内掉「奶蛙糖」（小怪 1、精英 2、首领 3），回主页喂它升级，最高 10 级 */
const PET={img:"xs",egg:"eg",max:10,cost:lv=>lv*3,pct:lv=>.15+(lv-1)*(.15/9),base:lv=>1+lv,guard:lv=>3+lv,lick:4};
function petOn(){return !!(M&&M.pet&&M.pet.on!==0&&!(S&&S.petOff))}
function petVoice(rate){try{if(typeof sxPlay==="function"&&sxPlay("vAndi",.55,rate||1.45,0,{jit:0})&&typeof duck==="function")duck(.35,900)}catch(e){}}
function petHatch(){if(!M||M.pet)return;M.pet={lv:1,candy:3,on:1,born:Date.now()};saveMeta();
 setTimeout(()=>{try{ov(`<div class="petBox"><div class="petEgg"><img src="${IMG(PET.egg)}"></div><h2>蛋裂开了！</h2><img class="petNew" src="${IMG(PET.img)}"><p>一只<b>小安迪</b>从蛋里钻出来，跟上了你。<br>以后每一场战斗，它都会在你身边帮你打一下。</p><p class="petS">打怪会掉<b>奶蛙糖</b>，回主页点「小安迪」喂它，最多长到 10 级。<br>送你 3 颗奶蛙糖当见面礼。</p><div class="ovFoot"><button class="btn" id="petOk">好耶</button></div></div>`);
  petVoice(1.35);$("#petOk").onclick=()=>{sfx("click");closeOv();try{if($("#title").classList.contains("on"))titleScreen()}catch(e){}}}catch(e){}},600)}
function petPanel(){const P=M.pet;if(!P)return;const c=PET.cost(P.lv),full=P.lv>=PET.max;
 ov(`<div class="petBox"><img class="petNew" src="${IMG(PET.img)}"><h2>小安迪 <small>Lv.${P.lv}${full?"（满级）":""}</small></h2>
 <div class="petSt"><p>⚔ 每回合开始跟着打一下：上一回合你打出伤害的 <b>${Math.round(PET.pct(P.lv)*100)}%</b> + ${PET.base(P.lv)}</p><p>🛡 护主：每 3 回合给你 <b>${PET.guard(P.lv)}</b> 点护盾</p><p class="${P.lv>=10?"":"petLock"}">💗 舔舔：每 4 回合回复 ${PET.lick} 生命${P.lv>=10?"":"（10 级解锁）"}</p><p class="petS">小安迪的伤害不吃暴击、不吃遗物加成</p></div>
 <p class="petC">奶蛙糖：<b>${P.candy||0}</b> 颗${full?"":`　升到 ${P.lv+1} 级要 <b>${c}</b> 颗`}</p>
 <div class="ovFoot"><button class="btn" id="petFeed" ${full||(P.candy||0)<c?"disabled":""}>${full?"已经满级":"喂它"}</button><button class="btn sm ghost" id="petTog">${P.on!==0?"带它上场：开":"带它上场：关"}</button><button class="btn sm" id="petX">返回</button></div></div>`);
 $("#petFeed").onclick=()=>{if(P.lv>=PET.max||(P.candy||0)<c)return;P.candy-=c;P.lv++;saveMeta();sfx("levelup");petVoice(1.3+P.lv*.02);toast(P.lv>=10?"小安迪满级了！解锁「舔舔」":`小安迪长到 <b>${P.lv}</b> 级了`);petPanel()};
 $("#petTog").onclick=()=>{P.on=P.on===0?1:0;saveMeta();sfx("click");petPanel()};
 $("#petX").onclick=()=>{sfx("click");closeOv();try{titleScreen()}catch(e){}}}
(function(){const st=document.createElement("style");st.textContent=`
.petBox{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(14,8,30,.94);color:#fff;text-align:center}
.petBox h2{font-size:44px;color:#ffd23f;margin:0;text-shadow:0 4px 0 #6a3a00}.petBox h2 small{font-size:26px;color:#fff}
.petBox p{font-size:22px;line-height:1.55;margin:0}.petBox .petS{font-size:18px;opacity:.8}.petNew{height:170px;animation:petPop .6s ease-out}
.petEgg img{height:90px;animation:petCrack .8s ease-in-out}.petSt{background:#2f2466;border:3px solid #120a26;border-radius:16px;padding:12px 22px;text-align:left}
.petSt p{font-size:20px}.petLock{opacity:.45}.petC{font-size:22px;color:#ffe7a0}
@keyframes petPop{from{transform:scale(.3) translateY(40px);opacity:0}to{transform:none;opacity:1}}
@keyframes petCrack{0%,100%{transform:rotate(0)}25%{transform:rotate(-12deg)}75%{transform:rotate(12deg)}}
#petEl{position:absolute;left:400px;bottom:292px;width:96px;z-index:6;pointer-events:none;transition:transform .25s}
#petEl img{width:100%;display:block;filter:drop-shadow(0 4px 0 rgba(0,0,0,.35))}
#petEl b{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);font-size:15px;background:#2f2466;border:2px solid #120a26;border-radius:8px;padding:0 6px;color:#ffd23f;white-space:nowrap}
#petEl.hit{animation:petHit .45s ease-out}@keyframes petHit{40%{transform:translate(90px,-24px) rotate(10deg)}100%{transform:none}}
#petEl.guard{animation:petGuard .5s ease-out}@keyframes petGuard{50%{transform:scale(1.15)}}
.tPet{position:absolute;left:18px;bottom:70px;white-space:nowrap;z-index:5;display:flex;align-items:center;gap:6px;padding:6px 14px 6px 8px;border-radius:14px;border:3px solid #120a26;background:#2f2466;color:#fff;font:inherit;font-size:20px;cursor:pointer;box-shadow:0 4px 0 #120a26}
.tPet img{height:46px}.tPet i{font-style:normal;color:#ffd23f}.tPet.dot::after{content:"";position:absolute;right:-5px;top:-5px;width:14px;height:14px;border-radius:50%;background:#ff4d6a;border:2px solid #fff}`;document.head.appendChild(st)})();
// 主页：小安迪入口；老玩家打过首领的直接孵
{const _ts=titleScreen;titleScreen=function(){const r=_ts.apply(this,arguments);try{
 if(M&&!M.pet&&(M.petPend||M.boss&&Object.values(M.boss).some(x=>x&&x.k>0))){M.petPend=0;petHatch()}
 const t=$("#title");if(t&&M&&M.pet&&!t.querySelector(".tPet")){const P=M.pet;const b=document.createElement("button");b.className="tPet"+((P.candy||0)>=PET.cost(P.lv)&&P.lv<PET.max?" dot":"");b.innerHTML=`<img src="${IMG(PET.img)}"><span>小安迪 <i>Lv.${P.lv}</i></span>`;b.onclick=()=>{sfx("click");petPanel()};t.appendChild(b)}}catch(e){console.warn(e)}return r}}
// 战斗：记下这一回合主角打出的伤害
{const _de=dealEnemy;dealEnemy=function(t,d){if(PREV||!B||!t||B.petHitting)return _de.apply(this,arguments);const h0=t.hp;const r=_de.apply(this,arguments);try{B.petAcc=(B.petAcc||0)+Math.max(0,(h0||0)-(t.hp||0))}catch(e){}return r}}
function petEl(){let e=$("#petEl");if(e)return e;const bt=$("#battle");if(!bt)return null;e=document.createElement("div");e.id="petEl";e.innerHTML=`<img src="${IMG(PET.img)}"><b>小安迪 Lv.${M.pet.lv}</b>`;bt.appendChild(e);return e}
function petFx(cls){const e=$("#petEl");if(!e)return;e.classList.remove("hit","guard");void e.offsetWidth;e.classList.add(cls);setTimeout(()=>e.classList.remove(cls),520)}
{const _sc=startCombat;startCombat=function(kind){const r=_sc.apply(this,arguments);try{const old=$("#petEl");if(old)old.remove();if(petOn()&&B&&B.kind!=="R"&&!(S&&S.dummy)){B.petAcc=0;setTimeout(()=>{if(B&&!B.over)petEl()},300)}}catch(e){}return r}}
{const _cb=clearBattleUI;clearBattleUI=function(){try{const e=$("#petEl");if(e)e.remove()}catch(er){}return _cb.apply(this,arguments)}}
{const _st=startTurn;startTurn=async function(){const r=await _st.apply(this,arguments);try{if(petOn()&&B&&B.myTurn&&!B.over&&B.kind!=="R"&&!(S&&S.dummy)&&$("#petEl"))await petAct()}catch(e){console.warn(e)}return r}}
async function petAct(){const P=M.pet,lv=P.lv;
 // 护主 / 舔舔
 if(B.turn>1&&B.turn%3===0){B.p.block=(B.p.block||0)+PET.guard(lv);petFx("guard");try{say($("#petEl"),`护主！护盾 +${PET.guard(lv)}`)}catch(e){}}
 if(lv>=10&&B.turn>1&&B.turn%4===0&&S.hp<S.max){S.hp=Math.min(S.max,S.hp+PET.lick);try{say($("#petEl"),`舔舔～ 回复 ${PET.lick}`)}catch(e){}}
 const ts=B.alive().filter(e=>!e.fake&&!e.reviving&&e.hp>0);if(!ts.length){B.petAcc=0;return}
 const t=ts.reduce((a,b)=>b.hp<a.hp?b:a);const dmg=Math.max(1,Math.round((B.petAcc||0)*PET.pct(lv))+PET.base(lv));B.petAcc=0;
 await new Promise(r=>setTimeout(r,280));if(!B||B.over||!B.myTurn)return;
 petFx("hit");sfx("hit");if(Math.random()<.12)petVoice();
 const ct=B.curType,cr=B._crit;B.curType=null;B._crit=false;B.petHitting=1;try{dealEnemy(t,dmg)}finally{B.petHitting=0;B.curType=ct;B._crit=cr}
 try{fxSay(t,`小安迪 −${dmg}`)}catch(e){}
 afterAction()}
// 打赢掉奶蛙糖；打倒首领孵蛋
{const _w=win;win=async function(){try{if(B&&!B.over&&B.kind!=="R"&&!(S&&S.dummy)&&!S.noSave){const boss="BFKWCHOJ".includes(B.kind),n=boss?3:B.kind==="E"?2:1;
  if(M.pet){M.pet.candy=(M.pet.candy||0)+n;saveMeta();setTimeout(()=>toast(`小安迪捡到 <b>${n}</b> 颗奶蛙糖（共 ${M.pet.candy} 颗）`),1400)}
  else if(boss){M.petPend=1;saveMeta()}}}catch(e){}return _w.apply(this,arguments)}}
// 孵蛋放到回地图 / 回主页的时候，免得和战斗奖励的弹窗撞在一起
{const _om=openMap;openMap=function(){const r=_om.apply(this,arguments);try{if(M&&M.petPend&&!M.pet){M.petPend=0;petHatch()}}catch(e){}return r}}
// 无尽存档：主页「回到塔里」卡片上写清楚是无尽第几轮（存档本来就在，只是以前看不出来）
{const _ts2=titleScreen;titleScreen=function(){const r=_ts2.apply(this,arguments);try{const sv=loadRun();const l=document.querySelector("#tCont .svL");if(sv&&sv.endless&&l&&!l.querySelector(".svE"))l.insertAdjacentHTML("afterbegin",`<b class="svE" style="color:#ffd23f">无尽之塔 第 ${sv.loop||1} 轮 · </b>`)}catch(e){}return r}}

/* 6.4：随时让小安迪离开 / 叫它回来（这一局有效；主页「小安迪」里的开关是长期的）
   · 顶栏右边的小安迪头像：点一下就能让它离开或回来（地图、战斗里都行）
   · 休息点：火堆旁边也能让它离开或叫它回来，不占休息的次数 */
function petToggleRun(where){if(!M||!M.pet||!S)return;const away=!!S.petOff;
 if(M.pet.on===0){toast("在主页的「小安迪」里把「带它上场」打开，它才会跟着你");return}
 confirmBox(away?"叫小安迪回来？":"让小安迪离开？",away?"它会马上跑回你身边，接着帮你打。":"这一局它先回家，不再帮你打。之后随时可以点它的头像，或者在休息点叫它回来。",()=>{
  closeOv();S.petOff=away?0:1;saveRun();sfx("click");
  if(S.petOff){const e=$("#petEl");if(e)e.remove();toast("小安迪挥挥手，先回家了")}
  else{petVoice(1.4);toast("小安迪跑回来了！");if(B&&!B.over&&B.kind!=="R"&&!S.dummy)petEl()}
  try{renderTop()}catch(e){}if(where==="rest")try{petRestBtn()}catch(e){}})}
(function(){const st=document.createElement("style");st.textContent=`
#top .tPetC{display:flex;align-items:center;justify-content:center;width:44px;height:44px;margin-left:6px;border-radius:50%;border:3px solid #120a26;background:#2f2466;cursor:pointer;padding:0;flex:none}
#top .tPetC img{height:36px}#top .tPetC.off img{filter:grayscale(1);opacity:.45}
.rPetB{position:absolute;right:24px;top:96px;z-index:5;display:flex;align-items:center;gap:8px;padding:6px 16px 6px 8px;border-radius:14px;border:3px solid #120a26;background:#2f2466;color:#fff;font:inherit;font-size:20px;cursor:pointer;box-shadow:0 4px 0 #120a26}
.rPetB img{height:44px}.restScene img.rsPet{position:absolute;left:186px;bottom:-6px;width:84px!important;height:92px!important;z-index:3;filter:drop-shadow(3px 4px 0 rgba(13,13,13,.7))}`;document.head.appendChild(st)})();
{const _rt=renderTop;renderTop=function(){const r=_rt.apply(this,arguments);try{const top=$("#top");if(top&&M&&M.pet&&S&&!S.dummy){let b=top.querySelector(".tPetC");if(!b){b=document.createElement("button");b.className="tPetC";b.innerHTML=`<img src="${IMG(PET.img)}">`;b.onclick=e=>{e.stopPropagation();petToggleRun()};
  const st=top.querySelector("#setBtn,.set,[id*=set]");if(st&&st.parentNode)st.parentNode.insertBefore(b,st);else top.appendChild(b)}
  const off=!petOn();b.classList.toggle("off",off);b.title=off?"小安迪不在（点一下叫它回来）":"小安迪在你身边（点一下让它离开）"}}catch(e){}return r}}
function petRestBtn(){const R=$("#rest");if(!R||!M||!M.pet)return;let b=R.querySelector(".rPetB");if(!b){b=document.createElement("button");b.className="rPetB";b.onclick=()=>petToggleRun("rest");R.appendChild(b)}
 const on=petOn();b.innerHTML=`<img src="${IMG(PET.img)}" style="${on?"":"filter:grayscale(1);opacity:.5"}"><span>${on?"让小安迪离开":"叫小安迪回来"}</span>`;
 const sc=R.querySelector(".restScene");let pi=R.querySelector(".rsPet");if(on&&sc&&!pi){pi=document.createElement("img");pi.className="rsPet";pi.src=IMG(PET.img);[["position","absolute"],["left","196px"],["bottom","-4px"],["width","80px"],["height","88px"],["z-index","3"]].forEach(([k,v])=>pi.style.setProperty(k,v,"important"));sc.appendChild(pi)}else if(!on&&pi)pi.remove()}
{const _rs=restSite;restSite=async function(){const r=await _rs.apply(this,arguments);try{petRestBtn()}catch(e){}return r}}

/* ---------- 6.4.1 提速 ----------
   · 配置一般的手机（4 核以下 / 内存 4G 以下）第一次打开默认开「省电模式」（设置里可以关）
   · 省电模式更省：战斗里角色的待机呼吸、描边阴影（drop-shadow 每帧都要重画）、混合模式都关掉 */
try{if(M&&M.lite==null){const hc=navigator.hardwareConcurrency||8,dm=navigator.deviceMemory||8;if(hc<=4||dm<=4)liteSet(true,true)}}catch(e){}
(function(){const st=document.createElement("style");st.textContent=`
html.lite #battle .body img,html.lite #player .body img,html.lite #petEl img{animation:none!important;filter:none!important}
html.lite #battle .en,html.lite #battle .en *,html.lite #hand .card,html.lite #hand .card *{filter:none!important}
html.lite #hand .card.na{opacity:.55!important}html.lite #hand .card.na .cost,html.lite #hand .card.na .cst{opacity:.8}
html.lite *{mix-blend-mode:normal!important}
html.lite .card,html.lite .en{contain:layout style}
#hand .card{contain:layout style}`;document.head.appendChild(st)})();
