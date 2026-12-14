/* ===================== 奶蛙推币机 · 3D 手感小样 0.2 ===================== */
import * as THREE from "three";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";
import {EffectComposer} from "three/examples/jsm/postprocessing/EffectComposer.js";
import {RenderPass} from "three/examples/jsm/postprocessing/RenderPass.js";
import {UnrealBloomPass} from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import {OutputPass} from "three/examples/jsm/postprocessing/OutputPass.js";
import {Sim,initPhysics,KINDS,TABLE,PUSH,HOLE,tilt} from "./sim.js";
import {initCoins,onLand,react,onFall,updateCoins,DESC} from "./coins.js";
import {initSlot,updateSlot,onPocket,poolAdd,slotBusy,forceNext,slotState,setSlotState} from "./slot.js";
import {initSave,loadSave,getP,stat,statMax,markSeen,restoreTable,saveLocal,regenTick,regenLeft,dailyLogin,checkAch,cloudInit,cloudUp,cloudOn,lbSubmit,lbGet,BOARDS,ACH,REGEN} from "./save.js";
const SF="'ZCOOL KuaiLe','Noto Sans SC',sans-serif";
import {AU} from "./audio.js";
const VER="1.7.1";
const $=s=>document.querySelector(s);
const BAG=[["frog",64],["egg",8],["horse",5],["kungfu",4],["cat",5],["mage",3],["pinkck",3],["goldegg",1.5],["dog",3],["rainbow",1.5],["gold",1.5]];
const DROP={y:3.6,z:-3.05,lim:TABLE.halfW-.5};
/* ---------- 渲染器、场景、镜头 ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$("#cv"),antialias:true,powerPreference:"high-performance"});
/* 1.4：手机默认用省电画质：分辨率最多 1.5 倍、不开泛光、币不投阴影，避免发烫和 GPU 把页面卡死 */
const LOWQ=/Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(navigator.userAgent)&&!/[?&]hq/.test(location.search);
renderer.setPixelRatio(Math.min(LOWQ?1.5:2,devicePixelRatio||1));renderer.shadowMap.enabled=true;renderer.shadowMap.type=LOWQ?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene();scene.background=new THREE.Color("#170f2c");scene.fog=new THREE.Fog("#170f2c",22,40);
const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;
const camera=new THREE.PerspectiveCamera(45,1,.1,80);const camBase=new THREE.Vector3(0,11.4,9.4),camLook=new THREE.Vector3(0,-.4,-.5);
const hemi=new THREE.HemisphereLight("#ffe9f4","#2a1d4a",.55);scene.add(hemi);
const sun=new THREE.DirectionalLight("#fff4e0",1.7);sun.position.set(-3,12,6);sun.castShadow=true;sun.shadow.mapSize.set(LOWQ?512:1024,LOWQ?512:1024);
Object.assign(sun.shadow.camera,{left:-6,right:6,top:8,bottom:-8,near:1,far:30});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;scene.add(sun);
const rim=new THREE.PointLight("#ff8fc8",14,14,1.6);rim.position.set(0,3.5,-5);scene.add(rim);
const front=new THREE.PointLight("#ffd27a",4.5,12,1.8);front.position.set(0,2.5,6);scene.add(front);
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.5,.45,1.1);bloom.enabled=!LOWQ;composer.addPass(bloom);composer.addPass(new OutputPass());
function fit(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);composer.setSize(w,h);$("#cv").style.width=w+"px";$("#cv").style.height=h+"px";
 const a=w/h;camera.aspect=a;const dist=camBase.distanceTo(camLook),halfW=4.75;const hf=2*Math.atan(halfW/dist);let vf=2*Math.atan(Math.tan(hf/2)/a)*180/Math.PI;vf=Math.max(44,Math.min(78,vf));camera.fov=vf;camera.updateProjectionMatrix();
 bloom.resolution.set(w/2,h/2)}
/* ---------- 贴图工具 ---------- */
const IMG={};const loadImg=k=>new Promise(r=>{const i=new Image();i.onload=()=>{IMG[k]=i;r()};i.onerror=()=>r();i.src=`img/${k}.webp`});
function canvasTex(w,h,draw,srgb=true){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.__c=c;return t}
/* 硬币正面：金属底 + 一圈齿纹 + 中间的奶蛙浮雕 */
const COIN_STYLE={frog:{img:"nw",crop:.58,c:["#fff3b8","#e3ac3c","#8a5a14"],ring:"#c58a22",field:["#2fa3a0","#145a62"]},
 egg:{img:"eg",crop:1,c:["#ffffff","#efe6d2","#a8987a"],ring:"#cbbd9c",field:["#ff9ec4","#b8457c"]},
 chick:{img:"cka",crop:1,c:["#ffe0a8","#f2a040","#9a5a10"],ring:"#e08a24",field:["#7ec8ff","#2a6fb0"]},
 gold:{img:"xg",crop:.62,c:["#fffbd0","#ffcc30","#a86a00"],ring:"#ffb800",field:["#c0392b","#5a1020"]},
 horse:{img:"hr",crop:1,c:["#fff0c8","#d9a04a","#7a4a10"],ring:"#b87a20",field:["#4a7ae0","#1a3a80"]},
 kungfu:{img:"n1",crop:.8,c:["#ffe6c8","#e07a3a","#7a2a08"],ring:"#c0501a",field:["#fff4e8","#e0c8a8"]},
 cat:{img:"ct",crop:1,c:["#f0fff8","#7ed8b0","#1a6a4a"],ring:"#3aa878",field:["#ff9ec4","#a83a6a"]},
 mage:{img:"mg",crop:.75,c:["#f0e0ff","#9a6ae0","#3a1a7a"],ring:"#6a3ab8",field:["#ffe9a0","#e0a030"]},
 gfrog:{img:"nw",crop:.58,c:["#fff6c0","#ffcf3a","#9a6a00"],ring:"#8a4ae0",field:["#8a5ae0","#3a1a7a"],shine:1},
 pinkck:{img:"ckq",crop:1,c:["#ffe8f2","#ff9ec4","#a83a6a"],ring:"#e05a90",field:["#fff4b8","#f0c040"]},
 goldegg:{img:"egj",crop:1,c:["#fffbd0","#ffcc30","#a86a00"],ring:"#ffb800",field:["#7a2ab0","#2a0a50"],shine:1},
 dog:{img:"dg",crop:.85,c:["#e8e8f0","#7a7a8a","#2a2a36"],ring:"#d03030",field:["#3a3040","#141018"]},
 bone:{img:null,crop:1,c:["#ffffff","#d8d0c0","#8a8070"],ring:"#b0a890",field:["#8a5a3a","#4a2a18"]},
 rainbow:{img:"nw",crop:.58,c:["#ffffff","#ffd0f0","#8a6ac0"],ring:"#ffffff",field:["#ff7ac0","#7ee8fa"],rainbow:1}};
function coinFace(k){const S=COIN_STYLE[k];return canvasTex(256,256,(x,w)=>{const r=w/2;
 const g=x.createRadialGradient(r*.7,r*.6,10,r,r,r);g.addColorStop(0,S.c[0]);g.addColorStop(.6,S.c[1]);g.addColorStop(1,S.c[2]);x.fillStyle=g;x.beginPath();x.arc(r,r,r,0,7);x.fill();
 for(let i=0;i<60;i++){const a=i/60*Math.PI*2;x.fillStyle=i%2?"rgba(255,255,255,.4)":"rgba(0,0,0,.2)";x.beginPath();x.arc(r+Math.cos(a)*(r-7),r+Math.sin(a)*(r-7),4.2,0,7);x.fill()}
 /* 中间的彩色圆章 */
 const fr=r-30;let fg=x.createRadialGradient(r*.8,r*.7,4,r,r,fr);fg.addColorStop(0,S.field[0]);fg.addColorStop(1,S.field[1]);
 if(S.rainbow&&x.createConicGradient){fg=x.createConicGradient(0,r,r);["#ff5a5a","#ffb03a","#ffe84a","#6ae07a","#5ac8ff","#8a6aff","#ff6ad0","#ff5a5a"].forEach((c,i,a)=>fg.addColorStop(i/(a.length-1),c))}
 x.fillStyle="rgba(0,0,0,.35)";x.beginPath();x.arc(r+2,r+3,fr+2,0,7);x.fill();x.fillStyle=fg;x.beginPath();x.arc(r,r,fr,0,7);x.fill();
 x.lineWidth=6;x.strokeStyle=S.ring;x.beginPath();x.arc(r,r,fr+3,0,7);x.stroke();
 if(k==="bone"){x.save();x.translate(r,r);x.rotate(-.6);x.fillStyle="#fffaf0";x.strokeStyle="#5a3a20";x.lineWidth=6;const bone=()=>{x.beginPath();x.rect(-44,-14,88,28);[[-48,-16],[-48,16],[48,-16],[48,16]].forEach(([a,b])=>{x.moveTo(a+18,b);x.arc(a,b,18,0,7)})};bone();x.stroke();bone();x.fill();x.restore()}
 if(S.shine){x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=3;[[.3,.3],[.72,.26],[.7,.72]].forEach(([a,b])=>{const cx0=a*w,cy0=b*w;x.beginPath();x.moveTo(cx0-9,cy0);x.lineTo(cx0+9,cy0);x.moveTo(cx0,cy0-9);x.lineTo(cx0,cy0+9);x.stroke()})}
 const im=S.img&&IMG[S.img];if(im){const sh=im.height*S.crop,scale=(fr*1.75)/Math.max(sh,im.width*.9),dw=im.width*scale,dh=sh*scale;x.save();x.beginPath();x.arc(r,r,fr,0,7);x.clip();
  x.shadowColor="rgba(0,0,0,.45)";x.shadowOffsetY=4;x.shadowBlur=6;x.drawImage(im,0,0,im.width,sh,r-dw/2,r-dh/2+(S.crop<1?10:4),dw,dh);x.restore()}
 const hl=x.createLinearGradient(0,0,0,w);hl.addColorStop(0,"rgba(255,255,255,.28)");hl.addColorStop(.45,"rgba(255,255,255,0)");x.fillStyle=hl;x.beginPath();x.arc(r,r,r-2,0,7);x.fill()})}
