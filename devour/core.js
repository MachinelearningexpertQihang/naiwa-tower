/* 星空吞噬 · 怎么动、怎么咬、怎么长。画面在 draw.js，这里不碰画布，机器人能单独跑。
   尺寸都用「身位」u（=自己的半径）来算，所以长到多大手感都一样 */
"use strict";
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],cl=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot,TAU=Math.PI*2;
/* 图里脸朝左的，翻过来才对 */
const FACEL=new Set(["dg","dgcc","dgx","dgar","bx","ctw","v_seakeeper","timefrog","mg","dghw"]);
let G=null;const FX={};/* 画面和声音往这里挂：FX.eat FX.bite… */const fx=(k,...a)=>{const f=FX[k];f&&f(...a)};
const ab=k=>G.ab[k]||0,upg=k=>(typeof S!=="undefined"&&S.up&&S.up[k])||0;
const Rof=p=>20*Math.pow(Math.max(p,G.L.p0*.02)/G.L.p0,G.ex),frac=(p=G.p)=>Math.log10(p/G.L.p0)/G.L.lg;
function start(lv,o={}){const L=layer(lv),df=o.df||0;G={lv,L,ex:1.05/L.lg,df,dk:DIF[df][2]+Math.min(5,lv)*.1,p:o.p||L.p0,sp:o.p||L.p0,x:0,y:0,vx:0,vy:0,ix:0,iy:0,face:1,hp:3,mh:(df===2?2:3)+upg("hp"),inv:1.5,sh:0,sht:0,dash:0,dch:1,dcd:0,co:0,ct:0,nh:0,ab:{...(o.ab||{})},E:[],B:[],Z:[],F:[],W:[],O:[],t:0,tt:o.t||0,el:o.el||0,king:null,elite:null,sw:0,sp_t:0,st:"play",stop:0,slow:1,ne:0,rt:{},an:rnd(45,70),tut:o.tut?1:0,hurtN:0,wx:0,wy:0,ps:0,u:20,ag:0};
 G.gl=[1,.46,.52,.45,.42][lv]||.42;G.mh+=ab("heart");G.hp=o.hp?Math.min(o.hp,G.mh):G.mh;G.u=Rof(G.p);for(let i=0;i<16;i++)spawn(1);return G}
const ELF=[.17,.37,.57,.77],KF=.9,SWF=[.1,.42];
function mk(d,p,x,y,o={}){const e={d,p,m:p,x,y,vx:0,vy:0,r:Rof(p),f:Math.random()<.5?1:-1,st:"w",t:rnd(1,3),a:rnd(TAU),b:d.b,nb:0,hx:0,wb:rnd(TAU),z:0,...o};e.s0=e.r;G.E.push(e);return e}
/* 画面外一圈放东西。小的多、大的少；越往后东西越厉害，自己跟着自己长 */
const VW=()=>(FX.view?FX.view():[13,28]);
function spawn(near){const[w,h]=VW(),u=G.u,D=hyp(w,h)*u*.5,K=G.L,q=Math.random();let r=q<.56?rnd(.13,.62):q<.72-.025*Math.min(5,G.lv)?rnd(.62,.96):q<.93?rnd(1.15,2.8):rnd(3,9);if(G.t<4&&near)r=rnd(.12,.6);if(G.tut&&G.tut<5)r=rnd(.12,.62);if(G.king)r=Math.min(r,rnd(.1,.9));
 const p=Math.min(G.p*r,K.p1*.55);let a=rnd(TAU);const m=hyp(G.vx,G.vy);if(m>u&&Math.random()<.6)a=Math.atan2(G.vy,G.vx)+rnd(-1,1);
 const n=K.L.length,i=cl(Math.floor(cl(frac(p),0,.999)*n*.98+rnd(-1.2,1.2)),0,n-1),d=K.L[i],R=Rof(p),ds=near?rnd(4.5*u,D):D+R*1.6+rnd(0,3*u);const e=mk(d,p,G.x+Math.cos(a)*ds,G.y+Math.sin(a)*ds);
 /* 大的有时两只掐在一起：等它们两败俱伤去捡漏 */if(!near&&r>1.1&&d.b===2&&Math.random()<.16&&!G.tut){const e2=mk(pick(K.L.filter(q=>q.b===2)),p*rnd(.85,1.1),e.x+e.r*1.7,e.y);e.st=e2.st="duel";e.o=e2;e2.o=e;e.f=1;e2.f=-1;e.t=e2.t=rnd(5,9)}return e}
