/* ===================== 奶蛙幸存者 · 数据表 =====================
   内部画布宽 360 像素（高度随手机比例 640–800），显示时放大 2 倍。速度单位：像素/秒。 */
const VER="2.2.0";
/* 横屏版：电脑、iPad 横着拿（宽高比 ≥1.2 且短边 ≥600）→ 画布 400 高、宽度跟屏幕比例走（560–760）
   竖屏（手机）：画布宽 360，高度跟着手机屏幕比例变：最矮 640，最高 800，不留黑边 */
const isLand=()=>{const w=innerWidth||360,h=innerHeight||640;return w/h>=1.2&&Math.min(w,h)>=600};
const LAND=isLand();
const W=LAND?Math.round(Math.min(760,Math.max(560,400*(innerWidth/innerHeight)))/2)*2:360,TOP=0;
const H=LAND?400:(()=>{const a=(innerHeight||640)/(innerWidth||360);return Math.round(Math.min(800,Math.max(640,360*a))/2)*2})();
if(LAND)document.documentElement.classList.add("land");
const HUD_H=58;                       // 顶部 HUD 占的高度（屏幕上）
const WW=800,WH=1400;                 // 大地图尺寸，镜头跟着奶蛙走
const WAVES=20;
const waveLen=w=>w<=3?[15,20,26][w-1]:Math.min(60,20+(w-1)*5);

/* 属性 */
const STATS={
 hp:{n:"最大生命",b:15,ic:"heart"},regen:{n:"生命恢复",b:0,ic:"plus"},steal:{n:"吸血",b:0,u:"%",ic:"fang"},dmg:{n:"伤害",b:0,u:"%",ic:"skull"},
 melee:{n:"近战伤害",b:0,ic:"fist"},ranged:{n:"远程伤害",b:0,ic:"target"},aspd:{n:"攻击速度",b:0,u:"%",ic:"clock"},crit:{n:"暴击率",b:3,u:"%",ic:"star"},
 range:{n:"攻击范围",b:0,ic:"scope"},armor:{n:"护甲",b:0,ic:"shield"},dodge:{n:"闪避",b:0,u:"%",ic:"feather"},speed:{n:"移动速度",b:0,u:"%",ic:"boot"},
 luck:{n:"幸运",b:0,ic:"clover"},harvest:{n:"收获",b:0,ic:"pig"},pick:{n:"拾取范围",b:0,u:"%",ic:"magnet"},
};
const STAT_ORDER=["hp","regen","steal","dmg","melee","ranged","aspd","crit","range","armor","dodge","speed","luck","harvest","pick"];

/* 品级：普通 稀有 史诗 传说 */
const TIER=[null,{n:"普通",c:"#D8D2C4",d:"#6E6A62"},{n:"稀有",c:"#4FB2FF",d:"#1E4F86"},{n:"史诗",c:"#B57BFF",d:"#4D2A86"},{n:"传说",c:"#FF8A3D",d:"#8A3A12"}];

/* 武器类别：同类武器越多，加成越高（2 / 4 / 6 把） */
const CLASSES={
 gun:{n:"枪械",c:"#6FD3FF",b:[{},{ranged:2},{ranged:4,crit:5},{ranged:7,crit:10}]},
 blade:{n:"刀刃",c:"#FF7A7A",b:[{},{steal:2},{steal:3,aspd:10},{steal:5,aspd:20}]},
 blunt:{n:"钝器",c:"#F2C14E",b:[{},{armor:1},{armor:3,hp:10},{armor:5,hp:20}]},
 throw:{n:"投掷",c:"#7BE0A0",b:[{},{range:20},{range:35,luck:10},{range:50,luck:20}]},
};

/* 武器
   kind: shot 子弹 / spread 散弹 / lob 抛物线爆炸 / laser 光束 / thrust 突刺 / swing 横扫
   dmg[t] 各品级基础伤害；sc 近战/远程伤害的加成系数；cd 冷却秒；rng 射程 */
const WEAPONS={
 pistol:{n:"奶滴手枪",cls:"gun",kind:"shot",m:"ranged",dmg:[0,8,12,18,28],sc:1,cd:[0,.9,.8,.7,.58],rng:150,spd:280,price:12,d:"稳稳地射奶滴。"},
 shotgun:{n:"霰弹奶枪",cls:"gun",kind:"spread",m:"ranged",dmg:[0,4,6,9,14],sc:.6,cd:[0,1.25,1.15,1.05,.9],rng:110,spd:260,n2:[0,3,4,4,5],price:16,d:"一次喷好几颗，贴脸很痛。"},
 laser:{n:"激光笔",cls:"gun",kind:"laser",m:"ranged",dmg:[0,18,28,42,64],sc:1.4,cd:[0,2.2,2,1.8,1.5],rng:210,price:22,d:"一条线上的怪全打穿。"},
 knife:{n:"小刀",cls:"blade",kind:"thrust",m:"melee",dmg:[0,6,9,13,20],sc:1,cd:[0,.5,.45,.4,.34],rng:44,price:14,d:"戳得飞快。"},
 sword:{n:"竹剑",cls:"blade",kind:"swing",m:"melee",dmg:[0,10,15,22,34],sc:1,cd:[0,.95,.88,.8,.7],rng:48,kb:10,price:16,d:"一挥一大片。"},
 claw:{n:"钩爪",cls:"blade",kind:"thrust",m:"melee",dmg:[0,11,16,24,36],sc:1,cd:[0,1.25,1.15,1.05,.9],rng:84,pull:1,price:18,d:"把怪钩过来，钩死的多掉奶。"},
 hammer:{n:"奶瓶锤",cls:"blunt",kind:"swing",m:"melee",dmg:[0,16,24,36,54],sc:1.5,cd:[0,1.45,1.35,1.25,1.1],rng:46,kb:28,price:15,d:"一锤下去，怪全飞走。"},
 tongue:{n:"蛙舌",cls:"blunt",kind:"thrust",m:"melee",dmg:[0,9,14,21,32],sc:1,cd:[0,1,.92,.84,.72],rng:76,price:12,d:"舌头伸得老长，啪！"},
 dart:{n:"飞刀",cls:"throw",kind:"shot",m:"ranged",dmg:[0,7,10,15,23],sc:.8,cd:[0,1,.9,.8,.7],rng:150,spd:320,pr:[0,1,1,2,3],price:16,d:"穿透，一刀扎一串。"},
 sling:{n:"弹弓",cls:"throw",kind:"shot",m:"ranged",dmg:[0,7,10,15,23],sc:.8,cd:[0,1.1,1,.9,.78],rng:145,spd:250,bnc:[0,1,2,3,4],price:16,d:"石子会弹向下一只怪。"},
 bomb:{n:"奶糖炸弹",cls:"throw",kind:"lob",m:"ranged",dmg:[0,14,21,32,48],sc:1.2,cd:[0,1.8,1.65,1.5,1.3],rng:150,aoe:26,price:20,d:"扔出去，落地炸一片。"},
};
const START_WEAPONS=["pistol","tongue","hammer","sling"];

