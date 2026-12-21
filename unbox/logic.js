/* ===================== 奶蛙卡牌铺：TCG · 规则和经营 =====================
   一场直播 = 一天：接若干位顾客 → 下播战报 → 第二天（签到、免费卡包）
   顾客订单：要某个稀有度 / 点名要某张卡 / 包场拆（顾客出钱、拆出来都归他）
   赚钱靠订单和打赏；单纯拆包卖给回收商是亏的 —— 库存经营才是关键 */
const VER="2.6.2";
/* ---------- 存档 ---------- */
const SKEY="nwunbox2";
function defSave(){return{v:2,coins:60,fans:0,day:1,inv:[],album:{},up:{light:0,mic:0,sign:0,safe:0,clerk:0},deco:{},pity:{ssr:0,sh:0},
 stats:{packs:0,hits:0,orders:0,earned:0,bestV:0,bestId:null,bestT:null,ssr:0,shiny:0},streak:0,lastDate:"",tickets:1,tut:0,fanGift:0,rewards:{},uid:0}}
let S=defSave();try{const o=JSON.parse(localStorage.getItem(SKEY)||"null");if(o&&o.v===2)S=Object.assign(defSave(),o,{up:Object.assign(defSave().up,o.up||{}),stats:Object.assign(defSave().stats,o.stats||{}),pity:Object.assign({ssr:0,sh:0},o.pity||{})})}catch(e){}
function save(){S.t=Date.now();try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}}
/* ---------- 数值 ---------- */
const RECYCLE={R:0,UR:1,BR:3,BUR:4,SR:5,SSR:25,FSR:45,FSSR:120,RSR:160,RSSR:400};
const RANKS=[[0,"新人主播"],[50,"小有名气"],[200,"人气主播"],[1000,"大主播"],[5000,"顶流主播"],[20000,"传奇主播"]];
const rankName=f=>{let n=RANKS[0][1];for(const[a,b]of RANKS)if(f>=a)n=b;return n};
const rankNext=f=>{for(const[a,b]of RANKS)if(f<a)return[a,b];return null};
const UPS=[
 {k:"light",n:"灯光",ic:"",d:l=>`打赏 +${l*20}%`,max:5,cost:[40,120,300,700,1500]},
 {k:"mic",  n:"直播麦克风",ic:"",d:l=>`涨粉 +${l*20}%`,max:5,cost:[50,150,350,800,1800]},
 {k:"sign", n:"店铺招牌",  ic:"",d:l=>`每场多 ${l} 位顾客，出价 +${l*5}%`,max:4,cost:[80,250,600,1400]},
 {k:"safe", n:"展示柜",    ic:"",d:l=>`摆出 ${Math.min(5,l+1)} 张好卡，库存上限 ${invCap(l)} 张`,max:4,cost:[60,180,450,1000]},
 {k:"clerk",n:"店员小咪",  ic:"",d:l=>["还没请店员","顾客耐心 +1","顾客耐心 +1；下播自动把多出来的 R 卡送给粉丝"][l],max:2,cost:[200,800]},
];
/* 店铺档次：所有升级等级加起来决定，直播画面整体换装 */
const STAGES=[[0,"路边小摊"],[3,"街角小店"],[8,"卡牌专门店"],[14,"奶蛙旗舰店"]];
const upSum=()=>UPS.reduce((a,u)=>a+S.up[u.k],0);
const stageOf=(n=upSum())=>{let i=0;STAGES.forEach((s,k)=>{if(n>=s[0])i=k});return i};
/* 装饰：只为好看，每件让看直播的人多一点 */
const DECO=[{k:"plant",n:"绿植",d:"柜台边的一盆龟背竹",cost:60},{k:"lights",n:"暖光灯串",d:"挂在墙上的一串小灯",cost:120},{k:"poster",n:"镇店海报",d:"把最好的那张卡印成海报",cost:200},{k:"lucky",n:"招财奶蛙",d:"金色的，据说能出货",cost:500},
 {k:"wp1",g:"wall",n:"胡桃木墙板",d:"整面墙铺上深色木板，暖暖的",cost:400},{k:"wp2",g:"wall",n:"复古花纹墙纸",d:"老卡牌店的味道",cost:1200},{k:"wp3",g:"wall",n:"夜空墙",d:"一整面墙的星星，看直播的人都说好看",cost:3000},
 {k:"ct1",g:"ctr",n:"胡桃木柜台",d:"换一张结实的实木柜台",cost:800},{k:"ct2",g:"ctr",n:"大理石柜台",d:"冰冰凉凉，卡放上去都显得贵",cost:2000},{k:"ct3",g:"ctr",n:"金边黑檀柜台",d:"旗舰店才配得上的柜台",cost:5000}];
/* 前作纪念品：摆在柜台的玻璃展示窗里，点一下有彩蛋；对应前作的客人会更常来 */
DECO.push({k:"egZhua",egg:"zhua",gm:"抓奶蛙",n:"抓奶蛙机",d:"一台迷你抓奶蛙机，夹子一次都没夹住过",cost:600},
 {k:"egPush",egg:"push",gm:"推币机",n:"小推币机",d:"每天点一下，能推下来几枚奶蛙币",cost:900},
 {k:"egGates",egg:"gates",gm:"数字门",n:"数字门",d:"一扇会变数字的小门，+3、×2、÷2 全看运气",cost:1500},
 {k:"egPoker",egg:"poker",gm:"奶蛙牌",n:"奶蛙牌组",d:"一副掼蛋用的奶蛙牌，点开是一手好牌",cost:2500},
 {k:"egTower",egg:"tower",gm:"奶蛙之塔",n:"奶蛙之塔",d:"一座奶蛙之塔的模型，塔顶住着谁不好说",cost:4000});
