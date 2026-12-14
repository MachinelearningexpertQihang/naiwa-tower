/* ===================== 地形 =====================
   大地图分成 3×5 块区域，每块随机一种：树林 / 湖 / 石头堆 / 废墟 / 农场 / 花田 / 特殊地面，正中间那块空着给奶蛙出生。
   每张图还有一个地标：苹果大树（掉苹果回血）、风车、星光石碑（站在旁边攻速 +25%）、魔王城门。
   - WATER 湖：中间深水过不去，外圈浅水走得慢；魔王领地的湖是岩浆，外圈烫脚掉血
   - ZONES 地面：泥地（慢）、冰面（滑）、废墟石板、农田（只是好看）
   - OBS 障碍：树、石头、柱子、栅栏挡路；木箱能打碎掉东西；炸药桶打爆炸怪；草丛不挡路，躲进去远程怪就看不到你
   怪的子弹打到挡路的东西会被挡住（湖不挡）。 */
let WATER=[],OBS=[],ZONES=[],LANDMARK=null;
const OGRID=new Map(),OG=64;
const TSTYLE=[
 {leaf:["#2E6B3A","#3F8A45","#62AE58","#9AD67A"],trunk:"#6B4A2E",rock:["#6E6A78","#8E8A98","#B4B0BC"],water:["#2E6EA8","#3E88C0","#5AA6D8","#BEE6FF"],shore:"#C9B27A",lava:0,bush:["#2E6B3A","#3F8A45","#5A9E50"],special:"mud",mud:[98,72,46],flower:["#F6F2EA","#F2C14E","#FF8FB1","#9FE8FF"]},
 {leaf:["#8A3A1E","#B8562A","#E0843A","#F2B65A"],trunk:"#5E3E26",rock:["#7A6A5E","#988676","#BCA894"],water:["#2E5E8A","#3E76A2","#5A92BC","#CFE6F2"],shore:"#C9A26A",lava:0,bush:["#6E4A1E","#9A6A2A","#C99A3E"],special:"mud",mud:[98,72,46],flower:["#F6F2EA","#F2C14E","#FF8FB1","#9FE8FF"]},
 {leaf:["#1E3E46","#2A5660","#3E7A7E","#6AB0A4"],trunk:"#3E3040",rock:["#4E5266","#666C84","#8A90A8"],water:["#1A3A6A","#24507E","#36689A","#9FE8FF"],shore:"#5E6A6A",lava:0,bush:["#1E3E46","#2A5660","#3E7A7E"],special:"ice",mud:[98,72,46],flower:["#9FE8FF","#F6F2EA"]},
 {leaf:null,trunk:"#3A2A30",rock:["#3E2E3A","#56404E","#7A5E6A"],water:["#8A1E0E","#C8401A","#F2782A","#FFD23E"],shore:"#2A1A20",lava:1,bush:["#3A2A30","#4E3440","#6A4454"],special:"hot",mud:[98,72,46],flower:["#B57BFF","#FF6A6A"]},
];
const DEEP=.68;   // 湖：半径 68% 以内是深水（过不去），外面一圈浅水

/* ---------- 像素图 ---------- */
function pxCanvas(w,h,draw,noOutline){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");const set=(x,y,col)=>{g.fillStyle=col;g.fillRect(x|0,y|0,1,1)};draw(g,set);
 if(noOutline)return c;const d=g.getImageData(0,0,w,h).data,a=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>0;g.fillStyle="#1D1A22";
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!a(x,y)&&(a(x-1,y)||a(x+1,y)||a(x,y-1)||a(x,y+1)))g.fillRect(x,y,1,1);return c}
function blob(set,cx0,cy0,r,cols,R){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=(x*x+y*y)/(r*r);if(d>1)continue;
 const lit=(-x-y)/(r*1.6)+(R()-.5)*.35;set(cx0+x,cy0+y,lit>.45?cols[3]:lit>.05?cols[2]:lit>-.4?cols[1]:cols[0])}}
