/* ===================== 百度版补丁（只在百度包里加载，最后一个加载）=====================
   1. 去掉赞助码、排行榜、云存档入口，以及所有引导去其他平台的文字（游戏里、信箱、更新说明、分享图）
   2. 底部 86px 安全区在 baidu_safe.js 里
   3. 存档只存在本机 */
(function(){
 window.BAIDU_BUILD=1;
 var BAD=/B\u7ad9|b\u7ad9|\u54d4\u54e9|bili\u0062ili|\u8d5e\u8d4f|扫一扫|扫左边的码|Toy 里/;
 var HIDE=(window.BAIDU_HIDE||[]).concat(["#tZs","#zsBtn",".tRank","#tRank","#stCloud",".cloudSt","#cloudSt","#sCloud","#dyList","#shDl","#mnCloud"]);
 try{var st=document.createElement("style");st.textContent=HIDE.join(",")+"{display:none!important}";document.head.appendChild(st)}catch(e){}
 var REPL=[[/每天只有第一局算进日榜。?/g,""],[/[（(][^（）()]*(B\u7ad9|b\u7ad9|Toy)[^（）()]*[）)]/g,""]];
 function fixText(s){REPL.forEach(function(r){s=s.replace(r[0],r[1])});return s}
 function cleanNode(t){var v=t.nodeValue;if(!v)return;var v2=fixText(v);if(v2!==v){t.nodeValue=v2;v=v2}if(!BAD.test(v))return;
  var el=t.parentElement;if(!el)return;var blk=el.closest("p,li,small,em,h4,label,.mlI,.tPlay,.lbMsg,.ltSig")||el;
  if(blk.id==="stage"||blk===document.body){t.nodeValue=v.replace(/[^。！，、\n]*(B\u7ad9|b\u7ad9|\u8d5e\u8d4f)[^。！\n]*[。！]?/g,"");return}
  blk.remove()}
 function walk(n){if(!n)return;if(n.nodeType===3){cleanNode(n);return}if(n.nodeType!==1)return;if(n.tagName==="SCRIPT"||n.tagName==="STYLE")return;
  var w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT,null),a=[],x;while((x=w.nextNode()))if(x.nodeValue&&(BAD.test(x.nodeValue)||/日榜|（|\(/.test(x.nodeValue)))a.push(x);a.forEach(cleanNode)}
 function start(){walk(document.body);try{new MutationObserver(function(ms){ms.forEach(function(m){if(m.type==="characterData")cleanNode(m.target);else m.addedNodes&&m.addedNodes.forEach(walk)})}).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}}
 if(document.body)start();else addEventListener("DOMContentLoaded",start);
 // 分享图（canvas）上的文字
 try{var ft=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s){if(typeof s==="string"&&BAD.test(s)){arguments[0]=/奶蛙之塔/.test(s)?"奶蛙工作室":"奶蛙工作室"}return ft.apply(this,arguments)}}catch(e){}
})();
