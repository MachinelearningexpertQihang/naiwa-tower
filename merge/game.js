/* ===================== 奶蛙挤挤乐（3D 娃娃机） =====================
   两个一样的奶蛙团子碰在一起 → 合成更大的一级，一路合到「初始奶蛙」。
   - 画面是真 3D（three.js）：团子是印着角色的球，会滚、会弹、会被压扁
   - 玩法在一个很薄的「玻璃鱼缸」里，只需要左右瞄准，看得清
   - 物理：自己写的圆形碰撞（像推币机那样有质量、弹性、摩擦、滚动），8 个小步长，手机上稳
   - 安迪：偶尔掉下来的特殊团子，碰到谁就让谁直接升一级
   - 摇一摇：每局一次，把卡住的局面晃开；合出星空猫蛙再送一次 */
"use strict";
const $=s=>document.querySelector(s);
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,rnd=Math.random;

/* ---------- 进化链 ---------- */
const LV=[
 {n:"奶蛙蛋",r:0.57,c:"#FFD54A"},{n:"蓝耳鼠蛙",r:0.76,c:"#8EC5FF"},{n:"粉冠鸡蛙",r:0.97,c:"#FF9DB8"},{n:"薄荷猫蛙",r:1.17,c:"#8FE3BE"},
 {n:"红小魔",r:1.4,c:"#FF7A7A"},{n:"笑笑狗蛙",r:1.66,c:"#F2C46B"},{n:"奶茶杯蛙",r:1.93,c:"#E8C99A"},{n:"紫色思考蛙",r:2.25,c:"#C08AF0"},
 {n:"粉红大胖",r:2.6,c:"#FF8FB0"},{n:"星空猫蛙",r:2.99,c:"#5644B8"},{n:"初始奶蛙",r:3.45,c:"#FFC94A"}];
const ANDI={n:"安迪",r:1.02,c:"#FFFFFF"};
const TW=10.6,L=-TW/2,R=TW/2,DL=12.0,DROPY=13.3,G=34;

/* ---------- three.js ---------- */
const cv=$("#cv");
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
const scene=new THREE.Scene();
/* 背景：游戏厅——深紫色、远处一排排霓虹光斑 */
{const c=document.createElement("canvas");c.width=512;c.height=1024;const g=c.getContext("2d");const gr=g.createLinearGradient(0,0,0,1024);
 gr.addColorStop(0,"#3B1F5E");gr.addColorStop(.55,"#6A3B8C");gr.addColorStop(1,"#E58BB5");g.fillStyle=gr;g.fillRect(0,0,512,1024);
 let s7=9;const r7=()=>(s7=(s7*16807)%2147483647)/2147483647;
 for(let i=0;i<46;i++){const x=r7()*512,y=r7()*900,r=12+r7()*60,col=["255,120,200","120,220,255","255,230,120","180,140,255","255,255,255"][i%5];const rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,`rgba(${col},.55)`);rg.addColorStop(1,`rgba(${col},0)`);g.fillStyle=rg;g.fillRect(x-r,y-r,r*2,r*2)}
 scene.background=new THREE.CanvasTexture(c)}
const camera=new THREE.PerspectiveCamera(34,1,.1,200);
scene.add(new THREE.HemisphereLight(0xFFFFFF,0xB088D0,.78));
const key=new THREE.DirectionalLight(0xFFFFFF,.66);key.position.set(5,14,12);scene.add(key);
const fill=new THREE.DirectionalLight(0xFFD0EA,.3);fill.position.set(-8,4,6);scene.add(fill);

/* ===== 娃娃机 ===== */
const DEPTH=3.5,GH=16.2;
const pinkM=new THREE.MeshPhongMaterial({color:0xFF8FB8,shininess:60,specular:0x553344}),pinkD=new THREE.MeshPhongMaterial({color:0xE8679A,shininess:40}),
 creamM=new THREE.MeshPhongMaterial({color:0xFFF2E2,shininess:30}),metalM=new THREE.MeshPhongMaterial({color:0xD9DEE8,shininess:120,specular:0xFFFFFF}),goldM=new THREE.MeshPhongMaterial({color:0xFFD24A,shininess:90,specular:0xFFF0B0});
// 下面的机身柜子 + 前面的操作台
{const cab=new THREE.Mesh(new THREE.BoxGeometry(TW+1.6,7,DEPTH*2+1.6),pinkM);cab.position.set(0,-3.5,0);scene.add(cab);
 const panel=new THREE.Mesh(new THREE.BoxGeometry(TW+.4,5.6,.1),creamM);panel.position.set(0,-3.9,DEPTH+.81);scene.add(panel);
 const ledge=new THREE.Mesh(new THREE.BoxGeometry(TW+1.8,.5,1.6),pinkD);ledge.position.set(0,-.75,DEPTH+1.3);scene.add(ledge);
 const stick=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.8,10),metalM);stick.position.set(-2.4,-.1,DEPTH+1.3);scene.add(stick);
 const ball=new THREE.Mesh(new THREE.SphereGeometry(.32,18,12),new THREE.MeshPhongMaterial({color:0xFF3D6E,shininess:100,specular:0xFFFFFF}));ball.position.set(-2.4,.35,DEPTH+1.3);scene.add(ball);
 const btn=new THREE.Mesh(new THREE.CylinderGeometry(.5,.55,.25,24),new THREE.MeshPhongMaterial({color:0x48D1A0,shininess:90,specular:0xFFFFFF}));btn.position.set(2.2,-.38,DEPTH+1.3);scene.add(btn);
 const slot=new THREE.Mesh(new THREE.BoxGeometry(1.1,.18,.1),new THREE.MeshBasicMaterial({color:0x2A1830}));slot.position.set(0,-2.4,DEPTH+.88);scene.add(slot)}
