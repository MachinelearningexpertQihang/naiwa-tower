/* 奶蛙彩票店 v0.3（外观回到 0.1 的夜晚小店，功能保留 0.2 的 5 连刮、财富榜）
   · 每月一期，本期奖池 10 亿奶蛙币。特等/一等/二等/三等奖名额有限，刮完就没（全服共享）。
   · 全服共享靠 B站 排行榜：
     1 号榜（本月）= 头奖名额：特等记 2 分、一等记 1 分
     2 号榜（本月）= 二等/三等名额：二等记 2 分、三等记 1 分
     3 号榜 = 财富榜：记每个人累计刮到的奶蛙币 ÷100（榜分上限 1677 万，÷100 后够用），日/周/月/总都能看
     榜上每人只记一条最高分，所以：每人每期最多中一个头奖、一个二/三等奖。读出来的人数 = 已开出的名额。
   · 四/五/六等奖当场兑，不占名额。
   · 刮卡机会：新手 3 张、每天来店 1 张、连续 7 天再送 3 张、视频投币 1 个换 1 张、收藏换 2 张（每个视频只算一次）。
   · 存档：本地 + B站 云存档；领过的记录只往前走，每次刮完、领完立刻上云。 */
"use strict";
const VER="0.4.3";
const POOL_TOTAL=1e9;
const TIERS=[ // 名字、奖金、概率、名额(0=不限)、图案
 {n:"特等奖",s:"特等",a:66660000,p:.0002,q:8,img:"s0"},
 {n:"一等奖",s:"一等",a:8880000,p:.002,q:44,img:"s1"},
 {n:"二等奖",s:"二等",a:660000,p:.015,q:100,img:"s2"},
 {n:"三等奖",s:"三等",a:66000,p:.05,q:100,img:"s3"},
 {n:"四等奖",s:"四等",a:6666,p:.15,q:0,img:"s4"},
 {n:"五等奖",s:"五等",a:666,p:.25,q:0,img:"s5"},
 {n:"六等奖",s:"六等",a:66,p:.22,q:0,img:"s6"}];
const NOWIN=7;
const CHAR_N=["彩虹奶蛙","骑士奶蛙","功夫奶蛙","恶魔奶蛙","茶壶奶蛙","奶蛙","奶蛙蛋"];
const VIDEOS=["BV1vNSAzgEPR"];   // 奶蛙刮刮乐宣传片（用户定：只认这个视频的投币/收藏换刮卡；以后要加视频就往里加 BV 号，SDK 只能查作者自己的视频）
const PITY=50;                   // 连续 50 张没中二等奖以上，下一张保底二等奖（名额没了就往下降）
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>Math.round(n).toLocaleString("zh-CN");
const yi=n=>{if(n>=1e8)return(Math.floor(n/1e6)/100)+"亿";if(n>=1e4)return(Math.round(n/1e3)/10)+"万";return fmt(n)};
const today=()=>{const d=new Date;return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
const period=()=>{const d=new Date;return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const dayN=s=>{const[a,b,c]=s.split("-").map(Number);return Math.round(new Date(a,b-1,c).getTime()/864e5)};
const esc=s=>String(s==null?"":s).replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- B站 SDK ---------- */
function T(){return window.toy||null}
function waitToy(ms=5000){return new Promise(r=>{const t0=Date.now();const f=()=>{if(window.toy)return r(window.toy);if(Date.now()-t0>ms)return r(null);setTimeout(f,120)};f()})}
const tmo=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))]);

/* ---------- 存档 ---------- */
const KEY="naiwa-lottery";
function blank(){return{v:2,t:0,tk:0,n:0,sum:0,lit:{},hist:[],won:{},day:{last:"",streak:0},nb:0,vid:{},pity:0,pend:[],rich:0,fol:0}}
let S=blank();
try{const j=JSON.parse(localStorage.getItem(KEY)||"null");if(j&&j.v)S=Object.assign(blank(),j)}catch(e){}
function save(up){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(up)cloudUp()}
/* 合并：整体取较新的一份；但「领过」的记录只往前走，中过的奖取并集 */
function merge(c){if(!c||!c.v)return;const L=S,N=(c.t||0)>(L.t||0)?Object.assign(blank(),c):Object.assign(blank(),L);
 N.nb=Math.max(L.nb||0,c.nb||0);
 const dl=[L.day,c.day].filter(x=>x&&x.last).sort((a,b)=>dayN(b.last)-dayN(a.last));if(dl[0])N.day=Object.assign({},dl[0]);
 N.vid={};for(const src of[L.vid||{},c.vid||{}])for(const[k,v]of Object.entries(src)){const a=N.vid[k]||{c:0,f:0};N.vid[k]={c:Math.max(a.c||0,v.c||0),f:Math.max(a.f||0,v.f||0)}}
 N.won={};for(const src of[c.won||{},L.won||{}])for(const[p,w]of Object.entries(src))N.won[p]=Object.assign({},N.won[p]||{},w);
 N.lit={};for(const src of[c.lit||{},L.lit||{}])for(const[k,v]of Object.entries(src))N.lit[k]=Math.max(N.lit[k]||0,v);
 N.fol=Math.max(L.fol||0,c.fol||0);N.n=Math.max(L.n||0,c.n||0);N.sum=Math.max(L.sum||0,c.sum||0);N.rich=Math.max(L.rich||0,c.rich||0);S=N;save(false)}
let upT=0;function cloudUp(){const t=T();if(!t||!t.setCloudStorage)return;clearTimeout(upT);upT=setTimeout(()=>{try{t.setCloudStorage({lt:JSON.stringify(S)}).catch(()=>{})}catch(e){}},50)}
async function cloudLoad(){const t=await waitToy(4000);if(!t||!t.getCloudStorage)return;try{const r=await tmo(t.getCloudStorage(["lt"]),4000);if(r&&r.lt)merge(JSON.parse(r.lt))}catch(e){}}

