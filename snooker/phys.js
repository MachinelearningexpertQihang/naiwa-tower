/* 哈基米台球 · 物理。单位：米、秒。y 从开球线那头（0）到黑球那头（L） */
(function(G){"use strict";
const W=1.778,L=3.569,R=.02625,g=9.81,MS=.20,MR=.010,MSP=.0107,E_B=.95,E_C=.86,MU_C=.16,DT=1/1000;
/* 袋口：c 角袋每边让开多少，m 中袋半宽。k 越大越好进 */
function table(k=1){const c=.0655*k,m=.0455*k,j=.05,S=[],P=[];
 const poly=(...p)=>{for(let i=0;i<p.length-1;i++)S.push([...p[i],...p[i+1]])};
 const a=.052,b=.085;/* 角袋的颚往外斜 */
 /* 左右长库各两段，上下短库各一段 */
 for(const s of[0,1]){const X=x=>s?W-x:x;poly([X(-b),c-a*.62],[X(0),c],[X(0),L/2-m],[X(-j),L/2-m+.012]);poly([X(-j),L/2+m-.012],[X(0),L/2+m],[X(0),L-c],[X(-b),L-c+a*.62])}
 for(const s of[0,1]){const Y=y=>s?L-y:y;poly([c-a*.62,Y(-b)],[c,Y(0)],[W-c,Y(0)],[W-c+a*.62,Y(-b)])}
 const o=.030,q=.046*Math.sqrt(k);for(const x of[-o,W+o])for(const y of[-o,L+o])P.push([x,y,q+.012]);P.push([-.052,L/2,.047*k],[W+.052,L/2,.047*k]);return{S,P,k,mr:MR}}
const SPOT={y:[W/2-.292,.737],g:[W/2+.292,.737],n:[W/2,.737],b:[W/2,L/2],p:[W/2,L*.75],k:[W/2,L-.324]};
const mk=(id,c,x,y)=>({id,c,x,y,vx:0,vy:0,wx:0,wy:0,wz:0,on:1,mv:0});
/* 一杆：dir 弧度，v 出杆速度，a 左右塞 [-1,1]，b 高低杆 [-1,1]。打点离球心最多 .55R */
function strike(B,dir,v,a=0,b=0){const c=B[0],o=.5*R,dx=Math.cos(dir),dy=Math.sin(dir);c.vx=dx*v;c.vy=dy*v;const k=2.5*v/(R*R)*o;/* 高杆绕水平轴往前滚 */c.wx=-dy*b*k;c.wy=dx*b*k;c.wz=-a*k;c.mv=1}
function step(T,B,ev,dt){const n=B.length;let mv=0;
 for(let i=0;i<n;i++){const o=B[i];if(!o.on||!o.mv)continue;
  let ux=o.vx-R*o.wy,uy=o.vy+R*o.wx;const u=Math.hypot(ux,uy);
  if(u>.004){const a=Math.min(MS*g*dt,u*2/7),ax=-ux/u*a,ay=-uy/u*a;o.vx+=ax;o.vy+=ay;const k=2.5/R;o.wx+=k*ay;o.wy-=k*ax}
  else{const s=Math.hypot(o.vx,o.vy);if(s>0){const q=Math.max(0,s-(T.mr||MR)*g*dt)/s;o.vx*=q;o.vy*=q}o.wx=-o.vy/R;o.wy=o.vx/R}
  if(o.wz){const d=2.5*MSP*g/R*dt;o.wz=Math.abs(o.wz)<=d?0:o.wz-Math.sign(o.wz)*d}
  o.x+=o.vx*dt;o.y+=o.vy*dt;
  if(Math.abs(o.vx)+Math.abs(o.vy)<.002&&u<.006&&Math.abs(o.wz)<1.5){o.vx=o.vy=o.wx=o.wy=o.wz=0;o.mv=0}else mv=1}
 if(!mv)return 0;
 for(let i=0;i<n;i++){const a=B[i];if(!a.on)continue;for(let j=i+1;j<n;j++){const b=B[j];if(!b.on||!(a.mv||b.mv))continue;const dx=b.x-a.x,dy=b.y-a.y;if(dx>2*R||dx<-2*R||dy>2*R||dy<-2*R)continue;const d2=dx*dx+dy*dy;if(d2>=4*R*R||d2===0)continue;let d=Math.sqrt(d2),nx=dx/d,ny=dy/d;/* 一步走了几毫米才发现撞上：退回刚碰到的那一刻再算方向，不然大力球的角度会歪几度 */{const rx=b.vx-a.vx,ry=b.vy-a.vy,A=rx*rx+ry*ry,q=dx*rx+dy*ry;if(q<0&&A>1e-9){const D=q*q-A*(d2-4*R*R);if(D>0){const t=Math.min(dt*1.5,(q+Math.sqrt(D))/A);a.x-=a.vx*t;a.y-=a.vy*t;b.x-=b.vx*t;b.y-=b.vy*t;const ex=b.x-a.x,ey=b.y-a.y,e=Math.hypot(ex,ey);nx=ex/e;ny=ey/e;d=e}}const ov=(2*R-d)/2+1e-7;a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov}
  const vn=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(vn<=0)continue;const J=vn*(1+E_B)/2;
  /* 接触点切向：线速度差 + 两球侧旋、上下旋 → 投掷 */const tx=-ny,ty=nx;let vt=(a.vx-b.vx)*tx+(a.vy-b.vy)*ty+R*(a.wz+b.wz),vz=R*((-(a.wx+b.wx)*ny)+(a.wy+b.wy)*nx)*-1;const s=Math.hypot(vt,vz)||1,/* 球和球之间：擦得越慢越涩（Marlow / Alciatore 的实测拟合） */mu=.00995+.108*Math.exp(-1.088*s),jt=Math.min(mu*J,s/7),jx=jt*vt/s;
  a.vx-=J*nx+jx*tx;a.vy-=J*ny+jx*ty;b.vx+=J*nx+jx*tx;b.vy+=J*ny+jx*ty;const k=2.5/R*jx;a.wz-=k;b.wz-=k;a.mv=b.mv=1;ev&&ev.push({t:"b",a:a.id,b:b.id,v:vn})}}
 for(let i=0;i<n;i++){const o=B[i];if(!o.on||!o.mv)continue;
  if(o.x>.12&&o.x<W-.12&&o.y>R+.004&&o.y<L-R-.004||o.y>.14&&o.y<L-.14&&Math.abs(o.y-L/2)>.12&&o.x>R+.004&&o.x<W-R-.004)continue;
  for(const p of T.P)if((o.x-p[0])**2+(o.y-p[1])**2<p[2]*p[2]){o.on=0;o.mv=0;ev&&ev.push({t:"p",a:o.id,p:T.P.indexOf(p),v:Math.hypot(o.vx,o.vy)});o.px=p[0];o.py=p[1];break}
  if(!o.on)continue;
  for(const q of T.S){const ex=q[2]-q[0],ey=q[3]-q[1];let t=((o.x-q[0])*ex+(o.y-q[1])*ey)/(ex*ex+ey*ey);t=t<0?0:t>1?1:t;const cx=q[0]+ex*t,cy=q[1]+ey*t,dx=o.x-cx,dy=o.y-cy,d2=dx*dx+dy*dy;if(d2>=R*R||d2===0)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d;o.x=cx+nx*R;o.y=cy+ny*R;const vn=o.vx*nx+o.vy*ny;if(vn>=0)continue;
   /* 库边：软，越快吃得越多；塞改变反弹角 */const e=E_C-.045*Math.min(5,-vn),J=-vn*(1+e),tx=-ny,ty=nx,vt=o.vx*tx+o.vy*ty-R*o.wz,jt=Math.max(-MU_C*J,Math.min(MU_C*J,-vt*2/7));o.vx+=J*nx+jt*tx;o.vy+=J*ny+jt*ty;o.wz-=2.5/R*jt;{/* 垂直库边那份滚动被胶边刹掉、带反一点，顺着库边的留着 */const rn=-o.wx*ny+o.wy*nx,vt2=o.vx*nx+o.vy*ny,q=.10*vt2/R+.15*rn-rn;/* 实拍里滚着吃库，弹出来基本是不转的，滑一小段再滚起来 */o.wx+=-ny*q;o.wy+=nx*q}ev&&ev.push({t:"c",a:o.id,v:-vn})}
  if(o.x<-.2||o.x>W+.2||o.y<-.2||o.y>L+.2){/* 不该到这儿，当进最近的袋 */o.on=0;o.mv=0;ev&&ev.push({t:"p",a:o.id,p:0,v:0})}}
 return 1}
/* 打到停：给对手试打用 */
function run(T,B,ev,max=14){let n=0;const m=max/DT;while(n<m&&step(T,B,ev,DT))n++;return n*DT}
const clone=B=>B.map(o=>({...o}));
/* 摆球：红球 n 颗，几排就几排 */
function rack(n){const B=[mk(0,"w",W/2-.12,.60)],r=n===6?3:n===10?4:5;let i=1;const y0=SPOT.p[1]+2*R+.0008,d=2*R+.0006;for(let q=0;q<r;q++)for(let k=0;k<=q;k++)B.push(mk(i++,"r",W/2+(k-q/2)*d,y0+q*d*Math.sqrt(3)/2));for(const c of"ygnbpk")B.push(mk(c,c,...SPOT[c]));return B}
const P={W,L,R,DT,SPOT,table,mk,strike,step,run,clone,rack};if(typeof module!=="undefined")module.exports=P;else G.PH=P})(typeof window!=="undefined"?window:globalThis);
