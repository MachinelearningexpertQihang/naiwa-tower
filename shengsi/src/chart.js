/* ============ 世界航海图（奶蛙群岛） ============
   最上层的大世界：一片海上的几座岛，一座岛 = 一章。点岛 → 小船沿航线开过去 → 上岛进岛内大地图（world.js）。
   第一章「奶黄岛」画成航海图上最大的一块：直接用岛内大地图缩小，形状和岛内一模一样。
   后面的章节先上锁（显示预告），以后做好一章就在这里解锁一座。 */
const CH=[
 {k:"isle1",n:"奶黄岛",ch:"第一章",x:128,y:162,open:1,desc:"船长、雷霆奶蛙、岩甲守卫……还有传说中的宝藏岛",big:1,dock:{x:236,y:124}},
 {k:"isle2",n:"冰火群岛",ch:"第二章",x:300,y:92,open:0,desc:"一半是冰原，一半是火山（制作中）"},
 {k:"isle3",n:"奶油马戏城",ch:"第三章",x:388,y:196,open:0,desc:"彩灯、帐篷、旋转木马……（制作中）"},
 {k:"isle4",n:"暗夜古堡",ch:"终章",x:438,y:52,open:0,desc:"一直被乌云盖着的岛（制作中）"}];
const ROUTES=[["isle1","isle2",[[256,104]]],["isle2","isle3",[[352,130],[380,160]]],["isle3","isle4",[[430,150],[446,96]]]];
const CHART={img:null,water:null,at:"isle1",sel:"isle1",boat:null,ask:null,t:0};
const chOf=k=>CH.find(c=>c.k===k);

