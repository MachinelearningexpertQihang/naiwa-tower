/* ===================== 奶蛙网球 · 场地美术层 =====================
   叠在 court.js 上面：换地面贴图、给地面加反光、摆 Blender 景物、飘雪、空气感。
   court.js 一行没动；去掉这个文件（和 venuemesh.js）就回到旧场地。 */
const VEN=(()=>{
const KU={value:1},U={uT:CU.uT},b64=(b,T)=>{const a=atob(b),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return new T(u.buffer)},GC={};
function geo(k){if(GC[k])return GC[k];const m=VENMESH[k],g=new THREE.BufferGeometry(),p=b64(m.p,Int16Array),P=new Float32Array(p.length),q=b64(m.c,Uint8Array),C=new Float32Array(q.length);for(let i=0;i<p.length;i++)P[i]=p[i]*m.s;for(let i=0;i<q.length;i++)C[i]=Math.pow(q[i]/255,2.2);g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(b64(m.n,Int8Array),3,true));g.setAttribute("color",new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(b64(m.i,Uint16Array),1));return GC[k]=g}
/* 一种景物一次画完：L=[[x,y,z,转角,大小,高矮],…]；front=1 的跟着前看台走（回头镜头也有） */
const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),A4=new V3(0,1,0),P4=new V3(),S4=new V3();
function put(k,L,front,mt){const g=geo(k).clone(),m=new THREE.InstancedMesh(g,mt||new THREE.MeshLambertMaterial({vertexColors:true}),L.length);L.forEach(([x,y,z,r,s,h],i)=>{Q4.setFromAxisAngle(A4,r||0);M4.compose(P4.set(x,y,z),Q4,S4.set(s,s*(h||1),s));m.setMatrixAt(i,M4)});m.frustumCulled=false;m.castShadow=!front;m.receiveShadow=true;ST.add(m);if(front)toBack(m);return m}
function toBack(m){FRONT.push(m);let c;if(m.isInstancedMesh){c=new THREE.InstancedMesh(m.geometry,m.material,m.count);c.instanceMatrix=m.instanceMatrix}else c=new THREE.Mesh(m.geometry,m.material);c.frustumCulled=false;BACK.add(c)}
/* ---------- 反光：开场给后看台拍一张小图，地面按视线去里面取色 ---------- */
let RT=null;const RX=17,RY=17;
function snap(){if(!RT){RT=new THREE.WebGLRenderTarget(512,256,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});RT.texture.encoding=THREE.sRGBEncoding}const c=new THREE.OrthographicCamera(-RX,RX,RY,0,1,150);c.position.set(0,0,6);c.lookAt(0,0,-10);const f=SC.fog,hid=[];SC.fog=null;SC.children.forEach(o=>{if(o!==ST&&!o.isLight&&o!==sun.target&&o.visible){hid.push(o);o.visible=false}});const sh=R.shadowMap.enabled;try{R.setRenderTarget(RT);R.clear();R.render(SC,c)}finally{R.setRenderTarget(null);R.shadowMap.enabled=sh;SC.fog=f;hid.forEach(o=>o.visible=true)}}
/* o: k 反光强度，ru 糊的程度，wv 起伏，tint 反光染色，inn 只在场内加几倍 */
function gloss(m,o){m.onBeforeCompile=p=>{Object.assign(p.uniforms,{uEnv:{value:RT.texture},uK:{value:o.k},uLv:KU,uRu:{value:o.ru},uWv:{value:o.wv||0},uTi:{value:lin(o.tint||0xffffff)},uCam:{value:CAM.position},uO:{value:o.out==null?1:o.out}});/* Lambert 材质里 cameraPosition 是空的，要自己传 */
 p.vertexShader=p.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWp;").replace("#include <begin_vertex>","#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;");
 p.fragmentShader=p.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vWp;uniform sampler2D uEnv;uniform float uLv,uK,uRu,uWv,uO;uniform vec3 uTi,uCam;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
vec3 envAt(vec3 r,float z){float t=(-18.-z)/min(r.z,-.05);vec2 q=vec2((vWp.x+r.x*t)/${(RX*2).toFixed(1)}+.5,r.y*t/${RY.toFixed(1)});vec3 c=vec3(0.);for(int i=0;i<4;i++){float k=float(i)-1.5;c+=pow(texture2D(uEnv,clamp(q+vec2(0.,k*uRu*.05),.004,.996),uRu*3.).rgb,vec3(2.2));}return c*.25;}`)
 .replace("#include <tonemapping_fragment>",`if(uLv>.5){vec3 v=normalize(vWp-uCam);float gz=1./(1.+60.*max(0.,.3+v.y)),w1=n2(vWp.xz*1.7)-.5,w2=n2(vWp.xz*5.3+9.)-.5;vec3 n=normalize(vec3((w1+w2*.5)*uWv*gz,1.,(w2+w1*.5)*uWv*gz));vec3 r=reflect(v,n);if(r.z<-.05){float fr=.12+.88*pow(1.-clamp(dot(-v,n),0.,1.),3.);vec3 e=envAt(r,vWp.z)*uTi;float pt=.72+.56*n2(vWp.xz*.55+3.);vec2 ed=smoothstep(vec2(0.),vec2(.35),vec2(5.1,11.)-abs(vWp.xz));float ins=mix(uO,1.,ed.x*ed.y);gl_FragColor.rgb=mix(gl_FragColor.rgb,e,uLv*min(fr*uK*pt*ins,.16+.24*uK));}}
#include <tonemapping_fragment>`)};m.needsUpdate=true}
/* ---------- 飘东西：雪、花瓣、光尘，全在显卡里动 ---------- */
let AIRM=null;
function air(o){const n=o.n,P=new Float32Array(n*3),S=new Float32Array(n);for(let i=0;i<n;i++){P[i*3]=(Math.random()-.5)*22;P[i*3+1]=Math.random()*13;P[i*3+2]=-18+Math.random()*36;S[i]=Math.random()}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("aR",new THREE.BufferAttribute(S,1));const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uC:{value:new THREE.Color(o.c)},uS:{value:o.s*PR*VH/844},uV:{value:new V3(...o.v)},uA:{value:o.a}},
 vertexShader:"attribute float aR;uniform float uT,uS;uniform vec3 uV;varying float vA;void main(){vec3 p=position;p.y=mod(p.y+uT*uV.y*(.6+aR*.8),13.);p.x+=sin(uT*(.5+aR)+aR*40.)*.6+uV.x*(13.-p.y);p.z+=cos(uT*.6+aR*30.)*.4;vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=uS*(.55+aR*.9)*20./-q.z;vA=smoothstep(0.,.8,p.y)*smoothstep(13.,10.,p.y)*smoothstep(4.,9.,-q.z);}",
 fragmentShader:"uniform vec3 uC;uniform float uA;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(uC,smoothstep(.5,.18,d)*vA*uA);}"}));m.frustumCulled=false;m.renderOrder=4;ST.add(m);AIRM=m;return m}
