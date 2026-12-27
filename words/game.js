/* ===================== 奶蛙背单词 · 流程 =====================
   首页就是一包卡 → 撕 → 抽 → 搓五张 → 摊开看 → 再来一包 / 图鉴 */
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],RKN={R:1,UR:2,SR:3,SSR:4},app=$("#app");
let T3=0,camK=1.21,camT=1.21,bgA=0,G={ph:"load"},PACK=null,CV=null,U=UNITS[0];const TW=[];
const tw=(d,f,o={})=>new Promise(r=>TW.push({t:-(o.w||0),d,f,e:o.e||ez,r}));
const own=id=>S.w[id],cnt=()=>U.w.filter(w=>own(w.id)).length;
S.pk=S.pk||0;S.py=S.py||0;
/* 出卡：越往后越可能好；最后一张保底「常用」以上；连着十二包没稀有就必出 */
function roll(){roll_();const L=[],left=Math.max(0,lim()-S.day.nw);let nw=0;for(let i=0;i<5;i++){let x=Math.random()*100,r=x<2.4?"SSR":x<11?"SR":x<37?"UR":"R";if(i===4){if(r==="R")r="UR";if(S.py>=11)r="SSR"}
  const no=L.map(q=>q.W),pool=k=>U.w.filter(w=>w.r===k&&!no.includes(w));let P=pool(r);if(!P.length)P=U.w.filter(w=>!no.includes(w)&&w.r!=="SSR");let N=P.filter(w=>!own(w.id)),O=P.filter(w=>own(w.id));
  /* 新词没拿全时多给新词，但每包留着复习 */let W;if(nw<left&&N.length&&(Math.random()<.72||!O.length)){W=pick(N);nw++}else W=O.length?pick(O.sort((a,b)=>own(a.id)[1]-own(b.id)[1]).slice(0,3)):pick(P);
  L.push({W,rk:RKN[W.r],foil:Math.random()<.07?1:0,rev:own(W.id)?1:0})}
 S.py=L.some(q=>q.rk===4)?0:S.py+1;return L.sort((a,b)=>(a.rk+a.foil*2.5)-(b.rk+b.foil*2.5))}
/* ---------- 声音 ---------- */
/* 都在 mus.js */
/* ---------- 首页：一包 ---------- */
async function boot(){const[w,c]=await Promise.all([wrapper(U),cover(U),document.fonts&&document.fonts.load('800 40px Lexend')]);PACK=new Pack(TX(w.c),TX(w.m));SC.add(PACK.g);CV=c;home()}
function home(){MUS.hot(0);SND.hn=-1;G={ph:"home",cards:[],i:-1,ty:0,vx:0,vy:0};PACK.reset();camT=(window.FITA||.46)>.5?1.36:1.21;bgA=0;BGU.gc.value.set(U.c[0]);PACK.g.position.y=6;tw(.75,k=>{PACK.g.position.y=lerp(6,-.10,k);PACK.g.rotation.z=(1-k)*.25},{e:t=>{const c=1.35;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)}}).then(()=>G.ph==="home"&&hud());hud();
 G.L=roll();/* 卡面在你撕之前就画好 */G.ready=Promise.all(G.L.map(q=>face(q.W,q.foil,q.rev))).then(F=>{G.F=F})}
