/* ===================== 地图 2.0 =====================
   地面：大块干净的色块（不再是噪点），上面散草丛、小花、石子、落叶的小图
   小路：一条南北大路 + 一条东西路，再分岔到村子和地标；路过河的地方是木桥
   河 / 湖：深水过不去，浅水走得慢；岸边有会动的浪花
   高台：两三块，下面露出岩壁，上面长树；人和怪都上不去，怪的子弹也打不穿
   村子：小木屋、篱笆菜园、营火、路牌、路灯；散在各处的倒树、木堆、推车、帐篷、木箱、炸药桶、草丛
   碰撞：高台和深水记在 4 像素一格的网格 SOLID 里；树、石头、房子这些是圆形障碍 OBS */
let WATER=[],OBS=[],ZONES=[],LANDMARK=null,ROADS=[],RIVER=null,SHORE=[],TUFTS=[],FIRES=[],FLIES=[];
const OGRID=new Map(),OG=64,GS=4,GW=Math.ceil(WW/GS),GH=Math.ceil(WH/GS);
let SOLID=new Uint8Array(GW*GH),WG=new Uint8Array(GW*GH);   // SOLID：1 深水 2 高台；WG：1 浅水 2 深水
const DEEP=.68;
const gIdx=(x,y)=>{const gx=(x/GS)|0,gy=(y/GS)|0;return gx<0||gy<0||gx>=GW||gy>=GH?-1:gy*GW+gx};
const solidPt=(x,y)=>{const i=gIdx(x,y);return i<0?1:SOLID[i]};
const TSTYLE=[
 {leaf:["#2E6B3A","#3F8A45","#62AE58","#9AD67A"],trunk:"#6B4A2E",rock:["#6E6A78","#8E8A98","#B4B0BC"],water:["#2E6EA8","#3E88C0","#5AA6D8","#BEE6FF"],shore:"#C9B27A",lava:0,bush:["#2E6B3A","#3F8A45","#5A9E50"],special:"mud",mud:[98,72,46],flower:["#F6F2EA","#F2C14E","#FF8FB1","#9FE8FF"]},
 {leaf:["#8A3A1E","#B8562A","#E0843A","#F2B65A"],trunk:"#5E3E26",rock:["#7A6A5E","#988676","#BCA894"],water:["#2E5E8A","#3E76A2","#5A92BC","#CFE6F2"],shore:"#C9A26A",lava:0,bush:["#6E4A1E","#9A6A2A","#C99A3E"],special:"mud",mud:[98,72,46],flower:["#F6F2EA","#F2C14E","#FF8FB1","#9FE8FF"]},
 {leaf:["#1E3E46","#2A5660","#3E7A7E","#6AB0A4"],trunk:"#3E3040",rock:["#4E5266","#666C84","#8A90A8"],water:["#1A3A6A","#24507E","#36689A","#9FE8FF"],shore:"#5E6A6A",lava:0,bush:["#1E3E46","#2A5660","#3E7A7E"],special:"ice",mud:[98,72,46],flower:["#9FE8FF","#F6F2EA"]},
 {leaf:null,trunk:"#3A2A30",rock:["#3E2E3A","#56404E","#7A5E6A"],water:["#8A1E0E","#C8401A","#F2782A","#FFD23E"],shore:"#2A1A20",lava:1,bush:["#3A2A30","#4E3440","#6A4454"],special:"hot",mud:[98,72,46],flower:["#B57BFF","#FF6A6A"]},
];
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


/* 新的小物件 */
function makeHouse(R,S){const roof=pick2(R,["#B8402A","#3E6AA8","#6A8A3A","#8A4A8A"]);return pxCanvas(46,48,(g,set)=>{
 g.fillStyle="#E8D6B0";g.fillRect(4,22,38,24);g.fillStyle="#C9B28A";g.fillRect(4,40,38,6);g.fillStyle="#F6EAD0";g.fillRect(4,22,38,2);
 g.fillStyle=roof;for(let y=0;y<20;y++){const w=Math.round(23*(y+1)/20);g.fillRect(23-w,2+y,w*2,1)}
 g.fillStyle="rgba(0,0,0,.18)";for(let y=4;y<22;y+=4){const w=Math.round(23*(y+1)/20);g.fillRect(23-w,2+y,w*2,1)}
 g.fillStyle="#6B4A2E";g.fillRect(18,30,10,16);g.fillStyle="#8A6A44";g.fillRect(19,31,8,15);set(25,38,"#F2C14E");
 g.fillStyle="#5A86B8";g.fillRect(7,28,8,7);g.fillRect(31,28,8,7);g.fillStyle="#A8DCFF";g.fillRect(8,29,3,2);g.fillRect(32,29,3,2);g.fillStyle="#6B4A2E";g.fillRect(10,28,1,7);g.fillRect(7,31,8,1);g.fillRect(34,28,1,7);g.fillRect(31,31,8,1);
 g.fillStyle="#8A7A6A";g.fillRect(32,0,6,8);g.fillStyle="#6A5A4A";g.fillRect(32,0,6,2)})}
