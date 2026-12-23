/* ============ 主流程 ============
   主页 → 第 1 战（开场字卡）→ 击倒 → 结算 → 三选一 → 第 2 战 → 通关
   死了：老式横版射击式进度条，可以重打这一战（样章方便试手感），也可以回主页 */
const STAGES={
 sea:{place:"海底神殿",boss:"深海守卫",init(mod){stageReset();B=newBoss(mod)},update:dt=>bossUpdate(dt),back(){stageDrawBack()},mid(){dockDraw()},bossD(){bossDraw()},front(){seaFront()},rain:1,song:"sea",
  lines:{i0:"谁在吵？",i1:"这座神殿，我守了三千年。",p2:"看清楚，我有多大。",p3:"把海，还给海。",ko:"……好听。再吹一遍。"},voice:["laugh3",.75]},
 rock:{place:"雾山遗迹",boss:"岩甲守卫",init(mod){rockReset();B=newBoss3(mod)},update:dt=>rockUpdate(dt),back(){rockBack()},mid(){rockGround()},bossD(){rockBossDraw()},front(){rockFront()},rain:0,song:"rock",
  lines:{i0:"……又一个想上山的。",i1:"遗迹由我守着，回去吧！",p2:"雾起！",p3:"这身铠甲……碍事！",ko:"好……你上山吧……"},voice:["gaga",.7]},
 cup:{place:"宝藏岛",boss:"茶杯精",init(mod){cupReset();B=newBoss4(mod)},update:dt=>cupUpdate(dt),back(){cupBack()},mid(){cupGround()},bossD(){cupBossDraw()},front(){cupFront()},rain:0,song:"cup",
  lines:{i0:"哎呀，有客人！",i1:"喝完这壶茶再走吧～",p2:"给你续杯！",p3:"水——开——啦！",ko:"……茶、茶凉了……"},voice:["laugh2",.7]},
 rg1:{place:"奶泡港·屋顶",boss:"冲到终点！",kind:"run",init(){rgReset("rg1");B=newRun("rg1")},update:dt=>rgUpdate(dt),back(){rgBack()},mid(){rgGround()},bossD(){rgBossDraw()},front(){rgFront()},hud(){rgHud()},rain:0,song:"rungun",koTxt:"到 终 点 ！"},
 rg2:{place:"樱花林·蘑菇小径",boss:"冲到终点！",kind:"run",init(){rgReset("rg2");B=newRun("rg2")},update:dt=>rgUpdate(dt),back(){rgBack()},mid(){rgGround()},bossD(){rgBossDraw()},front(){rgFront()},hud(){rgHud()},rain:0,song:"rungun",koTxt:"到 终 点 ！"},
 shrine:{place:"奶蛙神龛",boss:"弹反试炼",kind:"trial",noShoot:1,init(){shrineReset();B=newShrine()},update:dt=>shrineUpdate(dt),back(){shrineBack()},mid(){shrineGround()},bossD(){shrineBossDraw()},front(){shrineFront()},rain:0,song:"shrine",koTxt:"试 炼 成 功 ！"},
 snow:{place:"极光雪原",boss:"雪王",ch:2,ice:1,init(mod){snowReset();B=newBoss5(mod)},update:dt=>snowUpdate(dt),back(){snowBack()},mid(){snowGround()},bossD(){snowBossDraw()},front(){snowFront()},rain:0,song:"snow",
  lines:{i0:"哈哈哈！谁敢踩我的冰原？",i1:"本王的冰面，你站得稳吗？",p2:"刮风啦——！",p3:"看本王滚死你！",ko:"本、本王的王冠……"},voice:["laugh1",.7]},
 lava:{place:"岩浆峡谷",boss:"熔岩奶蛙",ch:2,init(mod){lavaReset();B=newBoss7(mod)},update:dt=>lavaUpdate(dt),back(){lavaBack()},mid(){lavaGround()},bossD(){lavaBossDraw()},front(){lavaFront()},rain:0,song:"lava",
  lines:{i0:"咕嘟……咕嘟……",i1:"岩浆要涨啦！你往哪跑？",p2:"再涨一点！",p3:"我在下面等你～",ko:"……凉、凉了……"},voice:["laugh3",.8]},
 icedrag:{place:"冰宫",boss:"冰龙奶蛙",ch:2,init(mod){dragReset();B=newBoss6(mod)},update:dt=>dragUpdate(dt),back(){dragBack()},mid(){dragGround()},bossD(){dragBossDraw()},front(){dragFront()},rain:0,song:"icedrag",
  lines:{i0:"……冷吗？",i1:"在我的冰宫里，连时间都会冻住。",p2:"整座宫殿，都给我结冰！",p3:"绝——对——零——度。",ko:"……冰，化了……"},voice:["gaga",.6]},
 forge:{place:"火山熔炉",boss:"黑龙奶蛙",ch:2,init(mod){dragReset();B=newBoss8(mod)},update:dt=>dragUpdate(dt),back(){dragBack()},mid(){dragGround()},bossD(){dragBossDraw()},front(){dragFront()},rain:0,song:"forge",
  lines:{i0:"冰和火……都是我的。",i1:"打得赢雪王和熔岩？那又怎样。",p2:"再快一点！",p3:"冰火一起来！",ko:"……这熔炉……归你了……"},voice:["laugh3",.6]},
 rg3:{place:"冰川滑道",boss:"冲到终点！",kind:"run",ch:2,ice:1,init(){rgReset("rg3");B=newRun("rg3")},update:dt=>rgUpdate(dt),back(){rgBack()},mid(){rgGround()},bossD(){rgBossDraw()},front(){rgFront()},hud(){rgHud()},rain:0,song:"rungun",koTxt:"到 终 点 ！"},
 rg4:{place:"火山矿车",boss:"冲到终点！",kind:"run",ch:2,init(){rgReset("rg4");B=newRun("rg4")},update:dt=>rgUpdate(dt),back(){rgBack()},mid(){rgGround()},bossD(){rgBossDraw()},front(){rgFront()},hud(){rgHud()},rain:0,song:"lava",koTxt:"到 终 点 ！"},
 shrine2:{place:"冰火神龛",boss:"弹反连跳",kind:"trial",noShoot:1,ch:2,init(){shrine2Reset();B=newShrine2()},update:dt=>shrine2Update(dt),back(){shrine2Back()},mid(){shrine2Ground()},bossD(){},front(){shrine2Front()},rain:0,song:"shrine",koTxt:"试 炼 成 功 ！"},
 tut:{place:"新手岛",boss:"安迪的训练",kind:"tut",init(){tutReset();B=newTut()},update:dt=>tutUpdate(dt),back(){tutBack()},mid(){tutGround()},bossD(){tutBoss()},front(){tutFront()},rain:0,song:"map",koTxt:"毕 业 ！"},
 ink:{place:"水墨山河",boss:"雷霆奶蛙",init(mod){inkReset();B=newBoss2(mod)},update:dt=>inkUpdate(dt),back(){inkBack()},mid(){inkGround()},bossD(){inkBossDraw()},front(){inkFront()},rain:0,song:"ink",
  lines:{i0:"这片山水，由我守着！",i1:"想过去？先挨我一道雷！",p2:"泼墨！",p3:"雷云，来！",ko:"……好、好雷……"},voice:["gaga",.8]}};