const IC={menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',mail:'<path d="M3.500 6h17v12h-17zM3.500 7l8.500 6.500L20.500 7"/>',cup:'<path d="M7 4h10v5a5 5 0 01-10 0zM7 5.500H4c0 3 1 4.500 3.300 4.800M17 5.500h3c0 3-1 4.500-3.300 4.800M12 14v4M8 20h8"/>',rank:'<path d="M4 20v-7h5v7M9.500 20V5h5v15M15 20V10h5v10"/>',cloud:'<path d="M7 18a4 4 0 01-.5-8 6 6 0 0111.300 1.200A3.500 3.500 0 0117 18z"/>',home:'<path d="M4 11l8-7 8 7v9h-5.500v-5h-5v5H4z"/>',heart:'<path d="M12 20C5 15.500 3.500 12 3.500 9A4.300 4.300 0 0112 7.500 4.300 4.300 0 0120.500 9c0 3-1.500 6.500-8.500 11z"/>',lock:'<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 017 0v3"/>',book:'<path d="M12 6.2C10 4.700 7 4.200 3.500 4.500v14c3.500-.3 6.500.2 8.500 1.700 2-1.500 5-2 8.500-1.700v-14C17 4.200 14 4.700 12 6.200zM12 6.200v14"/>',ear:'<path d="M4 9.500v5h3.500l5 4v-13l-5 4zM16 9a4.500 4.500 0 010 6M18.700 6.300a8.300 8.300 0 010 11.400"/>',say:'<path d="M4 5h16v11H11l-4.500 4v-4H4zM8 9.300h8M8 12.300h5"/>',note:'<path d="M9 18V6l10-2v12M9 18a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0zM19 16a2.500 2.500 0 11-5 0 2.500 2.500 0 015 0z"/>',mute:'<path d="M4 9.500v5h3.500l5 4v-13l-5 4zM16.500 9.500l5 5M21.500 9.500l-5 5"/>'},ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
function hud(){const h=$("#hud"),p=G.ph;h.className=p;if(p==="home")h.innerHTML=`<button id="bk">${ic("book")}<b>${cnt()}</b><span>/ ${U.w.length}</span></button><button id="mn" aria-label="更多">${ic("menu")}${RED()?"<s></s>":""}</button><div class="hint"><i></i><p>按住虚线，往右撕</p></div><div class="ft">今天新词 ${S.day.nw}　拆了 ${S.pk} 包</div>`;
 else if(p==="view"){const c=G.cards[G.i],n=G.L.length;h.innerHTML=`<div class="dots">${G.L.map((q,i)=>`<i class="${i<G.i?"d":i===G.i?"on":""} k${q.rk}${i<=G.i?"":" u"}"></i>`).join("")}</div>${c&&c.W&&!c.ask?`<div class="act"><button id="s1">${ic("ear")}<span>听单词</span></button><button id="s2">${ic("say")}<span>听例句</span></button></div>`:""}${c&&c.ask?askHTML(c):""}`;
  if($("#s1"))$("#s1").onclick=()=>VO.say(c.W,"w");if($("#s2"))$("#s2").onclick=()=>VO.say(c.W,"e");$$("[data-a]").forEach(b=>b.onclick=()=>answer(c,b))}
 else if(p==="sum"){const nw=G.L.filter(q=>q.nw).length;h.innerHTML=`<div class="sm"><h2>${nw?`新词 ${nw} 个`:"都是老朋友"}</h2><p>点一张，听它怎么念</p></div><div class="go2"><button id="again">再拆一包</button><button id="bk" class="g">${ic("book")}图鉴 ${cnt()}/${U.w.length}</button></div>`;$("#again").onclick=()=>{SFX.ui();clearCards();home()}}
 else h.innerHTML="";if($("#mn"))$("#mn").onclick=()=>{SFX.ui();pMore()};if($("#bk"))$("#bk").onclick=()=>{SFX.ui();book()}}
/* ---------- 抽到重复的：盖住中文，选对了升星 ---------- */
function askHTML(c){return`<div class="ask"><p>抽到过的，还记得吗？</p><div>${c.opt.map(o=>`<button data-a="${o.id}">${o.zh}</button>`).join("")}</div></div>`}
function answer(c,b){if(c.done)return;c.done=1;const ok=b.dataset.a===c.W.id;grade(c.W.id,ok);if(ok){S.ok=(S.ok||0)+1;S.cr=(S.cr||0)+1;S.rr=Math.max(S.rr||0,S.cr)}else S.cr=0;b.classList.add(ok?"ok":"no");$$("[data-a]").forEach(x=>x.dataset.a===c.W.id&&x.classList.add("ok"));if(ok){SFX.coin();if(S.cr===5)AU.clip&&AU.clip("andi",.8);burst(V3(0,-.4,.2),26,{c:["#ffe08a","#fff"],v:2.6,star:1,s:.13,g:-1})}else SFX.miss&&SFX.miss();save();
 setTimeout(async()=>{const f=await face(c.W,c.foil,0);c.u.map.value.dispose();c.u.map.value=TX(f.c);c.ask=0;tw(.35,k=>{c.pop=Math.sin(k*3.14)*.05});VO.say(c.W,"w");if(G.ph==="view")hud()},ok?520:1000)}
/* ---------- 撕 ---------- */
let D=null,HOLD=null;const gl=$("#gl");
gl.onpointerdown=e=>{AU.unlock();const p=toW(e);D={p,q:p.clone(),t:performance.now(),x:e.clientX,y:e.clientY,vy:0,mv:0};try{gl.setPointerCapture(e.pointerId)}catch(_){}
 if(G.ph==="home"){const d0=D,go=()=>{D=d0;const p=d0.q;const l=PACK.g.worldToLocal(p.clone());if(Math.abs(l.y-TY)<.75&&l.x<PW*.5&&l.x<-PW*.5+Math.max(.9,PACK.u.uT.value*PW+.8)){D.tear=1;D.ox=l.x-(-PW*.5+PACK.u.uT.value*PW);D.ox=Math.max(0,D.ox)*(PACK.u.uT.value>.02?1:.6);tw(.12,k=>PACK.u.uSq.value=k);$("#hud").classList.add("tr")}SND.crinkle(.55)};/* 第一包免费，第二包起关注三连一次；早就三连过的，手没松就接着撕 */if(S.pk>=1&&window.FOLLOW_GATE&&!FOLLOW_OK()){D=null;HOLD=d0;FOLLOW_GATE({ok(){if(HOLD===d0&&G.ph==="home")go()},no(){}});return}go()}
 else if(G.ph==="view"){const c=G.cards[G.i];if(c&&!c.ask&&!c.busy){D.card=c;D.y0=c.oy||0}}
 else if(G.ph==="sum"){const c=hitSum(p);if(c){SFX.pop&&SFX.pop();tw(.4,k=>{c.pop=Math.sin(k*3.14)*.10});VO.say(c.W,"w")}}};
gl.onpointermove=e=>{if(!D){if(HOLD)HOLD.q=toW(e);return}const p=toW(e),dt=Math.max(1,performance.now()-D.t),dy=p.y-D.q.y;D.vy=D.vy*.6+.4*(dy/dt*1000);D.t=performance.now();D.mv+=Math.abs(e.clientX-D.x)+Math.abs(e.clientY-D.y);D.x=e.clientX;D.y=e.clientY;D.q=p;
 if(D.tear){const l=PACK.g.worldToLocal(p.clone()),k=clamp((l.x-D.ox+PW*.5)/PW,0,1),o=PACK.u.uT.value;if(k>o){const n=k-o;D.ac=(D.ac||0)+n;while(D.ac>.026){D.ac-=.026;if(performance.now()-(D.ct||0)>34){D.ct=performance.now();SND.crack(k,(k-o)*14)}if(Math.random()<.55){const w=PACK.g.localToWorld(V3(-PW*.5+k*PW,TY,.35));spark(w,V3((Math.random()-.3)*1.6,.6+Math.random()*1.6,1),{c:pick(["#ffffff","#d9dbe4",U.c[0],U.c[1]]),s:.035+Math.random()*.035,l:.9,g:-5})}try{navigator.vibrate&&navigator.vibrate(4)}catch(_){}}
   PACK.u.uT.value=k;PACK.u.uHot.value=.8;if(k>.955)ripped()}}
 else if(D.card){const c=D.card,nx=G.cards[G.i+1],hot=nx&&(nx.rk>=3||nx.foil),y=Math.max(-.12,D.y0+(p.y-D.p.y)*(hot?.86:1));if(Math.abs(y-(c.oy||0))>.03){D.rb=(D.rb||0)+Math.abs(y-c.oy);if(D.rb>.10){D.rb=0;SND.rub(clamp(y/KH,0,1));if(hot){SND.hum(clamp(y/KH,0,1));try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}}}}c.oy=y;c.tb=clamp(.10+Math.abs(D.vy)*.05+y*.10,0,.55)}};
