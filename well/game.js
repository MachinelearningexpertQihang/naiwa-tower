(()=>{const T=THREE,$=q=>document.querySelector(q),cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const SAVE='wa2';let D,R,fr,room={},mode='load',time=0,cam={x:0,y:0,sh:0},hero,I={x:0,jump:0,hand:0,handHeld:false},fade=1,fadeTo=1,fadeS=1.5,alert=0,danger=0,q=[],mute=1,cut=19000,cpx=0;
const V=G.V,wait=(t,f)=>q.push([t,f]);
// ---------- 输入 ----------
let stage,rot=false,sw=1,shh=1;const keys={};
function fit(){const w=innerWidth,h=innerHeight;rot=h>w;sw=rot?h:w;shh=rot?w:h;stage.style.width=sw+'px';stage.style.height=shh+'px';stage.style.transform=rot?`translate(${w}px,0) rotate(90deg)`:'none';G.size(sw,shh,Math.min(devicePixelRatio||1,Math.max(1,Math.min(2,1500/sw)))*(fit.k||1))}
const pt=e=>rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
function input(){const st=$('#st'),kn=$('#kn');let id=null,ox=0,oy=0;stage.addEventListener('pointerdown',e=>{SX.boot();if(mode==='title')return start();const[x,y]=pt(e);if(e.target.closest('.bt'))return;if(x<sw*.55&&id===null){id=e.pointerId;ox=x;oy=y;st.style.left=x+'px';st.style.top=y+'px';st.classList.add('on');try{stage.setPointerCapture(id)}catch(_){}}});
 const mv=e=>{if(e.pointerId!==id)return;const[x,y]=pt(e);let dx=x-ox;if(Math.abs(dx)>62){ox=x-Math.sign(dx)*62;dx=x-ox;st.style.left=ox+'px'}I.sx=dx/62;kn.style.transform=`translate(${dx}px,${cl(y-oy,-20,20)}px)`};stage.addEventListener('pointermove',mv);
 const up=e=>{if(e.pointerId===id){id=null;I.sx=0;st.classList.remove('on');kn.style.transform=''}};stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
 const bt=(s,dn,u)=>{const b=$(s);b.addEventListener('pointerdown',e=>{e.preventDefault();SX.boot();b.classList.add('dn');dn()});for(const k of['pointerup','pointercancel','pointerleave'])b.addEventListener(k,()=>{b.classList.remove('dn');u&&u()})};bt('#bj',()=>I.jump=.14);bt('#bl',togg);bt('#bh',()=>{I.hand=.2;I.handHeld=true},()=>I.handHeld=false);
 addEventListener('keydown',e=>{SX.boot();if(mode==='title')return start();if(!e.repeat){if(['Space','KeyW','ArrowUp'].includes(e.code))I.jump=.14;if(['KeyQ','KeyF','KeyK'].includes(e.code))togg();if(['KeyE','KeyJ','Enter'].includes(e.code)){I.hand=.2;I.handHeld=true}}keys[e.code]=1;if(/Arrow|Space/.test(e.code))e.preventDefault()});addEventListener('keyup',e=>{keys[e.code]=0;if(['KeyE','KeyJ','Enter'].includes(e.code))I.handHeld=false});
 for(const k of['touchend','click'])addEventListener(k,()=>SX.boot());document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});document.addEventListener('contextmenu',e=>e.preventDefault());addEventListener('resize',fit)}
function readIn(){let x=I.sx||0;const l=keys.ArrowLeft||keys.KeyA,r=keys.ArrowRight||keys.KeyD;if(l||r)x=(r?1:0)-(l?1:0);if(keys.ShiftLeft||keys.ShiftRight)x*=.4;I.x=Math.abs(x)<.14?0:x}
// ---------- 地面 ----------
function top(x,z,r=.2){let t=-99;for(const s of room.shelf)if(x+r*.4>s[0]&&x-r*.4<s[1]&&s[2]<=z+.42&&s[2]>t)t=s[2];for(const f of room.fro||[])if(f.o>.72&&x+r>f.a&&x-r<f.b&&f.z<=z+.42&&f.z>t)t=f.z;for(const s of room.sol)if(x+r>s[0]&&x-r<s[1]&&s[2]<=z+.42&&s[2]>t)t=s[2];if(room.stairs){const[a,b,z0,z1,n]=room.stairs;if(x>a-.1&&x<b+.1){const k=cl(Math.ceil((x+.1-a)/(b-a)*n),0,n),h=z0+(z1-z0)*k/n;if(h<=z+.42&&h>t)t=h}}const c=room.box;if(c&&x+r>c.x-.55&&x-r<c.x+.55&&c.z+1.1<=z+.3&&c.z+1.1>t)t=c.z+1.1;const b=room.bk;if(b&&b.ready&&Math.abs(x-b.x)<1.3&&b.z<=z+.42&&b.z>t)t=b.z;return t}
function wall(x,z){for(const s of room.sol)if(x>s[0]&&x<s[1]&&s[2]>z+.42)return s;if(room.gt&&room.gt.up<1.4&&Math.abs(x-room.gt.x)<.42)return[room.gt.x-.42,room.gt.x+.42];for(const b of room.bud||[])if(!b.on&&Math.abs(x-b.x)<.72)return[b.x-.72,b.x+.72];if(room.dr&&room.dr.up<1.4&&x>room.dr.x-.62&&x<room.dr.x+.62)return[room.dr.x-.62,room.dr.x+.62];const b=room.bk;if(b&&b.ready&&b.ride&&Math.abs(x-b.x)>.95)return[x,x];return null}
const isShell=x=>(R.shells||[]).some(s=>x>s[0]&&x<s[1]);const ground=x=>isShell(x)?'shell':(R.solids.find(s=>x>s[0]&&x<s[1]&&s[3]==='wood')?'wood':'stone');
// ---------- 响动：听者只靠听 ----------
const orbIn=x=>room.orb&&!room.orb.jar&&Math.abs(x-room.orb.x)<3;
function noise(x,v){if(orbIn(x))return;if(room.ham&&room.ham.on)return;if(!room.eye||room.eye.off)return;const d=Math.abs(x-room.eye.x);if(d>13)return;const k=v*(1-.35*cl(d/13,0,1));alert+=k;room.eye.lx=x;if(k>.08)room.eye.wake=1}
// ---------- 房间 ----------
const PER={ // 每间：曲子、亮度、雾的颜色、中间雾浓度、灯水母几只
 r1:['rim',1.25,[.105,.165,.205],.55,6],r2:['ear',1.15,[.095,.170,.185],.95,3],k1:['ear',1.15,[.120,.150,.195],.95,2],r3:['ear',1.15,[.098,.160,.150],.95,2],r4:['ear',1.05,[.130,.140,.205],1.05,0],r5:['mute',1.15,[.160,.165,.165],.95,7],
 s1:['spore',1.15,[.130,.145,.205],.9,5],k2:['spore',1.22,[.165,.140,.190],.85,4],s2:['spore',.95,[.150,.135,.175],1,2],s3:['spore',1,[.095,.150,.195],.95,2],s4:['spore',1.15,[.140,.140,.195],.9,0]};
