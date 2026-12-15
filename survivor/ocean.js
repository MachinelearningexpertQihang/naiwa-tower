/* 奶蛙幸存者 1.4：海洋地图「深海」
   出发页选「深海」后，第 1–5 波在最深的海沟，越打越往上游：深渊海沟 → 沉船湾 → 珊瑚礁 → 阳光浅海
   地形骨架照用（terrain.js），换成海底配色和海底物件；加气泡、光柱、深海的黑暗和发光生物 */

BIOMES.push(
 {n:"深渊海沟",g:["#14304A","#183A56","#10283E","#1E4A66"],d:["#2A3A4A","#34485A","#222E3C"],sky:"rgba(0,10,40,.32)",amb:"bubble",edge:"#061220",sea:1,depth:3},
 {n:"沉船湾",g:["#1E4A5E","#24566C","#183E50","#2E6A7E"],d:["#5E5A4A","#6E6A56","#4A463A"],sky:"rgba(0,30,60,.2)",amb:"bubble",edge:"#0A1E2A",sea:1,depth:2},
 {n:"珊瑚礁",g:["#2A7A8A","#32889A","#226A7A","#46A2B0"],d:["#C9B27A","#D8C48E","#A8925E"],sky:"rgba(0,60,90,.1)",amb:"bubble",edge:"#10343E",sea:1,depth:1},
 {n:"阳光浅海",g:["#3A9EAE","#46AEBE","#3290A0","#66C6D0"],d:["#E8D6A0","#F2E2B0","#C9B27A"],sky:"rgba(80,200,255,.06)",amb:"bubble",edge:"#164A56",sea:1,depth:0});
TSTYLE.push(
 {leaf:["#0E3A2E","#155240","#2A7A5A","#4AA07A"],trunk:"#1E2A2A",rock:["#2A3444","#3A4658","#56627A"],water:["#02060E","#040C1A","#081830","#1E4A7A"],shore:"#1A2A36",lava:0,bush:["#6A2A6A","#9A3A8A","#D86AB8"],special:"mud",mud:[40,52,64],flower:["#9FE8FF","#7AD8FF","#E8F2FF"],sea:1},
 {leaf:["#1E4A2E","#2A6A3E","#4A8A4A","#7AB86A"],trunk:"#3A2A1E",rock:["#3E4652","#566070","#7A8494"],water:["#04101E","#081C30","#10304A","#3E7AA8"],shore:"#4A5A5E",lava:0,bush:["#8A3A2A","#C8603A","#F29A5A"],special:"mud",mud:[70,66,52],flower:["#F6F2EA","#C9B27A","#9FE8FF"],sea:1},
 {leaf:["#2A6A3A","#3E8A4A","#62AE58","#9AD67A"],trunk:"#5E3E26",rock:["#5A6A7A","#7A8A9A","#A4B2C0"],water:["#06223A","#0C3456","#164A72","#5AA6D8"],shore:"#E8D6A0",lava:0,bush:["#E8473B","#FF8A80","#FF8FB1"],special:"mud",mud:[160,140,96],flower:["#FF8FB1","#F2C14E","#B57BFF","#F6F2EA"],sea:1},
 {leaf:["#3E8A4A","#5AA65A","#86C86A","#B4E08A"],trunk:"#6B4A2E",rock:["#8A9AA8","#A8B6C2","#CAD4DE"],water:["#0A3A5E","#145078","#2A6E9A","#9FE8FF"],shore:"#F2E2B0",lava:0,bush:["#F2C14E","#FFE59A","#FF8A3D"],special:"mud",mud:[200,180,130],flower:["#F6F2EA","#FFE59A","#FF8FB1"],sea:1});
BIOME_MOB.push(["fly",8],["split",5],["leaf",6],["pud",7]);
const MAPS={grass:{n:"草原",d:"清晨草地一路打到魔王领地"},ocean:{n:"深海",d:"从漆黑的海沟出发，一路往上游到阳光浅海"}};
const isSea=()=>typeof G!=="undefined"&&G&&G.map==="ocean";

