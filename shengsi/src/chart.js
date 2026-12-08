/* ============ 世界航海图（奶蛙群岛） ============
   最上层的大世界：1440×840 的大海图（tools/make_chart.py 生成），镜头会滚到选中的那座岛。
   一座岛 = 一章：点岛 → 小船沿航线开过去 → 上岛进岛内大地图（world.js）。
   第一章「奶黄岛」就是岛内大地图缩小贴上去的，形状一模一样。后面的章节先上锁，显示预告。
   左右两边的箭头 / 方向键：换岛；「全览」：一眼看全图 */
const CD=window.CHARTD;
const CH=[
 {k:"isle1",n:"奶黄岛",ch:"第一章",open:1,desc:"船长、雷霆奶蛙、岩甲守卫……还有传说中的宝藏岛"},
 {k:"isle2",n:"冰火群岛",ch:"第二章",open:0,desc:"一半是冰原，一半是火山。雪王、冰龙、熔岩奶蛙……还有熔炉里的黑龙。",need:"打赢奶黄岛的船长、雷霆奶蛙、岩甲守卫就能开船"},
 {k:"isle3",n:"奶油马戏城",ch:"第三章",open:0,desc:"彩灯、大帐篷、摩天轮、过山车……（制作中）"},
 {k:"isle4",n:"暗夜古堡",ch:"终章",open:0,desc:"一直被乌云盖着的岛，古堡的窗户里总亮着灯。（制作中）"}].map(c=>Object.assign(c,CD.nodes.find(n=>n.k===c.k)));
const CHART={at:"isle1",sel:"isle1",boat:null,ask:null,t:0,cam:{x:0,y:0},over:false,
 gulls:Array.from({length:8},(_,i)=>({x:i*180,y:80+(i*97)%700,a:i,sp:18+i%3*5})),clouds:Array.from({length:7},(_,i)=>({x:i*220,y:60+(i*131)%720,s:.8+(i%3)*.35}))};
const chOf=k=>CH.find(c=>c.k===k);
function chOpenUpd(){const c2=chOf("isle2");c2.open=!!(SAVE.cleared.sea&&SAVE.cleared.ink&&SAVE.cleared.rock)}
function chartEnter(){chOpenUpd();if(SAVE.isle&&chOf(SAVE.isle))CHART.at=SAVE.isle;G.mode="chart";G.mt=0;MUS.set("map");CHART.ask=null;CHART.boat=null;CHART.over=false;CHART.sel=CHART.at;const c=chOf(CHART.at);CHART.cam.x=clamp(c.x-VW/2,0,CD.W-VW);CHART.cam.y=clamp(c.y-VH/2,0,CD.H-VH)}
function smoothPts(pts,n){const out=[],P_=[pts[0],...pts,pts[pts.length-1]];for(let i=1;i<P_.length-2;i++){const[p0,p1,p2,p3]=[P_[i-1],P_[i],P_[i+1],P_[i+2]];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;out.push({x:.5*(2*p1.x+(-p0.x+p2.x)*t+(2*p0.x-5*p1.x+4*p2.x-p3.x)*t2+(-p0.x+3*p1.x-3*p2.x+p3.x)*t3),y:.5*(2*p1.y+(-p0.y+p2.y)*t+(2*p0.y-5*p1.y+4*p2.y-p3.y)*t2+(-p0.y+3*p1.y-3*p2.y+p3.y)*t3)})}}out.push(pts[pts.length-1]);return out}
function chartPath(a,b){for(const[x,y,p]of CD.routes){const A=chOf(x),B_=chOf(y),mid=p.map(q=>({x:q[0],y:q[1]}));const seq=[{x:A.dock[0],y:A.dock[1]},...mid,{x:B_.dock[0],y:B_.dock[1]}];if(x===a&&y===b)return smoothPts(seq,10);if(x===b&&y===a)return smoothPts(seq.reverse(),10)}return null}
function chartStep(dt){const C_=CHART;C_.t+=dt;if(T2.t>0)T2.t-=dt;
 // 镜头：跟着船，或者滚到选中的岛
 const fx=C_.boat?C_.boat.x:chOf(C_.sel).x,fy=C_.boat?C_.boat.y:chOf(C_.sel).y;C_.cam.x=lerp(C_.cam.x,clamp(fx-VW/2,0,CD.W-VW),Math.min(1,dt*3));C_.cam.y=lerp(C_.cam.y,clamp(fy-VH/2,0,CD.H-VH),Math.min(1,dt*3));
 if(C_.boat){const w=C_.boat,tg=w.pts[w.i],dx=tg.x-w.x,dy=tg.y-w.y,d=Math.hypot(dx,dy),sp=80*dt;if(d<=sp){w.x=tg.x;w.y=tg.y;w.i++;if(w.i>=w.pts.length){C_.at=w.to;C_.boat=null;chAsk(w.to)}}else{w.x+=dx/d*sp;w.y+=dy/d*sp;w.face=dx<0?-1:1;if(Math.random()<dt*2)SFX.splash()}return}
 if(C_.over){if(PR.jump||PR.back||PR.start){consume("jump");C_.over=false}if(TAP){const t=TAP;TAP=null;const s=C_.ovS,wx=(t.x-C_.ovX)/s,wy=(t.y-C_.ovY)/s;const c=CH.find(c=>Math.hypot(c.x-wx,c.y-wy)<120);C_.over=false;if(c){C_.sel=c.k;chGo(c.k)}}return}
 if(C_.ask){const c=chOf(C_.ask.k);MENU.items=c.open?["上岛！","再看看"]:["知道了"];const r=menuInput();if(r===0&&c.open){C_.ask=null;SFX.bell();mapEnter(null,c.k)}else if(r>=0||PR.back)C_.ask=null;return}
 let i=CH.findIndex(c=>c.k===C_.sel);if(PR.r||PR.d){C_.sel=CH[(i+1)%CH.length].k;SFX.ui()}if(PR.l||PR.u){C_.sel=CH[(i+CH.length-1)%CH.length].k;SFX.ui()}
 if(PR.jump||PR.start){consume("jump");chGo(C_.sel)}if(kd.map||PR.lock){C_.over=true;SFX.ui()}
 if(TAP){const t=TAP;TAP=null;
  if(t.y<26&&t.x>VW-64){C_.over=true;SFX.ui();return}
  if(t.x<34&&t.y>VH/2-30&&t.y<VH/2+30){C_.sel=CH[(i+CH.length-1)%CH.length].k;SFX.ui();return}
  if(t.x>VW-34&&t.y>VH/2-30&&t.y<VH/2+30){C_.sel=CH[(i+1)%CH.length].k;SFX.ui();return}
  const wx=t.x+C_.cam.x,wy=t.y+C_.cam.y;const c=CH.find(c=>Math.hypot(c.x-wx,c.y-wy)<(c.k==="isle1"?170:110));if(c){if(C_.sel===c.k||TOUCH.on){C_.sel=c.k;chGo(c.k)}else{C_.sel=c.k;SFX.ui()}}}}