/* 道具：r 品级，s 属性，ic 图标 */
const ITEMS={
 bottle:{n:"奶瓶",r:1,ic:"bottle",s:{hp:5}},
 cookie:{n:"爱心饼干",r:1,ic:"cookie",s:{hp:9,speed:-3}},
 bandage:{n:"创可贴",r:1,ic:"plus",s:{regen:2}},
 straw:{n:"吸管",r:1,ic:"fang",s:{steal:2}},
 whet:{n:"磨刀石",r:1,ic:"whet",s:{melee:2}},
 sight:{n:"准星",r:1,ic:"target",s:{ranged:2,range:10}},
 spring:{n:"发条",r:1,ic:"gear",s:{aspd:7}},
 clover:{n:"四叶草",r:1,ic:"clover",s:{luck:10}},
 glass:{n:"放大镜",r:1,ic:"glass",s:{crit:5}},
 lid:{n:"锅盖",r:1,ic:"shield",s:{armor:2}},
 feather:{n:"羽毛",r:1,ic:"feather",s:{dodge:5}},
 shoes:{n:"跑鞋",r:1,ic:"boot",s:{speed:8}},
 magnet:{n:"磁铁",r:1,ic:"magnet",s:{pick:40}},
 piggy:{n:"存钱罐",r:1,ic:"pig",s:{harvest:6}},
 chili:{n:"辣椒",r:2,ic:"chili",s:{dmg:10,hp:-3}},
 alarm:{n:"闹钟",r:2,ic:"clock",s:{aspd:15,speed:-3}},
 amulet:{n:"护身符",r:2,ic:"amulet",s:{armor:3,dodge:3}},
 scope:{n:"望远镜",r:2,ic:"scope",s:{range:40,ranged:1}},
 candy:{n:"牛奶糖",r:2,ic:"candy",s:{regen:4,hp:4}},
 boxing:{n:"拳套",r:2,ic:"fist",s:{melee:4,armor:1}},
 crown:{n:"王冠",r:3,ic:"crown",s:{dmg:12,luck:10}},
 rocket:{n:"火箭",r:3,ic:"rocket",s:{speed:15,aspd:8,armor:-2}},
 halo:{n:"光环",r:3,ic:"halo",s:{regen:4,steal:4}},
 skull:{n:"骷髅",r:4,ic:"skull",s:{dmg:25,hp:-8}},
 apple:{n:"金苹果",r:4,ic:"apple",s:{hp:20,regen:5}},
 star:{n:"幸运星",r:4,ic:"star",s:{crit:12,luck:20}},
};
const ITEM_PRICE=[0,16,32,58,95];

/* 升级卡：v[品级] */
const LV_OPTS=[
 {k:"hp",v:[0,3,6,9,12]},{k:"regen",v:[0,2,3,4,5]},{k:"steal",v:[0,1,2,3,4]},{k:"dmg",v:[0,5,8,12,16]},
 {k:"melee",v:[0,2,3,4,5]},{k:"ranged",v:[0,1,2,3,4]},{k:"aspd",v:[0,5,10,15,20]},{k:"crit",v:[0,3,5,7,9]},
 {k:"range",v:[0,15,30,45,60]},{k:"armor",v:[0,1,2,3,4]},{k:"dodge",v:[0,3,6,9,12]},{k:"speed",v:[0,3,6,9,12]},
 {k:"luck",v:[0,5,10,15,20]},{k:"harvest",v:[0,5,8,10,12]},{k:"pick",v:[0,20,30,40,50]},
];

/* 怪物
   ai: chase 直冲 / zig 走 S 形 / shoot 保持距离吐蛋 / charge 蓄力冲刺 / plague 留毒圈 / summon 召唤小怪
   col 被打爆时溅出的颜色 */
