/* 奶蛙冒险队 · 战斗
   三条路的怪往下走，路尽头是奶蛙窝。每条路一只守卫自动打；玩家拉弹弓把弹手弹出去：骑士=穿透，功夫=反弹连击，茶壶=爆炸。
   0.1：10 章 100 关 + 无尽；29 个首领各有招牌本事（AB 是主动招，data.js 的 BOSS 里写被动）；精英怪四种词条。 */
"use strict";
const VER="1.0.7";
const cv=document.getElementById("cv"),x=cv.getContext("2d");
let W=405,H=720,DPR=1,LX=[],LINE=0,GY=0,SY=0,TOP=86;
/* 安全区：SAT 顶部让出多少、SAB 底部让出多少。B站 包由 bili.js、百度包由 safe.js 给 window.SAFE */
let SAT=0,SAB=0;
function resize(){const sf=window.SAFE?SAFE():0;SAT=sf?sf.t:0;SAB=sf?sf.b:0;TOP=(SAT?74:86)+SAT;W=Math.min(innerWidth,480);H=innerHeight;DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+"px";cv.style.height=H+"px";x.setTransform(DPR,0,0,DPR,0,0);
 LX=[W*.2,W*.5,W*.8];LINE=H-240-SAB;GY=H-200-SAB;SY=H-82-SAB;if(window.__built)buildBase()}
resize();addEventListener("resize",resize);
const $=s=>document.querySelector(s);
const rnd=(a,b)=>a+Math.random()*(b-a);

/* ---------- 图片 ---------- */
const IMG={},WHITE={};
function load(k,src){return new Promise(r=>{const i=new Image();i.onload=()=>{IMG[k]=i;r()};i.onerror=()=>r();i.src=src})}
function white(k){if(WHITE[k])return WHITE[k];const i=IMG[k];if(!i)return null;const c=document.createElement("canvas");c.width=i.width;c.height=i.height;const g=c.getContext("2d");g.drawImage(i,0,0);g.globalCompositeOperation="source-in";g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);return WHITE[k]=c}
const BASEIMG=["xsr","andi","nw"];const teamImgs=()=>{const t=teamNow();return BASEIMG.concat(t.g.map(p=>p.img),t.a.map(p=>p.img))};
const _ld={};const need=ks=>Promise.all(ks.map(k=>IMG[k]?null:_ld[k]||(_ld[k]=load(k,k.startsWith("bg_")?"bg/"+k.slice(3)+".jpg":"img/"+k+".webp"))));
const def=k=>BOSS[k]||FOES[k];
const levelImgs=L=>{const st=new Set(["bg_"+L.bg]);for(const w of L.waves)for(const e of w){const d=def(e.k);st.add(d.img);if(d.minion)st.add(FOES[d.minion].img)}st.add("hg");st.add(FOES[CH[L.c].pool[0]].img);return[...st]};
const ready=need(BASEIMG);

/* ---------- 状态 ---------- */
let S=null,PAUSE=false,FS=1;
const PW=i=>S.pw[i]; /* 0~2 守卫，3~5 弹手 */
const avgPW=()=>S.pw.reduce((a,b)=>a+b,0)/6;
const blankM=()=>({marble:1,foeHp:1,foeSpd:1,size:1,energy:1,bite:1,el:{},sling:1,guard:1,rate:1,load:1,crit:0,critD:0,wall:0,burn:0,ice:0,thorn:0,ult:1,boss:1,beat:0,combo:0,comboT:1.8,kb:0,start:1,elite:0,eliteDrop:1,capsule:0,aim:1,waveHeal:0,killHeal:0});
function newGame(L,sim){const cp=k=>SV.camp[k]||0,nm=nestMax(L),T=teamNow();S={L,sim,gs:T.g,as:T.a,pw:powers(L),m:blankM(),mod:null,boons:[],allies:[],evo:[],evs:[],pick:null,reroll:cp("pick"),dmgB:0,nBrk:0,nGold:0,nFree:0,mobs:{},stormT:6,tl:L.week?90:0,q:[],balls:[],seal:[0,0,0],sealC:"#fff",mud:0,t:0,wave:0,waves:L.waves,wt:-2.8,spawned:0,foes:[],dying:[],shots:[],bolts:[],parts:[],texts:[],coins:[],nestHp:nm,nestMax:nm,energy:0,marbles:0,mBump:0,
 ammoIdx:0,reload:0,aim:null,lastP:0,shake:0,zoom:0,freeze:0,gCd:[.3,.6,.9],gKick:[0,0,0],tut:1,firstShot:false,over:false,bossOn:null,ultT:0,kills:0,flash:0,hold:0,slow:0,kx:0,ky:0,zx:0,zy:0,hitN:0,shotN:0,nUlt:0,nCrit:0,nBeat:0,nWallK:0,nSmash:0,shotMax:0,ultMax:0,ultK:0,guardOff:0,lim:0,tg:null,nestHit:0,
 combo:0,comboT:0,comboPop:0,best:0,snap:0,banner:{s:"第 1 波",sub:L.name,t:2.2},fog:[0,1,2,3].map(i=>({x:Math.random()*W,y:TOP+60+i*90,w:rnd(160,260),v:rnd(6,14)*(i%2?1:-1)})),
 fly:Array.from({length:16},()=>({x:Math.random()*W,y:rnd(TOP,LINE),p:Math.random()*6,v:rnd(.3,.8)}))};S.tut=L.i===0&&!L.endless&&!L.week&&!L.d?1:0;BGM.boss=false;FS=(LINE-TOP)/518;
 const m=S.m;m.guard*=1;m.rate*=1+cp("guard")*.02;m.load*=1-cp("load")*.02;m.crit+=cp("crit")*.01;m.boss*=1+cp("boss")*.03;m.ult*=1+cp("ult")*.08;m.energy*=1+cp("ult")*.02;m.marble*=1+cp("bag")*.04;
 if(L.mod){S.mod=MODS[L.mod];S.mod.f(m);S.nestHp=nm*m.start;S.banner={s:S.mod.n,sub:`好：${S.mod.g}　坏：${S.mod.b}`,t:3};S.wt=-3.4}
 if(!L.week){const nW=L.endless?40:L.waves.length-1,ks=["gold","cage","andi"],add=k=>S.evs.push({w:Math.floor(Math.random()*nW),t:rnd(2,6),k});if(m.ev)add(m.ev);if(L.endless)for(let w=1;w<60;w+=2)S.evs.push({w,t:rnd(2,6),k:ks[Math.floor(Math.random()*3)]});else if(L.i>1){add(ks[Math.floor(Math.random()*3)]);if(Math.random()<.4)add(ks[Math.floor(Math.random()*3)])}}
 if(m.elite)for(let q=0;q<m.elite;q++)L.waves[Math.min(1+q,L.waves.length-1)].push({k:CH[L.c].pool[2],lane:Math.floor(Math.random()*3),t:99,elite:Object.keys(TRAIT)[Math.floor(Math.random()*4)]});
 if(!sim)BGM.set(L.week?"boss":"c"+L.c);S.allyP=PALS.filter(p=>p.g&&!S.gs.includes(p)).sort(()=>Math.random()-.5).slice(0,3);if(!sim)need(S.allyP.map(p=>p.img));if(!sim&&window.__built)buildBase()}
const later=(t,f)=>S.q.push({t,f});
function tickQ(dt){const G=S;for(const o of G.q)o.t-=dt;const go=G.q.filter(o=>o.t<=0);G.q=G.q.filter(o=>o.t>0);for(const o of go){if(S!==G)return;o.f()}}

/* 两倍速：教学做完才有，开没开跟着存档走 */
const SPD=()=>SV.tu>=9;
/* ---------- 输入 ---------- */
const pt=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
const ULT={x:()=>W-54,y:()=>SY+16,r:31};
cv.addEventListener("pointerdown",e=>{AU.init();if(!S||S.over||PAUSE||S.pick)return;const p=pt(e);
 if(p.x>W-52&&p.y>SAT-4&&p.y<SAT+43){pause(true);return}
 if(SPD()&&p.x>W-52&&p.y>=SAT+43&&p.y<SAT+88){SV.sp2=SV.sp2?0:1;save();AU.k("click",.5);return}
 if(Math.hypot(p.x-ULT.x(),p.y-ULT.y())<ULT.r+8){if(S.energy>=100)ult();else AU.k("tick",.3,.8);return}
 if(p.y>LINE+20&&S.reload<=0){S.aim={sx:p.x,sy:p.y,x:p.x,y:p.y};S.lastP=0;try{cv.setPointerCapture(e.pointerId)}catch(_){}}});
cv.addEventListener("pointermove",e=>{if(!S||!S.aim)return;const p=pt(e);S.aim.x=p.x;S.aim.y=p.y;const v=aimVec();if(v&&Math.abs(v.p-S.lastP)>.12){S.lastP=v.p;AU.creak(v.p)}});
const endAim=()=>{if(!S||!S.aim)return;const v=aimVec();S.aim=null;if(v)fire(v)};
cv.addEventListener("pointerup",endAim);cv.addEventListener("pointercancel",()=>{if(S)S.aim=null});
function aimVec(){const a=S.aim;let dx=a.sx-a.x,dy=a.sy-a.y;let L=Math.hypot(dx,dy);if(L<16)return null;L=Math.min(L,120);let ang=Math.atan2(dx,-dy);ang=Math.max(-1.31,Math.min(1.31,ang));
 const p=L/120;return{dx:Math.sin(ang),dy:-Math.cos(ang),p,spd:560+p*820}}

/* ---------- 发射 ---------- */
const shotR=21;
function shoot(a,slot,v,mul=1,ang=0){const c=Math.cos(ang),n=Math.sin(ang);S.shots.push({x:W/2,y:SY-30,vx:(v.dx*c-v.dy*n)*v.spd,vy:(v.dx*n+v.dy*c)*v.spd,r:shotR,a,t:a.t,hit:new Set(),left:a.t==="bounce"?4:99,wall:0,rot:0,last:null,lastT:0,dmgMul:(.75+v.p*.5)*PW(slot)*mul,pull:v.p,trail:[]})}
function fire(v){const sl=S.ammoIdx,a=S.as[sl];S.ammoIdx=(sl+1)%3;S.reload=.42*S.m.load;S.reloadM=S.reload;S.firstShot=true;S.tut=0;S.snap=.35;S.shotN++;
 if(v.p>.96){kick(-v.dx*7,-v.dy*7);S.parts.push({k:"ring",x:W/2,y:SY-30,life:.25,max:.25,c:"#fff3a0",sz:70});AU.k("whoosh",.8,.75);AU.k("thud",.6,.8)}
 if(S.m.twin){shoot(a,3+sl,v,.62,-.09);shoot(a,3+sl,v,.62,.09)}else shoot(a,3+sl,v);
 AU.twang(v.p);AU.k("whoosh",.55,1+v.p*.3);
 for(let i=0;i<6;i++)S.parts.push({k:"dust",x:W/2+rnd(-20,20),y:SY+50,vx:rnd(-60,60),vy:rnd(-40,-10),life:.5,max:.5,c:"#c9a27a",sz:rnd(6,12)})}
function ult(){S.hold=0;S.nUlt++;S.ultK=0;S.energy=0;S.ultT=1.4;S.flash=.55;S.freeze=Math.max(S.freeze,.12);buzz(40);shake(16);AU.k("sub",.9);S.zoom=.05;AU.k("firew",1);AU.play("k_levelup",.7);AU.play("laugh3",.9);
 const pw=(PW(3)+PW(4)+PW(5))/3*S.m.ult;S.balls.length=0;S.evo.forEach(e=>{if(!e.done)hitEvo(e)});for(const f of S.foes)if(!f.dead)later(.25+Math.random()*.7,()=>{if(!f.dead)hurt(f,(f.boss?260:90)*pw,"水",{ult:1})})}

/* ---------- 伤害 ---------- */
function hurt(f,base,el,o={}){if(f.dead||f.inv>0)return;
 if(f.fk){f.dead=true;poof(f);S.texts.push({x:f.x,y:f.y-f.r,vx:0,s:"假的！",c:"#e0c8ff",life:.9,max:.9,sz:18});AU.pop(300);return}
 const M=S.m;let m=mult(el,f.el);if(m>1)m+=M.beat;const crit=!o.dot&&Math.random()<.12+M.crit+(o.cr||0),sling=o.sling;if(crit)S.nCrit++;if(sling){S.hitN++;if(m>1)S.nBeat++}
 let d=base*m*(crit?1.8+M.critD+(o.cr?.6:0):1)*(M.el[el]||1)*(f.boss?M.boss:1)*(sling?M.sling:o.gd?M.guard:1),tag="";
 if(M.combo)d*=S.combo?1+Math.min(.6,S.combo*.03):.9;if(M.tide)d*=S.t%16<8?1.6:.8;if(M.last)d*=1+.8*(1-S.nestHp/S.nestMax);
 if(sling&&!o.dot){if(M.burn&&!f.dead){f.psn={t:4,d:base*M.burn*2,el:"火"}}if(M.ice&&Math.random()<M.ice)freezeF(f,1.2)}
 if(f.plates>0&&!o.ult){if(o.dot)d*=.1;else if(sling){f.plates--;d*=.35;tag="碎甲 ";AU.k("clank",.6);AU.k("thud",.6);for(let i=0;i<9;i++)S.parts.push({k:"chip",x:f.x,y:f.y,vx:rnd(-220,220),vy:rnd(-300,-80),life:.7,max:.7,c:i%2?"#a08a70":"#6a5a48",sz:rnd(5,10),rot:Math.random()*6});if(!f.plates){S.texts.push({x:f.x,y:f.y-f.r*1.5,vx:0,s:"石甲碎光了！",c:"#ffe14a",life:1.3,max:1.3,sz:22});f.stun=1.2}}else d*=.25}
 if(f.hide>0)d*=.4;
 if(f.guardBy&&S.foes.some(q=>!q.dead&&q.k===f.minion)){d*=f.guardBy;tag="护身 "}
 if(f.gold){if(!sling&&!o.ult)d=Math.min(d,1);else if(o.pull>.88&&f.stunCd<=0){f.stun=1.1;f.stunCd=5;tag="打晕 "}}
 if(f.hitRage)f.hr2=Math.min(1.3,(f.hr2||0)+.035);
 if(f.cast&&f.cast.brk&&sling&&++f.brkN>=2){S.nBrk++;f.cast=null;f.stun=1.4;f.abT=3;S.texts.push({x:f.x,y:f.y-f.r*1.5,vx:0,s:"打断！",c:"#7cf07c",life:1.2,max:1.2,sz:28});AU.play("k_crit",.8);shake(8);S.freeze=Math.max(S.freeze,.08)}
 if(f.sh>0){const sd=d*(el==="火"?2:1);f.sh-=sd;AU.k("glass",.4);if(f.sh<=0){f.sh=0;AU.k("glass",.8,.8);S.parts.push({k:"ring",x:f.x,y:f.y,life:.3,max:.3,c:"#bfeaff",sz:f.r*1.6})}d=0}
 d=Math.round(d);f.hp-=d;if(f.boss)S.dmgB+=d;if(o.dot){S.texts.push({x:f.x+rnd(-14,14),y:f.y-f.r,vx:0,s:""+d,c:o.dot==="火"?"#ffb080":"#b8e08a",life:.5,max:.5,sz:13});if(f.hp<=0)kill(f,o);return}f.flash=.13;
 f.kb=Math.min(sling?16+S.m.kb*12:16,f.kb+(f.boss?1.5:7)*(sling?1+S.m.kb:1));f.sq=f.boss?.12:.3;f.sqv=0;f.hr=(Math.random()<.5?-1:1)*(f.boss?.05:.22);f.hrv=0;
 const c=crit?"#ff4d4d":m>1?"#ffe14a":m<1?"#b8b0c8":"#fff";
 S.texts.push({x:f.x+rnd(-14,14),y:f.y-f.r*1.1,vx:rnd(-40,40),s:!d?"挡住":tag+(crit?"暴击 "+fmt(d):(m>1&&!tag?"克制 ":"")+fmt(d)),c,life:.85,max:.85,sz:crit?32:m>1?23:17,big:crit||m>1&&sling});
 if(f.boss&&!S.L.week)S.energy=Math.min(100,S.energy+d/f.max*45*S.m.energy);if(S.L.week&&sling)S.energy=Math.min(100,S.energy+2);
 if(f.heads){const h=Math.max(1,Math.ceil(f.hp/f.max*4));if(h<f.hd){f.hd=h;S.texts.push({x:f.x,y:f.y-f.r*1.5,vx:0,s:`睡着一个，还剩 ${h} 个头`,c:"#7fd8ff",life:1.4,max:1.4,sz:20});f.stun=.8}}
 impact(o.px??f.x,o.py??f.y,el,crit?1.7:sling?1.25:1);
 if(crit||sling&&m>1)S.parts.push({k:"burst",x:o.px??f.x,y:o.py??f.y,life:.2,max:.2,c:crit?"#ff5a4a":EL[el],sz:crit?46:32,a:Math.random()*6});
 if(sling&&!o.quiet){const u=SHOT?Math.hypot(SHOT.vx,SHOT.vy)||1:1;if(SHOT)kick(SHOT.vx/u*(crit?9:5),SHOT.vy/u*(crit?9:5));S.freeze=Math.max(S.freeze,f.boss?.03:.045);buzz(crit?25:10)}
 const pan=(f.x/W-.5)*.8;
 if(!o.quiet){if(crit){AU.play("k_crit",.8,1,pan);AU.k("punchH",1,.9,pan);if(sling)AU.k("sub",.45,1.4,pan)}else if(sling){AU.k("punchH",.6,1.1,pan);AU.k("body",.35,1,pan)}else AU.k("punch",.55,f.boss?.8:1,pan);if(m>1)AU.k("glass",.25,1.4,pan)}
 if(crit){S.freeze=Math.max(S.freeze,sling?.1:.03);shake(sling?8:3)}
 if(f.hp<=0)kill(f,o)}