function chGo(k){const c=chOf(k);CHART.sel=k;if(!c.open||k===CHART.at){chAsk(k);return}const p=chartPath(CHART.at,k);if(!p){chAsk(k);return}CHART.boat={pts:p.slice(1),i:0,x:p[0].x,y:p[0].y,to:k,face:1};SFX.throwS()}
function chAsk(k){CHART.ask={k,t0:CHART.t};MENU.i=0;SFX.card()}
function boatDraw(x,y,f){g.save();g.translate(Math.round(x),Math.round(y));g.scale(f||1,1);
 g.globalAlpha=.25;g.fillStyle="#fff";g.beginPath();g.ellipse(-14,4,10,2,0,0,7);g.fill();g.globalAlpha=1;
 rect(-12,0,24,6,PAL.ink);rect(-11,0,22,4,"#8a5a3a");rect(-11,0,22,1,"#b0794a");rect(-1,-20,2,20,PAL.ink);g.fillStyle=PAL.ink;g.beginPath();g.moveTo(1,-19);g.lineTo(1,-3);g.lineTo(13,-5);g.fill();g.fillStyle=PAL.ivory;g.beginPath();g.moveTo(2,-18);g.lineTo(2,-4);g.lineTo(11,-5);g.fill();rect(1,-23,8,4,PAL.red);
 if(SP.hero)spr(SP.hero,-5,0,{sx:.42,sy:.42});g.restore()}
