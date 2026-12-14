/* ===================== 奶蛙推币机 · 特殊币的玩法 =====================
   落台（投下或雨里落下，第一次撞到东西）：奶马往前冲、功夫奶蛙震开一圈
   碰撞：法师把普通奶蛙币点成金边币；鸡蛋/金蛋被撞够次数孵化；小鸡和粉鸡碰在一起下蛋；野狗咬小鸡变骨头
   掉下台：奶猫把旁边的币一起拽下去；把野狗推下去有赏金；七彩币掉进中奖口转三次（在 slot.js）
   每局第一次见到某种币，左下角的奶蛙会说一句它是干什么的 */
import * as THREE from "three";
import {KINDS} from "./sim.js";
let X;const rings=[];
export const DESC={horse:"奶马币：落下来会往前冲！",kungfu:"功夫奶蛙：落台一掌，把周围的币震开！",cat:"奶猫币：掉下去会拽着旁边的币一起走～",
 mage:"法师奶蛙：碰到普通奶蛙币，点成金边币！",pinkck:"粉粉奶鸡：和小鸡碰一下，下快孵蛋",goldegg:"金蛋：撞 5 下孵出金奶蛙币！",
 dog:"野狗来啦！它会咬小鸡，把它推下去有赏金",rainbow:"七彩币：掉进中奖口，老虎机连转三次！",egg:"奶鸡蛋：撞 3 下孵出小鸡",gold:"金奶蛙币：值 200 分！"};
export function initCoins(ctx){X=ctx;for(let i=0;i<6;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.8,1,48),new THREE.MeshBasicMaterial({color:"#fff",transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));m.rotation.x=-Math.PI/2;m.visible=false;ctx.scene.add(m);rings.push({m,t:9,dur:.5,max:2})}}
function wave(p,col,max,dur=.45){const r=rings.find(r=>r.t>=r.dur)||rings[0];r.t=0;r.dur=dur;r.max=max;r.m.position.set(p.x,p.y+.05,p.z);r.m.material.color.set(col);r.m.visible=true}
const V=p=>new THREE.Vector3(p.x,p.y,p.z);
function kick(c,vx,vy,vz){const v=c.b.linvel();c.b.setLinvel({x:v.x+vx,y:v.y+vy,z:v.z+vz},true);c.b.wakeUp()}
function near(p,R,filter){const out=[];for(const o of X.sim.coins.values()){if(o.state!=="on"||(filter&&!filter(o)))continue;const q=o.b.translation();const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<R)out.push({o,q,d})}return out.sort((a,b)=>a.d-b.d)}
export function convert(c,k){c.k=k;X.killMesh(c);const m=X.spawnMesh(c);c.sc=.5;return m}
/* 第一次撞到东西 */
export function onLand(c){const{AU,sim,burst}=X;const p=c.b.translation();
 if(c.k==="horse"){AU.hooves();X.G.shake=Math.max(X.G.shake,.6);wave(p,"#ffd27a",1.8,.4);
  near(p,1.9,o=>o!==c).forEach(({o,q,d})=>{if(q.z<p.z-.5)return;const k=(1.9-d)/1.9;kick(o,(q.x-p.x)*.8*k,.6*k,3.6*k)});kick(c,0,.4,3)}
 else if(c.k==="kungfu"){AU.hiya();X.G.shake=Math.max(X.G.shake,.9);wave(p,"#ff7a3a",2.2,.5);burst(V(p).setY(p.y+.3),"#ffb37a",20,4);X.pop(V(p).setY(p.y+.8),"嚯！","pop-s");
  near(p,1.9,o=>o!==c).forEach(({o,q,d})=>{const k=(1.9-d)/1.9,n=Math.max(.1,d);kick(o,(q.x-p.x)/n*3.4*k,3.2*k+.6,(q.z-p.z)/n*3.4*k+.6*k)})}}