// 光从哪儿来（画面里的位置，中间是 0）、多亮、什么颜色
const SUN={r1:[.22,.40,.75,.40,.52,.56],r2:[-.12,.26,.95,.36,.52,.52],k1:[.06,.24,1,.50,.50,.46],r3:[.16,.28,.9,.40,.50,.42],r4:[-.18,.24,1,.44,.46,.58],r5:[.26,.34,1.1,.66,.58,.42],s1:[.14,.26,1,.46,.52,.56],k2:[.10,.22,1,.58,.54,.52],s2:[-.10,.24,.8,.54,.46,.42],s3:[.18,.26,.95,.36,.52,.60],s4:[.02,.38,1,.48,.50,.56]};
let load=async function(i,cp){mode='load';q=[];const r=D.rooms[i];G.clear();R=r;lamp=true;G.U.sat.value=1;G.U.I1.value=0;G.U.L1.value.set(0,0,-99);G.U.C1.value.setRGB(...(r.L<2?[.8,.85,.55]:[1,.58,.26]));$('#bl').classList.toggle('off',r.L<2);$('#bl').classList.remove('hint','no');
 room={i,sol:r.solids.filter(s=>s[3]!=='shelf').map(s=>s.slice(0,3)).concat((r.steps||[]).map(s=>s.slice(0,3))),stairs:r.stairs,ten:[],shelf:r.solids.filter(s=>s[3]==='shelf')};alert=danger=0;mute=1;cut=19000;
 const cv=r.v0+G.VH/2;if(r.id==='r1')await G.flat('far',7,-5.6,30,16.9,.12,2,{ax:22,ay:3,k:1.05});else{const f=r.L>1?.16:.13,w=Math.max(30,(r.w-17)*f+19),h=w*.5625;await G.flat(r.L>1?'far2':'far',r.w/2-w/2,cv-h/2+(r.L>1?.4:0),w,Math.max(h,8.6+(r.h-7.8)*f),f,2,{ax:r.w/2,ay:cv,k:r.L>1?1.15:1.0})}if(r.id!=='r1')room.mid=await G.layer(r.id+'_mid',-3,r.v0+.5,r.w+6,r.h+1,.62,10,{ref:9,sq:.30,fa:.26,fb:.35,dk:.9,ax:r.eye?r.eye[0]:r.w/2,ay:cv});
 await G.layer(r.id+'_play',0,r.v0,r.w,r.h,1,40,{fb:.55,br:1.12});
 for(let k=0;k<Math.ceil(r.w*1.35/40)+1;k++)await G.flat(r.L>1?'fg2':'fg',-12+k*40,-7.2,40,14,1.35,90,{k:.6,al:.82,ax:0,ay:cv});
 G.fogA.k.value=PER[r.id][3];fr.tint=null;room.dye=0;
 if(r.L>1)build2(r,cp);buildK(r);
 if(r.crate){room.box={x:r.crate[0],z:0,vz:0,s:G.sprite('crate',46,{br:1.1})}}
 if(r.lever){room.lv={x:r.lever,a:-.6,on:0,s:G.sprite('lever',44),r:G.sprite('arm',43)}}
 if(r.bucket){const b=room.bk={x:r.bucket[0],z:r.bucket[1],y:r.id==='r1'?9:0,ready:r.id!=='r1',b:G.sprite('bucketb',42,{br:1.15}),f:G.sprite('bucketf',56,{br:1.15}),ch:G.add(new T.Mesh(new T.PlaneGeometry(.07,30),new T.MeshBasicMaterial({color:0x0b1013,depthTest:false,transparent:true})))};b.ch.renderOrder=41;b.tz=b.z;b.z+=b.y}
 room.chm=(r.chimes||[]).map(x=>({x,a:0,v:0,cd:0,s:G.sprite('chime',57)}));
 if(r.hammer)room.ham={x:r.hammer,a:.5,t:0,on:false,s:G.sprite('hammer',43)};
 if(r.eye){const s=1.3;room.eye=mkEye(r.eye[0],r.eye[1],s)}
 if(r.orb)room.orb={x:r.orb[0],z:r.orb[1],vz:0,s:G.sprite('orb',48),ring:mkRing()};
 if(r.wheel)room.wh={x:r.wheel,a:0,p:0,s:G.sprite('wheel',43)};if(r.gate)room.gt={x:r.gate,up:0,s:G.sprite('gate',47)};if(r.door)room.dr={x:r.door,up:0,s:G.sprite('door',45)};
 if(r.bigbell)room.bb={x:r.bigbell-1.2,z:7.5,vz:0,st:0,s:G.sprite('bigbell',44)};
 if(r.scarf)room.sc={x:r.scarf,s:G.sprite('scarf',43)};
 mkDust();jelly();mkBirds();const n=r.id==='r4'?6:r.eye?4:0;for(let k=0;k<n;k++)room.ten.push(mkTen(k,r.id));
 if(r.id==='r4')room.ch={x:-9,on:false,t:0,eye:mkEye(-9,4,1.35,true)};
 cpx=cp==null?r.spawn:cp;spawn(cpx);if(r.arrive&&cp==null)arrive(r);try{localStorage.setItem(SAVE,JSON.stringify({i}))}catch(e){}
 if(r.id==='r3'&&cp!=null&&cp>24){room.gt.up=3.6;room.orb.x=21.6;room.orb.z=0;room.box.x=8.8}
 cam.x=cl(hero.x,G.hw,r.w-G.hw);cam.y=camY();G.U.fog.value.setRGB(...PER[r.id][2]);{const s=SUN[r.id];G.U.sun.value.set(s[0],s[1],s[2]);G.U.sunc.value.setRGB(s[3],s[4],s[5])}mode='play';fadeTo=0;fadeS=1.1;SX.song(PER[r.id][0]);SX.set(1);G.U.amb.value=PER[r.id][1]};
function spawn(x){const z=top(x,R.id==='s4'?1:20,.1);hero={x,z:z<-50?0:z,vx:0,vz:0,dir:1,ph:0,air:false,coy:0,step:0,sq:0,st:'run'};fr.vis=true;fr.snap();fr.sh.value=1;alert=0}
function mkRing(){const m=G.glow(3,[.25,.55,.62],.16,49);return m}
function mkEye(x,z,s,ch){const ref=ch?0:9,b=G.sprite('lid',ch?38:12,{ref,sq:.3}),e=G.sprite('eye',ch?38.5:13,{ref,sq:.3,dk:.5,br:.95,eye:1});b.scale.set(s*1.06,s*1.06,1);e.scale.set(s,s,1);return{x,z,s,lx:x,open:0,wake:0,b,e,px:0,ch}}
function eyeUpd(o,dt){const want=o.off?0:o.ch?1:cl(o.wake>0?.45+alert*.6:.0,0,1);o.wake=Math.max(0,o.wake-dt*.28);const was=o.open;o.open+=(want-o.open)*Math.min(1,dt*(want>o.open?5:1.6));if(was<.05&&o.open>=.05&&!o.ch)SX.lid();const op=o.open*((time%5.3)<.13?.12:1);let sx=0,sy=0;if(!o.ch&&room.mid)[sx,sy]=G.shift(room.mid,cam);
 const X=o.x+sx,Y=V(o.z)+(o.ch?0:.9)+sy;o.b.position.set(X,Y,0);o.e.position.set(X,Y,0);const px=cl((o.lx-o.x)/8,-1,1)*.46;o.px+=(px-o.px)*Math.min(1,dt*7);const j=alert*.012;o.e.m.uniforms.eye.value.set(o.px+Math.sin(time*31)*j,-.20+Math.cos(time*27)*j,mix(.40,.21,o.ch?.8:alert)*(1+.05*Math.sin(time*13)*alert),op);
 if(!o.ch||room.ch.on){G.U.L1.value.set(X,Y-.3,o.ch?1.2:-.5);G.U.I1.value=op*(o.ch?.5:.42)}}
// 触手：根在黑里，尖去够
function mkTen(k,id){const m=G.tube(22,10,G.skin([.27,.33,.35],{sc:3,nb:1.7,fa:id==='r4'?.05:.22}),id==='r4'?37:11.5);G.addW(m);room_add(m);return{m,k,tip:new T.Vector3(),want:new T.Vector3(),root:new T.Vector3(),grab:0,w:Math.random()*9}}
const room_add=m=>{(room.w3=room.w3||[]).push(m)};
function tenDraw(t,r0){const a=t.root,b=t.tip,n=t.m.pts.length,d=Math.hypot(b.x-a.x,b.z-a.z);for(let i=0;i<n;i++){const u=i/(n-1),p=t.m.pts[i],w=Math.sin(u*Math.PI),k=time*1.4+t.w;p.x=mix(a.x,b.x,u)+w*Math.sin(k+u*5)*.28*(1+d*.06);p.y=mix(a.y,b.y,u*u);p.z=mix(a.z,b.z,Math.pow(u,.8))+w*(d*.20+Math.sin(k*1.2+u*4)*.25)}t.m.upd(u=>r0*Math.min(1,.02+u*7)*(1-.86*u)*(1+.05*Math.sin(u*26))+.015)}
function tenUpd(dt){const e=room.eye;if(e)for(const t of room.ten){const[sx,sy]=room.mid?G.shift(room.mid,cam):[0,0],s=t.k%2?1:-1;const y0=5;t.root.set(e.x+sx+s*(1.0+t.k*.2),y0,e.z-(t.k>1?1.6:.5)+sy/G.cP);const gr=hero.st==='grab'&&t.k<3;
  if(gr)t.want.set(hero.x+(t.k-1)*.12,-.25+.2*t.k,hero.z+.55);else t.want.set(e.x+sx+s*(3.0+t.k*.9)+Math.sin(time*.5+t.k*2)*.7+(alert*(hero.x-e.x)*.25),4.4-alert*1.2,.2+Math.sin(time*.7+t.k)*.5+(t.k>1?-.6:.3)-o0(e));t.tip.lerp(t.want,Math.min(1,dt*(gr?11:1.7)));t.m.renderOrder=gr?(t.k===1?58:49):11.5;t.m.material.uniforms.fa.value=gr?0:.22;tenDraw(t,.27)}
 const c=room.ch;if(c){for(const t of room.ten){const y=(t.k%2?-1.1:1.0);t.root.set(c.x-2.6,y,[2.0,4.3,3.2,1.6,3.6,2.2][t.k]);const cy=1.25,ph=(time/cy+t.k*.37)%1,rx=c.x+(ph<.5?mix(-2.2,.7,sm(0,.5,ph)):mix(.7,-2.2,sm(.5,1,ph))),rz=ph<.42?mix(.8,3.4,Math.sin(ph/.42*Math.PI)):.12;if(hero.st==='grab'&&t.k<3)t.want.set(hero.x,-.2+.2*t.k,hero.z+.55);else t.want.set(rx+(t.k%3)*.3,y*.6,(c.on?0:-2)+rz+floorAt(rx));if(c.on&&ph>.44&&ph<.5&&!t.hit){t.hit=1;cam.sh=Math.max(cam.sh,.13);SX.thud(.5*cl(1.4-(hero.x-c.x)/9,.1,1));puff(rx,floorAt(rx),5)}if(ph<.2)t.hit=0;t.tip.lerp(t.want,Math.min(1,dt*13));tenDraw(t,.42)}}}