function buildChart(){const c=document.createElement("canvas");c.width=VW;c.height=VH;const x=c.getContext("2d");const im=x.createImageData(VW,VH),d=im.data;
 const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
 const noise=(px,py)=>{const ix=Math.floor(px),iy=Math.floor(py),fx=px-ix,fy=py-iy;const a=hash(ix,iy),b=hash(ix+1,iy),c2=hash(ix,iy+1),e=hash(ix+1,iy+1);const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return a+(b-a)*u+(c2-a)*v+(a-b-c2+e)*u*v};
 // 其他章节的岛：程序画；奶黄岛下面留空，等下贴真实的缩略图
 const isl=[[278,74,34,"ice"],[326,108,28,"fire"],[300,96,12,"ice"],[388,196,40,"circus"],[408,226,16,"circus"],[438,52,24,"night"],[458,70,12,"night"],[40,60,14,"g"],[262,240,10,"g"],[250,190,8,"g"],[180,40,10,"g"]];
 for(let py=0;py<VH;py++)for(let px=0;px<VW;px++){let f=0,kind="g";for(const[cx,cy,r,k]of isl){const dd=((px-cx)**2+(py-cy)**2)/(r*r);const v=Math.max(0,1-dd)**2;if(v>f*.8)kind=k;f+=v}
  f+=(noise(px/14,py/14)-.5)*.18+(noise(px/5,py/5)-.5)*.05;let col;
  // 奶黄岛周围的浅水
  const big=Math.max(0,1-(((px-128)/130)**2+((py-162)/86)**2));
  if(f<.1){const sh=f>.04||big>.05;col=sh?[64,126,130]:[44,96,108];if(Math.hypot(px-440,py-55)<64+noise(px/9,py/9)*16)col=sh?[50,62,86]:[34,44,66]}
  else if(f<.17)col=kind==="night"?[90,84,100]:kind==="ice"?[220,232,236]:[226,206,160];
  else if(kind==="ice"){const n=noise(px/6,py/6);col=n>.6?[248,250,252]:n>.4?[214,228,236]:[180,206,222]}
  else if(kind==="fire"){const h=Math.hypot(px-326,py-108);col=h<8?[232,96,48]:h<14?[96,70,64]:noise(px/5,py/5)>.5?[120,84,70]:[88,64,58]}
  else if(kind==="circus"){const n=noise(px/7,py/7);col=n>.6?[246,196,206]:n>.4?[240,214,160]:[226,170,190]}
  else if(kind==="night"){col=noise(px/6,py/6)>.5?[70,58,86]:[52,44,66]}
  else{const n=noise(px/8,py/8);col=n>.6?[86,128,76]:n>.4?[106,148,86]:[124,164,96]}
  const i=(py*VW+px)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255}
 x.putImageData(im,0,0);
 // 奶黄岛：岛内大地图缩小贴上来（只要陆地，海面用航海图自己的颜色）
 if(SP.world){const W=232,H=145,ox=128-W/2,oy=162-H/2;const t=document.createElement("canvas");t.width=W;t.height=H;const tx=t.getContext("2d");tx.imageSmoothingEnabled=true;tx.imageSmoothingQuality="high";tx.drawImage(SP.world,0,0,W,H);
  const td=tx.getImageData(0,0,W,H),q=td.data;for(let i=0;i<q.length;i+=4){const r=q[i],gg=q[i+1],b=q[i+2];const sea=b>r+8&&b>=gg-30&&r<120;if(sea)q[i+3]=0}tx.putImageData(td,0,0);
  // 描一圈墨色岸线
  const ink=tint(t,"#1d1a22");for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]])x.drawImage(ink,ox+dx,oy+dy);x.drawImage(t,ox,oy)}
 // 装饰：冰山尖、火山口、马戏帐篷、古堡剪影
 const tri=(ax,ay,s,c1,c2)=>{x.fillStyle="#1d1a22";x.beginPath();x.moveTo(ax-8*s,ay+6*s);x.lineTo(ax,ay-9*s);x.lineTo(ax+8*s,ay+6*s);x.fill();x.fillStyle=c1;x.beginPath();x.moveTo(ax-6*s,ay+5*s);x.lineTo(ax,ay-7*s);x.lineTo(ax+6*s,ay+5*s);x.fill();x.fillStyle=c2;x.beginPath();x.moveTo(ax-2.5*s,ay-2*s);x.lineTo(ax,ay-7*s);x.lineTo(ax+2.5*s,ay-2*s);x.fill()};
 tri(270,68,1.2,"#b9d6e6","#fff");tri(286,80,.9,"#b9d6e6","#fff");tri(326,104,1.4,"#6b4a3e","#e8603a");
 for(const[tx,ty,cA]of[[380,190,"#c8323a"],[398,202,"#2d6e74"],[372,206,"#e9b44c"]]){x.fillStyle="#1d1a22";x.beginPath();x.moveTo(tx-8,ty+5);x.lineTo(tx,ty-8);x.lineTo(tx+8,ty+5);x.fill();for(let k=0;k<4;k++){x.fillStyle=k%2?cA:"#f3ead6";x.beginPath();x.moveTo(tx,ty-7);x.lineTo(tx-6+k*3,ty+4);x.lineTo(tx-3+k*3,ty+4);x.fill()}}
 x.fillStyle="#1d1a22";x.fillRect(430,38,16,14);x.fillRect(428,34,4,6);x.fillRect(436,30,4,8);x.fillRect(444,34,4,6);x.fillStyle="#e9b44c";x.fillRect(437,44,2,3);
 // 罗盘
 x.strokeStyle="#cdbf9e";x.beginPath();x.arc(40,240,14,0,7);x.stroke();x.fillStyle="#c8323a";x.beginPath();x.moveTo(40,224);x.lineTo(36,240);x.lineTo(44,240);x.fill();x.fillStyle="#e9dcc0";x.beginPath();x.moveTo(40,256);x.lineTo(36,240);x.lineTo(44,240);x.fill();
 CHART.water=new Uint8Array(VW*VH);const dd=x.getImageData(0,0,VW,VH).data;for(let i=0;i<VW*VH;i++)CHART.water[i]=dd[i*4+2]>90&&dd[i*4]<80?1:0;
 return c}

