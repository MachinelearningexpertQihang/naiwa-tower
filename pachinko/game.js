/* ===================== 奶蛙弹珠 0.1 =====================
   竖着的 3D 弹珠街机。物理全在 phys.js 里真算（撞钉、撞弹簧球、撞安迪挡板、弹珠互撞），这里负责画、声音、经济。
   经济：每天 300 颗弹珠（0 点补满、不能囤）；弹珠落进槽、口袋赢「奶滴」，奶滴永久累积，用来升级。
   概率（模拟 2 万颗实测）：奶蛙嘴（头奖）约 1.2%，两边小口袋约 5.7%，底部槽中间多两边少。 */
const $=s=>document.querySelector(s);
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k,rnd=Math.random;
const VER="0.1";

/* ---------- 存档 ---------- */
const KEY="naiwa-pachi";
const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
const SAVE={milk:0,balls:300,day:"",up:{},mute:0,buys:0,best:0,dayMilk:0,tut:0,jack:0};
try{Object.assign(SAVE,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(SAVE))}catch(e){}}
const lv=k=>SAVE.up[k]||0;
const dailyCap=()=>300+lv("daily")*20;
function newDay(){if(SAVE.day!==today()){SAVE.day=today();SAVE.balls=dailyCap();SAVE.buys=0;SAVE.dayMilk=0;save();return true}return false}
const fresh=newDay();

/* ---------- 升级（只让奶滴更多，不让一天玩更久；每日弹珠最多 +100） ---------- */
const UPS=[
 {k:"mult",n:"奶滴加成",d:l=>`所有槽和口袋赢的奶滴 ×${(1+l*.25).toFixed(2)}`,max:12,cost:l=>Math.round(150*Math.pow(1.55,l))},
 {k:"mouth",n:"奶蛙嘴张大",d:l=>`头奖口变宽：约 ${JACK_P[Math.min(l,4)]}% 进头奖`,max:4,cost:l=>Math.round(400*Math.pow(1.9,l))},
 {k:"party",n:"狂欢更久",d:l=>`头奖时天上掉 ${20+l*5} 颗金弹珠`,max:6,cost:l=>Math.round(300*Math.pow(1.7,l))},
 {k:"pocket",n:"小口袋奖励",d:l=>`两边小口袋：+${2+Math.floor(l/2)} 颗弹珠，奶滴 ×${(1+l*.3).toFixed(1)}`,max:6,cost:l=>Math.round(250*Math.pow(1.65,l))},
 {k:"daily",n:"每日弹珠",d:l=>`每天 ${300+l*20} 颗（最多 400）`,max:5,cost:l=>Math.round(1200*Math.pow(2,l))}];
/* 奶蛙嘴每级加宽后的实测概率（tools/sim.cjs 跑出来的） */
const JACK_P=["1.5","1.9","2.1","2.9","3.9"];
const MOUTH_W=[.44,.47,.5,.53,.56];

/* ---------- 物理 ---------- */
const PB=PACH.makeBoard({pockets:[{x:0,y:4.35,w:MOUTH_W[Math.min(lv("mouth"),4)],k:"jack"},{x:-3.15,y:7.55,w:.44,k:"mid"},{x:3.15,y:7.55,w:.44,k:"mid"}]});
const SLOT_V=[10,5,2,1,3,1,2,5,10];

/* ---------- three.js ---------- */
const cv=$("#cv");
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
const scene=new THREE.Scene();
{const c=document.createElement("canvas");c.width=512;c.height=1024;const g=c.getContext("2d"),gr=g.createLinearGradient(0,0,0,1024);
 gr.addColorStop(0,"#1E1426");gr.addColorStop(.6,"#3A2537");gr.addColorStop(1,"#5B3A48");g.fillStyle=gr;g.fillRect(0,0,512,1024);
 let s7=5;const r7=()=>(s7=(s7*16807)%2147483647)/2147483647;
 for(let i=0;i<24;i++){const x=r7()*512,y=r7()*900,r=12+r7()*60,col=["255,190,170","255,220,190","255,160,180","200,170,255"][i%4];const rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,`rgba(${col},.3)`);rg.addColorStop(1,`rgba(${col},0)`);g.fillStyle=rg;g.fillRect(x-r,y-r,r*2,r*2)}
 scene.background=new THREE.CanvasTexture(c)}
const camera=new THREE.PerspectiveCamera(40,1,.1,300);
{const pm=new THREE.PMREMGenerator(renderer),es=new THREE.Scene();es.background=new THREE.Color(0xC9B6C2);
 const lb=(c,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);es.add(m)};
 lb(0xFFFFFF,0,10,2,10,.4,6);lb(0xFFB6DA,-10,3,0,.4,8,10);lb(0xA8E6FF,10,3,0,.4,8,10);lb(0xFFF4E0,0,3,12,14,5,.4);lb(0x4E3A60,0,-8,0,30,.4,30);lb(0xFF7FB0,0,4,-12,8,3,.4);
 scene.environment=pm.fromScene(es,.035).texture}
scene.add(new THREE.HemisphereLight(0xFFF4FF,0x8A5AA8,.45));
const key=new THREE.DirectionalLight(0xFFFFFF,.6);key.position.set(7,20,14);scene.add(key);
const M={pearl:new THREE.MeshPhysicalMaterial({color:0xB99A9E,envMapIntensity:.45,roughness:.3,clearcoat:1,clearcoatRoughness:.08}),
 rose:new THREE.MeshStandardMaterial({color:0xE9AE9C,metalness:.85,roughness:.28}),
 chrome:new THREE.MeshStandardMaterial({color:0xFFFFFF,metalness:1,roughness:.14}),
 gold:new THREE.MeshStandardMaterial({color:0xF2C46A,metalness:1,roughness:.2}),
 dark:new THREE.MeshStandardMaterial({color:0x2B1A2A,roughness:.6})};
