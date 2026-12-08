/* ===================== 新手岛：安迪教你打架 =====================
   一步一步来，每学会一样就打勾进下一步（不会掉血，放心练）：
   走 → 跳 → 开枪打木桩 → 冲刺躲子弹 → 弹反粉色的东西 → 放 EX → 完成 */
const TUT={step:0,t:0,ok:0,dmg0:0,cnt:0,par0:0,ex0:0,fT:0,say:"",sayT:0};
const KN=k=>TOUCH.on?{jump:"「跳」",shoot:"「射」",dash:"「冲」",ex:"「大招」"}[k]:{jump:"Z",shoot:"X",dash:"Shift / C",ex:"V"}[k];
const TUTS=[
 {n:"走路",s:()=>TOUCH.on?"用左下的摇杆往右走，走到旗子那里":"按 → 往右走，走到旗子那里",done:()=>P.x>VW-80},
 {n:"跳",s:()=>`按${KN("jump")}跳起来！按久一点跳得更高（跳 3 下）`,done:()=>TUT.cnt>=3},
 {n:"开枪",s:()=>`按住${KN("shoot")}开枪，把木桩奶蛙打晕！`+(TOUCH.on?"":"（按住 ↑ 可以往上打）"),done:()=>B.taken>=150},
 {n:"冲刺",s:()=>`木桩会吐子弹：按${KN("dash")}冲刺穿过去（冲刺的时候打不中你）`,done:()=>TUT.cnt>=3},
 {n:"弹反",s:()=>`粉色的东西能拍：跳起来，碰到它时在空中再按一次${KN("jump")}！（拍 3 个）`,done:()=>P.stats.parry-TUT.par0>=3},
 {n:"EX",s:()=>`弹反攒满了一张卡！按${KN("ex")}放 EX 必杀`,done:()=>P.stats.ex-TUT.ex0>=1},
 {n:"完成",s:()=>"全部学会了！去海上找奶蛙船长吧！",done:()=>false}];
function tutReset(){SOL=[{x:0,y:FLOOR,w:VW,oneway:false,ledge:1}];TUT.step=0;TUT.t=0;TUT.ok=0;TUT.cnt=0;TUT.fT=0;TUT.say="";TUT.sayT=0}
function newTut(){return{id:"tut",n:"木桩奶蛙",max:1e9,hp:1e9,taken:0,phase:1,x:VW-110,y:FLOOR,state:"intro",t:0,dead:false,koT:0,spd:1,wind:0,hit:0,wob:0,shootT:1.2,
 hurtBox(){return TUT.step>=2?{x:this.x-14,y:this.y-46,w:28,h:46}:{x:-999,y:-999,w:0,h:0}},parryables(){return[]},targets(){return[]}}}
function tutUpdate(dt){const b=B;b.t+=dt;TUT.t+=dt;if(b.hit>0)b.hit-=dt;b.wob*=Math.pow(.02,dt);if(TUT.sayT>0)TUT.sayT-=dt;
 b.taken=b.max-b.hp;if(b.hit>.03)b.wob=Math.min(1,b.wob+.4);
 if(P){P.hp=Math.max(P.hp,R.maxhp);if(P.dead){P.dead=false}}   // 新手岛不会死
 if(b.state==="intro")return;if(b.state==="ko"){b.koT+=dt;return}
 const st=TUTS[TUT.step];
 // 计数：跳、冲刺
 if(TUT.step===1&&P&&!P.ground&&!TUT.air){TUT.air=1;TUT.cnt++;SFX.blip&&SFX.blip()}if(P&&P.ground)TUT.air=0;
 if(TUT.step===3&&P&&P.dashT>0&&!TUT.dsh){TUT.dsh=1;TUT.cnt++}if(P&&P.dashT<=0)TUT.dsh=0;
 // 木桩开火
 if(TUT.step===3){b.shootT-=dt;if(b.shootT<=0){b.shootT=1.1;{const d=P.x<b.x?-1:1;EB.push({x:b.x+d*16,y:FLOOR-14,vx:d*120,vy:0,r:5,life:5,harmless:1,safe:1,draw(q){circ(q.x,q.y,q.r+1,PAL.ink);circ(q.x,q.y,q.r,"#e9b44c");circ(q.x-1,q.y-1,2,"#fff3c4")}})};SFX.shoot&&SFX.shoot("pea")}}
 if(TUT.step===4){b.shootT-=dt;if(b.shootT<=0&&!EB.some(q=>q.pink)){b.shootT=.9;{const d=P.x<b.x?-1:1;EB.push({x:b.x+d*20,y:FLOOR-40,vx:d*55,vy:0,r:7,pink:true,life:8,draw(q){const f=Math.sin(G.t*10)*1;circ(q.x,q.y,q.r+2,PAL.ink);circ(q.x,q.y,q.r+f,"#ff8fc8");circ(q.x-2,q.y-2,2.4,"#ffe2f0")}})};SFX.blip&&SFX.blip()}}
 if(TUT.step===5&&P.ex<CARD)P.ex=CARD;
 // 进下一步
 if(st.done()){TUT.step++;TUT.cnt=0;TUT.ok=1;TUT.fT=.9;SFX.pick();burst(P.x,P.y-20,10,{cols:[PAL.gold,"#fff3c4"],s0:40,s1:140,gr:200});
  TUT.par0=P.stats.parry;TUT.ex0=P.stats.ex;EB.length=0;b.shootT=1;
  const L=["走得不错！","跳得好高！","打中了！它晕乎乎的。","躲得漂亮！冲刺的时候什么都打不中你。","弹反成功！这是最重要的本事。","EX 好厉害！"];TUT.say=L[TUT.step-1]||"";TUT.sayT=2.2;vox("andi",.5)
  if(TUT.step===TUTS.length-1){setTimeout(()=>{if(B&&B.id==="tut"&&G.mode==="fight"){B.dead=true;B.state="ko";G.mode="ko";G.mt=0;EB.length=0;SFX.win&&SFX.win()}},1800)}}
 // 子弹不伤人（新手岛）
 for(const q of EB)if(q.harmless&&P&&Math.abs(q.x-P.x)<10&&Math.abs(q.y-(P.y-14))<16&&P.dashT<=0&&!q.hitP){q.hitP=1;pop(P.x,P.y-36,"被打中了！冲刺躲开它","#ff8a8a");SFX.hurt&&SFX.hurt()}}
