/* ============ 大地图：奶黄岛（第一座岛） ============
   1600×1000 的像素地图（tools/make_world.py 生成），镜头跟着奶蛙走。
   操作：方向键 / 左摇杆自由走；点地图上任意地方会自动寻路走过去；走到地点或 NPC 旁边按跳（或点它）互动。
   右上角「全图」看整座岛（点地点直接走过去），「装备」随时换装。
   地图上的活物：海浪闪光、炊烟、风车、篝火、灯塔光、瀑布、河里的光、风暴湾的雨和闪电、雾林的雾、飘过的云影、海鸥、帆船 */
// 每座岛一份地图数据；WD 指向当前所在的岛
const ISLES={isle1:{data:window.WORLD,img:"world",song:"map"},isle2:{data:window.WORLD2,img:"world2",song:"map2"}};
let WD=window.WORLD;
const MAP={x:0,y:0,face:1,path:null,cam:{x:0,y:0},t:0,best:{},at:"camp",sel:null,ask:null,over:false,near:null,goal:null,region:"",regT:0,walkT:0,grid:null,stepT:0,
 ships:[{t:0,r:[[120,980],[300,960],[430,990]],sp:.03},{t:.5,r:[[1560,700],[1540,880],[1400,970]],sp:.025}],
 birds:Array.from({length:7},(_,i)=>({x:200+i*190,y:150+(i*73)%600,a:i,sp:20+i%3*6})),
 clouds:Array.from({length:6},(_,i)=>({x:i*300,y:100+(i*157)%800,s:.8+(i%3)*.3}))};
// 行走网格（RLE 解码）：255 能走、128 要解锁的沙洲、0 不能走
function decodeWalk(D_){if(D_._grid)return D_._grid;const s=D_.walk,a=new Uint8Array(D_.gw*D_.gh);let p=0;const re=/([xyz])([0-9a-f]+)/g;let m;while((m=re.exec(s))){const v=m[1]==="x"?0:m[1]==="y"?128:255,n=parseInt(m[2],16);a.fill(v,p,p+n);p+=n}D_._grid=a;return a}
function setIsle(k){if(!ISLES[k])k="isle1";MAP.isle=k;WD=ISLES[k].data;MAP.grid=decodeWalk(WD);SAVE.isle=k}
MAP.isle="isle1";MAP.grid=decodeWalk(WD);
const CK=i=>(WD.coinKey||"m")+i;
function sandOpen(){return!!SAVE.cleared.rock}
function walkable(x,y){const gx=Math.floor(x/WD.cell),gy=Math.floor(y/WD.cell);if(gx<0||gy<0||gx>=WD.gw||gy>=WD.gh)return false;const v=MAP.grid[gy*WD.gw+gx];return v===255||(v===128&&sandOpen())}
function nodeOf(k){return WD.nodes.find(n=>n.k===k)}
function nodeOpen(n){if(n.type!=="level")return true;if(!STAGES[n.stage])return false;if(n.k==="rock")return!!(SAVE.cleared.sea&&SAVE.cleared.ink);if(n.k==="cup")return sandOpen();if(n.k==="forge")return!!(SAVE.cleared.snow&&SAVE.cleared.icedrag&&SAVE.cleared.lava);return true}

/* ---------- 寻路：网格 A*（8 方向），再拉直 ---------- */
function findPath(sx,sy,tx,ty){const W=WD.gw,H=WD.gh,c=WD.cell;const s=[Math.floor(sx/c),Math.floor(sy/c)];let t=[Math.floor(tx/c),Math.floor(ty/c)];
 const ok=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&(MAP.grid[y*W+x]===255||(MAP.grid[y*W+x]===128&&sandOpen()));
 if(!ok(t[0],t[1])){let best=null;for(let r=1;r<12&&!best;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(ok(t[0]+dx,t[1]+dy)&&(!best||dx*dx+dy*dy<best[2]))best=[t[0]+dx,t[1]+dy,dx*dx+dy*dy];if(!best)return null;t=[best[0],best[1]]}
 const N=W*H,gS=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),closed=new Uint8Array(N);const heap=[];const push=(i,f)=>{heap.push([f,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;[heap[m],heap[k]]=[heap[k],heap[m]];k=m}}return top};
 const si=s[1]*W+s[0],ti=t[1]*W+t[0];gS[si]=0;push(si,0);let n=0;
 while(heap.length&&n++<60000){const[,i]=pop();if(i===ti)break;if(closed[i])continue;closed[i]=1;const x=i%W,y=(i/W)|0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(!ok(nx,ny))continue;if(dx&&dy&&(!ok(x+dx,y)||!ok(x,y+dy)))continue;const ni=ny*W+nx,ng=gS[i]+(dx&&dy?1.414:1);if(ng<gS[ni]){gS[ni]=ng;from[ni]=i;push(ni,ng+Math.hypot(t[0]-nx,t[1]-ny))}}}
 if(from[ti]<0&&ti!==si)return null;const pts=[];for(let i=ti;i!==-1&&i!==si;i=from[i])pts.push({x:(i%W)*c+c/2,y:((i/W)|0)*c+c/2});pts.reverse();
 // 拉直：能直线走到的点就跳过中间的
 const out=[];let cur={x:sx,y:sy},k=0;while(k<pts.length){let far=k;for(let j=Math.min(pts.length-1,k+40);j>k;j--){if(lineOK(cur,pts[j])){far=j;break}}out.push(pts[far]);cur=pts[far];k=far+1}return out}
