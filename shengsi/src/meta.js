/* ============ 存档、商店、装备、出海祝福、对话 ============
   战力体系（照老式横版射击）：
   - 永久：奶蛙币在异世界小卖部买武器、护符；大招从神龛试炼拿。装备栏 = 两把枪 + 一个护符 + 一个大招
   - 局内（肉鸽）：打赢一关从三个「祝福」里挑一个，都是小小的加成，最多带 5 个；
     倒下就全散了（Boss 打过的记录、钱、装备都不会丢）
   奶蛙币来源：Boss 首杀 3 枚、第一次拿 A 以上再 1 枚、第一次带塔况打赢再 1 枚；跑酷关每关藏 5 枚；
   地图上藏着 12 枚；NPC 的小委托 */
var SAVE=null;
const SAVE_KEY="nwy_save1";
function defSave(){return{v:1,coins:0,owned:{pea:1,beam:1},eq:{w1:"pea",w2:null,charm:null,sup:"beam"},cleared:{},best:{},gotA:{},modWin:{},found:{},quest:{},talked:{},bless:[],pos:null,ctrl:null,seenTip:{}}}
function loadMeta(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||"null");SAVE=Object.assign(defSave(),s||{})}catch(e){SAVE=defSave()}
 for(const k of["owned","eq","cleared","best","gotA","modWin","found","quest","talked","seenTip"])SAVE[k]=Object.assign(defSave()[k],SAVE[k]||{});if(!Array.isArray(SAVE.bless))SAVE.bless=[]}
function saveMeta(){/* 奶蛙币按「总共赚的 − 总共花的」记，换手机合并时不多不少 */const d=SAVE.coins-(SAVE._c||0);if(d>0)SAVE.sum=(SAVE.sum||0)+d;else SAVE.spent=(SAVE.spent||0)-d;SAVE._c=SAVE.coins;SAVE.rev=(SAVE.rev||0)+1;if(window.NET)NET.dirty=1;try{localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE))}catch(e){}}
loadMeta();

/* ---------- 商店货架 ---------- */
const SHOP=[
 {k:"spread",t:"wep",n:"散弹蛙",p:5,d:"近距离扇形散射，贴脸伤害最高"},
 {k:"homing",t:"wep",n:"追踪泡泡",p:5,d:"自己找目标，伤害偏低，跑酷关好用"},
 {k:"bottle",t:"wep",n:"回旋奶瓶",p:6,d:"飞出去再飞回来，一路穿透"},
 {k:"heart",t:"charm",n:"多一颗心",p:3,d:"生命 +1，但伤害 -5%"},
 {k:"dbl",t:"charm",n:"二段跳",p:4,d:"空中还能再跳一次"},
 {k:"dashInv",t:"charm",n:"烟雾冲刺",p:4,d:"冲刺后还能多无敌一小会儿，而且马上能再冲一次"},
 {k:"magnet",t:"charm",n:"弹反磁铁",p:3,d:"弹反的判定范围变大"},
 {k:"smile",t:"charm",n:"笑一笑",p:4,d:"受伤时 25% 机率笑着躲开"},
 {k:"fastEX",t:"charm",n:"能量饮料",p:4,d:"EX 能量涨得快 40%"},
 {k:"ice",t:"wep",n:"冰弹枪",p:6,d:"冰锥穿过一个敌人，Boss 会变慢",ch2:1},
 {k:"flame",t:"wep",n:"火焰喷枪",p:6,d:"射程很短，贴脸伤害最高",ch2:1},
 {k:"scarf",t:"charm",n:"暖暖围巾",p:4,d:"冻结槽涨得慢一半，冰面抓得住",ch2:1},
 {k:"boots",t:"charm",n:"熔岩靴",p:4,d:"每场第一次踩岩浆不掉血",ch2:1}];
const SUPERS={beam:{n:"奶泡光柱",d:"一道横扫全场的大光柱"},freeze:{n:"冰冻时间",d:"4 秒里所有敌人和子弹都慢下来（冰火神龛的奖励）"},andi:{n:"安迪来帮忙",d:"安迪飞过来，6 秒里一直帮你打（神龛试炼的奖励）"}};
const CHARMN=Object.fromEntries(SHOP.filter(s=>s.t==="charm").map(s=>[s.k,s.n]));

/* ---------- 出海祝福（小小的加成） ---------- */
const BLESS=[
 {k:"dmg6",r:0,n:"辣味奶泡",d:"伤害 +6%",f:b=>b.dmg+=.06},
 {k:"rate6",r:0,n:"快手",d:"射速 +6%",f:b=>b.rate+=.06},
 {k:"ex12",r:0,n:"能量奶",d:"EX 能量 +12%",f:b=>b.ex+=.12},
 {k:"dash15",r:0,n:"轻快",d:"冲刺冷却 -15%",f:b=>b.dash+=.15},
 {k:"shield",r:0,n:"厚皮",d:"每场第一次受伤只碎一层护盾",f:b=>b.shield+=1},
 {k:"parryInv",r:1,n:"弹反护身",d:"弹反成功后无敌 0.8 秒",f:b=>b.parryInv=Math.max(b.parryInv,.8)},
 {k:"exStart",r:1,n:"先手",d:"开场就有一张 EX 卡",f:b=>b.ex0+=100},
 {k:"dmg10",r:1,n:"辣椒奶",d:"伤害 +10%",f:b=>b.dmg+=.1},
 {k:"heart",r:2,n:"奶蛙之心",d:"生命 +1（这次出海一直有效）",f:b=>b.hp+=1},
 {k:"fullEx",r:2,n:"满载",d:"EX 能量满的时候伤害 +12%",f:b=>b.fullEx=.12}];
