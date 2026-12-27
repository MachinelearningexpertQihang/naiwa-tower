/* ===================== 奶蛙单词包 · 三维拆包 =====================
   一个铝箔包：真的有厚度、褶皱、反光；沿虚线往右划，封口跟着手指卷起来撕掉；卡从口子里抽出来；按住最上面一张往上搓，下一张从底下露出来。
   单位：卡 2.52×3.52，包 2.96×4.80 */
const KW=2.52,KH=3.52,PW=2.96,PH=4.80,TY=1.72;/* TY：虚线离中心多高 */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},ez=t=>1-Math.pow(1-t,3);
const R3=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"}),SC=new THREE.Scene(),CAM=new THREE.PerspectiveCamera(30,1,.1,60);document.querySelector("#gl").appendChild(R3.domElement);
const DPR=Math.min(3,window.devicePixelRatio||1);let QLV=1;function size(){const e=document.querySelector("#gl"),w=e.clientWidth||innerWidth,h=e.clientHeight||innerHeight;R3.setPixelRatio(Math.max(1.6,DPR*QLV));R3.setSize(w,h,false);CAM.aspect=w/h;/* 顶上 B站 按钮占掉的那条不算，画面整体往下挪一半 */const sat=parseFloat(document.documentElement.style.getPropertyValue("--sat"))||0,hh=h-sat;/* 卡占屏宽九成五（用户 12-27 要大一些），矮屏按高度收 */const f=Math.tan(CAM.fov*Math.PI/360),zw=(KW/.955)/(2*f*CAM.aspect),zh=(KH/(.72*hh/h))/(2*f);CAM.position.set(0,0,Math.max(zw,zh));CAM.setViewOffset(w,h,0,-sat/2,w,h);CAM.updateProjectionMatrix();window.FITA=w/hh}
/* 摄影棚：两块柔光箱 + 地面暖光。金属、箔、卡面的反光都查它 */
const ENV=`uniform float T;uniform vec3 TILT;
float bx(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return (1.-smoothstep(-b,b,d.x))*(1.-smoothstep(-b,b,d.y));}
vec3 env(vec3 d){d=normalize(d);vec2 p=vec2(atan(d.x,max(.02,abs(d.z)))*sign(d.z+.0001),asin(clamp(d.y,-1.,1.)));p+=TILT.xy*.7;
 vec3 c=mix(vec3(.13,.10,.13),vec3(.42,.40,.46),smoothstep(-.7,1.,p.y));c+=vec3(1.75,1.68,1.55)*bx(p,vec2(-.62,.52),vec2(.20,.42),.10);c+=vec3(.95,1.05,1.30)*bx(p,vec2(.78,.20),vec2(.10,.62),.09);c+=vec3(.55,.42,.30)*bx(p,vec2(.05,-.75),vec2(.7,.13),.16);c+=vec3(.5)*bx(p,vec2(.12,.95),vec2(.35,.07),.05);return c;}
vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
const UN={T:{value:0},TILT:{value:V3(0,0,0)}};
/* ---------- 背景：深色桌垫一样的光 ---------- */
const BGU={a:{value:new THREE.Color("#7a2a14")},b:{value:new THREE.Color("#1a0805")},g:{value:0},gc:{value:new THREE.Color("#ffd257")},T:UN.T,as:{value:.5}};
{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:BGU,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}`,fragmentShader:`varying vec2 v;uniform vec3 a,b,gc;uniform float g,T,as;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}
void main(){vec2 p=(v-vec2(.5,.54))*vec2(as,1.);float r=length(p);vec3 c=mix(a,b,smoothstep(.0,.62,r));c*=1.-.35*smoothstep(.3,.7,abs(v.y-.5));float an=atan(p.y,p.x);float ry=.5+.5*sin(an*9.+T*.35)*sin(an*5.-T*.22+1.);c+=gc*g*(exp(-r*5.5)*.95+ry*exp(-r*3.6)*.55);c+=(h(gl_FragCoord.xy)-.5)*.012;gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=-10;SC.add(m)}
/* ---------- 褶皱：先画高度，再转成法线 ---------- */
function wrinkle(seed,w=384,h=620){const r=seedR("w"+seed),H=new Float32Array(w*h),F=[];
 for(let i=0;i<46;i++){const top=i%2,x=r()*w,L=h*(.10+r()*r()*.34),a=(r()-.5)*.62;F.push([x,top?h*.075:h*.925,Math.sin(a),top?Math.cos(a):-Math.cos(a),L,1.4+r()*3.4,(r()<.5?-1:1)*(.5+r()*.9)])}
 for(let i=0;i<16;i++){const a=r()*6.28;F.push([r()*w,h*(.2+r()*.6),Math.cos(a),Math.sin(a),h*(.06+r()*.16),2+r()*4,(r()-.5)*.7])}
 for(const s of[0,1])for(let i=0;i<13;i++)F.push([s?w-2:2,h*(.12+r()*.76),s?-1:1,(r()-.5)*1.1,w*(.05+r()*.13),2+r()*2.6,(r()<.5?-1:1)*(.4+r()*.6)]);
 for(const[x,y,dx,dy,L,W,A]of F){const n=Math.hypot(dx,dy),ux=dx/n,uy=dy/n,R=L+W*4,x0=Math.max(0,x-R|0),x1=Math.min(w,x+R|0),y0=Math.max(0,y-R|0),y1=Math.min(h,y+R|0);
  for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){const px=i-x,py=j-y,t=(px*ux+py*uy)/L;if(t<-.05||t>1)continue;const d=(px*uy-py*ux+Math.sin(t*5+x)*2.4*t)/(W*(1+t*2.4)),q=d*d;if(q>7)continue;const f=t<0?1+t*20:(1-t)*(1-t);H[j*w+i]+=A*f*Math.exp(-q)*W*.62}}
 const D=new Uint8Array(w*h*4),g=(i,j)=>H[Math.min(h-1,Math.max(0,j))*w+Math.min(w-1,Math.max(0,i))];for(let j=0;j<h;j++)for(let i=0;i<w;i++){const nx=g(i-1,j)-g(i+1,j),ny=g(i,j+1)-g(i,j-1),l=Math.hypot(nx,ny,1.7),k=((h-1-j)*w+i)*4;D[k]=127.5+127.5*nx/l;D[k+1]=127.5+127.5*ny/l;D[k+2]=127.5+127.5*1.7/l;D[k+3]=255}
 const t=new THREE.DataTexture(D,w,h,THREE.RGBAFormat);t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;return t}
const TX=c=>{const t=new THREE.CanvasTexture(c);t.anisotropy=Math.min(8,R3.capabilities.getMaxAnisotropy());t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t};
/* ---------- 卡包 ---------- */
const PV=`uniform float uT,uGape,uSq,uSide,uStrip,uFall,uBrea;varying vec2 vU;varying vec3 vN,vW,vP;varying float vR;
const float W=${PW.toFixed(3)},H=${PH.toFixed(3)},TY=${TY.toFixed(3)};
vec3 sh(vec2 p){float x=p.x/W*2.,y=p.y/H*2.;float e=1.-pow(abs(x),3.4);float c=1.-smoothstep(.70,.915,abs(y));float z=.035+.235*pow(max(e,0.),.72)*pow(c,.8);z*=1.+.05*uBrea;
 /* 封口两头收窄：鼓起来的地方会把边往里拽 */float px=p.x*(1.-.030*c*abs(x));
 vec3 q=vec3(px,p.y,z*uSide*(abs(y)>.915?.35:1.));
 /* 手按住撕的时候包身跟着绷一下 */q.z+=uSide*0.+.05*uSq*sin(y*3.+1.)*(1.-abs(x));
 /* 撕开以后口子张开 */float o=smoothstep(TY-1.35,TY,p.y)*uGape;q.z+=uSide*o*(.34*(1.-x*x*.75));q.y-=o*.05*(1.-x*x);
 if(uStrip>.5){float X=-W*.5+uT*(W+.05);
  /* 撕下来的那条：绕着撕口往前卷，斜着抬起来 */vec2 ax=normalize(vec2(1.,.30));vec2 o2=vec2(X,TY);float s=-dot(p-o2,ax);s-=0.;if(s>0.){float R=.17+.10*uT;float a=min(s/R,3.35);float rest=max(0.,s-3.35*R);vec2 al=p-o2+ax*s;vec3 b=vec3(o2+al,q.z);float sx=-R*sin(a)-rest*cos(a)*1.;float sz=R*(1.-cos(a))+rest*sin(a);b.xy+=ax*(sx);b.z+=sz;b.y+=.10*s;q=b;}
  q.y+=uFall*0.;}
 return q;}