function lineOK(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.ceil(d/2);for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;if(!walkable(x,y))return false}return true}

/* ---------- 进出地图 ---------- */
function mapEnter(atStage,isle){if(atStage){for(const k in ISLES)if(ISLES[k].data.nodes.some(n=>n.stage===atStage))isle=k}setIsle(isle||SAVE.isle||"isle1");G.mode="map";G.mt=0;MUS.set(ISLES[MAP.isle].song);MAP.ask=null;MAP.path=null;MAP.over=false;CAM.x=0;CAM.W=0;CAM.auto=0;
 if(atStage){const n=nodeOf(atStage);if(n){MAP.x=n.x;MAP.y=n.y+10;if(!walkable(MAP.x,MAP.y)){MAP.x=n.x;MAP.y=n.y}}}
 else if(SAVE.posI&&SAVE.posI[MAP.isle]){MAP.x=SAVE.posI[MAP.isle][0];MAP.y=SAVE.posI[MAP.isle][1]}else{const n=nodeOf("camp");MAP.x=n.x+14;MAP.y=n.y+8}
 if(!walkable(MAP.x,MAP.y)){const n=nodeOf("camp");MAP.x=n.x;MAP.y=n.y}
 MAP.cam.x=clamp(MAP.x-VW/2,0,WD.W-VW);MAP.cam.y=clamp(MAP.y-VH/2,0,WD.H-VH);
 // 雾散了 / 退潮了 的提示（只说一次）
 if(MAP.isle==="isle1"&&SAVE.cleared.sea&&SAVE.cleared.ink&&!SAVE.seenTip.fog){SAVE.seenTip.fog=1;setTimeout(()=>toast2("东边的雾散了一些……雾山遗迹能进去了！"),600)}
 if(MAP.isle==="isle1"&&sandOpen()&&!SAVE.seenTip.sand){SAVE.seenTip.sand=1;setTimeout(()=>{toast2("退潮了！北边的海里露出一条沙洲……");SFX.wave()},600)}
 if(MAP.isle==="isle2"&&!SAVE.talked.andi2)setTimeout(()=>{if(G.mode==="map"&&!DLG.on)npcTalk("andi")},600);
 if(MAP.isle==="isle1"&&!SAVE.talked.andi)setTimeout(()=>{if(G.mode==="map"&&!DLG.on)npcTalk("andi")},600);
 saveMeta()}
let T2={s:"",t:0};function toast2(s){T2={s,t:2.6}}

/* ---------- 可以互动的东西 ---------- */
function interactables(){const L=[];for(const n of WD.nodes)L.push({x:n.x,y:n.y,r:16,k:n.k,kind:"node",n});for(const c of WD.npcs)L.push({x:c.x,y:c.y,r:14,k:c.k,kind:"npc",n:c});return L}
function interact(it){MAP.path=null;MAP.goal=null;if(it.kind==="npc"){npcTalk(it.k);return}const n=it.n;
 if(n.type==="shop"){shopOpen(0);return}if(n.type==="npc"){npcTalk("andi");return}
 if(!nodeOpen(n)){SFX.tele();toast2(!STAGES[n.stage]?"这里还在建，下一版就开放！":n.k==="rock"?"雾太浓了，进不去……（先打赢风暴海和水墨山河）":n.k==="forge"?"熔炉的门烫得摸不了……（先打赢雪王、冰龙、熔岩奶蛙）":"海水太深，过不去……");return}
 MAP.ask={k:n.k,t0:MAP.t,mod:0};MENU.i=0;SFX.card()}

