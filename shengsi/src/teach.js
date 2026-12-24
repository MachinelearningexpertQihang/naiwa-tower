/* ============ 新手教程 ============ 第一场之前安迪带着练，做对才下一步；不掉血，随时能跳过；主页能重看 */
const TK=k=>TOUCH.on?{jump:"「跳」",shoot:"「射」",dash:"「冲」",ex:"「大招」",mv:"左下角的摇杆"}[k]:{jump:"Z",shoot:"X",dash:"C",ex:"V",mv:"方向键"}[k];
const TE={i:0,n:0,t:0,ok:0,end:null,on:0},TS=[
 {n:"移动",s:()=>`用${TK("mv")}，走到亮光那里`,go:()=>P.x>240},
 {n:"跳",s:()=>`按${TK("jump")}跳起来，按得久跳得高`,need:3},
 {n:"射击",s:()=>`按住${TK("shoot")}，打碎那尊石像`,go:()=>B.took>240},
 {n:"冲刺",s:()=>`按${TK("dash")}冲过火球，冲的时候打不中你`,need:3},
 {n:"弹反",s:()=>`粉色的能拍：跳起来，碰到它时再按一次${TK("jump")}`,need:2},
 {n:"必杀",s:()=>`卡攒满了，按${TK("ex")}放必杀`,need:1},
 {n:"跳冲",s:()=>TOUCH.on?"跳起来，摇杆往斜上推，再按「冲」":"跳起来，按住上，再按 C 往斜上冲",need:2},
 {n:"出发",s:()=>"都学会了。走吧，岩甲在前面等着。"}];
const TEO={bg:"swamp",z:1.1,oy:.62,amb:"fire",art:"rock",fog:"30,44,40"};
function startTeach(end){const go_=()=>{SOL=[];flat();ST.lv=ST.tlv=400;ST.dark=ST.bolt=ST.fall=ST.t=0;ST.dk=ST.dkv=ST.red=ST.rev=0;ST.spot=null;TQ.length=0;TEAR.length=0;PB.length=EB.length=FX.length=0;CAM.x=0;CAM.W=0;CAM.auto=0;hMix={};R.cur="teach";buildLoadout();P=newPlayer(R);P.x=70;P.y=FLOOR;
  B={id:"teach",D:{c:"#ffbe6a",nomad:1},n:"石像",hp:1e9,max:1e9,took:0,phase:1,x:340,y:FLOOR,h:92,dir:1,state:"fight",t:0,hit:0,hitCD:0,spd:1,wind:0,dead:false,koT:0,mad:0,br:0,st:.8,hurtBox(){return TE.i===2&&!this.br?{x:this.x-22,y:this.y-84,w:44,h:84}:{x:-999,y:-999,w:0,h:0}},parryables(){return[]},targets(){return[]}};
  Object.assign(TE,{i:0,n:0,t:0,ok:0,end,on:1,ex0:0,p0:0});G.mode="fight";G.mt=0;G.fightT=0;G.say=null;G.sayPh=1;MUS.set("shop",1)};if(typeof packOK==="function"&&!SP.bg_swamp){loadPack(1,()=>{CM.ch=0;go_()});return}go_()}
