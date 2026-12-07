/* ============ 世界地图（像茶杯头的大地图） ============
   一张像素小岛群：营地（安迪）→ 风暴海 → 水墨山河 → 雾山遗迹（制作中）→ ？？？
   点地点（或方向键选、跳确认），奶蛙会沿着小路走过去，到了弹出「要进去吗？」
   打过的地方插小旗、显示最好评分 */
const MAP={nodes:[
  {k:"camp",n:"安迪的营地",x:62,y:196,open:1,desc:"休息一下，下一站去哪？"},
  {k:"sea",n:"风暴海",x:176,y:214,open:1,boss:"深海守卫",desc:"沉船、巨浪、龙卷风"},
  {k:"ink",n:"水墨山河",x:300,y:104,open:1,boss:"雷霆奶蛙",desc:"山顶会打雷，还会泼墨"},
  {k:"fog",n:"雾山遗迹",x:404,y:188,open:0,boss:"岩甲守卫",desc:"制作中，敬请期待"},
  {k:"hid",n:"？？？",x:440,y:56,open:0,boss:"？？？",desc:"传说中只有拿过 S 评分的奶蛙才找得到"}],
 links:[["camp","sea",[[100,214],[140,222]]],["sea","ink",[[210,196],[236,150],[268,124]]],["ink","fog",[[340,124],[372,150],[392,170]]],["fog","hid",[[420,150],[436,96]]],["camp","ink",[[90,150],[150,110],[230,96]]]],
 at:"camp",walk:null,sel:null,ask:null,img:null,t:0,best:{}};
const nodeOf=k=>MAP.nodes.find(n=>n.k===k);
function linkPath(a,b){for(const[x,y,pts]of MAP.links){if(x===a&&y===b)return[nodeOf(a),...pts.map(p=>({x:p[0],y:p[1]})),nodeOf(b)];if(x===b&&y===a)return[nodeOf(a),...pts.slice().reverse().map(p=>({x:p[0],y:p[1]})),nodeOf(b)]}return null}
// 广度优先找一条路
function routeTo(to){const prev={},q=[MAP.at];prev[MAP.at]=null;while(q.length){const c=q.shift();if(c===to)break;for(const[x,y]of MAP.links){const o=x===c?y:y===c?x:null;if(o&&!(o in prev)){prev[o]=c;q.push(o)}}}if(!(to in prev))return null;
 const seq=[];let c=to;while(c){seq.unshift(c);c=prev[c]}let pts=[];for(let i=0;i<seq.length-1;i++){const p=linkPath(seq[i],seq[i+1]);pts=pts.concat(i?p.slice(1):p)}return pts}

/* ---------- 一次性画好的地图底图 ---------- */
function buildMapImage(){const c=document.createElement("canvas");c.width=VW;c.height=VH;const x=c.getContext("2d");const im=x.createImageData(VW,VH),d=im.data;
 const isl=[[70,200,46],[120,226,36],[180,214,40],[230,170,30],[290,110,58],[250,96,34],[340,96,36],[404,186,44],[440,150,26],[440,60,26],[24,150,28],[150,120,20]];
 const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
 const noise=(px,py)=>{const ix=Math.floor(px),iy=Math.floor(py),fx=px-ix,fy=py-iy;const a=hash(ix,iy),b=hash(ix+1,iy),c2=hash(ix,iy+1),e=hash(ix+1,iy+1);const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);return a+(b-a)*u+(c2-a)*v+(a-b-c2+e)*u*v};
 for(let py=0;py<VH;py++)for(let px=0;px<VW;px++){let f=0;for(const[cx,cy,r]of isl){const dd=((px-cx)**2+(py-cy)**2)/(r*r);f+=Math.max(0,1-dd)**2}
  f+=(noise(px/16,py/16)-.5)*.16+(noise(px/5,py/5)-.5)*.05;let col;
  const mtn=Math.hypot(px-290,py-104)<52||Math.hypot(px-250,py-96)<30||Math.hypot(px-340,py-96)<30,fog=Math.hypot(px-410,py-176)<56,storm=Math.hypot(px-176,py-226)<60;
  if(f<.10){const sh=f>.04;col=sh?[64,126,130]:[44,96,108];if(storm)col=sh?[52,74,90]:[34,54,70]}
  else if(f<.17)col=storm?[96,92,96]:[226,206,160];   // 沙滩 / 礁石
  else if(mtn){const h=f+noise(px/6,py/6)*.3;col=h>.75?[236,232,222]:h>.55?[132,134,140]:[92,96,104]}
  else if(fog)col=[150,156,160];
  else{const n=noise(px/8,py/8);col=n>.6?[86,128,76]:n>.4?[106,148,86]:[124,164,96];if(storm)col=[78,96,80]}
  const i=(py*VW+px)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255}
 x.putImageData(im,0,0);MAP.water=new Uint8Array(VW*VH);for(let i=0;i<VW*VH;i++)MAP.water[i]=d[i*4+2]>90&&d[i*4]<80?1:0;
 // 树、山尖、雾、沉船、营地帐篷
 for(let i=0;i<160;i++){const px=Math.floor(hash(i,3)*VW),py=Math.floor(hash(i,7)*VH);const p=x.getImageData(px,py,1,1).data;if(p[1]>140&&p[0]<130){x.fillStyle="#1d1a22";x.fillRect(px-2,py-3,5,5);x.fillStyle="#3f6b3c";x.fillRect(px-1,py-3,3,3);x.fillStyle="#6b4a2c";x.fillRect(px,py+1,1,2)}}
 for(const[mx,my,s]of[[290,84,1.3],[262,92,1],[322,90,1],[300,70,.8]]){x.fillStyle="#1d1a22";x.beginPath();x.moveTo(mx-16*s,my+12*s);x.lineTo(mx,my-14*s);x.lineTo(mx+16*s,my+12*s);x.fill();x.fillStyle="#8b8e96";x.beginPath();x.moveTo(mx-13*s,my+10*s);x.lineTo(mx,my-11*s);x.lineTo(mx+13*s,my+10*s);x.fill();x.fillStyle="#f0ece2";x.beginPath();x.moveTo(mx-5*s,my-4*s);x.lineTo(mx,my-11*s);x.lineTo(mx+5*s,my-4*s);x.fill()}
 x.globalAlpha=.5;for(let i=0;i<14;i++){x.fillStyle="#e6e8ea";x.beginPath();x.arc(380+hash(i,9)*70,150+hash(i,4)*70,10+hash(i,2)*10,0,7);x.fill()}x.globalAlpha=1;
 return c}

