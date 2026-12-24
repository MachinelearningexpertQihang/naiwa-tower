/* ===================== 奶蛙弹珠赛跑 · 赛道和物理 =====================
   弹珠的位置按赛道记：s 往前多远、u 左右偏多少、h 离地多高。撞击全是真算的，不写死谁赢。
   同一个种子、同一批弹珠，结果一定一样；算赔率就是把同一场换种子跑很多遍 */
const PX=(()=>{
const DS=.5,R=.5,G=16,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v;
const rng=s=>{s=(s>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* 一段：[长度, 弯(每米转多少弧度), 坡, 半宽, 碗(0 平 1 深)] */
const SEG=[[10,0,.16,3.6,.2],[22,0,.34,3.6,.6],[20,.075,.2,3.4,1],[24,-.085,.2,3.4,1],[16,.06,.18,3.4,.8],[8,0,.2,4.4,.3],[24,0,.36,4.6,.12],[8,0,.17,3.2,.8],[60,.108,.23,2.9,1.1],[10,0,.16,3.4,.6],[24,0,.24,3.9,.2],[8,-.03,.2,3.4,.6],[30,-.05,.23,4.2,.25],[12,0,.3,3.4,.7],[6,0,.06,3.4,.5],[6,0,.22,3.6,.4],[14,.05,.2,3.4,.8],[26,0,.24,3.6,.25],[18,-.07,.19,3.4,.9],[24,0,.36,4.4,.15],[16,0,.2,3.2,.5],[30,0,.03,3.4,.4]];
const TRK=(()=>{const K=[],P_=[],W=[],A=[],at=[];let L=0;for(const g of SEG){at.push(L);const n=Math.round(g[0]/DS);for(let i=0;i<n;i++){K.push(g[1]);P_.push(g[2]);W.push(g[3]);A.push(g[4])}L+=n*DS}
 const sm=(a,r)=>a.map((_,i)=>{let s=0,c=0;for(let j=-r;j<=r;j++){const v=a[i+j];if(v!=null){s+=v;c++}}return s/c});const k=sm(K,7),p=sm(P_,6),w=sm(W,5),bw=sm(A,6),N=k.length,F=[];let x=0,y=0,z=0,th=0;
 for(let i=0;i<N;i++){th+=k[i]*DS;const ph=Math.atan(p[i]),b=Math.atan(k[i]*95/G)*.62,sp=Math.sin(ph),cp=Math.cos(ph),st=Math.sin(th),ct=Math.cos(th),T=[cp*st,-sp,cp*ct],B0=[ct,0,-st],cb=Math.cos(b),sb=Math.sin(b),U=[T[1]*B0[2]-T[2]*B0[1],T[2]*B0[0]-T[0]*B0[2],T[0]*B0[1]-T[1]*B0[0]],B=[0,1,2].map(q=>B0[q]*cb-U[q]*sb),M=[0,1,2].map(q=>U[q]*cb+B0[q]*sb);
  F.push({p:[x,y,z],T,B,N:M,k:k[i],sl:sp,w:w[i],a:.055*bw[i],b,th});x+=T[0]*DS;y+=T[1]*DS;z+=T[2]*DS}
 return{F,N,L:N*DS,at}})();
const at=i=>TRK.at[i],FIN=at(21)+6,END=TRK.L-3;
/* 机关 */
const OB=[],peg=(s,u,r=.32,e=.7,kick=0)=>OB.push({t:"peg",s,u,r,e,kick});
{let s=at(6)+2;for(let r=0;r<5;r++)for(const u of(r%2?[-3,0,3]:[-4.75,-1.5,1.5,4.75]))peg(s+r*4.2,u,.3)
 s=at(19)+2.5;for(let r=0;r<4;r++)for(let i=0;i<(r%2?1:2);i++)peg(s+r*5.4,r%2?0:(i-.5)*3.7,.8,1,3)}
const SPIN=[{s:at(10)+6,w:1.9,n:3,l:3.1},{s:at(10)+16,w:-2.3,n:2,l:3.3}];for(const q of SPIN)OB.push({t:"spin",...q});
const HAM=[{s:at(17)+5,a:3.1,w:2.1,p:0,r:1},{s:at(17)+13,a:3.1,w:2.5,p:1.9,r:1},{s:at(17)+21,a:3.1,w:1.8,p:3.4,r:1}];for(const q of HAM)OB.push({t:"ham",...q});
/* 加速板 / 泥地：[s0,s1,u0,u1] */
const PAD=[[at(12)+5,at(12)+9,-3.6,-1.5],[at(12)+15,at(12)+19,1.6,3.7],[at(2)+6,at(2)+9,-1,1],[at(18)+7,at(18)+10,-1.1,1.1]],MUD=[[at(12)+4,at(12)+12,.3,4],[at(12)+14,at(12)+24,-4,-.2]];
const GAP=[at(14)+5,at(14)+9.6],LIP=.43;
const NEAR=[];for(const o of OB)for(let i=(o.s-6)>>2;i<=(o.s+6)>>2;i++)(NEAR[i]=NEAR[i]||[]).push(o);
/* 今天的赛道状况：影响哪样属性吃香；赔率按「干爽」算，看懂的人能占便宜 */
const COND=[{k:"dry",n:"干爽",d:"不偏谁"},{k:"wet",n:"下过雨",d:"打滑，弹性好的吃香"},{k:"wind",n:"顶风",d:"轻的跑不动，重的吃香"},{k:"hot",n:"大热天",d:"后半程累得快，耐力好的吃香"}];
function mk(b,i,r){const v=k=>cl(b[k]/80,0,1.25);return{i,b,s:0,u:0,h:0,vs:0,vu:0,vh:0,m:1+v("wt")*1.3,cq:.0268-v("sp")*.0088,e:.36+v("bn")*.34,rf:v("bn"),bk:-2.6+v("bn")*4.6,st:v("st"),j:(r()-.5)*.0016,fin:0,out:0,fell:0,hit:0,best:0}}
/* 运气至少占六成（用户 12-23 23:42 定）：属性比全场平均高出再多，优势也封在 EDGE 点以内。怎么量见 tools/luck.cjs */
let EDGE=5;const KS=["sp","wt","bn","st"];
function eff(L){const o=L.map(b=>({...b}));for(const k of KS){const m=L.reduce((a,b)=>a+b[k],0)/L.length;o.forEach((b,i)=>b[k]=m+EDGE*Math.tanh((L[i][k]-m)/EDGE))}return o}
function race(B,seed,cond="dry"){B=eff(B);const r=rng(seed),o=B.map((_,i)=>i);for(let i=o.length-1;i>0;i--){const j=r()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}
 const Q={t:0,go:0,M:B.map((b,i)=>mk(b,i,r)),r,cond,seed,rank:[],ev:[]};o.forEach((id,n)=>{const m=Q.M[id];m.s=7.4-Math.floor(n/4)*1.25-(n%2)*.12;m.u=((n%4)-1.5)*1.5+(r()-.5)*.16});return Q}
function step(Q,d){Q.t+=d;const M=Q.M,F=TRK.F,NF=TRK.N,c=Q.cond;Q.go=Q.t>0;
 for(const m of M){if(m.out>0){m.out-=d;if(m.out<=0){m.s=GAP[1]+1.2;m.u=(Q.r()-.5)*2;m.h=3.2;m.vh=0;m.vs=4;m.vu=0}continue}
  const f=F[cl(m.s/DS|0,0,NF-1)],pr=cl(m.s/FIN,0,1),tir=Math.max(0,pr-.35)*(1-Math.min(1,m.st))*(c==="hot"?2.6:.42);let q=(m.cq+m.j)*(1+tir)*(1.09-.09*m.m),ls=.12,gr=1;
  if(c==="wind")q*=.72+.62/m.m;if(c==="wet")gr=.45;const air=m.h>.04;
  if(!air){for(const p of MUD)if(m.s>p[0]&&m.s<p[1]&&m.u>p[2]&&m.u<p[3])ls=1.05/m.m+.1;for(const p of PAD)if(m.s>p[0]&&m.s<p[1]&&m.u>p[2]&&m.u<p[3]){m.vs+=17*d;m.pad=.25}}
  const brake=m.s>FIN+4?1.6:0;m.vs+=((air?.2:1)*G*f.sl-ls*m.vs-q*m.vs*Math.abs(m.vs)-brake*m.vs)*d;m.vu+=((air?0:-2*G*f.a*m.u*1.6)+(G*Math.sin(f.b)-f.k*m.vs*m.vs)*(air?.3:1)-(air?0:.9*gr)*m.vu+(Q.r()-.5)*7)*d;
  const over=m.s>GAP[0]&&m.s<GAP[1];if(over&&!m.jp){m.jp=1;m.vh=m.vs*LIP}if(!over&&m.s>GAP[1])m.jp=2;
  m.vh-=G*d;m.h+=m.vh*d;if(m.h<0){if(over){if(m.h<-1.1){m.out=1.5;m.fell++;m.fs=m.s;m.fu=m.u;Q.ev.push([Q.t,"fall",m.i]);continue}}else{if(m.vh<-2.2)m.hit=Math.max(m.hit,-m.vh*.12);m.h=0;m.vh=m.vh<-1.6?-m.vh*m.e*.55:0}}
  if(m.s<GAP[1]&&m.s>GAP[0]-.2&&m.h<-.1)m.vs*=1-1.5*d;
  m.s+=m.vs/(1-cl(f.k*m.u,-.6,.6))*d;m.u+=m.vu*d;if(m.s<.6){m.s=.6;m.vs=Math.abs(m.vs)*.3}if(m.s>END){m.s=END;m.vs*=-.25}
  const w=f.w-R;if(Math.abs(m.u)>w){const g=Math.sign(m.u);m.u=g*w;if(m.vu*g>0){const v=Math.abs(m.vu);m.vu*=-m.e;m.vs*=1-Math.min(.14,v*.024)*Math.max(.05,c==="wet"?2.2-3.4*m.rf:.95-.75*m.rf);if(v>2)m.hit=Math.max(m.hit,v*.09)}}
  if(!m.fin&&m.s>=FIN){m.fin=Q.t;Q.rank.push(m.i);m.pl=Q.rank.length;Q.ev.push([Q.t,"fin",m.i])}
  /* 卡住了推一把 */if(m.vs<.5&&!m.fin){m.stk=(m.stk||0)+d;if(m.stk>.9){m.stk=0;m.vs=3;m.vu+=(Q.r()-.5)*5}}else m.stk=0;if(!m.fin&&Q.t>4&&Q.t>(m.ct||0)){if(m.s<(m.cs||0)+3){m.vs=6;m.s+=1.4;m.h=Math.max(m.h,1.2);m.vh=4;m.u*=.6}m.cs=m.s;m.ct=Q.t+4}}
 /* 机关 */
 for(const m of M){if(m.out>0||m.h>1.3)continue;const L=NEAR[m.s>>2],v0=m.vs;if(L)for(const o of L){if(Math.abs(m.s-o.s)>4.2)continue;
  if(o.t==="peg"){const x=m.s-o.s,y=m.u-o.u,D=o.r+R,q=x*x+y*y;if(q<D*D&&q>1e-6){const l=Math.sqrt(q),nx=x/l,ny=y/l,vn=m.vs*nx+m.vu*ny;m.s+=nx*(D-l);m.u+=ny*(D-l);if(vn<0){const e=Math.min(1.1,m.e*o.e+(o.kick?.25:0)),j=-(1+e)*vn+o.kick/m.m;m.vs+=nx*j;m.vu+=ny*j;const v=Math.abs(vn);if(v>1.2)m.hit=Math.max(m.hit,v*.07+(o.kick?.4:0));m.vs=Math.max(m.vs,m.bk);o.lit=Q.t}}}
  else if(o.t==="spin"){for(let a=0;a<o.n;a++){const A=Q.t*o.w+a*TAU/o.n,cx=Math.cos(A),cy=Math.sin(A),x=m.s-o.s,y=m.u,k=cl(x*cx+y*cy,0,o.l),dx=x-cx*k,dy=y-cy*k,D=.2+R,q=dx*dx+dy*dy;if(q<D*D&&q>1e-6){const l=Math.sqrt(q),nx=dx/l,ny=dy/l,wx=-cy*k*o.w,wy=cx*k*o.w,vn=(m.vs-wx)*nx+(m.vu-wy)*ny;m.s+=nx*(D-l);m.u+=ny*(D-l);if(vn<0){const j=-(1+m.e*.8)*vn/Math.sqrt(m.m);m.vs+=nx*j;m.vu+=ny*j;if(vn<-2)m.hit=Math.max(m.hit,-vn*.06)}}}}
  else{const A=Math.sin(Q.t*o.w+o.p),hu=A*o.a,hv=Math.cos(Q.t*o.w+o.p)*o.a*o.w,x=m.s-o.s,y=m.u-hu,D=o.r+R,q=x*x+y*y;if(q<D*D&&q>1e-6){const l=Math.sqrt(q),nx=x/l,ny=y/l,vn=m.vs*nx+(m.vu-hv)*ny;m.s+=nx*(D-l);m.u+=ny*(D-l);if(vn<0){const j=-(1+m.e)*vn/Math.sqrt(m.m);m.vs+=nx*j;m.vu+=ny*j;if(vn<-2){m.hit=Math.max(m.hit,-vn*.1);if(vn<-6&&!(m.hm>Q.t)){m.hm=Q.t+2;Q.ev.push([Q.t,"ham",m.i])}}}}}}
  if(L&&m.vs<v0-.2)m.vs+=(v0-m.vs)*(c==="wet"?Math.min(.8,m.rf*1.5):Math.min(.6,.12+m.rf*.5))}
 /* 弹珠互相撞 */
 for(let i=0;i<M.length;i++){const a=M[i];if(a.out>0)continue;for(let j=i+1;j<M.length;j++){const b=M[j];if(b.out>0)continue;const x=b.s-a.s;if(x>1||x<-1)continue;const y=b.u-a.u;if(y>1||y<-1)continue;const z=b.h-a.h,q=x*x+y*y+z*z;if(q>=1||q<1e-7)continue;const l=Math.sqrt(q),nx=x/l,ny=y/l,nz=z/l,o=(1-l),im=1/a.m+1/b.m,ka=o/a.m/im,kb=o/b.m/im;a.s-=nx*ka;a.u-=ny*ka;b.s+=nx*kb;b.u+=ny*kb;const vn=(b.vs-a.vs)*nx+(b.vu-a.vu)*ny+(b.vh-a.vh)*nz;if(vn<0){const e=(a.e+b.e)*.5,J=-(1+e)*vn/im;a.vs-=J*nx/a.m;a.vu-=J*ny/a.m;b.vs+=J*nx/b.m;b.vu+=J*ny/b.m;if(vn<-1.4){a.hit=Math.max(a.hit,-vn*.06);b.hit=Math.max(b.hit,-vn*.06)}}}}
 return Q}
const STP=1/60;
/* 直接跑完一场，返回名次表（第几名是谁） */
function run(B,seed,cond){const Q=race(B,seed,cond);while(Q.rank.length<B.length&&Q.t<90)step(Q,STP);const left=Q.M.filter(m=>!m.fin).sort((a,b)=>b.s-a.s).map(m=>m.i);return{rank:Q.rank.concat(left),Q}}
/* 跑了 n 遍的夺冠、前三次数 → 赔率；掺一点按属性估的，免得跑得少时太飘 */
const price=(L0,W,T,n)=>{const L=eff(L0),e=L.map(b=>Math.exp((b.sp*.032+b.wt*.02+b.bn*.034+b.st*.02)*.55)),s=e.reduce((a,b)=>a+b,0),pw=95;return L.map((b,i)=>{const q=e[i]/s,w=(W[i]+pw*q)/(n+pw),t=(T[i]+pw*Math.min(.85,q*2.9))/(n+pw);return[Math.min(45,Math.max(1.3,.9/w)),Math.min(12,Math.max(1.08,.9/t))].map(v=>v>=10?Math.round(v):Math.round(v*10)/10)})};
return{edge(v){EDGE=v},price,TRK,DS,R,G,FIN,END,OB,SPIN,HAM,PAD,MUD,GAP,COND,STP,race,step,run,rng,at}})();
if(typeof module!=="undefined")module.exports=PX;
