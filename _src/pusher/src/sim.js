/* ===================== 奶蛙推币机 · 3D 物理（不碰画面，Node 里也能跑） =====================
   坐标：x 向右，y 向上，z 朝镜头。台面 y=0，前沿 z=FRONT，掉下去进收集槽。
   推板是运动学刚体，前后来回；推板顶上的币被后墙挡住，推板退回去时从它前沿掉到台面上。
   硬币是扁圆柱，能叠、能翻、能卡在台边晃。 */
import RAPIER from "@dimforge/rapier3d-compat";
export const TABLE={halfW:3.6,back:-7,front:4,trayY:-2.2,trayFront:5.5};
/* 中奖洞：台面中间一个带金色围边的圆洞。推着走的币被围边挡住，要靠投币瞄准或者被挤得翻过去才会掉进去 */
export const HOLE={z:-.45,r:.7,rim:.24,sq:.78};
export const PUSH={h:.72,depth:6,min:-3.5,max:-1.5,T:2.6};          /* 推板前沿在 z=-3.5 ~ -1.5 之间，2.6 秒一个来回 */
export const KINDS={
 frog: {n:"奶蛙币",  r:.48,h:.13,dens:6,  pts:10, give:1},
 egg:  {n:"奶鸡蛋币",r:.48,h:.14,dens:6,  pts:20, give:1,hatch:3},
 chick:{n:"小鸡币",  r:.38,h:.12,dens:6,  pts:15, give:1},
 gold: {n:"金奶蛙币",r:.66,h:.18,dens:7,  pts:200,give:5},
 horse:{n:"奶马币",  r:.56,h:.16,dens:10, pts:30, give:2},
 kungfu:{n:"功夫奶蛙币",r:.48,h:.14,dens:7,pts:20, give:1},
 cat:  {n:"奶猫币",  r:.46,h:.13,dens:6,  pts:20, give:1},
 mage: {n:"法师奶蛙币",r:.48,h:.13,dens:6, pts:20, give:1},
 gfrog:{n:"金边奶蛙币",r:.48,h:.13,dens:6, pts:25, give:2},
 pinkck:{n:"粉粉奶鸡币",r:.4,h:.12,dens:6, pts:20, give:1},
 goldegg:{n:"金蛋币", r:.5,h:.15,dens:7,  pts:50, give:2,hatch:5},
 dog:  {n:"野狗币",  r:.5,h:.14,dens:7,  pts:10, give:0},
 bone: {n:"骨头币",  r:.38,h:.11,dens:5,  pts:15, give:1},
 rainbow:{n:"七彩币",r:.48,h:.14,dens:6,  pts:100,give:2},
};
/* 1.3：碰撞事件只给需要「感觉」碰撞的币开低门槛，普通币只报够响的撞击 —— 币一多，事件少一大半 */
const SENS=new Set(["egg","goldegg","chick","pinkck","mage","dog","horse","kungfu"]);
export async function initPhysics(){await RAPIER.init()}
export function pusherZ(t){const u=(t%PUSH.T)/PUSH.T;return PUSH.min+(PUSH.max-PUSH.min)*(1-Math.cos(u*Math.PI*2))/2}
export function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
export class Sim{
 constructor(seed){const R=RAPIER;this.R=R;this.rnd=rng(seed);this.t=0;this.coins=new Map();this.byCol=new Map();this.ev=[];this.id=1;
  const w=this.world=new R.World({x:0,y:-16,z:0});w.timestep=1/60;try{w.integrationParameters.numSolverIterations=4}catch(e){}
  this.q=new R.EventQueue(true);
  const fixed=(hx,hy,hz,x,y,z,fr=.45)=>{const b=w.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(x,y,z));w.createCollider(R.ColliderDesc.cuboid(hx,hy,hz).setFriction(fr).setRestitution(.05),b);return b};
  const T=TABLE,hw=T.halfW;
  /* 台面、两侧墙、推板上方的后墙（推板从它下面滑过去） */
  const H=HOLE,zb=H.z-H.sq,zf=H.z+H.sq,ww=hw+.4;
  this.table=fixed(ww,.25,(zb-T.back)/2,0,-.25,(zb+T.back)/2,.42);fixed(ww,.25,(T.front-zf)/2,0,-.25,(T.front+zf)/2,.42);
  fixed((ww-H.sq)/2,.25,H.sq,-(ww+H.sq)/2,-.25,H.z,.42);fixed((ww-H.sq)/2,.25,H.sq,(ww+H.sq)/2,-.25,H.z,.42);
  /* 洞口的方形缺口被围边盖住，看起来是圆洞；围边用 24 块小板拼成一圈 */
  const n=24,R0=H.r+.05,seg=2*Math.PI*R0/n*.56;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,b=w.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(Math.cos(a)*R0,H.rim/2,H.z+Math.sin(a)*R0).setRotation({x:0,y:Math.sin(-a/2),z:0,w:Math.cos(-a/2)}));
   w.createCollider(R.ColliderDesc.cuboid(.05,H.rim/2,seg).setFriction(.3).setRestitution(.2),b)}
  /* 洞下面接一个盘子，掉进去的币在这里被认出来 */
  fixed(H.sq+.3,.1,H.sq+.3,0,-1.6,H.z);
  for(const p of[[1,0],[-1,0],[0,1],[0,-1]])if(p[0])fixed(.1,.6,H.sq+.3,p[0]*(H.sq+.05),-1,H.z);else fixed(H.sq+.3,.6,.1,0,-1,H.z+p[1]*(H.sq+.05));
  fixed(.15,2.2,(T.front-T.back)/2,-hw-.15,2,(T.front+T.back)/2);fixed(.15,2.2,(T.front-T.back)/2,hw+.15,2,(T.front+T.back)/2);
  fixed(hw,1.6,.15,0,PUSH.h+.06+1.6,PUSH.min-.55-.15);
  /* 收集槽：低一截的盘子 */
  fixed(hw+.4,.2,(T.trayFront-T.front)/2+.4,0,T.trayY-.2,(T.trayFront+T.front)/2+.2,.8);
  fixed(hw+.4,.6,.12,0,T.trayY+.4,T.trayFront+.6);
  fixed(.12,.8,(T.trayFront-T.front)/2+.6,-hw-.3,T.trayY+.5,(T.trayFront+T.front)/2);fixed(.12,.8,(T.trayFront-T.front)/2+.6,hw+.3,T.trayY+.5,(T.trayFront+T.front)/2);
  /* 推板 */
  const pz=pusherZ(0)-PUSH.depth/2;this.pusher=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,PUSH.h/2,pz));
  w.createCollider(R.ColliderDesc.cuboid(hw-.01,PUSH.h/2,PUSH.depth/2).setFriction(.5),this.pusher);this.pz=pusherZ(0);this.pv=0}
 add(k,x,y,z,o={}){const R=this.R,K=KINDS[k]||KINDS.frog;if(!KINDS[k])k="frog";
  /* 1.5.2：任何 NaN / 无穷大都不许进物理引擎（进去它会直接崩，画面卡死） */
  const F=(v,d)=>Number.isFinite(v)?v:d;x=F(x,0);y=F(y,3);z=F(z,0);const V3=v=>v&&{x:F(v.x,0),y:F(v.y,0),z:F(v.z,0)};o=Object.assign({},o,{v:V3(o.v),w:V3(o.w)});
  if(o.q){const q=o.q,n=Math.hypot(F(q.x,0),F(q.y,0),F(q.z,0),F(q.w,1));o.q=n>1e-6?{x:F(q.x,0)/n,y:F(q.y,0)/n,z:F(q.z,0)/n,w:F(q.w,1)/n}:{x:0,y:0,z:0,w:1}}
  const q=o.q||{x:0,y:0,z:0,w:1};
  const b=this.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(x,y,z).setRotation(q).setLinearDamping(.25).setAngularDamping(.5).setCcdEnabled(true).setCanSleep(true));
  if(o.v)b.setLinvel(o.v,true);if(o.w)b.setAngvel(o.w,true);
  const c=this.world.createCollider(R.ColliderDesc.cylinder(K.h/2,K.r).setDensity(K.dens).setFriction(.42).setRestitution(.12)
   .setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(SENS.has(k)?4:12),b);
  const coin={sim:this,id:this.id++,k,b,c,state:"on",hits:0,cd:0,born:this.t,lastClink:0,ccd:true};this.coins.set(coin.id,coin);this.byCol.set(c.handle,coin);return coin}
 remove(coin){if(coin.state==="gone")return;coin.state="gone";this.byCol.delete(coin.c.handle);this.world.removeRigidBody(coin.b);this.coins.delete(coin.id)}
 /* 开局铺台：随机撒一堆币，快进物理让它们落定；掉下去的清掉 */
 fill(n){for(let i=0;i<n;i++){const v=this.rnd();const k=v<.08?"egg":"frog";const x=(this.rnd()*2-1)*(TABLE.halfW-.5),z=3.9-Math.pow(this.rnd(),1.4)*5.6;if(Math.hypot(x,z-HOLE.z)<HOLE.r+.6){i--;continue}this.add(k,x,.3+this.rnd()*2.6,z,{q:tilt(this.rnd)})}
  for(let i=0;i<240;i++)this.step(true);
  for(const c of[...this.coins.values()])if(c.state!=="on")this.remove(c);this.ev.length=0}
 step(quiet){const w=this.world;this.t+=w.timestep;const z=pusherZ(this.t);this.pv=(z-this.pz)/w.timestep;this.pz=z;
  this.pusher.setNextKinematicTranslation({x:0,y:PUSH.h/2,z:z-PUSH.depth/2});
  w.step(this.q);
  if(!quiet)this.q.drainContactForceEvents(e=>{const a=this.byCol.get(e.collider1()),b=this.byCol.get(e.collider2());const f=e.maxForceMagnitude();this.ev.push({k:"force",a,b,f})});
  else this.q.drainContactForceEvents(()=>{});
  for(const c of this.coins.values()){c.cd=Math.max(0,c.cd-w.timestep);if(c.ccd&&this.t-c.born>1.5){c.ccd=false;try{c.b.enableCcd(false)}catch(e){}}  /* 落稳了就关掉连续碰撞检测，省一大截计算 */
   const p=c.b.translation();
   if(c.state==="on"&&p.z>TABLE.front+.05&&p.y<-.25){c.state="tray";c.inTray=this.t;this.ev.push({k:"score",c})}
   else if(c.state==="on"&&p.y<-.45&&Math.abs(p.x)<HOLE.sq+.2&&Math.abs(p.z-HOLE.z)<HOLE.sq+.2){c.state="pocket";this.ev.push({k:"pocket",c})}
   /* 1.7.1：币卡在中奖口（卡进围边缝里、架在洞口边上）就永远掉不下去。
      在洞口范围里待了 1.2 秒还没掉，就把它送进洞，照常算进洞 */
   else if(c.state==="on"){const d=Math.hypot(p.x,p.z-HOLE.z);if(d<HOLE.r+.08&&p.y<HOLE.rim+.35){c.holeT=(c.holeT||0)+w.timestep;if(c.holeT>1.2){c.holeT=0;c.b.setTranslation({x:p.x*.4,y:-.7,z:HOLE.z+(p.z-HOLE.z)*.4},true);c.b.setLinvel({x:0,y:-3,z:0},true);c.b.wakeUp()}}else c.holeT=0}
   if(p.y<-8)this.ev.push({k:"void",c})}}
}
export function tilt(r){const a=(r()-.5)*.5,b=(r()-.5)*.5;const s1=Math.sin(a/2),s2=Math.sin(b/2);return{x:s1,y:0,z:s2,w:Math.sqrt(Math.max(0,1-s1*s1-s2*s2))}}