/* 前作主题装修：整面墙、整张柜台换成前作的样子；店宠小安迪；推币机大奖灯。摆上之后，对应前作的第二批客人才会来 */
DECO.push({k:"wp4",g:"wall",gm:"奶蛙之塔",n:"塔砖石墙",d:"奶蛙之塔一层的石砖墙，两边插着火把",cost:2500},
 {k:"wp5",g:"wall",gm:"数字门",n:"数字门墙",d:"一整面墙的蓝色数字门，+3、×2 都刻在门楣上",cost:2500},
 {k:"wp6",g:"wall",gm:"抓奶蛙",n:"娃娃机条纹墙",d:"抓奶蛙机外壳那种红白条纹",cost:2000},
 {k:"ct4",g:"ctr",gm:"推币机",n:"推币机柜台",d:"柜台前面嵌着一排推不下来的金币",cost:3000},
 {k:"ct5",g:"ctr",gm:"奶蛙牌",n:"绿绒牌桌柜台",d:"打掼蛋用的绿绒台面，拆卡也很顺手",cost:3000},
 {k:"andi",gm:"奶蛙之塔",n:"店宠小安迪",d:"从奶蛙之塔的蛋里孵出来的小安迪，趴在柜台上帮你看店",cost:1200},
 {k:"beacon",gm:"推币机",n:"推币机大奖灯",d:"推币机顶上的红色大奖灯。拆出 SSR 或闪卡，它就转起来",cost:1500});
const equipDeco=k=>{const d=DECO.find(x=>x.k===k);if(!d||!d.g||!S.deco[k])return;S.equip=S.equip||{};S.equip[d.g]=k;save()};
function buyDeco(k){const d=DECO.find(x=>x.k===k);if(S.deco[k]||S.coins<d.cost)return false;S.coins-=d.cost;S.deco[k]=1;if(d.g){S.equip=S.equip||{};S.equip[d.g]=k}SFX.levelup();save();return true}
const invCap=(l=S.up.safe)=>60+l*30;
const CUST_UNLOCK={chick:0,kid:0,horse:0,mouse:0,cat:30,dog:80,gold:200,elder:600};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
const tierRank=c=>RAR[tierOf(c)].rank;
const packOpen=P=>S.fans>=P.fans;
const openSets=()=>[...new Set(PACKS.filter(packOpen).map(p=>p.set).filter(Boolean))];

/* ---------- 抽卡：按位置出卡，含保底 ---------- */
function wpick(o){let r=Math.random(),acc=0;const ks=Object.keys(o);for(const k of ks){acc+=o[k];if(r<acc)return k}return ks[ks.length-1]}
/* 黑白卡：R/UR 的升级版。每包期望数 ≈ SR 的八成 */
function bwRate(P){let sr=0,lo=0;for(const[n,o]of P.slots){sr+=n*(o.SR||0);lo+=n*((o.R||0)+(o.UR||0))}return lo?Math.max(.015,Math.min(.3,.8*sr/lo)):0}
function rollPack(P){const out=[];let gotSSR=false,gotSh=false;const slots=[];for(const[n,o]of P.slots)for(let i=0;i<n;i++)slots.push(o);
 slots.forEach((o,i)=>{const last=i===slots.length-1;let t=wpick(o);
  if(last&&!gotSSR&&S.pity.ssr+1>=PITY.ssr)t="SSR";
  let sh=(t==="SR"||t==="SSR")&&Math.random()<(P.sh[t]||0);
  if(last&&!gotSh&&!sh&&S.pity.sh+1>=PITY.shiny){if(t!=="SSR")t="SR";sh=true}
  if(sh&&Math.random()<.2)sh=2; /* 闪卡里五分之一升级成彩虹 */
  if(t==="SSR")gotSSR=true;if(sh)gotSh=true;
  const sets=P.set?[P.set]:openSets();let pool=byRar(t,pick(sets));if(!pool.length)pool=byRar(t);
  const bw=(t==='R'||t==='UR')&&Math.random()<bwRate(P);
  out.push({id:pick(pool),sh:bw?3:sh===2?2:sh?1:0,u:++S.uid})});
 S.pity.ssr=gotSSR?0:S.pity.ssr+1;S.pity.sh=gotSh?0:S.pity.sh+1;S.stats.packs++;return out}

/* ---------- 直播 ---------- */
let L=null;
/* ---------- 每日登录：7 天签到，断签从第 1 天重来 ---------- */
const LOGIN=[{t:"coin",v:20,n:"20 奶蛙币"},{t:"tk",v:1,n:"免费补充包 ×1"},{t:"coin",v:30,n:"30 奶蛙币"},{t:"tk",v:1,n:"免费补充包 ×1"},{t:"coin",v:50,n:"50 奶蛙币"},{t:"card",r:"SR",n:"随机 SR 卡"},{t:"big",v:80,r:"SSR",n:"80 币 + 随机 SSR"}];
function claimLogin(){const g=S.login;if(!g||g.claimed)return null;const R_=LOGIN[g.d];g.claimed=1;let card=null;
 if(R_.v&&(R_.t==="coin"||R_.t==="big"))S.coins+=R_.v;if(R_.t==="tk")S.tickets+=R_.v;
 if(R_.r){const p=byRar(R_.r,pick(openSets()));card={id:p[Math.floor(Math.random()*p.length)],sh:0,u:Date.now()+Math.random()};S.inv.push(card);addAlbum(card)}
 save();try{CL.up()}catch(e){}return{R:R_,card}}
