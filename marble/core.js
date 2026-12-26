/* ===================== 奶蛙弹珠赛跑 · 存档、云存档、参赛者、赔率、结算 ===================== */
const VER="0.3.1",SKEY="nwmarble1",FREE=5,SN={sp:"速度",wt:"重量",bn:"弹性",st:"耐力"},SKS=["sp","wt","bn","st"];
const NAME={archer:"神射手",bishop:"骸骨主教",coco:"角斗士",frost:"冰霜奶蛙",general:"赤纹将军",hat:"礼帽先生",king:"奶蛙大魔王",kn:"骑士",kungfu:"功夫奶蛙",mg:"魔法师",naiwa:"奶蛙",ninja:"影子忍者",rainbow:"彩虹奶蛙",shield:"盾卫",vamp:"伯爵"},
/* 对手的长处：加在联赛平均水平上 */
BIAS={archer:[7,-5,-2,0],bishop:[-3,5,-4,3],frost:[-1,1,6,-5],general:[4,3,-4,-3],hat:[2,-6,7,-2],king:[3,5,0,0],kn:[-6,9,-4,2],kungfu:[-2,-3,8,0],mg:[3,-7,2,4],ninja:[8,-7,3,-4],vamp:[0,-1,-3,8]},RIV=Object.keys(BIAS),
TIER=["新秀赛","铜杯","银杯","金杯","钻石杯","大师赛","世界杯","宇宙杯"],NEEDP=8,mul=t=>Math.pow(1.9,t),PRZ=[400,200,100],
COL=[[0xffd21f,0xff9d1f],[0xf0483a,0xffc27a],[0x2f8df0,0xbfe6ff],[0x24b88a,0xd4ffd9],[0x9a4de0,0xffb8f0],[0xff7ab8,0xfff0a8],[0x2b2f3a,0xffd21f],[0xe8eef6,0x8fb6e0]],LOOK=[["naiwa",0],["rainbow",1],["shield",2],["coco",3]];
const today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()},R10=n=>Math.max(1,Math.round(n/10)*10);
const defS=()=>({v:1,rev:0,co:0,day:0,free:0,me:{sp:12,wt:12,bn:12,st:12},look:"naiwa",col:0,tier:0,pt:0,n:0,hit:0,champ:0,peak:0,big:0,win1:0,hist:{},next:null,pend:null,coin:0,fav:0,ml:[],gift:[],tut:0,ac:[],seen:{},top2:0,run:0,runb:0,fk:{},fp:null,fw:0,f1:0,zap:0,wk:""});
let S=defS();try{const o=JSON.parse(localStorage.getItem(SKEY));if(o&&o.v===1)S=Object.assign(defS(),o);if(S.next&&!S.next.v&&!S.pend)S.next=null}catch(e){}
function save(){S.rev++;S.peak=Math.max(S.peak,S.co);try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}CL.dirty=1}
function newDay(){const d=today();if(d>S.day){S.day=d;S.free+=dayN();save();return 1}return 0}
const fmt=n=>{n=Math.floor(n);return n>=1e8?(n/1e8).toFixed(n>=1e10?0:2).replace(/\.?0+$/,"")+"亿":n>=1e5?(n/1e4).toFixed(n>=1e6?0:1).replace(/\.0$/,"")+"万":String(n)};
const fbase=()=>R10(100*mul(S.tier)),cap=()=>R10(2000*Math.pow(2.6,S.tier)),cost=l=>R10(40*Math.pow(1.075,l));
/* ---------- 云存档：先读再写；次数多的那份算数，领过的、打到的级别只往前 ---------- */
const TO=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))]);
/* 榜位：1 弹珠榜（手里免费弹珠最多有过几颗，加 10 万跟旧版的身家分开）2 大乱斗（日 1 周 2 月 3 百万 + 名次）3 爆冷。
   周期按北京时间算，和 B站 的日榜周榜月榜一致 */