const o0=e=>e.off?9:0,floorAt=x=>{const t=top(x,3,.1);return t<-50?0:t};
// 浮尘、水母、扬灰
let dust=[],jel=[],puffs=[];
function mkDust(){dust=[];for(let k=0;k<46;k++){const m=G.glow(.035+Math.random()*.05,[.5,.62,.66],.5,k%3?61:35);G.add(m);dust.push({m,x:Math.random()*24,y:Math.random()*10,v:.1+Math.random()*.2,p:Math.random()*9})}puffs=[]}
function puff(x,z,n){for(let i=0;i<n&&puffs.length<60;i++){const m=G.glow(.18+Math.random()*.2,[.20,.26,.28],.5,59);G.add(m);puffs.push({m,x:x+(Math.random()-.5)*.5,y:V(z)+.05,vx:(Math.random()-.5)*1.6,vy:.3+Math.random()*.7,t:.7})}}
function jelly(){jel=[];const n=PER[R.id][4];for(let k=0;k<n;k++){const g=new T.Group(),r=.18+Math.random()*.22,m=new T.MeshBasicMaterial({color:0x4fb0ad,transparent:true,opacity:.62,depthTest:false,side:2}),s=new T.Mesh(new T.SphereGeometry(r,20,10,0,6.3,0,1.5),m);s.scale.y=.72;s.renderOrder=34;g.add(s);const L=[];for(let i=0;i<5;i++){const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(new Float32Array(18),3));const l=new T.Line(ge,new T.LineBasicMaterial({color:0x3f9996,transparent:true,opacity:.5,depthTest:false}));l.frustumCulled=false;l.renderOrder=33;g.add(l);L.push(l)}const gl=G.glow(r*3.6,[.18,.55,.55],.30,33);G.add(gl);const co=G.glow(r*.5,[1,.62,.3],.6,34.5);G.add(co);G.add(g);jel.push({g,s,L,gl,co,r,x:Math.random()*R.w,y:2+Math.random()*5,p:Math.random()*9})}}
function floaty(dt){const x0=cam.x-12,y0=cam.y-5;for(const d of dust){d.y+=d.v*dt;d.x+=Math.sin(time*.4+d.p)*dt*.16;const X=x0+(((d.x-x0)%24)+24)%24,Y=y0+(((d.y-y0)%10)+10)%10;d.m.position.set(X,Y,0);d.m.material.opacity=.32+.25*Math.sin(time*1.1+d.p)}
 for(const j of jel){const b=Math.sin(time*1.3+j.p);j.y+=dt*(.10+.12*Math.max(0,b));if(j.y>V(8)+3)j.y=-3;const X=j.x+Math.sin(time*.3+j.p)*.8,Y=j.y;j.g.position.set(X,Y,0);j.s.scale.set(1+.10*b,.72-.10*b,1);j.gl.position.set(X,Y,0);j.co.position.set(X,Y+j.r*.2,0);j.L.forEach((l,i)=>{const a=l.geometry.attributes.position;for(let k=0;k<6;k++)a.setXYZ(k,(i-2)*j.r*.34*(1-.05*k)+Math.sin(time*1.6+j.p+k*.7+i)*.02*k,-k*j.r*.42,0);a.needsUpdate=true})}
 puffs=puffs.filter(p=>{p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95;p.m.position.set(p.x,p.y,0);p.m.material.opacity=Math.max(0,p.t)*.6;if(p.t<=0)G.rem(p.m);return p.t>0})}
// ---------- 主角 ----------
const near=(o,d)=>o&&Math.abs(hero.x-o.x)<d;
function can(){const h=hero;if(h.st!=='run')return null;if(h.carry)return R.seat&&Math.abs(h.x-R.seat)<1.2?'seat':'drop';if(room.lv&&!room.lv.on&&near(room.lv,1.1))return'lever';if(room.wh&&room.gt.up<3.5&&near(room.wh,1.2))return'wheel';if(room.orb&&!room.orb.set&&near(room.orb,.95)&&Math.abs(h.z-room.orb.z)<.5)return'orb';if(room.old&&!room.old.got&&near(room.old,1.3)&&h.z>22&&!h.air)return'old';if(room.sc&&near(room.sc,1.3)&&!room.sc.got)return'scarf';if(room.drp&&!room.drp.got&&near(room.drp,1.5))return'drape';for(const b of room.bel||[])if(near(b,.95)&&!room.dr.go)return'bel';if(lamp)for(const v of R.vats||[])if(Math.abs(h.x-v[0])<1.05&&Math.abs(h.z-v[1])<.5)return'vat';if(room.box&&near(room.box,1.15)&&Math.abs(h.z-room.box.z)<.3)return'box';return null}
function act(k){const h=hero;if(k==='drape'){room.drp.got=1;h.lift=1;SX.cloth();SX.leaf(.8);noise(h.x,.2)}if(k==='bel')ring();if(k==='vat')dip();if(k==='lever'){room.lv.on=1;h.lift=1;SX.lever();wait(.7,()=>{SX.chain();room.bk.come=1})}
 if(k==='old')return ending2();if(k==='orb'){h.carry=true;if(room.orb.jar){SX.cloth();if(lamp)jarLit()}else SX.orb()}if(k==='drop'){h.carry=false;room.orb.x=h.x+h.dir*.55;if(wall(room.orb.x,h.z))room.orb.x=h.x;room.orb.z=h.z+.4;room.orb.vz=0;SX.cloth()}
 if(k==='seat'){h.carry=false;room.orb.set=1;room.orb.x=R.seat;room.orb.z=.70;SX.orb();wait(.6,()=>{room.eye.off=1;SX.stone();room.dr.go=1;cam.sh=.06})}
 if(k==='scarf')ending()}