function startStream(){const td=today();let bonus=null;
 if(S.lastDate!==td){const y=new Date(Date.now()-864e5),yd=y.getFullYear()+"-"+(y.getMonth()+1)+"-"+y.getDate();S.streak=S.lastDate===yd?S.streak+1:1;S.lastDate=td;S.login={d:(S.streak-1)%7,claimed:0,streak:S.streak}}
 if(!S.goals||S.goals.date!==td)newGoals();if(!S.mkt||S.mkt.day!==S.day)mkOpen();
 if(exOpen()&&(!S.ex||S.ex.day!==S.day))newExchange(!S.tutEx);const graded=collectGrades();
 L={n:0,hits:0,max:5+S.up.sign,earned:0,tips:0,fans:0,best:null,cust:null,open:null,clerkGift:0};S.fanGift=0;save();
 UI.live();const after=()=>{if(graded.length)UI.gradeReveal(graded);else UI.unlocks&&UI.unlocks()};
 setTimeout(()=>{if(S.login&&!S.login.claimed)UI.login(after);else after()},900);
 dmBurst("enter",3);setTimeout(nextCustomer,900);UI.goals&&UI.goals();
 if(S.fans>=100){const who=pick(FANS);setTimeout(()=>{dmSay(who+"：来了来了，老规矩");giftFrom(who,Math.round(5+Math.min(80,S.fans/40)))},4000)}}
function nextCustomer(){if(!L||L.cust||L.n>=L.max)return;if(L.n>0&&S.mkt)mkTick();if(L.req&&L.n>=L.req.until){L.req=null;UI.req&&UI.req()}if(L.n>0)maybeReq();L.cust=newCustomer();SFX.door();dmBurst("enter",2,L.cust.o);UI.custIn();UI.panel()}
function pickGuest(){if(S.tut<2||!L||L.n<1)return null;L.met=L.met||{};const gs=GUESTS.filter(g=>S.fans>=g.fans&&!L.met[g.k]&&(!g.need||S.deco[g.egg]));if(!gs.length)return null;
 const g=pick(gs),own=!!S.deco[g.egg];if(Math.random()>(own?.22:.08))return null;L.met[g.k]=1;S.met=S.met||{};S.met[g.k]=(S.met[g.k]||0)+1;return own?Object.assign({},g,{pay:g.pay*1.3}):g}
function newCustomer(){const pool=CUST.filter(c=>S.fans>=(CUST_UNLOCK[c.k]||0));let c=pickGuest()||pick(pool);if(S.tut<1)c=CUST.find(x=>x.k==="chick");
 const okPacks=PACKS.filter(packOpen);let type=wpick(S.fans>=20?{rar:.45,card:.33,party:.22}:{rar:.6,card:.4});if(S.tut<1)type="rar";
 if(typeof duelOpen==="function"&&duelOpen()&&S.tut>=2&&(L.forceDuel||Math.random()<.2)&&new Set(S.inv.map(x=>x.id)).size>=4){L.forceDuel=0;type="duel"}
 const mul=c.pay*(1+.05*S.up.sign)*(1+.08*stageOf());const O={type};if(type==="duel"){O.pay=Math.round((14+S.day*2+Math.min(50,S.fans/40))*Math.max(.7,c.pay))}
 if(type==="rar"){const w=S.fans>=300?{UR:.45,SR:.4,SSR:.15}:S.fans>=40?{UR:.6,SR:.37,SSR:.03}:{UR:.85,SR:.15};O.want=S.tut<1?"UR":wpick(w);if(c.k==="gold"&&O.want==="UR")O.want="SR";O.pay=Math.round(RAR[O.want].v*rnd(1.4,1.9)*mul)+2}
 else if(type==="card"){const mine=S.inv.filter(x=>!x.lock&&tierRank(x)<=3);let id;const hotMine=mine.filter(x=>mktMul(x.id)>1);if(hotMine.length&&Math.random()<.6){id=pick(hotMine).id;O.hot=1}else if(mine.length&&Math.random()<.45)id=pick(mine).id;else{const w=S.fans>=300?{R:.2,UR:.4,SR:.3,SSR:.1}:{R:.4,UR:.45,SR:.15};const sets=openSets();id=pick(byRar(wpick(w),pick(sets)))}O.id=id;O.pay=Math.round(RAR[CARDS[id].r].v*rnd(1.8,2.4)*mul*Math.max(1,mktMul(id)))+3}
 else if(type==="party"){const P=pick(okPacks);O.pack=P.k;O.n=P.price>=60?1:ri(1,P.price>=25?2:3);O.fee=Math.round(P.price*O.n*rnd(.3,.45)*mul);O.pay=P.price*O.n+O.fee;O.left=O.n}
 const cu={def:c,o:O,pat:c.pat+(S.up.clerk?1:0),patMax:c.pat+(S.up.clerk?1:0),tries:0,leaving:0};cu.say=orderLine(cu);if(c.gm&&S.deco[c.egg])cu.say=c.seen+" "+cu.say;return cu}