const B1=100000,bjKey=p=>{const d=new Date(Date.now()+288e5),f=d=>d.getUTCFullYear()*1e4+(d.getUTCMonth()+1)*100+d.getUTCDate();if(p==="week")return f(new Date(+d-((d.getUTCDay()+6)%7)*864e5));return p==="month"?f(d)/100|0:f(d)};
/* 云存档切块（1000 字以上的单个值会被拒，每次都存不上还不报错）；读不到就越等越久地一直重试，绝不整局放弃（勇者之歌 12-25 丢进度的教训） */
const CX={n:12,h(t){let h=0;for(let i=0;i<t.length;i++)h=h*31+t.charCodeAt(i)|0;return h},keys(p,old){return[old,p+"h",...Array.from({length:this.n},(_,i)=>p+i)]},
 enc(p,s){const t=encodeURIComponent(s).replace(/%22/g,"~").replace(/%2C/g,"!"),n=Math.ceil(t.length/900),K={};if(n>this.n)throw new Error("存档太大");for(let i=0;i<n;i++)K[p+i]=t.slice(i*900,i*900+900);K[p+"h"]=[n,this.h(t),t.length].join(",");return K},
 /* 有新格式就用新的，没有才认老的整条 */dec(p,old,r){r=r||{};if(r[p+"h"]){const[n,h,l]=r[p+"h"].split(",").map(Number);let t="";for(let i=0;i<n;i++)t+=r[p+i]||"";if(t.length!==l||this.h(t)!==h)throw new Error("没读全");return JSON.parse(decodeURIComponent(t.replace(/~/g,"%22").replace(/!/g,"%2C")))}try{return JSON.parse(r[old])}catch(e){return null}},
 wait:i=>new Promise(r=>setTimeout(r,Math.min(30000,1500*Math.pow(1.8,i))))};
const CL={st:"off",dirty:0,last:"",async init(){for(let i=0;i<60&&!window.toy;i++)await new Promise(r=>setTimeout(r,300));if(!window.toy||!toy.getCloudStorage){this.st="none";return}
 for(let t=0;;t++){try{const r=await TO(toy.getCloudStorage(CX.keys("mb_","mb_s")),8000);const c0=CX.dec("mb_","mb_s",r);let c=c0;if(c&&c.v===1){const m=S,nw=(c.n||0)>m.n||((c.n||0)===m.n&&(c.rev||0)>m.rev);if(nw&&!G.on){S=Object.assign(defS(),c);if(S.next&&!S.next.v&&!S.pend)S.next=null}for(const k of["peak","big","champ","hit","coin","fav"])S[k]=Math.max(m[k]||0,c[k]||0);S.ml=[...new Set([...m.ml,...(c.ml||[])])];S.gift=[...new Set([...m.gift,...(c.gift||[])])];S.ac=[...new Set([...m.ac,...(c.ac||[])])];for(const p of["day","week","month"])if(((c.fk||{})[p]||0)>(m.fk[p]||0)||(m.fk[p]||0)>(S.fk[p]||0))S.fk={...S.fk,[p]:Math.max((c.fk||{})[p]||0,m.fk[p]||0)};S.rev=Math.max(m.rev,c.rev||0);newDay();save();if(nw&&!G.on){settleOld();UI.home()}}this.st="on";coins();break}catch(e){this.st="retry";await CX.wait(t)}}
 if(this.st!=="on"){this.st="none";return}this.dirty=1;this.up();setInterval(()=>this.up(),15000);addEventListener("pagehide",()=>this.up());document.addEventListener("visibilitychange",()=>document.hidden&&this.up())},
 async up(){if(this.st==="on"&&this.dirty){const s=JSON.stringify(S);if(s!==this.last){this.dirty=0;try{await TO(toy.setCloudStorage(CX.enc("mb_",s)),8000);this.last=s}catch(e){this.dirty=1}}}return this.sub()},
 /* 交分单独管：跟存档成不成没关系，没交上下次接着交；正在交就等它交完。以前绑在存档后面，失败一次就再也不补，玩家有弹珠却不在榜上（12-24 真机） */
 bs:{},sb:null,sub(){if(!window.toy||!toy.submitScore)return Promise.resolve();return this.sb=this.sb||(async()=>{await 0;/* 没分可交时整段会当场跑完，不等一下这个标记就永远挂着，之后都不交分 */const d=bjKey("day");for(const[b,v]of[[1,S.free>0?B1+S.free:0],[3,Math.round(S.big*100)]]){const o=this.bs[b];if(v>0&&!(o&&o.d===d&&o.v>=v))try{await TO(toy.submitScore({board:b,score:Math.min(16777215,v)}),6000);this.bs[b]={d,v}}catch(e){}}this.sb=null})()}};
