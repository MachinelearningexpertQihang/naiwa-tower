/* ===================== 奶蛙弹珠赛跑 · 比赛流程和镜头 ===================== */
const G={on:0,Q:null,ph:"home",sp:1,cam:0,acc:0,t:0};
function showBalls(L){BL.forEach((b,i)=>{if(L&&L[i]){b.set(hk(L[i].k),hc(L[i].k));b.on(1);b.g.scale.setScalar(1)}else b.on(0)})}
/* 首页 / 养成：我的弹珠放在起点，后面是大门 */
function homeBall(){if(S.next)useTrack(S.next.seed,S.next.cond);G.on=0;G.ph="home";G.Q=null;ROLL.set(0);showBalls([{k:"me"}]);BL[0].sh.material.opacity=1;camCut=1;G.zoom=0}
/* 名次只认画面上这一场：不再后台另算一遍（用户 12-24：跑第二却显示第九） */
function raceStart(F){const N=F||S.next;useTrack(N.seed,N.cond);G.f=F||null;G.Q=PX.race(N.L,N.seed,N.cond,TK);G.tg=0;G.N=N;G.on=1;G.ph="count";G.t=0;G.acc=0;G.sp=1;G.cam=G.pick=F?F.me:S.pend.i;G.cd=4;G.end=0;G.lead=-1;G.evn=0;G.slow=0;G.ff=0;G.me=F?F.me:N.L.length-1;G.wm=0;showBalls(N.L);camCut=1;MARK.on(1);AU.bgmMode("race");FX.clear&&FX.clear()}
/* 我押的那颗头上的箭头 */
const MARK=(()=>{const t=tex(128,128,g=>{g.beginPath();g.moveTo(22,34);g.lineTo(106,34);g.lineTo(64,104);g.closePath();g.lineJoin="round";g.lineWidth=20;g.strokeStyle="#7a1408";g.stroke();g.lineWidth=8;g.strokeStyle="#fff";g.stroke();g.fillStyle="#ff4a2e";g.fill()}),m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false}));m.renderOrder=9;return{m,on(v){v?SC.add(m):SC.remove(m)}}})();
const order=()=>{const Q=G.Q,r=Q.rank;return r.concat(Q.M.filter(m=>!m.fin).sort((a,b)=>b.s-a.s).map(m=>m.i))};
function tickRace(d){const Q=G.Q;
 if(G.ph==="count"){const o=Math.ceil(G.cd);G.cd-=d;const n=Math.ceil(G.cd);if(n!==o&&n<=3){if(n>0){UI.big(n);SF.beep(0)}else{UI.big("跑！");SF.beep(1);AU.clip("laugh",.8);G.ph="run"}}const k=Math.max(0,G.cd-2.4)/1.6;props(0,d);follow(6.4+k*5,0,d,{bk:9+k*7,up:5.6+k*3});balls(Q,d);mark();return}
 /* 终点前两颗咬得很紧：放慢 */const A=order(),a=Q.M[A[0]],b=Q.M[A[1]];const tight=!Q.rank.length&&a.s>TK.FIN-7&&a.s-b.s<1.6;G.slow=lerp(G.slow,tight?1:0,Math.min(1,d*8));if(tight&&!G.tg){G.tg=1;UI.say("终点前并排了！")}
 if(G.ff){/* 看结果 = 快进到底，不再直接跳：看到第几就是第几 */const t0=performance.now();for(let c=0;c<30&&performance.now()-t0<14&&!allIn();c++)PX.step(Q,PX.STP);for(const m of Q.M)m.hit=0}else{G.acc+=d*G.sp*(G.wm?1.7:1)*(1-G.slow*.68);let c=0;while(G.acc>=PX.STP&&c++<14){G.acc-=PX.STP;PX.step(Q,PX.STP);sounds(Q)}if(c>13)G.acc=0}
 while(G.evn<Q.ev.length){const[t,k,i]=Q.ev[G.evn++],n=bn(G.N.L[i]),p=at3(Q.M[i].s,Q.M[i].u,.6);if(k==="fall"){UI.say(`${n} 掉坑里了`);if(near(Q.M[i]))SF.fall()}if(k==="ham"){UI.say(`${n} 被大锤抡飞`);if(near(Q.M[i])){SF.ham();shake=.7;FX.burst(p,16,[0xffe27a,0xffffff,0xff7ab0],8,.2)}}if(k==="zap"){WX.zap(p);UI.say(`${n} 被雷劈了`);SF.zap(near(Q.M[i])?1:.4);if(near(Q.M[i]))shake=.6;FX.burst(p,18,[0xffffff,0xc8d8ff,0xffe27a],8,.18)}if(k==="fin"){const pl=Q.rank.indexOf(i)+1;if(pl===1){UI.say(`${n} 第一个冲线！`);AU.smp("firew",.6);for(let q=0;q<4;q++)FX.burst(at3(TK.FIN,(q-1.5)*2,4),26,[0xff4a5a,0xffd21f,0x3fc8ff,0x6fe07a,0xffffff],7,.24,2.4,3.2)}else if(i===G.pick)UI.say(G.f?`你第 ${pl} 名`:`你押的 ${n} 第 ${pl} 名`)}}
 if(A[0]!==G.lead){if(G.lead>=0&&Q.t-(G.lt||0)>3.5&&!Q.rank.length){UI.say(`${bn(G.N.L[A[0]])} 冲到第一`);G.lt=Q.t}G.lead=A[0]}
 const m=Q.M[G.cam];let s=m.s,u=m.u;if(m.out>0){s=TK.GAP[1]-1;u=0}props(Q.t,d);follow(s,u,d,G.slow>.3?{bk:8,up:4.4}:{});balls(Q,d);mark();ROLL.set(m.h>.05||m.out>0?.4:Math.abs(m.vs));UI.live(A);
 /* 押的那颗和我自己的那颗都到了才算完：以前押的一到就收场，自己那颗看着第四，后台接着跑成第九（用户 12-25） */
 if(!G.wm&&!G.ff&&Q.M[G.pick].fin&&Q.rank.length>=3&&!Q.M[G.me].fin){G.wm=1;G.cam=G.me;UI.cam(G.me)}
 if(!G.end&&allIn()){G.end=G.ff?.9:1.7;UI.live(order(),1)}if(G.end){G.end-=d;if(G.end<=0)raceEnd()}}
