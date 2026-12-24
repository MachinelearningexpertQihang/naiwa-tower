/* ===================== 奶蛙弹珠赛跑 · 赛道和物理 =====================
   弹珠的位置按赛道记：s 往前多远、u 左右偏多少、h 离地多高。撞击全是真算的，不写死谁赢。
   同一个种子、同一批弹珠，结果一定一样；算赔率就是把同一场换种子跑很多遍 */
const PX=(()=>{
const DS=.5,R=.5,G=16,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v;
const rng=s=>{s=(s>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* 三角函数全部自己写，只用加减乘除：不同手机的 Math.sin 末位不一样，撞上几百次名次就变了（用户 12-24：跑第二却显示第九） */
const sin=x=>{x-=TAU*Math.floor(x/TAU+.5);if(x>Math.PI/2)x=Math.PI-x;else if(x<-Math.PI/2)x=-Math.PI-x;const q=x*x;return x*(1-q/6*(1-q/20*(1-q/42*(1-q/72*(1-q/110*(1-q/156))))))},cos=x=>sin(x+Math.PI/2),
atan=x=>{let k=1;for(let i=0;i<3;i++){x=x/(1+Math.sqrt(1+x*x));k*=2}const q=x*x;return k*x*(1-q/3*(1-q*3/5*(1-q*5/7*(1-q*7/9*(1-q*9/11)))))},exp=x=>{let r=1,t=1;x/=1024;for(let i=1;i<9;i++){t*=x/i;r+=t}for(let i=0;i<10;i++)r*=r;return r},tanh=x=>{if(x>18)return 1;if(x<-18)return-1;const e=exp(2*x);return(e-1)/(e+1)};
/* ===== 赛道：每场随机拼。十种机关段，一场出七种；中间用弯道连起来 =====
   g(长度, 弯(每米转多少弧度), 坡, 半宽, 碗(0 平 1 深)) 接一段，返回这段的起点 */
const MOD={
 peg:{n:"钉子阵",c:[0x2a8fe0,0x123c86],f(g,T,r){const s=g(24,0,.36,4.6,.12)+2,o=r()<.5?0:1;for(let q=0;q<5;q++)for(const u of((q+o)%2?[-3,0,3]:[-4.75,-1.5,1.5,4.75]))T.peg(s+q*4.2,u,.3)}},
 spin:{n:"大转盘",c:[0x1fae82,0x0b5c4a],f(g,T,r){const s=g(28,0,.31,4.1,.14),d=r()<.5?1:-1;T.OB.push({t:"spin",s:s+6,w:d*(1.6+r()*.5),n:2,l:2.25},{t:"spin",s:s+14.5,w:-d*(1.9+r()*.6),n:2,l:2.35});T.peg(s+20.5,0,.3);T.peg(s+23,-2.1,.3);T.peg(s+23,2.1,.3)}},
 ham:{n:"铁锤林",c:[0xd83c78,0x7a1244],f(g,T,r){const s=g(27,0,.29,3.7,.2);for(let i=0;i<3;i++)T.OB.push({t:"ham",s:s+5+i*8,a:3.1,w:1.8+r()*.9,p:r()*6,r:1})}},
 bump:{n:"弹力柱",c:[0xff5a86,0x9a1846],f(g,T,r){const s=g(24,0,.36,4.4,.15)+2.5,o=r()<.5?0:1;for(let q=0;q<4;q++){const m=(q+o)%2?1:2;for(let i=0;i<m;i++)T.peg(s+q*5.4,m===1?0:(i-.5)*3.7,.8,1,3)}}},
 gap:{n:"断桥",c:[0x4a73e8,0x1c2f86],f(g,T){g(12,0,.3,3.4,.7);const s=g(6,0,.06,3.4,.5);g(8,0,.22,3.6,.4);T.GAP=[s+5,s+9.9]}},
 mud:{n:"烂泥塘",c:[0xa8683a,0x5a2f12],f(g,T,r){const d=r()<.5?1:-1,s=g(30,d*.05,.24,4.2,.25),p=(L,a,b,u,v)=>L.push([s+a,s+b,d>0?-v:u,d>0?-u:v]);p(T.PAD,5,9,-3.6,-1.5);p(T.PAD,15,19,1.6,3.7);p(T.MUD,4,12,.3,4);p(T.MUD,14,24,-4,-.2)}},
 spiral:{n:"大螺旋",c:[0xffb81f,0xa85a08],f(g,T,r){const s=g(6,0,.17,3.2,.8);g(58,(r()<.5?1:-1)*.108,.23,2.9,1.1);T.PAD.push([s+20,s+22.6,-1,1]);T.peg(s+38,0,.3);g(6,0,.16,3.3,.6)}},
 zig:{n:"之字门",c:[0x8a5cf0,0x3a1c8c],f(g,T,r){const s=g(30,0,.4,4,.1),d=r()<.5?1:-1;for(let i=0;i<4;i++){const e=i%2?-d:d;T.OB.push({t:"bar",s:s+3.5+i*6.6+1.7,a:[s+3+i*6.6,-4.05*e],b:[s+7.6+i*6.6,.15*e],r:.24})}}},
 fan:{n:"大风口",c:[0x36b8d8,0x0e5878],f(g,T,r){const s=g(28,0,.27,3.8,.22),d=r()<.5?1:-1;for(let i=0;i<3;i++)T.FAN.push({s0:s+2+i*8.6,s1:s+8.4+i*8.6,d:i%2?-d:d,p:r()*6,w:1.1+r()*.6});for(let i=0;i<3;i++)T.peg(s+7+i*8.6,(i%2?1:-1)*d*-1.7,.3),T.peg(s+7+i*8.6,(i%2?1:-1)*d*1.7,.3)}},
 sld:{n:"推推板",c:[0xf07a2a,0x8a3208],f(g,T,r){const s=g(29,0,.32,3.9,.12);for(let i=0;i<4;i++)T.OB.push({t:"sld",s:s+5+i*6.4,a:2.1,w:1.3+r()*.9,p:r()*6,l:.85,r:.3})}}};
const BENDS=[(g,r,d)=>{const s=g(16,d*.075,.22,3.4,1);g(18,-d*.082,.2,3.4,1);return s},(g,r,d)=>g(20,d*(.055+r()*.035),.19,3.4,.95),(g,r,d)=>{const s=g(14,d*.085,.2,3.4,1);g(8,0,.24,3.5,.5);return s},(g,r)=>g(13,0,.34,3.5,.5),(g,r,d)=>{const s=g(11,d*.08,.2,3.4,.9);g(11,-d*.08,.2,3.4,.9);g(11,d*.08,.2,3.4,.9);return s}];
function lay(seed){const r=rng(seed),SG=[],Z=[],T={OB:[],PAD:[],MUD:[],FAN:[],GAP:null,peg(s,u,q=.32,e=.7,kick=0){T.OB.push({t:"peg",s,u,r:q,e,kick})}};let L=0;const g=(...a)=>{const s=L;SG.push(a);L+=Math.round(a[0]/DS)*DS;return s};
 g(10,0,.16,3.6,.2);g(20,0,.34,3.6,.6);const ks=Object.keys(MOD);for(let i=ks.length-1;i>0;i--){const j=r()*(i+1)|0;[ks[i],ks[j]]=[ks[j],ks[i]]}
 ks.slice(0,7).forEach((k,i)=>{const b=r()*BENDS.length|0,s=BENDS[b](g,r,r()<.5?1:-1),l=L-s;/* 弯道上也撒点东西 */const q=r();if(q<.4)T.PAD.push([s+l*.35,s+l*.35+3,-1,1]);else if(q<.72)T.peg(s+l*.55,(r()-.5)*2.6,.3);else if(q<.86)T.peg(s+l*.5,0,.6,1,2.2);Z.push({s:L,k,n:MOD[k].n,c:MOD[k].c});MOD[k].f(g,T,r)});
 g(16,0,.24,3.3,.5);const e=g(30,0,.03,3.4,.4);T.FIN=e+6;T.mods=Z;
 const K=[],P_=[],W=[],A=[];for(const q of SG)for(let i=Math.round(q[0]/DS);i>0;i--){K.push(q[1]);P_.push(q[2]);W.push(q[3]);A.push(q[4])}
 const sm=(a,r)=>a.map((_,i)=>{let s=0,c=0;for(let j=-r;j<=r;j++){const v=a[i+j];if(v!=null){s+=v;c++}}return s/c}),k=sm(K,7),p=sm(P_,6),w=sm(W,5),bw=sm(A,6),N=k.length,F=[];let x=0,y=0,z=0,th=0;
 for(let i=0;i<N;i++){th+=k[i]*DS;const ph=atan(p[i]),b=atan(k[i]*95/G)*.62,sp=sin(ph),cp=cos(ph),st=sin(th),ct=cos(th),T=[cp*st,-sp,cp*ct],B0=[ct,0,-st],cb=cos(b),sb=sin(b),U=[T[1]*B0[2]-T[2]*B0[1],T[2]*B0[0]-T[0]*B0[2],T[0]*B0[1]-T[1]*B0[0]],B=[0,1,2].map(q=>B0[q]*cb-U[q]*sb),M=[0,1,2].map(q=>U[q]*cb+B0[q]*sb);
  F.push({p:[x,y,z],T,B,N:M,k:k[i],sl:sp,sb:sin(b),w:w[i],a:.055*bw[i],b,th});x+=T[0]*DS;y+=T[1]*DS;z+=T[2]*DS}
 T.F=F;T.N=N;T.L=N*DS;T.END=T.L-3;T.seed=seed;return T}
/* 自己跟自己打架的不要：上下两层至少隔 7.5，门牌和锤架头顶要空 */
function ok(T){if(T.FIN<436||T.FIN>466)return 0;const F=T.F,n=F.length;for(let i=0;i<n;i+=4)for(let j=i+28;j<n;j+=4){const a=F[i],b=F[j],x=a.p[0]-b.p[0],z=a.p[2]-b.p[2],d=a.w+b.w+2.4;if(x*x+z*z<d*d&&a.p[1]-b.p[1]<7.5)return 0}
 const tall=[20,T.FIN,...T.mods.map(m=>m.s),...T.OB.filter(o=>o.t==="ham").map(o=>o.s)];for(const s of tall){const b=F[s/DS|0];for(let i=0;i<n;i+=3){const a=F[i],y=a.p[1]-b.p[1];if(y>0&&y<12.5&&Math.abs(i*DS-s)>16){const x=a.p[0]-b.p[0],z=a.p[2]-b.p[2],d=a.w+b.w+3;if(x*x+z*z<d*d)return 0}}}return 1}
const TC=new Map();function track(seed){seed>>>=0;if(TC.has(seed))return TC.get(seed);let T;for(let i=0;i<400;i++){T=lay(seed+i*7919);if(ok(T))break}T.id=seed;T.th=(rng(seed^0x3c1)()*THN)|0;if(!T.GAP)T.GAP=[-99,-98.5];
 const NR=T.NEAR=[];for(const o of T.OB)for(let i=(o.s-6)>>2;i<=(o.s+6)>>2;i++)if(i>=0)(NR[i]=NR[i]||[]).push(o);if(TC.size>3)TC.delete(TC.keys().next().value);TC.set(seed,T);return T}
const THN=8,LIP=.43;
/* 今天的赛道状况：影响哪样属性吃香；赔率按「干爽」算，看懂的人能占便宜 */
const COND=[{k:"dry",n:"晴天",d:"不偏谁"},{k:"wet",n:"下雨",d:"打滑，弹性好的吃香"},{k:"wind",n:"顶风",d:"轻的跑不动，重的吃香"},{k:"hot",n:"大热天",d:"后半程累得快，耐力好的吃香"},{k:"tail",n:"顺风",d:"轻的被吹着跑，重的不占便宜"},{k:"snow",n:"下雪",d:"冰面滑溜溜，速度快的吃香"},{k:"storm",n:"打雷",d:"雷专劈跑在前面的，冷门有戏"},{k:"fog",n:"大雾",d:"看不清前面，不偏谁"}];
function mk(b,i,r){const v=k=>cl(b[k]/80,0,1.25);return{i,b,s:0,u:0,h:0,vs:0,vu:0,vh:0,m:1+v("wt")*1.3,cq:.0268-v("sp")*.0088,e:.36+v("bn")*.34,rf:v("bn"),bk:-2.6+v("bn")*4.6,st:v("st"),j:(r()-.5)*.0016,fin:0,out:0,fell:0,hit:0,best:0}}
/* 运气至少占六成（用户 12-23 23:42 定）：属性比全场平均高出再多，优势也封在 EDGE 点以内。怎么量见 tools/luck.cjs */
let EDGE=5;const KS=["sp","wt","bn","st"];
function eff(L){const o=L.map(b=>({...b}));for(const k of KS){const m=L.reduce((a,b)=>a+b[k],0)/L.length;o.forEach((b,i)=>b[k]=m+EDGE*tanh((L[i][k]-m)/EDGE))}return o}
function race(B,seed,cond="dry",K=track(seed)){B=eff(B);const r=rng(seed),o=B.map((_,i)=>i);for(let i=o.length-1;i>0;i--){const j=r()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}
 const Q={K,zt:9+r()*4,t:0,go:0,M:B.map((b,i)=>mk(b,i,r)),r,cond,seed,rank:[],ev:[]};Q.cq=Q.M.reduce((a,m)=>a+m.cq,0)/B.length;Q.rf=Q.M.reduce((a,m)=>a+m.rf,0)/B.length;o.forEach((id,n)=>{const m=Q.M[id];m.s=7.4-Math.floor(n/4)*1.25-(n%2)*.12;m.u=((n%4)-1.5)*1.5+(r()-.5)*.16});return Q}
function step(Q,d){Q.t+=d;const M=Q.M,{F,N:NF,FIN,END,GAP,PAD,MUD,FAN,NEAR}=Q.K,c=Q.cond;Q.go=Q.t>0;
 let av=0,nc=0;for(const m of M)if(!m.fin){av+=m.s;nc++}av=nc?av/nc:0;
 for(const m of M){if(m.out>0){m.out-=d;if(m.out<=0){m.s=GAP[1]+1.2;m.u=(Q.r()-.5)*2;m.h=3.2;m.vh=0;m.vs=4;m.vu=0}continue}
  const f=F[cl(m.s/DS|0,0,NF-1)],pr=cl(m.s/FIN,0,1),tir=Math.max(0,pr-.35)*(1-Math.min(1,m.st))*(c==="hot"?2.6:.42);let q=(m.cq+m.j)*(1+tir)*(1.09-.09*m.m),ls=.12,gr=1;
  q*=1+cl((m.s-av)/26,-1,1)*.2;if(c==="wind")q*=.72+.62/m.m;if(c==="tail")q*=.42+.3*m.m;if(c==="snow"){q+=(m.cq-Q.cq)*2.2;gr=.6}if(c==="wet")gr=.45;const air=m.h>.04;
  if(!air){for(const p of MUD)if(m.s>p[0]&&m.s<p[1]&&m.u>p[2]&&m.u<p[3])ls=1.05/m.m+.1;for(const p of PAD)if(m.s>p[0]&&m.s<p[1]&&m.u>p[2]&&m.u<p[3]){m.vs+=17*d;m.pad=.25}}
  if(m.zap>0)m.zap-=d;for(const w of FAN)if(m.s>w.s0&&m.s<w.s1&&m.h<1.5)m.vu+=w.d*13*(.55+.45*sin(Q.t*w.w+w.p))/m.m*d;const brake=m.s>FIN+4?1.6:0;m.vs+=((air?.2:1)*G*f.sl-ls*m.vs-q*m.vs*Math.abs(m.vs)-brake*m.vs)*d;m.vu+=((air?0:-2*G*f.a*m.u*1.6)+(G*f.sb-f.k*m.vs*m.vs)*(air?.3:1)-(air?0:.9*gr)*m.vu+(Q.r()-.5)*7)*d;
  const over=m.s>GAP[0]&&m.s<GAP[1];if(over&&!m.jp){m.jp=1;m.vh=m.vs*LIP}if(!over&&m.s>GAP[1])m.jp=2;
  m.vh-=G*d;m.h+=m.vh*d;if(m.h<0){if(over){if(m.h<-1.1){m.out=1.5;m.fell++;m.fs=m.s;m.fu=m.u;Q.ev.push([Q.t,"fall",m.i]);continue}}else{if(m.vh<-2.2)m.hit=Math.max(m.hit,-m.vh*.12);m.h=0;m.vh=m.vh<-1.6?-m.vh*m.e*.55:0}}
  if(m.s<GAP[1]&&m.s>GAP[0]-.2&&m.h<-.1)m.vs*=1-1.5*d;
  m.s+=m.vs/(1-cl(f.k*m.u,-.6,.6))*d;m.u+=m.vu*d;if(m.s<.6){m.s=.6;m.vs=Math.abs(m.vs)*.3}if(m.s>END){m.s=END;m.vs*=-.25}
  const w=f.w-R;if(Math.abs(m.u)>w){const g=Math.sign(m.u);m.u=g*w;if(m.vu*g>0){const v=Math.abs(m.vu);m.vu*=-m.e;m.vs*=1-Math.min(.14,v*.024)*Math.max(.05,c==="wet"?1.3-3.6*(m.rf-Q.rf):.95-.75*m.rf);if(v>2)m.hit=Math.max(m.hit,v*.09)}}
  if(!m.fin&&m.s>=FIN){m.fin=Q.t;Q.rank.push(m.i);m.pl=Q.rank.length;Q.ev.push([Q.t,"fin",m.i])}
  /* 卡住了推一把 */if(m.vs<.5&&!m.fin){m.stk=(m.stk||0)+d;if(m.stk>.9){m.stk=0;m.vs=3;m.vu+=(Q.r()-.5)*5}}else m.stk=0;if(!m.fin&&Q.t>4&&Q.t>(m.ct||0)){if(m.s<(m.cs||0)+3){m.vs=6;m.s+=1.4;m.h=Math.max(m.h,1.2);m.vh=4;m.u*=.6}m.cs=m.s;m.ct=Q.t+4}}
 /* 机关 */
 for(const m of M){if(m.out>0||m.h>1.3)continue;const L=NEAR[m.s>>2],v0=m.vs;if(L)for(const o of L){if(Math.abs(m.s-o.s)>4.2)continue;
  if(o.t==="peg"){const x=m.s-o.s,y=m.u-o.u,D=o.r+R,q=x*x+y*y;if(q<D*D&&q>1e-6){const l=Math.sqrt(q),nx=x/l,ny=y/l,vn=m.vs*nx+m.vu*ny;m.s+=nx*(D-l);m.u+=ny*(D-l);if(vn<0){const e=Math.min(1.1,m.e*o.e+(o.kick?.25:0)),j=-(1+e)*vn+o.kick/m.m;m.vs+=nx*j;m.vu+=ny*j;const v=Math.abs(vn);if(v>1.2)m.hit=Math.max(m.hit,v*.07+(o.kick?.4:0));m.vs=Math.max(m.vs,m.bk);o.lit=Q.t}}}
  else if(o.t==="spin"){for(let a=0;a<o.n;a++){const A=Q.t*o.w+a*TAU/o.n,cx=cos(A),cy=sin(A),x=m.s-o.s,y=m.u,k=cl(x*cx+y*cy,0,o.l),dx=x-cx*k,dy=y-cy*k,D=.2+R,q=dx*dx+dy*dy;if(q<D*D&&q>1e-6){const l=Math.sqrt(q),nx=dx/l,ny=dy/l,wx=-cy*k*o.w,wy=cx*k*o.w,vn=(m.vs-wx)*nx+(m.vu-wy)*ny;m.s+=nx*(D-l);m.u+=ny*(D-l);if(vn<0){const j=-(1+m.e*.8)*vn/Math.sqrt(m.m);m.vs+=nx*j;m.vu+=ny*j;if(vn<-2)m.hit=Math.max(m.hit,-vn*.06)}}}}
  else if(o.t==="bar"||o.t==="sld"){let ax,ay,bx,by,wv=0;if(o.t==="bar"){[ax,ay]=o.a;[bx,by]=o.b}else{const c=o.a*sin(Q.t*o.w+o.p);wv=o.a*o.w*cos(Q.t*o.w+o.p);ax=bx=o.s;ay=c-o.l;by=c+o.l}const ex=bx-ax,ey=by-ay,k=cl(((m.s-ax)*ex+(m.u-ay)*ey)/(ex*ex+ey*ey),0,1),dx=m.s-ax-ex*k,dy=m.u-ay-ey*k,D=o.r+R,q=dx*dx+dy*dy;if(q<D*D&&q>1e-6){const l=Math.sqrt(q),nx=dx/l,ny=dy/l,vn=m.vs*nx+(m.vu-wv)*ny;m.s+=nx*(D-l);m.u+=ny*(D-l);if(vn<0){const j=-(1+m.e*(o.t==="bar"?.35:.9))*vn;m.vs+=nx*j;m.vu+=ny*j;if(vn<-1.6)m.hit=Math.max(m.hit,-vn*.07)}}}
  else{const A=sin(Q.t*o.w+o.p),hu=A*o.a,hv=cos(Q.t*o.w+o.p)*o.a*o.w,x=m.s-o.s,y=m.u-hu,D=o.r+R,q=x*x+y*y;if(q<D*D&&q>1e-6){const l=Math.sqrt(q),nx=x/l,ny=y/l,vn=m.vs*nx+(m.vu-hv)*ny;m.s+=nx*(D-l);m.u+=ny*(D-l);if(vn<0){const j=-(1+m.e)*vn/Math.sqrt(m.m);m.vs+=nx*j;m.vu+=ny*j;if(vn<-2){m.hit=Math.max(m.hit,-vn*.1);if(vn<-6&&!(m.hm>Q.t)){m.hm=Q.t+2;Q.ev.push([Q.t,"ham",m.i])}}}}}}
  if(L&&m.vs<v0-.2)m.vs+=(v0-m.vs)*(c==="wet"?cl(.34+1.5*(m.rf-Q.rf),0,.85):Math.min(.6,.12+m.rf*.5))}
 /* 打雷：每隔几秒劈一下跑在最前面的（三次里两次），不然随便劈一颗 */if(c==="storm"&&Q.t>Q.zt&&!Q.rank.length){Q.zt=Q.t+5+Q.r()*4;const L=M.filter(m=>!m.fin&&m.out<=0);if(L.length){const m=Q.r()<.67?L.reduce((a,b)=>b.s>a.s?b:a):L[Q.r()*L.length|0];m.vs*=.12;m.zap=1.1;m.hit=1;Q.ev.push([Q.t,"zap",m.i])}}
 /* 弹珠互相撞 */
 for(let i=0;i<M.length;i++){const a=M[i];if(a.out>0)continue;for(let j=i+1;j<M.length;j++){const b=M[j];if(b.out>0)continue;const x=b.s-a.s;if(x>1||x<-1)continue;const y=b.u-a.u;if(y>1||y<-1)continue;const z=b.h-a.h,q=x*x+y*y+z*z;if(q>=1||q<1e-7)continue;const l=Math.sqrt(q),nx=x/l,ny=y/l,nz=z/l,o=(1-l),im=1/a.m+1/b.m,ka=o/a.m/im,kb=o/b.m/im;a.s-=nx*ka;a.u-=ny*ka;b.s+=nx*kb;b.u+=ny*kb;const vn=(b.vs-a.vs)*nx+(b.vu-a.vu)*ny+(b.vh-a.vh)*nz;if(vn<0){const e=(a.e+b.e)*.5,J=-(1+e)*vn/im;a.vs-=J*nx/a.m;a.vu-=J*ny/a.m;b.vs+=J*nx/b.m;b.vu+=J*ny/b.m;if(vn<-1.4){a.hit=Math.max(a.hit,-vn*.06);b.hit=Math.max(b.hit,-vn*.06)}}}}
 return Q}
const STP=1/60;
/* 直接跑完一场，返回名次表（第几名是谁） */
function run(B,seed,cond,K){return fin(race(B,seed,cond,K))}
/* 把一场跑完：画面上跑到一半点「看结果」，也是接着这场往下跑 */
function fin(Q){const B=Q.M;while(Q.rank.length<B.length&&Q.t<90)step(Q,STP);const left=Q.M.filter(m=>!m.fin).sort((a,b)=>b.s-a.s).map(m=>m.i);return{rank:Q.rank.concat(left),Q}}
/* 跑了 n 遍的夺冠、前三次数 → 赔率；掺一点按属性估的，免得跑得少时太飘 */
const price=(L0,W,T,n)=>{const L=eff(L0),e=L.map(b=>exp((b.sp*.032+b.wt*.02+b.bn*.034+b.st*.02)*.55)),s=e.reduce((a,b)=>a+b,0),pw=95;return L.map((b,i)=>{const q=e[i]/s,w=(W[i]+pw*q)/(n+pw),t=(T[i]+pw*Math.min(.85,q*2.9))/(n+pw);return[Math.min(45,Math.max(1.3,.9/w)),Math.min(12,Math.max(1.08,.9/t))].map(v=>v>=10?Math.round(v):Math.round(v*10)/10)})};
return{edge(v){EDGE=v},price,track,MOD,THN,sin,cos,DS,R,G,COND,STP,race,step,run,fin,rng}})();
if(typeof module!=="undefined")module.exports=PX;
