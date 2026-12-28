/* 旧手机内核没有 roundRect / at：没有就补上，不然画布会全黑卡住（冒险队弹珠台 12-22 踩过） */
(function(){try{var P=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;if(P&&!P.roundRect)P.roundRect=function(x,y,w,h,r){r=Array.isArray(r)?r[0]:r||0;r=Math.max(0,Math.min(+r||0,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()}}catch(e){}if(!Array.prototype.at)Array.prototype.at=function(n){n=Math.trunc(n)||0;return this[n<0?this.length+n:n]}})();
/* 只进 B站 包：1) 顶部安全区  2) 只能在 B站 里玩
   竖屏时 B站 把网页铺到状态栏（灵动岛）底下，下面还压着一排「头像 + 游戏/分享/关闭」胶囊，高约 46px，所以顶部要让出 状态栏 + 50 */
(function(){var SF=0,BAR=50;
 function env(){try{var p=document.createElement("div");p.style.cssText="position:fixed;top:0;height:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden";document.documentElement.appendChild(p);var h=p.getBoundingClientRect().height||0;p.remove();return h}catch(e){return 0}}
 var ua=navigator.userAgent||"",bili=/bili/i.test(ua),phone=/iphone|android|mobile/i.test(ua),dev=/^(localhost|127\.|\[::1\])/.test(location.host);
 window.SAFE=function(){var t=Math.max(env(),SF);
  /* 安卓有的机型两个数都是 0，但网页其实铺满到顶：屏幕高和网页高差得不多就按 30 算 */
  if(!t&&phone&&bili&&innerHeight>innerWidth&&screen.height-innerHeight<130)t=30;
  /* 有的安卓机报回来的高度已经把那排胶囊算进去了（90 多）：不能再加一遍，12-27 台球比分条被推到球桌中间就是这个 */var s=t>0?Math.round(t>=70?t+4:t+BAR):0;document.documentElement.style.setProperty("--sat",s+"px");return{t:s,b:0}};
 function got(st){var a=st&&st.safeArea;if(a&&a.top!==SF){SF=+a.top||0;dispatchEvent(new Event("resize"))}}
 function hook(){var t=window.toy;if(!t)return false;try{if(t.onContainerChange)t.onContainerChange(got)}catch(e){}try{if(t.getContainerState)Promise.resolve(t.getContainerState()).then(got,function(){})}catch(e){}return true}
 var n=0,iv=setInterval(function(){if(hook()||++n>30)clearInterval(iv)},300);[400,1500].forEach(function(ms){setTimeout(function(){dispatchEvent(new Event("resize"))},ms)});
 /* 只拦「确定不在 B站」的：微信、QQ、微博等 App，或者一直等不到 B站 SDK。
    别用 getContainerState 判断：它只有手机 App 里能用，电脑网页版 B站 一调就报错，会把正常玩家拦在外面（12-22 线上踩过） */
 var d=null;function block(){if(d)return;d=document.createElement("div");d.id="bz";d.innerHTML='<img src="img/naiwa.webp" alt=""><h1>请到 B站 里玩</h1><p>打开 B站 App，搜「奶蛙 深渊之下」</p><a href="https://search.bilibili.com/all?keyword=奶蛙 深渊之下">去 B站 打开</a>';["pointerdown","touchstart","click"].forEach(function(e){d.addEventListener(e,function(v){v.stopPropagation()})});document.body.appendChild(d)}
 if(/MicroMessenger|QQ\/|MQQBrowser|Weibo|DingTalk|AlipayClient/i.test(ua)&&!bili){document.body?block():document.addEventListener("DOMContentLoaded",block);return}
 /* 网址或外层页面就是 bilibili.com：一定在 B站 里，永远不拦（用户 12-22 20:28：不许再误拦） */
 var onB=/(^|\.)(bilibili\.com|bilibili\.cn|biligame\.com|hdslb\.com|b23\.tv)$/i,inB=onB.test(location.hostname);try{var ao=location.ancestorOrigins;for(var ai=0;ao&&ai<ao.length;ai++)if(onB.test(new URL(ao[ai]).hostname))inB=true;if(document.referrer&&onB.test(new URL(document.referrer).hostname))inB=true}catch(e){}
 if(!bili&&!dev&&!inB)setTimeout(function(){if(window.toy)return;block();var k=setInterval(function(){if(window.toy&&d){d.remove();d=null;clearInterval(k)}},500)},9000);
})();