/* ---------- 声音 ---------- */
/* 声音：照数字门的做法（B站 里验证过能响）
   1. iPhone 静音键会把网页声音当铃声静掉 → 告诉系统这是「播放」
   2. 每次点屏幕都检查一遍声音还在不在，不在就 resume，resume 不动就整套重建
   3. 音效放在 sx.js 里（base64），不用 fetch */
try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
let AC=null,MUTE=false,AU_BAD=0,AU_SUS=0;try{MUTE=localStorage.getItem(KEY+"-mute")==="1"}catch(e){}
const BUF={};
function auBuild(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;const c=new C;AC=c;SCR=null;
 c.onstatechange=()=>{if(AC===c&&c.state!=="running"&&!document.hidden&&!AU_SUS)AU_BAD=1};
 for(const k in BUF)delete BUF[k];const W=window.__LT_SX||{};for(const k in W){try{const bin=atob(W[k]);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);c.decodeAudioData(a.buffer,b=>{BUF[k]=b},()=>{})}catch(e){}}
 try{c.resume().catch(()=>{})}catch(e){}if(BGM.on){BGM.on=false;BGM.g=null;BGM.start()}return c}
function ac(){if(!AC){try{auBuild()}catch(e){}return AC}if(document.hidden)return AC;
 if(AU_BAD){AU_BAD=0;const o=AC;AC=null;try{o.close().catch(()=>{})}catch(e){}try{auBuild()}catch(e){}return AC}
 if(AC.state!=="running"){AC.resume().catch(()=>{});clearTimeout(ac.t);ac.t=setTimeout(()=>{if(AC&&AC.state!=="running"&&!document.hidden)AU_BAD=1},400)}return AC}
function loadSfx(){}
function sfx(k,v=1,rate=1){const c=ac();if(!c||MUTE)return;const b=BUF[k];if(!b)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(c.destination);s.start()}
function beep(f,d=.08,v=.05,type="sine",at=0){const c=ac();if(!c||MUTE)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.05)}
function fanfare(big){const n=big?[523,659,784,1047,1319,1568]:[659,784,1047];n.forEach((f,i)=>{beep(f,.35,.06,"triangle",i*.09);beep(f*2,.2,.02,"sine",i*.09)})}
function rise(){[392,440,494,523,587,659,698,784,880,988,1047].forEach((f,i)=>beep(f,.12,.04,"square",i*.07))}
var SCR=null;function scrapeOn(on){const c=ac();if(!c)return;if(!SCR){const len=c.sampleRate*.5,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*.6;const s=c.createBufferSource();s.buffer=b;s.loop=true;const f=c.createBiquadFilter();f.type="bandpass";f.frequency.value=3200;f.Q.value=.8;const g=c.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(c.destination);s.start();SCR={g}}
 SCR.g.gain.setTargetAtTime(on&&!MUTE?.09:0,c.currentTime,.03)}
/* 背景音乐：喜庆一点的小店爵士（Cmaj7 - Am7 - Dm7 - G7），WebAudio 合成 */
const BGM={on:false,t:0,step:0,g:null,
 start(){const c=ac();if(!c||this.on)return;this.on=true;clearTimeout(this.timer);this.g=c.createGain();this.g.gain.value=MUTE?0:.5;this.g.connect(c.destination);this.t=c.currentTime+.1;this.step=0;this.gen=(this.gen||0)+1;this.tick(this.gen)},
 tick(gen){const c=AC;if(!this.on||gen!==this.gen||!c||!this.g)return;const sp=60/96/2;if(this.t<c.currentTime-1)this.t=c.currentTime+.05;while(this.t<c.currentTime+.6){this.play(this.step,this.t);this.t+=sp;this.step++}this.timer=setTimeout(()=>this.tick(gen),200)},
 play(st,t){const C=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[293.7,349.2,440,523.3],[196,246.9,293.7,349.2]],ch=C[Math.floor(st/8)%4],c=AC;
  const note=(f,d,v,type)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(this.g);o.start(t);o.stop(t+d+.05)};
  if(st%8===0)ch.forEach(f=>note(f,1.6,.018,"triangle"));
  if(st%2===0)note(ch[0]/2,.4,.05,"sine");
  const mel=[0,2,1,3,2,1,0,2];if([1,3,6].includes(st%8))note(ch[mel[st%8]]*2,.3,.022,"sine");
  if(st%2===1){const b=c.createBuffer(1,c.sampleRate*.05,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();f.type="highpass";f.frequency.value=6000;s.buffer=b;g.gain.value=.03;s.connect(f);f.connect(g);g.connect(this.g);s.start(t)}},
 vol(){if(this.g)this.g.gain.value=MUTE?0:.5}};
["pointerdown","touchend","click"].forEach(ev=>addEventListener(ev,()=>{ac();BGM.start()},true));
document.addEventListener("visibilitychange",()=>{if(!AC)return;if(document.hidden){AU_SUS=1;ac.hid=Date.now();try{AC.suspend().catch(()=>{})}catch(e){}}else{if(Date.now()-(ac.hid||0)>800)AU_BAD=1;try{AC.resume().then(()=>{AU_SUS=0}).catch(()=>{})}catch(e){}AU_SUS=0;ac()}});
addEventListener("pageshow",e=>{if(e.persisted&&AC)AU_BAD=1});
$("#mute").onclick=()=>{MUTE=!MUTE;try{localStorage.setItem(KEY+"-mute",MUTE?"1":"0")}catch(e){}$("#mute").classList.toggle("off",MUTE);BGM.vol()};$("#mute").classList.toggle("off",MUTE);

