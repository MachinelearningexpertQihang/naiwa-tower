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
 {n:"奶蛙蛋",r:0.5,c:"#FFD54A"},{n:"鼠鼠奶蛙",r:0.56,c:"#8EC5FF"},{n:"小鸡奶蛙",r:0.64,c:"#FF9DB8"},{n:"猫猫奶蛙",r:0.72,c:"#8FE3BE"},{n:"狗狗奶蛙",r:0.81,c:"#F2C46B"},{n:"小马奶蛙",r:0.91,c:"#FFA463"},{n:"青蛙奶蛙",r:1.03,c:"#7CCB6A"},{n:"小奶蛙",r:1.16,c:"#FFE07A"},{n:"初始奶蛙",r:1.31,c:"#FFC94A"},{n:"奶茶壶奶蛙",r:1.48,c:"#F6D27A"},{n:"功夫奶蛙",r:1.67,c:"#F4EBDD"},{n:"骑士奶蛙",r:1.89,c:"#C9D2DE"},{n:"天使奶蛙",r:2.13,c:"#EEEAFF"},{n:"奶蛙大魔王",r:2.4,c:"#7A1E2E"}];
const ANDI={n:"彩虹奶蛙",r:.8,c:"#FFFFFF"};
const TW=10.6,L=-TW/2,R=TW/2,DL=12.0,DROPY=13.3,G=34;

/* ---------- three.js ---------- */
const cv=$("#cv");
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
const scene=new THREE.Scene();
/* 背景：游戏厅——深紫色、远处一排排霓虹光斑 */
{const c=document.createElement("canvas");c.width=512;c.height=1024;const g=c.getContext("2d");const gr=g.createLinearGradient(0,0,0,1024);
 gr.addColorStop(0,"#1E1426");gr.addColorStop(.6,"#3A2537");gr.addColorStop(1,"#6B4552");g.fillStyle=gr;g.fillRect(0,0,512,1024);
 let s7=9;const r7=()=>(s7=(s7*16807)%2147483647)/2147483647;
 for(let i=0;i<26;i++){const x=r7()*512,y=r7()*900,r=12+r7()*60,col=["255,190,170","255,220,190","255,160,180","255,240,220","200,170,255"][i%5];const rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,`rgba(${col},.32)`);rg.addColorStop(1,`rgba(${col},0)`);g.fillStyle=rg;g.fillRect(x-r,y-r,r*2,r*2)}
 scene.background=new THREE.CanvasTexture(c)}
const camera=new THREE.PerspectiveCamera(34,1,.1,200);

/* ===== 环境反光：一个看不见的「摄影棚」，让亮面塑料、金属、玻璃都有真实的高光和倒影 ===== */
{const pm=new THREE.PMREMGenerator(renderer),es=new THREE.Scene();es.background=new THREE.Color(0xD2BEB8);
 const lb=(c,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);es.add(m)};
 lb(0xFFFFFF,0,10,2,10,.4,6);lb(0xFFB6DA,-10,3,0,.4,8,10);lb(0xA8E6FF,10,3,0,.4,8,10);lb(0xFFF4E0,0,3,12,14,5,.4);lb(0x6E5A80,0,-8,0,30,.4,30);lb(0xFF7FB0,0,4,-12,8,3,.4);
 scene.environment=pm.fromScene(es,.035).texture}
scene.add(new THREE.HemisphereLight(0xFFF4FF,0x8A5AA8,.42));
const key=new THREE.DirectionalLight(0xFFFFFF,.62);key.position.set(6,16,14);scene.add(key);
const fill=new THREE.DirectionalLight(0xFFC8E6,.28);fill.position.set(-9,5,8);scene.add(fill);

/* ===== 娃娃机 ===== */
const DEPTH=3.5,GH=16.2,SIGN_H=2.7;
const M={pink:new THREE.MeshPhysicalMaterial({color:0xDCC5C3,envMapIntensity:.7,roughness:.3,metalness:0,clearcoat:1,clearcoatRoughness:.08,sheen:0}),
 pinkD:new THREE.MeshStandardMaterial({color:0xE9AE9C,metalness:.85,roughness:.28}),
 cream:new THREE.MeshPhysicalMaterial({color:0xF6C9D4,roughness:.4,clearcoat:.9,clearcoatRoughness:.12}),
 chrome:new THREE.MeshStandardMaterial({color:0xFFFFFF,metalness:1,roughness:.14}),
 gold:new THREE.MeshStandardMaterial({color:0xF0BFA8,metalness:1,roughness:.22}),
 dark:new THREE.MeshStandardMaterial({color:0x2B1A3A,roughness:.6}),
 rubber:new THREE.MeshStandardMaterial({color:0x3A3442,roughness:.8})};
/* 圆角方块：所有机身零件都用它，边缘会接住高光 */
function rbox(w,h,d,r,mat){r=Math.min(r,w/2-.01,h/2-.01);const sh=new THREE.Shape(),x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);
 const bv=Math.min(.14,d/4),g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.01,d-2*bv),bevelEnabled:true,bevelThickness:bv,bevelSize:bv*.8,bevelSegments:4,curveSegments:10});g.translate(0,0,-(d-2*bv)/2);return new THREE.Mesh(g,mat)}
function put(m,x,y,z){m.position.set(x,y,z);scene.add(m);return m}
// 机身下半截 + 前面的操作台
put(rbox(TW+1.9,7.4,DEPTH*2+1.9,.55,M.pink),0,-3.88,0);
put(rbox(TW+.9,.22,DEPTH*2+.9,.1,M.chrome),0,-.24,0);   // 地面镀铬边（比地垫低一点，只露出一圈边）
const ledge=put(rbox(TW+2.3,.8,2.1,.35,M.cream),0,-.62,DEPTH+1.45);
put(rbox(TW+2.3,.16,2.1,.08,M.pinkD),0,-1.05,DEPTH+1.45);
// （摇杆、按钮在下面「操作台 1.2」里）
// 柜子里：后墙（粉色，奶蛙小剪影图案，下暗上亮）、地垫（薄荷绒布）
function wallTex(){const c=document.createElement("canvas");c.width=512;c.height=1024;const g=c.getContext("2d");const gr=g.createLinearGradient(0,0,0,1024);gr.addColorStop(0,"#F3D9D6");gr.addColorStop(.55,"#E7B7BF");gr.addColorStop(1,"#C98E9E");g.fillStyle=gr;g.fillRect(0,0,512,1024);
 const sp=g.createRadialGradient(256,380,10,256,380,420);sp.addColorStop(0,"rgba(255,248,240,.75)");sp.addColorStop(1,"rgba(255,248,240,0)");g.fillStyle=sp;g.fillRect(0,0,512,1024);
 let s8=3;const r8=()=>(s8=(s8*16807)%2147483647)/2147483647;
 for(let i=0;i<18;i++){const x=r8()*512,y=r8()*700,r=14+r8()*34;const rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,"rgba(255,255,255,.28)");rg.addColorStop(.7,"rgba(255,255,255,.12)");rg.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=rg;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
 // 细竖条纹（丝绒帘）
 for(let x=0;x<512;x+=16){const lg=g.createLinearGradient(x,0,x+16,0);lg.addColorStop(0,"rgba(120,60,80,.07)");lg.addColorStop(.5,"rgba(255,255,255,.05)");lg.addColorStop(1,"rgba(120,60,80,.07)");g.fillStyle=lg;g.fillRect(x,0,16,1024)}
 return new THREE.CanvasTexture(c)}
