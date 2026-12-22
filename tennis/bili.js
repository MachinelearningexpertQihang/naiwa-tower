/* 只进 B站 包：1) 顶部安全区  2) 只能在 B站 里玩
   竖屏时 B站 把网页铺到状态栏（灵动岛）底下，下面还压着一排「头像 + 游戏/分享/关闭」胶囊，高约 46px，所以顶部要让出 状态栏 + 50 */
(function(){var SF=0,BAR=50;
 function env(){try{var p=document.createElement("div");p.style.cssText="position:fixed;top:0;height:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden";document.documentElement.appendChild(p);var h=p.getBoundingClientRect().height||0;p.remove();return h}catch(e){return 0}}
 var ua=navigator.userAgent||"",bili=/bili/i.test(ua),phone=/iphone|android|mobile/i.test(ua),dev=/^(localhost|127\.|\[::1\])/.test(location.host);
 window.SAFE=function(){var t=Math.max(env(),SF);
  /* 安卓有的机型两个数都是 0，但网页其实铺满到顶：屏幕高和网页高差得不多就按 30 算 */
  if(!t&&phone&&bili&&innerHeight>innerWidth&&screen.height-innerHeight<130)t=30;
  var s=t>0?Math.round(t+BAR):0;document.documentElement.style.setProperty("--sat",s+"px");return{t:s,b:0}};
 function got(st){var a=st&&st.safeArea;if(a&&a.top!==SF){SF=+a.top||0;dispatchEvent(new Event("resize"))}}
 function hook(){var t=window.toy;if(!t)return false;try{if(t.onContainerChange)t.onContainerChange(got)}catch(e){}try{if(t.getContainerState)Promise.resolve(t.getContainerState()).then(got,function(){})}catch(e){}return true}
 var n=0,iv=setInterval(function(){if(hook()||++n>30)clearInterval(iv)},300);[400,1500].forEach(function(ms){setTimeout(function(){dispatchEvent(new Event("resize"))},ms)});
 /* 认得出是 B站（App 的 UA、B站 的网址、SDK 能应答）就放行；三样都不是才拦 */
 function okHost(){return /(^|\.)(bilibili\.com|biligame\.com|hdslb\.com|bilivideo\.com|b23\.tv)$/i.test(location.hostname)||/bilibili\.com/i.test(document.referrer)}
 if(!bili&&!dev&&!okHost())setTimeout(function(){var t=window.toy,done=0;function block(){if(done)return;done=1;var d=document.createElement("div");d.id="bz";d.innerHTML='<img src="img/naiwa.webp" alt=""><h1>请到 B站 里玩</h1><p>打开 B站 App，搜「奶蛙网球」</p><a href="https://search.bilibili.com/all?keyword=奶蛙网球">去 B站 打开</a>';["pointerdown","touchstart","click"].forEach(function(e){d.addEventListener(e,function(v){v.stopPropagation()})});document.body.appendChild(d);try{AU.ctx&&AU.ctx.suspend()}catch(e){}}
  if(!t||!t.getContainerState)return block();var tm=setTimeout(block,5000);Promise.resolve(t.getContainerState()).then(function(r){clearTimeout(tm);if(r&&r.viewport)done=1;else block()},function(){clearTimeout(tm);block()})},2500);
})();