function rbox(w,h,d,r,mat){r=Math.min(r,w/2-.01,h/2-.01);const sh=new THREE.Shape(),x=-w/2,y=-h/2;sh.moveTo(x+r,y);sh.lineTo(x+w-r,y);sh.quadraticCurveTo(x+w,y,x+w,y+r);sh.lineTo(x+w,y+h-r);sh.quadraticCurveTo(x+w,y+h,x+w-r,y+h);sh.lineTo(x+r,y+h);sh.quadraticCurveTo(x,y+h,x,y+h-r);sh.lineTo(x,y+r);sh.quadraticCurveTo(x,y,x+r,y);
 const bv=Math.min(.12,d/4),g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.01,d-2*bv),bevelEnabled:true,bevelThickness:bv,bevelSize:bv*.8,bevelSegments:3,curveSegments:8});g.translate(0,0,-(d-2*bv)/2);return new THREE.Mesh(g,mat)}
function put(m,x,y,z){m.position.set(x,y,z);scene.add(m);return m}
function canvasTex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
const IMG={};function loadImg(n){return new Promise(r=>{const i=new Image();i.onload=()=>{IMG[n]=i;r(i)};i.onerror=()=>r(null);i.src="img/"+n+".png"})}

/* ---------- 机台 ---------- */
const BACKZ=-.26,GLASSZ=.5;
function buildMachine(){
 // 背板：深丝绒 + 中间一束柔光 + 玫瑰金细弧线
 const bt=canvasTex(512,820,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#3A1830");gr.addColorStop(.5,"#2A1226");gr.addColorStop(1,"#1C0C1A");g.fillStyle=gr;g.fillRect(0,0,w,h);
  const sp=g.createRadialGradient(w/2,h*.45,10,w/2,h*.45,w*.75);sp.addColorStop(0,"rgba(255,170,200,.18)");sp.addColorStop(1,"rgba(255,170,200,0)");g.fillStyle=sp;g.fillRect(0,0,w,h);
  const vg=g.createRadialGradient(w/2,h/2,w*.3,w/2,h/2,w*1.05);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.55)");g.fillStyle=vg;g.fillRect(0,0,w,h)});
 put(new THREE.Mesh(new THREE.PlaneGeometry(10,16.4),new THREE.MeshLambertMaterial({map:bt})),0,8.2,BACKZ);
 // 内壁（从背板一直到玻璃，倾斜后能看到厚度）
 for(const x of[-5.08,5.08])put(rbox(.16,16.4,GLASSZ-BACKZ+.1,.05,M.rose),x,8.2,(BACKZ+GLASSZ)/2);
 put(rbox(10.3,.16,GLASSZ-BACKZ+.1,.05,M.rose),0,16.42,(BACKZ+GLASSZ)/2);
 // 墙上的斜挡片
 for(const y of PB.ledges)for(const sx of[-1,1]){const m=rbox(.78,.12,.62,.05,M.rose);m.rotation.z=sx*Math.atan2(.42,.65);put(m,sx*4.67,y-.21,BACKZ+.31)}
 // 两侧立柱、底座、顶上弧形招牌
 for(const x of[-5.32,5.32])put(rbox(.64,17.4,1.5,.24,M.pearl),x,7.9,.05);
 for(const x of[-5.02,5.02])put(rbox(.06,16.6,.6,.02,M.rose),x,8.1,.4);
 put(rbox(11.4,2.6,1.9,.3,M.pearl),0,-1.4,.2);
 put(rbox(11.2,.16,.5,.06,M.rose),0,-.08,.6);
 // 接珠盘：前面一个托盘，里面堆着今天剩下的弹珠
 put(rbox(6.4,.5,1.3,.22,M.chrome),0,-1.05,1.05);
 TRAY.init();
 // 招牌
 const sign=rbox(10.6,2.3,.5,.5,new THREE.MeshPhysicalMaterial({color:0x3A1E2E,roughness:.3,clearcoat:1,clearcoatRoughness:.06}));put(sign,0,17.55,.25);
 put(rbox(11,2.6,.32,.6,M.rose),0,17.55,.12);
 const st=canvasTex(1280,280,(g,w,h)=>{g.textAlign="center";g.textBaseline="middle";g.font='900 170px "PingFang SC","Microsoft YaHei",sans-serif';
  g.shadowColor="rgba(255,150,180,.9)";g.shadowBlur=36;g.fillStyle="#FFB8C8";g.fillText("奶蛙弹珠",w/2+70,h/2+8);g.shadowBlur=0;g.lineWidth=5;g.strokeStyle="#F3C3AE";g.strokeText("奶蛙弹珠",w/2+70,h/2+8);
  const gr=g.createLinearGradient(0,40,0,240);gr.addColorStop(0,"#FFFFFF");gr.addColorStop(1,"#FFC2D2");g.fillStyle=gr;g.fillText("奶蛙弹珠",w/2+70,h/2+8);
  if(IMG.l9){const im=IMG.l9,s=230/im.height;g.drawImage(im,70,25,im.width*s,230)}});
 put(new THREE.Mesh(new THREE.PlaneGeometry(10.2,2.23),new THREE.MeshBasicMaterial({map:st,transparent:true})),0,17.55,.53);
 // 招牌一圈跑马灯泡
 {const pts=[];const w=10.2,h=2.1,y0=17.55;for(let i=0;i<=24;i++){pts.push([-w/2+i*w/24,y0+h/2],[-w/2+i*w/24,y0-h/2])}for(let i=1;i<5;i++){pts.push([-w/2,y0-h/2+i*h/5],[w/2,y0-h/2+i*h/5])}
  const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:0xFFFFFF}),pts.length);const o=new THREE.Object3D();
  pts.forEach(([x,y],i)=>{o.position.set(x,y,.62);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,new THREE.Color(0xFFF1D6))});scene.add(im);BULBS.m=im;BULBS.n=pts.length}
 // 落珠口：顶上一个镀铬小漏斗
 put(rbox(3.2,.18,.5,.06,M.chrome),0,15.55,.1);
 GHOST.m=put(new THREE.Mesh(new THREE.SphereGeometry(.2,20,14),new THREE.MeshPhysicalMaterial({color:0xFFFFFF,metalness:.9,roughness:.08,transparent:true,opacity:.55})),0,PB.gateY,0);
 // 玻璃
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(10,16.4),new THREE.MeshPhysicalMaterial({color:0xFFFFFF,transparent:true,opacity:.05,roughness:.04,metalness:0,clearcoat:.4,envMapIntensity:.4,depthWrite:false}));put(gl,0,8.2,GLASSZ);
 for(const[x,w,o]of[[-3.2,.5,.05],[-2.5,.12,.06]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,22),new THREE.MeshBasicMaterial({color:0xFFFFFF,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.z=-.35;put(m,x,8,GLASSZ+.01)}
}
const BULBS={m:null,n:0};const BC1=new THREE.Color(0xFFF1D6),BC2=new THREE.Color(0x8A4A5A),BC3=new THREE.Color(0xFFD27A);
function bulbTick(now){if(!BULBS.m)return;const fast=PARTY.t>0,k=Math.floor(now/(fast?60:150));for(let i=0;i<BULBS.n;i++)BULBS.m.setColorAt(i,fast?((i+k)%2?BC3:BC2):((i+k)%4===0?BC2:BC1));BULBS.m.instanceColor.needsUpdate=true}

/* ---------- 钉子、弹簧球、口袋、安迪挡板、槽 ---------- */
const PEG={pin:null,cap:null,hit:new Map()};const CAPC=new THREE.Color(0xFFFFFF),CAPH=new THREE.Color(0xFF7FAE),CAPD=new THREE.Color(0xF2C9A8);
function buildField(){
 const pins=PB.pegs;
 PEG.pin=new THREE.InstancedMesh(new THREE.CylinderGeometry(PB.pr*.55,PB.pr*.55,.62,10),M.chrome,pins.length);
 PEG.cap=new THREE.InstancedMesh(new THREE.SphereGeometry(PB.pr*1.15,16,10),new THREE.MeshStandardMaterial({color:0xFFFFFF,metalness:1,roughness:.16}),pins.length);
 const pst=canvasTex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,"rgba(10,0,10,.55)");r.addColorStop(1,"rgba(10,0,10,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
 PEG.sh=new THREE.InstancedMesh(new THREE.PlaneGeometry(.34,.62),new THREE.MeshBasicMaterial({map:pst,transparent:true,depthWrite:false}),pins.length);
 const o=new THREE.Object3D();pins.forEach((p,i)=>{o.position.set(p.x,p.y,BACKZ+.31);o.rotation.set(Math.PI/2,0,0);o.updateMatrix();PEG.pin.setMatrixAt(i,o.matrix);
  o.position.set(p.x,p.y,BACKZ+.62);o.rotation.set(0,0,0);o.scale.set(1,1,.7);o.updateMatrix();PEG.cap.setMatrixAt(i,o.matrix);o.scale.set(1,1,1);
  o.position.set(p.x-.05,p.y-.2,BACKZ+.012);o.rotation.set(0,0,-.2);o.updateMatrix();PEG.sh.setMatrixAt(i,o.matrix);
  PEG.cap.setColorAt(i,p.div||p.rim||p.guard?CAPD:CAPC)});
 PEG.cap.instanceColor.needsUpdate=true;scene.add(PEG.pin,PEG.cap,PEG.sh);
 // 弹簧球：玫瑰金圆柱，顶上是奶蛙脸
 const face=IMG.l9?canvasTex(256,256,(g,w,h)=>{g.fillStyle="#FFE6EE";g.beginPath();g.arc(128,128,128,0,TAU);g.fill();const im=IMG.l9,s=Math.min(220/im.width,300/im.height);g.save();g.beginPath();g.arc(128,128,118,0,TAU);g.clip();g.drawImage(im,128-im.width*s/2,20,im.width*s,im.height*s);g.restore()}):null;
 PB.bumps.forEach(b=>{const grp=new THREE.Group();const body=new THREE.Mesh(new THREE.CylinderGeometry(b.r,b.r*1.05,.5,32),M.rose);body.rotation.x=Math.PI/2;grp.add(body);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(b.r+.02,.04,8,32),new THREE.MeshBasicMaterial({color:0xFF9CC0}));ring.position.z=.26;grp.add(ring);
  if(face){const f=new THREE.Mesh(new THREE.CircleGeometry(b.r*.86,32),new THREE.MeshBasicMaterial({map:face}));f.position.z=.27;grp.add(f)}
  grp.position.set(b.x,b.y,0);scene.add(grp);b.mesh=grp;b.ring=ring;b.pulse=0});
 // 口袋：奶蛙嘴（金）和两个小口袋（粉）
 PB.pockets.forEach(q=>{const jack=q.k==="jack",mat=jack?M.gold:M.rose;
  const cup=rbox(q.w+.38,.14,.5,.05,mat);put(cup,q.x,q.y-.46,0);
  const glow=new THREE.Mesh(new THREE.PlaneGeometry(q.w+.2,.36),new THREE.MeshBasicMaterial({color:jack?0xFFD27A:0xFF9CC0,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));put(glow,q.x,q.y-.24,BACKZ+.02);q.glow=glow;
  const lt=canvasTex(256,80,(g,w,h)=>{g.textAlign="center";g.textBaseline="middle";g.font='bold 46px "PingFang SC",sans-serif';g.fillStyle=jack?"#FFE3A0":"#FFC2D6";g.fillText(jack?"奶蛙嘴":"+弹珠",w/2,h/2)});
  put(new THREE.Mesh(new THREE.PlaneGeometry(1.4,.44),new THREE.MeshBasicMaterial({map:lt,transparent:true})),q.x,q.y-.86,BACKZ+.03);
  if(jack&&IMG.l9){const im=IMG.l9,a=im.width/im.height,fr=new THREE.Mesh(new THREE.PlaneGeometry(1.5*a,1.5),new THREE.MeshBasicMaterial({map:new THREE.Texture(im),transparent:true,opacity:.9,depthWrite:false}));fr.material.map.needsUpdate=true;put(fr,q.x,q.y+.2,BACKZ+.01)}});
 // 安迪挡板
 {const P=PB.paddle;const grp=new THREE.Group();grp.add(rbox(P.len,P.th*2,.5,P.th*.9,M.rose));
  if(IMG.andi){const im=IMG.andi,a=im.width/im.height,h=.95;const sp=new THREE.Mesh(new THREE.PlaneGeometry(h*a,h),new THREE.MeshBasicMaterial({map:new THREE.Texture(im),transparent:true,alphaTest:.3}));sp.material.map.needsUpdate=true;sp.position.set(0,P.th+h/2-.04,.05);grp.add(sp)}
  grp.position.set(P.x,P.y,0);scene.add(grp);P.mesh=grp}
 // 槽：分隔板（镀铬）、底色条、倍数
 PB.edges.forEach((x,i)=>{if(i===0||i===PB.edges.length-1)return;const m=new THREE.Mesh(new THREE.BoxGeometry(.06,PB.slotTop,.5),M.chrome);put(m,x,PB.slotTop/2,0)});
 SLOTS.length=0;for(let i=0;i<PB.slots;i++){const x0=PB.edges[i],x1=PB.edges[i+1],v=SLOT_V[i],big=v>=10;
  const strip=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0-.06,PB.slotTop),new THREE.MeshBasicMaterial({color:big?0xFFD27A:v>=5?0xFF9CC0:0xB98AA8,transparent:true,opacity:.12,blending:THREE.AdditiveBlending,depthWrite:false}));put(strip,(x0+x1)/2,PB.slotTop/2,BACKZ+.02);
  const lt=canvasTex(128,128,(g,w,h)=>{g.textAlign="center";g.textBaseline="middle";g.font=`900 ${v>=10?54:76}px "PingFang SC",sans-serif`;g.shadowColor=big?"#FFB040":"#FF7FAE";g.shadowBlur=v>=5?18:6;g.fillStyle=big?"#FFE3A0":v>=5?"#FFC2D6":"#F4DDE4";g.fillText(String(v),w/2,h/2)});
  put(new THREE.Mesh(new THREE.PlaneGeometry(.95,.95),new THREE.MeshBasicMaterial({map:lt,transparent:true})),(x0+x1)/2,.85,BACKZ+.03);
  SLOTS.push({strip,pulse:0})}}
