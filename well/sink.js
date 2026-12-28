// 1.2：往下沉的路（层和层之间）+ 活物。game.js 把手里的东西递进来
window.SINK=C=>{const{G,T,cl,mix,sm,V,SX}=C;let rd=null,D=null,A=[],H=[],M=[],R={},t=0;const h=()=>C.hero,rnd=(a,b)=>a+Math.random()*(b-a);
const glow=(r,c,a,o)=>{const m=G.glow(r,c,a,o);G.add(m);return m},run=()=>C.hero&&C.hero.st==='run';
// ---------- 第一段：嵌在崖壁里的石头老蛙 ----------
function sinkBuild(r,cp){const g=D={k:cp==null?0:9,t:0,lid:25.2,lt:0,lk:0,lip:10.2,pk:0,u:0,ey:0,px:0,br:0};
 g.sl=C.room.shelf.find(s=>s[2]===25.2);g.sp=C.room.shelf.find(s=>s[2]===10.2);
 for(const[x,z,w,k]of[[13.6,22.6,9.2,6.2],[11.1,8.7,9.8,4.6]]){const m=new T.Mesh(new T.PlaneGeometry(w,k),new T.MeshBasicMaterial({color:0x04070a,depthTest:false,transparent:true}));m.renderOrder=10.8;m.position.set(x,V(z),0);G.add(m)}
 g.eye=G.sprite('eye',14,{eye:1,dk:.55,br:1.15});g.eye.scale.set(3.5,3.0,1);g.eg=glow(4.6,[1,.72,.32],0,13.9);g.ls=G.sprite('glid',38.5,{br:1.2});g.l2=[1,2].map(i=>G.sprite('glid',38.5-i*.1,{br:.72-.12*i}));g.ps=G.sprite('glip',38.6,{br:1.2});
 g.mg=[[9.2,8.6,1.7,[.40,.95,.88]],[12.6,8.2,1.5,[.70,.55,1]],[11,9.4,2.2,[1,.62,.28]]].map(q=>({q,m:glow(q[2],q[3],0,20)}));
 g.bd=[[1.9,8.4],[20.4,8.8],[18.6,7],[2.6,3.2],[13.8,1],[21.4,5.2],[23.4,3.4],[4.4,4.6],[11,3.2],[17.4,1.4]].map(([x,z],i)=>({x,z,a:0,m:glow(1.5,[[.40,.95,.88],[.66,.55,1]][i%2],0,42)}));
 g.ol=[[3,29.2,1],[9.4,29.2,1],[23.6,25.6,1],[4.4,21.2,1],[22,13.7,1],[2.6,5.85,1]].map(([x,z],i)=>({i,x,z,a:glow(1.5,[1,.56,.24],.3,41),b:glow(.16,[1,.88,.62],.9,41.2)}));
 if(cp==null){const b=C.room.bk={x:5.6,tz:-99,z:40.5,ready:false,b:G.sprite('bucketb',42,{br:1.15}),f:G.sprite('bucketf',56,{br:1.15}),ch:G.add(new T.Mesh(new T.PlaneGeometry(.07,30),new T.MeshBasicMaterial({color:0x0b1013,depthTest:false,transparent:true})))};b.ch.renderOrder=41}
 else{g.k=3;g.op=1}}
function sinkUpd(dt){const g=D,o=h(),b=C.room.bk;g.t+=dt;C.wide(.74,.6);if(g.k===0&&!g.st){g.st=1;o.st='ride';o.x=b.x;o.z=b.z+.34;o.t=0;o.air=false;C.snap();C.cut()}
 // 断链：平平稳稳放下来，忽然一顿、一歪、往下掉
 if(b&&g.k<3){if(g.k===0){b.z-=dt*Math.min(2,.5+g.t);g.cr=(g.cr||0)-dt;if(g.cr<0){g.cr=.5;SX.creak(.3)}if(b.z<35.2){g.k=1;g.q=0;SX.chain();SX.creak(1);C.shake(.12);C.buzz(80)}}
  else if(g.k===1){g.q+=dt;C.shake(.03+.05*g.q);o.fear=true;g.cr-=dt;if(g.cr<0){g.cr=.18;SX.chain()}if(g.q>1.25){g.k=2;b.v=0;b.ch.visible=false;SX.snapc();SX.eek();C.buzz([40,30,200])}}
  else{b.v+=17*dt;b.z-=b.v*dt;b.x+=dt*.9;o.x=b.x;if(b.z<29.15){b.z=29.1;g.k=3;o.st='run';o.z=29.02;o.vz=2.4;o.air=true;o.hx=0;SX.pound(1);SX.stone();C.shake(.34);C.buzz([260]);for(let i=0;i<16;i++)C.puff(b.x+rnd(-1.6,1.6),29.1,1);b.b.visible=b.f.visible=false;g.wake=2.2}}
  const w=g.k===1?Math.sin(t*31)*.05*g.q:g.k===2?.5:Math.sin(t*1.2)*.02;b.b.at(b.x,b.z).turn(w);b.f.at(b.x,b.z).turn(w);b.ch.position.set(b.x,V(b.z)+3.8+15,0)}
 // 眼皮：你一踩上去，它就慢慢合眼，把你送下去
 const on=run()&&!o.air&&o.x>9.6&&o.x<17.5&&Math.abs(o.z-g.lid)<.35;if(g.wake!=null&&(g.wake-=dt)<0&&!g.op){g.op=1;SX.lid();SX.stone();SX.growl(.45);C.buzz([60,60,60])}
 g.op=g.op||(cl0(o.x)?1:0);g.lt=on?g.lt+dt:g.lk===2?g.lt:0;
 if(g.lk===0&&g.lt>.45){g.lk=1;SX.stone()}if(g.lk===1){g.v=Math.min(1.9,(g.v||0)+dt*1.2);g.lid=Math.max(21.3,g.lid-g.v*dt);if(g.lid<=21.3){g.lk=2;g.hold=3.6;SX.thud(.8);C.shake(.08);C.buzz(60)}}
 else if(g.lk===2){g.hold-=dt;if(g.hold<0){g.lk=3;g.v=0;SX.stone()}}else if(g.lk===3){g.lid=Math.min(25.2,g.lid+dt*1.7);if(g.lid>=25.2){g.lk=0;g.lt=0}}
 const zz=g.sl[2];g.sl[2]=g.lid;if(on){o.z+=g.lid-zz}g.ls.at(13.55,g.lid-1.32);g.l2.forEach((s,i)=>s.at(13.55,g.lid-1.32+[1.5,2.9][i]*cl((25.2-g.lid)/2.2,0,1)));const sh=1-cl((g.lid-21.3)/3.9,0,1);
 g.ey+=((g.op?1-sh*.94:0)-g.ey)*Math.min(1,dt*2.4);const bl=(t%7.3)<.16?.1:1;g.px+=(cl((o.x-13.6)/7,-1,1)*.42-g.px)*Math.min(1,dt*3);g.py=(g.py||0)+(cl((o.z-22.8)/9,-1,1)*.30-(g.py||0))*Math.min(1,dt*3);g.eye.at(13.6,22.5);g.eye.m.uniforms.eye.value.set(g.px,g.py,.27,g.ey*bl);g.eg.position.set(13.6,V(22.6),0);g.eg.material.opacity=.20*g.ey*bl;
 // 鼻子出气：站在鼻头右边跳，会被吹到颧骨上
 const c=t%5.2,ex=c>2.6&&c<4.5;if(ex&&!g.bx){g.bx=1;const d=Math.hypot(o.x-9,o.z-15);if(d<16)SX.gust()}if(!ex)g.bx=0;if(ex&&Math.abs(o.z-16)<14&&(g.pa=(g.pa||0)-dt)<0){g.pa=.05;C.mote(9.4,14.2+rnd(-.5,.7),rnd(5,9),rnd(-.3,1.3),.9)}
 if(ex&&run()&&o.x>8.4&&o.x<15.4&&o.z>12.4&&o.z<19.5&&o.air){o.x+=4.6*dt;o.vz+=7.5*dt}
 // 嘴：你一站上嘴唇，它就开始哼歌，哼着哼着嘴张开了
 const ol=run()&&!o.air&&o.x>7.1&&o.x<15.2&&Math.abs(o.z-g.lip)<.35;if(g.pk===0&&ol){g.pt=(g.pt||0)+dt;if(g.pt>.5){g.pk=1;g.pt=0;SX.hum();C.buzz([90,60,90,60,300])}}
 if(g.pk===1){g.pt+=dt;C.shake(.018);if(g.pt>1.3){g.v2=Math.min(1.3,(g.v2||0)+dt*.7);const z0=g.lip;g.lip=Math.max(7.35,g.lip-g.v2*dt);g.sp[2]=g.lip;if(ol)o.z+=g.lip-z0;if(!g.j&&g.lip<9){g.j=1;C.jel.forEach((j,i)=>{if(j.nr&&i<4){j.x=11+rnd(-1.5,1.5);j.y=V(8.3);j.sc=1.2;j.vy=2}})}if(g.lip<=7.35){g.pk=2;SX.thud(.9);C.shake(.12)}}}
 g.ps.at(11.15,g.lip);const mo=cl((10.2-g.lip)/2.8,0,1);g.mg.forEach((q,i)=>{q.m.position.set(q.q[0],V(q.q[1]),0);q.m.material.opacity=mo*(.34+.08*Math.sin(t*1.7+i*2))});
 for(const q of g.ol){const f=.8+.2*Math.sin(t*(7+q.i)+q.i*3)*Math.sin(t*2.3+q.i);q.a.position.set(q.x,V(q.z),0);q.b.position.set(q.x,V(q.z),0);q.a.material.opacity=.32*f;q.b.material.opacity=.9*f}
 // 胡子上的蘑菇，走近一朵亮一朵
 for(const q of g.bd){const w=Math.hypot(q.x-o.x,q.z-o.z)<5.2?1:q.on?.55:0;if(w===1&&!q.on){q.on=1;SX.orb&&SX.tick2(q.z)}q.a+=(w-q.a)*Math.min(1,dt*2);q.m.position.set(q.x,V(q.z),0);q.m.material.opacity=q.a*(.36+.06*Math.sin(t*2+q.x))}
 // 越往下，坑边的蓝一点点换成菌林的紫
 const u=sm(17,3,o.z);g.u+=(u-g.u)*Math.min(1,dt*1.2);C.blend('d1','s1',g.u);if(C.room.far)C.room.far.m.material.uniforms.al.value=1-g.u*.96;if(C.room.farB)C.room.farB.m.material.uniforms.al.value=g.u;
 if(o.z<11&&!g.sg){g.sg=1;SX.song('spore',5)}
 if(run()&&!o.air&&o.x>R.exit&&o.z<1)C.next()}
const cl0=()=>D&&D.k>=9;
// ---------- 长臂猴影：倒挂在暗处，够水母吃，也够你的灯 ----------
function ape(x,z,sc,ord,f){const a={x,z,sc,f,s:0,t:0,b:G.sprite('ape',ord,{br:1.25,fa:f<1?.20:.02}),A:[0,1].map(i=>{const m=G.tube(18,8,G.skin([.055,.066,.085],{sc:16,nb:1.3,fa:f<1?.20:.02}),ord-.3+i*.6);G.addW(m);C.keep(m);return{m,h:G.sprite('apeh',ord-.2+i*.6,{br:1.25,fa:f<1?.20:.02}),x:x+(i?1:-1),z:z-2.6,tx:0,tz:0}}),dk:0};a.b.scale.set(sc,sc,1);A.push(a);return a}
function apeUpd(a,dt){const o=h();a.t+=dt;const ox=a.f<1?C.cam.x-(C.cam.x-0)*1:0,X=a.x+Math.sin(t*.7+a.x)*.18,Z=a.z+Math.sin(t*.9+a.x)*.08;a.b.at(X,Z).turn(Math.sin(t*.7+a.x)*.05);
 // 先找水母，没有水母才来够灯
 let tg=null;if(a.s===0){const j=C.jel.find(j=>j.nr&&!j.held&&Math.abs(j.x-X)<3.8*a.sc&&Math.abs(G.Z(j.y)-(Z-2.8))<4);if(j&&a.t>3){a.s=1;a.t=0;a.j=j}else if(a.f>=1&&run()&&!o.air&&C.lampOn()&&Math.abs(o.x-X)<2.7&&o.z<Z-1.5&&o.z>Z-7.4){a.w=(a.w||0)+(Math.abs(o.vx)<.5?dt:-dt*2);a.w=Math.max(0,a.w);if(a.w>1.1&&!a.wn){a.wn=1;SX.eek2()}if(a.w>2.3){a.s=3;a.t=0;a.w=0;a.wn=0}}else{a.w=Math.max(0,(a.w||0)-dt);if(!a.w)a.wn=0}}
 a.dg=a.f>=1?cl((a.w||0)/2.3,0,1)*.7:0;
 if(a.s===1){tg=[a.j.x,G.Z(a.j.y)+.3];if(a.t>.9||Math.hypot(a.A[0].x-tg[0],a.A[0].z-tg[1])<.45){a.s=2;a.t=0;a.j.held=1;SX.plip()}}
 if(a.s===2){tg=[X+.1,Z-1.9];a.j.x+=(a.A[0].x-a.j.x)*Math.min(1,dt*12);a.j.y+=(V(a.A[0].z-.4)-a.j.y)*Math.min(1,dt*12);a.j.vx=a.j.vy=0;if(a.t>1.2&&!a.mn){a.mn=1;SX.munch();a.j.sc=0}if(a.t>2.6){a.j.held=0;a.j.x=Math.random()*C.R.w;a.j.y=-4;a.s=0;a.t=-6;a.mn=0}}
 if(a.s===3){tg=[o.x+.25*o.dir,o.z+1.0];if(a.t>.55){a.s=4;a.t=0;SX.whip();SX.chain();C.dark(1);C.buzz([50,40,140]);C.say('它把灯拿走了，走开一点',2.6);a.g=glow(.6,[1,.7,.35],.8,60)}}
 if(a.s===4){tg=[X+.5,Z-2.0];a.g.position.set(a.A[0].x,V(a.A[0].z-.8),0);a.g.material.opacity=.7+.2*Math.sin(t*9);const far=Math.abs(o.x-X)>4.4;if(a.t>1.5&&far||a.t>6){a.s=0;a.t=-7;G.rem(a.g);C.dark(0);SX.orb();C.mote(o.x,o.z+1.2,0,0,.6)}}
 a.A.forEach((q,i)=>{const id=[X+(i?1.45:-1.45)*a.sc+Math.sin(t*.8+i*2+a.x)*.25,Z-(2.9+.3*Math.sin(t*.6+i))*a.sc],g=i===0&&tg?tg:id,k=i===0&&tg?(a.s===3?9:5):2.2;q.x+=(g[0]-q.x)*Math.min(1,dt*k);q.z+=(g[1]-q.z)*Math.min(1,dt*k);const sx=X+(i?.55:-.55)*a.sc,sz=Z-.95*a.sc,L=2.35*a.sc,dx=q.x-sx,dz=q.z-sz,d=Math.hypot(dx,dz)||1,bn=Math.sqrt(Math.max(0,L*L-d*d*.25))*(i?-1:1)*.62,n=q.m.pts.length;for(let e=0;e<n;e++){const u=e/(n-1),b=Math.sin(u*Math.PI);q.m.pts[e].set(sx+dx*u-dz/d*bn*b*-1,.0,sz+dz*u+dx/d*bn*b*-1)}q.m.upd(u=>(.15-.05*u+.02*Math.sin(u*40))*a.sc);q.h.at(q.x,q.z).turn(Math.atan2(dx,-dz)*.6);q.h.scale.set(a.sc*(tg&&i===0&&a.s!==1&&a.s!==3?.72:1),a.sc,1)})}
// ---------- 驼兽：走来走去，背上能站；在它背上跑，它会吓得蹲下 ----------
// 走路：四条腿按 后左、前左、后右、前右 一条一条迈，脚踩住地就不滑，膝盖自己算；身子起伏、脖子慢半拍跟着
// 转身：真三维转出来的 9 格，先扭头、再带身子，后半圈镜像倒放
const CL1=.95,CL2=1,HP=[[-1.02,.34,0],[.92,.34,.25],[-.98,-.36,.5],[.96,-.36,.75]],TNN=9;
function herd(r){const[a,b,z]=r.herd;C.room.herd=[0,1].map(i=>{const o=43+i*.4,B={br:1.35},D_={br:.95},q={x:mix(a+2.6,b-2.6,i?.80:.12),d:i?-1:1,z,cr:0,p:i*2,v:0,tn:-1,sq:0,jl:0,hd:0,T:0,L:HP.map(([x,y,ph],k)=>({x,y,ph,up:G.sprite('cam_up',o-(k<2?.24:.12),k<2?D_:B),lo:G.sprite('cam_lo',o-(k<2?.23:.11),k<2?D_:B)})),tl:G.sprite('cam_tail',o-.05,B),s:G.sprite('cam_body',o,B),hs:G.sprite('cam_head',o+.05,B),tf:G.sprite('camt0',o+.06,B)};q.tf.visible=false;q.sh=[0,0,0,'shelf'];C.room.shelf.push(q.sh);H.push(q);return q})}
function herdUpd(q,dt){const o=h(),[a,b]=R.herd,on=q===rd;
 if(on&&Math.abs(o.vx)>2.6&&q.tn<0){q.fr=(q.fr||0)+dt;if(q.fr>.35&&q.cr<=0){q.cr=2.6;SX.bray();C.buzz(60)}}else q.fr=0;if(on&&!q.on){SX.bray2();q.jl=.16}q.on=on;q.cr-=dt;
 const edge=q.d<0?q.x<a+2.1:q.x>b-2.1;if(q.tn<0&&edge&&Math.abs(q.v)<.12&&q.cr<=0){q.tn=0;SX.bray2()}
 if(q.tn>=0){q.tn+=dt/2.1;if(q.tn>=.5&&!q.fl){q.fl=1;q.d*=-1}if(q.tn>=1){q.tn=-1;q.fl=0}}
 const go=q.cr<=0&&q.tn<0&&!edge;q.v+=((go?1.05*q.d:0)-q.v)*Math.min(1,dt*(go?1.6:3.4));q.x+=q.v*dt;if(on)o.x+=q.v*dt;
 const sp=Math.abs(q.v),S=.44,w0=Math.min(1,sp/.5);q.p+=sp*dt*.65/(2*S);q.T+=dt;q.jl=Math.max(0,q.jl-dt*.5);q.sq+=((q.cr>0?1:0)-q.sq)*Math.min(1,dt*5);
 const c4=q.p*Math.PI*4,br=.016*Math.sin(q.T*1.7),bz=q.z-.58*q.sq-q.jl+br+.040*w0*Math.sin(c4),pt=.016*w0*Math.sin(q.p*Math.PI*2+.6)-.03*q.sq;
 q.top=bz+2.02;q.sh[0]=q.x-1.32;q.sh[1]=q.x+1.18;q.sh[2]=q.top;if(on)o.z=q.top;
 const tv=q.tn>=0;q.tf.visible=tv;for(const m of[q.s,q.hs,q.tl])m.visible=!tv;for(const l of q.L)l.up.visible=l.lo.visible=!tv;
 if(tv){const u=q.tn<.5?q.tn*2:2-q.tn*2,e=u*u*(3-2*u),i=Math.min(TNN-1,Math.round(e*(TNN-1)));if(i!==q.ti){q.ti=i;const X=G.PT['camt'+i],U_=q.tf.m.uniforms;U_.tb.value=X[0];U_.ta.value=X[1];U_.tn.value=X[2]}const stp=Math.floor(q.tn*8);if(stp!==q.ts){q.ts=stp;if(stp%2&&Math.abs(o.x-q.x)<12)SX.hoof(cl(.7-Math.abs(o.x-q.x)/16,0,.7))}q.tf.at(q.x,bz).turn(.012*Math.sin(q.tn*12));q.tf.scale.set(q.d,1,1);return}
 const d=q.d;q.s.at(q.x,bz).turn(d*pt);q.s.scale.set(d,1+br*.5,1);
 q.hd+=((-.10*w0*Math.sin(c4-1.1)-(q.sq>.3?.30:0)+.04*Math.sin(q.T*.9))-q.hd)*Math.min(1,dt*7);q.hs.at(q.x+d*1.28,bz+1.62+1.28*pt).turn(d*q.hd);q.hs.scale.set(d,1,1);q.tl.at(q.x-d*1.72,bz+1.42-1.72*pt).turn(d*(.16*Math.sin(q.T*1.3)+.10*w0*Math.sin(c4)));q.tl.scale.set(d,1,1);
 q.L.forEach((l,k)=>{const ph=(q.p+l.ph)%1;let fx,fz=0;if(ph<.65)fx=S-2*S*ph/.65;else{const u=(ph-.65)/.35;fx=-S+2*S*(u*u*(3-2*u));fz=.26*Math.sin(u*Math.PI)}fx*=w0;fz*=w0;if(l.ps>.9&&ph<.2&&w0>.5&&Math.abs(o.x-q.x)<12)SX.hoof(cl(.8-Math.abs(o.x-q.x)/14,0,.8));l.ps=ph;
  const hx=l.x,hz=bz+.42+l.x*pt,tz=q.z-1.41+fz,dx=fx,dz=tz-hz,D0=Math.min(Math.hypot(dx,dz),CL1+CL2-.002),A_=Math.atan2(dx,-dz),B_=Math.acos(cl((CL1*CL1+D0*D0-CL2*CL2)/(2*CL1*D0),-1,1))*(k%2?1:-1),t1=A_+B_,kx=hx+Math.sin(t1)*CL1,kz=hz-Math.cos(t1)*CL1,t2=Math.atan2(hx+fx-kx,kz-tz),yo=l.y*.14;
  l.up.at(q.x+d*hx,hz+yo).turn(d*t1);l.lo.at(q.x+d*kx,kz+yo).turn(d*t2);l.up.scale.set(d,1,1);l.lo.scale.set(d,1,1)})}
// ---------- 装成蘑菇的大嘴：会微微呼吸，孢子往里吸；踩上去先张开，慢一拍就被合住 ----------
function mimic(r){M=(r.mimic||[]).map(([x,z,sh])=>({x,z,sh,a:0,t:0,k:0,o:.03,b:G.sprite('mimb',sh?41:46.6,{br:1.1}),u:G.sprite('mimt',sh?41.2:47.1,{br:1.15})}))}
function mimUpd(m,dt){const o=h();m.t+=dt;const d=Math.abs(o.x-m.x),br=.055+.05*Math.sin(m.t*1.9);if(!m.sh&&m.k===0&&d<5&&(m.p=(m.p||0)-dt)<0){m.p=.22;const s=Math.random()<.5?-1:1;C.mote(m.x+s*rnd(1.8,2.8),m.z+rnd(.2,1.1),-s*rnd(1.4,2),rnd(-.1,.1),1)}
 if(m.sh){/* 地上那只：你走过来时，当着你的面吞掉一只水母 */if(m.k===0&&d<3.6){const j=C.jel.find(j=>j.nr);m.j=j;m.k=1;m.t=0;if(j){j.x=m.x+.2;j.y=V(m.z+3.4);j.held=1}}if(m.k===1&&m.j){m.j.y+=(V(m.z+.5)-m.j.y)*Math.min(1,dt*1.5);m.j.x=m.x;if(m.t>1.7){m.k=2;m.t=0;SX.chomp();C.buzz(80);C.shake(.08);m.j.held=0;m.j.x=Math.random()*C.R.w;m.j.y=-5}}if(m.k===2&&m.t>1.6){m.k=3;SX.munch()}}
 else{if(m.k===0&&run()&&o.vz<=0&&d<1.25&&o.z<m.z+1.25&&o.z>m.z+.2){m.k=1;m.t=0;o.vz=5.2;o.air=true;o.z=m.z+1.25;SX.boing();SX.eek()}
  if(m.k===1&&m.t>.9){m.k=2;m.t=0;SX.chomp();C.shake(.14);if(run()&&d<1.35&&o.z<m.z+2.1)C.hurt('bite')}if(m.k===2&&m.t>2.6){m.k=0;m.t=0}}
 const w=m.k===1?1:m.k===2?(m.t<.06?.0:-.02):br*.35;m.o+=(w-m.o)*Math.min(1,dt*(m.k===1?11:m.k===2?40:6));m.b.at(m.x,m.z-.05).turn(0);m.u.at(m.x,m.z+.10+m.o*1.15).turn(m.o*.34);const s=m.k===2&&m.t<.25?1.12-.5*m.t:1+br*.18;m.u.scale.set(s,(2-s)*(1-.0),1)}
// ----------
function build(r,cp){R=r;D=null;A=[];H=[];M=[];t=0;if(r.id==='d1'){sinkBuild(r,cp);ape(20.2,35.9,1.25,39,1);ape(3.4,24.6,.9,12.3,1).f=1}if(r.id==='r2')ape(8.6,6.3,.86,39,1);if(r.id==='r4')ape(22,6.4,.9,39,1);if(r.herd)herd(r);if(r.mimic)mimic(r)}
function world(dt){t+=dt;if(D&&C.hero)sinkUpd(dt);let g=0;for(const a of A){apeUpd(a,dt);g=Math.max(g,a.dg||0)}{const o=C.hero,f=q=>run()&&!o.air&&Math.abs(o.x-q.x)<1.55&&Math.abs(o.z-q.top)<.45;/* 两头错身的时候，只认原来那头驮着你 */if(!(rd&&H.includes(rd)&&f(rd)))rd=H.find(f)||null}for(const q of H)herdUpd(q,dt);for(const m of M)mimUpd(m,dt);if(R.pit!=null&&run()&&C.hero.z<R.pit)C.hurt('fall');return g}
return{build,world,get D(){return D},get A(){return A},get H(){return H},get M(){return M}}};