/* ---------- 全服名额：读本月排行榜 ---------- */
const CNT={got:false,won:[0,0,0,0],lists:[[],[],[],[]],t:0};
async function refreshCounts(force){if(!force&&Date.now()-CNT.t<15000)return;const t=T();if(!t||!t.getRankList)return;
 try{let[a,b]=await tmo(Promise.all([1,2].map(board=>t.getRankList({board,period:"month",limit:100}).catch(()=>[]))),5000);
  a=a||[];b=b||[];CNT.lists=[a.filter(r=>r.score>=2),a.filter(r=>r.score===1),b.filter(r=>r.score>=2),b.filter(r=>r.score===1)];
  CNT.won=CNT.lists.map(l=>l.length);CNT.got=true;CNT.t=Date.now();drawHome()}catch(e){}}
const left=i=>Math.max(0,TIERS[i].q-CNT.won[i]);
const poolLeft=()=>POOL_TOTAL-CNT.won.reduce((s,n,i)=>s+n*TIERS[i].a,0);

/* ---------- 抽奖 ---------- */
function myWon(){return S.won[period()]||{}}
function canWin(i){if(i>3)return true;const w=myWon();if(i<=1&&w.j)return false;if((i===2||i===3)&&w.e)return false;return left(i)>0}
function roll(){let r=Math.random(),i=NOWIN,acc=0;for(let k=0;k<TIERS.length;k++){acc+=TIERS[k].p;if(r<acc){i=k;break}}
 if(S.pity+1>=PITY&&i>2)i=2;
 while(i<=3&&!canWin(i))i++;
 return i}
function grid(i){const cells=[];const bag=[0,1,2,3,4,5,6];const cnt={};
 if(i<NOWIN){for(let k=0;k<3;k++)cells.push(i);cnt[i]=3}
 if(i===NOWIN&&Math.random()<.35){const near=Math.random()<.4?0:1;cells.push(near,near);cnt[near]=2}
 let guard=0;while(cells.length<9&&guard++<500){const s=bag[Math.floor(Math.random()*bag.length)];if(s===i&&i<NOWIN)continue;if((cnt[s]||0)>=2)continue;cnt[s]=(cnt[s]||0)+1;cells.push(s)}
 for(const s of bag){while(cells.length<9&&s!==i&&(cnt[s]||0)<2){cnt[s]=(cnt[s]||0)+1;cells.push(s)}}
 for(let k=cells.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[cells[k],cells[j]]=[cells[j],cells[k]]}return cells}
const hint=i=>i<=1?"rainbow":i<=3?"gold":"";
/* 刮一张：先记账、立刻上云（中了就算中了，刮一半退出也不会丢） */
function draw1(){const i=roll();S.tk--;S.n++;S.pity=i<=2?0:S.pity+1;
 const no=String(Math.floor(Math.random()*9e6)+1e6);const amt=i<NOWIN?TIERS[i].a:0;
 if(i<NOWIN){S.sum+=amt;S.lit[i]=(S.lit[i]||0)+1;if(i<=3){const w=S.won[period()]=S.won[period()]||{};if(i<=1)w.j=1;else w.e=1;S.pend.push({i,p:period()})}}
 S.hist.unshift({d:today(),i,a:amt,no});S.hist=S.hist.slice(0,40);
 return{i,cells:grid(i),no,amt,done:false}}

/* ---------- 店面 ---------- */
const LINES=["点一下彩票就能刮！","欢迎光临！今天手气一定好～","刮的时候别太用力，奶蛙会痒的","特等奖是彩虹奶蛙，三个一样就是你的！","金边的卡至少三等奖，彩虹边至少一等奖","每天来一趟，连着 7 天我再送你 3 张","投个币、点个收藏，也能换卡～","5 连刮更爽哦","看看财富榜，谁是本店首富？"];
function say(s,ms=4200){const b=$("#bub");b.textContent=s;b.style.animation="none";b.offsetWidth;b.style.animation="";clearTimeout(say.t);say.t=setTimeout(()=>{b.textContent=LINES[Math.floor(Math.random()*LINES.length)]},ms)}
function drawHome(){const p=period();$("#issue").textContent="第 "+p.replace("-","")+" 期";
 $("#tixN").textContent=S.tk;$("#buySub").textContent=S.tk>0?`还有 ${S.tk} 张`:"刮完了 · 去领机会";$("#buy").classList.toggle("empty",S.tk<=0);
 $("#buy5Sub").textContent=S.tk>=5?"一次刮 5 张":`要 5 张（差 ${5-S.tk}）`;$("#buy5").classList.toggle("empty",S.tk<5);
 $("#coins").textContent=yi(S.sum);
 const pl=poolLeft();$("#pool").innerHTML=fmt(pl)+"<small>奶蛙币</small>";$("#liveTx").textContent=CNT.got?"实时":"离线";
 $("#slots").innerHTML=[0,1,2,3].map(i=>`<div class="slot${left(i)<=0?" out":""}"><img src="img/${TIERS[i].img}.webp" alt=""><b>${TIERS[i].s}</b><span>${left(i)}<small>/${TIERS[i].q}</small></span></div>`).join("");
 $("#getDot").hidden=!gettable()}
let tt=0;function toast(s){const t=$("#toast");t.textContent=s;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2400)}
/* ---------- 每天来店 ---------- */
function daily(){const d=today();let got=0,msg=[];
 if(!S.nb){S.nb=1;S.tk+=3;got+=3;msg.push("新手礼 3 张")}
 if(S.day.last!==d){const gap=S.day.last?dayN(d)-dayN(S.day.last):99;S.day.streak=gap===1?(S.day.streak||0)+1:1;S.day.last=d;S.tk+=1;got+=1;msg.push("今日来店 1 张");
  if(S.day.streak%7===0){S.tk+=3;got+=3;msg.push(`连续 ${S.day.streak} 天 +3 张`)}}
 if(got){save(true);setTimeout(()=>{toast("送你 "+msg.join(" · "));sfx("tin2",.7);say(`送你 ${got} 张，去刮吧！`)},700)}}

