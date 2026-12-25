/* 星空吞噬：每一层吃什么、谁守着、本事、升级。i=角色图 s=天体图 b=0 不动 1 会跑 2 会咬人 */
"use strict";
const P0=10,TOP=[99999,99990000,9999e8,9999e12,9999e16];
const K=(i,n,b)=>({i,n,b}),O_=(s,n)=>({s,n,b:0});
const LV=[
{n:"地球",sub:"草地、鸡窝、马棚",king:"xsk",kn:"绿皮蛙王",kd:"地上最大的一只",disc:"earth",nx:"行星级异兽",mus:["ground","tale"],bm:"fort",
 L:[{i:"eg",n:"奶蛋",b:0},{i:"egs",n:"花斑蛋",b:0},{i:"ms",n:"奶鼠",b:1},{i:"msg",n:"灰奶鼠",b:1},{i:"ck",n:"奶鸡",b:1},{i:"ckik",n:"白奶鸡",b:2},{i:"sna",n:"青奶蛇",b:2},{i:"ct",n:"奶猫",b:2},{i:"ctw",n:"白奶猫",b:2},{i:"dg",n:"奶狗",b:2},{i:"dgcc",n:"可可奶狗",b:2},{i:"hr",n:"奶马",b:2},{i:"hrz",n:"奶斑马",b:2},{i:"xcs",n:"大青蛙",b:2}],
 E:[{i:"pot",n:"茶壶奶蛙",d:"一肚子开水",a:["fan","ring"]},{i:"n1",n:"功夫奶蛙",d:"一口气冲三下",a:["dash"]},{i:"v_pirate",n:"海盗奶蛙",d:"船没了，炮还在",a:["rain","fan"]},{i:"kn",n:"骑士奶蛙",d:"剑气很长",a:["beam","dash"]}],ka:["jump","summon","ring","dash"]},
{n:"太阳系",sub:"石头、月亮、行星",king:"v_lava",kn:"熔岩巨兽",kd:"它把地球当眼药水",disc:"solar",nx:"恒星级异兽",mus:["planet","map"],bm:"fire",
 L:[{s:"bennu",n:"贝努",b:0},{i:"msx",n:"火奶鼠",b:1},{s:"ceres",n:"谷神星",b:0},{i:"ckt",n:"潮汐奶鸡",b:1},{s:"moon",n:"月球",b:0},{i:"snx",n:"火奶蛇",b:2},{s:"mercury",n:"水星",b:0},{i:"cty",n:"橙奶猫",b:2},{s:"mars",n:"火星",b:0},{i:"dgx",n:"火奶狗",b:2},{s:"venus",n:"金星",b:0},{s:"earth",n:"地球",b:0},{i:"hrx",n:"火奶马",b:2},{s:"neptune",n:"海王星",b:0},{i:"xcf",n:"火刺蛙",b:2},{s:"saturn",n:"土星",b:0},{s:"jupiter",n:"木星",b:0}],
 E:[{i:"v_brock",n:"岩甲守卫",d:"踩一脚就是一个坑",a:["jump","ring"]},{i:"v_champ",n:"珍珠角斗士",d:"站住不动的时候最危险",a:["dash","beam"]},{i:"xch",n:"冰晶奶蛙",d:"往地上砸冰",a:["rain","ring"]},{i:"v_seakeeper",n:"深海守望者",d:"会把你往嘴边吸",a:["pull","fan"]}],ka:["rain","ring","dash","beam","jump"]},
{n:"银河",sub:"一颗一颗烫嘴的太阳",king:"v_bdragon2",kn:"吞日黑龙",kd:"一口一个太阳",disc:"milky",nx:"星系级异兽",mus:["star","map2"],bm:"frost",
 L:[{s:"barnard",n:"巴纳德星",b:0},{i:"egj",n:"金奶蛋",b:1},{s:"proxima",n:"比邻星",b:0},{i:"msj",n:"金奶鼠",b:1},{s:"sun",n:"太阳",b:0},{i:"ckg",n:"金奶鸡",b:2},{s:"sirius",n:"天狼星",b:0},{i:"ckh",n:"镭射奶鸡",b:2},{s:"vega",n:"织女星",b:0},{i:"hrg",n:"金奶马",b:2},{s:"arct",n:"大角星",b:0},{i:"hrh",n:"镭射奶马",b:2},{s:"rigel",n:"参宿七",b:0},{i:"hrr",n:"彩虹独角奶马",b:2},{s:"betel",n:"参宿四",b:0},{s:"hole",n:"黑洞",b:0}],
 E:[{i:"v_snowk2",n:"雪王",d:"雪球管够",a:["ring","rain"]},{i:"v_kthunder",n:"雷霆奶蛙",d:"先亮，后响",a:["beam","rain"]},{i:"dghw",n:"女巫奶蛙",d:"转着圈扔",a:["spiral","summon"]},{i:"v_bishop",n:"骸骨主教",d:"会把你拽过去",a:["pull","beam","fan"]}],ka:["dash","beam","spiral","rain","pull"]},
{n:"本星系群",sub:"星云当棉花糖吃",king:"v_bfour",kn:"千手星蛙",kd:"一只手捏一个星系",disc:"virgo",nx:"宇宙级异兽",mus:["nebula","map3"],bm:"gear",
 L:[{s:"cateye",n:"猫眼星云",b:0},{i:"egar",n:"极光奶蛋",b:1},{s:"crab",n:"蟹状星云",b:0},{i:"ckar",n:"极光奶鸡",b:2},{s:"helix",n:"螺旋星云",b:0},{i:"ctar",n:"极光奶猫",b:2},{s:"pleiad",n:"昴星团",b:0},{i:"dgar",n:"极光奶狗",b:2},{s:"orion",n:"猎户座大星云",b:0},{i:"hrar",n:"极光奶马",b:2},{s:"eagle",n:"鹰状星云",b:0},{i:"snn",n:"夜光奶蛇",b:2},{s:"rosette",n:"玫瑰星云",b:0},{i:"hrn",n:"夜光奶马",b:2},{s:"taran",n:"蜘蛛星云",b:0},{s:"omega",n:"半人马座 ω",b:0}],
 E:[{i:"v_twin_black",n:"黑双生",d:"它弟弟在后面排队",a:["spiral","dash"]},{i:"v_twin_white",n:"白双生",d:"替它哥哥来的",a:["ring","beam"]},{i:"timefrog",n:"时间旅者",d:"早知道你要来",a:["jump","fan","rain"]},{i:"v_vamps",n:"伯爵奶蛙",d:"也喜欢用嘴",a:["dash","summon","fan"]}],ka:["spiral","jump","summon","beam","ring"]},
{n:"整个宇宙",sub:"最后一桌",king:"bx",kn:"奶蛙大魔王",kd:"以前也是一只小奶蛙",disc:"cosmos",nx:"？？？",mus:["galaxy","cosmos"],bm:"final",
 L:[{s:"lmc",n:"大麦哲伦云",b:0},{i:"egf",n:"星河奶蛋",b:1},{s:"m33",n:"三角座星系",b:0},{i:"ckf",n:"星河奶鸡",b:2},{s:"milky",n:"银河系",b:0},{i:"ctf",n:"星河奶猫",b:2},{s:"andro",n:"仙女座星系",b:0},{i:"snf",n:"星河奶蛇",b:2},{s:"m87bh",n:"M87 的黑洞",b:0},{i:"hrf",n:"星河奶马",b:2},{s:"virgoc",n:"室女座星系团",b:0},{i:"ctu",n:"紫晶奶猫",b:2},{s:"coma",n:"后发座星系团",b:0},{i:"ckn",n:"夜光奶鸡",b:2},{s:"bubble",n:"宇宙空洞",b:0},{s:"sloan",n:"斯隆长城",b:0}],
 E:[{i:"n4",n:"宇宙奶蛙",d:"笑起来能把你吸过去",a:["pull","ring"]},{i:"v_bfallen",n:"堕天奶蛙",d:"从上面掉下来的",a:["jump","rain"]},{i:"v_proto",n:"原初奶蛙",d:"比星星来得早",a:["beam","spiral"]},{i:"rainbow",n:"彩虹奶蛙",d:"好看，也难咬",a:["spiral","dash","fan"]}],ka:["dash","spiral","beam","rain","summon","jump"]}];