/* 画面顺着打击方向顶一下 */
const kick=(a,b)=>{S.kx+=a;S.ky+=b};
let bzT=0;const buzz=ms=>{if(!S||S.sim||SV.nov)return;const t=performance.now();if(t-bzT<70)return;bzT=t;try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};
const CW=[[50,"神仙操作！"],[30,"太离谱了！"],[20,"停不下来！"],[10,"好猛！"],[5,"不错！"]];
const fmt=n=>n<1e4?""+Math.round(n):n<1e6?(n/1e4).toFixed(1).replace(".0","")+"万":n<1e8?Math.round(n/1e4)+"万":(n/1e8).toFixed(2)+"亿";
function freezeF(f,t){if(f.dead||f.fk)return;f.frz=Math.max(f.frz||0,f.boss?t*.25:t)}
function poof(f){for(let i=0;i<14;i++)S.parts.push({k:"smoke",x:f.x+rnd(-f.r*.6,f.r*.6),y:f.y+rnd(-f.r*.6,f.r*.6),vx:rnd(-60,60),vy:rnd(-70,10),life:.6,max:.6,c:"#cbb8e8",sz:rnd(12,24)})}
let SHOT=null; /* 正在结算的那一发弹手：算「一发打倒几只」、把怪往哪边打飞 */
function kill(f,o={}){
 if(f.revive&&!f.revd){f.revd=1;f.hp=Math.round(f.max*f.revive);f.inv=1.4;f.stun=1.6;f.cast=null;S.flash=.35;shake(14);S.banner={s:"又站起来了！",sub:f.n,t:2,boss:1};AU.play("k_boss",.9);for(const q of S.foes)if(!q.boss)q.y-=20;return}
 f.dead=true;S.kills++;if(o.ult)S.ultMax=Math.max(S.ultMax,++S.ultK);
 if(SHOT&&!o.dot){const n=SHOT.kn=(SHOT.kn||0)+1;S.shotMax=Math.max(S.shotMax,n);if(SHOT.wall)S.nWallK++;if(!f.boss)S.freeze=Math.max(S.freeze,.06);
  if(n>1){if(SHOT.tx)SHOT.tx.life=0;S.texts.push(SHOT.tx={x:Math.max(70,Math.min(W-70,f.x)),y:Math.max(TOP+60,f.y-f.r*2.7),vx:0,s:n===2?"双杀！":n===3?"三杀！":n===4?"四杀！":n+" 连杀！",c:n>3?"#ff8ad0":"#ffe14a",life:1.1,max:1.1,sz:24+Math.min(n,6)*3,big:1});AU.play("k_bell",.5,.9+n*.15);shake(4+n*2)}}if(!f.boss)S.mobs[f.k]=1;if(S.m.killHeal)S.nestHp=Math.min(S.nestMax,S.nestHp+S.nestMax*S.m.killHeal);
 if(f.boss){for(const q of S.foes)if(q.fk&&!q.dead){q.dead=true;poof(q)}for(const q of S.foes)if(q.twin&&q.k===f.twin&&!q.dead){q.enr=1;q.hp=Math.min(q.max,q.hp+q.max*.15);S.texts.push({x:q.x,y:q.y-q.r*1.4,vx:0,s:"发狂了！",c:"#ff6a6a",life:1.5,max:1.5,sz:24})}(S.bossDown=S.bossDown||[]).push(f.k)}
 if(f.elite==="split")for(let i=-1;i<2;i+=2)spawn(CH[S.L.c].pool[0],f.lane,f.x+i*22,f.y);S.energy=Math.min(100,S.energy+(f.boss?40:7)*S.m.energy);
 S.combo++;S.comboT=S.m.comboT;S.comboPop=1;S.best=Math.max(S.best,S.combo);
 const pan=(f.x/W-.5)*.8;AU.pop(480+Math.min(S.combo,20)*40);AU.k("body",.4,1,pan);
 if(S.combo===5||S.combo===10||S.combo===20||(S.combo%25===0)){const b=Math.ceil(S.combo/5);AU.play("k_combo",.7,1+Math.min(S.combo,30)/40);S.texts.push({x:W/2,y:TOP+104,vx:0,s:`${(CW.find(q=>S.combo>=q[0])||CW[4])[1]}弹珠 +${b}`,c:"#7fd8ff",life:1.3,max:1.3,sz:26,big:1});shake(6);
  for(let i=0;i<b;i++)S.coins.push({x:W/2,y:TOP+76,vx:rnd(-120,120),vy:rnd(-200,-80),t:0});if(S.combo>=10)AU.play(S.combo>=20?"laugh2":"laugh1",.6)}
 {const h=SHOT&&!o.dot&&!f.boss?Math.hypot(SHOT.vx,SHOT.vy)||1:0; /* 被弹手打倒的顺着方向飞出去，撞墙弹回来 */
  S.dying.push(h?{f,t:0,T:.62,x:0,y:0,vx:SHOT.vx/h*430+rnd(-60,60),vy:SHOT.vy/h*300-150,rot:(SHOT.vx<0?-1:1)*rnd(9,15),fly:1}:{f,t:0,T:f.boss?1.2:.45,x:0,y:0,vx:rnd(-80,80)*(f.boss?.2:1),vy:-120*(f.boss?.6:1),rot:rnd(-1,1)*(f.boss?.5:6)})}
 for(let i=0;i<(f.boss?40:10);i++){const a=Math.random()*6.3,v=rnd(40,140)*(f.boss?2:1);S.parts.push({k:"smoke",x:f.x+rnd(-f.r*.5,f.r*.5),y:f.y+rnd(-f.r*.5,f.r*.5),vx:Math.cos(a)*v,vy:Math.sin(a)*v-30,life:.7,max:.7,c:"#e8e2f0",sz:rnd(10,22)*(f.boss?1.8:1)})}
 for(let i=0;i<(f.boss?14:5);i++){const a=Math.random()*6.3,v=rnd(120,260);S.parts.push({k:"star",x:f.x,y:f.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,life:.7,max:.7,c:i%2?"#ffe14a":"#fff",sz:rnd(6,10),rot:Math.random()*6})}
 let n=(f.boss?14:f.elite?6*S.m.eliteDrop:1+(Math.random()<.4))*S.m.marble;n=Math.floor(n)+(Math.random()<n%1);if(n>40)n=40;for(let i=0;i<n;i++)S.coins.push({x:f.x,y:f.y,vx:rnd(-90,90),vy:rnd(-260,-140),t:0,gy:f.y+f.r*.8,b:0});
 if(f.boss){shake(24);S.zoom=.16;S.zx=f.x;S.zy=f.y;S.freeze=.22;S.slow=1.25;S.flash=.5;buzz(120);AU.k("sub",1,.7);
  for(let i=0;i<6;i++)later(.05+i*.07,()=>{const px=f.x+rnd(-f.r,f.r),py=f.y+rnd(-f.r,f.r);impact(px,py,f.el,2);S.parts.push({k:"flashball",x:px,y:py,life:.18,max:.18,c:"#fff6c0",sz:rnd(40,70)});AU.k("boomx",.55,rnd(.9,1.3));shake(14)});AU.play("k_bigkill",1);AU.k("boomx",1,.7);AU.play("laugh2",1);S.banner={s:`打倒了${f.n}！`,sub:"",t:2.4};BGM.boss=S.foes.some(q=>q.boss&&!q.dead);if(!BGM.boss&&!S.sim)BGM.set("c"+S.L.c)}
 else if(Math.random()<.07)AU.play(["gaga","laugh1"][Math.floor(Math.random()*2)],.45)}
function impact(px,py,el,k=1){
 S.parts.push({k:"ring",x:px,y:py,life:.22,max:.22,c:EL[el],sz:30*k});
 for(let i=0;i<4;i++){const a=Math.random()*6.3;S.parts.push({k:"spark",x:px,y:py,vx:Math.cos(a)*rnd(200,380),vy:Math.sin(a)*rnd(200,380),life:.18,max:.18,c:"#fff",sz:2})}
 if(el==="水")for(let i=0;i<7;i++)S.parts.push({k:"drop",x:px,y:py,vx:rnd(-140,140),vy:rnd(-260,-60),life:.5,max:.5,c:"#7fd2ff",sz:rnd(3,5)});
 if(el==="火")for(let i=0;i<8;i++)S.parts.push({k:"ember",x:px,y:py,vx:rnd(-120,120),vy:rnd(-200,-40),life:.5,max:.5,c:i%2?"#ffb347":"#ff6a3d",sz:rnd(3,6)});
 if(el==="木")for(let i=0;i<5;i++)S.parts.push({k:"leaf",x:px,y:py,vx:rnd(-120,120),vy:rnd(-180,-40),life:.8,max:.8,c:i%2?"#5ed36a":"#8be06a",sz:rnd(5,8),rot:Math.random()*6});
 if(el==="土")for(let i=0;i<6;i++)S.parts.push({k:"chip",x:px,y:py,vx:rnd(-160,160),vy:rnd(-240,-60),life:.55,max:.55,c:i%2?"#b08050":"#7a5530",sz:rnd(3,6),rot:Math.random()*6});
 if(el==="雷")for(let i=0;i<3;i++)S.parts.push({k:"zap",x:px,y:py,a:Math.random()*6.3,life:.16,max:.16,c:"#e0c8ff",sz:rnd(22,36)})}
const shake=v=>{S.shake=Math.max(S.shake,v)};

