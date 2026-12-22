/* ===================== 奶蛙数字门 2 · 存档、声音、主循环 ===================== */
const VER="0.1.0",SKEY="nwgates2",$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const defS=()=>({v:1,rev:0,st:[],coin:0,sum:0,up:{rate:0,pow:0,wall:0,pick:0,coin:0},own:["naiwa"],hero:"naiwa",best:0,bt:0,ml:[],gift:0,tut:0,spent:0});
let S=defS();try{const o=JSON.parse(localStorage.getItem(SKEY));if(o&&o.v===1)S=Object.assign(defS(),o)}catch(e){}
function save(){S.rev++;try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}CL.dirty=1}
const cleared=()=>{let n=0;while(S.st[n])n++;return n},stars=()=>S.st.reduce((a,b)=>a+(b||0),0);
/* 云存档：先读再写，只往前合并。奶币按「总共赚的 − 总共花的」算，换手机不会多也不会少 */
const TO=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))]);
const CL={st:"off",dirty:0,last:"",async init(){for(let i=0;i<60&&!window.toy;i++)await new Promise(r=>setTimeout(r,300));if(!window.toy||!toy.getCloudStorage){this.st="none";return}
 for(let t=0;t<4;t++){try{const r=await TO(toy.getCloudStorage(["g2_s"]),8000);let c=null;try{c=JSON.parse(r&&r.g2_s)}catch(e){}if(c&&c.v===1){const m=S,st=[];for(let i=0;i<SM.LVN;i++){const a=Math.max(m.st[i]||0,c.st[i]||0);if(a)st[i]=a}const up={};for(const k in m.up)up[k]=Math.max(m.up[k]||0,(c.up||{})[k]||0);S=Object.assign({},m,{st,up,own:[...new Set([...m.own,...(c.own||[])])],hero:(c.rev||0)>m.rev?c.hero:m.hero,best:Math.max(m.best,c.best||0),bt:Math.max(m.bt,c.bt||0),ml:[...new Set([...m.ml,...(c.ml||[])])],gift:Math.max(m.gift,c.gift||0),tut:Math.max(m.tut,c.tut||0),sum:Math.max(m.sum,c.sum||0),spent:Math.max(m.spent,c.spent||0),rev:Math.max(m.rev,c.rev||0)});S.coin=Math.max(0,S.sum-S.spent);save();if(!G)UI.home()}this.st="on";break}catch(e){await new Promise(r=>setTimeout(r,2500))}}
 if(this.st!=="on"){this.st="none";return}this.dirty=1;this.up();setInterval(()=>this.up(),15000);addEventListener("pagehide",()=>this.up());document.addEventListener("visibilitychange",()=>document.hidden&&this.up())},
 async up(){if(this.st!=="on"||!this.dirty)return;const s=JSON.stringify(S);if(s===this.last)return;this.dirty=0;try{await TO(toy.setCloudStorage({g2_s:s}),8000);this.last=s;for(const[b,v]of[[1,Math.floor(S.best)],[2,stars()]])if(v>0&&this["b"+b]!==v){await TO(toy.submitScore({board:b,score:v}),6000);this["b"+b]=v}}catch(e){this.dirty=1}}};
const earn=n=>{n=Math.round(n);S.sum+=n;S.coin+=n},spend=n=>{S.coin-=n;S.spent+=n};
/* ---------- 声音：短促、够响、限流 ---------- */
const LT={};const lim=(k,ms)=>{const n=performance.now();if(n-(LT[k]||0)<ms)return 1;LT[k]=n};
const SND={
 shot(n){if(lim("s",70))return;const c=AU.ctx;if(!c)return;const p=n>8?.7:n>3?.85:1;tone(230*p,.09,"triangle",.17,80);noise(c.currentTime,.05,.13,"lowpass",1500*p,1,300)},
 gate(n){if(lim("g",85))return;this.gk=(performance.now()-(this.gt||0)<600)?Math.min(14,(this.gk||0)+1):0;this.gt=performance.now();const f=523*Math.pow(1.0595,[0,2,4,7,9,12,14,16,19,21,24,26,28,31,33][this.gk]);tone(f,.1,"triangle",.08);tone(f*2,.12,"sine",.045,null,.02)},
 pop(){if(lim("p",45))return;sx("punchH",.16,rnd(1.1,1.7));tone(rnd(300,460),.05,"square",.02,120)},
 ihit(h){if(lim("i",60))return;sx("knock",.42,rnd(.95,1.1));tone(330+h*500,.06,"triangle",.07)},
 unlock(){const c=AU.ctx;if(!c)return;tone(60,.8,"sine",.6,26);noise(c.currentTime,.5,.4,"lowpass",3000,.8,200);sx("glass",.6,.9);[523,659,784,1047].forEach((f,i)=>tone(f,.24,"triangle",.1,null,.08+i*.07));sx(Math.random()<.6?"laugh":"andi",.9,rnd(1,1.15),.2)},
 bomb(){SFX.bigBomb(5);sx("laugh",1,1.2,.3)},ice(){SFX.freeze();sx("glass",.6,.7,.1)},giant(){if(lim("gi",300))return;tone(90,.35,"sine",.4,40);sx("laugh",.45,.7)},
 leak(){if(lim("l",120))return;const c=AU.ctx;if(!c)return;tone(120,.25,"sawtooth",.16,50);noise(c.currentTime,.2,.3,"lowpass",900,1,150);sx("thud",.6,.8)},
 boss(){const c=AU.ctx;if(!c)return;tone(55,1.4,"sawtooth",.22,38);tone(82,1.4,"sawtooth",.14,55);noise(c.currentTime,1.2,.3,"lowpass",500,1,90);sx("laugh",.9,.55,.2)},
 bhit(){if(lim("b",70))return;sx("punchH",.4,rnd(.7,.95))},win(){SFX.win();jingle("end");sx("laugh",1,1.05,.5)},lose(){jingle("lose");SFX.bad()},ui(){SFX.click()},buy(){SFX.coins();SFX.shine()},heal(){tone(880,.12,"sine",.06,1320)}};
