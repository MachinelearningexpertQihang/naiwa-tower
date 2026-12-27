// 画面：预渲的层 + 提灯实时照上去 + 飘的雾；主角、围巾、触手是实时 3D
const G=(()=>{
const T=THREE,PI=Math.PI,P=8*PI/180,sP=Math.sin(P),cP=Math.cos(P),VH=7.8;
const mx=(a,b,t)=>a+(b-a)*t;let R,S,cam,W=1,H=1,root,noiseT,layers=[],AP='a/';
const U={L0:{value:new T.Vector3(0,1,1)},C0:{value:new T.Color(1,.56,.24)},I0:{value:1},L1:{value:new T.Vector3(0,0,-99)},C1:{value:new T.Color(.8,.85,.55)},I1:{value:0},t:{value:0},N:{value:null},fog:{value:new T.Color(.105,.165,.205)},amb:{value:1},low:{value:-1},sat:{value:1}};
const cs=(x,y,z,o)=>(o||new T.Vector3()).set(x,y*sP+z*cP,-y*cP+z*sP);   // 世界 → 屏幕朝向的坐标
const V=z=>z*cP;
const LIT=`uniform vec3 L0,C0,L1,C1;uniform float I0,I1,sat;
vec3 lamp(vec3 p,vec3 n,vec3 a){vec3 d=L0-p;float r=length(d);float k=max(0.,dot(n,d/r)*.8+.2)*I0/(.32+r*r*.42)*smoothstep(7.5,2.,r);vec3 c=a*C0*k;
 d=L1-p;r=length(d);c+=a*C1*max(0.,dot(n,d/r)*.7+.3)*I1/(1.+r*r*.10)*smoothstep(12.,3.,r);return c;}
vec3 tone(vec3 c){c=mix(vec3(dot(c,vec3(.34,.50,.16))),c,sat);return c/(1.+max(0.,max(c.r,max(c.g,c.b))-.75)*.8);}`;
const VS=`varying vec2 u;varying vec2 w;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xy;gl_Position=projectionMatrix*viewMatrix*q;}`;
function lmat(b,a,n,o){
 return new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:Object.assign({tb:{value:b},ta:{value:a},tn:{value:n},ref:{value:o.ref||0},dk:{value:o.dk==null?1:o.dk},fa:{value:o.fa||0},fb:{value:o.fb||0},off:{value:new T.Vector2()},rot:{value:0},sq:{value:o.sq||1},clip:{value:new T.Vector2(-9,9)},al:{value:1},br:{value:o.br||1},eye:{value:new T.Vector4(0,0,0,0)}},U),
 defines:{ISEYE:o.eye?'true':'false'},vertexShader:VS,fragmentShader:`uniform sampler2D tb,ta,tn,N;uniform float ref,dk,fa,fb,t,amb,low,rot,sq,al,br;uniform vec2 off,clip;uniform vec3 fog;uniform vec4 eye;varying vec2 u,w;${LIT}
 void main(){if(u.y<clip.x||u.y>clip.y)discard;vec4 b=texture2D(tb,u);if(b.a<.004)discard;float lid=1.;if(eye.w>-.5&&ISEYE){vec2 e=(u-.5)*2.2;float k=sqrt(max(0.,1.-e.x*e.x*.86));float up=eye.w*1.12*k-e.y,dn=e.y+eye.w*.98*k;float m=min(up,dn);if(m<0.||eye.w<.03)discard;b.a*=smoothstep(0.,.035,m);lid=smoothstep(.0,.42,up)*.75+.25;vec2 q=(e-eye.xy)*vec2(1.42,1.);float r=length(q);float ir=smoothstep(eye.z*1.9,eye.z*1.25,r);b.rgb=mix(b.rgb,vec3(.33,.27,.13),ir*.55);b.rgb*=mix(1.,.015,smoothstep(eye.z*1.04,eye.z*.94,r));b.rgb+=.75*smoothstep(.10,.05,length(e-eye.xy-vec2(-.13,.17)))+0.;}vec3 a=texture2D(ta,u).rgb,n=texture2D(tn,u).rgb;float y=n.z*12.-3.+ref;vec3 k;k.xy=n.xy*2.-1.;
 float c=cos(rot),s=sin(rot);k.xy=mat2(c,s,-s,c)*k.xy;k.z=sqrt(max(.05,1.-dot(k.xy,k.xy)));
 vec2 q=w;float z=(q.y-y*${sP.toFixed(5)})/${cP.toFixed(5)};vec3 p=vec3(q,(-y*${cP.toFixed(5)}+z*${sP.toFixed(5)})*sq);
 vec3 col=b.rgb*amb*br;col+=lamp(p,k,a*a)*(1.-col*.4)*dk;col*=lid;
 float m=texture2D(N,q*vec2(.021,.034)+vec2(t*.008,-t*.003)).r,m2=texture2D(N,q*vec2(.05,.07)+vec2(-t*.013,t*.004)+.4).r;
 float f=clamp(fa*(.55+.9*m)+fb*smoothstep(1.6,-3.6,q.y-low)*(.45+1.1*m2),0.,1.);
 col=mix(col,fog*(.75+.5*m),f);gl_FragColor=vec4(tone(col),b.a*al);}`});
}
const quad=new T.PlaneGeometry(1,1);
function tex(im,lin){const t=new T.Texture(im);t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
function load(s){return new Promise((k,e)=>{const i=new Image();i.onload=()=>k(i);i.onerror=()=>e(s);i.src=(window.AS&&AS[s])||AP+s+'.webp'})}
async function tri(n){return(await Promise.all([load(n+'_b'),load(n+'_a'),load(n+'_n')])).map(tex)}
const PT={};let PB;
async function props(){PB=await(window.PJ?PJ:fetch(AP+'props.json').then(r=>r.json()));await Promise.all(Object.keys(PB).map(async n=>PT[n]=await tri('p_'+n)))}
// 一个道具：原点在模型原点，pos 用世界坐标 x,z
function sprite(n,ord,o={}){const[x0,v0,w,h]=PB[n],m=new T.Mesh(quad,lmat(...PT[n],o)),g=new T.Group();m.scale.set(w,h,1);m.position.set(x0+w/2,v0+h/2,0);m.renderOrder=ord;g.add(m);S.add(g);g.m=m.material;g.mesh=m;
 g.at=(x,z)=>{g.position.set(x,V(z),0);return g};g.turn=a=>{g.rotation.z=a;g.m.uniforms.rot.value=a;return g};room.push(g);return g}
let room=[];
function clear(){for(const g of room){S.remove(g);g.traverse&&g.traverse(o=>{if(o.material&&o.material.dispose)o.material.dispose()})}room=[];for(const l of layers){S.remove(l.m);l.tx&&l.tx.forEach(t=>t.dispose());l.m.material.dispose()}layers=[]}
async function layer(n,x,v,w,h,f,ord,o){const tx=await tri(n),m=new T.Mesh(quad,lmat(...tx,o));m.scale.set(w,h,1);m.renderOrder=ord;S.add(m);const l={m,tx,x:x+w/2,y:v+h/2,f,ax:o.ax||0,ay:o.ay||0};layers.push(l);return l}
async function flat(n,x,v,w,h,f,ord,o){const t=tex(await load(n)),m=new T.Mesh(quad,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{tb:{value:t},k:{value:o.k||1},al:{value:o.al||1}},vertexShader:VS,fragmentShader:`uniform sampler2D tb;uniform float k,al;varying vec2 u;void main(){vec4 c=texture2D(tb,u);gl_FragColor=vec4(c.rgb*k,c.a*al);}`}));m.scale.set(w,h,1);m.renderOrder=ord;S.add(m);const l={m,tx:[t],x:x+w/2,y:v+h/2,f,ax:o.ax||0,ay:o.ay||0};layers.push(l);return l}
// 满屏的：天、雾、收尾
function full(ord,fs,un={},add){const m=new T.Mesh(quad,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:Object.assign({asp:{value:2},cx:{value:new T.Vector2()}},un,U),vertexShader:VS,fragmentShader:`uniform sampler2D N;uniform float t,asp,low,amb,sat;uniform vec3 fog;uniform vec2 cx;varying vec2 u,w;vec3 sg(vec3 c){return mix(vec3(dot(c,vec3(.34,.50,.16))),c,sat);}`+fs}));m.renderOrder=ord;S.add(m);m.frustumCulled=false;fulls.push(m);return m}
const fulls=[];let sky,fogA,fogB,post,fadeV=1;
// 主角和触手的材质
function skin(c,o={}){return new T.ShaderMaterial({side:o.ds?T.DoubleSide:T.FrontSide,transparent:true,uniforms:Object.assign({c:{value:new T.Color(...c)},sc:{value:o.sc||6},nb:{value:o.nb==null?.5:o.nb},em:{value:o.em||0},sway:o.sway||{value:new T.Vector2()},shade:o.shade||{value:1},fa:{value:o.fa||0}},U),
 vertexShader:`varying vec3 n,p,o;uniform vec2 sway;void main(){o=position;vec3 q=position;n=normalize(mat3(modelMatrix)*normal);vec4 m=modelMatrix*vec4(q,1.);p=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
 fragmentShader:`uniform sampler2D N;uniform vec3 c,fog;uniform float sc,nb,em,amb,shade,fa;varying vec3 n,p,o;${LIT}
 float h(vec3 q){return texture2D(N,q.xy*sc*.11+q.z*.13).r*.6+texture2D(N,q.zx*sc*.17+.3).r*.4;}
 void main(){vec3 k=normalize(n);float a=h(o),b=h(o+vec3(.02,0.,.0)),d=h(o+vec3(0.,.0,.02));k=normalize(k+nb*vec3(a-b,a-d,0.)*1.6);vec3 al=c*(.78+.44*a);
 float up=k.y*.5+.5;vec3 col=al*(vec3(.13,.20,.25)*(.35+1.1*up)+vec3(.20,.31,.37)*pow(up,3.))*1.25*amb;vec3 lm=lamp(p,k,al)*.62;col+=mix(lm,vec3(dot(lm,vec3(.4,.45,.15))),.26);float rim=pow(1.-clamp(k.z,0.,1.),3.);col+=vec3(.16,.25,.30)*rim*up*amb*(.3+al);col+=c*em;gl_FragColor=vec4(tone(mix(col*shade,fog*1.1,fa)),1.);}`})}
function init(cv){
 R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setClearColor(0x05080a);R.sortObjects=true;R.autoClear=true;S=new T.Scene();cam=new T.OrthographicCamera(-1,1,1,-1,-60,60);cam.position.z=0;
 const n=256,d=new Uint8Array(n*n*4),f=new Float32Array(n*n);let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let o=0;o<6;o++){const m=4<<o,g=Array.from({length:m*m},rn);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*m,Y=y/n*m,i=X|0,j=Y|0,u=X-i,v=Y-j,s=u*u*(3-2*u),q=v*v*(3-2*v),a=g[j*m+i],b=g[j*m+(i+1)%m],c=g[((j+1)%m)*m+i],e=g[((j+1)%m)*m+(i+1)%m];f[y*n+x]+=(a+(b-a)*s+(c-a)*q+(a-b-c+e)*s*q)/(2<<o)}}
 let mi=9,ma=0;f.forEach(v=>{mi=Math.min(mi,v);ma=Math.max(ma,v)});f.forEach((v,i)=>{const q=(v-mi)/(ma-mi)*255;d[i*4]=d[i*4+1]=d[i*4+2]=q;d[i*4+3]=255});
 noiseT=new T.DataTexture(d,n,n,T.RGBAFormat);noiseT.wrapS=noiseT.wrapT=T.RepeatWrapping;noiseT.magFilter=T.LinearFilter;noiseT.minFilter=T.LinearFilter;noiseT.needsUpdate=true;U.N.value=noiseT;
 root=new T.Group();root.rotation.x=-(PI/2-P);S.add(root);
 sky=full(0,`void main(){float y=u.y,m=texture2D(N,w*vec2(.012,.02)+cx*.01+t*.003).r;vec3 c=mix(vec3(.045,.075,.10),vec3(.17,.255,.30),smoothstep(-.1,1.05,y+.25*(m-.5)));gl_FragColor=vec4(sg(c*amb),1.);}`);
 // 中间的雾，带斜着下来的光柱
 fogA=full(30,`uniform float k;void main(){float m=texture2D(N,(w+cx*.5)*vec2(.018,.045)+vec2(t*.010,0.)).r,m2=texture2D(N,(w+cx*.5)*vec2(.045,.08)-vec2(t*.016,t*.003)).r;float x=w.x+cx.x*.35+w.y*.32;float s=texture2D(N,vec2(x*.035,.31)).r*.65+texture2D(N,vec2(x*.09+t*.002,.77)).r*.35;s=smoothstep(.50,.80,s)*smoothstep(.0,.75,u.y);float a=(.10+.42*smoothstep(.75,.0,u.y)*m2+.18*m)*k;vec3 c=fog*(1.0+.25*m)*amb;c+=vec3(.36,.50,.55)*s*.55*amb;gl_FragColor=vec4(sg(c),clamp(a+s*.30*k,0.,.92));}`,{k:{value:1}});
 // 脚前贴地的雾
 fogB=full(80,`uniform float k;void main(){float m=texture2D(N,w*vec2(.05,.10)+vec2(t*.018,0.)).r,m2=texture2D(N,w*vec2(.021,.05)-vec2(t*.011,0.)).r;float a=smoothstep(.55,-.05,u.y)*(.15+.75*m*m2*1.7)*k;gl_FragColor=vec4(sg(fog*(.62+.4*m)*amb),a);}`,{k:{value:.8}});
 post=full(100,`uniform float fade,dan;float r(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){vec2 q=u-.5;float v=dot(q*vec2(1.0,1.12),q*vec2(1.,1.12));float g=r(floor(gl_FragCoord.xy*.7)+floor(t*14.))-.5;float a=smoothstep(.09,.52,v)*.82;a=max(a,dan*smoothstep(.02,.26,v));vec3 c=vec3(.008,.014,.018)+g*.05;a=clamp(a+abs(g)*.055,0.,1.);gl_FragColor=vec4(c*(1.-fade),mix(a,1.,fade));}`,{fade:{value:1},dan:{value:0}});
}
// 柔光点（灯晕、浮尘、水母的光）
let glowT;function glow(r,c,al,ord=60){if(!glowT){const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.42)');q.addColorStop(.6,'rgba(255,255,255,.09)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);glowT=new T.CanvasTexture(k)}
 const m=new T.Mesh(quad,new T.MeshBasicMaterial({map:glowT,color:new T.Color(...c),transparent:true,opacity:al,blending:T.AdditiveBlending,depthTest:false,depthWrite:false}));m.scale.set(r*2,r*2,1);m.renderOrder=ord;S.add(m);return m}
// 每条触手、主角各清一次深度，免得互相啃出破口
const clr=r=>{r.state.buffers.depth.setMask(true);r.clearDepth()},o_clr=o=>o!==50;
// 弯管子：触手、围巾
function tube(n,seg,mat,ord){const g=new T.BufferGeometry(),pos=new Float32Array(n*seg*3),nor=new Float32Array(n*seg*3),ix=[];for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg;ix.push(a,b,a+seg,b,b+seg,a+seg)}
 g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,3));const m=new T.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=ord;if(o_clr(ord))m.onBeforeRender=clr;m.pts=Array.from({length:n},()=>new T.Vector3());
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),q=new T.Vector3();
 m.upd=rad=>{for(let i=0;i<n;i++){const p=m.pts[i];a.subVectors(m.pts[Math.min(n-1,i+1)],m.pts[Math.max(0,i-1)]).normalize();b.set(0,1,.001);if(Math.abs(a.y)>.95)b.set(1,0,0);b.cross(a).normalize();c.crossVectors(a,b);const r=rad(i/(n-1));for(let j=0;j<seg;j++){const t=j/seg*PI*2;q.copy(b).multiplyScalar(Math.cos(t)).addScaledVector(c,Math.sin(t));const k=(i*seg+j)*3;nor[k]=q.x;nor[k+1]=q.y;nor[k+2]=q.z;pos[k]=p.x+q.x*r;pos[k+1]=p.y+q.y*r;pos[k+2]=p.z+q.z*r}}g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true};return m}
// 小奶蛙：跟概念图同一套尺寸
function frog(){
 const g=new T.Group(),bd=new T.Group(),hd=new T.Group(),sh={value:1},ord=50;root.add(g);{const z=new T.Mesh(quad,new T.MeshBasicMaterial({transparent:true,opacity:0,depthTest:false,depthWrite:false}));z.scale.setScalar(.001);z.renderOrder=49.9;z.frustumCulled=false;z.onBeforeRender=clr;g.add(z)}g.add(bd);bd.add(hd);const k=(c,o)=>skin(c,Object.assign({shade:sh},o)),CL=k([.50,.485,.44],{sc:30,nb:.9,ds:1}),SK=k([.92,.66,.17],{nb:.12}),SC=k([.62,.12,.085],{sc:24,nb:.6}),BK=k([.012,.012,.012],{nb:0}),IR=k([.13,.11,.10],{nb:.2}),GL=k([1,.74,.36],{em:1.5,nb:0});
 const ball=(par,m,r,p,s=[1,1,1])=>{const o=new T.Mesh(new T.SphereGeometry(r,28,20),m);o.position.set(...p);o.scale.set(...s);o.renderOrder=ord;par.add(o);return o};
 const cloak=new T.Mesh(new T.LatheGeometry([[.36,.10],[.41,.11],[.42,.15],[.395,.30],[.36,.45],[.315,.60],[.28,.72],[.24,.84],[.18,.90]].map(a=>new T.Vector2(...a)),36),CL);cloak.rotation.x=PI/2;cloak.renderOrder=ord;{const a=cloak.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),y=a.getY(i),t=Math.atan2(z,x),q=1+.05*Math.sin(t*7)*(1-y);a.setX(i,x*q);a.setZ(i,z*q*.92)}cloak.geometry.computeVertexNormals()}bd.add(cloak);
 ball(hd,CL,.335,[0,.03,1.08],[1.02,1,1.02]);ball(hd,SK,.285,[0,-.141,1.06],[1,1,.98]);const ey=[-1,1].map(s=>ball(hd,BK,.048,[.399*Math.sin(s*.262),-.399*Math.cos(.262),1.12],[.85,.8,1.1]));const mouth=ball(hd,BK,.05,[0,-.418,.985],[1,.35,.01]);
 ball(bd,SC,.27,[0,0,.85],[1.02,1,.30]);const ft=[-1,1].map(s=>ball(g,SK,.11,[.15*s,-.06,.08],[1.05,1.4,.8]));
 const arm=new T.Group();bd.add(arm);arm.position.set(-.12,-.22,.62);const a1=new T.Mesh(new T.CylinderGeometry(.052,.058,.34,12),SK);a1.position.set(0,-.13,.04);a1.rotation.x=.35;a1.renderOrder=ord;arm.add(a1);
 const lan=new T.Group();lan.position.set(0,-.31,.09);arm.add(lan);const cyl=(r1,r2,h,z,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,16),m);o.rotation.x=PI/2;o.position.z=z;o.renderOrder=ord;lan.add(o)};cyl(.012,.012,.10,-.05,IR);cyl(.03,.09,.05,-.12,IR);ball(lan,GL,.066,[0,0,-.23],[1,1,1.3]);cyl(.09,.09,.03,-.34,IR);for(let i=0;i<4;i++){const o=new T.Mesh(new T.CylinderGeometry(.008,.008,.21,6),IR);o.rotation.x=PI/2;o.position.set(.08*Math.cos(i*1.57+.78),.08*Math.sin(i*1.57+.78),-.235);o.renderOrder=ord;lan.add(o)}
 const sc=tube(10,8,SC,ord);root.add(sc);const old=sc.pts.map(p=>p.clone());let first=1,yaw=.9;const LW=new T.Vector3();
 const gl=glow(1.5,[1,.55,.2],.42,62),gs=glow(.34,[1,.8,.5],.8,63);
 return{g,sh,LW,mouth,gl,gs,set vis(v){g.visible=sc.visible=v;gl.visible=gs.visible=v},snap(){first=1},
 // s: x z 朝向 速度 步相 是否在空中 蹑脚 抱东西
 upd(s,dt){g.position.set(s.x,0,s.z);const ty=s.look!=null?s.look:s.dir*(s.quiet?.75:1.05);yaw+=(ty-yaw)*Math.min(1,dt*11);g.rotation.z=yaw;const v=Math.min(1,Math.abs(s.vx)/3.6),ph=s.ph;
  ft.forEach((f,i)=>{const q=ph+i*PI;f.position.y=-.06-(s.air?(i?.10:-.12):Math.cos(q)*.17*Math.min(1,v*2));f.position.z=.08+(s.air?.05:Math.max(0,Math.sin(q))*.15*Math.min(1,v*2))});
  bd.position.z=(s.air?.03:Math.abs(Math.sin(ph))*.055*v)-(s.quiet?.07:0)-(s.sq||0)*.16+Math.sin(U.t.value*1.7)*.006;bd.scale.set(1+(s.sq||0)*.14,1+(s.sq||0)*.14,1-(s.sq||0)*.16+(s.air?.03:0));bd.rotation.x=(s.air?-.05:.13*v)+(s.quiet?.10:0)+(s.push?.20:0);bd.rotation.y=Math.sin(ph)*.045*v;hd.rotation.z=s.hz||0;hd.rotation.x=(s.hx||0)-(s.quiet?.08:0);
  const bl=(U.t.value%3.7)<.11?.12:1;ey.forEach(e=>e.scale.z=1.1*bl*(s.fear?1.35:1));mouth.scale.set(1,.35,s.mouth||.01);
  arm.rotation.x=(s.carry?-.1:-.05)-v*.12*Math.sin(ph)+(s.lift||0)*-1.1+(1-(s.lamp==null?1:s.lamp))*.35;lan.rotation.x=-bd.rotation.x-arm.rotation.x+Math.sin(ph*1)*.16*v;lan.rotation.y=Math.sin(U.t.value*1.3)*.05;
  g.updateMatrixWorld(true);lan.localToWorld(LW.set(0,-.0,-.23));gl.position.set(LW.x,LW.y,0);gs.position.set(LW.x,LW.y,0);const fl=1+.05*Math.sin(U.t.value*9)+.04*Math.sin(U.t.value*23.7);U.L0.value.set(LW.x,LW.y,LW.z+.22);U.I0.value=(s.lamp==null?1:s.lamp)*fl*2.1;{const L=s.lamp==null?1:s.lamp,q=U.sat.value;gl.material.opacity=.40*fl*L;gs.material.opacity=.8*L;GL.uniforms.em.value=1.5*L;GL.uniforms.c.value.setRGB(.12+.88*L,.12+.62*L,.12+.24*L);gl.material.color.setRGB(mx(.62,1,q),mx(.62,.55,q),mx(.62,.2,q));gs.material.color.setRGB(mx(.85,1,q),mx(.85,.8,q),mx(.85,.5,q))}
  // 围巾
  const bx=s.x-Math.sin(yaw)*.24,by=.20*Math.cos(yaw),bz=s.z+bd.position.z+.86,p=sc.pts,L=.135;if(first){p.forEach((q,i)=>{q.set(bx-s.dir*i*L*.6,by,bz-i*L*.7);old[i].copy(q)});first=0}
  p[0].set(bx,by,bz);const wd=Math.sin(U.t.value*2.1)*.6+Math.sin(U.t.value*.7)*.5;for(let i=1;i<p.length;i++){const q=p[i],o=old[i],vx=(q.x-o.x)*.93,vy=(q.y-o.y)*.9,vz=(q.z-o.z)*.93;o.copy(q);q.x+=vx+(-s.dir*1.5+wd)*dt*dt*2.2;q.y+=vy+(.25-q.y)*.05;q.z+=vz+(-5.2+Math.sin(U.t.value*5+i*.9)*2.4*(.4+v))*dt*dt}
  for(let k=0;k<3;k++)for(let i=1;i<p.length;i++){const q=p[i],o=p[i-1],dx=q.x-o.x,dy=q.y-o.y,dz=q.z-o.z,l=Math.hypot(dx,dy,dz)||1;q.set(o.x+dx/l*L,o.y+dy/l*L,Math.max(s.z+.05,o.z+dz/l*L))}
  sc.upd(t=>.075*(1-.45*t)*(t>.98?.3:1))}}
}
function size(w,h,dpr){W=w;H=h;R.setPixelRatio(dpr);R.setSize(w,h,false);const a=w/h;G.hw=VH/2*a;cam.left=-G.hw;cam.right=G.hw;cam.top=VH/2;cam.bottom=-VH/2;cam.updateProjectionMatrix()}
function draw(cx,cy,shx=0,shy=0){cam.position.set(cx+shx,cy+shy,0);for(const l of layers)l.m.position.set(l.x+(cx-l.ax)*(1-l.f),l.y+(cy-l.ay)*(1-l.f),0);for(const m of fulls){m.position.set(cx+shx,cy+shy,0);m.scale.set(G.hw*2.06,VH*1.06,1);m.material.uniforms.cx.value.set(0,0)}R.render(S,cam)}
return{init,size,draw,U,V,VH,cs,sP,cP,props,sprite,layer,flat,clear,tube,skin,frog,glow,add:(o)=>{S.add(o);room.push(o);return o},addW:o=>{root.add(o);return o},rem:o=>{S.remove(o);root.remove(o)},shift:(l,c)=>[(c.x-l.ax)*(1-l.f),(c.y-l.ay)*(1-l.f)],get post(){return post.material.uniforms},get fogA(){return fogA.material.uniforms},get fogB(){return fogB.material.uniforms},get gl(){return R},hw:1}
})();