const up=()=>{const d=D;D=null;HOLD=null;if(!d)return;if(d.tear){tw(.2,k=>PACK.u.uSq.value=1-k);$("#hud").classList.remove("tr");PACK.u.uHot.value=0}
 if(d.card){const c=d.card,nx=G.cards[G.i+1],hot=nx&&(nx.rk>=3||nx.foil),y=c.oy||0;c.tb=0;if(d.mv<8&&c.W){VO.say(c.W,"w");c.oy=0;return}if(y>KH*(hot?.62:.34)||(!hot&&d.vy>5&&y>.25))fly(c);else{const y0=y;SND.slip();tw(.28,k=>c.oy=y0*(1-k))}}};
gl.onpointerup=gl.onpointercancel=up;
async function ripped(){if(G.ph!=="home")return;G.ph="rip";if(D)D.tear=0;const u=PACK.u,s=PACK.strip;u.uT.value=1.04;u.uHot.value=0;SFX.rip();MUS.hot(1);try{navigator.vibrate&&navigator.vibrate([12,20,30])}catch(_){}hud();const pw=PACK.g.localToWorld(V3(.6,TY,.3));burst(pw,26,{w:2.4,v:2.4,up:1.6,c:["#fff","#d9dbe4",U.c[0],U.c[1]],s:.06,g:-6});
 tw(.85,k=>{s.position.set(k*2.6,k*2.2-k*k*1.2,k*1.6);s.rotation.set(-k*1.1,k*.7,-k*1.3)},{e:t=>t}).then(()=>s.visible=false);tw(.3,k=>u.uSq.value=1-k);tw(.42,k=>u.uGape.value=k);
 await G.ready;G.cards=[new Card(CV,0,0)].concat(G.F.map((f,i)=>{const q=G.L[i],c=new Card(f,q.rk,q.foil,q.W);c.q=q;if(q.rev){c.ask=1;const O=U.w.filter(w=>w!==q.W&&w.zh!==q.W.zh).sort(()=>Math.random()-.5).slice(0,2).concat(q.W).sort(()=>Math.random()-.5);c.opt=O}return c}));G.F=null;
 G.cards.forEach((c,i)=>{c.k=i;c.inp=1;c.m.renderOrder=5-i*.1});G.i=0;G.sy=-.34;
 await new Promise(r=>tw(.38,()=>{},{}).then(r));SND.slip();G.ph="draw";camT=1;
 /* 卡从口子里顶出来，包往下掉 */tw(.95,k=>{PACK.g.position.y=-.10-k*k*8.4;PACK.g.rotation.z=-k*.10;PACK.g.rotation.x=k*.25},{w:.30,e:t=>t}).then(()=>PACK.g.visible=false);SND.deck();setTimeout(()=>SND.drop(),330);
 await tw(.80,k=>{G.sy=lerp(-.34,.16,k)},{w:.05,e:t=>sm(0,1,t)});G.cards.forEach(c=>c.inp=0);G.ph="view";SFX.flip&&SFX.flip();S.pk++;save();hud()}
