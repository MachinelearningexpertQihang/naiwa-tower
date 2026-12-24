// 每一段花了几秒、最慢的弹珠堵在哪。node tools/where.cjs
const P=require('../phys.js'),n=22,T=Array(n).fill(0),C=Array(n).fill(0),S=Array(n).fill(0),N=12;let fell=0,stk=0;
for(let i=0;i<N;i++){const Q=P.race(Array.from({length:12},()=>({sp:20,wt:20,bn:20,st:20})),i+1,'dry');while(Q.rank.length<12&&Q.t<120){P.step(Q,P.STP);for(const m of Q.M){if(m.fin)continue;let k=0;while(k<n-1&&P.at(k+1)<=m.s)k++;T[k]+=P.STP;C[k]++;S[k]+=m.vs}}fell+=Q.M.reduce((a,m)=>a+m.fell,0)}
console.log('掉坑/场',fell/N);for(let k=0;k<n;k++)console.log(k,'s',P.at(k),'每颗',(T[k]/N/12).toFixed(2)+'秒','均速',(S[k]/C[k]||0).toFixed(1))