function gain(v,quiet){if(G.king&&!G.king.low&&G.p>G.king.p0*(.7-.06*Math.min(5,G.lv)))v*=.12;v*=G.gl*(1+.12*ab("gut")+.04*upg("eat"));G.p=Math.min(G.p+v,G.L.p1*1.0001);if(!quiet)G.ps=1}
function devour(e){const r=e.m/G.p,big=r>.5||e.el||e.kg;G.E.splice(G.E.indexOf(e),1);if(e.o&&e.o.o===e)e.o.o=null;G.W.push({e,t:0,T:big?.26:.17});G.co++;G.ct=2.2;G.ne++;G.nh++;const c=1+Math.min(.5,G.co*.01)*(1+.6*ab("greed"));gain(Math.max(e.p,e.m*.5)*.14*c);if(ab("heal")&&G.nh>=[0,42,32,24][ab("heal")]){G.nh=0;if(G.hp<G.mh){G.hp++;fx("heal")}}fx("eat",e,big);if(e.el){G.elite=null;G.el++;fx("elite",e)}}
function hurt(e){if(G.inv>0||G.dash>0||G.st!=="play")return;if(G.sh){G.sh=0;G.sht=[0,24,18,13][ab("shell")];G.inv=.9;fx("shell");return}
 G.hp--;G.inv=1.6;G.hurtN++;G.co=0;const l=G.p*.08;if(G.p-l>G.L.p0){G.p-=l;for(let i=0;i<7;i++){const a=rnd(TAU);orb(G.x,G.y,l*.09,a,rnd(8,14))}}const a=e?Math.atan2(G.y-e.y,G.x-e.x):rnd(TAU);G.kx=Math.cos(a)*16;G.ky=Math.sin(a)*16;G.kt=.2;if(ab("ice")){for(const q of G.E)if(hyp(q.x-G.x,q.y-G.y)<(4+2*ab("ice"))*G.u+q.r&&!q.kg)dizzy(q,1.2+.6*ab("ice"));fx("ice")}
 fx("hurt",e);if(G.hp<=0){G.st="dead";G.dt=0;fx("dead",e)}}
const orb=(x,y,p,a,v)=>G.O.push({x,y,p,vx:Math.cos(a)*v*G.u,vy:Math.sin(a)*v*G.u,t:0});
function dizzy(e,t){if(e.st==="fly")e.z=0;e.st="dz";e.t=t;e.vx=e.vy=0;e.q=null;fx("dizzy",e)}
/* 从比自己大的身上咬一块下来 */
function shave(e,v,how){if(e.done)return;const was=e.p>=G.p;e.p-=v;e.hx=1;const g=v*(e.kg?.2:.17);if(how==="bite"){const n=e.kg?6:4;for(let i=0;i<n;i++)orb(e.x+rnd(-1,1)*e.r*.6,e.y+rnd(-1,1)*e.r*.6,g/n,rnd(TAU),rnd(5,11))}else gain(g,1);
 if(e.kg){const f=e.p/e.p0;if(f<.82&&!e.ph){e.ph=1;fx("rage",e,1)}else if(f<.66&&e.ph<2){e.ph=2;fx("rage",e,2)}}
 if(was&&e.p<G.p)flip(e);e.p=Math.max(e.p,G.p*.05)}
