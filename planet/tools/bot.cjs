// 机器人一局：到 stop(S) 为止，返回时间线
module.exports=(N,T,stop,max=5*3600)=>{const S=N.fresh();let t=0,k=0;const out=[],first={};while(!stop(S)&&t<max){const dt=.2;let g=(N.rate(S)+N.tap(S)*T)*dt;if(++k%40===0)g+=N.snack(S)*.6;for(const b of N.gain(S,g))out.push([b.n,t]);
 for(let q=0;q<6;q++){let bi=-1,bv=0;const A=N.mulA(S);for(let i=0;i<N.GEN.length;i++){if(N.cost(S,i)>S.w)continue;const n=S.n[i],d=N.GEN[i].p*A*((n+1)*N.mulN(n+1)-n*N.mulN(n)),v=n?d/N.cost(S,i):1e99*(i+1);if(v>bv)bv=v,bi=i}if(bi<0)break;N.buy(S,bi,1);if(first[bi]===undefined)first[bi]=t}t+=dt}return{S,t,out,first}};