/* ---------- 排下一场：11 个对手 + 我的弹珠 ---------- */
function mkNext(){const seed=Math.random()*2147483647|0,r=PX.rng(seed^0x5bd1),av=12+S.tier*11,cond=S.n<1?"dry":PX.COND[r()*PX.COND.length|0].k,L=RIV.map(k=>{const o={k},b=BIAS[k];SKS.forEach((q,i)=>o[q]=Math.max(2,Math.round(av+b[i]*(1+S.tier*.12)+(r()-.5)*9)));return o});L.push(mine());S.next={v:2,seed,cond,L,od:null,t:S.tier};save();odds()}
/* 赔率：同一批弹珠在干爽赛道上换种子跑很多遍；分小块算，不卡画面 */
const OD={job:0,p:0};
function odds(){const N=S.next,id=++OD.job;OD.p=0;if(N.od){OD.p=1;return}const RUN=40,n=N.L.length,W=Array(n).fill(0),T=Array(n).fill(0),lr=[],K=PX.track(N.seed),r=PX.rng(N.seed^0x77aa);let k=0,Q=null;
 const tick=()=>{if(id!==OD.job)return;const t0=performance.now();while(performance.now()-t0<(G.on?0:9)){if(!Q)Q=PX.race(N.L,r()*2e9|0,"dry",K);for(let i=0;i<60;i++)PX.step(Q,PX.STP);if(Q.rank.length>=3&&(Q.rank.length===n||Q.t>85||k>=5)){const R=Q.rank;W[R[0]]++;T[R[0]]++;T[R[1]]++;T[R[2]]++;if(k<5)lr.push(R.concat(Q.M.filter(m=>!m.fin).sort((a,b)=>b.s-a.s).map(m=>m.i)));Q=null;if(++k>=RUN)return done()}}OD.p=k/RUN;UI.odp&&UI.odp();setTimeout(tick,8)};
 const done=()=>{N.od=PX.price(N.L,W,T,RUN);
  N.L.forEach((b,i)=>{if(!S.hist[b.k])S.hist[b.k]=lr.map(R=>R.indexOf(i)+1)});save();OD.p=1;UI.odp&&UI.odp()};setTimeout(tick,30)}
/* 宣传片的投币和收藏（用户 12-23 23:52 定，只认宣传片这一条）：每枚硬币全属性 +1，最多 +2；收藏了每天多送 2 颗免费弹珠。
   PV = 宣传片，12-24 发布 */
