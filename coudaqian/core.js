/* ===================== 奶蛙牌：凑大钱 · 经济核心（不碰界面） ===================== */
const CFG={
 handBase:300,handG:8,tableG:30,        // 加牌价：15 × 6^(张数-1) × 30^桌号
 autoBase:200,autoG:1.17,autoM:.12,    // 自动加成：价 40×1.16^级×25^桌号，效果 ×1.12/级
 autoTF:20,autoMs:25,
 mastBase:1000,mastTF:3,mastG:1.25,mastM:.1,
 expBase:5000,expG:1.6,expDur:240,
 chipDiv:8,chipPow:1/5,chipBonus:.1,chipK:30,
 tapCd:.6,crownAt:28,crownM:.5,costScale:12,autoInt:3
};
let G=null;const CB={};       // CB.flip/CB.debt/CB.unit… 由界面挂
let UID=1;const GROWN=40;
const R=Math.random;
function newCard(s,r,q){return{id:UID++,s,r,q:q||0}}
function stdDeck(){const d=[];for(let s=0;s<4;s++)for(let r=2;r<=14;r++)d.push(newCard(s,r,0));return d}
function newTable(i){return{i,deck:stdDeck(),hand:3,auto:0,t:0,cd:0,last:null,flips:0,badge:null,exp:null,windNext:false,earn:Z,best:0}}
function freshMeta(){return{chips:0,chipsGot:0,cup:{},crowns:0,crownsGot:0,kup:{},seen:{},units:0,ach:{},lifeAll:Z,lifeK:Z,debt:0,
 expN:0,stats:{flips:0,hands:{},taps:0,prest:0,crown:0,play:0},muted:false,saveT:0,cupLast:{},bossHp:null}}
function newRun(keepMeta){
 const M=keepMeta||freshMeta();
 G=Object.assign(M,{money:Z,lifeR:Z,up:{},mast:{},tables:[newTable(0)],buffs:[],ips:Z,ipsT:0,gift:null,t:0});
 const cs=cupLv("cstart");if(cs)G.money=B.of(100*Math.pow(10,cs-1));
 G.expN=0;
 return G}
const upLv=id=>(G.up[id]||0), cupLv=id=>(G.cup[id]||0), kupLv=id=>(G.kup[id]||0), mastLv=i=>(G.mast[i]||0);
const handCap=()=>5+upLv("hand6")+upLv("hand7")+kupLv("k8")+kupLv("k9");
const maxRank=()=>14+(cupLv("crank1")?1:0)+(cupLv("crank2")?1:0)+(kupLv("kq")?1:0);
const maxTables=()=>1+upLv("tables");

/* ---------- 牌型判定 ---------- */
function evalHand(cs){
 const n=cs.length,byR={},byS=[0,0,0,0],bySR={};
 for(const c of cs){byR[c.r]=(byR[c.r]||0)+1;byS[c.s]++;const k=c.s*100+c.r;bySR[k]=(bySR[k]||0)+1}
 const cnt=Object.values(byR).sort((a,b)=>b-a),mx=cnt[0]||0,fl=Math.max(...byS),sr=Math.max(0,...Object.values(bySR));
 const run=(set)=>{let best=0,cur=0;for(let r=2;r<=17;r++){if(set.has(r)){cur++;if(cur>best)best=cur}else cur=0}return best};
 let st=false,sf=false,royal=false;
 if(n>=5){st=run(new Set(cs.map(c=>c.r)))>=5;
  for(let s=0;s<4;s++){if(byS[s]<5)continue;const set=new Set(cs.filter(c=>c.s===s).map(c=>c.r));if(run(set)>=5){sf=true;if([13,14,15,16,17].every(r=>set.has(r)))royal=true}}}
 let t=0;
 if(royal)t=HI.royal;else if(mx>=9)t=HI.nine;else if(mx>=8)t=HI.eight;else if(sr>=7)t=HI.fseven;else if(mx>=7)t=HI.seven;
 else if(mx>=6)t=HI.six;else if(sr>=5)t=HI.ffive;else if(mx>=5)t=HI.five;else if(sf)t=HI.sflush;else if(mx>=4)t=HI.quads;
 else if(mx>=3&&cnt[1]>=2)t=HI.full;else if(fl>=5)t=HI.flush;else if(st)t=HI.straight;else if(mx>=3)t=HI.trips;
 else if(mx>=2&&cnt[1]>=2)t=HI.two;else if(mx>=2)t=HI.pair;
 return t}

