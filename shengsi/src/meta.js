/* ============ 存档、商店、装备、出海祝福、对话 ============
   战力体系（照茶杯头）：
   - 永久：奶蛙币在安迪小卖部买武器、护符；大招从神龛试炼拿。装备栏 = 两把枪 + 一个护符 + 一个大招
   - 局内（肉鸽）：打赢一关从三个「祝福」里挑一个，都是小小的加成，最多带 5 个；
     倒下就全散了（Boss 打过的记录、钱、装备都不会丢）
   奶蛙币来源：Boss 首杀 3 枚、第一次拿 A 以上再 1 枚、第一次带塔况打赢再 1 枚；跑酷关每关藏 5 枚；
   地图上藏着 12 枚；NPC 的小委托 */
var SAVE=null;
const SAVE_KEY="nwy_save1";
function defSave(){return{v:1,coins:0,owned:{pea:1,beam:1},eq:{w1:"pea",w2:null,charm:null,sup:"beam"},cleared:{},best:{},gotA:{},modWin:{},found:{},quest:{},talked:{},bless:[],pos:null,ctrl:null,seenTip:{}}}
function loadMeta(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||"null");SAVE=Object.assign(defSave(),s||{})}catch(e){SAVE=defSave()}
 for(const k of["owned","eq","cleared","best","gotA","modWin","found","quest","talked","seenTip"])SAVE[k]=Object.assign(defSave()[k],SAVE[k]||{});if(!Array.isArray(SAVE.bless))SAVE.bless=[]}
function saveMeta(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE))}catch(e){}}
loadMeta();

/* ---------- 商店货架 ---------- */
const SHOP=[
 {k:"spread",t:"wep",n:"散弹蛙",p:5,d:"近距离扇形散射，贴脸伤害最高"},
 {k:"homing",t:"wep",n:"追踪泡泡",p:5,d:"自己找目标，伤害偏低，跑酷关好用"},
 {k:"bottle",t:"wep",n:"回旋奶瓶",p:6,d:"飞出去再飞回来，一路穿透"},
 {k:"heart",t:"charm",n:"多一颗心",p:3,d:"生命 +1，但伤害 -5%"},
 {k:"dbl",t:"charm",n:"二段跳",p:4,d:"空中还能再跳一次"},
 {k:"dashInv",t:"charm",n:"烟雾冲刺",p:4,d:"冲刺的时候变成一团烟，子弹穿身而过"},
 {k:"magnet",t:"charm",n:"弹反磁铁",p:3,d:"弹反的判定范围变大"},
 {k:"smile",t:"charm",n:"笑一笑",p:4,d:"受伤时 25% 机率笑着躲开"},
 {k:"fastEX",t:"charm",n:"能量饮料",p:4,d:"EX 能量涨得快 40%"}];
