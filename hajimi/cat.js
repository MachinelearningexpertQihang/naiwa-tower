/* ===================== 哈基米大乱斗 · 猫 =====================
   整只猫是一堆圆球和胶囊融在一起捏出来的（距离场 → 网格），胖瘦、肌肉、脸型改了就重捏一遍。
   花纹在着色器里按身体位置算；毛是一层层往外长的壳。正面朝 +z，站着约 2 米高 */
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* 花色：[名字, 底色, 深色, 浅色(肚皮/白手套), 花纹种类, 白的多少, 鼻子] 种类 0 纯色 1 虎斑 2 奶牛 3 三花 4 重点色 5 渐层 6 无毛 */
const COAT=[["大橘",0xf09a3e,0xcf6a1c,0xfff1dc,1,.62,0xf08a86],["奶牛",0xffffff,0x25242b,0xffffff,2,0,0xf29aa2],["狸花",0xa8906e,0x3d3028,0xe9dcc4,1,.35,0xb8604e],["三花",0xffffff,0x2b2526,0xe88a35,3,0,0xf29aa2],["暹罗",0xf3e6d0,0x3a2a26,0xf3e6d0,4,0,0x4a3230],["蓝猫",0x7f8b9d,0x667184,0x8d99ab,0,0,0x59606e],["银渐层",0xf4f3ef,0x6d6f74,0xffffff,5,1,0xd9857c],["布偶",0xfbf5ea,0x84695a,0xffffff,4,1,0xe79a98],["黑猫",0x2a2a33,0x16161c,0x34343f,0,0,0x15151a],["白猫",0xffffff,0xe6e6ee,0xffffff,0,1,0xf5a3ab],["玳瑁",0x2d2424,0xd0752a,0x8a4a22,3,0,0x3a2a28],["无毛",0xf0bfae,0xd99586,0xf6cfc0,6,0,0xd9857c]];
const EYEC=[["琥珀",0xffb21e],["翠绿",0x59c04a],["湖蓝",0x3ba6f0],["铜色",0xd9741a],["柠檬",0xe9e03a],["紫色",0xa66bea],["鸳鸯",-1]];
const LOOK0=()=>({c:0,e:0,fat:.35,ck:.5,ear:.5,fold:0,mz:.5,ey:.5,tl:.5,hat:0,nk:0,gl:0});
/* ---------- 骨头：全部不带旋转，转动只从姿势来 ---------- */
const BN=["root","hip","chest","head","earL","earR","armL","foreL","pawL","armR","foreR","pawR","legL","shinL","footL","legR","shinR","footR","t0","t1","t2","t3","t4"],BI={};BN.forEach((b,i)=>BI[b]=i);
const BP={root:-1,hip:0,chest:1,head:2,earL:3,earR:3,armL:2,foreL:6,pawL:7,armR:2,foreR:9,pawR:10,legL:1,shinL:12,footL:13,legR:1,shinR:15,footR:16,t0:1,t1:18,t2:19,t3:20,t4:21};
function rig(k){const m=k.mus,f=k.fat,sx=.31+m*.13+f*.03,o={root:[0,0,0],hip:[0,.6,0],chest:[0,.98,0],head:[0,1.33,.02],earL:[.27,1.86,.02],earR:[-.27,1.86,.02],legL:[.19+f*.04,.54,0],shinL:[.23+f*.05,.33,.05],footL:[.24+f*.05,.11,.02],armL:[sx,1.17,0],foreL:[sx+.19,.95,.06],pawL:[sx+.27,.68,.15],t0:[0,.52,-.26-f*.08],t1:[0,.47,-.5-f*.08],t2:[0,.58,-.72-f*.08],t3:[0,.8,-.85-f*.08],t4:[0,1.05,-.88-f*.08]};for(const n of["arm","fore","paw","leg","shin","foot"]){const a=o[n+"L"];o[n+"R"]=[-a[0],a[1],a[2]]}return o}
/* ---------- 捏：球(椭球) [中心,半径xyz,骨头,融合] / 胶囊 [a,b,ra,rb,骨a,骨b,融合] ---------- */
function parts(k){const R=rig(k),m=k.mus,f=k.fat,P=[],E=(c,r,b,s=.09,o={})=>P.push({e:1,c,r,b0:BI[b],b1:BI[b],s,...o}),C=(a,b,ra,rb,ba,bb,s=.07,o={})=>P.push({a,b,ra,rb,b0:BI[ba],b1:BI[bb],s,...o}),ck=k.ck,mz=k.mz,ea=.8+k.ear*.5;
 E([0,.74,.03+f*.03],[.31+f*.2,.33+f*.09,.26+f*.21],"hip",.1);E([0,1.06,0],[.27+m*.13+f*.09,.27,.22+m*.06+f*.08],"chest",.14);C([0,1.22,0],[0,1.42,.02],.2+m*.08,.22,"chest","head",.1);
 if(m>.05){for(const d of[-1,1]){E([d*.15,1.13,.17+m*.05+f*.05],[.13*m+.03,.1*m+.02,.09*m+.02],"chest",.035);E([d*(R.armL[0]-.01),1.19,0],[.1+.09*m,.1+.08*m,.1+.08*m],"chest",.06)}if(f<.45)for(let i=0;i<3;i++)for(const d of[-1,1])E([d*.075,.94-i*.1,.225+f*.2],[.06*m,.045*m,.05*m],i?"hip":"chest",.02)}
 /* 头：又大又圆，两腮能鼓 */E([0,1.66,.02],[.455+ck*.05,.375,.37],"head",.1);for(const d of[-1,1]){E([d*(.23+ck*.08),1.53,.13],[.19+ck*.09,.17+ck*.05,.19],"head",.09);E([d*.082,1.505,.335+mz*.08],[.1,.082,.085+mz*.02],"head",.045)}E([0,1.435,.3+mz*.07],[.085,.06,.07],"head",.05);E([0,1.58,.33+mz*.06],[.07,.08,.08],"head",.07);
 for(const d of["L","R"]){const q=d==="L"?1:-1,e=R["ear"+d],h=.27*ea,fo=k.fold;C([e[0]-q*.01,e[1]-.07,e[2]],[e[0]+q*(.1-.02*fo),e[1]+h*(1-fo*.72),e[2]+fo*.2],(.175)*ea,.036,"ear"+d,"ear"+d,.05,{fz:.45,ear:1});
  C(R["arm"+d],R["fore"+d],.105+m*.085+f*.03,.09+m*.04+f*.02,"arm"+d,"fore"+d,.05,{l0:0,l1:.5});if(m>.1){const a=R["arm"+d],b=R["fore"+d];E([(a[0]+b[0])/2,(a[1]+b[1])/2+.02,.05+m*.03],[.1*m+.03,.11*m+.03,.1*m+.02],"arm"+d,.03,{l0:.25,l1:.25})}C(R["fore"+d],R["paw"+d],.09+m*.05+f*.015,.095+m*.02,"fore"+d,"paw"+d,.04,{l0:.5,l1:.92});E([R["paw"+d][0],R["paw"+d][1]-.02,R["paw"+d][2]+.02],[.135,.125,.14],"paw"+d,.035,{l0:1,l1:1});
  C(R["leg"+d],R["shin"+d],.17+m*.05+f*.05,.115+m*.03+f*.02,"leg"+d,"shin"+d,.07,{l0:0,l1:.45});C(R["shin"+d],R["foot"+d],.11+m*.03,.1,"shin"+d,"foot"+d,.04,{l0:.45,l1:.9});E([R["foot"+d][0],.09,.12],[.125,.09,.19],"foot"+d,.04,{l0:1,l1:1})}
 const tr=.05+k.tl*.07;for(let i=0;i<4;i++)C(R["t"+i],R["t"+(i+1)],tr*(i?1:.9),tr,"t"+i,"t"+(i+1),.03,{t0:i/5,t1:(i+1)/5});{const a=R.t4;C(a,[0,a[1]+.24,a[2]+.05],tr,tr*.6,"t4","t4",.03,{t0:.8,t1:1})}
 return{P,R}}
