/* 1.2.0：每天三件小事 + 省电模式（12-23 用户：在线才有收益 → 给人每天回来的理由，挂着看不发烫） */
const dnum=()=>{const d=new Date();return d.getFullYear()*1e4+(d.getMonth()+1)*100+d.getDate()};
const DQ=()=>{let q=S.dq;if(q.d!==dnum())q=S.dq={d:dnum(),h:S.hits,f:0,w:0,got:[0,0,0,0],n:q.n||0};return q};
const DAY=[["砍 1500 斧","开着就算，自己砍的也算",1500,()=>S.hits-DQ().h],["打赢 5 只怪","路上的、关卡里的都算",5,()=>DQ().f],["和人对决一场","输赢都算，在「对决」里找人",1,()=>DQ().w]];
const dayDone=i=>i<3?DAY[i][3]()>=DAY[i][2]:[0,1,2].every(dayDone),dayDot=()=>[0,1,2,3].some(i=>dayDone(i)&&!DQ().got[i]);
const dayGift=i=>E.wood(S)*(i<3?400:1200);
let dayT=0;const daySaid={};function dayTick(dt){dayT-=dt;if(dayT>0)return;dayT=2;const q=DQ();for(let i=0;i<3;i++)if(dayDone(i)&&!q.got[i]&&!daySaid[q.d+"_"+i]&&!F&&!TA){daySaid[q.d+"_"+i]=1;toast(`今天的「${DAY[i][0]}」做完了<br>去「更多 → 今日」领`);AU.k("bell",.5,1.3);dots();break}}
function dayPan(){const q=DQ(),row=(i,t,d)=>`<div class="rw"><b>${t}</b><p>${d}</p><button class="bt ${dayDone(i)&&!q.got[i]?"go":""}" data-d="${i}" ${dayDone(i)&&!q.got[i]?"":"disabled"}>${q.got[i]?"领过了":dayDone(i)?"领取":i<3?`${Math.min(DAY[i][2],Math.max(0,DAY[i][3]()))} / ${DAY[i][2]}`:"没做完"}</button></div>`;
 panel("今日",DAY.map((a,i)=>row(i,a[0],`${a[1]}。灵木 +${fmt(dayGift(i))}`)).join("")+row(3,"三件都做完",`灵木 +${fmt(dayGift(3))}，再吃一颗延寿丹，这一世寿元上限 +6%`)+`<p class="nt">每天零点换新的。${q.n?`你已经做满 ${q.n} 天。`:""}</p>`);
 $$("#pB [data-d]").forEach(b=>b.onclick=()=>{const i=+b.dataset.d,q=DQ();if(q.got[i]||!dayDone(i))return dayPan();q.got[i]=1;S.run.w+=dayGift(i);if(i===3){S.run.lx+=.06;q.n++;AU.play("laugh2",1);V.burst()}AU.k("coins",.9);save();up();head();life();dots();dayPan()})}
/* 省电：盖一层黑，只留奶蛙和几个数字；一秒画 8 次。收益照算。碰一下就回来 */
let ECO=0,ecoT=0,ecoS=0,ecoN=null,wk=null;
function eco(on){if(on===!!ECO)return;if(on&&(!playing||J||DU||S.run.dead||open_()))return;ECO=on?1:0;$("#eco").hidden=!on;$("#app").classList.toggle("eco",!!on);if(on){sheet(-1);hold=0;ecoS=performance.now();ecoN={s:S.run.s,h:S.hits,r:S.reb};ecoTxt();if(navigator.wakeLock)try{navigator.wakeLock.request("screen").then(x=>{if(ECO)wk=x;else x.release()},()=>{})}catch(e){}}else{idle=0;if(wk){try{wk.release()}catch(e){}wk=null}all()}}
function ecoTxt(){const m=Math.floor((performance.now()-ecoS)/6e4),r=S.run,up=S.reb===ecoN.r&&r.s<N.DS?r.s-ecoN.s:0;$("#ecoT").innerHTML=`<b>${N.name(r.s)}</b><span>修为 ${N.stg(S)>=0?Math.floor(N.frac(S)*100):Math.min(100,Math.floor(r.x/N.tgt(S)*100))}%　灵木 ${fmt(r.w)}</span><span>挂了 ${m} 分钟，砍了 ${fmt(S.hits-ecoN.h)} 斧${up>0?`，升了 ${up} 阶`:""}</span>${N.lFull(S)&&N.stg(S)<17?"<em>修为圆满，等你回来突破</em>":N.ready(S)&&!S.af.j?"<em>修为圆满，等你回来渡劫</em>":""}<small>点一下回来</small>`}
function ecoTick(){if(J||DU||S.run.dead||open_()||!playing){eco(false);return}const n=performance.now();if(n-ecoT>1000){ecoT=n;ecoTxt()}}
document.querySelector("#eco").addEventListener("click",e=>{e.stopPropagation();eco(false)});