const ENEMIES={
 dog:{n:"奶狗",spr:"e_dog",ai:"chase",hp:4,hpw:3.25,dmg:1,dmgw:0.81,spd:50,r:10,drop:1,col:"#F2C14E"},
 mouse:{n:"奶鼠",spr:"e_mouse",ai:"chase",hp:2,hpw:1.62,dmg:1,dmgw:0.56,spd:84,r:7,drop:1,col:"#F2D27A"},
 snake:{n:"蓝奶蛇",spr:"e_snake",ai:"zig",hp:5,hpw:2.93,dmg:1,dmgw:0.81,spd:69,r:8,drop:1,col:"#4FB2FF"},
 chick:{n:"奶鸡",spr:"e_chick",ai:"shoot",hp:6,hpw:3.74,dmg:1,dmgw:0.81,spd:43,r:10,drop:2,bdmg:1,bdmgw:.42,col:"#F2C14E"},
 cat:{n:"胖奶猫",spr:"e_cat",ai:"chase",hp:22,hpw:11.86,dmg:2,dmgw:1.23,spd:32,r:13,drop:3,col:"#F3E6A0"},
 purple:{n:"紫奶蛙",spr:"e_purple",ai:"charge",hp:10,hpw:5.85,dmg:2,dmgw:1.09,spd:43,r:11,drop:2,col:"#B57BFF"},
 plague:{n:"毒奶蛙",spr:"e_plague",ai:"plague",hp:60,hpw:20.8,dmg:2,dmgw:1.37,spd:37,r:14,drop:6,elite:1,col:"#7BE0A0"},
 imp:{n:"小恶魔",spr:"e_imp",ai:"summon",hp:50,hpw:17.88,dmg:2,dmgw:1.37,spd:32,r:13,drop:6,elite:1,col:"#B57BFF"},
 b_flame:{n:"烈焰蛙王",spr:"b_gate",ai:"boss1",hp:2400,hpw:0.0,dmg:4,dmgw:0.0,spd:30,r:24,drop:40,boss:1,col:"#FF6A3D"},
 b_king:{n:"奶蛙魔王",spr:"b_boss",ai:"boss2",hp:9000,hpw:0.0,dmg:6,dmgw:0.0,spd:37,r:24,drop:80,boss:1,col:"#B0303A"},
};
/* 每波刷哪些怪：[怪, 权重, 从第几波开始] */
const SPAWN=[["dog",10,1],["mouse",6,2],["snake",6,3],["chick",4,4],["purple",4,5],["cat",3,6],["plague",1,7],["imp",1,10]];

/* 每 5 波换一次天色：g 草地四色，d 泥地三色，sky 整体滤色，amb 飘的东西 */
const BIOMES=[
 {n:"清晨草地",g:["#4E8A4A","#5A9852","#447C42","#6EA862"],d:["#8A6A44","#A07E52","#6E5236"],sky:null,amb:"petal",edge:"#2C4A2C"},
 {n:"黄昏草地",g:["#73893C","#81984A","#647A34","#95AC58"],d:["#9A6A3C","#B07E4A","#7A522E"],sky:"rgba(255,120,40,.12)",amb:"petal",edge:"#3E3A22"},
 {n:"夜晚草地",g:["#2E5A52","#36685C","#284E48","#467C68"],d:["#4E4A5E","#5E5A70","#3E3A4C"],sky:"rgba(16,24,80,.26)",amb:"fly",edge:"#14242A"},
 {n:"魔王领地",g:["#4A3A5C","#564468","#3E3050","#6A5684"],d:["#5E2E3C","#723848","#4A2430"],sky:"rgba(110,10,50,.18)",amb:"ember",edge:"#1E1426"},
];
const biomeIdx=w=>Math.floor((w-1)/5)%4+(typeof G!=="undefined"&&G&&G.map==="ocean"?4:0),biomeOf=w=>BIOMES[biomeIdx(w)];

/* 安迪在小店里的台词 */
const ANDI_LINES=["欢迎光临！今天的货都是新到的～","刷到好东西，记得锁住哦","两把一样的武器能合成更厉害的！","奶滴不够？下一波多捡点！","同一类武器越多，加成越高","嘎嘎嘎嘎嘎！","再撑几波，就能见到魔王了","小心紫奶蛙，它会冲过来！"];

/* ===================== 0.3：角色 / 危险等级 / 新怪 / 武器进化 / 解锁 ===================== */
const CHARS={
 xs:{n:"奶蛙",spr:"p_nw",s:{},d:"奶茶泉边最普通的一只奶蛙。什么武器都能用，适合第一次玩。",lock:null},
 hr:{n:"奶马",spr:"p_hr",s:{speed:25,dodge:5,hp:-5},d:"跑得飞快，但血少。",lock:{t:"wave",v:8,d:"到达第 8 波解锁"}},
 hp:{n:"肌肉奶蛙",spr:"p_hp",s:{hp:12,armor:3,melee:3,ranged:-3,speed:-10},d:"皮厚，近战更痛，远程打不准。",lock:{t:"wave",v:15,d:"到达第 15 波解锁"}},
};
/* 危险等级：通关当前等级解锁下一级 */
const DANGER=[
 {n:"0 · 普通",d:"标准难度"},
 {n:"1 · 有点危险",d:"怪的血量和伤害 +15%"},
 {n:"2 · 危险",d:"怪 +30%，刷得更多"},
 {n:"3 · 很危险",d:"怪 +45%，精英翻倍"},
 {n:"4 · 超危险",d:"怪 +60%，首领更硬"},
 {n:"5 · 地狱",d:"怪 +80%，什么都多"},
];
const dangerHp=d=>[1,1.15,1.3,1.45,1.6,1.8][d],dangerSpawn=d=>1+d*.1;

/* 新怪（第 11 波以后） */
Object.assign(ENEMIES,{
 bomb:{n:"鼓鼓奶团",spr:"e_bomb",ai:"bomb",hp:8,hpw:4,dmg:6,dmgw:1.1,spd:70,r:10,drop:1,col:"#4FA0E8"},
 split:{n:"分身粉蛙",spr:"e_split",ai:"chase",hp:26,hpw:8,dmg:2,dmgw:1,spd:38,r:12,drop:2,split:1,col:"#FF8FB1"},
 splits:{n:"小粉蛙",spr:"e_splits",ai:"chase",hp:8,hpw:2.6,dmg:1,dmgw:.7,spd:72,r:8,drop:1,col:"#FF8FB1"},
 decoy:{n:"冰之分身",spr:"b_cat",ai:"decoy",hp:30,hpw:0,dmg:3,dmgw:0,spd:40,r:20,drop:0,col:"#9FE8FF"},
 laser:{n:"激光蛙",spr:"e_laser",ai:"laser",hp:18,hpw:6,dmg:3,dmgw:1,spd:34,r:11,drop:3,col:"#6FD3FF"},
});
SPAWN.push(["bomb",4,11],["split",4,11],["laser",2,13]);