function hurt(w){if(hero.st!=='run'&&hero.st!=='ride')return;if(w==='fall'){hero.st='dead';fadeTo=1;fadeS=2.6;wait(.75,again);return}hero.st='grab';hero.vx=0;SX.whip();SX.growl(1);cam.sh=.25;hero.fear=1;wait(.38,()=>{hero.up=1});wait(1.0,()=>{fadeTo=1;fadeS=3});wait(1.7,again)}
function again(){const c=room.i;if(room.w3)room.w3.forEach(G.rem);load(c,R.id==='r3'&&(room.gt.up>3||room.orb&&cpx>24)?(cpx>24?cpx:null):cpx)}
function next(){if(mode!=='play')return;mode='wait';fadeTo=1;fadeS=1.1;wait2(1.15,()=>{if(room.w3)room.w3.forEach(G.rem);load(room.i+1)})}
const wait2=(t,f)=>setTimeout(f,t*1000);
function heroUpd(dt){const h=hero;h.coy-=dt;h.sq=Math.max(0,h.sq-dt*5);h.lift=Math.max(0,(h.lift||0)-dt*1.6);I.jump-=dt;I.hand-=dt;
 if(h.st==='grab'){if(h.up){h.z+=dt*5.5;h.air=true}h.ph+=dt*14;return}
 if(h.st==='dead'){h.vz-=14*dt;h.z+=h.vz*dt;return}
 if(h.st==='ride'){h.x+=(room.bk.x-.1-h.x)*Math.min(1,dt*4);h.vx*=.8;h.z=room.bk.z+.34;h.air=false;h.quiet=false;h.hx=-.12*sm(0,1,h.t=(h.t||0)+dt);h.fear=false;return}
 if(h.st==='end'){return R.L>1?end2(dt):endUpd(dt)}
 const k=can();$('#bh').classList.toggle('hot',!!k&&k!=='drop');$('#bh').classList.toggle('dim',!k);if(I.hand>0&&k&&k!=='wheel'&&k!=='box'){I.hand=0;act(k)}
 const ax=Math.abs(I.x);let sp=ax===0?0:ax<.55?1.25:3.7;h.quiet=ax>0&&ax<.55;if(h.carry)sp=Math.min(sp,2.6);if(k==='wheel'&&I.handHeld){sp=0;h.dir=Math.sign(room.wh.x-h.x)||1;turn(dt)}else if(room.wh)room.wh.p=0;
 const pull=k==='box'&&I.handHeld;h.push=false;let tv=Math.sign(I.x)*sp;if(room.box&&!h.air){const c=room.box,d=c.x-h.x,to=Math.sign(tv)===Math.sign(d);if(Math.abs(h.z-c.z)<.3&&Math.abs(d)<.92&&tv&&(to||pull)){tv=Math.sign(tv)*1.25;const nx=c.x+tv*dt;if(!wall(nx+Math.sign(tv)*.55,c.z)&&!wall(nx-Math.sign(tv)*.55,c.z)&&top(nx,c.z,-.3)>-50){c.x=nx;h.push=true;c.t=(c.t||0)-dt;if(c.t<0){c.t=.16;SX.scrape();noise(c.x,.10)}if(pull&&!to)c.x=Math.max(Math.min(c.x,h.x+.9),h.x-.9)}else tv=0}}
 h.vx+=(tv-h.vx)*Math.min(1,dt*(h.air?5:12));if(I.x&&!(pull)&&!(k==='wheel'&&I.handHeld))h.dir=Math.sign(I.x);
 let nx=h.x+h.vx*dt;const f=nx+Math.sign(h.vx)*.22,w=wall(f,h.z);if(w){nx=h.x;h.vx=0}const c=room.box;if(c&&h.z<c.z+.8&&h.z>c.z-1&&Math.abs(nx-c.x)<.80&&Math.abs(nx-c.x)<Math.abs(h.x-c.x)&&!h.push){nx=h.x;h.vx=0}h.x=cl(nx,.4,R.w-.4);
 if(I.jump>0&&(!h.air||h.coy>0)&&!(k==='wheel'&&I.handHeld)){I.jump=0;h.vz=h.carry?3.3:6.25;h.air=true;h.coy=0;SX.jump()}
 const t=top(h.x,h.z);if(h.air){h.vz-=14*dt;h.z+=h.vz*dt;if(h.vz<=0&&h.z<=t){h.z=t;h.air=false;h.sq=1;const g=ground(h.x);SX.land(g);puff(h.x,t,3);noise(h.x,g==='shell'?.6:.16);h.vz=0}}else if(t<h.z-.35){h.air=true;h.coy=.1;h.vz=0}else h.z+=(t-h.z)*Math.min(1,dt*22);
 if(h.z<R.v0-1.5)return hurt('fall');
 // 脚步
 if(!h.air&&Math.abs(h.vx)>.25){const v=Math.abs(h.vx);h.ph+=dt*(v>1.8?9.6:6.4);const s=Math.floor(h.ph/Math.PI);if(s!==h.step){h.step=s;const g=ground(h.x),qv=h.quiet?.32:1;SX.step(g,qv*(g==='shell'?1:.8));noise(h.x,g==='shell'?(h.quiet?.27:.55):h.quiet?0:.075)}}else if(!h.air)h.ph+=(Math.round(h.ph/Math.PI)*Math.PI-h.ph)*Math.min(1,dt*9);
 h.fear=alert>.35||room.ch&&room.ch.on||danger>.45;
 if(h.carry){const o=room.orb;o.x=h.x+Math.sin(h.dir*.9)*.30;o.z=h.z+.30+Math.abs(Math.sin(h.ph))*.04}
 for(const m of room.chm){m.cd-=dt;if(!h.air&&Math.abs(h.x-m.x)<.35&&Math.abs(h.vx)>1.8&&m.cd<0||h.air&&Math.abs(h.x-m.x)<.6&&m.cd<0){m.cd=1.4;m.v=h.dir*5;SX.chime();noise(m.x,.5);if(room.eye){room.eye.wake=1;room.eye.lx=m.x}}}
 // 房间里的事
 if(R.id==='r1'&&h.x>15.8&&!h.air)cpx=16;if(R.id==='r1'&&h.x>28&&!h.air&&h.z>2){cpx=28}
 if(R.id==='r2'){if(h.x>15.2)cpx=Math.max(cpx,15.2);if(h.x>32&&h.x<34.5&&!h.air)cpx=Math.max(cpx,32.6);if(h.x>46.3)next()}
 if(R.L>1)hero2(dt);
 if(R.id==='k1'){if(h.x>24.2)cpx=Math.max(cpx,24.6);if(h.x>43.6&&room.dr.up>2)next()}
 if(R.id==='r3'){if(h.x>25.2&&room.gt.up>3)cpx=25.2;if(h.x>38.2&&room.dr.up>2)next()}
 const b=room.bk;if(b&&b.ready&&!b.ride&&Math.abs(h.x-b.x)<.8&&!h.air&&Math.abs(h.z-b.z)<.2){b.ride=1;h.st='ride';h.t=0;SX.chain();if(room.ch)room.ch.stop=1;if(R.id==='r1')SX.song('fall',1.6);if(R.id==='r4'){SX.song('mute',3);room.ch.on=false}wait(.5,()=>{b.go=1;cam.sh=.05});if(R.id==='r1'){wait(2.6,()=>{$('#tt h1').textContent='深渊之下';$('#tt').classList.add('on')});wait(7.2,()=>$('#tt').classList.remove('on'));wait(8.2,next)}else wait(3.4,next)}}