const SLOTS=[];

/* ---------- 弹珠（一个实例网格画所有弹珠）、影子 ---------- */
const MAXB=180;
const BALLS={m:null,sh:null};const BWHITE=new THREE.Color(0xFFFFFF),BGOLD=new THREE.Color(0xFFD27A);
function buildBalls(){BALLS.m=new THREE.InstancedMesh(new THREE.SphereGeometry(PB.br,22,16),new THREE.MeshPhysicalMaterial({color:0xFFFFFF,metalness:.95,roughness:.13,envMapIntensity:1.15}),MAXB);
 BALLS.m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<MAXB;i++)BALLS.m.setColorAt(i,BWHITE);BALLS.m.count=0;scene.add(BALLS.m);
 const st=canvasTex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,"rgba(10,0,10,.6)");r.addColorStop(1,"rgba(10,0,10,0)");g.fillStyle=r;g.fillRect(0,0,64,64)});
 BALLS.sh=new THREE.InstancedMesh(new THREE.PlaneGeometry(.62,.62),new THREE.MeshBasicMaterial({map:st,transparent:true,depthWrite:false}),MAXB);BALLS.sh.count=0;scene.add(BALLS.sh)}
const _o=new THREE.Object3D();
function drawBalls(){const L=PB.balls;const n=Math.min(L.length,MAXB);BALLS.m.count=n;BALLS.sh.count=n;
 for(let i=0;i<n;i++){const b=L[i];_o.position.set(b.x,b.y,0);_o.rotation.set(0,0,b.ang);_o.updateMatrix();BALLS.m.setMatrixAt(i,_o.matrix);BALLS.m.setColorAt(i,b.free?BGOLD:BWHITE);
  _o.position.set(b.x+.07,b.y-.09,BACKZ+.015);_o.rotation.set(0,0,0);_o.updateMatrix();BALLS.sh.setMatrixAt(i,_o.matrix)}
 BALLS.m.instanceMatrix.needsUpdate=true;BALLS.sh.instanceMatrix.needsUpdate=true;if(BALLS.m.instanceColor)BALLS.m.instanceColor.needsUpdate=true}