/* ---------- 刮卡流程：单张 / 5 连 ---------- */
let Q=null,QI=0,CUR=null,BUSY=false;
async function buy(n){ac();if(BUSY||CUR)return;if(S.tk<n){if(n===5&&S.tk>0)toast(`只剩 ${S.tk} 张，凑满 5 张才能 5 连刮`);else openGet();return}
 BUSY=true;sfx("flip1");await refreshCounts(true);
 Q=[];for(let k=0;k<n;k++)Q.push(draw1());save(true);flushPend();drawHome();QI=0;BUSY=false;
 $("#play").hidden=false;$("#skipAll").hidden=n<2;openPlay()}
$("#buy").onclick=()=>buy(1);$("#hero .front").onclick=()=>buy(1);$("#buy5").onclick=()=>buy(5);
function openPlay(){CUR=Q[QI];$("#result").hidden=true;$("#pBtns").style.visibility="hidden";$("#pIdx").textContent=Q.length>1?`第 ${QI+1} / ${Q.length} 张`:"";
 $("#pTip").textContent="按住卡包，往右一拉就撕开";
 const pk=$("#pack");pk.className="pack "+hint(CUR.i);pk.style.display="";const card=$("#card");card.className="card";card.style.display="none";$("#pTip").textContent="";card.querySelectorAll(".verify").forEach(v=>v.remove());
 $("#cIssue").textContent=period().replace("-","");$("#cNo").textContent="No."+CUR.no;
 $("#grid").innerHTML=CUR.cells.map(s=>`<div class="cell"><img src="img/${TIERS[s].img}.webp" alt=""><small>${yi(TIERS[s].a)}</small></div>`).join("");
 const strip=pk.querySelector(".pk.b");strip.style.transform="";let sx=null,w=pk.getBoundingClientRect().width;
 const tear=()=>{if(pk.classList.contains("torn"))return;pk.classList.add("torn");strip.style.transform="";sfx("flip2",1,.8);beep(900,.08,.03,"square");setTimeout(showCard,420)};
 pk.onpointerdown=e=>{sx=e.clientX;try{pk.setPointerCapture(e.pointerId)}catch(_){}};
 pk.onpointermove=e=>{if(sx==null)return;const dx=Math.max(0,e.clientX-sx),k=Math.min(1,dx/(w*.55));strip.style.transform=`rotate(${-k*18}deg) translate(${k*16}px,${-k*14}px)`;if(k>=1){sx=null;tear()}};
 pk.onpointerup=()=>{if(sx!=null){sx=null;strip.style.transform="";pk.classList.add("shake");setTimeout(()=>pk.classList.remove("shake"),500);setTimeout(tear,350)}}}
function showCard(){setTimeout(()=>{$("#pack").style.display="none"},500);const card=$("#card");card.style.display="";requestAnimationFrame(()=>{card.classList.add("in");const h=hint(CUR.i);if(h)setTimeout(()=>{card.classList.add(h);beep(h==="rainbow"?1568:1175,.4,.05,"triangle")},450)});
 $("#pTip").textContent=hint(CUR.i)==="rainbow"?"彩虹边！至少一等奖……手别抖":hint(CUR.i)==="gold"?"金边！至少三等奖！":"用手指刮开银色涂层";$("#pBtns").style.visibility="visible";setTimeout(initScratch,80)}
function initScratch(){const cv=$("#scr"),r=cv.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;cv.className="";const x=cv.getContext("2d");x.scale(dpr,dpr);
 const g=x.createLinearGradient(0,0,r.width,r.height);g.addColorStop(0,"#aeb5c2");g.addColorStop(.25,"#f3f5f9");g.addColorStop(.45,"#9aa2b2");g.addColorStop(.7,"#e8ebf1");g.addColorStop(1,"#a2aab8");x.fillStyle=g;x.fillRect(0,0,r.width,r.height);
 for(let yy=0;yy<r.height;yy+=2){x.fillStyle=`rgba(255,255,255,${Math.random()*.10})`;x.fillRect(0,yy,r.width,1)}
 x.globalAlpha=.22;x.strokeStyle="#5a6478";x.lineWidth=1.2;for(let yy=26,row=0;yy<r.height;yy+=40,row++)for(let xx=(row%2)*34+18;xx<r.width;xx+=68){x.beginPath();x.arc(xx,yy,9,0,6.3);x.stroke();x.beginPath();x.arc(xx,yy,5,0,6.3);x.stroke()}
 x.globalAlpha=.7;x.fillStyle="#4a5265";x.font="900 22px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText("刮 开 有 奖",r.width/2,r.height/2+8);x.globalAlpha=1;
 x.globalCompositeOperation="destination-out";x.lineCap="round";x.lineJoin="round";x.lineWidth=34;
 let last=null,moved=0,chk=0;const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*r.width/b.width,(e.clientY-b.top)*r.height/b.height]};
 cv.onpointerdown=e=>{if(CUR.done)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}last=pos(e);x.beginPath();x.arc(last[0],last[1],17,0,6.3);x.fill();scrapeOn(true)};
 cv.onpointermove=e=>{if(!last||CUR.done)return;const p=pos(e);x.beginPath();x.moveTo(last[0],last[1]);x.lineTo(p[0],p[1]);x.stroke();moved+=Math.hypot(p[0]-last[0],p[1]-last[1]);last=p;
  for(let q=0;q<2;q++)if(Math.random()<.6)flake(e.clientX,e.clientY);if(moved-chk>120){chk=moved;if(cleared(x,cv)>.6)reveal()}};
 const up=()=>{last=null;scrapeOn(false);if(!CUR.done&&cleared(x,cv)>.6)reveal()};cv.onpointerup=up;cv.onpointercancel=up}