/* 上面那张飞走，露出下一张 */
async function fly(c){if(c.busy)return;c.busy=1;const y0=c.oy||0,nx=G.cards[G.i+1];SND.slip();tw(.34,k=>{c.oy=y0+k*6.2;c.rz=k*.22;c.tb=.3*(1-k)},{e:t=>t*t*.5+t*.5}).then(()=>{if(!c.sum)c.gone=1});VO.stop();
 if(!nx)return sum();G.i++;nx.busy=1;await tw(.12,()=>{});reveal(nx);setTimeout(()=>nx.busy=0,nx.rk>=3||nx.foil?500:120);hud()}
function reveal(c){const q=c.q,hot=c.rk>=3||c.foil;if(!own(c.W.id)){S.w[c.W.id]=[1,today()+1,0];S.day.nw++;q.nw=1}if(c.foil){S.w[c.W.id][2]=1;S.fo=(S.fo||0)+1}save();G.fl=0;
 if(hot){const g=c.rk===4,col=c.foil?["#ff9ad1","#ffe07a","#9ff3b8","#7fc4ff","#c79bff"]:g?["#ffd257","#fff3c4","#ffb01e"]:["#c79bff","#f1e2ff","#8f52e0"];BGU.gc.value.set(c.foil?"#bfe9ff":g?"#ffc23c":"#a864ff");bgA=g?1.5:1.0;flash(g?.95:.6);burst(V3(0,0,-.1),g?90:46,{c:col,v:g?6.5:4.6,star:1,s:g?.26:.19,g:-1.2,l:1.3});tw(.7,k=>{c.pop=Math.sin(k*3.14159)*(g?.13:.08)});SFX.reveal((c.foil?"F":"")+(g?"SSR":"SR"));try{navigator.vibrate&&navigator.vibrate(g?[40,40,120]:[30,20,40])}catch(_){}
  if(g)setTimeout(()=>AU.clip&&AU.clip("laugh1"),650);setTimeout(()=>!c.ask&&VO.say(c.W,"w"),g?1500:850)}
 else{SFX.flip();if(c.rk===2)SFX.reveal("UR");bgA=0;tw(.3,k=>{c.pop=Math.sin(k*3.14159)*.025});setTimeout(()=>!c.ask&&G.cards[G.i]===c&&VO.say(c.W,"w"),240)}}