put(new THREE.Mesh(new THREE.PlaneGeometry(TW,GH),new THREE.MeshLambertMaterial({map:wallTex()})),0,GH/2,-DEPTH);
{const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");g.fillStyle="#F2E4DC";g.fillRect(0,0,256,256);for(let i=0;i<2500;i++){g.fillStyle=`rgba(${Math.random()<.5?"255,255,255":"150,100,90"},${Math.random()*.1})`;g.fillRect(Math.random()*256,Math.random()*256,2,2)}
 const rg=g.createRadialGradient(128,128,20,128,128,180);rg.addColorStop(0,"rgba(255,255,255,.18)");rg.addColorStop(1,"rgba(110,60,60,.16)");g.fillStyle=rg;g.fillRect(0,0,256,256);
 const fm=new THREE.Mesh(new THREE.PlaneGeometry(TW+.2,DEPTH*2+.2),new THREE.MeshLambertMaterial({map:new THREE.CanvasTexture(c)}));fm.rotation.x=-Math.PI/2;put(fm,0,.02,0)}
// 玻璃：清透、有环境倒影
const glassM=new THREE.MeshPhysicalMaterial({color:0xFFFFFF,metalness:0,roughness:.04,transparent:true,opacity:.06,clearcoat:.35,clearcoatRoughness:0,envMapIntensity:.45,side:THREE.DoubleSide,depthWrite:false});
function glass(w,h,x,y,z,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glassM);m.position.set(x,y,z);m.rotation.y=ry||0;m.renderOrder=2;scene.add(m);return m}
glass(DEPTH*2,GH,-TW/2,GH/2,0,Math.PI/2);glass(DEPTH*2,GH,TW/2,GH/2,0,Math.PI/2);glass(TW,GH,0,GH/2,DEPTH);
{const rm=new THREE.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.12,depthWrite:false,blending:THREE.AdditiveBlending});
 for(const [x,w,o] of [[-3.4,.5,.05],[-2.7,.12,.06]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,GH*1.05),rm.clone());m.material.opacity=o;m.position.set(x,GH/2,DEPTH+.02);m.rotation.z=-.28;m.renderOrder=4;scene.add(m)}}
// 四根立柱 + 前面两根嵌 LED 灯条
const LEDS=[],NEON=[];
for(const x of [-TW/2-.24,TW/2+.24])for(const z of [-DEPTH-.24,DEPTH+.24]){put(rbox(.62,GH+.4,.62,.24,M.pink),x,GH/2,z);
 if(z>0){const led=new THREE.Mesh(new THREE.BoxGeometry(.12,GH-.4,.06),new THREE.MeshBasicMaterial({color:0xFFE3F2}));led.position.set(x+(x<0?.2:-.2),GH/2,z+.32);scene.add(led);LEDS.push(led)}}