/* 接珠盘里的弹珠：数量跟着今天剩下的弹珠变 */
const TRAY={m:null,n:48,init(){this.m=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,14,10),new THREE.MeshPhysicalMaterial({color:0xFFFFFF,metalness:.92,roughness:.08,envMapIntensity:1.3}),this.n);
  const o=new THREE.Object3D();let s=3;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<this.n;i++){const row=Math.floor(i/16),c=i%16;o.position.set(-2.8+c*.37+(row%2)*.18+(r()-.5)*.05,-.72+row*.15,.8+row*.12);o.updateMatrix();this.m.setMatrixAt(i,o.matrix)}
  scene.add(this.m);this.upd()},
 upd(){if(this.m)this.m.count=Math.round(this.n*Math.min(1,SAVE.balls/dailyCap()))}};

/* ---------- 镜头：机器往后仰 TILT，镜头在前面；按 8 个角点自动缩放进竖屏 ---------- */
const ROOT=new THREE.Group();const TILT=.42;ROOT.rotation.x=-TILT;scene.add(ROOT);
const CORN=[];for(const x of[-5.75,5.75])for(const y of[-2.75,18.9])for(const z of[-.3,1.15])CORN.push(new THREE.Vector3(x,y,z));
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 const TB=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tb"))||0;
 const top=1-2*(92+TB)/h,bot=-1+2*40/h;ROOT.updateMatrixWorld(true);const W=CORN.map(c=>c.clone().applyMatrix4(ROOT.matrixWorld));
 const dir=new THREE.Vector3(0,.2,1).normalize();let tgt=new THREE.Vector3(0,7,-2),d=30;
 const span=()=>{camera.position.copy(tgt).addScaledVector(dir,d);camera.lookAt(tgt);camera.updateMatrixWorld(true);let y0=9,y1=-9,x1=0;for(const p of W){const v=p.clone().project(camera);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);x1=Math.max(x1,Math.abs(v.x))}return{y0,y1,x1}};
 for(let it=0;it<30;it++){const s=span();const k=Math.max((s.y1-s.y0)/(top-bot),s.x1/.97);d*=Math.pow(k,.8);const s2=span();const mid=(s2.y0+s2.y1)/2,want=(top+bot)/2;tgt.y-=(want-mid)*d*Math.tan(camera.fov*Math.PI/360)*.9}
 BASE.copy(camera.position);BASET.copy(tgt)}