let FL=0;const flash=v=>{FL=v};
/* ---------- 摊开 ---------- */
/* 上排三张小的，下排两张大的（越往后越好） */const sumPos=i=>{const top=i<3,s=top?.327:.47,x=top?i-1:i-3.5;return[x*KW*(s+.014),top?KH*.262:-KH*.156,s]};
function sum(){G.ph="sum";bgA=.35;BGU.gc.value.set(U.c[0]);doStreak();save();CL.up();CL.sc();G.cards.slice(1).forEach((c,i)=>{c.m.visible=true;c.gone=0;c.sum=1;c.rz=0;c.pop=0;c.m.renderOrder=i;c.u.uBend.value=0;c.oy=0;const[x,y,z]=sumPos(i);c.sx=x;c.sy=y;c.ss=z;c.sk=0;c.m.position.set(0,-5,0);setTimeout(()=>SFX.flip&&SFX.flip(),i*90);tw(.55,k=>c.sk=k,{w:i*.09})});G.cards[0].gone=1;hud()}
const hitSum=p=>G.cards.slice(1).find(c=>Math.abs(p.x-c.sx)<KW*c.ss/2&&Math.abs(p.y-c.sy)<KH*c.ss/2);
function clearCards(){G.cards.forEach(c=>c.kill());G.cards=[]}
/* ---------- 图鉴 ---------- */
const TH={};async function thumb(W){if(TH[W.id])return TH[W.id];const f=await face(W,own(W.id)&&own(W.id)[2]),c=cv(500,698),g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(f.c,0,0,500,698);return TH[W.id]=c.toDataURL("image/jpeg",.86)}
async function book(){const b=$("#book");b.className="on";b.innerHTML=`<header><h2>${U.n}</h2><span>${cnt()} / ${U.w.length}</span><button id="bx">关上</button></header><div class="gr">${U.w.map((w,i)=>own(w.id)?`<button data-i="${i}" class="k${RKN[w.r]}"><i></i><em>${"★".repeat(Math.min(5,Math.max(0,own(w.id)[0]-1)))}</em></button>`:`<button class="no" data-n="${i}"><i>${String(i+1).padStart(3,"0")}</i><em></em></button>`).join("")}</div>`;$("#bx").onclick=()=>{SFX.ui();b.className=""};
 $$(".gr [data-i]").forEach(e=>e.onclick=()=>zoom(U.w[+e.dataset.i]));for(const w of U.w)if(own(w.id)){const u=await thumb(w),e=$(`.gr [data-i="${w.j}"] i`);if(!e)return;e.style.backgroundImage=`url(${u})`}}