// 顶上：招牌盒子 + 霓虹字 + 一圈带光晕的灯泡
put(rbox(TW+1.9,SIGN_H,DEPTH*2+1.9,.55,M.pink),0,GH+SIGN_H/2,0);
put(rbox(TW+.2,SIGN_H-.45,.34,.6,new THREE.MeshPhysicalMaterial({color:0x3A1E2E,roughness:.3,clearcoat:1,clearcoatRoughness:.06})),0,GH+SIGN_H/2,DEPTH+.9);put(rbox(TW+.42,SIGN_H-.23,.2,.7,M.pinkD),0,GH+SIGN_H/2,DEPTH+.8);   // 奶油色圆角招牌板
const signC=document.createElement("canvas");signC.width=1024;signC.height=240;
{const g=signC.getContext("2d"),T="奶蛙挤挤乐",X=560,Y=124;g.textAlign="center";g.textBaseline="middle";g.font='900 140px "PingFang SC","HarmonyOS Sans SC","Microsoft YaHei",sans-serif';g.lineJoin="round";
 g.shadowColor="rgba(255,150,180,.85)";g.shadowBlur=34;g.fillStyle="#FFB8C8";g.fillText(T,X,Y);g.shadowBlur=0;   // 霓虹晕光
 g.lineWidth=5;g.strokeStyle="#F3C3AE";g.strokeText(T,X,Y);
 const gr=g.createLinearGradient(0,Y-70,0,Y+70);gr.addColorStop(0,"#FFFFFF");gr.addColorStop(.6,"#FFE6EC");gr.addColorStop(1,"#FFC2D2");g.fillStyle=gr;g.fillText(T,X,Y);
 g.save();g.globalCompositeOperation="source-atop";const hl=g.createLinearGradient(0,Y-70,0,Y);hl.addColorStop(0,"rgba(255,255,255,.55)");hl.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=hl;g.fillRect(0,0,1024,Y-8);g.restore();
 g.fillStyle="#F3C3AE";for(const[x,y,r]of[[178,46,9],[944,64,10],[962,172,7],[196,192,6]]){g.beginPath();for(let k=0;k<8;k++){const a=k*Math.PI/4,rr=k%2?r*.42:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.fill()}}
const signTex=new THREE.CanvasTexture(signC);signTex.anisotropy=4;put(new THREE.Mesh(new THREE.PlaneGeometry(TW-.6,(TW-.6)*240/1024),new THREE.MeshBasicMaterial({map:signTex,transparent:true})),0,GH+SIGN_H/2,DEPTH+1.1);
// 招牌左边画一只初始奶蛙
{const im=new Image();im.onload=()=>{const g=signC.getContext("2d"),h=210,w=h*im.width/im.height;g.save();g.translate(70,120);g.rotate(-.12);g.drawImage(im,-w/2,-h/2,w,h);g.restore();signTex.needsUpdate=true};im.src="img/l9.png"}
let PEEK=null;
const BULBS=[];
function bulbTick(now){const hue=(now/5000)%1;for(const l of LEDS)l.material.color.setHSL(.03,.7,.86+.06*Math.sin(now/700));NEON.forEach((n,i)=>n.material.color.setHSL(i?.95:.05,.75,.72+.06*Math.sin(now/500+i)));if(PEEK)PEEK.position.y=GH+SIGN_H+.35+Math.sin(now/420)*.08}

/* ===== 0.6 机器细节 ===== */
// 弧形顶盖：招牌上面一个半圆柱，带两条奶油色装饰条
{const dome=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,TW+1.9,40,1,false,0,Math.PI),M.pink);dome.rotation.z=Math.PI/2;dome.rotation.y=Math.PI/2;dome.scale.set(1,1,1);
 dome.rotation.set(0,0,Math.PI/2);dome.position.set(0,GH+SIGN_H,0);dome.scale.set(1,1,(DEPTH*2+1.9)/2.2);scene.add(dome);
 for(const z of [DEPTH*.45,-DEPTH*.45]){const st=new THREE.Mesh(new THREE.CylinderGeometry(1.115,1.115,.16,40,1,false,0,Math.PI),M.cream);st.rotation.set(0,0,Math.PI/2);st.position.set(0,GH+SIGN_H,z);st.scale.set(1,1,1);scene.add(st)}
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.32,18,12),M.gold);cap.position.set(0,GH+SIGN_H+1.12,0);scene.add(cap)}
// 前玻璃镀铬边框
put(rbox(TW+.5,.22,.26,.1,M.chrome),0,GH-.02,DEPTH+.12);put(rbox(TW+.5,.26,.3,.1,M.chrome),0,.06,DEPTH+.12);
for(const x of [-TW/2-.05,TW/2+.05])put(rbox(.2,GH,.26,.09,M.chrome),x,GH/2,DEPTH+.12);
// 立柱上下的镀铬帽
for(const x of [-TW/2-.24,TW/2+.24])for(const z of [-DEPTH-.24,DEPTH+.24])for(const y of [.18,GH-.05]){put(rbox(.74,.28,.74,.12,M.chrome),x,y,z)}
// 柜子里的角落阴影：后墙四边、顶下面、地面靠墙一圈（让柜子有深度，不是一块平板）
function shadeTex(dir){const c=document.createElement("canvas");c.width=4;c.height=128;const g=c.getContext("2d");const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,"rgba(60,20,70,.55)");gr.addColorStop(1,"rgba(60,20,70,0)");g.fillStyle=gr;g.fillRect(0,0,4,128);const t=new THREE.CanvasTexture(c);return t}
const SH_T=shadeTex();
function shade(w,h,x,y,z,rx,ry,rz){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:SH_T,transparent:true,depthWrite:false}));m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0);m.renderOrder=1;scene.add(m)}
shade(TW,2.6,0,GH-1.3,-DEPTH+.01);                       // 后墙顶部
shade(GH,1.6,-TW/2+.8,GH/2,-DEPTH+.01,0,0,Math.PI/2);     // 后墙左边
shade(GH,1.6,TW/2-.8,GH/2,-DEPTH+.01,0,0,-Math.PI/2);     // 后墙右边
shade(TW,1.4,0,.7,-DEPTH+.01,0,0,Math.PI);               // 后墙底部
shade(TW,1.2,0,.03,-DEPTH+.6,-Math.PI/2,0,Math.PI);       // 地垫靠后墙
// 操作台 1.2：深色亮面面板 + 街机摇杆（跟着爪子方向歪）+ 发光大按钮（投放时按下去）+ 投币口
const CTRL={joy:null,btn:null,press:0};
{const PZ=DEPTH+1.45,PY=-.2;
 put(rbox(TW+.6,.06,1.5,.3,new THREE.MeshPhysicalMaterial({color:0x2E1724,roughness:.22,clearcoat:1,clearcoatRoughness:.05})),0,PY,PZ);
 // 摇杆：镀铬底座 + 黑色防尘套 + 杆 + 亮面球头
 put(new THREE.Mesh(new THREE.CylinderGeometry(.42,.46,.06,32),M.chrome),-2.6,PY+.05,PZ);
 const joy=new THREE.Group();joy.position.set(-2.6,PY+.08,PZ);
 const boot=new THREE.Mesh(new THREE.CylinderGeometry(.08,.24,.2,20),new THREE.MeshStandardMaterial({color:0x1A0F16,roughness:.6}));boot.position.y=.1;joy.add(boot);
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.42,12),M.chrome);shaft.position.y=.36;joy.add(shaft);
 const ball=new THREE.Mesh(new THREE.SphereGeometry(.24,28,18),new THREE.MeshPhysicalMaterial({color:0xE8738F,roughness:.12,clearcoat:1,clearcoatRoughness:.03}));ball.position.y=.62;joy.add(ball);
 scene.add(joy);CTRL.joy=joy;
 // 大按钮：镀铬圈 + 会发光的粉色圆顶
 put(new THREE.Mesh(new THREE.CylinderGeometry(.56,.6,.1,36),M.chrome),2.4,PY+.06,PZ);
 const btn=new THREE.Mesh(new THREE.SphereGeometry(.44,32,16,0,TAU,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:0xFF8FB0,emissive:0xFF4D86,emissiveIntensity:.35,roughness:.15,clearcoat:1,clearcoatRoughness:.04}));
 btn.scale.y=.5;btn.position.set(2.4,PY+.1,PZ);scene.add(btn);CTRL.btn=btn;
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.7,.035,10,48),new THREE.MeshBasicMaterial({color:0xFF9CC0}));ring.rotation.x=Math.PI/2;ring.position.set(2.4,PY+.05,PZ);scene.add(ring);NEON.push(ring);
 const ring2=new THREE.Mesh(new THREE.TorusGeometry(.52,.03,10,48),new THREE.MeshBasicMaterial({color:0xF3C3AE}));ring2.rotation.x=Math.PI/2;ring2.position.set(-2.6,PY+.05,PZ);scene.add(ring2);NEON.push(ring2);
 // 中间投币口
 put(rbox(1.3,.06,.62,.1,M.chrome),0,PY+.05,PZ);put(rbox(.5,.03,.08,.02,M.dark),-.25,PY+.09,PZ);put(rbox(.5,.03,.08,.02,M.dark),.25,PY+.09,PZ);
 const coinL=new THREE.Mesh(new THREE.PlaneGeometry(.9,.2),new THREE.MeshBasicMaterial({map:(()=>{const c=document.createElement("canvas");c.width=256;c.height=56;const g=c.getContext("2d");g.font='bold 34px "PingFang SC",sans-serif';g.textAlign="center";g.textBaseline="middle";g.fillStyle="#F3C3AE";g.fillText("投 币  ·  1 局",128,30);return new THREE.CanvasTexture(c)})(),transparent:true}));
 coinL.rotation.x=-Math.PI/2;coinL.position.set(0,PY+.04,PZ+.52);scene.add(coinL)}

