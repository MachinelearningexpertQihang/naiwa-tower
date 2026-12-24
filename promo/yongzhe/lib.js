/* 注入游戏页：会躲会打的替身 + 一帧一帧推 + 声音跟着同一个钟走。画面全是游戏自己画的 */
window.__hold=1;const FL={};
/* 替身碰到东西不掉血、不闪，但照样真躲真跳 */
FL.start=(k,o={})=>{SAVE.diff=o.diff==null?2:o.diff;SAVE.eq.w1=o.w||'pea';for(const q of FLOWK)SAVE.pg[SAVE.diff][q]='S';startFight(k);window.playerHurt=playerHurt=()=>{};window.frostHit=frostHit=()=>{};FL.j=0;FL.run(o.pre||3.3,1);G.say=null;if(o.ph>1){phaseTo(o.ph);FL.run(o.tr||4,1)}G.say=null;B.hp=B.max*(o.hp||[0,.9,.55,.25][o.ph||1]);EB.length=PB.length=FX.length=0;P.ex=o.ex||260;if(B.D){B.x=B.D.x||392;B.y=FLOOR;B.dir=1;B.tw=null;P.x=o.x||90;P.y=FLOOR;P.vx=P.vy=0}P.face=1;G.shake=0;G.flash=0;G.stop=0};
FL.atk=k=>{B.state='fight';B.co=null;B.tw=null;B.gone=0;B.alpha=1;c1Atk(k)};
FL.bot=(t)=>{if(G.mode!=='fight'||!P)return;const run=STAGES[B.id].kind;IN.l=IN.r=IN.u=IN.d=false;if(!FL.noShoot)IN.shoot=true;const hb=B.hurtBox(),bx=hb.x+hb.w/2;
 if(run){IN.r=true;const edge=!SOL.some(s=>!s.gone&&P.x+9>=s.x&&P.x+9<=s.x+s.w&&s.y>=P.y-4&&s.y<=P.y+60);if(P.ground&&(edge||FL.hop&&Math.random()<FL.hop)){PR.jump=true;FL.j=30}}
 else{let dx=0,jump=0,dk=0;const pb=pBox(P);for(const e of EB){if(e.safe||e.dead)continue;const q=e.box?e.box():{x:e.x-e.r,y:e.y-e.r,w:e.r*2,h:e.r*2},vx=e.vx||0,vy=e.vy||0;for(const T of[.12,.25,.4]){const fx=q.x+vx*T,fy=q.y+vy*T;if(q.x>-50&&fx<pb.x+pb.w+8&&fx+q.w>pb.x-8&&fy<pb.y+pb.h+4&&fy+q.h>pb.y-8){if(fy>P.y-34&&Math.abs(vx)>40)jump=1;else if(fy+q.h<P.y-13&&Math.abs(vx)>40)dk=1;else dx+=P.x<fx+q.w/2?-1:1}}}
  const want=bx>240?clamp(bx-(FL.gap||190),50,250):clamp(bx+(FL.gap||190),230,430);if(Math.abs(bx-P.x)<82&&P.ground){jump=1;dx=dx||(bx>P.x?-1:1)}if(!dx&&Math.abs(P.x-want)>16)dx=want>P.x?1:-1;
  IN.r=dx>0;IN.l=dx<0;if(!dx)P.face=bx>P.x?1:-1;if((jump||FL.hop&&Math.random()<FL.hop)&&P.ground&&!dk){PR.jump=true;FL.j=26}if(dk&&P.ground)IN.d=true;if(hb.y+hb.h<P.y-60)IN.u=true;
  /* 粉色的贴身了就拍 */if(!P.ground&&FL.parry&&EB.some(e=>e.pink&&!e.dead&&Math.hypot(e.x-P.x,e.y-(P.y-14))<34))PR.jump=true}
 if(FL.dash&&Math.random()<FL.dash)PR.dash=true;IN.jump=(FL.j=(FL.j||0)-1)>0};