/* 武器进化：红色（满级）武器 + 指定装备 → 进化（在小店里点武器进化） */
TIER[5]={n:"进化",c:"#FFD23E",d:"#8A6A12"};
/* 1.6.1 神话（红色）：两把一样的传说（橙色）武器合成 → 神话。伤害 ×1.6、冷却 ×0.88；每把神话武器让奶滴吸附范围 +40% */
TIER[6]={n:"神话",c:"#FF3B3B",d:"#8A1212"};const MYTH_PICK=40;
const nextT=t=>t===4?6:t+1;   // 传说的下一级是神话（5 是进化武器专用）
const canMergeT=w=>w.t<=4&&!WEAPONS[w.id].evo;
const EVOS=[
 {from:"pistol",item:"crown",to:"gatling"},{from:"tongue",item:"candy",to:"rtongue"},{from:"hammer",item:"lid",to:"quake"},
 {from:"sling",item:"magnet",to:"msling"},{from:"knife",item:"straw",to:"vknife"},{from:"dart",item:"scope",to:"sdart"},
 {from:"shotgun",item:"chili",to:"flamer"},{from:"laser",item:"glass",to:"flaser"},{from:"sword",item:"feather",to:"wsword"},
 {from:"claw",item:"piggy",to:"gclaw"},{from:"bomb",item:"rocket",to:"cbomb"},
];
const E5=(v)=>[0,0,0,0,0,v];
Object.assign(WEAPONS,{
 gatling:{n:"奶油加特林",cls:"gun",kind:"shot",m:"ranged",dmg:E5(16),sc:.7,cd:E5(.16),rng:170,spd:340,price:0,evo:"pistol",d:"突突突突突！"},
 rtongue:{n:"彩虹长舌",cls:"blunt",kind:"thrust",m:"melee",dmg:E5(48),sc:1.2,cd:E5(.6),rng:120,price:0,evo:"tongue",d:"舌头伸到半个屏幕外。"},
 quake:{n:"地震奶瓶锤",cls:"blunt",kind:"swing",m:"melee",dmg:E5(70),sc:1.6,cd:E5(1),rng:52,kb:34,quake:70,price:0,evo:"hammer",d:"每一锤都震出一圈冲击波。"},
 msling:{n:"磁力弹弓",cls:"throw",kind:"shot",m:"ranged",dmg:E5(30),sc:.9,cd:E5(.6),rng:160,spd:280,bnc:E5(8),price:0,evo:"sling",d:"石子能弹 8 次。"},
 vknife:{n:"吸血小刀",cls:"blade",kind:"thrust",m:"melee",dmg:E5(26),sc:1,cd:E5(.28),rng:50,vamp:12,price:0,evo:"knife",d:"每刀有 12% 回 1 血。"},
 sdart:{n:"狙击飞刀",cls:"throw",kind:"shot",m:"ranged",dmg:E5(40),sc:1,cd:E5(.75),rng:280,spd:520,pr:E5(99),price:0,evo:"dart",d:"一路扎穿到底。"},
 flamer:{n:"火焰奶枪",cls:"gun",kind:"spread",m:"ranged",dmg:E5(12),sc:.6,cd:E5(.5),rng:100,spd:240,n2:E5(8),price:0,evo:"shotgun",d:"一喷一大片。"},
 flaser:{n:"聚焦激光",cls:"gun",kind:"laser",m:"ranged",dmg:E5(110),sc:1.6,cd:E5(1.1),rng:260,wide:1,price:0,evo:"laser",d:"更粗、更远、更痛。"},
 wsword:{n:"风之竹剑",cls:"blade",kind:"swing",m:"melee",dmg:E5(44),sc:1.1,cd:E5(.55),rng:54,kb:12,wave:1,price:0,evo:"sword",d:"每次挥剑放出一道剑气。"},
 gclaw:{n:"黄金钩爪",cls:"blade",kind:"thrust",m:"melee",dmg:E5(46),sc:1,cd:E5(.8),rng:100,pull:3,price:0,evo:"claw",d:"钩死的怪多掉 3 滴奶。"},
 cbomb:{n:"集束奶糖",cls:"throw",kind:"lob",m:"ranged",dmg:E5(60),sc:1.3,cd:E5(1.2),rng:170,aoe:32,cluster:1,price:0,evo:"bomb",d:"炸开后再炸出三颗小的。"},
});

/* 解锁：一开始能用的武器和装备；其余用奶蛙币在收藏馆买 */
const START_UNLOCK_W=["pistol","tongue","hammer","sling","knife","dart"];
const UNLOCK_W={shotgun:60,sword:60,claw:90,bomb:120,laser:160};
const UNLOCK_I={chili:40,alarm:40,amulet:50,scope:50,candy:50,boxing:40,crown:90,rocket:90,halo:100,skull:140,apple:140,star:160};
START_WEAPONS.length=0;START_WEAPONS.push("pistol","tongue","hammer","sling","knife","dart","shotgun","sword","claw","bomb","laser");

/* 新手引导 */
const TUT=[
 {k:"move",t:"按住屏幕任意位置拖动，奶蛙就会跟着走"},
 {k:"auto",t:"武器会自动瞄准、自动开火，你只管走位"},
 {k:"warn",t:"地上的红叉是怪要钻出来的地方，别站在上面"},
 {k:"drop",t:"打死怪会掉奶滴：既是经验，也是小店里的钱"},
 {k:"laugh",t:"奶蛙笑攒满了！点右下角，全场的怪都会笑晕"},
 {k:"wave",t:"撑到倒计时结束，这一波就过了"},
];