// 柜顶灯管 + 往下打的灯
put(rbox(TW-.2,.16,.5,.07,new THREE.MeshBasicMaterial({color:0xFFF8FC})),0,GH-.12,DEPTH-.5);
{const pl=new THREE.PointLight(0xFFF0F8,.45,30,1.6);pl.position.set(0,GH-1,1.5);scene.add(pl)}
// 爪子龙门：前后两根镀铬导轨 + 跟着爪子走的横梁
put(new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,TW,12),M.chrome),0,GH-.55,-DEPTH+.4).rotation.z=Math.PI/2;
put(new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,TW,12),M.chrome),0,GH-.55,DEPTH-.4).rotation.z=Math.PI/2;
// ===== 1.2 机器细节：招牌一圈跑马灯泡、后墙霓虹、柜内三束射灯 =====
const MARQ={m:null,n:0};
{const w=TW-.2,h=SIGN_H-.75,z=DEPTH+1.1,y0=GH+SIGN_H/2,pts=[];const step=.42;
 for(let x=-w/2;x<=w/2+1e-6;x+=w/Math.round(w/step))pts.push([x,y0+h/2]);
 for(let y=y0+h/2-h/Math.round(h/step);y>y0-h/2+1e-6;y-=h/Math.round(h/step))pts.push([w/2,y]);
 for(let x=w/2;x>=-w/2-1e-6;x-=w/Math.round(w/step))pts.push([x,y0-h/2]);
 for(let y=y0-h/2+h/Math.round(h/step);y<y0+h/2-1e-6;y+=h/Math.round(h/step))pts.push([-w/2,y]);
 const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.075,10,8),new THREE.MeshBasicMaterial({color:0xFFFFFF}),pts.length);
 const o=new THREE.Object3D();pts.forEach(([x,y],i)=>{o.position.set(x,y,z);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,new THREE.Color(0xFFE9C8))});
 im.instanceColor.needsUpdate=true;scene.add(im);MARQ.m=im;MARQ.n=pts.length}
const MC1=new THREE.Color(0xFFF1D6),MC2=new THREE.Color(0x9A5A6A);
function marqTick(now){if(!MARQ.m)return;const k=Math.floor(now/140);for(let i=0;i<MARQ.n;i++)MARQ.m.setColorAt(i,(i+k)%4===0?MC2:MC1);MARQ.m.instanceColor.needsUpdate=true}
// 后墙霓虹：「♡ NAIWA ♡」手写体，柔光
{const c=document.createElement("canvas");c.width=1024;c.height=256;const g=c.getContext("2d");g.textAlign="center";g.textBaseline="middle";g.font='italic 700 150px "Snell Roundhand","Brush Script MT","Segoe Script",Georgia,serif';
 for(const[b,a,col]of[[40,.9,"#FF6FA4"],[18,1,"#FF9CC0"],[0,1,"#FFF1F6"]]){g.shadowColor=col;g.shadowBlur=b;g.fillStyle=col;g.globalAlpha=a;g.fillText("♡ Naiwa ♡",512,132)}
 const m=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.62,depthWrite:false,blending:THREE.AdditiveBlending}));
 m.position.set(0,9.6,-DEPTH+.05);scene.add(m)}
// 射灯：三束从顶上打下来的柔光
{const c=document.createElement("canvas");c.width=4;c.height=128;const g=c.getContext("2d"),gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,"rgba(255,240,245,.9)");gr.addColorStop(1,"rgba(255,240,245,0)");g.fillStyle=gr;g.fillRect(0,0,4,128);
 const tx=new THREE.CanvasTexture(c),mat=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.07,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
 for(const x of[-3.4,0,3.4]){const cone=new THREE.Mesh(new THREE.CylinderGeometry(.25,2.2,GH-1.2,24,1,true),mat);cone.position.set(x,(GH-1.2)/2+.3,-.8);scene.add(cone);
  const spot=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.2,16),M.chrome);spot.position.set(x,GH-.85,-.8);scene.add(spot);
  const glow=new THREE.Mesh(new THREE.CircleGeometry(.2,16),new THREE.MeshBasicMaterial({color:0xFFF6EE}));glow.rotation.x=Math.PI/2;glow.position.set(x,GH-.96,-.8);scene.add(glow)}}
// 危险线
const dline=new THREE.Group();{const dm=new THREE.MeshBasicMaterial({color:0xFF4D6A,transparent:true,opacity:.55,depthWrite:false});for(let x=-TW/2+.2;x<TW/2;x+=.6){const d=new THREE.Mesh(new THREE.PlaneGeometry(.34,.1),dm);d.position.set(x+.17,0,0);dline.add(d)}dline.position.set(0,DL,DEPTH+.03);dline.renderOrder=5;scene.add(dline);dline.material=dm}

/* ===== 机械爪：横梁 + 滑车 + 镀铬钢丝 + 爪头（钟形镀铬 + 金环）+ 三根两节爪指（橡胶爪尖） ===== */
const CLAW={x:0,open:0,carr:null,beam:null,cable:null,head:null,fingers:[],sc:1,led:null};
{CLAW.beam=put(new THREE.Mesh(new THREE.BoxGeometry(.26,.2,DEPTH*2-.8),M.chrome),0,GH-.55,0);
 // 滑车：玫瑰金小车 + 两个滚轮 + 绿色指示灯
 const carr=new THREE.Group();carr.add(rbox(1.05,.42,.9,.16,M.pinkD));
 for(const z of[-.32,.32]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.08,16),M.dark);w.rotation.x=Math.PI/2;w.position.set(0,.26,z);carr.add(w)}
 const lamp=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:0x7CFFC8}));lamp.position.set(.3,0,.46);carr.add(lamp);scene.add(carr);CLAW.carr=carr;
 CLAW.cable=put(new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1,8),M.chrome),0,0,0);
 const head=new THREE.Group();
 // UFO 机身：上面一个小玻璃罩，中间玫瑰金圆盘，盘边一圈会变色的灯，下面镀铬轴
 const body=new THREE.Mesh(new THREE.LatheGeometry([[0,.3],[.2,.3],[.3,.22],[.56,.06],[.62,-.02],[.56,-.1],[.3,-.16],[0,-.16]].map(([x,y])=>new THREE.Vector2(x,y)),40),M.pinkD);head.add(body);
 const band=new THREE.Mesh(new THREE.TorusGeometry(.6,.035,8,48),M.chrome);band.rotation.x=Math.PI/2;band.position.y=-.02;head.add(band);
 const led=new THREE.Mesh(new THREE.TorusGeometry(.5,.028,8,48),new THREE.MeshBasicMaterial({color:0xFF9CC0}));led.rotation.x=Math.PI/2;led.position.y=-.1;head.add(led);CLAW.led=led;
 const dome=new THREE.Mesh(new THREE.SphereGeometry(.24,24,12,0,TAU,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:0xFFE6EE,transparent:true,opacity:.55,roughness:.05,clearcoat:1,envMapIntensity:1.6}));dome.position.y=.28;head.add(dome);
 const hub=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,.2,20),M.chrome);hub.position.y=-.24;head.add(hub);
 // 三根弯爪：镀铬弯管，爪尖粉色橡胶
 const curve=new THREE.CatmullRomCurve3([[0,0],[.16,-.2],[.34,-.62],[.4,-1.05],[.32,-1.42],[.14,-1.62]].map(([x,y])=>new THREE.Vector3(x,y,0)));
 const tubeG=new THREE.TubeGeometry(curve,32,.05,10,false);
 for(let i=0;i<3;i++){const piv=new THREE.Group();piv.rotation.y=i/3*TAU+Math.PI/2;const arm=new THREE.Group();arm.position.set(.14,-.3,0);
  arm.add(new THREE.Mesh(tubeG,M.chrome));
  const kn=new THREE.Mesh(new THREE.SphereGeometry(.075,12,8),M.pinkD);kn.position.set(.39,-.88,0);arm.add(kn);
  const tip=new THREE.Mesh(new THREE.SphereGeometry(.085,12,8),M.rubber);tip.scale.set(1.5,.8,1);tip.position.set(.12,-1.63,0);arm.add(tip);
  const pin=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.12,10),M.dark);pin.rotation.x=Math.PI/2;arm.add(pin);
  piv.add(arm);head.add(piv);CLAW.fingers.push(arm)}
 scene.add(head);CLAW.head=head}
