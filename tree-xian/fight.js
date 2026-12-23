/* ===================== 打怪、闯关（0.6.0） =====================
   六族打法见 mon.js 的 WAY。关底大 boss（i=5）分三段：第二段起扔火球、要连点两个亮点，第三段发狂、连点三个。
   F：m 怪，hp/mx，T 剩几秒，hh 心，c 离下次蓄力，w 蓄力剩多久，wn 还要点几个亮点，sh 护盾，gh 隐身，in 开场/换段的停顿，ph 第几段 */
"use strict";
const mi=(r,i,x="")=>i===5?`<i class="mi b5${x}" style="background-position:0 ${r*10}%"></i>`:`<i class="mi${x}" style="background-position:${i*25}% ${r*10}%"></i>`;
const way=m=>N.MS.WAY[m.race];
function fight(au){const m=moC;if(!m||J||F||DU||S.run.dead)return;if(TA)tEnd();$("#mt").className="";moC=null;$("#mo").hidden=$("#ev").hidden=$("#gk").hidden=$("#hint").hidden=true;sheet(-1);$("#pan").hidden=true;WP=null;FP.length=0;wpN=0;$("#fd").className="";const hp=N.monHp(S,m),T=N.monT(m),bs=m.i===5,hh=bs?4:3;
 F={m,hp,mx:hp,T,hh,h0:hh,lg:{},c:3,w:0,wn:0,sh:0,sT:4,gh:0,gT:5,pT:3,bT:3,ph:1,bs,in:bs?2.4:.5,rg:0,au:au===1};V.mon({r:m.r2,i:m.i});const M=$("#mb");M.hidden=false;M.className=bs?"bs":"";M.innerHTML=`<b>${m.n}</b><small>${N.MS.RACE[m.race][0]}${bs?"　关底":m.i===2?"　霸主":""}</small><em></em><i><u></u></i><span class="mh"><b>我</b><s></s><q></q></span><p>${way(m)[1]}</p>`;hh_();
 AU.k("boss",.9,.8);BGM.set(bs?"bs":`t${realmOf()}_u`);if(bs){const e=$("#bt");e.innerHTML=`<small>${N.PLACE[m.r2]}　关底</small><b>${m.n}</b><p>${m.d}</p>`;e.className="";void e.offsetWidth;e.className="on";V.shakeIt(.5);AU.k("sub",1,.7);setTimeout(()=>{AU.k("boomx",1,.6);AU.k("bigkill",.8,.6);V.shakeIt(.5)},420)}else if(m.i===2)big(m.n)}
/* 自己的血：上面一大条，奶蛙头顶也有一条 */const hh_=()=>{const e=$("#mb .mh");if(!F||!e)return;const n=Math.max(0,F.hh);e.querySelector("s").innerHTML=Array.from({length:F.h0},(_,i)=>`<i class="${i<n?"":"x"}"></i>`).join("");e.querySelector("q").textContent=n+" / "+F.h0;e.className="mh"+(n<=1?" lo":"");void e.offsetWidth;if(n<F.h0)e.classList.add("hit")};
/* k：m 自己点 a 自动砍 s 斗技 p 点中亮点 */
function hurt(d,b,k="a"){if(!F||F.in>0)return;const M=V.MO,x=V.TX-14+Math.random()*16-8,y=V.G-52;
 if(F.gh>0){V.txt("打空了",x,y,"#b0a8d0");return}
 if(F.sh>0){F.sh-=k==="p"?99:k==="s"?5:k==="m"||F.au?1:.34;if(M){M.sh=Math.max(0,F.sh)/F.sm;M.hurt=.06}AU.k("clank",.5,1.2);if(F.sh<=0){F.sT=6;AU.k("glass",1,.8);AU.k("punchH",.9,1);V.shakeIt(.25);V.chip(22,V.TX-10,V.G-34,["#8ae0ff","#fff","#5ab0e0"],1.6);V.txt("碎了",x,y-10,"#8af0ff",1);F.c=Math.max(F.c,1.2)}else V.chip(3,V.TX-26,V.G-30,["#8ae0ff","#fff"],1);return}
 if(F.m.race==="jing")d*=k==="p"?2.6:.42;if(k==="s")d=Math.min(d,F.mx*(F.bs?.09:.2));
 F.hp-=d;if(M)M.hurt=.12;V.txt(fmt(d),x,y,b?"#ffe14a":"#fff",b);
 if(F.bs&&F.ph<3&&F.hp<=F.mx*(1-F.ph/3)){F.hp=F.mx*(1-F.ph/3);return phase()}if(F.hp<=0)won()}