const RARN=["普通","稀有","传说"],RARC=["#9aa3ad","#2d6e74","#e9b44c"];
function blessStats(){const b={dmg:0,rate:0,ex:0,dash:0,shield:0,parryInv:0,ex0:0,hp:0,fullEx:0};for(const k of SAVE.bless){const B_=BLESS.find(x=>x.k===k);if(B_)B_.f(b)}b.dmg=Math.min(b.dmg,.3);b.rate=Math.min(b.rate,.24);return b}
function rollBless(good){const w=good?[40,45,15]:[68,27,5];const out=[];let guard=0;while(out.length<3&&guard++<200){let v=Math.random()*100,r=v<w[0]?0:v<w[0]+w[1]?1:2;const pool=BLESS.filter(x=>x.r===r&&!out.includes(x));if(pool.length)out.push(pick(pool))}return out}

/* ---------- 每一战开始前：把装备和祝福装到 R 上 ---------- */
function buildLoadout(){const b=blessStats(),eq=SAVE.eq;R.b=b;R.mods={};if(eq.charm)R.mods[eq.charm]=1;
 R.weps=[eq.w1,eq.w2].filter((w,i,a)=>w&&a.indexOf(w)===i);if(!R.weps.length)R.weps=["pea"];
 R.maxhp=3+(eq.charm==="heart"?1:0)+b.hp;R.ex0=b.ex0;R.sup=eq.sup||"beam"}
function DMG(){const b=R.b||{};let m=1+(b.dmg||0);if(R.mods.heart)m*=.95;if(b.fullEx&&P&&P.ex>=MAXEX)m*=1+b.fullEx;return m}

/* ---------- 奖励结算（winFight 里调用） ---------- */
function settle(stage,gr,mod){const out=[];let c=0;const S=STAGES[stage];
 if(!SAVE.cleared[stage]){SAVE.cleared[stage]=1;if(!S.kind){c+=3;out.push("第一次打败 "+S.boss+"：+3")}if(S.kind==="tut"){c+=2;out.push("新手岛毕业：+2")}}
 if(!S.kind&&["A","A+","S"].includes(gr)&&!SAVE.gotA[stage]){SAVE.gotA[stage]=1;c+=1;out.push("第一次拿到 A 以上：+1")}
 if(mod&&!S.kind&&!SAVE.modWin[stage]){SAVE.modWin[stage]=1;c+=1;out.push("第一次带塔况打赢：+1")}
 const rank=x=>["C","B","B+","A","A+","S"].indexOf(x);if(!SAVE.best[stage]||rank(gr)>rank(SAVE.best[stage]))SAVE.best[stage]=gr;
 SAVE.coins+=c;saveMeta();return{c,out}}

/* ================= 对话框 ================= */
const DLG={on:false,who:"",img:null,lines:[],i:0,t:0,end:null};
function talk(who,img,lines,end){DLG.on=true;DLG.who=who;DLG.img=img;DLG.lines=lines;DLG.i=0;DLG.t=0;DLG.end=end||null;SFX.ui()}
function dlgStep(dt){if(!DLG.on)return false;const L=DLG.lines[DLG.i]||"";const was=Math.floor(DLG.t*38);DLG.t+=dt;const now=Math.floor(DLG.t*38);if(now>was&&now<=L.length&&now%2===0)SFX.blip();
 if(PR.jump||PR.start||TAP){TAP=null;consume("jump");consume("start");if(DLG.t*38<L.length){DLG.t=99}else{DLG.i++;DLG.t=0;if(DLG.i>=DLG.lines.length){DLG.on=false;const e=DLG.end;DLG.end=null;if(e)e()}}}return true}
function dlgDraw(){if(!DLG.on)return;const x=14,y=VH-82,w=VW-28,h=70;rect(0,0,VW,VH,"rgba(20,16,26,.25)");
 g.globalAlpha=.45;rect(x+4,y+5,w,h,"#000");g.globalAlpha=1;rect(x-3,y-3,w+6,h+6,PAL.ink);rect(x-1,y-1,w+2,h+2,PAL.gold);rect(x,y,w,h,PAL.ivory);
 if(DLG.img){rect(x+6,y-30,70,96,PAL.ink);rect(x+8,y-28,66,92,"#2b2433");g.save();g.beginPath();g.rect(x+8,y-28,66,92);g.clip();spr(DLG.img,x+41,y+66+Math.sin(G.t*3)*1,{sx:2,sy:2});g.restore()}
 const tx=x+(DLG.img?88:12);rect(tx-4,y-10,Math.max(60,DLG.who.length*12+12),16,PAL.red);txt(DLG.who,tx+2,y-8,{c:PAL.ivory,shadow:false});
 const L=DLG.lines[DLG.i]||"",n=Math.min(L.length,Math.floor(DLG.t*38));const shown=L.slice(0,n);const per=Math.floor((w-(tx-x)-14)/12);
 for(let i=0,row=0;i<shown.length;i+=per,row++)txt(shown.slice(i,i+per),tx,y+12+row*16,{c:PAL.ink,shadow:false});
 if(n>=L.length&&Math.sin(G.t*8)>-.2)txt("▶",x+w-16,y+h-17,{c:PAL.red,shadow:false})}