function makeTree(S,R,sz){const k=sz||1,w=Math.round(32*k),h=Math.round(42*k);return pxCanvas(w,h,(g,set)=>{
 const tx=w/2|0,th=Math.round(13*k);g.fillStyle=S.trunk;g.fillRect(tx-2*k,h-th-1,5*k,th);g.fillStyle="rgba(0,0,0,.25)";g.fillRect(tx+k,h-th-1,2*k,th);
 if(!S.leaf){g.fillStyle=S.trunk;g.fillRect(tx-1,h-30*k,3,18*k);for(const[dx,dy,l]of[[-1,-26,8],[1,-22,9],[-1,-18,6],[1,-30,6]]){for(let i=0;i<l*k;i++)set(tx+dx*i,h+dy*k-i*.6,S.trunk)}return}
 const r=Math.round(9*k),base=h-th-r+2;[[tx-r*.55,base,r*.8],[tx+r*.55,base,r*.8],[tx,base-r*.7,r],[tx,base+1,r*.9]].forEach(([x,y,rr])=>blob(set,x|0,y|0,rr|0,S.leaf,R));
 for(let i=0;i<5*k;i++)set(tx-r+R()*r*2,base-r+R()*r*1.5,S.leaf[3])})}
function makeRock(S,R,r){const w=r*2+4,h=Math.round(r*1.6)+4;return pxCanvas(w,h,(g,set)=>{const cx0=w/2,cy0=h-r*.8-2;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(x-cx0)/r,dy=(y-cy0)/(r*.8);const d=dx*dx+dy*dy+(R()-.5)*.08;if(d>1)continue;const lit=-dx*.6-dy*.8;set(x,y,lit>.5?S.rock[2]:lit>-.2?S.rock[1]:S.rock[0])}
 for(let i=0;i<r/3;i++){const x=cx0+(R()-.5)*r,y=cy0+(R()-.5)*r*.6;set(x,y,S.rock[0]);set(x+1,y+1,S.rock[0])}})}
function makeCrystal(S,R,r){const h=Math.round(r*2.2)+6,w=r*2+6;return pxCanvas(w,h,(g,set)=>{const n=2+(R()*3|0);for(let i=0;i<n;i++){const cx0=w/2+(i-(n-1)/2)*r*.7+(R()-.5)*3,hh=h*(.5+R()*.45),ww=2+(R()*r*.5|0)+2;
  for(let y=0;y<hh;y++){const half=Math.max(1,Math.round(ww*(y<hh*.25?y/(hh*.25):1)));for(let x=-half;x<=half;x++)set(cx0+x,h-1-hh+y,x<0?S.rock[1]:x===0?S.rock[2]:S.rock[0])}}})}
function makePillar(S,R,broken){const h=broken?16+(R()*8|0):30;return pxCanvas(14,h+4,(g,set)=>{g.fillStyle=S.rock[1];g.fillRect(2,4,10,h-2);g.fillStyle=S.rock[2];g.fillRect(2,4,3,h-2);g.fillStyle=S.rock[0];g.fillRect(10,4,2,h-2);
 g.fillStyle=S.rock[2];g.fillRect(1,h,12,3);if(!broken){g.fillRect(1,2,12,3)}else{for(let x=2;x<12;x++)set(x,4-(R()*3|0),S.rock[1])}for(let i=0;i<3;i++)set(4+R()*6,8+R()*(h-10),S.rock[0])})}