const PV="BV16BStz9ErC",CV=PV,CMAX=2,FAV=2,CB=3,dayN=()=>FREE+(S.fav?FAV:0),mine=()=>{const o={k:"me"};SKS.forEach(k=>o[k]=S.me[k]+S.coin);return o};
/* 去投币：先查有没有新投的，没有就跳去宣传片，回来自动查 */
async function goCoin(){SF.ui();if(UI.full())return toast("2 枚都投过了，弹珠已经给你了");if(!window.toy)return toast("在 B站 里才能投币");const r=await coins();if(r){SF.up();toast("谢谢！"+r);return UI.fresh()}try{const a=await TO(toy.getAuthorRelation(),2500);if(a&&a.data&&a.data.isAuthor)toast("作者没法给自己的视频投币，玩家可以")}catch(e){}UI.wc=1;Promise.resolve(toy.navigate({type:"video",id:CV})).catch(()=>toast("没跳过去，再点一次试试"))}
/* 返回 null 查不到，否则是这次新到手的东西 */
async function coins(){const t=window.toy;if(!t||!t.getVideoUserActions)return null;try{const r=await TO(t.getVideoUserActions({videos:[{bvid:CV}]}),7000),v=((r&&r.items)||[])[0];if(!v||v.status!=="ok")return null;const n=Math.min(CMAX,Math.max(0,+v.coinCount||0)),g=[];if(n>S.coin){const k=(n-S.coin)*CB;S.free+=k;S.coin=n;relist();g.push(`弹珠 +${k}，全属性 +${n}`)}if(v.favorited&&!S.fav){S.fav=1;S.free+=FAV;g.push(`弹珠 +${FAV}，以后每天多送 ${FAV} 颗`)}if(g.length){save();CL.up()}return g.join("，")}catch(e){return null}}
/* 我的弹珠变了：下一场名单跟着变，赔率重算 */
function relist(){const N=S.next;if(!N||S.pend)return;Object.assign(N.L[N.L.length-1],mine());N.od=null;OD.job++;clearTimeout(relist.t);relist.t=setTimeout(odds,700)}
const nm=k=>k==="me"?"我的弹珠":NAME[k],hk=k=>k==="me"?S.look:k,hc=k=>k==="me"?COL[S.col]:HC[k];
/* ---------- 结算：开跑那一刻就记账，中途关掉也不会吞钱 ---------- */
function settle(rank){const b=S.pend,N=S.next;if(!b||!N)return null;const pl=rank.indexOf(b.i)+1,ok=b.t===0?pl===1:pl<=3,pay=ok?Math.floor(b.amt*b.od+1e-6):0,mi=N.L.length-1,mp=rank.indexOf(mi)+1,prize=mp<=3?R10(PRZ[mp-1]*mul(N.t)):0,o={b,pl,ok,pay,mp,prize,ret:0,pen:0,pf:0,pc:0,up:0,rank:rank.slice(),L:N.L,pt:mp<=3?4-mp:0,co:N.od?N.od[rank[0]][0]:0,fb:pl<=2||mp<=2?1:0};
 /* 0.3.0 押几颗自己定（用户 12-25）：猜中了弹珠还给你，另外按赔率给金币；押前三却跑进倒数三名，赔双份：押的没了，再扣同样多。弹珠不够扣，差的按一颗抵多少金币扣，扣到 0 为止，不欠账。老版本押下的（没有 v）按老规矩 */
 if(b.v){if(ok&&b.free){o.ret=b.n;S.free+=b.n}if(b.t===1&&pl>rank.length-3){o.pen=1;if(b.free){o.pf=Math.min(S.free,b.n);S.free-=o.pf;o.pc=Math.min(S.co,(b.n-o.pf)*(b.amt/b.n))}else o.pc=Math.min(S.co,b.amt);S.co-=o.pc}}
 S.free+=o.fb;S.top2+=o.fb;S.run=ok?S.run+1:0;S.runb=Math.max(S.runb,S.run);{const K=PX.track(N.seed);S.seen["t"+K.th]=1;S.seen["c_"+N.cond]=1;for(const m of K.mods)S.seen["m_"+m.k]=1}if(N.cond==="storm"&&pl===1)S.zap++;
 S.co+=pay+prize;S.n++;if(ok){S.hit++;S.big=Math.max(S.big,b.od);S.win1=Math.max(S.win1,pay)}if(mp===1)S.champ++;if(N.t===S.tier&&S.tier<TIER.length-1){S.pt+=o.pt;if(S.pt>=NEEDP){S.pt=0;S.tier++;o.up=1}}N.L.forEach((q,i)=>{const h=S.hist[q.k]||[];S.hist[q.k]=[...h,rank.indexOf(i)+1].slice(-5)});S.pend=null;S.next=null;save();CL.up();return o}