function phase(){F.ph++;F.in=1.5;F.w=0;F.wn=0;F.sh=0;F.gh=0;F.c=1.6;F.pT=1;F.sT=3;F.gT=3;F.bT=1.2;WP=null;FP.length=0;const M=V.MO;if(M){M.chg=0;M.sh=0;M.hide=0;M.rage=F.ph===3?1:0;M.ph=F.ph}big(F.ph===2?"它生气了":"它发狂了");AU.k("boss",1,.7);AU.k("boomx",1,.7);AU.k("glass",.8,.8);V.burst();V.shakeIt(.6)}
/* 挨一下：少一颗心 */
function ouch(t,why="chg"){if(!F)return;F.lg[why]=(F.lg[why]||0)+1;F.hh--;hh_();V.shakeIt(.35);V.hitMe();AU.k("thud",1,.8);AU.play("gaga",.7,.95);V.txt(t||"-1",V.TX-66,V.G-66,"#ff6a5a",1);if(F.hh<=0)lost(1)}
function monChop(manual){V.swing(manual?.18:Math.min(.3,.9/E.rate(S)));setTimeout(()=>{if(!F||F.in>0)return;const c=Math.random()<E.crit(S);AU.k("punch",c?.9:.5,c?.8:1.1);V.chip(c?10:4,V.TX-26,V.G-24,["#fff","#ffd0a0","#ff7a5a"],c?1.4:1);if(c)V.shakeIt(.12);hurt(N.monHit(S,c),c,manual?"m":"a")},manual?60:100)}
/* 飞过来的东西：k bug 虫子 rock 石头 fire 火球；h 要点几下 */
function shoot(k,n){for(let i=0;i<n;i++)setTimeout(()=>{if(!F||F.in>0)return;const l=(k==="rock"?2.5:k==="fire"?1.7:1.9)*(F.rg?.85:1);FP.push({k,x:V.TX-24,y:V.G-46-Math.random()*20,x0:V.TX-24,y0:V.G-40-Math.random()*36,x1:V.TX-66+Math.random()*8,y1:V.G-26-Math.random()*18,a:26+Math.random()*44,t:0,l,h:k==="rock"?(F.bs?2:3):1,au:Math.random()<.65});AU.k("whoosh",.5,k==="rock"?.7:1.3)},i*330)}
function fpHit(p){p.h--;p.hit=.1;AU.k(p.k==="rock"?"rock":"punch",.7,1.2);V.chip(6,p.x,p.y,p.k==="fire"?["#ff8a3a","#ffe060"]:p.k==="rock"?["#c0b0a0","#fff"]:["#a8e060","#fff"],1.1);if(p.h<=0){const i=FP.indexOf(p);if(i>=0)FP.splice(i,1);AU.k("knock",.6,1.4);if(F)hurt(N.monHit(S,0)*3,0,"s")}}
function charge(){const f=F.rg?.78:1,n=F.bs?F.ph:1;F.w=[1.7,2.4,3][n-1]*f;F.wn=n;const M=V.MO;if(M)M.chg=1;spot(1);AU.k("bell",.5,1.7)}
const spot=m=>{const w=F.bs?30:14;WP={x:V.TX-16+(Math.random()*2-1)*w,y:V.G-14-Math.random()*(F.bs?58:28),t:0,l:m===2?1.4:F.w,m};F.aR=Math.random()<.6};
function wpMon(){const x=WP.x,y=WP.y,m=WP.m;WP=null;V.swing(.16);if(m===2){V.txt("现形",x,y-10,"#d8b4ff",1);AU.k("crit",.8,.9);V.shakeIt(.2);return hurt(N.monHit(S,1)*10*(1+N.bon(S,"wp")),1,"p")}
 F.wn--;V.chip(14,x,y,["#8af0ff","#fff","#ffe14a"],1.4);AU.k("crit",.8,.9+.15*(3-F.wn));if(F.wn>0){V.txt("还有 "+F.wn,x,y-10,"#8af0ff",1);AU.k("combo",.5,1.2);V.shakeIt(.1);return spot(1)}
 F.w=0;F.c=(F.rg?1.3:2.4)+Math.random()*(F.rg?.8:1.8);const M=V.MO;if(M)M.chg=0;V.txt("打断",x,y-10,"#8af0ff",1);AU.k("glass",.7,1);V.shakeIt(.25);F.T+=1;hurt(N.monHit(S,1)*(F.bs?6+F.ph*3:8)*(1+N.bon(S,"wp")),1,"p")}