function makeCrate(){return pxCanvas(18,20,(g)=>{g.fillStyle="#B07A44";g.fillRect(1,3,16,16);g.fillStyle="#D49A5A";g.fillRect(1,3,16,4);g.fillStyle="#8A5A30";g.fillRect(1,10,16,1);g.fillRect(1,15,16,1);g.fillRect(3,7,1,12);g.fillRect(14,7,1,12);g.fillStyle="#E8B878";g.fillRect(2,4,14,1)})}
function makeBarrel(){return pxCanvas(16,20,(g,set)=>{g.fillStyle="#C8402A";g.fillRect(2,3,12,16);g.fillStyle="#E8634A";g.fillRect(2,3,4,16);g.fillStyle="#5C2A1E";g.fillRect(2,7,12,2);g.fillRect(2,14,12,2);g.fillStyle="#9A2A1E";g.fillRect(2,2,12,2);g.fillStyle="#F2C14E";g.fillRect(7,9,2,4);set(7,14,"#F2C14E");set(8,14,"#F2C14E")})}
function makeHay(){return pxCanvas(22,18,(g,set)=>{g.fillStyle="#D9B44A";g.fillRect(1,4,20,13);g.fillStyle="#F2D27A";g.fillRect(1,4,20,4);g.fillStyle="#A8842A";g.fillRect(1,14,20,3);g.fillStyle="#8A5A30";g.fillRect(6,4,2,13);g.fillRect(14,4,2,13);for(let i=0;i<10;i++)set(2+i*2,9+(i%3),"#F2D27A")})}
function makeStump(){return pxCanvas(16,14,(g,set)=>{g.fillStyle="#7A5434";g.fillRect(2,5,12,8);g.fillStyle="#C99A64";g.fillRect(2,3,12,4);g.fillStyle="#9A7044";g.fillRect(5,4,6,2);set(7,4,"#7A5434")})}
function makeMush(){return pxCanvas(12,12,(g,set)=>{g.fillStyle="#E8F2FF";g.fillRect(4,6,4,5);g.fillStyle="#6FD3FF";g.fillRect(1,2,10,5);g.fillRect(3,1,6,1);set(3,3,"#E8FFFF");set(7,2,"#E8FFFF")})}
function makeBush(S,R){return pxCanvas(30,20,(g,set)=>{[[8,12,7],[16,10,8],[23,12,6]].forEach(([x,y,r])=>blob(set,x,y,r,[S.bush[0],S.bush[1],S.bush[2],S.bush[2]],R));for(let i=0;i<6;i++)set(4+R()*22,4+R()*12,S.bush[2])})}
function makeFence(vert){return vert?pxCanvas(6,22,(g)=>{g.fillStyle="#9A6A3E";g.fillRect(1,0,4,22);g.fillStyle="#C99A64";g.fillRect(1,0,2,22)}):pxCanvas(22,14,(g)=>{g.fillStyle="#9A6A3E";g.fillRect(1,1,4,13);g.fillRect(17,1,4,13);g.fillRect(0,4,22,3);g.fillRect(0,9,22,3);g.fillStyle="#C99A64";g.fillRect(0,4,22,1);g.fillRect(0,9,22,1)})}
function makeWell(S){return pxCanvas(26,30,(g,set)=>{g.fillStyle=S.rock[1];g.fillRect(2,16,22,12);g.fillStyle=S.rock[2];g.fillRect(2,16,22,3);g.fillStyle="#1D1A22";g.fillRect(5,17,16,2);g.fillStyle="#7A5434";g.fillRect(3,4,3,13);g.fillRect(20,4,3,13);g.fillStyle="#B8402A";g.fillRect(1,1,24,5);g.fillStyle="#E8634A";g.fillRect(1,1,24,2)})}
function makeScare(){return pxCanvas(20,30,(g,set)=>{g.fillStyle="#8A5A30";g.fillRect(9,8,2,22);g.fillRect(2,12,16,2);g.fillStyle="#D9B44A";g.fillRect(6,1,8,8);g.fillStyle="#3E3040";g.fillRect(5,0,10,3);set(8,5,"#1D1A22");set(11,5,"#1D1A22");g.fillStyle="#4FA0E8";g.fillRect(6,13,8,7)})}
/* 地标 */
function makeLandmark(bi,S,R){
 if(bi===0)return{img:makeTree(S,R,2.1),r:15,name:"苹果大树"};
 if(bi===1)return{img:pxCanvas(40,56,(g,set)=>{g.fillStyle="#C9B28A";g.fillRect(8,20,24,34);g.fillStyle="#E8D6B0";g.fillRect(8,20,8,34);g.fillStyle="#8A3A1E";g.fillRect(4,14,32,8);g.fillRect(8,8,24,6);g.fillRect(13,3,14,5);g.fillStyle="#5E3E26";g.fillRect(16,40,8,14);g.fillStyle="#3E88C0";g.fillRect(14,26,6,6)}),r:16,name:"风车",mill:1};
 if(bi===2)return{img:pxCanvas(22,54,(g,set)=>{g.fillStyle=S.rock[0];g.fillRect(4,8,14,44);g.fillStyle=S.rock[1];g.fillRect(4,8,6,44);g.fillStyle=S.rock[2];g.fillRect(6,2,10,8);g.fillRect(2,48,18,6);for(let y=14;y<44;y+=6){g.fillStyle="#6FD3FF";g.fillRect(8,y,6,2)}}),r:11,name:"星光石碑",aura:80};
 return{img:pxCanvas(70,60,(g,set)=>{g.fillStyle=S.rock[0];g.fillRect(2,10,16,50);g.fillRect(52,10,16,50);g.fillStyle=S.rock[1];g.fillRect(2,10,6,50);g.fillRect(52,10,6,50);g.fillStyle=S.rock[2];g.fillRect(0,4,70,10);g.fillStyle="#1D1A22";g.fillRect(18,16,34,44);g.fillStyle="#B0303A";for(let i=0;i<5;i++)g.fillRect(22+i*6,20,2,40);g.fillStyle="#FF5A3A";g.fillRect(30,6,10,6)}),r:0,name:"魔王城门",gate:1}}

