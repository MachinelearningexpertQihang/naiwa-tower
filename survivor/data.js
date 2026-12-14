/* ===================== 奶蛙幸存者 · 数据表 =====================
   内部画布 360×640（像素），显示时放大 2 倍。速度单位：像素/秒。 */
const VER="0.1.0";
const W=360,TOP=40;
/* 画布高度跟着手机屏幕比例变：最矮 640，最高 800，手机上不留黑边 */
const H=(()=>{const a=(innerHeight||640)/(innerWidth||360);return Math.round(Math.min(800,Math.max(640,360*a))/2)*2})();          // 画布大小、顶部 HUD 高度
const WAVES=20;
const waveLen=w=>Math.min(60,20+(w-1)*5);

/* 系列：武器和卡牌都属于一个前作系列，凑够 3 件触发套装 */
const SERIES={
 pusher:{n:"推币机",c:"#F2C14E",d:"打死怪时 15% 掉一枚硬币，会弹着去打附近的怪"},
 gates:{n:"数字门",c:"#6FD3FF",d:"每波开始，随机一项属性 +2"},
 claw:{n:"抓奶蛙",c:"#FF8FB1",d:"捡奶滴的范围翻倍"},
 tower:{n:"奶蛙之塔",c:"#B18CFF",d:"死掉时复活一次，回一半血（每局一次）"},
 shop:{n:"卡牌铺",c:"#FF7A4D",d:"小店多一个货架，刷新便宜 1"},
 poker:{n:"奶蛙牌",c:"#7BE0A0",d:"暴击伤害从 ×2 变成 ×3"},
};
const SET_N=3;

/* 属性：基础值、显示名、单位 */
const STATS={
 hp:{n:"最大生命",b:15},regen:{n:"生命恢复",b:0},steal:{n:"吸血",b:0,u:"%"},dmg:{n:"伤害",b:0,u:"%"},
 melee:{n:"近战伤害",b:0},ranged:{n:"远程伤害",b:0},aspd:{n:"攻击速度",b:0,u:"%"},crit:{n:"暴击率",b:3,u:"%"},
 range:{n:"攻击范围",b:0},armor:{n:"护甲",b:0},dodge:{n:"闪避",b:0,u:"%"},speed:{n:"移动速度",b:0,u:"%"},
 luck:{n:"幸运",b:0},harvest:{n:"收获",b:0},
};
const STAT_ORDER=["hp","regen","steal","dmg","melee","ranged","aspd","crit","range","armor","dodge","speed","luck","harvest"];

/* 品级：白 蓝 紫 红 */
const TIER=[null,{n:"白",c:"#E8E4DA"},{n:"蓝",c:"#5AB4FF"},{n:"紫",c:"#B67CFF"},{n:"红",c:"#FF5A5A"}];

/* 武器
   kind: shot 直线子弹 / lob 抛物线落地爆炸 / laser 光束 / thrust 突刺 / swing 横扫
   dmg[t] 各品级基础伤害；sc 加成系数（近战伤害 / 远程伤害）；cd 冷却秒；rng 射程（像素） */
const WEAPONS={
 pistol:{n:"奶滴手枪",ser:null,kind:"shot",cls:"ranged",dmg:[0,8,12,18,28],sc:1,cd:[0,.95,.85,.75,.62],rng:150,spd:260,pr:0,price:12,
  d:"稳稳地射奶滴。"},
 cards:{n:"奶蛙牌飞刀",ser:"poker",kind:"shot",cls:"ranged",dmg:[0,6,9,14,22],sc:.8,cd:[0,1.0,.9,.8,.7],rng:140,spd:300,pr:[0,1,1,2,3],price:16,
  d:"甩出一张牌，能穿透。"},
 coin:{n:"硬币弹弓",ser:"pusher",kind:"shot",cls:"ranged",dmg:[0,7,10,15,23],sc:.8,cd:[0,1.15,1.05,.95,.8],rng:140,spd:240,bnc:[0,1,2,3,4],price:16,
  d:"硬币打中后会弹向下一只怪。"},
 laser:{n:"数字门光束",ser:"gates",kind:"laser",cls:"ranged",dmg:[0,18,28,42,64],sc:1.5,cd:[0,2.3,2.1,1.9,1.6],rng:200,price:22,
  d:"慢，但一条线上的怪全打穿。"},
 brick:{n:"奶蛙之塔砖",ser:"tower",kind:"lob",cls:"ranged",dmg:[0,14,21,32,48],sc:1.2,cd:[0,1.8,1.65,1.5,1.3],rng:150,aoe:26,price:20,
  d:"抛一块塔砖，落地炸一片。"},
 cutter:{n:"拆包刀",ser:"shop",kind:"thrust",cls:"melee",dmg:[0,6,9,13,20],sc:1,cd:[0,.55,.5,.45,.38],rng:46,price:15,
  d:"拆卡包用的小刀，戳得飞快。"},
 claw:{n:"抓奶蛙爪",ser:"claw",kind:"thrust",cls:"melee",dmg:[0,11,16,24,36],sc:1,cd:[0,1.3,1.2,1.1,.95],rng:80,pull:1,price:18,
  d:"把怪抓过来；用它打死的怪多掉 1 滴奶。"},
 hammer:{n:"奶瓶锤",ser:null,kind:"swing",cls:"melee",dmg:[0,15,22,33,50],sc:1.5,cd:[0,1.4,1.3,1.2,1.05],rng:44,kb:26,price:14,
  d:"一锤扫一片，还能把怪砸退。"},
 tongue:{n:"蛙舌",ser:null,kind:"thrust",cls:"melee",dmg:[0,9,14,21,32],sc:1,cd:[0,1.0,.92,.84,.72],rng:72,price:12,
  d:"舌头伸得老长。"},
};
const START_WEAPONS=["pistol","tongue","hammer","coin"];

