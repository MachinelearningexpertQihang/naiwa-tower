/* ===================== 奶蛙池 3D =====================
   视频每多 1 次播放，池子里就掉进 1 只初始奶蛙。
   - 奶蛙是用代码捏的 3D 模型（梨形黄身子、奶白肚皮、侧边绿眼睛、手捧肚子），几千只用 InstancedMesh 一次画完
   - 堆积：池底是一张高度图（96×96 格），奶蛙落在哪里就把那里垫高；旁边低得多就往下滚，所以会堆成山
   - 更早被埋住的奶蛙不再单独画，变成高度图上那层「奶蛙地形」（贴着奶蛙纹理），所以几百万只也画得动
   - 池子快满了：池壁往外扩一倍、镜头往后拉，奶蛙山 → 奶蛙海 → 奶蛙星球
   - 数据：每 30 秒问一次云函数当前播放量；涨多少，接下来 30 秒陆续掉多少。没配云函数 = 演示模式
   - 随机数有固定种子：同一个播放量，每次打开看到的池子都一样 */
"use strict";
const VERS="1.1";
try{if(/BiliApp|bilibili/i.test(navigator.userAgent)||document.querySelector('script[src*="toy-sdk"]'))document.documentElement.classList.add('inbili')}catch(e){}
const CFG=Object.assign({api:"",bvid:"",poll:30},window.POOL_CFG||{});
const QS=new URLSearchParams(location.search);
if(QS.get("api"))CFG.api=QS.get("api");if(QS.get("bvid"))CFG.bvid=QS.get("bvid");
const DEMO_START=QS.get("demo")!=null?Math.max(0,+QS.get("demo")||0):null;
const $=s=>document.querySelector(s);
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,k)=>a+(b-a)*k;
let seed=20261215;
function rnd(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
let fs=7;const frnd=()=>(fs=(fs*16807)%2147483647)/2147483647;   // 特效用，不影响池子

/* ---------- 横屏：竖着拿手机时把整个画面转 90 度 ---------- */
let VW=0,VH=0,ROT=false;
function fitApp(){let w=innerWidth,h=innerHeight;ROT=h>w;if(ROT)[w,h]=[h,w];VW=w;VH=h;const a=$("#app");a.style.width=w+"px";a.style.height=h+"px";a.style.transform=ROT?`translate(${innerWidth}px,0) rotate(90deg)`:"none"}
function toLocal(x,y){return ROT?{x:y,y:innerWidth-x}:{x,y}}
function askLandscape(){try{const t=window.toy;if(t&&t.setContainerMode)t.setContainerMode({orientation:"landscape"})}catch(e){}}

/* ---------- 阶段 ---------- */
const STAGES=["奶蛙池","满满一池奶蛙","奶蛙小山","奶蛙山","奶蛙山脉","奶蛙海","奶蛙大陆","奶蛙星球","奶蛙星系","奶蛙宇宙"];
const stName=k=>k<STAGES.length?STAGES[k]:STAGES[STAGES.length-1]+" ×"+(k-STAGES.length+2);
const R0=4.2;            // 第一阶段池子半径（一只奶蛙高 1）
const N=96;              // 高度图格数
const MAXI=20000;         // 最多同时单独画多少只奶蛙（更早的变成地形）
const SINK=.42;          // 地形比奶蛙顶低一点，藏在奶蛙下面
let stage=0,R=R0,cell=2*R0/N;
let hm=new Float32Array(N*N),maxH=0;
let count=0,target=null,pending=0,dripT=0,dripGap=.5,shown=0;

/* ---------- three.js 场景 ---------- */
const cv=$("#cv");
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
const scene=new THREE.Scene();
const SKY_TOP=new THREE.Color("#7EC4F2"),SKY_BOT=new THREE.Color("#FCE7C0");
scene.background=SKY_BOT.clone();scene.fog=new THREE.Fog(SKY_BOT.clone(),30,120);
const camera=new THREE.PerspectiveCamera(38,16/9,.1,40000);
scene.add(new THREE.HemisphereLight(0xEAF4FF,0x6A5A3A,.62));
const sun=new THREE.DirectionalLight(0xFFF1D6,.62);sun.position.set(6,12,5);scene.add(sun);
const rim=new THREE.DirectionalLight(0xBFD8FF,.25);rim.position.set(-8,5,-6);scene.add(rim);

/* 天空：一个反着贴的大球，上蓝下暖 */
{const g=new THREE.SphereGeometry(1,24,16),c=[];const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);const col=SKY_BOT.clone().lerp(SKY_TOP,clamp(y*1.6+.1,0,1));c.push(col.r,col.g,col.b)}
 g.setAttribute("color",new THREE.Float32BufferAttribute(c,3));var skyM=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));skyM.renderOrder=-1;scene.add(skyM)}

/* ---------- 初始奶蛙：用奶蛙之塔的原图（3D 渲染图）做「立体贴图」，永远转向镜头 ----------
   每只奶蛙 = 一个四边形；位置、大小、左右朝向存在 instanceMatrix 里，着色器里让它面朝镜头。
   贴图有透明边，用 alphaTest 丢掉透明像素，所以前后遮挡是对的，堆起来像一座真奶蛙山 */
