/* ===================== 哈基米赛马 · 比赛流程、转播镜头、马厩院子 ===================== */
const G={on:0,Q:null,ph:"home",sp:1,acc:0,al:0,cm:0};let shake=0,T3=0,SHD=1;const cP=V3(),cT=V3();let cF=46,camCut=1;
/* 十匹赛马用低模，院子里那匹用高模 */
const HR=[...Array(PX.N)].map(()=>{const h=new Horse(0);SC.add(h.g);h.g.visible=false;return h}),HM1=new Horse(1),HM2=new Horse(1);SC.add(HM1.g,HM2.g);HM1.g.visible=HM2.g.visible=false;
/* 我押的（红）和我的马（黄）头上的箭头 */
const MARK=[0xff4a2e,0xffc531].map(c=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:tex(128,128,g=>{g.beginPath();g.moveTo(22,34);g.lineTo(106,34);g.lineTo(64,104);g.closePath();g.lineJoin="round";g.lineWidth=20;g.strokeStyle="#2a140c";g.stroke();g.lineWidth=8;g.strokeStyle="#fff";g.stroke();g.fillStyle=css(c);g.fill()}),transparent:true,depthTest:false}));m.renderOrder=9;m.visible=false;SC.add(m);return m});
/* ---------- 院子：首页、马厩、训练、配种都在这儿 ---------- */
function yard(h,o={}){MAP.g.visible=false;G.on=0;G.ph="home";G.close=o.close||0;G.Q=null;CROWD.set(0);WXR.set(0);if(!YARD.g.visible){YARD.on(1);camCut=1}HR.forEach(q=>q.g.visible=false);MARK.forEach(m=>m.visible=false);G.h2=o.h2||null;G.zoom=o.zoom||0;G.act=null;if(h){HM1.look({...h,fit:o.fit||fitOf(),rider:!!o.rider,no:-1});HM1.g.visible=true}else HM1.g.visible=false;HM2.g.visible=!!o.h2;if(o.h2)HM2.look({...o.h2,rider:0});G.yh=h;G.foal=o.foal||0}
/* 训练的小动作：跑一圈、立起来、点头 */
function act(k,t=1.6){G.act={k,t,T:t}}
function yardTick(d){const O=YARD.O,a=G.act;let k="idle",x=O.x,z=O.z,ry=.95,o={};if(a){a.t-=d;const f=1-a.t/a.T;if(a.k==="run"){k="gallop";const w=f*TAU;x+=Math.sin(w)*2.1;z+=(Math.cos(w)-1)*2.1;ry=.95*0+w+Math.PI/2;if(Math.random()<d*26)dust(x,.05,z,0xc79c68,1,.5)}else if(a.k==="rear"){k="rear";o={up:Math.sin(Math.min(1,f*1.6)*Math.PI*.5)*(f>.75?(1-f)*4:1)}}else if(a.k==="eat")o={eat:Math.sin(f*Math.PI)};if(a.t<=0)G.act=null}
 const two=G.h2,s=G.foal?.62:1;HM1.g.position.set(x-(two?1.35:0),0,z);HM1.g.rotation.y=two?.75:ry;HM1.pose(k,d,.3,o);if(HM1.seat.visible)HM1.reins();if(two){HM2.g.position.set(O.x+1.5,0,O.z-.3);HM2.g.rotation.y=-.75;HM2.pose("idle",d)}HM1.g.scale.setScalar(s);
 if(G.zoom===3){const s=Math.max(0,Math.min(1,(VH/VW-1.55)/.6));cam(V3(O.x+Math.sin(T3*.12)*.5,2.3,O.z+lerp(14.4,11.9,s)),V3(O.x+.1,lerp(-.35,.12,s),O.z),38,d,4);sunAt(V3(O.x,0,O.z-2));return}if(G.zoom===2){cam(V3(O.x+Math.sin(T3*.12)*.5,2.6,O.z+14.6),V3(O.x,-.35,O.z),38,d,4);sunAt(V3(O.x,0,O.z-2));return}
 const q=G.zoom,p=V3(O.x+Math.sin(T3*.12)*.5,lerp(1.5,1.9,q),O.z+lerp(12.6,11.4,q)),t=V3(O.x,lerp(-.55,-.95,q),O.z);if(two){p.z+=1.6}if(G.close){p.set(O.x+1.6,2.5,O.z+7.0);t.set(O.x+.05,.62,O.z)}cam(p,t,38,d,4);sunAt(V3(O.x,0,O.z-2))}