// 柜子里：后墙（粉色波点）、地面（薄荷色绒布）
function dotTex(bg,dot,rep){const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.fillStyle=bg;g.fillRect(0,0,128,128);g.fillStyle=dot;for(const[x,y]of[[32,32],[96,96]]){g.beginPath();g.arc(x,y,13,0,TAU);g.fill()}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);return t}
const back=new THREE.Mesh(new THREE.PlaneGeometry(TW,GH),new THREE.MeshLambertMaterial({map:dotTex("#FFD3E4","#FFE9F1",[5,8])}));back.position.set(0,GH/2,-DEPTH);scene.add(back);
const felt=new THREE.Mesh(new THREE.PlaneGeometry(TW,DEPTH*2),new THREE.MeshLambertMaterial({map:dotTex("#9FE6CF","#B8F0DE",[6,3])}));felt.rotation.x=-Math.PI/2;felt.position.y=.005;scene.add(felt);
// 两侧玻璃 + 前玻璃 + 反光
const glassM=new THREE.MeshPhongMaterial({color:0xE6F8FF,transparent:true,opacity:.12,shininess:140,specular:0xFFFFFF,side:THREE.DoubleSide,depthWrite:false});
function glass(w,h,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glassM);m.position.set(x,y,z);m.rotation.y=ry||0;m.renderOrder=2;scene.add(m);return m}
glass(DEPTH*2,GH,-TW/2,GH/2,0,Math.PI/2);glass(DEPTH*2,GH,TW/2,GH/2,0,Math.PI/2);glass(TW,GH,0,GH/2,DEPTH);
const refM=new THREE.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.16,depthWrite:false});
for(const [x,w,o] of [[-3,1,.16],[-1.6,.32,.12],[3.6,.55,.1]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,GH*1.05),refM.clone());m.material.opacity=o;m.position.set(x,GH/2,DEPTH+.02);m.rotation.z=-.3;m.renderOrder=4;scene.add(m)}
// 四根粉色圆柱
for(const x of [-TW/2-.2,TW/2+.2])for(const z of [-DEPTH-.2,DEPTH+.2]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,GH+.2,18),pinkM);p.position.set(x,GH/2,z);scene.add(p)}
// 顶上的招牌：「奶蛙挤挤乐」+ 一圈会闪的小灯
const SIGN_H=2.4;
{const hb=new THREE.Mesh(new THREE.BoxGeometry(TW+1.6,SIGN_H,DEPTH*2+1.6),pinkM);hb.position.set(0,GH+SIGN_H/2,0);scene.add(hb);
 const c=document.createElement("canvas");c.width=1024;c.height=220;const g=c.getContext("2d");g.fillStyle="#FFF4FA";g.beginPath();g.roundRect?g.roundRect(8,8,1008,204,60):g.rect(8,8,1008,204);g.fill();
 g.font="bold 130px PX, 'PingFang SC', sans-serif";g.textAlign="center";g.textBaseline="middle";g.lineWidth=18;g.strokeStyle="#7A2E63";g.strokeText("奶蛙挤挤乐",512,118);g.fillStyle="#FF5C93";g.fillText("奶蛙挤挤乐",512,118);
 var signTex=new THREE.CanvasTexture(c);const sg=new THREE.Mesh(new THREE.PlaneGeometry(TW-.2,(TW-.2)*220/1024),new THREE.MeshBasicMaterial({map:signTex}));sg.position.set(0,GH+SIGN_H/2,DEPTH+.82);scene.add(sg)}
const BULBS=[];{const bg=new THREE.SphereGeometry(.13,10,8);const n=22;for(let i=0;i<n;i++){const t=i/n;let x,y;const w=TW+.9,h=SIGN_H-.35;const per=2*(w+h);let d=t*per;
  if(d<w){x=-w/2+d;y=h/2}else if((d-=w)<h){x=w/2;y=h/2-d}else if((d-=h)<w){x=w/2-d;y=-h/2}else{d-=w;x=-w/2;y=-h/2+d}
  const m=new THREE.Mesh(bg,new THREE.MeshBasicMaterial({color:0xFFE680}));m.position.set(x,GH+SIGN_H/2+y,DEPTH+.86);scene.add(m);BULBS.push(m)}}
function bulbTick(now){const k=Math.floor(now/180);BULBS.forEach((b,i)=>b.material.color.setHex((i+k)%3===0?0xFFFFFF:(i+k)%3===1?0xFFE680:0xFF8FC8))}
// 爪子轨道
const rail=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,TW,10),metalM);rail.rotation.z=Math.PI/2;rail.position.set(0,GH-.35,0);scene.add(rail);
// 危险线
const dline=new THREE.Group();{const dm=new THREE.MeshBasicMaterial({color:0xFF4D6A,transparent:true,opacity:.55,depthWrite:false});for(let x=-TW/2+.2;x<TW/2;x+=.6){const d=new THREE.Mesh(new THREE.PlaneGeometry(.34,.1),dm);d.position.set(x+.17,0,0);dline.add(d)}dline.position.set(0,DL,DEPTH+.03);dline.renderOrder=5;scene.add(dline);dline.material=dm}

/* ===== 机械爪：滑车在轨道上走，绳子吊着爪头，三根爪指会张开、合上 ===== */
const CLAW={x:0,open:0,openT:0,carr:null,cable:null,head:null,fingers:[],sc:1};
{const carr=new THREE.Mesh(new THREE.BoxGeometry(.9,.42,.7),metalM);scene.add(carr);CLAW.carr=carr;
 const cable=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1,8),new THREE.MeshPhongMaterial({color:0x555566}));scene.add(cable);CLAW.cable=cable;
 const head=new THREE.Group();const hb=new THREE.Mesh(new THREE.CylinderGeometry(.42,.5,.5,20),goldM);head.add(hb);const dome=new THREE.Mesh(new THREE.SphereGeometry(.42,18,10,0,TAU,0,Math.PI/2),goldM);dome.position.y=.25;head.add(dome);
 for(let i=0;i<3;i++){const piv=new THREE.Group();piv.rotation.y=i/3*TAU+Math.PI/6;const arm=new THREE.Group();arm.position.set(.36,-.2,0);
  const fingM=new THREE.MeshPhongMaterial({color:0x7E8496,shininess:100,specular:0xFFFFFF});const up=new THREE.Mesh(new THREE.BoxGeometry(.13,1.0,.16),fingM);up.position.set(0,-.5,0);arm.add(up);
  const tip=new THREE.Mesh(new THREE.BoxGeometry(.13,.5,.16),fingM);tip.position.set(-.14,-1.15,0);tip.rotation.z=.6;arm.add(tip);piv.add(arm);head.add(piv);CLAW.fingers.push(arm)}
 scene.add(head);CLAW.head=head}
