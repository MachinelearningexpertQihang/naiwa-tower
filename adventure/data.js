/* 奶蛙冒险队 · 数据：属性、怪物、首领、章节、关卡生成 */
"use strict";
const EL={水:"#4fb8ff",火:"#ff6a3d",木:"#5ed36a",土:"#d0a060",雷:"#c08bff"};
const BEAT={水:"火",火:"木",木:"土",土:"雷",雷:"水"};
const mult=(a,b)=>BEAT[a]===b?1.5:BEAT[b]===a?.7:1;
/* 小怪：名字、图、属性、血、速度、个头、咬一口、步频、走法 */
const M=(n,img,el,hp,spd,r,atk,step,o)=>({n,img:"e_"+img,el,hp,spd,r,atk,step,...o}),SL={slither:1},JE={jelly:1};
const FOES={
 rat:M("奶鼠","v_ms","土",34,40,24,3,9),ratg:M("灰奶鼠","msg","雷",44,34,26,4,8),mud:M("小泥怪","v_xc","土",18,62,19,2,13),snake:M("泥沼奶蛇","sne","木",48,48,24,4,5,SL),dog:M("泥巴奶狗","dga","木",70,40,30,5,10),poo:M("泥巴奶屎","v_pp","土",110,22,31,6,5,JE),crawl:M("沼泽爬行奶蛙","xcs","水",130,27,36,7,6),
 gsnake:M("小蛇","sna","木",26,60,20,2,6,SL),moss:M("苔藓奶狗","dgm","木",62,42,28,4,10),laugh:M("狂笑奶蛙","v_m3","木",56,38,27,4,9),egg:M("斑点奶蛋","egs","土",84,26,27,5,6,JE),horse:M("泥巴奶马","hrcc","土",74,52,31,5,11),fat:M("沼泽胖蛙","fhcc","土",150,20,37,8,5),
 ghost:M("幽灵奶猫","ctw","水",42,54,25,3,5,JE),butler:M("管家奶蛙","v_xg","雷",66,36,28,4,8),bride:M("幽灵新娘","xb","火",92,30,31,6,6),scream:M("尖叫奶蛙","hs","土",50,50,26,4,11),china:M("瓷器奶鸡","cki","土",60,40,27,4,10),crow:M("乌鸡","ckb","雷",36,62,23,3,12),imp:M("小恶魔奶蛙","imp","火",120,32,33,7,7),
 icehorse:M("冰晶奶马","hrl","水",78,50,31,5,11),snowck:M("雪地奶鸡","ckt","水",34,60,23,3,12),icesnake:M("冰蛇","snl","水",48,48,24,4,5,SL),snowegg:M("雪蛋","egl","水",92,26,27,5,6,JE),bellrat:M("钟楼奶鼠","msl","雷",44,42,25,4,9),icecat:M("冰原奶猫","ctl","木",70,38,29,5,8),icegd:M("冰晶卫士","ckn","雷",135,26,33,7,7),
 porter:M("搬运奶鼠","msy","土",40,46,25,3,10),boilhorse:M("沸腾奶马","hry","火",78,52,31,5,11),pearl:M("珍珠奶鸡","cky","水",38,56,24,3,12),caramel:M("焦糖奶猫","cty","土",72,36,29,5,8),teaegg:M("奶茶蛋","egy","木",92,26,27,5,6,JE),cup:M("笑笑奶茶杯","v_cup","水",60,38,28,4,9),boildog:M("锅炉奶狗","dgy","火",130,32,34,7,9),
 lavasnake:M("熔岩奶蛇","sny","火",50,50,24,4,5,SL),furegg:M("熔炉巨蛋","egx","火",140,22,33,7,5,JE),hotck:M("加热奶鸡","ckx","火",38,60,24,3,12),scald:M("烫毛奶狗","dgx","土",86,42,30,5,10),gold:M("金色奶蛙","v_gold","土",100,30,31,6,7),thief:M("偷吃奶鸡","v_ck","雷",42,62,24,3,13),charcoal:M("焦炭奶鼠","msg","木",56,40,26,4,9),
 deepegg:M("深蓝冰蛋","egn","水",95,26,28,5,6,JE),eel:M("冰龙蛇","snn","雷",56,52,25,4,5,SL),glow:M("发光奶蛙","hn","雷",82,34,30,5,7),seadog:M("深海奶狗","dgsk","水",72,42,29,5,10),searat:M("白瓷奶鼠","msi","土",42,50,25,3,10),seahorse:M("瓷器奶马","hri","木",80,50,31,5,11),coral:M("珊瑚奶鸡","v_ck","火",44,56,24,4,12),
 angel:M("堕落天使","an","雷",90,40,33,6,6),starhorse:M("星马","hrar","雷",80,54,31,5,11),starck:M("星鸡","ckar","水",42,62,25,3,12),starcat:M("星猫","ctar","木",74,40,29,5,8),stardog:M("星空奶狗","dgar","水",76,44,30,5,10),staregg:M("极光奶蛋","egar","土",98,27,28,5,6,JE),aurora:M("极光奶蛇","snar","火",54,54,25,4,5,SL),
 tinck:M("铁皮奶鸡","ckik","土",70,46,27,5,11),clock:M("时之奶蛙","timefrog","雷",150,26,37,8,6),cowrat:M("奶牛奶鼠","msb","木",46,48,25,4,10),guard:M("看门奶狗","dgcc","土",88,42,30,6,10),mimic:M("宝箱怪","v_mimic2","火",120,34,32,7,9),
 space:M("星空奶蛙","nx","水",92,36,30,6,7),starsnake:M("星蛇","snf","火",56,56,25,5,5,SL),voidhorse:M("星空奶马","hrf","雷",88,54,32,6,11),cosmos:M("宇宙奶蛙","n4","土",160,24,37,8,5),giant:M("巨无霸奶蛙","v_m4","火",170,24,40,9,5),plague:M("瘟疫奶蛙","plague","木",150,28,38,8,6)};