/* ===================== 0.4：特效装备（流派） ===================== */
const TAGS={proj:"弹幕",boom:"爆炸",aoe:"爆炸",freeze:"元素",chain:"元素",fire:"元素",thorns:"反伤",shield:"反伤",rage:"反伤",drone:"召唤",gold:"发财",interest:"发财",laugh:"奶蛙笑"};
const TAG_COL={弹幕:"#6FD3FF",爆炸:"#FF8A3D",元素:"#B57BFF",反伤:"#7BE0A0",召唤:"#F2C14E",发财:"#FFD23E",奶蛙笑:"#FF8FB1"};
Object.assign(ITEMS,{
 twin:{n:"双生镜",r:3,ic:"mirror",s:{dmg:-8},fx:{proj:1},d:"枪和投掷武器每次多射一发"},
 prism:{n:"三棱镜",r:4,ic:"prism",s:{},fx:{proj:2},d:"枪和投掷武器每次多射两发"},
 mbomb:{n:"奶瓶炸弹",r:2,ic:"bomb2",s:{},fx:{boom:12},d:"打死的怪 12% 会爆炸，炸到旁边的怪"},
 tnt:{n:"炸药包",r:2,ic:"tnt",s:{dmg:4},fx:{aoe:40},d:"所有爆炸范围 +40%"},
 icecandy:{n:"冰冻奶糖",r:2,ic:"ice",s:{},fx:{freeze:8},d:"打中时 8% 把怪冻住 1.2 秒"},
 battery:{n:"闪电电池",r:3,ic:"bolt",s:{},fx:{chain:15},d:"打中时 15% 放出闪电，连到旁边 3 只怪"},
 fshoe:{n:"火焰鞋",r:2,ic:"fshoe",s:{speed:4},fx:{fire:1},d:"跑过的地方着火，烧踩上去的怪"},
 thorn:{n:"荆棘甲",r:2,ic:"thorn",s:{armor:2},fx:{thorns:8},d:"被打时，扎伤身边的怪"},
 bubble:{n:"泡泡护盾",r:3,ic:"bubble",s:{},fx:{shield:1},d:"每 8 秒挡下一次伤害"},
 band:{n:"狂战士头巾",r:3,ic:"band",s:{},fx:{rage:1},d:"血越少伤害越高，最多 +60%"},
 buddy:{n:"小跟班奶蛙",r:2,ic:"buddy",s:{},fx:{drone:1},d:"一只小奶蛙跟着你，帮你开枪（可以叠）"},
 tooth:{n:"金牙",r:1,ic:"tooth",s:{},fx:{gold:8},d:"打死怪 8% 多掉 1 滴奶"},
 book:{n:"利息存折",r:2,ic:"book",s:{},fx:{interest:1},d:"每波结束，手上的奶滴多 10%（最多 +30）"},
 sign:{n:"安迪的签名",r:2,ic:"pen",s:{luck:5},fx:{laugh:1},d:"奶蛙笑攒得快一倍"},
});
Object.assign(UNLOCK_I,{prism:180,battery:110,bubble:110,band:110,buddy:80,fshoe:70});