function clawTick(dt,now){const tx=held?held.x:CLAW.x;CLAW.speed=Math.abs(tx-CLAW.x)/Math.max(dt,1e-3);CLAW.x=tx;
 const tOpen=held?0:1;CLAW.open+=(tOpen-CLAW.open)*Math.min(1,dt*14);
 const r=held?held.r:CLAW.lastR||.6;CLAW.lastR=r;const sc=clamp(1.05+r*.4,1.25,2.0);CLAW.sc+=(sc-CLAW.sc)*Math.min(1,dt*8);
 const headY=DROPY+r*.85+.75*CLAW.sc+Math.sin(now/260)*.05;
 CLAW.carr.position.set(CLAW.x,GH-.35,0);CLAW.head.position.set(CLAW.x,headY,0);CLAW.head.scale.setScalar(CLAW.sc);
 const top=GH-.55,len=Math.max(.05,top-(headY+.45*CLAW.sc));CLAW.cable.scale.y=len;CLAW.cable.position.set(CLAW.x,headY+.45*CLAW.sc+len/2,0);
 for(const f of CLAW.fingers)f.rotation.z=-.12+CLAW.open*.75;SFX.motor(CLAW.speed)}

const guide=new THREE.Mesh(new THREE.PlaneGeometry(.06,1),new THREE.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.55}));guide.position.z=-.2;scene.add(guide);

/* 团子：球 + 印在正面的角色（贴图画在球的正面），滚起来脸会跟着转 */
const SPH=new THREE.SphereGeometry(1,40,28);
const SHG=new THREE.CircleGeometry(1,28),SHM=new THREE.MeshBasicMaterial({color:0x5A3A20,transparent:true,opacity:.22,depthWrite:false});
function ballTex(img,col){const c=document.createElement("canvas");c.width=1024;c.height=512;const g=c.getContext("2d");g.fillStyle=col;g.fillRect(0,0,1024,512);
 const gr=g.createRadialGradient(256,240,10,256,240,260);gr.addColorStop(0,"rgba(255,255,255,.12)");gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(0,0,1024,512);
 if(img&&img.width){const h=400,w=Math.min(460,h*img.width/img.height),hh=w*img.height/img.width;g.drawImage(img,256-w/2,252-hh/2,w,hh)}
 const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
const MAT=[],IMGS=[];let ANDI_MAT=null;
function loadImg(src){return new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src})}
/* 1.0 起：每一级就是角色本身（裁掉透明边的原图），不再是印着角色的球 */
const PLANE=new THREE.PlaneGeometry(1,1),CMAT=[],CSZ=[];let ANDI_CM=null,ANDI_SZ=null;
function charMat(img){const c=document.createElement("canvas"),g0=c.getContext("2d");c.width=img.width;c.height=img.height;g0.drawImage(img,0,0);
 const d=g0.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 const w=x1-x0+1,h=y1-y0+1,t=document.createElement("canvas");t.width=w;t.height=h;t.getContext("2d").drawImage(c,x0,y0,w,h,0,0,w,h);
 const tex=new THREE.CanvasTexture(t);tex.anisotropy=4;const a=w/h,D=2.45;
 return{mat:new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.45}),sz:a>=1?[D,D/a]:[D*a,D]}}
async function loadAll(){const ims=await Promise.all(LV.map((l,i)=>loadImg(`img/l${i+1}.png`)));const ai=await loadImg("img/andi.png");
 LV.forEach((l,i)=>{IMGS[i]=ims[i];const c=charMat(ims[i]);CMAT[i]=c.mat;CSZ[i]=c.sz});
 {const c=charMat(ai);ANDI_CM=c.mat;ANDI_SZ=c.sz}
 $("#chain").innerHTML=LV.map((l,i)=>`<i style="background-image:url(img/l${i+1}.png);--c:${l.c}55" title="${l.n}"></i>`).join("")}

/* ---------- 物理 ---------- */
let balls=[],uid=0;
function mkBall(lv,x,y,andi){const r=andi?ANDI.r:LV[lv].r;const o=new THREE.Object3D(),m=new THREE.Mesh(PLANE,andi?ANDI_CM:CMAT[lv]);const sz=andi?ANDI_SZ:CSZ[lv];m.scale.set(sz[0],sz[1],1);o.add(m);scene.add(o);const sh=new THREE.Mesh(SHG,SHM);sh.rotation.x=-Math.PI/2;scene.add(sh);
 const b={id:uid++,lv,andi:!!andi,x,y,vx:0,vy:0,r,m:r*r,ang:0,av:0,age:0,dead:false,o,mesh:m,sh,sq:0,sqT:9,sqA:0,grow:1,sw:0,px:x,z:-(andi?0:lv)*.035-(uid%9)*.004};upd3(b);balls.push(b);return b}
function kill(b){b.dead=true;scene.remove(b.o);scene.remove(b.sh)}
function upd3(b){const s=b.r*b.grow;b.o.position.set(b.x,b.y,b.z);{const k=Math.max(.25,1-(b.y-b.r)/9)*b.r*b.grow;b.sh.position.set(b.x+.15,.02,.25);b.sh.scale.set(k,k*.55,1);b.sh.material=SHM}
 const t=b.sqT,a=b.sq*Math.cos(t*28)*Math.exp(-t*7),br=1+.028*Math.sin(performance.now()/330+b.id*1.7);
 if(b.held){b.sw=lerp(b.sw,clamp(-(b.x-b.px)*2.2,-.5,.5),.18);b.px=b.x}
 const tilt=b.held?b.sw:clamp(Math.sin(b.ang)*.38,-.45,.45);   // 滚的时候左右歪着晃，不会倒立
 b.o.rotation.z=b.sqA;b.o.scale.set(s*(1+a*.9),s*(1-a)*br,1);b.mesh.rotation.set(0,0,tilt-b.sqA)}
