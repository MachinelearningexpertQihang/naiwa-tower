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
function herd(r){const[a,b,z]=r.herd;C.room.herd=[0,1].map(i=>{const q={x:mix(a+2.4,b-2.4,i?.80:.12),d:i?-1:1,z,cr:0,p:i*2,wt:0,s:G.sprite('camel',43+i*.4,{br:1.25}),L:[-1.05,.95,-.75,1.25].map((x,k)=>({x,k,s:G.sprite('cleg',k<2?42.8+i*.4:43.1+i*.4,{br:k<2?.8:1.2})}))};q.sh=[0,0,0,'shelf'];C.room.shelf.push(q.sh);H.push(q);return q})}
function herdUpd(q,dt){const o=h(),[a,b]=R.herd,top=q.z+2.02,on=q===rd;if(on&&Math.abs(o.vx)>2.6){q.fr=(q.fr||0)+dt;if(q.fr>.35&&q.cr<=0){q.cr=2.6;SX.bray();C.buzz(60)}}else q.fr=0;if(on&&!q.on){SX.bray2();q.jl=.16}q.on=on;q.cr-=dt;
 const go=q.cr<=0&&q.wt<=0;if(q.wt>0)q.wt-=dt;q.v=(q.v||0)+((go?1.15*q.d:0)-(q.v||0))*Math.min(1,dt*3);q.x+=q.v*dt;if(q.x<a+1.9&&q.d<0||q.x>b-1.9&&q.d>0){q.d*=-1;q.wt=2.1}if(on)o.x+=q.v*dt;
 q.p+=Math.abs(q.v)*dt*2.5;q.jl=Math.max(0,(q.jl||0)-dt*.5);q.sq=(q.sq||0)+((q.cr>0?1:0)-(q.sq||0))*Math.min(1,dt*5);const bz=q.z-.62*q.sq-q.jl+.05*Math.abs(Math.sin(q.p));q.top=bz+2.02;q.sh[0]=q.x-1.45;q.sh[1]=q.x+1.35;const z0=q.sh[2];q.sh[2]=q.top;if(on)o.z=q.top;q.f=(q.f==null?q.d:q.f)+(q.d-(q.f==null?q.d:q.f))*Math.min(1,dt*3);const fx=Math.abs(q.f)<.15?.15*Math.sign(q.f||1):q.f;q.s.at(q.x,bz).turn(.012*Math.sin(q.p));q.s.scale.set(fx,1,1);
 for(const l of q.L){const ph=q.p+[0,Math.PI,Math.PI,0][l.k],sw=Math.sin(ph)*.24*Math.min(1,Math.abs(q.v)),up=Math.max(0,Math.cos(ph))*.12*Math.min(1,Math.abs(q.v));l.s.at(q.x+l.x*fx,bz+.10+up).turn(sw*Math.sign(q.d||1));l.s.scale.set(Math.sign(fx),1-.34*q.sq,1)}
 if(go&&Math.abs(o.x-q.x)<12&&Math.floor(q.p/Math.PI)!==q.st){q.st=Math.floor(q.p/Math.PI);SX.hoof(cl(1-Math.abs(o.x-q.x)/13,0,1))}}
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
