/* ===================== 奶蛙推币机 · 中奖洞 + 老虎机 + 大奖 =====================
   - 币掉进台面中间的中奖洞：「叮咚」一声，老虎机转一次（最多存 4 次，多出来的直接返 1 枚币）
   - 老虎机三个转轮依次停下；前两个一样就进入「就差一个！」：第三个转得更久，心跳声 + 升调
   - 三个一样就中奖：奶蛙三连下币雨、小鸡/鸡蛋三连往台上撒小鸡/鸡蛋、777 大币雨
   - 三个金奶蛙 = 大奖：金奶蛙从后面升起，奖池里的币全部倾泻下来，全场灯光乱闪
   - 奖池：每投一枚币 +1，中大奖后回到 60 */
import * as THREE from "three";
import {HOLE,TABLE,PUSH} from "./sim.js";
export const SYM=[{k:"nw",n:"奶蛙",bg:"#2fa3a0"},{k:"cka",n:"小鸡",bg:"#7ec8ff"},{k:"eg",n:"鸡蛋",bg:"#ff9ec4"},{k:"xg",n:"金奶蛙",bg:"#c0392b"},{k:"7",n:"七",bg:"#2a1d4a"}];
const STRIP=[0,1,4,2,0,3,1,2,0,4,1,2];
/* 结果概率：每次转之前先定好结果，转轮只是把它演出来 */
const ODDS=[["jack",1],["seven",3],["frog",9],["chick",7],["egg",6],["reach",22]];   /* 1.3：大奖 3% → 1%，777 4% → 3% */
let X,slot,tex,holeBulbs=[],statue,rays,label;
export function initSlot(ctx){X=ctx;const{scene,std,canvasTex,IMG}=ctx;
 slot={reels:[0,1,2].map(i=>({pos:i*4,v:0,state:"idle",target:0,from:0,t0:0,dur:.45,last:i*4})),queue:0,busy:false,result:null,reach:false,msg:"",msgT:0,flash:0,jpT:0,pool:loadPool(),dirty:true};
 /* ---------- 中奖洞的样子 ---------- */
 const hz=HOLE.z,r=HOLE.r;
 const holeTex=canvasTex(256,256,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,"#000");g.addColorStop(.6,"#0a0418");g.addColorStop(.88,"#3a1a6a");g.addColorStop(1,"#ff7ac0");x.fillStyle=g;x.beginPath();x.arc(w/2,w/2,w/2,0,7);x.fill()});
 const disc=new THREE.Mesh(new THREE.CircleGeometry(r+.02,48),new THREE.MeshBasicMaterial({map:holeTex}));disc.rotation.x=-Math.PI/2;disc.position.set(0,.004,hz);scene.add(disc);
 const gold=std({color:"#e8b84a",metalness:1,roughness:.2});
 const wall=new THREE.Mesh(new THREE.CylinderGeometry(r+.1,r+.1,HOLE.rim,48,1,true),gold);wall.position.set(0,HOLE.rim/2,hz);wall.material.side=THREE.DoubleSide;wall.castShadow=true;scene.add(wall);
 const lip=new THREE.Mesh(new THREE.TorusGeometry(r+.1,.055,10,56),gold);lip.rotation.x=Math.PI/2;lip.position.set(0,HOLE.rim,hz);scene.add(lip);
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;const m=new THREE.Mesh(new THREE.SphereGeometry(.055,10,8),std({color:"#fff",emissive:"#ffd84a",emissiveIntensity:.4}));m.position.set(Math.cos(a)*(r+.1),HOLE.rim+.06,hz+Math.sin(a)*(r+.1));scene.add(m);holeBulbs.push(m)}
 /* 洞口上方飘着的小牌子 */
 const lt=canvasTex(256,96,(x,w,h)=>{x.fillStyle="#ff4f9a";ctx.rrect(x,6,6,w-12,h-30,20);x.fill();x.strokeStyle="#fff";x.lineWidth=5;ctx.rrect(x,6,6,w-12,h-30,20);x.stroke();
  x.fillStyle="#ff4f9a";x.beginPath();x.moveTo(w/2-16,h-26);x.lineTo(w/2+16,h-26);x.lineTo(w/2,h-4);x.fill();x.font=`900 40px ${ctx.SF}`;x.textAlign="center";x.textBaseline="middle";x.fillStyle="#fff";x.fillText("中奖口",w/2,h/2-10)});
 label=new THREE.Sprite(new THREE.SpriteMaterial({map:lt,toneMapped:false,depthTest:false}));label.scale.set(1.15,.43,1);label.position.set(0,1.1,hz);label.renderOrder=5;scene.add(label);
 /* ---------- 老虎机面板 ---------- */
 tex=canvasTex(1024,360,()=>{});const wallZ=PUSH.min-.7;
 const pm=new THREE.Mesh(new THREE.PlaneGeometry(5,1.76),new THREE.MeshBasicMaterial({map:tex,toneMapped:false}));pm.position.set(0,2.28,wallZ+.2);scene.add(pm);
 const frame=new THREE.Mesh(new THREE.BoxGeometry(5.2,1.96,.12),gold);frame.position.set(0,2.28,wallZ+.13);scene.add(frame);
 /* ---------- 大奖时升起来的金奶蛙 + 背后旋转的光芒 ---------- */
 const im=IMG.xg;if(im){const t2=new THREE.Texture(im);t2.colorSpace=THREE.SRGBColorSpace;t2.needsUpdate=true;const hh=3,ww=hh*im.width/im.height;
  statue=new THREE.Mesh(new THREE.PlaneGeometry(ww,hh),new THREE.MeshBasicMaterial({map:t2,transparent:true,alphaTest:.3,toneMapped:false,color:"#fff2b0"}));statue.position.set(0,-2,wallZ+.9);statue.visible=false;scene.add(statue)}
 const rt=canvasTex(512,512,(x,w)=>{x.translate(w/2,w/2);for(let i=0;i<16;i++){x.rotate(Math.PI/8);const g=x.createLinearGradient(0,0,w/2,0);g.addColorStop(0,"rgba(255,230,120,.9)");g.addColorStop(1,"rgba(255,200,60,0)");x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.lineTo(w/2,-26);x.lineTo(w/2,26);x.fill()}});
 rays=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.MeshBasicMaterial({map:rt,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));rays.position.set(0,4.4,wallZ+.7);rays.visible=false;scene.add(rays);
 drawSlot()}