/* ---------- 画笔小工具 ---------- */
const rn=(a,b)=>a+Math.random()*(b-a),W=1408,H=2304,s=W/GW,X=a=>W/2+a*s,Y=a=>H/2+a*s;
const lines=(x,c,k=1)=>{x.strokeStyle=c;x.lineCap="butt";const L=(a,b,p,q,w=.1)=>{x.lineWidth=w*s*k;x.beginPath();x.moveTo(X(a),Y(b));x.lineTo(X(p),Y(q));x.stroke()},e=.05;for(const q of[1,-1]){L(-HW-e,q*HL,HW+e,q*HL,.14);L(q*HW,-HL,q*HW,HL);L(-HW,q*SV,HW,q*SV);L(0,q*HL,0,q*(HL-.32))}L(0,-SV,0,SV)};
const court=(x,f)=>{x.save();x.beginPath();x.rect(X(-HW),Y(-HL),HW*2*s,HL*2*s);x.clip();f();x.restore()};
/* 奶蛙头像标志（线条画的，不塞图片：本地打开时图片会把画布弄脏） */
function mark(x,cx,cy,r,c){x.save();x.translate(cx,cy);x.strokeStyle=x.fillStyle=c;x.lineWidth=r*.13;x.lineCap="round";x.beginPath();x.ellipse(0,r*.08,r*.98,r*.82,0,0,TAU);x.stroke();for(const q of[1,-1]){x.beginPath();x.arc(q*r*.5,-r*.52,r*.3,0,TAU);x.fill();x.save();x.globalCompositeOperation="destination-out";x.beginPath();x.arc(q*r*.47,-r*.5,r*.13,0,TAU);x.restore()}x.beginPath();x.arc(0,r*.12,r*.46,.35,Math.PI-.35);x.stroke();x.restore()}
function words(x,t,c,z){x.fillStyle=c;x.textAlign="center";x.textBaseline="middle";x.font=`900 ${s*.84}px "NW Black",sans-serif`;const q=[...t],st=q.length>4?1.3:1.02;q.forEach((g,i)=>x.fillText(g,X((i-(q.length-1)/2)*st),Y(z)))}
function foot(x,c){for(const[a,b,p,q]of[[0,0,1.6*s,0],[W,0,W-1.6*s,0],[0,0,0,2.4*s]]){const g=x.createLinearGradient(a,b,p,q);g.addColorStop(0,c+".38)");g.addColorStop(1,c+"0)");x.fillStyle=g;x.fillRect(0,0,W,H)}}
function netSh(x,a){const kx=9/17,kz=-7/17;x.save();x.strokeStyle=`rgba(0,14,40,${a})`;x.lineWidth=1.4;for(let i=-HW-.5;i<HW+.5;i+=.13){x.beginPath();x.moveTo(X(i),Y(0));x.lineTo(X(i+kx),Y(kz));x.stroke()}x.fillStyle=`rgba(0,14,40,${a*.6})`;x.beginPath();x.moveTo(X(-HW-.5),Y(0));x.lineTo(X(HW+.5),Y(0));x.lineTo(X(HW+.5+kx),Y(kz));x.lineTo(X(-HW-.5+kx),Y(kz));x.fill();x.restore()}
/* 冰裂纹：一条主缝一路抖，路上分岔 */
function crack(x,a,b,ang,len,w,dep){let px=a,py=b;const pts=[[a,b]];for(let i=0;i<len;i++){ang+=rn(-.34,.34);px+=Math.cos(ang)*s*.34;py+=Math.sin(ang)*s*.34;pts.push([px,py]);if(dep&&Math.random()<.17)crack(x,px,py,ang+(Math.random()<.5?1:-1)*rn(.5,1.1),len*rn(.25,.5)|0,w*.6,dep-1)}
 const dr=(ox,oy,lw,c)=>{x.strokeStyle=c;x.lineWidth=lw;x.lineJoin="round";x.beginPath();pts.forEach(([p,q],i)=>i?x.lineTo(p+ox,q+oy):x.moveTo(p+ox,q+oy));x.stroke()};dr(5,7,w*3.4,"rgba(8,44,104,.16)");dr(0,0,w*4.5,"rgba(225,246,255,.12)");dr(0,0,w,"rgba(240,252,255,.72)")}