/* ---------- 生成 ---------- */
function genTerrain(bi,seed){let s=seed*7+3;const R=()=>(s=(s*16807)%2147483647)/2147483647;const S=TSTYLE[bi];
 WATER=[];OBS=[];ZONES=[];OGRID.clear();LANDMARK=null;
 const add=o=>{OBS.push(o);if(!o.block&&!o.hp)return;const k=((o.x/OG)|0)*1000+((o.y/OG)|0);let a=OGRID.get(k);if(!a)OGRID.set(k,a=[]);a.push(o)};
 const SX=WW/2,SY=WH/2;
 const free=(x,y,r)=>hyp(x-SX,y-SY)>110+r&&x>r+20&&x<WW-r-20&&y>r+70&&y<WH-r-20&&!WATER.some(w=>hyp(x-w.x,y-w.y)<w.r+r+10)&&!OBS.some(o=>(o.block||o.hp)&&hyp(x-o.x,y-o.y)<o.r+r+4);
 // 区域
 const CW=WW/3,CH=WH/5,cells=[];for(let cy=0;cy<5;cy++)for(let cx_=0;cx_<3;cx_++)if(!(cx_===1&&cy===2))cells.push([cx_,cy]);
 for(let i=cells.length-1;i>0;i--){const j=(R()*(i+1))|0;[cells[i],cells[j]]=[cells[j],cells[i]]}
 const kinds=["landmark","lake","lake","forest","forest","forest","rocks","ruins","farm","meadow","special","special","rocks","forest"];
 cells.forEach(([gx,gy],i)=>{const kind=kinds[i%kinds.length],x0=gx*CW,y0=gy*CH,cxm=x0+CW/2+(R()-.5)*CW*.3,cym=y0+CH/2+(R()-.5)*CH*.3;
  if(kind==="landmark"){const L=makeLandmark(bi,S,R);LANDMARK={x:cxm,y:cym,...L,t:0};add({x:cxm,y:cym,r:L.r||14,kind:"landmark",img:L.img,block:L.r>0});
   if(L.gate){[-27,27].forEach(dx=>add({x:cxm+dx,y:cym-2,r:9,kind:"inv",block:1}))}
   for(let k=0;k<5;k++){const a=R()*TAU,d=50+R()*40,x=cxm+Math.cos(a)*d,y=cym+Math.sin(a)*d*.7;if(free(x,y,12))add({x,y,r:0,kind:"bush",img:makeBush(S,R),bush:1})}}
  else if(kind==="lake"){const n=3+(R()*3|0);for(let k=0;k<n;k++){const r=(S.lava?26:32)+R()*(S.lava?20:30);WATER.push({x:cxm+(R()-.5)*CW*.45,y:cym+(R()-.5)*CH*.4,r})}}
  else if(kind==="forest"){const n=14+(R()*12|0);for(let k=0;k<n;k++){const a=R()*TAU,d=Math.sqrt(R())*Math.min(CW,CH)*.48,x=cxm+Math.cos(a)*d,y=cym+Math.sin(a)*d*.85;if(!free(x,y,10))continue;const big=R()<.4;add({x,y,r:big?8:7,kind:"tree",img:makeTree(S,R,big?1.25:1),block:1})}
   for(let k=0;k<6;k++){const x=cxm+(R()-.5)*CW*.8,y=cym+(R()-.5)*CH*.8;if(free(x,y,12))add({x,y,r:0,kind:"bush",img:makeBush(S,R),bush:1})}}
  else if(kind==="rocks"){const n=6+(R()*6|0);for(let k=0;k<n;k++){const r=6+(R()*14|0),x=cxm+(R()-.5)*CW*.7,y=cym+(R()-.5)*CH*.6;if(free(x,y,r))add({x,y,r:r*.95,kind:"rock",img:S.crystal?makeCrystal(S,R,r):makeRock(S,R,r),block:1,glow:S.crystal?1:0})}}
  else if(kind==="ruins"){ZONES.push({kind:"tile",x:cxm,y:cym,w:150,h:120});const pts=[];for(let k=0;k<8;k++){const a=k/8*TAU,x=cxm+Math.cos(a)*62,y=cym+Math.sin(a)*48;pts.push([x,y])}
   pts.forEach(([x,y],k)=>{if(R()<.85&&free(x,y,7))add({x,y,r:6,kind:"pillar",img:makePillar(S,R,R()<.5),block:1})});if(free(cxm,cym,12))add({x:cxm,y:cym,r:11,kind:"well",img:makeWell(S),block:1})}
  else if(kind==="farm"){const fw=150,fh=110,fx=cxm-fw/2,fy=cym-fh/2;ZONES.push({kind:"farm",x:cxm,y:cym,w:fw-14,h:fh-14});
   for(let x=fx;x<=fx+fw;x+=22){if(Math.abs(x+11-cxm)<24)continue;add({x:x+11,y:fy,r:6,kind:"fence",img:makeFence(0),block:1});add({x:x+11,y:fy+fh,r:6,kind:"fence",img:makeFence(0),block:1})}
   for(let y=fy+16;y<fy+fh;y+=22){add({x:fx,y,r:5,kind:"fence",img:makeFence(1),block:1});add({x:fx+fw,y,r:5,kind:"fence",img:makeFence(1),block:1})}
   add({x:cxm+40,y:cym-10,r:6,kind:"scare",img:makeScare(),block:1});[[-40,20],[-10,25]].forEach(([dx,dy])=>add({x:cxm+dx,y:cym+dy,r:10,kind:"hay",img:makeHay(),block:1}))}
  else if(kind==="meadow"){ZONES.push({kind:"flowers",x:cxm,y:cym,w:CW*.8,h:CH*.7});for(let k=0;k<8;k++){const x=cxm+(R()-.5)*CW*.8,y=cym+(R()-.5)*CH*.7;if(free(x,y,12))add({x,y,r:0,kind:"bush",img:makeBush(S,R),bush:1})}}
  else if(kind==="special"){const n=2+(R()*2|0);for(let k=0;k<n;k++)ZONES.push({kind:S.special==="hot"?"hot":S.special,x:cxm+(R()-.5)*CW*.5,y:cym+(R()-.5)*CH*.5,r:40+R()*30,circ:1})}
 });
 // 到处散一些：木箱（能打碎）、炸药桶（能打爆）、树桩、石头、草丛
 for(let k=0;k<22;k++){const x=40+R()*(WW-80),y=80+R()*(WH-120);if(!free(x,y,12))continue;const t=R();
  if(t<.4)add({x,y,r:8,kind:"crate",img:makeCrate(),hp:12,block:1});else if(t<.62)add({x,y,r:7,kind:"barrel",img:makeBarrel(),hp:8,block:1,boom:1});
  else if(t<.8)add({x,y,r:0,kind:"bush",img:makeBush(S,R),bush:1});else add({x,y,r:7,kind:"stump",img:makeStump(),block:1})}
 for(let k=0;k<40;k++){const x=R()*WW,y=R()*WH;if(free(x,y,6)&&R()<.5){const r=4+(R()*5|0);add({x,y,r,kind:"rock",img:makeRock(S,R,r),block:1})}}
 if(bi===2)for(let k=0;k<30;k++){const x=R()*WW,y=R()*WH;if(free(x,y,6))add({x,y,r:0,kind:"mush",img:makeMush(),glow:1})}
 return {water:S.water,shore:S.shore,lava:S.lava}}

