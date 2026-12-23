/* ============ 特效：像素碎屑、烟、水花、飘字、冲击环 ============ */
const FX=[];
function fxAdd(o){FX.push(Object.assign({t:0,life:.5,vx:0,vy:0,gr:0,sz:2,c:"#fff",drag:0},o))}
function burst(x,y,n,o={}){for(let i=0;i<n;i++){const a=o.ang!=null?o.ang+rnd(-(o.spread||3.2),(o.spread||3.2)):rnd(0,6.283),sp=rnd(o.s0||40,o.s1||140);
 fxAdd({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,gr:o.gr==null?300:o.gr,life:rnd(o.l0||.25,o.l1||.6),sz:ri(o.z0||1,o.z1||3),c:pick(o.cols||["#fff"]),drag:o.drag||2,kind:o.kind||"sq"})}}
function smoke(x,y,n,c="#d9d2c6"){for(let i=0;i<n;i++)fxAdd({x:x+rnd(-4,4),y:y+rnd(-2,2),vx:rnd(-30,30),vy:rnd(-30,-6),life:rnd(.35,.7),sz:ri(3,6),c,kind:"puff",drag:3})}
function ring(x,y,r,c="#fff",life=.3,w=2){fxAdd({x,y,r0:2,r1:r,life,c,w,kind:"ring"})}
function pop(x,y,s,c="#fff",size=12){fxAdd({x,y,vy:-40,life:.7,txt:s,c,size,kind:"txt",drag:3})}
function splash(x,y,n=14){burst(x,y,n,{ang:-1.57,spread:.9,s0:60,s1:170,cols:["#e8f6ff","#bfe3f2","#8cc4dc"],gr:420,l0:.4,l1:.8,z0:1,z1:3})}
function fxUpdate(dt){for(let i=FX.length-1;i>=0;i--){const p=FX[i];p.t+=dt;if(p.t>=p.life){FX.splice(i,1);continue}
 p.vx*=1-Math.min(1,p.drag*dt);p.vy*=1-Math.min(1,p.drag*dt*.5);p.vy+=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}}
function fxDraw(){for(const p of FX){const k=p.t/p.life;
 if(p.kind==="ring"){g.strokeStyle=p.c;g.lineWidth=p.w;g.globalAlpha=1-k;g.beginPath();g.arc(Math.round(p.x),Math.round(p.y),lerp(p.r0,p.r1,easeOut(k)),0,7);g.stroke();g.globalAlpha=1;continue}
 if(p.kind==="txt"){txt(p.txt,p.x,p.y,{c:p.c,size:p.size,align:"center",thick:true});continue}
 if(p.kind==="puff"){const s=p.sz*(1+k*1.4);g.globalAlpha=(1-k)*.85;circ(p.x,p.y,s,p.c);g.globalAlpha=1;continue}
 const s=Math.max(1,Math.round(p.sz*(1-k*.6)));const m=Math.min(3.2,1+Math.hypot(p.vx,p.vy)*.012);g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(p.vy,p.vx));g.fillStyle=p.c;g.beginPath();g.ellipse(0,0,s*.62*m,s*.62,0,0,7);g.fill();g.restore()}}

/* 雨：三层，近处的雨更粗更快 */
const RAIN=[];for(let i=0;i<120;i++)RAIN.push({x:rnd(0,VW),y:rnd(0,VH),l:ri(0,2)});
function rainDraw(dt,wind=0,amt=1){g.globalAlpha=.55;for(let i=0;i<RAIN.length*amt;i++){const r=RAIN[i],sp=[260,340,430][r.l],len=[4,6,9][r.l];r.y+=sp*dt;r.x+=(wind*1.4-40-r.l*15)*dt;if(r.y>VH){r.y=-10;r.x=rnd(-20,VW+40)}if(r.x<-20)r.x+=VW+40;if(r.x>VW+40)r.x-=VW+40;
 g.strokeStyle=["#6f7a92","#9aa6bd","#c9d3e6"][r.l];g.lineWidth=r.l===2?1.4:1;g.beginPath();g.moveTo(Math.round(r.x),Math.round(r.y));g.lineTo(Math.round(r.x+(wind*.02-.18)*len),Math.round(r.y-len));g.stroke()}g.globalAlpha=1}
