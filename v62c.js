/* ===================== 奶蛙之塔 6.2：黑骑士皮肤 / 流畅模式 =====================
   需要先加载 img_skin.js（kn_dark 图）；本文件放在 v60.js 之后 */

/* ---------- 1. 骑士奶蛙皮肤：原版 / 黑骑士 ----------
   只换图库里 "kn" 这一张：选主角、战斗立绘、头像、过场、标题页都跟着变 */
const SKINS={knight:[{id:"orig",n:"原版"},{id:"dark",n:"黑骑士",img:"kn_dark"}]};
const KN_ORIG=(window.__NWT_IMG||{}).kn;
function skinOf(h){try{return ((M&&M.skin)||{})[h]||"orig"}catch(e){return"orig"}}
function skinApply(){try{const W=window.__NWT_IMG;if(!W||!KN_ORIG)return;const want=skinOf("knight")==="dark"&&W.kn_dark?W.kn_dark:KN_ORIG;
 if(W.kn!==want){W.kn=want;try{delete IMG_CACHE.kn}catch(e){}}}catch(e){}}
function skinSet(h,id){try{M.skin=M.skin||{};M.skin[h]=id;saveMeta()}catch(e){}skinApply()}
skinApply();
{const _hs=heroSelect;heroSelect=function(){skinApply();const r=_hs.apply(this,arguments);try{
 const i=HEROES.findIndex(h=>h.id==="knight"),H=HEROES[i];const card=document.querySelectorAll("#heroSel .hcard")[i];
 if(card&&H&&H.on&&W_skinReady()){const pic=card.querySelector(".pic");if(pic&&!pic.querySelector(".skinSel")){const box=document.createElement("div");box.className="skinSel";
  const draw=()=>{const cur=skinOf("knight");box.innerHTML=SKINS.knight.map(s=>`<button class="${s.id===cur?"on":""}" data-s="${s.id}">${s.n}</button>`).join("");
   box.querySelectorAll("button").forEach(b=>b.onclick=ev=>{ev.stopPropagation();skinSet("knight",b.dataset.s);try{sfx("click")}catch(e){}const im=pic.querySelector("img");if(im)im.src=IMG("kn");draw()})};
  draw();pic.appendChild(box)}}}catch(e){console.warn(e)}return r}}
function W_skinReady(){return !!((window.__NWT_IMG||{}).kn_dark&&KN_ORIG)}
{const _nr=newRun;newRun=function(){skinApply();return _nr.apply(this,arguments)}}
{const _ts=titleScreen;titleScreen=function(){skinApply();return _ts.apply(this,arguments)}}

/* ---------- 2. 画质：流畅 / 高清 ----------
   原来有两套开关（game.js 按设备加 html.lite、ss55 的 LITE.on 另记一份），设置里的字和实际状态会对不上。
   现在只认一个：localStorage "nwt-fx"（lite / full）。没选过：手机默认流畅，电脑默认高清。 */
const FX_TOUCH=(()=>{try{return matchMedia("(pointer:coarse)").matches||/Android|iPhone|iPad|Mobile|BiliApp|baiduboxapp|swan/i.test(navigator.userAgent)}catch(e){return false}})();
function fxMode(){let v=null;try{v=localStorage.getItem("nwt-fx")}catch(e){}if(v==="full"||v==="lite")return v;
 try{if(M&&M.lite==="off")return"full";if(M&&(M.lite==="on"||M.lite==="auto"))return"lite"}catch(e){}return FX_TOUCH?"lite":"full"}
function fxApply(m,save){const on=m==="lite";document.documentElement.classList.toggle("lite",on);try{LITE.on=on}catch(e){}
 if(save){try{localStorage.setItem("nwt-fx",m)}catch(e){}try{M.lite=on?"on":"off";saveMeta()}catch(e){}}}
fxApply(fxMode(),false);
// 卡顿时自动切流畅（ss55 里的监测）也记到同一个地方
{const _ls=liteSet;liteSet=function(on,auto){const r=_ls.apply(this,arguments);try{localStorage.setItem("nwt-fx",on?"lite":"full")}catch(e){}return r}}
{const _set=settings;settings=function(){const r=_set.apply(this,arguments);try{const row=document.querySelector("#ov .modal .row");if(!row)return r;
 const old=document.getElementById("sLite");if(old)old.remove();if(document.getElementById("sFx"))return r;
 const box=document.createElement("div");box.className="fxRow";box.id="sFx";
 const draw=()=>{const m=fxMode();box.innerHTML=`<span>画质</span><button class="btn sm ${m==="lite"?"":"ghost"}" data-m="lite">流畅</button><button class="btn sm ${m==="full"?"":"ghost"}" data-m="full">高清</button>`;
  box.querySelectorAll("button").forEach(b=>b.onclick=()=>{fxApply(b.dataset.m,true);try{sfx("click")}catch(e){}draw()})};
 draw();row.insertBefore(box,row.firstChild)}catch(e){console.warn(e)}return r}}