/* 两枚币相撞：c 是主角，o 是被撞的 */
export function react(c,o,f){const{sim,AU}=X;if(c.state!=="on"||o.state!=="on")return;
 const K=KINDS[c.k];
 if(K.hatch&&c.cd<=0&&f>16&&sim.t-c.born>.4){c.hits++;c.cd=.25;c.wob=1;AU.crack(c.k==="goldegg");const need=c.fast?2:K.hatch;if(c.hits>=need)hatch(c);return}
 const isCk=k=>k==="chick"||k==="pinkck";
 if(isCk(c.k)&&isCk(o.k)&&c.cd<=0&&o.cd<=0&&f>8&&sim.t-c.born>2&&sim.t-o.born>2){let n=0;for(const x of sim.coins.values())if(isCk(x.k)&&x.state==="on")n++;if(n>18)return;
  c.cd=o.cd=7;const p=c.b.translation(),q=o.b.translation();const e=sim.add("egg",(p.x+q.x)/2,Math.max(p.y,q.y)+.5,(p.z+q.z)/2,{v:{x:0,y:3,z:0}});
  if(c.k==="pinkck"||o.k==="pinkck"){e.fast=1}X.spawnMesh(e);e.sc=.2;AU.lay();const at=new THREE.Vector3((p.x+q.x)/2,Math.max(p.y,q.y)+.4,(p.z+q.z)/2);X.burst(at,e.fast?"#ffb0d4":"#fff3c4",14,2.5);X.pop(at.setY(at.y+.3),e.fast?"下了个快孵蛋！":"下蛋了！","pop-s");return}
 if(c.k==="mage"&&o.k==="frog"&&f>6&&(c.charge??3)>0){c.charge=(c.charge??3)-1;convert(o,"gfrog");X.stat("gfrog");const q=o.b.translation();AU.magic(3-c.charge);X.burst(V(q).setY(q.y+.3),"#c9a2ff",16,2.6);X.burst(V(q).setY(q.y+.3),"#ffd84a",8,2);wave(q,"#b48aff",.9,.35);return}
 if(c.k==="dog"&&c.cd<=0&&isCk(o.k)&&f>4){convert(o,"bone");const q=o.b.translation();AU.chomp();X.burst(V(q).setY(q.y+.3),"#ffffff",10,2);X.pop(V(q).setY(q.y+.7),"小鸡被叼走了！","pop-s");c.cd=1.5;return}}
function hatch(c){const{sim,AU}=X;const p=c.b.translation();const at=V(p);X.killMesh(c);sim.remove(c);
 if(c.k==="goldegg"){AU.hatch();AU.gold();X.burst(at,"#ffd84a",30,4);wave(p,"#ffd84a",2,.5);X.stat("goldHatch");const g=sim.add("gold",p.x,p.y+.5,p.z,{v:{x:0,y:4,z:0},w:{x:3,y:0,z:2}});X.spawnMesh(g);g.sc=.2;X.pop(at.setY(at.y+.8),"孵出金奶蛙币！","pop-g");X.say("呱！金蛋孵出宝贝了！","cheer");return}
 AU.hatch();X.stat("hatched",2);X.burst(at,"#ffffff",18,3);X.burst(at,"#ffd08a",10,3);
 for(let i=0;i<2;i++){const s=i?1:-1;const k=sim.add(c.fast&&i===0?"pinkck":"chick",p.x+s*.38,p.y+.35,p.z,{v:{x:s*1.2,y:3.2,z:(sim.rnd()-.5)},w:{x:(sim.rnd()-.5)*6,y:0,z:s*4}});X.spawnMesh(k);k.sc=.3}
 X.pop(at.setY(at.y+.6),"孵出来了！","pop-s");if(!X.G.saidHatch){X.G.saidHatch=1;X.say("小鸡孵出来啦！","hop")}}
/* 掉下台的那一刻 */
export function onFall(c){const{AU,G}=X;const p=c.b.translation();
 if(c.k==="cat"){AU.meow();const ns=near(p,1.6,o=>o!==c).slice(0,3);ns.forEach(({o},i)=>setTimeout(()=>{if(o.state==="on"&&o.sim===X.sim){kick(o,(p.x-o.b.translation().x)*.6,1.2,4.2);X.burst(V(o.b.translation()).setY(.4),"#9ee6c8",6,1.5)}},80+i*90));if(ns.length){X.stat("catPull",ns.length);X.pop(new THREE.Vector3(p.x,.8,p.z-.6),"喵～一起走！","pop-s")}}
 if(c.k==="dog"){X.stat("dogs");G.hand+=5;AU.win(1);AU.laugh(.7,1.05,.25);X.banner("赶走野狗！","奶蛙币 +5");X.say("呱！野狗被赶跑啦！","cheer");X.fansHop(.6)}
 if(c.k==="rainbow")X.flash()}
/* 野狗：每隔一会儿扑向最近的小鸡 */
export function updateCoins(dt){const{sim,AU}=X;
 for(const c of sim.coins.values()){if(c.k!=="dog"||c.state!=="on")continue;c.hunt=(c.hunt??1.5)-dt;if(c.hunt>0)continue;c.hunt=1.8+sim.rnd();
  const p=c.b.translation();const t=near(p,2.6,o=>o.k==="chick"||o.k==="pinkck")[0];if(!t)continue;const d=Math.max(.3,t.d);kick(c,(t.q.x-p.x)/d*3.4,2.4,(t.q.z-p.z)/d*3.4);c.b.setAngvel({x:0,y:(sim.rnd()-.5)*8,z:0},true);AU.bark()}
 rings.forEach(r=>{if(r.t>=r.dur){r.m.visible=false;return}r.t+=dt;const k=r.t/r.dur;r.m.scale.setScalar(.2+k*r.max);r.m.material.opacity=(1-k)*.8})}