function inCV(x,y,m=40){return x>CHART.cam.x-m&&x<CHART.cam.x+VW+m&&y>CHART.cam.y-m&&y<CHART.cam.y+VH+m}
function chartDraw(){const C_=CHART,t=C_.t,cx=Math.round(C_.cam.x),cy=Math.round(C_.cam.y);g.drawImage(SP.chart,cx,cy,VW,VH,0,0,VW,VH);g.save();g.translate(-cx,-cy);
 for(let i=0;i<CD.foam.length;i++){const[x,y]=CD.foam[i];if(!inCV(x,y,4))continue;const k=Math.sin(t*2.1+i*1.9);if(k>.6)rect(x,y,k>.88?3:2,1,"#f4fbf6")}
 // 火山：冒烟 + 火口一闪一闪
 {const[vx,vy]=CD.volcano;if(inCV(vx,vy,80)){g.globalAlpha=.25+.15*Math.sin(t*3);circ(vx,vy+8,10,"#ff7a3a");g.globalAlpha=1;for(let k=0;k<6;k++){const u=((t*.25+k/6)%1);g.globalAlpha=.6*(1-u);circ(vx+Math.sin(u*5+k)*5+u*20,vy-u*60,3+u*9,k%2?"#6a5a5a":"#8a7a76");g.globalAlpha=1}if(Math.sin(t*1.7)>.9)for(let k=0;k<3;k++)rect(vx+rnd(-6,6),vy-rnd(4,20),1,2,"#ffc04a")}}
 // 古堡：乌云、偶尔打雷
 {const[kx,ky]=CD.castle;if(inCV(kx,ky,90)){g.globalAlpha=.7;for(let i=0;i<7;i++)circ(kx-50+i*17+Math.sin(t*.6+i)*4,ky-40+Math.sin(i*1.7)*6,16,"#241c30");g.globalAlpha=1;if(Math.sin(t*1.3)>.985){g.strokeStyle="#e8f0ff";g.lineWidth=2;g.beginPath();g.moveTo(kx+20,ky-40);g.lineTo(kx+12,ky-20);g.lineTo(kx+20,ky-14);g.lineTo(kx+10,ky+6);g.stroke();g.globalAlpha=.15;rect(cx,cy,VW,VH,"#e8f0ff");g.globalAlpha=1}}}
 // 冰岛：飘雪；马戏城：彩灯闪
 for(let i=0;i<30;i++){const x=760+((i*37+t*8)%260),y=110+((i*53+t*20)%200);if(inCV(x,y))rect(x,y,1,1,"#ffffff")}
 {const[fx,fy]=CD.ferris;if(inCV(fx,fy,60))for(let k=0;k<8;k++){const a=k*.785+t*.4;if(Math.sin(t*6+k)>0)rect(fx+Math.cos(a)*22-1,fy+Math.sin(a)*22-1,2,2,["#ffe27a","#ff8fc8","#8fe0ff"][k%3])}}
 // 海鸥、云影
 for(const b of C_.gulls){b.x+=b.sp/60;if(b.x>CD.W+30)b.x=-30;const y=b.y+Math.sin(t+b.a)*10;if(!inCV(b.x,y))continue;const fl=Math.sin(t*10+b.a)*2;g.strokeStyle="#f3ead6";g.lineWidth=1;g.beginPath();g.moveTo(b.x-4,y-fl);g.lineTo(b.x,y);g.lineTo(b.x+4,y-fl);g.stroke()}
 for(const c of C_.clouds){c.x+=5/60;if(c.x>CD.W+140)c.x=-140;if(!inCV(c.x,c.y,140))continue;g.globalAlpha=.09;g.fillStyle="#0d1a26";for(let k=0;k<4;k++){g.beginPath();g.ellipse(c.x+k*26*c.s,c.y+Math.sin(k)*7,34*c.s,15*c.s,0,0,7);g.fill()}g.globalAlpha=1}
 // 岛名牌
 for(const c of CH){if(!inCV(c.x,c.y,200))continue;const sel=C_.sel===c.k,s=c.ch+" · "+c.n,w=s.length*12+16,y0=c.y+(c.k==="isle1"?100:c.k==="isle4"?62:90)+(sel?Math.sin(t*6)*1.5:0);
  rect(c.x-w/2-2,y0-2,w+4,20,PAL.ink);rect(c.x-w/2,y0,w,16,sel?PAL.ivory:"#d9cfb9");if(sel){rect(c.x-w/2,y0,4,16,PAL.red);rect(c.x+w/2-4,y0,4,16,PAL.red)}txt(s,c.x,y0+2,{c:c.open?PAL.ink:"#7a6f80",align:"center",shadow:false});
  if(!c.open){const lx=c.x+w/2+10,ly=y0+2;rect(lx-6,ly+2,12,10,PAL.ink);rect(lx-5,ly+3,10,8,PAL.gold);rect(lx-3,ly-3,6,6,PAL.ink);rect(lx-2,ly-2,4,5,"#6b5a3a")}
  if(c.open){const L=c.k==="isle1"?["sea","ink","rock","cup"]:["snow","icedrag","lava","forge"];const nb=L.filter(k=>SAVE.cleared[k]).length;txt(`Boss ${nb}/4`,c.x,y0+19,{c:PAL.gold,align:"center",thick:true})}}
 // 小船
 const b=C_.boat||{x:chOf(C_.at).dock[0],y:chOf(C_.at).dock[1],face:1};boatDraw(b.x,b.y+Math.sin(t*3)*1.2,b.face);
 g.restore();
 // HUD
 panel(8,6,150,18,PAL.ink,PAL.ivory);txt("奶蛙群岛 · 航海图",83,9,{c:PAL.gold,align:"center",shadow:false});
 panel(VW-60,6,52,16,PAL.ivory);txt("全览",VW-34,8,{c:PAL.ink,align:"center",shadow:false});
 for(const[x,dir]of[[6,-1],[VW-26,1]]){const y=VH/2;rect(x,y-18,20,36,"rgba(29,26,34,.55)");g.fillStyle=PAL.ivory;g.beginPath();g.moveTo(x+10-dir*5,y-8);g.lineTo(x+10+dir*5,y);g.lineTo(x+10-dir*5,y+8);g.fill()}
 txt(TOUCH.on?"点岛出航 · 两边箭头换岛":"方向键换岛 · Z 出航 · E 全览",VW/2,VH-14,{c:PAL.ivory,align:"center"});
 if(C_.over)chOver();
 if(C_.ask)chCard();
 if(T2.t>0){panel(VW/2-120,VH-46,240,18,PAL.ink,PAL.ivory);txt(T2.s,VW/2,VH-43,{c:PAL.ivory,align:"center",shadow:false})}}