function fTick(dt){const M=V.MO,st_=stT>0,rc=F.m.race;if(F.in>0){F.in-=dt;if(M)M.roar=F.in>0?1:0;mbar(0);return}
 if(!st_){F.T-=dt;
  if(!F.rg&&(rc==="yao"&&F.hp<F.mx*.45||F.ph===3)){F.rg=1;if(M)M.rage=1;if(!F.bs){V.txt("发狂了",V.TX-14,V.G-70,"#ff6a5a",1);AU.k("boss",.7,1);V.shakeIt(.3)}}
  /* 隐身 */if(rc==="hun"&&!F.w){if(F.gh>0){F.gh-=dt;if(F.gh<=0){if(M)M.hide=0;F.gT=5.5;AU.k("schwing",.6,1);AU.k("sub",.6,1.2);spot(2)}}else if((F.gT-=dt)<=0){F.gh=2;WP=null;if(M)M.hide=1;AU.k("whoosh",.7,.7)}}
  /* 护盾 */if(rc==="ji"){if(F.sh>0){F.sB=(F.sB||0)+dt;if(F.sB>1&&F.hp<F.mx*(F.bs?1-(F.ph-1)/3:1)){F.sB=0;F.hp=Math.min(F.mx*(F.bs?1-(F.ph-1)/3:1),F.hp+F.mx*.012);V.txt("回血",V.TX-14,V.G-60,"#8fe07a")}}else if((F.sT-=dt)<=0&&!F.w){F.sh=F.sm=F.bs?10+F.ph*2:9;if(M)M.sh=1;AU.k("bell",.6,.7);AU.k("clank",.7,.7)}}
  if(rc==="chong"&&(F.pT-=dt)<=0){F.pT=F.bs?4.4:3.8;shoot("bug",F.bs?3:1+(Math.random()<.5?1:0))}
  if(rc==="shou"&&(F.pT-=dt)<=0){F.pT=F.bs?5:5.5;shoot("rock",F.bs&&F.ph>1?2:1)}
  if(F.bs&&F.ph>1&&(F.bT-=dt)<=0){F.bT=5.2-F.ph*.6;shoot("fire",F.ph-1)}
  for(const p of[...FP]){p.t+=dt;p.hit=Math.max(0,(p.hit||0)-dt);const u=p.t/p.l;p.x=p.x0+(p.x1-p.x0)*u;p.y=p.y0+(p.y1-p.y0)*u-Math.sin(u*3.14)*p.a;if(F&&F.au&&p.au&&u>.6){fpHit(p);if(!F)return}else if(u>=1){FP.splice(FP.indexOf(p),1);ouch(0,p.k);if(!F)return}}
  if(WP){WP.t+=dt;if(F.au&&F.aR&&WP.t>.7){wpMon();if(!F)return}else if(WP.m===2&&WP.t>=WP.l)WP=null}
  if(F.w>0){F.w-=dt;if(F.w<=0){WP=null;F.wn=0;if(M){M.chg=0;M.hit=1}if(rc==="shou"){F.hp=Math.min(F.mx*(F.bs?1-(F.ph-1)/3:1),F.hp+F.mx*.08);V.txt("回血",V.TX-14,V.G-60,"#8fe07a",1)}F.c=(F.rg?1.5:2.6)+Math.random()*1.6;ouch();if(!F)return}}
  else if(F.gh<=0&&F.sh<=0&&!WP){F.c-=dt*(rc==="jing"?1.7:1);if(F.c<=0)charge()}}
 mbar(st_);if(F.T<=0)lost(0)}
