/* 满了：看完清掉最上面几只，一局一次 */
{let used=0;const g0=gameOver,r0=restart;restart=function(){used=0;return r0.apply(this,arguments)};gameOver=function(){if(used)return g0();used=1;state="wait";if(!AD.offer({head:"满啦",desc:"看完一段广告，清掉最上面的几只，接着放。这一局只有一次。",btn:"看完，清出地方",ok(){const L=balls.filter(b=>!b.held&&!b.dead).sort((a,b)=>b.y-a.y).slice(0,Math.max(4,Math.ceil(balls.length*.35)));for(const b of L)kill(b);balls=balls.filter(b=>!b.dead);dangerT=0;state="play"},no(){g0()}})){g0()}};
window.ADC={}}