function cam(p,t,f,d,k=5){if(camCut){cP.copy(p);cT.copy(t);cF=f;camCut=0}else{const a=1-Math.exp(-k*d);cP.lerp(p,a);cT.lerp(t,a);cF+=(f-cF)*a}CAM.position.copy(cP);if(shake>0){CAM.position.x+=(Math.random()-.5)*shake*.3;CAM.position.y+=(Math.random()-.5)*shake*.3;shake=Math.max(0,shake-d*2)}CAM.lookAt(cT);if(Math.abs(CAM.fov-cF)>.01){CAM.fov=cF;CAM.updateProjectionMatrix()}}
const dust=(x,y,z,c,k=1,a=.5)=>FX.put(x+(Math.random()-.5)*.4,y+.1,z+(Math.random()-.5)*.4,(Math.random()-.5)*1.6,.8+Math.random()*1.4,(Math.random()-.5)*1.6,c,.5*k,.7+Math.random()*.4,a,1.6,2.2);
/* ---------- 开赛 ---------- */
function raceStart(F){const N=F||S.next;MAP.g.visible=false;YARD.on(0);HM1.g.visible=HM2.g.visible=false;venue(N.K.th,N.K);WXR.set(N.K.th===2?2:N.K.wx===1?1:0);G.blow=0;G.f=F||null;G.Q=PX.race(N.L,N.seed,N.K);G.N=N;G.on=1;G.ph="gate";G.t=0;G.acc=0;G.al=0;G.sp=1;G.cd=4.6;G.end=0;G.lead=-1;G.lt=0;G.evn=0;G.slow=0;G.ff=0;G.me=F?F.me:N.L.length-1;G.pick=F?F.me:S.pend.i;G.cm=0;G.str=G.tg=0;G.shot="";G.st=0;G.kc=0;G.wm=0;G.gd=0;camCut=1;
 HR.forEach((h,i)=>{const b=N.L[i];h.g.visible=!!b;h.g.scale.setScalar(1);if(b)h.look({...b,no:G.Q.M[i].no,rider:1})});for(const m of G.Q.M){m.ps=m.s;m.pu=m.u;m.vis=0}SCR.re();DR.start();SCR.draw([],N.K);FX.clear();GATE.set(0);G.mus=!F?"race":F.p==="tour"?(F.st>=NS-3?"cup":"race"):"cup";MUS.nx=G.mus;MUS.js(G.mus).catch(()=>{});MUS.js("win").catch(()=>{});AU.bgmMode("post");setTimeout(()=>SF.snort(),700);if(Math.random()<.6)setTimeout(()=>G.on&&SF.neigh(.5,.9+Math.random()*.3),1500)}
