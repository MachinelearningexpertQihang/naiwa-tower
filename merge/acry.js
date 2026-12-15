/* ===================== 奶蛙挤挤乐 1.1：亚克力立牌 =====================
   每只奶蛙变成一块有厚度的透明亚克力立牌：
   沿着角色轮廓（外扩一圈白边）切出形状 → 挤出厚度 → 透明亮面材质，边缘反光；
   角色印在立牌背面，隔着亚克力看；滚动、被撞时会轻轻转一点角度，能看到侧面厚度。 */
const ACRY={geo:{},edge:{},T:.32,
 // 正面：清透 + 斜着的两道高光条（亚克力的反光）
 mat:new THREE.MeshPhysicalMaterial({color:0xFFFFFF,alphaMap:(()=>{const c=document.createElement("canvas");c.width=c.height=256;const g=c.getContext("2d");
   const st=(x,w,a)=>{const gr=g.createLinearGradient(x-w,0,x+w,0);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(.5,`rgba(255,255,255,${a})`);gr.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=gr;g.fillRect(x-w,0,2*w,256)};
   g.save();g.translate(128,128);g.rotate(-.5);g.translate(-128,-128);g.globalCompositeOperation="source-over";g.fillStyle="rgb(26,26,26)";g.fillRect(0,0,256,256);
   g.globalCompositeOperation="lighter";st(70,26,.45);st(112,7,.55);st(190,14,.35);g.restore();const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.offset.set(.5,.5);return t})(),
   transparent:true,opacity:1,roughness:.02,metalness:0,clearcoat:1,clearcoatRoughness:0,envMapIntensity:1.6,depthWrite:false}),
 // 侧面（厚度）：亮、略带一点冰蓝
 side:new THREE.MeshPhysicalMaterial({color:0xDDEBFF,emissive:0x8899AA,emissiveIntensity:.35,transparent:true,opacity:.92,roughness:.06,metalness:.2,clearcoat:1,envMapIntensity:2,depthWrite:false}),
 line:new THREE.LineBasicMaterial({color:0xFFFFFF,transparent:true,opacity:.95,depthWrite:false}),
 // 从图片的透明通道算出外轮廓（单位坐标 -0.5..0.5，和角色贴图平面一致）
 outline(img){const c=document.createElement("canvas"),g=c.getContext("2d");c.width=img.width;c.height=img.height;g.drawImage(img,0,0);
  const d=g.getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=0,y1=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const bw=x1-x0+1,bh=y1-y0+1,N=80,sc=N/Math.max(bw,bh),W=Math.max(2,Math.round(bw*sc)),H=Math.max(2,Math.round(bh*sc)),P=6,GW=W+P*2,GH2=H+P*2;
  let m=new Uint8Array(GW*GH2);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const sx=x0+Math.floor((x+.5)/sc),sy=y0+Math.floor((y+.5)/sc);if(d[(sy*c.width+sx)*4+3]>40)m[(y+P)*GW+x+P]=1}
  const dil=(a,r)=>{const o=new Uint8Array(a.length);for(let y=0;y<GH2;y++)for(let x=0;x<GW;x++){let v=0;for(let j=-r;j<=r&&!v;j++)for(let i=-r;i<=r;i++){if(i*i+j*j>r*r+1)continue;const X=x+i,Y=y+j;if(X>=0&&Y>=0&&X<GW&&Y<GH2&&a[Y*GW+X]){v=1;break}}o[y*GW+x]=v}return o};
  const ero=(a,r)=>{const inv=a.map(v=>1-v);return dil(inv,r).map(v=>1-v)};
  m=dil(ero(dil(m,4),3),1);   // 先合拢（光环、翅膀连成一块），再留一圈 2 格白边
  // 最大连通块
  const lab=new Int32Array(m.length);let best=0,bestN=0,id=0;
  for(let s=0;s<m.length;s++){if(!m[s]||lab[s])continue;id++;let n=0;const st=[s];lab[s]=id;while(st.length){const p=st.pop();n++;const x=p%GW,y=(p/GW)|0;for(const[q,ok]of[[p-1,x>0],[p+1,x<GW-1],[p-GW,y>0],[p+GW,y<GH2-1]])if(ok&&m[q]&&!lab[q]){lab[q]=id;st.push(q)}}if(n>bestN){bestN=n;best=id}}
  const on=(x,y)=>x>=0&&y>=0&&x<GW&&y<GH2&&lab[y*GW+x]===best;
  // Moore 邻域描边
  let sx=-1,sy=-1;for(let y=0;y<GH2&&sx<0;y++)for(let x=0;x<GW;x++)if(on(x,y)){sx=x;sy=y;break}
  const D=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];let pts=[[sx,sy]],cx=sx,cy=sy,dir=7,guard=0;
  do{let found=false;for(let k=0;k<8;k++){const nd=(dir+6+k)%8,nx=cx+D[nd][0],ny=cy+D[nd][1];if(on(nx,ny)){cx=nx;cy=ny;dir=nd;found=true;break}}if(!found)break;pts.push([cx,cy])}while((cx!==sx||cy!==sy)&&++guard<20000);
  // 化简 + 圆滑（激光切割的圆角）
  const rdp=(p,e)=>{if(p.length<3)return p;const[a,b]=[p[0],p[p.length-1]];let mi=0,md=0;for(let i=1;i<p.length-1;i++){const dd=Math.abs((b[1]-a[1])*p[i][0]-(b[0]-a[0])*p[i][1]+b[0]*a[1]-b[1]*a[0])/(Math.hypot(b[0]-a[0],b[1]-a[1])||1);if(dd>md){md=dd;mi=i}}return md>e?rdp(p.slice(0,mi+1),e).slice(0,-1).concat(rdp(p.slice(mi),e)):[a,b]};
  {let fi=0,fd=0;for(let i=0;i<pts.length;i++){const dd=Math.hypot(pts[i][0]-pts[0][0],pts[i][1]-pts[0][1]);if(dd>fd){fd=dd;fi=i}}pts=rdp(pts.slice(0,fi+1),.7).slice(0,-1).concat(rdp(pts.slice(fi),.7))}   // 闭合轮廓：从最远点切成两半分别化简for(let it=0;it<2;it++){const q=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[(i+1)%(pts.length-1)];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}q.push(q[0]);pts=q}
  // 换到角色贴图平面的单位坐标（贴图平面覆盖的是 bbox 范围 W×H）
  return pts.slice(0,-1).map(([x,y])=>new THREE.Vector2((x-P+.5)/W-.5,.5-(y-P+.5)/H))},
 build(key,img){if(this.geo[key]||!img)return;const v=this.outline(img);const sh=new THREE.Shape(v);
  const g=new THREE.ExtrudeGeometry(sh,{depth:1,bevelEnabled:false,curveSegments:1});g.translate(0,0,-.5);
  // 正反两面 = group 0，侧面 = group 1
  this.geo[key]=g;
  const lg=new THREE.BufferGeometry().setFromPoints(v.map(p=>new THREE.Vector3(p.x,p.y,.5)));this.edge[key]=lg},
 attach(b){const key=b.andi?"andi":b.lv;const img=b.andi?ACRY_RAINBOW:IMGS[b.lv];this.build(key,img);if(!this.geo[key])return;
  const s=new THREE.Mesh(this.geo[key],[this.mat,this.side]);s.scale.z=this.T*(.75+.25*Math.min(1,b.r));s.renderOrder=3;
  const e=new THREE.LineLoop(this.edge[key],this.line);e.renderOrder=4;s.add(e);
  // 角色印在立牌背面，隔着亚克力看
  b.mesh.position.z=-s.scale.z*.5+.004;s.position.z=-b.mesh.position.z;b.mesh.add(s);b.slab=s}};
let ACRY_RAINBOW=null;{const i=new Image();i.onload=()=>ACRY_RAINBOW=i;i.src="img/rainbow.png"}
{const _m=mkBall;mkBall=function(lv,x,y,andi){const b=_m(lv,x,y,andi);ACRY.attach(b);return b}}
// 转一点角度：滚动和被撞时左右转，停着时也慢慢晃，能看到侧面的厚度和边缘反光
{const _u=upd3;upd3=function(b){_u(b);const t=performance.now()/1000;
  const ry=b.held?b.sw*.5+.12*Math.sin(t*2.2):clamp(b.vx*.035,-.22,.22)+clamp(b.av*.02,-.1,.1)+.07*Math.sin(t*.9+b.id*1.3);
  b.ry=lerp(b.ry||0,ry,.12);b.mesh.rotation.y=b.ry}}
