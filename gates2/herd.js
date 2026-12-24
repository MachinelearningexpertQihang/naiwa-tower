/* ===================== 奶蛙数字门 2 · 一大群真 3D 奶蛙 =====================
   模型 = 网球那只减面（lod.js，贴脸 5200 面 / 近 2200 面 / 中 560 面，法线和暗部抄原模型），颜色和眼睛按原模型的位置逐像素画，所以离近看还是那只。
   动作先算好存进贴图（每帧每个点的位置 + 法线），画的时候一次画几百只。远处的用同一个模型拍出来的小图。 */
const HERD=(()=>{const M=window.FROGLOD,dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)},FN=12;
/* ---- 动作：0 跑 1 跑着回头看 2 举手冲 3 飞出去 4 大块头走 5 站着 ---- */
const bones=M.bones.map(()=>new THREE.Object3D()),B={},MB=M.bones.map(([n,p,x,y,z])=>[n,p,...WARP(x,y,z)]);MB.forEach(([n,p,x,y,z],i)=>{const q=p>=0?MB[p]:[0,0,0,0,0];bones[i].position.set(x-q[2],y-q[3],z-q[4]);if(p>=0)bones[p].add(bones[i]);B[n]=bones[i]});
const hipY=B.hip.position.y;
function pose(B,k,f){const s=Math.sin(f),c=Math.cos(f),S=(n,x,y,z)=>B[n]&&B[n].rotation.set(x,y,z);let y=0;for(const n in B)if(B[n].rotation&&!Array.isArray(B[n]))S(n,0,0,0);
 if(k<3||k===4){const a=k===4?.7:1.05;S("thl",-s*a-.15,0,.06);S("knl",Math.max(0,c)*1.2*a+.15,0,0);S("thr",s*a-.15,0,-.06);S("knr",Math.max(0,-c)*1.2*a+.15,0,0);S("hip",k===2?.1:.16,s*.12,c*.06);S("chest",.08,-s*.22,-c*.07);y=Math.abs(s)*.13}
 if(k<2){S("shl",-.15+s*1.05,0,-1.0);S("ell",-1.25,0,0);S("shr",-.15-s*1.05,0,1.0);S("elr",-1.25,0,0);S("head",-.12,k?2.35+s*.12:s*.1,k?.12:0)}
 if(k===2){S("shl",-.45+s*.3,0,1.35+c*.22);S("ell",-.3,0,.35);S("shr",-.45-s*.3,0,-1.35+c*.22);S("elr",-.3,0,-.35);S("head",-.12+s*.08,0,c*.12)}
 if(k===3){S("shl",-.4+s*.6,0,1.1+c*.6);S("ell",-.3,0,.2);S("shr",-.4-s*.6,0,-1.1+s*.6);S("elr",-.3,0,-.2);S("thl",-.9+c*.5,0,.5);S("knl",.5,0,0);S("thr",.3-c*.5,0,-.5);S("knr",.7,0,0);S("head",-.4,s*.4,c*.3)}
 if(k===4){S("shl",-.3+s*.5,0,-.35);S("ell",-.5,0,0);S("shr",-.3-s*.5,0,.35);S("elr",-.5,0,0);S("head",-.05,0,c*.08);S("chest",.05,-s*.16,-c*.16)}
 if(k===5){S("shl",-.18,-.02,.1);S("ell",-1.35,-.3,-1.12);S("shr",-.18,.02,-.1);S("elr",-1.35,.3,1.12);S("head",-.05,s*.12,0);y=Math.abs(s)*.02}
 return y}
