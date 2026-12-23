/* 像素场景：每个境界一张背景 + 一棵神树，进境界时画一次存起来。全部现画，不用图 */
"use strict";
const ART=(()=>{
const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16),mk=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},hs=(x,y,s=0)=>{let n=(x*374761393+y*668265263+s*1274126177)|0;n=(n^n>>>13)*1274126177|0;return((n^n>>>16)>>>0)/4294967296};
/* 平滑噪声（星云、云、地面用） */
const ns=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),L=(p,q,t)=>p+(q-p)*t;return L(L(hs(i,j,s),hs(i+1,j,s),a),L(hs(i,j+1,s),hs(i+1,j+1,s),a),b)},fb=(x,y,s)=>ns(x,y,s)*.55+ns(x*2.1,y*2.1,s+1)*.3+ns(x*4.3,y*4.3,s+2)*.15;
/* 按 0~1 的值在色表里取色，抖动过渡 */
const pick=(P,t,x,y)=>{t=Math.max(0,Math.min(.9999,t))*(P.length-1);const i=Math.floor(t);return P[i+(t-i>BY[(y&3)*4+(x&3)]?1:0)]};
function field(c,x0,y0,w,h,P,f){const g=c.getContext("2d"),I=g.getImageData(x0,y0,w,h),d=I.data,Q=P.map(rgb);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const t=f(x+x0,y+y0);if(t==null)continue;const q=pick(Q,t,x+x0,y+y0),i=(y*w+x)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}g.putImageData(I,x0,y0)}
const R=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)};
/* 树：干 [底宽,顶宽,高]，冠由圆堆成 */
const TREE=[
 {tr:["#3a2218","#5a3420","#7e4c2a","#a86c3a"],lf:["#12382e","#1f5a38","#3a8a42","#74b84e","#bce070"]},
 {tr:["#3a2030","#5c3040","#864a4a","#b87458"],lf:["#5a1c28","#96302c","#d05a2c","#f08c38","#ffd06a"]},
 {tr:["#1a0f18","#34161c","#5a2018","#8a3818"],lf:["#7a1410","#c8280c","#f45a10","#ffa020","#fff080"]},
 {tr:["#1c1848","#342a78","#5648a8","#8a78d8"],lf:["#0e3c5c","#14688a","#2aa0b8","#6adcd8","#d8fff0"]},
 {tr:["#3c2c40","#5e4458","#8a6878","#bc98a0"],lf:["#8a2c5c","#c04c80","#ee7ca8","#ffb0cc","#ffe8f0"]},
 {tr:["#4a3020","#6e4a28","#9a6e38","#c89a58"],lf:["#0c5a54","#16887a","#38b898","#80e0b0","#e0ffd8"]},
 {tr:["#5a3a10","#8a5c14","#c08a20","#f0c050"],lf:["#8a5a08","#c8860c","#f4b420","#ffdc60","#fffbd0"]}];