function dist(p,x,y,z){if(p.e){const a=(x-p.c[0])/p.r[0],b=(y-p.c[1])/p.r[1],c=(z-p.c[2])/p.r[2],l=Math.sqrt(a*a+b*b+c*c),g=Math.sqrt(a*a/(p.r[0]*p.r[0])+b*b/(p.r[1]*p.r[1])+c*c/(p.r[2]*p.r[2]))||1e-6;p.t=.5;return l<1e-4?-Math.min(...p.r):l*(l-1)/g}
 const f=p.fz||1,bx=p.b[0]-p.a[0],by=p.b[1]-p.a[1],bz=(p.b[2]-p.a[2])/f,ax=x-p.a[0],ay=y-p.a[1],az=(z-p.a[2])/f,t=cl((ax*bx+ay*by+az*bz)/(bx*bx+by*by+bz*bz),0,1),dx=ax-bx*t,dy=ay-by*t,dz=az-bz*t;p.t=t;return(Math.sqrt(dx*dx+dy*dy+dz*dz)-lerp(p.ra,p.rb,t))*(f<1?.72:1)}
/* 表面网格（surface nets） */
function sculpt(k,H=.034){const{P,R}=parts(k),x0=-1.02,y0=-.06,z0=-1.2,nx=Math.ceil(2.04/H)+1,ny=Math.ceil(2.5/H)+1,nz=Math.ceil(1.95/H)+1,F=new Float32Array(nx*ny*nz).fill(9),I=(i,j,l)=>i+nx*(j+ny*l);
 for(const p of P){const q=p.s*2+H*3,lo=[0,1,2].map(a=>p.e?p.c[a]-p.r[a]:Math.min(p.a[a],p.b[a])-Math.max(p.ra,p.rb)),hi=[0,1,2].map(a=>p.e?p.c[a]+p.r[a]:Math.max(p.a[a],p.b[a])+Math.max(p.ra,p.rb)),L=[x0,y0,z0].map((o,a)=>Math.max(0,Math.floor((lo[a]-q-o)/H))),U=[nx,ny,nz].map((n,a)=>Math.min(n-1,Math.ceil((hi[a]+q-[x0,y0,z0][a])/H)));
  for(let l=L[2];l<=U[2];l++)for(let j=L[1];j<=U[1];j++)for(let i=L[0];i<=U[0];i++){const c=I(i,j,l),d=dist(p,x0+i*H,y0+j*H,z0+l*H),o=F[c];if(o>8){F[c]=d;continue}const h=Math.max(p.s-Math.abs(o-d),0)/p.s;F[c]=Math.min(o,d)-h*h*p.s*.25}}
 const id=new Int32Array(nx*ny*nz).fill(-1),pos=[],nor=[],ix=[];
 for(let l=0;l<nz-1;l++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v=[];let m=0;for(let q=0;q<8;q++){const w=F[I(i+(q&1),j+(q>>1&1),l+(q>>2))];v.push(w);if(w<0)m|=1<<q}if(m===0||m===255)continue;let n=0,X=0,Y=0,Z=0;for(let a=0;a<8;a++)for(const b of[1,2,4]){if(a&b)continue;const c=a|b;if((v[a]<0)===(v[c]<0))continue;const t=v[a]/(v[a]-v[c]);X+=(a&1)+(b===1?t:0);Y+=(a>>1&1)+(b===2?t:0);Z+=(a>>2)+(b===4?t:0);n++}X/=n;Y/=n;Z/=n;
  const g=(e,s)=>{let r=0;for(let q=0;q<8;q++){if(q&e)continue;const o=e===1?[(q>>1&1)?Y:1-Y,(q>>2)?Z:1-Z]:e===2?[(q&1)?X:1-X,(q>>2)?Z:1-Z]:[(q&1)?X:1-X,(q>>1&1)?Y:1-Y];r+=(v[q|e]-v[q])*o[0]*o[1]}return r},gx=g(1),gy=g(2),gz=g(4),gl=Math.hypot(gx,gy,gz)||1;id[I(i,j,l)]=pos.length/3;pos.push(x0+(i+X)*H,y0+(j+Y)*H,z0+(l+Z)*H);nor.push(gx/gl,gy/gl,gz/gl)}
 const Q=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)};
 for(let l=1;l<nz-1;l++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=F[I(i,j,l)]<0;if(s!==F[I(i+1,j,l)]<0)Q(id[I(i,j-1,l-1)],id[I(i,j,l-1)],id[I(i,j,l)],id[I(i,j-1,l)],s);if(s!==F[I(i,j+1,l)]<0)Q(id[I(i-1,j,l-1)],id[I(i-1,j,l)],id[I(i,j,l)],id[I(i,j,l-1)],s);if(s!==F[I(i,j,l+1)]<0)Q(id[I(i-1,j-1,l)],id[I(i,j-1,l)],id[I(i,j,l)],id[I(i-1,j,l)],s)}
 /* 每个点跟着最近的几块走；顺便记下它在四肢、尾巴、耳朵上的位置，花纹要用 */
 const n=pos.length/3,si=new Uint16Array(n*4),sw=new Float32Array(n*4),lm=new Float32Array(n*3),B=new Float32Array(BN.length);
 for(let i=0;i<n;i++){B.fill(0);let W=0,a=0,t=0,e=0;for(const p of P){const d=dist(p,pos[i*3],pos[i*3+1],pos[i*3+2]);if(d>.2)continue;const w=Math.exp(-Math.max(d,-.02)*(p.s<.06?46:34));const u=p.b0===p.b1?0:sst(.12,.95,p.t);B[p.b0]+=w*(1-u);B[p.b1]+=w*u;W+=w;if(p.l1!=null)a+=w*lerp(p.l0,p.l1,p.t);if(p.t1)t+=w*(.12+lerp(p.t0,p.t1,p.t));if(p.ear)e+=w}lm[i*3]=a/W;lm[i*3+1]=t/W;lm[i*3+2]=e/W;let s=0;for(let q=0;q<4;q++){let b=0;for(let j=1;j<B.length;j++)if(B[j]>B[b])b=j;si[i*4+q]=b;sw[i*4+q]=B[b];s+=B[b];B[b]=0}for(let q=0;q<4;q++)sw[i*4+q]/=s||1}
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));g.setAttribute("skinIndex",new THREE.BufferAttribute(si,4));g.setAttribute("skinWeight",new THREE.BufferAttribute(sw,4));g.setAttribute("aL",new THREE.BufferAttribute(lm,3));g.setIndex(ix);g.boundingSphere=new THREE.Sphere(V3(0,1,0),3);return{g,R}}
/* ---------- 毛皮着色器 ---------- */
const LIT={dir:{value:V3(.45,.8,.55).normalize()},sun:{value:new THREE.Color(1.02,.95,.86)},amb:{value:new THREE.Color(.50,.52,.62)},rim:{value:new THREE.Color(.5,.45,.4)},rd:{value:V3(-.6,.35,-.7).normalize()}};
const VS=`#include <common>
#include <skinning_pars_vertex>
attribute vec3 aL;uniform float sh,ln;varying vec3 vP,vN,vW,vL,vB;
void main(){vP=position;vL=aL;vB=normal;
#include <skinbase_vertex>
vec3 objectNormal=normal;
#include <skinnormal_vertex>
float fl=ln*(1.-aL.x*.55)*(1.-aL.z*.75)*(1.+aL.y*.9)*(1.+.8*smoothstep(.25,.4,abs(position.x))*smoothstep(1.35,1.45,position.y)*smoothstep(1.7,1.55,position.y)*(1.-aL.z));
float ey=length(vec3(abs(position.x)-.2,(position.y-1.655)*.95,(position.z-.36)*.6));fl*=mix(.12,1.,smoothstep(.13,.24,ey));fl*=mix(.3,1.,smoothstep(.08,.2,length(position-vec3(0.,1.52,.44))));
vec3 transformed=position+normal*sh*fl;transformed.y-=sh*sh*fl*.55;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`precision highp float;uniform float sh,hurt,pt,wh,ln;uniform vec3 c0,c1,c2,dir,sun,amb,rim,rd;varying vec3 vP,vN,vW,vL,vB;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
 if(sh>.01){vec3 q=vP*88.;q.y*=.72;vec3 c=floor(q),f=fract(q)-.5;float r=h1(c+7.);if(r<sh*.86+.1*dot(f,f))discard;}
 float n=ns(vP*7.),n2=ns(vP*24.),head=smoothstep(1.36,1.46,vP.y)*(1.-vL.x)*(1.-smoothstep(0.,.3,vL.y)),front=smoothstep(-.05,.35,vB.z);vec3 c=c0;
 float belly=front*(1.-smoothstep(.13,.27,abs(vP.x)+(n-.5)*.12))*(1.-head)*(1.-smoothstep(.1,.4,vL.x))*(1.-smoothstep(0.,.1,vL.y));
 float muz=head*smoothstep(.2,.32,vP.z)*(1.-smoothstep(1.5,1.6,vP.y+abs(vP.x)*.55+(n2-.5)*.04))*(1.-smoothstep(.2,.32,abs(vP.x)));
 float sock=smoothstep(.72,.8,vL.x+(n-.5)*.1);
 if(pt<.5){c=mix(c0,c1,(n-.5)*.35+.1);}
 else if(pt<1.5){float a=vP.y*21.+(n-.5)*4.5;float s=sin(a);if(vL.x>.08)s=sin(vL.x*30.+n*2.);if(vL.y>.08)s=sin(vL.y*34.);if(head>.5)s=max(sin(abs(vP.x)*44.+(vP.y-1.6)*9.)*smoothstep(1.74,1.84,vP.y),sin(vP.y*52.+abs(vP.x)*8.)*smoothstep(.27,.36,abs(vP.x))*(1.-smoothstep(1.72,1.8,vP.y)));
  s=smoothstep(.15,.6,s+(n2-.5)*.5)*(1.-belly);c=mix(c0,c1,s*.9);c=mix(c,c2,max(belly,muz)*.95);c=mix(c,c2,sock*step(.5,wh+.01)*.95);if(vL.y>.92)c=c1;}
 else if(pt<2.5){float m=ns(vP*2.7+vec3(3.7,1.2,8.));float b=smoothstep(.49,.52,m+(1.-front)*.13-muz*.4-belly*.35);float cap=head*smoothstep(.0,.03,abs(vP.x)*.95+vP.y-1.74);b=mix(b,cap,step(.5,head));b*=1.-sock;if(vL.y>.1)b=1.;if(vL.z>.3)b=1.;c=mix(c0,c1,b);}
 else if(pt<3.5){float m=ns(vP*2.9+vec3(1.3,7.7,2.)),k=ns(vP*2.6+vec3(9.1,.4,5.));if(head>.5){m=vP.x>0.?.62+(vP.y-1.72)*1.6:.2;k=vP.x<0.?.6+(vP.y-1.7)*1.6:.2;}c=mix(c0,c2,smoothstep(.52,.55,m));c=mix(c,c1,smoothstep(.55,.58,k));if(vL.y>.1)c=sin(vL.y*22.)>0.?c1:c2;if(pt>2.9&&wh<.5&&c0.r<.5)c=mix(c,c0,smoothstep(.4,.6,n2)*.5);else c=mix(c,c0,max(muz,sock));}
 else if(pt<4.5){float d=max(max(smoothstep(.45,.95,vL.x),smoothstep(.08,.35,vL.y)),vL.z);float fc=head*smoothstep(.06,.3,vP.z)*(1.-smoothstep(.1,.3,length((vP.xy-vec2(0.,1.58))*vec2(.95,1.05))));d=max(d,fc*(wh>.5?smoothstep(.02,.1,abs(vP.x)-(1.72-vP.y)*.3):1.));if(wh>.5)d*=1.-sock;c=mix(c0,c1,d*.94);}
 else if(pt<5.5){float d=smoothstep(.3,.75,n2*.5+(1.-front)*.5)*.5;d=max(d,head*smoothstep(1.76,1.95,vP.y)*.45);d=max(d,vL.y>.1?.45:0.);c=mix(c0,c1,d*(.6+sh*.6));}
 else{float w=sin(vP.y*70.+n*9.)*.5+.5;c=mix(c0,c1,w*w*.35*(1.-front*.5)+.12);}
 float pk=smoothstep(.3,.7,vL.z)*smoothstep(.35,.75,vB.z);c=mix(c,vec3(.93,.52,.5),pk*.8*(1.-sh*.5));
 c*=.9+.2*n2;c*=pt>5.5?1.:mix(.62,1.12,sh);
 vec3 N=normalize(vN),E=normalize(cameraPosition-vW);float d=dot(N,dir)*.5+.5;d*=d;float hem=N.y*.5+.5;float ao=smoothstep(-.05,.5,vW.y)*.35+.65;
 vec3 L=amb*mix(.72,1.18,hem)+sun*d;float fr=pow(1.-max(dot(N,E),0.),2.6);vec3 o=c*L*ao+rim*fr*(.35+.65*max(dot(N,rd),0.))*(.5+sh*.5);if(pt>5.5||sh<.01&&ln<.004)o+=pow(max(dot(N,normalize(dir+E)),0.),40.)*.25;
 o=mix(o,vec3(1.,.32,.22),hurt*.55);gl_FragColor=vec4(o,1.);
}`;
/* ---------- 眼睛和嘴：画在小圆片上，换表情就换图 ---------- */
const FT={},hx=h=>"#"+(h&0xffffff).toString(16).padStart(6,"0"),mkc=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"));const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t};
function eyeT(k,col,fl){const id=k+col+fl;return FT[id]=FT[id]||mkc(256,256,g=>{if(fl){g.translate(256,0);g.scale(-1,1)}/* 画的是它自己的左眼，外眼角在右 */g.lineCap=g.lineJoin="round";const ln=(w,p)=>{g.lineWidth=w;g.strokeStyle="#1b1214";g.beginPath();p();g.stroke()};
 if(k==="hurt"){ln(26,()=>{g.moveTo(190,70);g.lineTo(80,128);g.lineTo(190,186)});return}if(k==="happy"){ln(26,()=>g.arc(128,164,72,Math.PI*1.12,Math.PI*1.88));return}if(k==="sleep"){ln(24,()=>g.arc(128,96,72,Math.PI*.14,Math.PI*.86));return}
 if(k==="dizzy"){ln(18,()=>{for(let a=0;a<15;a+=.2)g.lineTo(128+Math.cos(a)*(8+a*5.4),128+Math.sin(a)*(8+a*5.4))});return}
 g.fillStyle="#1b1214";g.beginPath();g.ellipse(128,128,112,k==="half"?108:114,0,0,7);g.fill();g.save();g.beginPath();g.ellipse(128,128,99,101,0,0,7);g.clip();const q=g.createRadialGradient(128,150,10,128,128,104),c=new THREE.Color(col),d=c.clone().multiplyScalar(.42),l=c.clone().lerp(new THREE.Color(1,1,.9),.45);q.addColorStop(0,"#"+l.getHexString());q.addColorStop(.62,"#"+c.getHexString());q.addColorStop(1,"#"+d.getHexString());g.fillStyle=q;g.fillRect(0,0,256,256);
 g.fillStyle="#0e090b";g.beginPath();g.ellipse(120,130,k==="wide"?22:k==="angry"?30:60,k==="wide"?24:78,0,0,7);g.fill();g.fillStyle="#fff";g.beginPath();g.ellipse(90,84,24,28,0,0,7);g.fill();g.globalAlpha=.8;g.beginPath();g.ellipse(160,172,13,13,0,0,7);g.fill();g.globalAlpha=1;
 if(k==="angry"||k==="half"){g.fillStyle="#1b1214";g.beginPath();if(k==="angry"){g.moveTo(-10,-10);g.lineTo(-10,126);g.lineTo(266,34);g.lineTo(266,-10)}else{g.moveTo(-10,-10);g.lineTo(-10,104);g.lineTo(266,104);g.lineTo(266,-10)}g.fill()}g.restore();
 if(k!=="wide")ln(15,()=>{g.moveTo(214,k==="angry"?52:84);g.lineTo(244,k==="angry"?34:66)})})}
function mouT(k){return FT["m"+k]=FT["m"+k]||mkc(256,256,g=>{g.lineCap=g.lineJoin="round";g.strokeStyle="#3a1c1c";g.lineWidth=13;if(k==="w"||k==="flat"||k==="smug"){g.beginPath();if(k==="flat"){g.moveTo(72,150);g.quadraticCurveTo(100,112,128,112);g.quadraticCurveTo(156,112,184,150)}else{g.moveTo(66,92);g.quadraticCurveTo(76,142,102,138);g.quadraticCurveTo(128,132,128,96);g.quadraticCurveTo(128,132,154,138);g.quadraticCurveTo(k==="smug"?196:180,142,k==="smug"?206:190,k==="smug"?70:92)}g.moveTo(128,96);g.lineTo(128,62);g.stroke();return}
 const h=k==="hiss"?96:k==="o"?56:74,w=k==="hiss"?92:k==="o"?40:70;g.fillStyle="#4a1016";g.beginPath();g.moveTo(128-w,96);g.quadraticCurveTo(128,k==="hiss"?56:72,128+w,96);g.quadraticCurveTo(128+w,96+h*1.25,128,96+h*1.3);g.quadraticCurveTo(128-w,96+h*1.25,128-w,96);g.fill();g.save();g.clip();g.fillStyle="#f2788a";g.beginPath();g.ellipse(128,96+h*1.18,w*.62,h*.5,0,0,7);g.fill();g.fillStyle="#fff";if(k!=="o"){for(const d of[-1,1]){g.beginPath();g.moveTo(128+d*w*.72,84);g.lineTo(128+d*w*.3,80);g.lineTo(128+d*w*.52,136);g.fill();if(k==="hiss"){g.beginPath();g.moveTo(128+d*w*.6,96+h*1.3);g.lineTo(128+d*w*.3,96+h*1.3);g.lineTo(128+d*w*.44,96+h*.86);g.fill()}}}g.restore();g.stroke()})}
/* ---------- 一只猫 ---------- */
const HATS=["不戴","红头巾","小黄帽","王冠","墨镜","厨师帽","发带"],NECK=["不戴","铃铛","领结","金链子","围巾"],GLOV=["光爪","红拳套","蓝拳套","金拳套"];
const toon=(c,o={})=>new THREE.MeshPhongMaterial({color:c,shininess:50,specular:0x333333,...o});
class Cat{
 constructor(look,mus=.2,o={}){this.g=new THREE.Group();this.u={hurt:{value:0},pt:{value:0},wh:{value:0},ln:{value:.05},c0:{value:new THREE.Color()},c1:{value:new THREE.Color()},c2:{value:new THREE.Color()}};this.layers=o.layers||7;this.sc=o.sc||1;this.face="open";this.mou="w";this.bl=2;this.cur=null;this.sq=0;this.sqv=0;this.set(look,mus)}
 set(look,mus=this.mus){this.look=look={...LOOK0(),...look};this.mus=mus;const co=COAT[look.c]||COAT[0],K={...look,mus:cl(mus,0,1)};const{g,R}=sculpt(K);this.R=R;if(this.body){this.body.forEach(m=>{this.g.remove(m)});this.geo.dispose();this.sk.dispose&&this.sk.dispose();this.g.remove(this.b.root)}this.geo=g;
  const b=this.b={};this.bn=BN.map((n,i)=>{const e=new THREE.Bone(),p=BP[n],q=p<0?[0,0,0]:R[BN[p]];e.position.set(R[n][0]-q[0],R[n][1]-q[1],R[n][2]-q[2]);e.o=e.position.clone();b[n]=e;if(p>=0)b[BN[p]].add(e);return e});this.g.add(b.root);b.root.updateMatrixWorld(true);const inv=BN.map(n=>new THREE.Matrix4().makeTranslation(-R[n][0],-R[n][1],-R[n][2]));this.sk=new THREE.Skeleton(this.bn,inv);
  const u=this.u;u.c0.value.set(co[1]);u.c1.value.set(co[2]);u.c2.value.set(co[3]);u.pt.value=co[4];u.wh.value=co[5];u.ln.value=co[4]===6?0:look.c===7||look.c===6?.075:.05;const N=co[4]===6?1:this.layers;this.body=[];for(let i=0;i<N;i++){const m=new THREE.SkinnedMesh(g,new THREE.ShaderMaterial({uniforms:{...u,...LIT,sh:{value:i/Math.max(1,N-1)*.98}},vertexShader:VS,fragmentShader:FS,skinning:true}));m.bind(this.sk,new THREE.Matrix4());m.frustumCulled=false;m.renderOrder=i;this.g.add(m);this.body.push(m)}
  this.dress(co,R,b);this.g.scale.setScalar(this.sc)}
 dress(co,R,b){const L=this.look,H=(m,x,y,z)=>{m.position.set(x-R.head[0],y-R.head[1],z-R.head[2]);b.head.add(m);return m},es=.8+L.ey*.42;
  const cap=(r,a)=>{const g=new THREE.SphereGeometry(r,24,16,0,7,0,a);g.rotateX(Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv,R0=r*Math.sin(a);for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)/R0*.5,.5+p.getY(i)/R0*.5);g.translate(0,0,-r*Math.cos(a));return g};
  this.eye=[1,-1].map(d=>{const m=new THREE.Mesh(cap(.17,.92),new THREE.MeshBasicMaterial({transparent:true,alphaTest:.05}));H(m,d*(.195+L.ck*.012),1.655,.345);m.rotation.set(-.06,d*.42,0);m.scale.set(es*1.06,es*1.1,1.12);m.renderOrder=20;return m});
  const nz=.445+L.mz*.105,no=new THREE.Mesh(new THREE.SphereGeometry(.043,16,12),toon(co[6],{shininess:120,specular:0x999999}));no.scale.set(1.25,.82,.7);H(no,0,1.572,nz-.008).renderOrder=21;
  this.mo=new THREE.Mesh(cap(.2,.72),new THREE.MeshBasicMaterial({transparent:true,alphaTest:.05,depthTest:true}));H(this.mo,0,1.475,nz-.052).renderOrder=20;this.mo.rotation.x=.12;
  const wm=new THREE.MeshBasicMaterial({color:L.c===8||L.c===10?0xd8d8e0:0xffffff});for(const d of[-1,1])for(let i=0;i<3;i++){const g=new THREE.CylinderGeometry(.0018,.0055,.46,5);g.translate(0,.23,0);const w=new THREE.Mesh(g,wm);H(w,d*.15,1.51-i*.028,nz-.09);w.rotation.set(.25,0,d*-(1.36+i*.17))}
  const P=(n,m,x=0,y=0,z=0)=>{m.position.set(x,y,z);b[n].add(m);return m},hy=2.0-R.head[1];
  if(L.hat===1||L.hat===6){const c=L.hat===1?0xd8322a:0xffffff,r=new THREE.Mesh(new THREE.TorusGeometry(.415+L.ck*.03,.062,12,40),toon(c));r.scale.set(1.05,1,.62);H(r,0,1.845,.03).rotation.x=Math.PI/2-.14;r.scale.set(1.04,.86,1.1);if(L.hat===1)for(const d of[-1,1]){const t=new THREE.Mesh(new THREE.ConeGeometry(.07,.32,8),toon(c));H(t,d*.09,1.8,-.42).rotation.set(-2.4,0,d*.4)}else{const t=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),toon(0xe02828));t.scale.z=.35;H(t,0,1.87,.41)}}
  if(L.hat===2){const c=new THREE.Mesh(new THREE.SphereGeometry(.27,28,14,0,7,0,1.55),toon(0xffc81f)),e=new THREE.Mesh(new THREE.CylinderGeometry(.37,.39,.035,32),toon(0xffb80a));H(c,0,1.98,0);H(e,0,1.98,.02);c.rotation.x=e.rotation.x=-.08}
  if(L.hat===3){const g=new THREE.CylinderGeometry(.25,.21,.13,28,1,true),m=toon(0xffc21f,{side:THREE.DoubleSide,emissive:0x5a3400,shininess:120,specular:0xffeeaa});H(new THREE.Mesh(g,m),0,2.03,0);for(let i=0;i<7;i++){const a=i/7*6.283,k=new THREE.Mesh(new THREE.ConeGeometry(.06,.17,6),m),o=new THREE.Mesh(new THREE.SphereGeometry(.032,10,8),toon(i%2?0xe8283c:0x2f8df0));H(k,Math.sin(a)*.24,2.16,Math.cos(a)*.24);H(o,Math.sin(a)*.25,2.25,Math.cos(a)*.25)}}
  if(L.hat===4){for(const d of[-1,1]){const q=new THREE.Mesh(new THREE.BoxGeometry(.3,.17,.03),toon(0x15151c,{shininess:200,specular:0xffffff}));H(q,d*.19,1.655,.52).rotation.y=d*.35}const k=new THREE.Mesh(new THREE.BoxGeometry(.12,.035,.03),toon(0x15151c));H(k,0,1.69,.555)}
  if(L.hat===5){H(new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.2,28),toon(0xffffff)),0,2.05,0);for(let i=0;i<7;i++){const a=i/7*6.283;H(new THREE.Mesh(new THREE.SphereGeometry(.15,16,12),toon(0xffffff)),Math.sin(a)*.17,2.26,Math.cos(a)*.17)}}
  const nr=.265+this.mus*.07+L.fat*.05,ny=1.315-R.chest[1],ring=(c,r=.035)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(nr,r,10,36),toon(c));P("chest",m,0,ny,.02).rotation.x=Math.PI/2;return m},gold={shininess:120,specular:0xffeeaa,emissive:0x5a3400};
  if(L.nk===1){ring(0xd8322a);P("chest",new THREE.Mesh(new THREE.SphereGeometry(.075,18,14),toon(0xffc21f,gold)),0,ny-.06,nr+.05)}
  if(L.nk===2){ring(0xffffff,.022);for(const d of[-1,1]){const k=new THREE.Mesh(new THREE.ConeGeometry(.085,.17,4),toon(0x2a3a8c));P("chest",k,d*.085,ny-.03,nr+.06).rotation.z=d*Math.PI/2}P("chest",new THREE.Mesh(new THREE.SphereGeometry(.036,12,10),toon(0x1c2868)),0,ny-.03,nr+.08)}
  if(L.nk===3)for(let i=0;i<22;i++){const a=i/22*6.283,k=new THREE.Mesh(new THREE.TorusGeometry(.042,.017,8,14),toon(0xffc21f,gold));P("chest",k,Math.sin(a)*nr*1.08,ny-.05-.09*Math.max(0,Math.cos(a)),.02+Math.cos(a)*(nr*1.12+.03)).rotation.set(i%2?1.2:.2,a,0)}
  if(L.nk===4){ring(0x2fa86a,.075);const k=new THREE.Mesh(new THREE.BoxGeometry(.13,.36,.05),toon(0x2fa86a));P("chest",k,.13,ny-.19,nr+.06).rotation.set(-.1,0,.12)}
  if(L.gl){const c=[0,0xd8262a,0x2a62d8,0xffc21f][L.gl];for(const d of["L","R"]){const q=d==="L"?1:-1,m=toon(c,{shininess:110,specular:0x999999}),k=new THREE.Mesh(new THREE.SphereGeometry(.195,24,18),m),t=new THREE.Mesh(new THREE.SphereGeometry(.085,16,12),m),w=new THREE.Mesh(new THREE.CylinderGeometry(.13,.15,.11,22),toon(0xffffff));k.scale.set(1,1.06,1.05);P("paw"+d,k,0,-.05,.03);P("paw"+d,t,-q*.13,.02,.1);P("paw"+d,w,0,.13,-.03)}}
  this.sh=null;this.fk="";this.look2()}
 /* 表情 */
 look2(){const c=EYEC[this.look.e][1],k=this.face+this.mou+c;if(k===this.fk)return;this.fk=k;this.eye.forEach((m,i)=>{m.material.map=eyeT(this.face==="blink"?"sleep":this.face,c<0?(i?0x3ba6f0:0xffb21e):c,i);m.material.needsUpdate=true});this.mo.material.map=mouT(this.mou);this.mo.material.needsUpdate=true}
 expr(f,m){this.xf=f;this.mou=m||"w"}
 /* 两节骨头够到目标（模型坐标），够不着就把胳膊拉长 */
 ik(a,b,c,T,pole,par,max=1.55){const A=this.b[a],B=this.b[b],C=this.b[c],l1=B.o.length(),l2=C.o.length();par.updateWorldMatrix(true,false);const M=_m.copy(this.g.matrixWorld).invert().multiply(par.matrixWorld),I=_m2.copy(M).invert(),t=_a.copy(T).applyMatrix4(I).sub(A.position),D=Math.max(.05,t.length()),s=cl(D/(l1+l2)*1.002,1,max),L1=l1*s,L2=l2*s,d=Math.min(D,(L1+L2)*.999);t.normalize();const p=_b.copy(pole).transformDirection(I);p.addScaledVector(t,-p.dot(t)).normalize();const ca=cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1),u=_c.copy(t).multiplyScalar(ca).addScaledVector(p,Math.sqrt(1-ca*ca));A.quaternion.setFromUnitVectors(_d.copy(B.o).normalize(),u);B.position.copy(B.o).multiplyScalar(s);const e=_e.copy(u).multiplyScalar(L1),f=_f.copy(t).multiplyScalar(d).sub(e).normalize().applyQuaternion(_q.copy(A.quaternion).invert());B.quaternion.setFromUnitVectors(_d.copy(C.o).normalize(),f);C.position.copy(C.o).multiplyScalar(s)}
 /* 姿势 p：x y z 整体位移，yaw pit rol 转身，sp ch hd 三段弯 [pit,yaw,rol]，L R 前爪，fl fr 后脚，ea 耳朵往后压，tw 尾巴摆幅 */
 pose(p,d,rate=14){const q=this.cur=this.cur||JSON.parse(JSON.stringify(p)),k=1-Math.exp(-rate*d);for(const n in p){const v=p[n];if(Array.isArray(v)){if(!q[n])q[n]=v.slice();for(let i=0;i<v.length;i++)q[n][i]+=(v[i]-q[n][i])*k}else q[n]=(q[n]==null?v:q[n]+(v-q[n])*k)}
  this.t=(this.t||0)+d;this.sqv+=(-this.sq*260-this.sqv*15)*d;this.sq+=this.sqv*d;const b=this.b,sq=cl(this.sq,-.45,.45);b.root.position.set(q.x,q.y,q.z);b.root.rotation.set(q.pit,q.yaw,q.rol,"YXZ");b.root.scale.set(1-sq*.5,1+sq,1-sq*.5);
  const br=Math.sin(this.t*2.6)*.012;b.hip.position.set(q.hp[0],b.hip.o.y+q.hp[1],q.hp[2]);b.hip.rotation.set(...q.sp,"YXZ");b.chest.rotation.set(q.ch[0]+br,q.ch[1],q.ch[2],"YXZ");b.chest.scale.setScalar(1+br);b.head.rotation.set(q.hd[0],q.hd[1],q.hd[2],"YXZ");for(const e of["L","R"]){const s=e==="L"?1:-1,tw=Math.max(0,Math.sin(this.t*1.7+s)*30-29)*.35;b["ear"+e].rotation.set(-q.ea*.5+tw,s*q.ea*.5,-s*q.ea*1.05)}
  b.root.updateWorldMatrix(true,false);const pl=_g;for(const e of["L","R"]){const s=e==="L"?1:-1;this.ik("arm"+e,"fore"+e,"paw"+e,_t.set(...q[e]),pl.set(s*.9,-.7,-.5).normalize(),b.chest);b["paw"+e].rotation.set(q.pw?q.pw[0]:0,0,0);const f=q["f"+(e==="L"?"l":"r")];this.ik("leg"+e,"shin"+e,"foot"+e,_t.set(f[0]*(1+this.look.fat*.2),f[1]+.11,f[2]+.02),pl.set(s*.25,0,1).normalize(),b.hip,1.3);
   /* 脚掌尽量平着踩 */b["foot"+e].quaternion.copy(b["leg"+e].quaternion).multiply(b["shin"+e].quaternion).premultiply(_q.setFromEuler(b.hip.rotation)).invert();if(f[3])b["foot"+e].rotateX(f[3])}
  for(let i=0;i<5;i++)b["t"+i].rotation.set((i?-.12:q.tu)+Math.sin(this.t*2.1-i*.7)*.07,Math.sin(this.t*(q.ts||1.9)-i*.8)*q.tw*(.5+i*.16),0);
  /* 眨眼 */this.bl-=d;if(this.bl<-.11)this.bl=1.6+Math.random()*3.4;const f=this.xf||"open";this.face=this.bl<0&&(f==="open"||f==="angry"||f==="half")?"blink":f;this.look2();this.u.hurt.value=Math.max(0,this.u.hurt.value-d*5)}
 at(n,v=V3()){return this.b[n].getWorldPosition(v)}
}
const _m=new THREE.Matrix4(),_m2=new THREE.Matrix4(),[_a,_b,_c,_d,_e,_f,_g,_t]=Array.from({length:8},()=>V3()),_q=new THREE.Quaternion();
const P0=o=>({x:0,y:0,z:0,yaw:0,pit:0,rol:0,hp:[0,0,0],sp:[0,0,0],ch:[0,0,0],hd:[0,0,0],L:[.5,.78,.22],R:[-.5,.78,.22],fl:[.24,0,.02,0],fr:[-.24,0,.02,0],ea:0,tw:.3,tu:0,pw:[0],...o});