/* ---- 配饰：1 角 2 皇冠 3 光环，不该戴的那只把它缩成一个点 ---- */
function extra(lo){const E=lo?4:6;/* 中景的角和光环用最少的面 */const L=[];const A=(g,code)=>{L.push([g.attributes.position.array,code,g.attributes.normal.array,g.index.array])};for(const q of[1,-1])for(let i=0;i<3;i++){const g=new THREE.CylinderGeometry([.05,.036,.0][i],[.062,.05,.036][i],.13,E,1,!!lo);g.rotateZ([-1.0,-.35,.35][i]*q);g.translate([.17,.245,.25][i]*q,[1.98,2.06,2.17][i],.02);A(g,1)}
 const c=new THREE.CylinderGeometry(.21,.17,.16,lo?8:10,1,true),p=c.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setY(i,i%2?.13:.02);c.translate(0,2.06,.02);A(c,2);const h=new THREE.TorusGeometry(.2,.026,lo?3:5,lo?9:14);h.rotateX(1.45);h.translate(0,2.2,0);A(h,3);return L}
const inv=(()=>{bones[0].updateMatrixWorld(true);return bones.map(b=>new THREE.Matrix4().copy(b.matrixWorld).invert())})();
function build(l,det){const P=dec(l.p,Int16Array),C=dec(l.c,Uint8Array),J=dec(l.j,Uint8Array),W=dec(l.w,Uint8Array),I=dec(l.i,Uint16Array),NR=dec(l.m,Int8Array),UT=l.t&&dec(l.t,Uint16Array),ex=extra(det);let n=l.n;const N=n+ex.reduce((a,e)=>a+e[0].length/3,0),rest=new Float32Array(N*3),mk=new Float32Array(N*4).fill(1),AO=dec(l.a,Uint8Array),jj=new Uint8Array(N*4),ww=new Float32Array(N*4),rn=new Float32Array(N*3),uv=new Float32Array(N*2).fill(-1),idx=[...I];
 for(let i=0;i<l.n;i++){for(let k=0;k<3;k++){rest[i*3+k]=P[i*3+k]/1e4;rn[i*3+k]=NR[i*3+k]/127}if(UT){uv[i*2]=UT[i*2]/65535;uv[i*2+1]=UT[i*2+1]/65535}mk[i*4]=C[i*2]/255;mk[i*4+1]=C[i*2+1]/255;mk[i*4+2]=0;mk[i*4+3]=AO[i]/255;for(let k=0;k<4;k++){jj[i*4+k]=J[i*4+k];ww[i*4+k]=W[i*4+k]/255}}
 for(const[a,code,nn,xi]of ex){for(const q of xi)idx.push(n+q);for(let i=0;i<a.length/3;i++){rest.set([a[i*3],a[i*3+1],a[i*3+2]],n*3);rn.set([nn[i*3],nn[i*3+1],nn[i*3+2]],n*3);mk[n*4]=mk[n*4+1]=0;mk[n*4+2]=code;jj[n*4]=2;ww[n*4]=1;n++}}
 const rw=new Float32Array(N*3);for(let i=0;i<N;i++){rw.set(WARP(rest[i*3],rest[i*3+1],rest[i*3+2]),i*3);rn.set(WARPN(rn[i*3],rn[i*3+1],rn[i*3+2],rest[i*3+1]),i*3)}
 const F=6*FN,TX=new Float32Array(N*F*4),TN=new Uint8Array(N*F*4),v=new V3(),t=new V3(),a=new V3(),b=new V3(),c=new V3(),m=bones.map(()=>new THREE.Matrix4()),pos=new Float32Array(N*3),nr=new Float32Array(N*3);
 for(let k=0;k<6;k++)for(let f=0;f<FN;f++){const y=pose(B,k,f/FN*TAU);bones[0].updateMatrixWorld(true);bones.forEach((q,i)=>m[i].multiplyMatrices(q.matrixWorld,inv[i]));nr.fill(0);
  for(let i=0;i<N;i++){v.set(0,0,0);a.set(0,0,0);let s=0;for(let q=0;q<4;q++){const w=ww[i*4+q];if(!w)continue;s+=w;t.fromArray(rw,i*3).applyMatrix4(m[jj[i*4+q]]);v.addScaledVector(t,w);b.fromArray(rn,i*3).transformDirection(m[jj[i*4+q]]);a.addScaledVector(b,w)}v.multiplyScalar(1/(s||1));v.y+=y;v.toArray(pos,i*3);a.toArray(nr,i*3)}
  const row=k*FN+f;for(let i=0;i<N;i++){a.fromArray(nr,i*3).normalize();const o=(row*N+i)*4;TX[o]=pos[i*3];TX[o+1]=pos[i*3+1];TX[o+2]=pos[i*3+2];const l1=Math.abs(a.x)+Math.abs(a.y)+Math.abs(a.z)||1;let ox=a.x/l1,oy=a.y/l1;if(a.z<0){const q=(1-Math.abs(oy))*(ox<0?-1:1);oy=(1-Math.abs(ox))*(oy<0?-1:1);ox=q}TX[o+3]=1;/* 法线单独存普通贴图，高低字节分开：以前压成上千万的数，半精度的手机读出来是无穷大，奶蛙全黑（12-23 玩家反馈） */const qx=Math.round((ox*.5+.5)*65535),qy=Math.round((oy*.5+.5)*65535);TN[o]=qx>>8;TN[o+1]=qx&255;TN[o+2]=qy>>8;TN[o+3]=qy&255}}
 const tx=new THREE.DataTexture(TX,N,F,THREE.RGBAFormat,THREE.FloatType);tx.minFilter=tx.magFilter=THREE.NearestFilter;tx.generateMipmaps=false;tx.needsUpdate=true;const tn=new THREE.DataTexture(TN,N,F,THREE.RGBAFormat);tn.minFilter=tn.magFilter=THREE.NearestFilter;tn.generateMipmaps=false;tn.needsUpdate=true;return{N,F,tx,tn,rest,mk,uv,idx,tris:idx.length/3}}
