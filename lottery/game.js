/* 奶蛙彩票店 v0.1
   · 每月一期，本期奖池 10 亿奶蛙币。特等/一等/二等/三等奖名额有限，刮完就没（全服共享）。
   · 全服共享靠 B站 排行榜（按「本月」读）：1 号榜 = 头奖（特等记 2 分、一等记 1 分），2 号榜 = 二等奖，3 号榜 = 三等奖。
     榜上每人只记一条，所以规则是：每人每期最多中一个头奖、一个二等奖、一个三等奖。读出来的人数 = 已开出的名额。
   · 四/五/六等奖当场兑，不占名额。
   · 刮卡机会：新手 3 张、每天来店 1 张、连续 7 天再送 3 张、视频投币 1 个换 1 张、收藏换 2 张（每个视频只算一次）。
   · 存档：本地 + B站 云存档；领过的记录只往前走（不会被旧档盖回去），每次刮完、领完立刻上云。 */
"use strict";
const VER="0.1";
const POOL_TOTAL=1e9;
const TIERS=[ // 名字、奖金、概率、名额(0=不限)、图案、颜色
 {n:"特等奖",a:66660000,p:.0002,q:8,img:"s0",c:"#ff7eb3"},
 {n:"一等奖",a:8880000,p:.002,q:44,img:"s1",c:"#ffd54a"},
 {n:"二等奖",a:660000,p:.015,q:100,img:"s2",c:"#ff9f45"},
 {n:"三等奖",a:66000,p:.05,q:100,img:"s3",c:"#ff6b6b"},
 {n:"四等奖",a:6666,p:.15,q:0,img:"s4"},
 {n:"五等奖",a:666,p:.25,q:0,img:"s5"},
 {n:"六等奖",a:66,p:.22,q:0,img:"s6"}];
const NOWIN=7;
const CHAR_N=["彩虹奶蛙","骑士奶蛙","功夫奶蛙","恶魔奶蛙","茶壶奶蛙","奶蛙","奶蛙蛋"];
const VIDEOS=["BV1bcmUzXEeJ"];   // 投币、收藏能换机会的视频（奶蛙工作室的作品，可以继续往里加）
const PITY=50;                   // 连续 50 张没中二等奖以上，下一张保底二等奖
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fmt=n=>Math.round(n).toLocaleString("zh-CN");
const yi=n=>{if(n>=1e8)return(n/1e8).toFixed(2)+"亿";if(n>=1e4)return(Math.round(n/1e3)/10)+"万";return fmt(n)};
const today=()=>{const d=new Date;return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
const period=()=>{const d=new Date;return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const dayN=s=>{const[a,b,c]=s.split("-").map(Number);return Math.round(new Date(a,b-1,c).getTime()/864e5)};

/* ---------- B站 SDK ---------- */
function T(){return window.toy||null}
function waitToy(ms=5000){return new Promise(r=>{const t0=Date.now();const f=()=>{if(window.toy)return r(window.toy);if(Date.now()-t0>ms)return r(null);setTimeout(f,120)};f()})}
const tmo=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))]);

/* ---------- 存档 ---------- */
const KEY="naiwa-lottery";
function blank(){return{v:1,t:0,tk:0,n:0,sum:0,lit:{},hist:[],won:{},day:{last:"",streak:0,s7:""},nb:0,vid:{},pity:0}}
let S=blank();
try{const j=JSON.parse(localStorage.getItem(KEY)||"null");if(j&&j.v)S=Object.assign(blank(),j)}catch(e){}
function save(up){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}if(up)cloudUp()}
/* 合并：整体取较新的一份；但「领过」的记录只往前走，中过的奖取并集 */
function merge(c){if(!c||!c.v)return;const L=S,N=(c.t||0)>(L.t||0)?Object.assign(blank(),c):L,O=N===L?c:L;
 N.nb=Math.max(L.nb||0,c.nb||0);
 const dl=[L.day,c.day].filter(Boolean).sort((a,b)=>(a.last&&b.last?dayN(b.last)-dayN(a.last):(b.last?1:-1)));if(dl[0])N.day=Object.assign({},dl[0]);
 N.vid=Object.assign({},O.vid||{});for(const[k,v]of Object.entries(N===L?c.vid||{}:L.vid||{})){const a=N.vid[k]||{c:0,f:0};N.vid[k]={c:Math.max(a.c||0,v.c||0),f:Math.max(a.f||0,v.f||0)}}
 for(const k of Object.keys(L.vid||{})){const a=N.vid[k]||{c:0,f:0},v=L.vid[k];N.vid[k]={c:Math.max(a.c||0,v.c||0),f:Math.max(a.f||0,v.f||0)}}
 N.won=Object.assign({},c.won||{});for(const[p,w]of Object.entries(L.won||{}))N.won[p]=Object.assign({},N.won[p]||{},w);
 N.lit=Object.assign({},c.lit||{});for(const[k,v]of Object.entries(L.lit||{}))N.lit[k]=Math.max(N.lit[k]||0,v);
 N.n=Math.max(L.n||0,c.n||0);N.sum=Math.max(L.sum||0,c.sum||0);S=N;save(false)}