const GR={
 ice(x){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#d6ebfa");g.addColorStop(1,"#c2def4");x.fillStyle=g;x.fillRect(0,0,W,H);
  /* 场外：压实的雪，冰刀印和雪堆的起伏 */
  for(let i=0;i<150;i++)blob(x,rn(0,W),rn(0,H),rn(40,190),rn(20,90),Math.random()<.5?"255,255,255":"142,186,226",rn(.1,.3));
  /* 场内：厚冰，越往中间越深，底下有气泡 */
  court(x,()=>{const q=x.createLinearGradient(0,Y(-HL),0,Y(HL));q.addColorStop(0,"#4f9fe0");q.addColorStop(.5,"#2f82cf");q.addColorStop(1,"#3f93da");x.fillStyle=q;x.fillRect(0,0,W,H);
   for(let i=0;i<70;i++)blob(x,X(rn(-HW,HW)),Y(rn(-HL,HL)),rn(60,230),rn(50,170),Math.random()<.5?"20,84,164":"140,212,250",rn(.12,.3));
   for(let i=0;i<260;i++){const a=X(rn(-HW,HW)),b=Y(rn(-HL,HL)),r=rn(1.5,6);x.strokeStyle=`rgba(225,246,255,${rn(.12,.34)})`;x.lineWidth=1.3;x.beginPath();x.arc(a,b,r,0,TAU);x.stroke()}
   for(const[a,b,an,l]of[[-HW,-8.4,.5,20],[HW,-5.6,2.7,18],[-HW,-1.4,-.35,17],[HW,3,2.95,19],[-HW,6.2,.25,20],[1,HL,-1.9,17],[-2.6,-HL,1.3,13],[HW,9,3.6,12]])crack(x,X(a),Y(b),an,l,2.3,2);
   for(const z of[1,-1])blob(x,X(0),Y(z*HL),HW*s*1.15,s*1.9,"255,255,255",.3)});
  /* 冰刀划痕：长弧线，场内外都有 */
  for(let i=0;i<120;i++){const a=rn(0,W),b=rn(0,H),r=rn(90,620),t=rn(0,TAU);x.strokeStyle=`rgba(255,255,255,${rn(.07,.26)})`;x.lineWidth=rn(.8,2.2);x.beginPath();x.arc(a,b,r,t,t+rn(.2,.9));x.stroke()}
  /* 从场边吹进来的薄雪 */
  for(const q of[1,-1])for(let i=0;i<26;i++)blob(x,X(q*(HW+rn(-.25,.7))),Y(rn(-HL-1,HL+1)),rn(20,46),rn(50,150),"248,253,255",rn(.25,.55));
  noise(x,W,H,1,.16);noise(x,W,H,7,.1);
  x.save();x.shadowColor="rgba(10,50,120,.4)";x.shadowBlur=5;x.shadowOffsetY=2;lines(x,"#ffffff");x.restore();
  words(x,"奶蛙网球公开赛","rgba(38,104,178,.78)",-HL-2.7);words(x,"冰湖球场","rgba(38,104,178,.5)",HL+3.1);for(const q of[1,-1])mark(x,X(q*2.75),Y(HL+3.1),s*.46,"rgba(38,104,178,.5)");
  netSh(x,.22);foot(x,"rgba(30,80,150,")},
/* 荷塘（硬地）：细颗粒地胶，场外印着深浅两色的大荷叶 */
hard(x){x.fillStyle="#2f8a72";x.fillRect(0,0,W,H);for(let i=0;i<60;i++)blob(x,rn(0,W),rn(0,H),rn(120,380),rn(90,260),Math.random()<.5?"70,176,140":"18,84,82",rn(.1,.22));
 const leaf=(a,b,r,t,c)=>{x.save();x.translate(X(a),Y(b));x.rotate(t);x.fillStyle=c;x.beginPath();x.moveTo(0,0);for(let i=0;i<=40;i++){const q=.2+(TAU-.4)*i/40,d=r*s*(1+.035*Math.sin(q*9));x.lineTo(Math.cos(q)*d,Math.sin(q)*d)}x.closePath();x.fill();x.strokeStyle="rgba(190,240,196,.2)";x.lineWidth=2.4;for(let i=0;i<9;i++){const q=.5+(TAU-1)*i/8;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(Math.cos(q+.12)*r*s*.5,Math.sin(q+.12)*r*s*.5,Math.cos(q)*r*s*.9,Math.sin(q)*r*s*.9);x.stroke()}x.restore()};
 for(const[a,b,r]of[[-3.5,12.5,1.15],[3.6,15.9,1.25],[-2.9,15.8,.8],[3.3,12.3,.75],[-7.4,13.4,2.1],[-9.8,10,1.7],[7.6,14,2.3],[9.9,10.4,1.8],[-3.4,16.6,1.6],[4.1,17,1.5],[-8.6,4.6,1.5],[8.9,3,1.6],[-9.6,-1.6,1.3],[9.4,-4.6,1.5],[-8,-7.6,1.4],[7.9,-10.4,1.4],[-7.4,-13.8,1.6],[8.6,-14.6,1.7],[0,-16.4,1.3],[-10.4,15.6,1.4],[10.4,16.6,1.5]]){leaf(a+.12,b+.16,r,a*2,"rgba(8,60,62,.3)");leaf(a,b,r,a*2,b%1?"rgba(72,170,120,.6)":"rgba(50,146,112,.65)")}
 x.fillStyle="#2a6bd0";x.fillRect(X(-HW),Y(-HL),HW*2*s,HL*2*s);court(x,()=>{const q=x.createLinearGradient(0,Y(-HL),0,Y(HL));q.addColorStop(0,"rgba(120,190,255,.2)");q.addColorStop(.5,"rgba(10,40,120,.16)");q.addColorStop(1,"rgba(120,190,255,.14)");x.fillStyle=q;x.fillRect(0,0,W,H);
  for(let i=0;i<34;i++)blob(x,X(rn(-HW,HW)),Y(rn(-HL,HL)),rn(90,280),rn(60,200),Math.random()<.5?"110,176,250":"14,50,130",rn(.06,.14));for(let i=0;i<W;i+=26){x.fillStyle=i/26&1?"rgba(255,255,255,.012)":"rgba(0,20,60,.018)";x.fillRect(i,0,26,H)}
  for(const z of[1,-1]){blob(x,X(0),Y(z*(HL-.2)),HW*s*.9,s*1.1,"226,238,255",.22);for(let i=0;i<46;i++){const a=X(rn(-HW,HW)*.8),b=Y(z*(HL-rn(0,1.6)));x.strokeStyle=`rgba(12,30,70,${rn(.05,.17)})`;x.lineWidth=rn(2,5);x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+rn(-26,26),b+rn(-10,10),a+rn(-50,50),b+rn(-8,8));x.stroke()}}
  for(let i=0;i<60;i++){const a=X(rn(-HW,HW)),b=Y(rn(-HL,HL));blob(x,a,b,rn(4,8),rn(7,13),"214,236,120",rn(.12,.3))}});
 noise(x,W,H,1,.3);noise(x,W,H,2,.12);lines(x,"#ffffff");words(x,"奶蛙网球公开赛","rgba(255,255,255,.9)",-HL-2.7);words(x,"荷塘球场","rgba(255,255,255,.62)",HL+3.1);for(const q of[1,-1])mark(x,X(q*2.75),Y(HL+3.1),s*.46,"rgba(255,255,255,.62)");netSh(x,.24);foot(x,"rgba(0,30,40,")},