function hit(b,nx,ny,sp,floor){if(sp<2.2)return;if(state==='play'){if(floor)SFX.thud(b.r,sp);else SFX.squish(b.r,sp);if(sp>9&&!b.held&&Math.random()<.35)emote(b)}const k=clamp(sp*.022,0,.22);if(k>b.sq*Math.exp(-b.sqT*7)){b.sq=k;b.sqT=0;b.sqA=Math.atan2(ny,nx)}}
let merges=[];
function step(h){
 for(const b of balls){if(b.dead||b.held)continue;b.age+=h;b.vy-=G*h;b.vx*=1-.25*h;b.vy*=1-.05*h;b.x+=b.vx*h;b.y+=b.vy*h;b.ang+=b.av*h;b.av*=1-1.5*h;b.sqT+=h;if(b.grow<1)b.grow=Math.min(1,b.grow+h*5)}
 for(let it=0;it<3;it++){
  for(const b of balls){if(b.dead||b.held)continue;const r=b.r;
   if(b.x-r<L){b.x=L+r;if(b.vx<0){hit(b,1,0,-b.vx);b.vx*=-.18}}
   if(b.x+r>R){b.x=R-r;if(b.vx>0){hit(b,-1,0,b.vx);b.vx*=-.18}}
   if(b.y-r<0){b.y=r;if(b.vy<0){hit(b,0,1,-b.vy,1);b.vy*=-.22}b.vx*=1-6*h;b.av=lerp(b.av,-b.vx/r,.35)}}
  for(let i=0;i<balls.length;i++){const a=balls[i];if(a.dead||a.held)continue;
   for(let j=i+1;j<balls.length;j++){const b=balls[j];if(b.dead||b.held)continue;
    const dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r;if(dx*dx+dy*dy>=rr*rr)continue;const d=Math.sqrt(dx*dx+dy*dy)||1e-4,nx=dx/d,ny=dy/d,ov=rr-d;
    // 合成 / 安迪
    if(a.andi!==b.andi){const t=a.andi?b:a,an=a.andi?a:b;if(an.age>.05){merges.push({andi:an,t});an.dead=true;continue}}
    else if(!a.andi&&a.lv===b.lv&&a.age>.04&&b.age>.04){merges.push({a,b});a.dead=b.dead=true;continue}
    const ma=a.m,mb=b.m,tm=ma+mb;a.x-=nx*ov*mb/tm;a.y-=ny*ov*mb/tm;b.x+=nx*ov*ma/tm;b.y+=ny*ov*ma/tm;
    const rvx=b.vx-a.vx,rvy=b.vy-a.vy,vn=rvx*nx+rvy*ny;
    if(vn<0){const e=.3,jn=-(1+e)*vn/(1/ma+1/mb);a.vx-=jn*nx/ma;a.vy-=jn*ny/ma;b.vx+=jn*nx/mb;b.vy+=jn*ny/mb;hit(a,-nx,-ny,-vn);hit(b,nx,ny,-vn)}
    // 摩擦 + 滚动
    const tx=-ny,ty=nx,vt=rvx*tx+rvy*ty+(a.av*a.r+b.av*b.r);const f=vt*.18;
    a.vx+=tx*f*mb/tm;a.vy+=ty*f*mb/tm;b.vx-=tx*f*ma/tm;b.vy-=ty*f*ma/tm;a.av-=vt*.12/a.r;b.av-=vt*.12/b.r}}}
 balls=balls.filter(b=>!b.dead||(scene.remove(b.o),scene.remove(b.sh),false))}

/* ---------- 合成 ---------- */
let warnCd=0,score=0,best=0,maxLv=0,combo=0,comboT=0,state="play",dangerT=0,shakes=1,drops=0,andiAt=20,camShake=0;
let SAVE={best:0,games:0,followed:0,dex:[0],mute:0};try{Object.assign(SAVE,JSON.parse(localStorage.getItem("naiwa-merge")||"{}"))}catch(e){}best=SAVE.best||0;
function save(){SAVE.best=best;try{localStorage.setItem("naiwa-merge",JSON.stringify(SAVE))}catch(e){}}
const TRI=n=>n*(n+1)/2;
function doMerges(){for(const m of merges){
 if(m.andi){const t=m.t;if(t.dead)continue;burst(m.andi.x,m.andi.y,"#FFFFFF",18,1);voice("andi",.7);
  if(t.lv<LV.length-1){const nb=mkBall(t.lv+1,t.x,t.y+.1,false);nb.vx=t.vx;nb.vy=3;nb.grow=.55;kill(t);addScore(TRI(t.lv+2),nb);reach(t.lv+1);say(`安迪摸了摸${LV[t.lv].n}，它变成了${LV[t.lv+1].n}！`)}
  else{addScore(500,t);say("安迪抱了抱初始奶蛙，+500！")}continue}
 const{a,b}=m;const tm=a.m+b.m,x=(a.x*a.m+b.x*b.m)/tm,y=(a.y*a.m+b.y*b.m)/tm,lv=a.lv;
 shock(x,y,LV[lv].r,lv);burst(x,y,LV[lv].c,10+lv*3,LV[lv].r);ring(x,y,LV[Math.min(lv+1,LV.length-1)].r,LV[Math.min(lv+1,LV.length-1)].c);
 if(lv===LV.length-1){addScore(2000,{x,y});banner("两只初始奶蛙合体！","+2000");voice("laugh3");camShake=.6;continue}
 const nb=mkBall(lv+1,x,y,false);nb.vx=(a.vx*a.m+b.vx*b.m)/tm;nb.vy=Math.max(2,(a.vy*a.m+b.vy*b.m)/tm+2);nb.grow=.6;
 combo=comboT>0?combo+1:1;comboT=1.2;
 addScore(TRI(lv+2)*(combo>1?combo:1),nb);reach(lv+1);pop(lv+1);
 if(combo>=2)showCombo(combo);
 if(lv+1===LV.length-1){banner("初始奶蛙登场！","挤出最大的奶蛙啦");voice("laugh3");camShake=.5}
 else if(lv+1>=7||combo>=3)voice(["laugh1","laugh2","laugh3"][Math.min(2,Math.floor((lv+combo)/4))],.7)}
 merges=[]}