/* ---------- 更新 ---------- */
function update(dt){if(S.pick)return;S.kx*=Math.pow(.0004,dt);S.ky*=Math.pow(.0004,dt);if(S.hold){S.t+=dt;return}if(S.freeze>0){S.freeze-=dt;return}S.t+=dt;extras(dt);if(S.over&&S.L.week)return;
 // 刷怪
 if(S.wave<S.waves.length){S.wt+=dt;const L=S.waves[S.wave],nx=L[S.spawned];if(nx&&S.wt>0&&nx.t<99&&nx.t-S.wt>.3&&!S.foes.some(f=>!f.dead))S.wt=nx.t-.3; /* 场上打空了，下一只马上来，不让人干等 */while(S.spawned<L.length&&(L[S.spawned].t<=S.wt||L[S.spawned].t>=99)){const s=L[S.spawned++];spawn(s.k,s.lane,undefined,undefined,s.elite)}
  if(S.spawned>=L.length&&S.foes.every(f=>f.dead)){if(S.L.endless&&S.waves.length<S.wave+3)S.waves.push(endlessWave(S.waves.length));S.wave++;S.spawned=0;S.wt=-1.4;S.evo.forEach(e=>{if(e.k==="cage"&&!e.done)e.life=Math.min(e.life,6)});if(S.m.waveHeal)S.nestHp=Math.min(S.nestMax,S.nestHp+S.nestMax*S.m.waveHeal);if(S.wave<S.waves.length){if(!S.m.noPick&&!S.L.week&&(!S.L.endless||S.wave%2===1)&&(S.L.i||S.L.endless))offer();const bk=(S.waves[S.wave].find(e=>BOSS[e.k])||{}).k,last=!!bk;if(S.L.endless)needWave(S.wave);S.banner={s:last?BOSS[bk].n:`第 ${S.wave+1} 波`,sub:last?`${BOSS[bk].t}：${BOSS[bk].how}`:"",t:last?3.4:2.2,boss:last};if(S.L.endless){S.nestHp=Math.min(S.nestMax,S.nestHp+S.nestMax*.06)}
   AU.note("taiko_drum",36,0,.9);AU.note("taiko_drum",48,.18,.6);AU.note("french_horn",57,.3,.5);AU.note("french_horn",64,.5,.5);if(last){BGM.boss=true;if(!S.sim)BGM.set(bk==="demon"?"last":"boss");AU.play("k_boss",.9);S.flash=.25;shake(8)}}}}
 else if(!S.over&&S.foes.every(f=>f.dead)&&!S.dying.length){S.over=true;later(1,()=>finish(true))}
 if(S.comboT>0){S.comboT-=dt;if(S.comboT<=0)S.combo=0}S.comboPop=Math.max(0,S.comboPop-dt*4);
 // 怪
 for(const f of S.foes){if(f.dead)continue;
  if(f.sp<1){f.sp=Math.min(1,f.sp+dt*1.6);if(f.sp>.15&&!f.splashed){f.splashed=1;for(let i=0;i<10;i++)S.parts.push({k:"drop",x:f.x+rnd(-f.r,f.r),y:f.y+f.r*.8,vx:rnd(-90,90),vy:rnd(-220,-80),life:.6,max:.6,c:S.L.c?`rgb(${CH[S.L.c].ac})`:"#6a7a4a",sz:rnd(3,6)});AU.play("k_slime0",.35,rnd(.8,1.2),(f.x/W-.5)*.8)}continue}
  f.flash=Math.max(0,f.flash-dt);
  f.inv=Math.max(0,f.inv-dt);f.stun=Math.max(0,f.stun-dt);f.slw=Math.max(0,(f.slw||0)-dt);if(f.frz>0){f.frz-=dt;f.stun=Math.max(f.stun,.02)}if(f.psn&&!f.fk){f.psn.t-=dt;f.psn.k=(f.psn.k||0)-dt;if(f.psn.k<=0){f.psn.k=.5;hurt(f,f.psn.d*.5,f.psn.el,{dot:f.psn.el});if(f.dead)continue}if(f.psn.t<=0)f.psn=null}
  if(f.elite==="nurse"&&(f.nT=(f.nT||0)-dt)<=0){f.nT=2.2;S.parts.push({k:"ring",x:f.x,y:f.y,life:.5,max:.5,c:"#8affc0",sz:130});for(const q of S.foes)if(q!==f&&!q.dead&&Math.hypot(q.x-f.x,q.y-f.y)<150)q.hp=Math.min(q.max,q.hp+q.max*(q.boss?.01:.12))}f.stunCd-=dt;f.hide=Math.max(0,f.hide-dt);f.rush=Math.max(0,f.rush-dt);if(f.hr2)f.hr2=Math.max(0,f.hr2-dt*.12);
  if(f.fk&&(f.fk-=dt)<=0){f.dead=true;poof(f);continue}
  if(f.grow){f.gw=Math.min(.4,(f.gw||0)+dt*.012);f.r=f.r0*(1+f.gw)}
  if(f.holy&&f.stun<=0)f.hp=Math.min(f.max,f.hp+f.max*.012*dt);
  f.x+=(f.tx-f.x)*Math.min(1,dt*5);
  if(f.elite==="call"&&f.y>TOP+40&&(f.sum-=dt)<=0){f.sum=5.5;spawn(CH[S.L.c].pool[0],f.lane,f.x+rnd(-20,20),f.y+16)}
  if(f.ab&&!f.fk&&f.stun<=0&&!S.over)bossAct(f,dt);
  f.sqv+=(-160*f.sq-14*f.sqv)*dt;f.sq+=f.sqv*dt;f.hrv+=(-120*f.hr-10*f.hrv)*dt;f.hr+=f.hrv*dt;
  if(f.kb>0){f.y-=f.kb*dt*14;f.kb=Math.max(0,f.kb-dt*60)}
  const stop=S.L.week&&f.boss?TOP+120*FS:LINE-f.r*.35;
  if(f.y<stop){const sp=f.stun>0?0:f.spd*CFG.sp*FS*S.m.foeSpd*(f.slw>0?.55:1)*(!f.boss&&f.elite!=="rally"&&S.foes.some(q=>q.elite==="rally"&&!q.dead&&q.lane===f.lane)?1.45:1)*(f.rush>0?9:1)*(f.cast&&f.cast.brk?.2:1)*(f.enr?1.7:1)*(f.rage?1+(1-f.hp/f.max)*1.1:1)*(f.heads?.4+f.hd*.3:1)*(1+(f.gw||0)*2)*(1+(f.hr2||0))*(f.ab&&f.ab.includes("holy")&&!f.holy?1.5:1)*(S.lim&&f.y>S.lim?0:1);f.y+=sp*dt*(f.kb>0?.3:1);f.ph+=dt*f.spd*.2*(f.step/8);if(f.ph>f.nextDust){f.nextDust=f.ph+Math.PI;if(!f.slither&&Math.random()<.5)S.parts.push({k:"dust",x:f.x+rnd(-f.r*.4,f.r*.4),y:f.y+f.r*.85,vx:rnd(-20,20),vy:-10,life:.45,max:.45,c:"#a89070",sz:rnd(5,9)})}}
  else if(f.elite==="bomb"&&!f.boss){f.dead=true;nestHurt(f.atk*2.2,f.x);shake(16);S.flash=.2;AU.k("boomx",.9);impact(f.x,LINE,"火",2.4);poof(f)}
  else if(S.L.week&&f.boss)f.y=stop;
  else{f.y=stop;if(f.stun>0)continue;f.bite-=dt;f.lunge=Math.max(0,f.lunge-dt*5);if(f.bite<=0){f.bite=1.1;f.lunge=1;nestHurt(f.atk,f.x);if(S.m.thorn&&!f.dead){hurt(f,f.max*S.m.thorn*(f.boss?.12:1),f.el,{quiet:1});if(f.dead)continue}AU.play("k_claw",.45,rnd(.9,1.1),(f.x/W-.5)*.8);AU.k("knock",.35,.8);shake(f.boss?10:3);
    for(let i=0;i<5;i++)S.parts.push({k:"chip",x:f.x+rnd(-14,14),y:LINE+14,vx:rnd(-120,120),vy:rnd(-200,-80),life:.5,max:.5,c:"#b07a40",sz:rnd(3,6),rot:Math.random()*6});
    }}}
 // 首领扔出来的东西：弹手能撞碎，落到篱笆就砸窝
 for(const b of S.balls){b.y+=b.v*FS*dt;b.x+=(b.tx-b.x)*dt*1.4;b.rot+=dt*5;if(b.y>LINE-4){b.dead=true;nestHurt(b.atk,b.x);shake(6);AU.k("thud",.6);impact(b.x,LINE,"土",1.2)}}
 S.balls=S.balls.filter(b=>!b.dead);
 for(let i=0;i<3;i++)S.seal[i]=Math.max(0,S.seal[i]-dt);S.mud=Math.max(0,S.mud-dt);
 S.foes=S.foes.filter(f=>!f.dead);
 for(const d of S.dying){d.t+=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(!d.f.boss)d.vy+=(d.fly?900:1200)*dt;if(d.fly){const X=d.f.x+d.x;if(X<16&&d.vx<0||X>W-16&&d.vx>0){d.vx*=-.7;AU.k("knock",.35,1.1);S.parts.push({k:"ring",x:X,y:d.f.y+d.y,life:.2,max:.2,c:"#fff",sz:34})}if(Math.random()<.5)S.parts.push({k:"smoke",x:X,y:d.f.y+d.y,vx:0,vy:0,life:.3,max:.3,c:"#fff",sz:rnd(5,10)})}}S.dying=S.dying.filter(d=>d.t<d.T);
 // 守卫
 for(let i=0;i<3;i++){if(S.seal[i]>0||S.guardOff)continue;S.gCd[i]-=dt;S.gKick[i]=Math.max(0,S.gKick[i]-dt*5);if(S.gCd[i]<=0){const tg=S.foes.filter(f=>!f.dead&&f.sp>=1&&!(f.hide>0)&&Math.abs(f.x-LX[i])<70&&f.y>TOP).sort((a,b)=>b.y-a.y)[0];
  if(tg){const G=S.gs[i];S.gCd[i]=G.cd/S.m.rate;S.gKick[i]=1;bolt(G,LX[i],PW(i),tg);if(G.t==="multi")S.foes.filter(f=>f!==tg&&!f.dead&&f.sp>=1&&!(f.hide>0)&&f.y>TOP).sort((a,b)=>Math.hypot(a.x-tg.x,a.y-tg.y)-Math.hypot(b.x-tg.x,b.y-tg.y)).slice(0,2).forEach(f=>bolt(G,LX[i],PW(i),f));if(G.t==="heal")S.nestHp=Math.min(S.nestMax,S.nestHp+S.nestMax*.0035);
   const pan=(LX[i]/W-.5)*.7;if(G.el==="水")AU.play("k_slime0",.22,1.6,pan);else if(G.el==="火")AU.k("firew",.18,1.5,pan);else AU.k("flip",.25,1.3,pan)}else S.gCd[i]=.2}}
 for(const b of S.bolts){const t=b.tx;if(t.dead){b.dead=true;continue}const dx=t.x-b.x,dy=t.y-b.y,L=Math.hypot(dx,dy);b.trail.push([b.x,b.y]);if(b.trail.length>6)b.trail.shift();b.rot+=dt*14;
  if(L<t.r*.6+6){const G=b.p;hurt(t,b.d,b.el,{quiet:1,gd:1,px:b.x,py:b.y,cr:G.t==="crit"?.28:0});if(G.t==="slow")t.slw=1.8;if(G.t==="splash"){S.parts.push({k:"ring",x:b.x,y:b.y,life:.3,max:.3,c:EL[b.el],sz:66});for(const q of S.foes)if(q!==t&&!q.dead&&q.sp>=1&&Math.hypot(q.x-b.x,q.y-b.y)<66)hurt(q,b.d*.6,b.el,{quiet:1,gd:1})}AU.k("thud",.25,1.3,(t.x/W-.5)*.8);b.dead=true;continue}b.x+=dx/L*b.spd*dt;b.y+=dy/L*b.spd*dt;
  if(b.el==="火"&&Math.random()<.6)S.parts.push({k:"ember",x:b.x,y:b.y,vx:rnd(-20,20),vy:rnd(10,40),life:.3,max:.3,c:"#ffb347",sz:rnd(2,4)})}
 S.bolts=S.bolts.filter(b=>!b.dead);
 // 弹手
 S.reload=Math.max(0,S.reload-dt);S.snap=Math.max(0,S.snap-dt);
 for(const s of S.shots){SHOT=s.root||s;s.trail.push([s.x,s.y,s.rot]);if(s.trail.length>7)s.trail.shift();
  const steps=3;for(let k=0;k<steps&&!s.dead;k++){s.x+=s.vx*dt/steps;s.y+=s.vy*dt/steps;s.rot+=dt*9/steps;
   if(s.x<s.r){s.x=s.r;s.vx=Math.abs(s.vx);s.wall++;AU.k("knock",.4,1.2,-.8);impact(s.x,s.y,"土",.5)}if(s.x>W-s.r){s.x=W-s.r;s.vx=-Math.abs(s.vx);s.wall++;AU.k("knock",.4,1.2,.8);impact(s.x,s.y,"土",.5)}
   if(s.y<TOP-40||s.y>H||s.wall>4){s.dead=true;break}
   s.lastT-=dt/steps;
   for(const b of S.balls)if(!b.dead&&Math.hypot(b.x-s.x,b.y-s.y)<b.r+s.r){b.dead=true;S.nSmash++;S.freeze=Math.max(S.freeze,.05);S.energy=Math.min(100,S.energy+4);AU.k("glass",.6);AU.k("rock",.4);impact(b.x,b.y,"土",1.4);S.texts.push({x:b.x,y:b.y-20,vx:0,s:"撞碎！",c:"#7fd8ff",life:.7,max:.7,sz:18});if(s.t==="boom"){s.dead=true;boom(s.x,s.y,s.a.dmg*s.dmgMul,s.a.el,s.pull)}break}
   for(const e of S.evo)if(!e.done&&!s.hit.has(e)&&Math.hypot(e.x-s.x,e.y-s.y)<e.r+s.r){s.hit.add(e);hitEvo(e)}
   if(s.dead)break;
   for(const f of S.foes){if(f.dead||f.sp<1||(s.hit.has(f)&&s.t!=="bounce"))continue;if(s.t==="bounce"&&f===s.last&&s.lastT>0)continue;
    if(Math.hypot(f.x-s.x,f.y-s.y)>f.r*.75+s.r)continue;
    const dm=s.a.dmg*s.dmgMul*(1+s.wall*S.m.wall),pan=(f.x/W-.5)*.8;
    if(s.t==="freeze"){s.dead=true;S.parts.push({k:"ring",x:s.x,y:s.y,life:.4,max:.4,c:"#bfeaff",sz:96});AU.k("glass",.8);for(const q of S.foes)if(!q.dead&&q.sp>=1&&Math.hypot(q.x-s.x,q.y-s.y)<78+q.r*.5){hurt(q,dm,s.a.el,{sling:1,pull:s.pull,quiet:q!==f});freezeF(q,1.7)}shake(4)}
    else if(s.t==="chain"){s.dead=true;hurt(f,dm,s.a.el,{px:s.x,py:s.y,sling:1,pull:s.pull});AU.k("glass",.6,1.5,pan);let p=f;const seen=new Set([f]);for(let k=0;k<3;k++){const q=S.foes.filter(q=>!q.dead&&q.sp>=1&&!seen.has(q)&&Math.hypot(q.x-p.x,q.y-p.y)<230).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];if(!q)break;seen.add(q);S.parts.push({k:"arc",x:p.x,y:p.y,x2:q.x,y2:q.y,life:.28,max:.28,c:EL[s.a.el]});hurt(q,dm*.75,s.a.el,{sling:1,quiet:1,pull:s.pull});p=q}}
    else if(s.t==="split"){s.dead=true;hurt(f,dm,s.a.el,{px:s.x,py:s.y,sling:1,pull:s.pull});AU.k("whoosh",.5,1.6,pan);for(let k=-1;k<2;k++){const a=-1.57+k*.55;S.shots.push({root:SHOT,x:s.x,y:s.y,vx:Math.cos(a)*620,vy:Math.sin(a)*620,r:13,a:s.a,t:"pierce",ft:1,hit:new Set([f]),left:9,wall:0,rot:0,lastT:0,dmgMul:s.dmgMul*.6,pull:s.pull,trail:[]})}}
    else if(s.t==="pierce"||s.t==="push"||s.t==="poison"){s.hit.add(f);if(s.t==="poison")f.psn={t:5,d:dm*.42,el:"木"};hurt(f,dm,s.a.el,{px:s.x,py:s.y,sling:1,pull:s.pull});AU.k("slash",.55,1,pan);AU.k("schwing",.3,1.2,pan);if(s.t==="push"&&!f.dead){f.y=Math.max(TOP+20,f.y-(f.boss?3:74));if(!f.boss)f.stun=Math.max(f.stun,.35);AU.k("thud",.6)}S.freeze=Math.max(S.freeze,.035);
     S.parts.push({k:"slashfx",x:f.x,y:f.y,a:Math.atan2(s.vy,s.vx),life:.18,max:.18,c:"#fff",sz:f.r*1.6})}
    else if(s.t==="bounce"){hurt(f,dm,s.a.el,{px:s.x,py:s.y,sling:1,pull:s.pull});s.last=f;s.lastT=.25;s.left--;const nx=(s.x-f.x),ny=(s.y-f.y),nl=Math.hypot(nx,ny)||1,ux=nx/nl,uy=ny/nl,dot=s.vx*ux+s.vy*uy;
     s.vx-=2*dot*ux;s.vy-=2*dot*uy;if(s.vy>-60)s.vy=-Math.abs(s.vy)-200;
     const hits=4-s.left;S.texts.push({x:s.x,y:s.y-24,vx:0,s:["","啪！","啪啪！","啪啪啪！","哈！"][hits]||"哈！",c:"#e0c8ff",life:.6,max:.6,sz:16+hits*3});AU.k("punchH",.5,1+hits*.12,pan);
     if(s.left<=0)s.dead=true;S.freeze=Math.max(S.freeze,.05);shake(2+hits)}
    else if(s.t==="boom"){s.dead=true;boom(s.x,s.y,dm,s.a.el,s.pull)}
    if(s.dead)break}}}
 SHOT=null;S.shots=S.shots.filter(s=>!s.dead);
 // 粒子、飘字、弹珠
 for(const p of S.parts){p.life-=dt;if(p.vx!==undefined){p.x+=p.vx*dt;p.y+=p.vy*dt}
  if(p.k==="drop"||p.k==="chip"||p.k==="star")p.vy+=620*dt;if(p.k==="ember")p.vy-=60*dt;if(p.k==="leaf"){p.vy+=200*dt;p.vx*=.97;p.vy=Math.min(p.vy,60);p.rot+=dt*6}if(p.k==="chip"||p.k==="star")p.rot=(p.rot||0)+dt*10;
  if(p.k==="smoke"||p.k==="dust"){p.vx*=.9;p.vy*=.9;p.sz+=dt*18}}
 S.parts=S.parts.filter(p=>p.life>0);if(S.parts.length>500)S.parts.splice(0,S.parts.length-500);
 for(const t of S.texts){t.y-=46*dt;t.x+=t.vx*dt;t.vx*=.92;t.life-=dt}S.texts=S.texts.filter(t=>t.life>0);
 for(const c of S.coins){c.t+=dt;if(c.t<.7){c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=900*dt;if(c.gy!==undefined&&c.y>c.gy&&c.vy>0){c.y=c.gy;c.vy*=-.45;c.vx*=.7;if(c.b++<1)AU.k("tick",.15,2)}}
  else{const tx=W-74,ty=24+SAT,k=Math.min(1,(c.t-.7)*3.4);c.x+=(tx-c.x)*k;c.y+=(ty-c.y)*k;if(Math.hypot(tx-c.x,ty-c.y)<10){c.done=true;S.marbles++;S.mBump=1;AU.play("k_coin",.25,1.2+Math.random()*.4)}}}
 S.coins=S.coins.filter(c=>!c.done);S.mBump=Math.max(0,S.mBump-dt*5);
 for(const f of S.fog){f.x+=f.v*dt;if(f.x>W+f.w)f.x=-f.w;if(f.x<-f.w)f.x=W+f.w}{const A=CH[S.L.c].air;for(const f of S.fly){f.p+=dt*f.v;f.x+=Math.sin(f.p*1.3)*12*dt;f.y+=A==="snow"?f.v*46*dt:A==="ember"||A==="bubble"?-f.v*40*dt:Math.cos(f.p)*8*dt;if(f.y>LINE)f.y=TOP-20;if(f.y<TOP-30)f.y=LINE}}
 S.nestHit=Math.max(0,S.nestHit-dt);S.shake=Math.max(0,S.shake-dt*40);S.zoom=Math.max(0,S.zoom-dt*.25);S.flash=Math.max(0,S.flash-dt);S.ultT=Math.max(0,S.ultT-dt);if(S.banner)S.banner.t-=dt}