function resizeOld(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;
 const TB=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tb"))||0;
 const top=(92+TB)/h,bot=40/h,vf=Math.tan(camera.fov*Math.PI/360),needW=5.95,needH=(18.9+1.9)/2;
 const frac=1-top-bot,d=Math.max(needH/(vf*frac),needW/(vf*camera.aspect));
 const cy=(18.9-1.9)/2+(top-bot)*vf*d;camera.position.set(0,cy+d*.05,d);camera.lookAt(0,cy,0);camera.updateProjectionMatrix();BASE.copy(camera.position);BASET.set(0,cy,0)}
const BASE=new THREE.Vector3(),BASET=new THREE.Vector3();let shake=0;
addEventListener("resize",resize);

/* ---------- 声音 ---------- */
let AC=null;const VB={};
function audio(){if(AC){if(AC.state==="suspended")AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();for(const k of Object.keys(window.__PV||{})){const b=Uint8Array.from(atob(__PV[k]),c=>c.charCodeAt(0)).buffer;AC.decodeAudioData(b,d=>VB[k]=d,()=>{})}}catch(e){}}
function voice(k,v=.8){if(!AC||SAVE.mute||!VB[k])return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=VB[k];g.gain.value=v;s.connect(g).connect(AC.destination);s.start()}
const SFX={ok(){return AC&&!SAVE.mute},n:0,
 tone(f,t,d,v,type,f2){const o=AC.createOscillator(),g=AC.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.03)},
 nb:null,noise(){if(!this.nb){const L=AC.sampleRate*.5,b=AC.createBuffer(1,L,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<L;i++)d[i]=Math.random()*2-1;this.nb=b}return this.nb},
 nz(t,d,v,f,q){const n=AC.createBufferSource();n.buffer=this.noise();const fl=AC.createBiquadFilter();fl.type="bandpass";fl.frequency.value=f;fl.Q.value=q||2;const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);n.connect(fl).connect(g).connect(AC.destination);n.start(t,Math.random()*.3,d+.02)},
 // 撞钉：清脆的「叮」，越用力越响越亮；上面的钉音高高一点
 ding(row,sp){if(!this.ok()||this.n>14)return;this.n++;const t=AC.currentTime,v=clamp(sp/14,.02,.11),f=1900+(13-Math.min(row,13))*70+rnd()*160;this.tone(f,t,.09+v*.4,v,"triangle");this.tone(f*2.7,t,.04,v*.35,"sine")},
 clack(sp){if(!this.ok()||this.n>14)return;this.n++;const t=AC.currentTime;this.nz(t,.03,clamp(sp/20,.02,.08),4200,6)},
 bump(){if(!this.ok())return;const t=AC.currentTime;this.tone(520,t,.18,.12,"sine",1040);this.tone(1560,t,.08,.04,"triangle")},
 drop(){if(!this.ok())return;const t=AC.currentTime;this.nz(t,.06,.06,2600,3);this.tone(760,t,.06,.04,"sine",420)},
 slot(v){if(!this.ok())return;const t=AC.currentTime;this.tone(150,t,.16,.16,"sine",70);const n=v>=10?4:v>=5?3:v>=2?2:1;for(let i=0;i<n;i++)this.tone([1046,1318,1568,2093][i],t+.05+i*.06,.18,.05,"triangle")},
 pocket(){if(!this.ok())return;const t=AC.currentTime;[784,988,1175,1568].forEach((f,i)=>this.tone(f,t+i*.07,.25,.07,"square"))},
 jack(){if(!this.ok())return;const t=AC.currentTime;[523,659,784,1047,784,1047,1319,1568].forEach((f,i)=>{this.tone(f,t+i*.09,.3,.07,"square");this.tone(f/2,t+i*.09,.3,.05,"triangle")});this.nz(t+.7,.8,.05,6000,1)},
 empty(){if(!this.ok())return;const t=AC.currentTime;[392,330,262].forEach((f,i)=>this.tone(f,t+i*.16,.3,.06,"triangle"))},
 ui(){if(!this.ok())return;this.tone(1200,AC.currentTime,.05,.04,"triangle",1600)}};