/* 小推币机：每天第一次点，推下来几枚币 */
function eggPush(){const td=today();if(S.eggPush===td)return 0;S.eggPush=td;const v=3+Math.floor(Math.random()*10);S.coins+=v;save();return v}
function wantText(O){if(O.type==="duel")return"和你打一局卡牌对战";return O.type==="rar"?`一张 ${RAR[O.want].n} 以上的卡`:O.type==="card"?`「${CARDS[O.id].n}」`:`包场拆 ${O.n} 包「${PACKS.find(p=>p.k===O.pack).n}」`}
function orderLine(cu){const O=cu.o;if(O.type==="duel")return pick(["老板，听说你卡很多？来一局！","我新组了一套卡组，敢不敢接？","来来来，卡牌对战，输了别哭哦","今天不买卡，我是来踢馆的！"]);if(O.hot)return `听说「${CARDS[O.id].n}」最近行情很好，你有的话我高价收！`;if(O.type==="party")return pick(["帮我拆 "+O.n+" 包！拆出来的都归我","今天我包场！给我拆"]);return pick(cu.def.say.hi).replace(/\{w\}/g,wantText(O))}
function matchCard(O,c){if(O.type==="rar")return tierRank(c)>=RAR[O.want].rank;if(O.type==="card")return c.id===O.id;return false}
function stockMatch(O){if(O.type==="party"||O.type==="duel")return null;const L_=S.inv.map((c,i)=>({c,i})).filter(x=>!x.c.lock&&matchCard(O,x.c)).sort((a,b)=>tierRank(a.c)-tierRank(b.c));return L_[0]||null}

/* ---------- 订单操作 ---------- */
/* 关注门（只有带 follow.js 的包才有）：第一包免费，从第二包开始要先关注主播 */
function followGate(P){if(S.followed||typeof window.FOLLOW_GATE!=="function"||(S.stats.packs||0)<1)return true;if(followGate.busy)return false;followGate.busy=1;
 window.FOLLOW_GATE({title:"关注主播，继续拆卡",desc:"第一包是免费体验～<br>关注 {who}，<br>就能一直拆下去！",noTxt:"先不拆了",
  ok:()=>{followGate.busy=0;S.followed=1;save();toast("谢谢关注！继续拆卡吧");try{AU.clip("laugh",.9,1,0)}catch(e){}buyPack(P)},no:()=>{followGate.busy=0}});return false}
function buyPack(P){const cu=L.cust;if(!cu||L.open||cu.leaving||cu.o.type==="duel")return;if(!followGate(P))return;
 const party=cu.o.type==="party";const free=P.k==="basic"&&S.tickets>0&&!party;
 if(party){if(P.k!==cu.o.pack){toast("顾客指定要拆「"+PACKS.find(p=>p.k===cu.o.pack).n+"」");return}if(cu.o.left<=0)return;if(!cu.o.paid){cu.o.paid=1;S.coins+=cu.o.pay;L.earned+=cu.o.fee;goal("earn",cu.o.fee);S.stats.earned+=cu.o.fee;UI.coinFly("+"+cu.o.pay);SFX.kaching()}cu.o.left--}
 else{if(!free&&S.coins<P.price){toast("奶蛙币不够了……接点包场单，或者把库存卖给回收商");SFX.boo();return}if(free)S.tickets--;else S.coins-=P.price;cu.tries++}
 L.open={P,cards:rollPack(P),i:0,hit:-1,party};goal("packs");if(L.req&&L.req.pack===P.k){const q=L.req;L.req=null;setTimeout(()=>{giftFrom(q.who,Math.round(P.price*1.6)+3);addFans(3);dmSay(q.who+"：谢谢主播！！")},1800);UI.req&&UI.req()}save();SFX.ui();UI.panel();UI.tear()}
function shipStock(){const cu=L.cust,m=stockMatch(cu.o);if(!m)return;S.inv.splice(m.i,1);UI.showDeliver(m.c);deliver(cu,m.c)}
function deliver(cu,c){const O=cu.o;let tip=Math.round(O.pay*cu.def.tip*rnd(.15,.45)*(1+.2*S.up.light));const need=O.type==="rar"?RAR[O.want].rank:RAR[CARDS[O.id].r].rank;
 if(tierRank(c)>need)tip+=Math.round(RAR[tierOf(c)].v*.3*cu.def.tip);if(c.sh)tip+=Math.round(RAR[tierOf(c)].v*.2);
 S.coins+=O.pay+tip;L.earned+=O.pay+tip;L.tips+=tip;S.stats.earned+=O.pay+tip;S.stats.hits++;S.stats.orders++;if(!cu.hitN){cu.hitN=1;L.hits++}goal("hit");goal("earn",O.pay+tip);UI.cam&&UI.cam("","谢谢惠顾～");if(S.tut<1)S.tut=1;
 addFans(Math.round((3+tierRank(c)*2)*(1+.2*S.up.mic)));
 say(cu,pick(cu.def.say.hit));cu.happy=1;SFX.kaching();setTimeout(()=>SFX.cheer(),150);if(tip>0)setTimeout(()=>giftFrom(cu.def.n,tip),500);
 UI.coinFly("+"+O.pay);dmBurst("hit",4,O,c);UI.confetti(40);save();setTimeout(()=>leave(cu),1600)}
function leave(cu){if(!L||L.cust!==cu||cu.leaving)return;cu.leaving=1;UI.custOut();setTimeout(()=>{if(!L||L.cust!==cu)return;L.cust=null;L.n++;UI.panel();if(L.n>=L.max)endStream();else setTimeout(nextCustomer,700)},700)}
function dismiss(){const cu=L.cust;if(!cu||L.open||cu.leaving)return;if(cu.o.type==="party"&&cu.o.paid&&cu.o.left>0){toast("包场的包还没拆完");return}
 say(cu,pick(cu.def.say.bye));if(!(cu.o.type==="party"&&cu.o.paid))addFans(-1);dmBurst("miss",2);setTimeout(()=>leave(cu),900)}
