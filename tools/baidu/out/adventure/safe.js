/* 全面屏安全区：顶部让出状态栏/灵动岛和右上角返回键那一行，底部 86px 内不放按钮和要看的字；背景照样铺满 */
(function(){var touch=false;try{touch=matchMedia("(pointer:coarse)").matches||("ontouchstart" in window)}catch(e){}
function inset(){try{var p=document.createElement("div");p.style.cssText="position:fixed;top:0;height:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden";document.documentElement.appendChild(p);var h=p.getBoundingClientRect().height||0;p.remove();return h}catch(e){return 0}}
window.SAFE=function(){var t=touch?Math.round(Math.max(inset(),innerHeight<720?20:44)+44):8,R=document.documentElement.style;R.setProperty("--sat",t+"px");R.setProperty("--sab","66px");return{t:t,b:52}};SAFE()})();