let upT=0;function cloudUp(){const t=T();if(!t||!t.setCloudStorage)return;clearTimeout(upT);upT=setTimeout(()=>{try{t.setCloudStorage({lt:JSON.stringify(S)}).catch(()=>{})}catch(e){}},50)}
async function cloudLoad(){const t=await waitToy(4000);if(!t||!t.getCloudStorage)return;try{const r=await tmo(t.getCloudStorage(["lt"]),4000);if(r&&r.lt)merge(JSON.parse(r.lt))}catch(e){}}

/* ---------- 声音 ---------- */
let AC=null,MUTE=false;try{MUTE=localStorage.getItem(KEY+"-mute")==="1"}catch(e){}
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==="suspended")AC.resume();return AC}
const BUF={};function loadSfx(k){if(BUF[k]||!ac())return;BUF[k]="…";fetch("sfx/"+k+".mp3").then(r=>r.arrayBuffer()).then(a=>AC.decodeAudioData(a,b=>{BUF[k]=b},()=>{delete BUF[k]})).catch(()=>{delete BUF[k]})}
function sfx(k,v=1,rate=1){const c=ac();if(!c||MUTE)return;const b=BUF[k];if(!b||b==="…"){loadSfx(k);return}const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);g.connect(c.destination);s.start()}
function beep(f,d=.08,v=.05,type="sine",at=0){const c=ac();if(!c||MUTE)return;const t=c.currentTime+at,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d+.05)}
function fanfare(big){const n=big?[523,659,784,1047,1319,1568]:[659,784,1047];n.forEach((f,i)=>{beep(f,.35,.06,"triangle",i*.09);beep(f*2,.2,.02,"sine",i*.09)})}
/* 刮的沙沙声：一段白噪声循环，刮的时候开音量 */
let SCR=null;function scrapeOn(on){const c=ac();if(!c)return;if(!SCR){const len=c.sampleRate*.5,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*.6;const s=c.createBufferSource();s.buffer=b;s.loop=true;const f=c.createBiquadFilter();f.type="bandpass";f.frequency.value=3200;f.Q.value=.8;const g=c.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(c.destination);s.start();SCR={g}}
 SCR.g.gain.setTargetAtTime(on&&!MUTE?.09:0,c.currentTime,.03)}
/* 背景音乐：慢悠悠的小店爵士（Cmaj7 - Am7 - Dm7 - G7），WebAudio 合成 */
const BGM={on:false,t:0,step:0,timer:0,g:null,
 start(){const c=ac();if(!c||this.on)return;this.on=true;this.g=c.createGain();this.g.gain.value=MUTE?0:.5;this.g.connect(c.destination);this.t=c.currentTime+.1;this.step=0;this.tick()},
 tick(){const c=AC;if(!this.on)return;const sp=60/84/2;while(this.t<c.currentTime+.6){this.play(this.step,this.t);this.t+=sp;this.step++}this.timer=setTimeout(()=>this.tick(),200)},
 play(st,t){const C=[[261.6,329.6,392,493.9],[220,261.6,329.6,392],[293.7,349.2,440,523.3],[196,246.9,293.7,349.2]],ch=C[Math.floor(st/8)%4],c=AC;
  const note=(f,d,v,type)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(g);g.connect(this.g);o.start(t);o.stop(t+d+.05)};
  if(st%8===0)ch.forEach(f=>note(f,1.6,.018,"triangle"));
  if(st%2===0)note(ch[0]/2,.4,.05,"sine");
  const mel=[0,2,1,3,2,1,0,2];if([1,3,6].includes(st%8))note(ch[mel[st%8]]*2,.3,.022,"sine");
  if(st%2===1){const b=c.createBuffer(1,c.sampleRate*.05,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();f.type="highpass";f.frequency.value=6000;s.buffer=b;g.gain.value=.03;s.connect(f);f.connect(g);g.connect(this.g);s.start(t)}},
 vol(){if(this.g)this.g.gain.value=MUTE?0:.5}};
document.addEventListener("pointerdown",()=>{ac();BGM.start();["laugh1","laugh2","laugh3","andi","gaga","tin1","tin2","tin3","flip1","flip2","match"].forEach(loadSfx)},{once:true});
document.addEventListener("visibilitychange",()=>{if(!AC)return;if(document.hidden)AC.suspend();else AC.resume()});
$("#mute").onclick=()=>{MUTE=!MUTE;try{localStorage.setItem(KEY+"-mute",MUTE?"1":"0")}catch(e){}$("#mute").classList.toggle("off",MUTE);BGM.vol()};$("#mute").classList.toggle("off",MUTE);