function addFans(n){if(!n)return;if(n>0)goal("fans",n);S.fans=Math.max(0,S.fans+n);L.fans+=n;UI.fanPop(n);UI.top()}
function say(cu,s){cu.say=s;UI.bubble(s)}

/* 一张卡翻开时 */
function onFlip(c){if(!L||!L.open||c.flipped)return;c.flipped=1;const op=L.open,t=tierOf(c),R=RAR[t],cu=L.cust;SFX.reveal(t);if(R.rank>=4&&S.deco.beacon&&typeof UI!=="undefined"&&UI.beacon)setTimeout(()=>UI.beacon(),350);
 dmBurst(t,R.rank>=4?6:R.rank===3?3:(Math.random()<.3?1:0),cu&&cu.o,c);
 if(R.rank>=3){goal("sr");addFans(Math.round(R.rank*R.rank*(1+.2*S.up.mic)));if(R.rank>=4)AU.clip("laugh",.9,1,.1)}
 if(R.rank>=4)S.stats.ssr++;if(c.sh===1||c.sh===2)S.stats.shiny++;if(c.sh===3)S.stats.bw=(S.stats.bw||0)+1;if(R.v>S.stats.bestV){S.stats.bestV=R.v;S.stats.bestId=c.id;S.stats.bestT=t}if(!L.best||R.v>RAR[tierOf(L.best)].v)L.best=c;
 const al=S.album[c.id]||(S.album[c.id]={n:0,sh:0});al.n++;if(c.sh===1||c.sh===2)al.sh=1;if(c.sh===2)al.rb=1;if(c.sh===3)al.bw=1;c.isNew=al.n===1;
 if(cu&&!op.party&&op.hit<0&&matchCard(cu.o,c)){op.hit=op.cards.indexOf(c);say(cu,pick(["就是它！！","这张！！","哇！！就要这张！"]));cu.happy=1}
 if(cu&&op.party&&R.rank>=3){const tip=Math.round(R.v*.35*cu.def.tip*(1+.2*S.up.light));S.coins+=tip;L.tips+=tip;L.earned+=tip;giftFrom(cu.def.n,tip);say(cu,pick(cu.def.say.hit))}}
/* 一包拆完 */
function finishPack(){const op=L.open,cu=L.cust;if(!op)return;L.open=null;
 if(!op.party){let give=null;if(op.hit>=0){const cands=op.cards.filter(c=>matchCard(cu.o,c)).sort((a,b)=>tierRank(a)-tierRank(b));give=cands[0]}
  for(const c of op.cards)if(c!==give)addInv(c);
  if(give){UI.panel();UI.showDeliver(give);deliver(cu,give);check();save();return}
  cu.pat--;if(cu.pat<=0){say(cu,pick(cu.def.say.bye));addFans(cu.def.troll?-3:-1);SFX.boo();dmBurst("miss",4);setTimeout(()=>leave(cu),1200)}else{say(cu,pick(cu.def.say.miss));dmBurst("miss",3);SFX.boo()}}
 else if(cu.o.left<=0){if(!cu.hitN){cu.hitN=1;L.hits++}say(cu,pick(cu.def.say.hit));addFans(Math.round(2*(1+.2*S.up.mic)));setTimeout(()=>leave(cu),1200)}
 UI.panel();check();save()}
function addAlbum(c){const al=S.album[c.id]||(S.album[c.id]={n:0,sh:0});al.n++;if(c.sh===1||c.sh===2)al.sh=1;if(c.sh===3)al.bw=1;if(c.sh===2)al.rb=1;return al}
function addInv(c){if(S.inv.length>=invCap()){const r=RECYCLE[tierOf(c)]||0;S.coins+=r;L.overflow=(L.overflow||0)+1;return}S.inv.push({id:c.id,sh:c.sh,u:c.u})}
function endStream(){S.day++;
 if(S.up.clerk>=2){const byId={};let n=0;S.inv=S.inv.filter(c=>{if(tierOf(c)!=="R"||c.lock)return true;byId[c.id]=(byId[c.id]||0)+1;if(byId[c.id]>2){n++;return false}return true});if(n){S.fans+=Math.ceil(n/3);L.fans+=Math.ceil(n/3);L.clerkGift=n}}
 save();setTimeout(()=>UI.report(),600)}
