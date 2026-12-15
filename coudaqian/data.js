/* ===================== 奶蛙牌：凑大钱 · 内容表 ===================== */
const VER="1.0.2";
/* 花色沿用奶蛙牌：♠奶蛙 ♥奶猫 ♣奶鸡 ♦奶马 */
const SUITS=[{n:"奶蛙",c:"#7bd06b"},{n:"奶猫",c:"#ff8fb1"},{n:"奶鸡",c:"#ffd23f"},{n:"奶马",c:"#f0a54a"}];
const RANKN={11:"J",12:"Q",13:"K",14:"A",15:"奶",16:"蛙",17:"¿"};
const rankName=r=>RANKN[r]||String(r);
const cardVal=r=>r-1;              // 2 → 1 滴 … A → 13 … ¿ → 16
/* 品质 */
const QUAL=[
 {n:"普通",m:1,c:"#b9b2c4"},{n:"罕见",m:1.5,c:"#5fd36b"},{n:"稀有",m:3,c:"#4aa8ff"},
 {n:"史诗",m:6,c:"#b06cff"},{n:"传说",m:12,c:"#ffc63a"},{n:"彩虹",m:50,c:"#ff6fb5"},{n:"永恒彩虹",m:250,c:"#fff"}];
/* 牌型（从小到大） */
const HANDS=[
 {k:"high",n:"散牌",m:1},{k:"pair",n:"一对",m:2},{k:"two",n:"两对",m:3},{k:"trips",n:"三条",m:5},
 {k:"straight",n:"顺子",m:8},{k:"flush",n:"同花",m:12},{k:"full",n:"葫芦",m:20},{k:"quads",n:"四条",m:40},
 {k:"sflush",n:"同花顺",m:100},{k:"five",n:"五条",m:250},{k:"ffive",n:"同花五条",m:600},{k:"six",n:"六条",m:1500},
 {k:"seven",n:"七条",m:5000},{k:"fseven",n:"同花七条",m:3e4},{k:"eight",n:"八条",m:1e5},{k:"nine",n:"九条",m:1e6},
 {k:"royal",n:"奶蛙皇家",m:1e7}];
const HI={};HANDS.forEach((h,i)=>HI[h.k]=i);

/* ---------- 主升级树（筹码转生会清空） ----------
   c 基础价（滴）、g 涨价系数、max 上限、x/y 树上的位置、req 前置 */
const UPS=[
 {id:"tap",n:"用力翻",d:"手动翻牌收益 ×2",c:80,g:10,max:3,x:0,y:0},
 {id:"auto",n:"自动翻牌",d:"每张牌桌每 8 秒自己翻一次",c:300,g:1,max:1,x:0,y:1,req:["tap"]},
 {id:"speed",n:"翻牌加速",d:"自动翻牌间隔 -7%",c:180,g:1.42,max:30,x:-1,y:2,req:["auto"]},
 {id:"mast",n:"牌型精通",d:"开放每种牌型自己的精通等级",c:900,g:1,max:1,x:1,y:2,req:["auto"]},
 {id:"lucky",n:"好牌",d:"远征开出高品质牌的几率 +",c:2500,g:1.3,max:60,x:2,y:4,req:["explore"]},
 {id:"explore",n:"探险家",d:"小奶蛙可以出门探索，带回新牌",c:4000,g:1,max:1,x:1,y:3,req:["mast"]},
 {id:"destroy",n:"销毁者",d:"开放销毁远征：删掉牌库里的一张牌",c:1.5e4,g:1,max:1,x:0,y:4,req:["explore"]},
 {id:"expfast",n:"小奶蛙跑得快",d:"远征时长 -8%",c:8000,g:1.55,max:20,x:1,y:5,req:["explore"]},
 {id:"expopt",n:"多带一张",d:"探索开箱多一个选项",c:6e4,g:40,max:2,x:2,y:5,req:["explore"]},
 {id:"cat1",n:"招财奶蛙",d:"全部收益 ×2",c:2e3,g:1,max:1,x:-1,y:3,req:["auto"]},
 {id:"cat2",n:"招财奶蛙 · 二",d:"全部收益 ×2",c:2e5,g:1,max:1,x:-1,y:4,req:["cat1"]},
 {id:"cat3",n:"招财奶蛙 · 三",d:"全部收益 ×3",c:3e7,g:1,max:1,x:-1,y:5,req:["cat2"]},
 {id:"cat4",n:"招财奶蛙 · 四",d:"全部收益 ×3",c:2e17,g:1,max:1,x:-1,y:6,req:["cat3"]},
 {id:"ace",n:"彩头",d:"翻到 A 及以上的牌，这张牌价值 ×1.25",c:5e4,g:2.2,max:12,x:-2,y:3,req:["cat1"]},
 {id:"hand6",n:"大手笔",d:"每桌手牌上限 5 → 6",c:2e19,g:1,max:1,x:0,y:6,req:["destroy"]},
 {id:"hand7",n:"大大手笔",d:"每桌手牌上限 6 → 7",c:2e27,g:1,max:1,x:0,y:7,req:["hand6"]},
 {id:"stats",n:"账本",d:"能看每秒收益曲线和牌型统计",c:300,g:1,max:1,x:1,y:1,req:["tap"]},
 {id:"bulk",n:"批量购买",d:"购买可以切换 ×10 / ×100 / 最大",c:1.2e4,g:1,max:1,x:2,y:2,req:["stats"]},
 {id:"tables",n:"牌桌执照",d:"能多开一张牌桌（最多 8 张）",c:4e3,g:1e4,max:7,x:-2,y:2,req:["auto"]},
];
const UPI={};UPS.forEach(u=>UPI[u.id]=u);

