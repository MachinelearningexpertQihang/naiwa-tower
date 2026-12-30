/* 被淘汰：看完从这一轮重打，不用从第一轮来 */
{const r0=res;res=function(w){const m=MODE;if(!w||m.tour==null||!m.r||!AD.offer({head:"被淘汰了",desc:"看完一段广告，从"+TOUR[m.tour].rd[m.r]+"重新打，不用从头来。",btn:"看完，重打这一轮",ok(){S.t=m.tour;S.r=m.r;S.fr=[0,0];S.g=null;save();play(m.tour)},no(){r0(w)}}))r0(w)}}
/* 首页：下一场比赛瞄准线长一截 */
{let on=0;const a0=AIM_;try{const sf=startFrame;startFrame=function(m){if(on&&!m.solo){on=0;window.AIMX=1}else if(!m.fr||m.fr[0]+m.fr[1]===0)window.AIMX=0;return sf.apply(this,arguments)}}catch(e){}
 window.ADC={n:4,at:"left:12px;bottom:12px",home:()=>ph==="home"&&!on&&S.fw+S.fl>0&&!document.querySelector("#pg").className,txt:()=>"瞄准线加长",ok(){on=1;return"下一场瞄准线长一截"}}}