/* 反超：它的数字掉到比你小了 */
function flip(e){if(e.low)return;{e.low=1;e.z=0;if(e.kg){e.p=Math.min(e.p,G.p*.93);e.st="kneel";e.vx=e.vy=0;e.q=null;G.B.length=0;G.Z=G.Z.filter(z=>z.ok)}else if(e.st!=="dz")dizzy(e,1.4);fx("flip",e)}}
function bite(e){if(e.nb>0)return;const f=(1+.34*ab("fang")+.1*upg("bite")),v=(e.kg?[.026,.02,.016,.0135,.0115][Math.min(4,G.lv)]*e.p0:e.el?(.13-.011*Math.min(5,G.lv))*e.m:.17*e.m)*f;e.nb=e.st==="dz"?e.kg?.4:.3:.55;shave(e,v,"bite");if(ab("venom")&&!e.done)e.vn=4;G.co++;G.ct=2.2;G.inv=Math.max(G.inv,.3);const a=Math.atan2(G.y-e.y,G.x-e.x);G.kx=Math.cos(a)*7;G.ky=Math.sin(a)*7;G.kt=.09;if(e.st==="w"||e.st==="cd"){e.st="cd";e.t=.5;e.tf=1}fx("bite",e,v)}
const near=(e,k=1)=>hyp(e.x-G.x,e.y-G.y)-e.r-G.u*k;
/* 从后面、或者它晕着的时候，才咬得到大的 */
const behind=e=>(G.x-e.x)*e.f<-e.r*.12;
function touch(e){if(e.z>.6*G.u)return;const reach=1+.22*ab("mouth"),d=hyp(e.x-G.x,e.y-G.y),small=e.p<=G.p*1.0005;if(d>e.r*.82+G.u*(small?reach:.8))return;
 if(e.kg){if(e.st==="kneel"){e.done=1;G.st="win";G.dt=0;fx("king",e);return}}else if(small)return devour(e);
 if(e.st==="dz"||behind(e)&&e.st!=="rush")return bite(e);if(e.st==="sleep")return bite(e);
 if(G.dash>0){/* 撞在脸上：弹开，不掉血 */const a=Math.atan2(G.y-e.y,G.x-e.x);G.dash=0;G.inv=Math.max(G.inv,.45);G.kx=Math.cos(a)*15;G.ky=Math.sin(a)*15;G.kt=.16;fx("clang",e);return}
 if(e.b>0)hurt(e);else bite(e)}
function dashGo(){if(G.st!=="play"||G.dash>0||G.dch<1)return false;const m=hyp(G.ix,G.iy);let a=m>.1?Math.atan2(G.iy,G.ix):G.face>0?0:Math.PI;G.dch--;G.dash=.24;G.da=a;G.inv=Math.max(G.inv,.26+.3*ab("ghost"));fx("dash",a);
 if(ab("bolt")){const L=G.E.filter(e=>near(e)<8*G.u&&e.st!=="kneel").sort((a,b)=>near(a)-near(b)).slice(0,1+ab("bolt"));for(const e of L){fx("bolt",e);if(e.p<=G.p){e.x+=(G.x-e.x)*.5;e.y+=(G.y-e.y)*.5;dizzy(e,1)}else{shave(e,(e.kg?.008:.05)*e.m*(1+.3*ab("bolt")),"bolt")}}}return true}
/* ---------- 招式：先亮出来，再打 ---------- */
const lead=t=>[G.x+G.vx*t*.55,G.y+G.vy*t*.55];
const shot=(x,y,a,v,r=.42,o={})=>G.B.push({x,y,vx:Math.cos(a)*v*G.u,vy:Math.sin(a)*v*G.u,r:r*G.u,t:o.t||5,c:o.c||0});
const ATK={
 dash(e){e.n=1+(e.ph||0)+(e.el&&G.el>1?1:0);e.st="aim";e.t=.6;e.dl=1},
 jump(e){const[x,y]=lead(.8);e.st="fly";e.t=e.T=.85;e.jx=e.x;e.jy=e.y;e.tx=x;e.ty=y;e.n=(e.ph||0);G.Z.push({k:"c",x,y,r:Math.min(e.r*.6,1.1*G.u)+2.6*G.u,t:.85,T:.85,o:e,hit:1});fx("jump",e)},
 ring(e){e.st="cast";e.t=1.1;e.q={k:"ring",n:0,m:1+(e.ph||0),t:.55}},
 fan(e){e.st="cast";e.t=1.2;e.q={k:"fan",n:0,m:2+(e.ph||0),t:.5}},
 spiral(e){e.st="cast";e.t=2.3;e.q={k:"spiral",n:0,m:26+8*(e.ph||0),t:.5,a:rnd(TAU)}},
 rain(e){e.st="cast";e.t=1.7;e.q={k:"rain",n:0,m:6+3*(e.ph||0),t:.2}},
 beam(e){e.st="cast";e.t=1.9;e.q={k:"beam",n:0,m:1+(e.ph?1:0),t:.25}},
 pull(e){e.st="cast";e.t=2.2;e.pl=1.6;fx("pull",e)},
 summon(e){e.st="cast";e.t=1;const n=5+(e.ph||0);for(let i=0;i<n;i++){const a=i/n*TAU,L=G.L.L.filter(d=>d.b),d=L[i%Math.min(4,L.length)];const c=mk(d,G.p*rnd(.25,.6),e.x+Math.cos(a)*(e.r+1.4*G.u),e.y+Math.sin(a)*(e.r+1.4*G.u));c.st="cd";c.t=.6}fx("summon",e)}};