function teachEnd(){if(!TE.on)return;TE.on=0;SAVE.tut=1;ACH.chk();EB.length=PB.length=0;const e=TE.end;TE.end=null;e&&e()}
STAGES.teach={id:"teach",boss:"石像",place:"荷叶岛　岸边",lines:null,init(){},back(){c1Back(TEO)},mid(){c1Mid(TEO)},front(){c1Front(TEO)},song:"shop",
 update(dt){const b=B,s=TS[TE.i];b.t+=dt;ST.t+=dt;TE.t+=dt;b.hit=Math.max(0,b.hit-dt);b.hitCD=Math.max(0,b.hitCD-dt);P.hp=R.maxhp;if(TE.i<7){P.x=Math.min(P.x,286);if(TE.i===6&&P.ground&&P.x>250)P.x=Math.max(70,P.x-3)};b.took+=b.max-b.hp;b.hp=b.max;if(TE.ok>0){TE.ok-=dt;if(TE.ok<=0){TE.i++;TE.n=0;TE.t=0;b.st=.7;TE.ex0=P.stats.ex;TE.p0=P.stats.parry;if(TE.i===5)P.ex=Math.max(P.ex,CARD)}return}
  if(TE.i===1){if(!P.ground&&!TE.a){TE.a=1;TE.n++}if(P.ground)TE.a=0}
  if(TE.i===3||TE.i===4){b.st-=dt;if(b.st<=0&&(TE.i===3||!EB.some(e=>e.pink&&!e.dead))){b.st=TE.i===3?1.7:1.2;const pk=TE.i===4;shot(b.x-10,pk?FLOOR-46:FLOOR-15,pk?-70:-125,0,{s:pk?"petal":"tea",r:pk?8:8,pink:pk,life:7,safe:pk,tb:1});SFX.throwS()}}
  if(TE.i===3){/* 冲刺穿过一颗才算 */for(const e of EB)if(e.tb&&!e.ps&&Math.abs(e.x-P.x)<13){if(P.dashT>0||P.inv>0&&P.hurtT<=0){e.ps=1;TE.n++;pop(P.x,P.y-40,"躲过去了","#ffe27a")}}}
  if(TE.i===4)TE.n=P.stats.parry-TE.p0;if(TE.i===5){if(P.ex<CARD&&P.stats.ex===TE.ex0)P.ex=CARD;TE.n=P.stats.ex-TE.ex0}
  if(TE.i===2&&b.took>240&&!b.br){b.br=1;SFX.crumble();shake(5);burst(b.x,FLOOR-44,30,{cols:["#c9b593","#7a6a58","#5d5148"],s0:70,s1:220})}
  if(TE.i===6){if(P.dashT>0&&P.dashUp){if(!TE.du){TE.du=1;TE.n++;pop(P.x,P.y-34,"漂亮","#ffe27a")}}else TE.du=0}
  if(TE.i===7){if(TE.t>2.6)teachEnd();return}
  if(s.go?s.go():TE.n>=s.need){TE.ok=.85;SFX.pick();EB.forEach(e=>e.dead=true)}},
 bossD(){const b=B;if(!b.br&&TE.i<=2){const x=b.x,y=FLOOR;g.save();g.translate(x,y);g.globalAlpha=.5;oval(0,3,30,6,0,"#02060c");g.globalAlpha=1;if(b.hit>0)g.translate(Math.sin(G.t*60)*1.2,0);const im=SP.pt_v_brock;if(im){const h=92,w=h*im.width/im.height;g.filter="grayscale(1) brightness(.72) contrast(1.1)";g.drawImage(im,-w/2,-h+3,w,h);g.filter="none"}g.restore()}
  if(TE.i===0){glow(256,FLOOR-20,46,"#ffd86a",.5+.2*Math.sin(G.t*4));g.globalAlpha=.5;g.fillStyle="#ffe9a0";g.fillRect(248,FLOOR-70,16,72);g.globalAlpha=1}if(TE.i===3||TE.i===4)glow(340,FLOOR-24,40,TE.i===4?"#ff7fc0":"#ffb050",.55)},
 hud(){}};
/* 教程的字：上面一条，步骤点 + 一句话 + 跳过 */
function teachDraw(){if(!TE.on)return;const s=TS[TE.i],k=easeOut(clamp(TE.t/.25,0,1)),w=300,x=VW/2-w/2,y=34;slab(x-2,y-2,w+4,42,"#0b0b0f");slab(x,y,58,38,TE.ok>0?"#6fdc7a":YL);txt(TE.ok>0?"好！":s.n,x+29,y+10,{c:"#0b0b0f",align:"center",size:16,shadow:false});txt(s.s(),x+68,y+(s.need>1?5:11),{c:"#fff",size:12.5,shadow:false});if(s.need>1)for(let i=0;i<s.need;i++)oval(x+75+i*15,y+28,4.6,4.6,0,i<TE.n?YL:"#3a3b48",1,"#fff");for(let i=0;i<TS.length-1;i++)oval(VW/2-30+i*10,y+46,2.6,2.6,0,i<TE.i?YL:i===TE.i?"#fff":"rgba(255,255,255,.3)");slab(VW/2+92,80,58,20,"rgba(11,11,15,.85)");txt("跳过",VW/2+121,83,{c:"#fff",align:"center",size:13,shadow:false});TE.sk={x:VW/2+86,y:75,w:70,h:32}}