/* 首领：招牌本事 t / 怎么打 how / ab=会用的招（见 game.js 的 AB）/ 其余是被动 */
const B=(n,img,el,hp,r,t,how,ab,o)=>({n,img:"e_"+img,el,hp,spd:10,r,atk:7,step:3,boss:1,t,how,ab,...o});
const BOSS={
 snakeking:B("泥沼蛇王","snb","木",2000,60,"孢子","它会喷泥糊住你的瞄准线，记住刚才拉的角度",["mud"],{slither:1}),
 king:B("沼泽之王","xsk","木",2300,72,"泥沼护身","场上有小泥怪时它几乎不掉血，先清小怪再打它",["summon"],{minion:"mud",guardBy:.4}),
 fogwhite:B("雾里的白奶蛙","xsw_f","水",1210,58,"雾隐","躲进雾里时伤害减半、守卫看不见它，出雾再集中打",["fog"]),
 rockfrog:B("岩甲奶蛙","v_brock","土",1660,68,"岩甲","身上 8 层石甲，弹手每撞一下掉一层；功夫奶蛙拆得最快",["dash"],{plates:8}),
 count:B("月夜伯爵","vp","雷",2360,62,"吸血","他举杯回血时，用力打他能打断",["heal","summon"],{minion:"crow"}),
 witch:B("古堡女巫","dghw","雷",2800,66,"诅咒","她会封住一只守卫，封住的那条路要靠你自己守",["seal","heal"],{sealC:"#c08bff"}),
 snowking:B("雪球大王","v_snowk2","水",950,72,"越滚越大","会扔雪球砸窝，雪球能用弹手撞碎；拖得越久它越大越快",["ball"],{grow:1,ballC:["#fff","#bfe4ff"]}),
 iceking:B("冰封奶蛙王","c7","水",930,68,"冰甲","会结一层冰盾，火属性打冰盾双倍",["shield","seal"],{sealC:"#7fd8ff"}),
 fourhead:B("四头奶蛙","v_bfour","土",1150,74,"四个脑袋","醒着几个头就走多快，每掉四分之一血睡着一个",["summon","ball"],{heads:4,minion:"cup",ballC:["#7a4a2a","#3a1e10"]}),
 pearlqueen:B("紫砂奶茶壶","v_pot","土",770,70,"杯杯护主","还有奶茶杯在场时伤害减半；喷出来的珍珠能撞碎",["summon","ball"],{minion:"cup",guardBy:.5,ballC:["#5a3420","#2a140a"]}),
 lavagiant:B("熔岩巨无霸","v_lava_f","火",880,80,"熔岩之躯","血越少走得越快，后半段把大招留给它",["ball"],{rage:1,ballC:["#ffd27a","#ff5a1a"]}),
 boilerdragon:B("锅炉火龙","xcf","火",1880,78,"过热","它吸气的时候用力打，打断就不会喷火烧窝",["breath","summon"],{minion:"hotck"}),
 proto:B("残破的初号奶蛙","v_proto","水",900,66,"没完全坏掉","倒下一次还会站起来，留点力气打第二轮",["seal"],{revive:.4,sealC:"#8fe0d0"}),
 abyssdragon:B("深渊龙蛙","v_bdragon2","水",830,80,"吞噬","会吃掉身边的小怪回血，别让小怪靠近它",["summon","eat"],{minion:"deepegg"}),
 cosmicegg:B("宇宙巨蛋","egf","土",1680,70,"变幻蛋壳","属性每隔几秒换一次，看它头上的字再选弹手",["elem","breath"],{jelly:1}),
 thunderking:B("雷霆奶蛙王","v_bthunder_f","雷",1070,72,"雷暴","落雷会麻住守卫、劈到窝，土属性克他",["thunder","dash"]),
 buddha:B("金身奶蛙","hg","土",1480,70,"金身","守卫的小伤害对他没用；拉满弹弓打中能把他打晕",["heal"],{gold:1}),
 fallen:B("堕天奶蛙","v_bfallen_f","雷",970,74,"圣与魔","圣光时回血、魔焰时变快，圣光亮起就猛打",["holy","ball"],{ballC:["#e0b8ff","#7a3ad0"]}),
 tophat:B("礼帽先生","dm","雷",1270,62,"魔术","变出两个假的，打一下就露馅，头上没血条的是假的",["decoy","blink"]),
 demon:B("奶蛙大魔王","bx","火",640,78,"塔顶不能没有人","第一次被打倒会站起来；会封守卫、喷火、叫小恶魔",["seal","breath","summon"],{revive:.45,minion:"imp",sealC:"#ff5a6e"}),
 bloodbeast:B("冰原血兽","xch","水",1150,74,"嗜血","越挨打越快，别用连击慢慢磨，要一口气打掉",["dash"],{hitRage:1}),
 shadow:B("影子刺客","xsh","雷",1200,66,"影步","会闪到别的路上，盯住它，别打空",["blink","blink"]),
 bishop:B("骸骨主教","v_bishop","土",1150,68,"唤尸","不停叫小怪，叫的时候能打断",["heal","summon"],{minion:"scream"}),
 general:B("赤纹将军","v_general_f","火",1150,68,"冲阵","红光一亮就要冲过来，用力打能打停",["dash","dash"]),
 chairwill:B("魔椅的意志","v_chairwill","雷",1350,66,"凝视","会吸走你的大招能量，攒满就用",["drain","mud"]),
 champ:B("不灭的斗士","v_champ","土",850,72,"不灭","身上有 5 层护甲，倒下还会再站起来一次",["dash"],{plates:5,revive:.4}),
 curser:B("灭却诅咒师","v_curser","雷",1200,70,"灭却","封守卫、吸能量，还会躲进黑雾",["seal","drain","fog"],{sealC:"#9a7aff"}),
 twin_white:B("无尽恶魔·恒","v_twin_white","水",750,62,"恒与蚀","两只一起来，先倒一只，另一只会发狂",["shield"],{twin:"twin_black"}),
 twin_black:B("无尽恶魔·蚀","v_twin_black","木",750,62,"恒与蚀","两只一起来，先倒一只，另一只会发狂",["ball"],{twin:"twin_white",ballC:["#b6ff5a","#2a5a10"]})};
