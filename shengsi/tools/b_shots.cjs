// 拍 25 张开战页、开场、暂停、说明、信箱。node tools/b_shots.cjs
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}),p=await(await b.newContext({viewport:{width:960,height:540}})).newPage(),er=new Set;p.on('pageerror',e=>er.add(e.message+(e.stack||'').split('\n').slice(1,3).join('|')));
await p.goto('http://127.0.0.1:8960/index.html');await p.waitForFunction(()=>window.__G,null,{timeout:60000});await p.evaluate(()=>{window.__hold=1;window.S_=(n,f)=>{for(let i=0;i<n*60;i++){if(f)f(i);step(1/60);G.t+=1/60;G.stop=0;__G.fire()}render()};window.LP=c=>new Promise(r=>loadPack(c,()=>{CM.ch=SAVE.ch=c;CN=CHN(c);r()}));SAVE.diff=1;SAVE.seen0=1;for(const k of FLOWK.concat('pirate','gdragon'))SAVE.pg[1][k]='S'});
const T=[],shot=async f=>{if(f)await p.evaluate(f);const q=`/tmp/yz/b_${T.length}.jpg`;await p.screenshot({path:q,type:'jpeg',quality:88});T.push(q)};
for(const c of[1,2,3]){await p.evaluate(c=>LP(c),c);await p.evaluate(()=>{mapEnter();S_(.5)});if(c===1)await shot();const L=await p.evaluate(()=>CN.flatMap((n,i)=>(n.s||[]).map((k,j)=>[i,j])));for(const[i,j]of L){await p.evaluate(([i,j])=>{openCard(CN[i]);CM.tab=j;CM.tabT=CM.t;S_(1.3)},[i,j]);await shot()}}
await shot(()=>{startFight('dragon');S_(1.1)});await shot(()=>S_(1.4));await shot(()=>{S_(2);go('pause');S_(.2)});await shot(()=>{go('help');S_(.2)});await shot(()=>{go('title');S_(.6);NET.page('mail')});await shot(()=>NET.page('mail',0));
console.log(T.length,[...er]);await b.close();require('child_process').execSync(`python3 - <<'P'
import cv2,numpy as np
F=${JSON.stringify(T)};I=[cv2.resize(cv2.imread(f),(480,270),interpolation=cv2.INTER_AREA) for f in F]
for j in range(0,len(I),20):
    C=I[j:j+20]
    while len(C)%4:C.append(C[0]*0)
    cv2.imwrite('/tmp/yz/B_%d.jpg'%(j//20),np.vstack([np.hstack(C[i:i+4]) for i in range(0,len(C),4)]),[1,85])
P`)})();
