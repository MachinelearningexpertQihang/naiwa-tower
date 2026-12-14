/* ===================== 地形：湖 / 树林 / 石头堆 / 掩体 =====================
   genTerrain(天色, 种子) 生成：WATER 水面（一串圆拼成的湖）、OBS 实体障碍（树、石头、木箱、草垛、木桩）。
   人和怪都不能穿过；怪的子弹打到障碍上会被挡住（湖不挡子弹）。
   障碍的像素图开局现画，按 y 排序和角色一起画；人走到树冠后面时，树冠变半透明。 */
let WATER=[],OBS=[];
const OGRID=new Map(),OG=64;
const TSTYLE=[
 {leaf:["#2E6B3A","#3F8A45","#62AE58","#9AD67A"],trunk:"#6B4A2E",rock:["#6E6A78","#8E8A98","#B4B0BC"],water:["#2E6EA8","#3E88C0","#5AA6D8","#BEE6FF"],shore:"#C9B27A",lava:0},
 {leaf:["#8A3A1E","#B8562A","#E0843A","#F2B65A"],trunk:"#5E3E26",rock:["#7A6A5E","#988676","#BCA894"],water:["#2E5E8A","#3E76A2","#5A92BC","#CFE6F2"],shore:"#C9A26A",lava:0},
 {leaf:["#1E3E46","#2A5660","#3E7A7E","#6AB0A4"],trunk:"#3E3040",rock:["#4E5266","#666C84","#8A90A8"],water:["#1A3A6A","#24507E","#36689A","#9FE8FF"],shore:"#5E6A6A",lava:0},
 {leaf:null,trunk:"#3A2A30",rock:["#3E2E3A","#56404E","#7A5E6A"],water:["#8A1E0E","#C8401A","#F2782A","#FFD23E"],shore:"#2A1A20",lava:1},
];

/* ---------- 障碍物的像素图 ---------- */
function pxCanvas(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");const set=(x,y,col)=>{g.fillStyle=col;g.fillRect(x|0,y|0,1,1)};draw(g,set);
 // 自动描边
 const d=g.getImageData(0,0,w,h).data,a=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>0;g.fillStyle="#1D1A22";
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!a(x,y)&&(a(x-1,y)||a(x+1,y)||a(x,y-1)||a(x,y+1)))g.fillRect(x,y,1,1);return c}
function blob(set,cx0,cy0,r,cols,R){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=(x*x+y*y)/(r*r);if(d>1)continue;
 const lit=(-x-y)/(r*1.6)+(R()-.5)*.35;set(cx0+x,cy0+y,lit>.45?cols[3]:lit>.05?cols[2]:lit>-.4?cols[1]:cols[0])}}
function makeTree(S,R,big){const w=big?40:32,h=big?52:42;return pxCanvas(w,h,(g,set)=>{
 const tx=w/2|0;g.fillStyle=S.trunk;g.fillRect(tx-2,h-14,5,13);g.fillStyle="rgba(0,0,0,.25)";g.fillRect(tx+1,h-14,2,13);
 if(!S.leaf){// 枯树：几根树枝
  g.fillStyle=S.trunk;g.fillRect(tx-1,h-30,3,18);for(const[dx,dy,l]of[[-1,-26,8],[1,-22,9],[-1,-18,6],[1,-30,6]]){for(let i=0;i<l;i++)set(tx+dx*i,h+dy-i*.6,S.trunk)}return}
 const r=big?11:9,base=h-14-r+2;[[tx-r*.55,base,r*.8],[tx+r*.55,base,r*.8],[tx,base-r*.7,r],[tx,base+1,r*.9]].forEach(([x,y,rr])=>blob(set,x|0,y|0,rr|0,S.leaf,R));
 for(let i=0;i<5;i++)set(tx-r+R()*r*2,base-r+R()*r*1.5,S.leaf[3])})}
function makeRock(S,R,r){const w=r*2+4,h=Math.round(r*1.6)+4;return pxCanvas(w,h,(g,set)=>{const cx0=w/2,cy0=h-r*.8-2;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(x-cx0)/r,dy=(y-cy0)/(r*.8);const d=dx*dx+dy*dy+(R()-.5)*.08;if(d>1)continue;const lit=-dx*.6-dy*.8;set(x,y,lit>.5?S.rock[2]:lit>-.2?S.rock[1]:S.rock[0])}
 for(let i=0;i<r/3;i++){const x=cx0+(R()-.5)*r,y=cy0+(R()-.5)*r*.6;set(x,y,S.rock[0]);set(x+1,y+1,S.rock[0])}})}
function makeCrate(){return pxCanvas(18,20,(g,set)=>{g.fillStyle="#B07A44";g.fillRect(1,3,16,16);g.fillStyle="#D49A5A";g.fillRect(1,3,16,4);g.fillStyle="#8A5A30";g.fillRect(1,10,16,1);g.fillRect(1,15,16,1);g.fillRect(3,7,1,12);g.fillRect(14,7,1,12);g.fillStyle="#E8B878";g.fillRect(2,4,14,1)})}
function makeHay(){return pxCanvas(22,18,(g,set)=>{g.fillStyle="#D9B44A";g.fillRect(1,4,20,13);g.fillStyle="#F2D27A";g.fillRect(1,4,20,4);g.fillStyle="#A8842A";g.fillRect(1,14,20,3);g.fillStyle="#8A5A30";g.fillRect(6,4,2,13);g.fillRect(14,4,2,13);for(let i=0;i<10;i++)set(2+i*2,9+(i%3),"#F2D27A")})}
function makeStump(){return pxCanvas(16,14,(g,set)=>{g.fillStyle="#7A5434";g.fillRect(2,5,12,8);g.fillStyle="#C99A64";g.fillRect(2,3,12,4);g.fillStyle="#9A7044";g.fillRect(5,4,6,2);set(7,4,"#7A5434")})}
function makeMush(){return pxCanvas(12,12,(g,set)=>{g.fillStyle="#E8F2FF";g.fillRect(4,6,4,5);g.fillStyle="#6FD3FF";g.fillRect(1,2,10,5);g.fillRect(3,1,6,1);set(3,3,"#E8FFFF");set(7,2,"#E8FFFF")})}

