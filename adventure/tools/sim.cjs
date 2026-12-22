// 机器人打全程：用 update() 快进，不画。模拟玩家：每 0.95 秒一发，瞄最靠近篱笆的怪，有误差；弹珠平均升级
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()=='error'&&!/ERR_|404/.test(m.text()))errs.push(m.text())});
await p.route('**/toy-sdk.js',r=>r.fulfill({body:'',contentType:'text/javascript'}));await p.goto('http://localhost:8898/index.html');await p.waitForTimeout(1200);
const mode=process.argv[2]||'all';
const r=await p.evaluate(async(mode)=>{
 const play=(L,gap=.95,err=16)=>{newGame(L,1);let sh=.8,T=0;const dt=1/30;while(!S.res&&T<(L.endless?1500:420)){T+=dt;tickQ(dt);if(!S.over||S.foes.length||S.dying.length)update(dt);sh-=dt;
   if(!S.over&&sh<=0&&S.reload<=0){const fs=S.foes.filter(f=>!f.dead&&f.sp>=1&&f.y>TOP+30);const br=fs.find(f=>f.cast&&f.cast.brk),bl=S.balls.filter(q=>q.y>LINE*.45)[0],t=br||bl||fs.sort((a,b)=>b.y-a.y)[0];
    if(t){let dx=t.x+(Math.random()-.5)*2*err-W/2,dy=(t.y+20)-(SY-30);const l=Math.hypot(dx,dy);fire({dx:dx/l,dy:dy/l,p:.85,spd:560+.85*820});sh=gap*(.8+Math.random()*.4)}}
   if(S.energy>=100&&S.foes.length>3)ult()}
  return{win:S.res===1,hp:S.nestHp/S.nestMax,T:Math.round(T),mb:S.marbles,wave:S.wave,k:S.kills}};
 if(mode==='endless'){SV.all=1;RL=RECLV(60);const o=[];for(let i=0;i<4;i++){const q=play(Object.assign(endless()));o.push(q.wave+'波/'+q.T+'s')}return o}
 if(mode==='boss'){SV.all=1;const o=[];for(let c=0;c<10;c++)for(const l of[4,9]){RL=RECLV(c*10+l);let w=0,h=0,T=0,bl=0;const N=8;for(let i=0;i<N;i++){const L=makeLevel(c,l);const q=play(L,1.05,22);w+=q.win;h+=Math.max(0,q.hp);T+=q.T;if(!q.win)bl+=Math.max(0,...S.foes.filter(f=>f.boss&&!f.fk).map(f=>f.hp/f.max))}o.push(`${c+1}-${l+1} ${BOSS[makeLevel(c,l).boss].n} 赢${w}/${N} 窝剩${Math.round(h/N*100)}% ${Math.round(T/N)}s 输时首领剩${Math.round(bl/Math.max(1,N-w)*100)}%`)}return o}
 if(mode==='tune'){SV.all=1;const o={};const f0={...BOSS};for(let c=0;c<10;c++)for(const l of[4,9]){RL=RECLV(c*10+l);const k=makeLevel(c,l).boss,base=BOSS[k].hp;let lo=.3,hi=2.2;for(let it=0;it<7;it++){const m=(lo+hi)/2;BOSS[k].hp=base*m;let w=0;const N=9;for(let i=0;i<N;i++)w+=play(makeLevel(c,l),1.05,22).win;if(w/N>=(l===4?.88:.72))lo=m;else hi=m}BOSS[k].hp=base;o[k]=Math.round(base*lo/10)*10}return[JSON.stringify(o)]}
 SV=blankSV();const out=[];let time=0,tries=0;for(let i=0;i<100;i++){let q,n=0;do{const L=makeLevel(Math.floor(i/10),i%10);q=play(L);n++;tries++;time+=q.T;const first=q.win&&!starOf(i);SV.mb+=q.mb+reward(L,first);if(q.win)SV.star[i]=1;
   for(;;){const ks=[...TEAM,NEST].map(p=>p.k).sort((a,b)=>(SV.lv[a]||1)-(SV.lv[b]||1));const k=ks[0],c=COST(SV.lv[k]||1);if(c>SV.mb)break;SV.mb-=c;SV.lv[k]=(SV.lv[k]||1)+1}}while(!q.win&&n<12);
  const lv=[...TEAM].reduce((s,p)=>s+(SV.lv[p.k]||1),0)/6;out.push(`${Math.floor(i/10)+1}-${i%10+1}:${n}次 ${q.T}s hp${Math.round(q.hp*100)} 级${lv.toFixed(1)}/${RECLV(i)} 珠${q.mb}`);if(!q.win){out.push('卡住');break}}
 out.push(`总 ${Math.round(time/60)} 分钟 ${tries} 局`);localStorage.removeItem(KEY);return out},mode);
console.log(r.join('\n'));console.log('ERR',[...new Set(errs)].slice(0,6));await b.close()})();