/* 音乐和天气：海底不下雨 */
{const _fs=fightSong;fightSong=function(){if(!isSea())return _fs();return["night","demon","fight","fight2"][biomeIdx(G.wave)-4]||"fight"}}
{const _pw=pickWeather;pickWeather=function(){return isSea()?null:_pw()}}

/* ---------- 海底物件 ---------- */
function seaKelp(S,R,k){k=k||1;const w=Math.round(22*k),h=Math.round(50*k);return pxCanvas(w,h,(g,set)=>{const n=2+(R()*2|0);
 for(let s=0;s<n;s++){const x0=w*(.25+.5*s/Math.max(1,n-1)),ph=R()*6,col=S.leaf[(s+1)%S.leaf.length],hi=S.leaf[3];
  for(let y=h-1;y>h*(.08+R()*.25);y--){const x=Math.round(x0+Math.sin(y*.18+ph)*3*k);g.fillStyle=col;g.fillRect(x-1,y,3,1);if(y%7===0){g.fillStyle=hi;g.fillRect(x+(y%14?2:-3),y,2,2)}}}})}
function seaCoral(S,R){return pxCanvas(30,24,(g,set)=>{const c=S.bush;for(let b=0;b<5;b++){let x=6+b*4.5+R()*2,y=23;const col=c[(R()*c.length)|0];
  for(let i=0;i<10+(R()*8|0);i++){g.fillStyle=col;g.fillRect(x|0,y|0,2,2);y-=1.4;x+=(R()-.5)*2.4;if(R()<.18){g.fillRect((x+2)|0,y|0,3,2)}}g.fillStyle=c[2];g.fillRect(x|0,(y-1)|0,2,2)}})}
function seaFan(S,R){return pxCanvas(26,26,(g,set)=>{const c=S.bush[(R()*S.bush.length)|0];g.fillStyle=c;for(let a=-1.2;a<=1.2;a+=.18){for(let r=2;r<12;r++){const x=13+Math.sin(a)*r,y=24-Math.cos(a)*r;if((r+Math.round(a*10))%3)g.fillRect(x|0,y|0,1,1)}}g.fillStyle=S.trunk;g.fillRect(12,20,2,6)})}
function seaWreck(R){return pxCanvas(48,40,(g,set)=>{for(let y=0;y<22;y++){const w=Math.round(40-Math.abs(y-8)*.8);g.fillStyle=y<3?"#8A5A3A":(y%5===0?"#4A2E1E":"#6E4428");g.fillRect(24-w/2+Math.round(y*.3),14+y,w,1)}
 g.fillStyle="#2A1A12";g.fillRect(14,22,4,4);g.fillRect(28,24,4,4);g.fillStyle="#5E3A24";g.fillRect(22,0,3,18);g.fillStyle="#C9B27A";g.fillRect(25,3,10,7);g.fillStyle="#E8DCC0";g.fillRect(25,3,10,2);
 g.fillStyle="#2E6A3E";for(let i=0;i<6;i++)g.fillRect(6+i*6,32+(i%2),2,4)})}