const BL=[[0,-104,30],[-26,-92,24],[27,-94,25],[-40,-74,19],[42,-76,19],[-14,-78,24],[16,-78,24],[0,-122,20],[-20,-114,17],[21,-116,18]];
function tree(r){const W=132,H=150,cx=66,by=146,T=TREE[r],c=mk(W,H),l=mk(W,H),TP=T.tr.map(rgb),LP=T.lf.map(rgb);
 {const g=c.getContext("2d"),I=g.createImageData(W,H),d=I.data;for(let y=by-84;y<=by;y++){const h=by-y,k=h/84;let hw=20-7*Math.min(1,k*1.5);if(h<14)hw+=(14-h)**1.55*.22;const wob=Math.sin(h*.11)*1.2;for(let x=0;x<W;x++){const u=(x-cx-wob)/hw;if(Math.abs(u)>1)continue;
   /* 树根分叉 */if(h<5&&Math.abs(u)>.45&&hs(x>>2,7,r)<.35)continue;
   let v=.62-u*.42;v+=(hs(x+Math.round(Math.sin(y*.16+x*.4)),y>>3,r)-.5)*.34;if(hs(x,y>>4,r+3)<.13)v-=.32;v-=Math.max(0,k-.62)*.9;if(Math.abs(u)>.93)v=0;const q=pick(TP,v,x,y),i=(y*W+x)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}}
  g.putImageData(I,0,0);/* 两根树枝 */g.fillStyle=T.tr[1];for(let i=0;i<20;i++){g.fillRect(cx-12-i,by-66-i*.7|0,4,4);g.fillRect(cx+9+i,by-64-i*.8|0,4,4)}g.fillStyle=T.tr[2];for(let i=0;i<20;i++){g.fillRect(cx-12-i,by-66-i*.7|0,4,1);g.fillRect(cx+9+i,by-64-i*.8|0,4,1)}}
 {const g=l.getContext("2d"),I=g.createImageData(W,H),d=I.data,M=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let z=-1e9,n=null;const jx=(hs(x>>1,y>>1,r+9)-.5)*5,jy=(hs(x>>1,y>>1,r+11)-.5)*5;for(let q=0;q<BL.length;q++){const b=BL[q],dx=x+jx-cx-b[0],dy=y+jy-by-b[1],s=b[2]*b[2]-dx*dx-dy*dy;if(s<=0)continue;const zz=Math.sqrt(s)-b[1]*.12;if(zz>z){z=zz;n=[dx/b[2],dy/b[2],Math.sqrt(s)/b[2]]}}if(!n)continue;M[y*W+x]=1;let v=(-n[0]*.5-n[1]*.72+n[2]*.35)*.5+.36;v+=(hs(x>>1,y>>1,r+21)-.5)*.3;const q=pick(LP,v,x,y),i=(y*W+x)*4;d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}
  const o=LP[0].map(v=>v*.55|0);for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++)if(M[y*W+x]&&(!M[y*W+x-1]||!M[y*W+x+1]||!M[y*W-W+x]||!M[y*W+W+x])){const i=(y*W+x)*4;d[i]=o[0];d[i+1]=o[1];d[i+2]=o[2]}g.putImageData(I,0,0)}
 return{tr:c,lf:l,W,H,cx,by,T}}