/* ---------- 全服名额：读本月排行榜 ---------- */
const CNT={got:false,won:[0,0,0,0],lists:[[],[],[],[]],t:0};
async function refreshCounts(force){if(!force&&Date.now()-CNT.t<15000)return;const t=T();if(!t||!t.getRankList){return}
 try{const[a,b,c]=await tmo(Promise.all([1,2,3].map(board=>t.getRankList({board,period:"month",limit:100}).catch(()=>[]))),5000);
  CNT.lists[0]=(a||[]).filter(r=>r.score>=2);CNT.lists[1]=(a||[]).filter(r=>r.score===1);CNT.lists[2]=b||[];CNT.lists[3]=c||[];
  CNT.won=CNT.lists.map(l=>l.length);CNT.got=true;CNT.t=Date.now();drawHome()}catch(e){}}
const left=i=>Math.max(0,TIERS[i].q-CNT.won[i]);
const poolLeft=()=>POOL_TOTAL-CNT.won.reduce((s,n,i)=>s+n*TIERS[i].a,0);

/* ---------- 抽奖 ---------- */
function myWon(){return S.won[period()]||{}}
function canWin(i){if(i>3)return true;const w=myWon();if(i<=1&&(w.j))return false;if(i===2&&w.e2)return false;if(i===3&&w.e3)return false;return left(i)>0}
function roll(){let r=Math.random(),i=NOWIN,acc=0;for(let k=0;k<TIERS.length;k++){acc+=TIERS[k].p;if(r<acc){i=k;break}}
 if(S.pity+1>=PITY&&i>2)i=2;
 while(i<=3&&!canWin(i))i++;   // 名额没了、或者这期已经中过：往下降一档
 return i}
/* 生成 3×3：中奖就放 3 个该图案，其余每种最多 2 个，不会多出一组三连；不中奖时偶尔放两个大奖图案（差一点） */
function grid(i){const cells=[];const bag=[0,1,2,3,4,5,6];const cnt={};
 if(i<NOWIN){for(let k=0;k<3;k++)cells.push(i);cnt[i]=3}
 if(i===NOWIN&&Math.random()<.35){const near=Math.random()<.4?0:1;cells.push(near,near);cnt[near]=2}
 let guard=0;while(cells.length<9&&guard++<500){const s=bag[Math.floor(Math.random()*bag.length)];if(s===i&&i<NOWIN)continue;if((cnt[s]||0)>=2)continue;cnt[s]=(cnt[s]||0)+1;cells.push(s)}
 for(const s of bag){while(cells.length<9&&s!==i&&(cnt[s]||0)<2){cnt[s]=(cnt[s]||0)+1;cells.push(s)}}
 for(let k=cells.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[cells[k],cells[j]]=[cells[j],cells[k]]}return cells}
const hint=i=>i<=1?"rainbow":i<=3?"gold":"";

/* ---------- 店面 ---------- */
const LINES=["欢迎光临！今天手气一定好～","刮的时候别太用力，奶蛙会痒的","听说隔壁的猫上周中了二等奖","特等奖是彩虹奶蛙，三个一样就是你的！","金边的卡至少是三等奖哦","每天来一趟，连着 7 天我再送你 3 张","投个币、点个收藏，也能换卡～"];
function say(s,ms=4200){const b=$("#bub");b.textContent=s;b.style.opacity=1;clearTimeout(say.t);say.t=setTimeout(()=>{b.textContent=LINES[Math.floor(Math.random()*LINES.length)]},ms)}
function drawHome(){$("#issue").textContent=period().replace("-","年").replace(/^(\d+)年0?/,"$1年")+"月";
 $("#tixN").textContent=S.tk;$("#buySub").textContent=S.tk>0?`还有 ${S.tk} 张`:"今天的卡刮完了 · 去领机会";$("#buy").classList.toggle("empty",S.tk<=0);
 $("#coins").textContent=yi(S.sum);
 const pl=poolLeft();$("#pool").innerHTML=(pl/1e8).toFixed(2)+"<small>亿</small>";$("#liveTx").textContent=CNT.got?"实时":"离线";
 $("#slots").innerHTML=[0,1,2,3].map(i=>`<div class="slot${left(i)<=0?" out":""}"><b>${TIERS[i].n}</b><span>剩 ${left(i)}<small>/${TIERS[i].q}</small></span></div>`).join("");
 const all=[];[0,1,2,3].forEach(i=>CNT.lists[i].forEach(r=>all.push(`恭喜 ${r.nickname} 喜中${TIERS[i].n} ${yi(TIERS[i].a)}`)));
 const tx=(all.length?all.join(" · "):"本期大奖还没人开出，下一个就是你")+" · 每月一期 · 10 亿奖池 · 三个相同即中奖 · 金边卡至少三等奖";
 if($("#ticker").textContent!==tx)$("#ticker").textContent=tx;
 const tops=[0,1,2,3].map(i=>CNT.lists[i].length?{i,n:CNT.lists[i][CNT.lists[i].length-1].nickname}:null).filter(Boolean);
 $("#post1").innerHTML=tops[0]?`本店喜中<br>${TIERS[tops[0].i].n}`:"本店<br>喜中大奖";$("#post2").innerHTML=tops[1]?`${esc(tops[1].n).slice(0,6)}<br>${TIERS[tops[1].i].n}`:`特等奖<br>${yi(TIERS[0].a)}`;
 $("#getDot").hidden=!gettable()}
