const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:720}});const p=await ctx.newPage();
await p.goto('http://localhost:8796/index.html');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('nwt-meta',JSON.stringify({tut:1,trainBase:1,train:{kungfu:1},memo:{naiwa:1,kungfu:1}}))});await p.reload();await p.waitForTimeout(5000);
await p.evaluate(()=>{const b=document.getElementById('boot');if(b)b.remove()});
const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setVirtualTimePolicy',{policy:'pause'});
const adv=ms=>new Promise(r=>{cdp.once('Emulation.virtualTimeBudgetExpired',r);cdp.send('Emulation.setVirtualTimePolicy',{policy:'advance',budget:ms})});
const sync=process.argv[2]==='sync';
await p.evaluate(()=>heroSelect());
for(let i=0;i<36;i++){await adv(33.3);if(sync)await p.evaluate(()=>{const now=performance.now();for(const a of document.getAnimations()){if(a.__v0==null)a.__v0=now-(a.currentTime||0);if(a.playState!=="finished"){a.pause();a.currentTime=now-a.__v0}}})}
const info=await p.evaluate(()=>document.getAnimations().map(a=>a.animationName||a.transitionProperty||'?').slice(0,10).join(',')+' | '+getComputedStyle(document.getElementById('heroSel')).opacity+' vis '+getComputedStyle(document.getElementById('heroSel')).visibility);
const s=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:70});fs.writeFileSync('vt_'+(sync?'s':'n')+'.jpg',Buffer.from(s.data,'base64'));console.log(info);await b.close()})();