/* ---------- 筹码商店（王冠转生才清空） ---------- */
const CUPS=[
 {id:"cboost",n:"筹码保值",d:"每枚没花的筹码多给 +0.5% 收益",c:2,g:3,max:10},
 {id:"cstart",n:"开局有钱",d:"转生后开局带 100 滴 ×10^等级",c:1,g:2,max:8},
 {id:"cauto",n:"自动开箱",d:"远征宝箱自己打开",c:2,g:1,max:1},
 {id:"cglob",n:"全局远征",d:"远征带回的牌可以发给任意一张牌桌",c:3,g:1,max:1},
 {id:"cmerge",n:"合成远征",d:"两张同点数的牌合成一张：点数 +1、品质 +1",c:5,g:1,max:1},
 {id:"cbadge",n:"徽章摊",d:"开放奶蛙徽章（每桌挂一枚）",c:8,g:1,max:1},
 {id:"crank1",n:"点数「奶」",d:"远征开始能开出「奶」点（15）",c:12,g:1,max:1,req:["cmerge"]},
 {id:"crank2",n:"点数「蛙」",d:"远征开始能开出「蛙」点（16）",c:40,g:1,max:1,req:["crank1"]},
 {id:"cmul",n:"筹码之力",d:"全部收益 ×2",c:10,g:10,max:10},
 {id:"cmast",n:"精通熟练",d:"牌型精通每级效果 +1%",c:6,g:3,max:5},
 {id:"coff",n:"睡着也赚",d:"离线收益上限 +2 小时",c:2,g:3,max:4},
 {id:"ckeep",n:"留一手",d:"转生时保留第一张牌桌的牌库",c:20,g:1,max:1},
 {id:"cauto2",n:"自动探索",d:"远征做完自动再派一次",c:15,g:1,max:1,req:["cauto"]},
];
const CUPI={};CUPS.forEach(u=>CUPI[u.id]=u);

/* ---------- 王冠商店（永久） ---------- */
const KUPS=[
 {id:"k8",n:"八张手牌",d:"手牌上限 7 → 8",c:1,g:1,max:1},
 {id:"k9",n:"九张手牌",d:"手牌上限 8 → 9",c:4,g:1,max:1,req:["k8"]},
 {id:"krain",n:"彩虹品质",d:"远征开始能开出彩虹牌（×50）",c:2,g:1,max:1},
 {id:"kq",n:"点数「¿」",d:"远征开始能开出「¿」点（17）",c:3,g:1,max:1},
 {id:"kmul",n:"王冠之力",d:"全部收益 ×10",c:1,g:3,max:20},
];
const KUPI={};KUPS.forEach(u=>KUPI[u.id]=u);