function chOver(){rect(0,0,VW,VH,"#1d1a22");const s=Math.min((VW-16)/CD.W,(VH-36)/CD.H),w=CD.W*s,h=CD.H*s,ox=(VW-w)/2,oy=22;CHART.ovS=s;CHART.ovX=ox;CHART.ovY=oy;
 rect(ox-4,oy-4,w+8,h+8,"#8a5a3a");rect(ox-2,oy-2,w+4,h+4,PAL.ink);g.imageSmoothingEnabled=true;g.drawImage(SP.chart,ox,oy,w,h);g.imageSmoothingEnabled=false;
 txt("奶蛙群岛 · 全览",VW/2,4,{c:PAL.gold,align:"center"});for(const c of CH){const x=ox+c.x*s,y=oy+c.y*s;txt(c.ch+" "+c.n,x,y+(c.k==="isle1"?36:22),{c:c.open?PAL.ivory:"#b9a9c0",align:"center"})}
 const at=chOf(CHART.at);if(Math.sin(G.t*8)>-.3){circ(ox+at.dock[0]*s,oy+at.dock[1]*s,4,PAL.ink);circ(ox+at.dock[0]*s,oy+at.dock[1]*s,3,PAL.gold)}
 txt("点一座岛：小船开过去",VW/2,VH-12,{c:PAL.mist,align:"center"})}
function chCard(){const c=chOf(CHART.ask.k),t=CHART.t-CHART.ask.t0;g.globalAlpha=clamp(t*5,0,1)*.55;rect(0,0,VW,VH,"#140f1c");g.globalAlpha=1;
 const w=310,h=138,x=VW/2-w/2,y=VH/2-h/2,k=easeOB(clamp(t/.28,0,1));g.save();g.translate(VW/2,VH/2);g.rotate((1-k)*-.1);g.scale(.6+.4*k,.6+.4*k);g.translate(-VW/2,-VH/2);
 g.globalAlpha=.45;rect(x+6,y+7,w,h,"#000");g.globalAlpha=1;rect(x-3,y-3,w+6,h+6,PAL.ink);rect(x-1,y-1,w+2,h+2,PAL.gold);rect(x,y,w,h,PAL.ivory);rect(x,y,w,20,c.open?PAL.teal:"#5a4a6a");txt(c.ch+" · "+c.n,x+10,y+4,{c:PAL.ivory,shadow:false});
 wrap(c.desc,23).forEach((l,i)=>txt(l,x+14,y+28+i*15,{c:PAL.deep,shadow:false}));
 if(c.k==="isle1"){const nb=["sea","ink","rock","cup"].filter(k=>SAVE.cleared[k]).length,rg=["rg1","rg2"].filter(k=>SAVE.cleared[k]).length,cn=WD.coins.filter((_,i)=>SAVE.found["m"+i]).length;txt(`Boss ${nb}/4 · 跑酷关 ${rg}/2 · 神龛 ${SAVE.cleared.shrine?"✓":"—"} · 藏币 ${cn}/${WD.coins.length}`,x+14,y+76,{c:"#a8743e",shadow:false})}
 else if(c.k==="isle2"){if(c.open){const nb=["snow","icedrag","lava","forge"].filter(k=>SAVE.cleared[k]).length;txt(`Boss ${nb}/4`,x+14,y+76,{c:"#a8743e",shadow:false})}else txt(c.need,x+14,y+76,{c:"#8b8090",shadow:false})}
 else txt("船还在造……做好这一章就能开过去",x+14,y+76,{c:"#8b8090",shadow:false});
 menuDraw(MENU.items,VW/2,y+h-40,true);g.restore()}