function cast(e,dt){const q=e.q;if(e.pl>0){e.pl-=dt;const a=Math.atan2(e.y-G.y,e.x-G.x),d=near(e);if(d>0&&d<13*G.u){G.x+=Math.cos(a)*4.3*G.u*dt;G.y+=Math.sin(a)*4.3*G.u*dt}if(e.pl<=0){ringShot(e,14);fx("ring",e)}}
 if(!q)return;q.t-=dt;if(q.t>0||q.n>=q.m)return;const u=G.u,a=Math.atan2(G.y-e.y,G.x-e.x);q.n++;
 if(q.k==="ring"){ringShot(e,12+2*(e.ph||0),q.n%2*.26);q.t=.6;e.t=Math.max(e.t,.7);fx("ring",e)}
 else if(q.k==="fan"){for(let i=-2;i<=2;i++)shot(e.x,e.y,a+i*.24,7.5);q.t=.5;e.t=Math.max(e.t,.6);fx("shoot",e)}
 else if(q.k==="spiral"){q.a+=.52;shot(e.x,e.y,q.a,5.2,.4);if(e.kg)shot(e.x,e.y,q.a+Math.PI,5.2,.4);q.t=.065;if(q.n%4===0)fx("shoot",e)}
 else if(q.k==="rain"){const[x,y]=lead(.7),f=q.n%3===1?0:1;G.Z.push({k:"c",x:x+rnd(-4.5,4.5)*u*f,y:y+rnd(-5,5)*u*f,r:1.75*u,t:.95,T:.95,hit:1,m:1});q.t=.17}
 else if(q.k==="beam"){G.Z.push({k:"l",x:e.x,y:e.y,a,w:1.15*u,l:26*u,t:.8,T:.8,o:e,hit:1});e.f=Math.cos(a)>=0?1:-1;q.t=.95;fx("aim",e)}}
const ringShot=(e,n,o=0)=>{for(let i=0;i<n;i++)shot(e.x+Math.cos(i/n*TAU+o)*e.r*.5,e.y+Math.sin(i/n*TAU+o)*e.r*.5,i/n*TAU+o,5.6)};
function boss(e,dt){const d=near(e),u=G.u,a=Math.atan2(G.y-e.y,G.x-e.x);
 if(e.st==="kneel"){e.f=G.x>e.x?1:-1;return}
 if(e.st==="w"||e.st==="cd"){e.t-=dt;const far=d>9*u;if(e.st==="cd"&&e.t<=0){e.st="w";e.t=e.kg?.5:.9}if(e.st==="w"){if(!e.tf||(e.tft=(e.tft||0)+dt)>.35){e.f=G.x>e.x?1:-1;e.tf=0;e.tft=0}const v=(far?9:e.kg?2.6:2.2)*u;if(d>1.4*u){e.x+=Math.cos(a)*v*dt;e.y+=Math.sin(a)*v*dt}
   if(e.t<=0&&d<11*u){const L=e.kg?G.L.ka:e.d.a;e.ai=((e.ai===undefined?-1:e.ai)+1)%L.length;ATK[L[e.ai]](e);e.f=G.x>e.x?1:-1}}return}
 if(e.st==="cast"){e.t-=dt;cast(e,dt);if(e.t<=0)dizzy(e,e.kg?2-.25*(e.ph||0):2);return}
 if(e.st==="fly"){e.t-=dt;const k=1-Math.max(0,e.t)/e.T;e.x=e.jx+(e.tx-e.jx)*k;e.y=e.jy+(e.ty-e.jy)*k;e.z=Math.sin(k*Math.PI)*5*u;if(e.t<=0){e.z=0;fx("slam",e);if(e.kg&&e.ph)ringShot(e,10+4*e.ph);if(e.n>0){e.n--;const n=e.n;ATK.jump(e);e.n=n;e.t=e.T=.7}else dizzy(e,e.kg?1.9:2.1)}return}
 mob(e,dt)}