const esc=s=>String(s==null?"":s).replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));
let tt=0;function toast(s){const t=$("#toast");t.textContent=s;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2400)}

/* ---------- 每天来店 ---------- */
function daily(){const d=today();let got=0,msg=[];
 if(!S.nb){S.nb=1;S.tk+=3;got+=3;msg.push("新手礼 3 张")}
 if(S.day.last!==d){const gap=S.day.last?dayN(d)-dayN(S.day.last):99;S.day.streak=gap===1?(S.day.streak||0)+1:1;S.day.last=d;S.tk+=1;got+=1;msg.push("今日来店 1 张");
  if(S.day.streak%7===0){S.tk+=3;got+=3;msg.push(`连续 ${S.day.streak} 天 +3 张`)}}
 if(got){save(true);setTimeout(()=>{toast("送你 "+msg.join(" · "));sfx("tin2",.7);say(`送你 ${got} 张，去刮吧！`)},700)}}

/* ---------- 刮卡 ---------- */
let CUR=null;
$("#buy").onclick=async()=>{ac();if(CUR)return;if(S.tk<=0){openGet();return}
 sfx("flip1");await refreshCounts(true);
 const i=roll();S.tk--;S.n++;S.pity=i<=2?0:S.pity+1;
 const no=String(Math.floor(Math.random()*9e6)+1e6);
 CUR={i,cells:grid(i),no,amt:i<NOWIN?TIERS[i].a:0,done:false,redeemed:false};
 // 先记账、立刻上云：中了就算中了，刮一半退出也不会丢
 if(i<NOWIN){S.sum+=TIERS[i].a;S.lit[i]=(S.lit[i]||0)+1;if(i<=3){const w=S.won[period()]=S.won[period()]||{};if(i<=1)w.j=i===0?2:1;if(i===2)w.e2=1;if(i===3)w.e3=1;S.pend=S.pend||[];S.pend.push({i,p:period()})}}
 S.hist.unshift({d:today(),i,a:CUR.amt,no});S.hist=S.hist.slice(0,40);save(true);flushPend();drawHome();openPlay()};
function openPlay(){const P=$("#play");P.hidden=false;$("#result").hidden=true;$("#pBtns").style.visibility="hidden";$("#pTip").textContent="按住银色卡包，往右一拉就撕开";
 const pk=$("#pack");pk.className="pack "+hint(CUR.i);pk.style.display="";const card=$("#card");card.className="card";card.style.display="none";
 $("#cIssue").textContent=period().replace("-","");$("#cNo").textContent="No."+CUR.no;
 $("#grid").innerHTML=CUR.cells.map(s=>`<div class="cell"><img src="img/${TIERS[s].img}.webp" alt=""><small>${yi(TIERS[s].a)}</small></div>`).join("");
 let sx=null;const tear=()=>{if(pk.classList.contains("torn"))return;pk.classList.add("torn");sfx("flip2",1,.8);beep(900,.08,.03,"square");setTimeout(showCard,380)};
 pk.onpointerdown=e=>{sx=e.clientX;pk.setPointerCapture(e.pointerId)};pk.onpointermove=e=>{if(sx!=null&&e.clientX-sx>50){sx=null;tear()}};pk.onpointerup=()=>{if(sx!=null){sx=null;pk.classList.add("shake");setTimeout(()=>pk.classList.remove("shake"),500);setTimeout(tear,350)}}}
function showCard(){$("#pack").style.display="none";const card=$("#card");card.style.display="";requestAnimationFrame(()=>{card.classList.add("in");const h=hint(CUR.i);if(h)setTimeout(()=>{card.classList.add(h);beep(h==="rainbow"?1568:1175,.4,.05,"triangle");say(h==="rainbow"?"彩虹边！！快刮！！":"金边！至少三等奖！",3000)},450)});
 $("#pTip").textContent=hint(CUR.i)==="rainbow"?"彩虹边的卡……手别抖":hint(CUR.i)==="gold"?"金边：至少三等奖！":"用手指刮开银色涂层";$("#pBtns").style.visibility="visible";setTimeout(initScratch,80)}