function makeTent(){return pxCanvas(34,26,(g,set)=>{for(let y=0;y<22;y++){const w=Math.round(16*(y+1)/22);g.fillStyle=y<2?"#F2C14E":"#E8862E";g.fillRect(17-w,2+y,w*2,1);g.fillStyle="#C86A1E";g.fillRect(17-w,2+y,Math.max(1,w*.4|0),1)}g.fillStyle="#3E2A1E";for(let y=10;y<24;y++){const w=Math.round((y-10)*.35);g.fillRect(17-w,y,w*2+1,1)}})}
function makeSign(){return pxCanvas(20,24,(g)=>{g.fillStyle="#7A5434";g.fillRect(9,8,3,16);g.fillStyle="#C99A64";g.fillRect(1,3,18,8);g.fillStyle="#A07848";g.fillRect(1,9,18,2);g.fillStyle="#6B4A2E";g.fillRect(4,6,10,1)})}
function makeLamp(){return pxCanvas(10,30,(g)=>{g.fillStyle="#3E3A46";g.fillRect(4,8,2,22);g.fillRect(2,27,6,3);g.fillStyle="#1D1A22";g.fillRect(1,2,8,7);g.fillStyle="#FFE59A";g.fillRect(2,3,6,5);g.fillStyle="#FFF6C8";g.fillRect(3,4,2,2)})}
function makeCart(){return pxCanvas(30,20,(g,set)=>{g.fillStyle="#9A6A3E";g.fillRect(2,4,24,9);g.fillStyle="#C99A64";g.fillRect(2,4,24,2);g.fillStyle="#7A5434";g.fillRect(24,8,6,2);g.fillStyle="#3E2A1E";g.beginPath();g.arc(8,15,4,0,7);g.arc(21,15,4,0,7);g.fill();g.fillStyle="#9A7A5A";g.fillRect(7,14,2,2);g.fillRect(20,14,2,2);g.fillStyle="#D9B44A";g.fillRect(4,1,8,4);g.fillRect(13,2,7,3)})}
function makeLog(){return pxCanvas(44,14,(g,set)=>{g.fillStyle="#7A5434";g.fillRect(3,3,36,9);g.fillStyle="#9A7044";g.fillRect(3,3,36,3);g.fillStyle="#5E3E26";for(let x=8;x<38;x+=7)g.fillRect(x,6,3,1);g.fillStyle="#C99A64";g.fillRect(38,3,5,9);g.fillStyle="#9A7044";g.fillRect(40,6,1,3);g.fillStyle="#5A9852";g.fillRect(12,2,4,2);g.fillRect(25,2,3,2)})}
function makePile(){return pxCanvas(28,20,(g)=>{const c=["#7A5434","#9A7044","#C99A64"];[[2,12],[10,12],[18,12],[6,5],[14,5]].forEach(([x,y])=>{g.fillStyle=c[0];g.fillRect(x,y,8,7);g.fillStyle=c[2];g.fillRect(x+1,y+1,6,5);g.fillStyle=c[1];g.fillRect(x+3,y+3,2,1)})})}
/* 地面小图：草丛、花、石子、落叶 */
function decoSprites(bi){const S=TSTYLE[bi],B=BIOMES[bi];const G3=B.g[3],G2=B.g[2];
 const tuft=(h,w)=>pxCanvas(w,h,(g,set)=>{for(let i=0;i<w;i+=2){const hh=h-((i*7)%3)-(i===0||i>=w-2?2:0);for(let y=0;y<hh;y++)set(i,h-1-y,y>hh-3?G3:G2)}},1);
 const flower=c=>pxCanvas(5,6,(g,set)=>{set(2,3,G2);set(2,4,G2);set(2,5,G2);set(1,1,c);set(3,1,c);set(2,0,c);set(2,2,c);set(2,1,"#FFF6C8")},1);
 const pebble=()=>pxCanvas(6,4,(g,set)=>{g.fillStyle="#6E6A78";g.fillRect(0,1,6,3);g.fillStyle="#9A96A4";g.fillRect(1,0,4,2);g.fillStyle="rgba(0,0,0,.25)";g.fillRect(0,3,6,1)},1);
 const leaf=c=>pxCanvas(4,3,(g,set)=>{set(1,0,c);set(0,1,c);set(1,1,c);set(2,1,c);set(3,2,c)},1);
 return{tufts:[tuft(6,7),tuft(5,5),tuft(7,9)],flowers:S.flower.map(flower),pebble:pebble(),leaves:[leaf(bi===1?"#E0843A":"#8A6A44"),leaf(bi===1?"#B8562A":"#6B4A2E")]}}