void main(){vec2 p=position.xy;vU=p;vec3 a=sh(p),b=sh(p+vec2(.012,0.)),c=sh(p+vec2(0.,.012));vec3 n=normalize(cross(b-a,c-a))*uSide;vP=a;vec4 w=modelMatrix*vec4(a,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*n);vR=-W*.5+uT*(W+.05);gl_Position=projectionMatrix*viewMatrix*w;}`;
const PF=ENV+`uniform sampler2D map,msk,nrm;uniform float uSide,uStrip,uT,uHot;varying vec2 vU;varying vec3 vN,vW,vP;varying float vR;
const float W=${PW.toFixed(3)},H=${PH.toFixed(3)},TY=${TY.toFixed(3)};
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h21(vec2(i,3.)),h21(vec2(i+1.,3.)),f);}
void main(){vec2 p=vU;/* 上下锯齿边 */float zz=abs(fract(p.x/W*30.)-.5)*.105;if(abs(p.y)>H*.5-zz)discard;
 float jag=(n1(p.x*9.)-.5)*.055+(n1(p.x*31.+7.)-.5)*.030;float cut=p.y-(TY+jag);if(uStrip>.5?cut<0.:cut>0.)discard;
 vec2 uv=p/vec2(W,H)+.5;if(uSide<0.)uv.x=1.-uv.x;vec3 N=normalize(vN);vec3 V=normalize(cameraPosition-vW);bool ins=dot(N,V)<0.;
 vec3 t=texture2D(nrm,uv).xyz*2.-1.;float cr=smoothstep(H*.5-.36,H*.5-.33,abs(p.y));/* 封口压纹 */float rb=cos(p.y*150.)*cr;
 vec3 Tn=normalize(cross(vec3(0.,1.,0.),N)+1e-4),Bn=cross(N,Tn);vec3 M=normalize(N+(Tn*t.x*.95+Bn*t.y*.95)*(1.-cr*.8)+Bn*rb*.55);if(ins)M=-M;
 float torn=step(p.x,vR);float rim=(1.-smoothstep(.0,.030,abs(cut)))*torn;
 vec3 base,c;float me,ho;if(ins||uSide<0.){base=uSide<0.&&!ins?texture2D(map,vec2(.5,.93)).rgb*.55+.25:vec3(.74,.75,.79);me=.9;ho=0.;}else{base=texture2D(map,uv).rgb;vec3 k=texture2D(msk,uv).rgb;me=k.r;ho=k.g;}
 if(cr>0.){base=mix(base,vec3(.86,.87,.92),cr*.82);me=mix(me,1.,cr);}
 base=pow(base,vec3(2.2));vec3 Rf=reflect(-V,M);vec3 e=env(Rf);float fr=pow(1.-max(dot(M,V),0.),4.);float df=.52+.55*max(dot(M,normalize(vec3(-.45,.65,.75))),0.);
 c=mix(base*df*1.05+e*.10,base*e*1.35+base*df*.42,me*.82);c+=e*(.05+fr*.55);
 float hh=dot(Rf.xy,vec2(1.6,2.1))+p.y*.22;c+=hue(hh)*e*(.10*me+.55*ho)*smoothstep(.25,1.2,e.g);
 /* 虚线和手指下的热光 */float ds=step(.42,fract(p.x*7.))*(1.-smoothstep(.006,.013,abs(p.y-TY)));if(!ins&&uSide>0.)c=mix(c,vec3(1.,.97,.86),ds*(1.-torn)*.9*step(uT,.999));
 c+=vec3(1.,.72,.25)*exp(-abs(p.x-vR)*9.)*exp(-abs(cut)*16.)*uHot;
 c=mix(c,vec3(.97,.95,.90)*(.55+.45*df),rim);
 c*=1.-.45*smoothstep(W*.40,W*.5,abs(p.x))*(ins?0.:1.);
 gl_FragColor=vec4(pow(clamp(c,0.,1.6)/(1.+.10*c),vec3(1./2.2)),1.);}`;
class Pack{constructor(tex,msk){this.g=new THREE.Group();this.u={uT:{value:0},uGape:{value:0},uSq:{value:0},uFall:{value:0},uBrea:{value:0},uHot:{value:0},map:{value:tex},msk:{value:msk},nrm:{value:wrinkle("a")},...UN};
  const G=(y0,y1,n)=>{const g=new THREE.PlaneGeometry(PW,y1-y0,72,n);g.translate(0,(y0+y1)/2,0);return g},body=G(-PH/2,TY+.06,96),st=G(TY-.06,PH/2,26);this.strip=new THREE.Group();
  for(const s of[1,-1])for(const t of[0,1]){const m=new THREE.Mesh(t?st:body,new THREE.ShaderMaterial({uniforms:{...this.u,uSide:{value:s},uStrip:{value:t}},vertexShader:PV,fragmentShader:PF,side:THREE.DoubleSide}));m.frustumCulled=false;m.renderOrder=s<0?1:6;(t?this.strip:this.g).add(m);if(!t)this[s>0?"front":"back"]=m}this.g.add(this.strip)}
 reset(){this.u.uT.value=this.u.uGape.value=this.u.uHot.value=0;this.strip.position.set(0,0,0);this.strip.rotation.set(0,0,0);this.strip.visible=true;this.g.position.set(0,0,0);this.g.rotation.set(0,0,0);this.g.scale.setScalar(1);this.g.visible=true}}
/* ---------- 卡 ---------- */
const KV=`uniform float uBend,uCurl;varying vec2 vU;varying vec3 vN,vW,vTn;const float W=${KW.toFixed(3)},H=${KH.toFixed(3)};
vec3 sh(vec2 p){vec3 q=vec3(p,0.);/* 被拇指往上推：下半截拱起来 */float t=clamp((H*.5-p.y)/H,0.,1.);q.z+=uBend*(t*t*.62)*1.0;q.y+=uBend*t*t*.10;q.z-=uCurl*p.x*p.x*.10;return q;}
void main(){vec2 p=position.xy;vU=uv;vec3 a=sh(p),b=sh(p+vec2(.01,0.)),c=sh(p+vec2(0.,.01));vec4 w=modelMatrix*vec4(a,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*cross(b-a,c-a));vTn=normalize(mat3(modelMatrix)*(b-a));gl_Position=projectionMatrix*viewMatrix*w;}`;
const KF=ENV+`uniform sampler2D map,msk;uniform float uFoil,uRk,uGlow,uShade,uA;uniform vec3 uGc;varying vec2 vU;varying vec3 vN,vW,vTn;const vec2 S=vec2(${KW.toFixed(3)},${KH.toFixed(3)});
float vor(vec2 p,out vec2 id){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=vec2(h21(i+g),h21(i+g+7.7));float d=length(g+o-f);if(d<a){b=a;a=d;id=i+g;}else if(d<b)b=d;}return b-a;}
void main(){vec2 p=(vU-.5)*S;vec2 q=abs(p)-S*.5+.125;float d=length(max(q,0.))-.125;float aa=fwidth(d);float al=1.-smoothstep(-aa,aa*.3,d);if(al<.02)discard;
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(!gl_FrontFacing){N=-N;gl_FragColor=vec4(vec3(.86,.83,.77)*(.5+.4*N.z)*uShade,al*uA);return;}
 vec3 base=pow(texture2D(map,vU).rgb,vec3(2.2)),k=texture2D(msk,vU).rgb;vec2 px=vec2(1./500.,1./698.);float hx=texture2D(msk,vU+vec2(px.x,0.)).b-texture2D(msk,vU-vec2(px.x,0.)).b,hy=texture2D(msk,vU+vec2(0.,px.y)).b-texture2D(msk,vU-vec2(0.,px.y)).b;
 vec3 B=cross(N,vTn);vec3 M=normalize(N-(vTn*hx+B*hy)*.55);vec3 R=reflect(-V,M),e=env(R),e0=env(reflect(-V,N));float df=.86+.14*N.z;
 vec3 c=base*df;c=mix(c,base*(e*1.15+.62),k.r*.92);
 float ph=dot(TILT.xy,vec2(2.3,3.1))+dot(R.xy,vec2(.9,1.2));
 /* 镭射花纹：进阶斜纹，稀有星芒，闪卡碎冰 */float ho=k.g;if(ho>.01){float pt,h;vec2 id;if(uFoil>.5){float v=vor(p*3.1,id);float r=h21(id);pt=smoothstep(.02,.10,v)*(.25+.75*pow(max(0.,.5+.5*sin(r*40.+ph*7.)),4.));h=ph*1.2+r*1.4+p.y*.12;}
  else if(uRk>3.5){float a=atan(p.y-.25,p.x),l=length(p-vec2(0.,.25));pt=.30+.55*pow(max(0.,.5+.5*sin(a*26.)),2.)*pow(max(0.,.5+.5*sin(l*5.-ph*5.)),2.);h=ph+l*.42+a*.08;}
  else{pt=.22+.62*pow(max(0.,.5+.5*sin((p.x+p.y*.55)*15.+ph*2.)),3.);h=ph*1.1+p.x*.35+p.y*.25;}
  vec2 g=p*13.,gi=floor(g);float sr=h21(gi),sp=pow(max(0.,1.-length(fract(g)-.5-.3*(vec2(h21(gi+3.),h21(gi+9.))-.5))*3.4),3.)*pow(max(0.,.5+.5*sin(sr*50.+ph*9.)),14.);
  float band=.35+.9*smoothstep(-.4,1.,sin(ph*2.2+p.y*1.1-p.x*.7));vec3 rb=mix(vec3(1.),hue(h),.80);c+=(rb*pt*band*.62*(.35+base)+vec3(1.)*sp*1.7)*ho;}
 c+=e0*.055+vec3(1.)*pow(clamp(1.-dot(N,V),0.,1.),5.)*.25;
 float bd=smoothstep(-.022,-.004,d);c=mix(c,c*.72+.06,bd);c*=uShade;c+=uGc*uGlow*exp(-abs(d)*7.);
 gl_FragColor=vec4(pow(clamp(c,0.,1.7)/(1.+.08*c),vec3(1./2.2)),al*uA);}`;
const KG=new THREE.PlaneGeometry(KW,KH,14,26);
class Card{constructor(f,rk=0,foil=0,W=null){this.W=W;this.rk=rk;this.foil=foil;this.u={map:{value:TX(f.c)},msk:{value:TX(f.m)},uFoil:{value:foil},uRk:{value:rk},uGlow:{value:0},uGc:{value:new THREE.Color("#ffd257")},uShade:{value:1},uA:{value:1},uBend:{value:0},uCurl:{value:0},...UN};this.m=new THREE.Mesh(KG,new THREE.ShaderMaterial({uniforms:this.u,vertexShader:KV,fragmentShader:KF,side:THREE.DoubleSide,transparent:true}));this.m.frustumCulled=false;SC.add(this.m)}
 kill(){SC.remove(this.m);this.u.map.value.dispose();this.u.msk.value.dispose();this.m.material.dispose()}}
/* ---------- 纸屑、金粉 ---------- */
const FXN=260,FXP=[],FXG=new THREE.BufferGeometry(),fa=new Float32Array(FXN*3),fc=new Float32Array(FXN*4),fs=new Float32Array(FXN*2);for(const[n,a,k]of[["position",fa,3],["aC",fc,4],["aS",fs,2]])FXG.setAttribute(n,new THREE.BufferAttribute(a,k).setUsage(THREE.DynamicDrawUsage));
const FXM=new THREE.Points(FXG,new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{H:{value:800}},vertexShader:`attribute vec4 aC;attribute vec2 aS;varying vec4 c;varying float r;uniform float H;void main(){c=aC;r=aS.y;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=aS.x*H/-m.z;}`,fragmentShader:`varying vec4 c;varying float r;void main(){vec2 q=gl_PointCoord-.5;if(r<0.){float d=length(q);float s=max(0.,1.-abs(q.x)*14.)*max(0.,1.-abs(q.y)*2.2)+max(0.,1.-abs(q.y)*14.)*max(0.,1.-abs(q.x)*2.2);gl_FragColor=vec4(c.rgb*1.2,c.a*min(1.,exp(-d*d*42.)+s*.8));return;}float k=cos(r),s=sin(r);q=vec2(q.x*k-q.y*s,(q.x*s+q.y*k)/(.25+.75*abs(cos(r*1.7))));float a=step(max(abs(q.x)*1.4,abs(q.y)),.36);gl_FragColor=vec4(c.rgb,c.a*a);}`}));FXM.frustumCulled=false;FXM.renderOrder=40;SC.add(FXM);
function spark(p,v,o={}){if(FXP.length>=FXN)FXP.shift();const c=new THREE.Color(o.c||"#ffe08a");FXP.push({p:p.clone(),v,l:o.l||1,t:0,s:o.s||.05,g:o.g==null?-3:o.g,r:o.star?-1:Math.random()*6,w:(Math.random()-.5)*14,c})}
function fxStep(d){for(let i=FXP.length-1;i>=0;i--){const q=FXP[i];q.t+=d;if(q.t>q.l){FXP.splice(i,1);continue}q.v.y+=q.g*d;q.v.multiplyScalar(1-1.1*d);q.p.addScaledVector(q.v,d);if(q.r>=0)q.r+=Math.abs(q.w)*d}FXP.forEach((q,i)=>{fa.set([q.p.x,q.p.y,q.p.z],i*3);const a=Math.min(1,(q.l-q.t)*3);fc.set([q.c.r,q.c.g,q.c.b,a],i*4);fs.set([q.s*(q.r<0?1+.5*Math.sin(q.t*20+i):1),q.r],i*2)});FXG.setDrawRange(0,FXP.length);for(const k of["position","aC","aS"])FXG.attributes[k].needsUpdate=true;FXM.material.uniforms.H.value=R3.domElement.height/(2*Math.tan(CAM.fov*Math.PI/360))}
const burst=(p,n,o={})=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(o.v||3)*(.3+Math.random());spark(p.clone().add(V3((Math.random()-.5)*(o.w||0),(Math.random()-.5)*(o.h||0),0)),V3(Math.cos(a)*s,Math.sin(a)*s+(o.up||0),Math.random()*1.2),{...o,c:Array.isArray(o.c)?pick(o.c):o.c,l:(o.l||1)*(.6+Math.random()*.7),s:(o.s||.05)*(.6+Math.random()*.8)})}};
/* 屏幕点 → z=0 平面 */
const RAY=new THREE.Raycaster,PL=new THREE.Plane(V3(0,0,1),0);function toW(e){const r=R3.domElement.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);RAY.setFromCamera(v,CAM);const o=V3();return RAY.ray.intersectPlane(PL,o)||o}