function check(){for(const s of Object.keys(SETS))for(const r of["R","UR","SR","SSR"]){const key=s+r,ids=byRar(r,s);if(!S.rewards[key]&&ids.length&&ids.every(id=>S.album[id])){S.rewards[key]=1;const c={R:30,UR:150,SR:400,SSR:2000}[r];S.coins+=c;toast(`图鉴「${SETS[s].n}」${r} 全部集齐！奖励 ${c} 奶蛙币`);SFX.levelup()}}}
/* ---------- 每日目标 ---------- */
const GOALS=[{k:"packs",t:n=>`拆 ${n} 包卡`,n:[3,5,8],rw:[25,40,60]},{k:"sr",t:n=>`拆出 ${n} 张 SR 以上`,n:[1,2,3],rw:[30,50,80]},{k:"hit",t:n=>`完成 ${n} 个订单`,n:[2,3,4],rw:[30,45,60]},{k:"earn",t:n=>`赚到 ${n} 奶蛙币`,n:[50,100,160],rw:[25,40,60]},{k:"gift",t:n=>`收到 ${n} 次打赏`,n:[2,3,5],rw:[25,40,60]},{k:"fans",t:n=>`涨粉 ${n}`,n:[10,20,35],rw:[30,45,70]}];
function newGoals(){const pool=GOALS.slice().sort(()=>Math.random()-.5).slice(0,3);const lv=Math.min(2,Math.floor(S.day/4));S.goals={date:today(),list:pool.map((g,i)=>{const q=Math.min(2,Math.max(0,lv+(i===2?0:-1)+(i===0?0:0)));return{k:g.k,n:g.n[q],p:0,rw:g.rw[q],tk:i===2}})}}
function goal(k,v=1){if(!S.goals)return;for(const g of S.goals.list){if(g.k!==k||g.done)continue;g.p=Math.min(g.n,g.p+v);if(g.p>=g.n){g.done=1;S.coins+=g.rw;if(g.tk)S.tickets++;setTimeout(()=>{toast(`今日目标完成：${GOALS.find(x=>x.k===k).t(g.n)}　奖励 ${g.rw} 币${g.tk?" + 免费补充包":""}`);SFX.levelup();UI.top()},500)}}UI.goals&&UI.goals()}
/* ---------- 卡牌行情：每天几张卡涨价、几张跌价 ---------- */
/* ---------- 奶蛙卡牌交易所：模拟行情（像股票一样涨跌） ----------
   约 20 张卡上市；每天开盘、以及直播中每来一位客人，行情跳一次：
   回归正常价 + 惯性 + 随机波动（越稀有波动越大）；偶尔有快讯带动一整个系列
   红涨绿跌；可以按市价买入卖出，买价比卖价高一点（相当于手续费），防止来回倒卖刷钱 */
const MK_SIG={UR:.05,SR:.07,SSR:.09};
const MK_NEWS=[{t:"大主播开箱抽到「奶蛙之塔」首领卡，首领卡全线大涨",f:x=>CARDS[x.id].set==="tower"&&CARDS[x.id].r==="SSR",d:[.15,.32]},
 {t:"「奶蛙大集合」第一弹传出要绝版，系列卡价格走高",f:x=>CARDS[x.id].set==="zhua",d:[.06,.16]},
 {t:"有人一口气抛售上百张 SR，SR 卡价格跳水",f:x=>CARDS[x.id].r==="SR",d:[-.24,-.1]},
 {t:"奶蛙之塔精英怪被削弱，塔系 SR 卡走低",f:x=>CARDS[x.id].set==="tower"&&CARDS[x.id].r==="SR",d:[-.28,-.12]},
 {t:"收藏家老王放话高价收 UR，UR 卡普涨",f:x=>CARDS[x.id].r==="UR",d:[.1,.22]},
 {t:"评级卡拍出天价，SSR 卡跟着水涨船高",f:x=>CARDS[x.id].r==="SSR",d:[.08,.2]},
 {t:"闪卡猎人宣布退坑，高价卡集体回调",f:x=>x.m>1.4,d:[-.22,-.08]}];
const gauss=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.25;
function mkStep(x,shock){const sg=MK_SIG[CARDS[x.id].r]||.06;const ret=(1-x.m)*.1+(x.mo||0)*.3+gauss()*sg+(shock||0);x.mo=Math.max(-.2,Math.min(.2,ret));x.m=Math.max(.3,Math.min(4,+(x.m*(1+ret)).toFixed(3)));(x.h=x.h||[]).push(x.m);if(x.h.length>30)x.h.shift()}
const mkIdx=()=>Math.round(S.mkt.list.reduce((a,x)=>a+x.m,0)/S.mkt.list.length*1000);
function mkTick(forceNews){const M=S.mkt;if(!M)return;let n=null;if(forceNews||Math.random()<.2){n=pick(MK_NEWS);M.news=n.t}
 M.list.forEach(x=>mkStep(x,n&&n.f(x)?rnd(n.d[0],n.d[1]):0));M.idx.push(mkIdx());if(M.idx.length>30)M.idx.shift();S.market={date:today(),list:M.list}}
function mkOpen(){const sets=openSets();let M=S.mkt;const pickR=r=>{const p=byRar(r,pick(sets));return p[Math.floor(Math.random()*p.length)]};
 const newX=id=>{const x={id,m:+rnd(.8,1.25).toFixed(3),h:[]};for(let k=0;k<14;k++)mkStep(x);return x};
 if(!M){M=S.mkt={list:[],idx:[]};const ids=new Set();["SSR","SSR","SSR","SSR","SSR","SSR","SSR","SR","SR","SR","SR","SR","SR","SR","SR","UR","UR","UR"].forEach(r=>ids.add(pickR(r)));
  S.inv.filter(c=>tierRank(c)>=2).slice(0,4).forEach(c=>ids.add(c.id));[...ids].slice(0,22).forEach(id=>M.list.push(newX(id)));mkSpecial(M);
  for(let k=0;k<14;k++)M.idx.push(Math.round(M.list.reduce((a,x)=>a+(x.h[k]||x.m),0)/M.list.length*1000))}
 else{/* 每天换掉 3 张没人持有的冷门卡，补上新卡（优先你新拆到的） */const held=new Set(S.inv.map(c=>c.id));const out=M.list.filter(x=>!held.has(x.id)).sort(()=>Math.random()-.5).slice(0,3);M.list=M.list.filter(x=>!out.includes(x));
  const listed=new Set(M.list.map(x=>x.id));const fresh=S.inv.filter(c=>tierRank(c)>=2&&!listed.has(c.id)).map(c=>c.id);
  for(let k=0;k<3;k++){const id=fresh[k]||pickR(pick(["SR","SSR","SSR","SR","UR"]));if(!listed.has(id)){listed.add(id);M.list.push(newX(id))}}mkSpecial(M)}
 M.list.forEach(x=>x.o=x.m);mkTick(true);M.list.forEach(x=>{x.o=x.h[x.h.length-2]||x.o});M.day=S.day;M.open=M.idx[M.idx.length-2]||M.idx[M.idx.length-1];S.market={date:today(),list:M.list}}