/* ---------- 普通的：小的见你就跑，大的盯上你就冲，冲完晕一下 ---------- */
function mob(e,dt){const u=G.u,d=near(e),a=Math.atan2(G.y-e.y,G.x-e.x),sm=e.p<=G.p;e.t-=dt;let v=0,w=e.a;const sp=(sm&&ab("aura")&&d<5.5*u?[1,.65,.45,.28][ab("aura")]:1)*(G.dk>1?1.08:1);
 switch(e.st){
 case"dz":if(e.t<=0){e.st="cd";e.t=.7}return;
 case"cd":if(e.t<=0){e.st="w";e.t=rnd(.8,2)}break;
 case"duel":if(!e.o||e.o.st!=="duel"){e.o=null;e.st="cd";e.t=1;break}e.wb+=dt*9;if((e.dk=(e.dk||0)-dt)<=0){e.dk=.45;e.p*=.955;e.hx=1;if(d<14*u)fx("clash",e)}if(e.p<e.m*.52||e.t<=0){const o=e.o;e.o=o.o=null;dizzy(e,3);dizzy(o,3)}return;
 case"aim":{e.f=G.x>e.x?1:-1;if(e.t>.18)e.ra=a;if(e.t<=0){e.st="rush";e.t=e.kg||e.el?.62:.5;fx("rush",e)}return}
 case"rush":{const rv=(e.kg||e.el?17:14.5)*u*Math.min(1.15,G.dk*.95+.05);e.x+=Math.cos(e.ra)*rv*dt;e.y+=Math.sin(e.ra)*rv*dt;e.f=Math.cos(e.ra)>=0?1:-1;/* 一路上挡道的小的，它顺嘴吃了 */if(!e.el&&!e.kg)for(const q of G.E)if(q!==e&&!q.el&&!q.kg&&q.p<e.p*.4&&hyp(q.x-e.x,q.y-e.y)<e.r+q.r*.5){G.E.splice(G.E.indexOf(q),1);fx("npc",q,e);break}
  if(e.t<=0){if((e.kg||e.el)&&--e.n>0){e.st="aim";e.t=.42}else dizzy(e,e.kg?1.8:e.el?1.8:1.35)}return}}
 if(!e.b){v=.35;e.a+=dt*.2}else if(sm){if(d<(e.b===2?4.6:5.6)*u){w=a+Math.PI+Math.sin(G.t*3+e.wb)*.5;v=e.b===2?4.4:4.9;e.run=1}else{v=1.3;e.run=0;if(Math.random()<dt*.5)e.a=rnd(TAU);w=e.a}}
 else{const mx=2+(G.lv>0)+(G.lv>2)+G.df;if(e.st==="w"&&e.t<=0&&d<7.5*u&&G.ag<mx&&!G.tutLock&&e.p<G.p*14){e.st="aim";e.t=.72/G.dk+.1;e.ra=a;e.dl=1;fx("aim",e);return}if(d<9.5*u&&d>2*u){w=a;v=2.7*G.dk}else{v=1.1;if(Math.random()<dt*.4)e.a=rnd(TAU);w=e.a}}
 v*=u*sp;e.x+=Math.cos(w)*v*dt;e.y+=Math.sin(w)*v*dt;if(v>.6*u&&Math.abs(Math.cos(w))>.25&&!(e.tf&&e.st==="cd"))e.f=Math.cos(w)>0?1:-1;e.mv=v/u}
/* ---------- 头目、首领、巨兽过境 ---------- */
function bigs(){const f=frac(),u=G.u,[w,h]=VW();if(G.king||G.st!=="play")return;
 if(!G.elite&&G.el<4&&f>=ELF[G.el]){const d=G.L.E[G.el],a=rnd(TAU),D=hyp(w,h)*.42*u;const e=mk({...d,b:2},Math.min(G.p*(1.55+.12*G.el),G.L.p1*.8),G.x+Math.cos(a)*D,G.y+Math.sin(a)*D*.7,{el:1,st:"cd",t:1.6});G.elite=e;fx("boss",e);return}
 if(!G.elite&&G.el>=4&&f>=KF){const a=rnd(-.6,.6),D=h*.45*u;for(const e of G.E)if(e.p>G.p&&!e.kg)e.out=1;const e=mk({i:"k_"+G.L.king,n:G.L.kn,b:2},G.L.p1,G.x+Math.sin(a)*D*.4,G.y-D,{kg:1,st:"cd",t:2.4});e.p0=G.L.p1;G.king=e;fx("boss",e);return}
 if(G.sw<2&&f>=SWF[G.sw]&&!G.elite){G.sw++;if(G.lv===0){fx("shade");return}const R=Rof(G.L.p1)*.62,hz=Math.random()<.5,s=Math.random()<.5?1:-1,o=R*.55*(Math.random()<.5?1:-1);G.Z.push({k:"s",hz,s,x:G.x+(hz?0:o),y:G.y+(hz?o:0),w:R,t:2.5,T:2.5,L:hyp(w,h)*u*.5+R*1.8,g:0});fx("sweep")}}