const SUPERS={beam:{n:"奶泡光柱",d:"一道横扫全场的大光柱"},andi:{n:"安迪来帮忙",d:"安迪飞过来，6 秒里一直帮你打（神龛试炼的奖励）"}};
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
 if(!SAVE.cleared[stage]){SAVE.cleared[stage]=1;if(!S.kind){c+=3;out.push("第一次打败 "+S.boss+"：+3")}}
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
 if(k==="andi"){const n=Object.keys(cl).filter(s=>!STAGES[s].kind).length;
  const L=first?["你醒啦，小奶蛙！这里是奶黄岛。","岛上有四个大家伙：风暴海的船长、水墨山上的雷霆奶蛙、雾山的岩甲守卫……还有一个，我只听过传说。","打赢一关，就能从三个祝福里挑一个带在身上。不过——被打倒的话，祝福就散了。","奶蛙币拿来我店里换枪和护符，地图上也藏着不少。累了随时回来烤烤火。"]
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

/* ================= 安迪小卖部 + 装备 ================= */
const SHOPUI={on:false,tab:0,i:0,t:0,eqSlot:0,msg:"",msgT:0};
function shopOpen(tab){SHOPUI.on=true;SHOPUI.tab=tab||0;SHOPUI.i=0;SHOPUI.t=0;SHOPUI.eqSlot=0;MUS.set("shop");SFX.door()}
function shopClose(){SHOPUI.on=false;MUS.set("map");SFX.door()}
function eqItems(slot){if(slot<2)return["pea","spread","homing","bottle"].filter(k=>SAVE.owned[k]);if(slot===2)return[null].concat(SHOP.filter(s=>s.t==="charm"&&SAVE.owned[s.k]).map(s=>s.k));return Object.keys(SUPERS).filter(k=>SAVE.owned[k])}
function shopStep(dt){if(!SHOPUI.on)return false;const S=SHOPUI;S.t+=dt;S.msgT=Math.max(0,S.msgT-dt);
 if(PR.back){shopClose();return true}
 if(PR.swap||PR.lock){S.tab=1-S.tab;S.i=0;SFX.ui()}
 const n=S.tab===0?SHOP.length:4;
 if(S.tab===0){if(PR.r){S.i=(S.i+1)%n;SFX.ui()}if(PR.l){S.i=(S.i+n-1)%n;SFX.ui()}if(PR.d){S.i=Math.min(n-1,S.i+3);SFX.ui()}if(PR.u){S.i=Math.max(0,S.i-3);SFX.ui()}if(PR.jump||PR.start){consume("jump");buy(SHOP[S.i])}}
 else{if(PR.d){S.i=(S.i+1)%4;SFX.ui()}if(PR.u){S.i=(S.i+3)%4;SFX.ui()}if(PR.r||PR.l||PR.jump){consume("jump");cycleEq(S.i,PR.l?-1:1)}}
 if(TAP){const t=TAP;TAP=null;for(const r of S.rects||[])if(t.x>=r.x&&t.x<=r.x+r.w&&t.y>=r.y&&t.y<=r.y+r.h){r.f();break}}
 return true}
function buy(it){const S=SHOPUI;if(SAVE.owned[it.k]){S.msg="已经有了，去「装备」里换上吧";S.msgT=1.6;SFX.tele();return}
 if(SAVE.coins<it.p){S.msg=`奶蛙币不够（还差 ${it.p-SAVE.coins} 枚）`;S.msgT=1.6;SFX.tele();return}
 SAVE.coins-=it.p;SAVE.owned[it.k]=1;
 // 买了自动装上空位
 if(it.t==="wep"&&!SAVE.eq.w2)SAVE.eq.w2=it.k;if(it.t==="charm"&&!SAVE.eq.charm)SAVE.eq.charm=it.k;
 saveMeta();SFX.kaching();S.msg=`买下了「${it.n}」！`;S.msgT=1.8;vox("andi",.6,1.1)}
function cycleEq(slot,dir){const items=eqItems(slot);const key=["w1","w2","charm","sup"][slot];let i=items.indexOf(SAVE.eq[key]);if(slot===1&&!items.includes(null))items.unshift(null),i=items.indexOf(SAVE.eq[key]);
 i=(i+dir+items.length)%items.length;let v=items[i];if(slot<2){const other=SAVE.eq[slot?"w1":"w2"];if(v&&v===other){i=(i+dir+items.length)%items.length;v=items[i]}}if(slot===0&&!v)v="pea";SAVE.eq[key]=v;saveMeta();SFX.ui()}
function itemIcon(k,x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);
 if(k==="pea")pball(0,0,5,"#fffbe8");else if(k==="spread")[-6,0,6].forEach(d=>pball(d,d*.4,3,"#ffe27a"));else if(k==="homing"){pball(0,0,5,"#a9e6ff");rect(-1,-1,2,2,"#fff")}
 else if(k==="bottle"){rect(-4,-8,8,16,"#160f1c");rect(-3,-7,6,14,"#f4f1e6");rect(-3,-7,6,4,"#ff8fc8")}
 else if(k==="heart"){g.fillStyle="#160f1c";g.beginPath();g.arc(-3,-2,5,0,7);g.arc(3,-2,5,0,7);g.fill();g.beginPath();g.moveTo(-8,0);g.lineTo(0,9);g.lineTo(8,0);g.fill();g.fillStyle=PAL.red;g.beginPath();g.arc(-3,-2,4,0,7);g.arc(3,-2,4,0,7);g.fill();g.beginPath();g.moveTo(-7,0);g.lineTo(0,8);g.lineTo(7,0);g.fill()}
 else if(k==="dbl"){for(const d of[-5,4]){g.fillStyle=PAL.ivory;g.beginPath();g.moveTo(-6,d);g.lineTo(0,d-6);g.lineTo(6,d);g.fill()}}
 else if(k==="dashInv"){for(let i=0;i<3;i++)circ(-5+i*5,0,5-i,i?"#d9d2c6":"#fff")}
 else if(k==="magnet"){rect(-7,-7,4,12,PAL.red);rect(3,-7,4,12,PAL.red);rect(-7,3,14,4,PAL.red);rect(-7,-7,4,3,"#fff");rect(3,-7,4,3,"#fff")}
 else if(k==="smile"){circ(0,0,8,"#160f1c");circ(0,0,7,PAL.gold);rect(-3,-3,2,2,"#160f1c");rect(2,-3,2,2,"#160f1c");rect(-3,2,6,1,"#160f1c");rect(-4,1,1,1,"#160f1c");rect(3,1,1,1,"#160f1c")}
 else if(k==="fastEX"){rect(-4,-8,8,16,"#160f1c");rect(-3,-7,6,14,PAL.teal);rect(-3,-2,6,3,PAL.gold)}
 else if(k==="beam"){rect(-9,-3,18,6,"#ffb84d");rect(-9,-2,18,4,"#fff3c4")}
 else if(k==="andi"&&SP.npc_andi)spr(SP.npc_andi,0,9,{sx:.45,sy:.45});
 else{rect(-6,-1,12,2,"#8b8090")}g.restore()}