/* 刮开层：银箔 + 花纹 + 「刮开此处」，刮下来的地方透明；刮掉六成自动揭晓 */
function initScratch(){const cv=$("#scr"),r=cv.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);cv.width=r.width*dpr;cv.height=r.height*dpr;cv.className="";const x=cv.getContext("2d");x.scale(dpr,dpr);
 const g=x.createLinearGradient(0,0,r.width,r.height);g.addColorStop(0,"#b8bec9");g.addColorStop(.3,"#eef1f6");g.addColorStop(.55,"#9aa3b4");g.addColorStop(.8,"#e2e6ee");g.addColorStop(1,"#a5adbb");x.fillStyle=g;x.fillRect(0,0,r.width,r.height);
 x.globalAlpha=.18;x.fillStyle="#5a6478";for(let yy=0;yy<r.height;yy+=18)for(let xx=(yy/18%2)*14;xx<r.width;xx+=28){x.beginPath();x.arc(xx,yy,3,0,6.3);x.fill()}
 x.globalAlpha=.55;x.fillStyle="#4a5265";x.font="900 22px -apple-system,PingFang SC,sans-serif";x.textAlign="center";x.fillText("刮 开 此 处",r.width/2,r.height/2+8);x.globalAlpha=1;
 x.globalCompositeOperation="destination-out";x.lineCap="round";x.lineJoin="round";x.lineWidth=34;
 let last=null,moved=0,chk=0;const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*r.width/b.width,(e.clientY-b.top)*r.height/b.height]};
 cv.onpointerdown=e=>{if(CUR.done)return;cv.setPointerCapture(e.pointerId);last=pos(e);x.beginPath();x.arc(last[0],last[1],17,0,6.3);x.fill();scrapeOn(true)};
 cv.onpointermove=e=>{if(!last||CUR.done)return;const p=pos(e);x.beginPath();x.moveTo(last[0],last[1]);x.lineTo(p[0],p[1]);x.stroke();moved+=Math.hypot(p[0]-last[0],p[1]-last[1]);last=p;
  if(Math.random()<.35)flake(e.clientX,e.clientY);if(moved-chk>120){chk=moved;if(cleared(x,cv)>.6)reveal()}};
 const up=()=>{last=null;scrapeOn(false);if(!CUR.done&&cleared(x,cv)>.6)reveal()};cv.onpointerup=up;cv.onpointercancel=up}
function cleared(x,cv){const W=cv.width,H=cv.height,d=x.getImageData(0,0,W,H).data;let n=0,c=0;for(let yy=4;yy<H;yy+=12)for(let xx=4;xx<W;xx+=12){n++;if(d[(yy*W+xx)*4+3]<40)c++}return c/n}
function flake(cx,cy){const f=$("#fx"),e=document.createElement("i");e.className="cf";e.style.cssText=`left:${cx}px;top:${cy}px;width:4px;height:4px;background:#c8ced8;transition:transform .7s ease-in,opacity .7s`;f.appendChild(e);requestAnimationFrame(()=>{e.style.transform=`translate(${(Math.random()-.5)*40}px,${60+Math.random()*60}px) rotate(${Math.random()*360}deg)`;e.style.opacity=0});setTimeout(()=>e.remove(),750)}
$("#autoS").onclick=()=>{if(CUR&&!CUR.done)reveal()};
function reveal(){if(CUR.done)return;CUR.done=true;scrapeOn(false);$("#scr").className="gone";$("#pBtns").style.visibility="hidden";
 const cells=$$("#grid .cell");if(CUR.i<NOWIN)cells.forEach((c,k)=>{if(CUR.cells[k]===CUR.i)c.classList.add("hit")});else cells.forEach((c,k)=>{if(CUR.cells[k]<=1&&CUR.cells.filter(s=>s===CUR.cells[k]).length===2)c.classList.add("near")});
 setTimeout(result,CUR.i<=3?900:500)}
function result(){const R=$("#result"),i=CUR.i;R.hidden=false;$("#pTip").textContent="";
 if(i===NOWIN){const near=CUR.cells.filter(s=>s<=1).length>=2;R.innerHTML=`<div class="rt">${near?"差一个！就差一个！":"这张没中"}</div><div class="ra no">谢谢惠顾</div><div class="rb"><button class="btn dim" id="rBack">回店里</button>${S.tk>0?`<button class="btn" id="rMore">再刮一张</button>`:""}</div>`;
  sfx(near?"gaga":"flip1",.8);say(near?"哎呀！差一点点！":"下一张一定行！")}
 else if(i>=4){R.innerHTML=`<div class="rt">${TIERS[i].n} · 三个${CHAR_N[i]}</div><div class="ra">+${fmt(TIERS[i].a)}<small>奶蛙币</small></div><div class="rb"><button class="btn" id="rCash">找安迪兑奖</button></div>`;fanfare(false);sfx("laugh1",.8)}
 else{R.innerHTML=`<div class="rt">${TIERS[i].n}！三个${CHAR_N[i]}</div><div class="ra">${yi(TIERS[i].a)}<small>奶蛙币</small></div><div class="rb"><button class="btn red" id="rBig">去柜台兑大奖</button></div>`;bigWin(i)}
 const b=$("#rBack"),m=$("#rMore"),c=$("#rCash"),g=$("#rBig");if(b)b.onclick=closePlay;if(m)m.onclick=()=>{closePlay();setTimeout(()=>$("#buy").click(),250)};
 if(c)c.onclick=()=>{coins(TIERS[i].a);closePlay();say(`给你 ${fmt(TIERS[i].a)} 奶蛙币，收好～`)};if(g)g.onclick=()=>verify(i)}
