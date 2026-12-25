/* ============ 主流程 ============ 主页 → （头一回：说书人、序章）→ 海图 → 名片 → 对话 → 开战 → 结算 → 对话 → 海图画出下一处 */
const MODS={};let T2={s:"",t:0};function toast2(s){T2={s,t:2.4}}
const DG={iceF:0};
wrap=function(s,n){const o=[],bad="，。、！？：；」』…—）";let i=0;while(i<s.length){let k=Math.min(s.length,i+n);while(k<s.length&&bad.includes(s[k])&&k-i<n+2)k++;o.push(s.slice(i,k));i=k}return o};
const DEAD_LINES=["粉色的东西，跳起来再按一下跳，能拍回去","看清他抬手的动作，再躲","差一点点！","冲刺能穿过去一大段，留着保命","贴着地来的跳过去，齐着头来的蹲下","没关系，再来一次"];
QUIPS.splice(0,QUIPS.length,"别急，看清他的动作再躲。","粉色的东西可以拍回去。","打赢了，他才肯说实话。","躲不开的时候，按冲。","他每换一个样子，招式也会换。");
let R=null;
function newRunState(){R={fight:1,cur:"brock",fmods:[null],mods:{},maxhp:3,weps:["pea"],ex0:0,b:{},sup:"beam",quip:pick(QUIPS),deadLine:"",last:null,picks:[],lost:0}}
const _bl=buildLoadout;buildLoadout=function(){SAVE.bless=[];_bl();R.maxhp=DF().hp+(SAVE.eq.charm==="heart"?1:0)};
function startFight(key){key=key||R.cur;R.cur=key;R.wn=null;const S=STAGES[key];PB.length=0;EB.length=0;FX.length=0;CAM.x=0;CAM.W=0;CAM.auto=0;hMix={};S.init(null);if(key==="sea"){B.max=Math.round(2000*DF().bh);B.hp=B.max;B.spd=DF().sp}
 buildLoadout();P=newPlayer(R);P.x=S.px||(S.kind==="run"?60:TOUCH.on?110:70);P.y=FLOOR;R.quip=S.quip||pick(QUIPS);G.mode="intro";G.mt=0;G.fightT=0;G.say=null;G.sayPh=1;G.rd=G.gd=0;const v=S.voice;if(v)setTimeout(()=>vox(v[0],v[1],.85),700);MUS.set(S.song||"sea",1);MENU.i=0}
function playerDie(){SAVE.dies=(SAVE.dies||0)+1;ACH.chk();G.mode="dead";G.mt=0;R.deadLine=pick(DEAD_LINES);SFX.die();MUS.set("none");MENU.i=0;slowmo(.3,.6)}
function winFight(){const k=R.cur,S=STAGES[k],st=P.stats,time=G.fightT,gr=gradeOf(st,time,P.hp),pg=PG(),lines=[];let c=0;const wn=R.wn||{f:!pg[k],a:dfOpen(2),b:dfOpen(3)},first=wn.f,was3=wn.a,was4=wn.b;if(first){c+=S.kind?1:3;lines.push((S.kind?"头一回闯过去":"头一回打赢")+"：奶蛙币 +"+c)}if(!pg[k]||GRK.indexOf(gr.gr)>GRK.indexOf(pg[k]))pg[k]=gr.gr;SAVE.cleared[k]=1;SAVE.coins+=c;NET.win(k,time);if(S.kind==="run")lines.push(`路上捡到奶蛙币 ${RG.coins.filter(q=>q.got).length}/5`);
 if(k==="king"){if(!was3&&dfOpen(2))lines.push("「困难」开了：能看到十年前发生的事");if(!was4&&dfOpen(3))lines.push("「恶魔」开了：真正的结局在里面")}else if(k==="thunder"&&first&&SAVE.o2!==undefined&&!SAVE.sh2){SAVE.sh2=1;lines.push("商人那里来了新货")}saveMeta();
 ACH.win(k,gr.gr,st,time);R.first=first;R.last={stage:k,time,hp:P.hp,st,gr,lines};G.mode="result";G.mt=0;MENU.i=0;MUS.set("none");SFX.win();setTimeout(()=>{if(G.mode==="result")MUS.set("shop")},2600);vox("laugh1",.9)}