const MODS={wind:{n:"狂风（子弹会被吹偏）"},rage:{n:"暴怒（Boss 更快更硬）"},fog:{n:"浓雾（看不太远）"}};
const DEAD_LINES=["别灰心，粉色的可以拍飞哦","差一点点！","奶蛙从不认输","深呼吸，再来一次","看准预警线再动"];
let R=null;
function newRunState(){R={fight:1,cur:"sea",fmods:[null],mods:{},maxhp:3,weps:["pea"],ex0:0,b:{},sup:"beam",quip:pick(QUIPS),deadLine:"",last:null,picks:[],lost:0}}
function startFight(key){key=key||R.cur;R.cur=key;const S=STAGES[key];PB.length=0;EB.length=0;FX.length=0;CAM.x=0;CAM.W=0;CAM.auto=0;S.init(R.fmods[0]);applyDiff(S);buildLoadout();P=newPlayer(R);P.x=S.kind==='run'?60:R.cur==='shrine2'?36:TOUCH.on?110:70;P.y=R.cur==='shrine2'?200:FLOOR;P.shield=R.b.shield||0;R.quip=pick(QUIPS);
 G.mode="intro";G.mt=0;G.fightT=0;G.say=null;G.sayPh=1;if(S.voice)setTimeout(()=>vox(S.voice[0],S.voice[1],.85),250);MUS.set(S.song||"sea",1);MENU.i=0}