/* ---------- 生成 + 画地面 ---------- */
function mapBake(bi,seed){let s=seed*7+3;const R=()=>(s=(s*16807)%2147483647)/2147483647;const S=TSTYLE[bi],B=BIOMES[bi];
 WATER=[];OBS=[];ZONES=[];LANDMARK=null;ROADS=[];RIVER=null;SHORE=[];TUFTS=[];FIRES=[];FLIES=[];OGRID.clear();SOLID.fill(0);WG.fill(0);
 const CX=WW/2,CY=WH/2;
 const mk=()=>{const c=document.createElement("canvas");c.width=WW;c.height=WH;const g=c.getContext("2d");g.fillStyle="#fff";g.strokeStyle="#fff";g.lineCap="round";g.lineJoin="round";return[c,g]};
 const spline=(pts,g,w)=>{g.lineWidth=w;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;g.quadraticCurveTo(pts[i][0],pts[i][1],mx,my)}const l=pts[pts.length-1];g.lineTo(l[0],l[1]);g.stroke()};
 const polyPts=(pts)=>{const out=[];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]];const n=Math.ceil(hyp(b[0]-a[0],b[1]-a[1])/10);for(let k=0;k<n;k++)out.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return out};
 const nearPts=(L,x,y,d)=>L.some(p=>hyp(p[0]-x,p[1]-y)<d);
 // 1) 路
 const roadA=[];for(let y=-20,x=CX+(R()-.5)*120;y<=WH+20;y+=140){roadA.push([clamp(x,120,WW-120),y]);x+=(R()-.5)*140;if(Math.abs(y-CY)<160)x=CX+(x-CX)*.4}
 const roadB=[];for(let x=-20,y=CY+(R()-.5)*160;x<=WW+20;x+=130){roadB.push([x,clamp(y,CY-260,CY+260)]);y+=(R()-.5)*120}
 ROADS=[roadA,roadB];const RP=[...polyPts(roadA),...polyPts(roadB)];
 // 2) 河：横穿地图，躲开中间
 if(R()<.75&&!S.lava||S.lava&&R()<.5){const ry=R()<.5?240+R()*220:WH-460+R()*220;const pts=[];for(let x=-30,y=ry;x<=WW+30;x+=100){pts.push([x,y]);y+=(R()-.5)*90}RIVER={pts,w:36+R()*10};}
 const RVP=RIVER?polyPts(RIVER.pts):[];
 // 3) 湖、高台：避开路、河、中间
 const freeBig=(x,y,r)=>hyp(x-CX,y-CY)>170+r&&x>r+30&&x<WW-r-30&&y>r+80&&y<WH-r-40&&!nearPts(RP,x,y,r+34)&&!nearPts(RVP,x,y,r+50)&&!WATER.some(w=>hyp(x-w.x,y-w.y)<w.r+r+30)&&!ZONES.some(z=>z.kind==="mesa"&&hyp(x-z.x,y-z.y)<z.r+r+40);
 for(let k=0;k<(RIVER?1:2);k++){let x,y,t=0;do{x=R()*WW;y=R()*WH;t++}while(!freeBig(x,y,70)&&t<80);if(t>=80)continue;const n=3+(R()*2|0);for(let i=0;i<n;i++)WATER.push({x:x+(R()-.5)*80,y:y+(R()-.5)*60,r:30+R()*24})}
 const MESAS=[];for(let k=0;k<3;k++){let x,y,t=0;const r=95+R()*40;do{x=R()*WW;y=R()*WH;t++}while(!freeBig(x,y,r)&&t<80);if(t>=80)continue;const parts=[];for(let i=0;i<4;i++)parts.push([x+(R()-.5)*r*.8,y+(R()-.5)*r*.4,r*(.5+R()*.25),r*(.32+R()*.14)]);MESAS.push({x,y,r,parts});ZONES.push({kind:"mesa",x,y,r})}
 // 4) 画蒙版
 const[Wc,Wg]=mk(),[Wsc,Wsg]=mk(),[Wdc,Wdg]=mk(),[Rc,Rg]=mk(),[Ric,Rig]=mk(),[Roc,Rog]=mk(),[Mc,Mg]=mk(),[Dc,Dg]=mk(),[Dic,Dig]=mk();
 for(const w of WATER){Wg.beginPath();Wg.arc(w.x,w.y,w.r,0,TAU);Wg.fill();Wsg.beginPath();Wsg.arc(w.x,w.y,w.r+5,0,TAU);Wsg.fill();Wdg.beginPath();Wdg.arc(w.x,w.y,w.r*DEEP,0,TAU);Wdg.fill()}
 if(RIVER){spline(RIVER.pts,Wg,RIVER.w);spline(RIVER.pts,Wsg,RIVER.w+10);spline(RIVER.pts,Wdg,RIVER.w*.5)}
 for(const r of ROADS){spline(r,Rg,22);spline(r,Rig,15);spline(r,Rog,27)}
 for(const m of MESAS)for(const[x,y,a,b]of m.parts){Mg.beginPath();Mg.ellipse(x,y,a,b,0,0,TAU);Mg.fill()}
 for(let k=0;k<7;k++){const x=R()*WW,y=R()*WH;if(nearPts(RP,x,y,40)||hyp(x-CX,y-CY)<60)continue;const rr=16+R()*20;for(let i=0;i<3;i++){const ox=(R()-.5)*rr,oy=(R()-.5)*rr*.6,r2=rr*(.5+R()*.4);Dg.beginPath();Dg.ellipse(x+ox,y+oy,r2,r2*.6,0,0,TAU);Dg.fill();Dig.beginPath();Dig.ellipse(x+ox,y+oy,Math.max(1,r2-3),Math.max(1,r2*.6-3),0,0,TAU);Dig.fill()}}
 const A=c=>{const d=c.getContext("2d").getImageData(0,0,WW,WH).data,o=new Uint8Array(WW*WH);for(let i=0;i<o.length;i++)o[i]=d[i*4+3]>127?1:0;return o};
 const mW=A(Wc),mWs=A(Wsc),mWd=A(Wdc),mR=A(Rc),mRi=A(Ric),mRo=A(Roc),mM=A(Mc),mD=A(Dc),mDi=A(Dic);
 // 5) 画地面
 ground.width=decal.width=WW;ground.height=decal.height=WH;const g=ground.getContext("2d");const img=g.createImageData(WW,WH),D=img.data;
 const hex=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
 const GC=B.g.map(hex),DC=B.d.map(hex),WC=S.water.map(hex),SH=hex(S.shore),RK=S.rock.map(hex),LT=GC[3];
 const CH=22;const face=new Uint8Array(WW*WH);// 岩壁：高台下面 CH 像素
 for(let x=0;x<WW;x++){let last=-999;for(let y=0;y<WH;y++){const i=y*WW+x;if(mM[i]){last=y}else if(y-last<=CH)face[i]=y-last}}
 for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){const i=y*WW+x,j=hash(x,y,seed+2);let c;
  const n=vnoise(x/90,y/90,seed)*.7+vnoise(x/30,y/30,seed+1)*.3;
  c=n<.4?GC[2]:n<.6?GC[0]:GC[1];
  if(mRo[i]&&!mR[i])c=c.map(v=>v*.88|0);
  if(mD[i]){c=mDi[i]?(j<.03?DC[1]:DC[0]):DC[2]}
  if(mR[i]){c=mRi[i]?(j<.04?DC[1]:((x+y*3)%41===0?DC[2]:DC[0])):DC[2]}
  if(mWs[i]&&!mW[i])c=S.lava?[40,20,26]:SH.map(v=>v*(.94+j*.1)|0);
  if(mW[i]){if(mR[i]){// 木桥
    c=mRi[i]?((y%5===0)?[110,74,44]:[176,128,80]):[92,62,38]}
   else if(mWd[i])c=(hash(x>>2,y,seed+9)<(S.lava?.05:.022))?WC[3]:WC[(x*3+y*5)%17<8?0:1];
   else c=S.lava?(j<.12?[255,150,40]:[150,50,30]):WC[2]}
  if(mM[i]){const up=y>0&&mM[i-WW],dn=y<WH-1&&mM[i+WW],lf=x>0&&mM[i-1],rt=x<WW-1&&mM[i+1];
   const nn=vnoise(x/40,y/40,seed+7);c=nn<.5?GC[1]:GC[3];if(!dn)c=LT.map(v=>Math.min(255,v+25));else if(!up||!lf||!rt)c=GC[2]}
  else if(face[i]){const k=face[i];c=k>CH-3?RK[0].map(v=>v*.7|0):((x+(k>>2)*3)%9===0||k%6===0)?RK[0]:(x%9<4?RK[1]:RK[2].map(v=>v*.92|0))}
  else if(face[i-WW*3]>=CH-1||(i>=WW*2&&face[i-WW*2]>=CH-1)){c=c.map(v=>v*.72|0)}
  const o=i*4;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}
 {const SA=1.22;for(let o=0;o<D.length;o+=4){const r=D[o],gg=D[o+1],b=D[o+2],l=r*.3+gg*.59+b*.11;D[o]=Math.max(0,Math.min(255,l+(r-l)*SA))|0;D[o+1]=Math.max(0,Math.min(255,l+(gg-l)*SA))|0;D[o+2]=Math.max(0,Math.min(255,l+(b-l)*SA))|0}}
 g.putImageData(img,0,0);
 // 碰撞网格
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const x=gx*GS+2,y=gy*GS+2,i=y*WW+x;if(i>=WW*WH)continue;const gi=gy*GW+gx;
  if(mW[i]&&!mR[i]){WG[gi]=mWd[i]?2:1;if(mWd[i])SOLID[gi]=1}
  if(mM[i]||face[i])SOLID[gi]=2}
 // 岸边浪花的点
 for(let y=2;y<WH-2;y+=3)for(let x=2;x<WW-2;x+=3){const i=y*WW+x;if(mW[i]&&!mR[i]&&(!mW[i-3]||!mW[i+3]||!mW[i-WW*3]||!mW[i+WW*3])&&R()<.5)SHORE.push([x,y,R()*6])}
 // 6) 地面小图
 const DS=decoSprites(bi);const free0=(x,y)=>{const i=(y|0)*WW+(x|0);return i>0&&i<WW*WH&&!mW[i]&&!mWs[i]&&!mR[i]&&!mM[i]&&!face[i]};
 for(let k=0;k<1100;k++){const x=R()*WW,y=R()*WH;if(!free0(x,y))continue;const im=DS.tufts[(R()*3)|0];if(R()<.25&&TUFTS.length<420)TUFTS.push({x,y,im,ph:R()*6});else g.drawImage(im,x|0,y|0)}
 for(let k=0;k<70;k++){const x0=R()*WW,y0=R()*WH;if(!free0(x0,y0))continue;for(let q=0;q<5+(R()*6|0);q++){const x=x0+(R()-.5)*26,y=y0+(R()-.5)*16;if(free0(x,y))g.drawImage(DS.flowers[(R()*DS.flowers.length)|0],x|0,y|0)}}
 for(let k=0;k<160;k++){const x=R()*WW,y=R()*WH;if(free0(x,y))g.drawImage(DS.pebble,x|0,y|0)}
 if(bi!==2)for(let k=0;k<(bi===1?420:120);k++){const x=R()*WW,y=R()*WH;if(free0(x,y))g.drawImage(DS.leaves[(R()*2)|0],x|0,y|0)}
 // 7) 物件
 const add=o=>{OBS.push(o);if(!o.block&&!o.hp)return;for(const c of (o.circ||[[o.x,o.y,o.r]])){const k=((c[0]/OG)|0)*1000+((c[1]/OG)|0);let a=OGRID.get(k);if(!a)OGRID.set(k,a=[]);if(!a.includes(o))a.push(o)}};
 const freeO=(x,y,r)=>{if(x<r+14||x>WW-r-14||y<r+60||y>WH-r-14)return false;if(hyp(x-CX,y-CY)<90+r)return false;for(const[dx,dy]of[[0,0],[r,0],[-r,0],[0,r*.6],[0,-r*.6]]){const i=((y+dy)|0)*WW+((x+dx)|0);if(mW[i]||mR[i]||mM[i]||face[i])return false}return!OBS.some(o=>(o.block||o.hp||o.big)&&hyp(x-o.x,y-o.y)<(o.r||8)+r+4)};
 // 高台上的树（不挡路，只是好看）
 for(const m of MESAS){for(let k=0;k<18;k++){const x=m.x+(R()-.5)*m.r*1.3,y=m.y+(R()-.5)*m.r*.6;const i=(y|0)*WW+(x|0);if(!mM[i]||!mM[i+WW*6])continue;const big=R()<.4;OBS.push({x,y,r:0,kind:"tree",img:makeTree(S,R,big?1.25:1),deco:1})}
  for(let k=0;k<5;k++){const x=m.x+(R()-.5)*m.r*1.3,y=m.y+(R()-.5)*m.r*.6;const i=(y|0)*WW+(x|0);if(mM[i]&&mM[i+WW*3])OBS.push({x,y,r:0,kind:"bush",img:makeBush(S,R),deco:1})}}
 // 地标：放在东西路旁边
 {const L=makeLandmark(bi,S,R);let x,y,t=0;do{const p=RP[(R()*RP.length)|0];x=p[0]+(R()<.5?-1:1)*(50+R()*40);y=p[1]+(R()-.5)*60;t++}while(!freeO(x,y,24)&&t<120);
  if(t<120){LANDMARK={x,y,...L,t:0};add({x,y,r:L.r||14,kind:"landmark",img:L.img,block:L.r>0,big:1});if(L.gate){[-27,27].forEach(dx=>add({x:x+dx,y:y-2,r:9,kind:"inv",block:1}))}}}
 // 村子：两三间屋 + 篱笆菜园 + 营火 + 路牌，靠在路边
 {let vx,vy,t=0;do{const p=RP[(R()*RP.length)|0];vx=p[0]+(R()<.5?-1:1)*(90+R()*30);vy=p[1]+(R()-.5)*40;t++}while(!freeO(vx,vy,70)&&t<150);
  if(t<150){const nH=2+(R()*2|0);for(let k=0;k<nH;k++){const hx=vx+(k-(nH-1)/2)*56+(R()-.5)*8,hy=vy-20+(R()-.5)*20;if(!freeO(hx,hy,22))continue;add({x:hx,y:hy,r:20,kind:"house",img:makeHouse(R,S),block:1,big:1,circ:[[hx-10,hy-4,13],[hx+10,hy-4,13]]})}
   const fx=vx,fy=vy+44;if(freeO(fx,fy,10)){const f={x:fx,y:fy,r:6,kind:"fire",block:1};add(f);FIRES.push(f)}
   for(let k=0;k<3;k++){const lx=vx+(R()-.5)*120,ly=vy+30+R()*40;if(freeO(lx,ly,8))add({x:lx,y:ly,r:6,kind:R()<.5?"hay":"crate",img:R()<.5?makeHay():makeCrate(),block:1,hp:R()<.5?12:0})}
   const gx=vx+(R()<.5?-1:1)*110,gy=vy+10;if(freeO(gx,gy,50)&&!nearPts(RP,gx,gy,70)){ZONES.push({kind:"farm",x:gx,y:gy,w:70,h:50});for(let x=gx-44;x<=gx+44;x+=22){add({x,y:gy-30,r:5,kind:"fence",img:makeFence(0),block:1});add({x,y:gy+32,r:5,kind:"fence",img:makeFence(0),block:1})}add({x:gx,y:gy-6,r:6,kind:"scare",img:makeScare(),block:1})}}}
 // 路牌、路灯沿着路
 for(let k=0;k<RP.length;k+=26){const p=RP[k],side=R()<.5?-1:1,x=p[0]+side*20,y=p[1]+4;if(R()<.5&&freeO(x,y,6))add({x,y,r:4,kind:k%3?"lamp":"sign",img:k%3?makeLamp():makeSign(),block:1})}
 // 各种区域
 const kinds=["forest","forest","forest","rocks","rocks","camp","logs","ruins","meadow","forest","rocks","special"];
 for(const kind of kinds){let x,y,t=0;do{x=60+R()*(WW-120);y=100+R()*(WH-160);t++}while((!freeO(x,y,40)||nearPts(RP,x,y,60))&&t<60);if(t>=60)continue;
  if(kind==="forest"){const n=16+(R()*14|0);for(let k=0;k<n;k++){const a=R()*TAU,d=Math.sqrt(R())*110,tx=x+Math.cos(a)*d,ty=y+Math.sin(a)*d*.8;if(!freeO(tx,ty,9))continue;const big=R()<.45;add({x:tx,y:ty,r:big?8:7,kind:"tree",img:makeTree(S,R,big?1.3:1),block:1})}
   for(let k=0;k<5;k++){const tx=x+(R()-.5)*180,ty=y+(R()-.5)*120;if(freeO(tx,ty,12))add({x:tx,y:ty,r:0,kind:"bush",img:makeBush(S,R),bush:1})}}
  else if(kind==="rocks"){const n=5+(R()*6|0);for(let k=0;k<n;k++){const r=6+(R()*14|0),tx=x+(R()-.5)*110,ty=y+(R()-.5)*70;if(freeO(tx,ty,r))add({x:tx,y:ty,r:r*.95,kind:"rock",img:makeRock(S,R,r),block:1})}}
  else if(kind==="camp"){if(freeO(x,y,20))add({x,y,r:14,kind:"tent",img:makeTent(),block:1,big:1});const f={x:x+30,y:y+24,r:6,kind:"fire",block:1};if(freeO(f.x,f.y,8)){add(f);FIRES.push(f)}if(freeO(x-30,y+20,12))add({x:x-30,y:y+20,r:9,kind:"pile",img:makePile(),block:1})}
  else if(kind==="logs"){if(freeO(x,y,24))add({x,y,r:10,kind:"log",img:makeLog(),block:1,circ:[[x-12,y-4,8],[x+12,y-4,8]]});if(freeO(x+40,y+30,14))add({x:x+40,y:y+30,r:12,kind:"cart",img:makeCart(),block:1})}
  else if(kind==="ruins"){for(let k=0;k<8;k++){const a=k/8*TAU,tx=x+Math.cos(a)*56,ty=y+Math.sin(a)*40;if(R()<.85&&freeO(tx,ty,7))add({x:tx,y:ty,r:6,kind:"pillar",img:makePillar(S,R,R()<.5),block:1})}if(freeO(x,y,12))add({x,y,r:11,kind:"well",img:makeWell(S),block:1})}
  else if(kind==="meadow"){for(let k=0;k<7;k++){const tx=x+(R()-.5)*160,ty=y+(R()-.5)*100;if(freeO(tx,ty,12))add({x:tx,y:ty,r:0,kind:"bush",img:makeBush(S,R),bush:1})}}
  else if(kind==="special"&&S.special!=="mud"){ZONES.push({kind:S.special==="hot"?"hot":S.special,x,y,r:50+R()*30,circ:1})}}
 for(let k=0;k<20;k++){const x=40+R()*(WW-80),y=90+R()*(WH-130);if(!freeO(x,y,12))continue;const q=R();
  if(q<.4)add({x,y,r:8,kind:"crate",img:makeCrate(),hp:12,block:1});else if(q<.62)add({x,y,r:7,kind:"barrel",img:makeBarrel(),hp:8,block:1,boom:1});else if(q<.8)add({x,y,r:0,kind:"bush",img:makeBush(S,R),bush:1});else add({x,y,r:7,kind:"stump",img:makeStump(),block:1})}
 if(bi===2)for(let k=0;k<30;k++){const x=R()*WW,y=R()*WH;if(freeO(x,y,6))OBS.push({x,y,r:0,kind:"mush",img:makeMush(),glow:1})}
 // 特殊地面（冰面 / 烫地）画上去
 for(const z of ZONES){if(!z.circ)continue;const col=z.kind==="ice"?["#C8E8F6","#E0F4FC"]:z.kind==="hot"?["#6E2424","#FF8A2A"]:null;if(!col)continue;
  for(let y=-z.r;y<=z.r;y++)for(let x=-z.r;x<=z.r;x++){const d=hyp(x,y*1.3)/z.r;if(d>1)continue;const px=z.x+x|0,py=z.y+y|0,i=py*WW+px;if(i<0||i>=WW*WH||mW[i]||mM[i]||face[i]||mR[i])continue;g.fillStyle=d>.9?(z.kind==="ice"?"#9ACFE4":"#3A1018"):(hash(px,py,seed)<.06?col[1]:col[0]);g.fillRect(px,py,1,1)}}
 // 菜园
 for(const z of ZONES)if(z.kind==="farm"){for(let y=-z.h/2;y<z.h/2;y++)for(let x=-z.w/2;x<z.w/2;x++){const px=z.x+x|0,py=z.y+y|0;g.fillStyle=((y+100)%10<4)?"#7A5434":((x%6===0&&(y+100)%10>5)?"#6EB85A":"#9A6A42");g.fillRect(px,py,1,1)}}
 // 物件影子
 for(const o of OBS){if(!(o.block||o.big))continue;g.fillStyle="rgba(0,0,0,.26)";g.beginPath();g.ellipse(o.x+2,o.y+1,(o.r||8)+4,((o.r||8)+4)*.42,0,0,TAU);g.fill()}
 // 场边灌木
 g.fillStyle=B.edge;g.fillRect(0,WH-8,WW,8);g.fillRect(0,0,WW,8);g.fillRect(0,0,8,WH);g.fillRect(WW-8,0,8,WH);
 for(let x=0;x<WW;x+=7){const r=4+(hash(x,1,seed)*4|0);g.beginPath();g.arc(x+3,WH-7,r,0,TAU);g.arc(x+3,7,r,0,TAU);g.fill()}
 for(let y=0;y<WH;y+=7){const r=4+(hash(1,y,seed)*4|0);g.beginPath();g.arc(6,y,r,0,TAU);g.arc(WW-6,y+3,r,0,TAU);g.fill()}
 if(B.sky){g.fillStyle=B.sky;g.fillRect(0,0,WW,WH)}
 decal.getContext("2d").clearRect(0,0,WW,WH);
 // 蝴蝶 / 萤火
 for(let k=0;k<(bi===2?0:14);k++)FLIES.push({x:R()*WW,y:R()*WH,ph:R()*6,c:pick2(R,["#FFF6C8","#FF8FB1","#9FE8FF","#F2C14E"])})}
