// 挑招式：node sheet.cjs brock:3:leap,sage:3:beam … → /tmp/yf/sheet.jpg（每招三帧）。先在 shengsi/ 开 8960
const{chromium}=require('playwright'),fs=require('fs');(async()=>{const L=process.argv[2].split(',').map(s=>s.split(':')),b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']}),p=await(await b.newContext({viewport:{width:480,height:270}})).newPage();p.on('pageerror',e=>console.log(e.message));await p.goto('http://127.0.0.1:8960/index.html');await p.waitForFunction(()=>window.__G,null,{timeout:60000});await p.addScriptTag({path:__dirname+'/lib.js'});const F=[];let ch=0;
for(const[k,ph,a]of L){try{await p.evaluate(k=>FL.load(k),k);await p.evaluate(([k,ph,a])=>{FL.clean();FL.start(k,{ph:+ph});FL.atk(a)},[k,ph,a]);for(const d of[.55,.45,.5]){await p.evaluate(d=>{FL.run(d);render()},d);const f=`/tmp/yf/s${F.length}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:85});F.push(f)}}catch(e){console.log(k,a,e.message.slice(0,200));while(F.length%3)F.push(F[0])}}
await b.close();fs.writeFileSync('/tmp/yf/l.json',JSON.stringify([F,L.map(x=>x.join(' '))]));fs.writeFileSync('/tmp/yf/m.py',`import cv2,json,numpy as np
F,N=json.load(open('/tmp/yf/l.json'));R=[]
for i in range(0,len(F),3):
    r=np.hstack([cv2.resize(cv2.imread(f),(320,180)) for f in F[i:i+3]]);cv2.putText(r,N[i//3],(6,20),0,.6,(0,0,0),4);cv2.putText(r,N[i//3],(6,20),0,.6,(255,255,255),1);R.append(r)
if len(R)%2:R.append(R[0]*0)
cv2.imwrite('/tmp/yf/sheet.jpg',np.vstack([np.hstack(R[i:i+2]) for i in range(0,len(R),2)]),[1,82])`);require('child_process').execSync('python3 -I /tmp/yf/m.py')})()
