/* ===================== 合成大奶蛙（3D） =====================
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
const TW=9.6,L=-TW/2,R=TW/2,DL=11.4,DROPY=12.6,G=34;

/* ---------- three.js ---------- */
const cv=$("#cv");
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
const scene=new THREE.Scene();
/* 背景：粉紫渐变 + 柔焦光斑（像在一个温暖的房间里） */
{const c=document.createElement("canvas");c.width=512;c.height=1024;const g=c.getContext("2d");const gr=g.createLinearGradient(0,0,0,1024);
 gr.addColorStop(0,"#FFD9E6");gr.addColorStop(.55,"#E9D4FF");gr.addColorStop(1,"#C9B6F2");g.fillStyle=gr;g.fillRect(0,0,512,1024);
 let s7=9;const r7=()=>(s7=(s7*16807)%2147483647)/2147483647;
 for(let i=0;i<26;i++){const x=r7()*512,y=r7()*760,r=20+r7()*70,col=["255,255,255","255,236,170","255,200,220","200,230,255"][i%4];const rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,`rgba(${col},.5)`);rg.addColorStop(1,`rgba(${col},0)`);g.fillStyle=rg;g.fillRect(x-r,y-r,r*2,r*2)}
 const t=new THREE.CanvasTexture(c);scene.background=t}
const camera=new THREE.PerspectiveCamera(34,1,.1,200);
scene.add(new THREE.HemisphereLight(0xFFFFFF,0xC8A8E8,.72));
const key=new THREE.DirectionalLight(0xFFFFFF,.7);key.position.set(5,12,10);scene.add(key);
const fill=new THREE.DirectionalLight(0xFFE3F0,.3);fill.position.set(-8,4,6);scene.add(fill);