function pick2(R,a){return a[(R()*a.length)|0]}

/* ---------- 每帧画的动态：岸边浪花、摇摆的草丛、营火、蝴蝶、鸟影 ---------- */
function mapDrawLive(vis){const t=TIME;
 for(const s of SHORE){if(!vis(s[0],s[1],4))continue;const k=Math.sin(t*2.2+s[2]+s[0]*.05+s[1]*.03);if(k>.55){cx.fillStyle=G&&G.biome===3?"#FFD23E":"rgba(255,255,255,.85)";cx.fillRect(s[0],s[1],k>.85?2:1,1)}}
 for(const f of TUFTS){if(!vis(f.x,f.y,10))continue;const sw=Math.sin(t*2.4+f.ph+f.x*.02);cx.save();cx.translate(f.x+f.im.width/2|0,f.y+f.im.height|0);cx.transform(1,0,sw*.25,1,0,0);cx.drawImage(f.im,-(f.im.width/2|0),-f.im.height);cx.restore()}
 for(const f of FIRES){if(!vis(f.x,f.y,30))continue;const x=f.x|0,y=f.y|0;cx.globalAlpha=.25+.1*Math.sin(t*9);cx.fillStyle="#FFB24A";cx.beginPath();cx.arc(x,y-4,16,0,TAU);cx.fill();cx.globalAlpha=1;
  cx.fillStyle="#5E3E26";cx.fillRect(x-7,y-2,14,3);cx.fillStyle="#7A5434";cx.fillRect(x-6,y-3,5,2);cx.fillRect(x+1,y-1,5,2);
  for(let k=0;k<5;k++){const h=4+((t*12+k*3)%6),fx2=x-4+k*2;cx.fillStyle=k%2?"#FF6A2E":"#FFD23E";cx.fillRect(fx2,y-3-h,2,h)}cx.fillStyle="#FFF6C8";cx.fillRect(x-1,y-6,2,3);
  for(let k=0;k<3;k++){const ph=(t*.6+k/3)%1;cx.globalAlpha=(1-ph)*.4;cx.fillStyle="#C9C3D6";cx.fillRect(x+Math.sin(ph*6+k)*3|0,y-14-ph*28|0,3,3)}cx.globalAlpha=1}
 for(const b of FLIES){b.ph+=.016;b.x+=Math.sin(b.ph*1.3)*.5;b.y+=Math.cos(b.ph*.9)*.4;if(!vis(b.x,b.y,6))continue;const fl=(t*14|0)%2;cx.fillStyle=b.c;cx.fillRect(b.x|0,b.y|0,1,1);cx.fillRect((b.x|0)-1-fl,(b.y|0)-1,1+fl,1);cx.fillRect((b.x|0)+1,(b.y|0)-1,1+fl,1)}}