function zones(dt){const u=G.u;for(let i=G.Z.length-1;i>=0;i--){const z=G.Z[i];z.t-=dt;
  if(z.k==="s"){if(z.t<=0){z.g+=dt/1.15;const c=-z.L+z.g*2*z.L;z.px=z.hz?z.x+c*z.s:z.x;z.py=z.hz?z.y:z.y+c*z.s;const d=hyp(G.x-z.px,G.y-z.py);if(d<z.w*1.0)hurt({x:z.hz?G.x:z.x,y:z.hz?z.y:G.y});for(let j=G.E.length-1;j>=0;j--){const e=G.E[j];if(!e.el&&!e.kg&&hyp(e.x-z.px,e.y-z.py)<z.w){G.E.splice(j,1);fx("npc",e,{x:z.px,y:z.py})}}if(z.g>=1)G.Z.splice(i,1)}continue}
  if(z.k==="l"&&z.o&&z.t>.2){z.x=z.o.x;z.y=z.o.y;if(z.t>.35)z.a+=cl(((Math.atan2(G.y-z.y,G.x-z.x)-z.a+9*Math.PI)%TAU)-Math.PI,-1.3*dt,1.3*dt)}
  if(z.t<=0){if(!z.on){z.on=1;fx(z.k==="l"?"beam":"boom",z)}const live=z.t>-(z.k==="l"?.32:.12);if(live&&z.hit){if(z.k==="c"&&hyp(G.x-z.x,G.y-z.y)<z.r+u*.35)hurt(z);if(z.k==="l"){const c=Math.cos(z.a),s=Math.sin(z.a),q=(G.x-z.x)*c+(G.y-z.y)*s,n=Math.abs((G.y-z.y)*c-(G.x-z.x)*s);if(q>0&&n<z.w*.75+u*.5)hurt({x:G.x-(G.y-z.y>0?-s:s)*1,y:G.y-1})}}if(z.t<-.4)G.Z.splice(i,1)}}}