function clawTick(dt,now){const tx=held?held.x:CLAW.x;CLAW.speed=Math.abs(tx-CLAW.x)/Math.max(dt,1e-3);CLAW.x=tx;
 const tOpen=held?0:1;CLAW.open+=(tOpen-CLAW.open)*Math.min(1,dt*14);
 const r=held?held.r:CLAW.lastR||.6;CLAW.lastR=r;const sc=clamp(1.15+r*.45,1.4,2.2);CLAW.sc+=(sc-CLAW.sc)*Math.min(1,dt*8);
 const headY=DROPY+r*.55+.98*CLAW.sc+Math.sin(now/260)*.05,top=GH-.75;
 CLAW.beam.position.x=CLAW.x;CLAW.carr.position.set(CLAW.x,GH-.85,0);CLAW.head.position.set(CLAW.x,headY,0);CLAW.head.scale.setScalar(CLAW.sc);CLAW.head.rotation.z=clamp(-CLAW.speed*.004,-.12,.12)*(held&&held.sw<0?-1:1);
 const len=Math.max(.05,top-(headY+.3*CLAW.sc));CLAW.cable.scale.y=len;CLAW.cable.position.set(CLAW.x,headY+.3*CLAW.sc+len/2,0);
 const grip=held?clamp(r/CLAW.sc*.55,.12,.45):0;for(const f of CLAW.fingers)f.rotation.z=(held?grip-.12:0)+CLAW.open*.55;
 CLAW.led.material.color.setHSL((now/2600)%1*.15+.88,.8,.72+.12*Math.sin(now/180));
 // 摇杆跟着爪子方向歪，按钮投放时按下去再弹起
 const vx=(tx-(CLAW.px??tx))/Math.max(dt,1e-3);CLAW.px=tx;CTRL.joy.rotation.z+=(clamp(-vx*.06,-.42,.42)-CTRL.joy.rotation.z)*Math.min(1,dt*12);
 CTRL.press=Math.max(0,CTRL.press-dt*5);CTRL.btn.position.y=-.1+.0-CTRL.press*.08+.0;CTRL.btn.material.emissiveIntensity=.3+CTRL.press*1.2+.12*Math.sin(now/300);
 SFX.motor(CLAW.speed)}

const guide=new THREE.Mesh(new THREE.PlaneGeometry(.06,1),new THREE.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.55}));guide.position.z=-.2;scene.add(guide);

/* 团子：球 + 印在正面的角色（贴图画在球的正面），滚起来脸会跟着转 */
const SPH=new THREE.SphereGeometry(1,40,28);
const SHG=new THREE.CircleGeometry(1,28),SHM=new THREE.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(70,30,40,.55)');r.addColorStop(.6,'rgba(70,30,40,.25)');r.addColorStop(1,'rgba(70,30,40,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})(),transparent:true,depthWrite:false});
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
 const tex=new THREE.CanvasTexture(t);tex.anisotropy=4;const a=w/h,D=2.08;
 return{mat:new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.45}),sz:a>=1?[D,D/a]:[D*a,D]}}
async function loadAll(){const ims=await Promise.all(LV.map((l,i)=>loadImg(`img/l${i+1}.png`)));const ai=await loadImg("img/rainbow.png");
 LV.forEach((l,i)=>{IMGS[i]=ims[i];const c=charMat(ims[i]);CMAT[i]=c.mat;CSZ[i]=c.sz});
 {const c=charMat(ai);ANDI_CM=c.mat;ANDI_SZ=c.sz}
 $("#chain").innerHTML=LV.map((l,i)=>`<i style="background-image:url(img/l${i+1}.png);--c:${l.c}55" title="${l.n}"></i>`).join("")}

/* ---------- 物理 ---------- */
let balls=[],uid=0;
function mkBall(lv,x,y,andi){const r=andi?ANDI.r:LV[lv].r;const o=new THREE.Object3D(),m=new THREE.Mesh(PLANE,andi?ANDI_CM:CMAT[lv]);const sz=andi?ANDI_SZ:CSZ[lv];m.scale.set(sz[0],sz[1],1);o.add(m);scene.add(o);const sh=new THREE.Mesh(SHG,SHM);sh.rotation.x=-Math.PI/2;scene.add(sh);
 const b={id:uid++,lv,andi:!!andi,x,y,vx:0,vy:0,r,m:r*r,ang:0,av:0,age:0,dead:false,o,mesh:m,sh,sq:0,sqT:9,sqA:0,grow:1,sw:0,px:x,z:-(andi?0:lv)*.035-(uid%9)*.004};upd3(b);balls.push(b);return b}
