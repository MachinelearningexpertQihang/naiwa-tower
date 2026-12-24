/* ===================== 哈基米大乱斗 · 猫 =====================
   整只猫是一堆圆球和胶囊融在一起捏出来的（距离场 → 网格），胖瘦、肌肉、脸型改了就重捏一遍。
   花纹在着色器里按身体位置算；毛是一层层往外长的壳。正面朝 +z，站着约 2 米高 */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* 花色：[名字, 底色, 深色, 浅色(肚皮/白手套), 花纹种类, 白的多少, 鼻子] 种类 0 纯色 1 虎斑 2 奶牛 3 三花 4 重点色 5 渐层 6 无毛 */
const COAT=[["大橘",0xd99a58,0xa8602a,0xf4e6d2,1,.62,0xf08a86],["奶牛",0xf6f4f0,0x1f1e22,0xf6f4f0,2,0,0xf29aa2],["狸花",0x9a8468,0x2c231d,0xdccfb8,1,.35,0xb8604e],["三花",0xf7f3ec,0x231e1e,0xc47c3c,3,0,0xf29aa2],["暹罗",0xe6d8c2,0x33241f,0xe6d8c2,4,0,0x4a3230],["蓝猫",0x76808e,0x5c6573,0x858f9d,0,0,0x59606e],["银渐层",0xf4f3ef,0x6d6f74,0xffffff,5,1,0xd9857c],["布偶",0xfbf5ea,0x84695a,0xffffff,4,1,0xe79a98],["黑猫",0x2a2a33,0x16161c,0x34343f,0,0,0x15151a],["白猫",0xffffff,0xe6e6ee,0xffffff,0,1,0xf5a3ab],["玳瑁",0x261e1c,0xa8622c,0x6e3c1e,3,0,0x3a2a28],["无毛",0xdfae9c,0xbd8070,0xe8bfae,6,0,0xd9857c]];
const EYEC=[["琥珀",0xffb21e],["翠绿",0x59c04a],["湖蓝",0x3ba6f0],["铜色",0xd9741a],["柠檬",0xe9e03a],["紫色",0xa66bea],["鸳鸯",-1]];
const LOOK0=()=>({c:0,e:0,fat:.35,ck:.5,ear:.5,fold:0,mz:.5,ey:.5,tl:.5,hat:0,nk:0,gl:0});
/* ---------- 骨头：四条腿站着捏（真猫的比例），转动只从姿势来。单位约等于：肩高 0.86 ---------- */
/* 骨架 */
const BN=["root","hip","spine","chest","neck","head","earL","earR","armL","foreL","pawL","armR","foreR","pawR","legL","shinL","hockL","toeL","legR","shinR","hockR","toeR","t0","t1","t2","t3","t4","t5"],BI={};BN.forEach((b,i)=>BI[b]=i);
const PARN={root:null,hip:"root",spine:"hip",chest:"spine",neck:"chest",head:"neck",earL:"head",earR:"head",armL:"chest",foreL:"armL",pawL:"foreL",armR:"chest",foreR:"armR",pawR:"foreR",legL:"hip",shinL:"legL",hockL:"shinL",toeL:"hockL",legR:"hip",shinR:"legR",hockR:"shinR",toeR:"hockR",t0:"hip",t1:"t0",t2:"t1",t3:"t2",t4:"t3",t5:"t4"},BP=BN.map(n=>PARN[n]?BI[PARN[n]]:-1);
function rig(k){const m=k.mus,f=k.fat,w=.115+m*.035+f*.03,o={root:[0,0,0],hip:[0,.80,-.44],spine:[0,.80,-.14],chest:[0,.80,.18],neck:[0,.88,.42],head:[0,1.06,.60],earL:[.108,1.225,.585],armL:[w,.80,.33],foreL:[w+.012,.53,.25],pawL:[w-.005,.13,.30],legL:[.10+f*.03,.78,-.47],shinL:[.14+f*.03,.50,-.33],hockL:[.122+f*.02,.25,-.61],toeL:[.122+f*.02,.055,-.55],t0:[0,.84,-.66],t1:[0,.77,-.86],t2:[0,.65,-1.03],t3:[0,.54,-1.21],t4:[0,.49,-1.40],t5:[0,.52,-1.58]};for(const n of["ear","arm","fore","paw","leg","shin","hock","toe"]){const a=o[n+"L"];o[n+"R"]=[-a[0],a[1],a[2]]}return o}
/* ---------- 捏：椭球 {e,c,r} / 胶囊 {a,b,ra,rb}；sub=挖掉 ---------- */
function parts(k){const R=rig(k),m=k.mus,f=k.fat,P=[],E=(c,r,b,s=.05,o={})=>P.push({e:1,c,r,b0:BI[b],b1:BI[b],s,...o}),C=(a,b,ra,rb,ba,bb,s=.04,o={})=>P.push({a,b,ra,rb,b0:BI[ba],b1:BI[bb],s,...o}),ck=k.ck,mz=k.mz,ea=.86+k.ear*.34;
 /* 躯干：胸腔深、腰收、胯窄；胖了肚子往下坠 */
 E([0,.755,.20],[.155+f*.07+m*.03,.215+f*.05+m*.015,.30],"chest",.09);E([0,.765-f*.035,-.13],[.148+f*.13,.178+f*.10,.30],"spine",.1);E([0,.775,-.42],[.145+f*.08+m*.02,.185+f*.05,.235],"hip",.1);if(f>.3)E([0,.60-f*.06,-.22],[.10+f*.07,.10+f*.04,.2],"spine",.09);
 C([0,.82,.36],[0,.99,.545],.155+m*.03+f*.03,.118+m*.02+f*.025,"chest","neck",.08);E([0,.69,.42],[.095+m*.04,.13,.10],"chest",.07);
 if(m>.05)for(const d of[-1,1]){E([d*.062,.70,.455],[.07*m+.02,.085*m+.02,.05*m+.01],"chest",.02);E([d*(R.armL[0]+.012),.80,.32],[.05+.045*m,.1+.04*m,.085+.035*m],"chest",.03)}
 /* 头：颅顶圆、鼻梁直、嘴短，腮帮子两边鼓 */
 E([0,1.112,.615],[.164+ck*.012,.134,.155],"head",.05);for(const d of[-1,1]){E([d*(.092+ck*.026),1.056,.655],[.082+ck*.026,.076+ck*.018,.082],"head",.045);E([d*.034,1.022,.775+mz*.012],[.044,.034,.042],"head",.018);E([d*.062,1.168,.70],[.05,.03,.05],"head",.035)}
 C([0,1.125,.70],[0,1.055,.795+mz*.014],.052,.028,"head","head",.04);E([0,.982,.755+mz*.01],[.036,.028,.036],"head",.022);
 for(const d of[-1,1])E([d*.076,1.112,.79],[.044,.04,.05],"head",.026,{sub:1});
 for(const d of["L","R"]){const q=d==="L"?1:-1,e=R["ear"+d],h=.138*ea,fo=k.fold;const tp=[e[0]+q*(.060-.01*fo),e[1]+h*(1-fo*.75)-.03,e[2]+.0+fo*.10];C([e[0]-q*.006,e[1]-.055,e[2]],tp,(.094)*ea,.016,"ear"+d,"ear"+d,.028,{fz:.36,ear:1});C([e[0]-q*.002,e[1]-.045,e[2]+.05],[lerp(e[0],tp[0],.86),lerp(e[1],tp[1],.84),tp[2]+.034],.064*ea,.006,"ear"+d,"ear"+d,.012,{fz:.62,sub:1,ear:1});
  /* 前腿 */E([(R["arm"+d][0]),.70,.31],[.058+m*.03+f*.02,.15,.088+m*.03],"arm"+d,.05,{l0:0,l1:0});C([R["arm"+d][0],.74,.31],R["fore"+d],.075+m*.03+f*.015,.058+m*.022+f*.01,"arm"+d,"fore"+d,.04,{l0:0,l1:.35});C(R["fore"+d],R["paw"+d],.056+m*.022+f*.008,.039+m*.008+f*.006,"fore"+d,"paw"+d,.025,{l0:.35,l1:.82});if(m>.1)E([R["fore"+d][0]+q*.012,.44,.265],[.03+m*.03,.085,.03+m*.03],"fore"+d,.02,{l0:.45,l1:.45});
  const pa=(b,w)=>{const[x,,z]=R[b+d];E([x,.052,z+w],[.053,.044,.066],b+d,.03,{l0:.95,l1:.95});for(let i=0;i<4;i++){const a=(i-1.5);E([x+a*.027,.037,z+w+.058-Math.abs(a)*.011],[.0175,.027,.03],b+d,.01,{l0:1,l1:1})}};C(R["paw"+d],[R["paw"+d][0],.06,R["paw"+d][2]+.03],.04+m*.008,.044,"paw"+d,"paw"+d,.02,{l0:.85,l1:.95});pa("paw",.035);
  /* 后腿：大腿厚、膝盖往前、脚跟往后 */E([R["leg"+d][0]+q*.012,.665,-.44],[.07+m*.03+f*.03,.17,.15+m*.02],"leg"+d,.06,{l0:0,l1:0});C([R["leg"+d][0]+q*.01,.68,-.42],R["shin"+d],.095+m*.03+f*.02,.066+m*.014,"leg"+d,"shin"+d,.05,{l0:0,l1:.35});C(R["shin"+d],R["hock"+d],.064+m*.018,.034+m*.004,"shin"+d,"hock"+d,.03,{l0:.35,l1:.7});C(R["hock"+d],[R["toe"+d][0],.07,R["toe"+d][2]],.034,.037,"hock"+d,"toe"+d,.02,{l0:.7,l1:.92});pa("toe",.03)}
 const tr=.022+k.tl*.022;for(let i=0;i<5;i++)C(R["t"+i],R["t"+(i+1)],tr*(i?1:1.15),tr,"t"+i,"t"+(i+1),.02,{t0:i/6,t1:(i+1)/6});{const a=R.t5;C(a,[0,a[1]+.05,a[2]-.13],tr,tr*.62,"t5","t5",.015,{t0:.83,t1:1})}
 return{P,R}}