/* ================= NPC：台词和小委托 ================= */
function npcTalk(k){const Q=SAVE.quest,first=!SAVE.talked[k];SAVE.talked[k]=1;const im=SP["npc_"+k];const cl=SAVE.cleared;const give=(n,why)=>{SAVE.coins+=n;saveMeta();SFX.kaching();toast2(why+"：奶蛙币 +"+n)};
 if(k==="andi"&&MAP.isle==="isle2"){const first2=!SAVE.talked.andi2;SAVE.talked.andi2=1;
  const L=first2?["呼——好冷！这边是冰火群岛。","西边是冰原，雪王住在极光雪原上；北边的冰宫里住着一条冰龙。","东边是火山，熔岩奶蛙守着岩浆峡谷。三个都打赢了，火山熔炉的门才会开。","这边的家伙比奶黄岛凶多了，小心点！"]
   :!cl.snow?["雪原上的冰面滑得很，停不住的时候提前松手！"]:!cl.icedrag?["冰龙的寒气打中你不疼，但攒满会被冻住——冻住了就狂按跳！"]:!cl.lava?["岩浆峡谷的岩浆会一直涨，别在一个地方待太久。"]:!cl.forge?["熔炉的门开了……里面那条黑龙，一会儿冰一会儿火。"]:["冰火群岛也搞定了！下一站……马戏城？"];
  talk("安迪",SP.npc_andi,L,()=>vox("andi",.8))}
 else if(k==="snowman")talk("雪人奶蛙",im,first?["我不怕冷，我就是雪做的嘛！","雪王扔的雪球会越滚越大，打它几下它就碎了。"]:["冰面上冲刺能刹住车，记住哦。"]);
 else if(k==="icefish"){if(!Q.icefish){Q.icefish=1;talk("冰钓老蛙",im,["钓了一上午……就钓上来一枚奶蛙币。","给你吧，我钓鱼又不是为了钱。"],()=>give(1,"冰钓老蛙送的"))}else talk("冰钓老蛙",im,["冰湖底下好像有东西在发光……"])}
 else if(k==="spa"){if(!Q.spa&&cl.lava){Q.spa=1;talk("温泉老板",im,["岩浆退了！温泉的水终于不烫了。","来，这是谢礼，泡完澡再走！"],()=>give(2,"温泉老板的谢礼"))}else talk("温泉老板",im,cl.lava?["欢迎下次再来泡～"]:["岩浆峡谷那个家伙一闹，我的温泉都快煮开了！","它会让岩浆一直涨，你得一路往上跳。"])}
 else if(k==="smith"){if(!Q.smith&&cl.snow&&cl.lava){Q.smith=1;talk("铁匠奶蛙",im,["冰原的冰和火山的火，你都见识过了。","这块冰火铁送你——卖了能换不少币。"],()=>give(3,"铁匠的冰火铁"))}else talk("铁匠奶蛙",im,["我打铁要用火山的火、冰原的冰。","等你把雪王和熔岩奶蛙都收拾了，再来找我。"])}
 else if(k==="station")talk("矿车站长",im,first?["矿车一发车就停不下来！","看见断掉的轨道就跳，蝙蝠从岩浆里飞出来的时候要往下压。"]:["坐稳扶好～"]);
 else if(k==="wizard")talk("神龛巫师",im,SAVE.owned.freeze?["时间慢下来的感觉，不错吧？"]:["冰火神龛的试炼：在空中连续弹反，不能落地。","过了这关，我教你让时间变慢。"]);
 else if(k==="andi"){const n=Object.keys(cl).filter(s=>STAGES[s]&&!STAGES[s].kind).length;
  const L=first?["你醒啦，小奶蛙！这里是奶黄岛。","岛上有四个大家伙：风暴海的船长、水墨山上的雷霆奶蛙、雾山的岩甲守卫……还有一个，我只听过传说。","打赢一关，就能从三个祝福里挑一个带在身上。不过——被打倒的话，祝福就散了。","营地旁边那家小卖部，店主是从别的世界来的猫耳姑娘，奶蛙币可以在她那换枪和护符。地图上也藏着不少币。累了随时回来烤烤火。"]
   :n===0?["先去码头找船长吧，他拦着不让任何人出海。","记住：粉色的东西，跳起来再按一下跳，能拍回去！"]
   :!cl.ink?["船长服啦？厉害！","北边山顶那个雷霆奶蛙，脾气更大。"]
   :!cl.rock?["雾山的雾……听说要等海上和山上都太平了才会散。","东边过了大桥就是。"]
   :!cl.cup?["连岩甲守卫都打赢了？","听渔夫说，最近北边退潮退得厉害，海里露出一条沙洲……"]
   :["整座奶黄岛都是你的啦！","下一座岛……等船修好了，我们一起去。"];
  talk("安迪",SP.npc_andi,L,()=>vox("andi",.8))}
 else if(k==="fisher"){
  if(Q.anchor===2)talk("渔夫老蛙",im,["那只锚陪了我三十年，谢谢你啊。","船长最近也老实多了，嘿嘿。"]);
  else if(SAVE.found.anchor)talk("渔夫老蛙",im,["这、这是我的锚！你在哪儿找到的？","拿着，一点心意！"],()=>{Q.anchor=2;give(3,"渔夫的谢礼")});
  else{Q.anchor=1;saveMeta();talk("渔夫老蛙",im,["哎……前几天的风暴把我的船锚卷走了。","浪往东边冲，说不定冲到东边河口的沙滩上了。","你要是看见了，帮我捡回来吧！"])}}
 else if(k==="keeper"){if(!Q.keeper){Q.keeper=1;talk("灯塔守望",im,["小家伙，你是要出海？","船长以前是个好人，自从那场大风暴，他就谁都不让走。","这枚币你拿着，买点好东西，打得过他。"],()=>give(1,"灯塔守望送的"))}
  else talk("灯塔守望",im,cl.sea?["海终于平静了。晚上灯塔能照得更远了。"]:["船长扔帽子的时候，帽子会贴着地飞过来——跳！","飞回去的时候，它齐着你的头——蹲！"])}
 else if(k==="miller"){const got=["ch0","ch1","ch2"].filter(c=>SAVE.found[c]).length;
  if(Q.chick===2)talk("磨坊奶蛙",im,["三只小鸡天天在风车底下转圈圈，太好了。"]);
  else if(got>=3)talk("磨坊奶蛙",im,["咯咯咯——三只都回来了！","这是我卖面粉攒的，你拿着！"],()=>{Q.chick=2;give(4,"磨坊奶蛙的谢礼")});
  else{Q.chick=1;saveMeta();talk("磨坊奶蛙",im,got?[`你找到 ${got} 只啦！还差 ${3-got} 只。`,"一只喜欢水边，一只喜欢花，一只……往很远的南边跑了。"]:["我的三只小鸡跑丢了！","一只喜欢水边，一只喜欢花，一只往很远的南边跑了。帮我找找好吗？"])}}
 else if(k==="wood")talk("樵夫奶蛙",im,first?["这片樱花林里长着会弹人的蘑菇，踩上去能跳得老高。","林子尽头好像藏着几枚奶蛙币……我腿脚不好，你去吧。"]:["地图上闪一下光的地方，多半藏着币。","按「全图」能看到整座岛。"]);
 else if(k==="painter"){if(cl.ink&&!Q.painter){Q.painter=1;talk("画师奶蛙",im,["山上的雷停了！我终于能画完这幅山水了。","谢谢你，这个给你。"],()=>give(2,"画师的谢礼"))}
  else talk("画师奶蛙",im,cl.ink?["画画的时候要留白。打架的时候也一样，留一点空隙给自己躲。"]:["山顶的雷霆奶蛙会泼墨，半边天都会被盖住。","被墨盖住的时候别慌，往另一边站。"])}
 else if(k==="merchant"){const open=cl.sea&&cl.ink;if(open&&!Q.merchant){Q.merchant=1;talk("迷路的商人",im,["雾……雾散了一点！","前面就是雾山遗迹。那位守卫可不好对付。","我在雾里迷路了三天，这枚币就当谢谢你。"],()=>give(1,"商人送的"))}
  else talk("迷路的商人",im,open?["遗迹里的守卫会把铠甲甩掉，甩掉之后跳得特别高。","看地上的影子躲。"]:["雾太浓了，我什么都看不见……","听说要等风暴海和水墨山河都太平了，雾才会散。"])}
 else if(k==="monk")talk("神龛老和尚",im,SAVE.owned.andi?["安迪会一直在你身边的。"]:["这座神龛里不许开枪。","粉色的灯笼魂会扑向神像，你要跳起来，把它们一个个拍散。","守住三波，神像会教你一招——叫安迪来帮忙。"]);
 saveMeta()}

