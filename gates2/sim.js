/* ===================== 奶蛙数字门 2 · 玩法核心（不碰画面，node 里也能跑） =====================
   坐标：x 往右，z 往前（大炮在 z≈2.5，红蛙从 z≈80 往下走）。左边平台 x<-1.2，右边通道 x -0.5~5.5。 */
(function(root){
const FCAP=2600,ECAP=3600,LC=2.5,LH=3,LZ=17,FZ=46,TOP=84,ITX=-3.7,ITZ=21,CX0=-5.2,CX1=5;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
/* 大炮：r 每秒几发 s 每发几只 */
const TIER=[{n:"单管炮",r:4,s:1},{n:"双管炮",r:4.6,s:2},{n:"四管炮",r:5,s:4},{n:"九管炮",r:5,s:9},{n:"黄金巨炮",r:6,s:16}];
const GN=[2,3,5,9,20,50,99];
/* 红蛙：hp 血 s 大小 v 速度 d 漏过去扣几点城墙 row 图集第几行 */
const ET=[{n:"红蛙",hp:1,s:1,v:1,d:1,row:9},{n:"疾跑蛙",hp:2,s:.95,v:1.55,d:1,row:10},{n:"牛角蛙",hp:14,s:1.5,v:.9,d:3,row:11},{n:"铁甲蛙",hp:45,s:1.8,v:.75,d:5,row:12},
 /* 精英（1.4.0）：第 1 关就有。血按当时的兵力算，见 elite() */{n:"冲锋蛙",hp:1,s:2.5,v:1,d:6,row:13,el:1,m:2.6,say:"走走停停，突然冲过来"},{n:"战鼓蛙",hp:1,s:2.5,v:.95,d:6,row:14,el:1,m:3,say:"旁边的红蛙跑得更快"},{n:"蛙妈妈",hp:1,s:2.7,v:.9,d:6,row:15,el:1,m:3,say:"打倒了会蹦出一窝"},{n:"铁壁蛙",hp:1,s:2.9,v:.8,d:8,row:16,el:1,m:5.2,say:"特别能扛"}];
/* 出战奶蛙 */
const HERO={
 naiwa:{n:"奶蛙",row:0,c:0,d:"稳稳当当，没有短板"},
 mint:{n:"薄荷蛙",row:1,c:300,lv:3,d:"跑得快三成",v:1.3},
 berry:{n:"草莓蛙",row:2,c:600,lv:6,d:"两成机会一只变两只",tw:.2},
 ice:{n:"冰原蛙",row:3,c:1000,lv:10,d:"红蛙大军慢一成五",sl:.85},
 kungfu:{n:"功夫蛙",row:5,c:1500,lv:14,d:"打左边道具快一半",it:1.5},
 coco:{n:"巨无霸",row:4,c:2200,lv:18,d:"一只顶两只半，射得慢三成",w:2.5,r:.7},
 ninja:{n:"影子蛙",row:6,c:3000,lv:24,d:"打大块头伤害翻倍",big:2},
 andi:{n:"安迪",row:8,c:4000,lv:30,d:"每 6 秒修 1 点城墙",heal:6},
 gold:{n:"金奶蛙",row:7,c:6000,lv:36,d:"奶币多六成，力气多两成",w:1.2,coin:1.6}};
const UP={rate:{n:"炮速",d:"射得更快",k:.05,t:v=>"+"+Math.round(v*5)+"%"},pow:{n:"力气",d:"每只奶蛙更能打",k:.1,t:v=>"+"+v*10+"%"},wall:{n:"城墙",d:"多扛几下",k:4,t:v=>"+"+v*4},pick:{n:"开箱手",d:"左边道具更快打开",k:.06,t:v=>"+"+Math.round(v*6)+"%"},coin:{n:"生意经",d:"过关奶币更多",k:.1,t:v=>"+"+v*10+"%"}},UPMAX=12,upCost=l=>Math.round(60*Math.pow(1.42,l)/10)*10;
const WORLD=[{n:"熔岩峡谷",bg:"lava",mu:"lava",boss:"赤纹将军",bi:"general"},{n:"云上古道",bg:"sky",mu:"sky",boss:"礼帽先生",bi:"hat"},{n:"冰封长桥",bg:"ice",mu:"ice",boss:"霜晶",bi:"frost"},{n:"雾沼栈道",bg:"swamp",mu:"desert",boss:"骸骨主教",bi:"bishop"},{n:"魔王大殿",bg:"throne",mu:"final",boss:"奶蛙大魔王",bi:"king"}],PER=8,LVN=WORLD.length*PER;
const zc=z=>z<FZ?LC:LC-(z-FZ)*.03,zh=z=>z<FZ?LH:LH+(z-FZ)*.42;
function seeded(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* 每关：红蛙每秒多少血（从 a 涨到 b）、多长时间、门、左边道具顺序 */
/* 1.4.0：红蛙快了七成，兵力也多一些 */const PR=1,SPD=1.6,ez=i=>Math.max(.7,(i<2?1.7:i<3?1.5:1.05)-Math.max(0,i-3)*.007)*(i>2&&i%8%3===0?.74:i%8===7||i>2&&i%8%3===2?.86:1);/* 后面的关本来就紧，提速以后兵力往回收 */
function level(i){const w=i/PER|0,k=i%PER,boss=k===PER-1,T=50+Math.min(34,i*1.1)+(boss?8:0);
 const a=(11+i*1.35)*ez(i),b=(36+i*6.4)*ez(i)*Math.pow(1.094,i);
 const m=1+i*.02,I=[["gun",14],["gate",34],["gun",80],["bomb",70],["gate",170],["gun",330],["ice",260],["gate",620],["giant",800],["gun",1500],["gate",2400],["bomb",1600],["gate",5200],["gate",9000]].map(q=>[q[0],Math.round(q[1]*m)]);
 if(i%3===1){const t=I[1];I[1]=[I[2][0],I[1][1]*1.25|0];I[2]=[t[0],I[2][1]*.8|0]}if(k%4===2)I.splice(3,0,["chest",Math.round(60*m)]);
 /* 门：整道 / 左右两半 / 会滑的 */
 const g=[];if(k<2&&!w)g.push({x:LC,w:6,l:0,z:20});else if(k%3===2)g.push({x:LC-1.5,w:3,l:0,z:20},{x:LC+1.5,w:3,l:1,z:20});else if(k%3===0)g.push({x:LC,w:3.2,l:1,z:20,mv:1.1+i*.012});else g.push({x:LC,w:6,l:0,z:20});
 if(i>=5&&k%4===3||i>=20)g.push({x:LC+(k%2?1.4:-1.4),w:2.6,l:0,z:28,row2:1,mv:k%2?.8:0});
 return{i,w,k,boss,T,a,b,items:I,gates:g,bhp:boss?Math.round(b*7):0}}
function endless(){const L=level(4);L.i=-1;L.end=1;L.T=1e9;L.boss=false;L.gates=[{x:LC-1.5,w:3,l:0,z:20},{x:LC+1.5,w:3,l:1,z:20}];return L}
function create(o){const L=o.lv<0?endless():level(o.lv),H=HERO[o.hero||"naiwa"],U=Object.assign({rate:0,pow:0,wall:0,pick:0,coin:0},o.up),rnd=seeded(o.seed||(Math.random()*1e9|0));
 const f={n:0,x:new Float32Array(FCAP),z:new Float32Array(FCAP),t:new Float32Array(FCAP),w:new Float32Array(FCAP),ph:new Float32Array(FCAP),s:new Float32Array(FCAP),m:new Float32Array(FCAP),gx:new Float32Array(FCAP),gz:new Float32Array(FCAP),y:new Float32Array(FCAP),h:new Float32Array(FCAP),d:new Uint8Array(FCAP),r:new Uint8Array(FCAP),b:new Float32Array(FCAP),a:new Float32Array(FCAP),l:new Float32Array(FCAP)};
 const e={n:0,x:new Float32Array(ECAP),z:new Float32Array(ECAP),u:new Float32Array(ECAP),h:new Float32Array(ECAP),ph:new Float32Array(ECAP),k:new Uint8Array(ECAP),hit:new Float32Array(ECAP),m:new Float32Array(ECAP),q:new Float32Array(ECAP)};
 const GW=64,GH=150,CS=.6,head=new Int32Array(GW*GH),nxt=new Int32Array(ECAP),X0=-16;
 const S={L,H,U,f,e,t:0,cx:LC,tx:LC,tier:0,cd:0,base:20+U.wall*4,bmax:20+U.wall*4,glv:0,kills:0,left:0,shown:0,item:null,ii:0,itCd:.6,frz:0,giant:0,gcd:0,boss:null,over:0,win:0,ev:[],spA:0,coins:0,out:0,heal:0,shots:0,muls:0,wave:0,
  gate:g=>GN[Math.min(GN.length-1,S.glv+g.l)],rate:()=>TIER[S.tier].r*(1+U.rate*.05)*(H.r||1),pow:()=>(1+U.pow*.1)*(H.w||1)};
 const EV=(k,a)=>{if(S.ev.length<400)S.ev.push([k,a])};
 const addF=(x,z,tx,w,s=1)=>{if(f.n>=FCAP)return-1;const i=f.n++;f.x[i]=x;f.z[i]=z;f.t[i]=tx;f.w[i]=w;f.ph[i]=rnd()*8;f.s[i]=s;f.r[i]=H.row;f.b[i]=0;f.a[i]=0;f.l[i]=rnd();f.d[i]=tx<-1?1:0;/* 1 = 左边打道具的 */f.m[i]=z;f.gz[i]=0;f.y[i]=0;f.h[i]=0;return i};
 const delF=i=>{const j=--f.n;if(i!==j)for(const k of["x","z","t","w","ph","s","r","b","a","l","m","gx","gz","y","h","d"])f[k][i]=f[k][j]};
 const addE=(k,z,hp)=>{if(e.n>=ECAP)return-1;const i=e.n++,u=(rnd()+rnd()*.0)*2-1;e.u[i]=u;e.z[i]=z;e.x[i]=zc(z)+u*zh(z);e.h[i]=hp;e.k[i]=k;e.ph[i]=rnd()*8;e.hit[i]=0;e.m[i]=hp;e.q[i]=0;return i};
 const delE=i=>{const j=--e.n;if(i!==j)for(const k of["x","z","u","h","k","ph","hit","m","q"])e[k][i]=e[k][j]};
 /* 每秒该来多少血 */
 const prs=t=>L.end?(8+t*.35)*Math.pow(1.026,t):L.a*Math.pow(L.b/L.a,Math.min(1,t/L.T));
 let owe=0;
 function spawn(P,dt,z){/* 每秒最多 34 只图，多出来的血分摊到每只身上 */const lv=L.end?Math.min(40,S.t/9):L.i,wv=L.end?S.wave%4:-1;owe+=Math.min(44,Math.max(P*.9,15))*dt;while(owe>=1){owe--;const q=rnd();let k=0;if(lv>=3&&q<(wv===1?.5:.08))k=1;if(lv>=6&&q>(wv===2?.86:.965))k=2;if(lv>=14&&q>(wv===3?.93:.988))k=3;const per=Math.max(P<15?P/15:1,P/44)*.72;addE(k,z+rnd()*1.2,Math.max(.5,per*ET[k].hp))}}
 /* 精英：第 1 关第 10 秒就来第一只，之后十几秒一只，后面的关一次来两只 */let elT=L.end?14:10,elN=0;
 function elite(P){const lv=L.end?S.t/12:L.i,n=lv>=12&&elN%2?2:1;for(let q=0;q<n;q++){const k=4+(lv<1?[0,2][elN%2]:lv<3?[0,2,1][elN%3]:(elN+L.i+q*2)%4),T=ET[k],i=addE(k,TOP-14+q*2,Math.max(16,P*T.m*(1+Math.min(1,lv*.05))));if(i>=0){e.u[i]=n>1?(q?.55:-.55):(rnd()-.5)*.8;e.x[i]=zc(e.z[i])+e.u[i]*zh(e.z[i]);if(!q)EV("elite",k)}}elN++}
 function next(){let q=L.items[S.ii];if(!q){const n=S.ii-L.items.length;const c=["bomb","gate","ice","gun","giant","chest"][n%6];q=[c,Math.round(Math.max(1500,L.items[L.items.length-1][1])*Math.pow(1.35,n))]}
  S.ii++;let[t,h]=q;if(t==="gun"&&S.tier>=TIER.length-1)t="bomb";if(t==="gate"&&S.glv>=GN.length-1)t="giant";S.item={k:t,h,m:h,t:0,hit:0};EV("item",S.item)}
 function unlock(it){EV("unlock",it.k);if(it.k==="gun"){S.tier++}else if(it.k==="gate")S.glv++;else if(it.k==="bomb"){let n=0;for(let i=e.n-1;i>=0;i--)if(e.z[i]<44){if(n<160)EV("pop",[e.x[i],e.z[i],e.k[i]]);n++;S.kills+=e.h[i];delE(i)}if(S.boss)S.boss.h-=S.boss.m*.15;EV("bomb",n)}else if(it.k==="ice"){S.frz=7;EV("ice",0)}else if(it.k==="giant"){S.giant++;S.gcd=.4}else if(it.k==="chest"){const c=20+(L.end?S.t|0:L.i*6);S.coins+=c;EV("coin",c)}S.item=null;S.itCd=1.3}
 function hitItem(w,x,z){const it=S.item;if(!it||it.t<.5)return;it.h-=w*(H.it||1)*(1+U.pick*.06);it.hit=1;EV("ihit",[x,z]);if(it.h<=0)unlock(it)}
 /* 开场就有一片红海 */
 {const n=L.end?320:Math.min(560,360+L.i*8);for(let i=0;i<n;i++){const z=38+Math.pow(rnd(),.8)*(TOP-38);addE(0,z,Math.max(.3,L.a/24))}}
 function fire(){const T=TIER[S.tier],w=S.pow();for(let i=0;i<T.s;i++){const c=T.s===1?0:((i%Math.ceil(Math.sqrt(T.s*1.6)))/(Math.ceil(Math.sqrt(T.s*1.6))-1||1)-.5)*Math.min(2.2,.45+T.s*.16),r=i/Math.ceil(Math.sqrt(T.s*1.6))|0;let k=H.tw&&rnd()<H.tw?2:1;while(k--)addF(S.cx+c*.5,3.6-r*.5,clamp(S.cx+c,S.cx<-1?-5.6:-.2,S.cx<-1?-1.6:5.3)+(rnd()-.5)*.12,w)}S.shots++;EV("shot",T.s)}
 function step(dt){if(S.over)return;/* hold：新手教程里红蛙先别动 */if(!S.hold)S.t+=dt;const t=S.t;S.frz=Math.max(0,S.frz-dt);
  S.cx+=clamp((S.tx-S.cx)*18*dt,-.9,.9);S.cx=clamp(S.cx,CX0,CX1);
  S.cd-=dt*S.rate();while(S.cd<=0){S.cd++;fire()}
  if(S.giant){S.gcd-=dt;if(S.gcd<=0){S.gcd=5/Math.sqrt(S.giant);addF(S.cx,3.6,clamp(S.cx,S.cx<-1?-4.6:.8,S.cx<-1?-2.8:4.2),S.pow()*TIER[S.tier].s*6*S.giant,2.6);EV("giant",0)}}
  if(H.heal){S.heal+=dt;if(S.heal>H.heal){S.heal=0;if(S.base<S.bmax){S.base++;EV("heal",1)}}}
  if(!S.item){S.itCd-=dt;if(S.itCd<=0)next()}else{S.item.t+=dt;S.item.hit=Math.max(0,S.item.hit-dt*8)}
  if(t<L.T&&!S.frz&&!S.hold)spawn(prs(t),dt,TOP);
  if(t<L.T-6&&!S.frz&&!S.hold&&(elT-=dt)<=0){elT=(L.end?15:Math.max(11,17-L.i*.2))+rnd()*3;elite(prs(t))}
  if(L.boss&&!S.boss&&t>L.T*.62){S.boss={x:LC,z:62,h:L.bhp,m:L.bhp,hit:0,ph:0};EV("boss",0)}
  if(L.end&&(t/40|0)>S.wave){S.wave=t/40|0;EV('wave',S.wave+1)}
  if(L.end&&!S.boss&&S.wave%3===2&&S.bn!==S.wave){S.bn=S.wave;const h=Math.round(prs(t)*5);S.boss={x:LC,z:62,h,m:h,hit:0,ph:0};EV("boss",0)}
  for(const g of L.gates)g.cx=g.mv?LC+Math.sin(t*g.mv*.8)*(LH-g.w/2):g.x;
  /* 红蛙 */
  const sl=(S.frz||S.hold?0:1)*(H.sl||1),v0=SPD+(L.end?Math.min(.8,t*.003):Math.min(.3,L.i*.008)),DR=[];for(let i=0;i<e.n;i++)if(e.k[i]===5)DR.push(e.x[i],e.z[i]);
  for(let i=e.n-1;i>=0;i--){const T=ET[e.k[i]];let z=e.z[i];let v=v0*T.v*(z<LZ?1.75:z>FZ+4?1.5:1)*sl;if(e.k[i]===4){/* 走 1.6 秒，冲 0.9 秒 */e.q[i]+=dt*(sl?1:0);const c=e.q[i]%2.5;v*=c>1.6?2.9:.55}else if(DR.length)for(let q=0;q<DR.length;q+=2)if(Math.abs(e.z[i]-DR[q+1])<7&&Math.abs(e.x[i]-DR[q])<6){v*=1.45;break}z-=v*dt;e.z[i]=z;const tx=z>LZ?zc(z)+e.u[i]*zh(z)*.96:LC+e.u[i]*LH+(S.cx-LC)*.45*(1-z/LZ);e.x[i]+=clamp(tx-e.x[i],-4*dt,4*dt);e.ph[i]+=dt*(6+v*9)*(S.frz||S.hold?0:1);if(e.hit[i]>0)e.hit[i]-=dt*6;
   if(z<1.6){S.base-=T.d;EV("leak",[e.x[i],T.d]);delE(i);S.out++}}
  const B=S.boss;if(B){B.z-=(B.z<LZ?1.1:.72)*sl*dt;B.ph+=dt*4*sl;B.hit=Math.max(0,B.hit-dt*6);if(B.z<4){S.base=0;EV("leak",[B.x,20])}}
  /* 格子 */
  head.fill(-1);for(let i=0;i<e.n;i++){const a=clamp((e.x[i]-X0)/CS|0,0,GW-1),b=clamp(e.z[i]/CS|0,0,GH-1),c=b*GW+a;nxt[i]=head[c];head[c]=i}
  /* 每条竖列最靠前的红蛙：过了门的奶蛙自己去找最近的打，跑过头了会掉头回来（1.4.0，用户：别往虚空跑） */
  const NC=48,CW=.8,fz=S.fr||(S.fr=new Float32Array(NC)),fx=S.fx||(S.fx=new Float32Array(NC));fz.fill(999);for(let i=0;i<e.n;i++){const c=((e.x[i]-X0)/CW)|0;if(c>=0&&c<NC&&e.z[i]<fz[c]&&e.z[i]>3){fz[c]=e.z[i];fx[c]=e.x[i]}}
  const dead=[],down=[];const V=8.5*(H.v||1);
  for(let i=f.n-1;i>=0;i--){let z=f.z[i],x=f.x[i],w=f.w[i];const z0=z,x0=x,sp=V*(f.s[i]>2?.8:1),free=!f.d[i]&&f.m[i]>=20.2;let hd=0;
   if(free){/* 挑一个目标：近的优先，各人有点偏心，不会全挤到一只身上 */if(f.gz[i]===0||rnd()<dt*6){let bc=1e9,gx=0,gz=0;for(let c=0;c<NC;c++)if(fz[c]<900){const dx=fx[c]-x,dz=fz[c]-z,q=Math.abs(dx)*1.25+Math.abs(dz)+((f.l[i]*97+c*.618)%1)*3.5;if(q<bc){bc=q;gx=fx[c];gz=fz[c]}}const B=S.boss;if(B&&Math.abs(B.z-z)+Math.abs(B.x-x)*.6<bc){gx=B.x+(f.l[i]-.5)*2.4;gz=B.z;bc=0}if(bc<1e9){f.gx[i]=gx;f.gz[i]=gz}else f.gz[i]=0}
    /* 不追出战场：64 以外等它们过来 */const gz=f.gz[i]===0?56:Math.min(64,Math.max(7,f.gz[i])),dx=(f.gz[i]===0?x:f.gx[i])-x,dz=gz-z;const n=Math.hypot(dx,dz);if(n>.25){z+=dz/n*Math.min(sp*dt,n);x+=dx/n*Math.min(sp*dt,n)}else hd=1;if(z<46)x=clamp(x,-.5,5.5);f.t[i]=x;f.h[i]=hd?f.h[i]+dt:0;if(f.h[i]>4){EV("die",[x,z]);delF(i);continue}}
   else z+=sp*dt;
   f.ph[i]+=dt*V*(hd?1:2.1);f.a[i]+=dt;f.b[i]=Math.max(0,f.b[i]-dt*5);const left=f.d[i];
   if(left){if(S.item&&z>13)f.t[i]+=clamp(ITX-f.t[i],-3*dt,3*dt)}if(!free)x+=clamp(f.t[i]-x,-7*dt,7*dt);f.x[i]=x;f.z[i]=z;{const vx=x-x0,vz=z-z0,w_=Math.atan2(vx,vz);if(!hd&&(vx||vz)){let q=w_-f.y[i];q=Math.atan2(Math.sin(q),Math.cos(q));f.y[i]+=clamp(q,-9*dt,9*dt)}}const pm=f.m[i];if(z>pm)f.m[i]=z;
   if(left){if(S.item&&S.item.t>=.5&&z>ITZ-1.9){hitItem(w,x,z);delF(i);continue}if(z>24.4){EV("fall",[x,z]);delF(i);continue}}
   else{for(const g of L.gates)if(pm<g.z&&z>=g.z&&Math.abs(x-g.cx)<g.w/2+.05){const N=S.gate(g),k=Math.min(N-1,Math.max(1,(FCAP-f.n)*.06|0)),W=w*N/(k+1);f.w[i]=W;f.b[i]=1;g.pop=1;S.muls++;for(let q=0;q<k;q++){const j=addF(x+(rnd()-.5)*g.w*.5,z+rnd()*Math.min(2.4,.3+k*.08),0,W,f.s[i]);if(j>=0){f.b[j]=1;f.a[j]=9;f.t[j]=clamp(k>8?LC+(rnd()*2-1)*LH*.95:x+(rnd()-.5)*(1.2+k*.5),-.4,5.4)}}w=W;EV("gate",[g,N])}
    /* 撞红蛙 */const R=f.s[i]>2?2:1,a0=(x-X0)/CS|0,b0=(z+.35)/CS|0;
    L1:for(let b=b0-(R>1?1:0);b<=b0+R-1;b++)for(let a=a0-R;a<=a0+R;a++){if(a<0||b<0||a>=GW||b>=GH)continue;const c=b*GW+a;let j=head[c],pj=-1;while(j>=0){if(e.h[j]>0){const bg=e.k[j]>1&&H.big?H.big:1,d=Math.min(w,e.h[j]/bg);e.h[j]-=d*bg;e.hit[j]=1;if(e.k[j]>1)e.z[j]+=.02;w-=d;S.kills+=d*bg;if(e.h[j]<=1e-3){e.h[j]=0;dead.push(j);EV("pop",[e.x[j],e.z[j],e.k[j]]);if(e.k[j]>3)down.push(j)}if(w<=1e-3)break L1}else if(pj>=0){}pj=j;j=nxt[j]}}
    if(B&&w>0&&Math.abs(x-B.x)<2.3&&Math.abs(z-B.z)<1.2){B.h-=w;S.kills+=w;B.hit=1;w=0;EV("bhit",[x,z])}
    if(w<=1e-3){EV("die",[x,z]);delF(i);continue}f.w[i]=w;if(z>TOP+4){delF(i);continue}}}
  /* 精英倒下：给奶币，原地冒一队奶蛙；蛙妈妈再蹦一窝小的 */for(const j of down){const k=e.k[j],x=e.x[j],z=e.z[j];S.elk=(S.elk||0)+1;S.coins+=6;EV("eldie",[x,z,k]);for(let q=0;q<10;q++){const n=addF(x+(rnd()-.5)*2.5,z-rnd(),x,S.pow()*2);if(n>=0){f.d[n]=0;f.m[n]=99;f.a[n]=9;f.b[n]=1}}if(k===6)for(let q=0;q<12;q++){const n=addE(rnd()<.3?1:0,z+1.5+rnd()*2.5,Math.max(1,e.m[j]*.035));if(n>=0){e.u[n]=clamp((x-zc(z))/zh(z)+(rnd()-.5)*.9,-1,1);e.x[n]=x+(rnd()-.5)*3}}}
  if(dead.length){for(let i=e.n-1;i>=0;i--)if(e.h[i]<=0)delE(i)}
  if(B&&B.h<=0){EV("bdie",[B.x,B.z]);S.boss=null;S.bk=1}
  if(S.base<=0){S.base=0;S.over=1;EV("lose",0)}
  else if(!L.end&&t>=L.T&&!e.n&&(!L.boss||S.bk)){S.over=1;S.win=1;S.star=S.base>=S.bmax?3:S.base>=S.bmax*.5?2:1;EV("win",S.star)}}
 S.step=step;return S}
root.SM={create,level,TIER,GN,ET,HERO,UP,UPMAX,upCost,WORLD,PER,LVN,zc,zh,LC,LH,LZ,FZ,TOP,ITX,ITZ,CX0,CX1,FCAP,ECAP}
})(typeof window!=="undefined"?window:globalThis);