function dist(p,x,y,z){if(p.e){const a=(x-p.c[0])/p.r[0],b=(y-p.c[1])/p.r[1],c=(z-p.c[2])/p.r[2],l=Math.sqrt(a*a+b*b+c*c),g=Math.sqrt(a*a/(p.r[0]*p.r[0])+b*b/(p.r[1]*p.r[1])+c*c/(p.r[2]*p.r[2]))||1e-6;p.t=.5;return l<1e-4?-Math.min(...p.r):l*(l-1)/g}
 const f=p.fz||1,bx=p.b[0]-p.a[0],by=p.b[1]-p.a[1],bz=(p.b[2]-p.a[2])/f,ax=x-p.a[0],ay=y-p.a[1],az=(z-p.a[2])/f,t=cl((ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz),0,1),dx=ax-bx*t,dy=ay-by*t,dz=az-bz*t;p.t=t;return(Math.sqrt(dx*dx+dy*dy+dz*dz)-lerp(p.ra,p.rb,t))*(f<1?.72:1)}
/* 表面网格（surface nets） */
function sculpt(k,H=.0165){const{P,R}=parts(k),x0=-.44,y0=-.03,z0=-1.82,nx=Math.ceil(.88/H)+1,ny=Math.ceil(1.56/H)+1,nz=Math.ceil(2.78/H)+1,F=new Float32Array(nx*ny*nz).fill(9),I=(i,j,l)=>i+nx*(j+ny*l);
 for(const p of P){const q=p.s*2+H*3,lo=[0,1,2].map(a=>p.e?p.c[a]-p.r[a]:Math.min(p.a[a],p.b[a])-Math.max(p.ra,p.rb)),hi=[0,1,2].map(a=>p.e?p.c[a]+p.r[a]:Math.max(p.a[a],p.b[a])+Math.max(p.ra,p.rb)),L=[x0,y0,z0].map((o,a)=>Math.max(0,Math.floor((lo[a]-q-o)/H))),U=[nx,ny,nz].map((n,a)=>Math.min(n-1,Math.ceil((hi[a]+q-[x0,y0,z0][a])/H)));
  for(let l=L[2];l<=U[2];l++)for(let j=L[1];j<=U[1];j++)for(let i=L[0];i<=U[0];i++){const c=I(i,j,l),d=dist(p,x0+i*H,y0+j*H,z0+l*H),o=F[c];if(p.sub){if(o>8)continue;const e=-d,h=Math.max(p.s-Math.abs(o-e),0)/p.s;F[c]=Math.max(o,e)+h*h*p.s*.25;continue}if(o>8){F[c]=d;continue}const h=Math.max(p.s-Math.abs(o-d),0)/p.s;F[c]=Math.min(o,d)-h*h*p.s*.25}}
 const id=new Int32Array(nx*ny*nz).fill(-1),pos=[],nor=[],ix=[];
 for(let l=0;l<nz-1;l++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=[];let m=0;for(let q=0;q<8;q++){const w=F[I(i+(q&1),j+(q>>1&1),l+(q>>2))];v.push(w);if(w<0)m|=1<<q}if(m===0||m===255)continue;let n=0,X=0,Y=0,Z=0;for(let a=0;a<8;a++)for(const b of[1,2,4]){if(a&b)continue;const c=a|b;if((v[a]<0)===(v[c]<0))continue;const t=v[a]/(v[a]-v[c]);X+=(a&1)+(b===1?t:0);Y+=(a>>1&1)+(b===2?t:0);Z+=(a>>2)+(b===4?t:0);n++}X/=n;Y/=n;Z/=n;
  const g=(e,s)=>{let r=0;for(let q=0;q<8;q++){if(q&e)continue;const o=e===1?[(q>>1&1)?Y:1-Y,(q>>2)?Z:1-Z]:e===2?[(q&1)?X:1-X,(q>>2)?Z:1-Z]:[(q&1)?X:1-X,(q>>1&1)?Y:1-Y];r+=(v[q|e]-v[q])*o[0]*o[1]}return r},gx=g(1),gy=g(2),gz=g(4),gl=Math.hypot(gx,gy,gz)||1;id[I(i,j,l)]=pos.length/3;pos.push(x0+(i+X)*H,y0+(j+Y)*H,z0+(l+Z)*H);nor.push(gx/gl,gy/gl,gz/gl)}
 const Q=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)};
 for(let l=1;l<nz-1;l++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[I(i,j,l)]<0;if(s!==F[I(i+1,j,l)]<0)Q(id[I(i,j-1,l-1)],id[I(i,j,l-1)],id[I(i,j,l)],id[I(i,j-1,l)],s);if(s!==F[I(i,j+1,l)]<0)Q(id[I(i-1,j,l-1)],id[I(i-1,j,l)],id[I(i,j,l)],id[I(i,j,l-1)],s);if(s!==F[I(i,j,l+1)]<0)Q(id[I(i-1,j-1,l)],id[I(i,j-1,l)],id[I(i,j,l)],id[I(i-1,j,l)],s)}
 /* 每个点跟着最近的几块走；顺便记下它在四肢、尾巴、耳朵上的位置，花纹要用 */
 const n=pos.length/3,si=new Uint16Array(n*4),sw=new Float32Array(n*4),lm=new Float32Array(n*3),B=new Float32Array(BN.length);
 for(let i=0;i<n;i++){B.fill(0);let W=0,a=0,t=0,e=0;for(const p of P){if(p.sub)continue;const d=dist(p,pos[i*3],pos[i*3+1],pos[i*3+2]);if(d>.16)continue;const w=Math.exp(-Math.max(d,-.02)*(p.s<.035?85:55));const u=p.b0===p.b1?0:sst(.12,.95,p.t);B[p.b0]+=w*(1-u);B[p.b1]+=w*u;W+=w;if(p.l1!=null)a+=w*lerp(p.l0,p.l1,p.t);if(p.t1)t+=w*(.12+lerp(p.t0,p.t1,p.t));if(p.ear)e+=w}lm[i*3]=a/W;lm[i*3+1]=t/W;lm[i*3+2]=e/W;let s=0;for(let q=0;q<4;q++){let b=0;for(let j=1;j<B.length;j++)if(B[j]>B[b])b=j;si[i*4+q]=b;sw[i*4+q]=B[b];s+=B[b];B[b]=0}for(let q=0;q<4;q++)sw[i*4+q]/=s||1}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));g.setAttribute("skinIndex",new THREE.BufferAttribute(si,4));g.setAttribute("skinWeight",new THREE.BufferAttribute(sw,4));g.setAttribute("aL",new THREE.BufferAttribute(lm,3));g.setIndex(ix);g.boundingSphere=new THREE.Sphere(V3(0,.8,0),3);return{g,R}}