const bn=b=>b.nick||nm(b.k);
function settleOld(){if(S.fp){const F=S.fp,o=fightEnd(PX.run(F.L,F.seed,F.cond,PX.track(F.seed)).rank,F);setTimeout(()=>toast(`上一场大乱斗你跑了第 ${o.pl}${o.fr?`，弹珠 +${o.fr}`:""}`),900)}if(S.pend&&S.next){const r=PX.run(S.next.L,S.next.seed,S.next.cond,PX.track(S.next.seed)).rank,o=settle(r);setTimeout(()=>toast(o.ok?`上一场猜中了，${fmt(o.pay)} 金币${o.ret?`和 ${o.ret} 颗弹珠`:""}已到账`:`上一场「${nm(o.L[o.b.i].k)}」跑了第 ${o.pl}${o.pen?"，赔了双份":""}`),900)}}
/* ---------- 声音（数字门做法） ---------- */
{const un=AU.unlock;let bad=0;AU.unlock=function(){try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}if(this.ctx&&(this.ctx.state==="closed"||bad>=3)){try{this.ctx.close()}catch(e){}this.ctx=null;this.smpOk=0;this.bg=null;this.bgOn=false;clearTimeout(this.bgTimer);this.bufs={};bad=0;ROLL.s=null}if(!this.ctx)un.call(this);if(this.ctx&&this.ctx.state!=="running"){bad++;try{this.ctx.resume()}catch(e){}}else bad=0;if(this.ctx&&!this.bgOn&&this.bgVol>0)this.bgmStart()};
 for(const ev of["pointerdown","touchend","click"])document.addEventListener(ev,()=>AU.unlock(),true);document.addEventListener("visibilitychange",()=>{if(AU.ctx)document.hidden?AU.ctx.suspend():AU.ctx.resume()})}
/* 滚动声：一段噪声循环，速度越快越响越亮 */
const ROLL={s:null,set(v){const c=AU.ctx;if(!c||AU.mute){if(this.g)this.g.gain.value=0;return}if(!this.s){const n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.93+(Math.random()*2-1)*.07;a[i]=l*3*(1+.4*Math.sin(i/n*Math.PI*46))}this.s=c.createBufferSource();this.s.buffer=b;this.s.loop=true;this.f=c.createBiquadFilter();this.f.type="lowpass";this.g=c.createGain();this.g.gain.value=0;this.s.connect(this.f);this.f.connect(this.g);this.g.connect(AU.sfx);this.s.start()}this.g.gain.setTargetAtTime(Math.min(.085,v*.0075),c.currentTime,.08);this.f.frequency.setTargetAtTime(260+v*95,c.currentTime,.1);this.s.playbackRate.setTargetAtTime(.7+v*.06,c.currentTime,.1)}};
const SF={ui(){AU.smp("click",.5)||AU.tone(700,.05,"sine",.2)},pop(){AU.tone(520,.09,"sine",.3,0,1.6);AU.tone(1040,.06,"sine",.12,.03,1.3)},no(){AU.tone(220,.14,"triangle",.3,0,.7)},coin(n=1){AU.smp("coins",.6);for(let i=0;i<Math.min(8,n);i++)AU.smp("coin",.4,1+i*.05,.06*i)},up(){AU.smp("levelup",.5);AU.mel("marimba",[72,76,79,84],.06,.4)},
 clack(v,h,p){const f=1900-h*620;AU.tone(f*(.94+Math.random()*.12),.07,"sine",.3*v,0,.75);AU.tone(f*2.7,.03,"triangle",.14*v,0,.8);AU.noise(.018,.3*v,0,4200,1);if(v>.65)AU.smp("glass",.16*v,1.5,0,{pan:p})},
 bump(v){AU.tone(260,.16,"square",.10*v,0,2.6);AU.tone(520,.18,"sine",.3*v,0,2.2)},wall(v){AU.tone(170,.09,"sine",.4*v,0,.6);AU.noise(.03,.16*v,0,900,1)},ham(){AU.smp("impact",.7);AU.smp("bigkill",.4,1.1);AU.tone(80,.3,"sine",.6,0,.4);AU.clip("gaga",.8,1.15,.05)},zap(k){AU.noise(.5,.5*k,0,900,.6);AU.smp("impact",.6*k,.8);AU.tone(90,.5,"sawtooth",.12*k,0,.4)},fall(){AU.tone(900,.9,"sine",.25,0,.2);AU.clip("laugh",.6,1.3,.2)},pad(){AU.smp("whoosh",.4,1.4)},beep(n){AU.tone(n?1040:520,n?.5:.16,"square",.13);AU.tone(n?1040:520,n?.5:.16,"sine",.3)},win(){AU.smp("firew",.6);AU.mel("trumpet",[67,72,76,79,-1,76,84],.11,.42);AU.clip("laugh",.9,1,.5)},lose(){AU.mel("marimba",[64,60,57,53],.14,.42);AU.clip("andi",.7,1,.5)}};