const MAT={};const GEO={};
function buildCoinAssets(){for(const k in KINDS){const K=KINDS[k],S=COIN_STYLE[k];const face=coinFace(k);
 const side=new THREE.MeshStandardMaterial({color:S.c[1],metalness:.85,roughness:.28,map:canvasTex(256,16,(x,w,h)=>{x.fillStyle="#fff";x.fillRect(0,0,w,h);x.fillStyle="#8a8a8a";for(let i=0;i<w;i+=4)x.fillRect(i,0,2,h)},false)});
 side.map.wrapS=THREE.RepeatWrapping;side.map.repeat.set(4,1);
 const top=new THREE.MeshStandardMaterial({map:face,metalness:.2,roughness:.38,emissive:k==="gold"||k==="goldegg"?"#5a3a00":k==="rainbow"?"#402040":"#000",emissiveIntensity:k==="gold"||k==="goldegg"||k==="rainbow"?.4:0});
 MAT[k]=[side,top,top];GEO[k]=new THREE.CylinderGeometry(K.r,K.r,K.h,LOWQ?24:36,1);MAT[k+"_icon"]=face.__c.toDataURL()}}
/* ---------- 机台 ---------- */
const anim={bulbs:[],lip:[],pusher:null};
function rrect(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath()}
function std(o){return new THREE.MeshStandardMaterial(o)}
function box(w,h,d,mat,x,y,z,sh=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;scene.add(m);return m}
function buildCabinet(){const T=TABLE,hw=T.halfW,len=T.front-T.back,cz=(T.front+T.back)/2;
 const felt=canvasTex(512,512,(x,w)=>{x.fillStyle="#6a4a9c";x.fillRect(0,0,w,w);x.strokeStyle="rgba(255,255,255,.07)";x.lineWidth=6;for(let i=-w;i<w*2;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i+w,w);x.stroke()}
  for(let i=0;i<4000;i++){x.fillStyle=`rgba(${Math.random()<.5?255:0},${Math.random()<.5?255:0},255,.04)`;x.fillRect(Math.random()*w,Math.random()*w,2,2)}});felt.wrapS=felt.wrapT=THREE.RepeatWrapping;felt.repeat.set(2,3);
 box(hw*2,.5,len,std({map:felt,roughness:.85,metalness:0}),0,-.25,cz,false);
 /* 前沿：金色圆管 + 一排灯 */
 const gold=std({color:"#e8b84a",metalness:1,roughness:.22});
 const lip=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,hw*2+.3,16),gold);lip.rotation.z=Math.PI/2;lip.position.set(0,.02,T.front);scene.add(lip);
 for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),std({color:"#ffe9a0",emissive:"#ffcf4a",emissiveIntensity:.25}));m.position.set(-hw+.2+i*((hw*2-.4)/17),-.12,T.front+.1);scene.add(m);anim.lip.push(m)}
 box(hw*2+.3,.32,.18,std({color:"#2a1d4a",roughness:.5}),0,-.36,T.front+.06,false);
 /* 两侧：亚克力挡板 + 金色扶手 + 灯条 */
 const acr=std({color:"#ffc6e6",transparent:true,opacity:.18,roughness:.05,metalness:.1,depthWrite:false});
 for(const s of[-1,1]){const x=s*(hw+.15);const p=new THREE.Mesh(new THREE.BoxGeometry(.06,2.2,len),acr);p.position.set(x,1.1,cz);scene.add(p);
  const rail=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,len,12),gold);rail.rotation.x=Math.PI/2;rail.position.set(x,2.2,cz);scene.add(rail);
  box(.7,3.2,len+1.6,std({color:"#3b2a64",roughness:.45,metalness:.2}),s*(hw+.65),.2,cz+.4,false);
  for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.08,10,8),std({color:"#fff",emissive:i%2?"#ff7ac0":"#7ee8fa",emissiveIntensity:1}));m.position.set(s*(hw+.32),1.85,T.back+1+i*((len+.8)/13));scene.add(m);anim.bulbs.push(m)}}
 /* 推板：镀铬顶面 + 粉色正面 */
 const stripe=canvasTex(256,256,(x,w)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,"#cfc8de");g.addColorStop(.5,"#f6f2ff");g.addColorStop(1,"#cfc8de");x.fillStyle=g;x.fillRect(0,0,w,w);x.fillStyle="rgba(120,100,160,.18)";for(let i=0;i<w;i+=32)x.fillRect(0,i,w,12)});
 const pfront=canvasTex(1024,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#ffb0d4");g.addColorStop(1,"#d9508c");x.fillStyle=g;x.fillRect(0,0,w,h);
  const im=IMG.nw;for(let i=0;i<10;i++){const cx0=52+i*102;x.fillStyle="#fff4fa";x.beginPath();x.arc(cx0,h/2+6,36,0,7);x.fill();x.fillStyle="#2fa3a0";x.beginPath();x.arc(cx0,h/2+6,30,0,7);x.fill();
   if(im){x.save();x.beginPath();x.arc(cx0,h/2+6,30,0,7);x.clip();const sh=im.height*.56,s=64/sh;x.drawImage(im,0,0,im.width,sh,cx0-im.width*s/2,h/2+6-29,im.width*s,64);x.restore()}}});
 const pm=[std({color:"#ff8cc0",metalness:.3,roughness:.35,emissive:"#ff4fa0",emissiveIntensity:.18}),std({color:"#ff8cc0",metalness:.3,roughness:.35}),std({map:stripe,metalness:.85,roughness:.35,color:"#b9b0d0"}),std({color:"#888"}),std({map:pfront,metalness:.25,roughness:.4,emissive:"#ffffff",emissiveMap:pfront,emissiveIntensity:.15}),std({color:"#555"})];
 const pg=new THREE.Mesh(new THREE.BoxGeometry(hw*2-.02,PUSH.h,PUSH.depth),pm);pg.castShadow=pg.receiveShadow=true;scene.add(pg);anim.pusher=pg;
 const strip=new THREE.Mesh(new THREE.BoxGeometry(hw*2-.2,.06,.02),std({color:"#fff",emissive:"#ffd2ec",emissiveIntensity:1.6}));pg.add(strip);strip.position.set(0,.33,PUSH.depth/2+.011);
 /* 后墙 + 招牌 */
 const wallZ=PUSH.min-.7;box(hw*2,3.4,.3,std({color:"#2e2150",roughness:.5}),0,PUSH.h+.06+1.7,wallZ,false);
 const SF="'ZCOOL KuaiLe','Noto Sans SC',sans-serif";
 /* 招牌：街机灯箱 + 立体字（厚描边、往下的厚度、金色渐变、上半截高光） */
 const sign=canvasTex(1024,400,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#5a3d9a");g.addColorStop(1,"#2a1c50");x.fillStyle=g;rrect(x,8,8,w-16,h-16,48);x.fill();
  x.lineWidth=16;x.strokeStyle="#e8b84a";rrect(x,16,16,w-32,h-32,40);x.stroke();x.lineWidth=4;x.strokeStyle="rgba(255,255,255,.35)";rrect(x,32,32,w-64,h-64,30);x.stroke();
  for(let i=0;i<46;i++){x.fillStyle=`rgba(255,255,255,${Math.random()*.25})`;x.beginPath();x.arc(40+Math.random()*(w-80),40+Math.random()*(h-80),1+Math.random()*2.5,0,7);x.fill()}
  [100,w-100].forEach(cx0=>{x.save();x.fillStyle="#2a0e06";x.beginPath();x.arc(cx0,h/2+12,74,0,7);x.fill();x.fillStyle="#ffd84a";x.beginPath();x.arc(cx0,h/2+8,72,0,7);x.fill();
   x.fillStyle="#2fa3a0";x.beginPath();x.arc(cx0,h/2+8,60,0,7);x.fill();x.clip();const im=IMG.nw;if(im){const sh=im.height*.56,s=128/sh;x.drawImage(im,0,0,im.width,sh,cx0-im.width*s/2,h/2+8-56,im.width*s,128)}x.restore()});
  x.textAlign="center";x.textBaseline="middle";x.font=`900 128px ${SF}`;x.lineJoin="round";const tx=w/2,ty=h/2+2,T="奶蛙推币机";
  for(let i=16;i>0;i--){x.fillStyle=i>12?"#2a0e06":"#9a4412";x.fillText(T,tx,ty+i)}
  x.lineWidth=24;x.strokeStyle="#2a0e06";x.strokeText(T,tx,ty);
  const tg=x.createLinearGradient(0,ty-64,0,ty+64);tg.addColorStop(0,"#fffbe0");tg.addColorStop(.38,"#ffe05a");tg.addColorStop(.75,"#ffab1a");tg.addColorStop(1,"#ff7a10");x.fillStyle=tg;x.fillText(T,tx,ty);
  x.save();x.beginPath();x.rect(0,0,w,ty-10);x.clip();x.fillStyle="rgba(255,255,255,.4)";x.fillText(T,tx,ty);x.restore();
  x.lineWidth=3;x.strokeStyle="rgba(255,255,255,.6)";x.strokeText(T,tx,ty-2);
  x.font=`900 30px ${SF}`;x.fillStyle="#ffd2ec";x.fillText("★ 呱呱乐园 · 推到就是赚到 ★",tx,h-58)});
 const sp=new THREE.Mesh(new THREE.PlaneGeometry(6.6,2.58),new THREE.MeshBasicMaterial({map:sign,toneMapped:false,color:"#f2f2f2"}));sp.position.set(0,4.62,wallZ+.16);sp.rotation.x=-.08;scene.add(sp);
 /* 后墙壁画：一排探头的奶蛙 */
 const mural=canvasTex(1024,340,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#3a2870");g.addColorStop(1,"#5b3f8a");x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle="rgba(255,140,200,.55)";x.lineWidth=6;x.beginPath();x.moveTo(0,22);x.lineTo(w,22);x.stroke();
  for(let i=0;i<30;i++){x.fillStyle=`rgba(255,255,255,${.1+Math.random()*.2})`;x.beginPath();x.arc(Math.random()*w,30+Math.random()*(h*.5),1.5+Math.random()*2,0,7);x.fill()}
  const im=IMG.nw;if(im){for(let i=0;i<8;i++){const cx0=64+i*128,sh=im.height*.62,s=150/sh,bob=(i%2)*14;x.globalAlpha=.9;x.drawImage(im,0,0,im.width,sh,cx0-im.width*s/2,h-150+bob,im.width*s,150)}x.globalAlpha=1}});
 const mu=new THREE.Mesh(new THREE.PlaneGeometry(hw*2,2.3),std({map:mural,roughness:.7}));mu.position.set(0,PUSH.h+.06+1.15,wallZ+.155);scene.add(mu);
 /* 两侧的奶蛙看板：站在机台两边，大事件时会跳 */
 anim.fans=[];[["nw",-1],["xg",1]].forEach(([k,s])=>{const im=IMG[k];if(!im)return;const tex=new THREE.Texture(im);tex.colorSpace=THREE.SRGBColorSpace;tex.needsUpdate=true;const hh=1.55,ww=hh*im.width/im.height;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(ww,hh),new THREE.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.4,roughness:.6,side:THREE.DoubleSide}));m.castShadow=true;
  const base=new THREE.Vector3(s*(hw+.05),2.25+hh/2,-3.2);m.position.copy(base);m.rotation.y=-s*.25;scene.add(m);anim.fans.push({m,base,hop:0,ph:s})});
 /* 台面装饰：中间的奶蛙大徽章 + 前沿的「快掉了」警示箭头 */
 const emb=canvasTex(512,512,(x,w)=>{const r=w/2;x.strokeStyle="rgba(255,216,74,.32)";x.lineWidth=10;x.beginPath();x.arc(r,r,r-12,0,7);x.stroke();x.lineWidth=4;x.beginPath();x.arc(r,r,r-34,0,7);x.stroke();
  x.fillStyle="rgba(255,255,255,.07)";x.beginPath();x.arc(r,r,r-38,0,7);x.fill();const im=IMG.nw;if(im){x.globalAlpha=.22;const hh=330,ww=hh*im.width/im.height;x.drawImage(im,r-ww/2,r-hh/2+6,ww,hh);x.globalAlpha=1}
  x.font=`900 40px ${SF}`;x.textAlign="center";x.fillStyle="rgba(255,216,74,.38)";x.fillText("NAIWA",r,w-62)});
 const em=new THREE.Mesh(new THREE.PlaneGeometry(4.4,4.4),new THREE.MeshStandardMaterial({map:emb,transparent:true,depthWrite:false,roughness:.9}));em.rotation.x=-Math.PI/2;em.position.set(0,.002,HOLE.z);em.receiveShadow=true;scene.add(em);
 const chev=canvasTex(1024,128,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<14;i++){const cx0=36+i*73;x.fillStyle=i%2?"rgba(255,216,74,.42)":"rgba(255,120,180,.42)";x.beginPath();x.moveTo(cx0-24,30);x.lineTo(cx0,62);x.lineTo(cx0+24,30);x.lineTo(cx0+24,54);x.lineTo(cx0,86);x.lineTo(cx0-24,54);x.closePath();x.fill()}});
 const ch=new THREE.Mesh(new THREE.PlaneGeometry(hw*2,.9),new THREE.MeshStandardMaterial({map:chev,transparent:true,depthWrite:false,emissive:"#ffffff",emissiveMap:chev,emissiveIntensity:.25}));ch.rotation.x=-Math.PI/2;ch.position.set(0,.003,T.front-.5);scene.add(ch);anim.chev=ch;
 for(let i=0;i<20;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.08,10,8),std({color:"#fff",emissive:"#ffd84a",emissiveIntensity:1}));const a=i/20;
  const px=a<.5?-3.2+a*2*6.4:3.2-(a-.5)*2*6.4,py=a<.5?5.98:3.28;m.position.set(px,py,wallZ+.2);scene.add(m);anim.bulbs.push(m)}
 /* 投放轨道 */
 const railM=std({color:"#e8b84a",metalness:1,roughness:.25});const tr=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,hw*2,12),railM);tr.rotation.z=Math.PI/2;tr.position.set(0,DROP.y+.45,DROP.z);scene.add(tr);
 /* 收集槽 */
 const tz=(T.trayFront+T.front)/2+.2,tl=T.trayFront-T.front+.8;box(hw*2+.8,.3,tl,std({color:"#120c22",roughness:.6,metalness:.3}),0,T.trayY-.15,tz,false);
 box(hw*2+.8,1.2,.2,std({color:"#3b2a64",roughness:.45,metalness:.2}),0,T.trayY+.45,T.trayFront+.72,false);
 const tl2=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,hw*2+.8,12),gold);tl2.rotation.z=Math.PI/2;tl2.position.set(0,T.trayY+1.08,T.trayFront+.72);scene.add(tl2);
 /* 地面 */
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(60,60),std({color:"#140d26",roughness:.9}));fl.rotation.x=-Math.PI/2;fl.position.y=-3.2;fl.receiveShadow=true;scene.add(fl)}
/* 投放指示：半透明的币 + 一根虚线 */
let ghost,ghostLine;
let landRing,chgRing;const hangPool=[];
function ringMesh(r0,r1,col,op){const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,40),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;scene.add(m);return m}
function buildAim(){landRing=ringMesh(.42,.52,"#ffe27a",.6);chgRing=ringMesh(.56,.66,"#ff9ec4",.0);for(let i=0;i<10;i++){const m=ringMesh(.5,.64,"#ff8a3a",0);m.visible=false;hangPool.push(m)}
 ghost=new THREE.Group();scene.add(ghost);ghostLine=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,DROP.y,6),new THREE.MeshBasicMaterial({color:"#ffe27a",transparent:true,opacity:.35}));ghostLine.position.y=-DROP.y/2;ghost.add(ghostLine)}
