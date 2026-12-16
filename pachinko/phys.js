/* 奶蛙弹珠 · 物理（不依赖画面，浏览器和 node 都能跑）
   坐标：x 向右（-5..5），y 向上（0 在槽底，16 在顶）。面板往后斜，重力按斜面分量算。
   每帧拆成很多小步：弹珠撞钉、撞墙、撞分隔板、撞弹簧球、撞会动的安迪挡板，弹珠之间也互相撞。 */
(function(root){
const BW=10,TOP=16,BR=.2;let PR=.13;
function makeBoard(o={}){
 PR=o.pr??.13;
 const B={W:BW,top:TOP,br:BR,pr:PR,g:o.g||21,eP:o.eP??.3,eW:.35,eB:1.05,mu:.985,
  pegs:[],bumps:[],segs:[],balls:[],t:0,paddle:null,slots:9,slotTop:2.15,gate:[-1.35,1.35],gateY:15.0,
  onHit:null,onSlot:null,onBump:null,onPaddle:null,nid:1};
 // 钉阵：13 排错开；中间那排留给安迪挡板；两个弹簧球的位置不放钉
 const rows=o.rows??10,y0=o.y0??13.6,dy=o.dy??1.12,dx=o.dx??1.5;
 B.pockets=(o.pockets||[{x:0,y:4.35,w:.44,k:'jack'},{x:-3.15,y:7.55,w:.44,k:'mid'},{x:3.15,y:7.55,w:.44,k:'mid'}]);
 B.bumps=(o.bumps||[{x:-2.65,y:9.35,r:.42},{x:2.65,y:9.35,r:.42}]);B.kick=o.kick??1.2;
 const PY=6.32;B.paddle={y:PY,len:1.7,x:0,vx:0,th:.13,amp:2.7,w:.85};
 for(let i=0;i<rows;i++){const y=y0-i*dy;if(Math.abs(y-PY)<.5)continue;const off=i%2?dx/2:0;
  for(let k=-8;k<=8;k++){let x=k*dx+off;if(Math.abs(x)>4.8)continue;if(Math.abs(x)>4.3)x=Math.sign(x)*4.22;
   if(B.bumps.some(b=>Math.hypot(b.x-x,b.y-y)<b.r+PR+BR*2.2))continue;
   if(B.pockets.some(q=>Math.abs(q.x-x)<q.w/2+(q.k==='jack'?.3:.75)&&y<q.y+.6&&y>q.y-.6))continue;B.pegs.push({x,y,row:i,hit:0})}}
 // 口袋：两边各一颗圆头钉当杯沿，杯底是一块板；弹珠从上面掉进杯口就算进
 for(const q of B.pockets){B.pegs.push({x:q.x-q.w/2-PR,y:q.y,row:98,hit:0,rim:1},{x:q.x+q.w/2+PR,y:q.y,row:98,hit:0,rim:1});
  B.segs.push({x1:q.x-q.w/2-PR,y1:q.y-.42,x2:q.x+q.w/2+PR,y2:q.y-.42,k:'cup'});
  if(q.guard!==0)B.pegs.push({x:q.x+(q.gx||0),y:q.y+(q.gy||.62),row:97,hit:0,guard:1})}
 // 墙、顶部漏斗、槽的分隔板（顶上是圆头钉）
 const seg=(x1,y1,x2,y2,k)=>B.segs.push({x1,y1,x2,y2,k:k||'wall'});
 seg(-5,0,-5,TOP);seg(5,0,5,TOP);
 seg(-5,TOP-.3,-1.6,14.6);seg(5,TOP-.3,1.6,14.6);
 // 两边墙上的斜挡片：贴墙滑下来的弹珠会被推回中间
 B.ledges=o.ledges||[12.1,8.6,5.2];for(const y of B.ledges){seg(-5,y,-4.35,y-.42,'ledge');seg(5,y,4.35,y-.42,'ledge')}
 const SWS=o.slotW||[.62,1.0,1.18,1.35,1.7,1.35,1.18,1.0,.62];const tot=SWS.reduce((a,b)=>a+b,0);B.divs=[];let acc=-5;for(let i=0;i<B.slots-1;i++){acc+=SWS[i]*BW/tot;const x=acc;seg(x,0,x,B.slotTop,'div');B.pegs.push({x,y:B.slotTop,row:99,hit:0,div:1});B.divs.push(x)}B.edges=[-5,...B.divs,5];
 seg(-5,0,5,0,'floor');
 // 钉子按格子分桶，查碰撞快
 B.grid=new Map();const key=(i,j)=>i*1000+j;
 for(const p of B.pegs){const i=Math.floor(p.x+6),j=Math.floor(p.y);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=key(i+a,j+b);if(!B.grid.has(k))B.grid.set(k,[]);B.grid.get(k).push(p)}}
 B.near=(x,y)=>B.grid.get(key(Math.floor(x+6),Math.floor(y)))||[];
 B.slotOf=x=>{for(let i=0;i<B.slots;i++)if(x<B.edges[i+1])return i;return B.slots-1};
 B.drop=(x,opt={})=>{const jx=(o.rand||Math.random)()-.5;const b={id:B.nid++,x:Math.max(B.gate[0],Math.min(B.gate[1],x))+jx*.03,y:B.gateY+(opt.dy||0),vx:jx*.12+(opt.vx||0),vy:opt.vy||-.5,
   r:BR,spin:0,ang:0,free:!!opt.free,age:0,lastPeg:null};B.balls.push(b);return b};
 B.step=(dt,sub)=>{sub=sub||12;const h=dt/sub;for(let s=0;s<sub;s++)substep(B,h)};
 return B}
function collideCircle(B,b,cx,cy,cr,e,kind,obj,vx0,vy0){const dx=b.x-cx,dy=b.y-cy,d2=dx*dx+dy*dy,rr=b.r+cr;if(d2>=rr*rr||d2===0)return false;
 const d=Math.sqrt(d2),nx=dx/d,ny=dy/d;b.x=cx+nx*rr;b.y=cy+ny*rr;
 const rvx=b.vx-(vx0||0),rvy=b.vy-(vy0||0),vn=rvx*nx+rvy*ny;if(vn<0){
  const tx=-ny,ty=nx,vt=rvx*tx+rvy*ty;
  const nvn=-vn*e,nvt=vt*B.mu;b.vx=(vx0||0)+nx*nvn+tx*nvt;b.vy=(vy0||0)+ny*nvn+ty*nvt;b.spin=nvt/b.r;
  if(kind==='bump'){b.vx+=nx*B.kick;b.vy+=ny*B.kick}
  const cb=kind==='peg'?B.onHit:kind==='bump'?B.onBump:null;if(cb&&-vn>.6)cb(b,obj,-vn)}
 return true}
function collideSeg(B,b,s,e,vx0){const ex=s.x2-s.x1,ey=s.y2-s.y1,L2=ex*ex+ey*ey;let t=((b.x-s.x1)*ex+(b.y-s.y1)*ey)/L2;t=Math.max(0,Math.min(1,t));
 const px=s.x1+ex*t,py=s.y1+ey*t;return collideCircle(B,b,px,py,0,e,s.k,s,vx0||0,0)}
function substep(B,h){B.t+=h;const P=B.paddle;if(P){const nx=Math.sin(B.t*P.w)*P.amp;P.vx=(nx-P.x)/h;P.x=nx}
 const Bs=B.balls;
 for(const b of Bs){b.age+=h;b.vy-=B.g*h;b.vx*=.9996;b.vy*=.9996;const sp=Math.hypot(b.vx,b.vy);if(sp>26){b.vx*=26/sp;b.vy*=26/sp}
  if(b.vx*b.vx+b.vy*b.vy<.6){b.st=(b.st||0)+h;if(b.st>.6){b.st=0;b.vx+=(b.x>0?-1:1)*(1.2+Math.random());b.vy+=1.5}}else b.st=0;
  b.x+=b.vx*h;b.y+=b.vy*h;b.ang+=b.spin*h;b.spin*=.995;
  for(const p of B.near(b.x,b.y))if(collideCircle(B,b,p.x,p.y,B.pr,B.eP,'peg',p))p.hit=1;
  for(const u of B.bumps)collideCircle(B,b,u.x,u.y,u.r,B.eB,'bump',u);
  for(const s of B.segs){if(s.k==='div'&&b.y>B.slotTop+b.r)continue;if(s.k==='floor'&&b.y>1)continue;collideSeg(B,b,s,s.k==='div'?.3:B.eW)}
  if(P&&Math.abs(b.y-P.y)<b.r+P.th+.05){const s={x1:P.x-P.len/2,y1:P.y,x2:P.x+P.len/2,y2:P.y,k:'paddle'};
   const ex=s.x2-s.x1;let t=(b.x-s.x1)/ex;t=Math.max(0,Math.min(1,t));const px=s.x1+ex*t;
   if(collideCircle(B,b,px,P.y,P.th,.6,'paddle',P,P.vx*.35,0)&&B.onPaddle)B.onPaddle(b)}}
 // 弹珠互撞（数量不多，直接两两查）
 for(let i=0;i<Bs.length;i++){const a=Bs[i];for(let j=i+1;j<Bs.length;j++){const c=Bs[j],dx=c.x-a.x;if(dx>.42||dx<-.42)continue;const dy=c.y-a.y;if(dy>.42||dy<-.42)continue;
  const d2=dx*dx+dy*dy,rr=a.r+c.r;if(d2>=rr*rr||d2===0)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,ov=(rr-d)/2;a.x-=nx*ov;a.y-=ny*ov;c.x+=nx*ov;c.y+=ny*ov;
  const vn=(c.vx-a.vx)*nx+(c.vy-a.vy)*ny;if(vn<0){const j2=-(1+.55)*vn/2;a.vx-=j2*nx;a.vy-=j2*ny;c.vx+=j2*nx;c.vy+=j2*ny;if(B.onClack&&-vn>1.2)B.onClack(a,c,-vn)}}}
 // 进口袋
 for(let i=Bs.length-1;i>=0;i--){const b=Bs[i];for(const q of B.pockets){if(Math.abs(b.x-q.x)<q.w/2&&b.y<q.y&&b.y>q.y-.42&&b.vy<=0){Bs.splice(i,1);if(B.onPocket)B.onPocket(b,q);break}}}
 // 落进槽
 for(let i=Bs.length-1;i>=0;i--){const b=Bs[i];if(b.y<b.r+.05&&Math.abs(b.vy)<2.5||b.y<-.5||b.age>40){Bs.splice(i,1);if(B.onSlot)B.onSlot(b,B.slotOf(b.x))}}}
root.PACH={makeBoard};
if(typeof module!=='undefined')module.exports={makeBoard};
})(typeof window!=='undefined'?window:globalThis);
