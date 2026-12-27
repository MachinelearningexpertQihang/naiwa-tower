/* 小红书小工具：最先加载。没有网络请求；存档写进小红书的 Storage（xhs.miniTool），启动前先读回来 */
window.P_="";(function(){
try{var P=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;if(P&&!P.roundRect)P.roundRect=function(x,y,w,h,r){r=Array.isArray(r)?r[0]:r||0;r=Math.max(0,Math.min(+r||0,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()}}catch(e){}
if(!Array.prototype.at)Object.defineProperty(Array.prototype,"at",{value:function(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i]},configurable:true,writable:true});
if(!Array.prototype.flat)Object.defineProperty(Array.prototype,"flat",{value:function(d){d=d===undefined?1:d;return d<1?this.slice():this.reduce(function(a,b){return a.concat(Array.isArray(b)?b.flat(d-1):b)},[])},configurable:true,writable:true});
if(!Array.prototype.flatMap)Object.defineProperty(Array.prototype,"flatMap",{value:function(f,t){return this.map(f,t).flat()},configurable:true,writable:true});
if(!Object.fromEntries)Object.fromEntries=function(L){var o={};Array.from(L).forEach(function(e){o[e[0]]=e[1]});return o};
if(!String.prototype.matchAll)String.prototype.matchAll=function(r){var g=new RegExp(r.source,r.flags),o=[],m;while(m=g.exec(this))o.push(m);return o};
if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){return this.split(a).join(typeof b==="function"?b(a):b)};
if(!window.globalThis)window.globalThis=window;if(!window.queueMicrotask)window.queueMicrotask=function(f){Promise.resolve().then(f)};
if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild);this.append.apply(this,arguments)};
if(!Promise.allSettled)Promise.allSettled=function(L){return Promise.all(Array.from(L).map(function(p){return Promise.resolve(p).then(function(v){return{status:"fulfilled",value:v}},function(e){return{status:"rejected",reason:e}})}))};
var MT=window.xhs&&window.xhs.miniTool,K="__KEY__",M={},ok=false,tm=0,dirty=false;
/* 游戏里照旧用 localStorage 的写法，底下换成内存 + 小红书 Storage。没读成功之前不写，免得空档盖掉老档 */
function flush(){tm=0;if(!dirty||!ok||!MT||!MT.setStorage)return;dirty=false;try{var p=MT.setStorage({key:K,data:JSON.stringify(M)});p&&p.catch&&p.catch(function(){dirty=true})}catch(e){dirty=true}}
function mark(){dirty=true;if(!tm)tm=setTimeout(flush,700)}
var LS={getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(M,k)?M[k]:null},setItem:function(k,v){M[String(k)]=String(v);mark()},removeItem:function(k){delete M[k];mark()},clear:function(){M={};mark()},key:function(i){return Object.keys(M)[i]||null},get length(){return Object.keys(M).length}};
var native=!!MT;if(native){try{Object.defineProperty(window,"localStorage",{configurable:true,value:LS})}catch(e){}}else{try{window.localStorage.getItem("x")}catch(e){try{Object.defineProperty(window,"localStorage",{configurable:true,value:LS})}catch(_){}}}
document.addEventListener("visibilitychange",function(){if(document.hidden)flush()});window.addEventListener("pagehide",flush);
/* 先读档再开游戏：index.html 里只有这一个脚本，读完再按顺序装其他的 */
function boot(){var L=window.__FILES||[],i=0;function nx(){if(i>=L.length){try{window.dispatchEvent(new Event("load"))}catch(e){}return}var s=document.createElement("script");s.src="./"+L[i++];s.async=false;s.onload=nx;s.onerror=nx;document.body.appendChild(s)}nx()}
var went=false;function go(){if(went)return;went=true;boot()}
function start(){if(!native||!MT.getStorage){ok=!native;return go()}var n=0;(function rd(){var done=false,t=setTimeout(function(){if(!done){done=true;bad()}},2500);function bad(){if(++n<3)return rd();go()}try{Promise.resolve(MT.getStorage({key:K})).then(function(r){if(done)return;done=true;clearTimeout(t);try{if(r&&r.data){var o=JSON.parse(r.data);for(var k in o)if(!(k in M))M[k]=o[k]}ok=true}catch(e){}go()},function(){if(done)return;done=true;clearTimeout(t);bad()})}catch(e){if(!done){done=true;clearTimeout(t);bad()}}})()}
/* 顶部让出状态栏和胶囊按钮 */
var touch=false;try{touch=matchMedia("(pointer:coarse)").matches||("ontouchstart" in window)}catch(e){}var WI=null;
function inset(s){try{var p=document.createElement("div");p.style.cssText="position:fixed;top:0;height:0;padding-top:env(safe-area-inset-"+s+",0px);visibility:hidden";document.documentElement.appendChild(p);var h=p.getBoundingClientRect().height||0;p.remove();return h}catch(e){return 0}}
window.SAFE=function(){var port=innerHeight>innerWidth,t=touch&&port?Math.round(Math.max(inset("top"),innerHeight<700?20:44)+48):0;if(WI&&port){var c=WI.menuButtons&&(WI.menuButtons.capsule||WI.menuButtons.share||WI.menuButtons.back);if(c&&c.bottom>0&&c.bottom<200)t=Math.round(c.bottom+8)}document.documentElement.style.setProperty("--sat",t+"px");return{t:t,i:inset("top"),b:touch?inset("bottom"):0}};SAFE();addEventListener("resize",SAFE);
try{MT&&MT.getWindowInfo&&Promise.resolve(MT.getWindowInfo()).then(function(r){WI=r&&r.data||r;SAFE();window.dispatchEvent(new Event("resize"))},function(){})}catch(e){}
document.addEventListener("contextmenu",function(e){e.preventDefault()});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