function tutBack(){if(SP.beach)g.drawImage(SP.beach,0,0,VW,VH);else rect(0,0,VW,VH,"#9fd6e6");g.globalAlpha=.12;rect(0,0,VW,VH,"#fff3c4");g.globalAlpha=1}
function tutGround(){rect(0,FLOOR,VW,VH-FLOOR,PAL.ink);rect(0,FLOOR+1,VW,VH-FLOOR,"#e9d39a");rect(0,FLOOR+1,VW,2,"#fff3c4");for(let x=6;x<VW;x+=23)rect(x,FLOOR+8+(x*7)%9,8,1,"#d4b878");
 // 旗子（第一步的目标）
 if(TUT.step===0){const fx=VW-60;rect(fx,FLOOR-34,2,34,PAL.ink);g.fillStyle=PAL.ink;g.beginPath();g.moveTo(fx+2,FLOOR-35);g.lineTo(fx+16+Math.sin(G.t*5),FLOOR-29);g.lineTo(fx+2,FLOOR-23);g.fill();g.fillStyle=PAL.teal;g.beginPath();g.moveTo(fx+2,FLOOR-34);g.lineTo(fx+14+Math.sin(G.t*5),FLOOR-29);g.lineTo(fx+2,FLOOR-24);g.fill()}}
function tutBoss(){const b=B;if(TUT.step<2)return;const x=b.x,y=b.y,w=Math.sin(G.t*30)*b.wob*.15,dz=b.taken>=150&&TUT.step<=3;
 g.save();g.translate(x,y);g.rotate(w);rect(-3,-20,6,20,"#6b4a2c");rect(-14,-46,28,28,PAL.ink);rect(-13,-45,26,26,b.hit>0?"#fff":"#d9b98a");for(let i=0;i<4;i++)rect(-13,-40+i*6,26,1,"#b8925e");
 circ(0,-48,10,PAL.ink);circ(0,-48,9,b.hit>0?"#fff":"#f2d06b");if(dz){txt("@",-6,-55,{c:PAL.ink,shadow:false});txt("@",1,-55,{c:PAL.ink,shadow:false})}else{rect(-4,-50,2,2,PAL.ink);rect(3,-50,2,2,PAL.ink)}rect(-3,-45,6,1,PAL.ink);g.restore();
 if(dz)for(let i=0;i<3;i++){const a=G.t*4+i*2.1;circ(x+Math.cos(a)*12,y-62+Math.sin(a)*3,2,PAL.gold)}}
function tutFront(){const st=TUTS[TUT.step];if(!st)return;
 // 步骤条
 const n=TUTS.length-1;for(let i=0;i<n;i++){const x=VW/2-n*30+i*60,y=10;const done=i<TUT.step,on=i===TUT.step;rect(x-1,y-1,58,16,PAL.ink);rect(x,y,56,14,done?PAL.gold:on?PAL.ivory:"#3a3342");txt((done?"✓ ":"")+TUTS[i].n,x+28,y+1,{c:done||on?PAL.ink:"#8b8090",align:"center",shadow:false})}
 // 安迪 + 提示
 const k=TUT.fT>0?1-TUT.fT/.9:1;if(TUT.fT>0)TUT.fT-=1/60;
 g.font=`12px ${FONT}`;const s=TUT.sayT>0?TUT.say:st.s(),w=Math.min(VW-90,Math.ceil(g.measureText(s).width)+20),x=56,y=34;
 g.globalAlpha=clamp(k*2,0,1);if(SP.npc_andi)spr(SP.npc_andi,30,y+52+Math.sin(G.t*3)*1.5,{sx:1,sy:1});rect(x-1,y-1,w+2,22,PAL.ink);rect(x,y,w,20,TUT.sayT>0?"#fff3c4":PAL.ivory);g.fillStyle=PAL.ink;g.beginPath();g.moveTo(x,y+8);g.lineTo(x-6,y+12);g.lineTo(x,y+14);g.fill();txt(s,x+10,y+4,{c:PAL.ink,shadow:false});g.globalAlpha=1;
 if(TUT.step===1||TUT.step===3){const need=3;for(let i=0;i<need;i++){circ(x+w+12+i*12,y+10,4,PAL.ink);circ(x+w+12+i*12,y+10,3,i<TUT.cnt?PAL.gold:"#3a3342")}}
 if(TUT.step===4){const c=P.stats.parry-TUT.par0;for(let i=0;i<3;i++){circ(x+w+12+i*12,y+10,4,PAL.ink);circ(x+w+12+i*12,y+10,3,i<c?"#ff8fc8":"#3a3342")}}
 if(TUT.step===2){const f=clamp(B.taken/150,0,1);rect(B.x-20,B.y-74,40,6,PAL.ink);rect(B.x-19,B.y-73,38*f,4,PAL.gold)}
 // 跳过
 if(!SAVE.cleared.tut&&TUT.step<TUTS.length-1)txt(TOUCH.on?"右上「暂停」可以跳过教程":"Esc 暂停 → 可以跳过教程",VW-8,VH-14,{c:"rgba(243,234,214,.6)",align:"right"})}