function chartEnter(){if(!CHART.img)CHART.img=buildChart();G.mode="chart";G.mt=0;MUS.set("map");CHART.ask=null;CHART.boat=null;CHART.sel=CHART.sel||CHART.at}
function chartPath(a,b){const D=k=>{const c=chOf(k);return c.dock?Object.assign({},c,c.dock):c};for(const[x,y,p]of ROUTES){if(x===a&&y===b)return[D(a),...p.map(q=>({x:q[0],y:q[1]})),D(b)];if(x===b&&y===a)return[D(a),...p.slice().reverse().map(q=>({x:q[0],y:q[1]})),D(b)]}return null}
function chartStep(dt){CHART.t+=dt;if(T2.t>0)T2.t-=dt;
 if(CHART.boat){const w=CHART.boat,tg=w.pts[w.i],dx=tg.x-w.x,dy=tg.y-w.y,d=Math.hypot(dx,dy),sp=70*dt;if(d<=sp){w.x=tg.x;w.y=tg.y;w.i++;if(w.i>=w.pts.length){CHART.at=w.to;CHART.boat=null;chAsk(w.to)}}else{w.x+=dx/d*sp;w.y+=dy/d*sp;w.face=dx<0?-1:1;if(Math.random()<dt*3)SFX.splash()}return}
 if(CHART.ask){const c=chOf(CHART.ask.k);MENU.items=c.open?["上岛！","再看看"]:["知道了"];const r=menuInput();if(r===0&&c.open){CHART.ask=null;SFX.bell();mapEnter()}else if(r>=0||PR.back)CHART.ask=null;return}
 let i=CH.findIndex(c=>c.k===CHART.sel);if(PR.r||PR.d){CHART.sel=CH[(i+1)%CH.length].k;SFX.ui()}if(PR.l||PR.u){CHART.sel=CH[(i+CH.length-1)%CH.length].k;SFX.ui()}
 if(PR.jump||PR.start){consume("jump");chGo(CHART.sel)}
 if(TAP){const t=TAP;TAP=null;const c=CH.find(c=>Math.hypot(c.x-t.x,c.y-t.y)<(c.big?90:28));if(c){if(CHART.sel===c.k||TOUCH.on)chGo(c.k);else{CHART.sel=c.k;SFX.ui()}}}}
function chGo(k){const c=chOf(k);CHART.sel=k;if(!c.open||k===CHART.at){chAsk(k);return}const p=chartPath(CHART.at,k);if(!p){chAsk(k);return}const s=p[0];CHART.boat={pts:p.slice(1),i:0,x:s.x,y:s.y,to:k,face:1};SFX.throwS()}
function chAsk(k){CHART.ask={k,t0:CHART.t};MENU.i=0;SFX.card()}
function boatDraw(x,y,f){g.save();g.translate(Math.round(x),Math.round(y));g.scale(f||1,1);rect(-9,0,18,5,PAL.ink);rect(-8,0,16,3,"#8a5a3a");rect(-1,-14,2,14,PAL.ink);g.fillStyle=PAL.ivory;g.beginPath();g.moveTo(1,-13);g.lineTo(1,-3);g.lineTo(9,-4);g.fill();rect(1,-16,6,3,PAL.red);g.restore()}
function chartDraw(){const t=CHART.t;g.drawImage(CHART.img,0,0);
 for(let i=0;i<50;i++){const x=(i*97+t*10)%VW,y=(i*53)%VH;if(CHART.water[(y|0)*VW+(x|0)]&&Math.sin(t*2+i)>.6)rect(x,y,3,1,"#bfe0dc")}
 // 古堡上空的乌云 + 冰火岛的雪/火星
 g.globalAlpha=.75;for(let i=0;i<6;i++)circ(424+i*9+Math.sin(t+i)*2,30+Math.sin(i*1.7)*4,9,"#2a2234");g.globalAlpha=1;if(Math.sin(t*1.3)>.97){g.strokeStyle="#e8f0ff";g.beginPath();g.moveTo(446,36);g.lineTo(440,46);g.lineTo(446,50);g.stroke()}
 for(let i=0;i<8;i++){const x=262+((i*23+t*6)%40),y=50+((i*17+t*14)%40);rect(x,y,1,1,"#fff")}for(let i=0;i<5;i++){const u=(t*.8+i*.2)%1;rect(326+Math.sin(i*3)*4,104-u*20,1,2,u<.5?"#ffb84d":"#c8323a")}
 // 航线
 for(const[a,b]of ROUTES){const P_=chartPath(a,b),open=chOf(a).open&&chOf(b).open;for(let i=0;i<P_.length-1;i++){const p=P_[i],q=P_[i+1],L=Math.hypot(q.x-p.x,q.y-p.y);for(let s=0;s<L;s+=6){const k=s/L;rect(p.x+(q.x-p.x)*k-1,p.y+(q.y-p.y)*k-1,3,3,PAL.ink);rect(p.x+(q.x-p.x)*k,p.y+(q.y-p.y)*k,1,1,open?PAL.ivory:"#8a8a96")}}}
 // 岛名牌
 for(const c of CH){const sel=CHART.sel===c.k,y0=c.y+(c.big?62:c.k==="isle4"?14:30)+(sel?Math.sin(t*6)*1.5:0);const s=c.ch+" · "+c.n;const w=s.length*12+14,lx=clamp(c.x,w/2+4,VW-w/2-4);
  panel(lx-w/2,y0,w,15,sel?PAL.ivory:"#d9cfb9");txt(s,lx,y0+1,{c:c.open?PAL.ink:"#7a6f80",align:"center",shadow:false});
  if(!c.open){rect(c.x-6,c.y-6,12,10,PAL.ink);rect(c.x-5,c.y-5,10,8,PAL.gold);rect(c.x-3,c.y-10,6,5,PAL.ink);rect(c.x-2,c.y-9,4,4,"#6b5a3a")}
  if(c.k==="isle1"){const nb=["sea","ink","rock","cup"].filter(k=>SAVE.cleared[k]).length;txt(`Boss ${nb}/4`,c.x,y0+16,{c:PAL.gold,align:"center"})}}
 // 小船
 const b=CHART.boat||chOf(CHART.at);if(CHART.boat)boatDraw(b.x,b.y+Math.sin(t*6),b.face);else boatDraw(b.dock?b.dock.x+6:b.x+22,(b.dock?b.dock.y:b.y-2)+Math.sin(t*3),1);
 panel(8,6,150,18,PAL.ink,PAL.ivory);txt("奶蛙群岛 · 航海图",83,9,{c:PAL.gold,align:"center",shadow:false});
 txt(TOUCH.on?"点一座岛：小船开过去":"方向键选岛 · Z 出航 · 也可以直接点",VW/2,VH-14,{c:PAL.ivory,align:"center"});
 if(CHART.ask)chCard();
 if(T2.t>0){panel(VW/2-120,VH-46,240,18,PAL.ink,PAL.ivory);txt(T2.s,VW/2,VH-43,{c:PAL.ivory,align:"center",shadow:false})}}