/* 草地：场外斜着交错割，场内顺着割；底线踩出土色 */
grass(x){x.fillStyle="#5f9a44";x.fillRect(0,0,W,H);x.save();x.translate(W/2,H/2);for(const[r,c]of[[.62,"rgba(236,246,150,.13)"],[-.62,"rgba(12,64,34,.17)"]]){x.save();x.rotate(r);x.fillStyle=c;for(let i=-24;i<24;i+=2)x.fillRect(-H,i*s*1.15,H*2,s*1.15);x.restore()}x.restore();
 court(x,()=>{x.fillStyle="#6fae4c";x.fillRect(0,0,W,H);const n=9;for(let i=0;i<n;i++){const q=x.createLinearGradient(X(-HW+i*HW*2/n),0,X(-HW+(i+1)*HW*2/n),0),c=i%2?"rgba(244,252,170,":"rgba(14,76,36,";q.addColorStop(0,c+".1)");q.addColorStop(.5,c+".24)");q.addColorStop(1,c+".1)");x.fillStyle=q;x.fillRect(X(-HW+i*HW*2/n),0,HW*2/n*s,H)}});
 const p=document.createElement("canvas");p.width=p.height=512;const q=p.getContext("2d");for(let i=0;i<15000;i++){const u=rn(0,512),v=rn(0,512),l=rn(4,11);q.strokeStyle=["rgba(226,250,150,.22)","rgba(12,62,22,.24)","rgba(150,206,90,.2)"][i%3];q.lineWidth=1.1;q.beginPath();q.moveTo(u,v);q.lineTo(u+rn(-3,3),v-l);q.stroke()}x.fillStyle=x.createPattern(p,"repeat");x.fillRect(0,0,W,H);noise(x,W,H,9,.16);
 for(const z of[1,-1]){for(let i=0;i<46;i++)blob(x,X(rn(-HW,HW)*.86),Y(z*(HL+rn(-.75,.7))),rn(40,130),rn(14,44),Math.random()<.6?"200,176,112":"168,138,84",rn(.14,.34));for(let i=0;i<12;i++)blob(x,X(rn(-2.4,2.4)),Y(z*(FR+rn(-.6,.6))),rn(50,120),rn(18,40),"194,180,106",rn(.08,.18))}
 for(let i=0;i<150;i++){const a=rn(0,W),b=rn(0,H);if(Math.abs(a-W/2)<HW*s&&Math.abs(b-H/2)<HL*s)continue;for(let j=0;j<5;j++){const t=j/5*TAU;x.fillStyle="rgba(255,255,255,.9)";x.beginPath();x.arc(a+Math.cos(t)*4,b+Math.sin(t)*4,2.7,0,TAU);x.fill()}x.fillStyle="#ffd23a";x.beginPath();x.arc(a,b,2.6,0,TAU);x.fill()}
 lines(x,"rgba(255,255,250,.97)");noise(x,W,H,1,.3);words(x,"奶蛙网球公开赛","rgba(255,255,255,.85)",-HL-2.7);words(x,"草地球场","rgba(255,255,255,.6)",HL+3.1);for(const q of[1,-1])mark(x,X(q*2.75),Y(HL+3.1),s*.46,"rgba(255,255,255,.6)");netSh(x,.24);foot(x,"rgba(8,40,20,")},