function mapStep(dt){MAP.t+=dt;if(T2.t>0)T2.t-=dt;MAP.regT=Math.max(0,MAP.regT-dt);
 if(dlgStep(dt))return;if(shopStep(dt))return;
 if(MAP.ask){askStep();return}
 if(MAP.over){if(PR.back||PR.start||PR.jump){consume("jump");MAP.over=false;SFX.ui()}
  if(TAP){const t=TAP;TAP=null;const s=MAP.ovS,ox=MAP.ovX,oy=MAP.ovY;const wx=(t.x-ox)/s,wy=(t.y-oy)/s;let best=null;for(const n of WD.nodes){const d=Math.hypot(n.x-wx,n.y-wy);if(d<40&&(!best||d<best.d))best={n,d}}
   if(best){MAP.over=false;goTo(best.n.x,best.n.y,{kind:"node",n:best.n,k:best.n.k,x:best.n.x,y:best.n.y})}else MAP.over=false}return}
 // 顶部按钮
 if(TAP){const t=TAP;if(t.y<26&&t.x>VW-178){TAP=null;if(t.x>VW-60){shopOpen(1)}else if(t.x>VW-120){MAP.over=true;SFX.ui()}else{toChart()}return}}
 if(PR.back){toChart();return}
 if(PR.swap){shopOpen(1);return}if(kd.map||PR.lock){MAP.over=true;SFX.ui();return}
 // 移动：方向键 / 摇杆
 let mx=(IN.r?1:0)-(IN.l?1:0),my=(IN.d?1:0)-(IN.u?1:0);const sp=74;
 if(mx||my){MAP.path=null;MAP.goal=null;const m=Math.hypot(mx,my);mx/=m;my/=m;moveBy(mx*sp*dt,my*sp*dt)}
 else if(MAP.path&&MAP.path.length){const tg=MAP.path[0],dx=tg.x-MAP.x,dy=tg.y-MAP.y,d=Math.hypot(dx,dy);if(d<=sp*dt){MAP.x=tg.x;MAP.y=tg.y;MAP.path.shift();if(!MAP.path.length){MAP.path=null;if(MAP.goal){const g_=MAP.goal;MAP.goal=null;interact(g_)}}}else{MAP.x+=dx/d*sp*dt;MAP.y+=dy/d*sp*dt;MAP.face=dx<0?-1:1;MAP.walkT+=dt}}
 // 镜头
 MAP.cam.x=lerp(MAP.cam.x,clamp(MAP.x-VW/2,0,WD.W-VW),Math.min(1,dt*6));MAP.cam.y=lerp(MAP.cam.y,clamp(MAP.y-VH/2+10,0,WD.H-VH),Math.min(1,dt*6));
 // 附近能互动的
 MAP.near=null;let bd=1e9;for(const it of interactables()){const d=Math.hypot(it.x-MAP.x,it.y-MAP.y);if(d<it.r+8&&d<bd){bd=d;MAP.near=it}}
 if(MAP.near&&(PR.jump||PR.start)){consume("jump");interact(MAP.near);return}
 // 捡东西：金币、小鸡、锚
 WD.coins.forEach((c,i)=>{const id=CK(i);if(!SAVE.found[id]&&Math.hypot(c[0]-MAP.x,c[1]-MAP.y)<10){SAVE.found[id]=1;SAVE.coins++;saveMeta();SFX.coin();toast2("捡到一枚奶蛙币！（这座岛上的 "+WD.coins.filter((_,j)=>SAVE.found[CK(j)]).length+"/"+WD.coins.length+"）")}});
 if(WD.chicks)WD.chicks.forEach((c,i)=>{const id="ch"+i;if(!SAVE.found[id]&&Math.hypot(c[0]-MAP.x,c[1]-MAP.y)<12){SAVE.found[id]=1;saveMeta();SFX.pick();toast2("找到一只走丢的小鸡！（"+["ch0","ch1","ch2"].filter(k=>SAVE.found[k]).length+"/3）")}});
 if(WD.anchor&&!SAVE.found.anchor&&Math.hypot(WD.anchor[0]-MAP.x,WD.anchor[1]-MAP.y)<12){SAVE.found.anchor=1;saveMeta();SFX.pick();toast2("捡到一只生锈的船锚……是渔夫的吗？")}
 // 点地图：走过去（点到地点/NPC 就走过去并互动）
 if(TAP){const t=TAP;TAP=null;const wx=t.x+MAP.cam.x,wy=t.y+MAP.cam.y;let tgt=null;for(const it of interactables()){if(Math.hypot(it.x-wx,it.y-wy)<18){tgt=it;break}}
  if(tgt&&Math.hypot(tgt.x-MAP.x,tgt.y-MAP.y)<tgt.r+8)interact(tgt);else goTo(tgt?tgt.x:wx,tgt?tgt.y:wy,tgt)}
 // 区域名
 let rg="";for(const[n,x,y,r]of WD.regions)if(Math.hypot(MAP.x-x,MAP.y-y)<r){rg=n;break}if(rg&&rg!==MAP.region){MAP.region=rg;MAP.regT=2.6}else if(!rg)MAP.region="";
 if(Math.floor(MAP.t*2)!==Math.floor((MAP.t-dt)*2)){SAVE.posI=SAVE.posI||{};SAVE.posI[MAP.isle]=[Math.round(MAP.x),Math.round(MAP.y)]}}
function moveBy(dx,dy){let moved=false;if(walkable(MAP.x+dx,MAP.y)){MAP.x+=dx;moved=true}else if(walkable(MAP.x+dx,MAP.y+3))MAP.y+=1.2;else if(walkable(MAP.x+dx,MAP.y-3))MAP.y-=1.2;
 if(walkable(MAP.x,MAP.y+dy)){MAP.y+=dy;moved=true}else if(walkable(MAP.x+3,MAP.y+dy))MAP.x+=1.2;else if(walkable(MAP.x-3,MAP.y+dy))MAP.x-=1.2;
 if(dx)MAP.face=dx<0?-1:1;if(moved){MAP.walkT+=1/60;MAP.stepT+=1/60;if(MAP.stepT>.26){MAP.stepT=0;SFX.step()}}}
function goTo(x,y,goal){const p=findPath(MAP.x,MAP.y,x,y);if(!p){SFX.tele();toast2("那边走不过去……");return}MAP.path=p;MAP.goal=goal||null;SFX.ui()}

