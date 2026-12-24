// 支线：海图、开战页、剧情、打赢后。先开 8960；node tools/sideshots.cjs
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}),p=await(await b.newContext({viewport:{width:960,height:540}})).newPage(),er=[];p.on('pageerror',e=>er.push(e.message));let n=0;const sh=()=>p.screenshot({path:`/tmp/yz/sd_${n++}.jpg`,type:'jpeg',quality:86}),ck=(t,v)=>console.log(v?'✓':'✗',t);
await p.goto('http://127.0.0.1:8960/index.html');await p.waitForFunction(()=>window.__G,null,{timeout:60000});await p.evaluate(()=>{window.__hold=1;window.S_=n=>{for(let i=0;i<n*60;i++){G.stop=0;G.slow=1;step(1/60);G.t+=1/60;G.shake=0;G.flash=0;__G.fire()}render()};window.LP=c=>new Promise(r=>{SAVE.ch=c;loadPack(c,()=>{CM.ch=c;CN=CHN(c);r()})})});
for(const[c,k,nd,need]of[[1,'pirate','cove','sea'],[2,'gdragon','nest','dragon']]){await p.evaluate(async([c,need])=>{SAVE.diff=1;SAVE.pg=[{},{},{},{}];const i=FLOWK.indexOf(need);FLOWK.slice(0,i).forEach(q=>SAVE.pg[1][q]='A');await LP(c);mapEnter();S_(.5)},[c,need]);
ck(k+' 没到时候不出现',await p.evaluate(k=>!nOpen(k),k));await p.evaluate(need=>{SAVE.pg[1][need]='A';CM.last='';mapEnter();S_(1)},need);ck(k+' 打赢后出现',await p.evaluate(k=>nOpen(k),k));ck('主线照样往下走',await p.evaluate(()=>nextK(CM.ch)!=='pirate'));
await p.evaluate(nd=>{const n=CN.find(q=>q.k===nd);CM.sel=nd;CM.tcam=CM.cam=Math.max(0,Math.min(MX0-VW,n.x-VW/2));S_(2.4)},nd);await sh();await p.evaluate(nd=>{openCard(CN.find(q=>q.k===nd));S_(1.4)},nd);await sh();
await p.evaluate(k=>{CM.card=null;startScene(ST1[k].post,CN.find(q=>q.s&&q.s.includes(k)).bg,k,()=>{});SCN.i=1;S_(1.6)},k);await sh();
await p.evaluate(k=>{startFight(k);S_(4);G.fightT=70;winFight();S_(2.4)},k);await sh();ck('记上成绩',await p.evaluate(k=>!!SAVE.pg[1][k],k));await p.evaluate(()=>{afterWin();S_(.2);SCN.i=SCN.L.length-1;SCN.t=99;PR.jump=true;step(1/60);PR.jump=false;S_(.4)});ck('回到海图',await p.evaluate(()=>G.mode==='chart'))}
console.log('报错',er);await b.close();require('child_process').execSync(`python3 -c "
import cv2,numpy as np
I=[cv2.resize(cv2.imread(f'/tmp/yz/sd_{i}.jpg'),(800,450)) for i in range(8)]
cv2.imwrite('/tmp/yz/sd.jpg',np.vstack([np.hstack([I[i],I[i+4]]) for i in range(4)]))"`)})()
