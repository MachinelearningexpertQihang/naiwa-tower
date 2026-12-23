// 拍海图、开战页、对话、吹号、返航。node tools/ui3shots.cjs
const{chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}),p=await(await b.newContext({viewport:{width:960,height:540}})).newPage(),er=new Set;p.on('pageerror',e=>er.add(e.message+(e.stack||'').split('\n').slice(1,3).join('|')));p.on('response',r=>r.status()>399&&er.add(r.status()+' '+r.url()));
await p.goto('http://127.0.0.1:8960/index.html');await p.waitForFunction(()=>window.__G,null,{timeout:60000});await p.evaluate(()=>{window.__hold=1;window.S_=(n,f)=>{for(let i=0;i<n*120;i++){if(f)f(i);step(1/120);G.t+=1/120;G.stop=0;__G.fire()}render()};window.W_=async f=>{while(!f())await new Promise(r=>setTimeout(r,40))}});const T=[];let n=0;const shot=async f=>{if(f)await p.evaluate(f);const q=`/tmp/yz/u_${n++}.jpg`;await p.screenshot({path:q,type:'jpeg',quality:90});T.push(q)};
const all="for(const k of FLOWK)SAVE.pg[d][k]=['A','S','B','A+'][k.length%4];";
await p.evaluate(()=>{SAVE.diff=1;SAVE.pg[1]={brock:'A'};mapEnter();S_(1);openCard(CN[1])});await shot(()=>S_(1.2));await shot(()=>{CM.tab=0;CM.tabT=CM.t;S_(1)});await shot(()=>{openCard(CN[2]);S_(1)});
for(const c of[2,3]){await p.evaluate(async c=>{for(const k of FLOWK)if(chOf(k)<c||c===3&&['hat','count','w7','bishop'].includes(k)||c===2&&['lava','general','w4','duo'].includes(k))SAVE.pg[1][k]='A';SAVE.ch=c;mapEnter();await W_(()=>G.mode==='chart')},c);await shot(()=>{CM.tcam=0;S_(3)});await shot(()=>{CM.tcam=560;S_(3)});await shot(()=>{CM.tcam=MX0-VW;S_(3)});
 if(c===2){await shot(()=>{openCard(CN[1]);S_(1.2)});await shot(()=>{openCard(CN[3]);S_(1.2)});await shot(()=>{openCard(CN[2]);S_(1.2)});await shot(()=>{CM.card=null;startFight('duo');SCN.po='tired';startScene(ST1.duo.post,'gears','duo',()=>{});SCN.i=1;S_(1.5)})}
 else{await shot(()=>{openCard(CN[1]);S_(1.2)});await shot(()=>{openCard(CN[5]);CM.tab=0;S_(1.2)});await shot(()=>{CM.card=null;startScene([['C',CLK.king]],'final','king',()=>{});S_(2)})}}
await shot(()=>{go('diff');MENU.i=3;S_(.6)});
await p.evaluate(()=>{SAVE.diff=3;startFight('curser');S_(4);hornScene();S_(1)});await shot(()=>{HN.s=2;HN.n=1;HN.t=.2;S_(.2)});await shot(()=>{HN.t=1;TAP={x:9,y:9};S_(.6);TAP=null;HN.n=2;HN.t=1;TAP={x:9,y:9};S_(.7)});await shot(()=>S_(5));await shot(()=>{S_(3.6,()=>{P.inv=9});B.hp=B.max*.2;S_(1.2,()=>{P.inv=9;P.hp=3})});
await p.evaluate(async()=>{startVoyage(()=>{go('title')});await W_(()=>G.mode==='voy')});await shot(()=>S_(3));await shot(()=>S_(6));await shot(()=>S_(7));
console.log(T.length,[...er]);await b.close();require('child_process').execSync(`python3 - <<'P'
import cv2,numpy as np
F=${JSON.stringify(T)};I=[cv2.imread(f) for f in F];I=[cv2.resize(i,(800,450),interpolation=cv2.INTER_AREA) for i in I]
for j in range(0,len(I),8):
    C=I[j:j+8]
    while len(C)%2:C.append(C[0]*0)
    cv2.imwrite('/tmp/yz/U_%d.jpg'%(j//8),np.vstack([np.hstack(C[i:i+2]) for i in range(0,len(C),2)]),[1,86])
P`)})();