let ghostCoin=null,ghostKind=null;
function setGhost(k){if(ghostKind===k)return;ghostKind=k;if(ghostCoin)ghost.remove(ghostCoin);ghostCoin=new THREE.Mesh(GEO[k],MAT[k]);ghost.add(ghostCoin)}
/* ---------- 粒子 ---------- */
const PN=400;const pGeo=new THREE.BufferGeometry();const pPos=new Float32Array(PN*3),pCol=new Float32Array(PN*3);pGeo.setAttribute("position",new THREE.BufferAttribute(pPos,3));pGeo.setAttribute("color",new THREE.BufferAttribute(pCol,3));
const parts=[];let pIdx=0;
const pTex=canvasTex(64,64,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.4,"rgba(255,255,255,.6)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,w,w)});
const pts=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.22,map:pTex,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));pts.frustumCulled=false;scene.add(pts);
for(let i=0;i<PN;i++){parts.push({life:0});pPos[i*3+1]=-99}
function burst(p,col,n,spd,up=1){const c=new THREE.Color(col);for(let i=0;i<n;i++){const q=parts[pIdx];pIdx=(pIdx+1)%PN;const a=Math.random()*Math.PI*2,e=Math.random()*.9+.2;
 Object.assign(q,{x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*Math.cos(e)*spd*(.4+Math.random()*.6),vy:Math.sin(e)*spd*up*(.5+Math.random()*.8),vz:Math.sin(a)*Math.cos(e)*spd*(.4+Math.random()*.6),life:.6+Math.random()*.5,max:1,r:c.r,g:c.g,b:c.b})}}