/* ---------- 倍率 ---------- */
function globalL(){let L=0;
 if(upLv("cat1"))L+=Math.log10(2);if(upLv("cat2"))L+=Math.log10(2);if(upLv("cat3"))L+=Math.log10(3);if(upLv("cat4"))L+=Math.log10(3);
 const un=G.chips;L+=Math.log10(1+un*(CFG.chipBonus+.005*cupLv("cboost")));
 L+=cupLv("cmul")*Math.log10(2)+kupLv("kmul")+CFG.crownM*G.crownsGot;
 L+=Math.log10(1+.05*Object.keys(G.seen).length+.02*G.units+.02*Object.keys(G.ach||{}).length);
 for(const b of G.buffs)L+=Math.log10(b.m);
 return L}
const mastStep=()=>CFG.mastM*(1+.2*cupLv("cmast"));
const MS=lv=>Math.floor(lv/CFG.autoMs)*Math.log10(2);
function handL(t){const l=mastLv(t);return Math.log10(HANDS[t].m)+Math.log10(1+l*mastStep())+MS(l)}
function tableL(T){return Math.log10(1+T.auto*CFG.autoM)+MS(T.auto)}
function autoInt(T){let v=CFG.autoInt*(upLv("auto")?.5:1)*Math.pow(.93,upLv("speed"));if(T.badge==="horse")v*=.75;return Math.max(.5,v)}

/* ---------- 翻牌 ---------- */
let GL_CACHE=0,GL_T=-1;
function flip(T,manual,ctx){
 const k=Math.min(T.hand,T.deck.length),pool=T.deck.slice(),cs=[];
 for(let i=0;i<k;i++){const j=(R()*pool.length)|0;cs.push(pool[j]);pool[j]=pool[pool.length-1];pool.pop()}
 /* 新手好运：还没翻出过对子的话，第 3 次翻牌保证一对 */
 if(!G.seen[HI.pair]&&G.stats.flips>=2&&cs.length>=2){const j=pool.findIndex(c=>c.r===cs[0].r);if(j>=0)cs[1]=pool[j]}
 const t=evalHand(cs);
 for(const c of cs)if(c.gr&&c.r<maxRank()){c.gn=(c.gn||0)+1;if(c.gn>=GROWN){c.gn=0;c.r++;if(c.r>=14)G.stats.grown=(G.stats.grown||0)+1;CB.grow&&CB.grow(T,c)}}
 const aceM=Math.pow(1.25,upLv("ace"));
 let base=0;for(const c of cs)base+=cardVal(c.r)*QUAL[c.q].m*(c.r>=14?aceM:1);
 let L=Math.log10(base)+handL(t)+tableL(T)+(GL_T===G.t?GL_CACHE:(GL_T=G.t,GL_CACHE=globalL()));
 if(manual)L+=upLv("tap")*Math.log10(2);
 const h={t,cards:cs};
 if(T.badge){const b=BADGEI[T.badge];if(b)L+=Math.log10(b.f(h,T,ctx||{}))}
 T.flips++;G.stats.flips++;if(manual)G.stats.taps++;
 G.stats.hands[t]=(G.stats.hands[t]||0)+1;
 const first=!G.seen[t];if(first)G.seen[t]=1;
 if(t>T.best)T.best=t;
 earn(L);T.earn=B.add(T.earn,L);G.stats.hl=G.stats.hl||{};G.stats.hl[t]=B.add(G.stats.hl[t]===undefined?Z:G.stats.hl[t],L);if(t>=HI.quads)G.stats.bigLast={t,L};T.last={cs,t,L,first,manual,bL:Math.log10(base),hL:handL(t)};
 if(T.badge==="stash"&&T.flips%100===0)earn(G.ips+Math.log10(30));
 return T.last}
function earn(L){G.money=B.add(G.money,L);G.lifeR=B.add(G.lifeR,L);G.lifeK=B.add(G.lifeK,L);
 const before=G.lifeAll;G.lifeAll=B.add(G.lifeAll,L);
 const u=unitOf(G.lifeAll);if(u>G.units){G.units=u;CB.unit&&CB.unit(u)}
 while(G.debt<DEBTS.length&&G.lifeAll>=DEBTS[G.debt]-1e-9){G.debt++;CB.debt&&CB.debt(G.debt)}}