function nestHurt(a,px){const L=S.L;a=Math.max(1,Math.round(a*L.atkk*S.m.bite*(L.endless?Math.pow(1.05,S.wave):1)));S.nestHp-=a;S.nestHit=.3;S.texts.push({x:px,y:LINE+4,vx:0,s:"-"+a,c:"#ff6a6a",life:.7,max:.7,sz:16});
 if(S.nestHp<=0&&!S.over){S.nestHp=0;S.over=true;later(.8,()=>finish(false))}}
function spawn(k,lane,px,py,elite,fake){const d=def(k),L=S.L,hk=L.hpk*(L.endless?Math.pow(1.105,S.wave):1)*(elite?elite==="huge"?4.4:2.6:1)*S.m.foeHp,hp=fake?1:L.week&&d.boss?1e15:Math.round(d.hp*hk);
 const f={...d,k,hp,max:hp,x:px??LX[lane]+rnd(-8,8),y:py??TOP+d.r*(d.boss?.95:.3),lane,flash:0,kb:0,bite:0,lunge:0,ph:Math.random()*6,nextDust:0,sq:0,sqv:0,hr:0,hrv:0,sp:py!==undefined?1:0,dead:false,sum:3,
  inv:0,stun:0,stunCd:0,hide:0,rush:0,sh:0,abT:3.2,abI:0,cast:null,brkN:0,hd:4,fk:fake||0};
 f.tx=f.x;if(elite){f.elite=elite;f.r*=1.28;f.atk*=1.5;if(elite==="fast")f.spd*=1.55;if(elite==="huge"){f.r*=1.18;f.spd*=.72}if(elite==="bomb")f.spd*=1.25;if(elite==="shield")f.sh=f.shM=hp*.4}if(!f.boss)f.r*=S.m.size;f.r0=f.r;if(L.week&&f.boss&&f.ab)f.ab=f.ab.filter(q=>!["heal","shield","eat","holy"].includes(q)).concat("ball");
 S.foes.push(f);if(f.boss&&!fake){shake(12);S.zoom=.04;BGM.boss=true;AU.play("gaga",1,.55);AU.k("boomx",.7,.6)}return f}
/* ---------- 随机的事：塔况、奇遇、金奶蛙、笼子里的队友、安迪补给 ---------- */
function bolt(p,bx,pw,tg){S.bolts.push({x:bx,y:GY-34,tx:tg,el:p.el,p,d:p.dmg*pw,spd:600,rot:0,trail:[]})}
function addAlly(){if(S.allies.length>=2){S.m.guard*=1.2;return}const p=S.allyP[S.allies.length];S.allies.push({p,x:(LX[S.allies.length]+LX[S.allies.length+1])/2,cd:.5,k:0,in:0});S.texts.push({x:W/2,y:LINE-60,vx:0,s:p.n+"来帮忙了！",c:"#7cf07c",life:1.8,max:1.8,sz:22});AU.play("laugh1",.8);AU.play("k_levelup",.5)}
function hitEvo(e){e.hp--;e.sq=.3;AU.k(e.k==="cage"?"clank":"punch",.7);impact(e.x,e.y,"土",1);if(e.hp>0)return;e.done=1;shake(7);
 for(let i=0;i<14;i++){const a=Math.random()*6.3,v=rnd(120,280);S.parts.push({k:"star",x:e.x,y:e.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,life:.8,max:.8,c:i%2?"#ffe14a":"#fff",sz:rnd(7,12),rot:0})}
 if(e.k==="gold"){S.nGold++;const n=Math.round(22*S.m.marble);for(let i=0;i<Math.min(40,n);i++)S.coins.push({x:e.x,y:e.y,vx:rnd(-200,200),vy:rnd(-320,-120),t:rnd(-.3,0),gy:e.y+50,b:0});AU.play("k_combo",.8);AU.play("laugh2",.8);say2(e,"抓到金奶蛙了！","#ffe14a")}
 if(e.k==="cage"){S.nFree++;for(let i=0;i<8;i++)S.parts.push({k:"chip",x:e.x,y:e.y,vx:rnd(-220,220),vy:rnd(-300,-80),life:.7,max:.7,c:"#8a8a94",sz:rnd(5,10),rot:0});addAlly()}
 if(e.k==="andi"){S.nestHp=Math.min(S.nestMax,S.nestHp+S.nestMax*.2);S.energy=Math.min(100,S.energy+45);AU.play("k_levelup",.7);say2(e,"安迪的补给：回血 + 大招","#7cf07c")}}
const say2=(e,s,c)=>S.texts.push({x:Math.max(135,Math.min(W-135,e.x)),y:e.y-40,vx:0,s,c,life:1.6,max:1.6,sz:20});
function extras(dt){
 for(const v of S.evs)if(!v.done&&v.w===S.wave&&S.wt>=v.t){v.done=1;const l=Math.random()<.5?1:-1;
  if(v.k==="cage")S.evo.push({k:"cage",x:(LX[0]+LX[1])/2+(Math.random()<.5?W*.3:0),y:TOP-40,ty:TOP+(LINE-TOP)*rnd(.3,.5),r:32,hp:3,max:3,life:20,p:S.allyP[Math.min(2,S.allies.length)]});
  else S.evo.push({k:v.k,x:l>0?-40:W+40,y:TOP+(LINE-TOP)*rnd(.18,.4),vx:l*(v.k==="gold"?W/6.5:W/9),r:v.k==="gold"?28:34,hp:v.k==="gold"?2:1,max:2,life:14,ph:0});
  AU.play("k_combo",.6,1.2);S.texts.push({x:W/2,y:TOP+110,vx:0,s:v.k==="gold"?"金奶蛙路过，快打它！":v.k==="cage"?"笼子里关着队友，打 3 下救出来":"安迪送补给来了，打中就归你",c:"#ffe14a",life:2,max:2,sz:18})}
 for(const e of S.evo){e.life-=dt;e.sq=Math.max(0,(e.sq||0)-dt*2);e.ph=(e.ph||0)+dt;if(e.vx)e.x+=e.vx*dt;else e.y+=(e.ty-e.y)*Math.min(1,dt*5);if(e.life<=0||(e.vx&&(e.x<-60||e.x>W+60)))e.done=1}S.evo=S.evo.filter(e=>!e.done);
 for(const a of S.allies){a.in=Math.min(1,a.in+dt*2);a.k=Math.max(0,a.k-dt*5);a.cd-=dt;if(a.cd<=0){const tg=S.foes.filter(f=>!f.dead&&f.sp>=1&&!(f.hide>0)&&f.y>TOP).sort((p,q)=>q.y-p.y)[0];if(tg){a.cd=a.p.cd/S.m.rate;a.k=1;bolt(a.p,a.x,avgPW(),tg)}else a.cd=.2}}
 if(S.m.storm&&(S.stormT-=dt)<=0){S.stormT=6;const t=S.foes.filter(f=>!f.dead&&f.sp>=1);if(t.length){const f=t[Math.floor(Math.random()*t.length)];S.bolt={x:f.x,t:.25};S.flash=.2;AU.k("boomx",.7,1.4);hurt(f,80*avgPW(),"雷",{});if(Math.random()<.25&&!S.m.noSeal){S.seal[f.lane]=1.8;S.sealC="#ffe14a"}}}
 if(S.m.noSeal)S.seal=[0,0,0];
 if(S.tl>0&&!S.over){S.tl-=dt;if(S.tl<=0){S.tl=0;S.over=true;later(.6,()=>finish(true))}}}
/* 奇遇三选一：战斗停住，选完继续。机器人直接随机选 */
const ONCE=["twin","last","unseal"];
function offer(){const p=Object.keys(BOON).filter(k=>!(ONCE.includes(k)&&S.boons.includes(k))&&!(k==="ally"&&S.allies.length>1)&&(!BOON[k].r||Math.random()<.5)).sort(()=>Math.random()-.5).slice(0,3);
 if(S.sim){pickBoon(p[Math.floor(Math.random()*3)]);return}S.aim=null;S.pick=p}
function pickBoon(k){S.pick=null;S.boons.push(k);BOON[k].f(S.m)}

/* ---------- 首领的招：t=蓄力秒数，brk=蓄力时弹手打中 2 下能打断 ---------- */
const lane2=f=>{let i;do i=Math.floor(Math.random()*3);while(i===f.lane);f.lane=i;f.tx=LX[i];return i};
const say=(f,s,c="#ffd0e0")=>S.texts.push({x:Math.max(80,Math.min(W-80,f.x)),y:f.y-f.r*1.45,vx:0,s,c,life:1.1,max:1.1,sz:19});
const heal=(f,p)=>{const h=Math.round(f.max*p);f.hp=Math.min(f.max,f.hp+h);say(f,"+"+h,"#7cf07c")};
const AB={
 mud:{n:"喷泥",t:.9,run(f){S.mud=3.6;AU.play("k_slime0",.9,.7);S.splat=Array.from({length:7},()=>({x:rnd(20,W-20),y:rnd(LINE-150,LINE+20),r:rnd(20,44)}))}},
 summon:{n:"召唤",t:.8,run(f){if(S.L.week&&S.foes.length>7)return;if(S.foes.length>16)return;for(let i=0;i<3;i++)spawn(f.minion,i,LX[i],Math.min(f.y+30,LINE-120))}},
 fog:{n:"躲进雾里",t:.5,run(f){f.hide=3.4;lane2(f);poof(f)}},
 dash:{n:"冲过来了",t:1.1,brk:1,run(f){f.rush=.75;AU.k("whoosh",.9,.7)}},
 heal:{n:"回血",t:2.2,brk:1,run(f){heal(f,.08)}},
 breath:{n:"吸气……要喷火",t:2.3,brk:1,run(f){nestHurt(13,f.x);shake(16);S.flash=.25;AU.k("firew",1);AU.k("boomx",.8);for(let i=0;i<46;i++)S.parts.push({k:"ember",x:f.x+rnd(-16,16),y:f.y+f.r*.4,vx:rnd(-130,130),vy:rnd(300,900),life:.7,max:.7,c:i%3?"#ffb347":"#fff3b0",sz:rnd(5,11)})}},
 seal:{n:"封守卫",t:.9,run(f){const i=Math.floor(Math.random()*3);S.seal[i]=4.2;S.sealC=f.sealC||"#c08bff";AU.play("k_bell",.6,.6);S.parts.push({k:"ring",x:LX[i],y:GY,life:.4,max:.4,c:S.sealC,sz:60})}},
 ball:{n:"扔东西",t:.7,run(f){const a=Math.floor(Math.random()*3);for(const i of[a,(a+1)%3])S.balls.push({x:f.x,y:f.y,tx:LX[i],v:rnd(120,165),r:19,atk:7,rot:0,c:f.ballC||["#fff","#999"]});AU.k("whoosh",.7,.8)}},
 shield:{n:"结盾",t:.7,run(f){f.sh=f.shM=Math.round(f.max*.09);AU.play("k_bell",.5,1.4)}},
 eat:{n:"吞噬",t:1,run(f){const q=S.foes.filter(q=>!q.boss&&!q.dead).sort((a,b)=>Math.hypot(a.x-f.x,a.y-f.y)-Math.hypot(b.x-f.x,b.y-f.y))[0];if(q&&Math.hypot(q.x-f.x,q.y-f.y)<300){q.dead=true;poof(q);heal(f,.06);AU.play("gaga",.9,.6)}}},
 elem:{n:"换属性",t:.5,run(f){const E=Object.keys(EL);f.el=E[(E.indexOf(f.el)+1+Math.floor(Math.random()*4))%5];S.parts.push({k:"ring",x:f.x,y:f.y,life:.4,max:.4,c:EL[f.el],sz:f.r*1.7});say(f,"变成"+f.el+"了",EL[f.el])}},
 thunder:{n:"落雷",t:1,run(f){const i=Math.floor(Math.random()*3);S.seal[i]=2.6;S.sealC="#ffe14a";nestHurt(4,LX[i]);S.bolt={x:LX[i],t:.25};S.flash=.3;shake(12);AU.k("boomx",1,1.3);AU.k("glass",.5,.7)}},
 holy:{n:"圣光",t:.4,run(f){f.holy=!f.holy;say(f,f.holy?"圣光：在回血":"魔焰：变快了",f.holy?"#fff3b0":"#c08bff")}},
 decoy:{n:"变魔术",t:.8,run(f){if(S.foes.some(q=>q.fk))return;poof(f);const ls=[0,1,2].sort(()=>Math.random()-.5);f.lane=ls[0];f.x=f.tx=LX[ls[0]];for(let i=1;i<3;i++){const q=spawn(f.k,ls[i],LX[ls[i]],f.y,null,6.5);q.ab=null}AU.play("k_combo",.7,.8)}},
 blink:{n:"影步",t:.35,run(f){poof(f);lane2(f);f.x=f.tx;AU.k("schwing",.6)}},
 drain:{n:"吸大招能量",t:1.2,brk:1,run(f){const d=Math.min(S.energy,30);S.energy-=d;say(f,`吸走 ${Math.round(d)}% 能量`,"#c08bff")}}};