function abil(dt){const u=G.u,T=G.rt,tk=(k,s)=>{T[k]=(T[k]===undefined?s:T[k])-dt;if(T[k]<=0){T[k]=s;return 1}};
 if(ab("tongue")&&tk("tg",[0,1.7,1.2,.8][ab("tongue")])){const e=G.E.filter(e=>e.p<=G.p&&!e.kg&&!e.tk&&near(e)<(5+ab("tongue"))*u).sort((a,b)=>b.p-a.p)[0];if(e){e.tk=1;fx("tongue",e)}}
 if(ab("fire")&&hyp(G.vx,G.vy)>2*u&&tk("fi",.16))G.F.push({x:G.x-G.face*u*.4,y:G.y+u*.5,t:1.6+.5*ab("fire")});for(let i=G.F.length-1;i>=0;i--)if((G.F[i].t-=dt)<=0)G.F.splice(i,1);
 if(ab("fire")&&tk("fh",.35))for(const e of G.E)if(e.p>G.p&&e.st!=="kneel"&&!e.done&&G.F.some(f=>hyp(f.x-e.x,f.y-e.y)<e.r+u*.5)){shave(e,e.m*(e.kg?.0035:.022)*ab("fire"),"fire");fx("burn",e)}
 if(tk("vn",.5))for(const e of G.E)if(e.vn>0){e.vn-=.5;if(e.p>G.p)shave(e,e.m*(e.kg?.002:.012)*ab("venom"),"venom")}
 if(ab("shell")&&!G.sh){G.sht-=dt;if(G.sht<=0){G.sh=1;fx("shup")}}
 if(ab("grav"))for(const e of G.E)if(e.p<=G.p&&!e.kg&&near(e)<(3.5+1.5*ab("grav"))*u){const a=Math.atan2(G.y-e.y,G.x-e.x),v=(1.2+1.2*ab("grav"))*u*dt;e.x+=Math.cos(a)*v;e.y+=Math.sin(a)*v}
 const n=ab("clone");if(n){G.cn=G.cn||[];while(G.cn.length<n)G.cn.push({x:G.x,y:G.y,t:0});G.cn.forEach((c,i)=>{c.t-=dt;if(!c.e||!G.E.includes(c.e)||near(c.e)>9*u)c.e=c.t<=0?G.E.filter(e=>near(e)<7*u&&e.st!=="kneel"&&(e.p<=G.p||e.st==="dz")).sort((a,b)=>hyp(a.x-c.x,a.y-c.y)-hyp(b.x-c.x,b.y-c.y))[i]:null;const a=G.t*1.6+i*TAU/n,tx=c.e?c.e.x:G.x+Math.cos(a)*2*u,ty=c.e?c.e.y:G.y+Math.sin(a)*1.6*u,d=hyp(tx-c.x,ty-c.y),v=Math.min(d,11*u*dt);if(d>1){c.x+=(tx-c.x)/d*v;c.y+=(ty-c.y)/d*v;c.f=tx>c.x?1:-1}if(c.e&&d<c.e.r+u*.4){if(c.e.p<=G.p&&!c.e.kg)devour(c.e);else if(c.e.st!=="kneel"){shave(c.e,c.e.m*(c.e.kg?.004:.03),"clone");fx("nip",c.e)}c.e=null;c.t=.5}})}
 const k=ab("ring");if(k&&tk("rg",.12))for(let i=0;i<k+1;i++){const a=G.t*3.4+i*TAU/(k+1),x=G.x+Math.cos(a)*2.5*u,y=G.y+Math.sin(a)*2.5*u;for(const e of[...G.E]){if(e.st==="kneel"||hyp(e.x-x,e.y-y)>e.r+u*.35)continue;if(e.p<=G.p&&!e.kg)devour(e);else if(!(e.rh>G.t)){e.rh=G.t+.5;shave(e,e.m*(e.kg?.004:.025),"ring");fx("nip",e)}}}
 if(ab("roar")&&tk("ro",[0,14,11,8][ab("roar")])){for(const e of G.E)if(near(e)<8*u&&e.st!=="kneel"&&e.st!=="fly")if(!e.kg)dizzy(e,1.4);fx("roar")}
 if(ab("ice")&&tk("ic",11-2*ab("ice"))){for(const e of G.E)if(!e.kg&&near(e)<(2.6+ab("ice")*.8)*u)dizzy(e,1.2);fx("ice")}}