/* 打赢之后的话：普通多一段，困难再加十年前的事 */
function afterWin(){const k=R.cur,s=ST1[k],bg=(CN.find(n=>n.s&&n.s.includes(k))||{}).bg;if(!s){const q=(RUNT[k]||{}).post;if(q&&q.length&&R.first)startScene(q,bg,null,()=>mapEnter());else mapEnter();return}const d=dfI();let L=s.post.slice();if(d>=1)L=L.concat(s.more);if(d>=2)L=L.concat(s.night);SCN.po="tired";
 const next=()=>{SCN.po=null;if(k==="thunder"&&R.first)startTale(TALE1,()=>setCh(2));else if(k==="dragon"&&R.first)startTale(TALE2,()=>setCh(3));else if(k==="king"){if(d===3){CN=CHN(3);startScene(ST1.curser.pre,"final","curser",()=>startFight("curser"))}else startScene(SITSC,"final",null,()=>startTale(TALE3,()=>mapEnter()))}else if(k==="curser")startVoyage(()=>startScene(HOMESC,"port",null,()=>startTale(TALE4,()=>{go("title");MUS.set("title")})));else mapEnter()};startScene(L,bg||"final",k,next)}
function go(mode){G.mode=mode;G.mt=0;MENU.i=0}
function beginGame(){/* 本机没有进度，云端还没读完：先等一下，别让老玩家从头开始 */if(!SAVE.seen0&&!NET.far()&&NET.st!=="on"&&NET.st!=="none"&&!NET.w1){NET.w0=NET.w0||performance.now();return}NET.w0=0;SAVE.talked.andi=1;if(!SAVE.seen0){startTale(TALE0,()=>startScene(SC0,"swamp",null,()=>{SAVE.seen0=1;saveMeta();go("diff")}))}else mapEnter()}

function step(dt){G.mt+=dt;
 switch(G.mode){
  case"title":{if(NET.w0&&(NET.st==="on"||NET.st==="none"||performance.now()-NET.w0>9000)){NET.w1=1;NET.w0=0;beginGame();break}const r=menuInput();if(r===0){beginGame();vox("andi",.8)}else if(r===1)startTeach(()=>{go("title");MUS.set("title")});else if(r>1)NET.page(["mail","rank","ach","zan"][r-2]);break}
  case"tale":taleStep(dt);break;case"load":case"wait":case"page":break;case"voy":voyStep(dt);break;case"horn":hornStep(dt);fxUpdate(dt);break;case"scene":sceneStep(dt);break;case"chart":chartStep(dt);break;
  case"diff":{if(PR.l||PR.r){MENU.i=(MENU.i+(PR.r?1:3))%4;SFX.ui()}const r=menuInput();if(PR.back&&SAVE.seen0)mapEnter();else if(r>=0){if(dfOpen(r)){SAVE.diff=r;saveMeta();CM.last="";mapEnter()}else SFX.tele()}break}
  case"help":if(PR.jump||PR.start||PR.back||TAP){TAP=null;consume("jump");go("title")}break;
  case"intro":{const S=STAGES[B.id];S.update(dt);{const L=S.lines;if(L)G.say={s:G.mt<1.5?L.i0:L.i1,t:.3}}playerUpdate(dt);fxUpdate(dt);if(G.mt>1.6&&!G.rd){G.rd=1;SFX.ready()}if(G.mt>2.4&&!G.gd){G.gd=1;SFX.go();shake(4)}if(G.mt>3.1){G.mode="fight";B.state="fight";B.t=0}break}
  case"fight":{G.fightT+=dt;const S=STAGES[B.id];{const L=S.lines;if(L&&B.phase!==G.sayPh){G.sayPh=B.phase;if(L["p"+B.phase])G.say={s:L["p"+B.phase],t:2.2}}}if(G.say)G.say.t-=dt;if(TE.on&&(PR.back||TAP&&TE.sk&&TAP.x>TE.sk.x&&TAP.x<TE.sk.x+TE.sk.w&&TAP.y>TE.sk.y&&TAP.y<TE.sk.y+TE.sk.h)){SFX.ui();teachEnd();break}if(PR.back){go("pause");break}S.update(dt*(P&&P.freezeT>0?.35:1)*(B.chill?1-B.chill*.25:1));if(B.chill)B.chill=Math.max(0,B.chill-dt*.12);if(G.mode!=="fight")break;playerUpdate(dt);bulletsUpdate(dt);fxUpdate(dt);break}
  case"ko":{if(!R.wn){/* 倒下那一刻就记账、就上云，中途退出也不丢 */const pg=PG(),k=R.cur;R.wn={f:!pg[k],a:dfOpen(2),b:dfOpen(3)};if(!pg[k])pg[k]="C";SAVE.cleared[k]=1;saveMeta();NET.up()}const S=STAGES[B.id];S.update(dt);if(S.lines&&G.mt>.6)G.say={s:S.lines.ko,t:.3};playerUpdate(dt);fxUpdate(dt);if(G.mt>3.2)winFight();break}
  case"dead":{fxUpdate(dt);if(G.mt>.8){const r=menuInput();if(r===0)startFight();else if(r===1)mapEnter()}break}
  case"pause":{const r=menuInput();if(r===0||PR.back)G.mode="fight";else if(r===1)startFight();else if(r===2&&TOUCH.on){nextCtrl();SFX.ui()}else if(r===2||r===3)mapEnter();break}
  case"result":if(G.mt>1.7&&menuInput()===0)afterWin();break}
 TAP=null}