function spend(L){if(!B.ge(G.money,L))return false;G.money=B.sub(G.money,L);return true}

/* ---------- 价格 ---------- */
const lg=Math.log10;const CS=()=>lg(CFG.costScale);
/* 前期便宜、后期贵：原价越低涨得越少（原价 100 约 ×1.2，2000 约 ×5，6000 以上 ×12） */
const SC=r=>r+lg(Math.min(CFG.costScale,1+Math.pow(10,Math.min(r,9))/500));
function costUp(u,lv){return SC(lg(u.c)+lv*lg(u.g))}
function costHand(T){return SC(lg(CFG.handBase)+(T.hand-3)*lg(CFG.handG)+T.i*lg(CFG.tableG))}
function costAuto(T,lv){return SC(lg(CFG.autoBase)+(lv==null?T.auto:lv)*lg(CFG.autoG)+T.i*lg(CFG.autoTF))}
function costMast(t){return SC(lg(CFG.mastBase)+t*lg(CFG.mastTF)+mastLv(t)*lg(CFG.mastG))}
function costExp(kind){const b=SC(lg(CFG.expBase)+G.expN*lg(CFG.expG));return kind==="destroy"?b-lg(2):kind==="merge"?b+lg(2):b}
const reqOk=(u,lvf)=>!u.req||u.req.every(r=>lvf(r)>0);

function buyUp(id){const u=UPI[id],lv=upLv(id);if(lv>=u.max||!reqOk(u,upLv))return false;if(!spend(costUp(u,lv)))return false;
 G.up[id]=lv+1;if(id==="tables")G.tables.push(newTable(G.tables.length));return true}
function buyHand(T){if(T.hand>=handCap())return false;if(!spend(costHand(T)))return false;T.hand++;return true}
function buyAuto(T,n){let k=0;while(k<(n||1)&&spend(costAuto(T))){T.auto++;k++}return k}
function buyMast(t){if(!upLv("mast")||!G.seen[t])return false;if(!spend(costMast(t)))return false;G.mast[t]=mastLv(t)+1;return true}
function buyCup(id){const u=CUPI[id],lv=cupLv(id);if(lv>=u.max||!reqOk(u,cupLv))return false;const c=Math.round(u.c*Math.pow(u.g,lv));if(G.chips<c)return false;G.chips-=c;G.cup[id]=lv+1;G.cupLast[id]=lv+1;return true}
function buyKup(id){const u=KUPI[id],lv=kupLv(id);if(lv>=u.max||!reqOk(u,kupLv))return false;const c=Math.round(u.c*Math.pow(u.g,lv));if(G.crowns<c)return false;G.crowns-=c;G.kup[id]=lv+1;return true}

/* ---------- 远征 ---------- */
function expDur(kind){return(kind==="destroy"?120:kind==="merge"?360:CFG.expDur)*Math.pow(.92,upLv("expfast"))}
function startExp(T,kind){if(T.exp)return false;if(kind==="explore"&&!upLv("explore"))return false;if(kind==="destroy"&&!upLv("destroy"))return false;if(kind==="merge"&&!cupLv("cmerge"))return false;
 if(!spend(costExp(kind)))return false;T.exp={kind,t:0,dur:expDur(kind),done:false,open:0};return true}
function rollCard(){
 const mr=maxRank();let r=2+Math.floor(Math.pow(R(),.75)*(mr-1));if(r>mr)r=mr;
 const lk=upLv("lucky");const w=[60,26,10,3.4,.6,kupLv("krain")?.15:0].map((x,i)=>x*Math.pow(1+lk*.06,i));
 let s=w.reduce((a,b)=>a+b),x=R()*s,q=0;for(;q<w.length-1;q++){x-=w[q];if(x<0)break}
 const c=newCard((R()*4)|0,Math.min(r,13),q);if(R()<.12){c.gr=1;c.r=Math.min(c.r,9)}else c.r=r;return c}