/* 特别挂牌：至少 2 张彩虹卡 + 1 张闪卡，价格上千 */
function mkSpecial(M){const pickR=r=>{const p=byRar(r);return p[Math.floor(Math.random()*p.length)]};const listed=new Set(M.list.map(x=>x.id));
 const need=[["RSSR",M.list.filter(x=>x.t==="RSSR").length<1],["RSR",M.list.filter(x=>x.t==="RSR").length<1],["FSSR",M.list.filter(x=>x.t&&x.t[0]==="F").length<1]];
 need.forEach(([t,go])=>{if(!go)return;let id;for(let k=0;k<20;k++){id=pickR(RAR[t].base);if(!listed.has(id))break}listed.add(id);const x={id,t,m:+rnd(.85,1.2).toFixed(3),h:[]};for(let k=0;k<14;k++)mkStep(x);x.o=x.m;M.list.push(x)})}
const mkX=id=>S.mkt&&S.mkt.list.find(q=>q.id===id);
const mkTier=id=>{const x=mkX(id);return x&&x.t||CARDS[id].r};
const mkSh=id=>{const t=mkTier(id);return RAR[t].rb?2:RAR[t].shiny?1:0};
const mkOwn=id=>{const w=mkSh(id);return S.inv.filter(c=>c.id===id&&(c.sh||0)===w)};
const mktMul=id=>{const x=S.mkt&&S.mkt.list.find(q=>q.id===id);return x?x.m:1};
/* 2.3：UR、SR 在交易所/行情里的价格是原来的 250% */
const MK_X={UR:2.5,SR:2.5};
/* 2.5：交易所所有卡牌价格再 +75% */
const MK_ALL=1.75;
const mkPrice=id=>Math.max(1,Math.round(RAR[mkTier(id)].v*(MK_X[mkTier(id)]||1)*MK_ALL*mktMul(id)));
const mkBid=id=>Math.max(1,Math.round(mkPrice(id)*.9)),mkAsk=id=>Math.ceil(mkPrice(id)*1.08)+1;
const mkChg=x=>x.o?x.m/x.o-1:0;
function mkBuy(id){const a=mkAsk(id);if(S.coins<a)return"coins";if(S.inv.length>=invCap())return"full";S.coins-=a;const c={id,sh:mkSh(id),u:Date.now()+Math.random()};S.inv.push(c);addAlbum(c);S.port=S.port||{};const p=S.port[id]||(S.port[id]={n:0,cost:0});p.n++;p.cost+=a;S.stats.mkBuy=(S.stats.mkBuy||0)+1;SFX.coin();save();return"ok"}
function mkSell(id){const w=mkSh(id);const L_=S.inv.map((c,i)=>({c,i})).filter(x=>x.c.id===id&&!x.c.lock&&(x.c.sh||0)===w).sort((a,b)=>(a.c.g||0)-(b.c.g||0)||(a.c.sh||0)-(b.c.sh||0));if(!L_.length)return"none";const b=mkBid(id);S.inv.splice(L_[0].i,1);S.coins+=b;S.stats.earned+=b;goal("earn",b);
 S.port=S.port||{};const p=S.port[id];if(p&&p.n>0){p.cost-=p.cost/p.n;p.n--}SFX.kaching();save();return"ok"}
