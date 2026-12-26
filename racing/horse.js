/* ===================== 哈基米赛马 · 马和骑手 =====================
   马：tools/horse.py 捏形体 → tools/horse_blender.py 用 Blender 减面、烘暗部、绑骨骼 → horsemesh.js
   毛色、花纹、白袜、鞍垫号码、笼头都按没动作时的位置逐像素画，一套模型几十种马 */
const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,rgb=h=>new THREE.Color(h).convertSRGBToLinear(),TAU=Math.PI*2,sst=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
/* 毛色：身体 深处 四肢 鬃尾 花纹(0 无 1 斑块 2 圆斑灰 3 豹点 4 虎纹 5 星空 6 火) 花纹色 级别门槛 */
const COAT=[["枣红",0x8a3a1c,0x5a2010,0x1c1210,0x17100e,0,0,0],["栗色",0xb4612c,0x84401a,0xa4582a,0xc27a3c,0,0,0],["黑马",0x2a2422,0x17120f,0x14100e,0x0e0c0b,0,0,0],["青灰",0xa9adb2,0x7c8188,0x4a4d52,0xd8dade,2,0xe6e8ea,0],["金栗",0xd89a4a,0xb0702c,0xcf9348,0xf6ead0,0,0,1],["花马",0x7a3a20,0x54230f,0xf1ebe0,0x2a1a14,1,0xf6f1e8,1],["黑白花",0x26221f,0x15110f,0xf1ebe0,0x14110f,1,0xf7f3ec,1],["沙毛",0xb48c80,0x8a6256,0x3c2a28,0x3a2826,2,0xd6b8ac,1],
["白马",0xf0eeea,0xc9c4c0,0xd8d2cc,0xffffff,0,0,2],["豹点",0xf0e9dd,0xc8bba8,0xd8cbb8,0x3a2c26,3,0x3a2620,2],["虎纹",0xc88a4c,0x8e5628,0x3a2418,0x261812,4,0x4a2a18,2],["奶油",0xf4e2bc,0xd6b888,0xe8d2a4,0xfffaf0,0,0,2],
["墨青",0x24464e,0x122a30,0x0e1c20,0x7fd8d0,2,0x3a7a80,3],["赤兔",0xc8281c,0x8a120e,0x5a0c0a,0xff7a2a,6,0xff9a3a,3],["夜星",0x1c2046,0x0e1028,0x0c0e20,0x9aa8ff,5,0xffffff,4],["大橘黄",0xf6cf4a,0xe0a028,0x6a5426,0xfff2b8,0,0,4]];
/* 骑手服：主色 副色 花样(0 纯 1 横条 2 斜分 3 圆点 4 菱格 5 竖条) */
const SILK=[[0xe23b2e,0xffffff,1],[0x1f5fd0,0xffd23a,2],[0x139a62,0xffffff,3],[0xf5c21b,0x1c1c24,4],[0x7d3bc4,0xffc6f0,5],[0xffffff,0xe23b2e,3],[0x1c1c24,0xff8a1f,1],[0xff7fb0,0xffffff,2],[0x18b4c8,0x0b3550,4],[0xff8a1f,0xffffff,5],[0x8a1430,0xf0d080,2],[0x9ad03a,0x24502a,1]],
TOPS=[{k:"t_silk",n:"赛马绸衫"},{k:"t_puff",n:"羽绒服",g:0,m:1},{k:"t_west",n:"牛仔马甲",m:3,g:0,c3:0xb07a42},{k:"t_tux",n:"燕尾服",g:0,m:2},{k:"t_armor",n:"骑士铠甲",g:-1,m:9}],
HATS=[{k:"h_helmet",n:"赛马头盔"},{k:"h_straw",n:"草帽",c3:0xe6c070,m:1},{k:"h_cowboy",n:"牛仔帽",m:2},{k:"h_top",n:"高礼帽",m:2},{k:"h_santa",n:"圣诞帽",m:2},{k:"h_knight",n:"骑士头盔",g:-1,m:9},{k:"h_crown",n:"金冠"},{k:"none",n:"不戴"}],
PANTS=[{n:"白马裤",a:0xf0ede4,b:0x1a1614,m:1},{n:"牛仔裤",a:0x35588c,b:0x7a4422,m:3},{n:"黑马裤",a:0x24242a,b:0x3a2418,m:1},{n:"卡其裤",a:0xb99a68,b:0x4a2c1a,m:1},{n:"红裤子",a:0xb02a28,b:0x1a1614,m:1}],
/* 闸号牌底色 */NUMC=[0xffffff,0x222226,0xe03a2e,0x2f6fe0,0xf2c81e,0x1f9a52,0xf28a1e,0xf59ac0,0x26b8c8,0x7a45c4];
const HM=(()=>{const M=window.HORSEMESH,dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)},at=(g,n,a,k,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,k,z)),f32=(a,d)=>{const o=new Float32Array(a.length);for(let i=0;i<o.length;i++)o[i]=a[i]/d;return o};
 const geo=l=>{const g=new THREE.BufferGeometry(),p=f32(dec(l.p,Int16Array),1e4);at(g,"position",p,3);at(g,"normal",f32(dec(l.m,Int8Array),127),3);at(g,"uv",f32(dec(l.t,Uint16Array),65535),2);const z=dec(l.z,Uint8Array),q=new Float32Array(l.n*2);for(let i=0;i<l.n;i++)q[i*2+1]=z[i];at(g,"aQ",q,2);at(g,"skinIndex",dec(l.j,Uint8Array),4);at(g,"skinWeight",f32(dec(l.w,Uint8Array),255),4);g.setIndex(new THREE.BufferAttribute(dec(l.i,Uint16Array),1));g.boundingSphere=new THREE.Sphere(V3(0,1.2,0),3);return g};
 const tx=s=>{const t=new THREE.Texture(),i=new Image();i.onload=()=>{t.image=i;t.needsUpdate=true};i.src=s;t.anisotropy=4;return t},TN=tx(M.nm),TA=tx(M.ao);
 const HG=M.l.map(geo);
 const skel=B=>{const L=B.map(()=>new THREE.Bone()),m={};B.forEach(([n,p,x,y,z],i)=>{const q=p>=0?B[p]:[0,0,0,0,0];L[i].position.set(x-q[2],y-q[3],z-q[4]);if(p>=0)L[p].add(L[i]);m[n]=L[i]});return{L,m}};
 /* 号码牌：0–12 排成一张 */
 const NT=(()=>{const c=document.createElement("canvas");c.width=512;c.height=256;const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.draw=()=>{const g=c.getContext("2d");g.clearRect(0,0,512,256);g.fillStyle="#fff";g.font='900 104px "NW Black","PingFang SC",sans-serif';g.textAlign="center";g.textBaseline="middle";for(let i=0;i<12;i++){g.save();g.translate((i%4)*128+64,(i/4|0)*85+45);g.scale(i>8?.72:1,.8);g.fillText(i+1,0,0);g.restore()}t.needsUpdate=true};t.draw();return t})();
 const NOI=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
 vec2 vor(vec3 p){vec3 i=floor(p),f=fract(p);float d=9.,h=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);vec3 o=vec3(h3(i+g),h3(i+g+7.3),h3(i+g+13.7));float q=length(g+o-f);if(q<d){d=q;h=o.x;}}return vec2(d,h);}`;
 const TT={value:0};
 function hmat(base,sh){const U=base?{...base.U,uSh:{value:sh}}:{uA:{value:rgb(0)},uD:{value:rgb(0)},uL:{value:rgb(0)},uH:{value:rgb(0)},uP:{value:rgb(0)},uK:{value:new THREE.Vector4()},uS:{value:new THREE.Vector4()},uC:{value:rgb(0)},uE:{value:rgb(0)},uN:{value:new THREE.Vector4()},uNT:{value:NT},uT:TT,tA:{value:TA},uSh:{value:0}};const m=new THREE.MeshStandardMaterial({roughness:.78,metalness:0,skinning:true,normalMap:TN,normalScale:new THREE.Vector2(1.25,1.25)});m.U=U;m.customProgramCacheKey=()=>"horse3";
  m.onBeforeCompile=p=>{Object.assign(p.uniforms,U);p.vertexShader=p.vertexShader.replace("#include <common>","#include <common>\nattribute vec2 aQ;uniform float uSh;uniform vec4 uS;varying vec3 vR;varying vec2 vQ;varying float vRN;").replace("#include <begin_vertex>","#include <begin_vertex>\nvR=position;vQ=aQ;vRN=normal.x;if(uSh>0.){float ln=.0105*mix(.40,1.,smoothstep(.45,1.0,position.y))*mix(1.,.38,smoothstep(1.02,1.18,position.z));if(uS.x>.5){float gz=smoothstep(.09,.075,abs(position.z-.105)),cz=smoothstep(.37,.35,abs(position.z+.01))*smoothstep(.93,.95,position.y);ln*=1.-max(gz,cz);}transformed+=normal*uSh*ln+vec3(0.,-.50,-.70)*uSh*uSh*ln*.85;}");
   /* uK：花纹 种子 白袜(0–4 条) 脸上白(0 无 1 星 2 流星 3 白脸)  uS：鞍垫 笼头 闪光 身上暗斑  uN：号码 号码牌亮暗 */
   p.fragmentShader=p.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vR;varying vec2 vQ;varying float vRN;uniform vec3 uA,uD,uL,uH,uP,uC,uE;uniform vec4 uK,uS,uN;uniform sampler2D uNT,tA;uniform float uT,uSh;float hr_=0.,hf_=0.,al_=0.;float met_=0.;float glo=0.;\n"+NOI).replace("#include <color_fragment>",`
   vec3 r_=vR;float ax=abs(r_.x),y=r_.y,z=r_.z,sd=uK.y*7.1;vec3 c_;float em=0.;
   if(vQ.y>3.5&&uS.x<.5)discard;
   /* 顺毛：al 顺着毛走（往后往下），ac 横着数毛 */al_=-z*.86-y*.50;float ac_=y*.86-z*.50;vec3 hp=vec3(ac_*250.,al_*20.,r_.x*250.);float fw_=max(fwidth(ac_),fwidth(r_.x))*250.;hf_=smoothstep(2.4,.5,fw_);hr_=n3(hp);
   if(uSh>0.){if(vQ.y>.5)discard;float s1=n3(vec3(ac_*300.,al_*70.,r_.x*300.))*.72+n3(vec3(ac_*120.,al_*30.,r_.x*120.))*.28;if(s1<.26+uSh*.46)discard;}
   if(vQ.y>6.5){/* 笼头，衔铁环是金属 */float rg=length(r_.yz-vec2(1.688,1.392));if(rg<.036&&ax>.058){c_=vec3(.62,.60,.55);glo=.6;met_=1.;}else{c_=mix(vec3(.045,.024,.014),uC*.75,.0)*(.85+.3*n3(r_*90.));}}
   else if(vQ.y>5.5){c_=vec3(.80,.77,.70)*(.82+.18*sin(z*520.));}
   else if(vQ.y>4.5){/* 鞍：皮子，边上一圈缝线 */c_=vec3(.150,.058,.024)*(.72+.5*n3(r_*vec3(34.,30.,34.)));float st=abs(length(vec2((z-.075)/.130,(y-1.315)/.165))-.90);if(y<1.39&&st<.018&&fract((z+y)*42.)<.6)c_=vec3(.62,.42,.20);if(abs(z-.075)<.014&&y<1.47&&y>1.17)c_*=.62;glo=.0;}
   else if(vQ.y>3.5){/* 鞍垫：滚边、绗缝、号码在后半边 */float zz=abs(z-.012),bt=1.055+.05*zz,ed=max(zz-.261,bt+.024-y);c_=uC;float q1=abs(fract((z+y)*8.)-.5),q2=abs(fract((z-y)*8.)-.5);c_*=.90+.10*smoothstep(.0,.07,min(q1,q2));c_=mix(c_,uE,smoothstep(-.002,.002,ed));if(ed>0.)c_*=.88+.12*sin((z+y)*260.);
     vec2 q=vec2((r_.x>0.?-(z+.142):(z+.142))/.185+.5,(y-1.092)/.19);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&ax>.12){float k=uN.x;vec2 w=(vec2(mod(k,4.),2.-floor(k/4.))+vec2(q.x*.8+.1,q.y))/vec2(4.,3.012);w.y+=.004;c_=mix(c_,vec3(uN.y),texture2D(uNT,w).a);}c_*=.93+.10*n3(r_*vec3(160.));}
   else if(vQ.y>2.5){vec2 e_=vec2(z-1.166,y-1.957);float er=length(e_/vec2(1.15,1.));c_=mix(vec3(.10,.035,.012),vec3(.004),smoothstep(.0235,.017,er));c_=mix(c_,vec3(.004),smoothstep(.026,.031,er));c_=mix(c_,vec3(1.),smoothstep(.0065,.0045,length(e_-vec2(.010,.012))));c_+=vec3(.10,.12,.16)*smoothstep(-.004,.024,e_.y)*smoothstep(.03,.02,er)*.5;glo=1.;}
   else if(vQ.y>1.5){float st=n3(vec3(r_.x*70.,y*3.,z*60.+y*26.));c_=uH*mix(.70,1.22,st);if(uK.x>5.5){em=.35;c_=mix(c_,uP,smoothstep(1.6,.6,y)*.6);}}
   else if(vQ.y>.5){c_=mix(vec3(.10,.075,.06),vec3(.05,.04,.035),smoothstep(.0,.1,y))*(.8+.4*n3(r_*vec3(8.,90.,8.)));}
   else{float n=n3(r_*3.2+sd),fine=n3(r_*vec3(46.,20.,46.));
    c_=mix(uD,uA,smoothstep(.72,1.34,y+.10*n));c_=mix(c_,uD,smoothstep(1.55,1.30,y)*smoothstep(.10,.0,ax)*.35);
    if(uK.x>.5&&uK.x<1.5){float q=n3(r_*2.3+sd)*.62+n3(r_*4.7+sd)*.38;float w=smoothstep(.515,.535,q+.10*smoothstep(1.2,.7,y));w*=smoothstep(1.62,1.5,y-(z-.6)*.2);c_=mix(c_,uP,w);}
    if(uK.x>1.5&&uK.x<2.5){vec2 v=vor(r_*vec3(10.,10.,10.)+sd);float w=smoothstep(.62,.25,v.x)*smoothstep(.75,1.1,y)*(1.-smoothstep(1.55,1.8,y));c_=mix(c_,uP,w*.75);}
    if(uK.x>2.5&&uK.x<3.5){vec2 v=vor(r_*vec3(9.,9.,9.)+sd);c_=mix(c_,uP,smoothstep(.36+.10*v.y,.30+.10*v.y,v.x)*smoothstep(.62,.8,y));}
    if(uK.x>3.5&&uK.x<4.5){float w=sin(z*34.+n*7.+y*5.)*.5+.5;c_=mix(c_,uP,smoothstep(.55,.9,w)*smoothstep(.1,.5,n)*.85*smoothstep(1.9,1.6,y));}
    if(uK.x>4.5&&uK.x<5.5){vec2 v=vor(r_*13.+sd);float tw=.5+.5*sin(uT*2.+v.y*40.);float s_=smoothstep(.12,.03,v.x)*step(.45,v.y);float q=n3(r_*2.6+sd+uT*.05);c_=mix(c_,vec3(.16,.10,.42),smoothstep(.45,.8,q)*.8);c_=mix(c_,vec3(.05,.25,.40),smoothstep(.5,.85,n3(r_*3.1-sd))*.6);c_+=s_*(.35+.65*tw);em=s_*.9;}
    if(uK.x>5.5){float q=n3(vec3(r_.x*4.,y*3.-uT*.9,z*4.)+sd);c_=mix(c_,uP,smoothstep(.55,.85,q)*smoothstep(1.0,.4,y));em=smoothstep(.55,.9,q)*smoothstep(1.0,.4,y)*.7;}
    float lg=smoothstep(.95,.62,y);c_=mix(c_,uL,lg*uS.w);
    /* 白袜：左前 右前 左后 右后 依次多一条 */float id=(z>0.?0.:2.)+(r_.x>0.?0.:1.);float ord=mod(id*3.+floor(uK.y*13.),4.);if(ord<uK.z)c_=mix(c_,vec3(.90,.87,.82),smoothstep(.40,.37,y+.05*n3(vec3(ax*30.,sd,z*30.))));
    /* 口鼻发暗、眼圈发暗 */c_=mix(c_,uL*.8,smoothstep(1.36,1.47,z)*.65*step(1.4,y));float ey=length(vec3((ax-.108)*.6,y-1.957,z-1.165));c_=mix(c_,uD*.35,smoothstep(.060,.038,ey));
    /* 脸上的白 */if(uK.w>.5&&z>1.02&&vRN*vRN<.62){float t=(z-1.08)/.40,fw=uK.w<1.5?.030*smoothstep(.11,.06,abs(t-.36)):uK.w<2.5?.026+.012*n3(vec3(z*20.,sd,0.)):.052+.02*t;if(y>1.655+.0*t)c_=mix(c_,vec3(.95,.92,.88),smoothstep(fw+.006,fw,ax)*smoothstep(-.02,.06,t)*step(-.02,dot(r_-vec3(0.,1.97,1.06),vec3(0.,.78,.62)))*(uK.w<1.5?step(t,.6):1.));}
    float cl_=n3(vec3(ac_*34.,al_*5.,r_.x*34.)),cl2=n3(vec3(ac_*95.,al_*9.,r_.x*95.));c_*=.80+.24*cl_+.16*cl2;c_*=mix(1.,.62+.76*hr_,hf_);if(uSh>0.)c_*=.80+.42*uSh;
    
   }
   float ao=glo>.9?1.:texture2D(tA,vUv).r;c_*=mix(vec3(.42,.32,.30),vec3(1.),smoothstep(.02,.86,ao));diffuseColor.rgb=c_;`).replace("#include <roughnessmap_fragment>","float roughnessFactor=glo>.9?.06:met_>.5?.25:vQ.y>4.5&&vQ.y<5.5?.38:vQ.y>3.5&&vQ.y<4.5?.85:vQ.y>1.5&&vQ.y<2.5?.50:roughness+.14*n3(vR*vec3(5.,9.,5.));").replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\nif(glo>.9)normal=geometryNormal;\n   vec3 sx_=dFdx(-vViewPosition),sy_=dFdy(-vViewPosition),r1_=cross(sy_,normal),r2_=cross(normal,sx_);float dt_=dot(sx_,r1_);vec3 hT_=normalize((r1_*dFdx(al_)+r2_*dFdy(al_))*sign(dt_)+vec3(1e-5));if(vQ.y<.5)normal=normalize(normal-(r1_*dFdx(hr_)+r2_*dFdy(hr_))*sign(dt_)/max(abs(dt_),1e-7)*.0011*hf_);").replace("#include <dithering_fragment>",`#include <dithering_fragment>
   float nv=saturate(dot(normalize(vViewPosition),normal));
   #if NUM_DIR_LIGHTS>0
   if(vQ.y<.5||(vQ.y>1.5&&vQ.y<2.5)){/* 顺毛的光：横着一道，跟着身子走，不是塑料点 */vec3 V_=normalize(vViewPosition),L_=directionalLights[0].direction,H_=normalize(L_+V_),T_=normalize(hT_+normal*(hr_-.5)*.55);float th=dot(T_,H_),a1=pow(sqrt(max(0.,1.-th*th)),34.),a2=pow(sqrt(max(0.,1.-(th+.12)*(th+.12))),110.);float nl=saturate(dot(normal,L_)*.8+.2);gl_FragColor.rgb+=(c_*a1*.55+vec3(.9,.86,.8)*a2*.10)*nl*(vQ.y>1.5?1.5:1.)*smoothstep(.1,.8,texture2D(tA,vUv).r);}
   #endif
   if(vQ.y<.5)gl_FragColor.rgb+=c_*pow(1.-nv,2.2)*.42;gl_FragColor.rgb+=pow(1.-nv,3.)*(vQ.y<.5?.45:1.)*mix(vec3(.16,.15,.14),vec3(1.,.8,.4),uS.z)*(.35+.65*saturate(normal.y*.5+.5));gl_FragColor.rgb+=c_*em;`)};return m}
 /* ---- 衣服：每件是一块真模型，按材质号上色。uP：主色 副色 第三色；uG 花样；uM 面料(0 绸 1 布 2 毛呢 3 牛仔) ---- */
 function cmat(){const U={uA:{value:rgb(0)},uB:{value:rgb(0)},uC3:{value:rgb(0)},uG:{value:0},uM:{value:0}},m=new THREE.MeshStandardMaterial({roughness:.6,metalness:0,skinning:true,side:THREE.DoubleSide});m.U=U;m.customProgramCacheKey=()=>"cloth1";m.onBeforeCompile=p=>{Object.assign(p.uniforms,U);p.vertexShader=p.vertexShader.replace("#include <common>","#include <common>\nattribute vec3 aO;attribute vec2 aQ;varying vec3 vR;varying vec2 vQ;").replace("#include <begin_vertex>","#include <begin_vertex>\nvR=aO;vQ=aQ;");
  p.fragmentShader=p.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vR;varying vec2 vQ;uniform vec3 uA,uB,uC3;uniform float uG,uM;float ro_=.6,mt_=0.;\n"+NOI).replace("#include <color_fragment>",`
   float sl=step(9.5,vQ.y),id=floor(mod(vQ.y+.5,10.)),ax=abs(vR.x),y=vR.y;vec3 c=uA;float wv=n3(vR*vec3(210.,210.,210.));
   if(id<.5){/* 主色 + 花样；袖子沿着胳膊算，胸前绕着身子算 */vec2 w;if(sl>.5)w=vec2((ax-.44)*.9,atan(vR.z,y-(1.36-.66*(ax-.30)))*.16);else w=vec2(1.5-y,atan(vR.x,vR.z)*.40);float k=0.,fw;
    if(uG>.5&&uG<1.5){float s=w.x*6.2;fw=fwidth(s);k=smoothstep(-fw,fw,abs(fract(s)-.5)-.25);}
    else if(uG<2.5&&uG>1.5){float s=vR.x*18.;fw=fwidth(s);k=smoothstep(-fw,fw,s);if(sl>.5)k=step(vR.x,0.);}
    else if(uG<3.5&&uG>2.5){vec2 q=w*7.;q.x+=.5*floor(q.y);float d=length(fract(q)-.5);fw=fwidth(q.x)+fwidth(d)*.3;k=smoothstep(.27+.02,.27-.02,d);}
    else if(uG<4.5&&uG>3.5){vec2 q=fract(w*vec2(4.4,4.4))-.5;float d=abs(q.x)+abs(q.y);k=smoothstep(.36,.33,d);}
    else if(uG<5.5&&uG>4.5){float s=w.y*7.2;fw=fwidth(s);k=smoothstep(-fw,fw,abs(fract(s)-.5)-.25);if(sl>.5)k=0.;}
    else if(uG>5.5&&uG<6.5){/* V 字 */float s=(w.x+abs(w.y)*.9)*3.;k=smoothstep(-.02,.02,abs(fract(s)-.5)-.30);}
    else if(uG>6.5){/* 星星袖、素身 */k=sl;}
    c=mix(uA,uB,k);if(uM<.5){ro_=.34;c*=.95+.08*wv;}else if(uM<1.5){ro_=.85;c*=.86+.22*wv;}else if(uM<2.5){ro_=.95;c*=.80+.34*wv;}else{ro_=.9;float tq=(vR.x+vR.y+vR.z)*300.;c*=.88+.10*sin(tq)*smoothstep(1.6,.5,fwidth(tq))+.2*wv;}}
   else if(id<1.5){c=uB;ro_=.55;c*=.92+.12*wv;}
   else if(id<2.5){c=uG<-.5?vec3(.62,.64,.68):vec3(.86,.62,.20);c=mix(c,vec3(.55,.57,.62),step(8.5,uM));ro_=.24;mt_=1.;}
   else if(id<3.5){c=vec3(.88,.87,.84)*(.90+.14*wv);ro_=.8;}
   else if(id<4.5){c=uM>2.5&&uM<3.5?vec3(.20,.085,.035):vec3(.030,.026,.028);c*=.8+.45*n3(vR*70.);ro_=.40;}
   else if(id<5.5){c=mix(vec3(.02,.05,.09),vec3(.95,.45,.12),smoothstep(-.02,.05,vR.y-2.02+vR.x*.4));ro_=.05;}
   else if(id<6.5){c=vec3(.93,.92,.90)*(.78+.3*n3(vR*120.));ro_=1.;}
   else{c=uC3*(.62+.62*n3(vec3(atan(vR.x,vR.z)*50.,vR.y*110.,3.)));ro_=.9;}
   float ao=smoothstep(.02,.80,vQ.x);c*=mix(vec3(.34,.28,.30),vec3(1.),ao);diffuseColor.rgb=c;`).replace("#include <roughnessmap_fragment>","float roughnessFactor=ro_;").replace("#include <dithering_fragment>",`#include <dithering_fragment>
   float nv=saturate(dot(normalize(vViewPosition),normal));gl_FragColor.rgb+=pow(1.-nv,3.)*(ro_>.9?c*.5+.05:vec3(.12,.115,.11))*(.35+.65*saturate(normal.y*.5+.5));if(mt_>.5||ro_<.1){/* 金属和镜片：没有环境图，自己算一道天地倒影 */vec3 r_=reflect(-normalize(vViewPosition),normal);float h=r_.y;vec3 sk=mix(vec3(.10,.085,.075),vec3(.95,.97,1.),smoothstep(-.10,.35,h));sk=mix(sk,vec3(.42,.52,.66),smoothstep(.35,1.,h));gl_FragColor.rgb=mix(gl_FragColor.rgb,LinearTosRGB(vec4(sk*c*1.35*ao,1.)).rgb,mt_>.5?.80:.45);}`)};return m}
 const FURG=(()=>{const g=HG[0].clone(),i=HG[0].index.array,q=HG[0].attributes.aQ.array,o=[];for(let k=0;k<i.length;k+=3)if(q[i[k]*2+1]<.5)o.push(i[k],i[k+1],i[k+2]);g.setIndex(o);return g})();
 return{FURG,cmat,HG,HB:M.bones,skel,hmat,NT,TT}})();
/* ---------- 跑步：一圈八个关键姿势，照真马的 gallop：后腿先后落地 → 前腿先后落地 → 四蹄腾空 ---------- */
const cyc=(K,p)=>{p=(p%1+1)%1*8;const i=p|0,f=p-i,a=K[(i+7)&7],b=K[i],c=K[(i+1)&7],d=K[(i+2)&7];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))},
 GF={sh:[-.30,-.02,.26,.34,.10,-.22,-.44,-.46],el:[-.34,-.04,.34,.22,-.46,-.95,-.98,-.68],kn:[.02,0,.02,.95,1.75,1.70,.90,.18],ff:[-.10,-.55,.05,.75,1.05,.80,.35,.0]},
 GH={hp:[-.62,-.18,.34,.40,.02,-.50,-.86,-.84],st:[.22,.10,.16,.52,.95,.98,.66,.34],hk:[-.22,-.22,.24,-.45,-1.10,-1.22,-.85,-.38],hf:[-.10,-.50,.08,.80,.95,.55,.20,.0]},
 OF={hpr:0,hpl:.11,shr:.30,shl:.44};
class Horse{constructor(hi){const m=this.m=HM.hmat(),s=HM.skel(HM.HB);this.B=s.m;this.g=new THREE.Group();this.mesh=new THREE.SkinnedMesh(HM.HG[hi?0:1],m);this.mesh.add(s.L[0]);this.mesh.bind(new THREE.Skeleton(s.L));this.mesh.frustumCulled=false;this.g.add(this.mesh);if(hi){this.fur=[];const n=9;for(let i=1;i<=n;i++){const s=new THREE.SkinnedMesh(HM.FURG,HM.hmat(m,i/n));s.bind(this.mesh.skeleton,this.mesh.bindMatrix);s.frustumCulled=false;s.noShadow=1;s.renderOrder=i*.01;this.g.add(s);this.fur.push(s)}}this.rest={};for(const k in s.m)this.rest[k]=s.m[k].position.clone();this.hi=hi;
  const sm=new THREE.MeshStandardMaterial({color:rgb(0x2a140c),roughness:.5}),rt=this.B.root,rp=[0,1.22,-.05];
  /* 骑手：小猫（rcat.js），用到的时候才捏 */this.jk=null;this.seat=new THREE.Group();this.seat.position.set(0,.0,.02-rp[2]);rt.add(this.seat);
  /* 缰绳 */this.rn=[1,-1].map(()=>{const r=new THREE.Mesh(Horse.RG||(Horse.RG=new THREE.CylinderGeometry(.008,.008,1,4)),sm);this.g.add(r);return r});this.ph=Math.random();this.t=Math.random()*9;this.g.traverse(o=>{if(o.isMesh)o.castShadow=!o.noShadow})}
 /* 长相：coat 毛色 seed 花纹种子 sock 白袜 face 脸 silk 骑手服 no 闸号 rider 有没有骑手 */
 look(o){const c=COAT[o.coat]||COAT[0],U=this.m.U,s=SILK[o.silk||0],nb=o.no>=0;U.uA.value.copy(rgb(c[1]));U.uD.value.copy(rgb(c[2]));U.uL.value.copy(rgb(c[3]));U.uH.value.copy(rgb(c[4]));U.uP.value.copy(rgb(c[6]));U.uK.value.set(c[5],(o.seed||0)%1000/1000,o.sock||0,o.face||0);U.uS.value.set(o.rider?1:0,o.rider?1:0,o.coat>=14?.25:0,c[3]===c[1]?0:.92);
  const nc=nb?NUMC[o.no%10]:s[0];U.uC.value.copy(rgb(nc));U.uE.value.copy(rgb(nb?(o.no===0?0x222226:0xffffff):s[1]));U.uN.value.set(nb?o.no:12,[0,4,7].includes(o.no)?.02:1,0,0);this.rn.forEach(r=>r.visible=!!o.rider);this.seat.visible=!!o.rider;
  if(o.rider){const f=o.fit||{t:"t_silk",h:"h_helmet",p:0,c:o.silk||0,hc:o.silk||0};this.dress(f.b==null?{...f,b:(o.seed||0)*7+(o.coat||0)*3}:f)}return this}
/* 穿衣服：fit = {b 哪只猫 t 上衣 h 帽子 p 裤子 c 上衣配色 hc 帽子配色} */
 dress(f){if(!this.jk){this.jk=new JOCK.Jock(this.hi);this.seat.add(this.jk.g)}this.jk.wear(f,TOPS.find(q=>q.k===f.t)||TOPS[0],HATS.find(q=>q.k===f.h)||HATS[0],PANTS[f.p||0],SILK[f.c||0],SILK[f.hc||0]);this.fit=f}
 r(n,x,y=0,z=0){this.B[n].rotation.set(x,y,z)}
 /* a：gallop 跑（v 0–1 冲刺程度）  idle 站着  rear 立起来  walk 走 */
 pose(a,d,v=0,o={}){this.t+=d;const B=this.B,R=this.rest,t=this.t;let y=0,pit=0,rol=o.lean||0;
  if(a==="gallop"){this.ph+=d*(2.15+v*.55)*(o.rate==null?1:o.rate);const p=this.ph,k=.92+.14*v,s=q=>Math.sin((p-q)*TAU);
   for(const c of"lr"){const f=p-OF["sh"+c],h=p-OF["hp"+c];for(const j in GF)this.r(j+c,cyc(GF[j],f)*k);for(const j in GH)this.r(j+c,cyc(GH[j],h)*k)}
   y=.075*s(.62)-.03;pit=.085*s(.02)-.01;const fx=s(.60);this.r("hip",-.14*fx*k-.02);this.r("chest",.06*fx);this.r("nk1",.22+.13*s(.12)+.08*v);this.r("nk2",.06+.10*s(.10));this.r("head",-.26-.09*s(.08));
   this.r("tl1",.74+.12*s(.3)+.14*v,.08*s(.5));this.r("tl2",.22+.20*s(.45),.12*s(.6));this.r("tl3",-.10+.26*s(.62),.12*s(.7))}
  else if(a==="walk"){this.ph+=d*.9;const p=this.ph,s=q=>Math.sin((p-q)*TAU),L={shl:.25,shr:.75,hpl:0,hpr:.5};for(const c of"lr"){const f=p-L["sh"+c],h=p-L["hp"+c],q=x=>Math.sin(x*TAU),u=x=>Math.max(0,Math.sin(x*TAU));this.r("sh"+c,-.20*q(f+.25));this.r("el"+c,-.10*q(f+.25)-.28*u(f+.42));this.r("kn"+c,.75*u(f+.52));this.r("ff"+c,.5*u(f+.55));this.r("hp"+c,-.26*q(h+.25));this.r("st"+c,.05+.38*u(h+.50));this.r("hk"+c,-.05-.45*u(h+.45));this.r("hf"+c,.5*u(h+.55))}y=.012*Math.cos(p*2*TAU);this.r("hip",0,.03*s(0));this.r("chest",0,-.02*s(0));this.r("nk1",.02+.05*Math.sin(p*2*TAU));this.r("nk2",0);this.r("head",.04*Math.sin(p*2*TAU+.6));this.r("tl1",-.05,.16*s(.2));this.r("tl2",0,.1*s(.3));this.r("tl3",0)}
  else if(a==="rear"){const u=o.up==null?1:o.up,s=Math.sin(t*5);pit=-.82*u;y=.26*u;for(const c of"lr"){const q=c==="l"?1:-1;this.r("sh"+c,-.55*u);this.r("el"+c,(-.75+.30*Math.sin(t*6+q))*u);this.r("kn"+c,(1.45+.35*Math.sin(t*6+q+.8))*u);this.r("ff"+c,.5*u);this.r("hp"+c,(.52)*u-.06);this.r("st"+c,.40*u);this.r("hk"+c,-.16*u);this.r("hf"+c,-.0*u)}this.r("hip",.05*u);this.r("chest",-.06*u);this.r("nk1",-.04+.05*s);this.r("nk2",.14*u);this.r("head",.30*u+.06*s);this.r("tl1",1.0*u,.2*s);this.r("tl2",.15,.2*s);this.r("tl3",.1)}
  else{const s=Math.sin(t*1.3),q=Math.sin(t*.7),bl=Math.max(0,Math.sin(t*.43))**6;for(const c of"lr"){for(const j in GF)this.r(j+c,0);for(const j in GH)this.r(j+c,0)}this.r("hpr",-.16);this.r("str",.26);this.r("hkr",-.24);this.r("hfr",.42);y=.004*s;this.r("hip",.01*s,0,-.02);this.r("chest",0);const lo=o.eat||0;this.r("nk1",.03*q+lo*.95,.10*q);this.r("nk2",.02*s+lo*.45,.10*q);this.r("head",.05*s-bl*.22-lo*.35,.08*Math.sin(t*.9));this.r("tl1",0,.28*Math.sin(t*1.1));this.r("tl2",0,.24*Math.sin(t*1.1-.7));this.r("tl3",0,.2*Math.sin(t*1.1-1.3))}
  B.root.position.copy(R.root);B.root.position.y+=y;B.root.rotation.set(pit,0,rol);if(this.seat.visible&&this.jk){const q=this.ph;this.seat.position.y=a==="gallop"?-.10+.035*Math.sin((q-.12)*TAU):-.19;this.jk.pose(a,v,o,q,t,d)}return this}
 /* 缰绳跟着手和马嘴 */
 reins(){if(!this.seat.visible||!this.jk||!this.g.visible)return;this.g.updateMatrixWorld(true);const I=Horse.I||(Horse.I=new THREE.Matrix4()),A=Horse.A||(Horse.A=[V3(),V3(),V3(0,1,0)]);I.copy(this.g.matrixWorld).invert();this.rn.forEach((r,i)=>{const q=i?-1:1,a=A[0].set(.072*q,-.245,.30).applyMatrix4(this.B.head.matrixWorld).applyMatrix4(I),b=this.jk.hand(i,A[1]).applyMatrix4(I);r.position.copy(a).add(b).multiplyScalar(.5);const l=a.distanceTo(b);r.scale.set(1,l,1);r.quaternion.setFromUnitVectors(A[2],a.sub(b).normalize())})}}
