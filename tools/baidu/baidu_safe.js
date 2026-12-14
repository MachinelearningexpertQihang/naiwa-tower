/* 百度版（复审后新规范）：端内全面屏，返回键在右上角。
   最先加载：顶部让出「刘海/灵动岛 + 返回键那一行」，游戏画面从这条线以下开始；底部不再留黑边。
   顶部这条用游戏自己的底色填上，不是黑条 */
(function(){var touch=false;try{touch=matchMedia("(pointer:coarse)").matches||("ontouchstart" in window)}catch(e){}
 if(!touch)return;
 var inset=0;try{var p=document.createElement("div");p.style.cssText="position:fixed;top:0;left:0;height:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden";document.documentElement.appendChild(p);inset=p.getBoundingClientRect().height||0;p.remove()}catch(e){}
 var TOP=Math.round(Math.max(inset,44)+44);window.BAIDU_SAFE_TOP=TOP;
 var cut=function(v){return v>0?Math.max(240,v-TOP):v};
 try{var d=Object.getOwnPropertyDescriptor(window,"innerHeight")||Object.getOwnPropertyDescriptor(Window.prototype,"innerHeight");var g=d.get;Object.defineProperty(window,"innerHeight",{configurable:true,get:function(){return cut(g.call(window))}})}catch(e){}
 try{var vv=window.visualViewport;if(vv){var vd=Object.getOwnPropertyDescriptor(VisualViewport.prototype,"height");Object.defineProperty(vv,"height",{configurable:true,get:function(){return cut(vd.get.call(vv))}})}}catch(e){}
 try{var de=document.documentElement,cd=Object.getOwnPropertyDescriptor(Element.prototype,"clientHeight");Object.defineProperty(de,"clientHeight",{configurable:true,get:function(){return cut(cd.get.call(de))}})}catch(e){}
 var st=document.createElement("style");st.textContent="html{height:100%;background:var(--bdTop,#1C1A17)}body{position:fixed!important;left:0!important;right:0!important;top:"+TOP+"px!important;bottom:0!important;height:auto!important;min-height:0!important;margin:0!important;overflow:hidden!important;transform:translateZ(0)}";
 (document.head||document.documentElement).appendChild(st);
 /* 顶部那条的颜色跟游戏底色走 */
 var tint=function(){try{var b=getComputedStyle(document.body);var c=b.backgroundColor;if(c&&c!=="rgba(0, 0, 0, 0)"&&!window.BAIDU_TOP_COLOR)document.documentElement.style.setProperty("--bdTop",c);if(window.BAIDU_TOP_COLOR)document.documentElement.style.setProperty("--bdTop",window.BAIDU_TOP_COLOR)}catch(e){}};
 document.addEventListener("DOMContentLoaded",tint);window.addEventListener("load",tint);
 /* 让 viewport 铺满到刘海下 */
 var fixVp=function(){var m=document.querySelector('meta[name="viewport"]');if(m&&!/viewport-fit/.test(m.content))m.content+=",viewport-fit=cover"};fixVp();document.addEventListener("DOMContentLoaded",fixVp)})();