/* 难度：在每个 Boss 原来的数值上整体加码（血更厚、出招更快）；第二章再加一档 */
const DIFF={hp:1.4,spd:1.22,ch2hp:1.15,ch2spd:1.08};
function applyDiff(S){if(!B)return;if(!S.kind){const c2=S.ch===2;B.max=Math.round(B.max*DIFF.hp*(c2?DIFF.ch2hp:1));B.hp=B.max;B.spd=(B.spd||1)*DIFF.spd*(c2?DIFF.ch2spd:1)}}
function playerDie(){G.mode="dead";G.mt=0;R.deadLine=pick(DEAD_LINES);R.lost=SAVE.bless.length;SAVE.bless=[];saveMeta();SFX.die();MUS.set("none");MENU.i=0;slowmo(.3,.6)}
function winFight(){const S=STAGES[R.cur],st=P.stats,time=G.fightT,gr=gradeOf(st,time,P.hp);const set=settle(R.cur,gr.gr,R.fmods[0]);const lines=set.out.slice();
 if(S.kind==="run"){const n=RG.coins.filter(c=>c.got).length;lines.unshift(`这关的奶蛙币 ${n}/5（拿到当场就存好了）`)}
 if(R.cur==="shrine"&&!SAVE.owned.andi){SAVE.owned.andi=1;SAVE.eq.sup="andi";saveMeta();lines.push("学会新大招「安迪来帮忙」，已经装上！")}
 if(R.cur==="shrine2"&&!SAVE.owned.freeze){SAVE.owned.freeze=1;SAVE.eq.sup="freeze";saveMeta();lines.push("学会新大招「冰冻时间」，已经装上！")}
 R.last={stage:R.cur,time,hp:P.hp,st,gr,coins:set.c,lines};G.mode="result";G.mt=0;MENU.i=0;MUS.set("none");SFX.win();setTimeout(()=>{if(G.mode==="result"||G.mode==="pick")MUS.set("shop")},2600);vox("laugh1",.9)}
function go(mode){G.mode=mode;G.mt=0;MENU.i=0}

/* ---------- 每个逻辑步 ---------- */
function step(dt){G.mt+=dt;
 switch(G.mode){
  case"title":{const r=menuInput();if(r===0){chartEnter();vox("andi",.8)}else if(r===1)go("help");break}
  case"chart":chartStep(dt);break;
  case"map":mapStep(dt);break;
  case"sea":seaStep(dt);break;
  case"help":if(PR.jump||PR.start||TAP){TAP=null;consume("jump");go("title")}break;
  case"intro":{STAGES[B.id].update(dt);{const L=STAGES[B.id].lines;if(L)G.say={s:G.mt<1.5?L.i0:L.i1,t:.3}}playerUpdate(dt);fxUpdate(dt);if(G.mt>1.6&&!G.rd){G.rd=1;SFX.ready()}if(G.mt>2.4&&!G.gd){G.gd=1;SFX.go();shake(4)}if(G.mt>3.1){G.rd=G.gd=0;G.mode="fight";B.state="fight";B.t=0}break}
  case"fight":{G.fightT+=dt;{const L=STAGES[B.id].lines;if(L&&B.phase!==G.sayPh){G.sayPh=B.phase;if(L["p"+B.phase])G.say={s:L["p"+B.phase],t:2.2}}}if(G.say)G.say.t-=dt;if(PR.back){go("pause");break}STAGES[B.id].update(dt*(P&&P.freezeT>0?.35:1)*(B.chill?1-B.chill*.25:1));if(B.chill)B.chill=Math.max(0,B.chill-dt*.12);playerUpdate(dt);bulletsUpdate(dt);fxUpdate(dt);break}
  case"ko":{STAGES[B.id].update(dt);{const L=STAGES[B.id].lines;if(L&&G.mt>.6)G.say={s:L.ko,t:.3}}playerUpdate(dt);fxUpdate(dt);if(G.mt>3.2)winFight();break}
  case"dead":{fxUpdate(dt);if(G.mt>.8){const r=menuInput();if(r===0)startFight();else if(r===1)mapEnter(R.cur)}break}
  case"pause":{const r=menuInput();if(r===0||PR.back)G.mode="fight";else if(r===1)startFight();else if(r===2&&TOUCH.on){nextCtrl();SFX.ui()}else if(r===2||r===3)mapEnter(R.cur);break}
  case"result":{if(G.mt>1.9){const r=menuInput();if(r===0){if(STAGES[R.cur].kind==="trial"||STAGES[R.cur].kind==="tut"||SAVE.bless.length>=5)mapEnter(R.cur);else{R.picks=rollBless(!!R.fmods[0]);go("pick");MENU.i=1}}}break}
  case"pick":{const r=pickInput();if(r>=0){const p=R.picks[r];SAVE.bless.push(p.k);saveMeta();SFX.pick();mapEnter(R.cur);toast2("带上了祝福「"+p.n+"」："+p.d)}break}
  case"clear":{const r=G.mt>1?menuInput():-1;if(r===0){newRunState();mapEnter()}else if(r===1){go("title");MUS.set("title")}break}}
 TAP=null}