function mapEnter(){if(!MAP.img)MAP.img=buildMapImage();G.mode="map";G.mt=0;MUS.set("camp");MAP.ask=null;MAP.walk=null;MAP.sel=MAP.sel||MAP.at}
function mapStep(dt){MAP.t+=dt;
 if(MAP.walk){const w=MAP.walk;const tgt=w.pts[w.i];const dx=tgt.x-w.x,dy=tgt.y-w.y,d=Math.hypot(dx,dy),sp=90*dt;if(d<=sp){w.x=tgt.x;w.y=tgt.y;w.i++;if(w.i>=w.pts.length){MAP.at=w.to;MAP.walk=null;arrive(w.to)}}else{w.x+=dx/d*sp;w.y+=dy/d*sp;w.face=dx<0?-1:1}if(Math.random()<dt*8)tone(300+Math.random()*80,{type:"triangle",d:.03,v:.03});return}
 if(MAP.ask){const r=menuInput();if(r===0){MAP.ask=null;if(nodeOf(MAP.at).k==="camp"){toast2("安迪：「慢慢来，打不过就回来喝杯奶。」");vox("andi",.8)}else startFight(MAP.at)}else if(r===1||PR.back){MAP.ask=null}return}
 // 键盘选点：左右在地点之间切换
 const open=MAP.nodes;let i=open.findIndex(n=>n.k===MAP.sel);if(PR.r||PR.d){MAP.sel=open[(i+1)%open.length].k;SFX.ui()}if(PR.l||PR.u){MAP.sel=open[(i+open.length-1)%open.length].k;SFX.ui()}
 if(PR.jump||PR.start){consume("jump");goNode(MAP.sel)}
 if(TAP){const t=TAP;TAP=null;const n=MAP.nodes.find(n=>Math.hypot(n.x-t.x,n.y-t.y)<22);if(n){if(MAP.sel===n.k||TOUCH.on)goNode(n.k);else{MAP.sel=n.k;SFX.ui()}}}}
function goNode(k){const n=nodeOf(k);MAP.sel=k;if(!n.open){SFX.tele();toast2(n.k==="hid"?"还找不到路……":"这里还在建，敬请期待！");return}
 if(k===MAP.at){arrive(k);return}const pts=routeTo(k);if(!pts)return;const s=nodeOf(MAP.at);MAP.walk={pts:pts.slice(1),i:0,x:s.x,y:s.y,to:k,face:1};SFX.jump()}