/* ===================== 0.5：模式 / 每日挑战 / 波次事件 / 隐藏组合 / 成就和帽子 ===================== */
const MODES={normal:{n:"普通",d:"打完 20 波就通关"},endless:{n:"无尽",d:"20 波以后接着打，看你能撑多久",lock:"先通关一次"},daily:{n:"每日挑战",d:"今天所有人同一张地图、同一个开局"}};
/* 每日挑战的「今日规则」 */
const DAILY_MODS=[
 {k:"boss",n:"首领之日",d:"每一波都有小首领"},
 {k:"fast",n:"狂暴怪物",d:"怪跑得快 25%，奶滴多 30%"},
 {k:"glass",n:"玻璃大炮",d:"伤害 +50%，最大生命 -40%"},
 {k:"rich",n:"奶滴富翁",d:"开局 80 奶滴，东西贵 30%"},
 {k:"bullet",n:"弹幕地狱",d:"远程怪翻倍，它们的子弹更快"},
 {k:"crit",n:"暴击之日",d:"暴击率 +25%"},
 {k:"egg",n:"奶蛋丰收",d:"奶蛙蛋多三倍"},
];
/* 波次事件：第 4 波起，非首领波，大约每 3 波一次 */
const EVENTS=[
 {k:"rain",n:"奶滴雨",d:"天上在下奶滴！"},
 {k:"elite",n:"精英入侵",d:"这一波精英特别多，掉得也多"},
 {k:"party",n:"怪物狂欢",d:"怪多一倍，奶滴也多一倍"},
 {k:"gamble",n:"安迪的赌局",d:"押点奶滴？"},
 {k:"golden",n:"金色奶蛙蛋",d:"地图上出现一颗金蛋，打破爆一地奶滴"},
 {k:"night",n:"夜袭",d:"天黑了，怪多 30%，经验也多 30%"},
];
/* 隐藏组合：两件装备凑在一起触发 */
const COMBOS=[
 {k:"shatter",a:"icecandy",b:"battery",n:"碎冰",d:"闪电打中冻住的怪，伤害 ×3 并把它震碎"},
 {k:"chainboom",a:"mbomb",b:"tnt",n:"连环爆",d:"爆炸炸死的怪必定再爆一次"},
 {k:"fury",a:"fshoe",b:"band",n:"怒火",d:"火焰鞋的火更大，血少于一半时伤害翻倍"},
 {k:"hedgehog",a:"thorn",b:"bubble",n:"刺猬",d:"护盾挡住伤害时，放出双倍荆棘并把怪弹开"},
 {k:"squad",a:"buddy",b:"twin",n:"跟班小队",d:"小跟班每次开两枪"},
 {k:"vault",a:"tooth",b:"book",n:"金库",d:"利息上限翻倍，金牙概率翻倍"},
 {k:"blessing",a:"sign",b:"halo",n:"安迪的祝福",d:"每次奶蛙笑回 30% 生命"},
];
/* 成就和帽子 */
const HATS={
 none:{n:"不戴"},xmas:{n:"圣诞帽",m:["....w...","...rrw..","..rrrr..",".rrrrrr.","wwwwwwww"]},
 crown:{n:"皇冠",m:["y..y..y.","yy.yy.yy","yyyyyyyy","yrryybyy"]},
 shades:{n:"墨镜",eye:1,m:["kkkk.kkkk","kbbk.kbbk",".kk...kk."]},
 cowboy:{n:"牛仔帽",m:["..nnnn..","..nddn..","nnnnnnnn"]},
 pirate:{n:"海盗帽",m:["..kkkk..",".kkwkkk.","kkkkkkkk"]},
 halo:{n:"光环",float:1,m:[".yyyyyy.","y......y",".yyyyyy."]},
 chef:{n:"厨师帽",m:[".wwwww..","wwwwwww.","wwwwwww.",".wwwww..",".sssss.."]},
 horns:{n:"魔王角",m:["r......r","rr....rr",".rr..rr."]},
 phones:{n:"耳机",ear:1,m:["..kkkkk..",".k.....k.","kk.....kk","rr.....rr"]},
 bow:{n:"蝴蝶结",m:["pp..pp","pppppp","pp..pp"]},
 wizard:{n:"巫师帽",m:["...v...","..vvy..",".vvvvv.","vvvvvvv"]},
 tophat:{n:"礼帽",m:[".kkkk.",".kkkk.",".krrk.","kkkkkk"]},
 clown:{n:"小丑帽",m:["r..b","rr.bb","rrybb","yyyyy"]},
 straw:{n:"草帽",m:["..yyyy..",".yynnyy.","yyyyyyyy"]},
 golden:{n:"金色头巾",m:["yyyyyyy","yoyoyoy","yyyyyyy"]},
};
const ACH=[
 {k:"win",n:"第一次通关",d:"打完 20 波",hat:"crown"},
 {k:"nohit",n:"毫发无伤",d:"第 5 波以后，一整波没受伤",hat:"shades"},
 {k:"guns",n:"枪林弹雨",d:"一局同时带 6 把枪械",hat:"cowboy"},
 {k:"k1000",n:"千人斩",d:"一局打倒 1000 只怪",hat:"pirate"},
 {k:"evo",n:"进化！",d:"第一次进化武器",hat:"halo"},
 {k:"boss5",n:"首领猎人",d:"累计打倒 5 种不同的首领",hat:"chef"},
 {k:"d3",n:"魔王克星",d:"通关危险等级 3",hat:"horns"},
 {k:"e30",n:"无尽之旅",d:"无尽模式到第 30 波",hat:"phones"},
 {k:"daily",n:"每日打卡",d:"完成一次每日挑战（撑过第 10 波）",hat:"bow"},
 {k:"combo",n:"组合大师",d:"发现一个隐藏组合",hat:"wizard"},
 {k:"rich",n:"小富翁",d:"一局里手上同时有 500 奶滴",hat:"tophat"},
 {k:"laugh",n:"笑到最后",d:"一局用 8 次奶蛙笑",hat:"clown"},
 {k:"bush",n:"草丛伏击",d:"在草丛里躲满 30 秒",hat:"straw"},
 {k:"gold",n:"抓住土豪",d:"打倒土豪金奶蛙",hat:"golden"},
];