function stepParts(dt){for(let i=0;i<PN;i++){const q=parts[i];if(q.life<=0){pPos[i*3+1]=-99;continue}q.life-=dt;q.vy-=9*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
 pPos[i*3]=q.x;pPos[i*3+1]=q.y;pPos[i*3+2]=q.z;const f=Math.max(0,Math.min(1,q.life*2));pCol[i*3]=q.r*f;pCol[i*3+1]=q.g*f;pCol[i*3+2]=q.b*f}
 pGeo.attributes.position.needsUpdate=true;pGeo.attributes.color.needsUpdate=true}
/* ---------- 一局 ---------- */
let sim,G,meshes=new Map();
function best(){try{return+(localStorage.getItem("nwpush3d-best")||0)}catch(e){return 0}}
function saveBest(v){try{localStorage.setItem("nwpush3d-best",v)}catch(e){}}
function pick(){let t=0;BAG.forEach(b=>t+=b[1]);let v=sim.rnd()*t;for(const[k,w]of BAG){if((v-=w)<0)return k}return"frog"}
function spawnMesh(c){markSeen(c.k);const m=new THREE.Object3D();m.matrixAutoUpdate=false;m.k=c.k;meshes.set(c.id,m);c.m=m;c.sc=1;return m}
function killMesh(c){const m=meshes.get(c.id);if(m){meshes.delete(c.id);if(c.m===m)c.m=null}}
/* 1.4：同一种币画成一批（InstancedMesh）。以前每枚币单独画一次，150 枚就是 150 次绘制再乘上阴影，手机 GPU 扛不住 */
const INST={};function buildInst(){for(const k in KINDS){const im=new THREE.InstancedMesh(GEO[k],MAT[k],360);im.count=0;im.castShadow=!LOWQ;im.receiveShadow=true;im.frustumCulled=false;scene.add(im);INST[k]=im}}
function flushInst(){for(const k in INST)INST[k].count=0;for(const m of meshes.values()){const im=INST[m.k];if(!im||im.count>=360)continue;m.updateMatrix();im.setMatrixAt(im.count++,m.matrix)}for(const k in INST)INST[k].instanceMatrix.needsUpdate=true}
function newGame(fresh){if(sim){for(const c of sim.coins.values()){try{killMesh(c)}catch(e){}c.state="gone"}try{sim.world.free()}catch(e){}try{sim.q.free()}catch(e){}}
 sim=new Sim((Date.now()&0xffffff)|1);const P=getP();if(fresh||!restoreTable(sim))sim.fill(145);for(const c of sim.coins.values())spawnMesh(c);setSlotState(P);
 G={hand:P.hand,score:P.score,best:best(),aimX:0,aiming:false,queue:[],cool:0,combo:0,peak:0,meter:0,lastScore:-9,shake:0,over:false,quiet:0,dropped:0,scored:0,maxCombo:0,rainQ:[],seen:{},rainRate:14,pdir:0,chg:0,shown:P.score,recent:[],lastShower:-9};trayList=[];
 while(G.queue.length<4)G.queue.push(pick());updHud();$("#ov").classList.remove("on")}
function launchV(pw){return{x:0,y:-2.4+pw*1.6,z:.5+pw*5.8}}
function landZ(pw){const v=launchV(pw),g=16;const t=(v.y+Math.sqrt(v.y*v.y+2*g*(DROP.y-.1)))/g;return DROP.z+v.z*t}
/* 1.7：B站 版免费推 20 枚，之后要关注主播才能继续推（只在 B站 里；查不到关注状态时放行） */
const FG={ok:0,busy:0,FREE:20};
function followGate(){if(FG.ok||typeof window.FOLLOW_GATE!=="function")return true;if((getP().stats.drops||0)<FG.FREE)return true;if(FG.busy)return false;FG.busy=1;G.aiming=false;try{AU.chargeStop()}catch(e){}
 window.FOLLOW_GATE({title:"关注主播，继续推币",desc:"已经免费推了 "+FG.FREE+" 枚啦～<br>关注 {who}，<br>就能一直推下去！",noTxt:"先不推了",
  ok:()=>{FG.ok=1;FG.busy=0;say("谢谢关注！继续推吧～","cheer");try{AU.laugh(1,1,.2)}catch(e){}},no:()=>{FG.busy=0}});return false}
function drop(pw=0){if(G.over||G.hand<=0||G.cool>0||(TM&&(TM.pre>0||TM.done)))return;if(!followGate())return;G.hand--;G.dropped++;G.cool=.18;poolAdd(1);stat("drops");const k=G.queue.shift();G.queue.push(pick());
 if(!Number.isFinite(G.aimX))G.aimX=0;if(!Number.isFinite(pw))pw=0;const x=Math.max(-DROP.lim,Math.min(DROP.lim,G.aimX))+(sim.rnd()-.5)*.06;const c=sim.add(k,x,DROP.y,DROP.z,{q:tilt(sim.rnd),v:launchV(pw),w:{x:(sim.rnd()-.5)*4,y:(sim.rnd()-.5)*6,z:(sim.rnd()-.5)*4+pw*3}});
 spawnMesh(c);c.sc=.6;c.dropped=1;introduce(k);AU.launch(pw);buzz(5+Math.round(pw*10));updHud();if(G.hand===5)say("奶蛙币快没啦……","worry")}
function introduce(k){if(!DESC[k]||k==="egg"&&G.seen.egg)return;if(G.seen[k])return;G.seen[k]=1;if(k!=="frog")say(DESC[k],k==="dog"?"worry":"hop")}
function rainCoins(n){rain(Array(n).fill("frog"),14)}
function rain(list,rate){G.rainQ.push(...list);G.rainRate=rate}
/* ---------- 主循环 ---------- */
let acc=0,last=performance.now(),trayList=[];const tmp=new THREE.Vector3();
let CINE=null;const Q={ema:1/60,bad:0,lv:0};
function loop(now){requestAnimationFrame(loop);if(CINE)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(!sim)return;
 try{frame(dt,now)}catch(e){crashed(e)}}
/* 1.5.2：卡死兜底 —— 以前只要物理引擎出一次错（比如混进一个 NaN），之后每一帧都在画面刷新前报错，画面就永远停住。
   现在：出错照样把这一帧画出来；连着出错就自动重建机台（手里的币、分数、奖池都保留）；还不行就存档后重新载入。
   错误记在 localStorage「nwpush3d-crash」，设置里能看到，方便截图给我们 */
const CR={n:0,t0:0,fix:0,fixT:0};
function crashed(e){const now=performance.now();try{const L=JSON.parse(localStorage.getItem("nwpush3d-crash")||"[]");L.push({t:new Date().toLocaleString(),m:String(e&&e.message||e).slice(0,160),s:String(e&&e.stack||"").split("\n").slice(1,3).join(" ").slice(0,200),tm:!!TM,n:sim?sim.coins.size:0});localStorage.setItem("nwpush3d-crash",JSON.stringify(L.slice(-8)))}catch(_){}
 try{composer.render()}catch(_){}
 if(now-CR.t0>2000){CR.t0=now;CR.n=0}if(++CR.n<3)return;CR.n=0;
 if(now-CR.fixT<8000){CR.fix++}else CR.fix=1;CR.fixT=now;
 if(CR.fix<=1){try{rebuild()}catch(e2){reloadSafe()}}else reloadSafe()}
function rebuild(){const keep={hand:G.hand,score:G.score,best:G.best,shown:G.shown,rainQ:G.rainQ.slice(0,40)};const P=getP();const ss=slotState();P.pool=ss.pool;P.table=null;
 sim=null;newGame(true);Object.assign(G,keep);updHud();toast("机台刚才卡了一下，已经自动修好 ✓");}