function chCard(){const c=chOf(CHART.ask.k),t=CHART.t-CHART.ask.t0;g.globalAlpha=clamp(t*5,0,1)*.55;rect(0,0,VW,VH,"#140f1c");g.globalAlpha=1;
 const w=300,h=130,x=VW/2-w/2,y=VH/2-h/2,k=easeOB(clamp(t/.28,0,1));g.save();g.translate(VW/2,VH/2);g.rotate((1-k)*-.1);g.scale(.6+.4*k,.6+.4*k);g.translate(-VW/2,-VH/2);
 g.globalAlpha=.45;rect(x+6,y+7,w,h,"#000");g.globalAlpha=1;rect(x-3,y-3,w+6,h+6,PAL.ink);rect(x-1,y-1,w+2,h+2,PAL.gold);rect(x,y,w,h,PAL.ivory);rect(x,y,w,20,c.open?PAL.teal:"#5a4a6a");txt(c.ch+" · "+c.n,x+10,y+4,{c:PAL.ivory,shadow:false});
 wrap(c.desc,22).forEach((l,i)=>txt(l,x+14,y+30+i*15,{c:PAL.deep,shadow:false}));
 if(c.k==="isle1"){const nb=["sea","ink","rock","cup"].filter(k=>SAVE.cleared[k]).length,rg=["rg1","rg2"].filter(k=>SAVE.cleared[k]).length,cn=WD.coins.filter((_,i)=>SAVE.found["m"+i]).length;txt(`Boss ${nb}/4 · 跑酷关 ${rg}/2 · 神龛 ${SAVE.cleared.shrine?"✓":"—"} · 藏币 ${cn}/${WD.coins.length}`,x+14,y+62,{c:"#a8743e",shadow:false})}
 else txt("船还在造……做好这一章就能开过去",x+14,y+62,{c:"#8b8090",shadow:false});
 menuDraw(MENU.items,VW/2,y+h-40,true);g.restore()}