/* ================= 异世界小卖部 + 装备 =================
   店主：异世界奶蛙（奶之塔里那位猫耳女仆）。照老式横版射击的猪老板小店做：左边柜台后面是店主，右边货架上摆货，下面一张说明卡。
   「买东西」：方向键在货架上挑，跳＝买；手机点一下选中，再点一下（或点「买下」）就买
   「装备」：上排四个装备格，下排是这一格能换的东西；手机直接点 */
const SHOPUI={on:false,tab:0,i:0,t:0,row:0,slot:0,opt:0,say:"",sayT:0,bounce:0,sold:-1,soldT:0,coinFx:[],rects:[]};
const KEEPER_HI=["欢迎光临异世界小卖部喵～","今天也要加油哦！","这个世界的奶蛙币，本店都收喵。","慢慢挑，不着急～"];
const ITEM_SAY={ice:"冰火群岛进的新货～打中了首领会变慢！",flame:"烫烫烫！要贴着打哦。",scarf:"我亲手织的，暖和吧喵～",boots:"岩浆？踩一脚也没事！",spread:"贴脸打的时候最痛喵！",homing:"不用瞄，会自己去找坏人～",bottle:"扔出去还会飞回来哦。",heart:"多一颗心，安心一点～",dbl:"空中再跳一次，像猫一样！",dashInv:"变成一团烟，子弹都打不中喵。",magnet:"粉色的东西更容易拍到～",smile:"笑一笑，坏运气就躲开了喵。",fastEX:"喝了它，大招攒得飞快！"};
function keeperSay(s,t=2.6){SHOPUI.say=s;SHOPUI.sayT=t;SHOPUI.bounce=1;for(let i=0;i<4;i++)tone(900+Math.random()*300,{type:"triangle",d:.04,v:.03,dl:i*.06})}
function shopOpen(tab){const S=SHOPUI;S.on=true;S.tab=tab||0;S.i=0;S.t=0;S.row=0;S.slot=0;S.opt=0;S.sold=-1;keeperSay(pick(KEEPER_HI));MUS.set("shop");SFX.door()}
function shopClose(){SHOPUI.on=false;MUS.set("map");SFX.door()}
const SLOTK=["w1","w2","charm","sup"],SLOTN=["武器 1","武器 2","护符","大招"];
function eqItems(slot){if(slot<2){const L=["pea","spread","homing","bottle","ice","flame"].filter(k=>SAVE.owned[k]);return slot===1?[null].concat(L):L}if(slot===2)return[null].concat(SHOP.filter(s=>s.t==="charm"&&SAVE.owned[s.k]).map(s=>s.k));return Object.keys(SUPERS).filter(k=>SAVE.owned[k])}
function itemName(k){return k?(WEAP[k]?WEAP[k].n:CHARMN[k]||(SUPERS[k]&&SUPERS[k].n)||k):"空着"}
function itemDesc(k){return k?(WEAP[k]?WEAP[k].d:(SHOP.find(s=>s.k===k)||{}).d||(SUPERS[k]&&SUPERS[k].d)||""):"不装东西"}
function equip(slot,v){const key=SLOTK[slot];if(slot<2){const other=SAVE.eq[slot?"w1":"w2"];if(v&&v===other){SAVE.eq[slot?"w1":"w2"]=SAVE.eq[key]||(slot?"pea":null)}}if(slot===0&&!v)v="pea";SAVE.eq[key]=v;if(!SAVE.eq.w1)SAVE.eq.w1="pea";saveMeta();SFX.card();SHOPUI.bounce=.6}
function cycleEq(slot,dir){const items=eqItems(slot);let i=items.indexOf(SAVE.eq[SLOTK[slot]]);i=(i+dir+items.length)%items.length;equip(slot,items[i])}
function shopStep(dt){const S=SHOPUI;if(!S.on)return false;S.t+=dt;S.sayT=Math.max(0,S.sayT-dt);S.bounce=Math.max(0,S.bounce-dt*3);S.soldT=Math.max(0,S.soldT-dt);
 for(const c of S.coinFx){c.t+=dt}S.coinFx=S.coinFx.filter(c=>c.t<.7);
 if(PR.back){shopClose();return true}
 if(PR.swap||PR.lock){S.tab=1-S.tab;S.i=0;S.row=0;SFX.ui()}
 if(S.tab===0){const V=SHOPV(),n=V.length,cols=n>9?4:3,o=S.i;if(PR.r)S.i=(S.i+1)%n;if(PR.l)S.i=(S.i+n-1)%n;if(PR.d)S.i=Math.min(n-1,S.i+cols);if(PR.u)S.i=Math.max(0,S.i-cols);if(S.i!==o){SFX.ui();keeperSay(ITEM_SAY[V[S.i].k]||"",2)}if(PR.jump||PR.start){consume("jump");buy(S.i)}}
 else{const opts=eqItems(S.slot);if(S.row===0){if(PR.r){S.slot=(S.slot+1)%4;SFX.ui()}if(PR.l){S.slot=(S.slot+3)%4;SFX.ui()}if(PR.d||PR.jump){consume("jump");S.row=1;S.opt=Math.max(0,opts.indexOf(SAVE.eq[SLOTK[S.slot]]));SFX.ui()}}
  else{if(PR.r){S.opt=(S.opt+1)%opts.length;SFX.ui()}if(PR.l){S.opt=(S.opt+opts.length-1)%opts.length;SFX.ui()}if(PR.jump){consume("jump");equip(S.slot,opts[S.opt])}if(PR.u){S.row=0;SFX.ui()}}}
 if(TAP){const t=TAP;TAP=null;for(const r of S.rects)if(t.x>=r.x&&t.x<=r.x+r.w&&t.y>=r.y&&t.y<=r.y+r.h){r.f();break}}
 return true}