function mbar(st_){$("#mb u").style.width=Math.max(0,F.hp/F.mx*100)+"%";$("#mb em").textContent=st_?"停时":Math.max(0,F.T).toFixed(1);$("#mb").classList.toggle("hu",F.T<5)}
const endF=()=>{F=null;WP=null;FP.length=0;stT=0;bnT=0;$("#mb").hidden=true;moT=42+Math.random()*36;if(evC)$("#ev").hidden=false;gkBtn();tune()};
/* 输了要说清楚是怎么输的 */
const WHY={chg:["次没打断蓄力","身上冒亮点的时候，要马上点那个亮点。"],bug:["次被虫子咬","虫子飞过来的时候点它，点掉就没事。"],rock:["次被石头砸","石头要连着点几下才碎。"],fire:["次被火球烧","火球飞过来，点一下就灭。"]};
function lost(ko){const f=F,m=f.m,v=E.life(S)*.02,p=Math.max(1,Math.ceil(f.hp/f.mx*100)),au=f.au,L=Object.entries(f.lg).sort((a,b)=>b[1]-a[1]);S.run.age=Math.min(E.life(S)-1,S.run.age+v);S.run.gp=E.power(S);V.mon(null);endF();AU.k("thud",.9,.6);AU.play("gaga",.8,.7);save();if(au)return toast(`没打过${m.n}，它还剩 ${p}% 的血`);big(ko?"血打光了":"时间到了");
 setTimeout(()=>{if(J||open_()||F||DU)return;panel(`没打过${m.n}`,`<div class="mw">${mi(m.r2,m.i)}<p>${ko?`你的 ${f.h0} 格血被打光了。`:"时间到了，它跑了。"}它还剩 <b>${p}%</b> 的血。</p></div>${L.length?`<p>你挨了 ${L.reduce((a,l)=>a+l[1],0)} 下：${L.map(l=>l[1]+" "+WHY[l[0]][0]).join("，")}。</p>`:""}<p class="nw">${ko&&L[0]?WHY[L[0][0]][1]:m.race==="ji"?"它开盾的时候要自己连着点，不然打不动。":m.race==="jing"?"它不怕斧头，只怕点中亮点。":"伤害不够，去修炼里升两级，或者放斗技。"}</p><p class="nt">折寿 ${fmt(Math.ceil(v))} 年。</p><button class="bt go" id="lA">再打一次</button><button class="bt" id="lU">去修炼</button>`);$("#lA").onclick=()=>{click();$("#pan").hidden=true;chal(m.r2,m.i)};$("#lU").onclick=()=>{click();$("#pan").hidden=true;sheet(0)}},900)}
function won(){const F_au=F.au,m=F.m,bs=F.bs,M=V.MO,id=m.r2+"_"+m.i,n1=!S.mon[id];if(M){M.die=.001;M.chg=0;M.sh=0;M.hide=0}const f0=Object.keys(S.sk).length+Object.keys(S.fr).length,L=(DQ().f++,N.win(S,m)),nw=Object.keys(S.sk).length+Object.keys(S.fr).length>f0;V.burst();AU.k("bigkill",.9,1);AU.k("coins",.8);AU.play(m.i===2||bs?"andi":"laugh1",.9);endF();
 if(bs){for(let i=1;i<6;i++)setTimeout(()=>{V.chip(20,V.TX-10+(Math.random()*2-1)*36,V.G-20-Math.random()*60,["#ffe14a","#fff","#ff7a3a"],1.8);AU.k("boomx",.8,.8+i*.08);V.shakeIt(.3)},i*170);setTimeout(()=>{big(n1?"通关\n"+N.PLACE[m.r2]:"又打赢了");AU.play("laugh2",1);V.burst()},1050)}
 setTimeout(()=>{if(!F)V.mon(null)},bs?1100:520);save();if(nw||m.i===2||bs)up();skBar();gear();head();
 if((F_au||S.af.f&&!nw&&!bs)&&!m.rep)return toast(`打赢${m.n}<br>${L.map(l=>l[0]).join("，")}`);setTimeout(()=>{if(J||open_()||F)return;const sk=nw&&m.i===1?N.SK[m.r2]:null,fr=nw&&m.i===2?N.FR[m.r2]:null,g=N.gk(S,m.r2),nx=n1&&g<6?N.MON[m.r2][N.STG[g]]:null;panel(`打赢${m.n}`,`<div class="mw">${mi(m.r2,m.i)}<p>${m.d}</p></div>${L.map(l=>`<span class="gl">${l[0]}</span>`).join("")}${sk?`<p class="nw">${sk[0]}：${sk[1]}</p>`:""}${fr?`<p class="nw">${fr[0]}：${fr[1]}</p>`:""}<button class="bt go" id="eK">收下</button>${nx?`<button class="bt" id="eN">接着打第 ${g+1} 关：${nx.n}</button>`:""}`);$("#eK").onclick=()=>{click();$("#pan").hidden=true};if(nx)$("#eN").onclick=()=>{click();$("#pan").hidden=true;chal(m.r2,N.STG[g])}},bs?2900:650)}