function turn(dt){const w=room.wh;w.a-=dt*2.2;w.p+=dt;hero.lift=.6+.3*Math.sin(w.a*3);room.gt.up=Math.min(3.6,room.gt.up+dt*.85);if(w.p>.13){w.p=0;SX.ratchet(orbIn(w.x)?.12:1);noise(w.x,.17)}}
// ---------- 场景里会动的 ----------
function world(dt){alert=Math.max(0,alert-dt*(.16+(alert<.3?.1:0)));
 if(room.eye&&!room.eye.off&&alert>1&&hero.st==='run'){alert=1;hurt()}if(R.L>1)world2(dt);danger+=((room.mo?room.mo.dg:room.ch&&room.ch.on?cl(1.25-(hero.x-room.ch.x)/7,0,.9):alert)-danger)*Math.min(1,dt*5);
 room.hb=(room.hb||0)-dt;if(danger>.3&&room.hb<0&&hero.st==='run'){room.hb=mix(1.0,.5,danger);SX.warn(danger)}
 const c=room.box;if(c){const t=(()=>{let m=-99;for(const s of room.sol)if(c.x+.2>s[0]&&c.x-.2<s[1]&&s[2]<=c.z+.3&&s[2]>m)m=s[2];return m})();if(c.z>t+.01){c.vz-=14*dt;c.z=Math.max(t,c.z+c.vz*dt)}else c.vz=0;if(c.z<-9)c.x=R.crate[0],c.z=3;c.s.at(c.x,c.z)}
 const l=room.lv;if(l){l.a+=((l.on?.6:-.6)-l.a)*Math.min(1,dt*7);l.s.at(l.x,2.2);l.r.at(l.x,2.62).turn(-l.a)}
 const b=room.bk;if(b){if(b.come&&b.z>b.tz){b.z=Math.max(b.tz,b.z-dt*(2.6*Math.min(1,.12+(b.z-b.tz)*.5)));b.t=(b.t||0)-dt;if(b.t<0){b.t=.3;SX.chain()}if(b.z<=b.tz+.02){b.z=b.tz;b.ready=1;SX.thud(.5)}}if(b.go){b.v=Math.min(2.1,(b.v||0)+dt*.7);b.z-=b.v*dt;b.t=(b.t||0)-dt;if(b.t<0){b.t=.42;SX.creak(.25)}}const sw=Math.sin(time*1.1)*.018;b.b.at(b.x,b.z).turn(sw);b.f.at(b.x,b.z).turn(sw);b.ch.position.set(b.x,V(b.z)+3.8+15,0)}
 for(const m of room.chm){m.v+=(-m.a*38-m.v*1.7)*dt;m.v+=Math.sin(time*1.3+m.x)*.006;m.a+=m.v*dt;m.s.at(m.x,1.95+.72).turn(m.a*.55)}
 const h=room.ham;if(h){h.t+=dt;const cy=h.t%9.6;h.on=cy>5.2&&cy<9.5;if(h.on){const p=((cy-5.2)%.72)/.72;h.a=p<.6?mix(-.10,.42,sm(0,.6,p)):mix(.42,-.10,Math.pow((p-.6)/.4,2));if(p<.2&&h.lp>.8){SX.thud(cl(1.15-Math.abs(hero.x-h.x)/26,.25,1));puff(h.x+1.1,.3,3);if(Math.abs(hero.x-h.x)<9)cam.sh=Math.max(cam.sh,.05)}h.lp=p}else h.a+=((.42+.02*Math.sin(time*2))-h.a)*Math.min(1,dt*1.6);h.s.at(h.x-.6,1.35).turn(h.a)}
 if(room.eye)eyeUpd(room.eye,dt);
 const o=room.orb;if(o){if(!hero.carry&&!o.set){const t=top(o.x,o.z,.1);if(o.z>t){o.vz-=14*dt;o.z=Math.max(t,o.z+o.vz*dt);if(o.z===t&&o.vz<-1)SX.thud(.2)}else o.vz=0}o.s.at(o.x,o.z);if(!o.jar){o.ring.position.set(o.x,V(o.z)+.4,0);const p=1+.04*Math.sin(time*1.6);o.ring.scale.set(6.6*p,6.6*p,1);const inn=Math.abs(hero.x-o.x)<3&&!o.set;cut=inn?mix(420,2600,sm(1.2,3,Math.abs(hero.x-o.x))):19000;mute=inn?mix(.32,1,sm(1.2,3,Math.abs(hero.x-o.x))):1}}
 if(room.wh)room.wh.s.at(room.wh.x,1.45).turn(room.wh.a);if(room.gt){room.gt.s.at(room.gt.x,room.gt.up);room.gt.s.visible=true}
 const d=room.dr;if(d){if(d.go&&d.up<3.7){d.up+=dt*.95;puffs.length<20&&Math.random()<.2&&puff(d.x,0,1)}d.s.at(d.x,d.up)}
 const g=room.bb,ch=room.ch;if(g){if(g.st===0){g.s.at(g.x,g.z).turn(Math.sin(time*.8)*.03);if(hero.x>R.bigbell+.6){g.st=1;SX.creak()}}else if(g.st===1){g.vz-=17*dt;g.z+=g.vz*dt;if(g.z<=0){g.z=0;g.st=2;SX.bell();cam.sh=.35;puff(g.x,0,14);hero.fear=1;wait(.7,()=>{SX.growl(1.2);ch.on=true;ch.x=hero.x-9.5;SX.song(R.id==='r4'?'flee':'climb',.7)})}g.s.at(g.x,g.z).turn(.0)}else g.s.at(g.x,g.z).turn(.05*Math.sin(time*7)*Math.exp(-(g.t=(g.t||0)+dt)*1.5))}
 if(ch){if(ch.on&&hero.st==='run'){const gap=hero.x-ch.x;ch.x+=dt*cl(3.0+(gap-3.6)*.42,2.5,5.6);if(ch.x>hero.x-.5)hurt()}else if(!ch.on&&ch.stop)ch.x+=dt*(ch.x<R.w-8?1.6:0);const e=ch.eye;e.x=ch.x-2.7;e.z=3.0+Math.sin(time*2)*.25;e.lx=hero.x+8;e.e.visible=e.b.visible=ch.on||!!ch.stop;eyeUpd(e,dt)}
 worldK(dt);tenUpd(dt);if(room.sc)room.sc.s.at(room.sc.x+.55,6.95).turn(Math.sin(time*1.1)*.07);
 if(R.id==='r5'){const up=cl((hero.x-10)/14,0,1);mute=hero.st==='end'?0:Math.pow(1-up,1.5);cut=mix(19000,300,Math.sqrt(up));G.U.amb.value=mix(1.05,.8,up)}}
// ---------- 第二层：怕光的那一层 ----------
let lamp=true,nextI=0;
const finish=(a,b,n)=>{nextI=n<D.rooms.length?n:0;$('#en h2').textContent=a;$('#en .sb').textContent=b;$('#en .go2').textContent=n<D.rooms.length?'点一下，继续往下':'下一层还在挖，点一下从头再来';$('#en').classList.add('on');try{nextI?localStorage.setItem(SAVE,JSON.stringify({i:nextI})):localStorage.removeItem(SAVE)}catch(e){}};
function togg(){if(mode!=='play'||R.L<2||!hero||hero.st!=='run')return;lamp=!lamp;SX.cover(lamp);$('#bl').classList.toggle('no',!lamp);$('#bl').classList.remove('hint');if(lamp&&hero.carry&&room.orb.jar)jarLit()}
function jarLit(){if(room.orb.lit)return;room.orb.lit=1;SX.fill()}
function build2(r,cp){room.caps=(r.caps||[]).map(c=>({x:c[0],z:c[1],q:0,v:0,s:G.sprite('cap',47,{br:1.15})}));room.fro=(r.fronds||[]).map(f=>({a:f[0],b:f[1],z:f[2],o:0,h:0,s:G.sprite('frond',45,{br:1.25})}));
 if(r.jar){room.orb={jar:1,x:r.jar[0],z:r.jar[1],vz:0,s:G.sprite('jar',48,{br:1.3}),ring:G.glow(2.6,[1,.55,.22],.0,49),core:G.glow(.42,[1,.78,.46],0,49.2)};G.add(room.orb.ring);G.add(room.orb.core);if(cp!=null&&cp>24){room.orb.x=18.8;room.orb.z=0;room.orb.lit=1}}
 if(r.old)room.old={x:r.old,s:G.sprite('oldlamp',44,{br:1.2})};
 if(r.moth||r.climb){const m=room.mo={x:r.moth?r.moth[0]:10,z:r.moth?r.moth[1]:-9,hx:r.moth?r.moth[0]:10,hz:r.moth?r.moth[1]:-9,vx:0,vz:0,dg:0,on:!r.moth||r.wakeat<0,cl:!!r.climb,t:0,near:0,w:G.sprite('mothw',46.2,{br:1.25}),s:G.sprite('moth',46.6,{br:1.25}),legs:[]};for(let k=0;k<6;k++){const t=G.tube(16,7,G.skin([.30,.30,.27],{sc:4,nb:1}),k<3?41:46);G.addW(t);room_add(t);m.legs.push({t,k,f:new T.Vector3(m.x+(k%3-1)*2.5,1.5,0),to:new T.Vector3(m.x,1.5,0),p:1})}if(cp!=null&&cp>28&&r.id==='s2')m.hx=m.x=22}}
function arrive(r){const b=room.bk={arr:1,x:r.arrive[0],tz:r.arrive[1],z:r.arrive[1]+8.5,ready:false,b:G.sprite('bucketb',42,{br:1.15}),f:G.sprite('bucketf',56,{br:1.15}),ch:G.add(new T.Mesh(new T.PlaneGeometry(.07,30),new T.MeshBasicMaterial({color:0x0b1013,depthTest:false,transparent:true})))};b.ch.renderOrder=41;hero.st='ride';hero.z=b.z;hero.x=b.x;fr.snap();wait(1.2,()=>{$('#tt h1').textContent='菌　林';$('#tt').classList.add('on')});wait(4.6,()=>$('#tt').classList.remove('on'))}
function hero2(dt){const h=hero;for(const c of room.caps)if(h.vz<0&&h.air&&Math.abs(h.x-c.x)<1.2&&h.z<c.z+.72&&h.z>c.z-.1){h.vz=h.carry?6:10.4;h.sq=.9;c.v=-9;SX.boing();puff(h.x,c.z+.6,4)}
 if(R.id==='s1'){if(!h.air&&h.x>18.2)cpx=Math.max(cpx,18.8);if(!h.air&&h.z>4.4)cpx=Math.max(cpx,31);if(!h.air&&h.x>44.8)cpx=45}
 if(R.id==='s2'&&!h.air){if(h.x>28.3)cpx=Math.max(cpx,29)}if(R.id==='s3'&&!h.air&&h.x>24.8)cpx=Math.max(cpx,25.6);if(R.id==='k2'&&!h.air)for(const b of room.bud)if(b.on&&h.x>b.x+1)cpx=Math.max(cpx,b.x+1.2);if(R.exit&&h.x>R.exit&&!h.air)next()}