function kill(b){b.dead=true;scene.remove(b.o);scene.remove(b.sh)}
function upd3(b){const s=b.r*b.grow;b.o.position.set(b.x,b.y,b.z);{const k=Math.max(.25,1-(b.y-b.r)/9)*b.r*b.grow;b.sh.position.set(b.x+.08,.07,.15);b.sh.scale.set(k*1.05,k*.42,1);b.sh.material=SHM;b.sh.renderOrder=1}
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
/* 1.2.3：过红线 2.5 秒才结束（不再分整只过线加速）；离开红线倒计时慢慢退回去 */
const DLIM=3;   /* 1.2.4：用户定的，过红线 3 秒才输 */
let warnCd=0,score=0,best=0,maxLv=0,combo=0,comboT=0,state="play",dangerT=0,shakes=1,drops=0,andiAt=20,camShake=0;
let SAVE={best:0,games:0,followed:0,dex:[0],mute:0,v:5};try{const o=JSON.parse(localStorage.getItem("naiwa-merge")||"{}");if(o.v!==5){o.dex=[0];o.v=5}Object.assign(SAVE,o)}catch(e){}best=SAVE.best||0;   // v2：进化链换了，图鉴重新收集
function save(){SAVE.best=best;try{localStorage.setItem("naiwa-merge",JSON.stringify(SAVE))}catch(e){}}
const TRI=n=>n*(n+1)/2;
function doMerges(){for(const m of merges){
 if(m.andi){const t=m.t;if(t.dead)continue;burst(m.andi.x,m.andi.y,"#FFFFFF",18,1);voice("laugh1",.7);
  if(t.lv<LV.length-1){const nb=mkBall(t.lv+1,t.x,t.y+.1,false);nb.vx=t.vx;nb.vy=3;nb.grow=.55;kill(t);addScore(TRI(t.lv+2),nb);reach(t.lv+1);say(`彩虹奶蛙碰了碰${LV[t.lv].n}，它变成了${LV[t.lv+1].n}！`)}
  else{addScore(500,t);say(`彩虹奶蛙抱了抱${LV[LV.length-1].n}，+500！`)}continue}
 const{a,b}=m;const tm=a.m+b.m,x=(a.x*a.m+b.x*b.m)/tm,y=(a.y*a.m+b.y*b.m)/tm,lv=a.lv;
 shock(x,y,LV[lv].r,lv);burst(x,y,LV[lv].c,10+lv*3,LV[lv].r);ring(x,y,LV[Math.min(lv+1,LV.length-1)].r,LV[Math.min(lv+1,LV.length-1)].c);
 if(lv===LV.length-1){addScore(2000,{x,y});banner("两只大魔王合体！","+2000");voice("laugh3");camShake=.6;continue}
 const nb=mkBall(lv+1,x,y,false);nb.vx=(a.vx*a.m+b.vx*b.m)/tm;nb.vy=Math.max(2,(a.vy*a.m+b.vy*b.m)/tm+2);nb.grow=.6;
 combo=comboT>0?combo+1:1;comboT=1.2;
 addScore(TRI(lv+2)*(combo>1?combo:1),nb);reach(lv+1);pop(lv+1);
 if(combo>=2)showCombo(combo);
 if(lv+1===LV.length-1){banner("奶蛙大魔王降临！","挤出最大的奶蛙啦");voice("laugh3");camShake=.5}
 else if(lv+1>=7||combo>=2)voice(["laugh1","laugh2","laugh3"][Math.min(2,Math.floor((lv+combo)/3))],clamp(.45+combo*.15,.5,1.3))}
 merges=[]}
function reach(lv){if(state==="title")return;if(lv===1&&TUT.on){TUT.event("merge")}if(lv===1&&!SAVE.followed&&TUT.on){TUT.gateAfter=1}else if(lv===1&&!SAVE.followed&&state==="play"&&window.FOLLOW_GATE&&!window.__gateOn){window.__gateOn=1;state="gate";setTimeout(()=>FOLLOW_GATE({title:"关注主播，继续挤奶蛙",desc:"关注 {who}，<br>就能一直玩奶蛙挤挤乐！",ok:()=>{SAVE.followed=1;save();window.__gateOn=0;if(state==="gate")state="play";say("谢谢关注！继续挤～")},no:()=>{}}),650)}if(!SAVE.dex.includes(lv)){SAVE.dex.push(lv);save();if(lv>=1)newCard(lv)}if(lv>maxLv){maxLv=lv;if(lv===11){shakes++;$("#shakeN").textContent=shakes;$("#shake").disabled=false;say(`合出${LV[11].n}！送你一次摇一摇～`)}}drawChain()}
function drawChain(){[...$("#chain").children].forEach((e,i)=>{e.classList.toggle("got",i<=maxLv);e.classList.toggle("max",i===maxLv)});$("#evoMax").textContent="最大："+LV[maxLv].n;$("#evoN").textContent=(maxLv+1)+"/"+LV.length}
function addScore(n,at){score+=n;$("#score").textContent=score;if(at)floatTxt(at.x,at.y,"+"+n)}

/* ---------- 掉落 ---------- */
let cur=0,nxt=0,aimX=0,cd=0,held=null,lastDropT=0;
function rollLv(){if(TUT.on&&TUT.step<=4)return 0;if(++drops>=andiAt){andiAt=drops+18+Math.floor(rnd()*10);return -1}const w=[.3,.27,.22,.14,.07],top=Math.min(4,1+Math.floor(maxLv/2));let s=0;for(let i=0;i<=top;i++)s+=w[i];let r=rnd()*s;for(let i=0;i<=top;i++){r-=w[i];if(r<=0)return i}return 0}
function newHeld(){const lv=cur;held=mkBall(lv<0?0:lv,aimX,DROPY,lv<0);held.held=true;held.age=-99;held.grow=.5;showNext();if(state==="play")SFX.ding()}
function showNext(){$("#next").innerHTML=`<img src="${nxt<0?"img/andi.png":`img/l${nxt+1}.png`}" alt="">`}
function drop(){if(state!=="play"||!held||performance.now()-lastDropT<520||(TUT.on&&TUT.block))return;if(TUT.on)TUT.event("drop");SFX.click();held.held=false;held.age=0;held.vy=-2;held=null;lastDropT=performance.now();CTRL.press=1;blip(520,.05,"triangle",.06);if(cur<0)say("彩虹奶蛙下去了！碰到谁，谁就升一级～");cur=nxt;nxt=rollLv();setTimeout(()=>{if(state==="play")newHeld()},300);hideTip()}

/* ---------- 输入 ---------- */
function toWorldX(cx){const r=cv.getBoundingClientRect(),ndc=((cx-r.left)/r.width)*2-1;const v=new THREE.Vector3(ndc,0,.5).unproject(camera);const dir=v.sub(camera.position).normalize();const t=(0-camera.position.z)/dir.z;return camera.position.x+dir.x*t}
let down=false;
cv.addEventListener("pointerdown",e=>{audio();down=true;aimX=toWorldX(e.clientX)});
cv.addEventListener("pointermove",e=>{if(down||e.pointerType==="mouse"){aimX=toWorldX(e.clientX);if(down&&TUT.on)TUT.event("drag")}});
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
function gameOver(){state="over";$("#over").hidden=false;$("#oT").textContent="满啦！";$("#oScore").textContent=score;SAVE.games=(SAVE.games||0)+1;LB.submit(score);
 if(score>best){best=score;$("#oBest").textContent="新纪录！";}else $("#oBest").textContent="最高 "+best;save();
 $("#oMax").textContent="这局最大："+LV[maxLv].n;$("#best").textContent="最高 "+best;voice("laugh2")}
function restart(){for(const b of balls){scene.remove(b.o);scene.remove(b.sh)}balls=[];merges=[];score=0;maxLv=0;combo=0;dangerT=0;shakes=1;drops=0;andiAt=20;state="play";$("#over").hidden=true;$("#score").textContent=0;$("#shakeN").textContent="1";$("#shake").disabled=false;drawChain();
 cur=0;nxt=rollLv();aimX=0;if(held){scene.remove(held.o);scene.remove(held.sh)}held=null;newHeld();say("两个一样的碰在一起，就会合成更大的！")}

/* ---------- 镜头 ---------- */
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;
 const vf=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));const needW=(TW+1.0)/2,needH=(GH+SIGN_H+.9)/2;   // 鱼缸 + 上下给界面留的位置
 const TB=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tb"))||0;const top=(90+TB)/h,bot=96/h;const hFrac=1-top-bot;const dH=needH/(vf*hFrac),dW=needW/(vf*camera.aspect);const d=Math.max(dH,dW);
 const cy=(GH+SIGN_H-.5)/2+(top-bot)*vf*d;camera.position.set(0,cy+d*.1,d);camera.lookAt(0,cy-.2,0);camera.updateProjectionMatrix();camBase.copy(camera.position);CAMP.tg.set(0,cy-.2,0);
 // 主页：机器占上面约 60%，下面留给面板；镜头离近一点、斜着看
 const tTop=(40+TB)/h,tBot=.3,tf=1-tTop-tBot,tH=(GH+SIGN_H+2.2)/2,td=Math.max(tH/(vf*tf),needW*1.02/(vf*camera.aspect));
 const tcy=(GH+SIGN_H+.6)/2+(tTop-tBot)*vf*td;CAMP.td=td;CAMP.tt.set(0,tcy-.6,0);CAMP.ty=tcy+td*.16}