function arrive(k){const n=nodeOf(k);MAP.ask={k};MENU.i=0;SFX.card()}
let T2={s:"",t:0};function toast2(s){T2={s,t:2.2}}
function mapDraw(){g.drawImage(MAP.img,0,0);
 // 海浪闪光
 for(let i=0;i<40;i++){const x=(i*97+MAP.t*12)%VW,y=(i*53)%VH;if(MAP.water[(y|0)*VW+(x|0)]&&Math.sin(MAP.t*2+i)>.6)rect(x,y,3,1,"#bfe0dc")}
 // 小路（虚线）
 for(const[a,b,pts]of MAP.links){const P=linkPath(a,b);const open=nodeOf(a).open&&nodeOf(b).open;for(let i=0;i<P.length-1;i++){const p=P[i],q=P[i+1],L=Math.hypot(q.x-p.x,q.y-p.y);for(let s=0;s<L;s+=6){const t=s/L;rect(p.x+(q.x-p.x)*t-1,p.y+(q.y-p.y)*t-1,3,3,PAL.ink);rect(p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t,1,1,open?PAL.ivory:"#777")}}}
 // 地点
 for(const n of MAP.nodes){const sel=MAP.sel===n.k,bob=sel?Math.sin(MAP.t*6)*2:0;nodeIcon(n,n.x,n.y+bob);
  const best=MAP.best[n.k];if(best){rect(n.x+8,n.y-26,1,14,PAL.ink);rect(n.x+9,n.y-26,9,6,PAL.red);txt(best,n.x+22,n.y-30,{c:PAL.gold,size:12,thick:true})}
  if(sel||n.k===MAP.at&&!MAP.walk){const w=Math.max(54,n.n.length*12+12);panel(n.x-w/2,n.y+12,w,14,sel?PAL.ivory:"#d9cfb9");txt(n.n,n.x,n.y+13,{c:PAL.ink,align:"center",shadow:false})}}
 // 奶蛙
 const p=MAP.walk||nodeOf(MAP.at);spr(SP.hero,p.x,p.y+(MAP.walk?-Math.abs(Math.sin(MAP.t*14))*2:0)-2,{sx:.7,sy:.7,flip:MAP.walk&&MAP.walk.face<0});
 // 顶部标题、底部说明
 panel(8,6,150,18,PAL.ink,PAL.ivory);txt("奶蛙群岛 · 世界地图",83,9,{c:PAL.gold,align:"center",shadow:false});
 txt(TOUCH.on?"点地点：奶蛙会走过去":"方向键选地点 · 跳确认 · 也可以直接点",VW/2,VH-14,{c:PAL.ivory,align:"center"});
 // 选中地点的介绍
 const sn=nodeOf(MAP.sel);if(sn&&!MAP.ask){const w=180;panel(VW-w-8,6,w,34,"#2b2433",PAL.ink);txt(sn.n+(sn.boss&&sn.k!=="camp"?" · "+sn.boss:""),VW-w,9,{c:PAL.gold});txt(sn.desc,VW-w,23,{c:PAL.mist})}
 if(MAP.ask){const n=nodeOf(MAP.ask.k);rect(0,0,VW,VH,"rgba(20,16,26,.55)");const w=230,h=96,x=VW/2-w/2,y=VH/2-h/2;panel(x,y,w,h);
  if(n.k==="camp"){txt("安迪的营地",VW/2,y+8,{c:PAL.red,align:"center",size:12,shadow:false});txt("这里很安全。要和安迪说说话吗？",VW/2,y+26,{c:PAL.deep,align:"center",shadow:false});menuDraw(["聊聊","走了"],VW/2,y+48,true)}
  else{txt(n.n,VW/2,y+6,{c:PAL.red,align:"center",size:12,shadow:false});txt("Boss："+n.boss,VW/2,y+22,{c:PAL.ink,align:"center",shadow:false});menuDraw(["进去打！","再想想"],VW/2,y+48,true)}}
 if(T2.t>0){T2.t-=1/60;panel(VW/2-120,VH-46,240,18,PAL.ink,PAL.ivory);txt(T2.s,VW/2,VH-43,{c:PAL.ivory,align:"center",shadow:false})}}
function nodeIcon(n,x,y){const L=!n.open;
 if(n.k==="camp"){rect(x-11,y-2,22,4,PAL.ink);g.fillStyle=PAL.ink;g.beginPath();g.moveTo(x-12,y);g.lineTo(x,y-16);g.lineTo(x+12,y);g.fill();g.fillStyle=PAL.red;g.beginPath();g.moveTo(x-9,y-1);g.lineTo(x,y-13);g.lineTo(x+9,y-1);g.fill();rect(x-2,y-7,4,6,"#3a1e18");if(Math.sin(MAP.t*9)>0)rect(x+13,y-5,2,3,PAL.gold)}
 else if(n.k==="sea"){rect(x-12,y-3,24,6,PAL.ink);rect(x-11,y-2,22,4,"#6b4a2c");rect(x-1,y-18,2,16,PAL.ink);rect(x+1,y-16,8,7,PAL.ivory);rect(x+1,y-16,8,1,PAL.ink);circ(x+12,y-14,2,PAL.teal)}
 else if(n.k==="ink"){rect(x-10,y-4,20,6,PAL.ink);rect(x-8,y-12,16,8,PAL.ink);rect(x-7,y-11,14,6,PAL.red);rect(x-11,y-14,22,3,PAL.ink);rect(x-3,y-8,2,4,PAL.gold);if(Math.random()<.02){g.strokeStyle="#fff";g.beginPath();g.moveTo(x+6,y-30);g.lineTo(x+2,y-22);g.lineTo(x+6,y-18);g.stroke()}}
 else if(n.k==="fog"){for(const dx of[-8,0,8]){rect(x+dx-2,y-14+Math.abs(dx)/2,5,14-Math.abs(dx)/2,PAL.ink);rect(x+dx-1,y-13+Math.abs(dx)/2,3,12-Math.abs(dx)/2,"#8b8e96")}}
 else{txt("？",x,y-14,{c:PAL.ivory,size:12,align:"center",thick:true})}
 if(L){g.globalAlpha=.55;rect(x-12,y-18,24,22,"#1d1a22");g.globalAlpha=1;rect(x-3,y-10,6,5,PAL.gold);rect(x-2,y-13,4,3,PAL.ink)}}
