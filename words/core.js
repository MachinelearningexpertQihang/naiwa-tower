/* ===================== 奶蛙单词包 · 存档 / 规则 / 云存档 / 声音 ===================== */
const VER="0.1.0",SKEY="nwwords1";
const LIM=[50,100];                                   // 每天新词上限：普通 / 三连过
const TRI_VIDEOS=["BV1bcmUzXEeJ","BV1vNSAzgEPR"];     // 三连任意一个就算；排第一的是「去三连」跳过去的视频
const LV=[[0,1,2,8,9],[3,4,10,11,16],[5,6,12,13,17],[7,14,15,18,19]];   // 每关 5 个词：常见词打底，越往后越难
const RK={R:1,UR:2,SR:3,SSR:4},RN={R:"入门",UR:"常用",SR:"进阶",SSR:"稀有词"};
const UK={};UNITS.forEach((u,i)=>{u.i=i;UK[u.k]=u;u.w.forEach((w,j)=>{w.id=u.k+j;w.u=u;w.j=j})});
const WORDS={};UNITS.forEach(u=>u.w.forEach(w=>WORDS[w.id]=w));
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const newDay=()=>({d:today(),nw:0,xp:0,pk:0,pf:0,rv:0,cl:{}});
const defSave=()=>({v:1,rev:0,w:{},lv:{},ch:{},ex:{},xp:0,ce:0,cs:0,st:{n:0,last:0,fz:0,best:0},mile:{},day:newDay(),tri:0,tut:0,op:{auto:1}});
let S=defSave();try{const o=JSON.parse(localStorage.getItem(SKEY));if(o&&o.v===1)S=Object.assign(defSave(),o)}catch(e){}
function save(){S.rev++;try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}CL.dirty=1}
function roll_(){if(S.day.d<today()){S.day=newDay();
  const gap=today()-S.st.last;                        // 断签：有补卡券就自动补上
  if(S.st.n>0&&gap>1){const need=gap-1;if(S.st.fz>=need){S.st.fz-=need;S.st.last=today()-1;S.st.saved=need}else{S.st.lost=S.st.n;S.st.n=0}}
  save()}}
const coin=()=>S.ce-S.cs,earn=n=>{S.ce+=n},pay=n=>{if(coin()<n)return false;S.cs+=n;return true};
const lim=()=>LIM[S.tri?1:0],learned=()=>Object.values(S.w).filter(a=>a[0]>0).length,owned=()=>Object.keys(S.w).length;
const dueW=()=>Object.keys(S.w).filter(id=>WORDS[id]&&S.w[id][0]>0&&S.w[id][1]<=today()).sort((a,b)=>S.w[a][1]-S.w[b][1]);
const INT=[0,1,2,4,8,16,30];
function grade(id,ok){const a=S.w[id]||(S.w[id]=[0,0,0]);if(ok){if(a[0]===0||a[1]<=today())a[0]=Math.min(6,a[0]+1)}else a[0]=1;a[1]=today()+INT[a[0]]}
/* 地图上的节点：每个主题 1、2 关 → 宝箱 → 3、4 关 → 单元考试 */
const NODES=[];UNITS.forEach(u=>[0,1,"c",2,3,"x"].forEach(t=>NODES.push({u,t,id:u.k+t,i:NODES.length})));
const nodeDone=n=>n.t==="c"?!!S.ch[n.u.k]:n.t==="x"?S.ex[n.u.k]>0:S.lv[n.id]>0;
const curNode=()=>NODES.findIndex(n=>!nodeDone(n));
function doStreak(){const t=today();if(S.st.last===t)return 0;S.st.n=S.st.last===t-1?S.st.n+1:1;S.st.last=t;S.st.best=Math.max(S.st.best,S.st.n);return 1}
const MILE=[[3,50],[7,120],[14,250],[30,600],[60,1200],[100,2000]];
const QUESTS=[{k:"pk",n:"拆 3 包单词",m:3,c:20},{k:"xp",n:"拿 60 点经验",m:60,c:20},{k:"pf",n:"一次练习全对",m:1,c:30},{k:"rv",n:"完成 1 次复习",m:1,c:20}];
/* ---------- 三连 ---------- */
const TO=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))]);
async function checkTri(){if(S.tri)return"yes";const t=window.toy;if(!t||!t.getVideoUserActions)return"?";
 try{const r=await TO(t.getVideoUserActions({videos:TRI_VIDEOS.map(b=>({bvid:b}))}),7000);let best=null;
  for(const v of(r&&r.items)||[]){if(v.status!=="ok")continue;const n=(v.liked?1:0)+(v.coinCount>0?1:0)+(v.favorited?1:0);if(!best||n>best.n)best={n,v}}
  if(!best)return"?";if(best.n===3){S.tri=1;save();return"yes"}return best.v}catch(e){return"?"}}