/* 红土：拖网扫过的平行纹，滑步印，线上落灰 */
clay(x){x.fillStyle="#c4633a";x.fillRect(0,0,W,H);for(let i=0;i<70;i++)blob(x,rn(0,W),rn(0,H),rn(120,420),rn(80,280),Math.random()<.5?"232,150,96":"140,56,30",rn(.1,.22));
 for(let k=0;k<11;k++){const a=X(-9.9+k*1.98);for(let j=0;j<22;j++){const o=a+(j-11)*5.6,ph=k*1.7;x.strokeStyle=j%2?"rgba(255,214,172,.085)":"rgba(104,34,14,.085)";x.lineWidth=2.4;x.beginPath();for(let b=0;b<=H;b+=48){const u=o+Math.sin(b*.0042+ph)*16;b?x.lineTo(u,b):x.moveTo(u,b)}x.stroke()}}
 noise(x,W,H,12,.16);
 for(const z of[1,-1])for(let i=0;i<30;i++){const a=X(rn(-HW-.8,HW+.8)),b=Y(z*(HL+rn(-1.6,1.2))),t=rn(-.4,.4)+(Math.random()<.5?Math.PI:0),l=rn(46,130),w=rn(9,16);x.save();x.translate(a,b);x.rotate(t);const g=x.createLinearGradient(0,0,l,0);g.addColorStop(0,"rgba(110,38,18,0)");g.addColorStop(.25,"rgba(110,38,18,.34)");g.addColorStop(1,"rgba(110,38,18,.2)");x.fillStyle=g;x.beginPath();x.ellipse(l/2,0,l/2,w/2,0,0,TAU);x.fill();x.strokeStyle="rgba(255,206,164,.6)";x.lineWidth=3;x.beginPath();x.arc(l-4,0,w*.62,-1.2,1.2);x.stroke();x.restore()}
 for(let i=0;i<220;i++){const a=X(rn(-7,7)),b=Y(rn(-13,14));x.fillStyle=`rgba(104,36,16,${rn(.1,.24)})`;for(let j=0;j<4;j++){x.fillRect(a+j%2*5,b+(j>>1)*6,3.4,3.4)}}
 lines(x,"#fff6ea");for(const z of[1,-1])for(let i=0;i<46;i++)blob(x,X(rn(-HW,HW)),Y(z*HL+rn(-5,5)),rn(10,40),rn(3,8),"200,104,62",rn(.3,.7));for(let i=0;i<70;i++){const q=Math.random()<.5?1:-1;blob(x,X(q*HW)+rn(-3,3),Y(rn(-HL,HL)),rn(3,6),rn(14,50),"200,104,62",rn(.3,.65))}
 noise(x,W,H,1,.34);noise(x,W,H,3,.14);words(x,"奶蛙网球公开赛","rgba(255,246,234,.85)",-HL-2.7);words(x,"红土球场","rgba(255,240,222,.55)",HL+3.1);for(const q of[1,-1])mark(x,X(q*2.75),Y(HL+3.1),s*.46,"rgba(255,240,222,.55)");netSh(x,.22);foot(x,"rgba(70,16,6,")},