/* ---------- 闯关：每个境界 6 关，一关一只，打赢才开下一关 ---------- */
function gkBtn(){const e=$("#gk"),r=realmOf(),g=N.gk(S,r);e.hidden=!playing||!!J||!!F||!!DU||!!S.run.dead||S.hits<30;e.innerHTML=g>=6?"闯关<small>已通关</small>":`闯关 ${g}/6<small>${g===5?"关底：":""}${N.MON[r][N.STG[g]].n}</small>`;e.classList.toggle("b",g===5)}
function chal(r,i,au){if(J||F||DU||S.run.dead)return;moC={r2:r,i,...N.MON[r][i],rep:S.mon[r+"_"+i]?1:0};fight(au)}
function gkPan(R=realmOf()){const m=N.ri(S.max),g=N.gk(S,R);panel("闯关",`<div class="tb rt">${N.REALM.map((t,i)=>`<button class="${i===R?"on":""}" data-r="${i}" ${i>m?"disabled":""}>${t.replace("级","")}</button>`).join("")}</div><p class="nt">通关一个境界：所有收益 +8%，在那个境界渡劫多扛一道。已经通关 ${N.bosses(S)} 个。</p>`+N.STG.map((i,q)=>{const o=N.MON[R][i],w=q<g||!!S.mon[R+"_"+i],op=q<=g;return`<div class="rw gk ${op?"":"lk"} ${i===5?"b5r":""}">${mi(R,i,op||w?"":" un")}<b>${op||w?o.n:"？？？"}<em>${i===5?"关底":i===2?"异火":i===1?"斗技":"第 "+(q+1)+" 关"}</em></b><p>${op?`${N.MS.RACE[o.race][0]}，${way(o)[0]}。${way(o)[1]}`:`先打赢第 ${q} 关`}</p><button class="bt ${op&&!w?"go":""}" data-c="${i}" ${op?"":"disabled"}>${w?"再打":"挑战"}</button></div>`}).join("")+`<p class="nt">打过的可以再打，只掉灵物，不给灵木。</p>`);
 $$("#pB [data-r]").forEach(b=>b.onclick=()=>{click();gkPan(+b.dataset.r)});$$("#pB [data-c]").forEach(b=>b.onclick=()=>{click();$("#pan").hidden=true;chal(R,+b.dataset.c)})}

/* ---------- 挂着的时候：自己放斗技、自己闯关 ---------- */
let idle=0,gT_=20;addEventListener("pointerdown",()=>idle=0,true);
function autoF(dt){idle+=dt;if(F&&F.au&&!(F.in>0)&&!(F.gh>0)&&!(F.sh>0)&&Math.random()<dt*.7){const i=S.eq.find(i=>S.sk[i]&&!(CDS[i]>0));if(i!=null)useSk(i)}
 if(!S.af.g||F||J||DU||TA||moC||open_()||tab>=0||idle<8||S.run.n<60)return;gT_-=dt;if(gT_>0)return;gT_=25;const r=realmOf(),g=N.gk(S,r);if(g>=6||S.run.gp&&E.power(S)<S.run.gp*1.6)return;chal(r,N.STG[g],1)}