function cleared(x,cv){const W=cv.width,H=cv.height,d=x.getImageData(0,0,W,H).data;let n=0,c=0;for(let yy=4;yy<H;yy+=12)for(let xx=4;xx<W;xx+=12){n++;if(d[(yy*W+xx)*4+3]<40)c++}return c/n}
function flake(cx,cy){const f=$("#fx"),e=document.createElement("i");e.className="cf";e.style.cssText=`left:${cx}px;top:${cy}px;width:${3+Math.random()*4}px;height:${3+Math.random()*3}px;background:${Math.random()<.5?"#d7dce4":"#9aa2b2"};transition:transform .8s cubic-bezier(.3,0,.8,1),opacity .8s`;f.appendChild(e);requestAnimationFrame(()=>{e.style.transform=`translate(${(Math.random()-.5)*40}px,${60+Math.random()*60}px) rotate(${Math.random()*360}deg)`;e.style.opacity=0});setTimeout(()=>e.remove(),750)}
$("#autoS").onclick=()=>{if(CUR&&!CUR.done)reveal()};
function reveal(){if(CUR.done)return;CUR.done=true;scrapeOn(false);$("#scr").className="gone";$("#pBtns").style.visibility="hidden";
 if(CUR.i<NOWIN)$("#card").classList.add("win");const cells=$$("#grid .cell");if(CUR.i<NOWIN)cells.forEach((c,k)=>{if(CUR.cells[k]===CUR.i)c.classList.add("hit")});else cells.forEach((c,k)=>{if(CUR.cells[k]<=1&&CUR.cells.filter(s=>s===CUR.cells[k]).length===2)c.classList.add("near")});
 setTimeout(result,CUR.i<=3?900:500)}
const more=()=>QI<Q.length-1;
function nextBtns(){return more()?`<button class="btn" id="rNext">下一张（${QI+2}/${Q.length}）</button>`:Q.length>1?`<button class="btn" id="rSum">看 5 连结果</button>`:`<button class="btn dim" id="rBack">回店里</button>${S.tk>0?`<button class="btn" id="rMore">再刮一张</button>`:""}`}
function wireNext(){const n=$("#rNext"),s=$("#rSum"),b=$("#rBack"),m=$("#rMore");if(n)n.onclick=()=>{QI++;openPlay()};if(s)s.onclick=showMulti;if(b)b.onclick=closePlay;if(m)m.onclick=()=>{closePlay();setTimeout(()=>buy(1),250)}}
function result(){const R=$("#result"),i=CUR.i;R.hidden=false;$("#pTip").textContent="";
 if(i===NOWIN){const near=CUR.cells.filter(s=>s<=1).length>=2;R.innerHTML=`<div class="rt">${near?"差一个！就差一个！":"这张没中"}</div><div class="ra no">谢谢惠顾</div><div class="rb">${nextBtns()}</div>`;
  sfx(near?"gaga":"flip1",.8);say(near?"哎呀！差一点点！":"下一张一定行！")}
 else if(i>=4){R.innerHTML=`<div class="rt">${TIERS[i].n} · 三个${CHAR_N[i]}</div><div class="ra">+${fmt(TIERS[i].a)}<small>奶蛙币</small></div><div class="rb">${nextBtns()}</div>`;fanfare(false);sfx("laugh1",.8);coins(TIERS[i].a)}
 else{R.innerHTML=`<div class="rt">${TIERS[i].n}！三个${CHAR_N[i]}</div><div class="ra">${yi(TIERS[i].a)}<small>奶蛙币</small></div><div class="rb"><button class="btn red" id="rBig">去柜台兑大奖</button></div>`;bigWin(i);$("#rBig").onclick=()=>verify(i);return}
 wireNext()}
function closePlay(){$("#play").hidden=true;CUR=null;Q=null;drawHome()}
/* 小奖：金币飞到顶部的奶蛙币 */
function coins(a){const f=$("#fx"),tb=$(".coinBox").getBoundingClientRect();const n=a>=1e5?18:a>=6666?14:a>=666?9:5;
 for(let k=0;k<n;k++){const e=document.createElement("i");e.className="coinF";const sx=innerWidth/2+(Math.random()-.5)*140,sy=innerHeight*.5+(Math.random()-.5)*80;e.style.cssText=`left:${sx}px;top:${sy}px;transition:transform .75s cubic-bezier(.5,-.4,.6,1) ${k*45}ms,opacity .2s ${750+k*45}ms`;f.appendChild(e);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{e.style.transform=`translate(${tb.left+tb.width/2-11-sx}px,${tb.top+tb.height/2-11-sy}px) scale(.7)`;e.style.opacity=0}));setTimeout(()=>{e.remove();sfx(["tin1","tin2","tin3"][k%3],.5,1+k*.03)},800+k*45)}
 $(".coinBox b").animate([{transform:"scale(1)"},{transform:"scale(1.4)"},{transform:"scale(1)"}],{duration:400,delay:900})}
function confetti(n){const f=$("#fx"),C=["#ff5d5d","#ffd54a","#7ad7ff","#9be37a","#ff7eb3","#c79bff"];for(let k=0;k<n;k++){const e=document.createElement("i");e.className="cf";const x=Math.random()*innerWidth;e.style.cssText=`left:${x}px;top:-20px;background:${C[k%6]};transition:transform ${1.6+Math.random()*1.4}s cubic-bezier(.2,.6,.4,1) ${Math.random()*.5}s`;f.appendChild(e);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{e.style.transform=`translate(${(Math.random()-.5)*160}px,${innerHeight+40}px) rotate(${Math.random()*900}deg)`}));setTimeout(()=>e.remove(),3600)}}
/* 大奖：金光 + 彩带 + 大字 + 奶蛙笑 */
function bigWin(i){const f=$("#fx");const r=document.createElement("div");r.className="rays";f.appendChild(r);const t=document.createElement("div");t.className="big";t.textContent=TIERS[i].n+"！";f.appendChild(t);
 rise();setTimeout(()=>{fanfare(true);sfx(i<=1?"laugh3":"laugh2",1)},700);if(i<=1)setTimeout(()=>sfx("andi",1),1900);confetti(i<=1?160:90);
 setTimeout(()=>{r.remove();t.remove()},3400)}