const allIn=()=>{const Q=G.Q;return Q.rank.length>=3&&Q.M[G.pick].fin&&Q.M[G.me].fin||Q.rank.length>=Q.M.length||Q.t>=90};
function mark(){const m=G.Q.M[G.pick],b=BL[G.pick];MARK.m.visible=b.g.visible;MARK.m.position.copy(b.g.position);MARK.m.position.y+=1+Math.sin(T3*7)*.08;const k=Math.max(.55,MARK.m.position.distanceTo(CAM.position)*.052);MARK.m.scale.set(k,k,1)}
const near=m=>Math.abs(m.s-G.Q.M[G.cam].s)<14;
function sounds(Q){for(const m of Q.M){if(m.hit>0){if(near(m)){const v=Math.min(1,m.hit*1.4),q=Q.t-(m.ht||0);if(v>.12&&q>.05){m.ht=Q.t;const lit=TK.OB.some(o=>o.lit===Q.t&&o.r>.5);lit?SF.bump(v):SF.clack(v,Math.min(1,(m.m-1)/1.3),Math.max(-.7,Math.min(.7,m.u/5)));if(v>.55){FX.burst(at3(m.s,m.u,.5),5,0xffffff,4,.1,.3);if(m.i===G.cam)shake=Math.max(shake,v*.22)}}}m.hit=0}if(m.zap>0&&Math.random()<.4)FX.put(at3(m.s,m.u,.6),V3((Math.random()-.5)*5,Math.random()*3,(Math.random()-.5)*5),0xdfe8ff,.1,.25,0);if(m.pad>.24&&m.i===G.cam&&Q.t-(m.pt||0)>1){m.pt=Q.t;SF.pad()}}}
function raceEnd(){G.on=0;G.ph="end";G.end=0;ROLL.set(0);MARK.on(0);const R=PX.fin(G.Q).rank;if(G.f){const o=fightEnd(R);G.o=o;return UI.fightRes(o)}const o=settle(R);if(!o)return UI.home();G.o=o;UI.result(o)}
/* 领奖台：前三名停在终点后面 */
function podium(o,d){const s=TK.FIN+9;props(G.Q?G.Q.t:0,d);const T=T3*.25;[[0,0,1.6],[1,1.62,1.1],[2,-1.62,.8]].forEach(([r,u,h])=>{const b=BL[o.rank[r]];at3(s,u,h*.0+PX.R*1.3,_p);_p.y+=Math.abs(Math.sin(T3*4+r))*(r?.12:.3);b.g.scale.setScalar(1.3);b.g.position.copy(_p);b.hd.quaternion.copy(CAM.quaternion);b.gl.rotation.y+=d;b.g.visible=true;lay(b.sh,s,u,.05);b.sh.visible=true});if(Math.random()<d*9)FX.put(at3(s+(Math.random()-.5)*4,(Math.random()-.5)*7,6),V3((Math.random()-.5),-1,(Math.random()-.5)),[0xff4a5a,0xffd21f,0x3fc8ff,0x6fe07a][Math.random()*4|0],.16,4,1.4);
 const p=at3(s-8.4,Math.sin(T)*.7,0);p.y+=3;cP.lerp(p,1-Math.exp(-4*d));cT.lerp(at3(s,0,-1.75),1-Math.exp(-5*d));CAM.position.copy(cP);CAM.lookAt(cT)}
function homeView(d){props(T3,d);const z=G.zoom,b=BL[0],s=5.2;at3(s+(1-z)*6.6,0,PX.R+Math.abs(Math.sin(T3*2.4))*.12,_p);b.g.position.copy(_p);b.hd.quaternion.copy(CAM.quaternion);b.gl.rotation.set(.2,T3*.7,0);b.sh.visible=true;b.g.visible=true;lay(b.sh,s+(1-z)*6.6,0,.05);
 const c=at3(s,0,0),f=dirT(0),p=c.clone().addScaledVector(f,lerp(-7.6,-2.9,z));p.y+=lerp(3.5,1.15,z);p.x+=Math.sin(T3*.3)*.25*(1-z);const t=c.clone().addScaledVector(f,6*(1-z));t.y+=lerp(.75,-.28,z);if(camCut){cP.copy(p);cT.copy(t);camCut=0}cP.lerp(p,1-Math.exp(-5*d));cT.lerp(t,1-Math.exp(-5*d));CAM.position.copy(cP);CAM.lookAt(cT)}
let last=0,ERR=0;function frame(t){requestAnimationFrame(frame);const d0=(t-last)/1000||0;last=t;if(window.__stop)return;SHQ(d0);step3(Math.min(.05,d0));R3.render(SC,CAM)}
function step3(d){FX.up(d);if(G.on)tickRace(d);else if(G.ph==="end"&&G.o)podium(G.o,d);else homeView(d)}