const CAMP={k:1,tg:new THREE.Vector3(),tt:new THREE.Vector3(),td:30,ty:10,p:new THREE.Vector3(),t:new THREE.Vector3()};
function camPose(dt,now){CAMP.k+=((state==="title"?1:0)-CAMP.k)*Math.min(1,dt*2.6);const k=CAMP.k*CAMP.k*(3-2*CAMP.k);
 const a=Math.sin(now/5200)*.3;const tp=new THREE.Vector3(Math.sin(a)*CAMP.td,CAMP.ty,Math.cos(a)*CAMP.td);
 CAMP.p.copy(camBase).lerp(tp,k);CAMP.t.copy(CAMP.tg).lerp(CAMP.tt,k);
 camera.position.copy(CAMP.p);if(camShake>0)camera.position.add(new THREE.Vector3((rnd()-.5)*camShake*.6,(rnd()-.5)*camShake*.6,0));camera.lookAt(CAMP.t)}
const camBase=new THREE.Vector3();addEventListener("resize",resize);

/* ---------- 主循环 ---------- */
let last=performance.now();
function frame(now){requestAnimationFrame(frame);if(window.BILI_BLOCK){renderer.render(scene,camera);return}const dt=Math.min(.033,(now-last)/1000);last=now;
 if(state==="play"||state==="title"){const n=8;for(let i=0;i<n;i++){if(held){held.x=clamp(aimX,L+held.r,R-held.r);held.y=DROPY;held.vx=held.vy=0}step(dt/n);doMerges()}
  if(cd>0)cd-=dt;if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  if(state==="play"){let over=0,near=false;for(const b of balls){if(b.held||b.age<=1)continue;if(b.blownT>performance.now()&&b.vy>-.5)continue;if(b.y+b.r>DL)over=1;if(b.y+b.r>DL-1.6)near=true}dangerT=over?dangerT+dt*over:Math.max(0,dangerT-dt);if(dangerT>DLIM)gameOver();
   if(near&&warnCd<=0){warnCd=12;say("要满啦！快合掉上面的团子！");voice("gaga",.5)}warnCd-=dt}
  else titleTick(dt)}
 else for(const b of balls){b.sqT+=dt}
 fxTick(dt);
 for(const b of balls){if(b.held&&b.grow<1)b.grow=Math.min(1,b.grow+dt*5);upd3(b)}
 if(held&&state==='play'){guide.visible=true;guide.position.x=held.x;const h=DROPY-held.r;guide.scale.y=h;guide.position.y=h/2}else guide.visible=false;
 clawTick(dt,now);bulbTick(now);marqTick(now);
 dline.material.opacity=dangerT>0?.55+.45*Math.sin(now/80):.4;
 for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t-=dt;if(p.t<=0){parts.splice(i,1);continue}p.vy-=18*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}
 for(let i=0;i<PN;i++){const p=parts[i];if(p){pPos[i*3]=p.x;pPos[i*3+1]=p.y;pPos[i*3+2]=p.z;pCol[i*3]=p.c.r;pCol[i*3+1]=p.c.g;pCol[i*3+2]=p.c.b}else pPos[i*3+1]=-99}
 pGeo.attributes.position.needsUpdate=pGeo.attributes.color.needsUpdate=true;
 if(camShake>0)camShake-=dt;camPose(dt,now);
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
 $("#tBest").textContent=best?`最高分 ${best} · 已收集 ${SAVE.dex.length}/${LV.length} 种奶蛙`:"第一次玩？试试看能合到第几级～";drawChain()}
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
function dex(){modal(`奶蛙图鉴 ${SAVE.dex.length}/${LV.length}`,`<div class="dex">${LV.map((l,i)=>{const got=SAVE.dex.includes(i);return`<div class="${got?"":"no"}"><img src="img/l${i+1}.png" alt=""><small>第 ${i+1} 级</small><b>${got?l.n:"？？？"}</b></div>`}).join("")}</div>`)}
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
window.music=null;const music={on:false,t:0,step:0,timer:0,
 start(){if(SAVE.mute||!AC||this.on)return;this.on=true;this.t=AC.currentTime+.1;this.step=0;this.timer=setInterval(()=>this.sched(),100)},
 stop(){this.on=false;clearInterval(this.timer)},
 sched(){if(!AC||document.hidden)return;const bpm=this.bpm||112,sp=60/bpm/2;
  const C=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]],MEL=[72,74,76,79,76,74,72,69, 72,74,76,74,72,69,67,69, 65,67,69,72,69,67,65,64, 67,69,71,74,71,69,67,62];
  while(this.t<AC.currentTime+.4){const s=this.step,bar=Math.floor(s/8)%4,ch=C[bar];
   if(s%8===0)for(const n of ch)this.note(n-12,sp*7.5,.035,"triangle");
   if(s%2===0)this.note(ch[0]-24,sp*1.6,.06,"sine");
   const m=MEL[s%32];if(s%32<28||s%2===0)this.note(m,sp*.9,.03,"square");
   this.t+=sp;this.step++}},
 note(n,d,v,type){const f=440*Math.pow(2,(n-69)/12),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,this.t);g.gain.linearRampToValueAtTime(v,this.t+.01);g.gain.exponentialRampToValueAtTime(.0005,this.t+d);o.connect(g).connect(AC.destination);o.start(this.t);o.stop(this.t+d+.05)}};
