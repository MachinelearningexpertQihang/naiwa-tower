// 1.5.1：压境常开。真点一遍：开 → 走过小阶、大境界、转世、重进都还开着，到顶停下。先 python3 -m http.server 8971
const{chromium}=require('/opt/npm-tools/node_modules/playwright');(async()=>{const b=await chromium.launch(),er=[];let bad=0;const ck=(n,v,x='')=>{if(!v)bad++;console.log(v?'✓':'✗',n,x)};const c=await b.newContext({viewport:{width:393,height:774},hasTouch:true,isMobile:true}),p=await c.newPage();p.on('pageerror',e=>er.push(e.message));await p.route('**/toy-sdk.js',r=>r.fulfill({body:'',contentType:'text/javascript'}));await p.addInitScript(()=>{window.toy={getContainerState:async()=>({safeArea:{top:59}}),onContainerChange(){},getCloudStorage:async()=>({}),setCloudStorage:async()=>{},submitScore:async()=>{},getRankList:async()=>[],getMyRank:async()=>({}),getAuthorRelation:async()=>({status:'ok',data:{isAuthor:true}}),getVideoUserActions:async()=>({items:[]})}});
const U='http://127.0.0.1:8971/index.html',ev=(f,a)=>p.evaluate(f,a),w=t=>p.waitForTimeout(t),go=async()=>{await p.goto(U);await w(900);await p.tap('#hGo');await w(300);await ev(()=>{if(TA)tEnd();evT=moT=wpT=1e9;exT=-1e9})};
await go();await ev(()=>{const k=N.mk();for(let i=0;i<11;i++)k.sty[i]=1;k.sty.end=1;k.afv=3;k.af={b:1,w:1};Object.assign(S,k);S.max=60;S.fruit=400;S.hits=99999;S.pass=1;S.run=N.fresh();evT=moT=wpT=1e9;save()});
await p.tap('#pzP');ck('点开了',await ev(()=>S.run.pr===1&&S.af.k===1));
await ev(()=>{for(let i=0;i<4000&&!(S.run.s===8&&S.run.x>=N.tgt(S)*.999);i++)N.hit(S)});await w(2500);ck('学徒顶上停住，没自己进下一境',await ev(()=>S.run.s===8),await ev(()=>N.name(S.run.s)+' 压满 '+N.bits(S.run.tc)));ck('前八阶全超脱',await ev(()=>N.bits(S.run.tc)>=8));await p.screenshot({path:'/tmp/tx/v151.jpg',type:'jpeg'});
await p.tap('#jie');await w(1200);ck('点了才进下一境，压境还开着',await ev(()=>S.run.s>=9&&S.run.pr===1),await ev(()=>N.name(S.run.s)));
await ev(()=>{if(TA)tEnd();N.rebirth(S,0);all();save()});await w(500);ck('转世以后还开着',await ev(()=>S.run.pr===1&&S.run.s<4));
const s0=await ev(()=>S.run.s);await w(4000);ck('转世四秒没有疯狂升',await ev(s=>S.run.s-s<=2,s0),await ev(()=>N.name(S.run.s)));
await go();ck('重进游戏还开着',await ev(()=>S.run.pr===1));
await p.tap('#pzP');ck('点一下能关',await ev(()=>!S.run.pr&&!S.af.k));await ev(()=>{N.rebirth(S,0);all()});ck('关了转世不会自己开',await ev(()=>!S.run.pr));
ck('自动压境的老开关照旧',await ev(()=>{S.af.p=1;S.cz={};S.inv={};N.rebirth(S,0);const a=S.run.pr;S.inv[0]=1;N.rebirth(S,0);return a===1&&S.run.pr===0}));
ck('没有报错',!er.length,er.slice(0,3).join());await b.close();process.exit(bad?1:0)})()