/* ---------- 一局 ---------- */
let G=null,TT=0,fz=0,slow=0,hud={},AF=0,last=0;
function begin(lv){const w=lv<0?Math.floor(Math.random()*5):lv/SM.PER|0;stage(w);G=SM.create({lv,hero:S.hero,up:S.up});G.lv=lv;G.world=w;G.paused=0;G.ended=0;G.tip=0;gates(G.L.gates.map(g=>g));setGun(0);PL.rec=0;PT.l.forEach(p=>p.t=p.d);if(PD.m){PD.g.remove(PD.m);PD.m=null}PD.it=null;const B=SM.WORLD[w].bi;BO.m.material.map=tex("img/b_"+B+".webp");BO.m.material.needsUpdate=true;bgm(lv<0?"endless":SM.WORLD[w].mu);UI.hud();CL.up()}
let flying=[];
function events(){let pops=0,ih=0;for(const[k,a]of G.ev){
 if(k==="shot"){PL.rec=1;SND.shot(a);puff(G.cx,1.7,3.7,G.tier>2?3:1,{c:PC.milk,s:.42,v:1.2,u:1.5,d:.3,g:1})}
 else if(k==="gate"){const o=GATES.find(o=>o.q===a[0]);if(o)o.sv+=2.2;SND.gate(a[1])}
 else if(k==="pop"){if(pops++<16){puff(a[0],.6,a[1],a[2]>1?7:2,{c:PC.red,s:a[2]>1?.7:.5,v:1.8,u:3,d:.45})}SND.pop()}
 else if(k==="die"){if(Math.random()<.12)puff(a[0],.5,a[1],1,{c:PC.milk,s:.42,v:1,u:2,d:.35})}
 else if(k==="ihit"){PD.sq=1;if(ih++<4)puff(a[0],1.2,SM.ITZ-1.3,2,{c:PC.gold,s:.28,v:2.4,u:4,d:.5});SND.ihit(1-G.item?.h/G.item?.m||0)}
 else if(k==="item"){if(PD.m)PD.g.remove(PD.m);PD.m=itemModel(a.k,G.tier);PD.g.add(PD.m);PD.it=a;R.shadowMap.needsUpdate=false}
 else if(k==="unlock"){const m=PD.m;PD.m=null;PD.it=null;puff(SM.ITX,1.6,SM.ITZ,46,{c:PC.gold,s:.5,v:6,u:8,d:.9});CM.sh=Math.max(CM.sh,.75);slow=.35;SND.unlock();if(m){m.userData.F.value=1;SC.attach(m);flying.push({m,t:0,k:a,p:m.position.clone()})}UI.big({gun:SM.TIER[G.tier].n,gate:"门升级",bomb:"奶瓶炸弹",ice:"冰冻全场",giant:"巨蛙参战",chest:"奶币到手"}[a],{gun:"一次发射 "+SM.TIER[G.tier].s+" 只",gate:"现在是 ×"+G.gate({l:0}),bomb:"前面全部清空",ice:"大军停住 7 秒",giant:"隔几秒放一只大的",chest:""}[a]);if(G.lv===0)UI.tip(0)}
 else if(k==="bomb"){SND.bomb();CM.sh=1.25;for(let i=0;i<9;i++)puff(SM.LC+rnd(-3,3),.8,10+i*4,16,{c:i%2?PC.fire:PC.milk,s:1.5,v:6,u:8,d:.9});UI.flash("#fff6dc")}
 else if(k==="ice"){SND.ice();for(let i=0;i<8;i++)puff(SM.LC+rnd(-3,3),.8,16+i*5,8,{c:PC.ice,s:.7,v:4,u:5,d:.9});UI.flash("#bfeaff")}
 else if(k==="giant")SND.giant();else if(k==="heal")SND.heal();
 else if(k==="leak"){SND.leak();CM.sh=Math.max(CM.sh,.55);puff(a[0],.6,1.8,8,{c:PC.red,s:.6,v:3,u:4,d:.5});UI.hurt()}
 else if(k==="boss"){SND.boss();bgm("boss2");CM.sh=.9;UI.warn(G.lv<0?"首领来了":SM.WORLD[G.world].boss)}
 else if(k==="bhit"){SND.bhit();if(Math.random()<.4)puff(a[0],rnd(1,3),a[1]-.5,2,{c:PC.milk,s:.45,v:2.5,u:3,d:.4})}
 else if(k==="bdie"){CM.sh=1.4;slow=.8;SND.bomb();for(let i=0;i<5;i++)puff(a[0]+rnd(-1,1),rnd(1,4),a[1],20,{c:i%2?PC.gold:PC.milk,s:.9,v:6,u:9,d:1.1});bgm(G.lv<0?"endless":SM.WORLD[G.world].mu)}
 else if(k==="win"||k==="lose"){G.ended=1;setTimeout(()=>UI.result(),k==="win"?900:700);k==="win"?SND.win():SND.lose()}}
 G.ev.length=0}
