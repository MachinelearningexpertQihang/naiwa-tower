/* 只能在 B站 App 里玩（只打进 B站 包；233/TapTap 包里没有这个文件）
   微信/QQ/微博/钉钉/支付宝里打开直接挡住；其他浏览器等 6 秒还没有 B站 环境也挡住 */
window.BILI_LINE="B站搜索<b>乔乔 奶蛙工作室</b>、<b>龙井茉莉 奶蛙工作室</b>，继续关注我们。";
document.documentElement.classList.add("bili");   // B站 顶上有一条自己的栏（作者、分享、关闭），界面整体往下让
(function(){
 function block(why){if(document.getElementById("biliOnly"))return;try{window.BILI_BLOCK=true}catch(e){}
  var d=document.createElement("div");d.id="biliOnly";
  d.style.cssText="position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;background:radial-gradient(circle at 50% 35%,#3a2a4a,#120c18);color:#fff;font-family:FP,sans-serif;text-align:center;touch-action:none";
  d.innerHTML='<div style="font-size:30px;line-height:1.5">请在<br><span style="font-size:46px;color:#fb7299">B站 App</span><br>里打开</div>'+
   '<div style="font-size:16px;line-height:1.8;color:#e8d4b8">'+why+'<br>打开 B站 App → 搜索「奶蛙挤挤乐」<br>或者在 UP 主主页的「小游戏」里找到它</div>';
  ["touchstart","touchmove","click","keydown"].forEach(function(t){d.addEventListener(t,function(e){e.stopPropagation();e.preventDefault()},{passive:false})});
  (document.body||document.documentElement).appendChild(d);try{window.music&&music.stop()}catch(e){}}
 var ua=navigator.userAgent||"";
 if(/MicroMessenger|QQ\/|MQQBrowser|Weibo|DingTalk|AlipayClient/i.test(ua)){if(document.body)block("这个游戏只能在 B站 里玩～");else document.addEventListener("DOMContentLoaded",function(){block("这个游戏只能在 B站 里玩～")});return}
 setTimeout(function(){if(!(window.toy&&typeof toy.getAuthorRelation==="function"))block("没有检测到 B站 环境～")},6000);
 /* 游戏开始后才挡的情况：每帧都停住 */
 setInterval(function(){if(document.getElementById("biliOnly")){window.BILI_BLOCK=true}},500);
})();
