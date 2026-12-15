var HOURS=60;
newRun();var marks={},T0=0,log=[],dt=.25,lastP=0;
function cands(){const c=[];
 for(const u of UPS){const lv=upLv(u.id);if(lv<u.max&&reqOk(u,upLv))c.push({c:costUp(u,lv),f:()=>buyUp(u.id),n:u.id})}
 for(const T of G.tables){if(T.hand<handCap())c.push({c:costHand(T),f:()=>buyHand(T),n:'hand'});c.push({c:costAuto(T),f:()=>buyAuto(T,1),n:'auto'})}
 if(upLv('mast'))for(const t in G.seen)c.push({c:costMast(+t),f:()=>buyMast(+t),n:'mast'});
 return c}
function shop(){for(let k=0;k<400;k++){const c=cands().filter(x=>x.c<=G.money+1e-9).sort((a,b)=>a.c-b.c);if(!c.length)break;c[0].f()}}
function cshop(){for(let k=0;k<50;k++){const c=CUPS.filter(u=>cupLv(u.id)<u.max&&reqOk(u,cupLv)).map(u=>({u,c:Math.round(u.c*Math.pow(u.g,cupLv(u.id)))})).filter(x=>x.c<=G.chips).sort((a,b)=>a.c-b.c);if(!c.length)break;
 // 留一半筹码当加成
 if(c[0].c>G.chips*.1)break;buyCup(c[0].u.id)}
 for(let k=0;k<30;k++){const c=KUPS.filter(u=>kupLv(u.id)<u.max&&reqOk(u,kupLv)).map(u=>({u,c:Math.round(u.c*Math.pow(u.g,kupLv(u.id)))})).filter(x=>x.c<=G.crowns).sort((a,b)=>a.c-b.c);if(!c.length)break;buyKup(c[0].u.id)}}
function deckAvg(T){let s=0;for(const c of T.deck)s+=cardVal(c.r)*QUAL[c.q].m;return s/T.deck.length}
function exps(){for(const T of G.tables){
 if(T.exp&&T.exp.done){const k=T.exp.kind;T.exp=null;
  if(k==='explore'){const cs=expResult(T).sort((a,b)=>cardVal(b.r)*QUAL[b.q].m-cardVal(a.r)*QUAL[a.q].m);if(cardVal(cs[0].r)*QUAL[cs[0].q].m>deckAvg(T))acceptCard(T,cs[0])}
  else if(k==='destroy'){const lo=T.deck.slice().sort((a,b)=>cardVal(a.r)*QUAL[a.q].m-cardVal(b.r)*QUAL[b.q].m)[0];destroyCard(T,lo.id)}}
 if(!T.exp){const want=upLv('destroy')&&T.deck.length>14&&(T.flips%2)?'destroy':'explore';
  if(upLv(want==='destroy'?'destroy':'explore')&&costExp(want)<G.money-1)startExp(T,want)}}}
var t=0,next=0,nh=3600;dt=.5;const U=UNITS;
while(t<HOURS*3600){t+=dt;tick(dt);
 const act=t<1800?.7:.15;if(Math.random()<act*dt)tap(G.tables[0]);
 if(t>=next){next=t+1;shop();exps();
  const g=chipGain();if(g>=Math.max(10,G.chipsGot*.3)&&t-lastP>1200){prestige();lastP=t;cshop();if(0)log.push(`${(t/3600).toFixed(2)}h 转生 +${g} 筹码=${G.chips}`)}
  const cg=crownGain();if(cg>=Math.max(1,Math.ceil(G.crownsGot*.5))){crown();cshop();log.push(`${(t/3600).toFixed(2)}h 王冠 +${cg}`)}
  const u=Math.floor(G.lifeAll/4);if(u>=1&&!marks[u]){marks[u]=t;log.push(`${(t/3600).toFixed(2)}h 1${U[u]||'e'+u*4}  桌${G.tables.length} 手${G.tables.map(x=>x.hand).join('')} 牌型${HANDS[Math.max(...G.tables.map(x=>x.best))].n}`)}
  if(t>=nh){nh+=3600;log.push(`    [${(t/3600).toFixed(0)}h] life ${G.lifeAll.toFixed(1)} runPeak ${G.lifeR.toFixed(1)} chips ${G.chips}/${G.chipsGot} crowns ${G.crownsGot} 桌${G.tables.length} 手${G.tables.map(x=>x.hand).join('')} auto${G.tables[0].auto} mast0 ${G.mast[0]||0} prest ${G.stats.prest} cmul ${cupLv('cmul')}`)}
  const l=Math.floor(G.lifeAll);if(l<=12&&l>=3&&!marks['l'+l]){marks['l'+l]=1;log.push(`  ${(t/3600).toFixed(2)}h 1e${l} 桌${G.tables.length} 手${G.tables.map(x=>x.hand)} auto${G.tables.map(x=>x.auto)} ups ${JSON.stringify(G.up)} mast ${JSON.stringify(G.mast)} deck${G.tables[0].deck.length} chips${G.chips}`)}}
}
console.log(log.join('\n'));console.log('end lifeAll',G.lifeAll.toFixed(1),'chips',G.chipsGot,'crowns',G.crownsGot,'flips',G.stats.flips);