function draw(d,t){
 if(G){const f=G.f,e=G.e;for(let i=0;i<f.n;i++){const s=1.2*f.s[i]*(1+f.b[i]*.28);CF.set(i,f.x[i],f.z[i],s,f.b[i],f.ph[i]&7,f.r[i],f.b[i]*.9)}CF.end(f.n);const E=SM.ET;for(let i=0;i<e.n;i++){const T=E[e.k[i]];CE.set(i,e.x[i],e.z[i],1.2*T.s,0,e.ph[i]&7,T.row,e.hit[i]>0?e.hit[i]:0)}CE.end(e.n);CE.U.ice.value=damp(CE.U.ice.value,G.frz>0?1:0,8,d);
  const B=G.boss;BO.m.visible=BO.s.visible=!!B;if(B){const im=BO.m.material.map.image,as=im?im.width/im.height:.7,h=8.2,j=Math.abs(Math.sin(B.ph))*.35;BO.m.position.set(B.x,j,-B.z);BO.m.scale.set(h*as*(1+B.hit*.06),h*(1-B.hit*.05),1);BO.m.rotation.set(-.42,0,Math.sin(B.ph)*.05);BO.m.material.color.setScalar(G.frz>0?.8:1+B.hit*.5);BO.s.position.set(B.x,.03,-B.z)}
  PL.g.position.set(G.cx,0,-2.4);PL.g.rotation.y=damp(PL.g.rotation.y,clamp((G.cx-G.tx)*.12,-.25,.25),10,d);PL_W.forEach(w=>w.rotation.x=G.cx*2.6);
  const it=G.item;PD.lb.draw(it?fmt(Math.max(0,it.h)):"",{c:"#ffffff"});PD.n.visible=!!it;if(it&&PD.m){const k=Math.min(1,it.t/.5),q=1-Math.pow(1-k,3);PD.sq=Math.max(0,PD.sq-d*7);PD.m.scale.set(q*(1+PD.sq*.05),q*(1-PD.sq*.07),q*(1+PD.sq*.05));PD.m.position.y=.4;PD.m.position.x=PD.sq*rnd(-.05,.05);PD.m.userData.F.value=clamp(1-it.h/it.m,0,.98);PD.m.rotation.y=it.k==="gun"?-.28:Math.sin(t*1.2)*.25;PD.n.scale.setScalar(1+PD.sq*.12)}
  for(const o of GATES){o.sv+=(1-o.s)*220*d-o.sv*15*d;o.s=clamp(o.s+o.sv*d,.85,1.3);o.g.position.x=o.q.cx==null?o.q.x:o.q.cx;o.t.scale.setScalar(o.s);o.pane.material.uniforms.f.value=clamp((o.s-1)*3,0,1);o.pane.material.uniforms.t.value=t;o.lb.draw("×"+G.gate(o.q))}}
 else{CF.end(0);BO.m.visible=BO.s.visible=false;PD.n.visible=false}
 flying=flying.filter(q=>{q.t+=d*1.5;const u=q.t,k=u<.3?0:(u-.3)/.7,m=q.m,tx=G?G.cx:0;if(u>=1){SC.remove(m);if(q.k==="gun"&&G){setGun(G.tier)}PL.pv=5;puff(tx,1.4,3,18,{c:PC.gold,s:.4,v:4,u:5,d:.6});return false}const e=k*k*(3-2*k),z0=-SM.ITZ;m.position.set(lerp(SM.ITX,tx,e),1.2+Math.sin(Math.min(1,u*1.2)*Math.PI)*3.2,lerp(z0,-2.4,e));m.rotation.y+=d*9;m.scale.setScalar(lerp(1.15,.5,e));return true});
 PL.pv+=(1-PL.pop)*240*d-PL.pv*14*d;PL.pop=clamp(PL.pop+PL.pv*d,.7,1.5);PL.rec=Math.max(0,PL.rec-d*9);if(PL.b){PL.b.scale.set(PL.pop*(1+PL.rec*.07),PL.pop*(1-PL.rec*.1),PL.pop);PL.b.position.z=PL.rec*.22}
 for(const l of LAMPS){l.h.rotation.z=Math.sin(t*.9+l.p)*.05;l.s.material.opacity=.7+Math.sin(t*5+l.p)*.06}
 parts(d)}