/* 卡牌道具：r 稀有度（1 R / 2 UR / 3 SR / 4 SSR），ic 头像 */
const CARDS={
 c_coin:{n:"推币机硬币",ser:"pusher",r:1,ic:"i_xg",s:{harvest:4},d:"每波结束多拿奶滴"},
 c_boss:{n:"推币机老板的礼帽",ser:"pusher",r:2,ic:"i_xg",s:{luck:10,harvest:3}},
 c_king:{n:"大奖王",ser:"pusher",r:4,ic:"i_xsk",s:{harvest:10,dmg:10}},
 c_door:{n:"门牌号",ser:"gates",r:1,ic:"i_xc",s:{range:15}},
 c_behind:{n:"门后的奶蛙",ser:"gates",r:2,ic:"i_e_v_m3",s:{speed:6,dodge:4}},
 c_gatek:{n:"门卫的钥匙",ser:"gates",r:3,ic:"i_fj",s:{ranged:3,range:25,aspd:5}},
 c_egg:{n:"抓到的奶蛋",ser:"claw",r:1,ic:"i_eg",s:{hp:6}},
 c_blue:{n:"被夹中的蓝奶蛋",ser:"claw",r:2,ic:"i_bnl",s:{steal:3,hp:4}},
 c_bun:{n:"娃娃机里的奶团",ser:"claw",r:3,ic:"i_bn",s:{armor:3,hp:10,speed:-3}},
 c_knight:{n:"奶蛙军团的骑士",ser:"tower",r:2,ic:"i_kn",s:{armor:2,melee:2}},
 c_time:{n:"时间奶蛙",ser:"tower",r:3,ic:"i_timefrog",s:{aspd:12}},
 c_top:{n:"塔顶的拿破仑",ser:"tower",r:4,ic:"i_np",s:{dmg:15,hp:10}},
 c_pack:{n:"奶蛙补充包",ser:"shop",r:1,ic:"i_xs",s:{luck:6}},
 c_flash:{n:"彩虹闪卡",ser:"shop",r:2,ic:"i_c1",s:{crit:6}},
 c_old:{n:"老收藏家",ser:"shop",r:3,ic:"i_m6",s:{regen:3,luck:8}},
 c_rich:{n:"金奶蛙土豪",ser:"shop",r:4,ic:"i_hg",s:{harvest:8,dmg:8,crit:5}},
 c_kungfu:{n:"功夫奶蛙",ser:"poker",r:2,ic:"i_n1",s:{melee:3,aspd:5}},
 c_joker:{n:"小丑牌",ser:"poker",r:3,ic:"i_vp",s:{crit:10,dodge:3}},
 c_think:{n:"沉思的奶蛙",ser:"poker",r:1,ic:"i_n2",s:{ranged:2}},
 // 没有系列的
 c_andi:{n:"安迪的光环",ser:null,r:3,ic:"i_an",s:{regen:3,steal:3}},
 c_horse:{n:"奶马蹄铁",ser:null,r:1,ic:"i_hr",s:{speed:8}},
 c_dog:{n:"奶狗项圈",ser:null,r:1,ic:"i_dg",s:{dmg:5,armor:1}},
 c_chick:{n:"奶鸡羽毛",ser:null,r:1,ic:"i_ck",s:{dodge:6}},
 c_poop:{n:"一坨奶便便",ser:null,r:1,ic:"i_pp",s:{hp:9,speed:-3}},
 c_mouse:{n:"奶鼠尾巴",ser:null,r:1,ic:"i_ms",s:{aspd:6}},
 c_strong:{n:"健身奶蛙",ser:null,r:2,ic:"i_hp",s:{melee:3,hp:4}},
 c_cat:{n:"收藏家奶猫",ser:null,r:2,ic:"i_ct",s:{armor:2,regen:1}},
};
const CARD_PRICE=[0,15,30,55,90];
const RARE=[null,{n:"R",c:"#E8E4DA"},{n:"UR",c:"#5AB4FF"},{n:"SR",c:"#B67CFF"},{n:"SSR",c:"#FFB23E"}];