function reloadSafe(){try{const P=getP();if(TM){TM.lh+=TMC.fee;P.tmRefund=1}P.table=null;localStorage.setItem("nwpush3d-reload","1")}catch(_){}try{saveLocal(true)}catch(_){try{localStorage.setItem("nwpush3d-reload","1")}catch(__){}}location.reload()}
function frame(dt,now){
 /* 1.2.1：手机算不过来时自动降画质（先降分辨率，再关泛光和阴影），保证不卡死 */
 if(!CINE){Q.ema=Q.ema*.95+dt*.05;if(Q.ema>.045){Q.bad+=dt}else Q.bad=Math.max(0,Q.bad-dt*.5);if(Q.bad>2&&Q.lv<2){Q.lv++;Q.bad=0;
  if(Q.lv===1){renderer.setPixelRatio(1);composer.setPixelRatio(1);fit();bloom.enabled=false}else{renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true}}}
 /* 1.5.1：第二档降画质不再关阴影（关阴影会让所有材质重新编译着色器，手机上会卡住好几秒），改成影子每 4 帧更新一次 */
 if(!renderer.shadowMap.autoUpdate&&(Q.sf=(Q.sf||0)+1)%4===0)renderer.shadowMap.needsUpdate=true;
 G.cool-=dt;acc+=dt;let n=0;while(acc>=1/60&&n<(Q.lv?2:3)){acc-=1/60;n++;const pv=sim.pv;sim.step();if(pv*sim.pv<0)AU.clunk();handle()}if(n>=(Q.lv?2:3))acc=0;
 let onTable=0;for(const c of sim.coins.values())if(c.state==="on")onTable++;
 /* 1.5.2：台上的币太多（超过 230 枚）手机物理算不动 —— 悄悄收走最靠里的几枚，按价值折成手里的币 */
 if(onTable>230&&(Q.cull=(Q.cull||0)+dt)>.5){Q.cull=0;const L=[...sim.coins.values()].filter(c=>c.state==="on"&&!c.m?.userData?.keep).sort((a,b)=>a.b.translation().z-b.b.translation().z).slice(0,onTable-220);let g=0;for(const c of L){g+=KINDS[c.k].give>1?1:0;killMesh(c);sim.remove(c)}if(g){G.hand+=g;updHud()}}   /* 台上太满时，雨里的币直接进口袋 */
 {let k=0;while(G.rainQ.length&&Math.random()<dt*G.rainRate*(k===0?1:.5)&&k<3){k++;const kind=G.rainQ.shift();if(onTable>210){G.hand+=KINDS[kind].give||1;continue}const c=sim.add(kind,(sim.rnd()*2-1)*(TABLE.halfW-.6),5.5+sim.rnd()*1.5,-.8+sim.rnd()*3.6,{q:tilt(sim.rnd),w:{x:(sim.rnd()-.5)*8,y:0,z:(sim.rnd()-.5)*8}});spawnMesh(c);c.sc=.5;c.dropped=1}}
 for(const c of sim.coins.values()){const m=c.m;if(!m)continue;const p=c.b.translation(),q=c.b.rotation();m.position.set(p.x,p.y,p.z);m.quaternion.set(q.x,q.y,q.z,q.w);
  c.sc+=(1-c.sc)*Math.min(1,dt*12);let s=c.sc;if(c.wob){c.wob=Math.max(0,c.wob-dt*3);s*=1+Math.sin(now/25)*c.wob*.12}
  if(c.fade!==undefined){c.fade-=dt*3;s*=Math.max(0,c.fade);if(c.fade<=0){killMesh(c);sim.remove(c);continue}}m.scale.setScalar(s);m.k=c.k}
 flushInst();
 trayList=trayList.filter(c=>c.state==="tray");while(trayList.length>40){const c=trayList.shift();c.fade=1}
 anim.pusher.position.set(0,PUSH.h/2,sim.pz-PUSH.depth/2);AU.motor(Math.abs(sim.pv),sim.pv>0);
 /* 灯 */
 const t=now/1000;anim.bulbs.forEach((b,i)=>b.material.emissiveIntensity=((Math.floor(t*(G.combo>2?12:4))+i)%3===0)?2.2:.35);
 G.lipT=Math.max(0,(G.lipT||0)-dt);anim.lip.forEach((b,i)=>b.material.emissiveIntensity=G.lipT>0&&((i+Math.floor(t*24))%2===0)?3:.25);
 updateSlot(dt,t);updateCoins(dt);metaTick(dt);if(TM)tmFrame(dt);
 /* 连击槽 */
 if(G.combo>0){G.meter-=dt/1.3;if(G.meter<=0){endCombo()}}AU.heat+=((G.combo>0?Math.min(1,.3+G.combo*.07):0)-AU.heat)*dt*1.5;
 /* 瞄准 */
 if(!G.over&&G.hand>0){ghost.visible=true;setGhost(G.queue[0]);const x=Math.max(-DROP.lim,Math.min(DROP.lim,G.aimX));ghost.position.set(x,DROP.y,DROP.z);ghostCoin.material.forEach?0:0;
  ghostCoin.rotation.y+=dt*1.5;ghostCoin.scale.setScalar(G.cool>0?.7:1);ghostLine.material.opacity=G.aiming?.7:.3}else ghost.visible=false;
 stepParts(dt);
 /* 蓄力 */
 if(G.aiming&&!G.over&&G.hand>0){G.chg=Math.min(1,G.chg+dt/.75);AU.chargeSet(G.chg)}
 const pw=G.aiming?G.chg:0,ax=Math.max(-DROP.lim,Math.min(DROP.lim,G.aimX));const lz=landZ(pw);landRing.visible=ghost.visible;landRing.position.set(ax,(lz<sim.pz?PUSH.h:0)+.03,lz);
 landRing.material.opacity=G.aiming?.75:.35;landRing.scale.setScalar(1+Math.sin(t*6)*.05);chgRing.position.set(ax,DROP.y,DROP.z);chgRing.material.opacity=G.aiming?.25+pw*.6:0;chgRing.scale.setScalar(.8+pw*.9);
 chgRing.material.color.setHSL(.13-pw*.2,1,.6);if(ghostCoin)ghostCoin.position.z=-pw*.25;
 /* 悬在台边快掉的币：底下亮一圈橙光 */
 const hang=[];for(const c of sim.coins.values()){if(c.state!=="on")continue;const p=c.b.translation();if(p.z>TABLE.front-.22&&p.y>-.3&&p.y<.7){hang.push(c);if(!c.hangT){c.hangT=sim.t;AU.creak()}}else c.hangT=0}
 hang.sort((a,b)=>b.b.translation().z-a.b.translation().z);hangPool.forEach((r,i)=>{const c=hang[i];if(!c){r.visible=false;return}const p=c.b.translation();r.visible=true;r.position.set(p.x,Math.max(.02,p.y-.05),p.z);r.scale.setScalar(KINDS[c.k].r/.48);r.material.opacity=.35+.3*Math.sin(t*14+i)});
 anim.chev.material.emissiveIntensity=.2+(hang.length?.35+.25*Math.sin(t*10):0);
 /* 两边的奶蛙看板 */
 anim.fans.forEach(f=>{f.hop=Math.max(0,f.hop-dt*1.6);const j=Math.abs(Math.sin(f.hop*Math.PI*3))*f.hop*.9;f.m.position.set(f.base.x,f.base.y+j+Math.sin(t*2+f.ph)*.04,f.base.z);f.m.rotation.z=Math.sin(t*1.5+f.ph)*.04+(f.hop?Math.sin(t*20)*.06*f.hop:0)});
 /* 分数滚动 */
 if(G.shown<G.score){G.shown=Math.min(G.score,G.shown+Math.max(1,Math.ceil((G.score-G.shown)*dt*8)));$("#score").textContent=G.shown}
 /* 镜头：轻微呼吸 + 震动 */
 G.shake=Math.max(0,G.shake-dt*3);if(CINE){cineApply(t);composer.render();return}camera.position.copy(camBase);camera.position.x+=Math.sin(t*.4)*.08+(Math.random()-.5)*G.shake*.25;camera.position.y+=(Math.random()-.5)*G.shake*.25;camera.lookAt(camLook);
 /* 结束判定 */
 if(!G.over&&G.hand<=0&&!G.rainQ.length&&!slotBusy()){G.quiet+=dt;if(sim.t-G.lastScore<.3)G.quiet=0;if(G.quiet>3.5&&!G.toldEmpty){G.toldEmpty=1;say(TM?"挑战币用完啦，等等看还能推下几枚":"奶蛙币用完啦，每 10 分钟补 1 枚～","worry")}}else{G.quiet=0;if(G.hand>0)G.toldEmpty=0}
 composer.render()}
function handle(){for(const e of sim.ev){
 /* 1.6：同一批事件里，前面的事件可能已经把这枚币删掉了（比如鸡蛋孵化、掉进中奖口）。
    以前没检查就去读它的位置 —— 物理引擎读到删掉的币会当场崩溃，之后每一帧都报错 = 卡死。现在删掉的币一律跳过 */
 if(e.c&&e.c.state==="gone")continue;
 if(e.k==="force"){let{a,b,f}=e;if(a&&a.state==="gone")a=null;if(b&&b.state==="gone")b=null;if(a&&b){
   if(f>12){const c=a.lastClink<b.lastClink?a:b;if(sim.t-c.lastClink>.09){c.lastClink=sim.t;const p=c.b.translation();AU.clink(f,KINDS[c.k].r/.48,Math.max(-1,Math.min(1,p.x/4)))}}
   react(a,b,f);if(a.state!=="gone"&&b.state!=="gone")react(b,a,f)}
  for(const c of[a,b])if(c&&c.dropped&&!c.landed&&f>8&&c.state==="on"){c.landed=1;onLand(c)}
  if(!(a&&b)){const c=a||b;if(c&&c.state!=="gone"&&f>26&&sim.t-c.lastClink>.15){c.lastClink=sim.t;AU.thud(f,c.k==="gold")}}}
 else if(e.k==="score"){onFall(e.c);onScore(e.c)}
 else if(e.k==="pocket")onPocket(e.c);
 else if(e.k==="void"){killMesh(e.c);sim.remove(e.c)}}
 sim.ev.length=0}
