// 只看前 30 分钟：每次买东西的时间、钱、牌型，统计两次购买之间的间隔
var M=240,MK={};newRun();var buys=[],t=0,dt=.25,best=0,lastBuy=0,gaps=[];
function cands(){const c=[];for(const u of UPS){const lv=upLv(u.id);if(lv<u.max&&reqOk(u,upLv))c.push({c:costUp(u,lv),f:()=>buyUp(u.id),n:u.id})}
 for(const T of G.tables){if(T.hand<handCap())c.push({c:costHand(T),f:()=>buyHand(T),n:'hand'+T.i});c.push({c:costAuto(T),f:()=>buyAuto(T,1),n:'auto'+T.i})}
 if(upLv('mast'))for(const k in G.seen)c.push({c:costMast(+k),f:()=>buyMast(+k),n:'mast'});return c}
while(t<M*60){t+=dt;tick(dt);if(Math.random()<.5*dt)tap(G.tables[0]);
 for(let k=0;k<20;k++){const c=cands().filter(x=>x.c<=G.money+1e-9).sort((a,b)=>a.c-b.c);if(!c.length)break;c[0].f();gaps.push(t-lastBuy);lastBuy=t;buys.push(`${(t/60).toFixed(1)}m ${c[0].n} 钱${fmt(G.money)}`)}
 const u=Math.floor(G.lifeAll);if(u>=3&&!MK[u]){MK[u]=1;buys.push(`  ** ${(t/60).toFixed(1)}m 累计 1e${u} 桌${G.tables.length} 手${G.tables.map(x=>x.hand).join('')}`)}
 const b=Math.max(...G.tables.map(x=>x.best));if(b>best){best=b;buys.push(`  ${(t/60).toFixed(1)}m 新牌型 ${HANDS[b].n}`)}}
console.log(buys.filter((x,i)=>x.startsWith('  ')).join('\n'));
const g=gaps.slice(1);console.log('购买次数',g.length,'最长间隔',Math.max(...g).toFixed(0)+'s','间隔>60s的次数',g.filter(x=>x>60).length,'前5分钟购买',buys.filter(x=>parseFloat(x)<5&&!x.startsWith('  ')).length,'30分钟时 lifeAll',fmt(G.lifeAll),'手',G.tables.map(x=>x.hand).join(','),'桌',G.tables.length);
