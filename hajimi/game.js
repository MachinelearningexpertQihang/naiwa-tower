/* ===================== 引擎：横屏、镜头、时间、特效 ===================== */
const $=s=>document.querySelector(s),app=$("#app"),ui=$("#ui"),fxl=$("#fx");let W=800,H=400,EM=10,ROT=false,PR=1;
const R=new THREE.WebGLRenderer({canvas:$("#cv"),antialias:true,powerPreference:"high-performance",preserveDrawingBuffer:!!window.__shot});window.HJ_AA=R.capabilities.isWebGL2&&R.getContext().getContextAttributes().antialias;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(32,2,.1,200);/* 1.2：以前最多只画到 1.75 倍，三倍屏的手机放大一看就糊。按像素总数封顶，小屏能到 2.6 */const PRM=()=>Math.min(devicePixelRatio||1,2.25,Math.sqrt(1.75e6/(innerWidth*innerHeight)));/* 这台手机上次降到多少，这次直接从那儿开始，不用再卡两秒 */PR=Math.max(1,PRM());try{const q=+localStorage.getItem("hj_pr");if(q>=1.4&&q<PR)PR=q}catch(e){}R.shadowMap.autoUpdate=false;let shF=0;
function size(){const w=innerWidth,h=innerHeight;ROT=h>w;W=ROT?h:w;H=ROT?w:h;/* 竖着拿：画面左边是手机顶，让出状态栏和 B站 按钮；真横屏：右上角让出胶囊 */const sf=window.SAFE?SAFE().t:0,sl=ROT?Math.max(0,sf-14):0,sr=!ROT&&window.toy&&h<520?84:0;EM=Math.min(H/40,(W-sl-sr)/72);app.style.setProperty("--sl",sl+"px");app.style.setProperty("--sr",sr+"px");app.style.width=W+"px";app.style.height=H+"px";app.style.fontSize=EM+"px";app.style.transform=`translate(-50%,-50%)${ROT?" rotate(90deg)":""}`;app.classList.toggle("rot",ROT);R.setPixelRatio(PR);R.setSize(W,H,false);puF();C.aspect=W/H;C.updateProjectionMatrix()}
/* 离镜头 1 米的地方，1 米占多少像素：毛的粗细按这个定 */function puF(){LIT.pu.value=H*PR/(2*Math.tan(C.fov*Math.PI/360))}
addEventListener("resize",size);addEventListener("orientationchange",()=>setTimeout(size,200));
app.addEventListener("scroll",()=>{app.scrollLeft=app.scrollTop=0});
/* 屏幕上的点 → 横屏里的点 */
const XY=e=>{const x=e.clientX-innerWidth/2,y=e.clientY-innerHeight/2;return ROT?[y+W/2,-x+H/2]:[x+W/2,y+H/2]},_pv=V3(),scr=v=>{_pv.copy(v).project(C);return[(_pv.x*.5+.5)*W,(-_pv.y*.5+.5)*H]};
/* 时间：打中会顿一下；慢动作 */
let gt=0,stopT=0,slow=1,slowT=0,JOBS=[];const wait=s=>new Promise(r=>JOBS.push({t:gt+s,r})),tw=(d,f,e=x=>x)=>new Promise(r=>JOBS.push({t0:gt,d,f,e,r}));
const eo=x=>1-(1-x)*(1-x),ei=x=>x*x,eb=x=>{const c=2.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},rand=(a,b)=>a+Math.random()*(b-a);
/* 镜头 */
const cam={p:V3(-1,1.7,7),l:V3(0,1,0),f:32,r:0,P:V3(-1,1.7,7),L:V3(0,1,0),F:32,Rr:0,k:5,sh:0,dr:.5,go(p,l,f=32,k=5,r=0){this.P.set(...p);this.L.set(...l);this.F=f;this.k=k;this.Rr=r;if(k>90){this.p.copy(this.P);this.l.copy(this.L);this.f=f;this.r=r}},tick(d){const k=1-Math.exp(-this.k*d);this.p.lerp(this.P,k);this.l.lerp(this.L,k);this.f+=(this.F-this.f)*k;this.r+=(this.Rr-this.r)*k;this.sh*=Math.exp(-7*d);C.position.copy(this.p);C.position.x+=Math.sin(gt*.5)*.09*this.dr;C.position.y+=Math.sin(gt*.8)*.04*this.dr;if(C.position.y<.25)C.position.y=.25;C.lookAt(this.l);C.rotateZ(this.r+Math.sin(gt*51)*this.sh*.05);C.position.x+=Math.sin(gt*77)*this.sh*.12;C.position.y+=Math.cos(gt*63)*this.sh*.12;if(Math.abs(C.fov-this.f)>.01){C.fov=this.f;C.updateProjectionMatrix();puF()}}};
/* 星星、烟、毛 */
const FXT={};{const t=(k,f)=>FXT[k]=TX(128,128,f);t("star",c=>{c.translate(64,64);c.beginPath();for(let i=0;i<10;i++){const r=i%2?24:56,a=i*Math.PI/5-1.57;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fillStyle="#ffd21a";c.strokeStyle="#17120d";c.lineWidth=9;c.lineJoin="round";c.stroke();c.fill()});t("puff",c=>{for(const[x,y,r]of[[64,66,38],[36,72,24],[92,72,24],[52,44,24],[80,46,22]]){c.fillStyle="#fff6e4";c.beginPath();c.arc(x,y,r,0,7);c.fill()}});t("bang",c=>{c.translate(64,64);const g=(k,col)=>{c.beginPath();for(let i=0;i<22;i++){const r=(i%2?30:46+((i*7)%5)*4)*k,a=i*Math.PI/11;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.fillStyle=col;c.fill()};g(1,"#17120d");g(.88,"#ff4f6d");g(.66,"#ffc21a");g(.4,"#fff")});t("fur",c=>{c.strokeStyle="#fff";c.lineWidth=5;c.lineCap="round";for(let i=0;i<7;i++){c.beginPath();c.moveTo(40+i*8,100);c.quadraticCurveTo(30+i*10,60,44+i*9,24);c.stroke()}});t("heart",c=>{c.fillStyle="#ff4f8d";c.strokeStyle="#17120d";c.lineWidth=8;c.beginPath();c.moveTo(64,108);c.bezierCurveTo(-10,58,26,6,64,40);c.bezierCurveTo(102,6,138,58,64,108);c.stroke();c.fill()});t("z",c=>{c.font="900 100px HJM";c.fillStyle="#fff";c.textAlign="center";c.fillText("?",64,100)})}
/* 临时东西都放这儿，换场景一次清掉 */const TMP=new THREE.Group();S.add(TMP);
const PT=[];function spark(k,v,n=6,o={}){for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:FXT[k],transparent:true,depthTest:!o.top,depthWrite:false,fog:false,color:o.c||0xffffff}));s.renderOrder=60;s.position.copy(v);const a=rand(0,6.28),e=rand(.2,1)*(o.v||4);S.add(s);PT.push({s,v:V3(Math.cos(a)*e,Math.sin(a)*e*(o.up?.4:1)+(o.up||1.2),rand(-1,1)*e*.4),t:0,l:rand(.7,1.1)*(o.l||.55),z:rand(.7,1.2)*(o.z||.3),g:o.g==null?9:o.g,gr:o.gr||0,w:rand(-6,6)})}}
const spT=d=>{for(let i=PT.length-1;i>=0;i--){const p=PT[i];p.t+=d;const u=p.t/p.l;if(u>=1){S.remove(p.s);p.s.material.dispose();PT.splice(i,1);continue}p.v.y-=p.g*d;p.s.position.addScaledVector(p.v,d);p.s.scale.setScalar(p.z*(1+p.gr*u)*(u<.12?u/.12:1));p.s.material.rotation+=p.w*d;p.s.material.opacity=u>.6?(1-u)/.4:1}};
/* 重击那一瞬间：黑白速度线闪一下 */
let imT=0;function imp(v,k){const e=$("#imp"),[x,y]=scr(v);e.style.setProperty("--x",x+"px");e.style.setProperty("--y",y+"px");e.className=k>1.9?"on b":"on";clearTimeout(imT);imT=setTimeout(()=>e.className="",k>1.9?170:110)}
/* 字：跟着猫的位置炸出来 */
function word(t,v,o={}){const e=document.createElement("div");e.className="wd "+(o.c||"");e.textContent=t;const[x,y]=v.isVector3?scr(v):v;const L=[...t].length*(o.z||6)*EM*.55;e.style.left=cl(x+(o.dx||0)*EM,L+EM,W-L-EM)+"px";e.style.top=cl(y+(o.dy||0)*EM,4*EM,H-4*EM)+"px";e.style.fontSize=(o.z||6)*EM+"px";e.style.setProperty("--r",(o.r==null?rand(-14,14):o.r)+"deg");e.style.animationDuration=(o.l||.75)+"s";fxl.append(e);setTimeout(()=>e.remove(),(o.l||.75)*1000)}
/* ---------- 一只会打架的猫 ---------- */
const UP=o=>Object.assign(POSE.up(),o||{});
class Ft{
 constructor(look,st,o={}){this.st=st;this.c=look.truck?new Truck():new Cat(look,muz(st.mus),{layers:o.layers||12,H:o.H||.0165});this.c.lod(PR>1.6?1:2);this.g=this.c.g;this.side=o.side||1;this.pose="up";this.rate=11;this.face=["open","w"];this.ph=Math.random()*9;this.mx=this.hp=0;S.add(this.g)}
 home(x,z,yaw){this.hx=x;this.hz=z;this.yaw=yaw;this.g.position.set(x,0,z);this.g.rotation.set(0,yaw,0)}
 get sz(){return this.c.look.sz}get fx(){return Math.sin(this.yaw)}get fz(){return Math.cos(this.yaw)}
 head(o=V3()){return this.c.at("head",o)}
 mood(e,m,t){this.fc=[e,m];this.ft=t?gt+t:1e9}
 set(p,rate=16){this.want=p;this.rate=rate}
 idle(k="up"){this.want=null;this.pose=k;this.rate=9;this.g.rotation.set(0,this.yaw,0);this.c.pan=0}
 tick(d){let p=this.want;const t=gt+this.ph;if(!p){if(this.pose==="up"){const b=Math.sin(t*5.2),q=Math.sin(t*2.6);p=UP({hp:[q*.03,-.20+Math.abs(b)*.045,.02],L:[.18,1.08+b*.07,.22+q*.08],R:[-.16,1.0-b*.07,.24-q*.08],pl:-.6,pr:-.6,ry:q*.07})}else if(this.pose==="low"){/* 快没血：喘 */const b=Math.sin(t*6);p=UP({hp:[0,-.32+b*.02,.02],rx:-.86,L:[.16,.72+b*.05,.42],R:[-.16,.66+b*.05,.40],pl:.5,pr:.5,ea:.7,hd:[.7,0,.12],nk:[.3,0,0]})}else p=POSE[this.pose]();if(this.pose==="sit"){p.hd[1]+=Math.sin(t*.7)*.16;p.hd[2]+=Math.sin(t*.45)*.07}}
  if(this.fc&&gt>this.ft)this.fc=null;const f=this.fc||this.face;this.c.expr(f[0],f[1]);this.c.pose(p,d,this.rate);this.c.dist&&this.c.dist(C.position.distanceTo(this.g.position),this.sz)}
 kill(){S.remove(this.g);this.c.free()}
}
/* 冲过去：四脚狂奔 */
async function dash(a,x,z,t=.24,hop=.3){const p=a.g.position,x0=p.x,z0=p.z;AU.whoosh(1.2);spark("puff",V3(x0,.15,z0),4,{v:1.6,up:.6,g:1,z:.4,l:.4});a.set(UP({rx:-.55,hp:[0,-.22,.1],L:[.12,.55,.95],R:[-.12,.75,.85],fl:[.14,.12,-1.0],fr:[-.14,.2,-.8],hd:[.35,0,0],nk:[.2,0,0],ea:.8}),26);await tw(t,u=>{p.x=lerp(x0,x,u);p.z=lerp(z0,z,u);p.y=Math.sin(u*Math.PI)*hop},eo);p.y=0}
async function back(a,t=.3){const p=a.g.position;if(Math.hypot(p.x-a.hx,p.z-a.hz)>.05){const x0=p.x,z0=p.z;a.set(UP({rx:-1.3,L:[.3,1.3,.1],R:[-.3,1.3,.1]}),20);await tw(t,u=>{p.x=lerp(x0,a.hx,u);p.z=lerp(z0,a.hz,u);p.y=Math.sin(u*Math.PI)*.7},x=>x);p.y=0;a.c.sqv-=2.2;AU.play("thud0",.5)}a.idle(a.hp<a.mx*.28?"low":"up")}
const reach=(a,b,k=1)=>{const d=(.46*a.sz+.44*b.sz)*k+.10,dx=b.g.position.x-a.hx,dz=b.g.position.z-a.hz,l=Math.hypot(dx,dz)||1;return[b.g.position.x-dx/l*d,b.g.position.z-dz/l*d]};
const hy=(a,b)=>cl(b.head().y/a.sz,.45,1.85);
/* 打中：脸飞、身子扁、顿一下、出字、掉血 */
function smash(a,b,dmg,o={}){dmg=Math.max(1,Math.round(dmg));const k=o.k||1,h=b.head();b.hp=Math.max(0,b.hp-dmg);if(F&&b===F.A&&!o.quiet)F.hurtN=(F.hurtN||0)+1;const s=o.s||1,v=V3(a.fx*1.6*k+a.fz*s*5.4*k,o.vy==null?1.6*k:o.vy,a.fz*1.6*k-a.fx*s*5.4*k);b.c.smack(v,(o.sq==null?13:o.sq)*k,s*13*k);b.c.sqv+=o.bs==null?2.2*k:o.bs;b.c.u.hurt.value=.5;b.mood("hurt",P(["o","a","flat"]),.42);b.set(UP({ry:s*.5,rx:-1.0,L:[.42,1.25,.05],R:[-.42,1.05,.1],hd:[.4,s*.7,s*.3],ea:1,tw:1,ts:14}),24);
 stopT=o.stop||.055*k;cam.sh=Math.max(cam.sh,.5*k);if(!o.quiet)spark("bang",h,1,{v:0,up:0,g:0,z:1.1*k,l:.2,top:1});spark("star",h,4+k*3|0,{v:4.5*k,z:.26});spark("fur",h,3,{v:2.6,g:3,z:.24,c:b.c.look.c0,l:.9});AU.hit(k,o.quiet);if(k>1.05)AU.boing(rand(.8,1.4),.08+.05*k);if(k>1.5&&!o.quiet)imp(h,k);if(Math.random()<.6)AU.yelp();
 if(o.crit)crit(h,o.crit);if(o.w||k>1.3)word(o.w||P(["啪","邦","啪叽","Duang","砰"]),h,{c:"y",z:5+k*2.2,dx:s*6,dy:-4});word(String(dmg),h,{c:o.crit?"n cr":"n",z:5+k*1.5+(o.crit||0)*1.5,dx:-s*4,dy:3,r:rand(-8,8),l:o.crit?1.15:.9});if(F&&a===F.A&&F.run.vm&&!o.quiet)a.hp=Math.min(a.mx,a.hp+Math.round(dmg*F.run.vm));if(k>1.4&&WD.cheer)WD.cheer();bars();return dmg}