/* 鸟的影子：偶尔从屏幕上掠过（屏幕空间） */
const BIRD={t:4,x:0,y:0,on:0};
function birdShadow(dt){BIRD.t-=dt;if(!BIRD.on&&BIRD.t<=0){BIRD.on=1;BIRD.x=-40;BIRD.y=rnd(H*.2,H*.8);BIRD.vy=rnd(-20,20)}if(BIRD.on){BIRD.x+=110*dt;BIRD.y+=BIRD.vy*dt;cx.fillStyle="rgba(0,0,0,.16)";const f=(TIME*6|0)%2;for(const[ox,oy]of[[0,0],[16,8],[-10,12]]){const x=BIRD.x+ox|0,y=BIRD.y+oy|0;cx.fillRect(x-4,y,9,2);cx.fillRect(x-6,y-(f?2:-1),3,2);cx.fillRect(x+4,y-(f?2:-1),3,2)}if(BIRD.x>W+40){BIRD.on=0;BIRD.t=rnd(8,16)}}}

/* ---------- 地形查询 ---------- */
function zoneAt(x,y){for(const z of ZONES){if(z.kind==="mesa")continue;if(z.circ){const d=hyp(x-z.x,(y-z.y)*1.3)/z.r;if(d<1)return[z,d]}else if(Math.abs(x-z.x)<z.w/2&&Math.abs(y-z.y)<z.h/2)return[z,0]}return null}
function waterAt(x,y){const i=gIdx(x,y);if(i<0)return 99;return WG[i]===2?.4:WG[i]===1?.85:99}
function terrainSlow(x,y){let m=1;const i=gIdx(x,y);if(i>=0&&WG[i]===1)m*=.6;return m}
function onIce(x,y){const z=zoneAt(x,y);return z&&z[0].kind==="ice"}
function onHot(x,y){const z=zoneAt(x,y);if(z&&z[0].kind==="hot")return true;if(G&&G.biome===3){const i=gIdx(x,y);return i>=0&&WG[i]===1}return false}
function inBush(x,y){for(const o of OBS)if(o.bush&&Math.abs(x-o.x)<13&&y<o.y+3&&y>o.y-12)return true;return false}
function solidR(x,y,r){r=r*.7;return solidPt(x,y)||solidPt(x-r,y)||solidPt(x+r,y)||solidPt(x,y-r*.6)||solidPt(x,y+r*.6)}
/* 推出圆形障碍；网格（深水、高台）用「退回上一步」的办法，见 gridFix */
function pushOut(o,r){const x0=((o.x-r-20)/OG)|0,x1=((o.x+r+20)/OG)|0,y0=((o.y-r-20)/OG)|0,y1=((o.y+r+20)/OG)|0;
 for(let gx=x0;gx<=x1;gx++)for(let gy=y0;gy<=y1;gy++){const a=OGRID.get(gx*1000+gy);if(!a)continue;for(const b of a){if(b.dead)continue;for(const c of (b.circ||[[b.x,b.y,b.r]])){const dx=o.x-c[0],dy=o.y-c[1],d=hyp(dx,dy),m=c[2]+r;if(d<m&&d>0){o.x=c[0]+dx/d*m;o.y=c[1]+dy/d*m}}}}}