function verify(i){const card=$("#card"),R=$("#result");R.hidden=true;const v=document.createElement("div");v.className="verify";v.innerHTML=`<div class="mag"></div><div class="stamp"><small>奶蛙彩票店</small><b>已兑奖</b><small>${period().replace("-","")} 期</small></div>`;card.appendChild(v);
 $("#pTip").textContent="安迪正在验票……";const m=v.querySelector(".mag");const P=[[20,30],[200,40],[40,200],[210,210],[120,120]];
 m.animate(P.map(([a,b])=>({transform:`translate(${a}px,${b}px)`})),{duration:1800,easing:"ease-in-out",fill:"forwards"});[0,450,900,1350].forEach(d=>setTimeout(()=>beep(1400,.04,.03,"square"),d));
 setTimeout(()=>{m.remove();v.querySelector(".stamp").classList.add("on");sfx("match",1,.7);beep(120,.25,.12,"sine");card.animate([{transform:"translateY(0)"},{transform:"translateY(6px)"},{transform:"translateY(0)"}],{duration:200});
  $("#pTip").textContent="验票通过！你的名字上了本期公示墙";setTimeout(()=>{R.hidden=false;R.innerHTML=`<div class="rt">${TIERS[i].n} 已到账</div><div class="ra">+${yi(TIERS[i].a)}<small>奶蛙币</small></div><div class="rb">${more()||Q.length>1?nextBtns():`<button class="btn dim" id="rWall">看公示墙</button><button class="btn" id="rBack">回店里</button>`}</div>`;
   coins(TIERS[i].a);const w=$("#rWall");if(w)w.onclick=()=>{closePlay();openWall()};wireNext();refreshCounts(true)},900)},2000)}
/* 5 连：一张张翻开，最后总结 */
$("#skipAll").onclick=()=>{if(!Q)return;Q.forEach(q=>q.done=true);scrapeOn(false);showMulti()};
function showMulti(){const M=$("#multi");$("#play").hidden=true;M.hidden=false;const tot=Q.reduce((s,q)=>s+q.amt,0);
 $("#mGrid").innerHTML=Q.map(q=>`<div class="mc ${q.i===NOWIN?"no":hint(q.i)}"><img src="img/${TIERS[q.i===NOWIN?6:q.i].img}.webp" alt=""><b>${q.i===NOWIN?"谢谢惠顾":TIERS[q.i].s+"奖"}</b><small>${q.amt?"+"+yi(q.amt):"—"}</small></div>`).join("");$("#mSum").textContent="";
 const cs=$$("#mGrid .mc");cs.forEach((c,k)=>setTimeout(()=>{c.classList.add("on");sfx("flip"+(1+k%2),.7);if(Q[k].i<NOWIN)beep(880+k*120,.15,.04,"triangle")},250+k*260));
 const best=Math.min(...Q.map(q=>q.i));
 setTimeout(()=>{$("#mSum").textContent=tot?`共 +${fmt(tot)} 奶蛙币`:"这次全没中，奶蛙替你哭一下";if(tot){fanfare(best<=3);sfx(best<=3?"laugh2":"laugh1",.9);coins(tot)}else sfx("gaga",.8)},250+Q.length*260+200);
 $("#mOk").onclick=()=>{M.hidden=true;closePlay()}}

/* ---------- 上榜：大奖名额 + 财富榜（没网先记着，下次补交） ---------- */
async function flushPend(){const t=await waitToy(4000);if(!t||!t.submitScore)return;
 const keep=[];for(const p of S.pend||[]){if(p.p!==period())continue;try{const board=p.i<=1?1:2,score=(p.i===0||p.i===2)?2:1;await tmo(t.submitScore({board,score}),6000)}catch(e){keep.push(p)}}
 S.pend=keep;
 const rs=Math.min(16777215,Math.floor(S.sum/100));if(rs>0&&rs!==S.rich){try{await tmo(t.submitScore({board:3,score:rs}),6000);S.rich=rs}catch(e){}}
 save(true);refreshCounts(true)}

/* ---------- 弹层与导航 ---------- */
function sheet(title,html){$("#shT").textContent=title;$("#shB").innerHTML=html;$("#sheet").hidden=false}
function closeSheet(){$("#sheet").hidden=true;drawHome()}
$("#shX").onclick=closeSheet;$("#sheet").onclick=e=>{if(e.target.id==="sheet")closeSheet()};
$("#tixBtn").onclick=()=>openGet();$("#bGet").onclick=()=>openGet();$("#bWall").onclick=()=>openWall();$("#bRich").onclick=()=>openRich();$("#bBook").onclick=()=>openBook();

