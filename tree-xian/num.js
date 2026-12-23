/* 奶蛙砍树修仙 · 数值和规则（不碰画面，机器人 tools/sim.cjs 直接用）
   境界名单独放 REALM，想换体系只改这一张表 */
"use strict";
(function(G){
const REALM=["学徒级","行星级","恒星级","宇宙级","域主级","界主级","不朽级"],NUM="一二三四五六七八九".split("");
const PLACE=["小区楼下","一整颗星球","太阳边上","星云深处","自己的领域","体内小世界","宇宙尽头"];
const Q=[["白","#d8d8d0"],["绿","#6fd45a"],["蓝","#4aa8ff"],["紫","#b56bff"],["橙","#ff9a2e"],["红","#ff4b4b"],["金","#ffe14a"],["彩","#ff7ae0"]],QM=[1,1.6,2.6,4.2,7,12,20,36];
const SLOT=[["ax","斧头",["塑料玩具斧","折叠凳","平底锅","消防斧","菜刀绑竹竿","大魔王的叉子","电锯没插电","开天小板斧"]],["hd","头",["一次性浴帽","锅盖","纸箱","安迪的头盔","半个西瓜皮","红绿灯","长老的发套","会发光的电饭煲"]],["bd","身",["大裤衩","秋衣","快递袋","雨披","奶奶织的毛衣","外卖员马甲","凉席铠甲","星空被套"]],["ft","脚",["一只袜子","人字拖","雨靴","溜冰鞋","恐龙拖鞋","弹簧鞋","风火平衡车","踩着两朵云"]],["hn","手",["塑料袋","橡胶手套","烤箱手套","拳击手套","一只龙虾钳","机械手","功夫护腕","无敌大巴掌"]],["rg","挂件",["皮筋","门禁卡","钥匙扣","煮鸡蛋","空调遥控器","小区车位证","迷你神树","奶蛙本蛙手办"]]];
/* 套装（12-22 23:39 和用户聊完定的核心）：每件装备除了颜色还属于一套。像奶蛙牌凑牌型一样凑：差一件和凑齐差几十倍。
   三件起有特效，六件翻倍。[字, 名字, 颜色, 特效说明] */
const SET=[["厨","厨房套","#ff7a4a","暴击率 +15%"],["送","外卖套","#ffc91f","自己砍快一半"],["奶","奶奶套","#5fcf7a","木头 +150%"],["工","工地套","#9aa8c0","装备掉得更勤"],["魔","魔王套","#e0486a","暴击从 3 倍变 8 倍"],["星","星空套","#7a8cff","更容易出好颜色"]];
/* 凑法：按六件里各套的件数从多到少认。从小到大 */
const CB=[["散装",1],["一双",1.5],["两双",2.5],["三件套",4],["三双",8],["三带二",12],["四件套",20],["双三件",45],["四带二",70],["五件套",130],["大杂烩",300],["全套",500]];
function kind(c){const a=[...c].sort((x,y)=>y-x),n=a.reduce((x,y)=>x+y,0);if(a[0]===6)return 11;if(a[0]===5)return 9;if(a[0]===4)return a[1]===2?8:6;if(a[0]===3)return a[1]===3?7:a[1]===2?5:3;if(a[0]===2)return a[2]===2?4:a[1]===2?2:1;return n===6?10:0}
/* 部位和套装跟着境界一样样来：SO 第几阶多一个部位，SETO 第几阶开始掉这一套；SW 掉的份量，SM 凑满三件以后这套本身再乘多少 */
const SO=[0,0,0,3,9,18],SETO=[0,0,0,9,18,27],SW=[25,25,25,16,9,5],SM=[1,1,1,1.6,3,6];
const slots=S=>SO.filter(x=>S.max>=x).length,sets=S=>SETO.map((x,i)=>i).filter(i=>S.max>=SETO[i]);
function pick(S,R){const L=sets(S),w=i=>SW[i]*(S.run.wish===i?2.5:1);let t=0;for(const i of L)t+=w(i);t*=R();for(const i of L){t-=w(i);if(t<0)return i}return L[0]}
const mul=c=>{let m=CB[kind(c)][1],b=1;for(let i=0;i<6;i++)if(c[i]>=3)b=Math.max(b,SM[i]);return m*b};
const cnt=g=>{const c=[0,0,0,0,0,0];for(const k in g)c[g[k].k]++;return c},same=g=>{const v=Object.values(g);return v.length===6&&v.every(x=>x.q===v[0].q)},ef=n=>n>=6?2:n>=3?1:0;
/* 伙伴：到了第几阶来投奔，每级加多少 */
const PAL=[["ck","奶鸡",11,"exp",.10,"经验"],["ct","奶猫",14,"crit",.012,"暴击率"],["dg","奶狗",17,"wood",.15,"木头"],["ms","奶鼠",20,"off",.06,"离线收益"],["hr","奶马",24,"spd",.03,"自动砍的速度"],["eg","奶蛋",29,"luck",.004,"好东西的概率"],["m6","奶蛙长老",35,"exp",.18,"经验"],["an","安迪",42,"all",.12,"所有收益"]];
const MAX=63,OFFH=8;
/* 经验表：tools/calib.cjs 算的，先定每一阶要砍多少斧，再乘机器人砍到那时候的力气；40 阶以后按比例往上推 */
const NEED=/*N*/[56,360,1280,15700,66700,186000,459000,968000,2020000,229000000,823000000,2350000000,7710000000,20600000000,52100000000,139000000000,383000000000,1010000000000,22300000000000,131000000000000,315000000000000,611000000000000,1160000000000000,2310000000000000,4620000000000000,8800000000000000,17500000000000000,49200000000000000,125000000000000000,267000000000000000,564000000000000000,1190000000000000000,2370000000000000000,5100000000000000000,10100000000000000000,32800000000000000000,121000000000000000000,240000000000000000000]/*N*/;
const need=s=>s<NEED.length?NEED[s]:Math.round(NEED[NEED.length-1]*Math.pow(NG,s-NEED.length+1)),NG=/*G*/2.340/*G*/;
const lv=s=>Math.pow(1.32,s),wl=s=>Math.pow(1.2,s);
const fresh=()=>({s:0,x:0,w:0,g:{},bag:{},c:[0,0,0,0,0,0],m:1,kd:0,wish:-1,up:{tree:0,str:0,spd:0},n:0});
const mk=()=>({v:1,rev:0,run:fresh(),max:0,fruit:0,reb:0,pal:{},hits:0,best:0,t:0,seen:{},kinds:{},ml:{},pass:0,vs:.9,vm:.4,cd:0});
function palSum(S,k){let t=0;for(const p of PAL)if(p[3]===k)t+=(S.pal[p[0]]||0)*p[4];return t}
const E={
 atk:S=>{let p=2;for(const k in S.run.g)p+=S.run.g[k].p;return p*Math.pow(1.16,S.run.up.str)*S.run.m},
 all:S=>(1+.6*S.fruit)*(1+palSum(S,"all"))*(1+.05*Object.keys(S.kinds).length),
 exp:S=>E.atk(S)*E.all(S)*(1+palSum(S,"exp")),
 crit:S=>Math.min(.9,.06+palSum(S,"crit")+.15*ef(S.run.c[0])),
 cd:S=>3+5*ef(S.run.c[4]),
 drop:S=>.34+.2*ef(S.run.c[3]),
 luck:S=>Math.min(.66,.25+S.run.up.tree*.011+palSum(S,"luck"))+.04*ef(S.run.c[5]),
 rate:S=>(1.2+S.run.up.spd*.12)*(1+palSum(S,"spd"))*(1+.5*ef(S.run.c[1])),
 wood:S=>wl(S.run.s)*(1+palSum(S,"wood"))*(1+palSum(S,"all"))*(1+.25*S.fruit)*(1+1.5*ef(S.run.c[2])),
 off:S=>.5+palSum(S,"off"),
 auto:S=>S.max>=9,
 power:S=>Math.round(E.exp(S)*(1+E.crit(S)*(E.cd(S)-1))*10)};
const UP={tree:["浇水","神树长得好，掉的东西更好",30,1.62,40],str:["练力气","每一斧都更疼",18,1.42,999],spd:["磨斧头","自己砍得更快",70,1.75,20]};
const cost=(S,k)=>Math.round(UP[k][2]*Math.pow(UP[k][3],S.run.up[k])),palCost=(S,i)=>Math.round(400*Math.pow(1.2,PAL[i][2])*Math.pow(1.7,S.pal[PAL[i][0]]||0));
const buy=(S,k)=>{const c=cost(S,k);if(S.run.w<c||S.run.up[k]>=UP[k][4])return false;S.run.w-=c;S.run.up[k]++;return true};
const buyPal=(S,i)=>{const p=PAL[i],c=palCost(S,i);if(S.max<p[2]||S.run.w<c)return false;S.run.w-=c;S.pal[p[0]]=(S.pal[p[0]]||0)+1;return true};
/* 到顶了：九阶满，等渡劫（只有大境界卡，小阶自动升） */
const ready=S=>S.run.s<MAX&&S.run.s%9===8&&S.run.x>=need(S.run.s);
/* 品质封顶：学徒级最多紫，每升一个大境界多开一档 */
const qcap=S=>Math.min(7,3+(S.run.s/9|0));
/* 一身装备值多少：力气 × 凑法 × 暴击 × 速度，用来比哪身强 */
function score(S,g){let p=2;for(const k in g)p+=g[k].p;const c=cnt(g),cr=Math.min(.9,.06+palSum(S,"crit")+.15*ef(c[0]));return p*mul(c)*(same(g)?3:1)*(1+cr*(2+5*ef(c[4])))*(1+.5*ef(c[1])*(E.auto(S)?.6:0))}
function wear(S,g){S.run.g=g;S.run.c=cnt(g);S.run.kd=kind(S.run.c);S.run.m=mul(S.run.c)*(same(g)?3:1);const n=!S.kinds[S.run.kd]&&S.run.kd>0;if(n)S.kinds[S.run.kd]=1;return n}
/* 衣柜里能拼出来的最强一身：挑一套凑 a 件、再挑一套凑 b 件，剩下拿力气最大的 */
function best(S){const B=S.run.bag,K=SLOT.map(s=>s[0]).filter(k=>B[k]);let top=null,ts=0;const mx={};for(const k of K){let m=null;for(const x in B[k])if(!m||B[k][x].p>m.p)m={...B[k][x],k:+x};mx[k]=m}
 const take=(L,x,n)=>L.filter(k=>B[k][x]).sort((a,b)=>mx[a].p-B[a][x].p-(mx[b].p-B[b][x].p)).slice(0,n),tr=g=>{const v=score(S,g);if(v>ts*1.000001){ts=v;top=g}};tr({...mx});
 for(let x=0;x<6;x++)for(let a=2;a<=6;a++){const A=take(K,x,a);if(A.length<a)break;const g={...mx};A.forEach(k=>g[k]={...B[k][x],k:x});tr(g);const r=K.filter(k=>!A.includes(k));for(let y=0;y<6;y++)if(y!==x)for(let b=2;b<=6-a;b++){const C=take(r,y,b);if(C.length<b)break;const h={...g};C.forEach(k=>h[k]={...B[k][y],k:y});tr(h);if(a===2&&b===2){const w=r.filter(k=>!C.includes(k));for(let z=0;z<6;z++)if(z!==x&&z!==y&&w.length===2&&B[w[0]][z]&&B[w[1]][z])tr({...h,[w[0]]:{...B[w[0]][z],k:z},[w[1]]:{...B[w[1]][z],k:z}})}}}
 /* 大杂烩：六件六套 */if(K.length===6){const u=[],g={};let ok=1;for(const k of[...K].sort((a,b)=>Object.keys(B[a]).length-Object.keys(B[b]).length)){let m=null;for(const x in B[k])if(!u.includes(+x)&&(!m||B[k][x].p>m.p))m={...B[k][x],k:+x};if(!m){ok=0;break}u.push(m.k);g[k]=m}if(ok)tr(g)}
 return{g:top,s:ts,now:score(S,S.run.g)}}
/* 砍一斧。返回这一斧发生了什么 */
function hit(S,R){R=R||Math.random;const r=S.run,o={};S.hits++;r.n++;const c=R()<E.crit(S);o.crit=c;o.e=E.exp(S)*(c?E.cd(S):1);
 r.x+=o.e;r.w+=E.wood(S)*.25;
 if(r.n<=3||R()<E.drop(S)){const slot=r.n<=3?r.n-1:Math.floor(R()*slots(S)),u=E.luck(S);let q=0;const top=qcap(S);while(q<top&&R()<u)q++;const k=SLOT[slot][0],x=pick(S,R),g={q,p:lv(r.s)*QM[q]*(.85+R()*.3),k:x};o.slot=slot;o.q=q;o.k=x;
  /* 每个部位每一套各留最好的一件在衣柜里；放上去整身更强就自动换 */const b=r.bag[k]||(r.bag[k]={});if(!b[x]||g.p>b[x].p){if(b[x])o.w=E.wood(S)*(b[x].q+1);b[x]={q,p:g.p};o.bag=1;const n={...r.g,[k]:g};if(!r.g[k]||score(S,n)>score(S,r.g)){const od=r.kd;o.nk=wear(S,n);o.up=1;if(r.kd!==od)o.kd=r.kd}}else o.w=E.wood(S)*(q+1);if(o.w)r.w+=o.w}
 while(r.x>=need(r.s)){if(r.s%9===8&&r.s<MAX){r.x=need(r.s);break}r.x-=need(r.s);r.s++;o.lvl=1}
 if(r.s>S.max){S.max=r.s}return o}
function ascend(S){if(!ready(S))return false;S.run.x=0;S.run.s++;if(S.run.s>S.max)S.max=S.run.s;return true}
/* 转生：宇宙级开始。道果按这一世走到多远给，第二次走得更远才划算 */
const fruits=S=>S.run.s<27?0:Math.floor(3+Math.pow(S.run.s-27,1.2));
function rebirth(S){const f=fruits(S);if(!f)return 0;S.fruit+=f;S.reb++;S.run=fresh();S.run.s=0;return f}
function offline(S,sec){sec=Math.min(sec,OFFH*3600);if(!E.auto(S)||sec<60)return null;const a={s:S.run.s,w:S.run.w,h:S.hits},n=Math.floor(sec*E.rate(S)*E.off(S));let up=0,best=-1;for(let i=0;i<n;i++){const o=hit(S);if(o.up){up++;if(o.q>best)best=o.q}}return{sec,n,ds:S.run.s-a.s,w:S.run.w-a.w,up,best}}
const name=s=>s>=MAX?`不朽级 第${s-MAX+1}层`:`${REALM[s/9|0]} ${NUM[s%9]}阶`;
const fmt=v=>{if(v<1e4)return String(Math.floor(v));const U=["万","亿","兆","京","垓","秭","穰","沟","涧","正","载"];let i=-1;while(v>=1e4&&i<U.length-1){v/=1e4;i++}return(v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v))+U[i]};
const N={SO,SETO,SM,slots,sets,mul,SET,CB,kind,cnt,score,wear,best,same,ef,qcap,NEED,REALM,PLACE,NUM,Q,QM,SLOT,PAL,MAX,OFFH,UP,need,E,cost,palCost,buy,buyPal,ready,hit,ascend,fruits,rebirth,offline,name,fmt,mk,fresh};
if(typeof module!=="undefined")module.exports=N;else G.N=N;
})(typeof window!=="undefined"?window:globalThis);