function loadPool(){try{return Math.max(60,+(localStorage.getItem("nwpush3d-pool")||60))}catch(e){return 60}}
function savePool(){try{localStorage.setItem("nwpush3d-pool",slot.pool)}catch(e){}}
export function poolAdd(n){slot.pool=Math.min(300,slot.pool+n);slot.dirty=true}
export function slotState(){return{pool:slot.pool,queue:slot.queue+(slot.busy?1:0)}}
export function setSlotState(o){slot.pool=Math.max(60,o.pool||60);slot.queue=Math.min(4,o.slotQ||0);slot.dirty=true}
/* 币掉进中奖洞 */
export function onPocket(c){const{G,sim,AU}=X;const p=c.b.translation();X.killMesh(c);sim.remove(c);AU.pocket();X.burst(new THREE.Vector3(0,.5,HOLE.z),"#ff9ec4",16,3);X.burst(new THREE.Vector3(0,.5,HOLE.z),"#ffd84a",10,3.5);
 slot.holeT=1;G.score+=30;const n=c.k==="rainbow"?3:1;X.stat("pocket");if(n>1)X.stat("rainbowIn");if(n>1){X.banner("七彩币进洞！","老虎机连转 3 次");X.flash()}if(slot.queue<4){slot.queue=Math.min(4,slot.queue+n);X.pop(new THREE.Vector3(0,.9,HOLE.z),n>1?"七彩！转三次":"进洞！转一次","pop-s")}else X.pop(new THREE.Vector3(0,.9,HOLE.z),"+1 奶蛙币","pop-s");slot.dirty=true;X.updHud()}