/* 夜场：抛光的深色地板 */
night(x){x.fillStyle="#2a1f66";x.fillRect(0,0,W,H);for(let i=0;i<50;i++)blob(x,rn(0,W),rn(0,H),rn(160,460),rn(120,340),Math.random()<.5?"98,70,196":"14,8,50",rn(.12,.28));
 x.strokeStyle="rgba(150,130,255,.13)";x.lineWidth=2;for(let i=-11;i<=11;i+=1.1){x.beginPath();x.moveTo(X(i),0);x.lineTo(X(i),H);x.stroke()}for(let i=-18;i<=18;i+=1.1){x.beginPath();x.moveTo(0,Y(i));x.lineTo(W,Y(i));x.stroke()}
 court(x,()=>{const q=x.createLinearGradient(0,Y(-HL),0,Y(HL));q.addColorStop(0,"#6a45d6");q.addColorStop(.5,"#4527a4");q.addColorStop(1,"#5a39c4");x.fillStyle=q;x.fillRect(0,0,W,H);for(let i=0;i<30;i++)blob(x,X(rn(-HW,HW)),Y(rn(-HL,HL)),rn(100,300),rn(80,220),Math.random()<.5?"152,118,255":"24,10,86",rn(.08,.2))});
 noise(x,W,H,1,.14);for(const[a,b]of[[-5,-8],[5,-8],[-5,8],[5,8],[0,0]])blob(x,X(a),Y(b),s*6,s*6,"176,150,255",.2);lines(x,"#f4f0ff");netSh(x,.26);foot(x,"rgba(6,2,24,")}};
