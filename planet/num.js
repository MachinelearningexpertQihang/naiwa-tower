/* 奶蛙星球扩张 · 数值和规则（不碰画面，机器人 tools/sim.cjs 直接用） */
"use strict";
(function(G){
const LY=9.4607e15,MS=1.989e30;
/* [图, 名字, 最大的那个尺寸(米), 质量(公斤，0=没有公认的数，只比大小), 圆面占图宽多少(天体) / "h""w"(地上的东西按高还是按长), 说明, 量的是什么] */
const B=[
["egg","鸡蛋",.06,.06,"h","一个普通鸡蛋。","高"],
["ball","篮球",.24,.6,"h","标准 7 号球。","宽"],
["fridge","冰箱",1.8,80,"h","家里那台双开门。","高"],
["bus","公交车",12,12000,"w","能装八十来人。","长"],
["whale","蓝鲸",30,1.5e5,"w","地球上最大的动物，舌头就有一头大象重。","长"],
["pyramid","胡夫金字塔",139,0,"h","盖它用了两百多万块石头。","高"],
["tower","东方明珠",468,0,"h","上海，陆家嘴。","高"],
["ryugu","龙宫小行星",900,4.5e11,.94,"隼鸟 2 号去上面抓过一把土回来。","宽"],
["everest","珠穆朗玛峰",8849,0,"h","地面上最高的地方。","高"],
["halley","哈雷彗星",15000,2.2e14,.62,"大约 76 年回来一次，下次是 2061 年。","彗核长"],
["phobos","火卫一",22000,1.06e16,.94,"火星的小跟班，正在一点点往火星上掉。","宽"],
["amal","木卫五",167000,2.08e18,.9,"太阳系里最红的东西之一。","宽"],
["vesta","灶神星",525000,2.59e20,.94,"小行星带里最亮的一颗，肉眼有时能看见。","宽"],
["ceres","谷神星",939000,9.38e20,.94,"小行星带里最大的一颗。","宽"],
["pluto","冥王星",2.377e6,1.303e22,.94,"2006 年被移出行星名单，身上有颗心。","宽"],
["moon","月球",3.474e6,7.342e22,.94,"每年离我们远大约 3.8 厘米。","宽"],
["mercury","水星",4.879e6,3.301e23,.94,"白天四百多度，晚上零下一百八。","宽"],
["mars","火星",6.779e6,6.417e23,.94,"那里的一天只比地球长四十分钟。","宽"],
["earth","地球",1.2742e7,5.972e24,.94,"刚才还站在它上面。","宽"],
["neptune","海王星",4.924e7,1.024e26,.94,"风速能超过每小时两千公里。","宽"],
["saturn","土星",1.1646e8,5.683e26,.432,"密度比水小，有够大的浴缸就能浮起来。这里只算球，不算环。","宽"],
["jupiter","木星",1.3982e8,1.898e27,.94,"别的行星全加起来也没它重。","宽"],
["proxima","比邻星",2.14e8,2.43e29,.677,"离太阳最近的恒星，光要走四年多。","宽"],
["sun","太阳",1.3927e9,1.989e30,.677,"太阳系 99.8% 以上的质量都在它这儿。","宽"],
["sirius","天狼星",2.38e9,4.1e30,.677,"夜里看着最亮的那颗星。","宽"],
["pollux","北河三",1.25e10,0,.677,"双子座里最亮的一颗。","宽"],
["alde","毕宿五",6.1e10,0,.677,"金牛座的红眼睛。","宽"],
["betel","参宿四",1.06e12,3.3e31,.677,"放在太阳那儿，能把火星都吞进去。","宽"],
["solar","太阳系",9e12,0,.94,"量到海王星轨道。","宽"],
["oort","奥尔特云",2.8e16,0,.94,"太阳系最外面那层冰块，还没人直接看到过，大小是推算的。","宽"],
["orion","猎户座大星云",24*LY,2000*MS,.86,"冬天肉眼就能看见，里面正在生星星。","宽"],
["omega","半人马座 ω",150*LY,4e6*MS,.9,"大约一千万颗星星挤成一团。","宽"],
["lmc","大麦哲伦云",32200*LY,1.38e11*MS,.94,"银河系的邻居，南半球能看见。","宽"],
["milky","银河系",1e5*LY,1.5e12*MS,.94,"太阳绕它走一圈要两亿多年。","宽"],
["andro","仙女座星系",1.52e5*LY,0,.94,"以后可能会跟银河系撞上。","宽"],
["local","本星系群",1e7*LY,2.3e12*2*MS,.86,"银河系、仙女座，再加几十个小星系。","宽"],
["virgo","室女座超星系团",1.1e8*LY,1.48e15*MS,.9,"一百多个星系群聚在一起。","宽"],
["lani","拉尼亚凯亚",5.2e8*LY,1e17*MS,.92,"十万个星系，咱们就住在它边上。","宽"],
["sloan","史隆长城",1.37e9*LY,0,.96,"星系连成的一面墙，2003 年发现的。","长"],
["cosmos","可观测宇宙",8.8e26,1.5e53,.94,"我们能看到的全部。质量只算普通物质。","宽"]
].map(([k,n,s,m,f,t,d],i)=>({k,n,s,m,f,t,d,i}));
/* 质量 → 身高：在「这么重的东西有这么大」的点之间连线。所以超过谁的个头，也就超过谁的质量 */
const AN=[[.05,.03],...B.filter(b=>b.m).map(b=>[b.s,b.m])].map(([s,m])=>[Math.log10(m),Math.log10(s)]);
const ip=(x,a,b)=>{let i=1;while(i<AN.length-1&&x>AN[i][a])i++;const p=AN[i-1],q=AN[i];return p[b]+(x-p[a])*(q[b]-p[b])/(q[a]-p[a])};
const H=m=>10**ip(Math.log10(m),0,1),MH=h=>10**ip(Math.log10(h),1,0);for(const b of B)b.M=b.m||MH(b.s);
/* 十二种长胖的办法。价钱 = 10^CE 公斤；每秒长多少 PS 是 tools/calib.cjs 按「多久能买到下一种」倒推的，别手改 */
const GN=[["喝奶","一口接一口","i_milk"],["零食堆","躺着也能够到","i_cookie"],["大肚皮","吃多少都装得下","frog"],["自助餐","老板看见它就关门","i_plate"],["引力","东西自己掉进嘴里","i_grav"],["抓彗星","冰的，嘎嘣脆","halley"],["小行星带","一把一把地抓","phobos"],["行星拼盘","带环的那颗最香","saturn"],["喝恒星","趁热","sun"],["黑洞胃","进去就别想出来","hole"],["星系漩涡","绕着肚子转","milky"],["宇宙网","顺着丝一路吸过去","lani"]];
const CE=[-1.7,1,3.6,7.6,12.6,17.2,21.2,25.2,29.6,34.6,40.2,46.4],PS=/*P*/[0.00559,0.283,67.2,90300,2660000000,9880000000000,578000000000000,162000000000,63100000000000000000,2.1e+23,5.28e+26,2.56e+32]/*P*/,GR=1.21,XP=1.35;
const GEN=GN.map(([n,t,k],i)=>({n,t,k,c:10**CE[i],p:PS[i],i}));
/* ---------- 成长树（学奶蛙牌：凑大钱）：用攒的质量点，「大爆炸」以后清空 ----------
   c 价钱 = 10^c 公斤，g 每级贵 10^g 倍，max 几级，x 列(-2..2) y 行，r 前置 */
const T=[
["tap","嘴张大点","点一下长得多一倍",-1.2,1.3,6,0,0,[],"i_hand"],
["auto","嘴停不下来","自己张嘴，每秒多点 1 下",.3,1.5,10,0,1,["tap"],"i_loop"],
["g1","长身体","所有办法 ×2",1.4,0,1,1,1,["tap"],"i_up"],
["snk","闻着味来","零食来得更勤，每级快四分之一",.9,1.6,4,-1,1,["tap"],"i_cookie"],
["fury","吃疯了","连着点会吃疯，10 秒内长得快 3 倍",2.2,0,1,-1,2,["snk"],"i_fire"],
["buy","自己会升级","隔一会儿自动买一级最划算的，级数越高越快",3,2.2,5,1,2,["g1"],"i_loop"],
["cut","便宜点","办法涨价慢一些",4.2,2.1,6,0,2,["auto"],"i_tag"],
["m1","戴一颗星","能把一颗超过的星球戴在身上，每颗本事不一样",9,0,1,0,3,["cut"],"i_moon"],
["g2","再长身体","所有办法 ×2",5.5,0,1,1,3,["buy"],"i_up"],
["sna","隔空吸","零食自己飞进嘴里",7,0,1,-1,3,["fury"],"i_grav"],
["low","老本行","前四种办法 ×3",8.4,2.6,3,2,3,["g2"],"i_milk"],
["fu2","疯得更久","吃疯多 5 秒",10,2.4,4,-2,4,["sna"],"i_fire"],
["gold","金零食","一成的零食是金的，顶 10 个",12,0,1,-1,4,["sna"],"i_star"],
["pass","越过越快","每超过一样东西，多快 0.02 倍",14,3,5,0,4,["m1"],"i_star"],
["g3","长到天上去","所有办法 ×2",13,0,1,1,4,["g2"],"i_up"],
["syn","全家一起","所有办法加起来每 1 级，多长万分之五",17,3,4,2,5,["g3","low"],"frog"],
["fu3","疯得更狠","吃疯多 1 倍",18,3,4,-1,5,["gold"],"i_fire"],
["m2","再戴一颗","多戴一颗星球",21,0,1,0,5,["pass"],"i_moon"],
["mid","抓得更牢","中间四种办法 ×3",22,3,3,1,5,["g3"],"halley"],
["g4","身子藏不住了","所有办法 ×2",25,0,1,1,6,["mid"],"i_up"],
["dst","抖一抖","大爆炸多拿一成星尘",28,4,5,0,6,["m2"],"i_dust"],
["top","胃是个洞","后四种办法 ×3",31,3.4,3,1,7,["g4"],"hole"],
["tp2","一口一座山","点一下多长 0.03 秒的产量",27,3,5,-1,6,["fu3"],"i_hand"],
["g5","银河也挤","所有办法 ×3",37,0,1,0,7,["dst"],"i_up"],
["m3","戴三颗","再多戴一颗星球",41,0,1,0,8,["g5"],"i_moon"],
["g6","放不下了","所有办法 ×3",45,0,1,1,8,["top"],"i_up"]
].map(([id,n,d,c,g,max,x,y,r,k])=>({id,n,d,c,g,max,x,y,r,k})),TI={};T.forEach(u=>TI[u.id]=u);
/* ---------- 戴在身上的星球：超过了才能戴 ---------- */
const MO=[["ryugu","零食给的多 3 倍",M=>M.snk*=3],["halley","零食来得快一倍",M=>M.snf*=2],["phobos","吃疯多 10 秒",M=>M.fuT+=10],["amal","连点 8 下就能吃疯",M=>M.fuN=8],["pluto","点一下长得多 4 倍",M=>M.tap*=4],["moon","每秒多点 10 下",M=>M.auto+=10],["mercury","自动升级快 3 倍",M=>M.buy*=3],["mars","吃疯多 2 倍",M=>M.fu+=2],["earth","所有办法 ×2",M=>M.all*=2],["neptune","涨价再慢一点",M=>M.gr-=.004],["saturn","每 8 级就翻倍",M=>M.dbl=8],["jupiter","级数最高的办法 ×3",M=>M.hi=3],["sun","所有办法 ×3",M=>M.all*=3],["betel","后四种办法 ×3",M=>{for(let i=8;i<12;i++)M.g[i]*=3}],["orion","大爆炸多拿四分之一星尘",M=>M.dust*=1.25],["milky","所有办法 ×4",M=>M.all*=4],["cosmos","所有办法 ×8",M=>M.all*=8]].map(([k,d,f])=>({k,d,f,b:B.find(b=>b.k===k)})),MI={};MO.forEach(m=>MI[m.k]=m);
/* ---------- 星尘：大爆炸换来的，永久 ---------- */
const DU=[
["d_all","底子好","所有办法永久 ×1.5",1,2.6,12,"i_up"],["d_start","带点干粮","重来时直接有公交车那么重，每级再重一千倍",3,4,5,"whale"],["d_auto","手还记得","重来时留着「嘴停不下来」和「自己会升级」",3,1,1,"i_loop"],["d_tree","眼熟","成长树全部便宜到三分之一",4,4,4,"i_tag"],["d_gr","吃得省","办法永久涨价慢一点",8,4,4,"i_tag"],["d_fury","脾气大","吃疯多 1 倍，一上来就会",8,4,3,"i_fire"],["d_moon","多个口袋","永久多戴一颗星球",20,8,2,"i_moon"],["d_dust","攒家底","以后拿的星尘多两成",10,4,4,"i_dust"]
].map(([id,n,d,c,g,max,k])=>({id,n,d,c,g,max,k})),DI={};DU.forEach(u=>DI[u.id]=u);
const fresh=()=>({v:2,m:.03,w:.02,n:GEN.map(()=>0),b:0,t:0,taps:0,uni:0,tr:{},mo:[],du:{},ds:0,da:0,big:0,far:0,seen:0});
const lv=(S,k)=>S.tr[k]||0,dl=(S,k)=>S.du[k]||0;
/* 把所有加成算成一张表。东西变了就 dirty(S) */
const CH=new WeakMap(),dirty=S=>CH.delete(S);
function calc(S){let M=CH.get(S);if(M&&M.b===S.b)return M;M={b:S.b,all:1,tap:2**lv(S,"tap"),tpS:.12+.03*lv(S,"tp2"),auto:lv(S,"auto"),buy:lv(S,"buy"),gr:GR-.004*lv(S,"cut")-.002*dl(S,"d_gr"),dbl:10,hi:1,snk:1,snf:1+.25*lv(S,"snk"),sna:lv(S,"sna"),gold:lv(S,"gold"),fury:lv(S,"fury")||(dl(S,"d_fury")?1:0),fu:3+lv(S,"fu3")+dl(S,"d_fury"),fuT:10+5*lv(S,"fu2"),fuN:25,dust:(1+.1*lv(S,"dst"))*(1+.2*dl(S,"d_dust")),slot:lv(S,"m1")+lv(S,"m2")+lv(S,"m3")+dl(S,"d_moon"),g:GEN.map(()=>1),pp:0};
 [["g1",2],["g2",2],["g3",2],["g4",2],["g5",3],["g6",3]].forEach(([k,x])=>{if(lv(S,k))M.all*=x});M.all*=1.5**dl(S,"d_all")*(1+.02*S.da)*(1+S.uni*2);M.all*=(XP+.02*lv(S,"pass"))**S.b;
 for(let i=0;i<12;i++)M.g[i]*=3**lv(S,i<4?"low":i<8?"mid":"top");for(const k of S.mo.slice(0,M.slot))if(MI[k])MI[k].f(M);
 let N=0,h=0;S.n.forEach((n,i)=>{N+=n;if(n>=S.n[h])h=i});M.all*=1+.0005*lv(S,"syn")*N;M.h=h;M.pr=GEN.map((G,i)=>S.n[i]?S.n[i]*G.p*2**(S.n[i]/M.dbl|0)*M.g[i]*M.all*(i===h?M.hi:1):0);M.r=M.pr.reduce((a,b)=>a+b,0);CH.set(S,M);return M}
const prod=(S,i)=>calc(S).pr[i],rate=S=>calc(S).r,tap=S=>{const M=calc(S);return Math.max(.002*M.tap*M.all,M.r*M.tpS*(1+.15*Math.log2(M.tap)))},snack=S=>{const M=calc(S);return Math.max(.02*M.all,M.r*8)*M.snk};
/* 站着不动每秒长多少：办法 + 自己张嘴 */const idle=S=>rate(S)+calc(S).auto*tap(S);
const cost=(S,i,k=1)=>{const g=calc(S).gr;return GEN[i].c*g**S.n[i]*(g**k-1)/(g-1)},maxK=(S,i)=>{const g=calc(S).gr;return Math.max(0,Math.floor(Math.log(S.w*(g-1)/(GEN[i].c*g**S.n[i])+1)/Math.log(g)+1e-9))};
const gain=(S,x)=>{S.m+=x;S.w+=x;const o=[];while(S.b<B.length&&S.m>=B[S.b].M*(1-1e-9))o.push(B[S.b++]);if(S.b>S.far)S.far=S.b;return o};
const buy=(S,i,k)=>{const c=cost(S,i,k);if(k<1||c>S.w*(1+1e-9))return 0;S.w=Math.max(0,S.w-c);S.n[i]+=k;dirty(S);return k};
/* 最划算的一级（自动升级和机器人都用它） */
const best=S=>{const M=calc(S);let bi=-1,bv=0;for(let i=0;i<12;i++){if(i&&!S.n[i]&&!S.n[i-1])continue;const c=cost(S,i);if(c>S.w)continue;const n=S.n[i],d=GEN[i].p*M.g[i]*((n+1)*2**((n+1)/M.dbl|0)-n*2**(n/M.dbl|0)),v=n?d/c:1e99*(i+1);if(v>bv)bv=v,bi=i}return bi};
const tCost=(S,u)=>10**(u.c+u.g*lv(S,u.id)-.5*dl(S,"d_tree")),tOk=(S,u)=>!u.r.length||u.r.some(r=>lv(S,r)>0);
const tBuy=(S,u)=>{if(lv(S,u.id)>=u.max||!tOk(S,u))return 0;const c=tCost(S,u);if(c>S.w)return 0;S.w-=c;S.tr[u.id]=lv(S,u.id)+1;dirty(S);return 1};
const dCost=(S,u)=>Math.ceil(u.c*u.g**dl(S,u.id)),dBuy=(S,u)=>{const c=dCost(S,u);if(dl(S,u.id)>=u.max||c>S.ds)return 0;S.ds-=c;S.du[u.id]=dl(S,u.id)+1;if(u.id==="d_auto"){for(const k of["tap","auto","g1","buy"])S.tr[k]=Math.max(1,lv(S,k))}dirty(S);return 1};
/* 大爆炸：超过太阳以后可以，越大给得越多 */
const SUN=B.findIndex(b=>b.k==="sun"),canBang=S=>S.b>SUN,dust=S=>canBang(S)?Math.floor((1+1.5*(Math.log10(S.m)-30.2)**1.12)*calc(S).dust):0;
const bang=S=>{const g=dust(S),keep={uni:S.uni+(S.b>=B.length?1:0),du:S.du,ds:S.ds+g,da:S.da+g,big:S.big+1,far:S.far,t:S.t,taps:S.taps,mo:S.mo,seen:S.seen};const N=Object.assign(fresh(),keep);const s=dl(N,"d_start");if(s){N.m=1.2e4*1e3**(s-1);N.w=N.m;while(N.b<B.length&&N.m>=B[N.b].M)N.b++}if(dl(N,"d_auto"))N.tr={tap:1,auto:1,g1:1,buy:1};for(const k in S)delete S[k];Object.assign(S,N);dirty(S);return g};
/* 数字怎么念 */
const f3=x=>x>=100?x.toFixed(0):x>=10?x.toFixed(1):x.toFixed(2),big=x=>x>=1e8?f3(x/1e8)+"亿":x>=1e4?f3(x/1e4)+"万":f3(x);
const sup=n=>String(n).replace(/./g,c=>"⁰¹²³⁴⁵⁶⁷⁸⁹"[c]||"⁻"),big0=x=>x<1e4?String(Math.floor(x)):big(x),sci=x=>{const e=Math.floor(Math.log10(x));return(x/10**e).toFixed(1)+"×10"+sup(e)};
const kg=x=>x<1?f3(x*1000)+"克":x<1000?f3(x)+"公斤":x<1e15?big(x/1000)+"吨":x<7.342e21?sci(x/1000)+"吨":x<5.972e23?f3(x/7.342e22)+"个月球":x<1.989e29?big(x/5.972e24)+"个地球":x<3e40?big(x/MS)+"个太阳":x<1.5e51?big(x/(1.5e12*MS))+"个银河系":f3(x/1.5e53)+"个宇宙";
const len=x=>x<1?f3(x*100)+"厘米":x<1000?f3(x)+"米":x<1e13?big(x/1000)+"公里":big(x/LY)+"光年";
const O={B,H,MH,GEN,T,TI,MO,MI,DU,DI,lv,dl,dirty,calc,fresh,rate,idle,prod,cost,maxK,gain,tap,snack,buy,best,tCost,tOk,tBuy,dCost,dBuy,canBang,dust,bang,SUN,kg,len,sci,big,big0,f3,XP};if(typeof module!=="undefined")module.exports=O;else G.N=O;
})(typeof window!=="undefined"?window:globalThis);