function reach(lv){if(!SAVE.dex.includes(lv)){SAVE.dex.push(lv);save();if(lv>=1)newCard(lv)}if(lv>maxLv){maxLv=lv;if(lv===9){shakes++;$("#shakeN").textContent=shakes;$("#shake").disabled=false;say("合出星空猫蛙！送你一次摇一摇～")}}drawChain()}
function drawChain(){[...$("#chain").children].forEach((e,i)=>{e.classList.toggle("got",i<=maxLv);e.classList.toggle("max",i===maxLv)});$("#evoMax").textContent="最大："+LV[maxLv].n;$("#evoN").textContent=(maxLv+1)+"/"+LV.length}
function addScore(n,at){score+=n;$("#score").textContent=score;if(at)floatTxt(at.x,at.y,"+"+n)}

/* ---------- 掉落 ---------- */
let cur=0,nxt=0,aimX=0,cd=0,held=null;
function rollLv(){if(++drops>=andiAt){andiAt=drops+18+Math.floor(rnd()*10);return -1}const w=[.3,.27,.22,.14,.07],top=Math.min(4,1+Math.floor(maxLv/2));let s=0;for(let i=0;i<=top;i++)s+=w[i];let r=rnd()*s;for(let i=0;i<=top;i++){r-=w[i];if(r<=0)return i}return 0}
function newHeld(){const lv=cur;held=mkBall(lv<0?0:lv,aimX,DROPY,lv<0);held.held=true;held.age=-99;held.grow=.5;showNext();if(state==="play")SFX.ding()}
function showNext(){$("#next").innerHTML=`<img src="${nxt<0?"img/andi.png":`img/l${nxt+1}.png`}" alt="">`}
function drop(){if(state!=="play"||!held||cd>0)return;SFX.click();held.held=false;held.age=0;held.vy=-2;held=null;cd=.55;blip(520,.05,"triangle",.06);if(cur<0)say("安迪下去了！碰到谁，谁就升一级～");cur=nxt;nxt=rollLv();setTimeout(()=>{if(state==="play")newHeld()},300);hideTip()}

/* ---------- 输入 ---------- */
function toWorldX(cx){const r=cv.getBoundingClientRect(),ndc=((cx-r.left)/r.width)*2-1;const v=new THREE.Vector3(ndc,0,.5).unproject(camera);const dir=v.sub(camera.position).normalize();const t=(0-camera.position.z)/dir.z;return camera.position.x+dir.x*t}
let down=false;
cv.addEventListener("pointerdown",e=>{audio();down=true;aimX=toWorldX(e.clientX)});
cv.addEventListener("pointermove",e=>{if(down||e.pointerType==="mouse")aimX=toWorldX(e.clientX)});
addEventListener("pointerup",e=>{if(!down)return;down=false;aimX=toWorldX(e.clientX);drop()});
$("#shake").onclick=()=>{audio();if(state!=="play"||shakes<=0)return;shakes--;$("#shakeN").textContent=shakes;$("#shake").disabled=shakes<=0;camShake=.5;voice("gaga",.6);
 for(const b of balls)if(!b.held){b.vy+=7+rnd()*5;b.vx+=(rnd()-.5)*7;b.av+=(rnd()-.5)*8}say("摇摇摇！")};
$("#again").onclick=()=>{audio();gateThen(restart)};

/* ---------- 特效：碎屑、飘字、连合、横幅 ---------- */
const PN=400,pPos=new Float32Array(PN*3),pCol=new Float32Array(PN*3),parts=[];
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute("position",new THREE.BufferAttribute(pPos,3));pGeo.setAttribute("color",new THREE.BufferAttribute(pCol,3));
const pts=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.22,vertexColors:true,transparent:true,depthWrite:false}));pts.frustumCulled=false;scene.add(pts);
function burst(x,y,col,n,r){const c=new THREE.Color(col);for(let i=0;i<n;i++){if(parts.length>=PN)parts.shift();const a=rnd()*TAU,s=3+rnd()*6;parts.push({x:x+Math.cos(a)*r*.6,y:y+Math.sin(a)*r*.6,z:r*.5,vx:Math.cos(a)*s,vy:Math.sin(a)*s+3,t:.5+rnd()*.4,c:rnd()<.35?new THREE.Color(1,1,1):c})}}
function toScreen(x,y){const v=new THREE.Vector3(x,y,0).project(camera),r=cv.getBoundingClientRect();return{x:(v.x+1)/2*r.width,y:(1-v.y)/2*r.height}}
function floatTxt(x,y,t){const p=toScreen(x,y),e=document.createElement("b");e.textContent=t;e.style.cssText=`position:absolute;left:${p.x}px;top:${p.y}px;transform:translate(-50%,-50%);font-size:20px;color:#fff;-webkit-text-stroke:4px #6B3A7A;paint-order:stroke fill;pointer-events:none;transition:transform .8s ease-out,opacity .8s;font-weight:normal;z-index:3`;$("#app").appendChild(e);requestAnimationFrame(()=>{e.style.transform="translate(-50%,-180%)";e.style.opacity="0"});setTimeout(()=>e.remove(),850)}
let cT=0;function showCombo(n){const e=$("#combo");e.textContent=`连合 ×${n}！`;e.classList.remove("on");void e.offsetWidth;e.classList.add("on");cT=1}
function banner(a,b){const e=$("#combo");e.innerHTML=`${a}<small style="display:block;font-size:18px;-webkit-text-stroke:4px #6B3A7A;text-align:center">${b}</small>`;e.classList.remove("on");void e.offsetWidth;e.classList.add("on");cT=2}
let sayT=0;function say(t){$("#say").textContent=t;$("#andiTip").style.opacity=1;sayT=3.2}
function hideTip(){}