function seaAnchor(){return pxCanvas(22,26,(g)=>{g.fillStyle="#5A6270";g.fillRect(10,4,3,18);g.fillRect(5,7,13,2);g.fillRect(3,19,4,2);g.fillRect(16,19,4,2);g.fillRect(5,21,13,2);g.fillStyle="#8A94A4";g.fillRect(9,0,5,5);g.fillStyle="#141A22";g.fillRect(11,1,1,2);g.fillStyle="#B06A3A";g.fillRect(10,12,1,6)})}
function seaAnem(){return pxCanvas(14,14,(g)=>{g.fillStyle="#3A2A5A";g.fillRect(4,9,6,5);g.fillStyle="#B57BFF";for(let i=0;i<5;i++){g.fillRect(2+i*2,3+(i%2)*2,2,6)}g.fillStyle="#E8D4FF";for(let i=0;i<5;i++)g.fillRect(2+i*2,2+(i%2)*2,2,2)})}
function seaVent(){return pxCanvas(18,16,(g)=>{g.fillStyle="#2A2A34";g.fillRect(3,6,12,10);g.fillStyle="#3E3E4C";g.fillRect(5,3,8,5);g.fillStyle="#141418";g.fillRect(7,3,4,2);g.fillStyle="#FF8A3D";g.fillRect(8,4,2,1)})}
function seaSponge(){return pxCanvas(20,18,(g)=>{g.fillStyle="#E8B83A";g.fillRect(2,4,16,13);g.fillStyle="#F2D27A";g.fillRect(2,4,16,3);g.fillStyle="#9A6A1E";[[5,8],[10,10],[14,7],[7,13],[13,14]].forEach(([x,y])=>g.fillRect(x,y,2,2))})}
function seaChest(){return pxCanvas(26,20,(g)=>{g.fillStyle="#6E4428";g.fillRect(2,8,22,11);g.fillStyle="#8A5A3A";g.fillRect(2,3,22,6);g.fillStyle="#F2C14E";g.fillRect(11,7,4,5);g.fillRect(2,8,22,1);g.fillStyle="#FFE59A";g.fillRect(5,4,4,2);g.fillRect(16,4,3,2)})}
function seaClam(){return pxCanvas(28,22,(g)=>{for(let y=0;y<10;y++){const w=24-Math.abs(y-5)*2;g.fillStyle=y%3?"#C8A8D8":"#A88AB8";g.fillRect(14-w/2,2+y,w,1)}for(let y=0;y<9;y++){const w=24-y*1.6;g.fillStyle=y%3?"#D8BCE6":"#B89AC8";g.fillRect(14-w/2,12+y,w,1)}g.fillStyle="#F6F2EA";g.fillRect(12,10,4,3)})}
function seaShells(){return pxCanvas(24,14,(g)=>{[[3,6,"#F2C9A0"],[10,8,"#F6F2EA"],[16,5,"#FF8FB1"],[8,3,"#E8D6A0"]].forEach(([x,y,c])=>{g.fillStyle=c;g.fillRect(x,y,5,4);g.fillStyle="#C9A27A";g.fillRect(x+1,y+3,3,1)})})}
function seaStatue(){return pxCanvas(40,60,(g)=>{g.fillStyle="#56627A";g.fillRect(6,46,28,14);g.fillStyle="#7A8494";g.fillRect(6,46,28,3);g.fillStyle="#8A94A4";g.fillRect(12,14,16,32);g.fillRect(10,4,20,14);g.fillStyle="#A8B2C0";g.fillRect(12,14,5,32);g.fillRect(10,4,6,10);
 g.fillStyle="#2A3444";g.fillRect(14,9,3,3);g.fillRect(23,9,3,3);g.fillStyle="#2E6A3E";for(let i=0;i<5;i++)g.fillRect(8+i*6,40+(i%2)*3,2,6);g.fillStyle="#F2C14E";g.fillRect(13,0,14,4);g.fillRect(13,0,2,6);g.fillRect(19,0,2,5);g.fillRect(25,0,2,6)})}