/* ---------- 生成 ---------- */
function genTerrain(bi,seed){let s=seed*7+3;const R=()=>(s=(s*16807)%2147483647)/2147483647;const S=TSTYLE[bi];
 WATER=[];OBS=[];OGRID.clear();const TS0=TSTYLE[bi];const SX=WW/2,SY=WH/2;
 const free=(x,y,r)=>hyp(x-SX,y-SY)>130+r&&x>r+20&&x<WW-r-20&&y>r+70&&y<WH-r-20&&!WATER.some(w=>hyp(x-w.x,y-w.y)<w.r+r+14)&&!OBS.some(o=>hyp(x-o.x,y-o.y)<o.r+r+6);
 // 湖：几个圆拼起来
 for(let k=0;k<(bi===3?4:3);k++){let x,y,t=0;do{x=R()*WW;y=R()*WH;t++}while(!free(x,y,90)&&t<60);if(t>=60)continue;
  const n=3+(R()*3|0);for(let i=0;i<n;i++){const r=(bi===3?22:30)+R()*(bi===3?22:34);WATER.push({x:x+(R()-.5)*90,y:y+(R()-.5)*70,r})}}
 const add=(o)=>{OBS.push(o);const k=((o.x/OG)|0)*1000+((o.y/OG)|0);let a=OGRID.get(k);if(!a)OGRID.set(k,a=[]);a.push(o)};
 // 树林
 for(let k=0;k<7;k++){let x,y,t=0;do{x=R()*WW;y=R()*WH;t++}while(!free(x,y,60)&&t<60);if(t>=60)continue;
  const n=14+(R()*12|0);for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R())*115,tx=x+Math.cos(a)*d,ty=y+Math.sin(a)*d*.8;if(!free(tx,ty,10))continue;const big=R()<.4;add({x:tx,y:ty,r:big?8:7,kind:"tree",img:makeTree(S,R,big),block:1})}}
 // 石头堆
 for(let k=0;k<7;k++){let x,y,t=0;do{x=R()*WW;y=R()*WH;t++}while(!free(x,y,40)&&t<60);if(t>=60)continue;
  const n=4+(R()*6|0);for(let i=0;i<n;i++){const r=6+(R()*12|0),tx=x+(R()-.5)*90,ty=y+(R()-.5)*60;if(!free(tx,ty,r))continue;add({x:tx,y:ty,r:r*.95,kind:"rock",img:makeRock(S,R,r),block:1})}}
 // 掩体：木箱 / 草垛 / 木桩，散在各处
 for(let k=0;k<30;k++){let x,y,t=0;do{x=R()*WW;y=R()*WH;t++}while(!free(x,y,14)&&t<40);if(t>=40)continue;
  const ty=bi===3?"stump":pick2(R,["crate","crate","hay","stump"]);const img=ty==="crate"?makeCrate():ty==="hay"?makeHay():makeStump();
  add({x,y,r:ty==="hay"?10:8,kind:ty,img,block:1});if(ty==="crate"&&R()<.5&&free(x+19,y,9))add({x:x+19,y,r:8,kind:"crate",img:makeCrate(),block:1})}
 // 夜晚：发光蘑菇（不挡路）
 if(bi===2)for(let k=0;k<30;k++){const x=R()*WW,y=R()*WH;if(free(x,y,6))OBS.push({x,y,r:0,kind:"mush",img:makeMush(),block:0,glow:1})}
 return {water:S.water,shore:S.shore,lava:S.lava}}
function pick2(R,a){return a[(R()*a.length)|0]}
/* 水面 / 岩浆：在地面像素里画 */
function waterAt(x,y){let best=99;for(const w of WATER){const d=hyp(x-w.x,y-w.y)/w.r;if(d<best)best=d}return best}
/* 把一个圆形的东西推出障碍和水面 */
function pushOut(o,r){const x0=((o.x-r-20)/OG)|0,x1=((o.x+r+20)/OG)|0,y0=((o.y-r-20)/OG)|0,y1=((o.y+r+20)/OG)|0;
 for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){const a=OGRID.get(gx*1000+gy);if(!a)continue;for(const b of a){const dx=o.x-b.x,dy=o.y-b.y,d=hyp(dx,dy),m=b.r+r;if(d<m&&d>0){o.x=b.x+dx/d*m;o.y=b.y+dy/d*m}}}
 for(const w of WATER){const dx=o.x-w.x,dy=o.y-w.y,d=hyp(dx,dy),m=w.r+r-6;if(d<m&&d>0){o.x=w.x+dx/d*m;o.y=w.y+dy/d*m}}}
function blocked(x,y){const cx0=(x/OG)|0,cy0=(y/OG)|0;for(let gx=cx0-1;gx<=cx0+1;gx++)for(let gy=cy0-1;gy<=cy0+1;gy++){const a=OGRID.get(gx*1000+gy);if(a)for(const b of a)if(hyp(x-b.x,(y-b.y)*1.3)<b.r+2)return b}return null}
function solidAt(x,y,r){if(blocked(x,y))return true;for(const w of WATER)if(hyp(x-w.x,y-w.y)<w.r+r)return true;return false}