const texL=new THREE.TextureLoader();
function spriteTex(src){const t=texL.load(src);t.anisotropy=4;return t}
const NW_T=spriteTex("img/nw_s.png"),AN_T=spriteTex("img/andi_s.png");
function bbMat(tex){return new THREE.ShaderMaterial({uniforms:{map:{value:tex},fogC:{value:new THREE.Color()},fogN:{value:10},fogF:{value:100}},
 vertexShader:`varying vec2 vUv;varying vec3 vT;varying float vD;
  void main(){vUv=uv;vec3 c=vec3(instanceMatrix[3]);float s=instanceMatrix[1][1];float fl=sign(instanceMatrix[0][0]);
   vec3 r=normalize(vec3(viewMatrix[0][0],0.0,viewMatrix[2][0]));vec3 cu=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vec3 u=normalize(mix(vec3(0.0,1.0,0.0),cu,0.45));
   vec3 p=c+r*position.x*s*fl+u*position.y*s;
   #ifdef USE_INSTANCING_COLOR
   vT=instanceColor;
   #else
   vT=vec3(1.0);
   #endif
   vec4 mv=viewMatrix*vec4(p,1.0);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`uniform sampler2D map;uniform vec3 fogC;uniform float fogN;uniform float fogF;varying vec2 vUv;varying vec3 vT;varying float vD;
  void main(){vec4 t=texture2D(map,vUv);if(t.a<0.5)discard;vec3 col=t.rgb*vT;gl_FragColor=vec4(mix(col,fogC,smoothstep(fogN,fogF,vD)),1.0);}`})}
const frogMat=bbMat(NW_T),andiMat=bbMat(AN_T);
const FROG=new THREE.PlaneGeometry(269/512,1);FROG.translate(0,.5,0);
const ANDI=new THREE.PlaneGeometry(327/256*.85,.85);ANDI.translate(0,.42,0);
const frogs=new THREE.InstancedMesh(FROG,frogMat,MAXI);frogs.count=0;frogs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);frogs.frustumCulled=false;scene.add(frogs);
frogs.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(MAXI*3).fill(1),3);
const andis=new THREE.InstancedMesh(ANDI,andiMat,400);andis.count=0;andis.frustumCulled=false;andis.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(400*3).fill(1),3);scene.add(andis);
/* 1.1：特殊角色——13 个挤挤乐的 3D 角色拼成一张 4×4 贴图（img/chars.webp），用 aCell 选格子 */
const SPC=[["鼠鼠奶蛙",12],["小鸡奶蛙",12],["猫猫奶蛙",12],["狗狗奶蛙",12],["小马奶蛙",10],["青蛙奶蛙",10],["奶茶壶奶蛙",6],["功夫奶蛙",5],["骑士奶蛙",5],["天使奶蛙",4],["奶蛙大魔王",3],["彩虹奶蛙",4],["异世界奶蛙",0]];
const SPW=SPC.reduce((a,c)=>a+c[1],0);
const SP_T=spriteTex("img/chars.webp");
function atlasMat(tex){const m=bbMat(tex);m.vertexShader=m.vertexShader.replace("varying vec2 vUv;","attribute float aCell;varying vec2 vUv;").replace("vUv=uv;","vUv=vec2((uv.x+mod(aCell,4.0))/4.0,(uv.y+3.0-floor(aCell/4.0))/4.0);");return m}
const specMat=atlasMat(SP_T);
const SPEC=new THREE.PlaneGeometry(1.15,1.15);SPEC.translate(0,.56,0);
function specMesh(n){const g=SPEC.clone();const a=new THREE.InstancedBufferAttribute(new Float32Array(n),1);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute("aCell",a);const m=new THREE.InstancedMesh(g,specMat,n);m.count=0;m.frustumCulled=false;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(n*3).fill(1),3);scene.add(m);return m}
const SPMAX=3000;const specs=specMesh(SPMAX);let si=0;const SPN_=new Int32Array(SPMAX),SPK_=new Uint8Array(SPMAX);
const SPCOUNT=new Array(SPC.length).fill(0);   // 池子里每种角色一共有几只（图鉴用）
let fi=0,ai=0;   // 环形写入位置
const SLOTN=new Int32Array(MAXI),SLOTK=new Uint8Array(MAXI);let SN=0;   // 1.0：每个位置上的奶蛙是第几只、什么种类（点奶蛙报编号用）
const KIDX={n:0,dim:0,warm:0,gold:1,crown:2,coin:3};
const TINT={coin:[1.3,.98,.3],n:[1,1,1],dim:[.9,.87,.82],gold:[1.12,1.0,.55],crown:[1.2,1.06,.5],warm:[1.04,.97,.9]};
let COINP=0;   // 开场一次性堆出来时，投币来的那部分奶蛙占多少（画成金色）
function kindOf(i){if(i%1000===0)return"crown";if(COINP&&rnd()<COINP)return"coin";if(i%100===0)return"gold";const r=rnd();if(r<.0025)return"andi";if(r<.0029)return"sp12";if(r<.0429){let w=rnd()*SPW;for(let k=0;k<SPC.length;k++){w-=SPC[k][1];if(w<0)return"sp"+k}return"sp0"}if(r<.25)return"dim";if(r<.45)return"warm";return"n"}
/* 立体贴图的 instanceMatrix：位置 + 大小 + 左右朝向（x 缩放的正负） */
function bbM(m,x,y,z,s,flip){m.set(s*flip,0,0,x, 0,s,0,y, 0,0,s,z, 0,0,0,1);return m}

/* ---------- 池子、奶茶、草地、树 ---------- */
const ground=new THREE.Mesh(new THREE.CircleGeometry(1,64),new THREE.MeshLambertMaterial({color:0x5E9A48}));ground.rotation.x=-Math.PI/2;ground.position.y=-.02;ground.scale.setScalar(60000);scene.add(ground);
const wallG=new THREE.CylinderGeometry(1,1,1,72,1,true);const wall=new THREE.Mesh(wallG,new THREE.MeshLambertMaterial({color:0xB49373,side:THREE.DoubleSide}));scene.add(wall);
const rimM=new THREE.Mesh(new THREE.TorusGeometry(1,.05,8,96),new THREE.MeshLambertMaterial({color:0xD8C0A0}));rimM.rotation.x=Math.PI/2;scene.add(rimM);
const tea=new THREE.Mesh(new THREE.CircleGeometry(1,72),new THREE.MeshLambertMaterial({color:0xC99A62}));tea.rotation.x=-Math.PI/2;scene.add(tea);
let poolR=R0,poolRT=R0;
/* 1.0：池子旁边的木牌「奶蛙工作室的九个超级好玩的游戏都在奶蛙游戏厅哦」，跟着池子一起变大，永远转向镜头 */
const SIGN=new THREE.Group();{
 const c=document.createElement("canvas");c.width=1024;c.height=560;const g=c.getContext("2d");
 const wood=g.createLinearGradient(0,0,0,560);wood.addColorStop(0,"#C98A4B");wood.addColorStop(1,"#9A5F2C");g.fillStyle=wood;
 const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
 rr(8,8,1008,544,40);g.fill();g.lineWidth=14;g.strokeStyle="#5E3818";g.stroke();
 g.globalAlpha=.18;g.strokeStyle="#5E3818";g.lineWidth=4;for(let y=70;y<540;y+=58){g.beginPath();g.moveTo(40,y);g.bezierCurveTo(300,y+10,700,y-12,985,y+4);g.stroke()}g.globalAlpha=1;
 g.textAlign="center";g.textBaseline="middle";g.fillStyle="#FFF3D6";g.font='900 70px "PingFang SC","Microsoft YaHei",sans-serif';g.lineWidth=12;g.strokeStyle="#4A2A10";
 const L=[["奶蛙工作室的",120],["九个超级好玩的游戏",230],["都在奶蛙游戏厅哦！",340]];for(const[t,y]of L){g.strokeText(t,512,y);g.fillText(t,512,y)}
 g.font='bold 46px "PingFang SC",sans-serif';g.fillStyle="#FFD23E";g.strokeText("→ B站搜「奶蛙游戏厅」",512,455);g.fillText("→ B站搜「奶蛙游戏厅」",512,455);
 const tx=new THREE.CanvasTexture(c);tx.anisotropy=4;
 const board=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.42),new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide}));board.position.y=1.9;SIGN.add(board);
 const back=new THREE.Mesh(new THREE.BoxGeometry(2.66,1.48,.08),new THREE.MeshLambertMaterial({color:0x6B4220}));back.position.set(0,1.9,-.05);SIGN.add(back);
 for(const x of[-.95,.95]){const p=new THREE.Mesh(new THREE.BoxGeometry(.14,1.95,.14),new THREE.MeshLambertMaterial({color:0x7A4A22}));p.position.set(x,.97,-.06);SIGN.add(p)}
 scene.add(SIGN)}
function signTick(){const r=Math.max(poolR,R0),sc=Math.max(1,r/R0*.55);const a=yaw+Math.PI+.42;SIGN.position.set(Math.cos(a)*(r+1.4*sc),0,Math.sin(a)*(r+1.4*sc));SIGN.scale.setScalar(sc*1.9);
 SIGN.rotation.y=Math.atan2(camera.position.x-SIGN.position.x,camera.position.z-SIGN.position.z)}
function setPool(r){const h=Math.max(.9,r*.16);wall.scale.set(r,h,r);wall.position.y=h/2-.05;rimM.scale.set(r,r,Math.max(1,r*.16/.9));rimM.position.y=h-.05;tea.scale.setScalar(r*.995);tea.position.y=.1}
setPool(R0);
/* 树：撒在池子外面，越拉远越像小点 —— 用来显出池子有多大。镜头附近的树会缩没，免得挡住池子 */
const TREE=[];const treeI=new THREE.InstancedMesh(new THREE.ConeGeometry(.9,2.4,7),new THREE.MeshLambertMaterial({color:0x3F8A44}),900),trunkI=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.22,.8,6),new THREE.MeshLambertMaterial({color:0x7A5532}),900);
treeI.frustumCulled=trunkI.frustumCulled=false;
{let s2=99;const r2=()=>(s2=(s2*16807)%2147483647)/2147483647;for(let i=0;i<900;i++){const d=R0*2.2*Math.pow(2,r2()*12),a=r2()*TAU;TREE.push({x:Math.cos(a)*d,z:Math.sin(a)*d,d,k:.8+r2()*1.8})}}
scene.add(treeI,trunkI);let treeD=-1;
function updTrees(camD){if(Math.abs(camD-treeD)<treeD*.01)return;treeD=camD;const m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),sc=new THREE.Vector3();
 for(let i=0;i<TREE.length;i++){const t=TREE[i];const f=clamp((t.d-camD*1.15)/(camD*.35),0,1),k=t.k*f*Math.max(1,camD/40);sc.set(k,k,k);
  v.set(t.x,1.8*k,t.z);m.compose(v,q,sc);treeI.setMatrixAt(i,m);v.set(t.x,.4*k,t.z);m.compose(v,q,sc);trunkI.setMatrixAt(i,m)}
 treeI.instanceMatrix.needsUpdate=trunkI.instanceMatrix.needsUpdate=true}

/* ---------- 奶蛙地形（被埋住的奶蛙） ---------- */
function frogTex(){const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");g.fillStyle="#D9A034";g.fillRect(0,0,256,256);
 let s3=5;const r3=()=>(s3=(s3*16807)%2147483647)/2147483647;
 for(let i=0;i<46;i++){const x=r3()*256,y=r3()*256,r=18+r3()*10;for(const [dx,dy] of [[0,0],[256,0],[-256,0],[0,256],[0,-256]]){const X=x+dx,Y=y+dy;
  g.fillStyle=["#F2B63A","#E8AC34","#F5C14A","#EAB040"][i%4];g.beginPath();g.ellipse(X,Y,r,r*1.1,0,0,TAU);g.fill();g.fillStyle="#F5DDB0";g.beginPath();g.ellipse(X,Y+r*.35,r*.55,r*.4,0,0,TAU);g.fill();
  g.fillStyle="#fff";g.beginPath();g.arc(X-r*.45,Y-r*.45,r*.2,0,TAU);g.arc(X+r*.45,Y-r*.45,r*.2,0,TAU);g.fill();g.fillStyle="#5FAE5A";g.beginPath();g.arc(X-r*.5,Y-r*.45,r*.12,0,TAU);g.arc(X+r*.5,Y-r*.45,r*.12,0,TAU);g.fill()}}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
 const im=new Image();im.onload=()=>{g.fillStyle="#C9902C";g.fillRect(0,0,256,256);let s4=11;const r4=()=>(s4=(s4*16807)%2147483647)/2147483647;   // 用真奶蛙图铺满：远看就是一片奶蛙
  for(let i=0;i<140;i++){const h=34+r4()*14,w=h*im.width/im.height,x=r4()*256,y=r4()*256,fl=r4()<.5;for(const [dx,dy] of [[0,0],[256,0],[-256,0],[0,256],[0,-256],[256,256],[-256,-256],[256,-256],[-256,256]]){g.save();g.translate(x+dx,y+dy);if(fl)g.scale(-1,1);g.globalAlpha=.75+r4()*.25;g.drawImage(im,-w/2,-h/2,w,h);g.restore()}}
  t.needsUpdate=true};im.src="img/nw_s.png";return t}
const TEX=frogTex();
const terrG=new THREE.PlaneGeometry(1,1,N-1,N-1);terrG.rotateX(-Math.PI/2);
const terr=new THREE.Mesh(terrG,new THREE.MeshLambertMaterial({map:TEX,emissive:0x5A4010,emissiveIntensity:.35}));scene.add(terr);
let terrDirty=true;
let SM=new Float32Array(N*N),SM2=new Float32Array(N*N);
function smooth(){SM.set(hm);for(let pass=0;pass<2;pass++){for(let j=0;j<N;j++)for(let i=0;i<N;i++){let a=0,n=0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=N||jj>=N)continue;a+=SM[jj*N+ii];n++}SM2[j*N+i]=a/n}[SM,SM2]=[SM2,SM]}return SM}
function updTerrain(){const p=terrG.attributes.position,HS=smooth();for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,h=Math.min(hm[k],HS[k]+.3);const x=-R+(i+.5)*cell,z=-R+(j+.5)*cell;p.setXYZ(k,x,Math.hypot(x,z)>R-cell?-2:(h>.05?Math.max(.02,h-SINK*Math.min(1,h/.6)):.02),z)}
 p.needsUpdate=true;terrG.computeVertexNormals();TEX.repeat.set(R*2/6,R*2/6);terrDirty=false}
terr.scale.set(1,1,1);

/* ---------- 堆积 ---------- */
const idx=(x,z)=>{const i=Math.floor((x+R)/cell),j=Math.floor((z+R)/cell);return(i<0||j<0||i>=N||j>=N)?-1:j*N+i};
function foot(x,z,f,cb){const i0=Math.floor((x-f+R)/cell),i1=Math.floor((x+f+R)/cell),j0=Math.floor((z-f+R)/cell),j1=Math.floor((z+f+R)/cell);
 for(let j=Math.max(0,j0);j<=Math.min(N-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(N-1,i1);i++){const cx=-R+(i+.5)*cell,cz=-R+(j+.5)*cell,d=Math.hypot(cx-x,cz-z);if(d<=f+cell*.5)cb(j*N+i,d)}}
function landH(x,z,f){let m=0;foot(x,z,f,k=>{if(hm[k]>m)m=hm[k]});return m}
const inPool=(x,z,s)=>Math.hypot(x,z)<=R-.45*s;
function slide(x,z,f){const st=Math.max(f*1.6,cell),th=st*.62;let h=landH(x,z,f);
 for(let k=0;k<60;k++){let bx=x,bz=z,bh=h;for(let a=0;a<6;a++){const an=a/6*TAU+rnd()*.5,nx=x+Math.cos(an)*st,nz=z+Math.sin(an)*st;if(!inPool(nx,nz,1))continue;const nh=landH(nx,nz,f);if(nh<bh){bh=nh;bx=nx;bz=nz}}
  if(bh<h-th){x=bx;z=bz;h=bh}else break}return[x,z,h]}
const tmpM=new THREE.Matrix4(),tmpQ=new THREE.Quaternion(),tmpE=new THREE.Euler(),tmpV=new THREE.Vector3(),tmpS=new THREE.Vector3();
let skipInst=0;
function settle(x,z,kind,yaw,tilt){const sc=kind==="crown"?1.6:1,f=Math.max(.3*sc,cell*.55);let h;[x,z,h]=slide(x,z,f);
 // 垫高：格子比奶蛙小就按形状垫，比奶蛙大就按体积摊
 if(cell<.6){foot(x,z,f,(k,d)=>{const top=h+.86*sc*(.55+.45*Math.sqrt(Math.max(0,1-(d/f)**2)));if(top>hm[k]){hm[k]=top;if(top>maxH)maxH=top}})}
 else{const k=idx(x,z);if(k>=0){hm[k]=Math.max(hm[k],h)+.42*sc*sc/(cell*cell)*1.6;if(hm[k]>maxH)maxH=hm[k];h=hm[k]-.86*sc}}
 terrDirty=true;
 if(skipInst>0)skipInst--;else{const sz=sc*(.9+rnd()*.22),flip=rnd()<.5?-1:1;bbM(tmpM,x,h-.04,z,sz,flip);
  if(kind==="andi"){andis.setMatrixAt(ai%400,tmpM);ai++;andis.count=Math.min(400,ai);andis.instanceMatrix.needsUpdate=true}
  else if(kind[0]==="s"&&kind[1]==="p"){const k=+kind.slice(2),q=si%SPMAX;bbM(tmpM,x,h-.04,z,sz*1.05,flip);specs.setMatrixAt(q,tmpM);specs.geometry.attributes.aCell.setX(q,k);SPN_[q]=SN||count;SPK_[q]=k;si++;specs.count=Math.min(SPMAX,si);specs.instanceMatrix.needsUpdate=true;specs.geometry.attributes.aCell.needsUpdate=true;SPCOUNT[k]++;if(!baking&&k>=6)spAnnounce(k)}
  else{const s=fi%MAXI;SLOTN[s]=SN||count;SLOTK[s]=KIDX[kind]||0;frogs.setMatrixAt(s,tmpM);const t=TINT[kind]||TINT.n;frogs.instanceColor.setXYZ(s,t[0],t[1],t[2]);fi++;frogs.count=Math.min(MAXI,fi);frogs.instanceMatrix.needsUpdate=true;frogs.instanceColor.needsUpdate=true}}
 if(maxH>R*.62+.6)zoomOut();return{x,y:h,z}}
function zoomOut(){const o=hm;hm=new Float32Array(N*N);maxH=0;
 for(let j=0;j<N/2;j++)for(let i=0;i<N/2;i++){const a=(j*2)*N+i*2,v=(o[a]+o[a+1]+o[a+N]+o[a+N+1])/4,k=(j+N/4)*N+(i+N/4);hm[k]=v;if(v>maxH)maxH=v}
 stage++;R*=2;cell=2*R/N;poolRT=R;terrDirty=true;
 if(!baking){banner("池子变大了！",stName(stage));say(`都堆成「${stName(stage)}」了！`);playVox("laugh"+(1+stage%3))}}
let baking=false;
function randPos(){const a=rnd()*TAU,g=Math.sqrt(-2*Math.log(1-rnd()*.999999)),r=Math.min(R-.6,g*R*.3);return[Math.cos(a)*r,Math.sin(a)*r]}   // 多往中间落，才堆得成山
function bake(n){baking=true;for(let k=0;k<n;k++){count++;const kind=kindOf(count);const[x,z]=randPos();SN=count;settle(x,z,kind,rnd()*TAU,.5)}baking=false;SN=0}

/* ---------- 掉落中的奶蛙 ---------- */
const FALLMAX=160;const fallI=new THREE.InstancedMesh(FROG,frogMat,FALLMAX);fallI.count=0;fallI.frustumCulled=false;fallI.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(FALLMAX*3).fill(1),3);scene.add(fallI);
const fallA=new THREE.InstancedMesh(ANDI,andiMat,20);fallA.count=0;fallA.frustumCulled=false;fallA.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(20*3).fill(1),3);scene.add(fallA);
let falling=[];const fallS=specMesh(60);
function drop(forced,at){count++;const kind=forced||kindOf(count);const[x,z]=at||randPos();const yaw=rnd()*TAU;
 if(falling.length>=FALLMAX){settle(x,z,kind,yaw,.5);return}
 falling.push({x,z,y:maxH+R*.9+4+frnd()*R*.4,vy:-2-frnd()*3,kind,yaw,spin:(frnd()-.5)*6,t:0,n:count});
 if(count%100===0)milestone(count)}
/* 投币：一次掉 5 只金奶蛙，挤在一起掉下来 */
function dropCoin(){const[x,z]=randPos();const s=Math.max(.5,R*.05);for(let i=0;i<5;i++){const a=i/5*TAU+frnd(),d=s*(.4+frnd()*.6);drop("coin",[clamp(x+Math.cos(a)*d,-R+.6,R-.6),clamp(z+Math.sin(a)*d,-R+.6,R-.6)])}
 playVox("gaga",.35);coinPop()}
function coinPop(){const b=document.createElement("b");b.textContent="投币 +5 只金奶蛙";b.className="coinPop";b.style.left=(30+frnd()*40)+"%";b.style.top=(28+frnd()*20)+"%";$("#pops").appendChild(b);setTimeout(()=>b.remove(),950)}
/* 粒子（落地溅起的奶花、金奶蛙的金光） */
const PN=600,pPos=new Float32Array(PN*3),pCol=new Float32Array(PN*3),pts=[];
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute("position",new THREE.BufferAttribute(pPos,3));pGeo.setAttribute("color",new THREE.BufferAttribute(pCol,3));
const pMesh=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.16,vertexColors:true,transparent:true,depthWrite:false}));pMesh.frustumCulled=false;scene.add(pMesh);
function burst(x,y,z,n,col,sp){for(let i=0;i<n;i++){if(pts.length>=PN)pts.shift();const a=frnd()*TAU,u=frnd();pts.push({x,y,z,vx:Math.cos(a)*sp*u,vy:sp*(.6+frnd()),vz:Math.sin(a)*sp*u,t:.6+frnd()*.4,c:col})}}

/* ---------- 开场：从 0 一路涨到当前播放量 ---------- */
let intro=null;
function startIntro(v){const d=v-count;if(d<=0)return;if(d<=40){pending+=d;dripGap=Math.min(.5,2.4/d);return}
 intro={from:count,to:v-30,t:0,T:clamp(1.4+Math.log10(d)*1.1,1.8,7)};pending+=30;dripGap=.12}
function introTick(dt){if(!intro)return;intro.t+=dt;const k=Math.min(1,intro.t/intro.T),e=1-Math.pow(1-k,2.4);const want=Math.floor(intro.from+(intro.to-intro.from)*e);
 if(want>count){const n=want-count;skipInst=clamp(intro.to-MAXI-count,0,n);if(n<=4)for(let i=0;i<n;i++)drop();else bake(n);skipInst=0}if(k>=1)intro=null}

/* ---------- 数据 ---------- */
let demo=false,lastOk=0,fails=0;
let tView=null,tCoin=0,coinQ=0,coinT=0;
function onStat(view,coin){view=Math.max(0,Math.floor(view||0));coin=Math.max(0,Math.floor(coin||0));
 if(tView===null){tView=view;tCoin=coin;target=view+coin*5;COINP=target?coin*5/target:0;startIntro(target);drawSrc();return}
 const dv=view-tView,dc=coin-tCoin;
 if(dv>0){tView=view;if(dv>400){COINP=0;bake(dv-150);pending+=150}else pending+=dv;dripGap=clamp(CFG.poll*.85/Math.max(1,pending),.06,6)}
 if(dc>0){tCoin=coin;let q=dc;if(q>40){COINP=1;bake((q-20)*5);COINP=0;q=20}coinQ+=q;coinT=Math.min(coinT,.3)}
 target=tView+tCoin*5;drawSrc()}
function drawSrc(){$("#src").innerHTML=`播放 <b>${(tView||0).toLocaleString("zh-CN")}</b> · 硬币 <b>${tCoin.toLocaleString("zh-CN")}</b><i>×5</i>`}
const onView=v=>onStat(v,tCoin);
/* 0.5：先用 B站 SDK 读自己视频的播放/硬币（不经过外部服务器），读不到再走云函数；都失败就在屏幕上写出原因 */
const DBG=[];function dbg(t){DBG.push(t);if(DBG.length>8)DBG.shift()}
const tmo=(p,ms)=>Promise.race([Promise.resolve(p),new Promise((_,j)=>setTimeout(()=>j(new Error("超时")),ms))]);
function numOf(o,ks){for(const k of ks){const v=k.split(".").reduce((a,b)=>a&&a[b],o);const n=typeof v==="string"?parseFloat(v.replace(/[^\d.]/g,"")):v;if(typeof n==="number"&&isFinite(n))return n}return null}
function findBv(o,bv,d=0){if(!o||typeof o!=="object"||d>6)return null;const id=o.bvid||o.bvId||o.bv_id||o.BVID;if(id&&String(id).toLowerCase()===bv.toLowerCase())return o;
 for(const k in o){const r=findBv(o[k],bv,d+1);if(r)return r}return null}
let VIA=null;   // 记住读得到的那个接口
/* 官方：toy.getAuthorVideos({videos:[{bvid}]}) → {status, items:[{ref,status,data:{bvid,stat:{view,coin,like,...}}}]} */
async function viaOfficial(){const t=window.toy;if(!t)throw new Error("没有 B站 SDK");if(typeof t.getAuthorVideos!=="function")throw new Error("SDK 里没有 getAuthorVideos");
 const r=await tmo(t.getAuthorVideos({videos:[{bvid:CFG.bvid}]}),8000);
 const it=r&&r.items&&r.items[0];if(!r||!it)throw new Error("getAuthorVideos 返回空："+JSON.stringify(r).slice(0,80));
 if(it.status!=="ok"||!it.data)throw new Error("getAuthorVideos 状态 "+(it.status||r.status)+(it.status==="video_not_found"?"（BV 号不对）":it.status==="video_invisible"?"（视频还不可见，可能在审核）":""));
 return{view:it.data.stat.view,coin:it.data.stat.coin||0,how:"B站接口"}}
let OFFERR="";
async function viaToy(){try{const r=await viaOfficial();OFFERR="";return r}catch(e){OFFERR=e.message||String(e);if(!window.toy)throw e}
 const t=window.toy;
 const names=[];for(let o=t;o&&o!==Object.prototype;o=Object.getPrototypeOf(o))for(const k of Object.getOwnPropertyNames(o))if(typeof t[k]==="function"&&/video|archive|arc/i.test(k)&&!names.includes(k))names.push(k);
 const ARGS=[{videos:[{bvid:CFG.bvid}]},{bvid:CFG.bvid},{page:1,pageSize:50},{pn:1,ps:50},{page:1,size:50},undefined];
 const tries=VIA?[VIA]:names.flatMap(n=>ARGS.map(a=>({n,a})));
 for(const tr of tries){try{const r=await tmo(t[tr.n](tr.a),6000);const o=findBv(r,CFG.bvid)||(tr.a&&tr.a.bvid&&r&&(r.data||r));
   const v=o&&numOf(o,["view","play","vv","stat.view","stat.play","stat.vv","viewCount","playCount","view_count","play_count","data.view","data.stat.view"]);
   if(v!=null){const c=numOf(o,["coin","stat.coin","coinCount","coin_count","data.coin","data.stat.coin"])||0;VIA=tr;return{view:v,coin:c,how:"B站接口 "+tr.n}}
   dbg(tr.n+(tr.a?JSON.stringify(tr.a).slice(0,20):"")+"：没有这条视频的数据")}catch(e){dbg(tr.n+"："+(e.message||e).toString().slice(0,30))}}
 throw new Error(names.length?"B站接口里没读到（试了 "+names.join("、")+"）":"B站 SDK 里没有视频数据接口")}
async function viaApi(){if(!CFG.api)throw new Error("没填云函数");const u=CFG.api+(CFG.api.includes("?")?"&":"?")+"bvid="+encodeURIComponent(CFG.bvid)+"&_="+Date.now();
 const r=await tmo(fetch(u,{cache:"no-store"}),8000);if(!r.ok)throw new Error("云函数 HTTP "+r.status);const j=await r.json();if(!j||!j.ok||typeof j.view!=="number")throw new Error("云函数返回不对："+JSON.stringify(j).slice(0,60));return{view:j.view,coin:j.coin||0,how:"云函数"}}
let HOW="",ERR="";
async function poll(){if(!CFG.bvid){startDemo();return}
 if(!window.toy)for(let i=0;i<20&&!window.toy;i++)await new Promise(r=>setTimeout(r,250));
 let res=null,e1="",e2="";
 try{res=await viaToy()}catch(e){e1=e.message||String(e)}
 if(!res)try{res=await viaApi()}catch(e){e2=(e.message||String(e)).replace("Failed to fetch","请求被拦截/连不上")}
 if(res){fails=0;lastOk=Date.now();HOW=res.how;ERR="";onStat(res.view,res.coin);setStat()}
 else{fails++;ERR="读不到播放量 · "+e1+" · "+e2;setStat()}
 setTimeout(poll,CFG.poll*1000)}
function startDemo(why){demo=true;$("#stat").className="";$("#stat").textContent=(why||"演示模式")+" · 接上云函数后就是真实播放量";
 const v0=DEMO_START!=null?DEMO_START:2333;let v=v0,c=Math.floor(v0/25);onStat(v,c);setInterval(()=>{if(frnd()<.7)v+=1+Math.floor(frnd()*frnd()*6);if(frnd()<.25)c+=1;onStat(v,c)},2500)}
function setStat(){if(demo)return;if(ERR&&!lastOk){const el=$("#stat");el.className="err";el.textContent="读不到播放量（v"+VERS+"）："+(OFFERR||ERR)+(OFFERR?" ｜ 其他："+ERR.replace("读不到播放量 · ",""):"");return}const el=$("#stat");if(lastOk){const s=Math.round((Date.now()-lastOk)/1000);el.className="live";el.textContent=`实时播放量 · ${s<5?"刚刚":s+" 秒前"}更新`+(HOW?` · ${HOW}`:"")}else{el.className="";el.textContent=fails?"正在重连……":"正在连接……"}}
setInterval(setStat,5000);

/* ---------- 声音 ---------- */
let AC=null,VB={};
function audioUnlock(){if(AC){if(AC.state==='suspended')AC.resume();BGM.start();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();setTimeout(()=>BGM.start(),50);for(const k of Object.keys(window.__PV||{})){const b=Uint8Array.from(atob(__PV[k]),c=>c.charCodeAt(0)).buffer;AC.decodeAudioData(b,d=>VB[k]=d,()=>{})}}catch(e){}}
function playVox(k,vol){if(!AC||!VB[k])return;const s=AC.createBufferSource();s.buffer=VB[k];const g=AC.createGain();g.gain.value=vol||.8;s.connect(g).connect(AC.destination);s.start()}
let plopT=0;function plop(big){if(!AC||plopT>0)return;plopT=.07;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime,f=big?260:480+frnd()*280;o.type="sine";o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.45,t+.1);g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+.13);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+.14)}
document.addEventListener("visibilitychange",()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
/* 1.0：背景音乐——C 大调五声，木琴旋律 + 柔和铺底 + 低音，92 拍循环 */
let MUTE=false;try{MUTE=localStorage.getItem("naiwa-pool-mute")==="1"}catch(e){}
const BGM={on:false,t:0,step:0,timer:0,bus:null,
 start(){if(!AC||this.on||MUTE)return;this.on=true;if(!this.bus){this.bus=AC.createGain();this.bus.gain.value=.55;this.bus.connect(AC.destination)}this.t=AC.currentTime+.15;this.step=0;this.timer=setInterval(()=>this.sched(),120)},
 stop(){this.on=false;clearInterval(this.timer)},
 sched(){if(!AC||document.hidden)return;const sp=60/92/2;
  const CH=[[48,55,64],[45,52,60],[41,48,57],[43,50,59]],MEL=[72,74,76,79,76,74,72,-1, 69,72,74,76,74,-1,72,-1, 72,74,76,79,81,79,76,74, 76,74,72,69,72,-1,-1,-1];
  while(this.t<AC.currentTime+.5){const s=this.step,ch=CH[Math.floor(s/8)%4];
   if(s%8===0)for(const n of ch)this.note(n,sp*7.6,.018,"triangle",.4);
   if(s%4===0)this.note(ch[0]-12,sp*1.8,.05,"sine",.02);
   const m=MEL[s%32];if(m>0)this.mallet(m,sp*1.6);
   if(s%2===1)this.tick(.012);
   this.t+=sp;this.step++}},
 note(n,d,v,type,att){const f=440*Math.pow(2,(n-69)/12),o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,this.t);g.gain.linearRampToValueAtTime(v,this.t+att);g.gain.exponentialRampToValueAtTime(.0004,this.t+d);o.connect(g).connect(this.bus);o.start(this.t);o.stop(this.t+d+.05)},
 mallet(n,d){const f=440*Math.pow(2,(n-69)/12);for(const[m,v]of[[1,.05],[4,.012]]){const o=AC.createOscillator(),g=AC.createGain();o.type="sine";o.frequency.value=f*m;g.gain.setValueAtTime(0,this.t);g.gain.linearRampToValueAtTime(v,this.t+.006);g.gain.exponentialRampToValueAtTime(.0003,this.t+d*(m>1?.25:1));o.connect(g).connect(this.bus);o.start(this.t);o.stop(this.t+d+.05)}},
 tick(v){const L=Math.floor(AC.sampleRate*.03),b=AC.createBuffer(1,L,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*(1-i/L);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type="highpass";f.frequency.value=6000;g.gain.value=v;s.connect(f).connect(g).connect(this.bus);s.start(this.t)}};
function setMute(m){MUTE=m;try{localStorage.setItem("naiwa-pool-mute",m?"1":"0")}catch(e){}$("#bMus").classList.toggle("off",m);if(m)BGM.stop();else{audioUnlock();BGM.start()}}

/* ---------- 安迪、横幅、里程碑 ---------- */
const IDLE=["每一只奶蛙，都是一个看过视频的你。","投 1 个硬币，池子里就掉进 5 只金奶蛙！","再多点播放，奶蛙就要堆成山了！","嘎嘎滴辣虾！","看到金色的了吗？每第 100 只是金奶蛙。","每第 1000 只是大一号的王冠金奶蛙！","听说池子里偶尔会掉进一个白色的我？","把视频转给朋友，池子涨得更快哦。","拖一拖屏幕，可以绕着池子看。","两根手指捏一捏，可以放大缩小。","点一只奶蛙，它会告诉你它是第几只。","摇一摇池子试试？","撒点奶茶，奶蛙会跳起来抢！","拍张照存到相册，晒给朋友看～","池子里藏着鼠鼠、小鸡、猫猫、狗狗……点「角色」看看都有谁！","听说有一只超级稀有的异世界奶蛙……","骑士奶蛙和功夫奶蛙在比武！你找到它们了吗？","奶蛙工作室的九个超级好玩的游戏，都在奶蛙游戏厅哦！","看到池子边那块木牌了吗？B站搜「奶蛙游戏厅」！"];
let sayT=7;function say(t){$("#say").textContent=t;const a=$("#andi");a.classList.remove("talk");void a.offsetWidth;a.classList.add("talk");sayT=9}
let bT=0;function banner(a,b){const el=$("#banner");el.innerHTML=a+(b?`<small>${b}</small>`:"");el.classList.add("on");bT=1.9}
function spAnnounce(k){const n=SPC[k][0];if(k===12){banner("异世界奶蛙出现了！","超级稀有");say("咦？那是……异世界奶蛙？！");playVox("laugh3")}else if(k>=9){banner(n+"来了！");playVox("laugh1",.7)}else say(n+"也掉进来了～")}
function milestone(n){if(baking)return;if(n%1000===0){banner(`第 ${n.toLocaleString("zh-CN")} 只！`,"王冠金奶蛙来了");say(`第 ${n.toLocaleString("zh-CN")} 只奶蛙到了！谢谢你们！`);playVox("laugh3")}else playVox("gaga",.45)}

/* ---------- 镜头：自动慢慢转，手指拖动自己转 ---------- */
let yaw=.6,pitch=.34,dist=10,distT=10,drag=null,idleT=0,lookY=1;
/* 1.0：放大缩小——双指捏合、鼠标滚轮、屏幕上的 ＋ / － 按钮。zf 越小越近（0.28～2.2） */
let zf=1,zfT=1,shakeT=0;const ZMIN=.1;const PTR=new Map();let pinch=null;
function zoomBy(k){zfT=clamp(zfT*k,ZMIN,2.2);idleT=Math.max(idleT,3);$("#tapHint").style.opacity=0}
cv.addEventListener("pointerdown",e=>{audioUnlock();askLandscape();const p=toLocal(e.clientX,e.clientY);PTR.set(e.pointerId,p);cv.setPointerCapture&&cv.setPointerCapture(e.pointerId);
 if(PTR.size===2){const[a,b]=[...PTR.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),z:zfT};drag=null}else if(PTR.size===1)drag={x:p.x,y:p.y,sx:p.x,sy:p.y,t:performance.now()}});
cv.addEventListener("pointermove",e=>{if(!PTR.has(e.pointerId))return;const p=toLocal(e.clientX,e.clientY);PTR.set(e.pointerId,p);
 if(pinch&&PTR.size>=2){const[a,b]=[...PTR.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);zfT=clamp(pinch.z*pinch.d/Math.max(20,d),ZMIN,2.2);idleT=4;return}
 if(!drag)return;yaw-=(p.x-drag.x)*.008;pitch=clamp(pitch+(p.y-drag.y)*.005,.08,1.3);drag.x=p.x;drag.y=p.y;idleT=4});
function ptrEnd(e){const p=PTR.get(e.pointerId);PTR.delete(e.pointerId);if(PTR.size<2)pinch=null;
 if(drag&&p&&e.type==="pointerup"){const moved=Math.hypot(p.x-drag.sx,p.y-drag.sy);if(moved<8&&performance.now()-drag.t<400)tap(p.x,p.y)}if(!PTR.size)drag=null}
cv.addEventListener("pointerup",ptrEnd);cv.addEventListener("pointercancel",ptrEnd);
cv.addEventListener("wheel",e=>{e.preventDefault();zoomBy(Math.exp(e.deltaY*.0012))},{passive:false});
let hops=[];
const _v=new THREE.Vector3(),_m=new THREE.Matrix4();
function slotPos(s){frogs.getMatrixAt(s,_m);return _v.setFromMatrixPosition(_m)}
function pickSpec(x,y){const n=specs.count;let best=-1,bd=1e9;const rad=Math.max(30,52/Math.max(.4,zf));
 for(let q=0;q<n;q++){specs.getMatrixAt(q,_m);const p=_v.setFromMatrixPosition(_m);p.y+=.55;p.project(camera);if(p.z>1)continue;const d=Math.hypot((p.x+1)/2*VW-x,(1-p.y)/2*VH-y);if(d<rad&&d+p.z*20<bd){bd=d+p.z*20;best=q}}return best}
function hopSpec(q){if(sHops.some(h=>h.s===q))return;const m=new THREE.Matrix4();specs.getMatrixAt(q,m);sHops.push({s:q,m,t:0,T:.55,h:1.3})}
let sHops=[];
function pickFrog(x,y){const n=frogs.count;let best=-1,bd=1e9;const W=VW,H=VH,rad=Math.max(26,46/Math.max(.5,zf));
 for(let s=0;s<n;s++){const p=slotPos(s);p.y+=.45;p.project(camera);if(p.z>1)continue;const sx=(p.x+1)/2*W,sy=(1-p.y)/2*H,d=Math.hypot(sx-x,sy-y);if(d<rad&&d+p.z*20<bd){bd=d+p.z*20;best=s}}return best}
function popAt(x,y,t,cls){const b=document.createElement("b");b.textContent=t;if(cls)b.className=cls;if(cls==="big"){x=clamp(x,Math.min(VW/2,170+t.length*4),Math.max(VW/2,VW-170-t.length*4));y=clamp(y,40,VH-40)}b.style.left=x+"px";b.style.top=y+"px";$("#pops").appendChild(b);setTimeout(()=>b.remove(),cls==="big"?2200:950)}
function hop(s,h,delay){if(hops.some(q=>q.s===s))return;const m=new THREE.Matrix4();frogs.getMatrixAt(s,m);hops.push({s,m,t:-(delay||0),T:.45+frnd()*.2,h})}
function tap(x,y){$("#tapHint").style.opacity=0;
 const q=pickSpec(x,y);if(q>=0){const k=SPK_[q],no=SPN_[q];hopSpec(q);popAt(x,y-34,`我是第 ${no.toLocaleString("zh-CN")} 只奶蛙——${SPC[k][0]}！`,"big");playVox(k>=9?"laugh3":"laugh1",.7);return}
 const s=pickFrog(x,y);
 if(s>=0){const no=SLOTN[s],k=SLOTK[s];hop(s,1.1,0);
  const who=k===2?"王冠金奶蛙":k===3?"金奶蛙（有人投了硬币！）":k===1?"金奶蛙":"奶蛙";
  popAt(x,y-30,no?`我是第 ${no.toLocaleString("zh-CN")} 只${who}！`:"嘎！","big");playVox(k?"laugh1":"gaga",.6);
  // 旁边的奶蛙也跟着蹦一下
  const c=slotPos(s).clone();let m=0;for(let q=0;q<frogs.count&&m<10;q++){if(q===s)continue;const p=slotPos(q);if(p.distanceToSquared(c)<1.4){hop(q,.35+frnd()*.3,.05+frnd()*.15);m++}}
  return}
 popAt(x,y,["嘎！","呱～","嘿嘿","别戳我","奶蛙在此"][Math.floor(frnd()*5)]);playVox(frnd()<.5?"gaga":"laugh1",.5)}
/* 摇一摇：最近的一大片奶蛙一起蹦，镜头震一下 */
function shakePool(){audioUnlock();const n=frogs.count,M=Math.min(n,700);for(let k=0;k<M;k++){const s=(fi-1-k+MAXI*4)%MAXI;if(s<n)hop(s,.3+frnd()*.9,frnd()*.35)}for(let q=0;q<specs.count;q++)if(frnd()<.6)hopSpec(q);shakeT=.6;playVox("laugh"+(1+Math.floor(frnd()*3)),.8);say(["哇——地震啦！","晕了晕了……","嘎嘎嘎嘎嘎！","别摇了，奶茶都洒了！"][Math.floor(frnd()*4)])}
/* 撒奶茶：奶茶滴落到奶蛙堆上，落点附近的奶蛙跳起来抢，冒爱心 */
let teaQ=[];
function pourTea(){audioUnlock();const a=frnd()*TAU,r=frnd()*R*.45,x=Math.cos(a)*r,z=Math.sin(a)*r;const top=landH(x,z,.3);
 for(let i=0;i<40;i++){const d=frnd()*.7,b=frnd()*TAU;pts.length<PN&&pts.push({x:x+Math.cos(b)*d*.4,y:top+5+frnd()*3,z:z+Math.sin(b)*d*.4,vx:(frnd()-.5)*.6,vy:-2-frnd()*2,vz:(frnd()-.5)*.6,t:1.4,c:frnd()<.3?[.35,.22,.12]:[.93,.82,.66]})}
 teaQ.push({x,z,t:.75});playVox("gaga",.4);say(["奶茶来咯～","大家排好队！","一人一口，别抢！"][Math.floor(frnd()*3)])}
function teaTick(dt){for(let i=teaQ.length-1;i>=0;i--){const q=teaQ[i];q.t-=dt;if(q.t>0)continue;teaQ.splice(i,1);const c=new THREE.Vector3(q.x,0,q.z);let m=0;const r2=Math.max(1.5,R*.08)**2;
  for(let s=0;s<frogs.count&&m<60;s++){const p=slotPos(s);if((p.x-c.x)**2+(p.z-c.z)**2<r2){hop(s,.6+frnd()*.8,frnd()*.3);m++;if(m%6===1){p.y+=1;p.project(camera);if(p.z<1)popAt((p.x+1)/2*VW,(1-p.y)/2*VH,"♥","heart")}}}
  plop(true);playVox("laugh2",.6)}}
/* 拍照：存到相册（B站 里），不在 B站 就弹出图片长按保存 */
let snapReq=false;
function snapDone(url){const t=window.toy;const show=()=>{$("#snapImg").src=url;$("#snap").hidden=false};
 if(t&&typeof t.saveImageToAlbum==="function"){Promise.resolve(t.saveImageToAlbum({base64Data:url,hintMsg:"把奶蛙池的照片存到相册"})).then(()=>{say("照片存到相册啦！快去晒一晒～");popAt(VW/2,VH/2,"已存到相册","big")}).catch(()=>show())}else show()}
function makeSnap(){const src=cv,W=1600,H=Math.round(W*src.height/src.width),c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");g.drawImage(src,0,0,W,H);
 g.fillStyle="rgba(26,18,34,.72)";g.fillRect(0,H-96,W,96);g.fillStyle="#FFD23E";g.font='bold 46px "PingFang SC",sans-serif';g.textBaseline="middle";g.fillText("奶蛙池",36,H-48);
 g.fillStyle="#FFF";g.font='32px "PingFang SC",sans-serif';g.fillText(`${Math.floor(shown).toLocaleString("zh-CN")} 只奶蛙 · ${stName(stage)} · ${new Date().toLocaleDateString("zh-CN")}`,210,H-46);
 g.textAlign="right";g.fillStyle="#F9B";g.fillText("B站 · 奶蛙工作室",W-36,H-46);return c.toDataURL("image/jpeg",.88)}
function sHopTick(dt){if(!sHops.length)return;const m=new THREE.Matrix4(),v=new THREE.Vector3();for(let i=sHops.length-1;i>=0;i--){const h=sHops[i];h.t+=dt;const k=Math.min(1,h.t/h.T);m.copy(h.m);v.setFromMatrixPosition(m);v.y+=Math.sin(k*Math.PI)*h.h;m.setPosition(v);specs.setMatrixAt(h.s,m);if(k>=1){specs.setMatrixAt(h.s,h.m);sHops.splice(i,1)}}specs.instanceMatrix.needsUpdate=true}
function hopTick(dt){if(!hops.length)return;const m=new THREE.Matrix4(),v=new THREE.Vector3();for(let i=hops.length-1;i>=0;i--){const h=hops[i];h.t+=dt;if(h.t<0)continue;const k=Math.min(1,h.t/h.T);m.copy(h.m);v.setFromMatrixPosition(m);v.y+=Math.sin(k*Math.PI)*h.h;m.setPosition(v);frogs.setMatrixAt(h.s,m);if(k>=1){frogs.setMatrixAt(h.s,h.m);hops.splice(i,1)}}frogs.instanceMatrix.needsUpdate=true}
$("#bIn").onclick=()=>zoomBy(1/1.35);$("#bOut").onclick=()=>zoomBy(1.35);
$("#bShake").onclick=shakePool;$("#bTea").onclick=pourTea;$("#bSnap").onclick=()=>{audioUnlock();snapReq=true;playVox("gaga",.4)};
$("#bDex").onclick=()=>{audioUnlock();const box=$("#dexG");box.innerHTML=SPC.map((c,k)=>{const n=SPCOUNT[k];return`<div class="dx ${n?"":"no"}"><i style="background-position:${(k%4)*100/3}% ${Math.floor(k/4)*100/3}%"></i><b>${n?c[0]:"？？？"}</b><span>${n?"× "+n.toLocaleString("zh-CN"):"还没出现"}</span></div>`}).join("");
 $("#dexN").textContent=`池子里一共有 ${SPCOUNT.reduce((a,b)=>a+b,0).toLocaleString("zh-CN")} 只特殊奶蛙`;$("#dex").hidden=false;playVox("gaga",.4)};
$("#dexX").onclick=()=>$("#dex").hidden=true;
$("#bMus").onclick=()=>setMute(!MUTE);$("#bMus").classList.toggle("off",MUTE);$("#snapX").onclick=()=>$("#snap").hidden=true;
$("#watch").onclick=()=>{audioUnlock();askLandscape();const t=window.toy;if(t&&typeof t.navigate==="function"&&CFG.bvid){try{Promise.resolve(t.navigate({type:"video",id:CFG.bvid})).catch(()=>say("没跳过去……去 UP 主主页找这条视频吧！"))}catch(e){say("没跳过去……去 UP 主主页找这条视频吧！")}}else say(CFG.bvid?"在 B站 App 里打开才能跳过去哦。":"现在是演示模式，还没绑定视频～")};

/* ---------- 主循环 ---------- */
function resize(){fitApp();renderer.setSize(VW,VH,false);camera.aspect=VW/VH;camera.updateProjectionMatrix()}
window.addEventListener("resize",()=>{clearTimeout(window.__rz);window.__rz=setTimeout(resize,120)});
let last=performance.now(),TIME=0;
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;TIME+=dt;
 introTick(dt);
 if(pending>0){dripT-=dt;while(dripT<=0&&pending>0){drop();pending--;dripT+=dripGap}}else dripT=0;
 if(coinQ>0){coinT-=dt;if(coinT<=0){dropCoin();coinQ--;coinT=clamp(CFG.poll*.85/Math.max(1,coinQ),.35,6)}}
 // 掉落
 const g=Math.max(14,R*2.2);let fiN=0,faN=0,fsN=0;
 for(let i=falling.length-1;i>=0;i--){const f=falling[i];f.t+=dt;f.vy-=g*dt;f.y+=f.vy*dt;const sc=f.kind==="crown"?1.6:1,top=landH(f.x,f.z,Math.max(.3*sc,cell*.55));
  if(f.y<=top){falling.splice(i,1);SN=f.n||0;const p=settle(f.x,f.z,f.kind,f.yaw,.5);SN=0;if(R<30)burst(p.x,p.y+.3,p.z,f.kind==="crown"?26:f.kind==="coin"?14:6,f.kind==="crown"||f.kind==="gold"||f.kind==="coin"?[1,.82,.2]:[1,.96,.85],f.kind==="crown"?5:f.kind==="coin"?3.2:2.2);plop(f.kind==="crown");continue}}
 for(const f of falling){const sc=f.kind==="crown"?1.6:1,fl=Math.sin(f.t*f.spin*2+f.yaw)>0?1:-1;bbM(tmpM,f.x,f.y,f.z,sc,fl);
  if(f.kind==="andi"){if(faN<20)fallA.setMatrixAt(faN++,tmpM)}else if(f.kind[0]==="s"&&f.kind[1]==="p"){if(fsN<60){fallS.setMatrixAt(fsN,tmpM);fallS.geometry.attributes.aCell.setX(fsN,+f.kind.slice(2));fsN++}}else if(fiN<FALLMAX){fallI.setMatrixAt(fiN,tmpM);const t=TINT[f.kind]||TINT.n;fallI.instanceColor.setXYZ(fiN,t[0],t[1],t[2]);fiN++}}
 fallI.count=fiN;fallA.count=faN;fallS.count=fsN;fallS.instanceMatrix.needsUpdate=true;fallS.geometry.attributes.aCell.needsUpdate=true;fallI.instanceMatrix.needsUpdate=true;fallI.instanceColor.needsUpdate=true;fallA.instanceMatrix.needsUpdate=true;
 // 粒子
 for(let i=pts.length-1;i>=0;i--){const p=pts[i];p.t-=dt;if(p.t<=0){pts.splice(i,1);continue}p.vy-=9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt}
 for(let i=0;i<PN;i++){const p=pts[i];if(p){pPos[i*3]=p.x;pPos[i*3+1]=p.y;pPos[i*3+2]=p.z;pCol[i*3]=p.c[0];pCol[i*3+1]=p.c[1];pCol[i*3+2]=p.c[2]}else{pPos[i*3+1]=-999}}
 pGeo.attributes.position.needsUpdate=true;pGeo.attributes.color.needsUpdate=true;pMesh.material.size=.14+R*.004;
 hopTick(dt);sHopTick(dt);teaTick(dt);signTick();
 terr.visible=fi>MAXI*.9;if(terrDirty&&terr.visible)updTerrain();
 // 池子长大
 if(poolR<poolRT-1e-3){poolR=lerp(poolR,poolRT,Math.min(1,dt*2.2));if(poolRT-poolR<.01)poolR=poolRT;setPool(poolR)}
 // 镜头
 zf=lerp(zf,zfT,Math.min(1,dt*6));distT=(R*1.75+3.2)*zf;dist=lerp(dist,distT,Math.min(1,dt*(zf<1?4:1.4)));if(idleT>0)idleT-=dt;else yaw+=dt*.07;
 lookY=lerp(lookY,Math.max(.7,maxH*(.55+.35*clamp(1-zf,0,1))),Math.min(1,dt*1.5));
 updTrees(dist);camera.position.set(Math.cos(yaw)*Math.cos(pitch)*dist,lookY+Math.sin(pitch)*dist,Math.sin(yaw)*Math.cos(pitch)*dist);if(shakeT>0){shakeT-=dt;const a=shakeT*.6*dist*.02;camera.position.x+=(frnd()-.5)*a;camera.position.y+=(frnd()-.5)*a}camera.lookAt(0,lookY,0);
 camera.near=Math.max(.02,dist*.01);camera.far=dist*60;camera.updateProjectionMatrix();
 scene.fog.near=dist*3;scene.fog.far=dist*16;for(const mm of [frogMat,andiMat]){mm.uniforms.fogC.value.copy(scene.fog.color);mm.uniforms.fogN.value=scene.fog.near;mm.uniforms.fogF.value=scene.fog.far}skyM.scale.setScalar(dist*20);skyM.position.copy(camera.position);
 renderer.render(scene,camera);
 if(snapReq){snapReq=false;try{snapDone(makeSnap())}catch(e){say("拍照失败了……")}}
 // 界面
 if(plopT>0)plopT-=dt;if(bT>0){bT-=dt;if(bT<=0)$("#banner").classList.remove("on")}
 sayT-=dt;if(sayT<=0)say(IDLE[Math.floor(frnd()*IDLE.length)]);
 const d=count-shown;shown+=d>0?Math.max(1,Math.ceil(d*Math.min(1,dt*8))):d;$("#num").textContent=Math.floor(shown).toLocaleString("zh-CN");
 $("#stName").textContent=stName(stage);$("#stNext").textContent="下一站："+stName(stage+1);$("#barI").style.width=Math.round(clamp(maxH/(R*.62+.6),0,1)*100)+"%";
 requestAnimationFrame(frame)}
resize();askLandscape();setTimeout(askLandscape,1500);requestAnimationFrame(frame);poll();
document.addEventListener("pointerdown",audioUnlock,{once:true});
