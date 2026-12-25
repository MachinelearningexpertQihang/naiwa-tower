/* 旧手机没有 roundRect：补上 */
window.P_="";
(function(){try{var P=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;if(P&&!P.roundRect)P.roundRect=function(x,y,w,h,r){r=Array.isArray(r)?r[0]:r||0;r=Math.max(0,Math.min(+r||0,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath();return this}}catch(e){}
if(!Array.prototype.at)Object.defineProperty(Array.prototype,"at",{value:function(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i]},configurable:true,writable:true});
/* 存储没授权时 localStorage 一碰就报错：换成放在内存里的，照样能玩 */
try{window.localStorage.getItem("x")}catch(e){var M={};try{Object.defineProperty(window,"localStorage",{configurable:true,value:{getItem:function(k){return k in M?M[k]:null},setItem:function(k,v){M[k]=String(v)},removeItem:function(k){delete M[k]}}})}catch(_){}}
/* 顶部让出状态栏和右上角两个按钮那一行 */
var touch=false;try{touch=matchMedia("(pointer:coarse)").matches||("ontouchstart" in window)}catch(e){}
function inset(s){try{var p=document.createElement("div");p.style.cssText="position:fixed;top:0;height:0;padding-top:env(safe-area-inset-"+s+",0px);visibility:hidden";document.documentElement.appendChild(p);var h=p.getBoundingClientRect().height||0;p.remove();return h}catch(e){return 0}}
window.SAFE=function(){var port=innerHeight>innerWidth,t=touch&&port?Math.round(Math.max(inset("top"),innerHeight<700?20:44)+48):0,R=document.documentElement.style;R.setProperty("--sat",t+"px");return{t:t,i:inset("top"),b:touch?inset("bottom"):0}};SAFE();addEventListener("resize",SAFE);
document.addEventListener("contextmenu",function(e){e.preventDefault()});
/* 声音文件：包里一个个的 mp3，开场后排着队读，用到谁先读谁 */
var C={},Q=[],on=0;function rd(f,ok,no,n){var r=new XMLHttpRequest();r.open("GET","./"+f);r.responseType="arraybuffer";r.onload=function(){r.response&&r.response.byteLength>100?ok(r.response):bad()};r.onerror=bad;function bad(){n<3?setTimeout(function(){rd(f,ok,no,n+1)},500*(n+1)):no()}r.send()}
window.AUF=function(f){if(!C[f])C[f]=new Promise(function(ok,no){rd(f,ok,function(){delete C[f];no(new Error(f))},0)});return C[f].then(function(b){return b.slice(0)})};
window.AUP=function(L){Q=L.slice();function nx(){var f=Q.shift();if(f)AUF(f).then(nx,nx)}addEventListener("load",function(){setTimeout(function(){for(var i=0;i<5;i++)nx()},4000)})}})();