const music={on:false,t:0,step:0,timer:0,bpm:104,
 start(){if(SAVE.mute||!AC||this.on)return;this.on=true;this.t=AC.currentTime+.1;this.step=0;this.timer=setInterval(()=>this.sched(),100)},
 stop(){this.on=false;clearInterval(this.timer)},
 sched(){if(!AC||document.hidden)return;const sp=60/this.bpm/2;
  const C=[[60,64,67],[57,60,64],[62,65,69],[55,59,62]],MEL=[76,79,81,79,76,74,72,74, 76,74,72,69,72,74,76,79, 77,76,74,72,74,76,77,81, 79,77,76,74,72,71,72,74];
  while(this.t<AC.currentTime+.4){const s=this.step,ch=C[Math.floor(s/8)%4];
   if(s%8===0)for(const n of ch)this.note(n-12,sp*7.5,.028,"triangle");
   if(s%2===0)this.note(ch[0]-24,sp*1.5,.05,"sine");
   this.note(MEL[s%32],sp*.8,PARTY.t>0?.034:.022,"square");this.t+=sp;this.step++}},
 note(n,d,v,type){const f=440*Math.pow(2,(n-69)/12),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,this.t);g.gain.linearRampToValueAtTime(v,this.t+.01);g.gain.exponentialRampToValueAtTime(.0005,this.t+d);o.connect(g).connect(AC.destination);o.start(this.t);o.stop(this.t+d+.05)}};
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* ---------- 物理事件 → 画面和声音 ---------- */
PB.onHit=(b,p,sp)=>{PEG.hit.set(p,1);SFX.ding(p.row,sp)};
PB.onBump=(b,u,sp)=>{u.pulse=1;SFX.bump()};
PB.onClack=(a,c,sp)=>SFX.clack(sp);
PB.onSlot=(b,i)=>{const v=Math.round(SLOT_V[i]*milkMul());SLOTS[i].pulse=1;SFX.slot(SLOT_V[i]);gain(v,b.x,.6,SLOT_V[i]>=10?"big":"")};
PB.onPocket=(b,q)=>{if(q.k==="jack"){jackpot(q)}else{const n=2+Math.floor(lv("pocket")/2),v=Math.round(15*milkMul()*(1+lv("pocket")*.3));q.glowT=1;SFX.pocket();buzz(20);addBalls(n,q.x,q.y);gain(v,q.x,q.y+.4,"")}};
const milkMul=()=>1+lv("mult")*.25;
function gain(v,x,y,cls){SAVE.milk+=v;SAVE.dayMilk+=v;if(SAVE.dayMilk>SAVE.best)SAVE.best=SAVE.dayMilk;floatText("+"+v,x,y,cls);hud();saveSoon()}
function addBalls(n,x,y){SAVE.balls+=n;floatText(`+${n} 弹珠`,x,y+.5,"ball");hud();TRAY.upd()}
let saveT=0;function saveSoon(){clearTimeout(saveT);saveT=setTimeout(save,800)}

/* ---------- 头奖：奶蛙狂欢 ---------- */
const PARTY={t:0,left:0,next:0};
function jackpot(q){SAVE.jack++;const v=Math.round(50*milkMul());q.glowT=2;SFX.jack();buzz([40,40,80]);shake=.5;flashFx(.75);gain(v,q.x,q.y+.6,"big");
 PARTY.t=8;PARTY.left=20+lv("party")*5;PARTY.next=.6;$("#partyS").textContent=`天上掉下 ${PARTY.left} 颗金弹珠`;$("#party").hidden=false;
 voice("laugh3",1);setTimeout(()=>voice("laugh1",.9),900);setTimeout(()=>voice("laugh2",.9),1800);say(["这把赚翻了！","奶蛙嘴张开啦！","哇——全掉下来了！"][SAVE.jack%3]);music.bpm=140;
 if(!SAVE.followed&&window.FOLLOW_GATE&&SAVE.jack===1)setTimeout(()=>{},0)}
function partyTick(dt){if(PARTY.t<=0)return;PARTY.t-=dt;PARTY.next-=dt;
 if(PARTY.left>0&&PARTY.next<=0&&PB.balls.length<MAXB-4){PARTY.next=.12;PARTY.left--;const b=PB.drop(rnd()*2.6-1.3,{free:true});b.x=-4.2+rnd()*8.4;b.y=15.4+rnd()*.4}
 if(PARTY.t<=0){$("#party").hidden=true;music.bpm=104}}