function bossAct(f,dt){if(f.cast){f.castT-=dt;if(f.castT<=0){const a=f.cast;f.cast=null;a.run(f);f.abT=(f.ab.length===1?5.6:4.2)*(f.heads?1.5-f.hd*.12:1)}return}
 if(f.y<TOP+30)return;f.abT-=dt;if(f.abT<=0){const a=AB[f.ab[f.abI++%f.ab.length]];f.cast=a;f.castT=a.t;f.brkN=0;say(f,a.n+(a.brk?"！打断它":""),a.brk?"#ffe14a":"#ffd0e0");AU.play("gaga",.55,.6)}}
function boom(px,py,d,el,pull){for(const b of S.balls)if(Math.hypot(b.x-px,b.y-py)<90)b.dead=true;shake(9);S.zoom=.03;S.freeze=Math.max(S.freeze,.07);AU.k("boomx",.8);AU.k("sub",.6);AU.play("k_firew0",.4,.8);
 for(const f of S.foes)if(!f.dead&&f.sp>=1&&Math.hypot(f.x-px,f.y-py)<84+f.r*.5)hurt(f,d,el,{quiet:1,sling:1,pull});
 S.parts.push({k:"flashball",x:px,y:py,life:.16,max:.16,c:"#fff6c0",sz:70});
 for(let i=0;i<22;i++){const a=Math.random()*6.3,v=rnd(100,320);S.parts.push({k:"ember",x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.6,max:.6,c:i%3?"#ffb347":"#fff3b0",sz:rnd(4,8)})}
 for(let i=0;i<12;i++){const a=Math.random()*6.3,v=rnd(40,120);S.parts.push({k:"smoke",x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,life:.9,max:.9,c:"#8a7a6a",sz:rnd(14,26)})}
 for(let i=0;i<8;i++)S.parts.push({k:"drop",x:px,y:py,vx:rnd(-200,200),vy:rnd(-300,-100),life:.6,max:.6,c:"#b8864a",sz:rnd(3,5)});
 S.parts.push({k:"ring",x:px,y:py,life:.35,max:.35,c:"#ffd27a",sz:100})}

/* ---------- 画 ---------- */
function img(k,cx,cy,w,flip){const i=IMG[k];if(!i)return;const h=w*i.height/i.width;x.save();x.translate(cx,cy);if(flip)x.scale(-1,1);x.drawImage(i,-w/2,-h/2,w,h);x.restore()}
function rr(px,py,w,h,r){x.beginPath();x.roundRect?x.roundRect(px,py,w,h,r):x.rect(px,py,w,h)}
function star(r){x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr2=i%2?r*.4:r;x.lineTo(Math.cos(a)*rr2,Math.sin(a)*rr2)}x.closePath()}
/* 画一只怪：脚底为锚点，走路踮步+左右晃+挤压，挨打压扁+歪头+闪白 */
function drawFoe(f,o={}){const i=IMG[f.img];if(!i)return;let w=f.r*2.3,h=w*i.height/i.width;if(f.boss&&h>f.r*2.45){w*=f.r*2.45/h;h=f.r*2.45}const feet=f.y+f.r*.9;
 let sx=1,sy=1,rot=f.hr||0,lift=0;
 if(!o.dead){const s=Math.sin(f.ph);if(f.jelly){sx=1+s*.07;sy=1-s*.07}else if(f.slither){rot+=s*.12}else{lift=-Math.abs(s)*f.r*.16;rot+=s*.07;sy=1+Math.abs(Math.cos(f.ph))*.05;sx=1/sy}
  sx*=1+f.sq;sy*=1-f.sq;if(f.lunge>0){lift+=f.lunge*f.r*.25;sy*=1-f.lunge*.08}}
 x.fillStyle="rgba(0,0,0,.3)";x.beginPath();x.ellipse(f.x,feet,f.r*.85*(o.dead?Math.max(0,1-o.k):1),f.r*.26,0,0,6.3);x.fill();
 if(f.elite){const c=TRAIT[f.elite].c,g=x.createRadialGradient(f.x,feet-h*.4,4,f.x,feet-h*.4,w*.75);g.addColorStop(0,c+"88");g.addColorStop(1,c+"00");x.fillStyle=g;x.beginPath();x.arc(f.x,feet-h*.4,w*.75,0,6.3);x.fill();x.strokeStyle="#ffd23e";x.lineWidth=2.5;x.beginPath();x.ellipse(f.x,feet,f.r*(1+Math.sin(S.t*5)*.06),f.r*.32,0,0,6.3);x.stroke()}
 if(f.holy){x.strokeStyle="rgba(255,243,176,.9)";x.lineWidth=5;x.beginPath();x.ellipse(f.x,feet-h-6,f.r*.5,f.r*.14,0,0,6.3);x.stroke()}
 x.save();if(f.hide>0)x.globalAlpha=.32;
 if(f.sp<1){x.beginPath();x.rect(f.x-w,feet-h*2,w*2,h*2);x.clip();lift+=(1-f.sp)*h;
  x.fillStyle="rgba(40,50,30,.8)";x.beginPath();x.ellipse(f.x,feet,f.r*1.1,f.r*.3,0,0,6.3);x.fill()}
 x.translate(f.x+(S.freeze>0&&f.flash>0&&!o.dead?rnd(-4,4):0),feet+lift);
 if(o.dead){x.translate(o.dx,-o.up);x.rotate(o.rot);const sc=o.fly?1.12-o.k*.35:o.k<.15?1+o.k*2:Math.max(0,1.3-(o.k-.15)*1.6);sx*=sc;sy*=sc;x.globalAlpha=Math.max(0,o.fly?Math.min(1,(1-o.k)*2.5):1-o.k*1.2)}
 x.rotate(rot);x.scale(sx*(f.lane===2&&!f.boss?-1:1),sy);
 x.drawImage(i,-w/2,-h,w,h);
 if(f.frz>0&&!o.dead){const wi=white(f.img);if(wi){x.globalAlpha=.45;x.drawImage(wi,-w/2,-h,w,h);x.globalAlpha=1}}
 if(f.flash>0||(o.dead&&o.k<.25)){const wi=white(f.img);if(wi){x.globalAlpha=o.dead?.9:f.flash/.13*.85;x.drawImage(wi,-w/2,-h,w,h)}}
 x.restore();x.globalAlpha=1;
 if(o.dead||f.sp<1||f.fk)return;
 if(f.sh>0){const cy=feet-h*.45,rx=w*.62,ry=h*.62;const g=x.createRadialGradient(f.x,cy,rx*.3,f.x,cy,Math.max(rx,ry));g.addColorStop(0,"rgba(160,225,255,.05)");g.addColorStop(1,"rgba(160,225,255,.5)");x.fillStyle=g;x.strokeStyle="rgba(220,245,255,.9)";x.lineWidth=2.5;x.beginPath();x.ellipse(f.x,cy,rx,ry,0,0,6.3);x.fill();x.stroke()}
 if(f.frz>0){x.fillStyle="rgba(170,225,255,.55)";x.strokeStyle="#e8f8ff";x.lineWidth=1.5;for(let i=-1;i<2;i++){const q=f.r*(i?.5:.75);x.beginPath();x.moveTo(f.x+i*f.r*.6-7,feet+4);x.lineTo(f.x+i*f.r*.6+i*4,feet-q);x.lineTo(f.x+i*f.r*.6+7,feet+4);x.closePath();x.fill();x.stroke()}}
 if(f.psn)for(let i=0;i<3;i++){const q=(S.t*.9+i*.33)%1;x.globalAlpha=(1-q)*.8;x.fillStyle=f.psn.el==="火"?"#ff8a3d":"#9be04a";x.beginPath();x.arc(f.x+Math.sin(i*2.4+S.t*3)*f.r*.5,feet-h*.2-q*h*.8,4-q*2,0,6.3);x.fill()}x.globalAlpha=1;
 if(f.plates>0)for(let i=0;i<f.plates;i++){const a=S.t*.9+i*6.283/f.plates,px=f.x+Math.cos(a)*w*.55,py=feet-h*.42+Math.sin(a)*h*.2;x.save();x.translate(px,py);x.rotate(a);x.fillStyle="#6a5a48";x.fillRect(-9,-7,18,14);x.fillStyle="#a8957a";x.fillRect(-7,-6,13,6);x.restore()}
 if(f.stun>0)for(let i=0;i<4;i++){const a=S.t*5+i*1.57;x.save();x.translate(f.x+Math.cos(a)*f.r*.6,feet-h-4+Math.sin(a)*6);x.fillStyle="#ffe14a";star(7);x.fill();x.restore()}
 if(f.elite){x.font="900 11px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.lineWidth=3;x.strokeStyle="rgba(0,0,0,.75)";x.strokeText("精英·"+TRAIT[f.elite].n,f.x,feet-h-14);x.fillStyle=TRAIT[f.elite].c;x.fillText("精英·"+TRAIT[f.elite].n,f.x,feet-h-14)}
 const bx=f.x-f.r*.85,by=feet-h*.95;x.fillStyle="rgba(0,0,0,.45)";x.beginPath();x.arc(bx,by,8,0,6.3);x.fill();x.fillStyle=EL[f.el];x.beginPath();x.arc(bx,by,6,0,6.3);x.fill();
 x.fillStyle="#fff";x.font="900 8px sans-serif";x.textAlign="center";x.fillText(f.el,bx,by+3);
 if(f.hp<f.max&&!f.boss){const bw=f.r*1.5,yy=feet-h-6;x.fillStyle="rgba(0,0,0,.6)";rr(f.x-bw/2-1,yy-1,bw+2,7,4);x.fill();x.fillStyle="#ff8a7a";rr(f.x-bw/2,yy,bw*Math.max(0,f.hp)/f.max,5,3);x.fill()}
 if(f.cast){const k=1-f.castT/f.cast.t,b=f.cast.brk,cy=feet-h*.45,R0=Math.max(w,h)*.58;x.strokeStyle="rgba(0,0,0,.4)";x.lineWidth=7;x.beginPath();x.arc(f.x,cy,R0,0,6.3);x.stroke();x.strokeStyle=b?"#ffe14a":"#ff8ab0";x.lineWidth=5;x.beginPath();x.arc(f.x,cy,R0,-1.57,-1.57+6.283*k);x.stroke();
  if(b)for(let i=0;i<2;i++){x.fillStyle=i<f.brkN?"#7cf07c":"rgba(0,0,0,.55)";x.strokeStyle="#fff";x.lineWidth=2;x.beginPath();x.arc(f.x-10+i*20,feet+12,6,0,6.3);x.fill();x.stroke()}}}
function drawBall(b){x.save();x.translate(b.x,b.y);x.rotate(b.rot);const g=x.createRadialGradient(-6,-7,2,0,0,b.r);g.addColorStop(0,b.c[0]);g.addColorStop(1,b.c[1]);x.shadowColor=b.c[0];x.shadowBlur=14;x.fillStyle=g;x.beginPath();x.arc(0,0,b.r,0,6.3);x.fill();x.shadowBlur=0;x.strokeStyle="rgba(255,90,90,.9)";x.lineWidth=2;x.setLineDash([5,5]);x.beginPath();x.arc(0,0,b.r+5,0,6.3);x.stroke();x.setLineDash([]);x.restore()}
function drawSeals(){for(let i=0;i<3;i++)if(S.seal[i]>0){const cx=LX[i],cy=GY-2;x.globalAlpha=Math.min(1,S.seal[i]*2);x.fillStyle="rgba(20,10,40,.55)";x.beginPath();x.arc(cx,cy,36,0,6.3);x.fill();x.strokeStyle=S.sealC;x.lineWidth=3;x.beginPath();x.arc(cx,cy,36,-1.57,-1.57+6.283*Math.min(1,S.seal[i]/4.2));x.stroke();
  x.lineWidth=2;x.beginPath();for(let k=0;k<5;k++){const a=S.t+k*2.513;x.lineTo(cx+Math.cos(a)*30,cy+Math.sin(a)*30)}x.closePath();x.stroke();x.fillStyle="#fff";x.font="900 12px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText("封住了",cx,cy+4);x.globalAlpha=1}}
function drawParts(){for(const p of S.parts){const a=Math.max(0,p.life/p.max);
 if(p.k==="ring"){x.strokeStyle=p.c;x.globalAlpha=a;x.lineWidth=4*a+1;x.beginPath();x.arc(p.x,p.y,p.sz*(1-a)+6,0,6.3);x.stroke()}
 else if(p.k==="spark"){x.strokeStyle=p.c;x.globalAlpha=a;x.lineWidth=2;x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.04,p.y-p.vy*.04);x.stroke()}
 else if(p.k==="smoke"||p.k==="dust"){x.globalAlpha=a*.55;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.sz,0,6.3);x.fill()}
 else if(p.k==="star"){x.save();x.translate(p.x,p.y);x.rotate(p.rot||0);x.globalAlpha=a;x.fillStyle=p.c;star(p.sz);x.fill();x.restore()}
 else if(p.k==="leaf"){x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.globalAlpha=a;x.fillStyle=p.c;x.beginPath();x.ellipse(0,0,p.sz,p.sz*.45,0,0,6.3);x.fill();x.strokeStyle="rgba(30,80,20,.6)";x.lineWidth=1;x.beginPath();x.moveTo(-p.sz,0);x.lineTo(p.sz,0);x.stroke();x.restore()}
 else if(p.k==="chip"){x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.globalAlpha=a;x.fillStyle=p.c;x.fillRect(-p.sz/2,-p.sz/3,p.sz,p.sz*.66);x.restore()}
 else if(p.k==="drop"){x.globalAlpha=a;x.fillStyle=p.c;x.beginPath();x.ellipse(p.x,p.y,p.sz*.7,p.sz,Math.atan2(p.vy,p.vx)+1.57,0,6.3);x.fill()}
 else if(p.k==="ember"){x.globalCompositeOperation="lighter";x.globalAlpha=a;x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,p.sz*a+1,0,6.3);x.fill();x.globalCompositeOperation="source-over"}
 else if(p.k==="zap"){x.globalCompositeOperation="lighter";x.globalAlpha=a;x.strokeStyle=p.c;x.lineWidth=2.5;x.beginPath();x.moveTo(p.x,p.y);for(let i=1;i<=4;i++)x.lineTo(p.x+Math.cos(p.a)*p.sz*i/4+rnd(-6,6),p.y+Math.sin(p.a)*p.sz*i/4+rnd(-6,6));x.stroke();x.globalCompositeOperation="source-over"}
 else if(p.k==="arc"){x.globalCompositeOperation="lighter";x.globalAlpha=a;for(const[w,c]of[[7,p.c],[2.5,"#fff"]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(p.x,p.y);for(let i=1;i<5;i++)x.lineTo(p.x+(p.x2-p.x)*i/5+rnd(-10,10),p.y+(p.y2-p.y)*i/5+rnd(-10,10));x.lineTo(p.x2,p.y2);x.stroke()}x.globalCompositeOperation="source-over"}
 else if(p.k==="burst"){x.save();x.translate(p.x,p.y);x.rotate(p.a);const q=p.sz*(1.25-a*.45);for(const[c,m]of[[p.c,1],["#fff",.62]]){x.globalAlpha=Math.min(1,a*1.6);x.fillStyle=c;x.beginPath();for(let i=0;i<16;i++){const r=q*m*(i%2?.45:i%4?.8:1.05);x.lineTo(Math.cos(i*.3927)*r,Math.sin(i*.3927)*r)}x.closePath();x.fill()}x.restore()}
 else if(p.k==="slashfx"){x.save();x.translate(p.x,p.y);x.rotate(p.a);x.globalAlpha=a;x.strokeStyle="#fff";x.lineWidth=5*a+1;x.beginPath();x.moveTo(-p.sz*(1-a),0);x.lineTo(p.sz*(1.2-a),0);x.stroke();x.restore()}
 else if(p.k==="flashball"){const g=x.createRadialGradient(p.x,p.y,1,p.x,p.y,p.sz);g.addColorStop(0,`rgba(255,250,220,${a})`);g.addColorStop(1,"rgba(255,180,80,0)");x.globalAlpha=1;x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,p.sz,0,6.3);x.fill()}}
 x.globalAlpha=1}