/* ---------- 背景 ---------- */
const star=(g,W,H,n,s,C=["#fff","#9ab0f0","#ffe0a0"])=>{for(let i=0;i<n;i++){const x=hs(i,1,s)*W|0,y=hs(i,2,s)*H|0;R(g,C[i%C.length],x,y,1,1);if(i%9===0){g.globalAlpha=.5;R(g,C[i%C.length],x-1,y,3,1);R(g,C[i%C.length],x,y-1,1,3);g.globalAlpha=1}}};
const ball=(c,x,y,r,P,s=0,band=0)=>field(c,Math.max(0,x-r),Math.max(0,y-r),Math.min(c.width,x+r)-Math.max(0,x-r),Math.min(c.height,y+r)-Math.max(0,y-r),P,(a,b)=>{const u=(a-x)/r,v=(b-y)/r,q=1-u*u-v*v;if(q<=0)return null;return Math.sqrt(q)*.55-u*.35-v*.35+.18+(band?(ns(1+u*.6,b/band,s)-.5)*.5:(fb(a/9,b/9,s)-.5)*.45)});
const BG=[
 /* 0 小区楼下，傍晚 */(c,g,W,H,G)=>{field(c,0,0,W,G,["#141a44","#28306e","#54488e","#a4608e","#ec8a78","#ffc48a"],(x,y)=>y/G*.95+(fb(x/40,y/9,4)-.5)*.16);star(g,W,G*.35,26,3);ball(c,W*.2|0,G*.3|0,9,["#e8c890","#fff0c0","#ffffe8"],5);
  const bl=(x,w,h,A,B,s)=>{R(g,A,x,G-h,w,h);R(g,B,x+w-4,G-h,4,h);R(g,A,x+3,G-h-4,8,4);for(let j=0;j*11+8<h-6;j++)for(let i=0;i*9+4<w-9;i++){const o=hs(i,j,s),X=x+4+i*9,Y=G-h+7+j*11;R(g,"#1a1838",X-1,Y-1,7,7);R(g,o<.38?"#ffd878":o<.5?"#ffb060":o<.58?"#a8d8ff":"#2e2c58",X,Y,5,5);R(g,"#1a1838",X+2,Y,1,5);if(o<.12)R(g,"#8a5a3a",X+3,Y+2,2,3);if(o>.86)R(g,"#c8d0e0",X-1,Y+6,7,2)}};
  bl(-6,40,96,"#3a3468","#2c2854",1);bl(W-46,52,118,"#40386e","#302a5a",2);bl(30,34,70,"#4c4078","#3a3264",3);bl(62,40,86,"#453c74","#342e60",4);
  /* 地面：砖 + 花坛 */field(c,0,G,W,H-G,["#7a6a80","#5e5270","#443c5c","#322c4a"],(x,y)=>(y-G)/(H-G)*.9+(hs(x+(y-G>>2&1)*6>>3,y-G>>2,7)-.5)*.22);g.fillStyle="#2c2644";for(let y=G+4;y<H;y+=6)for(let x=(y/6&1)*7;x<W;x+=14)g.fillRect(x,y,1,6);R(g,"#a898a8",0,G,W,1);
  /* 路灯、电动车、快递箱 */R(g,"#201c3a",14,G-52,2,54);R(g,"#201c3a",14,G-54,12,2);R(g,"#fff4b8",21,G-52,6,3);g.globalAlpha=.16;g.fillStyle="#fff0a0";g.beginPath();g.moveTo(21,G-49);g.lineTo(27,G-49);g.lineTo(44,G+4);g.lineTo(6,G+4);g.fill();g.globalAlpha=1;
  R(g,"#c89058",W-26,G-9,13,10);R(g,"#e0b078",W-26,G-9,13,2);R(g,"#8a5a34",W-21,G-9,3,10);R(g,"#b07a48",W-14,G-6,9,7);R(g,"#d8a068",W-14,G-6,9,1)},
 /* 1 一整颗星球 */(c,g,W,H,G)=>{field(c,0,0,W,H,["#05061a","#0c1234","#182058","#2c3a80"],(x,y)=>y/G*.6+(fb(x/34,y/26,8)-.45)*.6);star(g,W,G,90,11);ball(c,W*.2|0,G*.34|0,20,["#3a2a5a","#8a4a6a","#e08a60","#ffd890"],3,5);
  g.fillStyle="#ffe0a8";for(let i=-32;i<33;i++){const y=G*.34+i*.26|0;if(Math.abs(i)>17||i%2)g.fillRect((W*.2|0)+i,y+(Math.abs(i)<18&&i<0?0:0),2,1)}ball(c,W*.86|0,G*.2|0,7,["#404868","#8890b0","#dce4f4"],6);
  const rr=W*1.1,cy=G+rr;field(c,0,G-1,W,H-G+1,["#e8d0a0","#b88c68","#7c5a58","#4a3850","#2c2440"],(x,y)=>{const d=rr-Math.hypot(x-W*.55,y-cy);return d<-.5?null:d/(H-G)*.9+(fb(x/11,y/6,5)-.5)*.5});for(const[x,w]of[[24,13],[W*.44|0,9],[W-22,11]]){const y=cy-Math.sqrt(rr*rr-(x-W*.55)**2)+9|0;R(g,"#4a3850",x-w/2,y,w,3);R(g,"#2c2440",x-w/2+1,y+1,w-2,1);R(g,"#e8d0a0",x-w/2+1,y+3,w-2,1)}},
 /* 2 太阳边上 */(c,g,W,H,G)=>{field(c,0,0,W,H,["#ffe890","#ff9c30","#e84818","#8a1420","#3c0a24","#180818"],(x,y)=>Math.hypot(x-W*.08,y-G*.62)/(W*1.02)+(fb(x/16,y/16,2)-.5)*.3);ball(c,W*.06|0,G*.62|0,62,["#ff8a18","#ffc030","#fff080","#ffffe8"],9);
  for(let i=0;i<9;i++){const a=-1.35+i*.33,r=60;for(let k=0;k<18;k++){const x=W*.06+Math.cos(a)*(r+k)+Math.sin(k*.5+i)*3,y=G*.62+Math.sin(a)*(r+k);R(g,k<7?"#fff080":k<13?"#ffa020":"#e84818",x,y,3-k/7,3-k/7)}}
  field(c,0,G,W,H-G,["#7a3828","#4a2028","#2c1420","#1a0c18"],(x,y)=>(y-G)/(H-G)*.8+(fb(x/8,y/5,3)-.4)*.7);for(let i=0;i<7;i++){let x=hs(i,4,1)*W,y=G+3+i*4;for(let k=0;k<26;k++){R(g,k%3?"#ff6a18":"#ffd040",x,y,2,1);x+=1.6;y+=(hs(i,k,5)-.5)*2}}R(g,"#ffa040",0,G,W,1)},
 /* 3 星云深处 */(c,g,W,H,G)=>{field(c,0,0,W,H,["#08061c","#1c1048","#4a1c80","#a03498","#f070a0","#ffd0c0"],(x,y)=>Math.max(0,fb(x/34,y/28,17)*1.5-.42)*(.65+.5*Math.sin(x/W*3)));star(g,W,G,80,21,["#fff","#ffc0e8","#a0e0ff"]);
  const cr=(x,y,h,w)=>{for(let i=0;i<h;i++){const q=w*Math.min(1,(h-i)/7);R(g,"#3a2c88",x-q/2,y-i,q,1);R(g,"#6a5cd0",x-q/2,y-i,q*.55,1);R(g,"#c0b8ff",x-q/2,y-i,1,1)}};field(c,0,G,W,H-G,["#7a68d8","#4a3aa0","#2a2068","#150f40"],(x,y)=>(y-G)/(H-G)*.85+(fb(x/7,y/7,12)-.5)*.6);cr(12,G+3,30,9);cr(22,G+4,18,7);cr(W-14,G+3,36,11);cr(W-26,G+5,17,7);R(g,"#b0a8ff",0,G,W,1)},
 /* 4 自己的领域 */(c,g,W,H,G)=>{field(c,0,0,W,H,["#0a1a30","#103a50","#1c6a78","#58a8a0"],(x,y)=>y/G*.75+(fb(x/50,y/20,31)-.5)*.2);g.strokeStyle="#3a9c9c";g.globalAlpha=.5;for(let j=-1;j<9;j++)for(let i=-1;i<8;i++){const x=i*28+(j&1)*14,y=j*24;for(let k=0;k<6;k++){const a=k*Math.PI/3+Math.PI/6,b=a+Math.PI/3,x0=x+Math.cos(a)*15,y0=y+Math.sin(a)*15,x1=x+Math.cos(b)*15,y1=y+Math.sin(b)*15;if(hs(i*7+k,j,3)<.45||y0>G)continue;for(let q=0;q<15;q++)R(g,"#6ad0c4",x0+(x1-x0)*q/15,y0+(y1-y0)*q/15,1,1)}}g.globalAlpha=1;
  for(const[x,y,w]of[[18,G*.5|0,30],[W-30,G*.36|0,38],[W*.42|0,G*.2|0,24]]){for(let i=0;i<9;i++){const q=w*(1-i/11);R(g,i?i<3?"#4a7888":"#2c4c64":"#c0e8d8",x-q/2,y+i,q,1)}R(g,"#ee7ca8",x-4,y-5,8,4);R(g,"#ffb0cc",x-3,y-6,5,3);R(g,"#5e4458",x-1,y-1,2,1)}
  field(c,0,G,W,H-G,["#b8dcd0","#6aa0a4","#3c6880","#22405c"],(x,y)=>(y-G)/(H-G)*.8+((x+(y-G>>3)*9)%18<1||(y-G)%8===0?.35:0));R(g,"#e8fff0",0,G,W,1)},
 /* 5 体内小世界：奶蛙的肚子里 */(c,g,W,H,G)=>{field(c,0,0,W,H,["#fff4c8","#ffdc90","#f4b060","#d08048","#a05c40"],(x,y)=>Math.hypot((x-W*.42)/W*1.2,(y-G*.42)/G)*1.05+(fb(x/20,y/20,6)-.5)*.14);for(let i=0;i<5;i++){g.strokeStyle=i%2?"#e8a058":"#f8c880";g.globalAlpha=.6;for(let x=0;x<W;x++)R(g,i%2?"#e09850":"#ffd898",x,G*.12+i*G*.1+Math.sin(x/W*3.1)*-14+16,1,1);g.globalAlpha=1}
  /* 肚脐眼透光 */ball(c,W*.26|0,G*.3|0,8,["#c07040","#fff8d8","#ffffff"],3);
  const mt=(x,y,s)=>{R(g,"#6e4a28",x,y-3*s,2,3*s);R(g,"#16887a",x-3*s,y-6*s,6*s+2,4*s);R(g,"#38b898",x-2*s,y-7*s,4*s+1,4*s);R(g,"#80e0b0",x-2*s,y-7*s,2*s,s)};field(c,0,G-26,W,H-G+26,["#c8e890","#88c878","#4a9c70","#2c7068"],(x,y)=>{const h=G-10-Math.sin(x/24+1)*9;return y<h?null:(y-h)/42+(fb(x/8,y/5,8)-.5)*.3});for(let i=0;i<13;i++){const x=6+i*W/13|0;mt(x,G-10-Math.sin(x/24+1)*9+3|0,1+(i%3===0?1:0))}
  field(c,0,G,W,H-G,["#e8d890","#b8b068","#7c8c58","#4a6850"],(x,y)=>(y-G)/(H-G)*.9+(fb(x/6,y/4,9)-.5)*.5);R(g,"#fff8c0",0,G,W,1)},
 /* 6 宇宙尽头 */(c,g,W,H,G)=>{field(c,0,0,W,H,["#fffaf0","#e8e0f8","#b8b0e8","#8078c0"],(x,y)=>y/H*.55+(fb(x/60,y/30,41)-.5)*.3+Math.max(0,(x/W-.7))*.5);const X=W*.22,Y=G*.34;for(let i=0;i<150;i++){const a=i*.42,r=13+i*.17,x=X+Math.cos(a)*r*1.25,y=Y+Math.sin(a)*r*.42+Math.cos(a)*r*.18;R(g,i<50?"#ffb040":i<100?"#e87898":"#a078e0",x,y,2,1)}ball(c,X|0,Y|0,11,["#000","#0a0618","#20143c"],2);
  for(let i=0;i<16;i++){const x=hs(i,1,8)*W|0,y=hs(i,2,8)*G|0,s=2+hs(i,3,8)*7|0;g.globalAlpha=.55;R(g,i%2?"#ffffff":"#5048a0",x,y,s,s);g.globalAlpha=1}
  field(c,0,G,W,H-G,["#ffffff","#d8d0f4","#8c84cc","#403878"],(x,y)=>{const e=(y-G)/(H-G);return hs(x>>3,y-G>>2,4)<e*e*1.1?null:e*.8});R(g,"#fff",0,G,W,1)}];
const cache={};function scene(r,W,H,G){const k=[r,W,H].join();if(cache.k===k)return cache.v;const c=mk(W,H),g=c.getContext("2d",{willReadFrequently:true});BG[r](c,g,W,H,G);cache.k=k;return cache.v={bg:c,t:tree(r)}}
return{scene,TREE,hs,R}})();
