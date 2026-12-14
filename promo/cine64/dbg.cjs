const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();const logs=[];p.on('console',m=>logs.push(m.text()));p.on('pageerror',e=>logs.push('ERR '+e.message));
await p.goto('http://localhost:8796/index.html');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('nwt-meta',JSON.stringify({tut:1,trainBase:1,train:{kungfu:1},memo:{naiwa:1,kungfu:1},boss:{blob:{k:1}},pet:{lv:7,candy:0,on:1}}))});await p.reload();await p.waitForTimeout(5000);
for(const code of [
 "gainXP=async()=>{};newRun('kungfu',0);S.act=4;S.pendGrp=['demon'];startCombat('m')",
 "closeOv();heroSelect()",
 "closeOv();delete M.pet;show('none');setBg('title');petHatch()",
 "closeOv();cardReveal(Object.keys(CARDS).filter(k=>CARDS[k].r==='L'),3)",
 "closeCardInfo();closeOv();titleScreen();petPanel()"]){
 await p.evaluate(c=>{try{eval(c)}catch(e){console.log('EX '+e.message)}},code);await p.waitForTimeout(1500);
 logs.push(code.slice(0,30)+' => ov:'+await p.evaluate(()=>{const o=document.querySelector('#ov');return (o&&o.classList.contains('on'))+' '+(o?o.innerText.slice(0,30):'')+' | screens:'+[...document.querySelectorAll('.scr.on,section.on')].map(e=>e.id).join(',')+' ci:'+!!document.querySelector('.ciWrap,.rvWrap,#ci')}))}
console.log(logs.join('\n'));await b.close()})();