async function zoom(W){SFX.flip&&SFX.flip();const f=await face(W,own(W.id)[2]),z=$("#zm");z.innerHTML="";f.c.className="zc";z.append(f.c);z.className="on";z.onclick=()=>{z.className="";VO.stop()};f.c.onclick=e=>{e.stopPropagation();VO.say(W,"e")};VO.say(W,"w")}
/* ---------- 每一帧 ---------- */
const tilt=V3(0,0,0),tgt=V3(0,0,0);addEventListener("deviceorientation",e=>{if(e.gamma==null)return;G.gy=[clamp(e.gamma/35,-1,1),clamp((e.beta-45)/35,-1,1)]});
function step3(d){T3+=d;UN.T.value=T3;for(let i=0;i<TW.length;i++){const q=TW[i];q.t+=d;if(q.t<0)continue;const k=Math.min(1,q.t/q.d);q.f(q.e(k));if(k>=1){TW.splice(i--,1);q.r()}}
 if(D&&!D.tear)tgt.set(clamp(D.q.x/1.5,-1,1),clamp(D.q.y/2.2,-1,1),0);else tgt.set(Math.sin(T3*.7)*.38+(G.gy?G.gy[0]*.7:0),Math.sin(T3*.53+1)*.25+(G.gy?G.gy[1]*.5:0),0);tilt.lerp(tgt,1-Math.exp(-d*6));UN.TILT.value.copy(tilt);
 camK=lerp(camK,camT,1-Math.exp(-d*5));CAM.position.z=G.cz*camK;BGU.g.value=lerp(BGU.g.value,bgA*.55,1-Math.exp(-d*5));
 if(PACK&&PACK.g.visible){const g=PACK.g;PACK.u.uBrea.value=Math.sin(T3*1.7);if(G.ph==="home"){const q=D&&D.tear?.25:1;g.rotation.y=tilt.x*.30*q;g.rotation.x=-tilt.y*.16*q}}
 G.cards&&G.cards.forEach((c,i)=>{const m=c.m;if(c.gone){m.visible=false;return}if(c.sum){const k=c.sk,s=lerp(.6,c.ss,k)*(1+(c.pop||0));m.position.set(c.sx*k,lerp(-5,c.sy,k),.02*i);m.rotation.set(-tilt.y*.10,tilt.x*.22+(1-k)*2.4,(1-k)*.4);m.scale.setScalar(s);c.u.uShade.value=1;c.u.uGlow.value=0;return}
  const dp=i-G.i;m.visible=dp<4&&dp>-2;const top=dp<=0;m.renderOrder=10-dp+(c.inp?-6:0);const jx=(i%2?1:-1)*.012*Math.max(0,dp),oy=c.oy||0;
  const nxt=G.cards[G.i],lift=dp===1&&nxt?clamp((nxt.oy||0)/KH,0,1):0;{/* 一摞卡一起倾斜，按法线方向隔开，不会互相穿 */const ax=c.inp?0:-tilt.y*.12,ay=c.inp?0:tilt.x*.24,z=-.03*dp+(oy>.01?.06:0);m.position.set(jx+Math.sin(ay)*z,(G.sy||0)+oy*Math.cos(ax)-Math.sin(ax)*z,z+Math.sin(ax)*oy);m.rotation.set(ax,ay,(c.rz||0)+(c.inp?0:jx*.8))}m.scale.setScalar((c.inp?1:1)*(1+(c.pop||0)));
  c.b=lerp(c.b||0,c.tb||0,1-Math.exp(-d*12));c.u.uBend.value=c.b;c.u.uShade.value=dp>0?lerp(.45,1,Math.min(1,lift*1.7)):1;
  /* 底下压着好卡：边上漏光 */const hot=dp===1&&(c.rk>=3||c.foil)&&nxt&&nxt.oy>.02;c.u.uGlow.value=lerp(c.u.uGlow.value,hot?.55+.35*Math.sin(T3*9):0,1-Math.exp(-d*9));if(hot){c.u.uGc.value.set(c.foil?"#9ff3ff":c.rk===4?"#ffc23c":"#b56bff");bgA=.15+lift*.8;BGU.gc.value.copy(c.u.uGc.value);if(Math.random()<d*26*lift)spark(V3((Math.random()-.5)*KW,-KH*.5+.16+lift*KH*Math.random(),.2),V3((Math.random()-.5)*.6,.8+Math.random(),.3),{c:"#"+c.u.uGc.value.getHexString(),star:1,s:.12,g:.4,l:.8})}});
 fxStep(d);if(FL>0){FL=Math.max(0,FL-d*2.2);$("#fl").style.opacity=FL}else if(FL===0){FL=-1;$("#fl").style.opacity=0}}
const fit=()=>{window.SAFE&&SAFE();size();G.cz=CAM.position.z;CZ=CAM.position.z};let CZ=1;Object.defineProperty(G,"cz",{get:()=>CZ,set:()=>{},configurable:true});
{const g0=G;const mk=()=>{Object.defineProperty(G,"cz",{get:()=>CZ,set:()=>{},configurable:true})};const h0=home;home=function(){h0();mk()}}
addEventListener("resize",fit);fit();let lt=0;function loop(t){requestAnimationFrame(loop);const d=Math.min(.05,(t-lt)/1000||.016);lt=t;if(document.hidden||window.__stop)return;step3(d);R3.render(SC,CAM);
 /* 吃力就降清晰度，降了没用还原 */const q=loop;q.a=(q.a||.017)+(d-(q.a||.017))*.05;if(!q.x&&(q.n=(q.n||0)+1)>120){q.n=0;if(q.p&&q.a>q.p*.87){QLV=1;fit();q.x=1}else if(q.a>.026&&QLV>.6){q.p=q.a;QLV-=.18;fit()}else q.p=0}}
requestAnimationFrame(loop);boot();CL.init();
