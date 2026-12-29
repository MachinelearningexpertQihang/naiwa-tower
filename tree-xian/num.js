/* 奶蛙砍树修仙 · 数值和规则（不碰画面，机器人 tools/sim.cjs 直接用）
   境界名单独放 REALM，想换体系只改这一张表 */
"use strict";
(function(G){
const REALM=["学徒级","行星级","恒星级","宇宙级","域主级","界主级","不朽级","宇宙尊者","宇宙霸主","宇宙之主","真神"],NUM="一二三四五六七八九".split("");
const PLACE=["后山老林","荒星","赤阳之畔","星云深处","自己的领域","体内世界","宇宙尽头","天河源头","龙骸王座","万界之海","神国"],RN=REALM.length,ri=s=>Math.min(RN-1,s/9|0);
const Q=[["普通","#d8d8d0"],["优秀","#6fd45a"],["精良","#4aa8ff"],["史诗","#b56bff"],["传说","#ff9a2e"],["神话","#ff4b4b"],["至尊","#ffe14a"],["永恒","#ff7ae0"]],QM=[1,1.6,2.6,4.2,7,12,20,36];
const ITEMS=typeof module!=="undefined"?require("./items.js"):G.ITEMS,SLOT=[["ax","斧"],["hd","冠"],["bd","袍"],["ft","靴"],["hn","镯"],["rg","玉"],["wg","翼"]];
/* 一件法宝：{q 品级, p 根骨, k 哪一行, e 哪个境界的}。名字和图看境界 + 是不是天品以上 */
const lg=g=>g.q>=4?1:0,itN=(i,g)=>ITEMS[g.e||0][i][lg(g)*2],itD=(i,g)=>ITEMS[g.e||0][i][lg(g)*2+1],itK=(i,g)=>(g.e||0)<7?i*14+(g.e||0)*2+lg(g):98+i*8+(g.e-7)*2+lg(g);
const MS=typeof module!=="undefined"?require("./mon.js"):G.MONS,{MON,STG,SK,FR,AF,AFN}=MS;
/* 阵法：每件法宝除了品级还属于一行。七件里同一行的越多，阵越大，差一件和凑齐差几十倍（像奶蛙牌 2 凑牌型）。
   三件起有特效，六件翻倍。用户 12-22 23:44：名字必须是正经修仙的，不许搞笑套装 */
const SET=[["金","金行","#f0c030","暴击率 +15%"],["水","水行","#4aa8ff","自动砍快一半"],["木","木行","#5fcf7a","灵木 +150%"],["土","土行","#c08a50","掉法宝的机会 +20%"],["火","火行","#ff5a3c","暴击从 3 倍变 8 倍"],["混","混沌","#b87cff","出好品级 +4%"]];
/* 凑法：按六件里各行的件数从多到少认。从小到大 */
const CB=[["没成阵",1],["两仪阵",1.5],["双仪阵",2.5],["三才阵",4],["六爻阵",8],["三才两仪阵",12],["四象阵",20],["双三才阵",45],["四象两仪阵",70],["五方阵",130],["四象三才阵",190],["五方两仪阵",260],["混元阵",320],["六合阵",500],["七星阵",2500]];
function kind(c){const a=[...c].sort((x,y)=>y-x);if(a[0]>=7)return 14;if(a[0]===6)return 13;if(a[5])return 12;if(a[0]===5)return a[1]===2?11:9;if(a[0]===4)return a[1]===3?10:a[1]===2?8:6;if(a[0]===3)return a[1]===3?7:a[1]===2?5:3;return a[0]===2?a[2]===2?4:a[1]===2?2:1:0}
/* 部位和套装跟着境界一样样来：SO 第几阶多一个部位，SETO 第几阶开始掉这一套；SW 掉的份量，SM 凑满三件以后这套本身再乘多少 */
const SO=[0,0,0,0,3,9,18],SETO=[0,0,0,9,18,27],SW=[25,25,25,16,9,5],SM=[1,1,1,1.6,3,6];
const slots=S=>SO.filter(x=>S.max>=x).length,sets=S=>SETO.map((x,i)=>i).filter(i=>S.max>=SETO[i]);
function pick(S,R){const L=sets(S),w=i=>SW[i]*(S.run.wish===i?2.5:1);let t=0;for(const i of L)t+=w(i);t*=R();for(const i of L){t-=w(i);if(t<0)return i}return L[0]}
const mul=c=>{let m=CB[kind(c)][1],b=1;for(let i=0;i<6;i++)if(c[i]>=3)b=Math.max(b,SM[i]);return m*b};
const cnt=g=>{const c=[0,0,0,0,0,0];for(const k in g)c[g[k].k]++;return c},same=g=>{const v=Object.values(g);return v.length===7&&v.every(x=>x.q===v[0].q)},ef=n=>n>=6?2:n>=3?1:0;
/* 伙伴：到了第几阶来投奔，每级加多少 */
const PAL=[["ck","奶鸡",11,"exp",.10,"经验"],["ct","奶猫",14,"crit",.012,"暴击率"],["dg","奶狗",17,"wood",.15,"木头"],["ms","奶鼠",20,"cd",.1,"暴击倍数"],["hr","奶马",24,"spd",.03,"自动砍的速度"],["eg","奶蛋",29,"luck",.004,"好东西的概率"],["m6","奶蛙长老",35,"exp",.18,"经验"],["an","安迪",42,"all",.12,"所有收益"]];
const MAX=99;
/* 每一阶大概要砍多少斧。12-22 用户说「流程可以慢一些」：第一次渡劫约 10 分钟 */
const CHOP=s=>s<9?[20,55,110,180,250,330,410,500,600][s]:s<18?1300*Math.pow(1.42,s-9):s<27?19000*Math.pow(1.2,s-18):90000*Math.pow(1.22,Math.min(18,s-27))*Math.pow(1.04,Math.max(0,s-45));
/* 经验表：tools/calib.cjs 算的，先定每一阶要砍多少斧，再乘机器人砍到那时候的力气；40 阶以后按比例往上推 */
const NEED=/*N*/[247,17300,80300,2050000,6620000,12000000,35300000,68700000,129000000,3760000000,16500000000,56200000000,157000000000,396000000000,1200000000000,3470000000000,8510000000000,23600000000000,4720000000000000,18200000000000000,39300000000000000,68800000000000000,137000000000000000,303000000000000000,579000000000000000,1060000000000000000,2390000000000000000,9790000000000000000,23700000000000000000,42000000000000000000,90000000000000000000,200000000000000000000,400000000000000000000,939000000000000000000,1.59e+21,5.04e+21,3.67e+22,7.4e+22]/*N*/;
/* ---------- 1.7 蛙之大陆：虚空真神、永恒真神。段位存成 400 起，一阶分 11 小层（外面只看得见阶）。
   虚空一阶 = 1.1e43（八阶界兽那么强），每阶 ×56，永恒九阶正好亿无量大数（用户 12-29：永恒 = 亿、混沌 = 京、神王 = 涧无量大数）；法宝、灵木的成色接着来的时候的层数往上走（LO），所以战力全带得过去 */
const DS=400,DN_=11,stdD=s=>1.1e43*Math.pow(10,1.75*(s-DS)/DN_),CLd=s=>6000*Math.pow(1.012,s-DS);let LO=120;const efS=s=>s>=DS?s-DS+LO:s,syncLO=S=>{if(S.lu&&S.lu.o)LO=S.lu.o};
const need=s=>s>=DS?stdD(s)/10*CLd(s):s<NEED.length?NEED[s]:NEED[NEED.length-1]*Math.pow(NG,Math.min(s,62)-NEED.length+1)*Math.pow(1.95,Math.max(0,s-62)),NG=/*G*/2.545/*G*/;
const lv=s=>Math.pow(1.32,efS(s)),wl=s=>Math.pow(1.2,efS(s));
const fresh=()=>({s:0,x:0,w:0,g:{},bag:{},c:[0,0,0,0,0,0],m:1,kd:0,wish:-1,up:{tree:0,str:0,spd:0,life:0},n:0,age:0,d:0,lx:0,sh:0,ev:[],fl:{},pr:0,tc:0,sl:{},sb:0,inv:{},sc:[0,0]});
const mk=()=>({v:1,rev:0,run:fresh(),max:0,fruit:0,reb:0,pal:{},hits:0,best:0,t:0,seen:{},kinds:{},ml:{},pass:0,vs:.9,vm:.4,cd:0,dao:0,bm:1,bt:0,evs:{},map:-1,die:0,inv:{},bt2:{},gf:{},af:{},rel:{},fr:{},fa:-1,rc:{},sk:{},eq:[],mon:{},wc:{},sty:{},dq:{d:0,h:0,f:0,w:0,got:[0,0,0,0],n:0},dw:{w:0,l:0,st:0,day:'',b:[]},afv:0,rk4:0,cz:{},vd:0,ml3:[0,0,0],jb:0,tj:{},gem:{},clan:{on:0,n:0,lv:0,t:0},dis:[],out:0,rvn:0,jw:{},x6:null,lu:null});
function palSum(S,k){let t=0;for(const p of PAL)if(p[3]===k)t+=(S.pal[p[0]]||0)*p[4];return t+bon(S,k)}
/* 灵物、异火、身上的词条、结盟的种族，都加在这里 */
function bon(S,k){let t=(S.run.af||{})[k]||0;const L=S.rel||{};for(const id in L){const[r,i]=id.split("_"),m=MON[r]&&MON[r][i];if(m&&m.r[2]===k)t+=L[id]*m.r[3]}FR.forEach((f,i)=>{if(f[3]===k&&S.fr&&S.fr[i])t+=f[4]*(S.fa===i?2:1)});if(k==="all"&&S.rc)for(const q in S.rc)if(S.rc[q]>=3)t+=.06;if(k==="all"&&S.mon)for(let r=0;r<RN;r++)if(S.mon[r+"_5"])t+=.08;return t}
/* 寿元：每砍一斧耗一点，一个境界的寿元大约够砍「正常要砍的 1.7 倍」。渡劫成功补满 */
const LIFE=[100,300,800,2000,5000,12000,30000,80000,200000,500000,1000000],YR=/*Y*/[0.024,0.00254,0.00129,0.00218,0.00545,0.0131,0.0178,0.0308,0.0769,0.192,0.384]/*Y*/;
/* ---------- 1.4.0：道心不封顶；称号、轮回、界兽、至宝、奶蛙族、弟子都是一直留着的加成 ---------- */
/* 道心：1.7 以前涨多少算多少，1.7 以后越高涨得越慢，没有上限（玩家 663k：增量游戏为什么有上限） */
const dsoft=x=>x<=.7?x:.7+.15*Math.log(1+(x-.7)/.15),gem=(S,i)=>S.gem&&S.gem[i]?1:0;
/* 称号「某某境无敌」：那个境界做到过同境无敌，又打赢了九位天骄 */const ttl=(S,r)=>!!(S.inv[r]&&(S.tj[r]||0)>=9),ttls=S=>REALM.reduce((a,_,r)=>a+(ttl(S,r)?1:0),0);
const mlN=S=>(S.ml3||[]).reduce((a,b)=>a+b,0),ds=(S,k)=>(S.dis||[]).reduce((a,d)=>a+(d.k===k?d.lv*d.ap:0),0);
/* 永久加成的每一项：[名字, 几倍, 怎么来的]，总表和天骄台都用它 */
const PERM=S=>[["道果",1+.6*S.fruit,`${S.fruit} 个，每个 +60%`],["历世无敌",1+.1*Object.keys(S.inv).length,`${Object.keys(S.inv).length} 个境界，每个 +10%`],["称号",1+.2*ttls(S),`${ttls(S)} 个境界无敌，每个 +20%`],["闯轮回",Math.pow(2,S.vd||0),`走完 ${S.vd||0} 步，每步 ×2`],["镇压界兽",Math.pow(1.5,S.jb||0),`打赢到 ${S.jb||0} 阶，每阶 ×1.5`],["开天印",gem(S,7)?3:1,"宇宙至宝"],["奶蛙族",1+.08*(S.clan&&S.clan.lv||0),`万族榜赢了 ${S.clan&&S.clan.lv||0} 族，每族 +8%`],["出师弟子",1+.05*(S.out||0),`${S.out||0} 位，每位 +5%`]],perm=S=>{let n=0;for(const k in S.inv)n++;return(1+.6*S.fruit)*(1+.1*n)*(1+.2*(S.tj?ttls(S):0))*Math.pow(2,S.vd||0)*Math.pow(1.5,S.jb||0)*(gem(S,7)?3:1)*(1+.08*(S.clan&&S.clan.lv||0))*(1+.05*(S.out||0))},/* 天骄台：永久加成都不算，只比这一境的本事 */base=S=>E.power(S)/perm(S)/E.gift(S)/(1+gem(S,0))/Math.pow(1.15,mlN(S))/(S.bt>0?S.bm:1)/x6("lu",S,1);
/* 族人多，帮着捡柴：每多十倍 +10% 灵木 */const clanW=S=>S.clan&&S.clan.on?Math.log10(1+S.clan.n):0;
/* 1.6 的加成在 hai.js，没加载时当没有 */const x6=(k,S,d)=>N.x6&&N.x6[k]?N.x6[k](S):d;
const E={
 dao:S=>1+dsoft(S.dao+S.run.d)+.15*gem(S,6)+x6("dao",S,0),
 life:S=>S.lu&&S.lu.e?1e300:Math.round(LIFE[ri(S.run.s)]*(1+.06*S.run.up.life+S.run.lx+bon(S,"life"))*(1+gem(S,3))),
 left:S=>Math.max(0,E.life(S)-S.run.age),
 hp:S=>3+2*gem(S,3)+Math.floor(bon(S,"hp")+.02)+(isInv(S)?1:0)+(S.run.kd>=13?1:0)+S.run.sh+(S.mon[ri(S.run.s)+"_5"]?1:0),
 atk:S=>{let p=2;for(const k in S.run.g)p+=S.run.g[k].p*(1+.08*(S.run.sl[k]||0));p*=1+.02*S.run.sb;return p*Math.pow(1.16,S.run.up.str)*Math.pow(S.run.m,E.dao(S))*(1+bon(S,"atk"))*(1+gem(S,0))*Math.pow(1.15,mlN(S))*x6("atk",S,1)},
 all:S=>(S.bt>0?S.bm:1)*(1+palSum(S,"all"))*(1+.05*Object.keys(S.kinds).length)*(1+.05*marks(S))*(isInv(S)?2:1)*perm(S)*x6("all",S,1),
 exp:S=>E.atk(S)*E.all(S)*(1+palSum(S,"exp")+.004*ds(S,2))*E.gift(S),
 /* 供奉：给我们的视频投币、收藏，修为涨得更快（每个币 +15%，每个收藏 +20%，只增不减） */gift:S=>1+Object.values(S.gf||{}).reduce((a,v)=>a+.15*Math.min(2,v.c||0)+(v.f?.2:0),0),
 crit:S=>Math.min(.9,.06+palSum(S,"crit")+.15*ef(S.run.c[0])),
 cd:S=>3+5*ef(S.run.c[4])+palSum(S,"cd")+5*gem(S,4)+.02*ds(S,1),
 drop:S=>.34+.2*ef(S.run.c[3]),
 luck:S=>Math.min(.66,.25+S.run.up.tree*.011+palSum(S,"luck"))+.04*ef(S.run.c[5]),
 /* 1.1.0：自动砍快四倍，挂着也能涨（用户：挂机修仙，自动很重要） */rate:S=>((S.max>=9?4.4:3.2)+S.run.up.spd*.24)*(1+palSum(S,"spd")+.004*ds(S,0))*(1+.5*ef(S.run.c[1]))*(1+.5*gem(S,1))*x6("rate",S,1),
 wood:S=>(syncLO(S),wl(S.run.s))*(1+palSum(S,"wood"))*(1+palSum(S,"all"))*(1+.25*S.fruit)*(1+1.5*ef(S.run.c[2]))*(1+2*gem(S,2))*(1+.1*clanW(S))*x6("wood",S,1),
 /* 1.5：自动砍能关（老存档没这一项，当开着） */auto:S=>!(S.af&&S.af.c===0),
 critMul:S=>1+E.crit(S)*(E.cd(S)-1),power:S=>Math.round(E.exp(S)*E.critMul(S)*10)};
const UP={tree:["引灵浇灌","掉的法宝品级更高",30,1.62,40],str:["淬体","每一斧都更重",18,1.42,999],spd:["御斧诀","斧头自己飞得更快",70,1.75,20],life:["延寿丹","寿元上限 +6%",120,2.6,10]};
const cost=(S,k)=>Math.round(UP[k][2]*Math.pow(UP[k][3],S.run.up[k])),palCost=(S,i)=>Math.round(400*Math.pow(1.2,PAL[i][2])*Math.pow(1.7,S.pal[PAL[i][0]]||0));
const buy=(S,k)=>{const c=cost(S,k);if(S.run.w<c||S.run.up[k]>=UP[k][4])return false;S.run.w-=c;S.run.up[k]++;return true};
const buyPal=(S,i)=>{const p=PAL[i],c=palCost(S,i);if(S.max<p[2]||S.run.w<c)return false;S.run.w-=c;S.pal[p[0]]=(S.pal[p[0]]||0)+1;return true};
/* 到顶了：九阶满，等渡劫（只有大境界卡，小阶自动升） */
/* ---------- 超脱、同境无敌（用户 12-23 00:13） ----------
   压境（run.pr=1）：修为满了不升，接着磨到 1.8 倍才走，这一小阶就算「超脱」（tc 是九个小阶的位图），多花寿元。
   淬炼：七件法宝各有 0~9 阶（sl，跟着部位走，换法宝不丢），花灵木；升大境界清零，但变成 sb 留着一点底子。
   九个小阶全超脱 + 七件（已开放的部位）全九阶 = 同境无敌：这个境界里收益 ×2、天劫多一条命，永久记一枚（每枚收益 +10%） */
const PRS=1.8,tgt=S=>need(S.run.s)*(S.run.pr&&S.run.s<MAX?PRS:1),bits=n=>{let c=0;while(n){c+=n&1;n>>=1}return c};
const full9=S=>S.run.s%9===8&&S.run.x>=need(S.run.s)*PRS*.9999,marks=S=>Math.min(9,bits(S.run.tc)+(full9(S)&&!(S.run.tc&256)?1:0));
const RI=S=>Math.min(MAX-1,S.run.s)/9|0,isInv=S=>!!S.run.inv[RI(S)],slFull=S=>SLOT.slice(0,slots(S)).every(t=>(S.run.sl[t[0]]||0)>=9);
/* 每个境界超脱过哪几阶，跨世一直记着（闯轮回要看） */const czR=S=>{if(S.run.s>=MAX)return;const r=RI(S);const b=S.run.tc|(full9(S)?256:0);if(b)S.cz[r]=(S.cz[r]||0)|b},cz9=(S,r)=>S.inv[r]?9:bits(S.cz[r]||0);
function chkInv(S){if(S.run.s>=MAX||isInv(S)||marks(S)<9||!slFull(S))return 0;S.run.inv[RI(S)]=1;S.inv[RI(S)]=(S.inv[RI(S)]||0)+1;return 1}
const CS=Array.from({length:12},(_,r)=>{let t=0;for(let i=0;i<9;i++)t+=CHOP(r*9+i);return t});
const slCost=(S,k)=>Math.round(9*CS[RI(S)]/CS[0]*wl(RI(S)*9)*Math.pow(1.35,S.run.sl[k]||0));
const temper=(S,k)=>{const c=slCost(S,k),l=S.run.sl[k]||0;if(l>=9||S.run.w<c)return 0;S.run.w-=c;S.run.sl[k]=l+1;return 1};
/* ---------- 榜单分数：一个整数里塞进「第几阶 + 战力」，别人读出来就知道他多强 ----------
   修为榜 1：阶 ×100000 + log10(战力)×1000。天骄榜 2：按「比同阶该有的战力强多少」排，所以各个境界的人都能上榜 */
/* 1.7 的编码：B站 一个分数最多 16777215。修为榜最顶上那一截（1670 万以上）留给大陆，战力榜低两位写第几阶；战力过了 1e80 换粗一点的刻度 */
const lgp=p=>Math.log10(Math.max(1,p)),lp4=p=>{const L=lgp(p);return Math.min(83800,L<=80?Math.round(L*1000):80000+Math.round((L-80)*100))},pl4=v=>v<=80000?Math.pow(10,v/1000):Math.pow(10,80+(v-80000)/100),lo4=s=>s>=DS?Math.min(17,(s-DS)/DN_|0):Math.min(199,s);
const sc1=S=>S.run.s>=DS?16700000+lo4(S.run.s)*4200+Math.min(4199,Math.floor(lgp(E.power(S))*35)):Math.min(166,S.run.s)*100000+Math.min(99999,Math.round(Math.log10(Math.max(1,E.power(S)))*1000)),un4=v=>{const l=v%200,p=pl4(Math.floor(v/200));return{s:l<18&&p>=1e40?DS+l*DN_:l,p}},sc4=S=>lp4(E.power(S))*200+lo4(S.run.s),un1=v=>v>=16700000?{s:DS+Math.min(17,Math.floor((v-16700000)/4200))*DN_,p:Math.pow(10,(v-16700000)%4200/35)}:({s:Math.floor(v/100000),p:Math.pow(10,v%100000/1000)});
const stdAt=s=>s>=DS?stdD(s):need(s)/Math.max(8,CHOP(s))*10,sc2=S=>{const s=Math.min(199,S.run.s);return Math.max(0,Math.min(9999,Math.round((Math.log10(Math.max(1,E.power(S))/stdAt(s))+4)*1000)))*200+s},un2=v=>{const s=v%200;return{s,p:stdAt(s)*Math.pow(10,Math.floor(v/200)/1000-4)}};
/* 早就渡过的劫不用再渡：比前世最高的大境界低两档以上，直接走过去 */const easy=S=>(S.run.s/9|0)+2<=(Math.min(S.max,MAX)/9|0);
/* 走过的境界里还有天骄没打完、还没同境无敌：圆满了先停下，不自己往上走 *//* 1.5.1：开着压境，走过的大境界也不自己往上走，等玩家点 */const stay=S=>{if(!easy(S)||!ready(S))return false;if(S.run.pr)return S.run.x>=need(S.run.s)*PRS*.999;if(S.af&&S.af.t===0)return false;const r=RI(S);return (S.tj[r]||0)<9||!S.inv[r]};
const ready=S=>S.run.s<MAX&&S.run.s%9===8&&S.run.x>=need(S.run.s);
/* 品质封顶：学徒级最多紫，每升一个大境界多开一档 */
const mkA=(q,R)=>{const n=AFN[q],P=[...AF],L=[];for(let i=0;i<n;i++){const a=P.splice(Math.floor(R()*P.length),1)[0];L.push([a[0],+(a[2]*(.8+q*.22)*(.8+R()*.4)).toFixed(3)])}return L};
const /* 1.7.1（玩家：学徒级的传说一件都不掉，图鉴收不齐）：第一世学徒最多出史诗；走过学徒的人转世回来，照样出得了传说 */qcap=S=>Math.min(7,Math.max(S.max>=9?4:0,3+(S.run.s/9|0)));
/* 一身装备值多少：力气 × 凑法 × 暴击 × 速度，用来比哪身强 */
function score(S,g){let p=2;for(const k in g)p+=g[k].p*(1+.08*(S.run.sl[k]||0));const c=cnt(g),cr=Math.min(.9,.06+palSum(S,"crit")+.15*ef(c[0]));return p*Math.pow(mul(c)*(same(g)?3:1),E.dao(S))*(1+cr*(2+5*ef(c[4])))*(1+.5*ef(c[1])*(E.auto(S)?.6:0))}
function wear(S,g){S.run.g=g;S.run.af={};for(const k in g)for(const[a,v]of g[k].a||[])S.run.af[a]=(S.run.af[a]||0)+v;S.run.c=cnt(g);S.run.kd=kind(S.run.c);S.run.m=mul(S.run.c)*(same(g)?3:1);const n=!S.kinds[S.run.kd]&&S.run.kd>0;if(n)S.kinds[S.run.kd]=1;return n}
/* 衣柜里能拼出来的最强一身：挑一套凑 a 件、再挑一套凑 b 件，剩下拿力气最大的 */
function best(S){const B=S.run.bag,K=SLOT.map(s=>s[0]).filter(k=>B[k]);let top=null,ts=0;const mx={};for(const k of K){let m=null;for(const x in B[k])if(!m||B[k][x].p>m.p)m={...B[k][x],k:+x};mx[k]=m}
 const take=(L,x,n)=>L.filter(k=>B[k][x]).sort((a,b)=>mx[a].p-B[a][x].p-(mx[b].p-B[b][x].p)).slice(0,n),tr=g=>{const v=score(S,g);if(v>ts*1.000001){ts=v;top=g}};tr({...mx});
 for(let x=0;x<6;x++)for(let a=2;a<=7;a++){const A=take(K,x,a);if(A.length<a)break;const g={...mx};A.forEach(k=>g[k]={...B[k][x],k:x});tr(g);const r=K.filter(k=>!A.includes(k));for(let y=0;y<6;y++)if(y!==x)for(let b=2;b<=7-a;b++){const C=take(r,y,b);if(C.length<b)break;const h={...g};C.forEach(k=>h[k]={...B[k][y],k:y});tr(h);if(a===2&&b===2){const w=r.filter(k=>!C.includes(k));for(let z=0;z<6;z++)if(z!==x&&z!==y&&w.length>=2&&B[w[0]][z]&&B[w[1]][z])tr({...h,[w[0]]:{...B[w[0]][z],k:z},[w[1]]:{...B[w[1]][z],k:z}})}}}
 /* 混元：六行都有 */if(K.length>=6){const u=[],g={};let ok=1;for(const k of[...K].sort((a,b)=>Object.keys(B[a]).length-Object.keys(B[b]).length)){let m=null;for(const x in B[k])if((!u.includes(+x)||u.length>=6)&&(!m||B[k][x].p>m.p))m={...B[k][x],k:+x};if(!m){ok=0;break}u.push(m.k);g[k]=m}if(ok)tr(g)}
 return{g:top,s:ts,now:score(S,S.run.g)}}
/* 砍一斧。返回这一斧发生了什么 */
/* 用不上的法宝自动换灵木：普通 1 份 … 永恒 30 份 */const SCR=[1,2,3,5,8,12,18,30];
/* 平均一斧能得多少灵木 */const wAvg=S=>{const u=E.luck(S),t=qcap(S);let a=0,p=1;for(let q=0;q<=t;q++){const h=q<t?p*(1-u):p;a+=h*SCR[q];p*=u}return E.wood(S)*(.25+E.drop(S)*a)};
/* 大陆上一斧最多涨多少：再强也得一斧一斧来；人回了原来的宇宙，修为不涨 */const capD=S=>need(S.run.s)*5/CLd(S.run.s),ex1=S=>S.run.s<DS?E.exp(S):S.lu&&S.lu.at?Math.min(E.exp(S),capD(S)):0,/* 这一阶的顶：没突破过就停在这儿 */lGate=S=>{const j=S.run.s-DS;return j>=0&&j%DN_===DN_-1&&(j/DN_|0)>=(S.lu?S.lu.g:0)},lFull=S=>lGate(S)&&S.run.x>=need(S.run.s)*.9999;
function hit(S,R){R=R||Math.random;syncLO(S);const r=S.run,o={};S.hits++;r.n++;/* 修为圆满等渡劫的时候不耗寿元，挂着不会老死 */if((!ready(S)||r.pr)&&!lFull(S)&&!(S.lu&&S.lu.e))r.age+=YR[ri(r.s)];const c=R()<E.crit(S);o.crit=c;o.e=E.exp(S)*(c?E.cd(S):1);
 /* 1.5（玩家：轮回瞬间疯狂升级，来不及压境打天骄）：走过的路，一斧最多涨这一小阶的六十分之一；没走过的不管 */const od_=r.s<S.max;if(r.s>=DS){/* 人在大陆：冒出来的数就是真涨的修为；回了原来的宇宙一点不涨 */if(S.lu&&S.lu.at)r.x+=o.e=Math.min(o.e,od_?need(r.s)/60:capD(S)*(c?2:1))}else r.x+=od_?Math.min(o.e,need(r.s)/Math.max(20,Math.min(60,CHOP(r.s)))):o.e;r.w+=E.wood(S)*.25;
 if(r.n<=3||R()<E.drop(S)){const slot=r.n<=3?r.n-1:Math.floor(R()*slots(S)),u=E.luck(S);let q=0;const top=qcap(S);while(q<top&&R()<u)q++;const k=SLOT[slot][0],x=pick(S,R),e=ri(r.s),g={q,e,p:lv(r.s)*QM[q]*(.85+R()*.3),k:x,a:mkA(q,R)};o.slot=slot;o.q=q;o.e2=e;o.k=x;
  /* 每个部位每一套各留最好的一件在衣柜里；放上去整身更强就自动换 */const b=r.bag[k]||(r.bag[k]={});if(!b[x]||g.p>b[x].p){if(b[x]){o.w=E.wood(S)*SCR[b[x].q];r.sc[0]++;r.sc[1]+=o.w}b[x]={q,p:g.p,e,a:g.a};o.bag=1;o.g=g;const n={...r.g,[k]:g};if(!r.g[k]||score(S,n)>score(S,r.g)){const od=r.kd;o.nk=wear(S,n);o.up=1;if(r.kd!==od)o.kd=r.kd}}else{o.w=E.wood(S)*SCR[q];r.sc[0]++;r.sc[1]+=o.w}if(o.w)r.w+=o.w}
 /* 旧物：以前境界里没见过的法宝，偶尔从树里掉出来，只进图鉴。到了大陆、不入轮回的人也收得齐 */if(o.slot!=null&&S.max>=18&&R()<1/900){const top=Math.min(ri(S.max)-1,RN-1),L=[];for(let e=0;e<=top;e++)for(let i=0;i<SLOT.length;i++)for(const q of[1,4])if(!S.seen[itK(i,{q,e})])L.push([i,{q,e}]);if(L.length){const x=L[R()*L.length|0];S.seen[itK(x[0],x[1])]=1;o.old=x}}
 for(let T;r.x>=(T=tgt(S));){if(r.s%9===8&&r.s<MAX||lGate(S)){r.x=T;break}if(r.pr&&r.s<MAX){r.tc|=1<<r.s%9;o.tc=1}r.x-=T;r.s++;if(r.s<DS||(r.s-DS)%DN_===0)o.lvl=1;if(r.s>=DS&&!od_){r.x=Math.min(r.x,need(r.s)*.5);break}/* 走过的路一斧只升一阶，多出来的最多带半阶 */if(od_){if(r.s<S.max)r.x=Math.min(r.x,need(r.s)*.5);break}}if(r.s%9===8&&r.s<MAX&&r.x>need(r.s)*PRS)r.x=need(r.s)*PRS;czR(S);if(chkInv(S))o.inv=1;
 if(r.s>S.max){S.max=r.s}return o}
function ascend(S){if(!ready(S))return false;czR(S);chkInv(S);for(const k in S.run.sl)S.run.sb+=S.run.sl[k];S.run.sl={};S.run.tc=0;S.run.x=0;S.run.s++;S.run.age=0;S.run.lx*=.5;S.run.sh=0;S.run.d+=.03;if(S.run.s===MAX&&S.lu&&S.lu.on){S.run.s=DS;S.lu.at=1}if(S.run.s>S.max)S.max=S.run.s;S.run.pr=wantP(S);return true}
/* 自动压境：还没全超脱的境界先压着，超脱过的直接走 *//* 1.5.1（玩家：转世、升境界压境会自己关）：af.k=1 是主界面开着的压境，一直开到玩家自己关 */const wantP=S=>S.af&&S.run.s<MAX&&(S.af.k||S.af.p&&cz9(S,RI(S))<9)?1:0;
/* 轮回：渡劫失败、寿元耗尽、自己想重来，都走这里。道果按这一世走到多远给；这一世涨的道心留一半 */
const fruits=S=>S.run.s<9?1:S.run.s<18?2:S.run.s<27?3:Math.floor(4+Math.pow(efS(S.run.s)-27,1.2));
function rebirth(S,why){const f=fruits(S);S.fruit+=f;S.reb++;if(why)S.die++;S.dao+=S.run.d*.35*Math.min(1,.35/Math.max(.35,S.dao));S.bt=0;S.run=fresh();S.run.pr=wantP(S);return f}
/* 按现在的力气，挂着到下一小阶还要多少斧、多少秒 */const eta=S=>{const e1=E.exp(S)*critAvg(S),h=Math.max(0,tgt(S)-S.run.x)/(S.run.s<S.max?Math.min(e1,need(S.run.s)/Math.max(20,Math.min(60,CHOP(S.run.s)))):e1);return{h:Math.ceil(h),t:h/E.rate(S),u:Math.max(0,Math.min(1,S.run.x/tgt(S)))}};
const dead=S=>S.run.age>=E.life(S);
/* ---------- 机缘（随机事件）：ev.js 里的内容，这里只管抽和结算 ----------
   效果：x 这一阶修为的几成；w 相当于多少斧的灵木；l 寿元（占这个境界寿元的几成，负数是折寿）；d 道心；g [最低品级, 哪一行(-1 随机)]；s 护体灵符（渡劫多一条命）；b [几倍, 秒]；f 记一件事 */
let EV=[];const setEV=a=>EV=a;
const evOk=(S,e)=>(!e.lo||S.run.s>=e.lo*9)&&(e.r<0||e.r===ri(S.run.s))&&!S.run.ev.includes(e.id)&&(!e.need||S.run.fl[e.need]||S.evs["f_"+e.need]);
function rollEv(S,R){R=R||Math.random;let L=EV.filter(e=>evOk(S,e));const own=L.filter(e=>e.r>=0);if(own.length&&R()<.8)L=own;const nx=L.filter(e=>e.need);if(nx.length&&R()<.5)L=nx;if(!L.length){S.run.ev=S.run.ev.filter(id=>{const e=EV.find(q=>q.id===id);return e&&e.need});L=EV.filter(e=>evOk(S,e))}return L[Math.floor(R()*L.length)]||null}
/* 磨砺：战力够了更稳。k 是「这个境界该有的战力」的几倍 */
const std=S=>stdAt(S.run.s);
const oddOf=(S,c)=>c.k?Math.max(.15,Math.min(.95,.55*Math.pow(E.power(S)/(std(S)*c.k),.5))):c.p==null?1:c.p;
function give(S,o){syncLO(S);const r=S.run,L=[];if(o.x){const v=need(r.s)*Math.abs(o.x);r.x=Math.max(0,o.x>0?r.x+v:r.x-v);if(o.x>0&&r.s%9===8)r.x=Math.min(r.x,tgt(S));L.push([`修为 ${o.x>0?"+":"-"}${fmt(v)}（这一阶的 ${Math.round(Math.abs(o.x)*100)}%）`,o.x>0])}
 if(o.w){const v=E.wood(S)*o.w;const u=v>0?v:-Math.min(r.w*.5,-v);r.w=Math.max(0,r.w+u);L.push([(u>0?"灵木 +":"灵木 -")+fmt(Math.abs(u)),v>0])}
 if(o.l){const v=Math.round(LIFE[ri(r.s)]*Math.abs(o.l));if(o.l>0)r.age=Math.max(0,r.age-v);else r.age=Math.min(E.life(S)-1,r.age+v);L.push([(o.l>0?"延寿 ":"折寿 ")+v+" 年",o.l>0])}
 if(o.d){const v=o.d*.3;r.d=Math.max(0,r.d+v);L.push([`道心 ${v>0?"+":""}${v.toFixed(3)}`,v>0])}if(o.s){r.sh=Math.min(3,r.sh+o.s);L.push(["得到护体灵符，渡劫多一条命",1])}if(o.b){S.bm=o.b[0];S.bt=o.b[1];L.push([`${o.b[1]} 秒里收益 ×${o.b[0]}`,1])}if(o.f){r.fl[o.f]=1}if(o.rc){const[q,n]=o.rc,a=S.rc[q]||0;S.rc[q]=Math.max(-5,Math.min(9,a+n));L.push([`${MS.RACE[q][0]}好感 ${n>0?"+":""}${n}`,n>0]);if(a<3&&S.rc[q]>=3)L.push([`和${MS.RACE[q][0]}结盟，所有收益 +6%`,1])}if(o.rl){relic(S,o.rl,L)}
 if(o.g){const n=slots(S),i=Math.floor(Math.random()*n),k=SLOT[i][0],q=Math.min(qcap(S),o.g[0]+(r.s/9|0>2?1:0)),L2=sets(S),x=o.g[1]>=0&&L2.includes(o.g[1])?o.g[1]:L2[Math.floor(Math.random()*L2.length)],e=ri(r.s),g={q,e,p:lv(r.s)*QM[q]*1.15,k:x,a:mkA(q,Math.random)},b=r.bag[k]||(r.bag[k]={});if(!b[x]||g.p>b[x].p){b[x]={q,p:g.p,e,a:g.a};const n2={...r.g,[k]:g};if(!r.g[k]||score(S,n2)>score(S,r.g))wear(S,n2)}S.seen[itK(i,g)]=1;L.push([`得到 ${itN(i,g)}（${Q[q][0]}，${SET[x][0]}行）`,1])}
 return L}
/* 灵物：同一只怪的攒到 5 级 */
function relic(S,id,L){const[a,b]=id.split("_"),m=MON[a][b],v=S.rel[id]||0;if(v>=5)return 0;S.rel[id]=v+1;L.push([`${v?"":"得到"}${m.r[0]}${v?` 升到 ${v+1} 级`:""}，${MS.bnt(m.r[2],m.r[3]*(v+1))}`,1]);return 1}
const critAvg=S=>1+E.crit(S)*(E.cd(S)-1);
/* ---------- 遇敌：血量按「这个境界该有的力气」和你自己的力气折中，强了打得快，但不会没得打 ---------- */
/* 路上随机来的只有打过的和下一关的，不来大 boss */
function rollMon(S,R){R=R||Math.random;const r=ri(S.run.s),g=gk(S,r);/* 异族：打过两关以后常来，没见过的先来 */if(g>=2&&R()<.45){const q=[6,7,8].filter(i=>!S.mon[r+"_"+i]),i=q.length?q[0]:6+(R()*3|0);return{r2:r,i,...MON[r][i]}}const L=STG.slice(0,Math.min(5,g+1)),i=g<5&&R()<.5?STG[g]:L[Math.floor(R()*L.length)];return{r2:r,i,...MON[r][i]}}
/* 闯到第几关了：按顺序打赢了几只 */const gk=(S,r)=>{let n=0;while(n<6&&S.mon[r+"_"+STG[n]])n++;return n},bosses=S=>MON.reduce((a,_,r)=>a+(S.mon[r+"_5"]?1:0),0);
/* 血量：该有的力气和你自己的力气折中（暴击也算进去），所以变强有用，但不会一碰就死 */
/* 界兽、天骄、绝地用绝对的段位 at；寻仇的比原来那只高 up 阶 */const mAt=(S,m)=>m.at!=null?m.at:(m.r2<ri(S.run.s)?m.r2*9+8:S.run.s)+(m.up||0);
const monHp=(S,m)=>(m.i===5?205:240)*m.h*(1+.05*m.r2)*Math.pow(critAvg(S),.75)*Math.sqrt(Math.max(1,stdAt(mAt(S,m))/10,/* 大陆上的东西结实，力气再大也得砍几十下 */m.lu?E.exp(S)/30:0)*Math.max(1,E.exp(S)));
const monT=m=>m.T||[24,30,36,26,28,75,30,32,32][m.i];
/* 怪的段位和战力：和玩家用同一把尺子，写给人看的 */const monS=m=>m.at!=null?m.at:m.r2*9+MS.LV[m.i]+(m.up||0),monPw=m=>stdAt(monS(m))*(m.pk||[1,1.1,1.5,1,1.1,2.6,1.2,1.2,1.2][m.i]);
const monHit=(S,crit)=>E.exp(S)*(1+bon(S,"mon"))*(1+gem(S,5))*x6("mon",S,1)*(crit?E.cd(S):1);
/* 打赢：灵木、修为，灵物（霸主必掉），第一次打赢第二只学斗技、打赢霸主降服异火；结过盟的种族掉双份 */
/* 1.4.0（玩家：遭遇战还没有自动砍的收益高）：一场打赢，至少顶「打这一场花的时间」的一倍半，另外按对手强弱保底顶几分钟。重打的只补打架花掉的时间 */
const WM=[.8,1,1.6,.9,1,5,1.2,1.3,1.4],chopE=S=>E.exp(S)*critAvg(S)*E.rate(S),winT=(m,t)=>m.rep?(t||0):Math.max(60*(WM[m.i]||3)*(m.rv?2.5:1),1.6*(t||0));
const dur=t=>t<90?`${Math.round(t)} 秒`:`${+(t/60).toFixed(1)} 分钟`;
function gain(S,T,L){const g=wAvg(S)*E.rate(S)*T,x=S.run.s>=DS?ex1(S)*E.rate(S)*T:chopE(S)*T;S.run.w+=g;S.run.x+=x;L.push([`修为 +${fmt(x)}，灵木 +${fmt(g)}`,1],[`顶自己砍 ${dur(T)}`,1])}
function win(S,m,R,t){R=R||Math.random;const L=[];if(m.sp){gain(S,m.rep?(t||0):Math.max(60*m.sp,1.6*(t||0)),L);return L}
 const id=m.r2+"_"+m.i,n=S.mon[id]=(S.mon[id]||0)+1,big=m.i===5;gain(S,winT(m,t),L);if(m.rv){S.rvn=(S.rvn||0)+1;return L}if(big&&n===1)L.push([`通关${PLACE[m.r2]}：所有收益 +8%，在这个境界渡劫多扛一道`,1]);
 if(R()<(n===1?1:m.i===2||big?.75:.4)){if(!relic(S,id,L))L.push(["灵物已经满级",1]);if((S.rc[m.race]||0)>=3&&R()<.5)relic(S,id,L)}
 if(m.i>5&&n<=3){const a=S.rc[m.race]||0;S.rc[m.race]=Math.min(9,a+1);L.push([`${MS.RACE[m.race][0]}服你，好感 +1`,1]);if(a<3&&a+1>=3)L.push([`和${MS.RACE[m.race][0]}结盟，所有收益 +6%`,1])}
 if(m.i===1){if(!S.sk[m.r2]){S.sk[m.r2]=1;if(S.eq.length<3)S.eq.push(m.r2);else S.eq=[...S.eq.slice(1),m.r2];L.push([`学会斗技：${SK[m.r2][0]}`,1])}else if(S.sk[m.r2]<5&&R()<.35){S.sk[m.r2]++;L.push([`${SK[m.r2][0]} 练到 ${S.sk[m.r2]} 层`,1])}}
 if(m.i===2&&!S.fr[m.r2]){S.fr[m.r2]=1;S.fa=m.r2;L.push([`降服异火：${FR[m.r2][0]}，${MS.bnt(FR[m.r2][3],FR[m.r2][4])}`,1])}
 if((m.i===2&&R()<.5||big)&&!m.rep)give(S,{g:[big?4:3,-1]}).forEach(l=>L.push(l));return L}
const skN=(S,i)=>SK[i][3]*(1+.25*((S.sk[i]||1)-1))*(i===2?1+.12*Object.keys(S.fr).length:1);
/* 选一项：返回 {ok, t:发生了什么, L:得失} */
function choose(S,e,i,R){const c=e.c[i],ok=(R||Math.random)()<oddOf(S,c);const o=ok?c.y:c.n;if(N.X6)N.X6(S).dn++;if(!S.run.ev.includes(e.id))S.run.ev.push(e.id);S.evs[e.id]=(S.evs[e.id]||0)+1;return{ok,t:o[0],L:give(S,o[1]||{})}}
const name=s=>s>=DS?(k=>`${k>8?"永恒":"虚空"}真神 ${NUM[k%9]}阶`)(Math.min(17,(s-DS)/DN_|0)):s>=MAX?`真神 第${s-MAX+1}层`:s>=63&&s<72?`${["初等","中等","高等"][(s-63)/3|0]}宇宙尊者 ${NUM[(s-63)%3]}阶`:`${REALM[s/9|0]} ${NUM[s%9]}阶`;
const fmt=v=>{const v0=v;if(v>=1e299)return"永恒";if(v<1e4)return String(Math.floor(v));const U=["万","亿","兆","京","垓","秭","穰","沟","涧","正","载","极","恒河沙","阿僧祇","那由他","不可思议","无量大数"];let i=-1;while(v>=1e4&&i<U.length-1){v/=1e4;i++}if(v>=1e4)return fmt(v)+"无量大数";/* 再往上没有单位了，就往上叠：万无量大数、亿无量大数（用户 12-29） */return(v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v))+U[i]};
const N={DS,DN_,stdD,CLd,efS,syncLO,capD,ex1,lGate,lFull,lp4,lo4,wl,SCR,wAvg,critAvg,chopE,winT,dur,gain,gem,ttl,ttls,mlN,ds,PERM,perm,base,dsoft,cz9,clanW,mAt,wantP,palSum,UPD:null,MS,MON,SK,FR,ri,RN,bon,relic,rollMon,gk,bosses,monT,monS,monPw,STG,monHp,monHit,win,skN,ITEMS,itN,itD,itK,lg,PRS,tgt,bits,marks,isInv,slFull,slCost,temper,chkInv,RI,sc1,un1,sc4,un4,sc2,un2,stdAt,easy,stay,LIFE,YR,CHOP,dead,setEV,eta,rollEv,choose,oddOf,std,give,get EV(){return EV},SO,SETO,SM,slots,sets,mul,SET,CB,kind,cnt,score,wear,best,same,ef,qcap,NEED,REALM,PLACE,NUM,Q,QM,SLOT,PAL,MAX,UP,need,E,cost,palCost,buy,buyPal,ready,hit,ascend,fruits,rebirth,name,fmt,mk,fresh};
if(typeof module!=="undefined")module.exports=N;else G.N=N;
})(typeof window!=="undefined"?window:globalThis);