const order=()=>{const Q=G.Q,r=Q.rank;return r.concat(Q.M.filter(m=>!m.fin).sort((a,b)=>b.s-a.s).map(m=>m.i))},allIn=()=>{const Q=G.Q;return Q.rank.length>=3&&Q.M[G.pick].fin&&Q.M[G.me].fin||PX.done(Q)};
const DUST=[0x9aa85a,0xa8805a,0xffffff,0xe8d4a4],LP=(s)=>PX.lapPos(G.N.K,s);
/* 离镜头最近的两匹换成细模，屁股和背不见棱角 */
function near(){const N=HR.map((h,i)=>[h.g.visible?h.g.position.distanceTo(CAM.position):99,h]).sort((a,b)=>a[0]-b[0]);N.forEach(([z,h],i)=>{const g=HM.HG[i<(LV>2?2:LV>1?1:0)&&z<(h.mesh.geometry===HM.HG[0]?11:9.5)?0:1];if(h.mesh.geometry!==g)h.mesh.geometry=g;/* 看不见的整匹不画，远的猫换粗模、去掉绒毛层 *//* 贴到镜头前、又在自己马后面的，会糊一屏，不画 */const on=!G.on||(G.shot==='mine'&&!G.cm&&h!==HR[G.me]&&z<5.4&&h.s<HR[G.me].s-2.2?false:z<4)||(!(G.shot==='mine'&&!G.cm&&h!==HR[G.me]&&z<5.4&&h.s<HR[G.me].s-2.2))&&FRU.intersectsSphere(_sp.set(_sc.copy(h.g.position).setY(1.4),3.4));if(h.on_!==on){h.on_=on;(h.ms_=[]).length=0;h.g.traverse(o=>{if(o.isMesh){o.layers.mask=on?1:0}})}const c=h.jk&&h.jk.cat;if(c&&c.geo){const lo=G.on&&z>(h.lo_===true?11:12.5)&&i>(LV>2?1:0);if(h.lo_!==lo||h.gk_!==c.geo){h.lo_=lo;h.gk_=c.geo;const q=lo?lodG(c.geo,.07):c.geo;c.body.forEach((m,k)=>{m.geometry=q;m.visible=!lo||k===0});h.jk.cs.geometry=q}}})}
const _sp=new THREE.Sphere(),_sc=V3();
function place(d){const Q=G.Q,al=Math.min(1,G.acc/PX.STP),K=G.N.K;Q.M.forEach((m,i)=>{const h=HR[i],s=lerp(m.ps,m.s,al),u=lerp(m.pu,m.u,al),p=LP(s);h.s=s;h.u=u;at3(p,u,0,h.g.position);const f=dir3(p,_f),b=PX.bend(K,s),dy=-(m.tu||0)*.035;let a=Math.atan2(f.x,f.z)+dy;h.g.rotation.y=a;const v=m.v/PX.V0;
  if(m.v<.6)h.pose("idle",d);else{const go=s/K.L>.80&&!m.fin;h.pose("gallop",d*(G.ff?1:G.sp)*(1-G.slow*.68)*DR.tm(),go?1:.4,{rate:Math.max(.55,v),lean:b?.10:0,whip:go?Math.max(0,Math.sin(G.t*9+i*1.7))**3:0})}
  if(m.slip>0){h.B.root.rotation.x+=.22*Math.sin(m.slip*3);h.B.root.position.y-=.12*m.slip}h.reins();
  /* 蹄子落地：扬土 + 声音 */const n=Math.floor(h.ph*4);if(m.v>4&&n!==h.pn){h.pn=n;const near=h.g.position.distanceToSquared(CAM.position);if(near<1500){dust(h.g.position.x-f.x*.7,0,h.g.position.z-f.z*.7,DUST[K.gr],K.gr===2?1.2:1,K.gr===0?.32:.5);if(K.gr!==0&&near<400)dust(h.g.position.x-f.x,.1,h.g.position.z-f.z,DUST[K.gr],.6,.6)}if(near<700&&!G.ff)SF.hoof(Math.min(.55,60/(near+60))*(i===G.pick||i===G.me?1:.6),.85+(i%5)*.07)}});
 [[G.pick,0],[G.me,1]].forEach(([i,k])=>{const m=MARK[k],h=HR[i];m.visible=G.ph!=="end"&&!(k===1&&G.me===G.pick);m.position.copy(h.g.position);m.position.y+=3.45+Math.sin(T3*6+k)*.08;const z=Math.max(.5,m.position.distanceTo(CAM.position)*.045);m.scale.set(z,z,1)})}
