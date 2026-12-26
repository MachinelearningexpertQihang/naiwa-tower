fit();window.DC_=DC;newDay();settleOld();UI.home();CL.init();requestAnimationFrame(frame);
/* 牌子上的字要等字体下好再画 */
{const f='900 80px "NW Black"',go=()=>{if(!window.__gt){window.__gt=1;DC.gates()}};Promise.all(["奶蛙弹珠赛跑终点",...Object.values(PX.MOD).map(m=>m.n)].map(t=>document.fonts?document.fonts.load(f,t):0)).then(go,go);setTimeout(go,3500)}
