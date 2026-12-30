/* 看广告复活：这一关没打过、要输的时候弹窗，这一关重打一次，每局一次（新手教程不算） */
{const _go=gameOver;gameOver=function(){try{if(window.IAA233&&IAA233.supported()&&G&&!G.adRev&&!G.tut){G.adRev=1;const a=arguments,t=this;
 IAA233.revive({desc:`没打过 ${G.foe&&G.foe.n||"对手"}……`,once:"这一局只有一次机会，这一关会从头重打",ok:()=>{try{closeOv()}catch(e){}startBlind()},no:()=>_go.apply(t,a)});return}}catch(e){}return _go.apply(this,arguments)}}
window.ADC={};