function world2(dt){const h=hero;if(h.st!=='end')h.lamp=(h.lamp==null?1:h.lamp)+((lamp?1:0)-(h.lamp==null?1:h.lamp))*Math.min(1,dt*9);
 const b=room.bk;if(b&&b.arr){b.z=Math.max(b.tz,b.z-dt*Math.min(2,.25+(b.z-b.tz)*.9));if(b.z<=b.tz+.02){b.arr=0;h.st='run';h.hx=0;h.air=true;SX.thud(.5);puff(b.x,0,8);cam.sh=.08}}
 for(const c of room.caps){c.v+=(-c.q*240-c.v*9)*dt;c.q+=c.v*dt;c.s.at(c.x,c.z);c.s.scale.set(1-c.q*.35,1+c.q*.8,1)}
 // 亮着的东西
 const o=room.orb,L=[];if(lamp&&h.st==='run')L.push({x:h.x+h.dir*.3,z:h.z,me:1});if(o&&o.lit)L.push({x:o.x,z:o.z,me:h.carry,jar:!h.carry});
 if(o){const g=(o.g=(o.g||0)+((o.lit?1:0)-(o.g||0))*Math.min(1,dt*3))*(1+.05*Math.sin(time*7));o.ring.position.set(o.x,V(o.z)+.35,0);o.core.position.set(o.x,V(o.z)+.33,0);o.ring.material.opacity=.42*g;o.core.material.opacity=.85*g;const p=G.cs(o.x,-.5,o.z+.4);G.U.L1.value.copy(p);G.U.I1.value=g*1.5}
 for(const f of room.fro){const lit=L.some(l=>l.x>f.a-2.7&&l.x<f.b+1.4&&Math.abs(l.z-f.z)<3);if(lit){if(f.o<.05)SX.leaf();f.h=4.2;f.o=Math.min(1,f.o+dt*1.05)}else{f.h-=dt;if(f.h<0){if(f.o>=1)SX.leaf(.7);f.o=Math.max(0,f.o-dt*.55)}}const e=sm(0,1,f.o),w=f.h>0&&f.h<1&&!lit?Math.sin(time*26)*.012:0;f.s.at(f.a-.05,f.z-.02).turn((1-e)*1.32+Math.sin(time*1.2)*.012*(1-e)+w);f.s.scale.set(mix(.42,1,e),mix(1.7,1,e),1)}
 if(room.old)room.old.s.at(17.02,25.62).turn(Math.sin(time*.9)*.06);if(room.mo)mothUpd(dt,L)}
// 扑灯的：只朝光来；没光了在原地摸一会儿，再慢慢挂回去
function mothUpd(dt,L){const m=room.mo,h=hero;m.t+=dt;if(!m.on&&h.x>R.wakeat){m.on=1;SX.moan(1);if(lamp)$('#bl').classList.add('hint')}
 if(R.id==='s2')m.hx=h.x>29.5?31:20;let tx=m.hx+Math.sin(time*.35)*.8,tz=m.hz+Math.sin(time*.8)*.25,sp=1.3;
 if(m.cl){if(h.st==='end'){tx=m.ex;tz=m.ez;sp=m.es}else{if(!m.go&&h.z>2.8){m.go=1;m.z=h.z-8;SX.moan(1.3);SX.song(R.id==='r4'?'flee':'climb',.7)}if(m.go&&h.st==='run'){const gap=h.z-m.z;/* 按最后踩到的那一层算，弹在半空不会把它一下子引上来 */if(!h.air||h.vz>8)m.gz=h.z;m.z+=dt*cl(.95+((m.gz||h.z)-m.z-4.8)*.5,.42,2.4);m.x+=(h.x-m.x)*Math.min(1,dt*1.1);if(gap<1.35&&Math.abs(h.x-m.x)<2.6)hurt();m.dg=cl(1.3-gap/6,0,.95)}tx=m.x;tz=m.z;sp=0}G.U.sat.value=Math.min(G.U.sat.value,1-.97*sm(3,21.5,h.z))}
 else if(m.on){let best=null,bd=14;for(const l of L){const d=Math.abs(l.x-m.x)*(l.jar?.45:1);if(d<bd){bd=d;best=l}}
  if(best&&h.st==='run'){m.lx=best.x;m.lz=best.z;m.hold=2.4;m.me=best.me;tx=best.x+(m.x>best.x?.25:-.25);tz=best.z+2.05;sp=best.jar?3.2:3.1;if(best.me&&Math.abs(m.x-h.x)<.95&&Math.abs(m.z-1.1-h.z)<1.7){m.near+=dt;if(m.near>.28)hurt()}else m.near=0}
  else if(m.hold>0){m.hold-=dt;tx=m.lx+Math.sin(m.t*1.9)*1.3;tz=m.lz+2.15+Math.sin(m.t*3.1)*.12;sp=1.7}
  const d=Math.hypot(m.x-h.x,(m.z-1.1-h.z)*.7);if(h.st==='run'&&d<1.05&&!h.quiet&&(Math.abs(h.vx)>1.7||h.air))hurt();m.dg=cl(1.15-d/6.5,0,.95)}
 if(h.st==='grab'&&!m.cl){tx=h.x;tz=h.z+1.35;sp=7}
 if(sp){const dx=tx-m.x,dz=tz-m.z,k=Math.hypot(dx,dz)||1,v=Math.min(sp,k*2.6);m.vx+=(dx/k*v-m.vx)*Math.min(1,dt*4.5);m.vz+=(dz/k*v-m.vz)*Math.min(1,dt*4.5);m.x+=m.vx*dt;m.z+=m.vz*dt}else m.vx*=.95;
 m.fl=(m.fl||0)-dt;const d=Math.abs(m.x-h.x)+Math.abs(m.z-h.z)*.5;if(m.fl<0&&(m.on||m.go)&&d<14){m.fl=mix(.5,1.5,cl(d/12,0,1))+Math.random()*.4;SX.flut(cl(1.05-d/13,.06,.85))}
 const sh=m.dg>.6?.03:.01;m.s.at(m.x+Math.sin(time*37)*sh,m.z+Math.sin(time*2.3)*.06).turn(cl(-m.vx*.05,-.22,.22)+Math.sin(time*1.4)*.03);m.s.scale.set(1+.02*Math.sin(time*9),1+.03*Math.sin(time*2.3),1);{/* 翅膀：平时慢慢开合，扑过来就抖 */const v=Math.hypot(m.vx,m.vz),fq=2.1+v*1.6+(m.dg>.6?9:0);m.wp=(m.wp||0)+dt*fq;const k=.5+.5*Math.sin(m.wp);m.w.at(m.x,m.z+Math.sin(time*2.3)*.06+.03).turn(m.s.rotation.z*.6);m.w.scale.set(mix(.80,1.06,k),mix(1.03,.97,k),1)}
 for(const g of m.legs){const s=g.k%2?1:-1,a=Math.floor(g.k/2),wx=m.x+s*(1.7+a*1.05)+m.vx*.35;let wz=m.cl?m.z+[-1.6,.6,2.3][a]:(()=>{const t=top(wx,3,.1);return t<-50?-3:t})();const wy=m.cl?1.2:(g.k<3?1.9:.9),fx=m.cl?(s>0?cl(wx+1.6,m.x+1.5,19):cl(wx-1.6,1,m.x-1.5)):wx;if(g.p>=1&&Math.hypot(fx-g.f.x,wz-g.f.z)>(m.cl?1.5:1.25)&&(m.st||0)<time){g.p=0;m.st=time+.085;g.to.set(fx,wy,wz);g.fr=g.f.clone()}if(g.p<1){g.p=Math.min(1,g.p+dt*5.5);g.f.lerpVectors(g.fr,g.to,sm(0,1,g.p));g.f.z+=Math.sin(g.p*Math.PI)*.7;if(g.p>=1&&d<9)SX.step('stone',.5*(1-d/9))}
  const rx=m.x+s*.55,rz=m.z+.1-a*.25,kx=(rx+g.f.x)/2+s*.55,kz=Math.max(rz,g.f.z)+1.5+a*.35-(m.cl?.7:0);for(let i=0;i<16;i++){const u=i/15,p=g.t.pts[i],q=1-u;p.set(q*q*rx+2*q*u*kx+u*u*g.f.x,q*q*.4+2*q*u*(.9)+u*u*g.f.y,q*q*rz+2*q*u*(kz+.9)+u*u*g.f.z)}g.t.upd(u=>.085*(1-.55*u)+.05*Math.exp(-Math.pow((u-.5)*14,2)))}}
