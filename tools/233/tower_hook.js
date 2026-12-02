/* 奶蛙之塔 · 233 内购：免费 1 局，第 2 局起要完整版（只拦开新局；继续存档、回忆战不拦） */
{const _n=newRun;newRun=function(){try{if(window.IAP233){const a=arguments,t=this;if(!IAP233.pass(()=>_n.apply(t,a),()=>{try{closeOv()}catch(e){}try{titleScreen()}catch(e){}}))return}}catch(e){}return _n.apply(this,arguments)}}
/* 看广告复活：战斗里倒下时弹窗，回一半生命接着打，每局一次（木桩、斗兽场、回忆战不算） */
{const _lo=lose;let wait=null;lose=function(){try{if(wait)return wait;if(window.IAA233&&IAA233.supported()&&S&&B&&!B.over&&S.hp<=0&&!S.adRev&&!S.dummy&&!S.arena&&B.kind!=="R"&&!S.noSave){S.adRev=1;busy=true;const a=arguments,t=this;
 wait=new Promise(res=>IAA233.revive({desc:"你倒下了……",once:"这一局只有一次机会",ok:()=>{wait=null;busy=false;S.hp=Math.max(1,Math.round(S.max*.5));try{renderTop();renderBattle();sfx("levelup")}catch(e){}try{saveRun()}catch(e){}res()},
  no:()=>{wait=null;busy=false;res(_lo.apply(t,a))}}));return wait}}catch(e){}return _lo.apply(this,arguments)}}