/* ---------- 云存档：先读云端再上传；所有进度只往前合并 ---------- */
const CL={st:"off",dirty:0,last:"",busy:false,
 async init(){for(let i=0;i<60&&!window.toy;i++)await new Promise(r=>setTimeout(r,300));if(!window.toy||!toy.getCloudStorage){this.st="none";return}
  for(let t=0;t<4;t++){try{const r=await TO(toy.getCloudStorage(["w_m"]),8000);const m=r&&r.w_m?JSON.parse(r.w_m):null;
    if(m&&m.n>0&&m.n<60){const ks=[...Array(m.n)].map((_,i)=>"w_"+i),q=await TO(toy.getCloudStorage(ks),9000);let o=null;try{o=JSON.parse(ks.map(k=>q[k]||"").join(""))}catch(e){}
     if(o&&o.v===1){this.merge(o);save();if(typeof UI!=="undefined")UI.refresh()}}
    this.st="on";break}catch(e){await new Promise(r=>setTimeout(r,[2000,6000,15000,1][t]))}}
  if(this.st!=="on"){this.st="none";return}
  this.dirty=1;this.up();setInterval(()=>this.up(),15000);document.addEventListener("visibilitychange",()=>{if(document.hidden)this.up()});addEventListener("pagehide",()=>this.up());checkTri()},
 merge(c){const a=S,mx=(x,y)=>Math.max(x||0,y||0),mm=(x,y)=>{const o=Object.assign({},x);for(const k in y||{})o[k]=mx(o[k],y[k]);return o};
  for(const id in c.w||{}){const x=a.w[id],y=c.w[id];a.w[id]=!x?y:[...((y[0]>x[0]||(y[0]===x[0]&&y[1]>x[1]))?y:x).slice(0,2),mx(x[2],y[2])]}
  for(const k of["lv","ch","ex","mile"])a[k]=mm(a[k],c[k]);for(const k of["xp","ce","cs","tri","tut"])a[k]=mx(a[k],c[k]);
  const best=mx(a.st.best,c.st&&c.st.best);if(c.st&&(c.st.last>a.st.last||(c.st.last===a.st.last&&c.st.n>a.st.n)))a.st=Object.assign({},c.st);a.st.best=best;
  if(c.day&&c.day.d>a.day.d)a.day=c.day;else if(c.day&&c.day.d===a.day.d){const cl=Object.assign({},c.day.cl,a.day.cl);for(const k of["nw","xp","pk","pf","rv"])a.day[k]=mx(a.day[k],c.day[k]);a.day.cl=cl}
  a.rev=mx(a.rev,c.rev);roll_()},
 async up(){if(this.st!=="on"||this.busy||!this.dirty)return;const s=JSON.stringify(S);if(s===this.last){this.dirty=0;return}this.busy=true;
  try{const o={};let n=0;for(let i=0;i<s.length;i+=1000)o["w_"+n++]=s.slice(i,i+1000);o.w_m=JSON.stringify({n,rev:S.rev});await TO(toy.setCloudStorage(o),9000);this.last=s;this.dirty=0;
   if(toy.submitScore)for(const[b,v]of[[1,learned()],[2,S.xp],[3,S.st.best]])if(v>0&&this["s"+b]!==v){await TO(toy.submitScore({board:b,score:v}),6000);this["s"+b]=v}}catch(e){}this.busy=false}};
/* ---------- 声音：照数字门做法（静音键也能响、每次点屏幕检查、不行就重建） ---------- */
{const un=AU.unlock;let bad=0;AU.unlock=function(){try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
  if(this.ctx&&(this.ctx.state==="closed"||bad>=3)){try{this.ctx.close()}catch(e){}this.ctx=null;this.smpOk=0;this.bg=null;this.bgOn=false;clearTimeout(this.bgTimer);this.bufs={};VO.b={};bad=0}
  if(!this.ctx)un.call(this);if(this.ctx&&this.ctx.state!=="running"){bad++;try{this.ctx.resume()}catch(e){}}else bad=0;if(this.ctx&&!this.bgOn&&this.bgVol>0)this.bgmStart()};
 for(const ev of["pointerdown","touchend","click"])document.addEventListener(ev,()=>AU.unlock(),true);
 document.addEventListener("visibilitychange",()=>{if(!AU.ctx)return;if(document.hidden){AU.ctx.suspend&&AU.ctx.suspend()}else AU.ctx.resume&&AU.ctx.resume()})}
/* 单词发音：a_<主题>.js 里的 base64，用到才加载、才解码 */
const VO={b:{},ld:{},cur:null,tok:0,
 load(k){return this.ld[k]||(this.ld[k]=new Promise(r=>{if(window.__A&&__A[k])return r();const s=document.createElement("script");s.src="a_"+k+".js";s.onload=r;s.onerror=()=>{delete this.ld[k];r()};document.head.appendChild(s)}))},
 async buf(w,t){const id=w.id+t;if(this.b[id])return this.b[id];await this.load(w.u.k);const s=window.__A&&__A[w.u.k]&&__A[w.u.k][w.j+t];if(!s||!AU.ctx)return null;
  const u=Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;return new Promise(r=>AU.ctx.decodeAudioData(u,b=>{this.b[id]=b;r(b)},()=>r(null)))},
 stop(){this.tok++;if(this.cur){try{this.cur.stop()}catch(e){}this.cur=null}$$(".spk.on").forEach(e=>e.classList.remove("on"))},
 async say(w,t,el,rate=1){this.stop();const k=this.tok;AU.unlock();if(AU.mute)return;const b=await this.buf(w,t);if(!b||k!==this.tok)return;
  const c=AU.ctx,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=1.25;s.connect(g);g.connect(AU.master);AU.duck(b.duration/rate+.3);if(el)el.classList.add("on");
  this.cur=s;return new Promise(r=>{s.onended=()=>{if(el)el.classList.remove("on");r(k===this.tok)};s.start();setTimeout(()=>r(k===this.tok),(b.duration/rate+.6)*1000)})}};