/* ---------- 发射：点上面放弹珠，按住连发；每 1.5 秒上一颗 ---------- */
const COOL=1.5;let cool=0,holding=false,aimX=0;
const ray=new THREE.Raycaster(),pl=new THREE.Plane(new THREE.Vector3(0,0,1),0),v2=new THREE.Vector2(),hitP=new THREE.Vector3();
function boardX(cx,cy){v2.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(v2,camera);const wp=new THREE.Plane(new THREE.Vector3(0,0,1),0).applyMatrix4(ROOT.matrixWorld);if(!ray.ray.intersectPlane(wp,hitP))return aimX;ROOT.worldToLocal(hitP);return hitP.x}
function fire(){if(cool>0)return;if(SAVE.balls<=0){outOfBalls();return}
 SAVE.balls--;cool=COOL;PB.drop(aimX);SFX.drop();TRAY.upd();hud();saveSoon();
 if(!SAVE.tut){SAVE.tut=1;say("弹珠撞到钉子会乱弹，掉进中间的「奶蛙嘴」就是头奖！")}
 if(SAVE.balls===50)say("今天还剩 50 颗，省着点用～");
 if(SAVE.balls<=0)setTimeout(()=>{if(SAVE.balls<=0&&!PB.balls.some(b=>!b.free))outOfBalls()},6000)}
cv.addEventListener("pointerdown",e=>{audio();music.start();holding=true;aimX=clamp(boardX(e.clientX,e.clientY),PB.gate[0],PB.gate[1]);fire()});
cv.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"||holding)aimX=clamp(boardX(e.clientX,e.clientY),PB.gate[0],PB.gate[1])});
addEventListener("pointerup",()=>holding=false);addEventListener("pointercancel",()=>holding=false);

/* ---------- 界面 ---------- */
const fmt=n=>n>=1e8?(n/1e8).toFixed(2)+"亿":n>=1e4?(n/1e4).toFixed(n>=1e5?0:1)+"万":String(Math.floor(n));
function hud(){$("#balls").textContent=SAVE.balls;$("#milk").textContent=fmt(SAVE.milk)}
let sayT=0;function say(t,ms=3200){$("#andiT").textContent=t;$("#andi").hidden=false;clearTimeout(sayT);sayT=setTimeout(()=>$("#andi").hidden=true,ms)}
function floatText(s,x,y,cls){const v=ROOT.localToWorld(new THREE.Vector3(x,y,.3)).project(camera);const e=document.createElement("div");e.className="ft "+(cls||"");e.textContent=s;e.style.left=(v.x+1)/2*innerWidth+"px";e.style.top=(1-v.y)/2*innerHeight+"px";$("#fx").appendChild(e);setTimeout(()=>e.remove(),1000)}
function flashFx(a){const f=$("#flash");f.style.transition="none";f.style.opacity=a;requestAnimationFrame(()=>{f.style.transition="opacity .6s";f.style.opacity=0})}
function modal(t,h){$("#mT").textContent=t;$("#mB").innerHTML=h;$("#modal").hidden=false}
$("#mX").onclick=()=>{SFX.ui();$("#modal").hidden=true};
$("#mute").onclick=()=>{audio();SAVE.mute=SAVE.mute?0:1;save();$("#mute").classList.toggle("off",!!SAVE.mute);if(SAVE.mute)music.stop();else music.start()};
$("#mute").classList.toggle("off",!!SAVE.mute);
function upgrades(){SFX.ui();modal("升级",UPS.map(u=>{const l=lv(u.k),mx=l>=u.max,c=u.cost(l);return`<div class="up"><div class="tx"><b>${u.n} <small style="display:inline">Lv.${l}</small></b><small>${u.d(l)}${mx?"":`<br>下一级：${u.d(l+1)}`}</small></div><button data-u="${u.k}" ${mx||SAVE.milk<c?"disabled":""}>${mx?"已满":fmt(c)}</button></div>`}).join("")+`<p class="note">升级只让奶滴更多，不会让每天的弹珠变多太多——每天玩 10 分钟左右刚刚好。</p>`);
 document.querySelectorAll("[data-u]").forEach(b=>b.onclick=()=>{const u=UPS.find(x=>x.k===b.dataset.u),l=lv(u.k),c=u.cost(l);if(SAVE.milk<c||l>=u.max)return;SAVE.milk-=c;SAVE.up[u.k]=l+1;save();hud();SFX.pocket();
  if(u.k==="mouth"){const q=PB.pockets.find(q=>q.k==="jack");q.w=MOUTH_W[Math.min(lv("mouth"),4)];const rims=PB.pegs.filter(p=>p.rim&&Math.abs(p.x-q.x)<1&&Math.abs(p.y-q.y)<.01);rims.sort((a,b)=>a.x-b.x);rims[0].x=q.x-q.w/2-PB.pr;rims[1].x=q.x+q.w/2+PB.pr;rebuildPegs()}
  if(u.k==="daily"){SAVE.balls+=20;TRAY.upd()}upgrades()})}
function rebuildPegs(){const o=new THREE.Object3D();PB.pegs.forEach((p,i)=>{o.position.set(p.x,p.y,BACKZ+.31);o.rotation.set(Math.PI/2,0,0);o.updateMatrix();PEG.pin.setMatrixAt(i,o.matrix);o.position.set(p.x,p.y,BACKZ+.62);o.rotation.set(0,0,0);o.scale.set(1,1,.7);o.updateMatrix();PEG.cap.setMatrixAt(i,o.matrix);o.scale.set(1,1,1);o.position.set(p.x-.05,p.y-.2,BACKZ+.012);o.rotation.set(0,0,-.2);o.updateMatrix();PEG.sh.setMatrixAt(i,o.matrix)});PEG.pin.instanceMatrix.needsUpdate=PEG.cap.instanceMatrix.needsUpdate=PEG.sh.instanceMatrix.needsUpdate=true}
$("#upB").onclick=upgrades;$("#outUp").onclick=()=>{$("#out").hidden=true;upgrades()};
$("#odB").onclick=()=>{SFX.ui();const m=milkMul();modal("概率说明",`<table class="od">
 <tr><td>奶蛙嘴（头奖 + 狂欢）</td><td>约 ${JACK_P[Math.min(lv("mouth"),4)]}%</td></tr>
 <tr><td>两边小口袋（+弹珠）</td><td>约 4.9%</td></tr>
 <tr><td>底部 10 奶滴槽（最两边）</td><td>约 9.7%</td></tr>
 <tr><td>底部 5 奶滴槽</td><td>约 11%</td></tr>
 <tr><td>底部 3 奶滴槽（正中间，奶蛙嘴下面）</td><td>约 7.8%</td></tr>
 <tr><td>底部 2 奶滴槽</td><td>约 26%</td></tr>
 <tr><td>底部 1 奶滴槽</td><td>约 39%</td></tr></table>
 <p class="note">这些数字是让弹珠台自己跑了 8000 颗弹珠量出来的，每颗弹珠都按真实物理弹跳，没有暗中控制结果。当前奶滴加成 ×${m.toFixed(2)}。<br>弹珠只用游戏里的奶滴，不能用钱买。</p>`)};