/* 首页：红海往下走、奶蛙一直射，当背景 */
let HM=null;function homeSim(){HM=SM.create({lv:4,seed:7,hero:S.hero});HM.L.gates=[{x:2.5,w:4.2,l:3,z:9.5}];HM.tx=HM.cx=2.5;HM.item=null;HM.itCd=1e9;gates(HM.L.gates)}
function tick(d,t){TT+=d;let rd=d;if(slow>0){slow-=d;rd*=.35}
 if(G&&!G.paused&&!G.ended){let n=Math.min(4,Math.max(1,Math.round(rd*60)));const h=rd/n;for(let i=0;i<n;i++)G.step(h);events();UI.upd(d)}else if(G)G.ev.length=0;
 if(!G&&HM){HM.step(Math.min(.03,d));HM.ev.length=0;HM.base=HM.bmax;for(let i=HM.e.n-1;i>=0;i--)if(HM.e.z[i]<18)HM.e.h[i]=1e-4;const g=G;G=HM;draw(d,t);G=g}else draw(d,t);
 cam(d,!G);R.render(SC,CAM)}
let slowN=0,fN=0;function loop(ms){requestAnimationFrame(loop);const d=Math.min(.05,(ms-last)/1000||.016);last=ms;if(document.hidden)return;/* 卡了就降清晰度 */if(G&&!G.paused){fN++;if(d>.026)slowN++;if(fN>120){if(slowN>60&&DPR>1){DPR=Math.max(1,DPR-.35);fit()}fN=slowN=0}}tick(d,ms/1000)}
/* ---------- 手指 ---------- */
{let id=null,x0=0,c0=0;const wpp=()=>{const a=proj(SM.CX0,0,3),b=proj(SM.CX1,0,3);return(SM.CX1-SM.CX0)/Math.max(60,b[0]-a[0])};
 cv.addEventListener("pointerdown",e=>{if(!G||G.paused)return;id=e.pointerId;x0=e.clientX;const w=wpp(),p=proj(G.cx,0,3)[0];/* 点哪里去哪里，拖着就跟手 */if(Math.abs(e.clientX-p)*w>1.2)G.tx=clamp(G.cx+(e.clientX-p)*w,SM.CX0,SM.CX1);c0=G.tx;try{cv.setPointerCapture(id)}catch(q){}});
 cv.addEventListener("pointermove",e=>{if(e.pointerId!==id||!G)return;G.tx=clamp(c0+(e.clientX-x0)*wpp()*1.12,SM.CX0,SM.CX1);if(G.tx<=SM.CX0||G.tx>=SM.CX1){c0=G.tx;x0=e.clientX}});for(const v of["pointerup","pointercancel"])cv.addEventListener(v,e=>{if(e.pointerId===id)id=null});
 const K={};addEventListener("keydown",e=>{K[e.key]=1;if(e.key==="Escape"&&G)UI.pause()});addEventListener("keyup",e=>K[e.key]=0);setInterval(()=>{if(G&&!G.paused){if(K.ArrowLeft||K.a)G.tx=Math.max(SM.CX0,G.tx-.3);if(K.ArrowRight||K.d)G.tx=Math.min(SM.CX1,G.tx+.3)}},16)}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&G&&!G.ended&&!G.paused)UI.pause()});addEventListener("resize",()=>{window.SAFE&&SAFE();fit()});