/* 十章：背景、草边颜色、空气里飘的东西、小怪池（越往后越硬）、小首领、章末首领 */
const CH=[
 {n:"泥沼",bg:"swamp",last:"swamp",grass:["#4f8434","#5f9a3e"],air:"fly",ac:"220,255,150",pool:["rat","mud","snake","ratg","dog","poo","crawl"],mini:"snakeking",boss:"king",names:["烂泥小路","水洼","枯树林","蛇窝","蛇王的地盘","断桥","泥潭","迷雾渡口","沉船","王的泥座"]},
 {n:"森林",bg:"forest",last:"forest",grass:["#3f7a3a","#58a04c"],air:"fly",ac:"200,150,255",pool:["gsnake","moss","laugh","horse","egg","cowrat","fat"],mini:"fogwhite",boss:"rockfrog",names:["林边","蘑菇圈","藤蔓道","老树洞","白雾深处","萤光坡","倒木","蛙鸣谷","石阵","守门人"]},
 {n:"古堡",bg:"castle",last:"castle",grass:["#5a2a34","#7a3a44"],air:"ember",ac:"255,90,90",pool:["crow","ghost","scream","butler","china","bride","imp"],mini:"count",boss:"witch",names:["铁门外","长廊","餐厅","钟塔","伯爵的画室","酒窖","花园","藏书室","阁楼","瓶子屋"]},
 {n:"冰原",bg:"ice",last:"ice",grass:["#dcefff","#ffffff"],air:"snow",ac:"255,255,255",pool:["snowck","icesnake","bellrat","icecat","icehorse","snowegg","icegd"],mini:"snowking",boss:"iceking",names:["雪线","薄冰湖","风口","冰洞","滚雪坡","极光下","冻住的村子","冰桥","王宫外","早上好"]},
 {n:"奶茶厂",bg:"low3",last:"low3",grass:["#7a4a22","#9a6230"],air:"ember",ac:"255,200,120",pool:["porter","pearl","cup","caramel","boilhorse","teaegg","boildog"],mini:"fourhead",boss:"pearlqueen",names:["后门","排队处","珍珠池","糖浆管","永远的队伍","搅拌间","仓库","原料自备","账房","厂长室"]},
 {n:"熔岩",bg:"lava",last:"lava",grass:["#5a2a1a","#a0401a"],air:"ember",ac:"255,140,50",pool:["hotck","lavasnake","charcoal","scald","thief","gold","furegg"],mini:"lavagiant",boss:"boilerdragon",names:["裂谷","火雨","炭路","岩浆瀑布","锅炉工","焦土","铁桥","灰烬坡","炉膛","火不能灭"]},
 {n:"深海",bg:"sea",last:"sea",grass:["#1a6a7a","#2a9aa0"],air:"bubble",ac:"170,235,255",pool:["searat","coral","eel","seadog","glow","seahorse","deepegg"],mini:"proto",boss:"abyssdragon",names:["浅滩","珊瑚礁","沉船湾","水草林","实验舱","海沟","暗流","发光谷","骸骨滩","水底的信"]},
 {n:"天空",bg:"sky",last:"sky",grass:["#8a9ae0","#c0ccff"],air:"star",ac:"255,240,180",pool:["starck","aurora","starcat","stardog","starhorse","staregg","angel"],mini:"cosmicegg",boss:"thunderking",names:["云梯","断柱","流星雨","月亮门","巨蛋","风眼","星河","浮岛","钟楼下","三百声钟"]},
 {n:"神殿",bg:"gate",last:"gate",grass:["#4a3a6a","#6a5a9a"],air:"fly",ac:"190,140,255",pool:["thief","cowrat","tinck","guard","bride","mimic","clock"],mini:"buddha",boss:"fallen",names:["石阶","回廊","宝箱厅","铜像","路中间","忏悔室","时钟厅","祭坛","黑翼","祷告"]},
 {n:"虚空",bg:"void",last:"final",grass:["#2a1a4a","#5a3a9a"],air:"star",ac:"200,160,255",pool:["starsnake","space","voidhorse","imp","plague","cosmos","giant"],mini:"tophat",boss:"demon",names:["门后","碎石带","倒流","黑洞边","魔术之夜","锁链","无声处","王座阶梯","最后一盏灯","塔顶"]}];