function buy(i){const S=SHOPUI,it=SHOPV()[i];S.i=i;if(SAVE.owned[it.k]){keeperSay("这个你已经有啦～去「换装备」里换上吧！");SFX.tele();return}
 if(SAVE.coins<it.p){keeperSay(`钱不够喵……还差 ${it.p-SAVE.coins} 枚，再去打打 Boss 吧`);SFX.tele();return}
 SAVE.coins-=it.p;SAVE.owned[it.k]=1;if(it.t==="wep"&&!SAVE.eq.w2)SAVE.eq.w2=it.k;if(it.t==="charm"&&!SAVE.eq.charm)SAVE.eq.charm=it.k;saveMeta();
 SFX.kaching();keeperSay(pick(["谢谢惠顾喵！","好眼光～","要好好用哦！"]));S.sold=i;S.soldT=1.2;const p=shelfPos(i);for(let k=0;k<it.p;k++)S.coinFx.push({x0:212,y0:34,x1:150,y1:VH-66,t:-k*.06})}
// 货架上摆哪些：第二章的新货要等冰火群岛开了才上架；武器在前、护符在后
function SHOPV(){const o2=!!SAVE.cleared.thunder;const L=SHOP.filter(it=>!it.ch2||o2);return L.filter(i=>i.t==="wep").concat(L.filter(i=>i.t==="charm"))}
function shelfPos(i){const n=SHOPV().length,c=n>9?4:3;return c===4?{x:236+(i%4)*64,y:72+Math.floor(i/4)*36}:{x:250+(i%3)*80,y:78+Math.floor(i/3)*46}}
function coinIcon(x,y,r=5){circ(x,y,r+1,PAL.ink);circ(x,y,r,PAL.gold);rect(x-1,y-r+2,2,r*2-4,"#fff3c4")}
function woodBtn(x,y,w,h,label,on,f){const S=SHOPUI;rect(x,y+2,w,h,"rgba(0,0,0,.35)");rect(x,y,w,h,PAL.ink);rect(x+1,y+1,w-2,h-2,on?PAL.red:"#8a5a3a");rect(x+1,y+1,w-2,3,on?"#e35a5f":"#a8743e");txt(label,x+w/2,y+(h-12)/2,{c:PAL.ivory,align:"center",shadow:false});S.rects.push({x,y,w,h,f})}
function shopDraw(){const S=SHOPUI;if(!S.on)return;S.rects=[];const t=S.t,T=G.t;
 // ---- 店里 ----
 rect(0,0,VW,VH,"#3a2018");for(let x=0;x<VW;x+=22){rect(x,0,21,VH,x%44?"#55301f":"#4c2a1c");rect(x+21,0,1,VH,"#2b160f");rect(x+3,0,1,VH,"#6b3e28")}
 // 店主背后的灯光
 {const gr=g.createRadialGradient(90,110,10,90,110,150);gr.addColorStop(0,"rgba(255,206,130,.42)");gr.addColorStop(1,"rgba(255,206,130,0)");g.fillStyle=gr;g.fillRect(0,0,240,VH)}
 // 背后的小架子：瓶瓶罐罐
 for(const sy of[70,112]){rect(8,sy,160,4,"#2b160f");rect(8,sy,160,2,"#8a5a3a");for(let k=0;k<7;k++){const bx=16+k*22,c=["#7fb4d8","#e58aa0","#e9b44c","#9cc45a","#c8a6e6"][(k+sy)%5],h=10+((k*7+sy)%3)*4;rect(bx-1,sy-h-1,10,h+1,"#160f1c");rect(bx,sy-h,8,h,c);rect(bx+1,sy-h,2,h,"rgba(255,255,255,.35)");rect(bx+2,sy-h-3,4,3,"#160f1c")}}
 // 吊灯
 {const lx=90,ly=30;g.strokeStyle="#160f1c";g.lineWidth=1;g.beginPath();g.moveTo(lx,22);g.lineTo(lx,ly);g.stroke();rect(lx-7,ly,14,9,"#160f1c");rect(lx-6,ly+1,12,7,"#ffd07a");g.globalAlpha=.25+.05*Math.sin(T*6);circ(lx,ly+5,14,"#ffe2a0");g.globalAlpha=1}
 // 顶上条纹雨棚（带波浪边）
 for(let i=0;i<20;i++){const x=i*24;rect(x,0,24,18,i%2?PAL.red:PAL.ivory);g.fillStyle=i%2?PAL.red:PAL.ivory;g.beginPath();g.arc(x+12,18,12,0,Math.PI);g.fill()}g.fillStyle=PAL.ink;for(let i=0;i<20;i++){g.beginPath();g.arc(i*24+12,18,12.5,0,Math.PI);g.lineWidth=1;g.strokeStyle=PAL.ink;g.stroke()}
 rect(0,0,VW,3,PAL.ink);
 // ---- 店主：异世界奶蛙 ----
 const kb=Math.sin(T*2.2)*1.5-Math.abs(Math.sin(S.bounce*9))*4*S.bounce;if(SP.npc_maid)spr(SP.npc_maid,92,VH-48+kb,{sx:1,sy:1});
 // 柜台
 rect(0,VH-58,184,58,PAL.ink);rect(0,VH-56,182,56,"#8a5a3a");rect(0,VH-56,182,6,"#b0794a");rect(0,VH-50,182,2,"#5a3a26");for(let x=12;x<182;x+=34){rect(x,VH-44,24,36,"#7a4e32");rect(x+1,VH-43,22,2,"#9a6a42")}
 // 柜台上的奶蛙币堆 + 招牌
 for(let k=0;k<5;k++)coinIcon(150+(k%3)*7,VH-62-Math.floor(k/3)*5,4);
 rect(34,VH-36,116,18,PAL.ink);rect(35,VH-35,114,16,"#e9dcc0");txt("异世界小卖部",92,VH-33,{c:PAL.red,align:"center",shadow:false});
 // 店主说话气泡
 if(S.sayT>0&&S.say){g.font=`12px ${FONT}`;const lines=wrap(S.say,11),w=Math.min(176,Math.max(...lines.map(l=>g.measureText(l).width))+14),h=lines.length*14+8,bx=Math.min(176-w,20)+6,by=30;
  rect(bx-1,by-1,w+2,h+2,PAL.ink);rect(bx,by,w,h,PAL.ivory);g.fillStyle=PAL.ink;g.beginPath();g.moveTo(bx+w/2-4,by+h);g.lineTo(bx+w/2+6,by+h+8);g.lineTo(bx+w/2+8,by+h);g.fill();g.fillStyle=PAL.ivory;g.beginPath();g.moveTo(bx+w/2-2,by+h-1);g.lineTo(bx+w/2+6,by+h+6);g.lineTo(bx+w/2+6,by+h-1);g.fill();
  lines.forEach((l,i)=>txt(l,bx+7,by+4+i*14,{c:PAL.ink,shadow:false}))}
 // ---- 右边 ----
 // 钱袋
 rect(196,24,82,20,PAL.ink);rect(197,25,80,18,"#2b2433");coinIcon(210,34,6);txt("× "+SAVE.coins,222,28,{c:PAL.gold,shadow:false});
 woodBtn(288,24,56,20,"买东西",S.tab===0,()=>{S.tab=0;SFX.ui()});woodBtn(348,24,56,20,"装备",S.tab===1,()=>{S.tab=1;S.row=0;SFX.ui()});woodBtn(VW-60,24,52,20,"离开",false,()=>shopClose());
 const k0=easeOB(clamp(t/.3,0,1));g.save();g.translate(330,150);g.scale(k0,k0);g.translate(-330,-150);
 if(S.tab===0)buyDraw();else eqDraw();
 g.restore();
 // 飞出去的币
 for(const c of S.coinFx){if(c.t<0)continue;const u=c.t/.7,x=lerp(c.x0,c.x1,u),y=lerp(c.y0,c.y1,u)-Math.sin(u*Math.PI)*40;coinIcon(x,y,4)}
 if(!TOUCH.on)txt(S.tab===0?"方向键挑 · Z 买 · Q 换到装备 · Esc 离开":"左右选 · 下/Z 换 · Q 回货架 · Esc 离开",330,VH-11,{c:"rgba(243,234,214,.6)",align:"center"})}