let cdT=0;
function outOfBalls(){if(!$("#out").hidden)return;SFX.empty();const nx=new Date();nx.setHours(24,0,0,0);
 $("#outP").innerHTML=`今天赢了 <b style="color:#FFE3A0">${fmt(SAVE.dayMilk)}</b> 奶滴<br>明天 0 点安迪再给你装满 ${dailyCap()} 颗`;
 const bp=buyPrice();$("#buy10").textContent=SAVE.buys>=5?"今天换得够多啦":`用 ${fmt(bp)} 奶滴换 10 颗（今天还能换 ${5-SAVE.buys} 次）`;$("#buy10").disabled=SAVE.buys>=5||SAVE.milk<bp;
 const tick=()=>{const s=Math.max(0,Math.floor((nx-new Date())/1000));$("#outCd").textContent=`${String(Math.floor(s/3600)).padStart(2,"0")}:${String(Math.floor(s/60)%60).padStart(2,"0")}:${String(s%60).padStart(2,"0")} 后补满`;if(newDay()){$("#out").hidden=true;hud();TRAY.upd();say("新的一天！弹珠装满啦")}};
 tick();clearInterval(cdT);cdT=setInterval(tick,1000);$("#out").hidden=false}
const buyPrice=()=>Math.round(100*Math.pow(1.6,SAVE.buys)*(1+lv("mult")*.25));
$("#buy10").onclick=()=>{const p=buyPrice();if(SAVE.buys>=5||SAVE.milk<p)return;SAVE.milk-=p;SAVE.buys++;SAVE.balls+=10;save();hud();TRAY.upd();SFX.pocket();$("#out").hidden=true;clearInterval(cdT)};

/* ---------- 主循环 ---------- */
let last=performance.now();
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.033,(now-last)/1000);last=now;SFX.n=0;
 PB.step(dt,12);partyTick(dt);
 if(cool>0)cool=Math.max(0,cool-dt);$("#coolF").style.transform=`scaleX(${1-cool/COOL})`;if(holding&&cool<=0)fire();
 GHOST.m.position.x=lerp(GHOST.m.position.x,aimX,.3);GHOST.m.material.opacity=SAVE.balls>0?(cool>0?.18:.6):.08;
 // 钉子被撞：亮一下再慢慢暗回去
 for(const[p,k]of PEG.hit){const i=PB.pegs.indexOf(p);const nk=k-dt*3;if(nk<=0){PEG.hit.delete(p);PEG.cap.setColorAt(i,p.div||p.rim||p.guard?CAPD:CAPC)}else{PEG.hit.set(p,nk);PEG.cap.setColorAt(i,CAPC.clone().lerp(CAPH,nk))}}
 PEG.cap.instanceColor.needsUpdate=true;
 for(const u of PB.bumps){u.pulse=Math.max(0,u.pulse-dt*4);const s=1+u.pulse*.18;u.mesh.scale.set(s,s,1);u.ring.material.color.setHSL(.93,.8,.7+u.pulse*.25)}
 const P=PB.paddle;P.mesh.position.x=P.x;P.mesh.rotation.z=-P.vx*.015;
 for(const q of PB.pockets){q.glowT=Math.max(0,(q.glowT||0)-dt*1.2);q.glow.material.opacity=.3+Math.min(1,q.glowT)*.6+(q.k==="jack"?.12*Math.sin(now/300):0)}
 for(const s of SLOTS){s.pulse=Math.max(0,s.pulse-dt*3);s.strip.material.opacity=.12+s.pulse*.45}
 drawBalls();bulbTick(now);
 if(shake>0){shake-=dt;camera.position.set(BASE.x+(rnd()-.5)*shake*.5,BASE.y+(rnd()-.5)*shake*.5,BASE.z)}else camera.position.copy(BASE);camera.lookAt(BASET);
 renderer.render(scene,camera)}
const GHOST={m:null};

/* ---------- 开机 ---------- */
Promise.all(["l9","andi"].map(loadImg)).then(()=>{buildMachine();buildField();buildBalls();scene.children.filter(c=>c!==ROOT&&!c.isLight).forEach(c=>ROOT.add(c));resize();hud();requestAnimationFrame(frame);
 setTimeout(()=>say(fresh&&SAVE.jack?`新的一天！今天有 ${SAVE.balls} 颗弹珠`:SAVE.tut?"点上面放弹珠，按住会一颗接一颗地放":"欢迎来到奶蛙弹珠！点屏幕上面放一颗弹珠试试"),600)});
document.addEventListener("visibilitychange",()=>{if(document.hidden)save()});
