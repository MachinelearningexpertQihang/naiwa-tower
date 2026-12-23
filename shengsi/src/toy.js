/* B 站 Toy：SDK 是异步加载的，等它到了再让容器切成横屏；容器尺寸变了重新适配
   （233 / TapTap 包里没有 SDK，这里什么都不做） */
(function(){let n=0;const go=()=>{const t=window.toy;if(!t){if(++n<60)setTimeout(go,250);return}
 try{if(t.setContainerMode)Promise.resolve(t.setContainerMode({orientation:"landscape",immersive:true})).catch(()=>{})}catch(e){}
 try{if(t.onContainerChange)t.onContainerChange(()=>{fit();setTimeout(fit,300)})}catch(e){}
 setTimeout(fit,300);setTimeout(fit,1200)};go()})();