/* 领券 */
const VA={};let REL=false;const MID="411229659",FOLLOW_TK=3;   // 关注奶蛙工作室送 3 张（每人一次）
async function readRel(){const t=T();if(!t||!t.getAuthorRelation)return;try{const r=await tmo(t.getAuthorRelation(),5000);if(r&&r.status==="ok"&&r.data)REL=!!(r.data.isFollowing||r.data.isAuthor)}catch(e){}}
async function readActions(){const t=T();readRel();if(!t||!t.getVideoUserActions)return false;let ok=false;for(let k=0;k<VIDEOS.length;k+=50){try{const r=await tmo(t.getVideoUserActions({videos:VIDEOS.slice(k,k+50).map(bvid=>({bvid}))}),5000);(r&&r.items||[]).forEach(it=>{if(it.status==="ok")VA[it.bvid]={c:it.coinCount||0,f:it.favorited?1:0}});ok=true}catch(e){}}return ok}
function gettable(){if(REL&&!S.fol)return true;for(const b of VIDEOS){const a=VA[b],v=S.vid[b]||{c:0,f:0};if(a&&(a.c>v.c||a.f>v.f))return true}return false}
async function openGet(){sheet("领刮卡券",`<div class="empty">正在查……</div>`);const ok=await readActions();await readRel();renderGet(ok)}
function renderGet(ok){const st=S.day.streak||0,s7=st%7;
 let h=`<div class="gRow"><div class="gi">新</div><div class="gt"><b>新手礼 · 3 张</b><small>第一次来店送的</small></div><button class="btn dim">已领</button></div>
 <div class="gRow"><div class="gi">日</div><div class="gt"><b>每天来店 · 1 张</b><small>今天的已经放进口袋了，明天再来</small></div><button class="btn dim">已领</button></div>
 <div class="gRow"><div class="gi">七</div><div class="gt"><b>连续来店 7 天 · 再送 3 张</b><small>已经连续 ${st} 天</small><div class="dots">${[1,2,3,4,5,6,7].map(k=>`<i class="${k<=(s7||(st?7:0))?"on":""}"></i>`).join("")}</div></div></div>`;
 VIDEOS.forEach(b=>{const a=VA[b]||{c:0,f:0},v=S.vid[b]||{c:0,f:0},cn=Math.max(0,a.c-v.c),fn=a.f>v.f?2:0;
  h+=`<div class="gRow"><div class="gi">币</div><div class="gt"><b>给宣传视频投币 · 1 个币换 1 张</b><small>${ok?`你投了 ${a.c} 个币（最多 2 个）${v.c?`，已换 ${v.c} 张`:""}`:"在 B站 里打开才能查"}</small></div>${cn?`<button class="btn" data-cv="${b}">领 ${cn} 张</button>`:`<button class="btn dim" data-vd="${b}">去投币</button>`}</div>
  <div class="gRow"><div class="gi">藏</div><div class="gt"><b>收藏宣传视频 · 换 2 张</b><small>${ok?(a.f?(v.f?"已经换过了":"你已收藏，可以领"):"还没收藏"):"在 B站 里打开才能查"}</small></div>${fn?`<button class="btn" data-fv="${b}">领 2 张</button>`:v.f?`<button class="btn dim">已领</button>`:`<button class="btn dim" data-vd="${b}">去收藏</button>`}</div>`});
 h+=`<div class="gRow"><div class="gi">关</div><div class="gt"><b>关注奶蛙工作室 · 送 ${FOLLOW_TK} 张</b><small>${S.fol?"已经领过了，谢谢关注":REL?"你已关注，可以领":"关注后回来点「领」（每人一次）"}</small></div>${S.fol?`<button class="btn dim">已领</button>`:REL?`<button class="btn" id="folGet">领 ${FOLLOW_TK} 张</button>`:`<button class="btn dim" id="folGo">去关注</button>`}</div>`;
 h+=`<p class="note">投币、收藏的是《奶蛙刮刮乐》宣传视频，点「去投币」「去收藏」会跳过去，领完回来就能刮。状态以 B站 为准。</p>`;$("#shB").innerHTML=h;
 $$("[data-cv]").forEach(x=>x.onclick=()=>{const b=x.dataset.cv,a=VA[b],v=S.vid[b]=S.vid[b]||{c:0,f:0};const n=Math.max(0,a.c-v.c);if(!n)return;v.c=a.c;S.tk+=n;save(true);sfx("tin2");toast(`领到 ${n} 张`);renderGet(true);drawHome()});
 $$("[data-fv]").forEach(x=>x.onclick=()=>{const b=x.dataset.fv,a=VA[b],v=S.vid[b]=S.vid[b]||{c:0,f:0};if(!a.f||v.f)return;v.f=1;S.tk+=2;save(true);sfx("tin2");toast("领到 2 张");renderGet(true);drawHome()});
 const fg=$("#folGet"),fo=$("#folGo");if(fg)fg.onclick=async()=>{await readRel();if(!REL||S.fol)return renderGet(true);S.fol=1;S.tk+=FOLLOW_TK;save(true);sfx("tin2");sfx("laugh1",.8);toast(`谢谢关注！领到 ${FOLLOW_TK} 张`);renderGet(true);drawHome()};
 if(fo)fo.onclick=async()=>{const t=T();if(!t||!t.navigate)return toast("在 B站 里打开才能去关注");try{await t.navigate({type:"space",id:MID})}catch(e){toast("没跳过去，请到奶蛙工作室主页点关注")}};
 $$("[data-vd]").forEach(x=>x.onclick=async()=>{const t=T();if(!t||!t.navigate)return toast("在 B站 里打开才能去视频");try{await t.navigate({type:"video",id:x.dataset.vd})}catch(e){toast("没跳过去")}})}
document.addEventListener("visibilitychange",async()=>{if(document.hidden)return;daily();drawHome();if(!$("#sheet").hidden&&$("#shT").textContent==="领刮卡券"){const ok=await readActions();renderGet(ok)}else{await readActions();drawHome()}});