function shopDraw(){if(!SHOPUI.on)return;const S=SHOPUI;S.rects=[];const k=easeOB(clamp(S.t/.25,0,1));
 // 木头小店背景
 rect(0,0,VW,VH,"#2b1a1a");for(let x=0;x<VW;x+=30){rect(x,0,29,VH,"#4a2c22");rect(x+29,0,1,VH,"#2b1a1a")}
 rect(0,0,VW,24,"#160f1c");for(let i=0;i<16;i++)rect(i*30,24,30,10,i%2?PAL.red:PAL.ivory);rect(0,34,VW,2,"#160f1c");
 txt("安迪小卖部",VW/2,4,{c:PAL.gold,align:"center",size:12});
 // 安迪站在柜台后面
 if(SP.npc_andi)spr(SP.npc_andi,62,VH-56+Math.sin(G.t*2)*2,{sx:1.9,sy:1.9});rect(0,VH-62,128,62,"#160f1c");rect(2,VH-60,124,58,"#8a5a3a");rect(2,VH-60,124,4,"#a8743e");
 txt(S.msgT>0?S.msg:S.tab===0?"想要什么？":"换装备吧！",64,VH-48,{c:PAL.ivory,align:"center"});
 // 钱
 panel(10,42,110,20,PAL.ink,PAL.gold);txt("奶蛙币 "+SAVE.coins,65,45,{c:PAL.gold,align:"center",shadow:false});
 // 分页
 ["买东西","装备"].forEach((s,i)=>{const x=140+i*76,y=42,on=S.tab===i;rect(x,y,70,20,PAL.ink);rect(x+1,y+1,68,18,on?PAL.red:"#5a3a2c");txt(s,x+35,y+4,{c:on?PAL.ivory:"#d9c9a8",align:"center",shadow:false});S.rects.push({x,y,w:70,h:20,f:()=>{S.tab=i;S.i=0;SFX.ui()}})});
 {const x=VW-62,y=42;rect(x,y,52,20,PAL.ink);rect(x+1,y+1,50,18,"#5a3a2c");txt("离开",x+26,y+4,{c:PAL.ivory,align:"center",shadow:false});S.rects.push({x,y,w:52,h:20,f:()=>shopClose()})}
 g.save();g.translate(VW/2,VH/2);g.scale(k,k);g.translate(-VW/2,-VH/2);
 if(S.tab===0){SHOP.forEach((it,i)=>{const col=i%3,row=Math.floor(i/3),x=140+col*112,y=70+row*62,w=104,h=56,on=S.i===i,own=SAVE.owned[it.k];
   rect(x-2,y-2,w+4,h+4,on?PAL.gold:PAL.ink);rect(x,y,w,h,own?"#3a3330":PAL.ivory);rect(x,y,w,14,it.t==="wep"?PAL.teal:PAL.deep);txt(it.t==="wep"?"武器":"护符",x+4,y+1,{c:PAL.ivory,shadow:false});
   txt(own?"已拥有":it.p+" 币",x+w-4,y+1,{c:own?"#9aa3ad":PAL.gold,align:"right",shadow:false});itemIcon(it.k,x+16,y+32,1.2);txt(it.n,x+34,y+26,{c:own?"#9aa3ad":PAL.ink,shadow:false});if(on)txt(own?"✓ 已买":"按跳购买",x+34,y+40,{c:own?"#9aa3ad":PAL.red,shadow:false});
   S.rects.push({x,y,w,h,f:()=>{if(S.i===i)buy(it);else{S.i=i;SFX.ui()}}})});
  const it=SHOP[S.i];txt("「"+it.n+"」"+it.d,VW/2+64,VH-22,{c:PAL.ivory,align:"center"})}
 else{const slots=[["武器 1","w1"],["武器 2","w2"],["护符","charm"],["大招","sup"]];
  slots.forEach(([nm,key],i)=>{const x=150,y=72+i*44,w=300,h=38,on=S.i===i,v=SAVE.eq[key];rect(x-2,y-2,w+4,h+4,on?PAL.gold:PAL.ink);rect(x,y,w,h,PAL.ivory);rect(x,y,64,h,PAL.deep);txt(nm,x+32,y+12,{c:PAL.ivory,align:"center",shadow:false});
   const nmv=v?(WEAP[v]?WEAP[v].n:CHARMN[v]||(SUPERS[v]&&SUPERS[v].n)):"（空）";itemIcon(v,x+84,y+19,1.1);txt(nmv,x+100,y+5,{c:PAL.ink,shadow:false});
   const dd=v?(WEAP[v]?WEAP[v].d:(SHOP.find(s=>s.k===v)||{}).d||(SUPERS[v]&&SUPERS[v].d)):"在商店买到以后可以装上";txt(dd.slice(0,16),x+100,y+21,{c:"#6a5a6a",shadow:false});
   txt("◀ ▶",x+w-26,y+12,{c:on?PAL.red:"#b9a99a",align:"center",shadow:false});S.rects.push({x,y,w,h,f:()=>{S.i=i;cycleEq(i,1)}})});
  txt("上下选格子，左右换东西（手机：点格子换下一个）",VW/2+64,VH-22,{c:PAL.mist,align:"center"})}
 g.restore()}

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
