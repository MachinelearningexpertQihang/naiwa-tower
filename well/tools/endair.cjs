// 七个结尾都跳着触发一遍，动画开始时脚必须在地上：node tools/endair.cjs [端口]
const{chromium}=require('playwright');const E={r5:1,p3:1,b3:1,c3:1,z2:1}/* s4 旧灯笼、w3 风筝本来就要站着才能碰 */;(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});let bad=0;
for(const id in E){const p=await(await b.newContext({viewport:{width:600,height:278}})).newPage();p.on('pageerror',e=>console.log('错',id,e.message.slice(0,200)));await p.goto(`http://localhost:${process.argv[2]||8978}/index.html`);await p.waitForFunction(()=>window.GM&&GM.mode==='title',null,{timeout:90000});await p.evaluate(()=>GM.start());await p.waitForFunction(()=>GM.mode==='play',null,{timeout:90000});
const r=await p.evaluate(async id=>{window.HOLD=1;const i=RJ.rooms.findIndex(r=>r.id===id),R=RJ.rooms[i];await GM.load(i);window.HOLD=1;if(id==='b3')GM.dp.di.s.visible=true;/* 日记要解开循环才出来，这里直接放出来 */const h=GM.h,step=n=>{for(let k=0;k<n;k++)GM.step(1/60)};
 // 扫一遍全屋的台面，找到能触发结尾的地方，再从那儿跳起来碰
 const tops=[...new Set(R.solids.map(s=>s[2]))],xs=[];for(let x=1;x<R.w-1;x+=.5)xs.push(x);let hit=null;
 const flo=(x,z)=>Math.max(-99,...R.solids.filter(s=>x>s[0]-.1&&x<s[1]+.1&&s[2]<=z+.5).map(s=>s[2]));
 for(const z of tops.sort((a,b)=>b-a)){for(const x of xs){if(Math.abs(flo(x,z)-z)>.01)continue;h.x=x;h.z=z+1.1;h.vz=2.5;h.air=true;h.st='run';h.vx=0;GM.al=0;GM.I.hand=.2;GM.step(1/60);if(GM.h.st==='end'){hit=[x,z];break}if(GM.mode!=='play'||GM.r.i!==i)return'换房间了 x='+x}if(hit)break}
 if(!hit)return'没触发';const z0=GM.h.z,t=[];for(let k=0;k<150;k++){GM.step(1/60);if(k%30===29)t.push(+(GM.h.z-hit[1]).toFixed(2))}return{在哪:hit,触发时离地:+(z0-hit[1]).toFixed(2),之后离地:t,空中:GM.h.air}},id);
const ok=r&&r.之后离地&&Math.abs(r.之后离地[1])<.06;if(!ok)bad++;console.log(ok?'  过 ':'✗ 没过',id,JSON.stringify(r));await p.close()}console.log(bad?bad+' 个没过':'全过');await b.close()})()