/* 公示墙 */
let wallP="month";
function openWall(){sheet("中奖公示墙",`<div class="empty">正在读取……</div>`);renderWall()}
async function renderWall(){const t=T();let L=[[],[],[],[]];
 if(wallP==="month"){await refreshCounts(true);L=CNT.lists}else if(t&&t.getRankList){try{const[a,b]=await tmo(Promise.all([1,2].map(board=>t.getRankList({board,period:"all",limit:100}).catch(()=>[]))),5000);L=[(a||[]).filter(r=>r.score>=2),(a||[]).filter(r=>r.score===1),(b||[]).filter(r=>r.score>=2),(b||[]).filter(r=>r.score===1)]}catch(e){}}
 let h=`<div class="tabs"><button data-p="month" class="${wallP==="month"?"on":""}">本期</button><button data-p="all" class="${wallP==="all"?"on":""}">名人堂</button></div>`;
 if(!t)h+=`<div class="empty">在 B站 里打开才能看到全服的中奖名单</div>`;
 [0,1,2,3].forEach(i=>{const l=L[i];h+=`<div class="wsec"><h4><img src="img/${TIERS[i].img}.webp" alt="">${TIERS[i].n} · ${yi(TIERS[i].a)}<span>${wallP==="month"?`已开出 ${l.length} / ${TIERS[i].q}`:`${l.length} 人`}</span></h4>${l.length?`<div class="wl">${l.map(r=>`<div class="who"><img src="${esc(r.avatar)}" alt="" onerror="this.style.visibility='hidden'"><span>${esc(r.nickname)}</span></div>`).join("")}</div>`:`<div class="empty">${wallP==="month"?"本期还没人中，等你来":"还没有"}</div>`}</div>`});
 h+=`<p class="note">每月一期，奖池 10 亿奶蛙币。每人每期最多中一个头奖（特等或一等）、一个二等或三等奖。名额开完，这一期就不再出这个奖。四、五、六等奖当场兑，不占名额。</p>`;
 $("#shB").innerHTML=h;$$(".tabs [data-p]").forEach(b=>b.onclick=()=>{wallP=b.dataset.p;renderWall()})}

/* 财富榜：3 号榜，分数 = 累计奖金 ÷ 100 */
let richP="all",ME=null;const RP=[["all","总榜"],["month","本月"],["week","本周"],["day","今日"]];
function openRich(){sheet("财富榜",`<div class="empty">正在读取……</div>`);renderRich()}
async function renderRich(){const t=T();let L=[],me=null;
 if(t&&t.getRankList){try{L=await tmo(t.getRankList({board:3,period:richP,limit:100}),5000)||[]}catch(e){}try{me=await tmo(t.getMyRank({board:3,period:richP}),4000)}catch(e){}}
 const money=s=>yi(s*100);const av=r=>`<img src="${esc(r.avatar)}" alt="" onerror="this.style.visibility='hidden'">`;
 let h=`<div class="tabs">${RP.map(([k,n])=>`<button data-r="${k}" class="${richP===k?"on":""}">${n}</button>`).join("")}</div>`;
 if(!t)h+=`<div class="empty">在 B站 里打开才能看到全服的财富榜</div>`;
 else if(!L.length)h+=`<div class="empty">还没人上榜，刮一张就是第一名</div>`;
 else{const p=[L[1],L[0],L[2]];h+=`<div class="pod">${p.map((r,k)=>{const c=["p2","p1","p3"][k];return r?`<div class="pd ${c}"><div class="pa">${av(r)}<i>${r.rank}</i></div><b>${esc(r.nickname)}</b><small>${money(r.score)}</small><div class="bl"></div></div>`:`<div class="pd ${c}"><div class="bl"></div></div>`}).join("")}</div>`;
  h+=L.slice(3).map(r=>`<div class="rk"><span class="n">${r.rank}</span>${av(r)}<b>${esc(r.nickname)}</b><span>${money(r.score)}</span></div>`).join("")}
 if(t){const ok=me&&me.ranked;h+=`<div class="rk me"><span class="n">${ok?me.rank:"—"}</span><img src="${esc(ME&&ME.avatar||"img/andi.webp")}" alt=""><b>我${ME&&ME.nickname?" · "+esc(ME.nickname):""}</b><span>${ok?money(me.score):"未上榜"}</span></div>`}
 h+=`<p class="note">按刮到的奶蛙币累计排名（小奖大奖都算）。总榜是开店以来，本月/本周/今日只算这段时间里的最高记录。</p>`;
 $("#shB").innerHTML=h;$$(".tabs [data-r]").forEach(b=>b.onclick=()=>{richP=b.dataset.r;renderRich()})}

/* 卡册 */
function openBook(){const lit=k=>(S.lit[k]||0)>0,nLit=[0,1,2,3,4,5,6].filter(lit).length;
 let h=`<div class="stats"><div class="st"><b>${fmt(S.n)}</b><small>刮过的卡</small></div><div class="st"><b>${yi(S.sum)}</b><small>累计奖金</small></div><div class="st"><b>${S.day.streak||0}</b><small>连续来店</small></div></div>
 <div class="book">${[0,1,2,3,4,5,6].map(k=>`<div class="bk${lit(k)?" lit":""}"><img src="img/${TIERS[k].img}.webp" alt=""><b>${lit(k)?CHAR_N[k]:"？？？"}</b><small>${TIERS[k].n}${lit(k)?` ×${S.lit[k]}`:""}</small></div>`).join("")}<div class="bk${nLit>=7?" lit":""}"><img src="img/andi.webp" alt=""><b>${nLit>=7?"锦鲤奶蛙":"集齐 7 种"}</b><small>${nLit} / 7</small></div></div>
 <div class="hist">${S.hist.length?S.hist.map(r=>`<div><span>${r.d} · No.${r.no}</span><b>${r.i<NOWIN?TIERS[r.i].n+" +"+yi(r.a):"谢谢惠顾"}</b></div>`).join(""):`<div><span>还没刮过</span></div>`}</div>`;
 sheet("我的卡册",h)}

/* ---------- 开店 ---------- */
let li=0;setInterval(()=>{if(!CUR&&$("#sheet").hidden){li=(li+1)%LINES.length;say(LINES[li],99999)}},7000);
$("#andi").onclick=()=>{ac();sfx(["laugh1","laugh2","gaga","andi"][Math.floor(Math.random()*4)],.9);say(LINES[Math.floor(Math.random()*LINES.length)])};
drawHome();
(async()=>{await cloudLoad();daily();drawHome();
 const t=T();if(t&&t.getUserProfile){try{const u=await tmo(t.getUserProfile(),4000);if(u){ME=u}}catch(e){}}
 await refreshCounts(true);await readActions();drawHome();flushPend()})();
setInterval(()=>refreshCounts(false),20000);