const _f=V3();
/* ---------- 转播镜头：开闸 → 侧面跟 → 弯道高处 → 直道正面 → 冲线 ---------- */
const sm01=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));const lastBend=K=>{const L=K.L;let s=L;while(s>0&&!PX.bend(K,s))s-=2;return s};
function shots(A,d){if(DR.shot())return;const Q=G.Q,K=G.N.K,L=K.L,h0=HR[A[0]],hp=HR[G.cm?(G.wm?G.me:G.pick):G.me],f0=h0.s/L,mid=HR[A[4]].s;let k;
 /* 1.5.1（用户：转播太多，影响体验）：默认一路跟着自己的马，只在冲线切一次；想看转播自己点 */if(!G.cm){const ln=h0.s>L-26&&!hp.fin_;k=G.shot==="line"?(hp.s<L-60?"mine":"line"):hp.s>L-34||ln&&hp.s>L-60?"line":"mine"}else if(G.end||h0.s>L+4)k=hp.s<L-3?"mine":"line";else if(h0.s>L-46)k="line";else if(h0.s>lastBend(K)+14&&f0>.5)k=L-h0.s>140?"front":"side";else if(PX.bend(K,h0.s))k="air";else if(h0.s<60)k="out";else k=((h0.s/150)|0)%2?"side":"mine";
 if(G.shot==="inc"){G.shot="";G.st=0}if(k!==G.shot&&(G.st>1.3||k==="line"||!G.shot)){if(G.shot||k!=="mine")camCut=1;G.shot=k;G.st=0}G.st+=d*(G.sp||1);k=G.shot;
 const foc=lerp(h0.s,hp.s,hp.s>h0.s-16?.5:.25),P=(s,u,y)=>at3(LP(s),u,y);let p,t,f=48,e=6;
 if(k==="out"){p=P(foc+8.5,13,3.0);t=P(foc-4,5.0,1.9);f=52}
 else if(k==="side"){const s=foc-1.5;if(!PX.bend(K,s)){p=P(s+3.4,-6.4,2.75);t=P(s-1.6,5.5,2.15);f=54}else{p=P(s+4.6,12.4,2.1);t=P(s-2.0,3.0,2.05);f=52}}
 else if(k==="mine"){if(G.cm){p=P(hp.s-6.6,hp.u+2.6,3.7);t=P(hp.s+6,hp.u*.72-.2,1.9);f=56}else{/* 跟在自己马的斜后方，看得见前面和旁边的对手；最后直道压低一点、贴近一点 */const z=sm01((h0.s/L-.78)/.1),b=PX.bend(K,hp.s)?1:0;G.bd=lerp(G.bd||0,b,Math.min(1,d*1.5));p=P(hp.s-lerp(7.4,6.4,z),lerp(hp.u,8,.10)+1.3+G.bd*.9,lerp(4.5,3.9,z));t=P(hp.s+5.5,lerp(hp.u,7,.08)+.35,lerp(1.35,1.6,z));f=lerp(56,60,z);e=0}}
 else if(k==="air"){p=P(foc-10.5,14.5,7.6);t=P(foc+2.5,3.2,1.3);f=50}
 else if(k==="front"){p=P(h0.s+12.5,7.6,2.0);t=P(h0.s-4,h0.u*.5+2.9,2.0);f=42}
 else{const s=Math.max(L-8,Math.min(L+5,h0.s*.6+L*.4));p=P(L+4.6,-5.6,2.7);t=P(Math.min(L+.5,Math.max(L-26,foc-1)),4.6,2.1);f=Math.max(26,Math.min(52,52-(L-foc)*.9))}
 cam(p,t,f,d,k==="line"?5:G.cm?9:7);sunAt(P(k==="line"?Math.min(foc,L+4):foc-3,5,0))}