/* 地面上的特殊区域（画进地面像素里） */
function zoneAt(x,y){for(const z of ZONES){if(z.circ){const d=hyp(x-z.x,(y-z.y)*1.3)/z.r;if(d<1)return[z,d]}else if(Math.abs(x-z.x)<z.w/2&&Math.abs(y-z.y)<z.h/2)return[z,0]}return null}
function zonePixel(x,y,j,base){const zz=zoneAt(x,y);if(!zz)return base;const[z,d]=zz;
 if(z.kind==="mud"){const M=TSTYLE[G&&G.biome>=0?G.biome:0].mud||[92,52,34];return d>.85?M.map(v=>v*.8|0):((x+y)%7===0?M.map(v=>v*.85|0):M)}
 if(z.kind==="ice")return d>.88?[150,200,220]:(((x*3+y)%23===0)?[255,255,255]:j<.5?[196,232,246]:[178,220,240]);
 if(z.kind==="hot")return d>.8?[90,30,30]:(j<.08?[255,140,40]:((x+y*2)%9===0?[200,60,30]:[110,36,36]));
 if(z.kind==="tile"){const tx=Math.floor((x-z.x+500)/12),ty=Math.floor((y-z.y+500)/12),edge=(x-z.x+500)%12<1||(y-z.y+500)%12<1;if((tx*7+ty*13)%9===0)return base;return edge?[96,92,104]:((tx+ty)%2?[150,146,158]:[136,132,146])}
 if(z.kind==="farm"){const row=Math.floor((y-z.y+500)/10);return(y-z.y+500)%10<4?[120,84,52]:(row%2&&(x%6===0)?[110,190,90]:[96,68,42])}
 if(z.kind==="flowers")return base;
 return base}