/* ---- 配色表：身体 下半身 肚皮 手脚 眼圈 衣服（a=有没有）；第一格 a=配饰 ---- */
const SKN=[[0xf6d060,0xeebb58,0xe0bf8b,0x5f5130,0x7fae72],[0x8fe0c0,0x5cc3a0,0xeafff4,0x2f7a66,0x5aa884],[0xff9db4,0xf2708f,0xffe6ec,0xa83e58,0xe07a94],[0xa8dcff,0x6fb4ee,0xf2fbff,0x3a6fae,0x5fc4ee],[0xa9673f,0x7c4527,0xe9c39a,0x4a2a18,0x7fae72],[0xf6d060,0xeebb58,0xe0bf8b,0x5f5130,0x7fae72,0xf4efe4],[0x5a5474,0x3a344e,0x8a82a8,0x1c1828,0xff5a6a,0x2a2538],[0xffcf2e,0xf0a010,0xfff2b0,0xb06a08,0xffffff,0,2],[0xffffff,0xe6ebf2,0xffffff,0xc9d2de,0xa8c8e0,0,3],[0xee3a30,0xc01c1c,0xffa088,0x5a0c10,0xffd84a],[0xff8a2a,0xe05a10,0xffdcae,0x6a2408,0xfff08a],[0x9a1e48,0x6a0e30,0xe07a92,0x2a0614,0xff9a2a,0,1],[0x6a5a68,0x463848,0xb09cac,0x1c141c,0xff4a4a,0x4a5868,1],/* 精英：冲锋 战鼓 妈妈 铁壁，都戴皇冠 */[0x2a1a2a,0x120a14,0xff7a1a,0xff4a10,0xffd84a,0,2],[0x9a34d8,0x641aa0,0xf0b8ff,0x35095e,0xffe14a,0,2],[0xff5fa8,0xd02a78,0xffe0ee,0x7a0f40,0xffffff,0xfff2f6,2],[0x4a7fc0,0x26508c,0xc8e4ff,0x10264a,0xff5a4a,0x9ab4cc,2]];
const PALT=(()=>{const a=new Uint8Array(8*17*4);SKN.forEach((s,r)=>{for(let i=0;i<6;i++){const c=s[i]||0,o=(r*8+i)*4;a[o]=c>>16&255;a[o+1]=c>>8&255;a[o+2]=c&255;a[o+3]=i===0?(s[6]||0)*40:i===5?(s[5]?255:0):r>8?255:0}});const t=new THREE.DataTexture(a,8,17,THREE.RGBAFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const GL={sun:{value:new V3(.45,.84,.3).normalize()},sc:{value:new THREE.Color(1,1,1)},fc:{value:new THREE.Color()},ice:{value:0},tP:{value:PALT},tA:{value:FG.tAO}};
const VS=`attribute vec3 aR;attribute vec4 aM;attribute vec4 iA,iB,iC;attribute float vi;attribute vec2 aU;varying vec2 vU;uniform highp sampler2D tV,tN;uniform sampler2D tP;uniform vec2 sz;varying vec3 vR,vN,vV;varying vec4 vM;varying vec4 vK;
vec3 un(vec4 w){vec2 e=floor(w.xz*255.+.5)*256.+floor(w.yw*255.+.5);e=e/32767.5-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x<0.?-1.:1.,n.y<0.?-1.:1.);return normalize(n);}
void main(){float fr=floor(iB.z),u=(vi+.5)/sz.x;float cl=floor(fr/12.),nx=cl*12.+mod(fr+1.,12.);vec4 a=texture2D(tV,vec2(u,(fr+.5)/sz.y)),b=texture2D(tV,vec2(u,(nx+.5)/sz.y));vec3 p=mix(a.xyz,b.xyz,iB.z-fr),n=normalize(mix(un(texture2D(tN,vec2(u,(fr+.5)/sz.y))),un(texture2D(tN,vec2(u,(nx+.5)/sz.y))),iB.z-fr)+vec3(1e-5));
 vec4 q0=texture2D(tP,vec2(.5/8.,(iB.w+.5)/17.));if(aM.z>.5&&abs(aM.z-floor(q0.a*255./40.+.5))>.5)p=vec3(0.,1.2,0.);
 float s=iC.y;p.y*=s;p.xz*=1./sqrt(s);float c=cos(iB.y),d=sin(iB.y);p.y-=.8;p.yz=mat2(c,d,-d,c)*p.yz;n.yz=mat2(c,d,-d,c)*n.yz;float e=cos(iC.z),g=sin(iC.z);p.xy=mat2(e,g,-g,e)*p.xy;n.xy=mat2(e,g,-g,e)*n.xy;p.y+=.8;c=cos(iB.x);d=sin(iB.x);p.xz=mat2(c,-d,d,c)*p.xz;n.xz=mat2(c,-d,d,c)*n.xz;
 vec4 w=vec4(p*iA.w+iA.xyz,1.),v=viewMatrix*w;gl_Position=projectionMatrix*v;vR=aR;vM=aM;vU=aU;vN=n;vV=normalize(cameraPosition-w.xyz);vK=vec4(iB.w,iC.x,clamp((-v.z-58.)/92.,0.,1.),iC.w);}`;
const FS=`uniform sampler2D tA;varying vec2 vU;varying vec3 vR,vN,vV;varying vec4 vM;varying vec4 vK;uniform sampler2D tP;uniform vec3 sun,sc,fc;uniform float ice;
vec4 pl(float i){return texture2D(tP,vec2((i+.5)/8.,(vK.x+.5)/17.));}
void main(){vec3 A=pl(0.).rgb,L=pl(1.).rgb,Bv=pl(2.).rgb,T=pl(3.).rgb;vec4 E=pl(4.),C=pl(5.);float ax=abs(vR.x),gl=0.;vec3 c;
 if(vM.z>.5){c=vM.z<1.5?vec3(.17,.06,.09):vM.z<2.5?vec3(1.,.8,.16):vec3(1.,.9,.5);if(vM.z>1.5)gl=.5;}
 else{c=mix(L,A,smoothstep(.55,1.62,vR.y));if(vM.x>.5)c=mix(A,L,smoothstep(.5,.9,ax)*.5);
 if(ax<.5&&vR.y<.62){c=mix(c,mix(L,T,.38),smoothstep(.72,.17,vR.y));c=mix(c,T,smoothstep(.215,.115,vR.y-max(vR.z,0.)*.12));}
 float t=(vR.y-.815)/.63;if(t>0.&&t<1.){float ph=sqrt(4.*t*(1.-t))*(1.5-.56*t),an=abs(atan(vR.x,vR.z-.02)),e=smoothstep(.03,-.03,an-ph)*(1.-smoothstep(.35,.65,vM.x));c=mix(c,Bv,e);}
 if(C.a>.5){float q=smoothstep(1.555,1.53,vR.y+ax*.2)*smoothstep(.20,.215,vR.y);if(ax>.5)q=smoothstep(.76,.75,ax);c=mix(c,C.rgb,q);}
 c=mix(c,T,vM.y);
 /* 眼睛和嘴 */if(vR.y>1.68&&vR.z>.02){vec3 h=vec3(ax,vR.y,vR.z)-vec3(.1288,1.879,.2283);float r=length(h);vec3 pu=h-vec3(-.004,-.002,0.);float r2=length(pu);float w=fwidth(r)*.8+.002;c=mix(c,E.rgb,smoothstep(.095+w,.095-w,r));float in1=smoothstep(.063+w,.063-w,r2);c=mix(c,vec3(.93,.95,.92),in1);c=mix(c,vec3(.02),smoothstep(.053+w,.053-w,r2));if(length(h-vec3(-.017,.023,.0))<.014){c=vec3(1.);gl=.4;}
  if(E.a>.5&&r<.104&&h.y>.012+(ax-.128)*.55)c=A*.62;
  float my=1.782+(E.a>.5?-.10*ax*ax*20.:0.)+.0;if(ax<.105&&vR.z>.18)c=mix(c,vec3(.17,.09,.04),smoothstep(.011+w*.6,.004,abs(vR.y-my)));}
 }
 if(vK.w>.5){float e_=(vK.w-1.)*2.1;vec3 g_=vec3(.42,.44,.49)*(.55+dot(c,vec3(.32)));c=mix(g_,c,smoothstep(e_+.03,e_-.03,vR.y));c+=vec3(1.,.75,.2)*(1.-smoothstep(0.,.06,abs(vR.y-e_)));}
 /* 软胶公仔的光：越往下越橘，缝里偏暖棕，背光不发灰，头顶和肩膀有一道亮边，腿脚挤在一起的地方压暗 */
 float mx=max(max(c.r,c.g),max(c.b,.05)),lo=smoothstep(1.55,.45,vR.y)*(1.-gl);c=mix(c,c*(.60+.42*c/mx),lo*.55);
 float ao=vU.x<0.?vM.w:texture2D(tA,vU).r;c*=mix(vec3(.55,.38,.28),vec3(1.),smoothstep(.1,.86,ao));
 vec3 N=normalize(vN),V=normalize(vV);if(!(dot(N,N)>.5))N=V;/* 保险：法线坏了就当正对镜头，不会黑 */float d=dot(N,sun),k=smoothstep(-.55,.85,d),nv=max(dot(N,V),0.),up=N.y*.5+.5;
 vec3 dk=c*(.46+.40*c/mx)*mix(.86,1.08,up);vec3 o=mix(dk,c*1.07,k)*mix(vec3(1.),sc,.35);
 o*=mix(.76,1.,smoothstep(-.05,1.45,vR.y+N.y*.25));
 float fz=pow(clamp(1.-nv,0.,1.),2.4);o*=1.-.62*fz*(1.-.55*up);/* 边缘压暗：挤成一堆也分得清一只一只 */o+=fz*vec3(.20,.18,.13)*smoothstep(.72,1.,up);
 o+=vec3(1.,.97,.88)*pow(max(dot(N,normalize(sun+V)),0.),26.)*.10;o=mix(o,c,gl);
 o=mix(o,vec3(1.),clamp(vK.y,0.,1.)*.8);o=mix(o,vec3(.55,.82,1.)*(.5+dot(o,vec3(.38))),ice);gl_FragColor=vec4(mix(o,fc,vK.z*.75),1.);}`;
function set(lod,cap,U={}){const g=new THREE.InstancedBufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(lod.rest,3));g.setAttribute("aR",new THREE.BufferAttribute(lod.rest,3));g.setAttribute("aM",new THREE.BufferAttribute(lod.mk,4));g.setAttribute("aU",new THREE.BufferAttribute(lod.uv,2));const vi=new Float32Array(lod.N);for(let i=0;i<lod.N;i++)vi[i]=i;g.setAttribute("vi",new THREE.BufferAttribute(vi,1));g.setIndex(lod.idx);const A=["iA","iB","iC"].map(n=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a});g.instanceCount=0;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{...GL,...U,tV:{value:lod.tx},tN:{value:lod.tn},sz:{value:new THREE.Vector2(lod.N,lod.F)}},vertexShader:VS,fragmentShader:FS,extensions:{derivatives:true},side:THREE.DoubleSide}));m.frustumCulled=false;m.renderOrder=2;let n=0;
 return{m,cap,get n(){return n},begin(){n=0},add(x,y,z,s,yaw,pit,fr,ty,fl=0,sq=1,rol=0,st=0){if(n>=cap)return false;const k=n++*4,a=A[0].array,b=A[1].array,c=A[2].array;a[k]=x;a[k+1]=y;a[k+2]=z;a[k+3]=s;b[k]=yaw;b[k+1]=pit;b[k+2]=fr;b[k+3]=ty;c[k]=fl;c[k+1]=sq;c[k+2]=rol;c[k+3]=st;return true},end(){g.instanceCount=n;for(const a of A){a.updateRange.count=n*4;a.needsUpdate=true}}}}