function roll(){const R=X.sim.rnd;let t=0;ODDS.forEach(o=>t+=o[1]);let v=R()*100;for(const[k,w]of ODDS){if((v-=w)<0)return k}return"none"}
let FORCE=null;export function forceNext(k,q){FORCE=k;if(q){slot.queue++;slot.dirty=true}}
function decide(){const R=X.sim.rnd,kind=FORCE||roll();FORCE=null;const same=s=>[s,s,s];
 if(kind==="jack")return{kind,r:same(3)};if(kind==="seven")return{kind,r:same(4)};if(kind==="frog")return{kind,r:same(0)};if(kind==="chick")return{kind,r:same(1)};if(kind==="egg")return{kind,r:same(2)};
 if(kind==="reach"){const a=[0,1,2,3,4][Math.floor(R()*5)];let c;do c=Math.floor(R()*5);while(c===a);return{kind,r:[a,a,c]}}
 let a,b,c;do{a=Math.floor(R()*5);b=Math.floor(R()*5);c=Math.floor(R()*5)}while(a===b);return{kind:"none",r:[a,b,c]}}
function startSpin(){slot.queue--;slot.busy=true;slot.reach=false;slot.result=decide();slot.msg="";const now=X.sim.t;X.AU.spin();
 slot.reels.forEach((r,i)=>{r.state="spin";r.v=0;r.stopAt=now+.8+i*.42});slot.dirty=true}