function gateCam(d){const p0=G.cd,s=0,m=HR[G.pick];const f=Math.max(0,Math.min(1,(4.6-p0)/3.4)),e=f*f*(3-2*f),P=(s,u,y)=>at3(LP(s),u,y);cam(P(15-e*3.5,lerp(0,12.5,e),lerp(1.8,2.8,e)),P(-.5,lerp(2.5,lerp(7,m.u,.5),e),1.55),lerp(34,46,e),d,20);sunAt(P(0,6,0))}
function tickRace(d){const Q=G.Q,K=G.N.K;G.t+=d;
 if(G.ph==="gate"){const o=Math.ceil(G.cd);G.cd-=d;const n=Math.ceil(G.cd);if(n!==o&&n<=3){if(n>0){UI.big(n);SF.beep(0)}else{UI.big("开闸！");SF.gate();SF.bell();G.ph="run";MUS.set(G.mus);CROWD.set(.45);camCut=1;AU.clip("wu",.75,1.1,.15);AU.clip("laugh",.6,1,1.4)}}place(d);gateCam(d);return}
 G.gd=Math.min(1,G.gd+d*4.5);GATE.set(G.gd);const A=order(),a=Q.M[A[0]],b=Q.M[A[1]];
 /* 终点前两匹咬得很紧：放慢 */const tight=!Q.rank.length&&a.s>K.L-13&&a.s-b.s<1.5;G.slow=lerp(G.slow,tight?1:0,Math.min(1,d*8));if(tight&&!G.tg){G.tg=1;UI.say("并排了，看谁先过线！")}
 const st=()=>{for(const m of Q.M){m.ps=m.s;m.pu=m.u}PX.step(Q)};
 if(G.ff){const t0=performance.now();for(let c=0;c<26&&performance.now()-t0<14&&!allIn();c++)st();G.acc=PX.STP}else{G.acc+=d*G.sp*(G.wm?1.5:1)*(1-G.slow*.68)*DR.tm();let c=0;while(G.acc>=PX.STP&&c++<8){G.acc-=PX.STP;st()}if(c>7)G.acc=0}
 while(G.evn<Q.ev.length){const[t,k,i,bx]=Q.ev[G.evn++],n=bn(G.N.L[i]),my=i===G.pick||i===G.me;if(k[1]==="_"){DR.ev(k,i,bx);continue}if(k==="slow")UI.say(`${n} 出闸慢了`);if(k==="slip"){UI.say(`${n} 脚下一滑`);if(HR[i].g.position.distanceTo(CAM.position)<26)SF.slip()}if(k==="hot"&&(my||Math.random()<.5))UI.say(pk([`${n} 突然加速`,`${n} 提速了`,`${n} 追上来了`]));if(k==="kick")UI.say(`${n} 开始冲刺`);if(k==="block"&&my)UI.say(`${n} 被挡住了`);
  if(k==="fin"){const pl=Q.rank.indexOf(i)+1;if(pl===1){UI.say(`${n} 第一个过线！`);AU.smp("firew",.6);CROWD.set(1);FANU.e.value=1;const v=at3(PX.FINP,5);for(let q=0;q<3;q++)FX.conf(v,40)}else if(my)UI.say(i===G.me?`你的马第 ${pl}`:`你押的 ${n} 第 ${pl}`)}}
 if(A[0]!==G.lead){if(G.lead>=0&&Q.t-(G.lt||0)>4&&!Q.rank.length){UI.say(`${bn(G.N.L[A[0]])} 跑到第一`);G.lt=Q.t}G.lead=A[0]}
 const f=a.s/K.L;if(f>.78&&!G.str&&!Q.rank.length){G.str=1;MUS.hot(1);UI.say("最后直道！")}if(!Q.rank.length){CROWD.set(f<.7?.30:.35+(f-.7)*2);FANU.e.value=f<.7?.15:.2+(f-.7)*2.4}SCR.draw(A.slice(0,3).map(i=>Q.M[i].no),K);
 place(d);near();DR.tick(d);shots(A,d);UI.live(A);
 /* 押的和自己的都到了才收场（弹珠那次的教训：名次对不上） */if(!G.wm&&!G.ff&&Q.M[G.pick].fin&&Q.rank.length>=3&&!Q.M[G.me].fin)G.wm=1;
 if(!G.end&&allIn()){G.end=G.ff?.8:2;UI.live(order(),1)}if(G.end){G.end-=d;if(G.end<=0)raceEnd()}}