/* 地球上的东西：开始是大树，长着长着就成了脚边的草。sz=世界里多大 g=隔多远放一个 */
const PROP=[{pr:"flower1",sz:26,g:150},{pr:"flower2",sz:24,g:190},{pr:"flower3",sz:24,g:230},{pr:"grass",sz:34,g:130},{pr:"bush",sz:80,g:360},{pr:"tree1",sz:190,g:560},{pr:"tree2",sz:180,g:760},{pr:"town",sz:520,g:1700},{pr:"pyramid",sz:640,g:3000},{pr:"mount",sz:1100,g:2700},{pr:"tower",sz:760,g:3900},{pr:"everest",sz:2100,g:5600}];
/* 本事：三选一。[名字, 图标, 最高几级, 说明] */
const AB={mouth:["大嘴","mouth",3,"隔着一点也能吞到"],fang:["尖牙","fang",3,"每一口多咬三分之一"],tongue:["长舌头","tongue",3,"自己伸出去卷小的"],fire:["火尾巴","fire",3,"跑过的地方着火，烧比你大的"],bolt:["落雷","bolt",3,"扑出去的时候劈旁边几只"],ice:["冰皮","ice",3,"挨打的时候冻住周围"],gut:["铁胃","gut",3,"吃一样的东西，长得更多"],pounce:["连扑","dash",2,"能多攒一次扑"],leg:["长腿","leg",3,"跑得更快"],shell:["硬壳","shell",3,"隔一阵长一层壳，挡一下"],grav:["引力","grav",3,"小的自己往你这边滑"],clone:["分身","clone",3,"多一只小的跟着你咬"],venom:["毒牙","venom",3,"咬过的会一直掉战力"],aura:["凶相","aura",3,"小的看见你就腿软"],gulp:["来者不拒","gulp",1,"扑的时候连子弹一起吃"],heal:["消化好","heal",3,"吃得多了会回一颗心"],greed:["停不下来","greed",3,"连着吃，越吃越多"],ring:["土星环","ring",3,"石头绕着你转，砸大的、吞小的"],ghost:["影子步","ghost",2,"扑完还有一会儿打不着你"],roar:["大吼","roar",3,"隔一阵吼一声，大的也得晕"],heart:["多一颗心","heart",3,"多一颗心，顺便加满"]};
/* 局外升级，用星渣 */
const UP={hp:["心","heart",2,[30,90],"开局多一颗心"],bite:["牙口","fang",5,[8,16,30,50,80],"咬得更狠，每级一成"],eat:["胃口","gut",5,[8,16,30,50,80],"长得更快，每级 4%"],spd:["腿脚","leg",5,[8,16,30,50,80],"跑得更快，每级 2%"],cd:["手脚","dash",5,[8,16,30,50,80],"扑得更勤，每级 5%"],an:["安迪","an",3,[20,40,80],"安迪来得更勤"],ab:["老本","star",2,[60,150],"开局先挑一样本事"]};
const SKIN=[["nw","奶蛙","一直都在",()=>1],["xg","礼帽奶蛙","吃掉绿皮蛙王",()=>S.un>=1],["kn","骑士奶蛙","吃掉熔岩巨兽",()=>S.un>=2],["mg","奶蛙魔法师","吃掉吞日黑龙",()=>S.un>=3],["n4","宇宙奶蛙","吃掉千手星蛙",()=>S.un>=4],["rainbow","彩虹奶蛙","吃完整个宇宙",()=>S.un>=5],["hg","金奶蛙","吃过 60 种东西",()=>kinds()>=60],["an","安迪","一共吃过 3000 口",()=>S.ne>=3000]],SKI=[{i:"xg"},{i:"mg"},{i:"hg"}];
const DIF=[["普通","三颗心",1],["凶残","它们更快，同时上来的更多",1.25],["噩梦","只有两颗心，一口都不能错",1.5]];
/* 战力怎么写：9,999万、12.3亿 */
const UN_=["","万","亿","兆","京","垓","秭","穰","沟","涧","正","载","极"];
const fmt=p=>{p=Math.max(1,p);if(p<1e5)return Math.floor(p).toLocaleString("en-US");let k=Math.min(UN_.length-1,Math.floor(Math.log10(p)/4+1e-9)),v=p/10**(k*4);if(v>=9999.5&&k<UN_.length-1){k++;v/=1e4}return (v>=1000?Math.floor(v).toLocaleString("en-US"):v>=100?v.toFixed(0):(v>=10?v.toFixed(1):v.toFixed(2)).replace(/\.?0+$/,""))+UN_[k]};
/* 第几层：0–4 是正经五层，5 往后是蛋外面，没有尽头 */
const layer=n=>{if(n<5){const p0=[P0,1e5,1e8,1e12,1e16][n];return{...LV[n],k:n,p0,p1:TOP[n],lg:Math.log10(TOP[n]/p0)}}const b=LV[n%5],m=LV[(n*3+1)%5],p0=10**(4*n);return{...b,n:"蛋外面 "+(n-4),sub:"没有地图",L:[...b.L.slice(n%3),...m.L.slice(4)].sort((a,b)=>a.b-b.b),E:[...b.E.slice(0,2),...m.E.slice(2)],ka:[...new Set([...b.ka,...m.ka])],k:n,p0,p1:9999*10**(4*n),lg:4}};
if(typeof module!=="undefined")module.exports={LV,AB,UP,PROP,fmt,layer};