function drawBolt(b){const c=EL[b.el];
 for(let i=0;i<b.trail.length;i++){const t=b.trail[i];x.globalAlpha=i/b.trail.length*.4;x.fillStyle=c;x.beginPath();x.arc(t[0],t[1],3+i*.4,0,6.3);x.fill()}x.globalAlpha=1;
 x.save();x.translate(b.x,b.y);
 if(b.el==="水"){const a=Math.atan2(b.tx.y-b.y,b.tx.x-b.x);x.rotate(a+1.57);x.fillStyle="#bfe8ff";x.beginPath();x.moveTo(0,-9);x.quadraticCurveTo(7,2,0,7);x.quadraticCurveTo(-7,2,0,-9);x.fill();x.fillStyle=c;x.beginPath();x.arc(0,2,4,0,6.3);x.fill()}
 else if(b.el==="火"){x.globalCompositeOperation="lighter";const g=x.createRadialGradient(0,0,1,0,0,11);g.addColorStop(0,"#fff6c0");g.addColorStop(.5,"#ffb347");g.addColorStop(1,"rgba(255,80,30,0)");x.fillStyle=g;x.beginPath();x.arc(0,0,11,0,6.3);x.fill();x.globalCompositeOperation="source-over"}
 else if(b.el==="土"){x.rotate(b.rot);x.fillStyle="#8a6030";x.beginPath();x.moveTo(-7,-3);x.lineTo(-1,-7);x.lineTo(7,-2);x.lineTo(4,6);x.lineTo(-5,5);x.closePath();x.fill();x.fillStyle="#d8b070";x.beginPath();x.moveTo(-4,-3);x.lineTo(0,-5);x.lineTo(3,-1);x.closePath();x.fill()}
 else if(b.el==="雷"){x.globalCompositeOperation="lighter";x.strokeStyle="#e8d8ff";x.lineWidth=2.5;x.beginPath();for(let i=0;i<5;i++)x.lineTo(rnd(-5,5),-10+i*5);x.stroke();x.fillStyle=c;x.beginPath();x.arc(0,0,5,0,6.3);x.fill();x.globalCompositeOperation="source-over"}
 else{x.rotate(b.rot);x.fillStyle=c;x.beginPath();x.ellipse(0,0,9,4,0,0,6.3);x.fill();x.strokeStyle="#2a6a20";x.lineWidth=1;x.beginPath();x.moveTo(-9,0);x.lineTo(9,0);x.stroke()}
 x.restore()}