function gridFix(o,px,py,r){if(!solidR(o.x,o.y,r))return;if(!solidR(o.x,py,r)){o.y=py;return}if(!solidR(px,o.y,r)){o.x=px;return}o.x=px;o.y=py;
 if(solidR(o.x,o.y,r)){for(let d=4;d<60;d+=4)for(let a=0;a<8;a++){const x=o.x+Math.cos(a*.785)*d,y=o.y+Math.sin(a*.785)*d;if(!solidR(x,y,r)){o.x=x;o.y=y;return}}}}
function blocked(x,y){if(solidPt(x,y)===2)return{grid:1};const cx0=(x/OG)|0,cy0=(y/OG)|0;for(let gx=cx0-1;gx<=cx0+1;gx++)for(let gy=cy0-1;gy<=cy0+1;gy++){const a=OGRID.get(gx*1000+gy);if(a)for(const b of a){if(b.dead||!b.block)continue;for(const c of (b.circ||[[b.x,b.y,b.r]]))if(hyp(x-c[0],(y-c[1])*1.3)<c[2]+2)return b}}return null}
function solidAt(x,y,r){if(solidR(x,y,r+4))return true;return!!blocked(x,y)}

/* 能打碎的东西：木箱、炸药桶 */
function hitObs(x,y,r,dmg){const cx0=(x/OG)|0,cy0=(y/OG)|0;let hit=false;for(let gx=cx0-1;gx<=cx0+1;gx++)for(let gy=cy0-1;gy<=cy0+1;gy++){const a=OGRID.get(gx*1000+gy);if(!a)continue;
 for(const b of a){if(b.dead||!b.hp||hyp(x-b.x,y-b.y+5)>b.r+r)continue;hit=true;b.hp-=dmg;b.fl=.1;if(b.hp<=0)breakObs(b)}}return hit}
function breakObs(b){b.dead=1;const i=OBS.indexOf(b);if(i>=0)OBS.splice(i,1);poof(b.x,b.y-6,12,b.boom?"#E8634A":"#C99A64");
 if(b.boom){AU.sfx("boom");shake(4);const R=44;WV.fx.push({ring:1,x:b.x,y:b.y-4,r:R,t:.3,T:.3});WV.fx.push({blast:1,x:b.x,y:b.y-4,r:R,t:.14,T:.14});
  near(b.x,b.y,R+16,e=>{const d=hyp(e.x-b.x,e.y-b.y)||1;if(d<R+e.r)hitEnemy(e,18+G.wave*3,null,(e.x-b.x)/d,(e.y-b.y)/d,22)});setTimeout(()=>hitObs(b.x,b.y,R,99),120)}
 else{AU.sfx("crate");const n=2+ri(0,2);for(let k=0;k<n;k++)WV.drops.push({x:b.x+rnd(-6,6),y:b.y+rnd(-6,6),v:1,t:0,vy:-rnd(40,80),z:0,vx:rnd(-40,40)});if(Math.random()<.25)WV.drops.push({x:b.x,y:b.y,v:0,heal:4,t:0,vy:-60,z:0,vx:0})}}