function raceEnd(){raceEnd_();DR.hide();const e=$(".rp .go"),h=DR.recap(),x=S.rx;if(e&&h)e.insertAdjacentHTML("beforebegin",h);if(e&&x){const H=me();e.insertAdjacentHTML("beforebegin",`<div class="rx"><p><b>骑手经验 +${x.x}</b><span>${x.up?`升到 ${S.rd.lv} 级，有 ${S.rd.pt} 点能力可以加`:`再要 ${rNeed(S.rd.lv)-S.rd.xp} 点升级`}</span></p><p><b>${H.n}${TYN(H)}，${HGN(H)}</b><span>${H.ty>=50?"换一匹跑，或者让它歇歇":H.hg<45?"去马厩喂点吃的":"还能接着跑"}</span></p></div>`)}}
function raceEnd_(){G.on=0;near();G.ph="end";G.str=G.tg=0;CROWD.set(.2);FANU.e.value=.5;MARK.forEach(m=>m.visible=false);const Q=G.Q;while(!PX.done(Q))PX.step(Q);camCut=1;G.et=0;if(G.f&&G.f.p==="tour"){const o=tourEnd(Q,G.f);G.o=o;return UI.tourRes(o)}if(G.f){const o=cupEnd(Q,G.f);G.o=o;return UI.cupRes(o)}const o=settle(Q.rank);if(!o)return UI.home();G.o=o;UI.result(o)}
/* 领奖：冠军立起来，二三名在两边 */
function podium(d){const R=G.o.rank,L=G.N.K.L;G.et+=d;HR.forEach((h,i)=>{const r=R.indexOf(i);h.g.visible=r<3;if(r>2)return;const s=L+20+[0,-1.4,-2.0][r],u=7.5+[0,-2.7,2.7][r],p=LP(s);at3(p,u,0,h.g.position);const f=dir3(p,_f);h.g.rotation.y=Math.atan2(f.x,f.z)+[-.95,-.5,-.75][r];const w=G.et%5;h.pose(r===0&&w<2.4?"rear":r===0?"wave0":"idle",d,0,{win:1,up:Math.sin(Math.min(1,w*2.2)*1.57)*Math.min(1,(2.4-w)*3)});if(r===0&&w>=2.4)h.jock("wave");h.reins()});if(Math.random()<d*8){const v=HR[R[0]].g.position;FX.put(v.x+(Math.random()-.5)*8,6,v.z+(Math.random()-.5)*6,(Math.random()-.5),-1,(Math.random()-.5),pk([0xff4a5a,0xffd21f,0x3fc8ff,0x6fe07a,0xffffff]),.15,4,2,.6)}
 cam(at3(LP(L+30.5),9.5+Math.sin(T3*.3)*.8,2.1),at3(LP(L+20),7.6,-1.15),44,d,4);sunAt(at3(LP(L+20),7,0))}
/* ---------- 画面循环：先约下一帧再画，出错也不会黑屏 ---------- */
let last=0,ERR=0;/* 1.4：手机吃力时一级一级退：先少画草和树叶，再降清晰度，最低也有两倍；退了没变快就回来 */
/* 1.5.2（用户 12-27：还是卡）：以前降一级没明显变快就锁回最高、再也不降，慢手机一直卡到底。现在五档：
   慢就一直往下降，稳了以后隔一阵试着升一级，升了又慢就不再试；只有「降两级都一样、而且帧帧都是 33 毫秒」才当成系统锁 30 帧，恢复原来的画质。选好的档记在手机上，下次直接用 */
