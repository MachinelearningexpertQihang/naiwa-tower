// 机器人打全程（含弹珠台、扭蛋、营地）。node sim2.cjs [all|pin|boss|tune|endless|week] [难度数]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()=='error'&&!/ERR_|404/.test(m.text()))errs.push(m.text())});
await p.route('**/toy-sdk.js',r=>r.fulfill({body:'',contentType:'text/javascript'}));await p.goto('http://localhost:8898/index.html');await p.waitForTimeout(1500);
const mode=process.argv[2]||'all',nd=+(process.argv[3]||1),cfg=JSON.parse(process.argv[4]||'{}');p.setDefaultTimeout(0);
const r=await p.evaluate(async([mode,nd,cfg])=>{Object.assign(CFG,cfg);S={sim:1,L:{}};window.save=()=>{};save=()=>{};
 const play=(L,gap=.95,err=16)=>{newGame(L,1);let sh=.8,T=0;const dt=1/30;while(!S.res&&T<(L.endless?1800:420)){T+=dt;tickQ(dt);if(!S.over||S.foes.length||S.dying.length)update(dt);sh-=dt;
   if(!S.over&&sh<=0&&S.reload<=0){const fs=S.foes.filter(f=>!f.dead&&f.sp>=1&&f.y>TOP+30);const br=fs.find(f=>f.cast&&f.cast.brk),bl=S.balls.filter(q=>q.y>LINE*.45)[0],ev=S.evo.find(e=>e.x>30&&e.x<W-30),t=br||bl||(ev&&Math.random()<.6?ev:0)||fs.sort((a,b)=>b.y-a.y)[0];
    if(t){let dx=t.x+(Math.random()-.5)*2*err-W/2,dy=(t.y+20)-(SY-30);const l=Math.hypot(dx,dy);fire({dx:dx/l,dy:dy/l,p:.85,spd:560+.85*820});sh=gap*(.8+Math.random()*.4)}}
   if(S.energy>=100&&(S.foes.length>3||L.week))ult()}
  return{win:S.res===1,hp:S.nestHp/S.nestMax,T:Math.round(T),mb:S.marbles,wave:S.wave,k:S.kills,dmg:S.dmgB,en:S.m.capsule}};
 const pinRun=n=>{pinNew();P0.sim=1;for(let i=0;i<n;i++){const a=(Math.random()-.5)*2.4;P0.cool=0;launch({dx:Math.sin(a),dy:Math.cos(a),p:.2+Math.random()*.8});for(let k=0;k<50;k++)pStep(1/60)}for(let k=0;k<900;k++)pStep(1/60);const g=P0.gain,j=P0.jk;P0=null;return{cd:g.cd/n,co:g.co/n,en:g.en/n,jk:j/n}};
 if(mode==='pin')return[JSON.stringify(pinRun(3000))];
 if(mode==='boss'||mode==='tune'){SV.all=1;const o=[],R={};for(let c=0;c<10;c++)for(const l of[4,9]){const k=makeLevel(c,l,nd-1).boss,base=BOSS[k].hp,one=N=>{let w=0,h=0,T=0;for(let i=0;i<N;i++){const L=makeLevel(c,l,nd-1);L.mod=null;const q=play(L,1.05,22);w+=q.win;h+=Math.max(0,q.hp);T+=q.T}return[w/N,h/N,T/N]};
   if(mode==='tune'){let lo=.25,hi=4;for(let it=0;it<7;it++){const m=Math.sqrt(lo*hi);BOSS[k].hp=base*m;if(one(9)[0]>=(l===4?.85:.62))lo=m;else hi=m}R[k]=Math.round(base*lo/10)*10;BOSS[k].hp=base}
   else{const q=one(8);o.push(`${c+1}-${l+1} ${BOSS[k].n} 赢${q[0]*8}/8 窝${Math.round(q[1]*100)}% ${Math.round(q[2])}s`)}}return mode==='tune'?[JSON.stringify(R)]:o}
 if(mode==='mob'){SV.all=1;const o=[];for(let i=2;i<100;i+=7){if(i%10===4||i%10===9)continue;let w=0,h=0,T=0,m=0;for(let q=0;q<5;q++){const L=makeLevel(Math.floor(i/10),i%10,nd-1),r=play(L);w+=r.win;h+=Math.max(0,r.hp);T+=r.T;m+=r.mb}o.push(`${Math.floor(i/10)+1}-${i%10+1} 赢${w}/5 窝${Math.round(h*20)}% ${Math.round(T/5)}s 珠${m/5}`)}return o}
 const E=window.__E||(window.__E=pinRun(2500));const out=['弹珠台 '+JSON.stringify(E)];
 const spend=()=>{const m=SV.mb;SV.mb=0;SV.cd+=m*E.cd;SV.co+=m*E.co;const bt=m>2500?100:m>500?20:m>120?5:1;SV.en+=m/bt*E.en*Math.ceil(Math.sqrt(bt));pinT+=m/bt*.9/60;
  while(SV.en>=PULL){SV.en-=PULL;roll()}
  for(let i=0;i<6;i++){const g=i<3,c=PALS.filter(q=>q.g===g&&SV.own[q.id]&&!SV.team.some((k,j)=>k===q.id&&j!==i)).sort((a,b)=>palMul(b.id,SV.own[b.id].s)-palMul(a.id,SV.own[a.id].s))[0];SV.team[i]=c.id}
  for(;;){const c=CAMP.filter(o=>["atk","nest","guard","load","crit","boss","ult","bag"].includes(o.k)&&(SV.camp[o.k]||0)<o.max).sort((a,b)=>campCost(a,SV.camp[a.k]||0)-campCost(b,SV.camp[b.k]||0))[0];if(!c||campCost(c,SV.camp[c.k]||0)>SV.co)break;SV.co-=campCost(c,SV.camp[c.k]||0);SV.camp[c.k]=(SV.camp[c.k]||0)+1}
  for(;;){let i=0;for(let q=1;q<7;q++)if(SV.slot[q]<SV.slot[i])i=q;const c=COST(SV.slot[i]);if(c>SV.cd)break;SV.cd-=c;SV.slot[i]++}
  for(const a of ACH)if(!SV.ach[a.id]&&a.v()>=a.g){SV.ach[a.id]=1;SV.mb+=a.w[0];SV.cd+=a.w[1];SV.en+=a.w[2]}};
 if(mode==='endless'){SV.star[99]=1;SV.slot=SV.slot.map(()=>nd);const o=[];for(let i=0;i<3;i++){const q=play(endless());o.push(`战力${teamPow().toFixed(1)} ${q.wave}波 ${q.T}s`)}return o}
 if(mode==='week'){const o=[];for(const lv of[5,20,40,60]){SV.slot=SV.slot.map(()=>lv);const d=[];for(let i=0;i<3;i++)d.push(Math.round(Math.sqrt(play(weekLevel()).dmg)));o.push(`${lv}级 战力${teamPow().toFixed(1)} 讨伐分 ${d}`)}return o}
 SV=blankSV();let time=0,tries=0,pinT=0;const f0=performance.now();spend();
 for(let d=0;d<nd;d++)for(let i=0;i<100;i++){let q,n=0,t0=0;do{const farm=n&&n%2===0&&i>0,ii=farm?i-1:i;const L=makeLevel(Math.floor(ii/10),ii%10,d);q=play(L);if(L.mod)delete MODC[ii+"_"+d];n++;tries++;time+=q.T+12;const B=SV[DK(d)],first=q.win&&!B[ii];SV.mb+=Math.round(q.mb*mbMul(L))+reward(L,first);SV.en+=q.win?4+(first?8:0)+q.en:1;SV.st.kill=(SV.st.kill||0)+q.k;if(q.win){B[ii]=Math.max(B[ii]||0,q.hp>=.8?3:q.hp>=.45?2:1);if(L.boss)SV.book[L.boss]=1}spend();if(farm)q={...q,win:false}}while(!q.win&&n<60);
  if(i%10===4||i%10===9||n>5)out.push(`${DIFF[d].n}${Math.floor(i/10)+1}-${i%10+1}: ${n}次 窝${Math.round(q.hp*100)} 战力${teamPow().toFixed(1)}/${PWR(i+d*CFG.dj).toFixed(1)} 级${SV.slot.slice(0,6).reduce((a,b)=>a+b)/6|0} 珠${q.mb} 伙伴${cnt(SV.own)} 累计${((time/60+pinT)/60).toFixed(1)}h ${tries}局`);if(!q.win){out.push('卡住');d=9;break}}
 out.push(`战斗 ${(time/3600).toFixed(1)}h + 弹珠台 ${(pinT/60).toFixed(1)}h，${tries} 局；计算用时 ${Math.round((performance.now()-f0)/1000)}s`);out.push(JSON.stringify({slot:SV.slot,camp:SV.camp,pull:SV.st.pull,star5:Object.values(SV.own).filter(o=>o.s>=5).length}));return out},[mode,nd,cfg]);
console.log(r.join('\n'));console.log('ERR',[...new Set(errs)].slice(0,6));await b.close()})();