/* ---------- 声音 ---------- */
let AC=null;const VB={};
function audio(){if(AC){if(AC.state==="suspended")AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();for(const k of Object.keys(window.__PV||{})){const b=Uint8Array.from(atob(__PV[k]),c=>c.charCodeAt(0)).buffer;AC.decodeAudioData(b,d=>VB[k]=d,()=>{})}}catch(e){}}
function voice(k,v){if(!AC||!VB[k])return;const s=AC.createBufferSource();s.buffer=VB[k];const g=AC.createGain();g.gain.value=v||.8;s.connect(g).connect(AC.destination);s.start()}
function blip(f,d,type,v){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type||"square";o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v||.05,t);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}
function pop(lv){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type="sine";const f=300+lv*70;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*2.2,t+.09);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0005,t+.18);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.2)}
document.addEventListener("visibilitychange",()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
/* ===== 拟真音效：碰撞「啵叽」按大小变音高、按力度变音量；落地闷响；爪子电机、咔哒、叮 ===== */
const SFX={n:0,nT:0,motorO:null,motorG:null,
 ok(){return AC&&!(typeof SAVE!=="undefined"&&SAVE.mute)},
 budget(){const t=performance.now();if(t-this.nT>100){this.nT=t;this.n=0}return ++this.n<=4},
 noise(){if(this._nb)return this._nb;const b=AC.createBuffer(1,AC.sampleRate*.4,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return this._nb=b},
 squish(r,sp){if(!this.ok()||sp<2.5||!this.budget())return;const t=AC.currentTime,v=clamp(sp/22,.03,.22),f=clamp(900/Math.pow(r,.8),160,900)*(.9+Math.random()*.2);
  const o=AC.createOscillator(),g=AC.createGain();o.type="sine";o.frequency.setValueAtTime(f*1.35,t);o.frequency.exponentialRampToValueAtTime(f*.62,t+.11);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.16);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.18);
  const n=AC.createBufferSource();n.buffer=this.noise();const bp=AC.createBiquadFilter();bp.type="bandpass";bp.frequency.value=f*2;bp.Q.value=1.2;const ng=AC.createGain();ng.gain.setValueAtTime(v*.5,t);ng.gain.exponentialRampToValueAtTime(.0004,t+.06);n.connect(bp).connect(ng).connect(AC.destination);n.start(t,Math.random()*.3,.08)},
 thud(r,sp){if(!this.ok()||sp<3||!this.budget())return;const t=AC.currentTime,v=clamp(sp/18,.04,.3);const n=AC.createBufferSource();n.buffer=this.noise();const lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.value=clamp(500/r,120,500);const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.18);n.connect(lp).connect(g).connect(AC.destination);n.start(t,Math.random()*.2,.2);
  const o=AC.createOscillator(),og=AC.createGain();o.type="sine";o.frequency.setValueAtTime(clamp(160/r,60,180),t);o.frequency.exponentialRampToValueAtTime(40,t+.15);og.gain.setValueAtTime(v*.8,t);og.gain.exponentialRampToValueAtTime(.0004,t+.16);o.connect(og).connect(AC.destination);o.start(t);o.stop(t+.17)},
 click(){if(!this.ok())return;const t=AC.currentTime;for(const[f,d,dl]of[[2400,.03,0],[1500,.04,.05]]){const o=AC.createOscillator(),g=AC.createGain();o.type="square";o.frequency.value=f;g.gain.setValueAtTime(.05,t+dl);g.gain.exponentialRampToValueAtTime(.0004,t+dl+d);o.connect(g).connect(AC.destination);o.start(t+dl);o.stop(t+dl+d+.01)}},
 ding(){if(!this.ok())return;const t=AC.currentTime;for(const[f,dl]of[[1320,0],[1760,.07]]){const o=AC.createOscillator(),g=AC.createGain();o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(.07,t+dl);g.gain.exponentialRampToValueAtTime(.0004,t+dl+.25);o.connect(g).connect(AC.destination);o.start(t+dl);o.stop(t+dl+.27)}},
 boom(lv){if(!this.ok())return;const t=AC.currentTime,v=.1+lv*.02;const n=AC.createBufferSource();n.buffer=this.noise();const lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.setValueAtTime(1800,t);lp.frequency.exponentialRampToValueAtTime(200,t+.3);const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+.35);n.connect(lp).connect(g).connect(AC.destination);n.start(t,0,.38)},
 motor(sp){if(!AC)return;if(!this.motorO){this.motorO=AC.createOscillator();this.motorO.type="sawtooth";this.motorO.frequency.value=70;const lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.value=420;this.motorG=AC.createGain();this.motorG.gain.value=0;this.motorO.connect(lp).connect(this.motorG).connect(AC.destination);this.motorO.start()}
  const on=this.ok()&&state==="play"&&sp>.3,target=on?clamp(sp*.004,0,.05):0;this.motorG.gain.setTargetAtTime(target,AC.currentTime,.05);this.motorO.frequency.setTargetAtTime(60+clamp(sp,0,30)*2.5,AC.currentTime,.05)}};

/* ---------- 一局 ---------- */
function gameOver(){state="over";$("#over").hidden=false;$("#oScore").textContent=score;SAVE.games=(SAVE.games||0)+1;LB.submit(score);
 if(score>best){best=score;$("#oBest").textContent="新纪录！";}else $("#oBest").textContent="最高 "+best;save();
 $("#oMax").textContent="这局最大："+LV[maxLv].n;$("#best").textContent="最高 "+best;voice("laugh2")}
function restart(){for(const b of balls){scene.remove(b.o);scene.remove(b.sh)}balls=[];merges=[];score=0;maxLv=0;combo=0;dangerT=0;shakes=1;drops=0;andiAt=20;state="play";$("#over").hidden=true;$("#score").textContent=0;$("#shakeN").textContent="1";$("#shake").disabled=false;drawChain();
 cur=0;nxt=rollLv();aimX=0;if(held){scene.remove(held.o);scene.remove(held.sh)}held=null;newHeld();say("两个一样的碰在一起，就会合成更大的！")}

/* ---------- 镜头 ---------- */
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;
 const vf=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));const needW=(TW+2.4)/2,needH=(GH+SIGN_H+1.6)/2;   // 鱼缸 + 上下给界面留的位置
 const top=96/h,bot=104/h;const hFrac=1-top-bot;const dH=needH/(vf*hFrac),dW=needW/(vf*camera.aspect);const d=Math.max(dH,dW);
 const cy=(GH+SIGN_H)/2-.2+(top-bot)*vf*d;camera.position.set(0,cy+d*.22,d);camera.lookAt(0,cy-.4,0);camera.updateProjectionMatrix();camBase.copy(camera.position)}