function zoneDecor(g,R,bi){for(const z of ZONES){if(z.kind!=="flowers")continue;const cols=TSTYLE[bi].flower;
 for(let i=0;i<z.w*z.h/60;i++){const x=z.x+(R()-.5)*z.w|0,y=z.y+(R()-.5)*z.h|0;if(waterAt(x,y)<1.2)continue;const c=cols[(R()*cols.length)|0];g.fillStyle="#2E5233";g.fillRect(x,y+1,1,2);g.fillStyle=c;g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3);g.fillStyle="#FFF6C8";g.fillRect(x,y,1,1)}}}
/* 地形对移动的影响 */
function terrainSlow(x,y){let m=1;const wd=waterAt(x,y);if(wd<1)m*=.6;const z=zoneAt(x,y);if(z&&z[0].kind==="mud")m*=.65;return m}
function onIce(x,y){const z=zoneAt(x,y);return z&&z[0].kind==="ice"}
function onHot(x,y){const z=zoneAt(x,y);if(z&&z[0].kind==="hot")return true;if(G&&G.biome===3){const wd=waterAt(x,y);return wd<1.08}return false}
function inBush(x,y){for(const o of OBS)if(o.bush&&Math.abs(x-o.x)<13&&y<o.y+3&&y>o.y-12)return true;return false}