const easeOutBack=x=>{const c1=1.3,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
export function updateSlot(dt,t){const{AU,G,anim}=X;const now=X.sim.t;
 if(!slot.busy&&slot.queue>0&&slot.jpT<=0)startSpin();
 slot.reels.forEach((r,i)=>{
  if(r.state==="spin"){r.v=Math.min(24,r.v+dt*90);r.pos+=r.v*dt;
   if(now>=r.stopAt){const want=slot.result.r[i];let idx=Math.floor(r.pos)+4;while(STRIP[((idx%12)+12)%12]!==want)idx++;r.state="stop";r.from=r.pos;r.target=idx;r.t0=now;r.dur=slot.reach&&i===2?.9:.45}}
  else if(r.state==="stop"){const k=Math.min(1,(now-r.t0)/r.dur);r.pos=r.from+(r.target-r.from)*easeOutBack(k);
   if(k>=1){r.pos=r.target;r.state="idle";AU.reelStop(i);onReelStop(i)}}
  if(Math.floor(r.pos)!==Math.floor(r.last)){AU.reelTick(i);slot.dirty=true}r.last=r.pos;if(r.state!=="idle")slot.dirty=true});
 /* 洞口灯 */
 slot.holeT=Math.max(0,(slot.holeT||0)-dt);holeBulbs.forEach((b,i)=>b.material.emissiveIntensity=slot.jpT>0?((i+Math.floor(t*30))%2?3:.3):slot.holeT>0?((i+Math.floor(t*28))%3===0?3.2:.6):((i+Math.floor(t*5))%4===0?1.6:.35));
 label.position.y=1.1+Math.sin(t*3)*.08;label.material.opacity=slot.jpT>0?0:1;
 if(slot.msgT>0){slot.msgT-=dt;slot.dirty=true}
 slot.flash=Math.max(0,slot.flash-dt);if(slot.flash>0||slot.reach)slot.dirty=true;
 /* 大奖演出 */
 if(slot.jpT>0){slot.jpT-=dt;const k=slot.jpT;const up=Math.min(1,(6.5-k)/1),down=Math.min(1,k/1);const e=Math.min(up,down);
  if(statue){statue.visible=true;statue.position.y=-1+e*(4.6+1)+Math.sin(t*3)*.08*e;statue.rotation.z=Math.sin(t*6)*.05*e}
  rays.visible=true;rays.material.opacity=.75*e;rays.rotation.z+=dt*.8;rays.position.y=statue?statue.position.y:4.4;
  anim.bulbs.forEach((b,i)=>{b.material.emissiveIntensity=2.5;b.material.emissive.setHSL(((i*.07+t*1.5)%1),1,.55)});slot.dirty=true;
  if(Math.random()<dt*3)X.fansHop(1);
  if(k<=0){if(statue)statue.visible=false;rays.visible=false;anim.bulbs.forEach((b,i)=>b.material.emissive.set(b.userData.col||"#ffd84a"))}}
 if(slot.dirty){drawSlot(t);slot.dirty=false}}
function onReelStop(i){const{AU}=X;const res=slot.result;
 if(i===1&&res.r[0]===res.r[1]){slot.reach=true;slot.msg="就差一个！";slot.msgT=3;AU.reach();const r2=slot.reels[2];r2.stopAt=Math.max(r2.stopAt,X.sim.t+1.7)}
 if(i===2){slot.busy=false;slot.reach=false;payout(res)}}
function payout(res){const{AU,G}=X;
 if(res.kind!=="reach")X.P().stats.reachRun=0;
 if(res.kind==="none"){AU.miss();return}
 if(res.kind==="reach"){X.stat("reach");const st=X.P().stats;st.reachRun=(st.reachRun||0)+1;X.statMax("reachRow",st.reachRun);AU.miss();slot.msg="可惜！返 1 枚";slot.msgT=1.6;G.hand+=1;X.updHud();return}
 slot.flash=1.4;
 if(res.kind==="jack"){jackpot();return}
 if(res.kind==="seven")X.stat("s777");
 const T={frog:["奶蛙三连！","奶蛙币雨 ×12",()=>X.rain(Array(12).fill("frog"),18),1],seven:["777！","奶蛙币雨 ×25",()=>X.rain(Array(22).fill("frog").concat(["gold","rainbow","kungfu","horse"]),22),2],
  chick:["小鸡三连！","撒下小鸡和粉粉奶鸡",()=>X.rain(["chick","pinkck","chick","pinkck"],8),1],egg:["鸡蛋三连！","撒下鸡蛋和金蛋",()=>X.rain(["egg","egg","egg","goldegg"],8),1]}[res.kind];
 slot.msg=T[0];slot.msgT=2.2;AU.win(T[3]);AU.laugh(.7,1.12,.35);X.banner(T[0],T[1]);T[2]();X.fansHop(.7);X.say(res.kind==="seven"?"呱！777！":"呱呱！中啦！","cheer")}
function jackpot(){const{AU,G}=X;const n=slot.pool;X.stat("jack");X.statMax("jackMax",n);X.lbSubmit(2);slot.jpT=6.5;slot.msg="大奖！！";slot.msgT=6;AU.fanfare();AU.laugh(1,1,1.3);AU.laugh(.8,1.2,3.2);setTimeout(()=>AU.andi(),2200);X.flash();G.shake=2;
 X.banner("大奖！！",`奶蛙币 ×${n} 倾泻而下`);setTimeout(()=>X.say("呱呱呱！！大奖！！","cheer"),600);
 /* 1.2.1：真正掉到台上的币最多 36 枚，其余直接进口袋——以前奖池攒到两三百枚时一次全倒下来，手机算不动物理，整个卡死 */
 const phys=Math.min(n,36),extra=n-phys;const list=[];for(let i=0;i<phys;i++){const v=X.sim.rnd();list.push(v<.02?"gold":v<.12?"egg":"frog")}setTimeout(()=>X.rain(list,26),900);
 if(extra>0){G.hand+=extra;setTimeout(()=>{X.pop(new THREE.Vector3(3,4.5,0),`奶蛙币 +${extra}`,"pop-g");X.updHud()},1600)}
 slot.pool=60;AU.heat=1}
/* ---------- 画老虎机面板 ---------- */
function drawSlot(t=0){const c=tex.__c,x=c.getContext("2d"),w=c.width,h=c.height,{IMG,SF,rrect}=X;
 const jp=slot.jpT>0;x.clearRect(0,0,w,h);
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,jp?"#7a2a10":"#3b2468");g.addColorStop(1,jp?"#3a0e06":"#1c1238");x.fillStyle=g;rrect(x,0,0,w,h,30);x.fill();
 /* 顶部：奖池 */
 x.fillStyle="#0d0820";rrect(x,250,14,524,74,18);x.fill();x.strokeStyle=jp?"#fff3a0":"#e8b84a";x.lineWidth=4;rrect(x,250,14,524,74,18);x.stroke();
 x.font=`900 26px ${SF}`;x.textAlign="left";x.textBaseline="middle";x.fillStyle="#ff9ec4";x.fillText("大奖池",272,52);
 x.font=`900 54px ${SF}`;x.textAlign="right";const pf=(Math.floor(t*6)%2&&jp)?"#ffffff":"#ffd84a";x.fillStyle=pf;x.fillText(String(slot.pool),752,54);
 /* 三个转轮 */
 const RW=200,RH=210,gap=30,x0=(w-(RW*3+gap*2))/2,y0=104,SS=170;
 slot.reels.forEach((r,i)=>{const rx=x0+i*(RW+gap);x.fillStyle="#fffaf0";rrect(x,rx,y0,RW,RH,16);x.fill();
  x.save();rrect(x,rx,y0,RW,RH,16);x.clip();const base=Math.floor(r.pos),fr=r.pos-base;
  for(let k=-1;k<=1;k++){const idx=base-k,sy=y0+RH/2+(k+fr)*SS;drawSym(x,STRIP[((idx%12)+12)%12],rx+RW/2,sy,IMG,SF)}
  const sh=x.createLinearGradient(0,y0,0,y0+RH);sh.addColorStop(0,"rgba(0,0,0,.45)");sh.addColorStop(.22,"rgba(0,0,0,0)");sh.addColorStop(.78,"rgba(0,0,0,0)");sh.addColorStop(1,"rgba(0,0,0,.45)");x.fillStyle=sh;x.fillRect(rx,y0,RW,RH);x.restore();
  const hot=slot.reach&&i===2&&Math.floor(t*10)%2;x.strokeStyle=hot?"#ff4f9a":slot.flash>0&&Math.floor(t*12)%2?"#ffffff":"#e8b84a";x.lineWidth=hot?10:6;rrect(x,rx,y0,RW,RH,16);x.stroke()});
 /* 中线 */
 x.strokeStyle="rgba(255,80,150,.55)";x.lineWidth=3;x.beginPath();x.moveTo(x0-14,y0+RH/2);x.lineTo(w-x0+14,y0+RH/2);x.stroke();
 /* 存着的次数（4 个灯） */
 for(let i=0;i<4;i++){const on=i<slot.queue;x.fillStyle=on?"#ff4f9a":"#3a2a5a";x.beginPath();x.arc(w/2-63+i*42,y0+RH+24,11,0,7);x.fill();if(on){x.strokeStyle="#ffd2ec";x.lineWidth=3;x.stroke()}}
 x.font=`900 20px ${SF}`;x.textAlign="left";x.fillStyle="#b9a9e0";x.fillText("存着",w/2-150,y0+RH+25);
 /* 提示字 */
 if(slot.msgT>0&&slot.msg){const s=1+Math.sin(t*12)*.04;x.save();x.translate(w/2,y0+RH/2);x.scale(s,s);x.font=`900 64px ${SF}`;x.textAlign="center";x.textBaseline="middle";x.lineWidth=14;x.strokeStyle="#2a0e06";x.lineJoin="round";x.strokeText(slot.msg,0,0);
  const tg=x.createLinearGradient(0,-30,0,30);tg.addColorStop(0,"#fffbe0");tg.addColorStop(1,slot.reach?"#ff4f9a":"#ffab1a");x.fillStyle=tg;x.fillText(slot.msg,0,0);x.restore()}
 tex.needsUpdate=true}
function drawSym(x,i,cx,cy,IMG,SF){const S=SYM[i];x.fillStyle=S.bg;x.beginPath();x.arc(cx,cy,70,0,7);x.fill();x.strokeStyle="#e8b84a";x.lineWidth=6;x.stroke();
 if(S.k==="7"){x.font=`900 120px ${SF}`;x.textAlign="center";x.textBaseline="middle";x.lineWidth=12;x.strokeStyle="#fff";x.lineJoin="round";x.strokeText("7",cx,cy+6);x.fillStyle="#e8283a";x.fillText("7",cx,cy+6);return}
 const im=IMG[S.k];if(!im)return;x.save();x.beginPath();x.arc(cx,cy,62,0,7);x.clip();const crop=S.k==="nw"?.58:S.k==="xg"?.62:1,sh=im.height*crop,s=(S.k==="nw"||S.k==="xg"?130:118)/sh;x.drawImage(im,0,0,im.width,sh,cx-im.width*s/2,cy-sh*s/2+(crop<1?8:2),im.width*s,sh*s);x.restore()}
export function slotBusy(){return slot.busy||slot.queue>0||slot.jpT>0}