/* ---------- 画面 ---------- */
function render(){const m=G.mode;{const f=m==="fight"||m==="intro"||m==="ko",mp=(m==="map"&&!MAP.over||m==="sea"&&!OC.over&&!OC.hb)&&!SHOPUI.on&&!MAP.ask&&!DLG.on;const key=f+"|"+mp;if(document.body._f!==key){document.body._f=key;document.body.classList.toggle("nofight",!f&&!mp);document.body.classList.toggle("mapmode",mp)}}g.save();
 if(m==="title"){titleDraw(G.mt);g.restore();return}
 if(m==="help"){titleDraw(G.mt);helpDraw();g.restore();return}
 if(m==="map"){mapDraw();g.restore();return}
 if(m==="sea"){seaDraw();g.restore();return}
 if(m==="chart"){chartDraw();g.restore();return}
 if(m==="clear"&&!B){g.restore();return}
 const S=STAGES[B.id];
 // 震屏
 const sh=G.shake;g.translate(Math.round(rnd(-sh,sh)),Math.round(rnd(-sh,sh)));
 S.back();if(B.mod==="wind")rainDraw(1/60,B.wind||0,.25);
 g.save();g.translate(-Math.round(CAM.x),0);S.bossD();S.mid();drawBullets();drawPlayer();fxDraw();S.front();g.restore();if(S.hud)S.hud();
 if(B.mod==="fog"&&P){const gr=g.createRadialGradient(P.x,P.y-14,40,P.x,P.y-14,200);gr.addColorStop(0,"rgba(200,205,215,0)");gr.addColorStop(1,"rgba(200,205,215,.88)");g.fillStyle=gr;g.fillRect(-10,-10,VW+20,VH+20)}
 g.restore();
 // 胶片感：暗角 + 轻微扫描线（像素风下很淡）
 g.fillStyle=VIG;g.fillRect(0,0,VW,VH);
 if(G.flash>0){g.globalAlpha=Math.min(1,G.flash);rect(0,0,VW,VH,G.flashC);g.globalAlpha=1}
 if((m==="fight"||m==="intro"||m==="ko")&&G.say&&G.say.t>0)sayDraw(G.say.s);if(m==="fight"||m==="intro"||m==="ko")hud();if(P&&P.freezeT>0){g.globalAlpha=.18+.05*Math.sin(G.t*8);rect(0,0,VW,VH,"#bfe4ff");g.globalAlpha=1}
 if(m==="intro")introDraw(G.mt);if(m==="ko")koDraw(G.mt);if(m==="dead")deadDraw();if(m==="pause")pauseDraw();if(m==="result")resultDraw(G.mt);if(m==="pick")blessDraw(G.mt);if(m==="clear")clearDraw(G.mt);
 if(B&&B.state!=="intro"&&(m==="fight"||m==="ko")&&B.hp<B.max&&DEBUG)txt(Math.round(B.hp)+"/"+B.max,VW-6,20,{align:"right",c:"#fff"})}