const g0=groundTex;groundTex=function(t){const k=Object.keys(TH).find(k=>TH[k]===t);return GR[k]?ctex(W,H,x=>GR[k](x)):g0(t)};
/* ---------- 每块场地的布景 ---------- */
const wall=(o,f)=>{const L=uLen(o),T=L.reduce((a,b)=>a+b),r=[];f((u,v)=>{const p=uS(o,u*T);return[p[0],v,p[1],Math.atan2(p[2],p[3])]},r,T);return r};
/* 水缸 */
function tub(x,z,r,c,wc){const a=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.84,.5,20,1,true),lam(c,{side:THREE.DoubleSide})),t=new THREE.Mesh(new THREE.RingGeometry(r*.88,r*1.04,20),lam(0xb9c8cf)),w=new THREE.Mesh(new THREE.CircleGeometry(r*.9,20),lam(wc));a.position.set(x,.25,z);t.position.set(x,.505,z);w.position.set(x,.43,z);t.rotation.x=w.rotation.x=-Math.PI/2;for(const m of[a,t,w]){m.castShadow=m.receiveShadow=true;ST.add(m)}}
/* 顶棚打下来的光柱 */
function beams(){const g=new THREE.CylinderGeometry(.25,2.3,16,18,1,true);g.translate(0,-8,0);const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:U.uT},vertexShader:"varying float vY,vF;void main(){vY=-position.y/16.;vec3 n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);vF=abs(dot(n,normalize(-q.xyz)));gl_Position=projectionMatrix*q;}",fragmentShader:"varying float vY,vF;void main(){float a=pow(vF,2.2)*(1.-vY)*smoothstep(0.,.06,vY);gl_FragColor=vec4(vec3(.62,.52,1.)*a*.2,1.);}"});for(const[x,z,r]of[[-7,-15,.34],[7,-15,-.34],[-3,-19,.14],[3.6,-19,-.14]]){const b=new THREE.Mesh(g,m);b.position.set(x,15,z);b.rotation.z=r;b.renderOrder=3;ST.add(b)}}
const FX={
 hard(fl){gloss(fl.material,{k:.5,ru:.85,wv:.004,tint:0xf0f8ff});SC.fog=new THREE.Fog(lin(0xcfe8fb),38,125);const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),L=[];
  wall(.6,(at,r)=>{for(let i=0;i<15;i++)L.push([...at(.12+i/14*.76,.85).slice(0,3),rn(-.6,.6),rn(.66,.86),rn(.9,1.1)])});for(const q of[1,-1])for(const a of[5.9,7.6])L.push([q*a,.45,-BZ+.75,rn(0,6),.52,.95]);
  for(const[x,z]of[[-8,-14.2],[8.1,-14.5]]){tub(x,z,.95,0x8fa3ad,0x2b7f86);L.push([x,.42,z,rn(0,6),.8,1])}put("lotus",L,1,m);air({n:46,c:0xffa9cd,s:11,v:[-.3,-.6,0],a:.95})},
 grass(){SC.fog=new THREE.Fog(lin(0xd6ecfb),38,125);const L=[];wall(.6,(at,r)=>{for(let i=0;i<17;i++)L.push([...at(.12+i/16*.76,.88).slice(0,3),rn(0,6),rn(.72,.92),1])});for(const q of[1,-1])for(const a of[5.9,7.6])L.push([q*a,.42,-BZ+.75,rn(0,6),.72,1]);for(const[x,z,k]of[[-8.1,-14.4,1.15],[8.1,-14.6,1.1],[-7.2,-15.3,.8]])L.push([x,0,z,rn(0,6),k,1]);put("hydra",L,1);air({n:60,c:0xfffbd0,s:4.2,v:[-.1,.22,0],a:.8})},
 clay(){SC.fog=new THREE.Fog(lin(0xffe9cf),38,125);const C=[],B=[];wall(.6,(at,r)=>{for(let i=0;i<22;i++){const p=at(.12+i/21*.76,.95);i%2?B.push([p[0],p[1],p[2],rn(0,6),rn(.64,.78),1]):C.push([p[0],p[1],p[2],rn(0,6),.7,rn(.8,.96)])}});for(const q of[1,-1])for(const a of[5.9,7.6])B.push([q*a,0,-BZ+.75,rn(0,6),1.14,1]);B.push([-8.2,0,-14.2,1,1.3,1],[8.2,0,-14.6,2,1.3,1]);put("cypress",C,1);put("bougain",B,1);air({n:80,c:0xffd9a8,s:3.6,v:[-.5,.12,0],a:.6})},
 night(fl){const e=ctex(704,1152,x=>{x.scale(.5,.5);x.fillStyle="#000";x.fillRect(0,0,W,H);for(const[b,c,k]of[[46,"#5a3cff",2.4],[20,"#39b8ff",1.5],[0,"#bfeaff",.8]]){x.save();x.shadowColor=c;x.shadowBlur=b;lines(x,c,k);x.restore()}x.save();x.shadowColor="#ff4fc8";x.shadowBlur=22;words(x,"奶蛙网球公开赛","#ff9ae0",-HL-2.7);words(x,"中心球场","#c8579f",HL+3.1);x.restore();x.strokeStyle="#7a3cff";x.lineWidth=7;x.shadowColor="#a06bff";x.shadowBlur=30;x.strokeRect(X(-HW-1.5),Y(-HL-1.6),(HW*2+3)*s,(HL*2+3.2)*s)});
  fl.material.emissive=new THREE.Color(1,1,1);fl.material.emissiveMap=e;fl.material.emissiveIntensity=.72;gloss(fl.material,{k:1.0,ru:.6,wv:.006,tint:0xd8ccff});SC.fog=new THREE.Fog(lin(0x2a1b5c),34,110);
  const L=[],C=[],pl=[];wall(.6,(at,r)=>{for(let i=0;i<19;i++){const p=at(.12+i/18*.76,.95);if(i%3===1)C.push([p[0],p[1],p[2],p[3],.8,1]);else{pl.push(p);L.push([p[0],p[1]+1.5,p[2],0,.95,1])}}});for(const q of[1,-1])for(const a of[5.9,7.6])L.push([q*a,1.05,-BZ+.75,0,.82,1]);C.push([-8.1,0,-14.3,.4,1.5,1],[8.1,0,-14.6,-.4,1.5,1]);
  put("lantern",L,1,new THREE.MeshLambertMaterial({vertexColors:true,emissive:lin(0xff5a2a),emissiveIntensity:.75}));put("cup",C,1,new THREE.MeshLambertMaterial({vertexColors:true,emissive:lin(0xffb020),emissiveIntensity:.22}));
  const pg=new THREE.CylinderGeometry(.04,.05,1.9,7),pm=new THREE.InstancedMesh(pg,lam(0xb89a5a),pl.length);pl.forEach((p,i)=>{M4.makeTranslation(p[0],p[1]+.95,p[2]);pm.setMatrixAt(i,M4)});pm.frustumCulled=false;ST.add(pm);toBack(pm);
  const gt=ctex(64,64,x=>blob(x,32,32,32,32,"255,150,70",1)),gm=new THREE.Points(new THREE.BufferGeometry().setAttribute("position",new THREE.Float32BufferAttribute(L.flatMap(p=>[p[0],p[1],p[2]]),3)),new THREE.PointsMaterial({map:gt,size:2.5,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5,fog:false}));gm.frustumCulled=false;ST.add(gm);
  beams();air({n:120,c:0xffd98a,s:3.6,v:[.05,.3,0],a:.9})},
 ice(fl){gloss(fl.material,{k:1.05,ru:.62,wv:.007,tint:0xeaf6ff,out:.12});SC.fog=new THREE.Fog(lin(0xd4e8fa),36,112);
  sweep([[-.07,1.05,0xe2f0fc],[-.09,1.17,0xf4faff],[.05,1.27,0xffffff],[.4,1.2,0xf4faff],[1.1,1.04,0xdcebf9]],new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));toBack(ST.children[ST.children.length-1]);
  const pine=[],cr=[],md=[];
  wall(.62,(at,r,T)=>{for(let i=0;i<25;i++){const u=.13+i/24*.74,big=i%3!==1;const p=at(u,1.0);if(i%3===2&&i%2)cr.push([...p.slice(0,3),p[3],rn(.5,.62)]);else pine.push([...p.slice(0,3),rn(0,6),big?rn(.62,.78):rn(.42,.5),rn(.92,1.12)])}});
  for(const q of[1,-1])for(const a of[5.9,7.6])pine.push([q*a,.42,-BZ+.75,rn(0,6),.5,1]);
  for(const q of[1,-1]){for(let z=-12;z<14;z+=3.4)md.push([q*9.08,0,z+rn(-.8,.8),Math.PI/2,rn(.55,.95),rn(.6,1)]);md.push([q*7.6,0,-15.1,q*.7,1.25,1]);md.push([q*8.7,0,-13.6,q*1.2,.95,1.15])}
  put("pine",pine,1);cr.push([8.05,0,-14.6,-.4,.95]);put("crystal",cr,1,new THREE.MeshLambertMaterial({vertexColors:true,emissive:lin(0x2a6ab0),emissiveIntensity:.35}));put("mound",md);put("snowfrog",[[-8.0,.05,-14.3,.35,1.12]]);
  air({n:300,c:0xffffff,s:7,v:[-.12,-.95,0],a:.92})}};