function closePlay(){$("#play").hidden=true;CUR=null;drawHome()}
/* 小奖：金币飞到柜台的钱箱 */
function coins(a){const f=$("#fx"),to=$("#coinBox")||$(".coinBox"),tb=to.getBoundingClientRect();const n=a>=6666?14:a>=666?9:5;
 for(let k=0;k<n;k++){const e=document.createElement("i");e.className="coinF";const sx=innerWidth/2+(Math.random()-.5)*120,sy=innerHeight*.55+(Math.random()-.5)*60;e.style.cssText=`left:${sx}px;top:${sy}px;transition:transform .7s cubic-bezier(.5,-.3,.6,1) ${k*45}ms,opacity .2s ${700+k*45}ms`;f.appendChild(e);
  requestAnimationFrame(()=>{e.style.transform=`translate(${tb.left+tb.width/2-sx}px,${tb.top+tb.height/2-sy}px) scale(.6)`;e.style.opacity=0});setTimeout(()=>{e.remove();sfx(["tin1","tin2","tin3"][k%3],.5,1+k*.03)},760+k*45)}
 const box=$(".coinBox b");box.animate([{transform:"scale(1)"},{transform:"scale(1.3)"},{transform:"scale(1)"}],{duration:400,delay:800})}
/* 大奖：金光 + 彩带 + 大字 + 奶蛙笑 */
function bigWin(i){const f=$("#fx");const r=document.createElement("div");r.className="rays";f.appendChild(r);const t=document.createElement("div");t.className="big";t.textContent=TIERS[i].n+"！";f.appendChild(t);
 fanfare(true);sfx(i<=1?"laugh3":"laugh2",1);if(i<=1)setTimeout(()=>sfx("andi",1),1200);confetti(i<=1?160:90);$("#andi").classList.add("jump");
 setTimeout(()=>{r.remove();t.remove();$("#andi").classList.remove("jump")},3200)}
function confetti(n){const f=$("#fx"),C=["#ff5d5d","#ffd54a","#7ad7ff","#9be37a","#ff7eb3","#c79bff"];for(let k=0;k<n;k++){const e=document.createElement("i");e.className="cf";const x=Math.random()*innerWidth;e.style.cssText=`left:${x}px;top:-20px;background:${C[k%6]};transition:transform ${1.6+Math.random()*1.4}s cubic-bezier(.2,.6,.4,1) ${Math.random()*.5}s`;f.appendChild(e);
 requestAnimationFrame(()=>{e.style.transform=`translate(${(Math.random()-.5)*160}px,${innerHeight+40}px) rotate(${Math.random()*900}deg)`});setTimeout(()=>e.remove(),3600)}}
/* 大奖兑奖：安迪拿放大镜验票 → 盖章「已兑奖」→ 上公示墙 */
function verify(i){const card=$("#card"),R=$("#result");R.hidden=true;const v=document.createElement("div");v.className="verify";v.innerHTML=`<div class="mag"></div><div class="stamp"><small>奶蛙彩票店</small><b>已兑奖</b><small>${period().replace("-","")} 期</small></div>`;card.appendChild(v);
 $("#pTip").textContent="安迪正在验票……";const m=v.querySelector(".mag");const P=[[20,30],[200,40],[40,200],[210,210],[120,120]];
 m.animate(P.map(([a,b])=>({transform:`translate(${a}px,${b}px)`})),{duration:1800,easing:"ease-in-out",fill:"forwards"});[0,450,900,1350].forEach(d=>setTimeout(()=>beep(1400,.04,.03,"square"),d));
 setTimeout(()=>{m.remove();v.querySelector(".stamp").classList.add("on");sfx("match",1,.7);beep(120,.25,.12,"sine");card.animate([{transform:"translateY(0)"},{transform:"translateY(6px)"},{transform:"translateY(0)"}],{duration:200});
  $("#pTip").textContent="验票通过！";setTimeout(()=>{R.hidden=false;R.innerHTML=`<div class="rt">${TIERS[i].n} ${yi(TIERS[i].a)} 奶蛙币已到账</div><div class="ra" style="font-size:26px">你的名字上了本期公示墙！</div><div class="rb"><button class="btn dim" id="rBack">回店里</button><button class="btn" id="rWall">看公示墙</button></div>`;
   coins(TIERS[i].a);$("#rBack").onclick=()=>{closePlay();v.remove()};$("#rWall").onclick=()=>{closePlay();v.remove();openWall()};refreshCounts(true)},900)},2000)}