/* ---------- 进关卡卡片 ---------- */
const STARS={tut:1,sea:2,rg1:1,ink:3,rg2:2,shrine:2,rock:3,cup:4,snow:3,icedrag:4,lava:4,forge:4,rg3:3,rg4:3,shrine2:3};const MODK=[null,"wind","rage","fog"],MODN=["无","狂风","暴怒","浓雾"];
function askStep(){const A=MAP.ask,n=nodeOf(A.k),S=STAGES[n.stage],boss=!S.kind;const items=boss?["进去打！","塔况："+MODN[A.mod],"再想想"]:["出发！","再想想"];
 MENU.items=items;const r=menuInput();
 if(r===0){MAP.ask=null;SAVE.posI=SAVE.posI||{};SAVE.posI[MAP.isle]=[Math.round(MAP.x),Math.round(MAP.y)];saveMeta();R.cur=n.stage;R.fmods=[MODK[A.mod]];R.fight=1;startFight(n.stage)}
 else if(boss&&r===1){A.mod=(A.mod+1)%4;SFX.ui()}else if(r===items.length-1||PR.back){MAP.ask=null}}
function askCard(){const A=MAP.ask,n=nodeOf(A.k),S=STAGES[n.stage],boss=!S.kind,t=MAP.t-A.t0;
 g.globalAlpha=clamp(t*5,0,1)*.6;rect(0,0,VW,VH,"#140f1c");g.globalAlpha=1;
 const w=320,h=172,x=VW/2-w/2,y=VH/2-h/2-4,k=easeOB(clamp(t/.28,0,1));
 g.save();g.translate(VW/2,VH/2);g.rotate((1-k)*-.12);g.scale(.6+.4*k,.6+.4*k);g.translate(-VW/2,-VH/2);
 g.globalAlpha=.45;rect(x+6,y+7,w,h,"#000");g.globalAlpha=1;rect(x-3,y-3,w+6,h+6,PAL.ink);rect(x-1,y-1,w+2,h+2,PAL.gold);rect(x,y,w,h,PAL.ivory);
 const hc=boss?PAL.red:S.kind==="run"?PAL.teal:PAL.deep;rect(x,y,w,20,hc);rect(x,y+20,w,2,PAL.ink);txt(n.n,x+10,y+4,{c:PAL.ivory,shadow:false});
 const st=STARS[n.k]||1;txt("难度",x+w-70,y+4,{c:"#f6d9c9",shadow:false});for(let i=0;i<4;i++)star(x+w-36+i*8,y+10,i<st?PAL.gold:"rgba(255,255,255,.25)");
 const px=x+10,py=y+28,pw=84,ph=122;rect(px-2,py-2,pw+4,ph+4,PAL.ink);rect(px,py,pw,ph,boss?"#2b2433":"#2b4a4e");
 g.save();g.beginPath();g.rect(px,py,pw,ph);g.clip();const cx=px+pw/2,cy=py+ph*.42;g.globalAlpha=.22;g.fillStyle=boss?PAL.gold:"#9fd6c8";for(let i=0;i<12;i++){const a=i/12*6.283+MAP.t*.3;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*130,cy+Math.sin(a)*130);g.lineTo(cx+Math.cos(a+.22)*130,cy+Math.sin(a+.22)*130);g.fill()}g.globalAlpha=1;
 const im={tut:SP.npc_andi,sea:SP.boss,ink:SP.boss2,rock:SP.boss3,cup:SP.boss4,shrine:SP.npc_monk,snow:SP.boss5,icedrag:SP.boss6,lava:SP.boss7,forge:SP.boss8,shrine2:SP.npc_wizard}[n.stage]||SP.hero;const sc=Math.min((ph+6)/im.height,(pw+10)/im.width)*(im.hdK?1/im.hdK*.9:1.05);
 spr(im,cx+(boss?4:0),py+ph+(boss?8:-6)+Math.sin(MAP.t*2.4)*1.5,{sx:sc,sy:sc});g.restore();
 const rx=px+pw+14,rw=x+w-rx-10;
 txt(boss?"BOSS":S.kind==="run"?"跑跑打打":"试炼",rx,y+26,{c:PAL.mist,shadow:false});txt(S.boss,rx,y+40,{c:PAL.ink,size:24,thick:true,shadow:false});
 const L=S.lines;if(L){rect(rx,y+68,rw,16,"#eadfc6");rect(rx,y+68,2,16,PAL.red);txt("「"+L.i1+"」",rx+5,y+70,{c:PAL.deep,shadow:false})}
 txt(n.desc,rx,L?y+88:y+70,{c:"#7a6f80",shadow:false});
 if(S.kind==="run"){const got=[0,1,2,3,4].filter(i=>SAVE.found[n.stage+"_c"+i]).length;txt(`藏着的奶蛙币 ${got}/5`,rx,y+86,{c:PAL.gold,shadow:false})}
 if(S.kind==="trial"){const fz=n.stage==="shrine2",own=SAVE.owned[fz?"freeze":"andi"],nm=fz?"冰冻时间":"安迪来帮忙";txt(own?`已经拿到「${nm}」`:`过关奖励：新大招「${nm}」`,rx,y+86,{c:PAL.teal,shadow:false})}
 const b=SAVE.best[n.stage];if(b&&boss){const sx=x+w-26,sy=y+44;g.save();g.translate(sx,sy);g.rotate(-.18);circ(0,0,15,PAL.red);circ(0,0,13,PAL.ivory);circ(0,0,11,PAL.red);txt(b,0,-6,{c:PAL.ivory,align:"center",thick:true,shadow:false});g.restore()}
 const items=MENU.items;MENU.rects=[];items.forEach((s,i)=>{const on=MENU.i===i,bw=i===0?118:96,bh=17,bx=rx,by=y+h-(items.length===3?64:44)+i*21;MENU.rects.push({x:bx,y:by,w:bw,h:bh,i});
  if(i===0){rect(bx-1,by-1,bw+2,bh+2,PAL.ink);rect(bx,by,bw,bh,on?hc:"#e7dcc4");txt(s,bx+bw/2,by+3,{c:on?PAL.ivory:PAL.ink,align:"center",shadow:false})}
  else{if(on)rect(bx,by+bh-2,bw,2,PAL.ink);txt(s,bx+bw/2,by+3,{c:on?PAL.ink:"#8b8090",align:"center",shadow:false})}
  if(on&&Math.sin(MAP.t*10)>-.3){const ax=bx-9,ay=by+5;rect(ax,ay,2,8,PAL.ink);rect(ax+2,ay+1,2,6,PAL.ink);rect(ax+4,ay+2,2,4,PAL.ink);rect(ax+6,ay+3,2,2,PAL.ink)}});
 if(boss&&MAP.ask.mod)txt("带塔况更难，但祝福更好、第一次赢多给 1 币",x+w/2,y+h+6,{c:PAL.gold,align:"center"});
 g.restore()}
