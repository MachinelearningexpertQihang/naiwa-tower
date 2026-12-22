/* 电脑端横向滑动（2.6.3）：所有能横着滑的地方，鼠标按住能拖、滚轮能滚、Shift 不用按；手机照旧用手指滑 */
(function(){
 function box(e){for(var n=e.target;n&&n.nodeType===1&&n!==document.body;n=n.parentNode){if(n.scrollWidth>n.clientWidth+4){var o=getComputedStyle(n).overflowX;if(o==="auto"||o==="scroll")return n}}return null}
 function k(b){var w=b.getBoundingClientRect().width;return w&&b.offsetWidth?w/b.offsetWidth:1}   /* 舞台整体缩放过，鼠标距离要换算 */
 var b=null,x0=0,s0=0,mv=0,kill=0;
 document.addEventListener("pointerdown",function(e){mv=0;b=null;if(e.pointerType!=="mouse"||e.button)return;b=box(e);if(b){x0=e.clientX;s0=b.scrollLeft}},true);
 document.addEventListener("pointermove",function(e){if(!b||e.pointerType!=="mouse")return;if(!(e.buttons&1)){b=null;return}var d=e.clientX-x0;if(!mv&&Math.abs(d)<7)return;mv=1;b.scrollLeft=s0-d/k(b);b.style.cursor="grabbing";e.preventDefault()},true);
 document.addEventListener("pointerup",function(){if(b)b.style.cursor="";if(b&&mv){kill=1;setTimeout(function(){kill=0},60)}b=null},true);
 document.addEventListener("click",function(e){if(kill){kill=0;e.stopPropagation();e.preventDefault()}},true);   /* 拖完松手不算点击 */
 document.addEventListener("dragstart",function(e){if(box(e))e.preventDefault()},true);
 document.addEventListener("wheel",function(e){if(e.ctrlKey)return;var q=box(e);if(!q||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;for(var n=e.target;n&&n!==q;n=n.parentNode)if(n.scrollHeight>n.clientHeight+4&&/auto|scroll/.test(getComputedStyle(n).overflowY))return;var u=e.deltaMode===1?30:e.deltaMode===2?300:1,p=q.scrollLeft;q.scrollLeft=p+e.deltaY*u/k(q);if(q.scrollLeft!==p)e.preventDefault()},{passive:false});
 /* 电脑上露出滚动条，看得出后面还有 */
 var s=document.createElement("style");s.textContent="@media (hover:hover) and (pointer:fine){.shop,.dBar,.lane,.pkRow,.exTabs,.tabs{scrollbar-width:thin!important;scrollbar-color:#e0a030 rgba(0,0,0,.15);cursor:grab}.pkRow::-webkit-scrollbar{display:block!important;height:8px}}";document.head.appendChild(s)})();