/* ---------- 上公示墙：中了大奖就提交到排行榜（没网时先记着，下次补交） ---------- */
async function flushPend(){if(!S.pend||!S.pend.length)return;const t=await waitToy(4000);if(!t||!t.submitScore)return;
 const keep=[];for(const p of S.pend){if(p.p!==period())continue;try{const board=p.i<=1?1:p.i===2?2:3,score=p.i===0?2:1;await tmo(t.submitScore({board,score}),6000)}catch(e){keep.push(p)}}
 S.pend=keep;save(true);refreshCounts(true)}

/* ---------- 弹层 ---------- */
function sheet(title,html){$("#shT").textContent=title;$("#shB").innerHTML=html;$("#sheet").hidden=false}
$("#shX").onclick=()=>{$("#sheet").hidden=true;drawHome()};$("#sheet").onclick=e=>{if(e.target.id==="sheet"){$("#sheet").hidden=true;drawHome()}};
$("#tixBtn").onclick=()=>openGet();$("#bGet").onclick=()=>openGet();$("#bWall").onclick=()=>openWall();$("#bBook").onclick=()=>openBook();

/* 领机会 */
const VA={};   // 每个视频：投了几个币、有没有收藏
async function readActions(){const t=T();if(!t||!t.getVideoUserActions)return false;try{const r=await tmo(t.getVideoUserActions({videos:VIDEOS.map(bvid=>({bvid}))}),5000);(r&&r.items||[]).forEach(it=>{if(it.status==="ok")VA[it.bvid]={c:it.coinCount||0,f:it.favorited?1:0}});return true}catch(e){return false}}
function gettable(){for(const b of VIDEOS){const a=VA[b],v=S.vid[b]||{c:0,f:0};if(a&&(a.c>v.c||a.f>v.f))return true}return false}
async function openGet(){sheet("领刮卡机会",`<div class="empty">正在查……</div>`);const ok=await readActions();renderGet(ok)}
function renderGet(ok){const st=S.day.streak||0,s7=st%7;
 let h=`<div class="gRow"><div class="gi">新</div><div class="gt"><b>新手礼 · 3 张</b><small>第一次来店送的</small></div><button class="btn dim">已领</button></div>
 <div class="gRow"><div class="gi">日</div><div class="gt"><b>每天来店 · 1 张</b><small>今天的已经放进你的口袋了，明天再来</small></div><button class="btn dim">已领</button></div>
 <div class="gRow"><div class="gi">7</div><div class="gt"><b>连续来店 7 天 · 再送 3 张</b><small>已经连续 ${st} 天</small><div class="dots">${[1,2,3,4,5,6,7].map(k=>`<i class="${k<=(s7||(st?7:0))?"on":""}"></i>`).join("")}</div></div></div>`;
 VIDEOS.forEach((b,k)=>{const a=VA[b]||{c:0,f:0},v=S.vid[b]||{c:0,f:0},cn=Math.max(0,a.c-v.c),fn=a.f>v.f?2:0;
  h+=`<div class="gRow"><div class="gi">币</div><div class="gt"><b>给视频投币 · 1 个币换 1 张</b><small>${ok?`这个视频你投了 ${a.c} 个币（最多 2 个）${v.c?`，已换 ${v.c} 张`:""}`:"在 B站 里打开才能查"}</small></div>${cn?`<button class="btn" data-cv="${b}">领 ${cn} 张</button>`:`<button class="btn dim" data-go="${b}">去投币</button>`}</div>
  <div class="gRow"><div class="gi">藏</div><div class="gt"><b>收藏视频 · 换 2 张</b><small>${ok?(a.f?(v.f?"已经换过了":"你已收藏，可以领"):"还没收藏"):"在 B站 里打开才能查"}</small></div>${fn?`<button class="btn" data-fv="${b}">领 2 张</button>`:v.f?`<button class="btn dim">已领</button>`:`<button class="btn dim" data-go="${b}">去收藏</button>`}</div>`});
 h+=`<p class="note">投币、收藏的是奶蛙工作室的视频。领完回来就能刮；投币、收藏的状态以 B站 为准。</p>`;$("#shB").innerHTML=h;
 $$("[data-cv]").forEach(x=>x.onclick=()=>{const b=x.dataset.cv,a=VA[b],v=S.vid[b]=S.vid[b]||{c:0,f:0};const n=Math.max(0,a.c-v.c);if(!n)return;v.c=a.c;S.tk+=n;save(true);sfx("tin2");toast(`领到 ${n} 张`);renderGet(true);drawHome()});
 $$("[data-fv]").forEach(x=>x.onclick=()=>{const b=x.dataset.fv,a=VA[b],v=S.vid[b]=S.vid[b]||{c:0,f:0};if(!a.f||v.f)return;v.f=1;S.tk+=2;save(true);sfx("tin2");toast("领到 2 张");renderGet(true);drawHome()});
 $$("[data-go]").forEach(x=>x.onclick=async()=>{const t=T();if(!t||!t.navigate)return toast("在 B站 里打开才能去视频");try{await t.navigate({type:"video",id:x.dataset.go})}catch(e){toast("没跳过去")}})}
