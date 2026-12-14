/* ===================== 奶蛙幸存者 · 数据表 =====================
   内部画布宽 360 像素（高度随手机比例 640–800），显示时放大 2 倍。速度单位：像素/秒。 */
const VER="0.2.0";
const W=360,TOP=0;
/* 画布高度跟着手机屏幕比例变：最矮 640，最高 800，手机上不留黑边 */
const H=(()=>{const a=(innerHeight||640)/(innerWidth||360);return Math.round(Math.min(800,Math.max(640,360*a))/2)*2})();
const HUD_H=58;                       // 顶部 HUD 占的高度（屏幕上）
const WW=800,WH=1400;                 // 大地图尺寸，镜头跟着奶蛙走
const WAVES=20;
const waveLen=w=>Math.min(60,20+(w-1)*5);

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
const biomeOf=w=>BIOMES[Math.min(3,Math.floor((w-1)/5))];

/* 安迪在小店里的台词 */
const ANDI_LINES=["欢迎光临！今天的货都是新到的～","刷到好东西，记得锁住哦","两把一样的武器能合成更厉害的！","奶滴不够？下一波多捡点！","同一类武器越多，加成越高","嘎嘎嘎嘎嘎！","再撑几波，就能见到魔王了","小心紫奶蛙，它会冲过来！"];