for(const c of CH){FOES_CHECK(c)}function FOES_CHECK(c){for(const k of c.pool)if(!FOES[k])console.error("缺怪",k)}
const TRAIT={split:{n:"分裂",c:"#9be37a"},fast:{n:"疾速",c:"#ffd23e"},shield:{n:"护盾",c:"#7fd8ff"},call:{n:"召唤",c:"#ff8ad0"}};
/* 数值：j=难度序号（普通第 i 关=i，困难 +42，噩梦 +84）。PWR 是这一关需要的战力，怪血、咬窝都跟着它走。改数值先跑 tools/sim.cjs */
/* 1.0.1 整体加难（用户 12-22：「再难一些，不用担心玩家过不了」）：k 血量、kr 从第几关爬满、ak 咬窝、sp 走路速度、nx 每波多几只 */
const CFG={g:1.055,dj:42,k:2.6,kr:14,ak:1.35,sp:1.1,nx:2,c0:110,cg:1.068,am:1.02,an:.70,kk:.42,ck:9};
const DIFF=[{n:"普通",k:"star",c:"#ffd23e"},{n:"困难",k:"hard",c:"#ff8a5a"},{n:"噩梦",k:"hell",c:"#d07aff"}];
const PWR=j=>Math.pow(CFG.g,j),HPK=j=>PWR(j)*(1+1.25*(1-Math.exp(-j/14)))*(1.15+(CFG.k-1.15)*Math.min(1,j/CFG.kr))*(1-.26*Math.min(1,Math.max(0,j-55)/30))*(1+CFG.kk*Math.min(1,j/80)),ATKK=j=>Math.pow(PWR(j),CFG.an)*(j?CFG.ak:1);
const DMGK=lv=>Math.pow(1.075,lv-1),COST=lv=>Math.round(CFG.c0*Math.pow(CFG.cg,lv-1)),NESTK=lv=>Math.round(100*Math.pow(1.05,lv-1));
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* 关卡：同一关每次都一样（按关号当种子）。c、l 从 0 起；第 5 关小首领，第 10 关章末首领，其余关夹精英 */
function makeLevel(c,l,d=0){const C=CH[c],i=c*10+l,j=i+d*CFG.dj,R=rng(i*7919+13+d*101),boss=l===4?C.mini:l===9?C.boss:null;
 const open=Math.min(C.pool.length,(c?3:2)+Math.floor(l*.62)),nW=boss?3:l<2&&!c?3:4,waves=[];
 for(let w=0;w<nW;w++){const list=[],n=5+w*2+Math.floor(l*.35)+Math.floor(c*.3)+(i>1?CFG.nx:0),lo=Math.max(0,Math.floor(open*(w/nW)*.6)-1);
  for(let q=0;q<n;q++){const k=C.pool[lo+Math.floor(R()*(open-lo))];list.push({k,lane:Math.floor(R()*3),t:q*(1.55-w*.1-c*.03)+R()*.5})}
  if(w&&R()<.7){const lane=Math.floor(R()*3),k=C.pool[c?0:1];for(let q=0;q<4;q++)list.push({k,lane,t:n*.8+q*.38})}
  if(!boss&&(i>1)&&w===nW-1){const ks=Object.keys(TRAIT).slice(0,c+d?8:4),m=1+(l>4)+(c>0&&l>2)+(c>4)+d;for(let q=0;q<m;q++)list.push({k:C.pool[Math.max(0,open-1-Math.floor(R()*2))],lane:Math.floor(R()*3),t:n*.5+q*3,elite:ks[Math.floor(R()*ks.length)]})}
  waves.push(list.sort((a,b)=>a.t-b.t))}
 if(boss){const list=[{k:boss,lane:1,t:1.2}];if(BOSS[boss].twin)list.push({k:BOSS[boss].twin,lane:2,t:2});for(let q=0;q<5+Math.floor(c/2);q++)list.push({k:C.pool[Math.floor(R()*Math.min(3,open))],lane:Math.floor(R()*3),t:7+q*3.6});waves.push(list)}
 /* 怪池里厚皮怪多的关会突然难很多，按总血量往平均值拉一拉 */
 let ld=0;for(const w of waves)for(const e of w)if(FOES[e.k])ld+=FOES[e.k].hp*(e.elite==="huge"?4.4:e.elite?2.6:1)*(.5+FOES[e.k].spd/80);const sm=boss?1:Math.max(.55,Math.min(1.25,Math.pow((1500+c*230+l*150)/ld,.8)));
 return{c,l,i,d,j,ld,mod:levelMod(i,d),no:`${c+1}-${l+1}`,ch:C.n,name:C.names[l],bg:l===9?C.last:C.bg,waves,boss,hpk:HPK(j)*(boss||!i?1:1.22*sm),atkk:ATKK(j)}}
