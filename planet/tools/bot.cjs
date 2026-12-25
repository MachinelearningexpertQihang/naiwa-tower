// 机器人：点、吃零食、买办法、点成长树、戴星球、大爆炸。返回时间线
module.exports=(N,o)=>{const{T=3,stop,max=3e5,S=N.fresh(),dt=.25,bang=0}=o;let t=0,k=0,best=0;const ev=[],first={},bangs=[];
const WM=["cosmos","virgo","dmh","milky","ton","sgra","sun","jupiter","earth","moon","saturn","mercury","pluto"];
while(!stop(S,t)&&t<max){const M=N.calc(S),A=T+M.auto,cr=(1+9*M.crit)*(M.cmb&&A>2?2.2:1),f=M.fury?1+(M.fu-1)*Math.min(.6,M.fuT/(M.fuT+M.fuN/Math.max(T,.1))):1;const w4=N.has(S,3)?2.25:1;let g=(M.r+N.tap(S)*A*cr)*f*w4*dt;if(++k%4===0)g+=N.snack(S)*f*w4*(1+9*M.gold)*(M.sna?1:.6)*M.snf/11*(4*dt);const l0=N.foe(S);if(l0&&S.m>=l0.M*.999)S.rb=S.b+1;for(const b of N.gain(S,g)){if(!S._f||b.i>=S._f){ev.push([b.n,t,b.s]);S._f=b.i+1}}
 if(N.has(S,4))S.w*=1-.01*dt;
 for(let q=0;q<10;q++){const i=N.best(S);if(i<0)break;N.buy(S,i,1);if(first[i]===undefined)first[i]=t}
 if(k%8===0){for(const u of N.T)if(N.lv(S,u.id)<u.max&&N.tOk(S,u)&&N.tCost(S,u)<S.w*.5)N.tBuy(S,u);const m=WM.filter(q=>N.MI[q].b.i<S.far).slice(0,M.slot);if(m.join()!==S.mo.join()){S.mo=m;N.dirty(S)}}
 if(bang&&N.canBang(S)&&k%40===0){const d=N.dust(S);if((d>=Math.max(8,S.da*.6)&&t-(S._t||0)>900&&N.idle(S)*240<S.m)||t-(S._t||0)>9000&&d>=S.da*.12+1){const f0=S._f;const got=N.bang(S);S._f=f0;S._t=t;bangs.push([t,got]);for(let q=0;q<80;q++){const u=[...N.DU].filter(u=>N.dl(S,u.id)<u.max&&N.dCost(S,u)<=S.ds).sort((a,b)=>N.dCost(S,a)-N.dCost(S,b))[0];if(!u||!N.dBuy(S,u))break}}}
 t+=dt}return{S,t,ev,first,bangs}};