const camBase=new THREE.Vector3();addEventListener("resize",resize);

/* ---------- 主循环 ---------- */
let last=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.033,(now-last)/1000);last=now;
 if(state==="play"||state==="title"){const n=8;for(let i=0;i<n;i++){if(held){held.x=clamp(aimX,L+held.r,R-held.r);held.y=DROPY;held.vx=held.vy=0}step(dt/n);doMerges()}
  if(cd>0)cd-=dt;if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  if(state==="play"){let over=false,near=false;for(const b of balls){if(b.held)continue;if(b.age>1.2&&b.y+b.r>DL)over=true;if(b.age>1.2&&b.y+b.r>DL-1.6)near=true}dangerT=over?dangerT+dt:Math.max(0,dangerT-dt*2);if(dangerT>2.6)gameOver();
   if(near&&warnCd<=0){warnCd=12;say("要满啦！快合掉上面的团子！");voice("gaga",.5)}warnCd-=dt}
  else titleTick(dt)}
 else for(const b of balls){b.sqT+=dt}
 fxTick(dt);
 for(const b of balls){if(b.held&&b.grow<1)b.grow=Math.min(1,b.grow+dt*5);upd3(b)}
 if(held&&state==='play'){guide.visible=true;guide.position.x=held.x;const h=DROPY-held.r;guide.scale.y=h;guide.position.y=h/2}else guide.visible=false;
 clawTick(dt,now);bulbTick(now);
 dline.material.opacity=dangerT>0?.55+.45*Math.sin(now/80):.4;
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t-=dt;if(p.t<=0){parts.splice(i,1);continue}p.vy-=18*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 for(let i=0;i<PN;i++){const p=parts[i];if(p){pPos[i*3]=p.x;pPos[i*3+1]=p.y;pPos[i*3+2]=p.z;pCol[i*3]=p.c.r;pCol[i*3+1]=p.c.g;pCol[i*3+2]=p.c.b}else pPos[i*3+1]=-99}
 pGeo.attributes.position.needsUpdate=pGeo.attributes.color.needsUpdate=true;
 if(camShake>0){camShake-=dt;camera.position.set(camBase.x+(rnd()-.5)*camShake*.6,camBase.y+(rnd()-.5)*camShake*.6,camBase.z)}else camera.position.copy(camBase);
 if(cT>0){cT-=dt;if(cT<=0)$("#combo").classList.remove("on")}
 if(sayT>0){sayT-=dt;if(sayT<=0)$("#andiTip").style.opacity=0}
 renderer.render(scene,camera)}

loadAll().then(()=>{resize();$("#best").textContent="最高 "+best;toTitle();requestAnimationFrame(frame)});

/* ===================== 0.2 ===================== */
/* 合成光环：一圈彩色的环从合成的地方扩散开 */
const RINGS=[];const RING_G=new THREE.RingGeometry(.82,1,40);
function ring(x,y,r,col){const m=new THREE.Mesh(RING_G,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9,depthWrite:false}));m.position.set(x,y,r*.8+.2);m.scale.setScalar(r*.8);scene.add(m);RINGS.push({m,t:0,r})}
function fxTick(dt){for(let i=RINGS.length-1;i>=0;i--){const g=RINGS[i];g.t+=dt;const k=g.t/.45;g.m.scale.setScalar(g.r*(.8+k*1.2));g.m.material.opacity=.9*(1-k);if(k>=1){scene.remove(g.m);g.m.material.dispose();RINGS.splice(i,1)}}}

/* 第一次合出某一级：弹出「新奶蛙！」卡片 */
let ncT=0;function newCard(lv){const c=$("#newCard");$("#ncImg").src=`img/l${lv+1}.png`;$("#ncLv").textContent=`新奶蛙！第 ${lv+1} 级`;$("#ncName").textContent=LV[lv].n;c.hidden=false;c.style.animation="none";void c.offsetWidth;c.style.animation="";clearTimeout(ncT);ncT=setTimeout(()=>c.hidden=true,1900);voice(lv>=6?"laugh2":"laugh1",.6)}

/* 标题页：背景里团子自己往下掉、自己合成 */
let tDrop=0;
function toTitle(){for(const b of balls){scene.remove(b.o);scene.remove(b.sh)}balls=[];if(held){scene.remove(held.o);scene.remove(held.sh);held=null}state="title";$("#over").hidden=true;$("#title").classList.remove("hide");
 $("#tBest").textContent=best?`最高分 ${best} · 已收集 ${SAVE.dex.length}/11 种奶蛙`:"第一次玩？试试看能合到第几级～";drawChain()}
function titleTick(dt){tDrop-=dt;if(tDrop<=0){tDrop=.75;const lv=Math.floor(rnd()*rnd()*5);const b=mkBall(lv,L+1+rnd()*(TW-2),DROPY,false);b.vy=-2}
 if(balls.some(b=>b.y+b.r>DL-1)){for(const b of balls){burst(b.x,b.y,LV[b.lv].c,6,b.r);scene.remove(b.o);scene.remove(b.sh)}balls=[]}}
$("#start").onclick=()=>{audio();music.start();$("#title").classList.add("hide");restart()};
$("#oHome").onclick=()=>{audio();toTitle()};

/* 第二局起要关注作者（和其他奶蛙游戏一样；不在 B站 里打开时直接放行） */
function gateThen(go){if(SAVE.games>=1&&!SAVE.followed&&window.FOLLOW_GATE){FOLLOW_GATE({title:"关注作者，开始下一局",desc:"关注 {who}，<br>奶蛙挤挤乐就能一直玩！",ok:()=>{SAVE.followed=1;save();go()},no:()=>{}})}else go()}
{const st=$("#start").onclick;$("#start").onclick=()=>gateThen(st)}