const st0=stadium;stadium=function(k){if(themeK===k)return;AIRM=null;st0(k);
 const ch=ST.children,fl=ch.find(m=>m.geometry&&m.geometry.parameters&&m.geometry.parameters.width===GW),sk=ch.find(m=>m.geometry&&m.geometry.type==="SphereGeometry"&&m.geometry.parameters.radius===110);sk.material.fog=false;sk.rotation.y=Math.PI/2;/* 天空贴图的接缝转到背后 */
 if(!FX[k])return;ch.filter(m=>m.geometry&&m.geometry.type==="IcosahedronGeometry").forEach(m=>{ST.remove(m);m.geometry.dispose()});
 RT||snap();FX[k](fl);if(lv)apply();const v=fl.visible;fl.visible=false;snap();fl.visible=v};
/* 跑不动的手机：连着卡就先关飘雪，再关反光；一次比赛最多降两档 */
let lv=0,n=0,sum=0,last=0;const cu0=crowdUp;crowdUp=function(t){cu0(t);const w=performance.now(),d=w-last;last=w;if(d>4&&d<200){sum+=d;if(++n>=100){const m=sum/n;n=sum=0;if(m>30&&lv<2){lv++;apply()}}}};
function apply(){if(lv>0&&AIRM)AIRM.visible=false;KU.value=lv>1?0:1}
return{apply,get lv(){return lv},set lv(v){lv=v;apply()}}})();
