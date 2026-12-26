/* ===================== 骑手：小猫 =====================
   衣服 = 照猫的身子往外长一层，颜色花样在着色器里画；帽子用 rider.js 里的七顶，扣在两只耳朵中间 */
const CVS=`#include <common>
#include <skinning_pars_vertex>
attribute vec3 aL,p0;uniform float uK,uO;varying vec3 vP,vN,vW,vL,vB;
void main(){vP=p0;vL=aL;vB=normal;
#include <skinbase_vertex>
vec3 objectNormal=normal;
#include <skinnormal_vertex>
float o=uO;if(uK>.5&&uK<1.5&&p0.z>-.27)o+=.030*pow(abs(sin(mix(p0.z*17.,aL.x*13.,step(.02,aL.x)))),.6);if(uK>3.5)o+=.008;o*=1.-.35*smoothstep(.2,.6,aL.x);
vec3 transformed=position+normal*o;
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const CFS=`precision highp float;uniform float uK,uG;uniform vec3 uA,uB,uC3,uPA,uPB,dir,sun,amb,gnd,rim,rd;uniform sampler2D nt;varying vec3 vP,vN,vW,vL,vB;
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 u=mod(i.xy+vec2(37.,239.)*i.z,256.)+f.xy;vec2 g=texture2D(nt,(u+.5)/256.).rg;return mix(g.x,g.y,f.z);}
${REG}
void main(){vec3 p=vP,L=vL;float r=reg_(p,L);if(r<.5)discard;float s=nk_(p),ax=abs(p.x),sl=step(.03,L.x)*step(r,1.5),an=atan(p.x,-(p.y-.765)),wv=ns(p*150.),fd=ns(p*vec3(9.,9.,14.)),gl=.10,mt=0.;vec3 c;
 if(r>1.5){c=uPA;c*=.88+.2*wv;if(p.z>-.315&&L.x<.02)c=uPB*(.9+.2*wv);if(L.x>.60)c=uPB;if(ax<.02&&p.z>-.30&&p.y<.72)c=vec3(.8,.6,.2);}
 else{c=uA;float k=0.,fw;vec2 w=sl>.5?vec2(L.x*.62,atan(p.z-.3,p.x)*.10):vec2(p.z+.3,an*.17);
  if(uG>.5&&uG<1.5){float q=w.x*7.5;fw=fwidth(q);k=smoothstep(-fw,fw,abs(fract(q)-.5)-.25);}
  else if(uG>1.5&&uG<2.5){fw=fwidth(p.x);k=smoothstep(-fw,fw,p.x);}
  else if(uG>2.5&&uG<3.5){vec2 q=w*8.;q.x+=.5*floor(q.y);float d=length(fract(q)-.5);k=smoothstep(.30,.25,d);}
  else if(uG>3.5&&uG<4.5){vec2 q=fract(w*6.)-.5;k=smoothstep(.36,.32,abs(q.x)+abs(q.y));}
  else if(uG>4.5&&uG<5.5){float q=w.y*8.;fw=fwidth(q);k=smoothstep(-fw,fw,abs(fract(q)-.5)-.25)*(1.-sl);}
  c=mix(uA,uB,k);gl=.32;
  if(uK>.5&&uK<1.5){c=uA;gl=.18;if(abs(an)<.05)c=vec3(.75,.75,.78);}
  else if(uK>1.5&&uK<2.5){/* 牛仔：白衬衫 + 皮马甲 + 主色围巾 */c=vec3(.86,.84,.80)*(.9+.2*wv);gl=.05;if(sl<.5&&L.x<.05&&abs(an)>.38){c=vec3(.23,.10,.045)*(.75+.6*fd);gl=.22;if(abs(an)<.46)c*=.55;}}
  else if(uK>2.5&&uK<3.5){/* 燕尾服 */c=uA*(.85+.25*wv);gl=.05;float v=.18+.62*smoothstep(-.05,.36,p.z);if(sl<.5&&abs(an)<v){c=vec3(.90,.90,.88);if(abs(an)>v-.13)c=uB;if(ax<.014&&abs(fract(p.z*9.)-.5)<.13)c=vec3(.02);}}
  else if(uK>3.5){/* 铠甲 */float q=(sl>.5?L.x*9.:p.z*8.5);c=vec3(.60,.62,.67);c*=.62+.5*smoothstep(.0,.16,abs(fract(q)-.5));if(abs(an)<.16&&sl<.5&&p.z>.02)c=uA;gl=.9;mt=1.;}
  /* 领口、袖口、下摆的边 */float ed=max(max(smoothstep(.052,.058,s),smoothstep(.535,.545,L.x)),smoothstep(-.235,-.241,p.z)*(1.-sl));vec3 ec=uK>1.5&&uK<2.5?mix(uA,uA*.7,wv):uK>2.5&&uK<3.5?vec3(.9):uK>3.5?vec3(.75,.52,.16):uK>.5&&uK<1.5?vec3(.92,.90,.86)*(.8+.3*wv):uB;if(uK>1.5&&uK<2.5)ed=max(ed*step(-.2,p.z),smoothstep(-.02,.0,s)*step(L.x,.2));c=mix(c,ec,ed);
  if(uK>2.5&&uK<3.5&&s>.035&&s<.075&&abs(an)<.42&&abs(an)>.05-.0)c=vec3(.02);}
 vec3 N=normalize(vN),V=normalize(cameraPosition-vW);vec3 q=p*22.;N=normalize(N+(vec3(ns(q),ns(q+7.),ns(q+13.))-.5)*(mt>.5?.05:.22));float nl=dot(N,dir),d=clamp(nl*.68+.32,0.,1.);d*=d;vec3 H=normalize(dir+V);
 vec3 Lg=mix(gnd,amb,N.y*.5+.5)*.92+sun*d*.72;float ao=mix(.62,1.,smoothstep(-.9,.25,N.y));vec3 o=c*Lg*ao+sun*pow(max(dot(N,H),0.),mt>.5?40.:18.)*gl*.35+rim*(c*.6+.05)*pow(1.-max(dot(N,V),0.),3.)*.5;
 if(mt>.5){float h=reflect(-V,N).y;o=mix(o,c*mix(vec3(.18,.15,.13),vec3(1.7,1.75,1.85),smoothstep(-.1,.5,h)),.55);}
 o=(o*(2.51*o+.03))/(o*(2.43*o+.59)+.14);gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(.4545)),1.);}`;
/* 帽子原来的位置是照奶蛙的头做的，用没变形的坐标搬到猫头顶 */
const HGE={},hgeo=(n,lv)=>{const id=n+lv;if(HGE[id])return HGE[id];const l=RIDER[n][lv],dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)},o=dec(l.p,Int16Array),p=new Float32Array(o.length),m=dec(l.m,Int8Array),nn=new Float32Array(m.length),a=dec(l.a,Uint8Array),z=dec(l.z,Uint8Array),q=new Float32Array(l.n*2);for(let i=0;i<o.length;i++){p[i]=o[i]/1e4;nn[i]=m[i]/127}for(let i=0;i<l.n;i++){q[i*2]=a[i]/255;q[i*2+1]=z[i]}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(p,3));g.setAttribute("aO",g.attributes.position);g.setAttribute("normal",new THREE.BufferAttribute(nn,3));g.setAttribute("aQ",new THREE.BufferAttribute(q,2));g.setIndex(new THREE.BufferAttribute(dec(l.i,Uint16Array),1));return HGE[id]=g};
/* 帽子怎么扣：[大小, 往上, 往前, 前后倾] */
const HFIT={h_helmet:[.74,.0,0,.10],h_straw:[.74,.0,0,.08],h_cowboy:[.74,.01,0,.08],h_top:[.62,.03,.0,.10],h_santa:[.74,.0,0,.10],h_knight:[.80,-.01,0,.06],h_crown:[.62,.03,0,.12]};
const KK={t_silk:0,t_puff:1,t_west:2,t_tux:3,t_armor:4};
const RD={sit:()=>P0({hp:[0,0,.44],rx:-1.08,sp:[-.10,0,0],ch:[.10,0,0],nk:[.46,0,0],hd:[.68,0,0],L:[.10,.86,.34],R:[-.10,.86,.34],pl:.3,pr:.3,el:.5,fl:[.33,.42,.16],fr:[-.33,.42,.16],fa:.15,tu:1.3,tc:.16,tw:.35}),
 run:()=>P0({hp:[0,.05,.40],rx:-.62,sp:[.02,0,0],ch:[.04,0,0],nk:[.16,0,0],hd:[.44,0,0],L:[.10,.84,.92],R:[-.10,.84,.92],pl:.1,pr:.1,el:.4,fl:[.32,.42,.02],fr:[-.32,.42,.02],fa:.35,tu:1.5,tc:-.12,tw:.5,ts:7}),
 win:()=>P0({hp:[0,.02,.44],rx:-1.25,sp:[-.12,0,0],ch:[.05,0,0],nk:[.46,0,0],hd:[.74,0,0],L:[.12,.90,.36],R:[-.34,1.75,.22],pl:.3,pr:-1.2,el:.5,fl:[.33,.42,.16],fr:[-.33,.42,.16],fa:.15,tu:1.5,tc:.12,tw:.6,ts:6})};
class Jock{
 constructor(hi){this.hi=hi;this.g=new THREE.Group();this.br=-1;this.U={uK:{value:0},uO:{value:.026},uG:{value:0},uA:{value:new THREE.Color()},uB:{value:new THREE.Color()},uC3:{value:new THREE.Color()},uPA:{value:new THREE.Color()},uPB:{value:new THREE.Color()},...LIT};this.cm=new THREE.ShaderMaterial({uniforms:this.U,vertexShader:CVS,fragmentShader:CFS,skinning:true,side:THREE.DoubleSide});this.hm=HM.cmat();this.hat=new THREE.Mesh(undefined,this.hm);this.S=.80}
 breed(i){i=(i%BREED.length+BREED.length)%BREED.length;if(i===this.br)return;this.br=i;const k=breed(i),L={...k,sz:1,leg:.5,kid:k.kid?.5:0,fat:Math.min(.7,k.fat),fur:Math.min(.75,k.fur),ey:k.ey*.9};this.hat.parent&&this.hat.parent.remove(this.hat);if(this.cs)this.cat.g.remove(this.cs);if(!this.cat){this.cat=new Cat(L,.15,{H:this.hi?.0165:.033,layers:this.hi?10:2,lite:!this.hi});this.g.add(this.cat.g)}else this.cat.set(L,.15);this.cat.cur=null;
  const c=this.cs=new THREE.SkinnedMesh(this.cat.geo,this.cm);c.bind(this.cat.sk,new THREE.Matrix4());c.frustumCulled=false;c.castShadow=true;c.renderOrder=0;this.cat.g.add(c);this.cat.b.head.add(this.hat);this.cat.g.scale.setScalar(this.S*(k.kid?.94:1)*(.97+.05*(i*7%5)/5));this.cat.expr(k.pt===2||i%4===1?"half":"open","w");if(!this.hi)this.cat.u.den.value=.5}
 wear(f,T,H,P,c,h){this.breed(f.b||0);const U=this.U,lin=(u,x)=>u.value.set(x).convertSRGBToLinear();U.uK.value=KK[T.k]||0;U.uG.value=T.g==null?c[2]:Math.max(0,T.g);U.uO.value=.022;lin(U.uA,c[0]);lin(U.uB,c[1]);lin(U.uPA,P.a);lin(U.uPB,P.b);
  const m=this.hat;m.visible=H.k!=="none";if(m.visible){m.geometry=hgeo(H.k,this.hi?0:1);const q=this.hm.U,lk=this.cat.look,F=HFIT[H.k],R=this.cat.R.head;lin(q.uA,H.a==null?h[0]:H.a);lin(q.uB,H.b==null?h[1]:H.b);lin(q.uC3,H.c3==null?0xe8c078:H.c3);q.uG.value=H.g||0;q.uM.value=H.m||0;const w=warp(lk,0,1.243+F[1],.665+F[2]),s=F[0];m.scale.setScalar(s);m.rotation.set(.26+F[3],0,0);const o=V3(0,1.962,.075).multiplyScalar(s).applyEuler(m.rotation);m.position.set(-o.x+w[0]-R[0],w[1]-R[1]-o.y,w[2]-R[2]-o.z)}}
 pose(a,v,o,ph,t,d){const c=this.cat;if(!c)return;this.one=a==="wave"||a==="rear"&&o.win||o.whip>.05;const s=q=>Math.sin((ph-q)*6.2832);let p;
  if(a==="gallop"){p=RD.run();const w=o.whip||0;p.hp[1]+=.035*s(.12);p.rx+=.05*s(.2);p.hd[0]-=.05*s(.1);p.L[1]+=.03*s(.1);p.R[1]+=.03*s(.1);if(w){p.R=[-.42,1.0+.55*w,.25-.3*w]}c.expr(v>.8?"angry":"open",v>.8?"a":"w")}
  else if(a==="rear"&&o.win||a==="wave"){p=RD.win();const q=Math.sin(t*9);p.R[0]+=.14*q;p.hd[2]=.12*q;c.expr("happy","a")}
  else{p=RD.sit();p.hd[1]=.25*Math.sin(t*.5);p.hd[2]=.06*Math.sin(t*.8);c.expr("open","w")}
  c.pose(p,Math.min(.05,d||.016),d?18:1e3)}
 hand(i,v){return this.cat.b[i&&!this.one?"pawR":"pawL"].getWorldPosition(v)}
}
