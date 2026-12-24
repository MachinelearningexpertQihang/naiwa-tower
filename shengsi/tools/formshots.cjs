// 每个首领四个样子并排：一、二、三形态、恶魔再起。先开 8960；node tools/formshots.cjs brock,sage 输出 /tmp/yz/form.jpg
const{chromium}=require('playwright'),fs=require('fs');(async()=>{const K=process.argv[2].split(','),b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}),p=await(await b.newContext({viewport:{width:960,height:540}})).newPage(),er=new Set;p.on('pageerror',e=>er.add(e.message+(e.stack||'').split('\n').slice(1,3).join('|')));p.on('console',m=>/error|warn/i.test(m.type())&&er.add(m.text().slice(0,200)));
await p.goto('http://127.0.0.1:8960/index.html');await p.waitForFunction(()=>window.__G,null,{timeout:60000});await p.evaluate(()=>{window.__hold=1;window.S_=(n,f)=>{for(let i=0;i<n*60;i++){if(f)f(i);G.stop=0;G.slow=1;G.slowT=0;step(1/60);G.t+=1/60;G.shake=0;G.flash=0;__G.fire()}render()};window.LP=k=>new Promise(r=>loadPack(chOf(k),()=>{CM.ch=SAVE.ch=chOf(k);CN=CHN(CM.ch);r()}))});
for(const k of K){await p.evaluate(k=>LP(k),k);await p.evaluate(k=>{SAVE.diff=3;startFight(k);S_(2.2);window.QT=()=>{P.inv=99;P.shield=99;P.x=60;P.y=FLOOR-1;P.vy=0;EB.length=0;if(B.state==="fight"){B.co=null;B.cd=9;B.pose("idle")}};S_(.6,QT)},k);const info=[];
for(let n=0;n<4;n++){if(n)await p.evaluate(n=>{if(n<3)phaseTo(n+1);else{B.mad=1;madGo()}S_(4.2,()=>{P.inv=99;P.shield=99;P.x=60;EB.length=0;if(B.state==="fight"){B.co=null;B.cd=9;B.pose("idle")}});B.x=B.D.x||396;render()},n);info.push(await p.evaluate(()=>Math.round(B.h)+(B.mate?'/'+Math.round(B.mate.h):'')));await p.screenshot({path:`/tmp/yz/f_${k}_${n}.jpg`,type:'jpeg',quality:88})}console.log(k,info.join(' '))}
console.log([...er]);await b.close();fs.writeFileSync('/tmp/yz/fs.py',`import cv2,numpy as np
R=[]
for k in "${K}".split(","):
    r=[cv2.imread(f"/tmp/yz/f_{k}_{n}.jpg") for n in range(4)]
    R.append(np.hstack([cv2.resize(i if 0 else i[:,430:],(480,270) if 0 else (380,387)) for i in r]))
W=max(r.shape[1] for r in R);R=[cv2.copyMakeBorder(r,0,3,0,W-r.shape[1],0) for r in R];cv2.imwrite("/tmp/yz/form.jpg",np.vstack(R))`);require('child_process').execSync('python3 -I /tmp/yz/fs.py')})()