{const _mb=mapBake;mapBake=function(bi,seed){_mb.apply(this,arguments);if(bi<4)return;const S=TSTYLE[bi];let s=seed*13+7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 for(const o of OBS){switch(o.kind){
  case"tree":o.img=seaKelp(S,R,o.img&&o.img.height>50?1.35:1);o.sea=1;break;
  case"bush":o.img=R()<.5?seaCoral(S,R):seaFan(S,R);break;
  case"house":o.img=seaWreck(R);break;
  case"tent":o.img=seaAnchor();break;
  case"lamp":o.img=seaAnem();o.glow=1;break;
  case"sign":o.img=seaAnchor();break;
  case"hay":o.img=seaSponge();break;
  case"cart":o.img=seaChest();break;
  case"well":o.img=seaClam();break;
  case"pile":o.img=seaShells();break;
  case"stump":o.img=seaCoral(S,R);break;
  case"fence":o.img=seaKelp(S,R,.45);break;
  case"fire":o.img=seaVent();o.vent=1;break;
  case"landmark":o.img=seaStatue();if(LANDMARK){LANDMARK.img=o.img;LANDMARK.name="沉没的奶蛙神像"}break}}
 FIRES=[];
 /* 越深越黑：深处多放会发光的海葵和小水母 */
 const nG=[46,26,10,0][bi-4];for(let k=0;k<nG;k++){const x=40+R()*(WW-80),y=80+R()*(WH-120);OBS.push({x,y,r:0,kind:"glowan",img:seaAnem(),glow:1,deco:1})}}}

/* 环境：气泡从下往上冒（接在原来的飘落物后面） */
{const _a=ambOne;ambOne=function(any){const B=biomeOf(G.wave);if(B.amb!=="bubble")return _a(any);return{x:rnd(0,W),y:any?rnd(0,H):H+4,vx:rnd(-3,3),vy:-rnd(10,26),ph:rnd(0,TAU),k:"bubble",s:Math.random()<.25?2:1}}}

/* 画在最上面（屏幕坐标）：气泡、光柱、深海的黑暗 */
function seaOverlay(){if(!isSea()||!WV||!G||TITLE.on)return;const B=biomeOf(G.wave),dp=B.depth||0;cx.save();cx.setTransform(1,0,0,1,0,0);
 if(!SET.lite)for(const a of WV.amb){if(a.k!=="bubble")continue;const x=a.x|0,y=a.y|0,s=a.s;cx.fillStyle="rgba(220,245,255,.75)";if(s===1){cx.fillRect(x,y,1,1)}else{cx.fillRect(x,y-1,2,1);cx.fillRect(x-1,y,1,2);cx.fillRect(x+2,y,1,2);cx.fillRect(x,y+2,2,1);cx.fillStyle="#FFFFFF";cx.fillRect(x,y,1,1)}}
 /* 光柱：越浅越亮 */
 const ra=[.025,.045,.07,.1][dp===3?0:dp===2?1:dp===1?2:3];
 if(!SET.lite)for(let i=0;i<5;i++){const x=((i*97+TIME*6+i*i*13)%(W+160))-80,w=18+(i%3)*12,k=.6+.4*Math.sin(TIME*.7+i*1.7);
  cx.globalAlpha=ra*k;cx.fillStyle="#BFF0FF";cx.beginPath();cx.moveTo(x,-10);cx.lineTo(x+w,-10);cx.lineTo(x+w-70,H+10);cx.lineTo(x-90,H+10);cx.closePath();cx.fill()}
 cx.globalAlpha=1;
 /* 深海：只有身边亮 */
 if(dp>=2){const px=P.x-CAM.x,py=P.y-CAM.y-6,g=cx.createRadialGradient(px,py,dp===3?60:90,px,py,dp===3?230:300);g.addColorStop(0,"rgba(0,6,20,0)");g.addColorStop(1,dp===3?"rgba(0,6,22,.68)":"rgba(0,10,28,.38)");cx.fillStyle=g;cx.fillRect(0,0,W,H)}
 cx.restore()}
{const _d=draw;draw=function(){_d.apply(this,arguments);try{seaOverlay()}catch(e){}}}
/* 原来的飘落物绘制不认识气泡：跳过它（上面自己画） */
/* 第一波：告诉玩家现在在海底最深处 */
{const _sw=startWave;startWave=function(){_sw.apply(this,arguments);if(isSea()&&G.wave===1)setTimeout(()=>{if(RUN)UI.banner("深渊海沟","你在海底最深处。一路打上去，游到阳光里！")},2400)}}