function buyDraw(){const S=SHOPUI,T=G.t;
 const V=SHOPV(),small=V.length>9,TR=small?13:16;
 // 货架（三层或四层）
 const rows=Math.ceil(V.length/(small?4:3));for(let r=0;r<rows;r++){const y=(small?72+r*36:78+r*46)+TR+(small?11:12);rect(190,y,280,5,PAL.ink);rect(190,y,278,3,"#a8743e");rect(190,y+3,278,2,"#5a3a26")}V.forEach((it,i)=>{const p=shelfPos(i),on=S.i===i,own=SAVE.owned[it.k],lift=on?-3-Math.sin(T*5)*1.5:0,x=p.x,y=p.y+lift;
  if(on){g.globalAlpha=.3;circ(x,y,TR+4,"#ffe2a0");g.globalAlpha=1}
  circ(x,y,TR,PAL.ink);circ(x,y,TR-1,own?"#5a4a44":on?"#fff3dc":PAL.ivory);circ(x,y,TR-4,own?"#3a2e2c":it.t==="wep"?"#2d4f55":"#4a3550");itemIcon(it.k,x,y,small?1:1.2);if(it.ch2&&!own){rect(x+TR-8,y-TR,10,8,PAL.red);txt("新",x+TR-3,y-TR-3,{c:"#fff",align:"center",shadow:false})}
  if(on){g.strokeStyle=PAL.gold;g.lineWidth=2;g.beginPath();g.arc(x,y,TR+1,0,7);g.stroke();if(Math.sin(T*4)>.6){rect(x+8,y-14,2,2,"#fff");rect(x+7,y-13,4,1,"#fff")}}
  // 价签
  const tw=own?30:24;rect(x-tw/2,y+TR-1,tw,12,PAL.ink);rect(x-tw/2+1,y+TR,tw-2,10,own?"#3a3342":"#e9dcc0");if(own)txt("已有",x,y+TR-1,{c:"#9aa3ad",align:"center",shadow:false});else{coinIcon(x-6,y+TR+5,3);txt(String(it.p),x+5,y+TR-1,{c:PAL.ink,align:"center",shadow:false})}
  if(S.sold===i&&S.soldT>0){const k=easeOB(clamp((1.2-S.soldT)/.25,0,1));g.save();g.translate(x,y);g.rotate(-.3);g.scale(k*1.3,k*1.3);rect(-16,-7,32,14,PAL.red);rect(-15,-6,30,12,"#fff3dc");txt("售出",0,-6,{c:PAL.red,align:"center",shadow:false});g.restore()}
  S.rects.push({x:x-18,y:y-18,w:36,h:46,f:()=>{if(S.i===i)buy(i);else{S.i=i;SFX.ui();keeperSay(ITEM_SAY[it.k]||"",2)}}})});
 // 说明卡
 const it=V[S.i]||V[0],own=SAVE.owned[it.k],cx=190,cy=214,cw=280,ch=44;rect(cx+3,cy+4,cw,ch,"rgba(0,0,0,.35)");rect(cx-1,cy-1,cw+2,ch+2,PAL.ink);rect(cx,cy,cw,ch,PAL.ivory);rect(cx,cy,4,ch,it.t==="wep"?PAL.teal:PAL.deep);
 txt(it.n,cx+10,cy+4,{c:PAL.ink,shadow:false});rect(cx+12+it.n.length*12,cy+5,28,12,it.t==="wep"?PAL.teal:PAL.deep);txt(it.t==="wep"?"武器":"护符",cx+26+it.n.length*12,cy+5,{c:PAL.ivory,align:"center",shadow:false});
 txt(it.d,cx+10,cy+24,{c:"#6a5a6a",shadow:false});
 const bx=cx+cw-74,by=cy+8;if(own){rect(bx,by,66,28,"#3a3342");txt("已拥有",bx+33,by+8,{c:"#9aa3ad",align:"center",shadow:false})}
 else{const ok=SAVE.coins>=it.p;rect(bx,by+2,66,28,"rgba(0,0,0,.3)");rect(bx,by,66,28,PAL.ink);rect(bx+1,by+1,64,26,ok?PAL.red:"#6b5a5a");rect(bx+1,by+1,64,4,ok?"#e35a5f":"#7b6a6a");txt("买下",bx+22,by+8,{c:PAL.ivory,align:"center",shadow:false});coinIcon(bx+42,by+14,4);txt(String(it.p),bx+53,by+8,{c:PAL.gold,align:"center",shadow:false});SHOPUI.rects.push({x:bx,y:by,w:66,h:28,f:()=>buy(S.i)})}}
