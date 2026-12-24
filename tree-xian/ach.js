/* 1.2.1：成就（用户 12-24 00:30：以后每个游戏都要）。条件都从存档现算，领过记在 S.ml 的 a_ 开头，云端合并只增不减 */
const aK=o=>Object.keys(o||{}).length,aWin=()=>Object.values(S.mon||{}).reduce((a,b)=>a+(+b||0),0),aSeen=()=>Object.keys(S.seen).filter(k=>k<154).length;
const ACHV=[["h1","第一棵树","砍满 1000 斧",()=>[S.hits,1000]],["h2","砍柴的人","砍满 10 万斧",()=>[S.hits,1e5]],["h3","万年不倒","砍满 100 万斧",()=>[S.hits,1e6]],
["r1","走出后山","修到行星级",()=>[S.max,9]],["r3","星云深处","修到宇宙级",()=>[S.max,27]],["r6","不朽","修到不朽级",()=>[S.max,54]],["r9","宇宙之主","修到宇宙之主",()=>[S.max,81]],["r10","真神","修成真神",()=>[S.max,90]],
["m1","第一场硬仗","打赢 10 只怪",()=>[aWin(),10]],["m2","万族皆识","打赢 500 只怪",()=>[aWin(),500]],["mk","见多识广","66 种怪都打赢过",()=>[aK(S.mon),66]],
["i1","满屋法宝","见过 40 件法宝",()=>[aSeen(),40]],["i2","法宝库","见过全部 154 件法宝",()=>[aSeen(),154]],["z1","布阵","布出 5 种阵法",()=>[aK(S.kinds),5]],["z2","阵法宗师","布出全部阵法",()=>[aK(S.kinds),N.CB.length-1]],
["f1","第一朵异火","降服一朵异火",()=>[aK(S.fr),1]],["f2","万火之主","降服全部异火",()=>[aK(S.fr),N.FR.length]],["s1","斗技在身","学会 3 门斗技",()=>[aK(S.sk),3]],["s2","样样都会","学会全部斗技",()=>[aK(S.sk),N.SK.length]],
["p1","道友满座","结交 5 位道友",()=>[aK(S.pal),5]],["rc","六族之盟","和 6 个种族都结盟",()=>[Object.values(S.rc||{}).filter(c=>c>=3).length,6]],["iv","同境无敌","在任意境界做到同境无敌",()=>[aK(S.inv),1]],
["d1","头一回转世","入一次轮回",()=>[S.reb,1]],["d2","十世轮回","入十次轮回",()=>[S.reb,10]],["w1","以武会友","对决赢 1 场",()=>[(S.dw||{}).w||0,1]],["w2","天骄","对决赢 50 场",()=>[(S.dw||{}).w||0,50]],["dq","日日不断","每日三件事做满 7 天",()=>[(S.dq||{}).n||0,7]],["ev","机缘深厚","碰到过 60 种机缘",()=>[aK(S.evs),60]]];
const aOk=a=>{const[x,n]=a[3]();return x>=n},achDot=()=>ACHV.some(a=>aOk(a)&&!S.ml["a_"+a[0]]),aGift=()=>E.wood(S)*500;
let acT=6;const acS={};function achTick(dt){acT-=dt;if(acT>0)return;acT=3;if(F||TA||J)return;for(const a of ACHV)if(aOk(a)&&!S.ml["a_"+a[0]]&&!acS[a[0]]){acS[a[0]]=1;toast(`成就「${a[1]}」达成<br>去「更多 → 成就」领`);AU.k("bell",.5,1.5);dots();break}}
MENU.ach=()=>{const L=ACHV.map(a=>({a,ok:aOk(a),g:S.ml["a_"+a[0]]})).sort((x,y)=>(y.ok&&!y.g)-(x.ok&&!x.g)||(x.g?1:0)-(y.g?1:0)),n=L.filter(q=>q.ok).length,q=L.filter(q=>q.ok&&!q.g).length;
 panel(`成就 ${n} / ${ACHV.length}`,(q?`<button class="bt go" id="aA">一键领取 ${q} 个</button>`:"")+L.map(({a,ok,g})=>{const[x,m]=a[3]();return`<div class="rw ${ok?"":"lk"}"><b>${a[1]}</b><p>${a[2]}。灵木 +${fmt(aGift())}</p><button class="bt ${ok&&!g?"go":""}" data-h="${a[0]}" ${ok&&!g?"":"disabled"}>${g?"领过了":ok?"领取":`${fmt(Math.min(x,m))} / ${fmt(m)}`}</button></div>`}).join(""));
 const take=k=>{const a=ACHV.find(a=>a[0]===k);if(!a||!aOk(a)||S.ml["a_"+k])return 0;S.ml["a_"+k]=1;S.run.w+=aGift();return 1},done=()=>{AU.k("coins",.9);AU.play("laugh1",1);save();up();head();dots();MENU.ach()};$$("#pB [data-h]").forEach(b=>b.onclick=()=>{if(take(b.dataset.h))done()});if(q)$("#aA").onclick=()=>{ACHV.forEach(a=>take(a[0]));done()}};