function step(dt){if(!G)return;if(G.st==="dead"||G.st==="win"){G.dt+=dt;return}if(G.st!=="play")return;if(G.stop>0){G.stop-=dt;return}
 G.t+=dt;G.tt+=dt;G.inv-=dt;G.ps*=.9;const u=G.u=G.u+(Rof(G.p)-G.u)*Math.min(1,dt*5);if((G.ct-=dt)<=0)G.co=0;
 const mx=1+ab("pounce");if(G.dch<mx){G.dcd-=dt;if(G.dcd<=0){G.dch++;G.dcd=1.25*(1-.05*upg("cd"))}}else G.dcd=1.25*(1-.05*upg("cd"));
 /* 自己 */const m=hyp(G.ix,G.iy),sp=7.4*u*(1+.08*ab("leg")+.02*upg("spd"));let tx=m>.08?G.ix/Math.max(1,m)*sp:0,ty=m>.08?G.iy/Math.max(1,m)*sp:0;const k=Math.min(1,dt*11);G.vx+=(tx-G.vx)*k;G.vy+=(ty-G.vy)*k;
 if(G.dash>0){G.dash-=dt;G.x+=Math.cos(G.da)*23*u*dt;G.y+=Math.sin(G.da)*23*u*dt}else{G.x+=G.vx*dt;G.y+=G.vy*dt}if(G.kt>0){G.kt-=dt;G.x+=G.kx*u*dt;G.y+=G.ky*u*dt}if(Math.abs(G.vx)>.6*u)G.face=G.vx>0?1:-1;
 G.ag=0;for(const e of G.E)if(e.st==="aim"||e.st==="rush")G.ag++;
 const[w,h]=VW(),far=hyp(w,h)*u*.5;for(let i=G.E.length-1;i>=0;i--){const e=G.E[i];if(!e)continue;e.r+=((e.kg?Math.max(Rof(e.p0),2.7*u):e.el?Math.max(Rof(Math.max(e.p,e.m*.6)),1.55*u):Rof(Math.max(e.p,e.m*.6)))-e.r)*Math.min(1,dt*4);e.nb-=dt;e.hx*=.88;if((e.kg||e.el)&&!e.low&&e.p<G.p)flip(e);if(e.tk){const a=Math.atan2(G.y-e.y,G.x-e.x);e.x+=Math.cos(a)*24*u*dt;e.y+=Math.sin(a)*24*u*dt}else if(e.el||e.kg)boss(e,dt);else mob(e,dt);const d=near(e);if(!e.el&&!e.kg&&(d>far*1.5+e.r||e.out&&d>far))G.E.splice(i,1);else touch(e);if(G.st!=="play")return}
 /* 太挤了就推开一点 */for(let i=0;i<G.E.length;i++){const e=G.E[i],o=G.E[(i+1+(G.t*60|0))%G.E.length];if(o&&o!==e&&e.st!=="duel"&&o.st!=="duel"){const dx=e.x-o.x,dy=e.y-o.y,d=hyp(dx,dy)||1,q=(e.r+o.r)*.8-d;if(q>0&&!e.kg&&!e.el){e.x+=dx/d*q*.3;e.y+=dy/d*q*.3}}}
 for(let i=G.W.length-1;i>=0;i--){const q=G.W[i];q.t+=dt;if(q.t>=q.T){G.W.splice(i,1);fx("gulp",q.e)}}
 for(let i=G.O.length-1;i>=0;i--){const o=G.O[i];o.t+=dt;const d=hyp(o.x-G.x,o.y-G.y);if(o.t>.35){const v=(6+o.t*14)*u;o.vx=(G.x-o.x)/d*v;o.vy=(G.y-o.y)/d*v}else{o.vx*=.93;o.vy*=.93}o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.t>.35&&d<u*.8){gain(o.p,1);G.O.splice(i,1);fx("orb")}}
 for(let i=G.B.length-1;i>=0;i--){const b=G.B[i];b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const d=hyp(b.x-G.x,b.y-G.y);if(b.t<=0||d>far*1.6){G.B.splice(i,1);continue}if(d<b.r+u*.55){if(G.dash>0&&ab("gulp")){G.B.splice(i,1);gain(G.p*.004,1);fx("orb");continue}if(G.dash>0||G.inv>0)continue;G.B.splice(i,1);hurt(b);if(G.st!=="play")return}}
 zones(dt);if(G.st!=="play")return;abil(dt);bigs();G.E.sort((a,b)=>a.y-b.y);
 if((G.an-=dt)<=0){G.an=rnd(55,85)*(1-.15*upg("an"));if(G.hp<G.mh&&!G.andi){const a=rnd(TAU);G.andi={x:G.x+Math.cos(a)*far*.9,y:G.y+Math.sin(a)*far*.9,t:16};fx("andi")}else G.an=8}
 if(G.andi){const q=G.andi;q.t-=dt;const a=Math.atan2(G.y-q.y,G.x-q.x),d=hyp(q.x-G.x,q.y-G.y);if(d>3*u){q.x+=Math.cos(a)*3*u*dt;q.y+=Math.sin(a)*3*u*dt}if(d<1.8*u){G.andi=null;G.hp=Math.min(G.mh,G.hp+1);fx("heal",1)}else if(q.t<=0)G.andi=null}
 if((G.sp_t-=dt)<=0){G.sp_t=.12;const n=G.E.length,cap=(G.king?13:G.elite?18:25);if(n<cap)spawn();
  /* 附近没有能吃的，就放一只到眼前，别让人干跑 */if(!G.E.some(e=>e.p<=G.p&&near(e)<far*.95)&&n<cap+4)for(let i=0;i<2;i++){const a=rnd(TAU),d=pick(G.L.L.slice(0,Math.max(2,Math.ceil(cl(frac(),.1,1)*G.L.L.length))));mk(d,G.p*rnd(.2,.55),G.x+Math.cos(a)*far*.95,G.y+Math.sin(a)*far*.95)}}}
if(typeof module!=="undefined")module.exports={start,step,ATK};