const LH=build(M.l[0]),L0=build(M.l[1]),L1=build(M.l[2],1);
/* ---- 远处的小图：开机时用近景模型现拍 ---- */
const CLIPOF=r=>r<9?0:r<11?2:4;
function atlas(){const CW=96,CH=128,rt=new(THREE.WebGLMultisampleRenderTarget&&R.capabilities.isWebGL2?THREE.WebGLMultisampleRenderTarget:THREE.WebGLRenderTarget)(CW*8,CH*17,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true});const sc=new THREE.Scene(),one=set(L0,136,{ice:{value:0}});sc.add(one.m);one.begin();const sx=1.18,sy=1.573;/* 正交相机一次拍完：每格一只 */
 const cam=new THREE.OrthographicCamera(0,8*2*sx*.86,0,-17*2*sy*.86,-20,40),cw=2*sx*.86,ch=2*sy*.86,el=.42;for(let r=0;r<17;r++)for(let f=0;f<8;f++)one.add((f+.5)*cw,-(r+1)*ch+.34,0,.86,r<9?Math.PI:0,0,CLIPOF(r)*12+f*1.5,r);one.end();one.m.material.vertexShader=VS.replace("vec4 w=vec4(p*iA.w+iA.xyz,1.)",`p.yz=mat2(${Math.cos(el).toFixed(4)},${Math.sin(el).toFixed(4)},${(-Math.sin(el)).toFixed(4)},${Math.cos(el).toFixed(4)})*p.yz;vec4 w=vec4(p*iA.w+iA.xyz,1.)`);
 const old=R.getClearColor(new THREE.Color()).clone(),oa=R.getClearAlpha();R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(sc,cam);R.setRenderTarget(null);R.setClearColor(old,oa);const gl_=R.getContext(),tx=R.properties.get(rt.texture).__webglTexture;R.state.bindTexture(gl_.TEXTURE_2D,tx);gl_.generateMipmap(gl_.TEXTURE_2D);R.state.unbindTexture&&R.state.unbindTexture();return rt.texture}
return{pose,set,LH,L0,L1,atlas,GL,FN,SKN,CLIPOF}})();