function waterAt(x,y){let best=99;for(const w of WATER){const d=hyp(x-w.x,y-w.y)/w.r;if(d<best)best=d}return best}
/* 把一个圆形的东西推出障碍和深水 */
function pushOut(o,r){const x0=((o.x-r-20)/OG)|0,x1=((o.x+r+20)/OG)|0,y0=((o.y-r-20)/OG)|0,y1=((o.y+r+20)/OG)|0;
 for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){const a=OGRID.get(gx*1000+gy);if(!a)continue;for(const b of a){if(b.dead)continue;const dx=o.x-b.x,dy=o.y-b.y,d=hyp(dx,dy),m=b.r+r;if(d<m&&d>0){o.x=b.x+dx/d*m;o.y=b.y+dy/d*m}}}
 for(const w of WATER){const dx=o.x-w.x,dy=o.y-w.y,d=hyp(dx,dy),m=w.r*DEEP+r;if(d<m&&d>0){o.x=w.x+dx/d*m;o.y=w.y+dy/d*m}}}
function blocked(x,y){const cx0=(x/OG)|0,cy0=(y/OG)|0;for(let gx=cx0-1;gx<=cx0+1;gx++)for(let gy=cy0-1;gy<=cy0+1;gy++){const a=OGRID.get(gx*1000+gy);if(a)for(const b of a)if(!b.dead&&b.block&&hyp(x-b.x,(y-b.y)*1.3)<b.r+2)return b}return null}
function solidAt(x,y,r){if(blocked(x,y))return true;for(const w of WATER)if(hyp(x-w.x,y-w.y)<w.r*DEEP+r)return true;return false}
/* 能打碎的东西：木箱、炸药桶 */
function hitObs(x,y,r,dmg){const cx0=(x/OG)|0,cy0=(y/OG)|0;let hit=false;for(let gx=cx0-1;gx<=cx0+1;gx++)for(let gy=cy0-1;gy<=cy0+1;gy++){const a=OGRID.get(gx*1000+gy);if(!a)continue;
 for(const b of a){if(b.dead||!b.hp||hyp(x-b.x,y-b.y+5)>b.r+r)continue;hit=true;b.hp-=dmg;b.fl=.1;if(b.hp<=0)breakObs(b)}}return hit}
function breakObs(b){b.dead=1;const i=OBS.indexOf(b);if(i>=0)OBS.splice(i,1);poof(b.x,b.y-6,12,b.boom?"#E8634A":"#C99A64");
 if(b.boom){AU.sfx("boom");shake(4);const R=44;WV.fx.push({ring:1,x:b.x,y:b.y-4,r:R,t:.3,T:.3});WV.fx.push({blast:1,x:b.x,y:b.y-4,r:R,t:.14,T:.14});
  near(b.x,b.y,R+16,e=>{const d=hyp(e.x-b.x,e.y-b.y)||1;if(d<R+e.r)hitEnemy(e,18+G.wave*3,null,(e.x-b.x)/d,(e.y-b.y)/d,22)});setTimeout(()=>hitObs(b.x,b.y,R,99),120)}
 else{AU.sfx("crate");const n=2+ri(0,2);for(let k=0;k<n;k++)WV.drops.push({x:b.x+rnd(-6,6),y:b.y+rnd(-6,6),v:1,t:0,vy:-rnd(40,80),z:0,vx:rnd(-40,40)});if(Math.random()<.25)WV.drops.push({x:b.x,y:b.y,v:0,heal:4,t:0,vy:-60,z:0,vx:0})}}
