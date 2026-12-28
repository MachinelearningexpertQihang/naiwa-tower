// 画面：预渲的层 + 提灯实时照上去 + 飘的雾；主角、围巾、触手是实时 3D
const G=(()=>{
const T=THREE,PI=Math.PI,P=8*PI/180,sP=Math.sin(P),cP=Math.cos(P),VH=7.8;
const mx=(a,b,t)=>a+(b-a)*t;let R,S,cam,W=1,H=1,root,noiseT,layers=[],AP='a/';
const U={L0:{value:new T.Vector3(0,1,1)},C0:{value:new T.Color(1,.56,.24)},I0:{value:1},L1:{value:new T.Vector3(0,0,-99)},C1:{value:new T.Color(.8,.85,.55)},I1:{value:0},t:{value:0},N:{value:null},fog:{value:new T.Color(.105,.165,.205)},amb:{value:1},low:{value:-1},sat:{value:1},sun:{value:new T.Vector3(.18,.62,1)},sunc:{value:new T.Color(.42,.52,.56)}};
const cs=(x,y,z,o)=>(o||new T.Vector3()).set(x,y*sP+z*cP,-y*cP+z*sP);   // 世界 → 屏幕朝向的坐标
const V=z=>z*cP;
const LIT=`uniform vec3 L0,C0,L1,C1;uniform float I0,I1,sat;
vec3 lamp(vec3 p,vec3 n,vec3 a){vec3 d=L0-p;float r=length(d);float k=max(0.,dot(n,d/r)*.8+.2)*I0/(.32+r*r*.42)*smoothstep(7.5,2.,r);vec3 c=a*C0*k;
 d=L1-p;r=length(d);c+=a*C1*max(0.,dot(n,d/r)*.7+.3)*I1/(1.+r*r*.10)*smoothstep(12.,3.,r);return c;}
vec3 tone(vec3 c){c=mix(vec3(dot(c,vec3(.34,.50,.16))),c,sat);return c/(1.+max(0.,max(c.r,max(c.g,c.b))-.75)*.8);}`;
const VS=`varying vec2 u;varying vec2 w;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xy;gl_Position=projectionMatrix*viewMatrix*q;}`;
function lmat(b,a,n,o){
 return new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:Object.assign({tb:{value:b},ta:{value:a},tn:{value:n},ref:{value:o.ref||0},dk:{value:o.dk==null?1:o.dk},fa:{value:o.fa||0},fb:{value:o.fb||0},off:{value:new T.Vector2()},rot:{value:0},sq:{value:o.sq||1},clip:{value:new T.Vector2(-9,9)},al:{value:1},tint:{value:new T.Vector3(...(o.tint||[1,1,1]))},br:{value:o.br||1},eye:{value:new T.Vector4(0,0,0,0)}},U),
 defines:{ISEYE:o.eye?'true':'false'},vertexShader:VS,fragmentShader:`uniform sampler2D tb,ta,tn,N;uniform float ref,dk,fa,fb,t,amb,low,rot,sq,al,br;uniform vec2 off,clip;uniform vec3 fog,tint,sun,sunc;uniform vec4 eye;varying vec2 u,w;${LIT}
 void main(){if(u.y<clip.x||u.y>clip.y)discard;vec4 b=texture2D(tb,u);if(b.a<.004)discard;float lid=1.;if(eye.w>-.5&&ISEYE){vec2 e=(u-.5)*2.2;float k=sqrt(max(0.,1.-e.x*e.x*.86));float up=eye.w*1.12*k-e.y,dn=e.y+eye.w*.98*k;float m=min(up,dn);if(m<0.||eye.w<.03)discard;b.a*=smoothstep(0.,.035,m);lid=smoothstep(.0,.42,up)*.75+.25;vec2 q=(e-eye.xy)*vec2(1.42,1.);float r=length(q);float ir=smoothstep(eye.z*1.9,eye.z*1.25,r);b.rgb=mix(b.rgb,vec3(.33,.27,.13),ir*.55);b.rgb*=mix(1.,.015,smoothstep(eye.z*1.04,eye.z*.94,r));b.rgb+=.75*smoothstep(.10,.05,length(e-eye.xy-vec2(-.13,.17)))+0.;}b.rgb*=tint;vec3 a=texture2D(ta,u).rgb*min(tint,1.2),n=texture2D(tn,u).rgb;float y=n.z*12.-3.+ref;vec3 k;k.xy=n.xy*2.-1.;
 float c=cos(rot),s=sin(rot);k.xy=mat2(c,s,-s,c)*k.xy;k.z=sqrt(max(.05,1.-dot(k.xy,k.xy)));
 vec2 q=w;float z=(q.y-y*${sP.toFixed(5)})/${cP.toFixed(5)};vec3 p=vec3(q,(-y*${cP.toFixed(5)}+z*${sP.toFixed(5)})*sq);
 vec3 col=b.rgb*amb*br;{float cl=texture2D(N,vec2(q.x*.017-t*.011,q.y*.009+.3)).r;float sh=mix(1.,.60+.80*smoothstep(.34,.66,cl),dk*.8);col*=sh;vec2 sd=normalize(sun.xy*vec2(9.,5.)+vec2(.001,2.4));float rim=pow(max(0.,dot(k.xy,sd)),1.6)*(1.-k.z*.55);col+=a*sunc*rim*sun.z*.55*sh*amb*dk;}col+=lamp(p,k,a*a)*(1.-col*.4)*dk;col*=lid;
 float m=texture2D(N,q*vec2(.021,.034)+vec2(t*.008,-t*.003)).r,m2=texture2D(N,q*vec2(.05,.07)+vec2(-t*.013,t*.004)+.4).r;
 float f=clamp(fa*(.55+.9*m)+fb*smoothstep(1.6,-3.6,q.y-low)*(.45+1.1*m2),0.,1.);
 col=mix(col,fog*(.75+.5*m),f);gl_FragColor=vec4(tone(col),b.a*al);}`});
}
const quad=new T.PlaneGeometry(1,1);
function tex(im,lin){const t=new T.Texture(im);t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
const IM={};function pre(l){for(const s of l)if(!IM[s]){IM[s]=load0(s);IM[s].catch(()=>delete IM[s])}}
function load(s){const p=IM[s];if(p){delete IM[s];return p.catch(()=>load0(s))}return load0(s)}
const PC={};async function bag(s){const k=PK[s];if(!k)return null;const P=PC[k]||(PC[k]=fetch('pk/'+k+'.json').then(r=>{if(!r.ok)throw s;return r.json()}));let j;try{j=await P}catch(e){delete PC[k];throw e}clearTimeout(PC['t'+k]);PC['t'+k]=setTimeout(()=>delete PC[k],4000);return j[s]}// 试玩网页把一间房的图装成一包
async function load0(s){const u=window.PK?await bag(s):null;return new Promise((k,e)=>{const i=new Image();i.onload=()=>k(i);i.onerror=()=>e(s);i.src=u||(window.AS&&AS[s])||AP+s+'.webp'})}
async function tri(n){return(await Promise.all([load(n+'_b'),load(n+'_a'),load(n+'_n')])).map(tex)}
const PT={};let PB;
async function props(){PB=await(window.PJ?PJ:fetch(AP+'props.json').then(r=>r.json()))}
// 每层只装自己要用的道具，换层时把上一层的放掉（手机内存）
const NEED={1:'lisb lise liss garm esock chime lever arm crate bucketb bucketf wheel gate orb bigbell eye lid door hammer hframe scarf bel drape jar sign glid glip ape apeh',2:'cap frond jar moth mothw oldlamp orb budc budo bucketb bucketf cam_body cam_head cam_tail cam_up cam_lo camt0 camt1 camt2 camt3 camt4 camt5 camt6 camt7 camt8 mimt mimb para bhead stem1',3:'rbell slab ray fdoor kite whale coatl coatb lever arm cbu cbd cbp spool dcloth crate',4:'rweight plate lure mawb mawf koi strid otter leafp tfrog plug',5:'bskull rlens pbridge skull diary plate door stoad bel drape jar crab heron hhead hfoot ribw bpil gbone',6:'rtag stoad wtoad wheel gate paper lmb lmw post slat eye lid blok titan',7:'zdoor fdoor plate stoad wtoad palm eye lid altr',8:'levi conch sfish clam angu angd lpost urch altr'};
const names=l=>(NEED[l]||'').split(' ').filter(n=>!PT[n]).flatMap(n=>['_b','_a','_n'].map(e=>'p_'+n+e));
async function need(l){const w=NEED[l].split(' ');for(const n in PT)if(!w.includes(n)){PT[n].forEach(t=>t.dispose());delete PT[n]}await Promise.all(w.map(async n=>{if(!PT[n])PT[n]=await tri('p_'+n)}))}
// 一个道具：原点在模型原点，pos 用世界坐标 x,z
function sprite(n,ord,o={}){const[x0,v0,w,h]=PB[n],m=new T.Mesh(quad,lmat(...PT[n],o)),g=new T.Group();m.scale.set(w,h,1);m.position.set(x0+w/2,v0+h/2,0);m.renderOrder=ord;g.add(m);S.add(g);g.m=m.material;g.mesh=m;
 g.at=(x,z)=>{g.position.set(x,V(z),0);return g};g.turn=a=>{g.rotation.z=a;g.m.uniforms.rot.value=a;return g};room.push(g);return g}
let room=[];
function clear(){water(null);for(const g of room){S.remove(g);g.traverse&&g.traverse(o=>{if(o.material&&o.material.dispose)o.material.dispose()})}room=[];for(const l of layers){S.remove(l.m);l.tx&&l.tx.forEach(t=>t.dispose());l.m.material.dispose()}layers=[]}
async function layer(n,x,v,w,h,f,ord,o){const tx=await tri(n),m=new T.Mesh(quad,lmat(...tx,o));m.scale.set(w,h,1);m.renderOrder=ord;S.add(m);const l={m,tx,x:x+w/2,y:v+h/2,f,ax:o.ax||0,ay:o.ay||0};layers.push(l);return l}
async function flat(n,x,v,w,h,f,ord,o){const t=tex(await load(n)),m=new T.Mesh(quad,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{tb:{value:t},k:{value:o.k||1},al:{value:o.al||1}},vertexShader:VS,fragmentShader:`uniform sampler2D tb;uniform float k,al;varying vec2 u;void main(){vec4 c=texture2D(tb,u);gl_FragColor=vec4(c.rgb*k,c.a*al);}`}));m.scale.set(w,h,1);m.renderOrder=ord;S.add(m);const l={m,tx:[t],x:x+w/2,y:v+h/2,f,ax:o.ax||0,ay:o.ay||0};layers.push(l);return l}
// 满屏的：天、雾、收尾
function full(ord,fs,un={},add){const m=new T.Mesh(quad,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:Object.assign({asp:{value:2},cx:{value:new T.Vector2()}},un,U),vertexShader:VS,fragmentShader:`uniform sampler2D N;uniform float t,asp,low,amb,sat;uniform vec3 fog,sun,sunc;float glw(vec2 q,float r){vec2 d=(q-sun.xy)*vec2(asp,1.);return exp(-dot(d,d)/(r*r))*sun.z;}float ray(vec2 q){vec2 d=(q-sun.xy-vec2(.10,.42))*vec2(asp,1.);float a=atan(d.x,-d.y);float s=texture2D(N,vec2(a*.62+.13+t*.0016,.37)).r*.62+texture2D(N,vec2(a*1.9-t*.003,.81)).r*.38;s=smoothstep(.47,.72,s);return s*smoothstep(1.9,.15,length(d))*smoothstep(1.25,.2,abs(a))*sun.z;}uniform vec2 cx;varying vec2 u,w;vec3 sg(vec3 c){return mix(vec3(dot(c,vec3(.34,.50,.16))),c,sat);}`+fs}));m.renderOrder=ord;S.add(m);m.frustumCulled=false;fulls.push(m);return m}
const fulls=[];let sky,fogA,fogB,post,fadeV=1;
// 主角和触手的材质
function skin(c,o={}){return new T.ShaderMaterial({side:o.ds?T.DoubleSide:T.FrontSide,transparent:true,uniforms:Object.assign({stn:{value:o.stn||0},c:{value:new T.Color(...c)},sc:{value:o.sc||6},nb:{value:o.nb==null?.5:o.nb},em:{value:o.em||0},sway:o.sway||{value:new T.Vector2()},shade:o.shade||{value:1},face:o.face||{value:new T.Vector4(1,0,0,0)},op:o.op||{value:1},fa:{value:o.fa||0}},U),
 extensions:{derivatives:true},defines:{KIND:o.kind||0},vertexShader:`attribute float occ;varying float oc;varying vec3 n,p,o;uniform vec2 sway;void main(){oc=occ;o=position;vec3 q=position;n=normalize(mat3(modelMatrix)*normal);vec4 m=modelMatrix*vec4(q,1.);p=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
 fragmentShader:`uniform sampler2D N;uniform vec3 c,fog;uniform float sc,nb,em,amb,shade,fa,op,stn;uniform vec4 face;varying vec3 n,p,o;varying float oc;${LIT}
 float h(vec3 q){return texture2D(N,q.xy*sc*.11+q.z*.13).r*.6+texture2D(N,q.zx*sc*.17+.3).r*.4;}
 void main(){vec3 k=normalize(n);float a=h(o),b=h(o+vec3(.02,0.,.0)),d=h(o+vec3(0.,.0,.02));k=normalize(k+nb*vec3(a-b,a-d,0.)*1.6);vec3 al=c*(.78+.44*a)*(1.-.62*oc);
 #if KIND==1
 float an=atan(o.z,o.x);float wv=sin(an*150.)*sin(o.y*420.);al*=1.+.07*wv;al*=1.-.30*smoothstep(.26,.10,o.y)*(.4+.9*a);
 float st=step(fract(an*7.5),.58)*smoothstep(.0055,.0025,abs(o.y-.175));al=mix(al,vec3(.66,.60,.48),st*.75);
 vec2 pq=vec2((an-.35)/.30,(o.y-.34)/.085);float bx=max(abs(pq.x),abs(pq.y)+.06*sin(pq.x*5.));al=mix(al,vec3(.36,.30,.23)*(.75+.5*a),smoothstep(1.02,.97,bx));al*=1.-.55*smoothstep(.10,.0,abs(bx-1.02));float ps=smoothstep(.10,.05,abs(bx-.80))*step(fract((abs(pq.x)>abs(pq.y)?pq.y:pq.x*1.6)*3.2),.5);al=mix(al,vec3(.70,.62,.47),ps*.7);
 #endif
 #if KIND==2
 al*=1.+.045*sin((o.x+o.y)*190.)*sin(o.z*210.);
 #endif
 #if KIND==4
 vec3 fd=normalize(o);float fx=atan(fd.x,-fd.y),fz=asin(clamp(fd.z,-1.,1.));float ax=abs(fx);
 al=mix(al,vec3(1.,.80,.42),.55*smoothstep(.75,.0,length(vec2(fx*.8,fz+.42))));
 al=mix(al,vec3(1.,.40,.26),.50*smoothstep(.27,.05,length(vec2((ax-.70)*.85,(fz+.27)*1.25))));
 #endif
 float up=k.y*.5+.5;vec3 col=al*(vec3(.13,.20,.25)*(.35+1.1*up)+vec3(.20,.31,.37)*pow(up,3.))*1.25*amb;vec3 lm=lamp(p,k,al)*.62;col+=mix(lm,vec3(dot(lm,vec3(.4,.45,.15))),.26);
 #if KIND>=3
 {/* 皮肤：按亮度走一条暖黄的坡，暗处是蜜色，不发绿也不发灰；明暗交界放软 */
 float L=dot(lm,vec3(.45,.45,.10))/max(.05,dot(al,vec3(.45,.45,.10)));L=L/(1.+L*.55);float A=(.40+.34*up)*amb;float v=A+L*1.05;vec3 hue=mix(vec3(.80,.56,.27),vec3(1.,.90,.64),smoothstep(.25,1.15,v));vec3 b0=al/max(al.r,.05);col=al*mix(vec3(1.),hue*1.12,.8)*v*1.02;col=mix(col,vec3(dot(col,vec3(.4,.45,.15)))*vec3(1.05,1.,.92),.10);}
 #endif
 #if KIND==4
 {float bl=face.x,fe=face.y;vec2 e=vec2((ax-.40)/(.148+.02*fe),(fz-.01)/((.196+.035*fe)*max(bl,.09)));float r=length(e),w=fwidth(r)+.02;float ink=smoothstep(1.+w,1.-w,r);col=mix(col,vec3(.030,.020,.018)*(1.+1.6*L0.z*0.),ink);
 if(bl>.5){vec2 h=vec2((fx-sign(fx)*.40)+.045,fz-.085);col+=vec3(.95,.92,.85)*smoothstep(.052,.030,length(h*vec2(1.,.9)))*ink;vec2 h2=vec2((fx-sign(fx)*.40)-.055,fz+.085);col+=vec3(.45,.36,.26)*smoothstep(.034,.014,length(h2))*ink;}
 /* 嘴：平时一道小小的笑，喊的时候张圆 */float mo=face.z;float mx_=fx/.115;float my=fz+.235-.030*mx_*mx_;float ln=smoothstep(.017,.008,abs(my))*smoothstep(1.06,.92,abs(mx_));col=mix(col,vec3(.16,.055,.03),ln*(1.-mo)*.95);if(mo>.02){float q=length(vec2(fx/.105,(fz+.255)/(.13*mo)));col=mix(col,mix(vec3(.10,.02,.02),vec3(.55,.16,.12),smoothstep(-.29,-.36,fz)),smoothstep(1.06,.94,q));}}
 #endif
 if(stn>.5){/* 一半成了石头：边上不齐，带苔 */float q=stn>1.5?1.:smoothstep(-.012,.012,o.x+.05*(a-.5)+.03*sin(o.z*19.+o.y*7.));float l=dot(col,vec3(.34,.5,.16));l=l/(1.+l*1.5);vec3 s=vec3(.86,.93,.96)*(l*.9+.035*amb)*(.55+.95*a);s=mix(s,s*vec3(.62,.86,.50),smoothstep(.55,.72,b)*step(.1,k.y));s*=1.-.6*smoothstep(.035,.0,abs(fract(a*3.1)-.5)*.4);col=mix(col,s,q);if(stn<1.5)col*=1.-.75*(1.-smoothstep(.0,.35,abs(q-.5)));}
 float rim=pow(1.-clamp(k.z,0.,1.),3.);col+=vec3(.16,.25,.30)*rim*up*amb*(.3+al);col+=c*em;gl_FragColor=vec4(tone(mix(col*shade,fog*1.1,fa)),op);}`})}
function init(cv){
 R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setClearColor(0x05080a);R.sortObjects=true;R.autoClear=true;S=new T.Scene();cam=new T.OrthographicCamera(-1,1,1,-1,-60,60);cam.position.z=0;
 const n=256,d=new Uint8Array(n*n*4),f=new Float32Array(n*n);let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let o=0;o<6;o++){const m=4<<o,g=Array.from({length:m*m},rn);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const X=x/n*m,Y=y/n*m,i=X|0,j=Y|0,u=X-i,v=Y-j,s=u*u*(3-2*u),q=v*v*(3-2*v),a=g[j*m+i],b=g[j*m+(i+1)%m],c=g[((j+1)%m)*m+i],e=g[((j+1)%m)*m+(i+1)%m];f[y*n+x]+=(a+(b-a)*s+(c-a)*q+(a-b-c+e)*s*q)/(2<<o)}}
 let mi=9,ma=0;f.forEach(v=>{mi=Math.min(mi,v);ma=Math.max(ma,v)});f.forEach((v,i)=>{const q=(v-mi)/(ma-mi)*255;d[i*4]=d[i*4+1]=d[i*4+2]=q;d[i*4+3]=255});
 noiseT=new T.DataTexture(d,n,n,T.RGBAFormat);noiseT.wrapS=noiseT.wrapT=T.RepeatWrapping;noiseT.magFilter=T.LinearFilter;noiseT.minFilter=T.LinearFilter;noiseT.needsUpdate=true;U.N.value=noiseT;
 root=new T.Group();root.rotation.x=-(PI/2-P);S.add(root);
 sky=full(0,`void main(){vec2 q=u-.5;float m=texture2D(N,w*vec2(.012,.02)+cx*.01+t*.003).r;vec3 c=mix(fog*.35,fog*1.25,smoothstep(-.1,1.05,u.y+.25*(m-.5)));c+=sunc*glw(q,.55)*.8;gl_FragColor=vec4(sg(c*amb),1.);}`);
 // 中间的雾：光源那一片发亮，前面的东西就成了剪影；光柱从光源散开
 fogA=full(30,`uniform float k;void main(){vec2 q=u-.5;vec2 W=w+cx*.5;float m=texture2D(N,W*vec2(.018,.045)+vec2(t*.010,0.)).r,m2=texture2D(N,W*vec2(.045,.08)-vec2(t*.016,t*.003)).r;float g=glw(q,.62),r=ray(q);float a=(.12+.42*smoothstep(.75,.0,u.y)*m2+.18*m)*k;vec3 c=fog*(.95+.30*m)*amb;c=mix(c,sunc*(.72+.36*m)*amb,clamp(g*.62+r*.42,0.,1.));a=clamp(a+g*.20*k+r*.22*k*(.55+.8*m2),0.,.80);gl_FragColor=vec4(sg(c),a);}`,{k:{value:1}});
 // 前面还有很淡的一层光柱，扫过主角
 full(64,`void main(){vec2 q=u-.5;float r=ray(q*1.02+vec2(.03,0.));float m=texture2D(N,w*vec2(.05,.09)+vec2(t*.014,-t*.006)).r;gl_FragColor=vec4(sg(sunc*r*(.10+.22*m)*amb),1.);}`,{},true);
 // 脚前贴地的雾
 fogB=full(80,`uniform float k;void main(){float m=texture2D(N,w*vec2(.05,.10)+vec2(t*.018,0.)).r,m2=texture2D(N,w*vec2(.021,.05)-vec2(t*.011,0.)).r;float a=smoothstep(.55,-.05,u.y)*(.15+.75*m*m2*1.7)*k;gl_FragColor=vec4(sg(fog*(.62+.4*m)*amb),a);}`,{k:{value:.8}});
 post=full(100,`uniform float fade,dan,red;float r(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}void main(){vec2 q=u-.5;float v=dot(q*vec2(1.0,1.12),q*vec2(1.,1.12));float g=r(floor(gl_FragCoord.xy*.7)+floor(t*14.))-.5;float a=smoothstep(.09,.52,v)*.82;a=max(a,dan*smoothstep(.02,.26,v));vec3 c=mix(vec3(.008,.014,.018),vec3(.46,.030,.024),red*smoothstep(.06,.34,v))+g*.05;a=clamp(max(a,red*.80*smoothstep(.07,.36,v))+abs(g)*.055,0.,1.);gl_FragColor=vec4(c*(1.-fade),mix(a,1.,fade));}`,{fade:{value:1},dan:{value:0},red:{value:0}});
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
 m.upd=(rad,fl=1)=>{for(let i=0;i<n;i++){const p=m.pts[i];a.subVectors(m.pts[Math.min(n-1,i+1)],m.pts[Math.max(0,i-1)]).normalize();b.set(0,1,.001);if(Math.abs(a.y)>.95)b.set(1,0,0);b.cross(a).normalize();c.crossVectors(a,b);const r=rad(i/(n-1));for(let j=0;j<seg;j++){const t=j/seg*PI*2;q.copy(b).multiplyScalar(Math.cos(t)).addScaledVector(c,Math.sin(t)*fl);const k=(i*seg+j)*3;if(fl<1){const X=b.x*Math.cos(t)*fl+c.x*Math.sin(t),Y=b.y*Math.cos(t)*fl+c.y*Math.sin(t),Z=b.z*Math.cos(t)*fl+c.z*Math.sin(t);nor[k]=X;nor[k+1]=Y;nor[k+2]=Z}else{nor[k]=q.x;nor[k+1]=q.y;nor[k+2]=q.z}pos[k]=p.x+q.x*r;pos[k+1]=p.y+q.y*r;pos[k+2]=p.z+q.z*r}}g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true};return m}
// 坑里的人：同一个身子，帽子、头巾、眼镜、风车不一样
function extra(op,q){const{put,ball,k,bend,wob,hd,bd,arm,out}=q,WDN=k([.30,.21,.13],{sc:14,nb:.8,stn:0}),LT=(a,n=48)=>new T.LatheGeometry(a.map(p=>new T.Vector2(...p)),n);
 if(op.hat){const S=k([.74,.47,.20],{sc:40,nb:1.1,ds:1,kind:2});put(hd,bend(LT([[.60,-.03],[.61,0],[.42,.10],[.24,.22],[.10,.33],[.01,.37]],80),(x,y,z)=>{const t=Math.atan2(z,x),w=Math.sin(t*26);return[x*(1+.012*w),y+.012*Math.sin(t*5+1),z*(1+.012*w),Math.max(0,-w)*.35]}),S,[0,.03,1.155],[Math.PI/2-.14,0,.05]);put(hd,new T.TorusGeometry(.245,.018,8,40),k([.30,.10,.07],{sc:20}),[0,.045,1.36],[-.14,0,0]);const B=k([.72,.70,.64],{sc:30,nb:1.2});for(let i=-2;i<3;i++)put(hd,bend(new T.SphereGeometry(.055,14,10),(x,y,z)=>[x*.8,y*.7,z*(1.9-.25*Math.abs(i)),.1]),B,[i*.055,-.385+.012*i*i,.80],[.12,i*.10,0]);put(arm,new T.CylinderGeometry(.018,.024,1.25,8),WDN,[.0,-.32,-.10],[Math.PI/2,0,0])}
 if(op.ker){const S=k([.46,.44,.43],{sc:30,nb:.8,ds:1,kind:2});put(hd,bend(new T.SphereGeometry(.085,20,14),(x,y,z)=>[x*1.3,y*.8,z*.9,.1]),S,[0,-.30,.77]);for(const s of[-1,1])put(hd,bend(new T.ConeGeometry(.07,.20,14),(x,y,z)=>[x,y,z*.45,.1]),S,[.10*s,-.33,.69],[0,.0,-2.6*s]);put(hd,new T.TorusGeometry(.345,.022,8,48),k([.30,.29,.28],{sc:24}),[0,.02,1.10],[.35,0,0]);const AP=k([.62,.61,.60],{sc:26,nb:.7,ds:1,kind:2});put(bd,bend(new T.CylinderGeometry(.30,.415,.52,30,4,true,-.62+Math.PI,1.24),(x,y,z)=>[x*1.02,y,z*1.02,.05]),AP,[0,0,.38],[Math.PI/2,0,0]);for(const[x,z,r,c]of[[-.10,.30,.045,.30],[.09,.42,.035,.22],[.02,.24,.03,.40],[.14,.27,.028,.16]])ball(bd,k([c,c,c],{nb:.2}),r,[x,-.415+.10*(z-.24),z],[1,.25,1],12)}
 if(op.pin){const P=out.pin=new T.Group();put(arm,new T.CylinderGeometry(.013,.016,.86,8),WDN,[.02,-.34,.10],[Math.PI/2,0,0]);P.position.set(.02,-.38,.54);arm.add(P);const cs=[[.78,.25,.16],[.86,.76,.60],[.30,.46,.56],[.86,.62,.24]];for(let i=0;i<4;i++){const a=i*Math.PI/2,s=new T.Shape();s.moveTo(0,0);s.lineTo(.26,.03);s.quadraticCurveTo(.22,.16,.06,.17);s.lineTo(0,0);const ge=new T.ShapeGeometry(s,6);ge.setAttribute('occ',new T.BufferAttribute(new Float32Array(ge.attributes.position.count),1));const m=put(P,ge,k(cs[i],{sc:20,nb:.3,ds:1}),0,[Math.PI/2,0,0]);const w=new T.Group();w.rotation.y=a;P.remove(m);w.add(m);P.add(w)}ball(P,k([.9,.8,.5],{nb:0}),.028,[0,-.01,0])}
 if(op.gla){const G_=k([.42,.32,.14],{nb:.1});for(const s of[-1,1])put(hd,new T.TorusGeometry(.088,.012,8,30),G_,[.118*s,-.405,1.055],[Math.PI/2,.0,.28*s]);put(hd,new T.CylinderGeometry(.009,.009,.06,6),G_,[0,-.425,1.062],[0,0,Math.PI/2])}
 if(op.bk){const L=k([.36,.17,.11],{sc:18,nb:.5}),W=k([.86,.80,.64],{sc:30,nb:.2});for(const s of[-1,1]){put(arm,new T.BoxGeometry(.20,.02,.26),L,[.10+.10*s,-.40,.02],[-.95,0,.22*s]);put(arm,new T.BoxGeometry(.18,.03,.235),W,[.10+.098*s,-.415,.032],[-.95,0,.22*s])}}}
// 小奶蛙：跟概念图同一套尺寸
function frog(ghost,op){op=op||{};const STN=op.st?1:0,NS=op.npc&&!op.sc;
 const out={},g=new T.Group(),bd=new T.Group(),hd=new T.Group(),sh={value:1},OP={value:1},ord=ghost?45.5:50;root.add(g);{const z=new T.Mesh(quad,new T.MeshBasicMaterial({transparent:true,opacity:0,depthTest:false,depthWrite:false}));z.scale.setScalar(.001);z.renderOrder=ord-.1;z.frustumCulled=false;z.onBeforeRender=clr;g.add(z)}g.add(bd);bd.add(hd);hd.scale.setScalar(1.13);hd.position.z=-.115;const cl_=op.cl||[.50,.485,.44],sk_=op.sk||[.92,.66,.17];g.scale.setScalar(op.s||1);const k=(c,o)=>skin(c,Object.assign({shade:sh,op:OP,stn:STN},o)),CL=k(cl_,{sc:30,nb:.9,ds:1}),SK=k(sk_,{nb:.12,kind:3,stn:0}),SC=k([.62,.12,.085],{sc:24,nb:.6}),BK=k([.012,.012,.012],{nb:0}),IR=k([.13,.11,.10],{nb:.2}),GL=k([1,.74,.36],{em:1.5,nb:0});
 const ball=(par,m,r,p,s=[1,1,1],q=28)=>{const o=new T.Mesh(new T.SphereGeometry(r,q,q*.72|0),m);o.position.set(...p);o.scale.set(...s);o.renderOrder=ord;par.add(o);return o};
 const put=(par,geo,m,p,r)=>{const o=new T.Mesh(geo,m);p&&o.position.set(...p);r&&o.rotation.set(...r);o.renderOrder=ord;par.add(o);return o};
 // 改顶点：f(x,y,z) → [x,y,z,凹多深]
 const bend=(geo,f)=>{const a=geo.attributes.position,oc=new Float32Array(a.count);for(let i=0;i<a.count;i++){const q=f(a.getX(i),a.getY(i),a.getZ(i));a.setXYZ(i,q[0],q[1],q[2]);oc[i]=q[3]||0}geo.setAttribute('occ',new T.BufferAttribute(oc,1));geo.computeVertexNormals();return geo};
 const wob=(t,a,b)=>Math.sin(t*a+b)*.6+Math.sin(t*(a+3)+b*2.3)*.4;
 // 斗篷：下摆的褶子越往下越深，正面一道开缝，最底下翻一圈边
 const cg=bend(new T.LatheGeometry([[.33,.115],[.375,.10],[.41,.105],[.425,.13],[.418,.17],[.405,.235],[.392,.30],[.375,.38],[.355,.46],[.333,.54],[.31,.61],[.29,.68],[.268,.75],[.245,.81],[.215,.86],[.175,.90]].map(a=>new T.Vector2(...a)),112),(x,y,z)=>{const t=Math.atan2(z,x),dn=Math.max(0,1-y/.86),w=wob(t,8,1.3),f=w*dn;let r=1+.085*f+.02*Math.sin(t*23+y*9)*dn;const sl=Math.exp(-Math.pow((t-1.72+.10*Math.sin(y*6))/.055,2));r-=.07*sl*Math.min(1,dn*2);return[x*r,y+.022*w*Math.max(0,1-y/.3),z*r*.93,Math.min(1,Math.max(0,-w)*.75*dn+sl*.9+Math.max(0,(y-.74)/.16)*.8)]});
 const CK=k(cl_,{sc:26,nb:.8,ds:1,kind:1});put(bd,cg,CK,0,[PI/2,0,0]);
 // 帽兜：后脑勺有几道褶、一点垂下来的尖，脸边上卷一圈厚边
 const HD=k(op.ker?[.50,.47,.45]:cl_,{sc:26,nb:.8,ds:1,kind:2});
 {const g2=bend(new T.SphereGeometry(.335,56,40),(x,y,z)=>{const b=Math.max(0,y/.335),u=z/.335,t=Math.atan2(x,z),w=wob(t,5,.7)*b*b;const tip=Math.pow(Math.max(0,y*.80+z*.42)/.335,7);return[x*(1.02+.03*w),y*(1+.03*w)+.075*tip,z*(1.02+.02*w)-.03*tip,Math.min(1,Math.max(0,-w)*.9+Math.max(0,-u-.45)*1.3)]});put(hd,g2,HD,[0,.03,1.08])}
 const rim=bend(new T.TorusGeometry(.287,.033,12,72),(x,y,z)=>{const t=Math.atan2(y,x),q=1+.022*Math.sin(t*6+1)+.012*Math.sin(t*13);return[x*q,y*q,z+.008*Math.sin(t*5),.15+.25*Math.max(0,Math.sin(t*9))]});put(hd,rim,HD,[0,-.137,1.063],[PI/2,0,0]);
 // 脸：鼓腮、下巴收圆，嵌进帽兜里
 const FU={value:new T.Vector4(1,0,0,0)},FM=k(op.sk?sk_.map(v=>Math.min(1,v*1.06)):[.98,.75,.28],{nb:.05,kind:4,face:FU});
 put(hd,bend(new T.SphereGeometry(.285,64,48),(x,y,z)=>{const u=z/.285,f=Math.max(0,-y/.285),ck=Math.exp(-Math.pow((u+.38)/.36,2))*Math.min(1,Math.abs(x)/.16)*f;return[x*(1.045+.075*ck),y*(.90+.05*ck),z*(u<0?.90:.96)]}),FM,[0,-.128,1.052]);
 // 围巾：贴着脖子绕两圈，后面打一个结，两条尾巴从结里长出来
 const SW=k([.62,.12,.085],{sc:24,nb:.55,kind:2,ds:1}),wrap=(R0,r,z,tx,ty,ph)=>put(bd,bend(new T.TorusGeometry(R0,r,14,80),(x,y,zz)=>{const t=Math.atan2(y,x),d=Math.hypot(x,y)-R0,w=wob(t,7,ph),c=Math.atan2(zz,d);const fo=Math.sin(c*4+t*2+ph)*.10;const rr=r*(1+.13*w+fo);return[(R0+Math.cos(c)*rr*.92)*Math.cos(t),(R0+Math.cos(c)*rr*.92)*Math.sin(t),Math.sin(c)*rr*1.08,Math.min(1,Math.max(0,-w)*.45+Math.max(0,-fo*7)*.7+Math.max(0,-Math.cos(c))*.6)]}),SW,[0,-.005,z],[tx,ty,0]);
 wrap(.222,.070,.800,.10,.05,.4);wrap(.232,.066,.868,-.10,-.07,2.1);
 const NK=bd.children.slice(-2);
 const knot=new T.Group();knot.position.set(-.075,.275,.832);bd.add(knot);put(knot,bend(new T.SphereGeometry(.082,24,18),(x,y,z)=>{const w=Math.sin(Math.atan2(z,x)*3+y*22);return[x*(1.12+.10*w),y*(.86+.08*w),z*(1.02+.10*w),Math.max(0,-w)*.7]}),SW);
 const ft=[-1,1].map(s=>{const f=new T.Group();f.position.set(.15*s,-.06,.08);g.add(f);ball(f,SK,.11,[0,0,0],[1.05,1.32,.8]);for(let i=-1;i<2;i++)ball(f,SK,.045,[i*.062,-.125-(i?0:.018),-.030],[1,1.25,.85],14);return f});
 const arm=new T.Group();bd.add(arm);arm.position.set(-.12,-.22,.62);const a1=new T.Mesh(new T.CylinderGeometry(.052,.058,.34,12),SK);a1.position.set(0,-.13,.04);a1.rotation.x=.35;a1.renderOrder=ord;arm.add(a1);
 put(arm,bend(new T.CylinderGeometry(.092,.070,.15,30,4,true),(x,y,z)=>{const t=Math.atan2(z,x),w=Math.sin(t*5);return[x*(1+.09*w),y,z*(1+.09*w),Math.max(0,-w)*.5]}),CL,[0,-.055,.07],[.35,0,0]);put(arm,new T.TorusGeometry(.078,.013,8,28),CL,[0,-.122,.045],[1.92,0,0]);ball(arm,SK,.066,[0,-.292,-.005],[1,1,.95],20);for(let i=-1;i<2;i++)ball(arm,SK,.026,[i*.036,-.335,-.018],[1,1.1,1.25],12);
 const lan=new T.Group();lan.position.set(0,-.31,.09);arm.add(lan);const cyl=(r1,r2,h,z,m)=>{const o=new T.Mesh(new T.CylinderGeometry(r1,r2,h,16),m);o.rotation.x=PI/2;o.position.z=z;o.renderOrder=ord;lan.add(o)};cyl(.012,.012,.10,-.05,IR);cyl(.03,.09,.05,-.12,IR);ball(lan,GL,.066,[0,0,-.23],[1,1,1.3]);cyl(.092,.092,.026,-.342,IR);cyl(.078,.078,.02,-.362,IR);cyl(.095,.095,.012,-.146,IR);cyl(.022,.045,.045,-.088,IR);put(lan,new T.TorusGeometry(.034,.0085,8,24),IR,[0,0,-.030],[PI/2,0,0]);for(let i=0;i<4;i++){const o=new T.Mesh(new T.CylinderGeometry(.008,.008,.21,6),IR);o.rotation.x=PI/2;o.position.set(.08*Math.cos(i*1.57+.78),.08*Math.sin(i*1.57+.78),-.235);o.renderOrder=ord;lan.add(o)}
 if(op.npc){lan.visible=false;if(NS){NK.forEach(o=>o.visible=false);knot.visible=false}if(op.st){const Z=k(sk_,{nb:.6,stn:2});ft[1].children.forEach(o=>o.material=Z)}extra(op,{put,ball,k,bend,wob,hd,bd,arm,g,out})}
 const tails=[[11,.128,0],[7,.105,1]].map(([n,L,i])=>{const m=tube((n-1)*4+1,14,k([.62,.12,.085],{sc:24,nb:.45,kind:2,ds:1}),ord);root.add(m);m.onBeforeRender=()=>{};m.L=L;m.i=i;m.sp=Array.from({length:n},()=>new T.Vector3());m.old=m.sp.map(p=>p.clone());return m});let first=1,yaw=.9;const KP=new T.Vector3(),KQ=new T.Vector3(),RI=new T.Matrix4();const LW=new T.Vector3();
 const out_=0;const gl=glow(1.5,[1,.55,.2],.42,62),gs=glow(.34,[1,.8,.5],.8,63);
 if(NS)tails.forEach(m=>m.visible=false);
 return{g,sh,LW,pin:out.pin,ghost(a){OP.value=a},scarf(c){for(const m of[SW,...tails.map(q=>q.material)])m.uniforms.c.value.setRGB(...(c||[.62,.12,.085]))},gl,gs,tails,set vis(v){g.visible=v;tails.forEach(m=>m.visible=v&&!NS);gl.visible=gs.visible=v},snap(){first=1},
 // s: x z 朝向 速度 步相 是否在空中 蹑脚 抱东西
 upd(s,dt){g.position.set(s.x,0,s.z);const ty=s.look!=null?s.look:s.dir*(s.quiet?.62:.80);yaw+=(ty-yaw)*Math.min(1,dt*11);g.rotation.z=yaw;g.rotation.y=-(s.rl||0);const v=Math.min(1,Math.abs(s.vx)/3.6),ph=s.ph;
  ft.forEach((f,i)=>{const q=ph+i*PI;f.position.y=-.06-(s.air?(i?.10:-.12):Math.cos(q)*.17*Math.min(1,v*2));f.position.z=.08+(s.air?.05:Math.max(0,Math.sin(q))*.15*Math.min(1,v*2))});
  bd.position.z=(s.air?.03:Math.abs(Math.sin(ph))*.055*v)-(s.quiet?.07:0)-(s.sq||0)*.16+Math.sin(U.t.value*1.7)*.006;bd.scale.set(1+(s.sq||0)*.14,1+(s.sq||0)*.14,1-(s.sq||0)*.16+(s.air?.03:0));bd.rotation.x=(s.air?-.05:.13*v)+(s.quiet?.10:0)+(s.push?.20:0);bd.rotation.y=Math.sin(ph)*.045*v;hd.rotation.z=s.hz||0;hd.rotation.x=(s.hx||0)-(s.quiet?.08:0);
  {const q=U.t.value%4.1,b=q<.16?Math.abs(q/.08-1):1;FU.value.set(b*(s.lid||1),FU.value.y+((s.fear?1:0)-FU.value.y)*Math.min(1,dt*9),FU.value.z+((s.mouth||0)-FU.value.z)*Math.min(1,dt*14),0)}
  arm.rotation.x=(s.carry?-.1:-.05)-v*.12*Math.sin(ph)+(s.lift||0)*-1.1+(1-(s.lamp==null?1:s.lamp))*.35;lan.rotation.x=-bd.rotation.x-arm.rotation.x+Math.sin(ph*1)*.16*v;lan.rotation.y=Math.sin(U.t.value*1.3)*.05;
  g.updateMatrixWorld(true);lan.localToWorld(LW.set(0,-.0,-.23));gl.position.set(LW.x,LW.y,0);gs.position.set(LW.x,LW.y,0);const fl=1+.05*Math.sin(U.t.value*9)+.04*Math.sin(U.t.value*23.7);if(!ghost){U.L0.value.set(LW.x,LW.y,LW.z+.22);U.C0.value.setRGB(...(this.tint||[1,.56,.24]));U.I0.value=(s.lamp==null?1:s.lamp)*fl*2.1;}{const L=s.lamp==null?1:s.lamp,q=U.sat.value;gl.material.opacity=.40*fl*L;gs.material.opacity=.8*L;GL.uniforms.em.value=1.5*L;const c=this.tint||[1,.56,.24];GL.uniforms.c.value.setRGB(.12+(.35+.65*c[0])*L,.12+(.25+.62*c[1])*L,.12+(.10+.70*c[2])*L);gl.material.color.setRGB(mx(.62,c[0],q),mx(.62,c[1],q),mx(.62,c[2]*.85,q));gs.material.color.setRGB(mx(.85,.45+.55*c[0],q),mx(.85,.40+.6*c[1],q),mx(.85,.30+.7*c[2],q))}
  // 围巾尾巴：从结的世界坐标换回 root 坐标再接上去，身体怎么压怎么歪都不脱开
  RI.copy(root.matrixWorld).invert();knot.localToWorld(KP.set(0,.02,-.02)).applyMatrix4(RI);knot.localToWorld(KQ.set(-.02,.20,-.10)).applyMatrix4(RI);KQ.sub(KP).normalize();
  const tt=U.t.value,wd=Math.sin(tt*2.1)*.6+Math.sin(tt*.7)*.5;for(const m of tails){const p=m.sp,L=m.L,o=m.old,N=p.length,sd=m.i?1:-1;if(first)p.forEach((q,i)=>{q.copy(KP).addScaledVector(KQ,i*L*.5);q.z-=i*L*.8;o[i].copy(q)});
   p[0].copy(KP);p[1].copy(KP).addScaledVector(KQ,L*.85);p[1].x+=sd*.02;p[1].z-=.03+(m.i?.03:0);o[0].copy(p[0]);o[1].copy(p[1]);
   for(let i=2;i<N;i++){const q=p[i],a=o[i],vx=(q.x-a.x)*.93,vy=(q.y-a.y)*.9,vz=(q.z-a.z)*.93;a.copy(q);q.x+=vx+(-s.dir*1.5+wd+sd*.5)*dt*dt*2.2;q.y+=vy+(.28-q.y)*.05;q.z+=vz+(-5.2+Math.sin(tt*5+i*.9+m.i*2)*2.4*(.4+v))*dt*dt}
   for(let k=0;k<4;k++)for(let i=2;i<N;i++){const q=p[i],a=p[i-1],dx=q.x-a.x,dy=q.y-a.y,dz=q.z-a.z,l=Math.hypot(dx,dy,dz)||1;q.set(a.x+dx/l*L,a.y+dy/l*L,Math.max(s.z+.05,a.z+dz/l*L));
     // 别钻进斗篷里
     const ex=q.x-s.x,ey_=q.y,hz=q.z-s.z,rb=hz<.86?.44-.24*hz:.36,d=Math.hypot(ex,ey_);if(d<rb&&hz<1.35){const w=rb/(d||.01);q.x=s.x+ex*w;q.y=ey_*w}}
   for(let i=2;i<N;i++){const q=p[i],a=p[i-2],dx=q.x-a.x,dy=q.y-a.y,dz=q.z-a.z,l=Math.hypot(dx,dy,dz)||.01;if(l<L*1.72){const w=(L*1.72-l)*.6/l;q.x+=dx*w;q.y+=dy*w;q.z=Math.max(s.z+.05,q.z+dz*w)}}
   for(let i=0;i<m.pts.length;i++){const u=i/4,j=Math.min(N-2,u|0),f=u-j,A=p[Math.max(0,j-1)],B=p[j],C=p[j+1],D=p[Math.min(N-1,j+2)];for(const k of['x','y','z'])m.pts[i][k]=.5*(2*B[k]+(C[k]-A[k])*f+(2*A[k]-5*B[k]+4*C[k]-D[k])*f*f+(3*B[k]-A[k]-3*C[k]+D[k])*f*f*f)}
   m.upd(t=>(m.i?.86:1)*(.050+.042*Math.min(1,t*3.5))*(1-.12*t),.24)}first=0}}
}
// ---------- 后期：柔光晕 + 调色 ----------
let RT,B1,B2,B3,B4,B5,B6,pc,ps,pm,mB,mL,mC,mR;
function mkPost(pw,ph){[RT,B1,B2,B3,B4,B5,B6].forEach(t=>t&&t.dispose());const o={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,stencilBuffer:false},g2=R.capabilities.isWebGL2;RT=g2&&T.WebGLMultisampleRenderTarget?new T.WebGLMultisampleRenderTarget(pw,ph,o):new T.WebGLRenderTarget(pw,ph,o);const q=(k)=>new T.WebGLRenderTarget(Math.max(2,pw/k|0),Math.max(2,ph/k|0),Object.assign({depthBuffer:false},o));B1=q(4);B2=q(4);B3=q(12);B4=q(12);B5=q(6);B6=q(6);
 if(!pc){pc=new T.OrthographicCamera(-1,1,1,-1,0,1);ps=new T.Scene();const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy*2.,0.,1.);}',M=(f,un)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:un,vertexShader:V,fragmentShader:'varying vec2 u;uniform sampler2D a;'+f});
  mL=M('void main(){vec3 c=texture2D(a,u).rgb;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.46,.92,l),1.);}',{a:{value:null}});
  mB=M('uniform vec2 d;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+d*1.385).rgb+texture2D(a,u-d*1.385).rgb)*.316;c+=(texture2D(a,u+d*3.231).rgb+texture2D(a,u-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{a:{value:null},d:{value:new T.Vector2()}});
  mR=M('uniform vec2 c;uniform float k;void main(){vec2 d=(c-u)*k;vec3 o=vec3(0.);float w=1.,W=0.;vec2 p=u;for(int i=0;i<10;i++){o+=texture2D(a,p).rgb*w;W+=w;w*=.90;p+=d;}gl_FragColor=vec4(o/W,1.);}',{a:{value:null},c:{value:new T.Vector2()},k:{value:.05}});
  mC=M(`uniform sampler2D b,c2,r6;uniform vec3 sun,sunc;uniform float sat;uniform vec4 wz[3];uniform vec3 wh;uniform float t,hw;void main(){vec2 q=u;for(int i=0;i<3;i++){vec4 z=wz[i];float d=z.z-u.y;if(z.w>.5&&u.x>z.x&&u.x<z.y&&d>0.)q.x+=sin(u.y*90.+t*2.)*.0016*smoothstep(0.,.05,d);}vec3 c=texture2D(a,q).rgb;for(int i=0;i<3;i++){vec4 z=wz[i];float d=z.z-u.y;if(z.w>.5&&u.x>z.x&&u.x<z.y&&d>0.&&d<.42){float n=sin(u.y*210.+t*3.1)*.0030+sin(u.x*60.+u.y*120.-t*2.2)*.0024;vec2 r=vec2(u.x+n*(1.+d*8.),z.z+d*1.06);float k=.62*smoothstep(.42,.0,d)*smoothstep(0.,.012,d);for(int j=0;j<3;j++)k*=smoothstep(.55,1.05,abs(u.x-wh[j])*hw/1.0);if(r.y<.995)c=mix(c,texture2D(a,r).rgb*.92,k);}}vec3 h=texture2D(b,u).rgb,w=texture2D(c2,u).rgb;c+=h*.42+w*.46;{vec3 g=texture2D(r6,u).rgb;float gl=dot(g,vec3(.33));vec2 e=(u-.5-sun.xy)*vec2(2.,1.);vec3 q2=mix(g,vec3(gl)*sunc*1.6,.6)*.62*exp(-dot(e,e)*.55);c+=q2*(1.-smoothstep(.25,.95,max(c.r,max(c.g,c.b)))*.85);}
   float l=dot(c,vec3(.30,.56,.14));c=mix(vec3(l),c,.90);c=c/(1.+max(vec3(0.),c-.62)*.55);c=pow(max(c,0.),vec3(1.10,1.06,1.02));c=mix(c,c*c*(3.-2.*c),.42);float s=smoothstep(.0,.55,l);vec3 g=mix(vec3(.93,1.0,1.06),vec3(1.05,1.0,.93),s);c*=mix(vec3(1.),g,sat);gl_FragColor=vec4(c,1.);}`,{a:{value:null},b:{value:null},c2:{value:null},r6:{value:null},sun:U.sun,sunc:U.sunc,sat:U.sat,t:U.t,hw:{value:1},wz:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,0))},wh:{value:new T.Vector3(9,9,9)}});pm=new T.Mesh(quad,mL);pm.frustumCulled=false;ps.add(pm)}}
function pass(m,src,dst){m.uniforms.a.value=src.texture;pm.material=m;R.setRenderTarget(dst);R.render(ps,pc)}
let WD=null,WH=[];const water=(l,h)=>{WD=l;WH=h||[]};
let ZM=1;function finish(){{const w2=G.hw*2/ZM,X=x=>(x-cam.position.x)/w2+.5;mC.uniforms.hw.value=w2;for(let i=0;i<3;i++){const w=WD&&WD[i],v=mC.uniforms.wz.value[i];w?v.set(X(w.a),X(w.b),(V(w.z)-cam.position.y)*ZM/VH+.5,1):v.w=0;mC.uniforms.wh.value.setComponent(i,WH[i]==null?9:X(WH[i]))}}pass(mL,RT,B1);for(let i=0;i<2;i++){mB.uniforms.d.value.set((1+i)/B1.width,0);pass(mB,B1,B2);mB.uniforms.d.value.set(0,(1+i)/B1.height);pass(mB,B2,B1)}pass(mB,B1,B3);for(let i=0;i<3;i++){mB.uniforms.d.value.set((1+i)/B3.width,0);pass(mB,B3,B4);mB.uniforms.d.value.set(0,(1+i)/B3.height);pass(mB,B4,B3)}mR.uniforms.c.value.set(.5+U.sun.value.x,.5+U.sun.value.y);mR.uniforms.k.value=.022;pass(mR,B1,B5);mR.uniforms.k.value=.085;pass(mR,B5,B6);mR.uniforms.k.value=.022;pass(mR,B6,B5);mC.uniforms.r6.value=B5.texture;mC.uniforms.b.value=B1.texture;mC.uniforms.c2.value=B3.texture;pass(mC,RT,null)}
function size(w,h,dpr){W=w;H=h;R.setPixelRatio(dpr);R.setSize(w,h,false);mkPost(Math.round(w*dpr),Math.round(h*dpr));const a=w/h;G.hw=VH/2*a;cam.left=-G.hw;cam.right=G.hw;cam.top=VH/2;cam.bottom=-VH/2;cam.updateProjectionMatrix()}
function draw(cx,cy,shx=0,shy=0,z=1){if(z!==ZM){ZM=z;cam.zoom=z;cam.updateProjectionMatrix()}cam.position.set(cx+shx,cy+shy,0);for(const l of layers)l.m.position.set(l.x+(cx-l.ax)*(1-l.f),l.y+(cy-l.ay)*(1-l.f),0);for(const m of fulls){m.position.set(cx+shx,cy+shy,0);m.scale.set(G.hw*2.06/ZM,VH*1.06/ZM,1);m.material.uniforms.cx.value.set(0,0);m.material.uniforms.asp.value=W/H}R.setRenderTarget(RT);R.render(S,cam);finish()}
return{box:n=>PB[n],PT,get layers(){return layers},pre,names,need,init,size,draw,water,get RT(){return RT},get cam(){return cam},get scene(){return S},U,V,VH,cs,sP,cP,props,sprite,layer,flat,clear,tube,skin,frog,glow,add:(o)=>{S.add(o);room.push(o);return o},addW:o=>{root.add(o);return o},rem:o=>{S.remove(o);root.remove(o)},shift:(l,c)=>[(c.x-l.ax)*(1-l.f),(c.y-l.ay)*(1-l.f)],get post(){return post.material.uniforms},get fogA(){return fogA.material.uniforms},get fogB(){return fogB.material.uniforms},get gl(){return R},hw:1}
})();