document.addEventListener("visibilitychange",async()=>{if(document.hidden)return;daily();drawHome();if(!$("#sheet").hidden&&$("#shT").textContent==="领刮卡机会"){const ok=await readActions();renderGet(ok)}else{await readActions();drawHome()}});

/* 公示墙 */
let wallP="month";
async function openWall(){sheet("中奖公示墙",`<div class="empty">正在读取……</div>`);renderWall()}
async function renderWall(){const t=T();let L=[[],[],[],[]];
 if(wallP==="month"){await refreshCounts(true);L=CNT.lists}else if(t&&t.getRankList){try{const[a,b,c]=await tmo(Promise.all([1,2,3].map(board=>t.getRankList({board,period:"all",limit:100}).catch(()=>[]))),5000);L=[(a||[]).filter(r=>r.score>=2),(a||[]).filter(r=>r.score===1),b||[],c||[]]}catch(e){}}
 let h=`<div class="tabs"><button data-p="month" class="${wallP==="month"?"on":""}">本期</button><button data-p="all" class="${wallP==="all"?"on":""}">历史名人堂</button></div>`;
 if(!t)h+=`<div class="empty">在 B站 里打开才能看到全服的中奖名单</div>`;
 [0,1,2,3].forEach(i=>{const l=L[i];h+=`<div class="wsec"><h4><img src="img/${TIERS[i].img}.webp" alt="">${TIERS[i].n} · ${yi(TIERS[i].a)}<span>${wallP==="month"?`已开出 ${l.length} / ${TIERS[i].q}`:`${l.length} 人`}</span></h4>${l.length?`<div class="wl">${l.map(r=>`<div class="who"><img src="${esc(r.avatar)}" alt="" onerror="this.style.visibility='hidden'"><span>${esc(r.nickname)}</span></div>`).join("")}</div>`:`<div class="empty">${wallP==="month"?"本期还没人中，等你来":"还没有"}</div>`}</div>`});
 h+=`<p class="note">规则：每月一期，奖池 10 亿奶蛙币。每人每期最多中一个头奖（特等或一等）、一个二等奖、一个三等奖。名额开完，这一期就不会再出这个奖。四、五、六等奖当场兑，不占名额。</p>`;
 $("#shB").innerHTML=h;$$(".tabs [data-p]").forEach(b=>b.onclick=()=>{wallP=b.dataset.p;renderWall()})}

/* 卡册 */
function openBook(){const lit=k=>(S.lit[k]||0)>0,nLit=[0,1,2,3,4,5,6].filter(lit).length;
 let h=`<div class="stats"><div class="st"><b>${fmt(S.n)}</b><small>刮过的卡</small></div><div class="st"><b>${yi(S.sum)}</b><small>累计奖金</small></div><div class="st"><b>${S.day.streak||0}</b><small>连续来店</small></div></div>
 <div class="book">${[0,1,2,3,4,5,6].map(k=>`<div class="bk${lit(k)?" lit":""}"><img src="img/${TIERS[k].img}.webp" alt=""><b>${lit(k)?CHAR_N[k]:"？？？"}</b><small>${TIERS[k].n}${lit(k)?` ×${S.lit[k]}`:""}</small></div>`).join("")}<div class="bk${nLit>=7?" lit":""}"><img src="img/andi.webp" alt=""><b>${nLit>=7?"锦鲤奶蛙":"集齐 7 种"}</b><small>${nLit} / 7</small></div></div>
 <div class="hist">${S.hist.length?S.hist.map(r=>`<div><span>${r.d} · No.${r.no}</span><b>${r.i<NOWIN?TIERS[r.i].n+" +"+yi(r.a):"谢谢惠顾"}</b></div>`).join(""):`<div><span>还没刮过</span></div>`}</div>`;
 sheet("我的卡册",h)}

/* ---------- 开店 ---------- */
let li=0;setInterval(()=>{if(!CUR&&$("#sheet").hidden){li=(li+1)%LINES.length;$("#bub").textContent=LINES[li]}},7000);
$("#andi").onclick=()=>{ac();sfx(["laugh1","laugh2","gaga","andi"][Math.floor(Math.random()*4)],.9);say(LINES[Math.floor(Math.random()*LINES.length)])};
drawHome();
/* 先读云存档再发「每天来店」的卡：清了缓存也不会重复领新手礼 */
(async()=>{await cloudLoad();daily();drawHome();await refreshCounts(true);await readActions();drawHome();flushPend()})();
setInterval(()=>refreshCounts(false),20000);