function star(x,y,c){g.fillStyle=PAL.ink;sp5(x,y,5.2);g.fill();g.fillStyle=c;sp5(x,y,3.6);g.fill()}
function sp5(x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=-1.5708+i*.6283,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath()}

/* ---------- 画地图 ---------- */
function inView(x,y,m=30){return x>MAP.cam.x-m&&x<MAP.cam.x+VW+m&&y>MAP.cam.y-m&&y<MAP.cam.y+VH+m}
function mapDraw(){if(SHOPUI.on){shopDraw();dlgDraw();return}
 const cx=Math.round(MAP.cam.x),cy=Math.round(MAP.cam.y),t=MAP.t;g.drawImage(SP[ISLES[MAP.isle].img],cx,cy,VW,VH,0,0,VW,VH);
 g.save();g.translate(-cx,-cy);
 // 海浪闪光、深海亮点
 if(WD.foam)for(let i=0;i<WD.foam.length;i+=1){const[x,y]=WD.foam[i];if(!inView(x,y,4))continue;const k=Math.sin(t*2.2+i*1.7);if(k>.55)rect(x,y,k>.85?3:2,1,"#f4fbf6")}
 if(WD.glint)for(let i=0;i<WD.glint.length;i++){const[x,y]=WD.glint[i];if(!inView(x,y,4))continue;if(Math.sin(t*1.3+i*2.3)>.9)rect(x-1,y,3,1,"#bfe4e0")}
 // 河里的光往下游走
 if(WD.river)for(let i=0;i<WD.river.length-1;i++){const[a,b]=WD.river[i],[c,d]=WD.river[i+1];const k=((t*.6+i*.13)%1);const x=a+(c-a)*k,y=b+(d-b)*k;if(inView(x,y))rect(x-1,y,2,1,"#c8eef2")}
 // 瀑布水流 + 湖面涟漪
 if(WD.fall){const[fx,fy0,fy1]=WD.fall;if(inView(fx,fy0,60)){for(let k=0;k<5;k++){const y=fy0+((t*60+k*11)%(fy1-fy0));rect(fx-3+k%3*2,y,1,4,"#ffffff")}const[lx,ly]=WD.lake;g.strokeStyle="rgba(255,255,255,.5)";for(let k=0;k<2;k++){const r=((t*8+k*12)%24);g.globalAlpha=1-r/24;g.beginPath();g.ellipse(fx,fy1+4,r,r*.4,0,0,7);g.stroke()}g.globalAlpha=1}}
 // 炊烟
 if(WD.smoke)for(const[sx,sy]of WD.smoke){if(!inView(sx,sy,40))continue;for(let k=0;k<4;k++){const u=((t*.35+k*.25+sx*.01)%1);g.globalAlpha=.55*(1-u);circ(sx+Math.sin(u*6+sx)*3+u*6,sy-u*26,1.5+u*3.5,"#e9e6e0")}}g.globalAlpha=1;
 // 风车叶片
 if(WD.mill){const[mx,my]=WD.mill;if(inView(mx,my,40)){const hx=mx,hy=my-21;for(let k=0;k<4;k++){const a=t*1.6+k*1.5708;g.strokeStyle="#160f1c";g.lineWidth=3;g.beginPath();g.moveTo(hx,hy);g.lineTo(hx+Math.cos(a)*14,hy+Math.sin(a)*14);g.stroke();g.strokeStyle="#efe2c4";g.lineWidth=1.5;g.stroke()}circ(hx,hy,2,"#7a4e32")}}
 // 篝火
 if(WD.fire){const[fx,fy]=WD.fire;if(inView(fx,fy)){for(let k=0;k<5;k++){const h=4+Math.abs(Math.sin(t*12+k*2))*5;rect(fx-4+k*2,fy-h,2,h,k%2?"#ffb84d":"#e5612f")}rect(fx-5,fy,10,2,"#5a3a26");g.globalAlpha=.15+.05*Math.sin(t*20);circ(fx,fy-4,16,"#ffb060");g.globalAlpha=1}}
 // 灯塔光束
 if(WD.light){const[lx,ly]=WD.light;if(inView(lx,ly,140)){const a=t*.9;g.globalAlpha=.18;g.fillStyle="#fff3c4";g.beginPath();g.moveTo(lx,ly);g.lineTo(lx+Math.cos(a-.12)*140,ly+Math.sin(a-.12)*50);g.lineTo(lx+Math.cos(a+.12)*140,ly+Math.sin(a+.12)*50);g.fill();g.globalAlpha=1}}
 // 风暴湾：雨 + 闪电
 if(WD.storm){const[sx,sy,sr]=WD.storm;if(inView(sx,sy,sr)){g.strokeStyle="rgba(200,212,232,.55)";g.lineWidth=1;for(let i=0;i<70;i++){const x=sx-sr+((i*53+t*40)%(sr*2)),y=sy-sr+((i*97+t*220)%(sr*2));if(Math.hypot(x-sx,y-sy)>sr*.95)continue;g.beginPath();g.moveTo(x,y);g.lineTo(x-2,y+6);g.stroke()}
  if(Math.sin(t*1.7)>.995||Math.sin(t*2.9+1)>.997){g.globalAlpha=.25;circ(sx,sy,sr,"#e8f0ff");g.globalAlpha=1}}}
 // 雾林的雾
 if(WD.fogc){const[fx,fy,fr]=WD.fogc;if(inView(fx,fy,fr)){const thick=SAVE.cleared.sea&&SAVE.cleared.ink?.35:.75;g.fillStyle="#e4e7e2";for(let i=0;i<9;i++){const a=i*.7+t*.05,r=fr*(.25+(i%4)*.2);g.globalAlpha=thick*.35;g.beginPath();g.ellipse(fx+Math.cos(a)*r,fy+Math.sin(a)*r*.6,60,22,0,0,7);g.fill()}g.globalAlpha=1}}
 // 沙洲（退潮后变成沙子色）
 if(WD.sand&&sandOpen()){g.strokeStyle="#d9bd86";g.lineWidth=7;g.beginPath();WD.sand.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.strokeStyle="#ead3a0";g.lineWidth=3;g.stroke()}
 // 帆船沿航线走
 if(MAP.isle==="isle1")for(const s of MAP.ships){s.t=(s.t+s.sp/60)%1;const r=s.r,u=s.t*(r.length-1),i=Math.floor(u),f=u-i,a=r[i],b=r[Math.min(r.length-1,i+1)];const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f+Math.sin(t*2)*1;if(!inView(x,y))continue;rect(x-7,y,14,3,"#160f1c");rect(x-6,y,12,2,"#8a5a3a");rect(x,y-10,1,10,"#160f1c");g.fillStyle="#f3ead6";g.beginPath();g.moveTo(x+1,y-10);g.lineTo(x+1,y-2);g.lineTo(x+7,y-3);g.fill()}
 // 可拿的东西
 // 第二章：岩浆河发光、火山冒烟、极光、冰原飘雪
 if(WD.lavaPts){for(let i=0;i<WD.lavaPts.length;i++){const[x,y]=WD.lavaPts[i];if(!inView(x,y,4))continue;if(Math.sin(t*3+i*.7)>.5)rect(x-1,y-1,2,2,"#ffd07a")}}
 if(WD.volcano){const[vx,vy]=WD.volcano;if(inView(vx,vy,120)){g.globalAlpha=.25+.12*Math.sin(t*3);circ(vx,vy+6,18,"#ff8a3a");g.globalAlpha=1;for(let k=0;k<7;k++){const u=((t*.2+k/7)%1);g.globalAlpha=.55*(1-u);circ(vx+Math.sin(u*5+k)*6+u*30,vy-u*90,4+u*12,k%2?"#5a4a4a":"#7a6a66");g.globalAlpha=1}}}
 if(WD.aurora){const[ax,ay]=WD.aurora;if(inView(ax,ay,260)){for(let b=0;b<3;b++){g.globalAlpha=.16;g.fillStyle=["#7fe0c0","#9fd0ff","#c8a6e6"][b];g.beginPath();for(let x=-220;x<=220;x+=10){const yy=ay-150+b*14+Math.sin(x*.02+t*.6+b)*16;x===-220?g.moveTo(ax+x,yy):g.lineTo(ax+x,yy)}for(let x=220;x>=-220;x-=10){g.lineTo(ax+x,ay-130+b*14+Math.sin(x*.02+t*.6+b+.5)*10)}g.fill()}g.globalAlpha=1}}
 if(MAP.isle==="isle2")for(let i=0;i<60;i++){const x=MAP.cam.x+((i*53+t*10)%VW),y=MAP.cam.y+((i*97+t*24)%VH);if(x<800)rect(x,y,1,1,"#ffffff")}
 WD.coins.forEach((c,i)=>{if(SAVE.found[CK(i)]||!inView(c[0],c[1]))return;const tw=Math.sin(t*3+i);if(tw>.3){rect(c[0]-1,c[1]-6,2,2,"#fff");rect(c[0]-3,c[1]-5,6,1,"#fff3c4")}circ(c[0],c[1]-2,2.5,PAL.ink);circ(c[0],c[1]-2,2,PAL.gold)});
 if(WD.chicks)WD.chicks.forEach((c,i)=>{if(SAVE.found["ch"+i]||!SAVE.quest.chick||!inView(c[0],c[1]))return;spr(SP.npc_chick,c[0],c[1]+Math.abs(Math.sin(t*6+i))*-2,{sx:.3,sy:.3})});
 if(WD.anchor&&!SAVE.found.anchor&&SAVE.quest.anchor&&inView(...WD.anchor)){const[x,y]=WD.anchor;rect(x-1,y-8,2,9,"#5d5850");rect(x-4,y-7,8,2,"#5d5850");rect(x-5,y-1,10,2,"#5d5850");if(Math.sin(t*4)>.5)rect(x+2,y-9,1,1,"#fff")}
 // 地点标记
 for(const n of WD.nodes){if(!inView(n.x,n.y,40))continue;nodeMark(n)}
 // NPC + 主角（按 y 排序）
 const ents=WD.npcs.filter(c=>inView(c.x,c.y,40)).map(c=>({y:c.y,f:()=>{spr(SP["npc_"+c.k],c.x,c.y+Math.sin(t*2+c.x)*.5,{sx:.5,sy:.5,flip:MAP.x<c.x});if(MAP.near&&MAP.near.k===c.k){bubble(c.x,c.y-24,"！")}else if(!SAVE.talked[c.k]&&Math.sin(t*3)>0)txt("？",c.x,c.y-30,{c:PAL.gold,align:"center",thick:true})}}));
 const walking=MAP.path||((IN.l||IN.r||IN.u||IN.d)&&!DLG.on);ents.push({y:MAP.y,f:()=>{g.globalAlpha=.3;g.fillStyle="#000";g.beginPath();g.ellipse(MAP.x,MAP.y,6,2,0,0,7);g.fill();g.globalAlpha=1;spr(SP.hero,MAP.x,MAP.y+(walking?-Math.abs(Math.sin(MAP.walkT*14))*2:0),{sx:.62,sy:.62,flip:MAP.face<0,rot:walking?Math.sin(MAP.walkT*14)*.08:0})}});
 ents.sort((a,b)=>a.y-b.y).forEach(e=>e.f());
 // 走路的目标点
 if(MAP.path&&MAP.path.length){const l=MAP.path[MAP.path.length-1];g.strokeStyle=PAL.gold;g.globalAlpha=.6+.3*Math.sin(t*8);g.beginPath();g.ellipse(l.x,l.y,6,3,0,0,7);g.stroke();g.globalAlpha=1}
 // 海鸥 + 云影
 for(const b of MAP.birds){b.x+=b.sp/60;if(b.x>WD.W+30)b.x=-30;const y=b.y+Math.sin(t+b.a)*10;if(!inView(b.x,y))continue;const fl=Math.sin(t*10+b.a)*2;g.strokeStyle="#f3ead6";g.lineWidth=1;g.beginPath();g.moveTo(b.x-4,y-fl);g.lineTo(b.x,y);g.lineTo(b.x+4,y-fl);g.stroke()}
 for(const c of MAP.clouds){c.x+=6/60;if(c.x>WD.W+120)c.x=-120;if(!inView(c.x,c.y,120))continue;g.globalAlpha=.1;g.fillStyle="#1d2a3a";for(let k=0;k<4;k++){g.beginPath();g.ellipse(c.x+k*22*c.s,c.y+Math.sin(k)*6,30*c.s,14*c.s,0,0,7);g.fill()}g.globalAlpha=1}
 g.restore();
 // 互动提示
 if(MAP.near&&!MAP.ask&&!DLG.on){const it=MAP.near,sx=it.x-cx,sy=it.y-cy;const s=it.kind==="npc"?"说话":it.n.type==="shop"?"进店":it.n.type==="npc"?"说话":nodeOpen(it.n)?"进去":"还进不去";bubble(sx,sy-36,(TOUCH.on?"点我 ":"Z ")+s)}
 // 区域名
 if(MAP.regT>0&&MAP.region){const k=MAP.regT>2.2?(2.6-MAP.regT)/.4:MAP.regT<.5?MAP.regT/.5:1;g.globalAlpha=k;txt("— "+MAP.region+" —",VW/2,34,{c:PAL.ivory,align:"center",size:12,thick:true});g.globalAlpha=1}
 // 顶部 HUD
 panel(8,6,104,18,PAL.ink,PAL.gold);circ(20,15,5,PAL.ink);circ(20,15,4,PAL.gold);txt("× "+SAVE.coins,30,9,{c:PAL.gold,shadow:false});
 if(SAVE.bless.length){for(let i=0;i<SAVE.bless.length;i++){const B_=BLESS.find(x=>x.k===SAVE.bless[i]);if(!B_)continue;const x=120+i*14;rect(x,8,12,14,PAL.ink);rect(x+1,9,10,12,RARC[B_.r]);rect(x+4,12,4,6,"#fff")}txt("祝福",120+SAVE.bless.length*14+4,9,{c:PAL.ivory})}
 [["海图",VW-178],["全图",VW-118],["装备",VW-58]].forEach(([s,x])=>{panel(x,6,50,16,PAL.ivory);txt(s,x+25,8,{c:PAL.ink,align:"center",shadow:false})});
 if(!TOUCH.on)txt("方向键走 · Z 互动 · E 全图 · Q 装备 · Esc 海图",VW/2,VH-14,{c:"rgba(243,234,214,.75)",align:"center"});
 if(MAP.over)overDraw();
 if(MAP.ask)askCard();
 dlgDraw();
 if(T2.t>0){const w=Math.max(200,T2.s.length*12+20);panel(VW/2-w/2,VH-48,w,18,PAL.ink,PAL.ivory);txt(T2.s,VW/2,VH-45,{c:PAL.ivory,align:"center",shadow:false})}}