/* ===================== 1.1：新角色 / 新武器 / 地图专属怪 / 天气 / 天赋 / 每周挑战 ===================== */
Object.assign(CHARS,{
 kn:{n:"骑士奶蛙",spr:"p_kn",s:{steal:5,armor:2,melee:3},d:"只能用近战武器，吸血翻倍。",rule:"melee",lock:{t:"ach",v:"win",d:"通关一次解锁"}},
 m6:{n:"老收藏家",spr:"p_m6",s:{luck:15},d:"不能买武器，装备便宜 25%，开局送两件装备。",rule:"noweapon",lock:{t:"coin",v:200,d:"收藏馆 200 奶蛙币解锁"}},
 tf:{n:"时间奶蛙",spr:"p_tf",s:{aspd:15},d:"每波开始，所有武器随机换成同品级的别的武器。",rule:"shuffle",lock:{t:"wave",v:12,d:"到达第 12 波解锁"}},
 hg:{n:"土豪奶蛙",spr:"p_hg",s:{harvest:10},d:"奶滴就是护盾：被打先扣奶滴；手上奶滴越多伤害越高。",rule:"money",lock:{t:"ach",v:"rich",d:"成就「小富翁」解锁"}},
 fj:{n:"沉思奶蛙",spr:"p_fj",s:{dmg:-15},d:"武器格有 8 个，但每把伤害 -15%。",rule:"eight",lock:{t:"ach",v:"combo",d:"发现一个隐藏组合解锁"}},
});
CLASSES.magic={n:"魔法",c:"#B57BFF",b:[{},{dmg:5},{dmg:10,range:20},{dmg:18,range:40}]};
Object.assign(WEAPONS,{
 orbit:{n:"奶瓶环",cls:"blunt",kind:"orbit",m:"melee",dmg:[0,7,10,15,22],sc:.8,cd:[0,.45,.42,.38,.34],rng:42,n2:[0,2,3,3,4],price:18,d:"几个奶瓶绕着你转，碰到就砸，金蛋也能砸。"},
 mine:{n:"奶糖地雷",cls:"throw",kind:"mine",m:"ranged",dmg:[0,16,24,36,54],sc:1.2,cd:[0,1.6,1.45,1.3,1.1],rng:30,aoe:30,price:18,d:"在脚下埋雷，怪踩上去就炸。"},
 boomer:{n:"回旋镖",cls:"throw",kind:"boomer",m:"ranged",dmg:[0,9,13,20,30],sc:.9,cd:[0,1.3,1.2,1.1,.95],rng:140,spd:230,price:17,d:"飞出去再飞回来，来回都能打到。"},
 aura:{n:"奶香光环",cls:"magic",kind:"aura",m:"ranged",dmg:[0,4,6,9,14],sc:.5,cd:[0,.5,.5,.45,.4],rng:46,price:20,d:"身边一圈持续掉血，靠近你的怪都会疼。"},
 pet:{n:"小奶蛙召唤书",cls:"magic",kind:"pet",m:"ranged",dmg:[0,8,12,18,27],sc:.8,cd:[0,.7,.65,.6,.5],rng:0,n2:[0,1,2,2,3],price:20,d:"召唤小奶蛙，它们会自己去咬怪。"},
});
START_WEAPONS.push("orbit","mine","boomer","aura","pet");
Object.assign(UNLOCK_W,{orbit:80,mine:80,boomer:90,aura:110,pet:120});
/* 地图专属怪 */
Object.assign(ENEMIES,{
 pud:{n:"跳跳布丁",spr:"e_pud",ai:"hop",hp:6,hpw:2.6,dmg:1,dmgw:.6,spd:70,r:9,drop:1,col:"#E8862E",biome:0},
 leaf:{n:"落叶精",spr:"e_leaf",ai:"flutter",hp:4,hpw:1.8,dmg:1,dmgw:.55,spd:80,r:8,drop:1,col:"#E0843A",biome:1},
 fly:{n:"萤火虫群",spr:"e_fly",ai:"swarm",hp:2,hpw:1,dmg:1,dmgw:.4,spd:90,r:6,drop:1,col:"#C8FF6A",biome:2,glow:1},
 lava:{n:"熔岩史莱姆",spr:"e_lava",ai:"chase",hp:22,hpw:7,dmg:2,dmgw:.9,spd:36,r:12,drop:2,col:"#FF6A2E",biome:3,trail:"fire",split:"lavas"},
 lavas:{n:"小熔岩",spr:"e_lavas",ai:"chase",hp:7,hpw:2.4,dmg:1,dmgw:.6,spd:64,r:8,drop:1,col:"#FF6A2E"},
});
const BIOME_MOB=[["pud",7],["leaf",7],["fly",8],["lava",5]];
/* 天气 */
const WEATHER=[{k:"rain",n:"下雨",d:"地面湿滑"},{k:"snow",n:"下雪",d:"走起来有点滑，怪也慢一点"},{k:"storm",n:"雷雨",d:"不时打雷照亮全场，雷会劈中怪"}];
/* 天赋树：奶蛙币永久加点 */
const TALENTS=[
 {k:"hp",n:"结实",d:"开局最大生命 +3",max:5,cost:[30,50,80,120,170],s:{hp:3}},
 {k:"dmg",n:"有力",d:"伤害 +3%",max:5,cost:[40,70,110,160,220],s:{dmg:3}},
 {k:"aspd",n:"手快",d:"攻击速度 +3%",max:5,cost:[40,70,110,160,220],s:{aspd:3}},
 {k:"speed",n:"腿长",d:"移动速度 +3%",max:3,cost:[40,80,130],s:{speed:3}},
 {k:"luck",n:"好运",d:"幸运 +5",max:4,cost:[30,60,100,150],s:{luck:5}},
 {k:"harvest",n:"勤劳",d:"收获 +3",max:4,cost:[30,60,100,150],s:{harvest:3}},
 {k:"money",n:"零花钱",d:"开局多 10 奶滴",max:3,cost:[40,80,130]},
 {k:"reroll",n:"砍价",d:"商店刷新便宜 1",max:3,cost:[60,110,170]},
 {k:"slot",n:"大货架",d:"商店多一个货架",max:1,cost:[300]},
 {k:"revive",n:"第二条命",d:"每局一次：倒下时原地复活（30% 生命）",max:1,cost:[400]},
];
HATS.weekly={n:"周冠帽",m:[".y.y.y.","yyyyyyy","yrybyry","yyyyyyy"]};
ACH.push({k:"weekly",n:"每周勇者",d:"在每周挑战里撑过第 15 波",hat:"weekly"});
MODES.weekly={n:"每周挑战",d:"这一周所有人同一套双重规则"};
const ANDI_SAY={lv:["变强了！","嘎嘎！再来！","不错不错～","这个好！"],chest:["宝箱！快打开！","哇，好东西！","发财了嘎！"],shop:["欢迎光临～","今天有好货哦","随便看看～"],boss:["首领来了！小心！","打它！嘎！","这个好凶……"],bosskill:["赢啦！！","太强了吧！","嘎嘎嘎嘎！"],streak:["好多啊！","停不下来！","连杀！嘎！"]};

/* ===================== 1.2：新进化 / 全场哄笑 / 更多天赋 / 角色结局 ===================== */
EVOS.push({from:"orbit",item:"halo",to:"sorbit"},{from:"mine",item:"tnt",to:"smine"},{from:"boomer",item:"spring",to:"sboomer"},
 {from:"aura",item:"amulet",to:"saura"},{from:"pet",item:"buddy",to:"spet"});