/* ---------- 奶蛙徽章 ---------- */
const BADGES=[
 {id:"twin",n:"双胞胎",q:0,d:"打出一对或两对时 ×3",f:(h)=>h.t===1||h.t===2?3:1},
 {id:"wind",n:"顺风耳",q:0,d:"打出顺子后，下一手 ×5",f:(h,T)=>{const v=T.windNext?5:1;T.windNext=h.t===HI.straight||h.t===HI.sflush;return v}},
 {id:"yolk",n:"蛋黄迷",q:1,d:"同花且全是奶鸡时 ×10",f:(h)=>h.t>=HI.flush&&h.cards.every(c=>c.s===2)?10:1},
 {id:"stash",n:"安迪的私房钱",q:1,d:"这桌每翻 100 次，送 30 秒收入",f:()=>1},
 {id:"choir",n:"小奶蛙合唱团",q:2,d:"全场每有一桌打出三条以上，这桌 ×1.5（可叠加）",f:(h,T,ctx)=>Math.pow(1.5,ctx.big3||0)},
 {id:"all",n:"全都要",q:2,d:"散牌按一对结算",f:(h)=>h.t===0?2:1},
 {id:"echo",n:"重影",q:3,d:"每次翻牌 10% 几率再结算一次",f:()=>Math.random()<.1?2:1},
 {id:"laugh",n:"奶蛙笑",q:4,d:"打出四条以上时全场 10 秒 ×2，并放一声奶蛙笑",f:()=>1},
 {id:"cat",n:"奶猫控",q:0,d:"每张奶猫牌 +20% 收益",f:(h)=>1+.2*h.cards.filter(c=>c.s===1).length},
 {id:"horse",n:"马不停蹄",q:1,d:"这桌自动翻牌快 25%",f:()=>1},
 {id:"frog",n:"蛙蛙一家亲",q:1,d:"手里每张奶蛙牌 ×1.3",f:(h)=>Math.pow(1.3,h.cards.filter(c=>c.s===0).length)},
 {id:"face",n:"看脸",q:2,d:"J、Q、K 每张 ×2",f:(h)=>Math.pow(2,h.cards.filter(c=>c.r>=11&&c.r<=13).length)},
];
const BADGEI={};BADGES.forEach(b=>BADGEI[b.id]=b);

/* ---------- 安迪的台词 ---------- */
const ANDI={
 hello:["哟，欠我的钱什么时候还？","翻吧翻吧，翻到天亮也还不完～","今天也来给安迪打工啦？"],
 debt:["还上啦？利息涨了哦～","不错嘛！下一笔更大～","哼，算你厉害。再来！"],
 big:["这牌……你出老千了吧？","哇哦！","运气不错嘛小奶蛙"],
 prestige:["筹码给你，钱给我，成交！","重新开始？我最喜欢重新开始了～"],
 idle:["发呆也算翻牌吗？","我数到三……","牌都要睡着了"],
 tease:["这桌我先替你看着～","嘿嘿，冻住啦"],
 back:["回来啦？给你攒了点","睡得好吗？钱可没睡"]
};
/* 债务阶梯（log10） */
const DEBTS=[4,6,8,12,16,20,24,28,32,36,40,44,48,52,56,60,64,68];
if(typeof module!=="undefined")module.exports={SUITS,RANKN,rankName,cardVal,QUAL,HANDS,HI,UPS,UPI,CUPS,CUPI,KUPS,KUPI,BADGES,BADGEI,ANDI,DEBTS,VER};

