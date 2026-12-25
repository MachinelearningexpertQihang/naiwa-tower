// 倒推每种办法每秒长多少：node tools/calib.cjs → 直接写回 num.js
const fs=require('fs'),N=require('../num.js'),bot=require('./bot.cjs'),TG=[.7,1.6,3,5,6,6,6,6,6.5,7,7.5,8].map(x=>x*60),P=[];
for(let i=0;i<12;i++){let lo=-9,hi=2,b;const c=N.GEN[i].c;for(let k=0;k<13;k++){const x=(lo+hi)/2;N.GEN[i].p=c*10**x;for(let j=i+1;j<12;j++)N.GEN[j].p=0;const r=bot(N,3,S=>i<11?S.n[i+1]>0:S.b>=N.B.length,3*3600),d=r.t-(r.first[i]??0);d>TG[i]?lo=x:hi=x;b=x}P[i]=+(c*10**b).toPrecision(3);N.GEN[i].p=P[i];console.log(N.GEN[i].n,P[i],'回本',(c/P[i]).toExponential(1),'秒')}
const f=__dirname+'/../num.js';fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/\/\*P\*\/.*?\/\*P\*\//,'/*P*/['+P.join(',')+']/*P*/'));
