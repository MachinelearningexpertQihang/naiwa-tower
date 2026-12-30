{let on=0;const s0=startMatch;startMatch=function(o){s0(o);if(on&&o.mode!=="rally"&&o.mode!=="tut"){on=0;G.en[0]=100;try{UIc("energy")}catch(e){}}};
/* 擂台输了：看完接着打这一场，一轮一次 */
const e0=UI.enEnd;UI.enEnd=function(w){const t=this;if(w===0||t.adR===t.en0+1||!t.en0)return e0.call(t,w);if(!AD.offer({head:"擂台输了",desc:"看完一段广告，这一场重打，前面赢的 "+t.en0+" 场还算数。",btn:"看完，重打这一场",ok(){t.adR=t.en0+1;t.endless(t.en0)},no(){e0.call(t,w)}}))e0.call(t,w)};
window.ADC={n:4,at:"left:10px;bottom:350px",home:()=>UI.scr==="home"&&!on&&S.wins>0&&!document.querySelector("#pop").className,txt:()=>"下一场大招先攒满",ok(){on=1;return"下一场开球就能放大招"}}}
