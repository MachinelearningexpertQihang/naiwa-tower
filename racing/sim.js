/* ===================== 哈基米赛马 · 比赛（不碰画面，手机、电脑、测试都用同一份） =====================
   s 沿内栏往前的米数，u 离内栏多远。只用加减乘除和开方，各种手机算出来一模一样，所以不许用 Math.sin 之类。
   运气：EDGE 给实力优势封顶，马再强，每场仍有三成以上看临场（起跑、每一段的发挥、冲刺、被挡、打滑）。
   改了数值必跑 node tools/luck.cjs，两条线：运气占比 ≥30%，最强的马胜率 ≤70%（用户 12-26 定） */
const PX=(()=>{const STP=1/30,V0=23,RAD=60,STR=190,LAP=2*STR+2*Math.PI*RAD,HL=2.5,HW=1.12,EDGE=.0080,DK={1000:1,1200:.90,1600:.83,2000:.77},N=10;
const rng=s=>{let a=s>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
/* 五个赛场；gr 地面 0 草地 1 泥地 2 雪地 3 沙滩 */
const VEN=[{k:"grass",n:"荷塘草场",gr:0},{k:"dusk",n:"落日泥地",gr:1},{k:"snow",n:"雪山赛场",gr:2},{k:"beach",n:"海边沙滩",gr:3},{k:"night",n:"夜场",gr:1},/* 5 以后只在日周月赛和横穿美国里出现 */{k:"maple",n:"枫林古堡",gr:0},{k:"canyon",n:"红岩峡谷",gr:1},{k:"sakura",n:"樱花湖",gr:0},{k:"arena",n:"哈基米大赛场",gr:0},{k:"arenan",n:"哈基米大赛场·夜",gr:1}],GRN=["草地","泥地","雪地","沙滩"],
WX=[{k:"sun",n:"晴",d:"地面干爽，正常发挥"},{k:"rain",n:"下雨",d:"地滑，更看过弯和耐力"},{k:"wind",n:"大风",d:"领跑的顶着风，跟在后面省力"},{k:"fog",n:"大雾",d:"看不清，出闸容易慢，速度不好发挥"},{k:"hot",n:"大太阳",d:"晒得慌，更看耐力，领跑的后面会掉速"}],/* 天气改四项的分量 */WXW=[[0,0,0,0],[-.10,.05,-.05,.10],[-.05,.07,-.02,0],[-.12,.02,.04,.06],[-.07,.17,-.06,-.04]],/* 每匹马喜欢的天气，照花纹种子定，一辈子不变 */wl=h=>(h.seed||0)%5,/* 各赛场会有的天气 */VWX=[[0,1,2,3,4],[0,2,4],[0,1,3],[0,1,2,4],[0,1,3],[0,1,2,3],[0,2,4],[0,1,3],[0,1,2,4],[0,1,3]],DST=[1000,1200,1600,2000],STY=["领跑","跟前","居中","后追"],
/* 各距离看重什么：速度 耐力 爆发 过弯 */WT={1000:[.38,.10,.36,.16],1200:[.38,.18,.28,.16],1600:[.36,.32,.16,.16],2000:[.30,.44,.10,.16]},AK=["sp","st","ac","cn"];
function track(seed){const r=rng(seed^0x3c6ef),th=r()*5|0,d=DST[r()*DST.length|0],W=VWX[th],wx=r()<.42?0:W[1+(r()*(W.length-1)|0)];return{seed,th,gr:VEN[th].gr,d,wx,L:d*.7}}
/* 日赛每天换一张图，五张轮着来；周赛枫林、峡谷、樱花三张轮；月赛只在哈基米大赛场，单月白天双月夜里。n 是从某天数起第几天、第几周、第几个月 */
function cupTrack(p,n){const r=rng((n*31+(p==="day"?1:p==="week"?2:3)*7919)^0x3c6ef),m=k=>((n%k)+k)%k,th=p==="day"?[0,3,1,4,2][m(5)]:p==="week"?5+m(3):8+m(2),D=p==="day"?[1000,1200,1600]:p==="week"?[1600,2000]:[2000],d=D[r()*D.length|0],W=VWX[th],wx=r()<.35?0:W[1+(r()*(W.length-1)|0)];return{seed:n,th,gr:VEN[th].gr,d,wx,L:d*.7,cup:p}}
/* 沿内栏的位置 s（终点 = L）→ 在弯道上没有。终点在主直道 78% 处 */
const FINP=STR*.78,lapPos=(K,s)=>{let p=(FINP-K.L+s)%LAP;return p<0?p+LAP:p},bend=(K,s)=>{const p=lapPos(K,s);return p>STR&&p<STR+Math.PI*RAD||p>2*STR+Math.PI*RAD};
/* 这匹马在这一场有多合适（0–100 上下） */
const power=(h,K)=>{const w=WT[K.d],x=WXW[K.wx||0];let a=0;for(let i=0;i<4;i++)a+=h[AK[i]]*(w[i]+x[i]);return a+(h.gr===K.gr?4:0)+(h.seed!=null&&wl(h)===K.wx?4:0)+(h.md==null?0:(h.md-2)*1.5)};
const edges=(H,K)=>{const P=H.map(h=>power(h,K)),m=P.reduce((a,b)=>a+b,0)/P.length;return P.map(p=>{const x=(p-m)/20;return EDGE*DK[K.d]*1.5*x/(1+(x<0?-x:x))})};
const PACE=[[.013,-.013*1.5],[.006,-.009],[-.005,.0075],[-.013,.0195]];
function race(H,seed,K){const r=rng(seed),E=edges(H,K),n=H.length,gate=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=r()*(i+1)|0;[gate[i],gate[j]]=[gate[j],gate[i]]}
 const M=H.map((h,i)=>{const sl=r(),dl=sl<(K.wx===3?.24:.10)?.45+r()*.4:r()*.22;return{i,no:gate[i],s:0,u:1.0+gate[i]*1.35,v:0,e:E[i],sty:h.sty||0,dl,day:(r()+r()-1)*.0125,kick:(r()+r()-1)*.030,f:0,ft:0,ftm:0,slip:0,blk:0,fin:0,tu:0,ph:0}});
 return{K,H,M,seed,r,t:0,rank:[],ev:[],n}}
function step(Q){const{M,K,r}=Q,L=K.L;Q.t+=STP;const t=Q.t;
 for(const m of M){if(m.fin){/* 过线后慢慢收 */m.v+=(9-m.v)*.022;m.s+=m.v*STP;continue}
  if(t<m.dl){if(m.dl>.44&&!m.sl){m.sl=1;Q.ev.push([t,"slow",m.i])}continue}
  const f=m.s/L;
  /* 每两三秒重新掷一次这一段的发挥 */if(t>m.ftm){m.ftm=t+2+r()*1.6;const q=r()+r()-1;m.ft=q*.034;if(q>.62&&f>.35&&f<.92&&t-(m.kt||-9)>8){m.kt=t;Q.ev.push([t,"hot",m.i])}if(r()<(K.wx===1?.028:.010)&&f>.12&&f<.93&&!m.slp){m.slp=1;m.slip=1;Q.ev.push([t,"slip",m.i])}}
  m.f+=(m.ft-m.f)*.05;const P=PACE[m.sty],late=f>.62,go=f>.80;let q=1+m.e+m.day+m.f+(late?P[1]:P[0])*(late?1:.95);if(go)q+=m.kick;if(K.wx===2)q+=m.sty===0?-.0035:m.sty===1?.0015:0;if(K.wx===4&&m.sty===0&&late)q-=.0035;if(K.wx===1&&m.sty===3&&!late)q-=.0012;if(go&&!m.gk){m.gk=1;if(m.kick>.014)Q.ev.push([t,"kick",m.i])}
  if(m.slip>0){m.slip-=STP/1.1;q-=.16*m.slip}
  let want=V0*q;const bd=bend(K,m.s);
  /* 前面有没有马挡着；想走哪条道 */let ah=null,ad=9,lf=1,rt=1;for(const o of M){if(o===m)continue;const ds=o.s-m.s,du=o.u-m.u,a=du<0?-du:du;if(a<HW&&ds>0&&ds<HL+2.4&&ds<ad){ad=ds;ah=o}if(ds>-HL*1.15&&ds<HL*1.5){if(du<0&&du>-2*HW)lf=0;if(du>0&&du<2*HW)rt=0}}
  let du=0;if(ah&&ah.v<want+.5){if(lf&&m.u>1.1&&(!rt||m.i%2||bd))du=-1.7;else if(rt&&m.u<15)du=1.9;if(ad<HL+.7){want=Math.min(want,ah.v*.998);m.blk+=STP;if(m.blk>1.4&&!m.bk&&f>.5){m.bk=1;Q.ev.push([t,"block",m.i])}}}else if(lf&&m.u>.95&&t>2.5)du=-(m.u>4?.8:.45);
  m.tu+=(du-m.tu)*.12;m.u+=m.tu*STP;if(m.u<.7)m.u=.7;
  const ac=t<4+m.dl?10+m.e*60+(r()-.5)*2:5;m.v+=Math.max(-7*STP,Math.min(ac*STP,want-m.v));
  /* 外道多跑一点（按三成算，不然外闸没法玩） */m.s+=m.v*STP*(bd?RAD/(RAD+m.u*.3):1)}
 /* 挤在一起：左右分开 */for(let i=0;i<M.length;i++)for(let j=i+1;j<M.length;j++){const a=M[i],b=M[j],ds=a.s-b.s;if(ds>HL||ds<-HL)continue;let du=b.u-a.u;const g=du<0?-du:du;if(g<HW){const p=(HW-g)*.16,sg=du>0||du===0&&i<j?1:-1;a.u=Math.max(.7,a.u-sg*p);b.u=Math.max(.7,b.u+sg*p)}}
 const F=[];for(const m of M)if(!m.fin&&m.s>=L){m.fin=t-(m.s-L)/Math.max(1,m.v);F.push(m)}F.sort((a,b)=>a.fin-b.fin||b.s-a.s);for(const m of F){Q.rank.push(m.i);Q.ev.push([t,"fin",m.i])}}
const DT=V0/17.4/.7,/* 计时牌上的秒数 */clock=x=>x*DT,done=Q=>Q.rank.length>=Q.n||Q.t>200,run=(H,seed,K)=>{const Q=race(H,seed,K);while(!done(Q))step(Q);return Q};
/* 赔率：跑 k 遍数出来的次数 → 冠军、前三赔率，庄家抽一点 */
const od=x=>x>=20?Math.round(x):x>=10?Math.round(x*2)/2:Math.round(x*10)/10;
function price(W,T,k){const n=W.length;return W.map((w,i)=>[Math.max(1.2,Math.min(66,od(.90/((w+k*.012)/(k*(1+.012*n)))))),Math.max(1.05,Math.min(16,od(.88/Math.min(.97,(T[i]+k*.03)/(k*(1+.01*n))))))])}
return{STP,V0,RAD,STR,LAP,HL,HW,EDGE,N,FINP,rng,VEN,GRN,WX,DST,STY,WT,AK,WXW,VWX,wl,cupTrack,track,lapPos,bend,power,race,step,run,clock,done,price}})();
if(typeof module!=="undefined")module.exports=PX;