function eqDraw(){const S=SHOPUI,T=G.t;
 // 装备板
 rect(188,52,284,84,PAL.ink);rect(189,53,282,82,"#2b2433");txt("现在的装备",196,56,{c:"#f6d9c9"});
 SLOTN.forEach((nm,i)=>{const x=196+i*69,y=72,w=64,h=58,on=S.slot===i,v=SAVE.eq[SLOTK[i]];
  rect(x-1,y-1,w+2,h+2,on?PAL.gold:PAL.ink);rect(x,y,w,h,on?"#fff3dc":PAL.ivory);rect(x,y,w,13,i<2?PAL.teal:i===2?PAL.deep:PAL.red);txt(nm,x+w/2,y,{c:PAL.ivory,align:"center",shadow:false});
  circ(x+w/2,y+30,12,v?"#3a3342":"#ddd3c2");if(v)itemIcon(v,x+w/2,y+30,1.15);else txt("—",x+w/2,y+24,{c:"#b9a99a",align:"center",shadow:false});
  txt(itemName(v),x+w/2,y+44,{c:PAL.ink,align:"center",shadow:false});
  if(on&&S.row===0&&Math.sin(T*8)>-.3){g.fillStyle=PAL.gold;g.beginPath();g.moveTo(x+w/2-5,y+h+4);g.lineTo(x+w/2+5,y+h+4);g.lineTo(x+w/2,y+h+9);g.fill()}
  S.rects.push({x,y,w,h,f:()=>{S.slot=i;S.row=1;S.opt=Math.max(0,eqItems(i).indexOf(SAVE.eq[SLOTK[i]]));SFX.ui()}})});
 // 可换的东西
 const opts=eqItems(S.slot);rect(188,146,284,56,PAL.ink);rect(189,147,282,54,"#3a2a2e");txt(SLOTN[S.slot]+" 可以换成：",196,150,{c:"#f6d9c9"});
 opts.forEach((v,i)=>{const x=210+i*44,y=182,cur=SAVE.eq[SLOTK[S.slot]]===v,on=S.row===1&&S.opt===i;circ(x,y,16,on?PAL.gold:PAL.ink);circ(x,y,14,cur?"#4a3a50":"#3a3342");if(v)itemIcon(v,x,y,1.1);else txt("空",x,y-6,{c:"#9a8a8a",align:"center",shadow:false});
  if(cur){rect(x+6,y-16,10,10,PAL.ink);rect(x+7,y-15,8,8,"#2f8a4a");txt("✓",x+11,y-17,{c:"#fff",align:"center",size:12,shadow:false})}
  S.rects.push({x:x-16,y:y-16,w:32,h:32,f:()=>{S.row=1;S.opt=i;equip(S.slot,v)}})});
 if(opts.length<=1)txt("在货架上买到新东西，这里就能换",330,176,{c:"#9a8a8a",align:"center"});
 // 说明卡
 const v=S.row===1?opts[S.opt]:SAVE.eq[SLOTK[S.slot]],cx=190,cy=212,cw=280,ch=44;rect(cx+3,cy+4,cw,ch,"rgba(0,0,0,.35)");rect(cx-1,cy-1,cw+2,ch+2,PAL.ink);rect(cx,cy,cw,ch,PAL.ivory);
 txt(itemName(v),cx+10,cy+4,{c:PAL.ink,shadow:false});txt(itemDesc(v),cx+10,cy+24,{c:"#6a5a6a",shadow:false})}