const DPR=Math.min(3,window.devicePixelRatio||1),LVP=[[1.15,0,0],[1.4,0,0],[1.7,.25,3],[2,.5,2],[2.4,1,2]];let LV=3,FC=0,SHN=2;
const setLV=v=>{LV=Math.max(0,Math.min(4,v));const[p,q,h]=LVP[LV];PR=Math.min(DPR,p);FT_.q=q;SHN=h||2;SHD=h?1:0;SUN.castShadow=!!h;size();try{localStorage.setItem("nw_rc_lv",LV)}catch(e){}};
{let v=3;if((navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4)v=2;try{const k=localStorage.getItem("nw_rc_lv");if(k!=null&&+k>=0&&+k<=4)v=+k}catch(e){}LV=v;setTimeout(()=>setLV(v),0)}
const GOV=(()=>{let n=0,t=0,q=0,skip=30,top=4,base=0,b0=0,dn=0,ok=0,lock=0;return d=>{if(d>.2){n=t=q=0;skip=15;return}if(skip>0){skip--;return}t+=d;q+=d*d;if(++n<45)return;const a=t/n,sd=Math.sqrt(Math.max(0,q/n-a*a));n=t=q=0;if(lock)return;
 if(a>.0215){ok=0;if(!dn){base=a;b0=LV}if(dn>=2&&a>base*.93&&sd<.004&&a>.0315&&a<.0355){lock=1;setLV(b0);return}if(LV>0){dn++;top=Math.min(top,LV-1);if(b0&&dn===1)top=4;setLV(LV-1);skip=20}}
 else{if(dn)top=Math.min(top,LV);dn=0;if(a<.0175&&LV<top&&++ok>=8){ok=0;setLV(LV+1);skip=20}}}})();
/* 飘的东西：枫叶、花瓣，大风天横着吹的草屑，雨点溅起来的水花 */
function blowTick(d){if(!WD||!WD.visible||!TRK||G.ph==="map"||YARD.g.visible)return;const R=Math.random,c=CAM.position,w=TRK.wx===2,F=WD.fall;CAM.getWorldDirection(_w);if(F&&R()<d*26){const q=4+R()*16;FX.put(c.x+_w.x*q+(R()-.5)*16,c.y+1+R()*4.5,c.z+_w.z*q+(R()-.5)*16,(w?7:1.1)+(R()-.5),-.9-R()*.7,(R()-.5)*1.6,pk(F),.10+R()*.06,4,1.6,.15)}
 if(w&&R()<d*30){const q=3+R()*15;FX.put(c.x+_w.x*q+(R()-.5)*16-5,.2+R()*3.4,c.z+_w.z*q+(R()-.5)*14,10+R()*7,(R()-.5)*1.2,(R()-.5)*2,TRK.gr===2?0xffffff:TRK.gr===0?0xa8c060:0xe0c090,.07+R()*.08,1.3,.75,.3)}
 if(TRK.wx===1&&TRK.th!==2)for(let i=0;i<2;i++)if(R()<d*40){const q=3+R()*12;FX.put(c.x+_w.x*q+(R()-.5)*12,.05,c.z+_w.z*q+(R()-.5)*12,(R()-.5),1.2+R(),(R()-.5),0xe4f0f8,.05,.22,.7,9)}}
const _w=V3();
function step3(d){T3+=d;HM.TT.value=T3;catLit();FANU.t.value=T3;FX.U.uH.value=VH*PR*1.1;WXR.up();GRS.up();FX.up(d);blowTick(d);if(WD&&WD.foam)WD.foam.position.z=-PX.RAD-WID-24+Math.sin(T3*.7)*1.2;if(G.on)tickRace(d);else if(G.ph==="end"&&G.o)podium(d);else if(G.ph==="map")mapTick(d);else yardTick(d);SKY.position.copy(CAM.position);SKY.position.y=0;CAM.updateMatrixWorld();cull();if(WD&&WD.bal)WD.bal.forEach((m,i)=>{m.position.y+=Math.sin(T3*.4+i*2)*.006;m.rotation.y+=d*.03})}
function frame(t){requestAnimationFrame(frame);const d0=(t-last)/1000||0;last=t;if(window.__stop)return;try{GOV(d0);const cc_=camCut;step3(Math.min(.05,d0));/* 影子隔一帧才重画，看不出来，省一小半 */R3.shadowMap.autoUpdate=FC++%SHN===0||cc_>0;R3.render(SC,CAM);R3.shadowMap.autoUpdate=true}catch(e){if(ERR++<3)console.error(e)}}
cv.addEventListener("webglcontextlost",e=>e.preventDefault());