// 顶上：旧灯笼。灯还亮着，可是没颜色了，它看不见了
function ending2(){const h=hero,m=room.mo;room.old.got=1;h.st='end';h.t=0;h.vx=0;SX.song('mute',3);$('#ui').classList.add('off');if(m){m.go=1;m.x=12.5;m.z=Math.max(m.z,17.5);m.ex=14.6;m.ez=24.6;m.es=1.9}}
function end2(dt){const h=hero,m=room.mo,t=h.t+=dt;h.quiet=false;h.lamp=1;h.lift=t<3.4?sm(.2,1.2,t)*.9:Math.max(0,(h.lift||0)-dt);h.hx=t<3.2?-.28*sm(.3,1.2,t):t<8?.02:-.02;h.look=t<3.4?2.2:t<9.4?-.85:.1;h.fear=t>3.4&&t<8.5;m.dg=t<7?.75*sm(2,4,t):.75*(1-sm(7,8.6,t));if(t>5.2&&!m.a1){m.a1=1;SX.moan(.8)}if(t>7.6){m.ex=11;m.ez=14;m.es=1.5}if(t>3.6&&t<7.6){h.sq=Math.max(h.sq,.35+.05*Math.sin(t*24))}if(t>10.4)h.hx=.22*sm(10.4,11.4,t);if(t>13.4&&!h.fin){h.fin=1;fadeTo=1;fadeS=.8;wait(1.7,()=>finish('第二层 完','它的颜色，也留下了',11))}}
// 结尾：够到那条旧围巾，喊了一声，什么也没有
function ending(){const h=hero;room.sc.got=1;h.st='end';h.t=0;h.vx=0;$('#ui').classList.add('off')}
function endUpd(dt){const h=hero,t=h.t+=dt;h.quiet=false;h.lift=t<3?sm(.2,1.2,t)*.9:Math.max(0,h.lift-dt);h.hx=t<4?-.30*sm(.3,1.4,t):-.30*(1-sm(4,5,t));h.look=t<4.6?2.3:t<5.6?.9:.15;h.mouth=0;for(const[a,b]of[[6.0,7.3],[8.1,9.8]])if(t>a&&t<b){h.mouth=.95;h.hx=-.22;h.k=(h.k||0)-dt;if(h.k<0){h.k=.3;const m=G.glow(.4,[.42,.55,.6],.4,70);G.add(m);m.position.set(h.x,V(h.z+1),0);(room.wv=room.wv||[]).push({m,r:.4,t:1})}}(room.wv||[]).forEach(w=>{w.t-=dt*.8;w.r+=dt*2.6;w.m.scale.set(w.r*2,w.r*2,1);w.m.material.opacity=Math.max(0,w.t)*.22});
 if(t>10.6)h.lamp=Math.max(0,1-(t-10.6)/2.2);if(t>12.4&&!h.fin){h.fin=1;fadeTo=1;fadeS=.8;wait(1.6,()=>finish('第一层 完','它的声音，留在这儿了',6))}}
const camY=()=>{const b=room.bk,z=b&&b.go?b.z-.6:hero.st==='grab'||hero.st==='dead'?cam.gz:(cam.gz=hero.air?mix(cam.gz==null?hero.z:cam.gz,hero.z,.05):hero.z);return b&&b.go?V(z)+1.4:cl(V(z)+1.75,R.v0+G.VH/2,R.v0+R.h-G.VH/2)};
// ---------- 解谜：钟室、染坊 ----------
// 颜色：红 1 黄 2 蓝 4，加起来就是兑出来的；三样都有就脏了
const DYE={0:[1,.56,.24],1:[1,.27,.17],2:[1,.80,.32],4:[.28,.50,1],3:[1,.47,.14],5:[.68,.34,1],6:[.42,.90,.38],7:[.42,.34,.26]};
const BUD={1:[.80,.26,.21],3:[.88,.50,.22],5:[.54,.38,.74],6:[.40,.62,.33]};
function buildK(r){
 if(r.drape){room.drp={x:r.drape[0],z:r.drape[1],y:0,s:G.sprite('drape',42.5,{br:1.2})}}
 if(r.bells){room.seq=0;room.bel=r.bells.map(b=>({x:b[0],k:b[1],o:b[2],a:0,v:0,lit:0,s:G.sprite('bel',43.5,{br:1.2}),f:[-.42,-.14,.14,.42].slice(0,b[2]).map((d,i)=>{const g=G.glow(.30,[1,.62,.26],0,44),c=G.glow(.07,[1,.92,.7],0,44.1);G.add(g);G.add(c);return{g,c,d,i}})}))}
 if(r.buds){room.bud=r.buds.map(b=>({x:b[0],c:b[1],t:0,o:0,on:false,s:G.sprite('budc',46.8,{br:1.02,tint:BUD[b[1]]}),n:G.sprite('budo',44.5,{br:.95,tint:BUD[b[1]].map(v=>v*.82)})}));room.bud.forEach(b=>b.n.m.uniforms.al.value=0)}}
function ring(){const h=hero,b=room.bel.find(b=>near(b,.95));if(!b||b.cd>0)return;b.cd=.55;b.v=h.dir*4.2;h.lift=.8;const good=b.o===room.seq+1;SX.gong(b.k,good);const ham=room.ham&&room.ham.on;if(!ham&&room.eye){alert+=.62;room.eye.lx=h.x;room.eye.wake=1.4}cam.sh=Math.max(cam.sh,.04*b.k);
 if(good){b.lit=1;room.seq++;if(room.seq===3)wait(.9,()=>{SX.stone();room.dr.go=1;cam.sh=.06})}else if(room.seq||!b.lit){room.seq=0;room.bel.forEach(q=>q.lit=0);wait(.18,()=>SX.puffo())}}
