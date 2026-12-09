/* 百度版：最先加载。手机上让出屏幕底部 86px（端返回按钮和 Home 指示条的位置，按规范不能放按钮和核心文字）：
   游戏读到的窗口高度少 86px，页面主体也缩到这条线以上，全屏层都以页面主体为准 */
(function(){var touch=false;try{touch=matchMedia("(pointer:coarse)").matches||("ontouchstart" in window)}catch(e){}
 if(!touch)return;var SB=86;window.BAIDU_SAFE_BOTTOM=SB;var cut=function(v){return v>0?Math.max(240,v-SB):v};
 try{var d=Object.getOwnPropertyDescriptor(window,"innerHeight")||Object.getOwnPropertyDescriptor(Window.prototype,"innerHeight");var g=d.get;Object.defineProperty(window,"innerHeight",{configurable:true,get:function(){return cut(g.call(window))}})}catch(e){}
 try{var vv=window.visualViewport;if(vv){var vd=Object.getOwnPropertyDescriptor(VisualViewport.prototype,"height");Object.defineProperty(vv,"height",{configurable:true,get:function(){return cut(vd.get.call(vv))}})}}catch(e){}
 try{var de=document.documentElement,cd=Object.getOwnPropertyDescriptor(Element.prototype,"clientHeight");Object.defineProperty(de,"clientHeight",{configurable:true,get:function(){return cut(cd.get.call(de))}})}catch(e){}
 var st=document.createElement("style");st.textContent="html{background:#000;height:100%}body{position:fixed!important;left:0!important;right:0!important;top:0!important;bottom:auto!important;height:calc(100% - "+SB+"px)!important;min-height:0!important;margin:0!important;overflow:hidden!important;transform:translateZ(0)}";
 (document.head||document.documentElement).appendChild(st)})();