function onScore(c){const K=KINDS[c.k];trayList.push(c);G.recent.push(sim.t);G.recent=G.recent.filter(x=>x>sim.t-.45);if(G.recent.length>=3&&sim.t-G.lastShower>.22){G.lastShower=sim.t;AU.shower(G.recent.length);G.shake=Math.max(G.shake,.25+.12*G.recent.length);buddy("hop")}
 if(G.combo===9)say("呱呱！停不下来！","hop",1);if(G.combo===4||G.combo===11){if(sim.t-(G.andiT||-99)>6){G.andiT=sim.t;AU.andi();say(Math.random()<.5?"安迪！":"嘎嘎滴辣虾！","cheer",1)}}G.combo++;G.peak=Math.max(G.peak,G.combo);G.meter=1;G.maxCombo=Math.max(G.maxCombo,G.combo);G.lastScore=sim.t;G.lipT=.6;
 const mult=1+Math.floor((G.combo-1)/3)*.5;const pts=Math.round(K.pts*mult);if(TM)TM.score+=pts;else G.score+=pts;G.hand+=K.give>1?Math.ceil(K.give*.6):(sim.rnd()<.6?K.give:0);   /* 1.4：推下去的币只有六成回到手里 */G.scored++;stat("fell");statMax("maxCombo",G.combo);if(c.k==="gold")stat("goldFell");if(trayList.length>=40)statMax("trayFull",1);if(getP().stats.fell%25===0)lbSubmit(1);
 const p=c.b.translation();const at=new THREE.Vector3(p.x,TABLE.trayY+.6,TABLE.front+.8);AU.score(G.combo-1,c.k==="gold");
 burst(at,c.k==="gold"?"#ffd84a":"#fff4c2",c.k==="gold"?40:8,c.k==="gold"?5:2.6);
 pop(at,`+${pts}`,c.k==="gold"?"pop-g":"pop");
 if(c.k==="gold"){AU.gold();AU.laugh(.85,1,.35);G.shake=1.4;flash();buzz([20,40,30]);banner("金奶蛙！","奶蛙币 +5");fansHop(1);setTimeout(()=>say("呱！发财啦！","cheer"),350)}
 updHud()}
function endCombo(){const pk=G.peak;G.combo=0;G.meter=0;G.peak=0;updHud();
 if(pk>=6){const n=Math.min(8,Math.floor(pk/3));rainCoins(n);AU.bonus();AU.laugh(.75,1.08,.2);banner(`${pk} 连推！`,`奶蛙币雨 ×${n}`);fansHop(.8);say("呱呱！下币雨啦！","cheer")}}
function gameOver(){G.over=true;const nb=G.score>G.best;if(nb){G.best=G.score;saveBest(G.score)}
 $("#ov").innerHTML=`<div class="box"><h2>${nb?"新纪录！":"这局结束"}</h2><p class="big">${G.score}<span> 分</span></p>
 <p>丢下 <b class="y">${G.dropped}</b> 枚　推下去 <b class="y">${G.scored}</b> 枚<br>最长连推 <b class="c">${G.maxCombo}</b> 连</p><p class="sm">最高分 ${G.best}</p><button class="btn" id="again">再来一局</button></div>`;
 $("#ov").classList.add("on");$("#again").onclick=()=>{AU.unlock();newGame()}}
/* ---------- 界面 ---------- */
function updHud(){$("#score").textContent=G.shown;$("#best").textContent="累计推下 "+(getP().stats.fell||0)+" 枚";$("#hand").textContent="×"+G.hand;$("#handbox").classList.toggle("low",G.hand<=5);
 $("#next").innerHTML=G.queue.slice(1,4).map(k=>`<img src="${MAT[k+"_icon"]}" alt="">`).join("");
 const cb=$("#combo");if(G.combo>=2){cb.classList.add("on");cb.querySelector("b").textContent=G.combo;const m=1+Math.floor((G.combo-1)/3)*.5;cb.querySelector("i").textContent=m>1?`分数 ×${m}`:""}else cb.classList.remove("on")}
/* ---------- 存档、补币、成就、排行榜（每秒检查一次） ---------- */
let tick1=0,tick5=0;
function metaTick(){const now=Date.now();if(now-tick1<1000)return;tick1=now;
 const add=TM?0:regenTick();if(add>0){pop(new THREE.Vector3(3,4.5,0),`补币 +${add}`,"pop-s");updHud()}
 let dogs=0;for(const c of sim.coins.values())if(c.k==="dog"&&c.state==="on")dogs++;if(dogs>=10)statMax("dogParty",1);
 for(const a of checkAch()){achToast(a);updHud()}
 const r=$("#regen");if(G.hand<REGEN.cap){const l=regenLeft();r.textContent=`+1 ${Math.floor(l/60)}:${String(l%60).padStart(2,"0")}`;r.hidden=false}else r.hidden=true;
 if(now-tick5>=5000){tick5=now;saveLocal()}if(TM)r.hidden=true}
function persist(){try{saveLocal(true);cloudUp()}catch(e){}}
document.addEventListener("visibilitychange",()=>{if(document.hidden)persist()});addEventListener("pagehide",persist);
function welcome(){const P=getP();const add=regenTick();const st=dailyLogin();let msg=[];
 if(st){const bonus=Math.min(20,10+(st-1)*2);G.hand+=bonus;msg.push(`每日签到第 ${st} 天：奶蛙币 +${bonus}`)}
 if(add>0)msg.push(`你不在的时候，奶蛙帮你攒了 ${add} 枚币`);updHud();if(msg.length&&P.intro)setTimeout(()=>{toast(msg.join("<br>"));say(add?"呱！欢迎回来～":"呱！今天也来推币啦","hop")},600)}
function toast(h){const d=document.createElement("div");d.className="toast";d.innerHTML=h;$("#fx").appendChild(d);setTimeout(()=>d.remove(),3600)}
let achQ=[],achBusy=false;
function achToast(a){achQ.push(a);if(!achBusy)nextAch()}
function nextAch(){const a=achQ.shift();if(!a){achBusy=false;return}achBusy=true;const d=$("#achT");d.innerHTML=`<i>🏆</i><div><small>成就达成</small><b>${a[1]}</b><span>${a[2]}</span></div><em>+${a[5]}</em>`;d.classList.remove("on");void d.offsetWidth;d.classList.add("on");AU.achieve();setTimeout(nextAch,2600)}
function panel(h){$("#ov").innerHTML=`<div class="box wide">${h}<button class="btn" id="pOk">关上</button></div>`;$("#ov").classList.add("on");$("#pOk").onclick=()=>$("#ov").classList.remove("on")}
function achPanel(){const P=getP();const done=ACH.filter(a=>P.ach[a[0]]).length;
 panel(`<h2>成就 ${done}/${ACH.length}</h2><div class="achL">${ACH.map(a=>{const[id,n,d,k,goal,rw,hid]=a,ok=!!P.ach[id],v=Math.min(goal,P.stats[k]||0);
  if(hid&&!ok)return`<div class="ach lock"><i>❓</i><div><b>隐藏成就</b><span>达成条件保密</span></div><em>+${rw}</em></div>`;
  return`<div class="ach${ok?" ok":""}"><i>${ok?"🏆":"🔒"}</i><div><b>${n}</b><span>${d}</span>${ok?"":`<u><s style="width:${v/goal*100}%"></s></u><small>${v} / ${goal}</small>`}</div><em>+${rw}</em></div>`}).join("")}</div>
  <p class="sm">图鉴：见过 ${Object.keys(P.seen).length} / ${Object.keys(KINDS).length} 种币</p>`)}
async function rankPanel(b=1,per="all"){const B=BOARDS[b];const tabs=Object.entries(BOARDS).map(([k,v])=>`<button class="tab${+k===+b?" on":""}" data-b="${k}">${v.n}</button>`).join("");
 const pers=B.per.length>1?`<div class="tabs sm">${B.per.map(p=>`<button class="tab${p===per?" on":""}" data-p="${p}">${p==="all"?"总榜":"本周"}</button>`).join("")}</div>`:"";
 const my=getP().stats[B.k]||0;const head=`<h2>排行榜</h2><div class="tabs">${tabs}</div>${pers}<p class="me">我的成绩：<b>${my.toLocaleString()}</b> ${B.u}</p>`;
 panel(head+`<div class="rk"><p>正在读取……</p></div>`);bindTabs(b,per);
 const o=await lbGet(b,per);const el=document.querySelector("#ov .rk");if(!el)return;
 el.innerHTML=o.off?"<p>在 B站 里打开游戏，就能看到全服排行榜。</p>":o.err?"<p>读取失败，稍后再试。</p>":!o.list.length?"<p>还没有人上榜，第一名就是你！</p>":
  o.list.map((r,i)=>`<div class="rkRow${i<3?" top":""}"><b>${r.rank||i+1}</b><span>${String(r.nickname||"奶蛙").replace(/[<>&"]/g,"").slice(0,12)}</span><em>${(+r.score||0).toLocaleString()}</em></div>`).join("")}