/* 暴击：满屏闪一下金光、星星炸开、镜头推一把。v=1 连招里的，v=2 收尾和抄家伙 */
function crit(h,v=1){word("暴击",h,{c:"y ct",z:3.4+v*1.7,dx:13+v*2,dy:7,r:rand(-10,-3),l:.55+v*.2});spark("star",h.clone(),6+v*8,{v:4+v*2.4,z:.24+v*.08,l:.6});spark("bang",h.clone(),1,{v:0,up:0,g:0,z:1.3+v*.9,l:.22,top:1});AU.play("crit",.75+v*.15,1.15-v*.12);if(v>1){imp(h,2);AU.play("impact",.9)}const e=$("#cf");if(e){e.className="";void e.offsetWidth;e.className="on"+v}cam.f=Math.max(12,cam.f-1.5*v);stopT=Math.max(stopT,.05+.07*v)}
/* ---------- 卡点：圈合上时点 ---------- */
let QT=null;const rg=$("#ring");
function ring(v,T,win=.13,tip){return new Promise(r=>{QT={v,T,win,r,t:0};rg.className="on"+(tip?" t":"");rg.querySelector("b").textContent=tip||""})}
function tap(){if(MASH){MASH.n++;MASH.f&&MASH.f();return}if(!QT)return;const e=Math.abs(QT.t-QT.T);if(QT.t<QT.T*.38)return;endQ(e<QT.win*.45?2:e<QT.win?1:0)}
function endQ(q){const o=QT;QT=null;rg.className=q===2?"ok pf":q?"ok":"no";if(q===2){AU.ding();word("漂亮",o.v(),{c:"g",z:3.4,dy:-9,r:-4,l:.5})}else if(q)AU.pop(1.4);o.r(q)}
const qT=d=>{if(!QT)return;QT.t+=d;const[x,y]=scr(QT.v()),u=1-QT.t/QT.T;rg.style.transform=`translate(${x}px,${y}px)`;rg.firstChild.style.transform=`translate(-50%,-50%) scale(${Math.max(.72,1+u*2.3)})`;rg.classList.toggle("hot",Math.abs(QT.t-QT.T)<QT.win);if(QT.t>QT.T+QT.win)endQ(0)};let MASH=null;
app.addEventListener("pointerdown",e=>{if(!e.target.closest("button"))tap()});addEventListener("keydown",e=>{if((e.code==="Space"||e.code==="Enter")&&!e.repeat&&(QT||MASH)){e.preventDefault();AU.unlock();tap()}});
/* ---------- 主循环 ---------- */
let WD=null,CATS=[],hook=null,lt=0;const Qs=window.SHARP&&SHARP({get:()=>PR,set:v=>{PR=v;try{localStorage.setItem("hj_pr",v)}catch(e){}size();CATS.forEach(f=>f.c.lod(PR>1.6?1:PR>1.25?2:3))},min:1.5,step:.4,win:60});
function world(k,c=0){if(WD&&WD.k===k&&WD.c===c)return WD;if(WD)WD.free();CTN=c;WD=(k==="map"?cityMap:SCN[k])(S);WD.k=k;WD.c=c;return WD}
function step(rd){const d0=Math.min(rd,.05);if(slowT>0){slowT-=d0;if(slowT<=0)slow=1}let d=d0*slow;if(stopT>0){stopT-=d0;d*=.04}gt+=d;for(const j of JOBS.slice()){if(j.f){const u=Math.min(1,(gt-j.t0)/j.d);j.f(j.e(u));if(u<1)continue}else if(gt<j.t)continue;JOBS.splice(JOBS.indexOf(j),1);j.r()}qT(d);for(const f of CATS)f.tick(d);spT(d);WD&&WD.tick(d);cam.tick(d0);hook&&hook(d0)}
function frame(t){requestAnimationFrame(frame);if(window.__man)return;const d=(t-lt)/1000;lt=t;if(d>0&&Qs)Qs(d);step(d||.016);draw()}
/* 影子隔一帧更新一次，省一半 */function draw(){/* 地图上的影子不动，头几帧画好就不再重画 */if(WD&&WD.map?(WD.sf=(WD.sf||0)+1)<4:(shF^=1)||stopT>0)R.shadowMap.needsUpdate=true;R.render(S,C)}
const clearF=()=>{CATS.forEach(f=>f.kill());CATS=[];PT.splice(0).forEach(p=>S.remove(p.s));JOBS=[];while(TMP.children.length)TMP.remove(TMP.children[0]);QT=null;MASH=null;rg.className="";slow=1;stopT=0};
