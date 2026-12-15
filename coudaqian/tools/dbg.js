newRun();var t=0;
for(let s=0;s<200;s++){for(let k=0;k<4;k++){t+=.25;tick(.25)}if(Math.random()<.7)tap(G.tables[0]);
 const c=[];for(const u of UPS){const lv=upLv(u.id);if(lv<u.max&&reqOk(u,upLv))c.push({c:costUp(u,lv),f:()=>buyUp(u.id),n:u.id})}
 for(const T of G.tables){if(T.hand<handCap())c.push({c:costHand(T),f:()=>buyHand(T),n:'hand'+T.i});c.push({c:costAuto(T),f:()=>buyAuto(T,1),n:'auto'+T.i})}
 c.sort((a,b)=>a.c-b.c);const bought=[];for(const x of c){if(x.c<=G.money){x.f();bought.push(x.n)}}
 if(s%10==0)console.log(s,G.money.toFixed(2),G.lifeAll.toFixed(2),bought.join(','),G.tables.map(T=>T.hand+'/'+T.auto).join(' '))}