function dip(){const h=hero,v=R.vats.find(v=>Math.abs(h.x-v[0])<1.05&&Math.abs(h.z-v[1])<.5);if(!v)return;const was=room.dye;room.dye=v[2]?was|v[2]:0;h.lift=0;h.sq=.7;h.dir=Math.sign(v[0]-h.x)||h.dir;SX.dip(room.dye===7);for(let i=0;i<9;i++){const c=DYE[v[2]],m=G.glow(.09+Math.random()*.08,v[2]?c:[.6,.75,.85],.9,59);G.add(m);puffs.push({m,x:v[0]+(Math.random()-.5)*.8,y:V(v[1]+.9),vx:(Math.random()-.5)*2.4,vy:1.2+Math.random()*1.6,t:.8})}}
function worldK(dt){const h=hero;
 {const c=DYE[room.dye||0],t=fr.tint||(fr.tint=[...DYE[0]]);for(let i=0;i<3;i++)t[i]+=(c[i]-t[i])*Math.min(1,dt*7)}
 const d=room.drp;if(d){if(d.got){d.v=(d.v||0)+dt*9;d.y=Math.min(d.z-.1,d.y+d.v*dt)}const k=d.y/(d.z-.1);d.s.at(d.x,d.z-d.y).turn(Math.sin(time*.9)*.008+(d.got?.10*Math.sin(k*5):0));d.s.scale.set(1+.12*k,1-.90*k,1);d.s.m.uniforms.al.value=1-.25*k}
 for(const b of room.bel||[]){b.cd=(b.cd||0)-dt;b.v+=(-b.a*30-b.v*1.5)*dt;b.a+=b.v*dt;b.s.at(b.x,3.55).turn(b.a*.16);b.s.scale.set(b.k,b.k,1);for(const q of b.f){q.o=(q.o||0)+((b.lit?1:0)-(q.o||0))*Math.min(1,dt*6);const f=q.o*(1+.18*Math.sin(time*11+q.i*2+b.x)),y=V(.52+.05*(q.i%2));q.g.position.set(b.x+q.d*1.1,y,0);q.c.position.set(b.x+q.d*1.1,y,0);q.g.material.opacity=.6*f;q.c.material.opacity=f}}
 for(const b of room.bud||[]){const near_=lamp&&h.st==='run'&&Math.abs(h.x-b.x)<2.7&&h.z<2.6;if(near_&&!b.on){if(room.dye===b.c){b.t+=dt;if(b.t>.55){b.on=true;SX.bloom();for(let i=0;i<14;i++){const m=G.glow(.08+Math.random()*.1,BUD[b.c].map(v=>v*.7),.9,59);G.add(m);puffs.push({m,x:b.x+(Math.random()-.5)*1.4,y:V(Math.random()*3.6),vx:(Math.random()-.5)*2,vy:.4+Math.random(),t:1.3})}}}else{b.t=0;if(Math.abs(h.x-b.x)<1.7){b.w=(b.w||0)-dt;if(b.w<0){b.w=1.5;SX.leaf(.35)}b.j=1}}}b.j=Math.max(0,(b.j||0)-dt*2);
  b.o+=((b.on?1:0)-b.o)*Math.min(1,dt*3.2);const g=!b.on&&near_&&room.dye===b.c?b.t/.55:0;b.s.at(b.x,0).turn(Math.sin(time*30)*.007*b.j);b.s.scale.set(1+.10*g,1+.02*g,1);b.s.m.uniforms.al.value=1-sm(.15,.8,b.o);b.n.at(b.x,0);b.n.scale.set(mix(.55,1,sm(0,1,b.o)),mix(.8,1,sm(0,1,b.o)),1);b.n.m.uniforms.al.value=sm(0,.5,b.o)}
 birds(dt)}
// 远处飞过去的：第一层是鸟，第二层是一闪一闪的小蛾子
let bd=[];function mkBirds(){bd=[];if(R.id==='s4')return;const n=R.L>1?7:9;for(let i=0;i<n;i++){const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(new Float32Array(R.L>1?18:27),3));const m=new T.Mesh(ge,new T.MeshBasicMaterial({color:R.L>1?0xbfae8a:0x0c1419,transparent:true,opacity:R.L>1?.7:.62,depthTest:false,side:2}));m.frustumCulled=false;m.renderOrder=R.L>1?33:8;G.add(m);bd.push({m,x:Math.random()*4+(i%5)*.7,y:Math.random()*1.5+(i%3)*.4,p:Math.random()*9,k:R.L>1?.10+Math.random()*.07:.16+Math.random()*.10,g:Math.floor(i/5)})}}
function birds(dt){for(const b of bd){const a=b.m.geometry.attributes.position;let X,Y,w;if(R.L>1){X=cam.x+Math.sin(time*.23+b.p)*8+Math.sin(time*1.7+b.p*3)*.5;Y=cam.y+1.2+Math.sin(time*.31+b.p*2)*2.2+Math.sin(time*2.3+b.p)*.3;w=Math.sin(time*21+b.p);a.setXYZ(0,X,Y,0);a.setXYZ(1,X-b.k*(.5+.5*Math.abs(w)),Y+b.k*.8,0);a.setXYZ(2,X-b.k*.6,Y-b.k*.4,0);a.setXYZ(3,X,Y,0);a.setXYZ(4,X+b.k*(.5+.5*Math.abs(w)),Y+b.k*.8,0);a.setXYZ(5,X+b.k*.6,Y-b.k*.4,0)}
  else{const L=46,sp=b.g?-1.1:1.5,t=time*sp+b.g*19;X=cam.x+(((t+b.x)%L)+L)%L-L/2;Y=cam.y+1.6+b.g*.9+b.y*.5+Math.sin(time*.5+b.x)*.25;w=Math.sin(time*6.5+b.p)*.7;const k=b.k,s=Math.sign(sp);a.setXYZ(0,X+k*.5*s,Y,0);a.setXYZ(1,X-k*.5*s,Y+.02,0);a.setXYZ(2,X-k*.3*s,Y+k*1.5*w+.06,0);a.setXYZ(3,X+k*.5*s,Y,0);a.setXYZ(4,X-k*.3*s,Y+k*1.5*w+.06,0);a.setXYZ(5,X-k*1.1*s,Y+k*1.1*w,0);a.setXYZ(6,X+k*.5*s,Y,0);a.setXYZ(7,X-k*.5*s,Y-.03,0);a.setXYZ(8,X-k*.6*s,Y+.03,0)}a.needsUpdate=true}}
// ---------- 主循环 ----------
let last=0,slow=0,frames=0;
function step(dt){time+=dt;G.U.t.value=time;readIn();if(mode==='play'||mode==='wait'){q.forEach(e=>e[0]-=dt);const d=q.filter(e=>e[0]<=0);q=q.filter(e=>e[0]>0);d.forEach(e=>e[1]());if(mode==='load')return;heroUpd(dt);world(dt);floaty(dt);const la=hero.st==='end'?0:room.ch&&room.ch.on?.2:hero.dir*1.3+hero.vx*.28;cam.la=(cam.la||0)+(la-(cam.la||0))*Math.min(1,dt*1.5);let tx=cl(hero.x+cam.la,G.hw,R.w-G.hw);if(room.bk&&room.bk.ride)tx=cl(room.bk.x-1.5,G.hw,R.w-G.hw);cam.x+=(tx-cam.x)*Math.min(1,dt*3.4);cam.y+=(camY()-cam.y)*Math.min(1,dt*(room.bk&&room.bk.go?5:3));if(hero.st==='run'){const v=V(hero.z);cam.y=cl(cam.y,Math.max(R.v0+G.VH/2,v-1.6),Math.min(R.v0+R.h-G.VH/2,v+2.9))}cam.sh=Math.max(0,cam.sh-dt*.5);G.U.low.value=V(room.bk&&room.bk.go?-2:cl(hero.z,-1,5));fr.upd(hero,dt);SX.set(mute*(1-.7*fade),cut);SX.danger(danger)}
 fade+=cl(fadeTo-fade,-dt*fadeS,dt*fadeS);G.post.fade.value=fade;G.post.dan.value=danger*.55*(1+.12*Math.sin(time*9))}
function draw(){if(mode==='play'||mode==='wait'||mode==='title'){const s=cam.sh;G.draw(cam.x,cam.y,s?Math.sin(time*61)*s:0,s?Math.cos(time*47)*s:0)}}
function loop(t){requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(window.HOLD)return;if(dt>.026){step(dt/2);step(dt/2)}else step(dt);draw();if(mode==='play'&&document.visibilityState==='visible'){frames++;if(dt>.034)slow++;if(frames>150){if(slow>75&&(fit.k||1)>.55){fit.k=(fit.k||1)*.82;fit()}frames=slow=0}}}
async function start(){if(mode!=='title')return;mode='load';$('#ti').classList.add('off');fadeTo=1;let i=0;try{i=JSON.parse(localStorage.getItem(SAVE)||'{}').i||0}catch(e){}const m=/r=(\d+)/.exec(location.search);if(m)i=+m[1]-1;$('#ui').classList.remove('off');await load(i)}
const _l=load;load=async function(i,cp){fade=1;fadeTo=1;await _l(i,cp);};
async function boot(){stage=$('#stage');G.init($('#cv'));fit();input();D=await(window.RJ?RJ:fetch('rooms.json').then(r=>r.json()));await G.props();fr=G.frog();fr.vis=false;$('#ti').classList.add('rdy');mode='title';requestAnimationFrame(loop);
 $('#en').addEventListener('click',()=>{if(!$('#en').classList.contains('on')||mode==='load')return;$('#en').classList.remove('on');$('#ui').classList.remove('off');if(room.w3)room.w3.forEach(G.rem);load(nextI)})}
window.GM={get h(){return hero},get r(){return room},get cam(){return cam},I,step,draw,load:(i,c)=>load(i,c),get mode(){return mode},start,get lamp(){return lamp},togg,get al(){return alert},set al(v){alert=v},get fade(){return fade},set fade(v){fade=fadeTo=v},keys};
boot().catch(e=>{$('#ti').innerHTML='<p>没加载出来，刷新一下</p>';console.error(e)})})();