/* ===================== 1.0 新增 ===================== */
/* 成就：c(G) 返回 true 就达成；每个成就永久收益 +2% */
const ACHS=[
 ["f1","第一张牌","翻开第一张牌",G=>G.stats.flips>=1],["f100","手熟了","一共翻 100 次牌",G=>G.stats.flips>=100],["f1k","翻牌机器","一共翻 1000 次",G=>G.stats.flips>=1e3],["f10k","停不下来","一共翻 1 万次",G=>G.stats.flips>=1e4],["f100k","牌都翻烂了","一共翻 10 万次",G=>G.stats.flips>=1e5],
 ["tap50","手动党","手动翻牌 50 次",G=>G.stats.taps>=50],["tap500","手指抽筋","手动翻牌 500 次",G=>G.stats.taps>=500],
 ["u1","第一笔小钱","历史总收入 1 万",G=>G.lifeAll>=4],["u2","亿万富蛙","历史总收入 1 亿",G=>G.lifeAll>=8],["u3","兆","历史总收入 1 兆",G=>G.lifeAll>=12],["u4","京","历史总收入 1 京",G=>G.lifeAll>=16],["u5","垓","历史总收入 1 垓",G=>G.lifeAll>=20],
 ["u6","穰","历史总收入 1 穰",G=>G.lifeAll>=28],["u7","涧","历史总收入 1 涧",G=>G.lifeAll>=36],["u8","极","历史总收入 1 极",G=>G.lifeAll>=48],["u9","不可思议","历史总收入 1 不可思议",G=>G.lifeAll>=64],["u10","无量大数","历史总收入 1 无量大数",G=>G.lifeAll>=68],
 ["h1","一对！","打出一对",G=>!!G.seen[1]],["h3","三条","打出三条",G=>!!G.seen[3]],["h4","顺起来了","打出顺子",G=>!!G.seen[4]],["h5","同花","打出同花",G=>!!G.seen[5]],["h6","葫芦娃","打出葫芦",G=>!!G.seen[6]],["h7","四条！","打出四条",G=>!!G.seen[7]],
 ["h8","同花顺","打出同花顺",G=>!!G.seen[8]],["h9","五条","打出五条",G=>!!G.seen[9]],["h11","六条","打出六条",G=>!!G.seen[11]],["h12","七条","打出七条",G=>!!G.seen[12]],["h16","奶蛙皇家","打出奶蛙皇家",G=>!!G.seen[16]],
 ["t2","第二张桌","开第 2 张牌桌",G=>G.tables.length>=2],["t4","四桌齐开","同时开 4 张牌桌",G=>G.tables.length>=4],["t8","满桌","同时开 8 张牌桌",G=>G.tables.length>=8],["hand7","大手笔","一桌拿 7 张牌",G=>G.tables.some(T=>T.hand>=7)],
 ["exp1","小奶蛙出门","完成一次远征",G=>(G.stats.exp||0)>=1],["exp30","探险家","完成 30 次远征",G=>(G.stats.exp||0)>=30],["leg","传说！","牌库里有一张传说牌",G=>G.tables.some(T=>T.deck.some(c=>c.q>=4))],["rain","彩虹","牌库里有一张彩虹牌",G=>G.tables.some(T=>T.deck.some(c=>c.q>=5))],
 ["p1","第一次交易","第一次转生",G=>G.stats.prest>=1],["p10","老主顾","转生 10 次",G=>G.stats.prest>=10],["k1","戴上王冠","第一次王冠转生",G=>G.stats.crown>=1],
 ["gift","谢谢老板","领一次粉丝礼物",G=>(G.stats.gift||0)>=1],["gamble","赌徒","和安迪赌赢一次",G=>(G.stats.gwin||0)>=1],["q10","勤快","完成 10 个任务",G=>(G.stats.quest||0)>=10],["grow","长大了","一张成长牌长到 A 以上",G=>(G.stats.grown||0)>=1],
 ["daily","每日一练","完成一次每日牌桌",G=>!!G.dailyBest],["boss","赎身","打败安迪",G=>(G.stats.bossWin||0)>=1]];
/* 牌背 / 桌布：攒成就解锁 */
const BACKS=[{n:"经典红",need:0,bg:"repeating-linear-gradient(45deg,#c8323b 0 8px,#a3222b 8px 16px)"},{n:"夜紫",need:0,bg:"repeating-linear-gradient(45deg,#4a2f6e 0 8px,#3a2458 8px 16px)"},
 {n:"薄荷格",need:5,bg:"repeating-conic-gradient(#3fb07a 0 25%,#2a8a5e 0 50%) 0 0/16px 16px"},{n:"金色",need:12,bg:"linear-gradient(135deg,#ffe58a,#c98a10 50%,#ffe58a)"},{n:"彩虹",need:25,bg:"linear-gradient(135deg,#ff6fb5,#ffc63a,#7ff0b0,#6fb3ff,#b06cff)"}];
const CLOTHS=[{n:"跟着债走",need:0,p:-1},{n:"小丑红蓝",need:0,p:0},{n:"紫金",need:8,p:1},{n:"青粉",need:15,p:2},{n:"冰蓝",need:20,p:3},{n:"熔岩",need:30,p:5},{n:"深渊",need:38,p:8}];
/* 任务模板 */
const QUESTS=[{k:"flip",n:"翻牌 {n} 次",v:[30,80,200]},{k:"pair",n:"打出 {n} 次一对或更大",v:[10,30,80]},{k:"trips",n:"打出 {n} 次三条或更大",v:[3,8,20]},
 {k:"tap",n:"手动翻牌 {n} 次",v:[15,40,80]},{k:"exp",n:"完成 {n} 次远征",v:[1,2,3]},{k:"buy",n:"买 {n} 次升级",v:[5,12,25]}];
/* 安迪决战台词 */
const ANDI_BOSS={start:["好啊，敢跟我动手？","来吧！看看谁先倒下！"],hit:["哎哟！","轻点！","这牌……疼！","我的羽毛！"],p2:["别以为这样就赢了！","我要认真了！"],p3:["呜……不、不行了……","最后的力气！"],lose:["好吧好吧……你自由了。","……算你厉害，奶蛙。"]};
if(typeof module!=="undefined")Object.assign(module.exports,{ACHS,BACKS,CLOTHS,QUESTS,ANDI_BOSS});