function bindTabs(b,per){document.querySelectorAll("#ov [data-b]").forEach(x=>x.onclick=()=>rankPanel(+x.dataset.b,"all"));document.querySelectorAll("#ov [data-p]").forEach(x=>x.onclick=()=>rankPanel(b,x.dataset.p))}
$("#achBtn").onclick=()=>{AU.unlock();achPanel()};$("#tmBtn").onclick=()=>{AU.unlock();if(!TM)tmPanel()};$("#rankBtn").onclick=()=>{AU.unlock();rankPanel(1)};
function project(v){const p=v.clone().project(camera);return[(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}
function pop(v,txt,cls){const[x,y]=project(v);const d=document.createElement("div");d.className="pop "+cls;d.textContent=txt;d.style.left=x+"px";d.style.top=y+"px";$("#fx").appendChild(d);setTimeout(()=>d.remove(),1100)}
function fansHop(v){anim.fans.forEach(f=>f.hop=Math.max(f.hop,v))}
let sayT=0;function say(txt,mood,silent){const b=$("#bubble");b.textContent=txt;b.classList.remove("on");void b.offsetWidth;b.classList.add("on");clearTimeout(sayT);sayT=setTimeout(()=>b.classList.remove("on"),1800);buddy(mood);if(!silent)AU.croak(mood==="worry"?.8:1.1)}
function buddy(mood){const d=$("#buddy");d.className="";void d.offsetWidth;d.className=mood||"hop"}
function banner(a,b){const d=$("#banner");d.innerHTML=`<b>${a}</b><span>${b}</span>`;d.classList.remove("on");void d.offsetWidth;d.classList.add("on")}
function flash(){const f=$("#flash");f.classList.remove("on");void f.offsetWidth;f.classList.add("on")}
function buzz(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
/* ---------- 输入 ---------- */
function aimFrom(e){const a=project(new THREE.Vector3(-DROP.lim,DROP.y,DROP.z)),b=project(new THREE.Vector3(DROP.lim,DROP.y,DROP.z));const u=(e.clientX-a[0])/(b[0]-a[0]);const nx=-DROP.lim+u*2*DROP.lim;if(!Number.isFinite(nx))return;   /* 1.5.2：画布宽 0 时这里会算出 NaN，带进物理引擎会让它崩掉（画面卡死） */
 if(G.aiming&&Math.abs(nx-G.aimX)>.45)AU.tick();G.aimX=Math.max(-DROP.lim,Math.min(DROP.lim,nx))}
const cv=$("#cv");
cv.addEventListener("pointerdown",e=>{if(!G||G.over||G.hand<=0)return;AU.unlock();G.aiming=true;G.chg=0;AU.chargeStart();try{cv.setPointerCapture(e.pointerId)}catch(_){}aimFrom(e)});
cv.addEventListener("pointermove",e=>{if(G&&(G.aiming||e.pointerType==="mouse"))aimFrom(e)});
cv.addEventListener("pointerup",e=>{if(G&&G.aiming){G.aiming=false;AU.chargeStop();aimFrom(e);drop(G.chg);G.chg=0}});
cv.addEventListener("pointercancel",()=>{if(G){G.aiming=false;AU.chargeStop()}});
$("#mute").onclick=()=>{AU.on=!AU.on;$("#mute").textContent=AU.on?"🔊":"🔇";if(AU.on)AU.unlock()};
addEventListener("resize",fit);
/* ---------- 启动 ---------- */
(async()=>{fit();try{await Promise.race([Promise.all([document.fonts.load("200px 'Zhi Mang Xing'"),document.fonts.load("900 100px 'ZCOOL KuaiLe'","奶蛙推币机呱乐园大奖池存着就差一个中奖口可惜返枚七彩三连0123456789！★·NAIWA"),document.fonts.load("900 20px 'Noto Sans SC'","0123456789")]),new Promise(r=>setTimeout(r,3000))])}catch(e){}
 await Promise.all(["nw","eg","cka","xg","hr","n1","ct","mg","ckq","egj","dg"].map(loadImg));await initPhysics();buildCoinAssets();buildInst();buildCabinet();buildAim();anim.bulbs.forEach(b=>b.userData.col="#"+b.material.emissive.getHexString());
 const SX={stat,statMax,lbSubmit,P:getP};initSave({get G(){return G},get sim(){return sim},slotState,get TM(){return TM}});loadSave();
 initSlot({scene,std,canvasTex,IMG,rrect,SF,AU,anim,get G(){return G},get sim(){return sim},killMesh,burst,pop,banner,say,fansHop,flash,updHud,rain,...SX});initCoins({scene,AU,get G(){return G},get sim(){return sim},killMesh,spawnMesh,burst,pop,banner,say,fansHop,flash,...SX});newGame();welcome();
 cloudInit(()=>{newGame();toast("已读取 B站 云存档")});prewarm();$("#loading").remove();requestAnimationFrame(loop);
 try{if(localStorage.getItem("nwpush3d-reload")){localStorage.removeItem("nwpush3d-reload");const L=JSON.parse(localStorage.getItem("nwpush3d-crash")||"[]"),e=L[L.length-1];const P=getP();setTimeout(()=>{toast("刚才机台卡住了，已经自动重新载入，你的奶蛙币都在"+(P.tmRefund?"；限时挑战的入场费已退回":"")+(e?`<br><small style="opacity:.6">（${e.m}）</small>`:""));P.tmRefund=0;saveLocal(true)},1200)}}catch(_){}
 $("#ov").innerHTML=`<div class="box"><h1>奶蛙推币机</h1><p class="sub">版本 ${VER}</p>
 <p>这是你自己的推币机：<b class="y">台面会一直保留</b>，下次打开接着推；新手送 100 枚奶蛙币，用完了每 10 分钟补 1 枚。</p><p>左右拖动瞄准，松手把奶蛙币丢进机器；<b class="y">按住越久，丢得越远</b>。<br>推板把币往前挤，<b class="y">掉下前沿就得分</b>，币也回到你手里。<br>连着掉越多分数越高，<b class="y">一口气连推 6 枚以上</b>会下一场奶蛙币雨。</p>
 <p><b class="y">台面中间的「中奖口」</b>：币掉进去，老虎机转一次；三个金奶蛙就是<b class="y">大奖</b>！<br><b class="c">奶鸡蛋币</b>被撞 3 下会孵出 2 枚小鸡币；<b class="c">两枚小鸡币</b>撞在一起会下一个新蛋。<br><b class="y">金奶蛙币</b>价值 200 分。</p>
 <button class="btn" id="go">开始推！</button></div>`;if(!getP().intro){$("#ov").classList.add("on")}$("#go").onclick=()=>{AU.unlock();getP().intro=1;$("#ov").classList.remove("on")}})();
window.__tm=()=>TM;window.__ri=()=>renderer.info.render;window.__sim=()=>sim;window.__dbg=()=>{const k={};for(const c of sim.coins.values())k[c.k+(c.state==="on"?"":"_"+c.state)]=(k[c.k+(c.state==="on"?"":"_"+c.state)]||0)+1;return{G,n:sim.coins.size,k}};

/* ---------- 宣传片模式：由录制脚本逐帧驱动（只有地址里带 ?cine 才会用到） ---------- */
const LBASE={hemi:.55,sun:1.7,rim:14,front:4.5};
function cineApply(t){const C=CINE;const L=C.light;hemi.intensity=LBASE.hemi*(.15+.85*L);sun.intensity=LBASE.sun*L;rim.intensity=LBASE.rim*(.3+.7*L);front.intensity=LBASE.front*L;
 anim.bulbs.forEach((b,i)=>b.material.emissiveIntensity*=C.bulbs);anim.lip.forEach(b=>b.material.emissiveIntensity*=C.bulbs);
 const c=C.cam;camera.position.set(c.pos[0]+(Math.random()-.5)*G.shake*.25,c.pos[1]+(Math.random()-.5)*G.shake*.25,c.pos[2]);camera.lookAt(c.look[0],c.look[1],c.look[2]);if(camera.fov!==c.fov){camera.fov=c.fov;camera.updateProjectionMatrix()}
 renderer.toneMappingExposure=1.05*C.expo;ghost.visible=false;landRing.visible=false;chgRing.material.opacity=0;hangPool.forEach(r=>r.visible=C.hang!==false&&r.visible)}
window.__cine={
 start(){CINE={cam:{pos:[0,11.4,9.4],look:[0,-.4,-.5],fov:40},light:1,bulbs:1,expo:1,t:0};["#hud","#mute","#achBtn","#rankBtn","#buddyW","#hint","#combo","#ov","#achT","#fx","#banner","#flash"].forEach(q=>{const e=document.querySelector(q);if(e)e.style.display="none"});
  G.hand=999;CINE.log=[];CINE.vt=0;const skip=new Set(["motor","chargeSet","chargeStart","chargeStop","unlock","init","tick","motorInit","bgmStart","now","ok","voice","tone","noise","note"]);
  for(const n in AU){if(typeof AU[n]!=="function"||skip.has(n))continue;AU[n]=function(...a){CINE.log.push([n,+CINE.vt.toFixed(3),a])}}return true},
 log(){return CINE.log},AU(){return AU},
 add(k,x,y,z,v,w){const c=sim.add(k,x,y,z,{q:tilt(sim.rnd),v,w});spawnMesh(c);c.sc=.6;c.dropped=1;return c.id},
 push(zmin,vz){for(const c of sim.coins.values()){if(c.state!=="on")continue;const p=c.b.translation();if(p.z>zmin){const v=c.b.linvel();c.b.setLinvel({x:v.x,y:v.y+.8,z:v.z+vz*(.6+.4*Math.random())},true)}}},
 frame(dt){CINE.t+=dt;frame(dt,CINE.t*1000)},
 cam(o){Object.assign(CINE.cam,o)},set(o){Object.assign(CINE,o)},
 drop(k,x,pw){G.queue[0]=k;G.aimX=x;G.cool=0;G.hand=999;drop(pw)},
 spin(k){forceNext(k,1)},rain(list,rate){rain(list,rate)},shake(v){G.shake=v},
 count(){let n=0;for(const c of sim.coins.values())if(c.state==="on")n++;return n}};

/* ===================== 限时挑战：1 分钟内拿到目标分 =====================
   - 入场费 10 奶蛙币；在一台新铺好的机台上玩，给 40 枚挑战币（推下来的币回到挑战币里）
   - 成功：拿奖励、进下一关（目标分和奖励都往上涨）；失败：入场费就没了
   - 你自己的机台和手里的奶蛙币不受影响，挑战完原样回来 */
let TM=null;const TMC={fee:10,sec:60,hand:40};
const tmTarget=lv=>1000+150*(lv-1),tmReward=lv=>25+5*(lv-1);   /* 1 分钟：模拟里手快的大约 1000~1500 分，第 1 关就要认真推 */
function tmPanel(){const P=getP(),lv=P.tm.lv,can=G.hand>=TMC.fee;
 panel(`<h2>限时挑战</h2><p class="tmLv">第 <b>${lv}</b> 关</p><div class="tmGoal"><b>${tmTarget(lv)}</b><span>分</span><small>1 分钟内拿到</small></div>
  <p>入场费 <b class="y">${TMC.fee}</b> 奶蛙币　·　成功奖励 <b class="y">${tmReward(lv)}</b> 奶蛙币</p>
  <p class="sm">在一台新机台上挑战，给你 ${TMC.hand} 枚挑战币。你自己的机台原样保留，挑战完就回来。<br>挑战失败，入场费就没了。</p>
  <p class="sm">最高 ${P.tm.best||0} 分 · 赢过 ${P.tm.wins||0} 次</p>
  <button class="btn" id="tmGo" ${can?"":"disabled"}>${can?"开始挑战":"奶蛙币不够 "+TMC.fee+" 枚"}</button>`);
 if(can)$("#tmGo").onclick=()=>{$("#ov").classList.remove("on");tmStart()}}
function tmStart(){const P=getP();saveLocal(true);G.hand-=TMC.fee;getP().hand=G.hand;
 TM={lv:P.tm.lv,target:tmTarget(P.tm.lv),reward:tmReward(P.tm.lv),t:TMC.sec,pre:3.2,score:0,lh:G.hand,done:false,lastSec:99};
 saveLocal(true);const keep={score:G.score,best:G.best};newGame(true);Object.assign(G,keep);G.hand=TMC.hand;G.shown=G.score;
 document.body.classList.add("tm");$("#tmBar").hidden=false;tmHud();AU.spin();updHud()}
function tmFrame(_dt){if(TM.done)return;const nowT=performance.now(),dt=Math.min(.25,(nowT-(TM.lastT||nowT))/1000);TM.lastT=nowT;   /* 倒计时按真实时间走，卡顿的手机也不会多出时间 */
 if(TM.pre>0){const a=Math.ceil(TM.pre);TM.pre-=dt;const b=Math.ceil(TM.pre);if(b!==a){if(b>0){banner(String(b),"准备");AU.reelStop(0)}else{banner("开始！",`1 分钟拿到 ${TM.target} 分`);AU.spin();AU.reelStop(2)}}tmHud();return}
 TM.t-=dt;const sec=Math.ceil(TM.t);if(sec!==TM.lastSec){TM.lastSec=sec;if(sec<=10&&sec>0)AU.reelTick(2)}
 if(TM.t<=0){TM.t=0;tmEnd()}tmHud()}
function tmHud(){const b=$("#tmBar");if(!TM){b.hidden=true;return}const s=Math.max(0,Math.ceil(TM.t)),k=Math.min(1,TM.score/TM.target);
 b.innerHTML=`<div class="tmT${s<=10&&!TM.pre?" hot":""}">${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}</div><div class="tmP"><s style="width:${k*100}%"></s><em>${TM.score} / ${TM.target}</em></div>`;
 b.classList.toggle("win",TM.score>=TM.target)}
function tmEnd(){TM.done=true;const P=getP(),win=TM.score>=TM.target;P.tm.best=Math.max(P.tm.best||0,TM.score);statMax("tmBest",TM.score);lbSubmit(3);
 if(win){P.tm.wins=(P.tm.wins||0)+1;stat("tmWins");P.tm.lv++;statMax("tmLv",P.tm.lv);TM.lh+=TM.reward;AU.win(2);AU.laugh(.95,1,.5);fansHop(1);flash()}else AU.miss();
 const T=TM;setTimeout(()=>{panel(win?`<h2>挑战成功！</h2><p class="big">${T.score}<span> 分</span></p><p>目标 ${T.target} 分　·　奖励 <b class="y">+${T.reward}</b> 奶蛙币</p><p class="sm">下一关：${tmTarget(P.tm.lv)} 分，奖励 ${tmReward(P.tm.lv)} 枚</p>`
  :`<h2>差一点！</h2><p class="big">${T.score}<span> 分</span></p><p>目标 ${T.target} 分　·　入场费 ${TMC.fee} 奶蛙币没了</p><p class="sm">再来一次？瞄准中奖口、攒连推，分数涨得快</p>`);
  say(win?"呱！挑战成功！":"呱……下次一定行",win?"cheer":"worry");
  $("#pOk").textContent="回到我的机台";$("#pOk").onclick=()=>{$("#ov").classList.remove("on");tmExit()}},900)}
function tmExit(){const lh=TM.lh;TM=null;document.body.classList.remove("tm");$("#tmBar").hidden=true;newGame();G.hand=lh;getP().hand=lh;saveLocal(true);updHud()}

/* ===================== 看广告补奶蛙币（只在 233 / TapTap 包里有：那里才有 window.IAA233） =====================
   - 手里少于 30 枚时，币数下面出现「📺 +20」；每天最多 10 次
   - 休闲模式里币用光时，自动问一次要不要看广告补币
   - 限时挑战里不出现 */
const AD={give:20,max:10,below:30};
function adLeft(){const P=getP(),d=new Date().toDateString();if(!P.ads||P.ads.day!==d)P.ads={day:d,n:0};return AD.max-P.ads.n}
let adSup=false;function adCheck(){if(!window.IAA233||adSup)return;IAA233.support().then(v=>{adSup=v;adShow()})}
function adShow(){const b=$("#adBtn");if(!b)return;b.hidden=!(adSup&&!TM&&G&&G.hand<AD.below&&adLeft()>0)}
function adOpen(auto){if(!window.IAA233||TM||adLeft()<=0)return;AU.unlock();
 IAA233.reward({head:auto?"奶蛙币用完啦":"再来点奶蛙币？",desc:`看一段激励视频，马上拿 <b>${AD.give}</b> 枚奶蛙币。<br>今天还能看 ${adLeft()} 次。`,btn:`▶ 看视频拿 ${AD.give} 枚`,cancel:auto?"等它慢慢补":"不用了",
  ok:()=>{const P=getP();adLeft();P.ads.n++;G.hand+=AD.give;stat("adCoins",AD.give);updHud();adShow();saveLocal(true);AU.win(1);AU.laugh(.6,1.1,.2);pop(new THREE.Vector3(3,4.5,0),`奶蛙币 +${AD.give}`,"pop-g");say("呱！谢谢老板！","cheer",1)}})}
{const b=document.createElement("button");b.id="adBtn";b.hidden=true;b.innerHTML="📺 +"+AD.give;b.onclick=()=>adOpen(false);document.body.appendChild(b)}
/* 1.5：不再强制关注。B站里第一次把奶蛙币推光时：关注 UP 主送 30 枚（已关注的直接送），每个存档只送一次 */
let fAsked=0;setInterval(()=>{const P=getP();if(window.FOLLOW_REV&&G&&!TM&&!G.over&&G.hand<=0&&G.toldEmpty&&P&&!P.fRew&&!fAsked){fAsked=1;
 FOLLOW_REV.offer({what:"领 30 枚奶蛙币",noTxt:"不用了",ok:()=>{P.fRew=1;G.hand+=30;saveLocal();try{AU.laugh(1,1,1.1)}catch(e){}say("谢谢关注！送你 30 枚奶蛙币～","cheer");updHud()},no:()=>{}})}},1500);
setInterval(()=>{adCheck();adShow();if(adSup&&G&&!TM&&G.hand<=0&&!G.adAsked&&G.toldEmpty){G.adAsked=1;adOpen(true)}if(G&&G.hand>0)G.adAsked=0},1000);

/* 1.4：万一手机把 3D 画面收回（WebGL 上下文丢失），先存档，再提示一键重新打开，而不是一直卡着 */
$("#cv").addEventListener("webglcontextlost",e=>{e.preventDefault();try{saveLocal(true)}catch(_){}
 $("#ov").innerHTML=`<div class="box"><h2>画面休息了一下</h2><p>手机有点忙不过来，你的机台和奶蛙币都已经存好了。</p><button class="btn" id="rl">点一下继续推</button></div>`;$("#ov").classList.add("on");$("#rl").onclick=()=>location.reload()},false);

/* 1.5.1：开局前把所有平时藏着的东西（大奖时升起的金奶蛙、光芒、各种提示圈）先编译一遍着色器、先把贴图传进显卡。
   以前这些第一次出现时才编译，手机上会卡住一两秒——「一进金奶蛙就卡」就是这个 */
function prewarm(){try{const hid=[];scene.traverse(o=>{if(!o.visible){hid.push(o);o.visible=true}});
 scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms)for(const k of["map","emissiveMap","alphaMap"])if(m[k]&&m[k].isTexture)try{renderer.initTexture(m[k])}catch(e){}});
 for(const k in INST)INST[k].count=1;renderer.compile(scene,camera);composer.render();for(const k in INST)INST[k].count=0;
 for(const o of hid)o.visible=false}catch(e){console.warn("prewarm",e)}}