const DEBUG=/debug/.test(location.search);
const VIG=(()=>{const v=g.createRadialGradient(VW/2,VH/2,VH*.45,VW/2,VH/2,VH*.95);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(10,6,16,.45)");return v})();

/* ---------- 主循环：固定步长 + 顿帧 + 慢动作 ---------- */
let acc=0,last=0;
function frame(now){requestAnimationFrame(frame);const raw=Math.min(.05,(now-last)/1000||0);last=now;G.dtR=raw*G.slow;pollInput();
 if(G.stop>0){G.stop-=raw;render();return}
 if(G.slowT>0){G.slowT-=raw;if(G.slowT<=0)G.slow=1}
 acc+=raw*G.slow;let n=0;while(acc>=STEP&&n<8){step(STEP);G.t+=STEP;acc-=STEP;n++;PR.jump=PR.shoot=PR.dash=PR.ex=PR.swap=PR.l=PR.r=PR.u=PR.d=PR.start=PR.back=false}
 G.shake=Math.max(0,G.shake-raw*30);G.flash=Math.max(0,G.flash-raw*2.5);render()}

/* ---------- 启动 ---------- */
(async()=>{G.mode="boot";g.fillStyle="#000";g.fillRect(0,0,VW,VH);
 await loadSprites([["isle_tut","assets/sea/tut.png"],["isle_harbor1","assets/sea/harbor1.png"],["isle_ink","assets/sea/ink.png"],["isle_sakura","assets/sea/sakura.png"],["isle_shrine","assets/sea/shrine.png"],["isle_ruin","assets/sea/ruin.png"],["isle_treasure","assets/sea/treasure.png"],["isle_harbor2","assets/sea/harbor2.png"],["isle_snow","assets/sea/snow.png"],["isle_glacier","assets/sea/glacier.png"],["isle_icepal","assets/sea/icepal.png"],["isle_volcano","assets/sea/volcano.png"],["isle_mine","assets/sea/mine.png"],["isle_split","assets/sea/split.png"],["isle_forge","assets/sea/forge.png"],["isle_circus","assets/sea/circus.png"],["isle_castle","assets/sea/castle.png"],["hero","assets/sp/hero_hd.webp",32],["world","assets/map/world.png"],["chart","assets/map/chart.png"],["world2","assets/map/world2.png"],["boss5","assets/sp/boss5.png"],["boss6","assets/sp/boss6.png"],["boss7","assets/sp/boss7.png"],["boss8","assets/sp/boss8.png"],["bg_snow","assets/bg/snow.png"],["bg_icepal","assets/bg/icepal.png"],["bg_lava","assets/bg/lava.png"],["bg_forge","assets/bg/forge2.webp"],["npc_snowman","assets/sp/npc/snowman.webp",40],["npc_icefish","assets/sp/npc/icefish.webp",40],["npc_smith","assets/sp/npc/smith.webp",40],["npc_station","assets/sp/npc/station.webp",40],["npc_wizard","assets/sp/npc/wizard.webp",40],["npc_spa","assets/sp/npc/spa.webp",40],["npc_andi","assets/sp/npc/andi.webp",40],["npc_fisher","assets/sp/npc/fisher.webp",40],["npc_keeper","assets/sp/npc/keeper.webp",40],["npc_miller","assets/sp/npc/miller.webp",40],["npc_wood","assets/sp/npc/wood.webp",40],["npc_painter","assets/sp/npc/painter.webp",40],["npc_merchant","assets/sp/npc/merchant.webp",40],["npc_monk","assets/sp/npc/monk.webp",40],["npc_chick","assets/sp/npc/chick.webp",40],["npc_maid","assets/sp/npc/maid.webp",150],["boss","assets/sp/boss.png"],["boss_noshield","assets/sp/boss_noshield.png"],["shield","assets/sp/shield.png"],["boss2","assets/sp/boss2.png"],["boss3","assets/sp/boss3.png"],["boss4","assets/sp/boss4.png"],["fog","assets/bg/fog.png"],["beach","assets/bg/beach.png"],["storm","assets/bg/storm.png"],["sea_bg","assets/hd/sea.webp"],["horn","assets/hd/horn.webp"],["egg","assets/hd/egg.webp"],["pink1","assets/hd/pink1.webp"],["bub","assets/hd/bub.webp"],["pink2","assets/hd/pink2.webp"],["toad","assets/hd/toad.webp"],["snake","assets/hd/snake.webp"],["life","assets/hd/life.webp"],["nw","assets/hd/nw.webp"],["keeper","assets/hd/keeper.webp"],["plat0","assets/hd/plat0.webp"],["plat1","assets/hd/plat1.webp"],["plat2","assets/hd/plat2.webp"],["pup_nw","assets/pup/nw.webp"],["pup_keeper","assets/pup/keeper.webp"],["pup_proto","assets/pup/proto.webp"],["ink","assets/bg/ink.png"]]);
 redrawSprites();try{await Promise.all([document.fonts.load("20px YZB","奶蛙勇者之歌"),document.fonts.load("12px YZS","奶蛙")])}catch(e){}
 newRunState();setupTouch();go("title");MUS.set("title");requestAnimationFrame(frame);
 window.__G={G,get P(){return P},get B(){return B},get R(){return R},step,startFight,newRunState,IN,TOUCH}})();
