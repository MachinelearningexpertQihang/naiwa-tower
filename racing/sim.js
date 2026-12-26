/* ===================== 哈基米赛马 · 比赛（不碰画面，手机、电脑、测试都用同一份） =====================
   s 沿内栏往前的米数，u 离内栏多远。只用加减乘除和开方，各种手机算出来一模一样，所以不许用 Math.sin 之类。
   运气：EDGE 给实力优势封顶，马再强，每场仍有三成以上看临场（起跑、每一段的发挥、冲刺、被挡、打滑）。
   改了数值必跑 node tools/luck.cjs，两条线：运气占比 ≥30%，最强的马胜率 ≤70%（用户 12-26 定） */
const PX=(()=>{const STP=1/30,V0=23,RAD=60,STR=190,LAP=2*STR+2*Math.PI*RAD,HL=2.5,HW=1.12,EDGE=.0074,DK={1000:1,1200:.90,1600:.83,2000:.77},N=10;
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
/* ---------- 1.5：体力和战术（用户 12-26：不能一直冲，对手的骑手也要有战术）----------
   en 体力 0–1；g 档位 0 省力 1 稳住 2 冲刺。GV 快慢，GD 每米花多少。全程稳住花七成多，剩下的够冲最后两三成；用光了就跑不动，缓过来才能再冲。
   前面 2.5–7 米有马挡风，少花三成。耐力高、骑手精神力高，花得慢。rd 骑手四项 [力量 敏捷 平衡 精神力]，跟场上平均比 */
const GV=[-.015,0,.036],GD=[.35,1,2.55],TAC=["领跑","跟风","匀速","后追","盯人","突袭"],TACD=["开闸就往前抢，领先了再歇","躲在别人后面省力气，最后出来","不急不慢，算好了再冲","前半程攒着，后半程一匹一匹超","盯住最强的，你冲他也冲","跑到一半突然甩开大家"],cl1=x=>x<-1?-1:x>1?1:x,
/* 哪种打法合哪种马：看这匹马自己哪几项突出（跟别的马强弱无关），再加跑法、距离、天气。1 很合适，-1 很别扭。合适的省体力、冲得猛 */
TW=[[.4,0,.6,0],[.4,0,0,.6],[0,.7,0,.3],[.5,.5,0,0],[0,0,.6,.4],[0,.5,.5,0]],
suit=(h,T,K)=>{const w=TW[T],a=(h.sp+h.st+h.ac+h.cn)/4,x=(h.sp*w[0]+h.st*w[1]+h.ac*w[2]+h.cn*w[3]-a)/(4+a*.13);return cl1(x*.8+((h.sty||0)===[0,1,2,3,1,2][T]?.3:0)+(K.d<=1000?[.3,0,-.1,-.4,0,.1]:K.d>=2000?[-.35,.1,.2,.25,0,-.1]:[0,0,0,0,0,0])[T]+[[0,0,0,0,0,0],[.2,-.1,.1,-.25,0,0],[-.4,.4,-.1,.15,.1,0],[0,.1,.1,-.1,.1,-.1],[-.25,.1,.2,.1,0,-.1]][K.wx||0][T])},
bestT=(h,K)=>{let b=0;for(let i=1;i<6;i++)if(suit(h,i,K)>suit(h,b,K))b=i;return b};
function plan(Q,m){const{K,M}=Q,L=K.L,f=m.s/L,can=m.en>=(L-m.s)*m.kd*GD[2]*(1+m.er),A=Q.od,rk=A.indexOf(m),le=A[0],T=m.tc;if(m.ex)return 0;if(can&&f>.45||f>.93)return 2;
 if(T===0)return f<.15?(rk>0||f<.05?2:1):rk===0?(m.s-A[1].s>3?0:1):rk<3&&m.en>(1-f)*.95?2:1;
 if(T===1)return f>.08&&m.df&&le.s-m.s<13?0:1;
 if(T===3)return f>.06&&f<.5&&le.s-m.s<20?0:1;
 if(T===4){let t=Q.hu!=null&&Q.hu!==m.i?M[Q.hu]:le;if(t===m)t=A[1];if(t.g===2&&f>.2&&m.en>(L-m.s)*m.kd*1.15){if(!m.mk&&Q.hu!=null){m.mk=1;Q.ev.push([Q.t,"x_mark",m.i,t.i])}return 2}return t.s-m.s>6||t.s<m.s-1?1:m.df?0:1}
 if(T===5){if(f>m.bk0&&f<m.bk0+.10){if(!m.mk){m.mk=1;Q.ev.push([Q.t,"x_brk",m.i])}return 2}return f>m.bk0&&f<m.bk0+.22?0:1}
 return 1}
/* 人来定档位：一按就由人管，au(…,1) 交回给骑手 */
const gear=(Q,i,g)=>{const m=Q.M[i];if(m.fin)return 0;if(g==null){m.au=1;return 1}if(g===2&&m.ex)return 0;m.au=0;m.g=g;Q.hu=i;return 1};
/* pro 越高，实力越算数、临场起伏越小（决赛的马和骑手发挥稳），但运气仍占三成以上：node tools/final.cjs */
function race(H,seed,K){const r=rng(seed),E=edges(H,K),n=H.length,gate=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=r()*(i+1)|0;[gate[i],gate[j]]=[gate[j],gate[i]]}
 const r4=rng(seed^0x2545f491),avS=H.reduce((a,h)=>a+h.st,0)/n,RD=[0,1,2,3].map(q=>{const L=H.filter(h=>h.rd);return L.length?L.reduce((a,h)=>a+h.rd[q],0)/L.length:0});
 const M=H.map((h,i)=>{const sl=r(),dl=sl<(K.wx===3?.24:.10)?.45+r()*.4:r()*.22;return{i,no:gate[i],s:0,u:1.0+gate[i]*1.35,v:0,e:E[i]*(1+.26*(K.pro||0)),sty:h.sty||0,dl,day:(r()+r()-1)*.0125,kick:(r()+r()-1)*.030,f:0,ft:0,ftm:0,slip:0,blk:0,fin:0,tu:0,ph:0,fx:[],fe:0,ic:"",it:0,lt:-9,pu_:0}});
 M.forEach((m,i)=>{const h=H[i],d=[0,1,2,3].map(q=>h.rd?cl1((h.rd[q]-RD[q])/40):0);m.dp=d[0];m.da=d[1];m.db=d[2];m.dm=d[3];m.dl*=1-.35*d[1];m.en=h.en0==null?1:h.en0;m.g=1;m.ex=0;m.au=1;m.df=0;m.mk=0;m.tc=h.tc!=null?h.tc:[0,1,2,3][h.sty||0];m.su=suit(h,m.tc,K);{const z=1-.09*(K.pro||0);m.day*=z;m.kick*=z}m.er=(r4()+r4()-1)*(.26-.08*d[3])*[1,.85,.65,.45][K.pro||0]-.13;m.bk0=.30+r4()*.26;m.kd=.74/K.L*Math.max(.94,Math.min(1.06,1-.0008*(h.st-avS)*K.d/1400))*(1-.08*m.su)*(1-.08*d[3])*(K.wx===4?1.05:1)*(h.hk||1)});
 const r2=rng(seed^0x1b873593),pl=[];for(let f=.13+r2()*.07;f<.90;f+=.068+r2()*.066)pl.push(f);
 return{K,H,M,od:M.slice(),hu:null,seed,r,r2,r3:rng(seed^0x6c078965),pl,used:{},t:0,rank:[],ev:[],n}}
/* ---------- 1.4：突发状况。每场随机出七到十件，照当时的名次挑马；fx=[还要等几秒, 快慢, 持续几秒]，ic 是头上的图标 ----------
   只影响几秒钟，但足够换好几个名次；谁碰上全看运气 */
const FXK={hare:"野兔",tired:"没劲",fire:"上头",gap:"空档",bump:"相撞",doze:"打盹",spook:"受惊",mud:"糊脸",hat:"丢帽",carrot:"胡萝卜",duel:"较劲",late:"反超"};
function hit(Q,m,fx,ic,push){m.fx=fx.map(a=>a[1]<0?[a[0],a[1]*(1-.35*(m.db||0)),a[2]]:a.slice());m.ic=ic;m.it=fx.reduce((a,b)=>Math.max(a,b[0]+b[2]),0);m.lt=Q.t;if(push)m.pu_=push}
function incident(Q,f){const{M,K,r2:r}=Q,A=M.filter(m=>!m.fin).sort((a,b)=>b.s-a.s),ok=m=>m&&Q.t-m.lt>6,pick=(a,b)=>{const L=A.slice(a,b).filter(ok);return L.length?L[r()*L.length|0]:null},n=A.length;if(n<6)return;
 const W=[["hare",f<.8?1.2:0],["tired",f>.42?1.5:0],["fire",1.7],["gap",1.4],["bump",1.5],["doze",f<.7?1.0:0],["spook",f<.85?1:0],["mud",K.gr||K.wx===1?1.4:.3],["hat",K.wx===2?1.8:.5],["carrot",f<.75?1:0],["duel",f>.35?1.2:0],["late",f>.76?3:0]];/* pro：0 平常 1 正规 2 半决赛 3 决赛。越正规越不会被胡萝卜这种事带跑，决赛完全没有（用户 12-27） */const PS=[1,.75,.3,0][K.pro||0];for(const w of W)if(w[0]==="hare"||w[0]==="doze"||w[0]==="spook"||w[0]==="hat"||w[0]==="carrot")w[1]*=PS;let T=0;for(const w of W){if(Q.used[w[0]])w[1]*=w[0]==="fire"||w[0]==="late"?.5:0;T+=w[1]}
 for(let tr=0;tr<9;tr++){let x=r()*T,k="";for(const w of W){x-=w[1];if(x<0){k=w[0];break}}let a=null,b=null;
  if(k==="hare"){const L=A.slice(0,5).filter(ok).sort((p,q)=>p.u-q.u);a=L[0];if(a){hit(Q,a,[[0,-.115,1.5]],"!",2.6);b=L[1]&&Math.abs(L[1].s-a.s)<6?L[1]:null;if(b)hit(Q,b,[[.25,-.07,1.2]],"!",1.6)}}
  else if(k==="tired"){a=pick(0,2);if(a)hit(Q,a,[[0,-.052,4.2]],"sweat")}
  else if(k==="fire"){a=pick(4,n);if(a)hit(Q,a,[[0,.074,3.8]],"fire")}
  else if(k==="gap"){a=pick(2,7);if(a)hit(Q,a,[[0,.062,3.0]],"up",-2.2)}
  else if(k==="bump"){for(let i=0;i<n-1&&!a;i++)for(let j=i+1;j<n;j++){const p=A[i],q=A[j];if(p.s-q.s<2.6&&Math.abs(p.u-q.u)<2.4&&ok(p)&&ok(q)){a=p;b=q;break}}if(a){const w=r()<.5,x=w?a:b,y=w?b:a;hit(Q,x,[[0,-.085,1.7]],"star",x.u<y.u?-1.2:1.4);hit(Q,y,[[0,-.03,.9]],"star");a=x;b=y}}
  else if(k==="doze"){a=pick(0,n);if(a)hit(Q,a,[[0,-.060,1.9],[2.1,.078,3.2]],"zzz")}
  else if(k==="spook"){a=pick(0,n);if(a)hit(Q,a,[[0,-.075,1.7]],"!",3.0)}
  else if(k==="mud"){a=pick(3,n);if(a)hit(Q,a,[[0,-.050,2.4]],"mud")}
  else if(k==="hat"){a=pick(0,n);if(a)hit(Q,a,[[0,-.050,1.4],[1.6,.052,2.6]],"hat")}
  else if(k==="carrot"){a=pick(0,n);if(a)hit(Q,a,[[0,-.055,1.5],[1.7,.085,3.0]],"carrot",3.2)}
  else if(k==="duel"){a=ok(A[0])?A[0]:null;b=ok(A[1])&&A[0].s-A[1].s<6?A[1]:null;if(a&&b){hit(Q,a,[[0,.030,4]],"fire");hit(Q,b,[[0,.040,4]],"fire")}else a=null}
  else if(k==="late"){a=pick(3,9);if(a)hit(Q,a,[[0,.088,3.4]],"fire")}
  if(a){Q.used[k]=1;Q.ev.push([Q.t,"x_"+k,a.i,b?b.i:-1]);return}}}
/* ---------- 1.4：自己的马有三次选择。p 是把握；最后一样总是稳的，加得少 ---------- */
const ASK=[.22,.52];
function opts(Q,i,k){const h=Q.H[i],mean=q=>Q.H.reduce((a,b)=>a+b[q],0)/Q.n,m_=Q.M[i],p=(q,b,j=0)=>Math.max(.30,Math.min(.82,b+(h[q]-mean(q))/70+(j?.10*[0,m_.da,m_.db,m_.dm][j]:0))),rk=Q.M.filter(m=>m.s>Q.M[i].s).length;
 return k===0?[{k:"in",n:"抢内道",d:"挤到里面，少跑冤枉路",p:p("cn",.54,1)},{k:"out",n:"从外面超",d:"路宽，要花点体力",p:p("sp",.50,1)},{k:"safe",n:"先跟着",d:"不冒险",p:1}]:k===1?[{k:"gap",n:"钻空档",d:"钻过去就能甩开好几匹",p:p("ac",.46,3)},{k:"go",n:"挤开旁边的",d:"硬挤出一条路，别自己先歪了",p:p("st",.54,2)},{k:"safe",n:"喘口气",d:"缓一缓，回一点体力",p:1}]:[{k:"all",n:"全力冲",d:"看谁撑到最后",p:p("st",.55)},{k:"wait",n:"憋住，晚点冲",d:"冲得更猛，可能来不及",p:p("ac",.45)},{k:"safe",n:rk<3?"守住名次":"稳着跑完",d:"不冒险",p:1}]}
function choose(Q,i,k,c){const m=Q.M[i],o=opts(Q,i,k).find(q=>q.k===c);if(!o||m.fin)return null;const w=Q.r3()<o.p;m.lt=Q.t;
 if(c==="safe"){m.en=Math.min(1,m.en+(k===1?.07:.03));return{k:c,ok:1}}m.en=Math.max(.02,m.en-({in:.03,out:.06,gap:.04,go:.05}[c]||0));
 const T={in:[[[0,.050,2.8]],[[0,-.044,2.2]]],out:[[[0,.062,2.9]],[[0,-.042,2.4]]],gap:[[[0,.078,2.8]],[[0,-.064,2.4]]],go:[[[0,.054,3.3]],[[0,.03,1.2],[1.3,-.050,3.2]]],all:[[[0,.058,4.0]],[[0,.03,1.2],[1.3,-.056,3.4]]],wait:[[[1.0,.105,3.0]],[[1.0,-.04,1.6]]]}[c];
 hit(Q,m,T[w?0:1],w?"fire":"sweat",c==="in"?(w?-2.4:.8):c==="out"?2.0:c==="gap"&&w?-1.4:0);return{k:c,ok:w?1:0}}
function step(Q){const{M,K,r}=Q,L=K.L;Q.t+=STP;const t=Q.t;
{let s=0;for(const m of M)if(m.s>s)s=m.s;if(Q.pl.length&&s/L>Q.pl[0]){Q.pl.shift();incident(Q,s/L)}}
 Q.od.sort((a,b)=>(a.fin||999)-(b.fin||999)||b.s-a.s);for(const m of M)if(!m.fin&&t>m.dl){if(m.au&&((Q.st=(Q.st||0)+1)%3===0||m.g===2&&m.ex)){const g=plan(Q,m);if(g===2&&m.g!==2&&!m.gs&&m.s/L>.45){m.gs=1;if(m.s/L<.80)Q.ev.push([t,"x_go",m.i])}m.g=g}
  const dv=m.v*STP;if(m.ex){m.g=0;m.en+=dv*m.kd*.55;if(m.it<=0){m.ic="sweat";m.it=.3}if(m.en>.10)m.ex=0}else{m.en-=dv*m.kd*GD[m.g]*(m.df&&m.g<2?.70:m.df?.85:1);if(m.en<=0){m.en=0;m.ex=1;m.exs=(m.exs||0)+1;if(m.exs===1&&m.s/L<.97)Q.ev.push([t,"x_out",m.i])}}m.gv=(m.gv||0)+((m.ex?-.060:m.g===2?GV[2]*(1+.20*m.dp+.20*m.su):GV[m.g])-(m.gv||0))*.07}
 for(const m of M){if(m.fin){/* 过线后慢慢收 */m.v+=(9-m.v)*.022;m.s+=m.v*STP;continue}
  if(t<m.dl){if(m.dl>.44&&!m.sl){m.sl=1;Q.ev.push([t,"slow",m.i])}continue}
  const f=m.s/L;
  /* 每两三秒重新掷一次这一段的发挥 */if(t>m.ftm){m.ftm=t+2+r()*1.6;const q=r()+r()-1;m.ft=q*.034*(1-.09*(K.pro||0));if(q>.62&&f>.35&&f<.92&&t-(m.kt||-9)>8){m.kt=t;Q.ev.push([t,"hot",m.i])}if(r()<(K.wx===1?.028:.010)*(1-.4*m.db)&&f>.12&&f<.93&&!m.slp){m.slp=1;m.slip=1;Q.ev.push([t,"slip",m.i])}}
  m.f+=(m.ft-m.f)*.05;const P=PACE[m.sty],late=f>.62,go=f>.80;let q=1+m.e+m.day+m.f+(late?P[1]:P[0])*.45+(m.gv||0);if(go)q+=m.kick;if(K.wx===2)q+=m.sty===0?-.0035:m.sty===1?.0015:0;if(K.wx===4&&m.sty===0&&late)q-=.0035;if(K.wx===1&&m.sty===3&&!late)q-=.0012;if(go&&!m.gk){m.gk=1;if(m.kick>.014)Q.ev.push([t,"kick",m.i])}
  {let x=0;for(const a of m.fx){if(a[0]>0)a[0]-=STP;else if(a[2]>0){a[2]-=STP;x+=a[1]}}m.fe+=(x-m.fe)*.16;if(m.it>0)m.it-=STP;q+=m.fe*1.3}
  if(m.slip>0){m.slip-=STP/1.1;q-=.16*m.slip}
  let want=V0*q;const bd=bend(K,m.s);
  /* 前面有没有马挡着；想走哪条道 */let ah=null,ad=9,lf=1,rt=1;m.df=0;for(const o of M){if(o===m)continue;const ds=o.s-m.s,du=o.u-m.u,a=du<0?-du:du;if(a<1.3&&ds>HL&&ds<7)m.df=1;if(a<HW&&ds>0&&ds<HL+2.4&&ds<ad){ad=ds;ah=o}if(ds>-HL*1.15&&ds<HL*1.5){if(du<0&&du>-2*HW)lf=0;if(du>0&&du<2*HW)rt=0}}
  let du=0;if(ah&&ah.v<want+.5){if(lf&&m.u>1.1&&(!rt||m.i%2||bd))du=-1.7;else if(rt&&m.u<15)du=1.9;if(ad<HL+.7){want=Math.min(want,ah.v*.998);m.blk+=STP;if(m.blk>1.4&&!m.bk&&f>.5){m.bk=1;Q.ev.push([t,"block",m.i])}}}else if(lf&&m.u>.95&&t>2.5)du=-(m.u>4?.8:.45);
  if(m.pu_){du=m.pu_>0?(m.u<15?3.0:0):(m.u>1?-2.6:0);m.pu_-=(m.pu_>0?3.0:-2.6)*STP;if(m.pu_*m.pu_<.02)m.pu_=0}m.tu+=(du-m.tu)*.12;m.u+=m.tu*STP;if(m.u<.7)m.u=.7;
  const ac=t<4+m.dl?10+m.e*60+(r()-.5)*2:5;m.v+=Math.max(-7*STP,Math.min(ac*STP,want-m.v));
  /* 外道多跑一点（按三成算，不然外闸没法玩） */m.s+=m.v*STP*(bd?RAD/(RAD+m.u*.3):1)}
 /* 挤在一起：左右分开 */for(let i=0;i<M.length;i++)for(let j=i+1;j<M.length;j++){const a=M[i],b=M[j],ds=a.s-b.s;if(ds>HL||ds<-HL)continue;let du=b.u-a.u;const g=du<0?-du:du;if(g<HW){const p=(HW-g)*.16,sg=du>0||du===0&&i<j?1:-1;a.u=Math.max(.7,a.u-sg*p);b.u=Math.max(.7,b.u+sg*p)}}
 const F=[];for(const m of M)if(!m.fin&&m.s>=L){m.fin=t-(m.s-L)/Math.max(1,m.v);F.push(m)}F.sort((a,b)=>a.fin-b.fin||b.s-a.s);for(const m of F){Q.rank.push(m.i);Q.ev.push([t,"fin",m.i])}}
const DT=V0/17.4/.7,/* 计时牌上的秒数 */clock=x=>x*DT,done=Q=>Q.rank.length>=Q.n||Q.t>200,run=(H,seed,K)=>{const Q=race(H,seed,K);while(!done(Q))step(Q);return Q};
/* 赔率：跑 k 遍数出来的次数 → 冠军、前三赔率，庄家抽一点 */
const od=x=>x>=20?Math.round(x):x>=10?Math.round(x*2)/2:Math.round(x*10)/10;
function price(W,T,k){const n=W.length;return W.map((w,i)=>[Math.max(1.2,Math.min(66,od(.90/((w+k*.012)/(k*(1+.012*n)))))),Math.max(1.05,Math.min(16,od(.88/Math.min(.97,(T[i]+k*.03)/(k*(1+.01*n))))))])}
return{GV,GD,TAC,TACD,TW,suit,bestT,gear,FXK,ASK,opts,choose,STP,V0,RAD,STR,LAP,HL,HW,EDGE,N,FINP,rng,VEN,GRN,WX,DST,STY,WT,AK,WXW,VWX,wl,cupTrack,track,lapPos,bend,power,race,step,run,clock,done,price}})();
if(typeof module!=="undefined")module.exports=PX;