function render(){const m=G.mode,f=m==="fight"||m==="intro"&&G.mt>1.86||m==="ko";if(document.body._f!==f){document.body._f=f;document.body.classList.toggle("nofight",!f)}if(f)padTick();g.save();
 const solo={title(){titleDraw(G.mt)},help(){titleDraw(G.mt);helpDraw()},tale:taleDraw,load:loadDraw,wait:()=>chartDraw(),page:()=>titleDraw(9),voy:voyDraw,scene:sceneDraw,chart:chartDraw,diff:diffDraw}[m];if(solo){solo();ACH.draw();g.restore();return}
 if(!B){g.restore();return}const S=STAGES[B.id],sh=G.shake;g.translate(rnd(-sh,sh),rnd(-sh,sh));S.back();g.save();g.translate(-CAM.x,0);if(B.D){S.mid();S.bossD()}else{S.bossD();S.mid()}drawBullets();if(m!=="horn"||HN.s===3)drawPlayer();fxDraw();S.front();g.restore();if(S.hud)S.hud();g.restore();g.fillStyle=VIG;g.fillRect(0,0,VW,VH);
 if(G.flash>0){g.globalAlpha=Math.min(1,G.flash)*.8;rect(0,0,VW,VH,G.flashC);g.globalAlpha=1}if(f&&G.say&&G.say.t>0)sayDraw(G.say.s);if(f)hud();if(f)teachDraw();if(P&&P.freezeT>0){g.globalAlpha=.2;rect(0,0,VW,VH,"#bfe4ff");g.globalAlpha=1}
 if(m==="horn")hornDraw();if(m==="intro")introDraw(G.mt);if(m==="ko")koDraw(G.mt);if(m==="dead")deadDraw();if(m==="pause")pauseDraw();if(m==="result")resultDraw(G.mt);ACH.draw()}
const VIG=(()=>{const v=g.createRadialGradient(VW/2,VH/2,VH*.45,VW/2,VH/2,VH*.95);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(10,6,16,.45)");return v})();
/* ---------- 主循环：固定步长 + 顿帧 + 慢动作 ---------- */
let acc=0,last=0;
function frame(now){requestAnimationFrame(frame);if(window.__hold)return;const raw=Math.min(.05,(now-last)/1000||0);last=now;G.dtR=raw*G.slow;pollInput();
 if(G.stop>0){G.stop-=raw;render();return}
 if(G.slowT>0){G.slowT-=raw;if(G.slowT<=0)G.slow=1}
 acc+=raw*G.slow;let n=0;while(acc>=STEP&&n<8){step(STEP);G.t+=STEP;acc-=STEP;n++;for(const k in PR)PR[k]=false}
 G.shake=Math.max(0,G.shake-raw*30);G.flash=Math.max(0,G.flash-raw*2.5);render()}
const DEBUG=false;
(async()=>{G.mode="boot";g.fillStyle="#0d0812";g.fillRect(0,0,VW,VH);const c0=SAVE.ch||1,L=PK[0].concat(PK[c0]).map(k=>[k,pkSrc(k)]).concat([["sea_bg","assets/hd/sea.webp"],["npc_andi","assets/sp/npc/andi.webp",40],["npc_maid","assets/sp/npc/maid.webp",150]]);let done=0;
 await Promise.all(L.map(q=>loadSprites([q]).then(()=>{done++;rect(0,0,VW,VH,"#0a0e20");rect(VW/2-80,VH/2,160,3,"#2a3358");rect(VW/2-80,VH/2,160*done/L.length,3,"#f3cf7a")})));CM.ch=c0;CN=CHN(c0);
 redrawSprites();try{await Promise.all([document.fonts.load("20px YZB","奶蛙勇者之歌"),document.fonts.load("12px YZS","奶蛙"),document.fonts.load("12px YZM","奶蛙")])}catch(e){}
 for(const k in SONGM)if(STAGES[k])STAGES[k].song=SONGM[k];for(const k in STAGES)if(STAGES[k].kind==="run")STAGES[k].song="run";newRunState();setupTouch();dragMap();go("title");MUS.set("title");requestAnimationFrame(frame);NET.init();
 window.__G={render,fire(){for(const k in PR)PR[k]=false},G,get P(){return P},get B(){return B},get R(){return R},step,startFight,newRunState,IN,TOUCH}})();