Object.assign(WEAPONS,{
 sorbit:{n:"天使奶瓶环",cls:"blunt",kind:"orbit",m:"melee",dmg:E5(30),sc:1,cd:E5(.28),rng:52,n2:E5(6),price:0,evo:"orbit",d:"六个金奶瓶绕着你转，转得又大又快。"},
 smine:{n:"连环奶糖雷",cls:"throw",kind:"mine",m:"ranged",dmg:E5(70),sc:1.4,cd:E5(.8),rng:30,aoe:40,chain:3,price:0,evo:"mine",d:"每颗雷炸完还会再炸出三颗小的。"},
 sboomer:{n:"三连回旋镖",cls:"throw",kind:"boomer",m:"ranged",dmg:E5(38),sc:1,cd:E5(.85),rng:170,spd:260,multi:3,price:0,evo:"boomer",d:"一次扔出三把，扇形来回扫。"},
 saura:{n:"奶香领域",cls:"magic",kind:"aura",m:"ranged",dmg:E5(20),sc:.7,cd:E5(.35),rng:72,slow:1,price:0,evo:"aura",d:"领域更大，进来的怪都会变慢。"},
 spet:{n:"奶蛙军团",cls:"magic",kind:"pet",m:"ranged",dmg:E5(34),sc:.9,cd:E5(.42),rng:0,n2:E5(6),price:0,evo:"pet",d:"六只小奶蛙一起冲上去咬！"},
});
ITEMS.sign.d="奶蛙笑攒得快一倍；带着它用满 3 次奶蛙笑，会进化成「全场哄笑」";
/* 更多天赋（奶蛙币永久加点） */
TALENTS.push(
 {k:"pick",n:"长手",d:"拾取范围 +15%",max:3,cost:[40,80,130],s:{pick:15}},
 {k:"armor",n:"厚皮",d:"护甲 +1",max:3,cost:[60,110,170],s:{armor:1}},
 {k:"crit",n:"眼尖",d:"暴击率 +2%",max:3,cost:[50,100,160],s:{crit:2}},
 {k:"lvroll",n:"挑挑拣拣",d:"升级时多 1 次「换一批」",max:3,cost:[50,100,160]},
 {k:"lvskip",n:"不要了",d:"升级时多 1 次「跳过」（跳过给奶滴）",max:2,cost:[50,110]},
 {k:"chest",n:"欧气",d:"宝箱「三连」的概率 +4%",max:3,cost:[80,150,240]},
 {k:"coin",n:"存钱罐",d:"每局结束奶蛙币 +10%",max:5,cost:[60,100,150,220,300]},
 {k:"revive2",n:"第三条命",d:"再多一次原地复活（要先有「第二条命」）",max:1,cost:[800],req:"revive"},
 {k:"rare",n:"好货开局",d:"开局武器直接是稀有品级",max:1,cost:[500]},
);
/* 角色结局：每个角色普通模式通关一次，就收进图鉴 */
const ENDINGS={
 xs:{t:"第一次冒险",a:"嘎嘎！最普通的一只奶蛙，也能打完二十波？以后店里的奶茶给你打八折！"},
 hr:{t:"风一样的奶马",a:"你跑太快了，我账单都没来得及递……下次记得付钱嘎！"},
 hp:{t:"一拳一个",a:"怪物都被你吓哭了。要不要来我店里当保安？包吃包住！"},
 kn:{t:"奶蛙骑士团",a:"骑士大人，这把剑能卖给我吗？我出三滴奶！……不卖？好吧。"},
 m6:{t:"最贵的收藏",a:"一把武器都没买就通关了？！那我这小店还开不开了……"},
 tf:{t:"时间的尽头",a:"你说你从未来回来的？那下周的每周挑战答案是……嘎？不能说？"},
 hg:{t:"富可敌蛙",a:"这一路撒的奶滴，够我笑三年！嘎嘎嘎嘎嘎！"},
 fj:{t:"想通了",a:"想了二十波，想明白了吗？……想明白了就好，反正我也不懂。"},
};
const ENDLESS_SAY={25:"第 25 波！再往前，我就看不清你了……",30:"30 波！你是奶蛙界的传说！",40:"40 波……我得给你立块牌子了",50:"50 波？！安迪服了，嘎……"};

/* 1.6.1：普通武器补上神话档的数值 */
for(const id in WEAPONS){const D=WEAPONS[id];if(D.evo||!Array.isArray(D.dmg)||D.dmg[4]==null)continue;D.dmg[6]=Math.round(D.dmg[4]*1.6);if(Array.isArray(D.cd))D.cd[6]=+(D.cd[4]*.88).toFixed(2)}

/* 1.6.1 装备叠加合成：三个同样的装备 → 合成一个高一级的（白→蓝→紫→橙→红·神话）
   G.items[id] 仍然记「一共拿到几个」；效果按合成后的件数算：高一级的一件 = 4 个（比三个多一点，攒第三个更划算）
   合成到神话的装备：每件奶滴吸附范围 +40% */
const ITEM_V=[1,4,13,40,121];
const tierAt=(r,k)=>r+k<=4?r+k:6;
function iPieces(id,n){if(!ITEMS[id])return[n||0];const r=ITEMS[id].r,K=(4-r)+1,a=[];let rest=n||0;for(let k=0;k<K;k++){a.push(rest%3);rest=Math.floor(rest/3)}a.push(rest);return a}
function iEff(id,n){return iPieces(id,n).reduce((s,c,k)=>s+c*ITEM_V[k],0)}
function iMyth(id,n){if(!ITEMS[id])return 0;const r=ITEMS[id].r,a=iPieces(id,n);let m=0;a.forEach((c,k)=>{if(tierAt(r,k)===6)m+=c});return m}
/* 刚拿到第 n 个时是否发生了合成：返回合成到的品级，没合成返回 0 */
function iMergedTo(id,n){if(!ITEMS[id])return 0;const r=ITEMS[id].r,K=(4-r)+1;let k=0;while(k<K&&n>0&&n%Math.pow(3,k+1)===0)k++;return k?tierAt(r,k):0}