/* 图鉴 */
function modal(t,html){$("#mTitle").textContent=t;$("#mBody").innerHTML=html;$("#modal").hidden=false}
$("#mX").onclick=()=>{$("#modal").hidden=true};$("#modal").onclick=e=>{if(e.target.id==="modal")$("#modal").hidden=true};
function dex(){modal(`奶蛙图鉴 ${SAVE.dex.length}/11`,`<div class="dex">${LV.map((l,i)=>{const got=SAVE.dex.includes(i);return`<div class="${got?"":"no"}"><img src="img/l${i+1}.png" alt=""><small>第 ${i+1} 级</small><b>${got?l.n:"？？？"}</b></div>`}).join("")}</div>`)}
$("#tDex").onclick=()=>{audio();dex()};$("#chain").onclick=()=>{audio();dex()};

/* B站 排行榜：board 1 = 历史最高分 */
const LB={ok(){return !!(window.toy&&toy.getRankList&&toy.submitScore)},to(p,ms){return Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))])},
 submit(v){if(!this.ok()||!(v>0))return;this.to(toy.submitScore({board:1,score:Math.floor(v)}),10000).catch(()=>{})},
 async show(){modal("排行榜",`<p class="rkTip">正在读取……</p>`);if(!this.ok()){$("#mBody").innerHTML=`<p class="rkTip">在 B站 App 里打开<br>就能看到全站排行榜啦</p>`;return}
  try{const L=await this.to(toy.getRankList({board:1,period:"all",limit:50}),8000)||[];let me=null;try{me=toy.getMyRank?await this.to(toy.getMyRank({board:1,period:"all"}),6000):null}catch(e){}
   const esc=t=>String(t||"奶蛙").replace(/[<>&"]/g,"").slice(0,12);
   $("#mBody").innerHTML=(L.length?L.map((r,i)=>`<div class="rk"><i>${r.rank||i+1}</i><span>${esc(r.nickname)}</span><em>${r.score}</em></div>`).join(""):`<p class="rkTip">还没有人上榜，<br>你来当第一名吧！</p>`)+(me&&me.score?`<div class="rk me"><i>${me.rank||"-"}</i><span>我</span><em>${me.score}</em></div>`:"")}
  catch(e){$("#mBody").innerHTML=`<p class="rkTip">排行榜暂时打不开，等一下再试</p>`}}};
$("#tRank").onclick=()=>{audio();LB.show()};$("#oRank").onclick=()=>{audio();LB.show()};

/* 背景音乐：一段轻快的小曲（代码合成，不占包体） */
const music={on:false,t:0,step:0,timer:0,
 start(){if(SAVE.mute||!AC||this.on)return;this.on=true;this.t=AC.currentTime+.1;this.step=0;this.timer=setInterval(()=>this.sched(),100)},
 stop(){this.on=false;clearInterval(this.timer)},
 sched(){if(!AC||document.hidden)return;const bpm=112,sp=60/bpm/2;
  const C=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]],MEL=[72,74,76,79,76,74,72,69, 72,74,76,74,72,69,67,69, 65,67,69,72,69,67,65,64, 67,69,71,74,71,69,67,62];
  while(this.t<AC.currentTime+.4){const s=this.step,bar=Math.floor(s/8)%4,ch=C[bar];
   if(s%8===0)for(const n of ch)this.note(n-12,sp*7.5,.035,"triangle");
   if(s%2===0)this.note(ch[0]-24,sp*1.6,.06,"sine");
   const m=MEL[s%32];if(s%32<28||s%2===0)this.note(m,sp*.9,.03,"square");
   this.t+=sp;this.step++}},
 note(n,d,v,type){const f=440*Math.pow(2,(n-69)/12),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,this.t);g.gain.linearRampToValueAtTime(v,this.t+.01);g.gain.exponentialRampToValueAtTime(.0005,this.t+d);o.connect(g).connect(AC.destination);o.start(this.t);o.stop(this.t+d+.05)}};
function muteUI(){$("#mute").classList.toggle("off",!!SAVE.mute)}muteUI();
$("#mute").onclick=()=>{audio();SAVE.mute=SAVE.mute?0:1;save();muteUI();if(SAVE.mute)music.stop();else music.start()};
{const _v=voice;voice=function(k,v){if(SAVE.mute)return;_v(k,v)}}
{const _b=blip;blip=function(){if(SAVE.mute)return;_b.apply(this,arguments)}}
{const _p=pop;pop=function(l){if(SAVE.mute)return;_p(l)}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&music.on&&AC)music.t=Math.max(music.t,AC.currentTime+.05)});

/* ===== 0.4 奶蛙挤挤乐 ===== */
/* 合成冲击波：合体那一下把周围的奶蛙往外弹，越大的合成弹得越远 */
function shock(x,y,r,lv){const R2=r*2.6+1.2,P=7+lv*1.6;for(const b of balls){if(b.dead||b.held)continue;const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy)||.01;if(d>R2)continue;const k=(1-d/R2)*P/Math.sqrt(b.m);
  b.vx+=dx/d*k;b.vy+=Math.max(.3,dy/d+.6)*k;b.av+=(Math.random()-.5)*k*1.5;hit(b,-dx/d,-dy/d,k*1.2)}
 SFX.boom(lv);if(lv>=4)camShake=Math.max(camShake,.12+lv*.03)}
/* 被重重撞到时冒一个小表情 */
function emote(b){const p=toScreen(b.x,b.y+b.r*1.05),e=document.createElement("b");e.textContent=["！","♪","？！","嘿","哎呀"][Math.floor(Math.random()*5)];
 e.style.cssText=`position:absolute;left:${p.x}px;top:${p.y}px;transform:translate(-50%,-50%) scale(.6);font-size:18px;color:#fff;background:#FB6F9A;padding:2px 8px;border-radius:10px 10px 10px 2px;pointer-events:none;transition:transform .25s cubic-bezier(.3,1.7,.5,1),opacity .6s .5s;font-weight:normal;z-index:3;white-space:nowrap`;
 $("#app").appendChild(e);requestAnimationFrame(()=>{e.style.transform="translate(-50%,-140%) scale(1)";e.style.opacity="0"});setTimeout(()=>e.remove(),1150)}