/* 塔况：第 5 关以后七成的关会遇到一种；没打之前反复点开还是同一种 */
const MODC={};function levelMod(i,d){const k=i+"_"+d;if(!(k in MODC)){const a=Object.keys(MODS);MODC[k]=i<4&&!d||Math.random()<.3?null:a[Math.floor(Math.random()*a.length)]}return MODC[k]}
/* 无尽：一波比一波硬，每 5 波一个首领，29 个首领轮着来 */
const ENDLESS_BOSS=["bloodbeast","shadow","general","bishop","champ","chairwill","twin_white","curser"].flatMap((k,i)=>[k,CH[i].mini,CH[i].boss]).concat("tophat","demon","buddha","fallen");
function endlessWave(w){const R=rng(w*104729+7),C=CH[Math.floor(w/5)%10],list=[],n=Math.min(22,7+Math.floor(w*.5));
 if(w%5===4){const k=ENDLESS_BOSS[Math.floor(w/5)%ENDLESS_BOSS.length];list.push({k,lane:1,t:1.2});if(BOSS[k].twin)list.push({k:BOSS[k].twin,lane:2,t:2});for(let q=0;q<6;q++)list.push({k:C.pool[Math.floor(R()*3)],lane:Math.floor(R()*3),t:6+q*3})}
 else{for(let q=0;q<n;q++)list.push({k:C.pool[Math.floor(R()*C.pool.length)],lane:Math.floor(R()*3),t:q*Math.max(.7,1.4-w*.012)+R()*.4});const ks=Object.keys(TRAIT);for(let q=0;q<Math.floor(w/4);q++)if(q<4)list.push({k:C.pool[4+Math.floor(R()*3)],lane:Math.floor(R()*3),t:3+q*3,elite:ks[Math.floor(R()*4)]})}
 return list.sort((a,b)=>a.t-b.t)}