window.music=music;function muteUI(){$("#mute").classList.toggle("off",!!SAVE.mute)}muteUI();
$("#mute").onclick=()=>{audio();SAVE.mute=SAVE.mute?0:1;save();muteUI();if(SAVE.mute)music.stop();else music.start()};
{const _v=voice;voice=function(k,v){if(SAVE.mute)return;_v(k,v)}}
{const _b=blip;blip=function(){if(SAVE.mute)return;_b.apply(this,arguments)}}
{const _p=pop;pop=function(l){if(SAVE.mute)return;_p(l)}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&music.on&&AC)music.t=Math.max(music.t,AC.currentTime+.05)});

/* ===== 0.4 奶蛙挤挤乐 ===== */
/* 合成冲击波：合体那一下把周围的奶蛙往外弹，越大的合成弹得越远 */
function shock(x,y,r,lv){const R2=r*2.6+1.2,P=7+lv*1.6;for(const b of balls){if(b.dead||b.held)continue;const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy)||.01;if(d>R2)continue;const k=(1-d/R2)*P/Math.sqrt(b.m);
  b.vx+=dx/d*k;b.vy+=Math.max(.3,dy/d+.6)*k;if(k>1.5)b.blownT=performance.now()+1600;b.av+=(Math.random()-.5)*k*1.5;hit(b,-dx/d,-dy/d,k*1.2)}
 SFX.boom(lv);if(lv>=4)camShake=Math.max(camShake,.12+lv*.03)}
/* 被重重撞到时冒一个小表情 */
function emote(b){const p=toScreen(b.x,b.y+b.r*1.05),e=document.createElement("b");e.textContent=["！","♪","？！","嘿","哎呀"][Math.floor(Math.random()*5)];
 e.style.cssText=`position:absolute;left:${p.x}px;top:${p.y}px;transform:translate(-50%,-50%) scale(.6);font-size:18px;color:#fff;background:#FB6F9A;padding:2px 8px;border-radius:10px 10px 10px 2px;pointer-events:none;transition:transform .25s cubic-bezier(.3,1.7,.5,1),opacity .6s .5s;font-weight:normal;z-index:3;white-space:nowrap`;
 $("#app").appendChild(e);requestAnimationFrame(()=>{e.style.transform="translate(-50%,-140%) scale(1)";e.style.opacity="0"});setTimeout(()=>e.remove(),1150)}

/* ===== 新手引导：异世界奶蛙来讲解（第一次玩才出现） ===== */
const TUT={on:false,step:0,block:false,gateAfter:0,
 S:[{t:"你好呀！我是从异世界掉进奶蛙池的<b>异世界奶蛙</b>～<br>这台娃娃机，我来教你玩！",tap:1},
  {t:"手指按住屏幕<b>左右拖动</b>，<br>上面的爪子会跟着你走～",wait:"drag",hand:"drag"},
  {t:"好！现在<b>松开手</b>，<br>爪子就会把奶蛙丢下去！",wait:"drop",hand:"tap"},
  {t:"再丢一只<b>一样的</b>奶蛙蛋，<br>让它们<b>挤在一起</b>——",wait:"merge"},
  {t:"看！两只奶蛙蛋挤成了<b>鼠鼠奶蛙</b>！<br>越挤越大，一路挤到<b>奶蛙大魔王</b>！",tap:1},
  {t:"注意这条<b>红色虚线</b>：<br>奶蛙堆过线太久，这局就结束啦。",tap:1,line:1},
  {t:"偶尔会掉下<b>彩虹奶蛙</b>，碰到谁谁就升一级～<br>卡住了就按左下角的<b>摇一摇</b>！加油！",tap:1}],
 start(){if(SAVE.tut)return;this.on=true;this.step=0;cur=0;nxt=0;if(held){held.dead=true;scene.remove(held.o);scene.remove(held.sh);balls=balls.filter(b=>b!==held);held=null}newHeld();this.show()},   // 引导时前两只都是奶蛙蛋，保证能合成
 show(){const s=this.S[this.step];$("#tut").hidden=false;$("#tutTx").innerHTML=s.t;$("#tutNext").style.display=s.tap?"":"none";this.block=!!s.tap;$("#tut").classList.toggle("block",this.block);
  const hd=$("#tutHand");hd.className=s.hand||"";const b=$("#tut .tBub");b.style.animation="none";void b.offsetWidth;b.style.animation="";
  if(s.line){dline.material.opacity=1;this.lineT=2.5}voice(this.step===0?"laugh1":"gaga",.4)},
 next(){this.step++;if(this.step>=this.S.length)return this.end();this.show()},
 event(k){if(!this.on)return;const s=this.S[this.step];if(s&&s.wait===k)setTimeout(()=>{if(this.on&&this.S[this.step]===s)this.next()},k==="merge"?700:k==="drop"?250:500)},
 end(){this.on=false;this.block=false;$("#tut").hidden=true;SAVE.tut=1;save();
  if(this.gateAfter&&!SAVE.followed&&window.FOLLOW_GATE){this.gateAfter=0;state="gate";FOLLOW_GATE({title:"关注主播，继续挤奶蛙",desc:"关注 {who}，<br>就能一直玩奶蛙挤挤乐！",ok:()=>{SAVE.followed=1;save();if(state==="gate")state="play";say("谢谢关注！继续挤～")},no:()=>{}})}}};
$("#tut").addEventListener("click",()=>{if(TUT.on&&TUT.S[TUT.step].tap){audio();TUT.next()}});
{const _r=restart;restart=function(){_r();setTimeout(()=>TUT.start(),400)}}