function bubble(x,y,s){g.font=`12px ${FONT}`;const w=Math.ceil(g.measureText(s).width)+10;rect(x-w/2-1,y-1,w+2,16,PAL.ink);rect(x-w/2,y,w,14,PAL.ivory);g.fillStyle=PAL.ink;g.beginPath();g.moveTo(x-3,y+15);g.lineTo(x,y+19);g.lineTo(x+3,y+15);g.fill();txt(s,x,y+1,{c:PAL.ink,align:"center",shadow:false})}
function nodeMark(n){const x=n.x,y=n.y,t=MAP.t,open=nodeOpen(n),done=SAVE.cleared[n.stage];
 if(n.type==="level"){
  // 旗杆：打过插红旗，没打过插白旗；跑酷关是路牌
  if((STAGES[n.stage]||{}).kind==="run"){rect(x-1,y-16,2,16,"#5a3a26");rect(x-9,y-16,18,8,PAL.ink);rect(x-8,y-15,16,6,done?PAL.gold:"#d9b67a");txt(done?"✓":"→",x,y-17,{c:PAL.ink,align:"center",size:12,shadow:false})}
  else if(n.k!=="shrine"&&n.k!=="ink"&&n.k!=="rock"||done){rect(x+6,y-20,2,20,PAL.ink);const fc=done?PAL.red:PAL.ivory;g.fillStyle=PAL.ink;g.beginPath();g.moveTo(x+8,y-21);g.lineTo(x+20+Math.sin(t*5)*1.5,y-16);g.lineTo(x+8,y-11);g.fill();g.fillStyle=fc;g.beginPath();g.moveTo(x+8,y-20);g.lineTo(x+18+Math.sin(t*5)*1.5,y-16);g.lineTo(x+8,y-12);g.fill();if(done&&SAVE.best[n.stage])txt(SAVE.best[n.stage],x+14,y-32,{c:PAL.gold,align:"center",thick:true})}
  if(!open){rect(x-6,y-10,12,10,PAL.ink);rect(x-5,y-9,10,8,PAL.gold);rect(x-3,y-14,6,5,PAL.ink);rect(x-2,y-13,4,4,"#6b5a3a")}
  else if(!done&&Math.sin(t*4)>0){g.globalAlpha=.5;circ(x,y,7+Math.sin(t*4)*2,"#fff3c4");g.globalAlpha=1}}
 if(MAP.near&&MAP.near.k===n.k||Math.hypot(n.x-MAP.x,n.y-MAP.y)<60){const w=Math.max(54,n.n.length*12+12);panel(x-w/2,y+6,w,14,PAL.ivory);txt(n.n,x,y+7,{c:PAL.ink,align:"center",shadow:false})}}