function expResult(T){const n=2+upLv("expopt");const cs=[];for(let i=0;i<n;i++)cs.push(rollCard());return cs}
function acceptCard(T,c){(T||G.tables[0]).deck.push(c);G.expN++}
function destroyCard(T,id){const i=T.deck.findIndex(c=>c.id===id);if(i>=0&&T.deck.length>1)T.deck.splice(i,1)}
function mergeCards(T,a,b){const A=T.deck.find(c=>c.id===a),Bc=T.deck.find(c=>c.id===b);if(!A||!Bc||A===Bc||A.r!==Bc.r)return null;
 T.deck=T.deck.filter(c=>c!==A&&c!==Bc);const n=newCard(A.s,Math.min(maxRank(),A.r+1),Math.min(QUAL.length-2+(kupLv("krain")?1:0),Math.max(A.q,Bc.q)+1));T.deck.push(n);return n}

/* ---------- 转生 ---------- */
function chipsTotal(L){return L<CFG.chipDiv?0:Math.floor(CFG.chipK*(1+(G?G.crownsGot:0))*Math.pow(10,(L-CFG.chipDiv)*CFG.chipPow)+1e-9)}
const chipGain=()=>Math.max(0,chipsTotal(G.lifeK)-G.chipsGot);
function prestige(){const g=chipGain();if(g<1)return false;G.chips+=g;G.chipsGot+=g;G.stats.prest++;
 const keep=cupLv("ckeep")?G.tables[0].deck:null;const M=pickMeta();newRun(M);if(keep)G.tables[0].deck=keep;return true}
const crownTotal=L=>L<CFG.crownAt?0:Math.floor(L-CFG.crownAt+1+1e-9);
const crownGain=()=>Math.max(0,crownTotal(G.lifeAll)-G.crownsGot);
function crown(){const g=crownGain();if(g<1)return false;G.crowns+=g;G.crownsGot+=g;G.stats.crown++;
 G.chips=0;G.chipsGot=0;G.cup={};G.lifeK=Z;const M=pickMeta();newRun(M);
 return true}
function pickMeta(){const M={};for(const k of Object.keys(freshMeta()))M[k]=G[k];return M}

/* ---------- 每帧 ---------- */
function tick(dt){G.t+=dt;G.stats.play+=dt;
 G.buffs=G.buffs.filter(b=>(b.t-=dt)>0);
 const res={},out=[];
 {for(const T of G.tables){T.t+=dt;const iv=autoInt(T);if(T.t>=iv){T.t-=iv;if(T.t>iv)T.t=0;out.push(T)}}}
 for(const T of G.tables){if(T.cd>0)T.cd-=dt;if(T.frozen>0)T.frozen-=dt;
  if(T.exp&&!T.exp.done){T.exp.t+=dt;if(T.exp.t>=T.exp.dur){T.exp.done=true;CB.expDone&&CB.expDone(T)}}}
 const rs=[];for(const T of out){if(T.frozen>0)continue;const r=flip(T,false,{res,big3:G.big3||0});r.T=T;rs.push(r)}
 if(rs.length)G.big3=rs.filter(r=>r.t>=3).length;
 // 共鸣：同一轮里多桌同牌型
 if(rs.length>1){const c={};rs.forEach(r=>c[r.t]=(c[r.t]||0)+1);for(const r of rs)if(c[r.t]>1&&r.t>0){earn(r.L+Math.log10(.5*(c[r.t]-1)));r.res=c[r.t]}}
 // 每秒收益（滑动估计）
 G.ipsAcc=(G.ipsAcc==null?Z:G.ipsAcc);for(const r of rs)G.ipsAcc=B.add(G.ipsAcc,r.L);
 G.ipsT+=dt;if(G.ipsT>=5){G.ips=G.ipsAcc===Z?Z:G.ipsAcc-Math.log10(G.ipsT);G.ipsAcc=Z;G.ipsT=0}
 return rs}
function tap(T){if(T.cd>0||T.frozen>0)return null;T.cd=CFG.tapCd;const r=flip(T,true,{});r.T=T;return r}

if(typeof module!=="undefined")module.exports={CFG,get G(){return G},newRun,tick,tap,flip,buyUp,buyHand,buyAuto,buyMast,buyCup,buyKup,costUp,costHand,costAuto,costMast,costExp,startExp,expResult,acceptCard,destroyCard,mergeCards,prestige,chipGain,crown,crownGain,upLv,cupLv,handCap,evalHand,globalL,maxTables,reqOk,mastLv};