/* 一帧 1/30 秒，照主循环写的 */
FL.tick=(raw=1/30)=>{if(G.stop>0){G.stop-=raw;return}if(G.slowT>0){G.slowT-=raw;if(G.slowT<=0)G.slow=1}FL.acc=(FL.acc||0)+raw*G.slow;while(FL.acc>=1/120){if(FL.on!==0)FL.bot();step(1/120);G.t+=1/120;FL.acc-=1/120;for(const k in PR)PR[k]=false}G.shake=Math.max(0,G.shake-raw*30);G.flash=Math.max(0,G.flash-raw*2.5)};
FL.run=(s,still)=>{const o=FL.on;if(still)FL.on=0;for(let i=0;i<s*120;i++){if(!still)FL.bot();G.stop=0;G.slow=1;G.slowT=0;step(1/120);G.t+=1/120;for(const k in PR)PR[k]=false}FL.on=o;G.shake=0;G.flash=0};
FL.load=k=>new Promise(r=>{const c=typeof k==='number'?k:chOf(k);loadPack(c,()=>{CM.ch=SAVE.ch=c;CN=CHN(c);r()})});
/* 片子里不要血条、大招卡、台词 */
FL.clean=()=>{window.hud=hud=()=>{};window.sayDraw=sayDraw=()=>{};window.pop=pop=()=>{}};
/* ---- 自己取景的几种镜头（海图、首领亮相、片名），用的都是游戏里的画法 ---- */
FL.map=(cx,z,t)=>{CM.t+=1/30;g.save();g.translate(VW/2,VH/2);g.scale(z,z);g.translate(-VW/2,-VH/2);cx=clamp(cx,0,MX0-VW);seaMap(cx);g.save();g.translate(-cx,0);
 for(let i=0;i<9;i++){const x=(i*190+CM.t*(12+i%3*5))%(MX0+80)-40,y=60+rn(i,7)*150+Math.sin(CM.t+i)*8,w=Math.sin(CM.t*8+i)*2.4;line([[x-5,y-w],[x-1.6,y-1.4],[x,y],[x+1.6,y-1.4],[x+5,y-w]],"rgba(255,255,255,.9)",1.1)}
 if(CM.ch===1){const X=1024*MZ;for(let i=0;i<11;i++){const a=i*.571+CM.t*.12,x=X+Math.cos(a)*(66+i%3*13),y=80+Math.sin(a)*24,r=34+rn(i,2)*16,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,"rgba(22,24,44,.6)");q.addColorStop(1,"rgba(22,24,44,0)");g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}}else chFx(CM,CM.t);
 if(CM.boat)boatD(CM.boat.x,CM.boat.y,1,1);g.restore();g.restore();const v=g.createRadialGradient(VW/2,VH/2,90,VW/2,VH/2,290);v.addColorStop(0,"rgba(4,8,20,0)");v.addColorStop(1,"rgba(4,8,20,.8)");g.fillStyle=v;g.fillRect(0,0,VW,VH)};
FL.slam=(k,t)=>{G.t+=1/30;const s=STAGES[k].boss,sh=Math.exp(-t*12)*7;g.save();g.translate(Math.sin(t*90)*sh,Math.cos(t*80)*sh);splitBg(bossC(k),250,182,"",1);bossLive(k,356+(1-easeOut(clamp(t/.16,0,1)))*120,306,300,{po:"roar"});nameD(s,30,92,58,t+.22);g.restore();if(t<.1)rect(0,0,VW,VH,`rgba(255,255,255,${.8*(1-t/.1)})`)};
FL.title=t=>{G.t+=1/30;const im=SP.bg_port,k=clamp((t-.15)/.8,0,1);rect(0,0,VW,VH,"#05060c");g.save();g.globalAlpha=k;g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";const z=1.06+t*.012,h=VW*z*im.height/im.width;g.drawImage(im,(VW-VW*z)/2,(VH-h)*.7,VW*z,h);rect(0,0,VW,VH,"rgba(5,6,16,.42)");
 const b=Math.sin(G.t*2.6);heroPup(g,{sy:1+b*.012,hr:-.08+b*.02,a1:-.1,a2:-.52+b*.02,al:.86,blink:t%2.8>2.6?1:0},{x:372,y:266,h:176,res:HS*1.3,gun:(c,x,y,a,s)=>HORN(c,x,y,a,s,0)});g.restore();
 const q=g.createLinearGradient(0,0,330,0);q.addColorStop(0,"rgba(5,6,16,.7)");q.addColorStop(1,"rgba(5,6,16,0)");g.globalAlpha=k;g.fillStyle=q;g.fillRect(0,0,VW,VH);g.globalAlpha=1;
 const e=clamp((t-.5)/.16,0,1);if(e>0){const m=1+(1-easeOut(e))*.5;g.save();g.globalAlpha=e;g.translate(150,120);g.scale(m,m);slab(-104,-74,66,28,YL);big("奶蛙",-71,-70,20,BK,"center");big("勇者之歌",-112,-40,60);g.restore()}
 const f=easeOut(clamp((t-1.7)/.35,0,1));if(f>0){g.save();g.globalAlpha=f;g.translate((1-f)*-30,0);slab(42,186,58,26,YL);big("B站 搜",71,191.5,14,BK,"center");slab(100,186,140,26,"#fff");big("奶蛙游戏厅",170,190,18,BK,"center");g.restore()}
 if(t>4.4)rect(0,0,VW,VH,`rgba(0,0,0,${(t-4.4)/.55})`)};
/* 字：宋体，白字，细金线，慢慢浮出来 */
FL.cap=(L,t)=>{for(const[s,,p,a,b]of L){if(t<a||t>b)continue;const k=Math.min(clamp((t-a)/.25,0,1),clamp((b-t)/.12,0,1)),c=p==="c";g.save();g.globalAlpha=k;const z=c?30:24,y=c?VH/2-18:VH-52;if(c)glow_(VW/2,VH/2,150);else{const q=g.createLinearGradient(0,VH-80,0,VH);q.addColorStop(0,"rgba(4,6,14,0)");q.addColorStop(1,"rgba(4,6,14,.72)");g.fillStyle=q;g.fillRect(0,VH-80,VW,80)}FL.ct(s,VW/2,y,z,c?8:5);HRM(VW/2-(c?90:70),y+z+8,c?180:140,1);g.restore()}};
FL.ct=(s,x,y,z,sp)=>{g.font=z+"px FCAP";g.textAlign="center";g.textBaseline="top";g.letterSpacing=sp+"px";g.lineJoin="round";g.strokeStyle="rgba(5,9,20,.7)";g.lineWidth=z*.2;g.strokeText(s,x+sp/2,y);g.fillStyle="#fff6e2";g.fillText(s,x+sp/2,y);g.letterSpacing="0px"};