function overDraw(){rect(0,0,VW,VH,"#1d1a22");const s=Math.min((VW-20)/WD.W,(VH-40)/WD.H),w=WD.W*s,h=WD.H*s,ox=(VW-w)/2,oy=26;MAP.ovS=s;MAP.ovX=ox;MAP.ovY=oy;
 rect(ox-4,oy-4,w+8,h+8,"#8a5a3a");rect(ox-2,oy-2,w+4,h+4,PAL.ink);g.imageSmoothingEnabled=true;g.drawImage(SP[ISLES[MAP.isle].img],ox,oy,w,h);g.imageSmoothingEnabled=false;
 txt((MAP.isle==="isle2"?"冰火群岛":"奶黄岛")+" · 全图",VW/2,6,{c:PAL.gold,align:"center",size:12});txt("点地点：奶蛙自己走过去 · 再点一下空白处关掉",VW/2,VH-12,{c:PAL.mist,align:"center"});
 for(const[nm,x,y]of WD.regions){if(!["仙鹤湖","风车田","灯塔岬","北沙洲","冰湖","温泉","火山口","冰屋村"].includes(nm))continue;txt(nm,ox+x*s,oy+y*s-6,{c:"rgba(243,234,214,.6)",align:"center",size:12})}
 for(const n of WD.nodes){const x=ox+n.x*s,y=oy+n.y*s,open=nodeOpen(n),done=SAVE.cleared[n.stage];circ(x,y,4,PAL.ink);circ(x,y,3,n.type!=="level"?PAL.teal:done?PAL.red:open?PAL.ivory:"#6b6a78");txt(n.n,x,n.k==="shop"||n.k==="rg1"?y-16:y+4,{c:PAL.ivory,align:"center"})}
 const px=ox+MAP.x*s,py=oy+MAP.y*s;if(Math.sin(G.t*8)>-.3){circ(px,py,4,PAL.ink);circ(px,py,3,PAL.gold)}
 const found=WD.coins.filter((_,i)=>SAVE.found[CK(i)]).length;txt(`地图上的奶蛙币 ${found}/${WD.coins.length}`,ox+4,oy+h-14,{c:PAL.gold})}

function toChart(){SAVE.posI=SAVE.posI||{};SAVE.posI[MAP.isle]=[Math.round(MAP.x),Math.round(MAP.y)];saveMeta();CHART.at=MAP.isle;SFX.bell();chartEnter();toast2("回到航海图")}