/* 玻璃鱼缸：四面透明玻璃（亮边 + 反光条）、厚玻璃底座、粉色圆润缸沿，摆在木桌上 */
const DEPTH=3.3,GH=14.2;
// 桌面
{const c=document.createElement("canvas");c.width=256;c.height=64;const g=c.getContext("2d");g.fillStyle="#D9A574";g.fillRect(0,0,256,64);for(let i=0;i<14;i++){g.strokeStyle=`rgba(150,95,55,${.15+Math.random()*.2})`;g.lineWidth=1+Math.random()*2;g.beginPath();g.moveTo(0,Math.random()*64);g.bezierCurveTo(80,Math.random()*64,170,Math.random()*64,256,Math.random()*64);g.stroke()}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(2,2);
 const table=new THREE.Mesh(new THREE.BoxGeometry(40,1,16),new THREE.MeshLambertMaterial({map:t}));table.position.set(0,-1.35,0);scene.add(table);
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(TW+3,DEPTH*2+2.4),new THREE.MeshBasicMaterial({color:0x6A3F28,transparent:true,opacity:.28,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.set(.4,-.84,.3);scene.add(sh)}
// 底座：厚玻璃 + 粉色托盘
const base=new THREE.Mesh(new THREE.BoxGeometry(TW+.9,.6,DEPTH*2+.9),new THREE.MeshPhongMaterial({color:0xBFEFFF,transparent:true,opacity:.55,shininess:120,specular:0xFFFFFF}));base.position.set(0,-.3,0);scene.add(base);
const tray=new THREE.Mesh(new THREE.BoxGeometry(TW+1.3,.3,DEPTH*2+1.3),new THREE.MeshPhongMaterial({color:0xFF8FB3,shininess:60,specular:0x664455}));tray.position.set(0,-.72,0);scene.add(tray);
// 底面：奶茶色细沙（让团子有落脚的地方）
{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.fillStyle="#F3D9AE";g.fillRect(0,0,128,128);for(let i=0;i<500;i++){g.fillStyle=["#E9C68E","#FBE7C6","#E2B97C","#FFF3DD"][i%4];g.fillRect(Math.random()*128,Math.random()*128,2,2)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,2);const sand=new THREE.Mesh(new THREE.PlaneGeometry(TW,DEPTH*2),new THREE.MeshLambertMaterial({map:t}));sand.rotation.x=-Math.PI/2;sand.position.y=.005;scene.add(sand)}
// 玻璃面
const glassM=new THREE.MeshPhongMaterial({color:0xCFF4FF,transparent:true,opacity:.13,shininess:140,specular:0xFFFFFF,side:THREE.DoubleSide,depthWrite:false});
function glass(w,h,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glassM);m.position.set(x,y,z);m.rotation.y=ry||0;m.renderOrder=2;scene.add(m);return m}
glass(TW,GH,0,GH/2,-DEPTH);glass(DEPTH*2,GH,-TW/2,GH/2,0,Math.PI/2);glass(DEPTH*2,GH,TW/2,GH/2,0,Math.PI/2);
const front=glass(TW,GH,0,GH/2,DEPTH);
// 玻璃亮边：12 条棱
const edgeM=new THREE.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.75,depthWrite:false});
function edge(sx,sy,sz,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),edgeM);m.position.set(x,y,z);m.renderOrder=3;scene.add(m)}
for(const x of [-TW/2,TW/2])for(const z of [-DEPTH,DEPTH])edge(.09,GH,.09,x,GH/2,z);
for(const z of [-DEPTH,DEPTH])edge(TW,.08,.08,0,.04,z);
for(const x of [-TW/2,TW/2])edge(.08,.08,DEPTH*2,x,.04,0);
// 反光条：前玻璃上斜着的两道亮光
const refM=new THREE.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.2,depthWrite:false});
for(const [x,w,o] of [[-2.6,.9,.22],[-1.3,.3,.16],[3.2,.5,.12]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,GH*1.05),refM.clone());m.material.opacity=o;m.position.set(x,GH/2,DEPTH+.02);m.rotation.z=-.32;m.renderOrder=4;scene.add(m)}
// 缸沿：粉色圆润的边框
const rimM=new THREE.MeshPhongMaterial({color:0xFF8FB3,shininess:70,specular:0x664455});
function rimBar(len,x,z,ry){const g=new THREE.CylinderGeometry(.22,.22,len,14);const m=new THREE.Mesh(g,rimM);m.rotation.z=Math.PI/2;m.rotation.y=ry;m.position.set(x,GH,z);scene.add(m)}
rimBar(TW+.44,0,DEPTH,0);rimBar(TW+.44,0,-DEPTH,0);rimBar(DEPTH*2+.44,-TW/2,0,Math.PI/2);rimBar(DEPTH*2+.44,TW/2,0,Math.PI/2);
for(const x of [-TW/2,TW/2])for(const z of [-DEPTH,DEPTH]){const c=new THREE.Mesh(new THREE.SphereGeometry(.3,14,10),rimM);c.position.set(x,GH,z);scene.add(c)}
// 危险线：前玻璃上一条红色虚线
const dline=new THREE.Group();{const dm=new THREE.MeshBasicMaterial({color:0xFF4D6A,transparent:true,opacity:.55,depthWrite:false});for(let x=-TW/2+.2;x<TW/2;x+=.6){const d=new THREE.Mesh(new THREE.PlaneGeometry(.34,.1),dm);d.position.set(x+.17,0,0);dline.add(d)}dline.position.set(0,DL,DEPTH+.03);dline.renderOrder=5;scene.add(dline);dline.material=dm}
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
function hit(b,nx,ny,sp){if(sp<2.2)return;const k=clamp(sp*.022,0,.22);if(k>b.sq*Math.exp(-b.sqT*7)){b.sq=k;b.sqT=0;b.sqA=Math.atan2(ny,nx)}}
let merges=[];
function step(h){
 for(const b of balls){if(b.dead||b.held)continue;b.age+=h;b.vy-=G*h;b.vx*=1-.25*h;b.vy*=1-.05*h;b.x+=b.vx*h;b.y+=b.vy*h;b.ang+=b.av*h;b.av*=1-1.5*h;b.sqT+=h;if(b.grow<1)b.grow=Math.min(1,b.grow+h*5)}
 for(let it=0;it<3;it++){
  for(const b of balls){if(b.dead||b.held)continue;const r=b.r;
   if(b.x-r<L){b.x=L+r;if(b.vx<0){hit(b,1,0,-b.vx);b.vx*=-.18}}
   if(b.x+r>R){b.x=R-r;if(b.vx>0){hit(b,-1,0,b.vx);b.vx*=-.18}}
   if(b.y-r<0){b.y=r;if(b.vy<0){hit(b,0,1,-b.vy);b.vy*=-.12}b.vx*=1-6*h;b.av=lerp(b.av,-b.vx/r,.35)}}
  for(let i=0;i<balls.length;i++){const a=balls[i];if(a.dead||a.held)continue;
   for(let j=i+1;j<balls.length;j++){const b=balls[j];if(b.dead||b.held)continue;
    const dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r;if(dx*dx+dy*dy>=rr*rr)continue;const d=Math.sqrt(dx*dx+dy*dy)||1e-4,nx=dx/d,ny=dy/d,ov=rr-d;
    // 合成 / 安迪
    if(a.andi!==b.andi){const t=a.andi?b:a,an=a.andi?a:b;if(an.age>.05){merges.push({andi:an,t});an.dead=true;continue}}
    else if(!a.andi&&a.lv===b.lv&&a.age>.04&&b.age>.04){merges.push({a,b});a.dead=b.dead=true;continue}
    const ma=a.m,mb=b.m,tm=ma+mb;a.x-=nx*ov*mb/tm;a.y-=ny*ov*mb/tm;b.x+=nx*ov*ma/tm;b.y+=ny*ov*ma/tm;
    const rvx=b.vx-a.vx,rvy=b.vy-a.vy,vn=rvx*nx+rvy*ny;
    if(vn<0){const e=.16,jn=-(1+e)*vn/(1/ma+1/mb);a.vx-=jn*nx/ma;a.vy-=jn*ny/ma;b.vx+=jn*nx/mb;b.vy+=jn*ny/mb;hit(a,-nx,-ny,-vn);hit(b,nx,ny,-vn)}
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
 burst(x,y,LV[lv].c,10+lv*3,LV[lv].r);ring(x,y,LV[Math.min(lv+1,LV.length-1)].r,LV[Math.min(lv+1,LV.length-1)].c);
 if(lv===LV.length-1){addScore(2000,{x,y});banner("两只初始奶蛙合体！","+2000");voice("laugh3");camShake=.6;continue}
 const nb=mkBall(lv+1,x,y,false);nb.vx=(a.vx*a.m+b.vx*b.m)/tm;nb.vy=Math.max(2,(a.vy*a.m+b.vy*b.m)/tm+2);nb.grow=.6;
 combo=comboT>0?combo+1:1;comboT=1.2;
 addScore(TRI(lv+2)*(combo>1?combo:1),nb);reach(lv+1);pop(lv+1);
 if(combo>=2)showCombo(combo);
 if(lv+1===LV.length-1){banner("合成大奶蛙！","初始奶蛙登场");voice("laugh3");camShake=.5}
 else if(lv+1>=7||combo>=3)voice(["laugh1","laugh2","laugh3"][Math.min(2,Math.floor((lv+combo)/4))],.7)}
 merges=[]}
function reach(lv){if(!SAVE.dex.includes(lv)){SAVE.dex.push(lv);save();if(lv>=1)newCard(lv)}if(lv>maxLv){maxLv=lv;if(lv===9){shakes++;$("#shakeN").textContent=shakes;$("#shake").disabled=false;say("合出星空猫蛙！送你一次摇一摇～")}}drawChain()}
function drawChain(){[...$("#chain").children].forEach((e,i)=>{e.classList.toggle("got",i<=maxLv);e.classList.toggle("max",i===maxLv)});$("#evoMax").textContent="最大："+LV[maxLv].n;$("#evoN").textContent=(maxLv+1)+"/"+LV.length}
function addScore(n,at){score+=n;$("#score").textContent=score;if(at)floatTxt(at.x,at.y,"+"+n)}

/* ---------- 掉落 ---------- */
let cur=0,nxt=0,aimX=0,cd=0,held=null;
function rollLv(){if(++drops>=andiAt){andiAt=drops+18+Math.floor(rnd()*10);return -1}const w=[.3,.27,.22,.14,.07],top=Math.min(4,1+Math.floor(maxLv/2));let s=0;for(let i=0;i<=top;i++)s+=w[i];let r=rnd()*s;for(let i=0;i<=top;i++){r-=w[i];if(r<=0)return i}return 0}
function newHeld(){const lv=cur;held=mkBall(lv<0?0:lv,aimX,DROPY,lv<0);held.held=true;held.age=-99;held.grow=.5;showNext()}
function showNext(){$("#next").innerHTML=`<img src="${nxt<0?"img/andi.png":`img/l${nxt+1}.png`}" alt="">`}
function drop(){if(state!=="play"||!held||cd>0)return;held.held=false;held.age=0;held.vy=-2;held=null;cd=.55;blip(520,.05,"triangle",.06);if(cur<0)say("安迪下去了！碰到谁，谁就升一级～");cur=nxt;nxt=rollLv();setTimeout(()=>{if(state==="play")newHeld()},300);hideTip()}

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

/* ---------- 一局 ---------- */
function gameOver(){state="over";$("#over").hidden=false;$("#oScore").textContent=score;SAVE.games=(SAVE.games||0)+1;LB.submit(score);
 if(score>best){best=score;$("#oBest").textContent="新纪录！";}else $("#oBest").textContent="最高 "+best;save();
 $("#oMax").textContent="这局最大："+LV[maxLv].n;$("#best").textContent="最高 "+best;voice("laugh2")}
function restart(){for(const b of balls){scene.remove(b.o);scene.remove(b.sh)}balls=[];merges=[];score=0;maxLv=0;combo=0;dangerT=0;shakes=1;drops=0;andiAt=20;state="play";$("#over").hidden=true;$("#score").textContent=0;$("#shakeN").textContent="1";$("#shake").disabled=false;drawChain();
 cur=0;nxt=rollLv();aimX=0;if(held){scene.remove(held.o);scene.remove(held.sh)}held=null;newHeld();say("两个一样的碰在一起，就会合成更大的！")}

/* ---------- 镜头 ---------- */
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;
 const vf=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));const needW=(TW+2.2)/2,needH=(16.4)/2;   // 鱼缸 + 上下给界面留的位置
 const top=150/h,bot=104/h;const hFrac=1-top-bot;const dH=needH/(vf*hFrac),dW=needW/(vf*camera.aspect);const d=Math.max(dH,dW);
 const cy=7.1+(top-bot)*vf*d;camera.position.set(0,cy+d*.22,d);camera.lookAt(0,cy-.4,0);camera.updateProjectionMatrix();camBase.copy(camera.position)}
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
 if(held){guide.visible=true;guide.position.x=held.x;const h=DROPY-held.r;guide.scale.y=h;guide.position.y=h/2}else guide.visible=false;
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
function gateThen(go){if(SAVE.games>=1&&!SAVE.followed&&window.FOLLOW_GATE){FOLLOW_GATE({title:"关注作者，开始下一局",desc:"关注 {who}，<br>合成大奶蛙就能一直玩！",ok:()=>{SAVE.followed=1;save();go()},no:()=>{}})}else go()}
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