/* 升级时的属性选项：v[品级] */
const LV_OPTS=[
 {k:"hp",v:[0,3,6,9,12]},{k:"regen",v:[0,2,3,4,5]},{k:"steal",v:[0,1,2,3,4]},{k:"dmg",v:[0,5,8,12,16]},
 {k:"melee",v:[0,2,3,4,5]},{k:"ranged",v:[0,1,2,3,4]},{k:"aspd",v:[0,5,10,15,20]},{k:"crit",v:[0,3,5,7,9]},
 {k:"range",v:[0,15,30,45,60]},{k:"armor",v:[0,1,2,3,4]},{k:"dodge",v:[0,3,6,9,12]},{k:"speed",v:[0,3,6,9,12]},
 {k:"luck",v:[0,5,10,15,20]},{k:"harvest",v:[0,5,8,10,12]},
];

/* 怪物
   ai: chase 直冲 / zig 走 S 形 / shoot 保持距离吐蛋 / charge 蓄力冲刺 / plague 留毒圈 / summon 召唤小怪
   hp、dmg 每波递增 hpw、dmgw；drop 掉几滴奶 */
const ENEMIES={
 dog:{n:"奶狗",spr:"e_dog",ai:"chase",hp:4,hpw:2.01,dmg:1,dmgw:0.5,spd:46,r:10,drop:1},
 mouse:{n:"奶鼠",spr:"e_mouse",ai:"chase",hp:2,hpw:0.91,dmg:1,dmgw:0.34,spd:78,r:7,drop:1},
 snake:{n:"奶蛇",spr:"e_snake",ai:"zig",hp:5,hpw:1.83,dmg:1,dmgw:0.5,spd:64,r:8,drop:1},
 chick:{n:"奶鸡",spr:"e_chick",ai:"shoot",hp:6,hpw:2.29,dmg:1,dmgw:0.5,spd:40,r:10,drop:2,bdmg:1,bdmgw:.5},
 cat:{n:"奶猫",spr:"e_cat",ai:"chase",hp:22,hpw:7.29,dmg:2,dmgw:0.76,spd:30,r:13,drop:3},
 purple:{n:"紫奶蛙",spr:"e_purple",ai:"charge",hp:10,hpw:3.65,dmg:2,dmgw:0.67,spd:40,r:11,drop:2},
 plague:{n:"瘟疫奶蛙",spr:"e_plague",ai:"plague",hp:60,hpw:12.76,dmg:2,dmgw:0.84,spd:34,r:14,drop:6,elite:1},
 imp:{n:"小恶魔",spr:"e_imp",ai:"summon",hp:50,hpw:10.94,dmg:2,dmgw:0.84,spd:30,r:13,drop:6,elite:1},
 b_gate:{n:"数字门尽头的首领",spr:"b_gate",ai:"boss1",hp:1800,hpw:0.0,dmg:4,dmgw:0.0,spd:28,r:24,drop:40,boss:1},
 b_boss:{n:"下班的大魔王",spr:"b_boss",ai:"boss2",hp:7000,hpw:0.0,dmg:6,dmgw:0.0,spd:34,r:24,drop:80,boss:1},
};
/* 每波刷哪些怪：[怪, 权重, 从第几波开始] */
const SPAWN=[["dog",10,1],["mouse",6,2],["snake",6,3],["chick",4,4],["purple",4,6],["cat",3,7],["plague",1,9],["imp",1,12]];

/* 安迪在小店里的台词 */
const ANDI_LINES=["欢迎光临！今天的卡都是刚到的～","刷到好东西记得锁住哦","两把一样的武器能合成更厉害的！","奶滴不够？下一波多捡点！","直播间的观众都在看你呢","凑齐同一个系列的卡有惊喜！","嘎嘎嘎嘎嘎！","再撑几波，就能见到大魔王了"];