function itemIcon(k,x,y,s=1){if(!k)return;g.save();g.translate(x,y);g.scale(s,s);
 if(k==="pea")pball(0,0,5,"#fffbe8");else if(k==="spread")[-6,0,6].forEach(d=>pball(d,d*.4,3,"#ffe27a"));else if(k==="homing"){pball(0,0,5,"#a9e6ff");rect(-1,-1,2,2,"#fff")}
 else if(k==="bottle"){rect(-4,-8,8,16,"#160f1c");rect(-3,-7,6,14,"#f4f1e6");rect(-3,-7,6,4,"#ff8fc8")}
 else if(k==="heart"){g.fillStyle="#160f1c";g.beginPath();g.arc(-3,-2,5,0,7);g.arc(3,-2,5,0,7);g.fill();g.beginPath();g.moveTo(-8,0);g.lineTo(0,9);g.lineTo(8,0);g.fill();g.fillStyle=PAL.red;g.beginPath();g.arc(-3,-2,4,0,7);g.arc(3,-2,4,0,7);g.fill();g.beginPath();g.moveTo(-7,0);g.lineTo(0,8);g.lineTo(7,0);g.fill()}
 else if(k==="dbl"){for(const d of[-5,4]){g.fillStyle=PAL.ivory;g.beginPath();g.moveTo(-6,d);g.lineTo(0,d-6);g.lineTo(6,d);g.fill()}}
 else if(k==="dashInv"){for(let i=0;i<3;i++)circ(-5+i*5,0,5-i,i?"#d9d2c6":"#fff")}
 else if(k==="magnet"){rect(-7,-7,4,12,PAL.red);rect(3,-7,4,12,PAL.red);rect(-7,3,14,4,PAL.red);rect(-7,-7,4,3,"#fff");rect(3,-7,4,3,"#fff")}
 else if(k==="smile"){circ(0,0,8,"#160f1c");circ(0,0,7,PAL.gold);rect(-3,-3,2,2,"#160f1c");rect(2,-3,2,2,"#160f1c");rect(-3,2,6,1,"#160f1c");rect(-4,1,1,1,"#160f1c");rect(3,1,1,1,"#160f1c")}
 else if(k==="fastEX"){rect(-4,-8,8,16,"#160f1c");rect(-3,-7,6,14,PAL.teal);rect(-3,-2,6,3,PAL.gold)}
 else if(k==="ice"){g.fillStyle="#1d1a22";g.beginPath();g.moveTo(8,0);g.lineTo(-7,-4);g.lineTo(-7,4);g.fill();g.fillStyle="#bfe4ff";g.beginPath();g.moveTo(7,0);g.lineTo(-6,-3);g.lineTo(-6,3);g.fill()}
 else if(k==="flame"){circ(0,2,6,"#e8602a");circ(0,0,4,"#ffb04a");circ(0,-2,2,"#fff3c4")}
 else if(k==="scarf"){rect(-7,-4,14,5,PAL.red);rect(-7,-4,14,1,"#e35a5f");rect(2,1,4,7,PAL.red);rect(2,6,4,2,"#f3ead6")}
 else if(k==="boots"){rect(-6,-6,6,10,"#5a3a30");rect(-6,2,9,4,"#3a2a22");rect(-6,-6,6,2,"#e8602a")}
 else if(k==="freeze"){circ(0,0,7,"#bfe4ff");for(let i=0;i<6;i++){const a=i*1.047;rect(Math.cos(a)*5-1,Math.sin(a)*5-1,2,2,"#fff")}}
 else if(k==="beam"){rect(-9,-3,18,6,"#ffb84d");rect(-9,-2,18,4,"#fff3c4")}
 else if(k==="andi"&&SP.npc_andi)spr(SP.npc_andi,0,9,{sx:.45,sy:.45});
 else{rect(-6,-1,12,2,"#8b8090")}g.restore()}

/* ================= 三选一祝福界面 ================= */
function blessDraw(t){rect(0,0,VW,VH,"rgba(20,16,26,.82)");txt("挑一个祝福带走",VW/2,18,{c:PAL.gold,align:"center",size:24,thick:true});
 txt(`都是小小的加成 · 最多带 5 个 · 被打倒就散了（现在 ${SAVE.bless.length}/5）`,VW/2,46,{c:PAL.mist,align:"center"});
 MENU.rects=[];R.picks.forEach((p,i)=>{const w=128,h=150,x=VW/2-((w+12)*3-12)/2+i*(w+12),k=easeOB(clamp((t-i*.08)/.3,0,1)),on=i===MENU.i;const y=72+(1-k)*60-(on?6:0);g.globalAlpha=clamp(k,0,1);
  panel(x,y,w,h,on?"#fff8e6":PAL.ivory,on?PAL.red:PAL.ink);rect(x+6,y+6,w-12,56,RARC[p.r]);txt(RARN[p.r],x+w/2,y+10,{c:"#fff",align:"center",shadow:false});
  // 一张小牌面图案
  g.save();g.translate(x+w/2,y+40);for(let j=0;j<8;j++){g.rotate(.785);rect(-1,4,2,10,"rgba(255,255,255,.35)")}g.restore();circ(x+w/2,y+40,9,"#fff");circ(x+w/2,y+40,6,RARC[p.r]);
  txt(p.n,x+w/2,y+70,{c:PAL.ink,align:"center",size:12,shadow:false});wrap(p.d,9).forEach((l,j)=>txt(l,x+w/2,y+92+j*15,{c:PAL.deep,align:"center",shadow:false}));
  MENU.rects.push({x,y,w,h,i});g.globalAlpha=1});
 txt("左右选择 · 跳确认（手机直接点）",VW/2,VH-20,{c:PAL.mist,align:"center"})}