/* ---------- 毛皮着色器：一根根的毛顺着身体往后、往下倒；光照在线性空间算，最后压一下高光 ---------- */
const LIT={dir:{value:V3(.5,.75,.55).normalize()},sun:{value:new THREE.Color(2.5,2.3,2.0)},amb:{value:new THREE.Color(.46,.52,.66)},gnd:{value:new THREE.Color(.34,.28,.24)},rim:{value:new THREE.Color(1.1,1.0,.9)},rd:{value:V3(-.55,.35,-.75).normalize()}};
const VS=`#include <common>
#include <skinning_pars_vertex>
attribute vec3 aL;uniform float sh,ln,ruf;varying vec3 vP,vN,vW,vL,vB,vT;
void main(){vP=position;vL=aL;vB=normal;
#include <skinbase_vertex>
vec3 q=position;float hd=smoothstep(.50,.60,q.z)*smoothstep(.90,.99,q.y);
/* 毛往哪倒：身上往尾巴，腿往下，脸从鼻子往外 */
vec3 fw=mix(vec3(0.,-.35,-1.),vec3(0.,-1.,-.12),smoothstep(0.,.25,aL.x));fw=mix(fw,normalize(q-vec3(0.,1.07,.86))*vec3(1.2,1.,1.),hd);fw=mix(fw,vec3(0.,-.25,-1.),step(.01,aL.y));fw=mix(fw,vec3(0.,1.,0.),aL.z);
vec3 tg=normalize(fw-normal*dot(fw,normal)+1e-4);
float fl=ln*(1.-smoothstep(.1,.75,aL.x)*.72)*(1.-aL.z*.7);fl*=1.+.7*smoothstep(.01,.2,aL.y);
fl*=1.+.55*(1.-hd)*smoothstep(-.2,-.8,normal.y)*(1.-aL.x);/* 肚皮 */
fl*=1.+(.5+ruf)*(1.-hd)*smoothstep(.30,.45,q.z)*smoothstep(1.,.75,aL.x+.0)*(1.-aL.x);/* 胸口 */
float ey=length(vec3(abs(q.x)-.078,(q.y-1.112),(q.z-.79)*.6)),mu=length((q-vec3(0.,1.04,.80))*vec3(.8,1.,1.));float face=min(smoothstep(.035,.12,ey),smoothstep(.05,.2,mu));fl*=mix(1.,.10+.75*face,hd);
fl*=1.+(.7+ruf)*hd*smoothstep(.09,.15,abs(q.x))*smoothstep(1.10,1.02,q.y);/* 腮毛 */
vec3 objectNormal=normal;
#include <skinnormal_vertex>
vec4 st=vec4(tg,0.);vec3 T=vec3(0.);T+=(boneMatX*st).xyz*skinWeight.x;T+=(boneMatY*st).xyz*skinWeight.y;T+=(boneMatZ*st).xyz*skinWeight.z;T+=(boneMatW*st).xyz*skinWeight.w;
vec3 transformed=position+normal*fl*sh*(1.-.28*sh)+tg*fl*sh*sh*1.05;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);w.y-=sh*sh*fl*.12;vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);vT=normalize(mat3(modelMatrix)*T);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`precision highp float;uniform float sh,hurt,pt,wh,ln;uniform vec3 c0,c1,c2,dir,sun,amb,gnd,rim,rd;varying vec3 vP,vN,vW,vL,vB,vT;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+31.7),h1(p+71.3));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 p=vP;float ax=abs(p.x);
 vec3 q=p*mix(158.,196.,smoothstep(.55,.62,p.z));q=vec3(q.x*.8+q.y*.48+q.z*.36,q.y*.79-q.x*.58+q.z*.2,q.z*.89-q.x*.2-q.y*.4)+1.6*vec3(ns(p*61.),ns(p*57.+9.),ns(p*66.+4.));vec3 ci=floor(q),jt=h3(ci);float r=jt.x;
 if(sh>.01){vec3 d=fract(q)-(.3+.4*jt.yzx);d-=vB*dot(d,vB);float a=1.-smoothstep(.0,.62,length(d));if(a<sh*(.75+.5*r)||r<sh*.55-.12)discard;}
 float n=ns(p*5.),n2=ns(p*17.),n3=ns(p*46.),hd=smoothstep(.50,.60,p.z)*smoothstep(.90,.99,p.y)*(1.-vL.z);
 float dn=smoothstep(.1,-.75,vB.y),bel=(1.-hd)*max(dn,smoothstep(.36,.48,p.z+(n2-.5)*.06)*smoothstep(.085,.05,ax-(n2-.5)*.03)*smoothstep(.35,-.05,vB.y))*(1.-smoothstep(.02,.2,vL.x))*(1.-smoothstep(0.,.05,vL.y));
 float ml=length((p-vec3(0.,1.018,.81))*vec3(1.,1.25,.8)),muz=hd*(1.-smoothstep(.055,.085,ml+(n2-.5)*.02)),chin=hd*smoothstep(1.02,.98,p.y);
 float ey=length((vec2(ax,p.y)-vec2(.078,1.112))*vec2(1.,1.15)),ering=hd*smoothstep(.70,.74,p.z)*(1.-smoothstep(.045,.066,ey));
 float sock=smoothstep(.80,.86,vL.x+(n2-.5)*.07),lw=max(bel,max(muz,chin));vec3 c=c0;
 if(pt<.5){c=mix(c0,c1,n*.6);c=mix(c,c0*1.25,.2*bel);}
 else if(pt<1.5){float wv=(n-.5)*3.2+(n2-.5)*1.3,s;
  float sp=smoothstep(.045,.015,ax-(n2-.5)*.015)*smoothstep(.86,.93,p.y)*(1.-hd);
  s=sin(p.z*43.+p.y*7.+wv);s=smoothstep(.1,.75,s+.35*(p.y-.75)*2.);if(vL.x>.03)s=mix(s,smoothstep(.3,.9,sin(p.y*50.+p.z*8.+wv*1.3))*.75,smoothstep(.03,.15,vL.x));if(vL.y>.02)s=smoothstep(-.1,.5,sin(vL.y*42.));s=max(s,sp);if(vL.y>.9)s=1.;
  if(hd>.4){float fr=smoothstep(1.150,1.18,p.y)*smoothstep(.15,.10,ax);float M=smoothstep(.2,.8,sin(ax*150.-(p.y-1.2)*32.+1.4))*fr;float cs=smoothstep(.1,.7,sin((p.y-1.06)*125.-(p.z)*42.+ax*30.))*smoothstep(.085,.115,ax)*smoothstep(1.15,1.11,p.y);float el=smoothstep(.012,.003,abs(p.y-1.118+(ax-.115)*.35))*smoothstep(.115,.125,ax);s=max(max(M,cs*.85),el);s*=1.-muz;}
  s*=1.-bel*.8;vec3 bs=mix(c0,c0*vec3(1.16,1.1,1.02),n2);bs=mix(bs,c1,.22*smoothstep(.2,.9,vB.y)*(1.-hd));c=mix(bs,c1,s*.88);
  c=mix(c,c2,lw*.92);c=mix(c,c2,ering*.75);c=mix(c,c2,sock*step(.5,wh)*.95);c*=mix(1.,.72+.56*fract(sh*2.+r),.35);}
 else if(pt<2.5){float m=ns(p*vec3(2.6,2.2,2.9)+vec3(3.7,1.2,8.3));float b=smoothstep(.47,.49,m+.16*smoothstep(-.2,.8,vB.y)-.10+(n3-.5)*.02);b*=1.-bel;if(hd>.4){b=smoothstep(.0,.012,ax*1.05+(p.y-1.165)*.62-.012+(n2-.5)*.012);b=max(b,smoothstep(1.2,1.22,p.y-ax*.1)*step(.02,ax));b*=1.-muz;}b*=1.-sock;if(vL.y>.03)b=1.;if(vL.z>.25)b=1.;c=mix(c0,c1,b);}
 else if(pt<3.5){float m=ns(p*vec3(3.,2.4,3.1)+vec3(1.3,7.7,2.)),k=ns(p*vec3(2.8,2.6,2.7)+vec3(9.1,.4,5.));if(hd>.4){m=p.x>.01?.55+(p.y-1.12)*2.6:.2;k=p.x<-.01?.55+(p.y-1.12)*2.6:.2;}float w=smoothstep(.35,-.3,vB.y)*.12;c=mix(c0,c2,smoothstep(.51,.525,m-w+(n3-.5)*.02));c=mix(c,c1,smoothstep(.53,.545,k-w+(n3-.5)*.02));if(vL.y>.02)c=sin(vL.y*24.)>0.?c1:c2;if(c0.r<.1){c=mix(c0,mix(c1,c2,n),smoothstep(.45,.62,n2*.6+n*.4));}else c=mix(c,c0,max(max(muz,bel),sock));}
 else if(pt<4.5){float d=max(max(smoothstep(.38,.8,vL.x),smoothstep(.0,.12,vL.y)),smoothstep(.1,.5,vL.z));float fc=hd*(1.-smoothstep(.07,.15,length((vec2(p.x,p.y)-vec2(0.,1.07))*vec2(.9,1.))))*smoothstep(.62,.72,p.z);if(wh>.5){fc*=smoothstep(.008,.03,ax-(1.17-p.y)*.32);d*=1.-sock;}d=max(d,fc);vec3 bs=mix(c0,c0*vec3(.80,.72,.62),.55*smoothstep(-.1,.8,vB.y)*(1.-hd)*n);c=mix(bs,c1,d*.95);}
 else if(pt<5.5){float d=(.35+.5*n2)*smoothstep(-.25,.7,vB.y)*(1.-hd*.5);d=max(d,smoothstep(.15,.6,sin(p.z*40.+n*3.))*.22*(1.-hd));if(vL.y>.02)d=.5;d=max(d,hd*smoothstep(1.17,1.24,p.y)*.5);d*=1.-lw;c=mix(c0,c1,d*smoothstep(.35,1.,sh+r*.3));}
 else{float w=sin((p.z*70.+p.y*30.)+n*14.)*.5+.5;c=mix(c0,c1,w*w*.4*(1.-dn*.5)+.10+.25*n2);}
 float pk=smoothstep(.35,.7,vL.z)*smoothstep(.2,.7,vB.z);c=mix(c,vec3(.72,.34,.30),pk*(sh<.35?.85:.25));
 c*=mix(vec3(1.),vec3(.12,.07,.07),ering*(1.-smoothstep(.034,.043,ey))*.75);
 c*=.80+.42*r;c*=pt>5.5?1.:mix(.42,1.12,pow(sh,.7));
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW),T=normalize(vT);float nl=dot(N,dir),d=clamp(nl*.62+.38,0.,1.);d*=d*1.15;
 vec3 L=mix(gnd,amb,N.y*.5+.5)+sun*d*.62;float ao=mix(.55,1.,smoothstep(0.,.55,vW.y))*mix(.72,1.,smoothstep(-.9,.2,N.y));
 vec3 H=normalize(dir+V);float th=dot(T,H),sp=pow(max(1.-th*th,0.),26.)*smoothstep(-.1,.4,nl),fr=pow(1.-max(dot(N,V),0.),3.);
 vec3 o=c*L*ao;if(pt>5.5)o+=vec3(.5,.42,.38)*(pow(max(dot(N,H),0.),26.)*.30)+c*fr*.35;else o+=(c*.55+.03)*sun*sp*.16*sh+rim*(c*.7+.08)*fr*(.25+.9*max(dot(N,rd),0.))*(.3+sh);
 o=mix(o,vec3(1.1,.18,.10),hurt*.55);o=(o*(2.51*o+.03))/(o*(2.43*o+.59)+.14);gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(.4545)),1.);
}`;
/* ---------- 眼睛和嘴：画在贴着眼窝的小曲面上，换表情就换图 ---------- */
const FT={},mkc=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"));const t=new THREE.CanvasTexture(c);t.anisotropy=8;return t};
/* 画的是它自己的左眼（观众看在右边），内眼角在左下、外眼角在右上 */
function eyeT(k,col,fl){const id=k+col+fl;return FT[id]=FT[id]||mkc(320,320,g=>{if(fl){g.translate(320,0);g.scale(-1,1)}g.lineCap=g.lineJoin="round";const rng=(()=>{let q=7;return()=>(q=q*16807%2147483647)/2147483647})();
 const O={open:[58,232],wide:[34,256],angry:[112,222],half:[136,220],hurt:[168,204]}[k]||[58,232],lid=o=>{g.beginPath();g.moveTo(34,206+o);g.bezierCurveTo(66,O[0]+18,k==="angry"?190:168,O[0]-24+(k==="angry"?24:0),292,k==="angry"?96:122);g.bezierCurveTo(290,178,232,O[1]+18+o,150,O[1]+8+o);g.bezierCurveTo(98,O[1]-2+o,64,224+o,34,206+o)};
 if(k==="sleep"||k==="happy"||k==="hurt"){g.strokeStyle="#160d0a";g.lineWidth=k==="hurt"?20:15;g.beginPath();if(k==="happy"){g.moveTo(40,206);g.quadraticCurveTo(160,92,286,150)}else if(k==="hurt"){g.moveTo(60,110);g.lineTo(214,168);g.lineTo(74,214)}else{g.moveTo(38,190);g.quadraticCurveTo(150,232,288,150)}g.stroke();return}
 g.fillStyle="#120a08";g.lineWidth=26;g.strokeStyle="#120a08";lid(0);g.fill();g.stroke();g.save();lid(0);g.clip();
 const cx=160,cy=150,c=new THREE.Color(col),css=(m,w=0)=>{const q=c.clone().multiplyScalar(m).lerp(new THREE.Color(1,.98,.8),w);return"#"+q.getHexString()},R=128,q=g.createRadialGradient(cx,cy,12,cx,cy,R);q.addColorStop(0,css(.75,.1));q.addColorStop(.35,css(1,.18));q.addColorStop(.72,css(.92));q.addColorStop(.93,css(.48));q.addColorStop(1,"#1a100a");g.fillStyle=q;g.fillRect(0,0,320,320);
 for(let i=0;i<170;i++){const t=rng()*6.283,r0=26+rng()*30,r1=70+rng()*50;g.strokeStyle=rng()<.5?css(1,.5):css(.45);g.globalAlpha=.1+rng()*.2;g.lineWidth=1+rng()*2.4;g.beginPath();g.moveTo(cx+Math.cos(t)*r0,cy+Math.sin(t)*r0);g.lineTo(cx+Math.cos(t+.05)*r1,cy+Math.sin(t+.05)*r1);g.stroke()}g.globalAlpha=1;
 const pw={open:36,wide:78,angry:15,half:34}[k]||36,ph={wide:88,angry:98}[k]||84;g.fillStyle="#050304";g.beginPath();g.moveTo(cx,cy-ph);g.quadraticCurveTo(cx+pw*1.9,cy,cx,cy+ph);g.quadraticCurveTo(cx-pw*1.9,cy,cx,cy-ph);g.fill();
 const sg=g.createLinearGradient(0,O[0]-10,0,O[0]+110);sg.addColorStop(0,"rgba(10,4,2,.78)");sg.addColorStop(1,"rgba(10,4,2,0)");g.fillStyle=sg;g.fillRect(0,0,320,320);
 g.fillStyle="rgba(255,255,255,.95)";g.beginPath();g.ellipse(116,Math.max(112,O[0]+52),22,17,-.5,0,7);g.fill();g.fillStyle="rgba(220,235,255,.35)";g.beginPath();g.ellipse(204,196,34,13,-.45,0,7);g.fill();g.restore()})}
function mouT(k){return FT["m"+k]=FT["m"+k]||mkc(320,320,g=>{g.lineCap=g.lineJoin="round";const L=(w,c,f)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();f();g.stroke()};if(k==="w"||k==="flat"||k==="smug"){for(const[w,c]of[[13,"rgba(40,16,12,.35)"],[6,"#2a120e"]]){L(w,c,()=>{g.moveTo(160,96);g.lineTo(160,142)});for(const d of[-1,1])L(w,c,()=>{g.moveTo(160,142);g.bezierCurveTo(160+d*18,k==="flat"?146:172,160+d*52,k==="flat"?158:178,160+d*92,k==="flat"?196:k==="smug"?128:152)})}return}
 const W={hiss:118,a:70,o:40}[k]||70,Hh={hiss:196,a:120,o:74}[k]||110,T=112;g.fillStyle="#1c0809";g.beginPath();g.moveTo(160-W,T+6);g.quadraticCurveTo(160-W*.5,T-26,160,T-6);g.quadraticCurveTo(160+W*.5,T-26,160+W,T+6);g.bezierCurveTo(160+W*.95,T+Hh*.8,160+W*.5,T+Hh,160,T+Hh);g.bezierCurveTo(160-W*.5,T+Hh,160-W*.95,T+Hh*.8,160-W,T+6);g.fill();g.save();g.clip();
 let q=g.createRadialGradient(160,T+Hh*.42,4,160,T+Hh*.42,W);q.addColorStop(0,"#3a0c10");q.addColorStop(1,"#9c4048");g.globalAlpha=.8;g.fillStyle=q;g.fillRect(0,0,320,320);g.globalAlpha=1;q=g.createLinearGradient(0,T+Hh*.45,0,T+Hh);q.addColorStop(0,"#e08a8c");q.addColorStop(1,"#b85860");g.fillStyle=q;g.beginPath();g.ellipse(160,T+Hh*.86,W*.52,Hh*.36,0,0,7);g.fill();L(4,"rgba(120,40,46,.6)",()=>{g.moveTo(160,T+Hh*.55);g.lineTo(160,T+Hh)});
 g.fillStyle="#fbf6e8";if(k!=="o")for(const d of[-1,1]){g.beginPath();g.moveTo(160+d*W*.62,T-14);g.quadraticCurveTo(160+d*W*.6,T+Hh*.2,160+d*W*.48,T+Hh*.4);g.quadraticCurveTo(160+d*W*.38,T+Hh*.18,160+d*W*.34,T-14);g.fill();if(k==="hiss"){g.beginPath();g.moveTo(160+d*W*.6,T+Hh);g.quadraticCurveTo(160+d*W*.56,T+Hh*.76,160+d*W*.5,T+Hh*.64);g.quadraticCurveTo(160+d*W*.4,T+Hh*.8,160+d*W*.36,T+Hh);g.fill()}}for(let i=-2;i<3;i++){g.beginPath();g.ellipse(160+i*W*.1,T-4,W*.045,9,0,0,7);g.fill()}g.restore();L(7,"#1c0a08",()=>{g.moveTo(160-W,T+6);g.quadraticCurveTo(160-W*.5,T-26,160,T-6);g.quadraticCurveTo(160+W*.5,T-26,160+W,T+6)})})}
/* ---------- 一只猫 ---------- */
const HATS=["不戴","红头巾","小黄帽","王冠","墨镜","厨师帽","发带"],NECK=["不戴","铃铛","领结","金链子","围巾"],GLOV=["光爪","红拳套","蓝拳套","金拳套"];
const toon=(c,o={})=>new THREE.MeshPhongMaterial({color:c,shininess:50,specular:0x333333,...o});
class Cat{
 constructor(look,mus=.2,o={}){this.g=new THREE.Group();this.u={hurt:{value:0},pt:{value:0},wh:{value:0},ln:{value:.03},ruf:{value:0},c0:{value:new THREE.Color()},c1:{value:new THREE.Color()},c2:{value:new THREE.Color()}};this.layers=o.layers||16;this.sc=o.sc||1;this.face="open";this.mou="w";this.bl=2;this.cur=null;this.sq=0;this.sqv=0;this.set(look,mus)}
 set(look,mus=this.mus){this.look=look={...LOOK0(),...look};this.mus=mus;const co=COAT[look.c]||COAT[0],K={...look,mus:cl(mus,0,1)};const{g,R}=sculpt(K);this.R=R;if(this.body){this.body.forEach(m=>this.g.remove(m));this.geo.dispose();this.sk.dispose&&this.sk.dispose();this.g.remove(this.b.root)}this.geo=g;
  const b=this.b={};this.bn=BN.map((n,i)=>{const e=new THREE.Bone(),p=BP[n]!=null?BP[n]:BP[i],q=p<0?[0,0,0]:R[BN[p]];e.position.set(R[n][0]-q[0],R[n][1]-q[1],R[n][2]-q[2]);e.o=e.position.clone();b[n]=e;if(p>=0)b[BN[p]].add(e);return e});this.g.add(b.root);b.root.updateMatrixWorld(true);const inv=BN.map(n=>new THREE.Matrix4().makeTranslation(-R[n][0],-R[n][1],-R[n][2]));this.sk=new THREE.Skeleton(this.bn,inv);
  const u=this.u,L=[7,6].includes(look.c)?.052:look.c===5?.026:.032;u.c0.value.set(co[1]).convertSRGBToLinear();u.c1.value.set(co[2]).convertSRGBToLinear();u.c2.value.set(co[3]).convertSRGBToLinear();u.pt.value=co[4];u.wh.value=co[5];u.ln.value=co[4]===6?0:L;u.ruf.value=L>.05?1:0;const N=co[4]===6?1:this.layers;this.body=[];for(let i=0;i<N;i++){const m=new THREE.SkinnedMesh(g,new THREE.ShaderMaterial({uniforms:{...u,...LIT,sh:{value:i/Math.max(1,N-1)*.98}},vertexShader:VS,fragmentShader:FS,skinning:true}));m.bind(this.sk,new THREE.Matrix4());m.frustumCulled=false;m.renderOrder=i;this.g.add(m);this.body.push(m)}
  this.dress(co,R,b);this.g.scale.setScalar(this.sc)}
 dress(co,R,b){const L=this.look,H=(m,x,y,z)=>{m.position.set(x-R.head[0],y-R.head[1],z-R.head[2]);b.head.add(m);return m},es=.98+L.ey*.28,mz=L.mz*.013;
  const cap=(r,a)=>{const g=new THREE.SphereGeometry(r,24,16,0,7,0,a);g.rotateX(Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv,R0=r*Math.sin(a);for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/R0*.5,.5+p.getY(i)/R0*.5);g.translate(0,0,-r*Math.cos(a));return g};
  this.eye=[1,-1].map(d=>{const m=new THREE.Mesh(cap(.066,.86),new THREE.MeshBasicMaterial({transparent:true,alphaTest:.04}));H(m,d*.0775,1.113,.772);m.rotation.set(-.10,d*.44,0,"YXZ");m.scale.set(es,es,1);m.renderOrder=30;return m});
  /* 鼻头：倒三角 */const ng=new THREE.SphereGeometry(.021,18,14),np=ng.attributes.position;for(let i=0;i<np.count;i++){const y=np.getY(i)/.021;np.setX(i,np.getX(i)*(y<0?1.18+y*.75:1.18-y*.12));np.setZ(i,np.getZ(i)*.72)}ng.computeVertexNormals();const no=new THREE.Mesh(ng,new THREE.MeshPhongMaterial({color:co[6],shininess:70,specular:0x555555}));H(no,0,1.054,.819+mz).renderOrder=31;
  this.mo=new THREE.Mesh(cap(.085,.72),new THREE.MeshBasicMaterial({transparent:true,alphaTest:.04}));H(this.mo,0,1.011,.8015+mz).renderOrder=30;this.mo.rotation.x=.10;
  const wm=new THREE.MeshBasicMaterial({color:L.c===8?0x9a9aa6:0xffffff,transparent:true,opacity:.85});for(const d of[-1,1])for(let i=0;i<8;i++){const r=i%4,q=i>3?1:0,ln=.17+.09*((i*7)%5)/5,c=new THREE.QuadraticBezierCurve3(V3(0,0,0),V3(d*ln*.6,.022-r*.012,-.01),V3(d*ln,-.012-r*.03,-.07)),g=new THREE.TubeGeometry(c,7,.0011,4);const p=g.attributes.position;for(let v=0;v<p.count;v++){const t=Math.floor(v/5)/7,o=c.getPoint(t),k=1-t*.75;p.setXYZ(v,o.x+(p.getX(v)-o.x)*k,o.y+(p.getY(v)-o.y)*k,o.z+(p.getZ(v)-o.z)*k)}H(new THREE.Mesh(g,wm),d*(.046+q*.012),1.034-r*.0085,.797-q*.012+mz).renderOrder=32}
  for(const d of[-1,1])for(let i=0;i<3;i++){const c=new THREE.QuadraticBezierCurve3(V3(0,0,0),V3(d*.02,.07,0),V3(d*(.05+i*.02),.12-i*.012,-.03));H(new THREE.Mesh(new THREE.TubeGeometry(c,6,.0009,4),wm),d*(.064+i*.012),1.17,.752)}
  this.fk="";this.look2()}
 look2(){const c=EYEC[this.look.e][1],k=this.face+this.mou+c;if(k===this.fk)return;this.fk=k;this.eye.forEach((m,i)=>{m.material.map=eyeT(this.face==="blink"?"sleep":this.face,c<0?(i?0x3ba6f0:0xffb21e):c,i);m.material.needsUpdate=true});this.mo.material.map=mouT(this.mou);this.mo.material.needsUpdate=true}
 expr(f,m){this.xf=f;this.mou=m||"w"}
 ik(a,b,c,T,pole,par,max=1.3){const A=this.b[a],B=this.b[b],C=this.b[c],l1=B.o.length(),l2=C.o.length();par.updateWorldMatrix(true,false);const M=_m.copy(this.g.matrixWorld).invert().multiply(par.matrixWorld),I=_m2.copy(M).invert(),t=_a.copy(T).applyMatrix4(I).sub(A.position),D=Math.max(.05,t.length()),s=cl(D/(l1+l2)*1.002,1,max),L1=l1*s,L2=l2*s,d=Math.min(D,(L1+L2)*.999);t.normalize();const p=_b.copy(pole).transformDirection(I);p.addScaledVector(t,-p.dot(t)).normalize();const ca=cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),u=_c.copy(t).multiplyScalar(ca).addScaledVector(p,Math.sqrt(1-ca*ca));A.quaternion.setFromUnitVectors(_d.copy(B.o).normalize(),u);B.position.copy(B.o).multiplyScalar(s);const e=_e.copy(u).multiplyScalar(L1),f=_f.copy(t).multiplyScalar(d).sub(e).normalize().applyQuaternion(_q.copy(A.quaternion).invert());B.quaternion.setFromUnitVectors(_d.copy(C.o).normalize(),f);C.position.copy(C.o).multiplyScalar(s)}
 /* 让骨头 n 在模型里正好转成 e（爪子放平用） */
 orient(n,e){const b=this.b[n];b.parent.updateWorldMatrix(true,false);b.parent.getWorldQuaternion(_q).invert();this.g.getWorldQuaternion(_q2);b.quaternion.copy(_q).multiply(_q2).multiply(_q3.setFromEuler(e))}
 /* 姿势：hp 胯的位移 [x,y,z]，rx 胯的俯仰（负=立起来），sp ch nk hd 四段弯，L R 前爪落点，pl pr 前爪转角，fl fr 后脚落点，fa 脚跟角度 */
 pose(p,d,rate=14){const q=this.cur=this.cur||JSON.parse(JSON.stringify(p)),k=1-Math.exp(-rate*d);for(const n in p){const v=p[n];if(Array.isArray(v)){if(!q[n])q[n]=v.slice();for(let i=0;i<v.length;i++)q[n][i]+=(v[i]-q[n][i])*k}else q[n]=(q[n]==null?v:q[n]+(v-q[n])*k)}
  this.t=(this.t||0)+d;this.sqv+=(-this.sq*260-this.sqv*15)*d;this.sq+=this.sqv*d;const b=this.b,sq=cl(this.sq,-.45,.45),br=Math.sin(this.t*2.4)*.012;b.root.position.set(q.x,q.y,q.z);b.root.rotation.set(q.pit,q.yaw,q.rol,"YXZ");b.root.scale.set(1-sq*.5,1+sq,1-sq*.5);
  b.hip.position.set(b.hip.o.x+q.hp[0],b.hip.o.y+q.hp[1],b.hip.o.z+q.hp[2]);b.hip.rotation.set(q.rx,q.ry||0,q.rz||0,"YXZ");b.spine.rotation.set(...q.sp,"YXZ");b.chest.rotation.set(...q.ch,"YXZ");b.chest.scale.setScalar(1+br);b.neck.rotation.set(...q.nk,"YXZ");b.head.rotation.set(...q.hd,"YXZ");b.head.scale.setScalar(1.17);for(const e of["L","R"]){const s=e==="L"?1:-1,tw=Math.max(0,Math.sin(this.t*1.7+s)*30-29)*.35;b["ear"+e].rotation.set(-q.ea*.45+tw,s*q.ea*.75,-s*q.ea*1.0)}
  b.root.updateWorldMatrix(true,true);for(const e of["L","R"]){const s=e==="L"?1:-1,T=q[e];this.ik("arm"+e,"fore"+e,"paw"+e,_t.set(T[0],T[1]+.13,T[2]-.05*(1-cl(T[1],0,1))),_g.set(s*(q.el||.12),q.el?-.5:0,-1).normalize(),b.chest,1.5);this.orient("paw"+e,_eu.set(q["p"+(e==="L"?"l":"r")],0,0));
   const f=q["f"+(e==="L"?"l":"r")],o=b["toe"+e].o,ca=Math.cos(q.fa),sa=Math.sin(q.fa),hx=f[0]-o.x,hy=f[1]+.055-(o.y*ca-o.z*sa),hz=f[2]-(o.y*sa+o.z*ca);this.ik("leg"+e,"shin"+e,"hock"+e,_t.set(hx,hy,hz),_g.set(s*.22,.1,1).normalize(),b.hip,1.15);this.orient("hock"+e,_eu.set(q.fa,0,0));b["toe"+e].rotation.set(-q.fa,0,0)}
  for(let i=0;i<6;i++)b["t"+i].rotation.set((i?q.tc:q.tu)+Math.sin(this.t*2.1-i*.7)*.05,Math.sin(this.t*(q.ts||1.7)-i*.75)*q.tw*(.4+i*.14),0);
  this.bl-=d;if(this.bl<-.11)this.bl=1.6+Math.random()*3.4;const f=this.xf||"open";this.face=this.bl<0&&(f==="open"||f==="angry"||f==="half")?"blink":f;this.look2();this.u.hurt.value=Math.max(0,this.u.hurt.value-d*5)}
 at(n,v=V3()){return this.b[n].getWorldPosition(v)}
}
const _m=new THREE.Matrix4(),_m2=new THREE.Matrix4(),[_a,_b,_c,_d,_e,_f,_g,_t]=Array.from({length:8},()=>V3()),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_q3=new THREE.Quaternion(),_eu=new THREE.Euler();
const P0=o=>({x:0,y:0,z:0,yaw:0,pit:0,rol:0,hp:[0,0,0],rx:0,sp:[0,0,0],ch:[0,0,0],nk:[0,0,0],hd:[0,0,0],L:[.11,0,.36],R:[-.11,0,.36],pl:0,pr:0,fl:[.122,0,-.55],fr:[-.122,0,-.55],fa:0,ea:0,tw:.18,tu:0,tc:0,...o});
const POSE={stand:()=>P0(),walk:()=>P0({L:[.09,0,.56],R:[-.09,.09,.18],pr:.7,fl:[.11,.03,-.72],fr:[-.11,0,-.36],tu:1.15,tc:.14}),
 sit:()=>P0({hp:[0,-.42,.02],rx:-.72,sp:[-.12,0,0],ch:[.12,0,0],nk:[.36,0,0],hd:[.36,0,0],L:[.075,0,.12],R:[-.075,0,.12],fl:[.16,0,-.20],fr:[-.16,0,-.20],fa:1.02,tu:1.02,tc:.06,tw:.4}),
 up:()=>P0({hp:[0,-.20,.02],rx:-1.12,sp:[-.12,0,0],ch:[.16,0,0],nk:[.44,0,0],hd:[.62,0,0],L:[.17,1.08,.18],R:[-.15,.98,.24],pl:-.7,pr:-.5,el:.6,fl:[.17,0,-.40],fr:[-.17,0,-.32],fa:.5,tu:1.75,tc:.10,tw:.45}),
 arch:()=>P0({hp:[0,.16,.16],rx:-.62,sp:[.62,0,0],ch:[.62,0,0],nk:[-.35,0,0],hd:[-.10,.5,0],L:[.09,0,.24],R:[-.09,0,.20],fl:[.11,0,-.28],fr:[-.11,0,-.24],fa:-.1,ea:1,tu:2.3,tc:.02,tw:.3})};