/* ---------- 卡牌评级：送去「奶蛙鉴定所」，第二天开播时拿回一张装在硬壳里的卡 ---------- */
const GRADE_P=[[10,.07],[9,.22],[8,.31],[7,.2],[6,.12],[5,.05],[4,.03]];
const GRADE_NAME={10:"完美品相",9:"近乎完美",8:"品相极佳",7:"品相很好",6:"品相不错",5:"品相一般",4:"有点磨损"};
const gradeMul=g=>!g?1:g>=10?5:g>=9?2.5:g>=8?1.6:g>=7?1.2:g>=6?1:.8;
const GRADE_COST={UR:5,BR:6,BUR:8,SR:12,SSR:30,FSR:40,FSSR:60,RSR:80,RSSR:120};
const gradeOpen=()=>S.day>=4;
const canGrade=c=>c&&!c.g&&tierRank(c)>=2;
const gradeCost=c=>S.gradeFree?GRADE_COST[tierOf(c)]:0;
function sendGrade(i){const c=S.inv[i];if(!canGrade(c)||c.lock)return false;const cost=gradeCost(c);if(S.coins<cost)return false;S.coins-=cost;S.gradeFree=1;S.inv.splice(i,1);(S.grading=S.grading||[]).push({c,day:S.day});SFX.coin();save();return true}
function collectGrades(){const back=[];S.grading=(S.grading||[]).filter(x=>{if(x.day>=S.day)return true;let r=Math.random(),g=4;for(const[q,p]of GRADE_P){if(r<p){g=q;break}r-=p}x.c.g=g;x.c.cert=(S.certN=(S.certN||1000)+1);S.inv.push(x.c);back.push(x.c);return false});if(back.length){S.stats.graded=(S.stats.graded||0)+back.length;save()}return back}
/* 参考价：稀有度价值 × 今日行情 × 评级分数 */
const refValue=c=>Math.round(RAR[tierOf(c)].v*mktMul(c.id)*gradeMul(c.g));
const sellPrice=c=>Math.round(RECYCLE[tierOf(c)]*mktMul(c.id)*gradeMul(c.g));
/* ---------- 卡牌交易所：游戏里的收藏家挂单（不是真实玩家） ---------- */
const exOpen=()=>S.day>=3;
const COLLECTORS=[{n:"收藏家·老王",img:"m6"},{n:"卡牌店·阿花",img:"ct"},{n:"奶蛙博物馆",img:"xs"},{n:"小学生·豆豆",img:"ck"},{n:"金牌鉴赏家",img:"hg"},{n:"夜市摊主",img:"dg"},{n:"富家少爷",img:"hr"},{n:"闪卡猎人",img:"ms"}];
function newExchange(tut){const sets=openSets(),buys=[],sells=[];const rid=r=>{const p=byRar(r,pick(sets));return p[Math.floor(Math.random()*p.length)]};
 const mine=S.inv.filter(c=>!c.lock&&tierRank(c)>=2);
 for(let k=0;k<5;k++){const who=pick(COLLECTORS);let id,minG=0;
  if(mine.length&&Math.random()<.5)id=pick(mine).id;else{const hot=S.market?S.market.list.filter(x=>x.m>1):[];id=hot.length&&Math.random()<.4?pick(hot).id:rid(wpick(S.fans>=200?{UR:.35,SR:.45,SSR:.2}:{UR:.55,SR:.38,SSR:.07}))}
  if(gradeOpen()&&tierRank({id})>=3&&Math.random()<.3)minG=pick([7,8,9]);
  const base=RAR[CARDS[id].r].v*mktMul(id)*(minG?gradeMul(minG):1);buys.push({id,minG,who:who.n,img:who.img,price:Math.max(3,Math.round(base*rnd(.95,1.35)))})}
 for(let k=0;k<5;k++){const who=pick(COLLECTORS);const id=rid(wpick(S.fans>=200?{UR:.3,SR:.45,SSR:.25}:{UR:.55,SR:.37,SSR:.08}));const c={id,sh:Math.random()<.06?1:0};
  if(gradeOpen()&&Math.random()<.35){let r=Math.random(),g=4;for(const[q,p]of GRADE_P){if(r<p){g=q;break}r-=p}c.g=g;c.cert=(S.certN=(S.certN||1000)+1)}
  const deal=Math.random()<.3;sells.push({c,who:who.n,img:who.img,deal,price:Math.max(3,Math.round(refValue(c)*(deal?rnd(.55,.75):rnd(.95,1.3))))})}
 if(tut&&mine.length){const best=mine.slice().sort((a,b)=>tierRank(b)-tierRank(a))[0];buys.unshift({id:best.id,minG:0,who:"收藏家·老王",img:"m6",price:Math.round(Math.max(RAR[tierOf(best)].v,RECYCLE[tierOf(best)]*3)*1.3)+5,tut:1});buys.length=5}
 S.ex={date:today(),day:S.day,buys,sells}}
const exMatch=o=>S.inv.map((c,i)=>({c,i})).filter(x=>!x.c.lock&&x.c.id===o.id&&(!o.minG||(x.c.g||0)>=o.minG)).sort((a,b)=>(a.c.g||0)-(b.c.g||0))[0];
function exSell(k){const o=S.ex.buys[k];if(!o||o.done)return false;const m=exMatch(o);if(!m)return false;S.inv.splice(m.i,1);S.coins+=o.price;o.done=1;S.stats.exSold=(S.stats.exSold||0)+1;S.stats.earned+=o.price;goal("earn",o.price);SFX.coin();save();return true}
function exBuy(k){const o=S.ex.sells[k];if(!o||o.done||S.coins<o.price)return false;if(S.inv.length>=invCap())return"full";S.coins-=o.price;o.done=1;const c=Object.assign({u:Date.now()+Math.random()},o.c);S.inv.push(c);addAlbum(c);S.stats.exBought=(S.stats.exBought||0)+1;SFX.coin();save();return true}
/* ---------- 观众点单 ---------- */
const FANS=["奶茶不加糖","池塘老板","蛙蛙守护者","抽卡非酋","今天也要出金","深夜拆卡人","收藏家老王","奶蛙后援会"];
function maybeReq(){if(!L||L.req||Math.random()>.35)return;const ok=PACKS.filter(packOpen);if(ok.length<1)return;const P=pick(ok);L.req={pack:P.k,who:pick(FANS),until:L.n+2};dmSay(`@主播 能拆一包「${P.n}」吗！我打赏！`);UI.req&&UI.req()}
/* 库存操作 */
function sellCard(i){const c=S.inv[i];if(!c||c.lock)return;const r=sellPrice(c);S.inv.splice(i,1);S.coins+=r;SFX.coin();save()}
function giftCard(i){const c=S.inv[i];if(!c||c.lock||S.fanGift>=10)return;S.inv.splice(i,1);S.fanGift++;S.fans++;SFX.pop();save()}
function sellAllR(){let n=0;S.inv=S.inv.filter(c=>{if(tierOf(c)==="R"&&!c.lock&&S.fanGift<10){S.fanGift++;S.fans++;n++;return false}return true});save();return n}
function buyUp(k){const u=UPS.find(x=>x.k===k),l=S.up[k];if(l>=u.max||S.coins<u.cost[l])return false;S.coins-=u.cost[l];S.up[k]++;SFX.levelup();if(k==="sign"&&L)L.max++;save();return true}