function draw(){
 x.save();
 const kx=Math.max(-14,Math.min(14,S.kx)),ky=Math.max(-14,Math.min(14,S.ky)),z=1+S.zoom+Math.max(Math.abs(kx)/W,Math.abs(ky)/H)*2;x.fillStyle="#1a1210";x.fillRect(0,0,W,H);if(z!==1){const zx=S.zx||W/2,zy=S.zx?S.zy:H*.45;x.translate(zx,zy);x.scale(z,z);x.translate(-zx,-zy)}if(S.zoom<=0)S.zx=0;
 x.translate(kx,ky);
 if(S.shake>0)x.translate(rnd(-1,1)*S.shake,rnd(-1,1)*S.shake);
 const bg=IMG["bg_"+S.L.bg];if(bg){const s=Math.max(W/bg.width,(LINE+40)/bg.height);const bw=bg.width*s,bh=bg.height*s;x.drawImage(bg,(W-bw)/2,LINE+40-bh,bw,bh);if(LINE+40-bh>0){x.fillStyle="#1d2a1a";x.fillRect(0,0,W,LINE+40-bh)}}
 let g=x.createLinearGradient(0,0,0,LINE);g.addColorStop(0,"rgba(10,14,20,.6)");g.addColorStop(.3,"rgba(10,14,20,.05)");g.addColorStop(1,"rgba(10,20,10,.3)");x.fillStyle=g;x.fillRect(0,0,W,LINE+40);
 if(BGM.boss){x.fillStyle=`rgba(60,0,20,${.12+Math.sin(S.t*2)*.05})`;x.fillRect(0,0,W,LINE+40)}
 for(let i=0;i<3;i++){g=x.createLinearGradient(0,TOP,0,LINE);g.addColorStop(0,"rgba(255,240,200,0)");g.addColorStop(1,"rgba(255,240,200,.12)");x.fillStyle=g;rr(LX[i]-34,TOP,68,LINE-TOP,30);x.fill()}
 for(const f of S.fog){const gg=x.createRadialGradient(f.x,f.y,4,f.x,f.y,f.w*.5);gg.addColorStop(0,"rgba(220,235,220,.16)");gg.addColorStop(1,"rgba(220,235,220,0)");x.fillStyle=gg;x.beginPath();x.ellipse(f.x,f.y,f.w*.5,f.w*.18,0,0,6.3);x.fill()}
 const fs=S.foes.filter(f=>!f.dead).sort((a,b)=>a.y-b.y);for(const f of fs)drawFoe(f);
 for(const e of S.evo)drawEvo(e);
 for(const b of S.balls)drawBall(b);
 for(const d of S.dying){drawFoe(d.f,{dead:1,k:d.t/d.T,dx:d.x,up:-d.y,rot:d.rot*d.t,fly:d.fly})}
 {const C=CH[S.L.c],bu=C.air==="bubble",sn=C.air==="snow";if(!sn&&!bu)x.globalCompositeOperation="lighter";for(const f of S.fly){const a=sn?.85:.4+Math.sin(f.p*3)*.35;if(bu){x.strokeStyle=`rgba(${C.ac},${a})`;x.lineWidth=1.2;x.beginPath();x.arc(f.x,f.y,3+f.v*4,0,6.3);x.stroke();continue}
  x.fillStyle=`rgba(${C.ac},${a})`;x.beginPath();x.arc(f.x,f.y,sn?1.5+f.v*1.8:2,0,6.3);x.fill();if(!sn){x.fillStyle=`rgba(${C.ac},${a*.25})`;x.beginPath();x.arc(f.x,f.y,6,0,6.3);x.fill()}}x.globalCompositeOperation="source-over"}
 if(S.bolt&&(S.bolt.t-=.016)>0){x.globalCompositeOperation="lighter";for(const[w,c]of[[14,"rgba(255,225,74,.35)"],[5,"#fff6c0"]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(S.bolt.x+rnd(-20,20),0);for(let y=60;y<GY;y+=60)x.lineTo(S.bolt.x+rnd(-18,18),y);x.lineTo(S.bolt.x,GY);x.stroke()}x.globalCompositeOperation="source-over"}
 for(const b of S.bolts)drawBolt(b);
 x.drawImage(BASE,0,0,W,H);
 if(S.nestHit>0){x.fillStyle=`rgba(255,60,60,${S.nestHit*.5})`;x.fillRect(0,LINE-10,W,50)}
 drawGuards();drawAllies();drawSeals();
 const a=S.aim,v=a&&aimVec(),cx=W/2;drawSling(v);
 if(v&&S.mud<=0){let sx=cx,sy=SY-30,vx=v.dx,vy=v.dy,len=(180+v.p*380)*S.m.aim,b=0,n=0;for(let d=0;d<len;d+=14,n++){sx+=vx*14;sy+=vy*14;if(sx<20||sx>W-20){vx=-vx;b++;if(b>2)break}if(sy<TOP)break;x.globalAlpha=(1-d/len)*.9;x.fillStyle=n%2?"#fff":EL[S.as[S.ammoIdx].el];x.beginPath();x.arc(sx,sy,3.2,0,6.3);x.fill()}x.globalAlpha=1}
 for(const s of S.shots){for(let i=0;i<s.trail.length;i++){const t=s.trail[i];if(s.ft)continue;x.globalAlpha=i/s.trail.length*.28;img(s.a.img,t[0],t[1],40)}x.globalAlpha=1;
  if(s.ft){x.save();x.translate(s.x,s.y);x.rotate(Math.atan2(s.vy,s.vx));x.fillStyle="#fff";x.strokeStyle=EL[s.a.el];x.lineWidth=2.5;x.beginPath();x.ellipse(0,0,15,6,0,0,6.3);x.fill();x.stroke();x.beginPath();x.moveTo(-15,0);x.lineTo(12,0);x.stroke();x.restore();continue}
  x.save();x.translate(s.x,s.y);x.rotate(s.rot);x.shadowColor=EL[s.a.el];x.shadowBlur=16;img(s.a.img,0,0,46);x.restore()}
 drawParts();
 for(const c of S.coins){const gg=x.createRadialGradient(c.x-2,c.y-2,1,c.x,c.y,7);gg.addColorStop(0,"#ffffff");gg.addColorStop(.4,"#8fe0ff");gg.addColorStop(1,"#2a8ad0");x.fillStyle=gg;x.beginPath();x.arc(c.x,c.y,6.5,0,6.3);x.fill()}
 x.textAlign="center";for(const t of S.texts){const age=t.max-t.life,sc=age<.12?(t.big?1.9:1.6)-age*(t.big?7.5:5):1;x.globalAlpha=Math.min(1,t.life*3);x.save();x.translate(t.x,t.y);x.scale(sc,sc);x.font=`900 ${t.sz}px -apple-system,PingFang SC,sans-serif`;x.lineWidth=4;x.lineJoin="round";x.strokeStyle="rgba(20,10,20,.85)";x.strokeText(t.s,0,0);x.fillStyle=t.c;x.fillText(t.s,0,0);x.restore()}x.globalAlpha=1;
 if(S.mud>0&&S.splat){x.globalAlpha=Math.min(1,S.mud)*.92;for(const b of S.splat){x.fillStyle="#5a4326";x.beginPath();x.arc(b.x,b.y,b.r,0,6.3);x.arc(b.x+b.r*.9,b.y+b.r*.3,b.r*.45,0,6.3);x.arc(b.x-b.r*.7,b.y+b.r*.6,b.r*.4,0,6.3);x.fill();x.fillStyle="rgba(255,235,190,.18)";x.beginPath();x.ellipse(b.x-b.r*.3,b.y-b.r*.35,b.r*.35,b.r*.18,-.5,0,6.3);x.fill()}x.globalAlpha=1}
 drawUlt();
 if(S.ultT>0){const k=1-S.ultT/1.4,ux=-90+k*(W+180),uy=H*.4;for(let i=0;i<6;i++){x.fillStyle=["#ff6a6a","#ffb347","#ffe14a","#7cf07c","#6ad4ff","#c08bff"][i];x.globalAlpha=.55;x.fillRect(-90,uy-30+i*10,ux+50,10)}x.globalAlpha=1;
  x.save();x.translate(ux,uy+Math.sin(k*30)*6);x.rotate(Math.sin(k*20)*.15);img("xsr",0,0,150);x.restore();
  if(Math.random()<.6)S.parts.push({k:"star",x:ux-40,y:uy+rnd(-40,40),vx:rnd(-80,-20),vy:rnd(-40,40),life:.6,max:.6,c:["#ff6a6a","#ffe14a","#6ad4ff","#c08bff"][Math.floor(Math.random()*4)],sz:rnd(6,10)})}
 x.restore();
 drawHUD();
 if(S.banner&&S.banner.t>0){const B0=S.banner;if(!B0.T)B0.T=B0.t+.2;const t=B0.t,el=B0.T-t,k=Math.min(1,t*2.5,el*5),y=H*.33;x.globalAlpha=Math.max(0,k);const sw=W*Math.min(1,el*4),bh=S.banner.sub?72:58;
  const gg=x.createLinearGradient(0,0,W,0);const mid=S.banner.boss?"rgba(90,0,20,.85)":"rgba(0,0,0,.7)";gg.addColorStop(0,"rgba(0,0,0,0)");gg.addColorStop(.2,mid);gg.addColorStop(.8,mid);gg.addColorStop(1,"rgba(0,0,0,0)");
  x.fillStyle=gg;x.fillRect((W-sw)/2,y-34,sw,bh);x.fillStyle=S.banner.boss?"#ff6a8a":"#ffe07a";x.fillRect((W-sw)/2,y-34,sw,2);x.fillRect((W-sw)/2,y-34+bh,sw,2);
  x.textAlign="center";x.font="900 28px -apple-system,PingFang SC,sans-serif";x.lineWidth=5;x.strokeStyle="rgba(0,0,0,.6)";x.strokeText(S.banner.s,W/2,y+6);x.fillStyle=S.banner.boss?"#ffb0c0":"#ffe07a";x.fillText(S.banner.s,W/2,y+6);
  if(S.banner.sub){let fz=14;x.font=`700 ${fz}px -apple-system,PingFang SC,sans-serif`;while(fz>10&&x.measureText(S.banner.sub).width>W-24)x.font=`700 ${--fz}px -apple-system,PingFang SC,sans-serif`;x.fillStyle="rgba(255,255,255,.8)";x.fillText(S.banner.sub,W/2,y+27)}x.globalAlpha=1}
 if(S.combo>=2){const k=1+S.comboPop*.35;x.save();x.translate(W/2,TOP+36);x.scale(k,k);x.textAlign="center";x.font="900 22px -apple-system,PingFang SC,sans-serif";x.lineWidth=5;x.strokeStyle="rgba(0,0,0,.6)";
  const tx=`${S.combo} 连击`;x.strokeText(tx,0,0);const cg=x.createLinearGradient(0,-16,0,4);cg.addColorStop(0,"#fff6c0");cg.addColorStop(1,S.combo>=10?"#ff6a3d":"#ffb347");x.fillStyle=cg;x.fillText(tx,0,0);
  x.fillStyle="rgba(255,255,255,.25)";rr(-40,6,80,4,2);x.fill();x.fillStyle="#ffd23e";rr(-40,6,80*Math.max(0,S.comboT)/1.8,4,2);x.fill();x.restore()}
 /* 新手：一只手指反复示范往哪边拉（对着最前面那只怪） */
 if(S.tg&&S.L.i===0&&S.tg.k===0&&!S.aim){const f=S.foes.find(f=>!f.dead&&f.sp>=1);if(f){const a=W/2-f.x,b=SY-30-f.y,l=Math.hypot(a,b),k=Math.min(1,(S.t*.7%1)*1.35),px=W/2+a/l*k*78,py=SY-30+b/l*k*78;x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=4;x.setLineDash([3,8]);x.lineCap="round";x.beginPath();x.moveTo(W/2,SY-30);x.lineTo(px,py);x.stroke();x.setLineDash([]);
  x.fillStyle="rgba(255,224,122,.35)";x.beginPath();x.arc(px,py,20,0,6.3);x.fill();x.fillStyle="#fff";x.strokeStyle="#4a2a10";x.lineWidth=2.5;x.beginPath();x.arc(px,py,11,0,6.3);x.fill();x.stroke()}}
 /* 连击越高，两边越亮 */
 if(S.combo>=10&&!S.over){const c=S.combo>=30?"255,90,160":S.combo>=20?"255,110,60":"255,190,60",w=44+Math.sin(S.t*8)*8;for(const r of[0,1]){const g=x.createLinearGradient(r?W:0,0,r?W-w:w,0);g.addColorStop(0,`rgba(${c},.55)`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(r?W-w:0,TOP-40,w,LINE-TOP+40)}}
 if(S.flash>0){x.fillStyle=`rgba(255,255,255,${S.flash})`;x.fillRect(0,0,W,H)}}
function drawEvo(e){const sx=1+(e.sq||0),sy=1-(e.sq||0);x.save();
 const g=x.createRadialGradient(e.x,e.y,4,e.x,e.y,e.r*2);g.addColorStop(0,"rgba(255,225,100,.45)");g.addColorStop(1,"rgba(255,225,100,0)");x.fillStyle=g;x.beginPath();x.arc(e.x,e.y,e.r*2,0,6.3);x.fill();
 if(e.k==="gold"){x.translate(e.x,e.y-Math.abs(Math.sin(e.ph*8))*16);x.scale(sx*(e.vx>0?1:-1),sy);x.rotate(Math.sin(e.ph*8)*.12);img("hg",0,0,60);if(Math.random()<.4)S.parts.push({k:"star",x:e.x,y:e.y,vx:rnd(-30,30),vy:rnd(-30,30),life:.5,max:.5,c:"#ffe14a",sz:6,rot:0})}
 else if(e.k==="andi"){x.translate(e.x,e.y+Math.sin(e.ph*2.4)*10);x.rotate(Math.sin(e.ph*2)*.07);x.strokeStyle="rgba(255,255,255,.7)";x.lineWidth=1.5;for(const d of[-13,0,13]){x.beginPath();x.moveTo(0,-14);x.lineTo(d,-52);x.stroke();x.fillStyle=d<0?"#ff6a7a":d?"#6ad4ff":"#ffe14a";x.beginPath();x.ellipse(d,-60-(d?0:8),11,14,0,0,6.3);x.fill();x.fillStyle="rgba(255,255,255,.5)";x.beginPath();x.ellipse(d-4,-65-(d?0:8),3,4,0,0,6.3);x.fill()}img("andi",0,4,58)}
 else{x.translate(e.x,e.y);x.scale(sx,sy);x.strokeStyle="#55555e";x.lineWidth=3;x.beginPath();x.moveTo(0,-34);x.lineTo(0,-(e.y-TOP)-60);x.stroke();img(e.p.img,0,4,44);x.strokeStyle="#b8b8c4";x.lineWidth=3.5;for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(i*13,-26);x.lineTo(i*13,30);x.stroke()}x.fillStyle="#6a6a76";rr(-32,-34,64,10,4);x.fill();rr(-32,28,64,9,4);x.fill()}
 x.restore();if(e.max>1)for(let i=0;i<e.max;i++){x.fillStyle=i<e.hp?"#ffe14a":"rgba(0,0,0,.5)";x.beginPath();x.arc(e.x+(i-(e.max-1)/2)*14,e.y+e.r+16,5,0,6.3);x.fill()}}
function drawAllies(){for(const a of S.allies){const cy=GY+30+(1-a.in)*60,k=a.k;x.globalAlpha=a.in;x.fillStyle="rgba(0,0,0,.35)";x.beginPath();x.ellipse(a.x,cy,17,5,0,0,6.3);x.fill();x.save();x.translate(a.x,cy);x.scale(1-k*.06,1+k*.08+Math.sin(S.t*3)*.03);const i0=IMG[a.p.img];if(i0){let w=40,h=w*i0.height/i0.width;if(h>52){w*=52/h;h=52}x.drawImage(i0,-w/2,-h,w,h)}x.restore();x.globalAlpha=1;x.fillStyle="#7cf07c";x.font="800 10px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText("队友",a.x,cy+15)}}
function drawHUD(){x.save();x.translate(0,SAT);const g=x.createLinearGradient(0,-SAT,0,84);g.addColorStop(0,"rgba(8,6,16,.85)");g.addColorStop(1,"rgba(8,6,16,0)");x.fillStyle=g;x.fillRect(0,-SAT,W,84+SAT);
 x.fillStyle="rgba(255,255,255,.1)";rr(10,10,78,36,12);x.fill();x.strokeStyle="rgba(255,224,122,.5)";x.lineWidth=1.5;x.stroke();
 x.textAlign="left";x.fillStyle="#ffe07a";x.font="900 15px -apple-system,PingFang SC,sans-serif";x.fillText(S.L.no,20,30);x.fillStyle="rgba(255,255,255,.75)";x.font="700 10px -apple-system,PingFang SC,sans-serif";x.fillText((S.L.d?DIFF[S.L.d].n+" ":"")+S.L.ch,20,42);
 const hx=98,hw=W-98-122;x.save();x.translate(hx+8,22);x.fillStyle=S.nestHit>0?"#fff":"#ff5a7a";x.beginPath();x.moveTo(0,6);x.bezierCurveTo(-11,-3,-6,-12,0,-6);x.bezierCurveTo(6,-12,11,-3,0,6);x.fill();x.restore();
 x.fillStyle="rgba(0,0,0,.5)";rr(hx+20,16,hw,11,6);x.fill();const pr=Math.max(0,S.nestHp)/S.nestMax;x.fillStyle=pr>.5?"#7cf07c":pr>.25?"#ffd23e":"#ff5a5a";rr(hx+20,16,hw*pr,11,6);x.fill();
 x.fillStyle="#fff";x.font="800 9px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText(`奶蛙窝 ${Math.max(0,Math.ceil(S.nestHp))}`,hx+20+hw/2,25);
 const n=S.L.endless?5:S.waves.length,w0=S.L.endless?S.wave-S.wave%5:0,sw=(hw-26)/n;for(let i=0;i<n;i++){const done=i+w0<S.wave,cur=i+w0===S.wave;x.fillStyle=done?"#ffd23e":cur?"rgba(255,210,62,.35)":"rgba(255,255,255,.15)";rr(hx+20+i*sw,34,sw-3,6,3);x.fill();
  if(cur){const L=S.waves[i+w0]||[];x.fillStyle="#ffd23e";rr(hx+20+i*sw,34,(sw-3)*Math.min(1,S.spawned/Math.max(1,L.length)),6,3);x.fill()}}
 {const bk=S.L.endless?((S.waves[w0+4]||[]).find(e=>BOSS[e.k])||{}).k:S.L.boss;x.save();x.beginPath();x.arc(hx+hw+10,37,10,0,6.3);x.fillStyle="#3a0a14";x.fill();x.clip();if(bk)img(BOSS[bk].img,hx+hw+10,40,26);x.restore();x.strokeStyle=BGM.boss?"#ff6a8a":"rgba(255,255,255,.4)";x.lineWidth=1.5;x.beginPath();x.arc(hx+hw+10,37,10,0,6.3);x.stroke();if(!bk){x.fillStyle="#ffd23e";x.save();x.translate(hx+hw+10,37);star(7);x.fill();x.restore()}}
 const mx=W-98,bump=1+S.mBump*.3;x.fillStyle="rgba(255,255,255,.1)";rr(mx,12,54,24,12);x.fill();x.save();x.translate(mx+12,24);x.scale(bump,bump);const mg=x.createRadialGradient(-2,-2,1,0,0,8);mg.addColorStop(0,"#fff");mg.addColorStop(.4,"#8fe0ff");mg.addColorStop(1,"#2a8ad0");x.fillStyle=mg;x.beginPath();x.arc(0,0,7.5,0,6.3);x.fill();x.restore();
 x.fillStyle="#fff";x.font="900 13px -apple-system,PingFang SC,sans-serif";x.textAlign="left";x.fillText(S.marbles,mx+24,29);
 if(S.mod){x.font="800 11px -apple-system,PingFang SC,sans-serif";const tw=x.measureText(S.mod.n).width+16;x.fillStyle="rgba(0,0,0,.45)";rr(10,50,tw,18,9);x.fill();x.fillStyle="#ffe07a";x.textAlign="left";x.fillText(S.mod.n+(S.m.tide?S.t%16<8?" 涨":" 退":""),18,63)}
 if(S.L.week){x.textAlign="center";x.lineWidth=4;x.strokeStyle="rgba(0,0,0,.7)";x.font="900 20px -apple-system,PingFang SC,sans-serif";const q=`${Math.ceil(S.tl)} 秒　伤害 ${fmt(S.dmgB)}`;x.strokeText(q,W/2,92);x.fillStyle=S.tl<10?"#ff8a7a":"#fff";x.fillText(q,W/2,92)}
 x.fillStyle="rgba(255,255,255,.12)";x.beginPath();x.arc(W-24,24,14,0,6.3);x.fill();x.fillStyle="#fff";x.fillRect(W-29,18,3.5,12);x.fillRect(W-22,18,3.5,12);
 if(SPD()){const o=SV.sp2;x.fillStyle=o?"#ffd23e":"rgba(8,6,16,.55)";rr(W-41,49,34,28,14);x.fill();x.strokeStyle=o?"#fff3b0":"rgba(255,255,255,.45)";x.lineWidth=1.5;x.stroke();x.fillStyle=o?"#3a2408":"#fff";x.font="900 13px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText(o?"2倍":"1倍",W-24,68)}
 S.foes.filter(f=>f.boss&&!f.dead&&!f.fk&&f.sp>=1).slice(0,2).forEach((B,bi)=>{const by=(S.mod?74:54)+bi*36;x.fillStyle="rgba(0,0,0,.65)";rr(44,by,W-88,16,8);x.fill();x.fillStyle="#ff5a7a";rr(46,by+2,(W-92)*(S.L.week?S.tl/90:Math.max(0,B.hp)/B.max),12,6);x.fill();x.fillStyle="rgba(255,255,255,.25)";rr(46,by+2,(W-92)*(S.L.week?S.tl/90:Math.max(0,B.hp)/B.max),4,2);x.fill();
  x.save();x.beginPath();x.arc(40,by+8,16,0,6.3);x.fillStyle="#3a0a14";x.fill();x.clip();img(B.img,40,by+10,40);x.restore();x.strokeStyle="#ff6a8a";x.lineWidth=2;x.beginPath();x.arc(40,by+8,16,0,6.3);x.stroke();
  x.fillStyle="#fff";x.font="900 10px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText(B.n,W/2-10,by+12);
  if(B.sh>0){x.fillStyle="#9fe0ff";rr(46,by+2,(W-92)*Math.min(1,B.sh/B.shM),4,2);x.fill()}x.fillStyle="rgba(255,255,255,.85)";x.font="800 10px -apple-system,PingFang SC,sans-serif";x.textAlign="right";x.fillText(B.t+" · "+B.el,W-50,by+12)});x.restore()}

let last=performance.now();
function loop(t){requestAnimationFrame(loop);let dt=Math.min(.05,(t-last)/1000);last=t;if(!S||S.sim)return;if(S.slow>0&&S.freeze<=0&&!PAUSE){S.slow-=dt;S.flash=Math.max(0,S.flash-dt*1.4);dt*=.24} /* 首领倒下：慢镜头 */for(let q=SPD()&&SV.sp2&&S.slow<=0?2:1;q--;)if(S&&!PAUSE){if(S.pick){if(!S.pick.shown){S.pick.shown=1;showPick()}}else tickQ(dt);if(!S)return;if(!S.over||S.foes.length||S.dying.length||S.parts.length)update(dt)}if(S)draw()}
function needWave(w){for(const i of[w,w+1,w+2]){while(S.waves.length<=i)S.waves.push(endlessWave(S.waves.length))}const L={bg:S.L.bg,c:Math.floor(w/5)%10,waves:S.waves.slice(w,w+3)};S.L.c=Math.floor(w/5)%10;const nb="bg_"+CH[S.L.c].bg;need(levelImgs(L).concat(nb,...CH[S.L.c].pool.map(k=>FOES[k].img))).then(()=>{if(S&&S.L.endless){S.L.bg=nb.slice(3);S.L.ch=CH[S.L.c].n;buildBase()}})}

/* ---------- 备战区：木台、篱笆、守卫台、弹弓、弹手托盘、大招 ---------- */
const BASE=document.createElement("canvas");
function buildBase(){BASE.width=W*DPR;BASE.height=H*DPR;const g=BASE.getContext("2d");g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,W,H);
 const top=LINE+26;
 // 木地板：一条条木板，错缝，越往下越暗
 const pl=22;for(let y=top,row=0;y<H;y+=pl,row++){const sh=row%2?"#8b5a33":"#94623a";g.fillStyle=sh;g.fillRect(0,y,W,pl);
  g.fillStyle="rgba(255,220,170,.10)";g.fillRect(0,y,W,2);g.fillStyle="rgba(40,20,8,.55)";g.fillRect(0,y+pl-2,W,2);
  for(let xx=(row%3)*47-20;xx<W;xx+=118+((row*37)%40)){g.fillStyle="rgba(40,20,8,.5)";g.fillRect(xx,y,2,pl-2);g.fillStyle="rgba(60,30,10,.35)";g.beginPath();g.ellipse(xx+50,y+pl/2,5,2.2,0,0,6.3);g.fill()}
  g.strokeStyle="rgba(60,30,10,.18)";g.lineWidth=1;for(let k=0;k<3;k++){g.beginPath();const yy=y+5+k*5;g.moveTo(0,yy);for(let xx=0;xx<=W;xx+=40)g.lineTo(xx,yy+Math.sin(xx*.05+row)*1.2);g.stroke()}}
 let gr=g.createLinearGradient(0,top,0,H);gr.addColorStop(0,"rgba(20,10,4,.05)");gr.addColorStop(1,"rgba(20,10,4,.6)");g.fillStyle=gr;g.fillRect(0,top,W,H-top);
 gr=g.createRadialGradient(W/2,SY,10,W/2,SY,W*.7);gr.addColorStop(0,"rgba(255,200,120,.28)");gr.addColorStop(1,"rgba(255,200,120,0)");g.fillStyle=gr;g.fillRect(0,top,W,H-top);
 // 草边
 const gc=CH[S?S.L.c:0].grass;g.fillStyle=gc[0];g.fillRect(0,top-6,W,8);for(let xx=0;xx<W;xx+=6){const h=6+((xx*13)%9);g.fillStyle=xx%12?gc[0]:gc[1];g.beginPath();g.moveTo(xx,top+2);g.lineTo(xx+3,top-h);g.lineTo(xx+6,top+2);g.fill()}
 // 篱笆：尖头木桩 + 两道横杆 + 麻绳，三条路口留出门
 const gate=i=>Math.abs(i-LX[0])<40||Math.abs(i-LX[1])<40||Math.abs(i-LX[2])<40;
 const fy=LINE-8;
 for(const yy of [fy+14,fy+28]){for(let xx=0;xx<W;xx+=2){if(gate(xx))continue;g.fillStyle="#6a4220";g.fillRect(xx,yy,2,6)}g.fillStyle="rgba(255,220,160,.25)";for(let xx=0;xx<W;xx+=2){if(!gate(xx))g.fillRect(xx,yy,2,1.5)}}
 for(let xx=8;xx<W;xx+=19){if(gate(xx)||gate(xx+12))continue;
  gr=g.createLinearGradient(xx,0,xx+13,0);gr.addColorStop(0,"#7a4a22");gr.addColorStop(.45,"#b07a44");gr.addColorStop(1,"#6a3c18");g.fillStyle=gr;
  g.beginPath();g.moveTo(xx,fy+40);g.lineTo(xx,fy+4);g.lineTo(xx+6.5,fy-6);g.lineTo(xx+13,fy+4);g.lineTo(xx+13,fy+40);g.closePath();g.fill();g.strokeStyle="#3a2008";g.lineWidth=1.5;g.stroke();
  g.fillStyle="#d8b070";g.fillRect(xx-1,fy+15,15,3);g.fillRect(xx-1,fy+29,15,3)}
 // 门柱：每个路口两根粗柱子 + 小灯笼
 for(let i=0;i<3;i++)for(const sd of [-1,1]){const px=LX[i]+sd*42-7;gr=g.createLinearGradient(px,0,px+14,0);gr.addColorStop(0,"#6a3c18");gr.addColorStop(.5,"#c08a50");gr.addColorStop(1,"#5a3010");g.fillStyle=gr;g.beginPath();g.roundRect?g.roundRect(px,fy-12,14,56,4):g.rect(px,fy-12,14,56);g.fill();g.strokeStyle="#3a2008";g.lineWidth=1.5;g.stroke();
  g.fillStyle="#3a2008";g.fillRect(px-2,fy-14,18,5);
  gr=g.createRadialGradient(px+7,fy-22,1,px+7,fy-22,18);gr.addColorStop(0,"rgba(255,220,130,.9)");gr.addColorStop(1,"rgba(255,180,60,0)");g.fillStyle=gr;g.beginPath();g.arc(px+7,fy-22,18,0,6.3);g.fill();
  g.fillStyle="#ffcf6a";g.beginPath();g.ellipse(px+7,fy-21,4,5,0,0,6.3);g.fill();g.fillStyle="#7a3a10";g.fillRect(px+4,fy-28,6,2)}
 // 守卫台：树桩 + 属性色光圈
 for(let i=0;i<3;i++){const cx=LX[i],cy=GY+26;gr=g.createLinearGradient(cx-30,0,cx+30,0);gr.addColorStop(0,"#5a3214");gr.addColorStop(.5,"#9a6236");gr.addColorStop(1,"#4a2810");
  g.fillStyle=gr;g.beginPath();g.ellipse(cx,cy+12,30,9,0,0,6.3);g.fill();g.fillRect(cx-30,cy,60,12);
  g.fillStyle="#c08a56";g.beginPath();g.ellipse(cx,cy,30,9,0,0,6.3);g.fill();g.strokeStyle="#7a4a22";g.lineWidth=1.2;for(let r=4;r<28;r+=6){g.beginPath();g.ellipse(cx,cy,r,r*.3,0,0,6.3);g.stroke()}
  g.strokeStyle=EL[(S?S.gs:teamNow().g)[i].el];g.lineWidth=3;g.globalAlpha=.85;g.beginPath();g.ellipse(cx,cy,31,9.5,0,0,6.3);g.stroke();g.globalAlpha=1}
 // 弹弓底座：一块石头
 const bx=W/2,by=SY+62;gr=g.createRadialGradient(bx-10,by-8,4,bx,by,40);gr.addColorStop(0,"#9a948a");gr.addColorStop(1,"#4a463e");g.fillStyle=gr;g.beginPath();g.ellipse(bx,by,40,15,0,0,6.3);g.fill();g.strokeStyle="#2a2620";g.lineWidth=2;g.stroke();
 // 弹手托盘：编织篮
 const tx=62,ty=SY+30;g.fillStyle="rgba(0,0,0,.3)";g.beginPath();g.ellipse(tx,ty+20,50,10,0,0,6.3);g.fill();
 gr=g.createLinearGradient(0,ty-6,0,ty+18);gr.addColorStop(0,"#d9a85e");gr.addColorStop(1,"#8a5a28");g.fillStyle=gr;g.beginPath();g.ellipse(tx,ty+8,48,13,0,0,3.14);g.lineTo(tx-48,ty+2);g.ellipse(tx,ty+2,48,12,0,3.14,6.28);g.closePath();g.fill();
 g.strokeStyle="rgba(90,50,16,.6)";g.lineWidth=1.2;for(let k=-42;k<=42;k+=8){g.beginPath();g.moveTo(tx+k,ty);g.lineTo(tx+k*1.02,ty+18);g.stroke()}
 g.fillStyle="rgba(0,0,0,.25)";g.beginPath();g.ellipse(tx,ty+2,44,9,0,0,6.3);g.fill();
 g.font="800 10px -apple-system,PingFang SC,sans-serif";g.textAlign="center";g.fillStyle="rgba(255,240,210,.8)";if(!SAB)g.fillText("下一个",tx,ty+40);
 // 大招台座
 const ux=ULT.x(),uy=ULT.y();gr=g.createRadialGradient(ux,uy+8,10,ux,uy+8,48);gr.addColorStop(0,"rgba(0,0,0,.45)");gr.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=gr;g.beginPath();g.arc(ux,uy+8,48,0,6.3);g.fill()}
function drawGuards(){for(let i=0;i<3;i++){const gd=S.gs[i],k=S.seal[i]>0?0:S.gKick[i],cx=LX[i],cy=GY+26;
 const gl=x.createRadialGradient(cx,cy,4,cx,cy,40);gl.addColorStop(0,EL[gd.el]+"66");gl.addColorStop(1,EL[gd.el]+"00");x.fillStyle=gl;x.beginPath();x.ellipse(cx,cy,40,14,0,0,6.3);x.fill();
 x.fillStyle="rgba(0,0,0,.35)";x.beginPath();x.ellipse(cx,cy+1,20,6,0,0,6.3);x.fill();
 const br=Math.sin(S.t*3+i*2)*.03,st=k>.7?1+(k-.7)*.5:1-k*.08;x.save();x.translate(cx,cy-2);x.scale(1/(st+br),st+br);const i0=IMG[gd.img];if(i0){const w=54,h=w*i0.height/i0.width;x.drawImage(i0,-w/2,-h,w,h)}x.restore();
 if(k>.6){x.globalCompositeOperation="lighter";const mg=x.createRadialGradient(cx,GY-40,1,cx,GY-40,16*k);mg.addColorStop(0,"#fff");mg.addColorStop(.4,EL[gd.el]);mg.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=mg;x.beginPath();x.arc(cx,GY-40,16*k,0,6.3);x.fill();x.globalCompositeOperation="source-over"}
 x.fillStyle="rgba(0,0,0,.55)";rr(cx-22,cy+14,44,14,7);x.fill();x.fillStyle=EL[gd.el];x.font="900 10px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText(gd.el+" "+TY[gd.t].n,cx,cy+24.5)}}
function band(x1,y1,x2,y2,w){x.strokeStyle="#5a1410";x.lineWidth=w+2;x.lineCap="round";x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();x.strokeStyle="#c43a2a";x.lineWidth=w;x.beginPath();x.moveTo(x1,y1);x.lineTo(x2,y2);x.stroke();x.strokeStyle="rgba(255,180,160,.5)";x.lineWidth=Math.max(1,w*.3);x.beginPath();x.moveTo(x1,y1-1);x.lineTo(x2,y2-1);x.stroke()}
function branch(pts,w){const seg=(c,lw)=>{x.strokeStyle=c;x.lineWidth=lw;x.lineCap="round";x.lineJoin="round";x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))x.lineTo(p[0],p[1]);x.stroke()};
 seg("#3a1e08",w+4);seg("#8a5428",w);seg("#b07a44",w*.45);x.save();x.translate(-w*.18,-1);seg("rgba(255,220,170,.35)",w*.15);x.restore()}
function drawSling(v){const cx=W/2,jy=SY+10,ty=SY-30,L=[cx-34,ty],R=[cx+34,ty];
 let px=cx,py=SY-30,pull=0;if(v){pull=v.p;px=cx-v.dx*v.p*74;py=SY-30-v.dy*v.p*74;if(v.p>.96){px+=rnd(-1.6,1.6);py+=rnd(-1.6,1.6);const g=x.createRadialGradient(px,py,4,px,py,46);g.addColorStop(0,"rgba(255,235,140,.6)");g.addColorStop(1,"rgba(255,180,60,0)");x.fillStyle=g;x.beginPath();x.arc(px,py,46,0,6.3);x.fill()}}else if(S.snap>0){py=SY-30+Math.sin(S.snap*60)*S.snap*30}
 const cur=S.as[S.ammoIdx],ready=S.reload<=0;
 // 后面那根皮筋 → 弹手 → 皮兜 → 前面的皮筋 → 弹弓叉
 band(R[0],R[1],px+10,py,6-pull*3);
 branch([[cx,SY+60],[cx,jy],[R[0]-4,jy-18],R],11);
 if(ready){x.save();x.translate(px,py);x.rotate(v?Math.atan2(v.dx,-v.dy)*.4:Math.sin(S.t*2)*.06);img(cur.img,0,-4,50);x.restore()}
 x.fillStyle="#6a3a18";x.strokeStyle="#3a1e08";x.lineWidth=1.5;x.beginPath();x.ellipse(px,py+14,17,7,0,0,6.3);x.fill();x.stroke();x.fillStyle="#8a5428";x.beginPath();x.ellipse(px,py+12,12,4,0,0,6.3);x.fill();
 band(L[0],L[1],px-10,py,6-pull*3);
 branch([[cx,SY+60],[cx,jy],[L[0]+4,jy-18],L],11);
 // 缠绳把手 + 叉尖
 x.strokeStyle="#e8d3a0";x.lineWidth=2;for(let k=0;k<5;k++){const yy=jy+14+k*7;x.beginPath();x.moveTo(cx-6,yy);x.lineTo(cx+6,yy+3);x.stroke()}
 for(const t of [L,R]){x.fillStyle="#3a1e08";x.beginPath();x.arc(t[0],t[1],7,0,6.3);x.fill();x.fillStyle="#c08a50";x.beginPath();x.arc(t[0]-1,t[1]-1,4.5,0,6.3);x.fill()}
 if(!ready){x.strokeStyle="rgba(0,0,0,.4)";x.lineWidth=5;x.beginPath();x.arc(cx,SY-34,22,0,6.3);x.stroke();x.strokeStyle="#ffd23e";x.lineWidth=4;x.beginPath();x.arc(cx,SY-34,22,-1.57,-1.57+6.28*(1-S.reload/(S.reloadM||.42)));x.stroke()}
 // 篮子里排队的弹手
 for(let i=2;i>=1;i--){const am=S.as[(S.ammoIdx+i)%3];const tx=62+(i===1?-16:20),ty=SY+20+(i===1?2:-2);img(am.img,tx,ty,i===1?40:34)}
 // 当前弹手的名字和本事
 const tip=`${cur.n}：${TY[cur.t].n}`;x.font="800 12px -apple-system,PingFang SC,sans-serif";const tw=x.measureText(tip).width+30;const tcx=SAB?Math.max(tw/2+8,62):cx,tcy=SAB?SY-26:SY+66;x.fillStyle="rgba(0,0,0,.55)";rr(tcx-tw/2,tcy-10,tw,20,10);x.fill();
 x.fillStyle=EL[cur.el];x.beginPath();x.arc(tcx-tw/2+11,tcy,4.5,0,6.3);x.fill();x.fillStyle="#fff";x.textAlign="center";x.fillText(tip,tcx+6,tcy+4)}
function drawUlt(){const ux=ULT.x(),uy=ULT.y(),r=ULT.r,full=S.energy>=100,e=S.energy/100;
 x.save();x.beginPath();x.arc(ux,uy,r,0,6.3);x.clip();x.fillStyle="#1a1428";x.fillRect(ux-r,uy-r,r*2,r*2);
 const gg=x.createLinearGradient(0,uy+r,0,uy-r);["#ff6a6a","#ffb347","#ffe14a","#7cf07c","#6ad4ff","#c08bff"].forEach((c,i)=>gg.addColorStop(i/5,c));x.globalAlpha=.75;x.fillStyle=gg;
 const lv=uy+r-e*r*2;x.beginPath();x.moveTo(ux-r,uy+r);for(let xx=-r;xx<=r;xx+=4)x.lineTo(ux+xx,lv+Math.sin(xx*.25+S.t*5)*2.5);x.lineTo(ux+r,uy+r);x.fill();x.globalAlpha=1;x.restore();
 x.lineWidth=4;x.strokeStyle=full?"#fff3a0":"#8a6a30";x.beginPath();x.arc(ux,uy,r,0,6.3);x.stroke();x.lineWidth=1.5;x.strokeStyle="#3a2008";x.beginPath();x.arc(ux,uy,r+2.5,0,6.3);x.stroke();
 if(full){x.shadowColor="#fff";x.shadowBlur=18+Math.sin(S.t*8)*8}x.globalAlpha=full?1:.55;img("xsr",ux,uy-2+(full?Math.sin(S.t*8)*2:0),46);x.globalAlpha=1;x.shadowBlur=0;
 x.fillStyle=full?"#fff3a0":"rgba(255,255,255,.6)";x.font="900 11px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText(full?"点我放大招！":`大招 ${Math.floor(S.energy)}%`,ux,SAB?uy-r-9:uy+r+15)}
