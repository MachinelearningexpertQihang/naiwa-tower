/* 奶蛙冒险队 · 战斗外：存档与云同步、地图、关卡卡片、结算、队伍、扭蛋、营地、图鉴、成就、每日礼物、全服讨伐、无尽、设置 */
"use strict";
const TEST=0; /* 改成 1 就是试玩包：设置里有「全部解锁」。上线的包必须是 0（0.2.1 忘了改，线上带着试玩按钮） */
const KEY="naiwa-adventure",CK="av";
const START={c3:{s:0,n:0},xcf:{s:0,n:0},c2:{s:0,n:0},kn:{s:0,n:0},n1:{s:0,n:0},pot:{s:0,n:0}};
/* mb 弹珠 cd 糖果 co 金币 en 扭蛋能量；slot 六个位置加窝的等级；st 累计数字 */
const blankSV=()=>({v:2,rev:0,mb:10,cd:0,co:0,en:50,star:{},hard:{},hell:{},slot:[1,1,1,1,1,1,1],own:JSON.parse(JSON.stringify(START)),team:["c3","xcf","c2","kn","n1","pot"],camp:{},book:{},mob:{},mods:{},ach:{},st:{},pity:[0,0],best:0,day:0,wk:{id:0,sum:0,day:0,n:0,cl:{}},all:0,nom:0,nos:0,nov:0,tu:0,seen:{},ea:null,eo:null});
/* 1.0.6 弹珠糖果金币能量的账本：ea 一共进过多少，eo 一共花过多少，两个都只增不减，余额 = ea - eo。合并时各取大的，哪边的收入都不会丢 */
const CUR=["mb","cd","co","en"];
function book(v){if(!v.ea){v.ea={};v.eo={}}for(const k of CUR){const d=Math.round((v[k]||0)-((v.ea[k]||0)-(v.eo[k]||0)));if(d>0)v.ea[k]=(v.ea[k]||0)+d;else if(d<0)v.eo[k]=(v.eo[k]||0)-d}return v}
/* 星星压成 100 位数字串再存，省地方 */
const pk=o=>{let s="";for(let i=0;i<100;i++)s+=o[i]||0;return s.replace(/0+$/,"")},unpk=s=>{if(typeof s!=="string")return s||{};const o={};for(let i=0;i<s.length;i++)if(+s[i])o[i]=+s[i];return o};
const pack=()=>JSON.stringify({...book(SV),lg:undefined,star:pk(SV.star),hard:pk(SV.hard),hell:pk(SV.hell)});
function unpack(j){if(!j||!j.v)return null;if(j.v===1){const n=blankSV(),L=j.lv||{};n.rev=1;n.mb=(j.mb||0)+10;n.star=j.star||{};n.book=j.book||{};n.best=j.best||0;n.nom=n.nos=j.mute?1:0;n.tu=n.star[1]?9:0;["g0","g1","g2","knight","kungfu","pot","nest"].forEach((k,i)=>n.slot[i]=L[k]||1);return n}
 const n=Object.assign(blankSV(),j);for(const k of["star","hard","hell"])n[k]=unpk(j[k]);n.own=Object.assign(JSON.parse(JSON.stringify(START)),j.own);n.team=(j.team||[]).length===6&&j.team.every(k=>PAL[k])?j.team:blankSV().team;
 if(j.tu===undefined)n.tu=n.star[1]?9:0; /* 老玩家不再教 */
 /* 0.2.1 的试玩开关开着的存档：关掉，没抽到的伙伴下场 */
 if(!j.ea){n.ea=n.eo=null;n.lg=1;book(n)} /* 1.0.5 以前的存档没有账本 */
 if(!TEST&&n.all){n.all=0;n.team=n.team.map((k,i)=>n.own[k]?k:blankSV().team[i])}return n}
let SV=blankSV();try{SV=unpack(JSON.parse(localStorage.getItem(KEY)||"null"))||SV}catch(e){}
/* 云存档（1.0.5 重写，玩家 12-25 反馈「传说没了进度也没了」）：以前整份存档塞进一个值，打到第二章就超过云端单个值的上限，之后每次都存不上，
   只剩手机里那份；B站 一更新换地址，手机里那份也读不到了。现在切成 900 字一块，读不到、存不上都一直重试，分数也会补交。
   先读完云端才允许上传，不然新手机上的空存档会把云端盖掉。CLOUD: wait 还没读到 / ok / off 不在 B站 / err 刚才没存上，正在重试 */
let CLOUD="wait",cloudAt=0,upT=0,upB=0,upD=0,upN=0,upNx=0,ldN=0;
/* 1.0.6：云端轮流写两份（av_ 和 aw_）。写到一半断了，另一份还是好的 */
const CN_=14,PRE=["av_","aw_"],CKEYS=[CK,...PRE.flatMap(p=>[p+"h",...Array.from({length:CN_},(_,i)=>p+i)])];let slot_=0;
const hsh=t=>{let h=0;for(let i=0;i<t.length;i++)h=h*31+t.charCodeAt(i)|0;return h};
const EN_=[["%22","~"],["%2C","!"],["%3A","*"],["%7B","("],["%7D",")"]];
function cEnc(s,P="av_"){let t=encodeURIComponent(s);for(const[a,b]of EN_)t=t.split(a).join(b);const n=Math.ceil(t.length/900),K={};if(n>CN_)throw new Error("太大");for(let i=0;i<n;i++)K[P+i]=t.slice(i*900,i*900+900);K[P+"h"]=[n,hsh(t),t.length].join(",");return K}
/* 能读出来的都合并进来；bad = 有头、但内容对不上的份数；下次写到旧的（或坏的）那一份上 */
function cDec(r){const L=[];let bad=0,top=-1;if(r[CK])try{L.push(unpack(JSON.parse(r[CK])))}catch(e){}
 PRE.forEach((P,q)=>{if(!r[P+"h"])return;let t="";const[n,h,l]=r[P+"h"].split(",").map(Number);for(let i=0;i<n;i++)t+=r[P+i]||"";
  try{if(t.length!==l||hsh(t)!==h)throw 0;for(const[a,b]of EN_)t=t.split(b).join(a);const v=unpack(JSON.parse(decodeURIComponent(t)));if(v.rev>top){top=v.rev;slot_=1-q}L.push(v)}catch(e){bad++;if(top<0)slot_=q}});
 return{L:L.filter(Boolean),bad}}
const local=()=>{try{localStorage.setItem(KEY,pack())}catch(e){}};
function save(){SV.rev++;local();upD=1;clearTimeout(upT);upT=setTimeout(upload,1500)}
/* now：要切走了，不等退避 */
async function upload(now){if(CLOUD!=="ok"&&CLOUD!=="err")return;if(upB&&now!==1){upD=1;return}if(now!==1&&Date.now()<upNx){clearTimeout(upT);upT=setTimeout(upload,upNx-Date.now()+50);return}
 upB=1;upD=0;try{await tmo(window.toy.setCloudStorage(cEnc(pack(),PRE[slot_])),8000);slot_=1-slot_;CLOUD="ok";cloudAt=Date.now();upN=0;upNx=Date.now()+2500}catch(e){CLOUD="err";upD=1;upN=Math.min(5,upN+1);upNx=Date.now()+1500*Math.pow(2,upN)}upB=0;drawCloud();if(upD){clearTimeout(upT);upT=setTimeout(upload,Math.max(300,upNx-Date.now()))}else pushSc()}
/* 合并：花得掉的东西看账本，进账出账各取大的；有一边是没账本的老存档时，跟改动次数 rev 多的一份走；星星、图鉴、成就、领过的奖、伙伴、等级只往前走 */
function mergeSV(c){if(!c)return;const a=SV,cw=(c.rev||0)>(a.rev||0),lo=cw?a:c,n=Object.assign(blankSV(),cw?c:a);book(a);const mx=k=>{const o={};for(const s of[a,c])for(const q in s[k]||{})o[q]=Math.max(o[q]||0,s[k][q]);return o};
 for(const k of["star","hard","hell","book","mob","mods","ach","st","seen","camp"])n[k]=mx(k);n.best=Math.max(a.best,c.best);n.tu=Math.max(a.tu||0,c.tu||0);n.day=Math.max(a.day,c.day);n.rev=Math.max(a.rev,c.rev);
 n.slot=n.slot.map((v,i)=>Math.max(v,lo.slot[i]||1));const ow={...n.own};for(const k in lo.own)ow[k]=ow[k]?{...ow[k],s:Math.max(ow[k].s||0,lo.own[k].s||0)}:lo.own[k];n.own=ow;
 const p=a.wk,q=c.wk;if(!a.lg&&!c.lg){n.ea=mx("ea");n.eo=mx("eo");for(const k of CUR)n[k]=Math.max(0,(n.ea[k]||0)-(n.eo[k]||0))}n.wk=p.id===q.id?{id:p.id,sum:Math.max(p.sum,q.sum),day:Math.max(p.day,q.day),n:p.day===q.day?Math.max(p.n,q.n):p.day>q.day?p.n:q.n,cl:{...p.cl,...q.cl}}:p.id>q.id?p:q;SV=n;local()}
const waitToy=ms=>new Promise(r=>{const t0=Date.now(),f=()=>window.toy?r(window.toy):Date.now()-t0>ms?r(null):setTimeout(f,120);f()});
const tmo=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))]);
let ldT=0,ldB=0;
async function cloudLoad(){if(ldB)return;ldB=1;clearTimeout(ldT);const t=await waitToy(60000);if(!t||!t.getCloudStorage){CLOUD="off";ldB=0;drawCloud();return}
 try{const r=await tmo(t.getCloudStorage(CKEYS),8000);const{L,bad}=cDec(r||{});
  /* 读回来不完整、或者是空的，先别信：以前直接当成新玩家，把空存档写上去，弹珠金币就是这么没的。榜上有名字说明以前玩过，多读几次 */
  if(bad&&ldN<(L.length?3:8))throw new Error("碎了");if(!L.length&&!bad){if(ldN<1)throw new Error("空的");if(ldN<8&&t.getMyRank){const q=await tmo(t.getMyRank({board:3,period:"all"}),6000);if(q&&q.ranked)throw new Error("空的")}}
  for(const c of L)mergeSV(c);CLOUD="ok";cloudAt=0;vol();if(!S&&!$("#map").hidden)drawMap();else if(!S&&window.__built&&!$("#home").hidden)goHome();upload();rescue()}
 catch(e){CLOUD="wait";ldN++;ldT=setTimeout(cloudLoad,e.message==="空的"?2500:Math.min(20000,1500*Math.pow(1.7,ldN)))}ldB=0;drawCloud()}
/* 交分跟存档分开，没交上的下次补 */
const SENT={};let scB=0;
async function pushSc(){const t=window.toy;if(scB||SV.all||CLOUD==="wait"||!t||!t.submitScore)return;scB=1;for(const[b,v]of[[1,SV.best],[2,SV.wk.id===WEEK()?SV.wk.sum:0],[3,stars()]])if(v>0&&SENT[b]!==v)try{await tmo(t.submitScore({board:b,score:Math.min(16777215,Math.round(v))}),6000);SENT[b]=v;await new Promise(r=>setTimeout(r,250))}catch(e){}scB=0}
/* 丢过进度的人：星星榜上还留着他以前的总星。榜上比存档多，就按榜上的星数把关卡补回来，首通的弹珠和扭蛋能量一起补。星星按每关三颗算，只会少补不会多补 */
/* 1.0.6 弹珠金币丢过的人：关卡打过了，队伍却没跟上。按打过的最高一关，把等级补到推荐战力的六成对应的级数，营地的金币按比例补。
   只补等级不发一大堆弹珠；等级够的人什么也不会多；一人一次 */
function mend(){if(SV.all||SV.seen.r106||S)return;let j=-1;for(let d=0;d<3;d++)for(let i=0;i<100;i++)if(SV[DK(d)][i])j=Math.max(j,makeLevel(Math.floor(i/10),i%10,d).j);if(j<9){return}SV.seen.r106=1;
 const need=.6*PWR(j)*(1-.45*Math.min(1,j/170)),lv=Math.max(1,Math.floor(1+Math.log(need)/Math.log(1.075))),avg=SV.slot.reduce((a,b)=>a+b,0)/7;if(avg>=lv-2){save();return}
 let c=0;SV.slot=SV.slot.map(v=>{for(let q=v;q<lv;q++)c+=COST(q);return Math.max(v,lv)});const co=cnt(SV.camp)?0:Math.round(c*.4);gain({co});upload(1);
 openPanel("补上了",`<div class="let"><p>之前更新以后，你的弹珠、糖果和金币没跟过来，对不起。</p><p>按你打过的关，队伍和窝都补到了 <b>${lv}</b> 级${co?`，营地用的金币也补了`:""}。</p><p class="sg">奶蛙工作室</p></div>${co?`<div class="cur4 gf">${giftT({co})}</div>`:""}<button class="ob" id="mdOk">知道了</button>`,goHome);$("#mdOk").onclick=()=>{click();goHome()}}
const mendW=()=>{if(SV.seen.r106)return;if(!window.__built||S||$("#home").hidden)return setTimeout(mendW,900);mend()};
async function rescue(){try{await rescue_()}catch(e){}mendW()}
async function rescue_(){const t=window.toy;if(SV.all||!t.getMyRank)return;let r;for(let i=0;i<4&&!r;i++)try{r=await tmo(t.getMyRank({board:3,period:"all"}),6000)}catch(e){await new Promise(q=>setTimeout(q,3000*(i+1)))}
 if(!r||!r.ranked)return;const go=()=>{if(!window.__built||S||SV.all||!($("#home").hidden===false||$("#map").hidden===false))return setTimeout(go,900);let left=r.score-stars();if(left<3)return;let n=0,mb=0;
  for(let d=0;d<3;d++){const B=SV[DK(d)];for(let i=0;i<100&&left>=d+1;i++){const o=B[i]||0,ad=Math.min(3-o,Math.floor(left/(d+1)));if(ad<=0)continue;if(!o){n++;mb+=reward(makeLevel(Math.floor(i/10),i%10,d),true)}B[i]=o+ad;left-=ad*(d+1)}}
  if(!n){save();return}SV.tu=9;const lg=Object.keys(SV.own).some(k=>PAL[k]&&PAL[k].r===3);if(!lg)SV.pity[1]=Math.max(SV.pity[1],PITY[1]-10);gain({mb,en:n*12});upload(1);let i=0;while(i<99&&SV.star[i])i++;mc=Math.floor(i/10);goHome();
  openPanel("找回进度",`<div class="let"><p>你的存档之前没存到云端，丢了一截。星星榜上还记着你有 <b>${r.score}</b> 颗星，照这个把 <b>${n}</b> 关补回来了，这些关首通的奖励也一起补上。</p><p>伙伴没有记录，找不回来。${lg?"":"传说的保底推近了，再扭 <b>10</b> 次之内必出一个。"}</p><p class="sg">奶蛙工作室</p></div><div class="cur4 gf">${giftT({mb,en:n*12})}</div><button class="ob" id="rsOk">知道了</button>`,goHome);$("#rsOk").onclick=()=>{click();goHome()}};go()}
const cloudTxt=()=>CLOUD==="ok"?cloudAt?"进度已存到云端":"连上云端了":CLOUD==="off"?"不在 B站 里，只存在这台手机":CLOUD==="err"?"云端没存上，正在重试":"没连上云端，正在重试，先存在这台手机";
function drawCloud(){for(const q of["#clT","#hC"]){const e=$(q);if(e)e.textContent=cloudTxt()}}

/* ---------- 战力 ---------- */
const teamNow=()=>({g:SV.team.slice(0,3).map(k=>PAL[k]),a:SV.team.slice(3).map(k=>PAL[k])});
const own=id=>SV.own[id]||(SV.all?{s:0,n:0}:null),palPow=(id,lv)=>DMGK(lv)*palMul(id,(own(id)||{s:0}).s)*(1+(SV.camp.atk||0)*.04);
const powers=L=>SV.all&&!L.week?SV.team.map(()=>PWR(L.j)*(L.endless?1.5:1)):SV.team.map((id,i)=>palPow(id,SV.slot[i]));
const nestMax=L=>SV.all&&!L.week?Math.round(100*Math.pow(PWR(L.j),CFG.an)):Math.round(NESTK(SV.slot[6])*(1+(SV.camp.nest||0)*.08));
const teamPow=()=>SV.team.reduce((s,id,i)=>s+palPow(id,SV.slot[i]),0)/6,P100=v=>fmt(Math.round(v*100));
const esc=s=>String(s==null?"":s).replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));
const pic=(k,c="")=>`<img class="${c}" src="img/${k}.webp" alt="">`,elb=e=>e?`<i class="el" style="background:${EL[e]}">${e}</i>`:"";
const IC={mb:"mb",cd:"cd",co:"co",en:"en"},ic=k=>`<i class="ic ${IC[k]}"></i>`;
let D=0; /* 当前难度 */
const DK=d=>DIFF[d].k,starOf=(i,d=D)=>SV[DK(d)][i]||0;
/* 困难要普通打过同一章末首领；噩梦同理看困难 */
const open_=(i,d=D)=>!!SV.all||(i%10===0||starOf(i-1,d)>0)&&(i<10||starOf(Math.floor(i/10)*10-1,d)>0)&&(d===0||starOf(Math.floor(i/10)*10+9,d-1)>0),cleared=()=>!!SV.all||SV.star[99]>0;
const stars=()=>sumS(SV.star)+sumS(SV.hard)*2+sumS(SV.hell)*3;
const OVS=["home","map","card","end","pause","panel","pick","pin","gacha"];
const show=id=>{for(const o of OVS)$("#"+o).hidden=o!==id&&!(o==="map"&&["card","panel"].includes(id))};
const click=()=>{AU.init();AU.k("click",.5);if(!S&&!BGM.on){BGM.start()}};
let tT=0;function toast(s){const t=$("#toast");t.textContent=s;t.classList.toggle("hi",!$("#pin").hidden);t.classList.add("on");clearTimeout(tT);tT=setTimeout(()=>t.classList.remove("on"),2200)}
const DAY=()=>Math.floor((Date.now()+288e5)/864e5),WEEK=()=>Math.floor((DAY()-4)/7);
function gain(o){for(const k in o)SV[k]=(SV[k]||0)+Math.round(o[k]);save()}
const gainTxt=o=>Object.keys(o).filter(k=>o[k]).map(k=>`${ic(k)}${Math.round(o[k])}`).join(" ");
const cur4=()=>`<div class="cur4">${["mb","cd","co","en"].map(k=>`<span>${ic(k)}${fmt(SV[k])}</span>`).join("")}</div>`;

/* ---------- 选关地图 ---------- */
let mc=0;
const NP=[[22,91],[50,86],[78,80],[60,70],[32,63],[62,53],[82,45],[56,37],[28,30],[52,15]];
function drawMap(){const C=CH[mc],m=$("#map");m.style.backgroundImage=`linear-gradient(180deg,rgba(8,6,18,.72),rgba(8,6,18,.18) 30%,rgba(8,6,18,.25) 70%,rgba(8,6,18,.9)),url(bg/${C.bg}.jpg)`;
 $("#curs").innerHTML=cur4();
 $("#chN").textContent=C.n;$("#chI").textContent=`第 ${mc+1} 章`;let cs=0;for(let l=0;l<10;l++)cs+=starOf(mc*10+l);$("#chS").textContent=`${cs} / 30`;
 $("#diff").innerHTML=DIFF.map((d,i)=>{const ok=open_(mc*10,i);return`<button data-d="${i}" class="${i===D?"on":""}${ok?"":" lk"}" style="--c:${d.c}">${d.n}</button>`}).join("");
 document.querySelectorAll("#diff button").forEach(b=>b.onclick=()=>{click();const d=+b.dataset.d;if(!open_(mc*10,d))return toast(`先打完${DIFF[d-1].n}的第 ${mc+1} 章首领${mc?"和前一章":""}`);D=d;drawMap()});
 $("#prev").disabled=mc===0;$("#next").disabled=mc===9;
 const last=(()=>{for(let l=0;l<10;l++)if(open_(mc*10+l)&&!starOf(mc*10+l))return l;return-1})();
 $("#nodes").innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${NP.map(p=>p.join(",")).join(" ")}" class="p0"/><polyline points="${NP.slice(0,(last<0?(open_(mc*10)?9:0):last)+1).map(p=>p.join(",")).join(" ")}" class="p1"/></svg>`+NP.map((p,l)=>{const i=mc*10+l,ok=open_(i),s=starOf(i),bk=l===4?C.mini:l===9?C.boss:0;
  return`<button class="nd${ok?"":" lock"}${bk?" bs":""}${l===9?" big":""}${l===last?" cur":""}" style="left:${p[0]}%;top:${p[1]}%" data-l="${l}">${bk?`<span class="pt">${pic(BOSS[bk].img)}</span>`:`<span class="num">${l+1}</span>`}<span class="st">${[0,1,2].map(q=>`<b class="${q<s?"on":""}">★</b>`).join("")}</span>${bk?`<em>${BOSS[bk].n}</em>`:""}</button>`}).join("");
 document.querySelectorAll(".nd").forEach(b=>b.onclick=()=>{click();const l=+b.dataset.l;if(!open_(mc*10+l))return toast("先打过前一关");openCard(makeLevel(mc,l,D))});
 $("#endB").classList.toggle("off",!cleared());
 const minC=Math.min(...SV.slot.map(COST));dot("teamB",minC<=SV.cd);dot("gachaB",SV.en>=PULL);dot("pinB",SV.mb>=30);dot("campB",CAMP.some(c=>(SV.camp[c.k]||0)<c.max&&campCost(c,SV.camp[c.k]||0)<=SV.co));dot("achB",ACH.some(a=>!SV.ach[a.id]&&a.v()>=a.g)||[1,2,3,4,5].some(i=>i<=titleI()&&!SV.seen["t"+i]));dot("dayB",SV.day<DAY());dot("weekB",weekLeft()>0&&cnt(SV.star)>=10)}
const dot=(id,on)=>$("#"+id).classList.toggle("dot",!!on);
/* 主页（1.0.1）：打开先到这里，点开始进地图 */
function goHome(){PAUSE=false;S=null;x.clearRect(0,0,W,H);BGM.set("map");BGM.start();let i=0;while(i<99&&SV.star[i])i++;const c=Math.floor(i/10),L=makeLevel(c,i%10),n=cnt(SV.star);
 $("#home").style.backgroundImage=`linear-gradient(180deg,rgba(8,6,18,.55),rgba(8,6,18,0) 34%,rgba(8,6,18,.12) 58%,rgba(8,6,18,.88)),url(bg/${CH[c].bg}.jpg)`;
 $("#hGo").innerHTML=`<b>${n?"继续冒险":"开始冒险"}</b><small>第 ${c+1} 章 ${CH[c].n}　${L.no} ${L.name}</small>`;$("#hT").textContent=n?`${TITLE[titleI()][1]}　★ ${Object.values(SV.star).reduce((a,b)=>a+b,0)} / 300`:"弹弓塔防，守住奶蛙窝";mc=c;show("home")}
function goMap(c){if(c!==undefined)mc=c;PAUSE=false;S=null;x.clearRect(0,0,W,H);BGM.set("map");BGM.start();show("map");drawMap()}
$("#prev").onclick=()=>{click();mc=Math.max(0,mc-1);fixD();drawMap()};$("#next").onclick=()=>{click();mc=Math.min(9,mc+1);fixD();drawMap()};
function fixD(){while(D&&!open_(mc*10,D))D--}
{let sx=null;const n=$("#nodes");n.addEventListener("pointerdown",e=>{sx=e.clientX});n.addEventListener("pointerup",e=>{if(sx===null)return;const d=e.clientX-sx;sx=null;if(Math.abs(d)>70)$(d>0?"#prev":"#next").click()})}

/* ---------- 关卡卡片 ---------- */
let LV=null;
const recPow=L=>PWR(L.j)*(1-.45*Math.min(1,L.j/170)); /* 后期营地和奇遇加成大，实际不用满战力 */
function openCard(L){LV=L;show("card");const b=L.boss&&BOSS[L.boss],ks=[...new Set(L.waves.flat().map(e=>e.k))].filter(k=>FOES[k]),el=[...new Set(L.waves.flat().map(e=>e.elite).filter(Boolean))],md=L.mod&&MODS[L.mod];
 $("#cCh").textContent=L.week?"每周全服讨伐":L.endless?"无尽模式":`${L.d?DIFF[L.d].n+" · ":""}第 ${L.c+1} 章 · ${L.ch}`;$("#cT").textContent=L.week?"90 秒，打得越痛越好":L.endless?"能撑几波？":`${L.no} ${L.name}`;
 $("#cBoss").innerHTML=(b?`<div class="bossc">${pic(b.img)}<div><b>${b.n}${elb(b.el)}</b><span>${b.t}</span><p>${b.how}</p></div></div>`:L.endless?`<p class="tip">每 5 波来一个首领，29 个轮着来，怪一波比一波硬。隔一波能选一次奇遇。</p>`:el.length?`<p class="tip">这关有精英怪：${el.map(k=>`<b style="color:${TRAIT[k].c}">${TRAIT[k].n}</b>`).join("、")}</p>`:"")+(md?`<div class="modc"><b>塔况：${md.n}</b><p><i class="gd">好</i>${md.g}</p><p><i class="bd2">坏</i>${md.b}</p></div>`:"");
 $("#foes").innerHTML=ks.slice(0,7).map(k=>`<div class="fo">${pic(FOES[k].img)}${elb(FOES[k].el)}</div>`).join("");
 const T=teamNow();$("#team").innerHTML=[...T.g,...T.a].map((p,i)=>`<div class="fo tm">${pic(p.img)}${elb(p.el)}<small>${TY[p.t].n}</small></div>`).join("");
 const rec=recPow(L),me=SV.all?rec:teamPow();$("#cRec").innerHTML=L.endless||L.week?`队伍战力 ${P100(teamPow())}`:`推荐战力 ${P100(rec)}，你的 <b class="${me<rec*.85?"warn":"okk"}">${P100(me)}</b>${me<rec*.85?"，去弹珠台和扭蛋机变强一点":""}`;
 $("#cTeam").hidden=!!SV.all&&0;need(teamImgs().concat(levelImgs(L)))}
$("#cX").onclick=()=>{click();goMap()};$("#cTeam").onclick=()=>{click();drawTeam()};
/* 0.2.1 关注门：1-1 免费试玩，其他关卡都要关注主播（用户 12-22 定的全游戏规则）；查不到状态、不在 B站 里放行 */
$("#go").onclick=()=>{click();const L=LV;if(gateFree(L)||!window.FOLLOW_GATE)return goPlay();FOLLOW_GATE({title:"关注主播，解锁后面的关卡",desc:"第 1 关是免费试玩～<br>关注 {who}，<br>后面的关卡、讨伐都能一直玩！",noTxt:"先不玩了",ok:goPlay,no(){}})};
const gateFree=L=>!L.week&&L.i===0;
const goPlay=async()=>{const L=LV;$("#go").textContent="准备中……";await need(teamImgs().concat(levelImgs(L)));$("#go").textContent="出 战";show("");newGame(L);if(L.week){SV.wk.day=DAY();SV.wk.n++;save()}BGM.start();AU.note("taiko_drum",36,0,.9);AU.note("french_horn",57,.25,.5);AU.note("french_horn",64,.45,.6)};

/* ---------- 奇遇三选一 ---------- */
function showPick(){$("#pickC").innerHTML=S.pick.map(k=>`<button data-k="${k}"><b>${BOON[k].n}</b><span>${BOON[k].d}</span></button>`).join("");$("#rr").hidden=S.reroll<1;$("#rr").textContent=`重选（剩 ${S.reroll} 次）`;$("#pick").hidden=false;AU.play("k_combo",.5,1.3);
 document.querySelectorAll("#pickC button").forEach(b=>b.onclick=()=>{AU.init();AU.play("k_levelup",.5,1.2);$("#pick").hidden=true;pickBoon(b.dataset.k)})}
$("#rr").onclick=()=>{click();S.reroll--;offer();S.pick.shown=1;showPick()};

/* ---------- 结算、暂停 ---------- */
const mbMul=L=>Math.pow(CFG.am,L.j||0);
function reward(L,first){return first?Math.round((26+(L.boss?30:0))*mbMul(L)):0}
function finish(win){if(S.sim){S.res=win?1:-1;return}const L=S.L,G=S;BGM.set("map");for(const k of S.bossDown||[])SV.book[k]=(SV.book[k]||0)+1;
 for(const k in S.mobs)SV.mob[k]=1;if(L.mod){SV.mods[L.mod]=1;delete MODC[L.i+"_"+L.d]}const T=SV.st,ad=(k,v)=>T[k]=(T[k]||0)+v;ad("kill",S.kills);ad("brk",S.nBrk);ad("free",S.nFree);ad("gold",S.nGold);T.combo=Math.max(T.combo||0,S.best);T.shot=Math.max(T.shot||0,S.shotMax);T.ultK=Math.max(T.ultK||0,S.ultMax);ad("crit",S.nCrit);ad("beat",S.nBeat);ad("wallK",S.nWallK);ad("smash",S.nSmash);
 if(win&&!L.week&&!L.endless){if(S.nestHp>=S.nestMax)ad("perf",1);if(L.boss&&!S.nUlt)T.noult=1;if(new Set(SV.team.map(k=>PAL[k].el)).size===1)T.mono=1}else if(!win)ad("lose",1);
 let st=0,bonus=0,ttl="",en=0,mb=Math.round(S.marbles*mbMul(L));
 if(L.week){const pts=Math.round(Math.sqrt(S.dmgB));st=-1;ad("week",1);SV.wk.sum+=pts;ttl=`讨伐分 +${pts}`;mb+=20;$("#endP").textContent=`打出 ${fmt(S.dmgB)} 伤害，这周累计 ${SV.wk.sum} 分`;0}
 else if(L.endless){const w=S.wave,nb=w>SV.best;ttl=`撑过 ${w} 波`;en=Math.floor(w/3);if(nb){SV.best=w;}$("#endP").textContent=nb?"新纪录！":`最高 ${SV.best} 波`;st=-1}
 else{const r=S.nestHp/S.nestMax,B=SV[DK(L.d)];st=win?(r>=.8?3:r>=.45?2:1):0;const first=win&&!B[L.i];bonus=reward(L,first);en=win?4+(first?8:0)+G.m.capsule:1;if(win){const o=B[L.i]||0;B[L.i]=Math.max(o,st);}
  ttl=win?"胜利！":"奶蛙窝被攻破了";const b=L.boss&&BOSS[L.boss];$("#endP").textContent=win?(L.i===99&&!L.d?"塔顶到了！无尽模式已经打开":first&&L.l===9&&L.d<2?`第 ${L.c+1} 章的${DIFF[L.d+1].n}难度开了`:L.boss?`${b.n}收进图鉴了`:""):b?b.how:"弹珠照样归你，去弹珠台换点糖果再来"}
 SV.mb+=mb+bonus;SV.en+=en;save();
 $("#endT").textContent=ttl;$("#end").className="ov end "+(win||L.endless||L.week?"win":"lose");$("#endS").hidden=st<0;$("#endS").innerHTML=[0,1,2].map(i=>`<b class="${i<st?"on":""}" style="animation-delay:${.35+i*.3}s">★</b>`).join("");
 $("#endR").innerHTML=`<div><em id="cntM">0</em><small>${ic("mb")}弹珠${bonus?"，含首通 "+bonus:""}</small></div><div><em>+${en}</em><small>${ic("en")}扭蛋能量</small></div><div><em>${S.best}</em><small>最高连击</small></div>`;
 const nx=win&&!L.endless&&!L.week&&L.i<99;$("#nextL").hidden=!nx;$("#again").hidden=!!L.week&&weekLeft()<1;$("#again").className="ob"+(nx?" dim":"");show("end");
 if(win){AU.play("k_levelup",.8);for(let i=0;i<st;i++)setTimeout(()=>{AU.play("k_bell",.6,1+i*.25);AU.pop(700+i*200)},350+i*300);setTimeout(()=>AU.play("laugh2",1),1400)}else AU.play("gaga",1,.8);
 let c=0;const tgt=mb+bonus,iv=setInterval(()=>{c=Math.min(tgt,c+Math.max(1,Math.ceil(tgt/20)));const e=$("#cntM");if(e)e.textContent=c;if(c%3===0)AU.play("k_coin",.15,1.6);if(c>=tgt)clearInterval(iv)},50)}
function pause(on){if(!S)return;PAUSE=on;$("#pause").hidden=!on;if(on){AU.k("click",.5);$("#pBoon").innerHTML=(S.mod?`<span>${S.mod.n}</span>`:"")+S.boons.map(k=>`<span>${BOON[k].n}</span>`).join("");BGM.stop()}else{AU.init();BGM.start()}}
const endless=()=>({endless:1,c:0,l:0,i:62,j:85,no:"无尽",ch:CH[0].n,name:"能撑几波？",bg:CH[0].bg,waves:[0,1,2,3,4].map(endlessWave),boss:null,hpk:HPK(72),atkk:ATKK(72)});
const relevel=()=>LV.week?weekLevel():LV.endless?endless():makeLevel(LV.c,LV.l,LV.d);
$("#again").onclick=()=>{click();S=null;goMap();openCard(relevel())};
$("#nextL").onclick=()=>{click();const i=LV.i+1,d=LV.d;S=null;D=d;goMap(Math.floor(i/10));if(!open_(i,d)){fixD();drawMap();return toast("下一章的"+DIFF[d].n+"要先打完低一档的难度")}openCard(makeLevel(mc,i%10,d))};
$("#toMap").onclick=$("#toMap2").onclick=()=>{click();goMap()};$("#resume").onclick=()=>pause(false);$("#restart").onclick=()=>{pause(false);if(LV.week)return toast("讨伐中途不能重来");LV=relevel();newGame(LV)};
const flush=()=>{if(P0&&P0.dirty&&!P0.sim){P0.dirty=0;save()}clearTimeout(upT);upload(1)};addEventListener("pagehide",flush);setInterval(()=>{if(CLOUD==="err")upload();else pushSc()},20000);
document.addEventListener("visibilitychange",()=>{if(document.hidden){flush();if(S&&!S.over&&!PAUSE)pause(true);BGM.stop()}else if(!S){BGM.start()}});

/* ---------- 弹层 ---------- */
let pBack=null;function openPanel(t,h,back){$("#pT").textContent=t;$("#pB").innerHTML=h;show("panel");$("#pB").scrollTop=0;pBack=back||null}
$("#pX").onclick=()=>{click();if(pBack)return pBack();if(LV&&LV._c){const L=LV;L._c=0;return openCard(L)}show("map");drawMap()};
const on=(q,f)=>document.querySelectorAll(q).forEach(b=>b.onclick=()=>f(b));

/* ---------- 队伍：六个位置各有等级，换人不掉级 ---------- */
let sel=0;
const starS=(n,m=5)=>`<span class="ps${n>=5?" sh":""}">${"★".repeat(n)}<s>${"★".repeat(m-n)}</s></span>`;
function drawTeam(keep){const top=keep?$("#pB").scrollTop:0;if(!$("#card").hidden&&LV)LV._c=1;const ne=sel===6,isG=sel<3,id=SV.team[sel],p=PAL[id],o=own(id);
 const list=PALS.filter(q=>q.g===isG&&own(q.id)).sort((a,b)=>palMul(b.id,own(b.id).s)-palMul(a.id,own(a.id).s));
 const cell=i=>{const q=i===6?{n:"奶蛙窝",img:"nw"}:PAL[SV.team[i]],lv=SV.slot[i],c=COST(lv);return`<div class="sl${sel===i?" on":""}" data-i="${i}">${pic(q.img)}${elb(q.el)}<b>${lv} 级</b><button class="ub${c>SV.cd?" no":""}" data-u="${i}">${ic("cd")}${c}</button></div>`};
 const lv=SV.slot[sel],info=ne?`<b>奶蛙窝</b><p>血量 ${nestMax({})}，升级后 ${Math.round(NESTK(lv+1)*(1+(SV.camp.nest||0)*.08))}</p>`:`<b style="color:${RAR[p.r].c}">${p.n}</b> <small>${RAR[p.r].n}</small> ${starS(o.s)}<p>${isG?"守卫":"弹手"}，${TY[p.t].n}：${TY[p.t].d}</p><p>伤害 ${fmt(p.dmg*palPow(id,lv))}，升级后 ${fmt(p.dmg*palPow(id,lv+1))}</p>`;
 openPanel(`队伍　战力 ${P100(teamPow())}`,cur4()+`<h3>守卫（自动打自己那条路）</h3><div class="sls">${[0,1,2].map(cell).join("")}</div><h3>弹手（轮流上弹弓）</h3><div class="sls">${[3,4,5].map(cell).join("")}</div><div class="sls one">${cell(6)}<div class="inf">${info}</div></div>${ne?"":`<h3>点一个换上去，等级跟着位置走</h3><div class="pals">${list.map(palCell).join("")}</div>`}`);$("#pB").scrollTop=top;
 on(".sl",b=>{click();sel=+b.dataset.i;drawTeam(1)});
 on(".ub",b=>{});document.querySelectorAll("[data-u]").forEach(b=>b.onclick=e=>{e.stopPropagation();AU.init();const i=+b.dataset.u,c=COST(SV.slot[i]);sel=i;if(c>SV.cd){AU.k("tick",.5,.7);toast("糖果不够，去弹珠台弹几颗");return drawTeam(1)}SV.cd-=c;SV.slot[i]++;save();AU.play("k_levelup",.5,1.1);drawTeam(1)});
 on(".pals .pl",b=>{click();const k=b.dataset.k,at=SV.team.indexOf(k);if(at===sel)return;if(at>=0)SV.team[at]=SV.team[sel];SV.team[sel]=k;save();drawTeam(1)})}
const palCell=p=>{const o=own(p.id),in_=SV.team.includes(p.id);return`<button class="pl${o?"":" un"}${in_?" in":""}${o&&o.s>=5?" max":""}" data-k="${p.id}" style="--r:${RAR[p.r].c}">${pic(p.img)}${elb(p.el)}<b>${o?p.n:"？？？"}</b><small>${TY[p.t].n}</small>${o?starS(o.s):""}${in_?"<em>出战</em>":""}</button>`};
$("#teamB").onclick=()=>{click();LV=null;drawTeam()};

/* ---------- 营地 ---------- */
function drawCamp(){const top=$("#pB").scrollTop;openPanel("营地",cur4()+`<p class="cnt">花金币，永久生效，每一局都管用。</p>`+CAMP.map(o=>{const l=SV.camp[o.k]||0,c=campCost(o,l),mx=l>=o.max;return`<div class="up"><div><b>${o.n}<small>${l} / ${o.max} 级</small></b><p>${l?o.d(l):"还没建"}</p>${mx?"":`<p class="nm">下一级 <i>${o.d(l+1)}</i></p>`}</div><button class="ub${mx||c>SV.co?" no":""}" data-k="${o.k}">${mx?"满级":ic("co")+c}</button></div>`}).join(""));$("#pB").scrollTop=top;
 on(".ub",b=>{AU.init();const o=CAMP.find(q=>q.k===b.dataset.k),l=SV.camp[o.k]||0,c=campCost(o,l);if(l>=o.max)return;if(c>SV.co){AU.k("tick",.5,.7);return toast("金币不够，去弹珠台弹几颗")}SV.co-=c;SV.camp[o.k]=l+1;save();AU.play("k_levelup",.5);AU.k("knock",.6);drawCamp()})}
$("#campB").onclick=()=>{click();drawCamp()};

/* ---------- 扭蛋 ---------- */
function roll(){const P=SV.pity,lk=1+(SV.camp.luck||0)*.04;P[0]++;P[1]++;SV.st.pull=(SV.st.pull||0)+1;let r;const q=Math.random();if(P[1]>=PITY[1]||q<RAR[3].p*lk)r=3;else if(P[0]>=PITY[0]||q<(RAR[3].p+RAR[2].p)*lk)r=2;else r=Math.random()<RAR[1].p/(RAR[0].p+RAR[1].p)?1:0;
 if(r>=2)P[0]=0;if(r===3)P[1]=0;const a=PALS.filter(p=>p.r===r),p=a[Math.floor(Math.random()*a.length)];let o=SV.own[p.id],res={p};
 if(!o){SV.own[p.id]={s:0,n:0};res.nw=1}else if(o.s>=5){const c=[10,25,80,300][r];SV.cd+=c;res.cd=c}else{o.n++;if(o.n>=STARN[o.s]){o.n=0;o.s++;res.up=o.s}else res.sh=`${o.n} / ${STARN[o.s]}`}return res}
let gBusy=0;
function drawGacha(){$("#gCur").innerHTML=cur4();$("#g1").innerHTML=`扭 1 次<small>${ic("en")}${PULL}</small>`;$("#g10").innerHTML=`扭 10 次<small>${ic("en")}${PULL*10}</small>`;$("#g1").classList.toggle("no",SV.en<PULL);$("#g10").classList.toggle("no",SV.en<PULL*10);const lk=1+(SV.camp.luck||0)*.04;
 $("#gP").innerHTML=`再扭 <b>${PITY[0]-SV.pity[0]}</b> 次必出史诗以上，<b>${PITY[1]-SV.pity[1]}</b> 次必出传说`;$("#gR").textContent=`传说 ${(2*lk).toFixed(1)}%　史诗 ${(9.5*lk).toFixed(1)}%　稀有 ${((100-11.5*lk)*.322).toFixed(1)}%　普通 ${((100-11.5*lk)*.678).toFixed(1)}%`;$("#gOwn").textContent=`已有 ${cnt(SV.own)} / ${PALS.length}`}
{let h="";const cs=["#ff6a7a","#ffd23e","#6ad4ff","#7cf07c","#c08bff","#ff9a4a"];for(let i=0;i<26;i++){const r=Math.floor(i/7),c=i%7;h+=`<i style="--c:${cs[(i*5+r)%6]};left:${7+c*12.4+(r%2)*5+((i*7)%4)}%;bottom:${-3+r*15+((i*3)%5)}%;--d:${(i*.37%1).toFixed(2)}s"></i>`}$("#balls").innerHTML=h}
async function doPull(n){if(gBusy)return;AU.init();if(SV.en<PULL*n){AU.k("tick",.5,.7);return toast("能量不够，过关和弹珠台都能攒")}gBusy=1;SV.en-=PULL*n;const rs=[];for(let i=0;i<n;i++)rs.push(roll());save();drawGacha();
 const best=Math.max(...rs.map(r=>r.p.r)),m=$("#mach"),wt=ms=>new Promise(r=>setTimeout(r,ms));need(rs.map(r=>r.p.img));
 m.className="turn";for(let i=0;i<4;i++)setTimeout(()=>AU.k("knock",.5,1+i*.1),i*170);AU.k("coins",.6);await wt(760);m.className="drop";$("#cap").style.setProperty("--c",RAR[best].c);AU.k("thud",.7);await wt(620);m.className="drop shk"+(best>1?" hot":"");AU.play("k_combo",.6,.8+best*.2);if(best>1)AU.play("gaga",.8,.8);await wt(best>1?1000:480);m.className="";
 AU.play(best>2?"k_bigkill":"k_levelup",.8);if(best>1)AU.play("laugh2",1);
 const o=$("#got");o.className=(n>1?"ten ":"")+"r"+best;o.style.setProperty("--r",RAR[best].c);o.innerHTML=`<div class="gs">${rs.map((r,i)=>`<div class="g" style="--r:${RAR[r.p.r].c};animation-delay:${i*.09}s">${pic(r.p.img)}${elb(r.p.el)}<b>${r.p.n}</b><small>${RAR[r.p.r].n}·${r.p.g?"守卫":"弹手"}${TY[r.p.t].n}</small><em>${r.nw?"新伙伴！":r.up?`升到 ${r.up} 星`:r.cd?`${ic("cd")}+${r.cd}`:`碎片 ${r.sh}`}</em></div>`).join("")}</div>${n===1?`<p>${TY[rs[0].p.t].d}</p>`:""}<button class="ob" id="gOk">收下</button>`;o.hidden=false;gBusy=0;
 rs.forEach((r,i)=>r.p.r&&n>1&&setTimeout(()=>AU.pop(500+r.p.r*250),i*90));$("#gOk").onclick=()=>{click();o.hidden=true;drawGacha()}}
$("#gachaB").onclick=()=>{click();show("gacha");$("#got").hidden=true;BGM.set("pin");drawGacha()};$("#g1").onclick=()=>doPull(1);$("#g10").onclick=()=>doPull(10);
$("#gX").onclick=()=>{if(gBusy)return;click();goMap()};

/* ---------- 图鉴 ---------- */
let bt=0;const where={};CH.forEach((c,i)=>{where[c.mini]=`${i+1}-5`;where[c.boss]=`${i+1}-10`});const mobAt={};CH.forEach((c,i)=>c.pool.forEach(k=>mobAt[k]=mobAt[k]||c.n));
function drawBook(){const bk=Object.keys(BOSS),mk=Object.keys(FOES),tabs=[`伙伴 ${cnt(SV.own)}/${PALS.length}`,`怪物 ${mk.filter(k=>SV.mob[k]).length}/${mk.length}`,`首领 ${bk.filter(k=>SV.book[k]).length}/${bk.length}`];
 openPanel("图鉴",`<div class="tabs">${tabs.map((t,i)=>`<button class="${i===bt?"on":""}" data-t="${i}">${t}</button>`).join("")}</div>`+(bt===0?`<div class="pals">${[...PALS].sort((a,b)=>b.r-a.r).map(palCell).join("")}</div>`:`<div class="bk">${(bt===1?mk:bk).map(k=>{const b=def(k),g=bt===1?SV.mob[k]:SV.book[k];return`<button class="${g?"":"un"}" data-k="${k}">${pic(b.img)}<b>${g?b.n:"？？？"}</b><small>${bt===1?mobAt[k]||"":where[k]||"无尽"}</small></button>`}).join("")}</div>`));
 on(".tabs button",b=>{click();bt=+b.dataset.t;drawBook()});
 on("#pB .pl",b=>{click();const p=PAL[b.dataset.k],o=SV.own[p.id];if(!o)return toast(RAR[p.r].n+"伙伴，扭蛋机里能扭到");openPanel(p.n,`<div class="bd">${pic(p.img)}</div><p class="big2" style="color:${RAR[p.r].c}">${RAR[p.r].n}${elb(p.el)} ${starS(o.s)}</p><p class="lo">${p.g?"守卫":"弹手"}，${TY[p.t].n}：${TY[p.t].d}。</p><p class="cnt">${o.s<5?`再扭到 ${STARN[o.s]-o.n} 个升到 ${o.s+1} 星，每星伤害 +13%`:"已经满星，会闪光"}</p>`,drawBook)});
 on(".bk button",b=>{click();const k=b.dataset.k,o=def(k),g=bt===1?SV.mob[k]:SV.book[k];if(!g)return toast(bt===1?`在${mobAt[k]||"无尽"}能遇到`:where[k]?`在 ${where[k]} 等你`:"在无尽模式里出现");
  if(bt===1){const w=Object.keys(BEAT).find(e=>BEAT[e]===o.el);return openPanel(o.n,`<div class="bd">${pic(o.img)}</div><p class="big2">${o.el}属性${elb(o.el)}</p><p class="lo">住在${mobAt[k]||"虚空"}。${o.spd>=50?"跑得很快，先打它。":o.hp>=120?"皮很厚，慢慢磨。":"成群结队地来。"}怕${w}属性。</p>`,drawBook)}
  const lo=(window.LORE||{})[k];openPanel(o.n,`<div class="bd">${pic(o.img)}</div><div class="bossc"><div><b>${o.t}${elb(o.el)}</b><p>${o.how}</p></div></div><p class="cnt">打倒过 ${g} 次</p>${(lo||[]).map(t=>`<p class="lo">${esc(t)}</p>`).join("")}`,drawBook)})}
$("#bookB").onclick=()=>{click();drawBook()};

/* ---------- 成就 ---------- */
const achW=a=>({mb:a.w[0],cd:a.w[1],en:a.w[2]});
let aT=0;
function drawAch(){const top=$("#pB").scrollTop,R=ACH.map(a=>{const v=Math.min(a.g,a.v());return{a,v,c:catOf(a),s:SV.ach[a.id]?2:v>=a.g?0:1}}),all=R.filter(q=>q.s===0),r=R.filter(q=>q.c===aT).sort((p,q)=>p.s-q.s||q.v/q.a.g-p.v/p.a.g),n=cnt(SV.ach),ti=titleI(),nx=TITLE[ti+1],gf=[1,2,3,4,5].find(i=>i<=ti&&!SV.seen["t"+i]);
 openPanel(`成就 ${n} / ${ACH.length}`,cur4()+`<div class="ttl"><i class="md t2 big">${ti+1}</i><div><small>你的称号</small><b>${TITLE[ti][1]}</b><div class="pg"><i style="width:${nx?(n-TITLE[ti][0])/(nx[0]-TITLE[ti][0])*100:100}%"></i><span>${nx?`再领 ${nx[0]-n} 个成就，升「${nx[1]}」`:"最高称号！"}</span></div></div>${gf?`<button class="ub" id="tG">升职礼</button>`:""}</div>`+(all.length>1?`<button class="ob" id="aAll">全部领取（${all.length}）</button>`:"")+
  `<div class="tabs at">${ACAT.map((c,i)=>{const q=R.filter(o=>o.c===i);return`<button class="${i===aT?"on":""}${q.some(o=>o.s===0)?" dot":""}" data-t="${i}">${c[0]}<small>${q.filter(o=>o.s===2).length}/${q.length}</small></button>`}).join("")}</div>`+
  r.map(({a,v,c,s})=>`<div class="up ac${s===2?" dn":""}">${medal(a,s!==1)}<div><b>${a.n}</b><p>${c===3&&s===1?"做到了才知道":a.d}</p>${c===3&&s===1?"":`<div class="pg"><i style="width:${v/a.g*100}%"></i><span>${fmt(v)} / ${fmt(a.g)}</span></div>`}<p class="nm">${gainTxt(achW(a))}</p></div><button class="ub${s?" no":""}" data-k="${a.id}">${s===2?"已领":s?"没到":"领取"}</button></div>`).join(""));$("#pB").scrollTop=top;
 const take=l=>{AU.init();const g={mb:0,cd:0,en:0},t0=titleI();for(const a of l){if(SV.ach[a.id]||a.v()<a.g)continue;SV.ach[a.id]=1;SV.seen["a_"+a.id]=1;const w=achW(a);for(const k in w)g[k]+=w[k]}if(!g.mb&&!g.cd&&!g.en)return;gain(g);upload();AU.play("k_levelup",.7);AU.k("coins",.6);const t1=titleI();toast(t1>t0?`升职了！现在是「${TITLE[t1][1]}」`:`弹珠 +${Math.round(g.mb)}，糖果 +${Math.round(g.cd)}，能量 +${Math.round(g.en)}`);if(t1>t0)AU.play("laugh2",1);drawAch()};
 on("#pB .ub[data-k]",b=>take([ACH.find(a=>a.id===b.dataset.k)]));on(".at button",b=>{click();aT=+b.dataset.t;drawAch();$("#pB").scrollTop=0});const al=$("#aAll");if(al)al.onclick=()=>take(all.map(q=>q.a));
 const tg=$("#tG");if(tg)tg.onclick=()=>{AU.init();SV.seen["t"+gf]=1;const g=titleGift(gf);gain(g);upload();AU.play("k_levelup",.8);AU.k("coins",.7);toast(`「${TITLE[gf][1]}」升职礼：弹珠 ${g.mb}，糖果 ${g.cd}，能量 ${g.en}`);drawAch()}}
$("#achB").onclick=()=>{click();drawAch()};

/* ---------- 每日礼物：云存档读完才能领，领完立刻上云 ---------- */
$("#dayB").onclick=()=>{click();if(CLOUD==="wait")return toast("云存档还在读，等几秒再领");if(SV.day>=DAY())return toast("今天领过了，明天再来");SV.day=DAY();SV.st.days=(SV.st.days||0)+1;const n=(SV.st.days-1)%7,g=n===6?{mb:150,en:150,cd:80}:{mb:50+n*10,en:50,cd:20+n*5};gain(g);upload();AU.play("laugh1",1);AU.play("k_levelup",.7);
 openPanel(`第 ${SV.st.days} 天的礼物`,`<div class="bd">${pic("andi")}</div><p class="big2">${gainTxt(g)}</p><p class="cnt">安迪每天给你留一份，第 7 天最大。</p>`)};

/* ---------- 每周全服讨伐：每人这周的累计分交到 2 号榜，全服进度 = 榜上前 100 名加起来 ---------- */
const WB=["king","snowking","thunderking","fourhead","demon","lavagiant","fogwhite","general","abyssdragon","tophat","curser","snakeking","shadow","boilerdragon"];
const wkFix=()=>{if(SV.wk.id!==WEEK())SV.wk={id:WEEK(),sum:0,day:0,n:0,cl:{}}},weekLeft=()=>{wkFix();return SV.wk.day===DAY()?Math.max(0,3-SV.wk.n):3},wBoss=()=>WB[WEEK()%WB.length];
const WG=[[500,{en:30}],[2000,{en:30,mb:100}],[6000,{en:60}],[15000,{en:60,cd:200}],[40000,{en:90,co:300}],[100000,{en:150,mb:300}]],WM=[[200,{mb:60}],[600,{en:30}],[1500,{cd:150,co:150}],[4000,{en:90}]];
function weekLevel(){const k=wBoss(),R=rng(WEEK()*77+3),c=Math.max(0,CH.findIndex(q=>q.boss===k||q.mini===k)),C=CH[c],p=teamPow(),list=[{k,lane:1,t:.6}];for(let q=0;q<22;q++)list.push({k:C.pool[Math.floor(R()*4)],lane:Math.floor(R()*3),t:5+q*3.6});
 return{week:1,c,l:0,i:0,j:0,d:0,no:"讨伐",ch:C.n,name:BOSS[k].n,bg:C.bg,waves:[list],boss:k,hpk:p*2.2,atkk:nestMax({week:1})/100*.7}}
async function rank(board,period){const t=await waitToy(2500);if(!t||!t.getRankList)return null;try{return await tmo(t.getRankList({board,period,limit:100}),6000)}catch(e){return[]}}
const rankH=(L,u)=>L===null?`<p class="cnt">在 B站 里打开才能看排行榜</p>`:!L.length?`<p class="cnt">还没人上榜，你来当第一个</p>`:L.slice(0,50).map(r=>`<div class="rk"><i>${r.rank}</i><img src="${esc(r.avatar)}" alt=""><b>${esc(r.nickname)}</b><span>${r.score} ${u}</span></div>`).join("");
async function drawWeek(L){wkFix();const b=BOSS[wBoss()],tot=L&&L.length?L.reduce((s,r)=>s+r.score,0):0,left=weekLeft(),ends=(WEEK()+1)*7+4-DAY();
 const row=(arr,v,p)=>arr.map(([g,w],i)=>{const k=p+i,s=SV.wk.cl[k]?2:v>=g?0:1;return`<div class="up"><div><b>${fmt(g)} 分</b><p class="nm">${gainTxt(w)}</p></div><button class="ub${s?" no":""}" data-k="${k}">${s===2?"已领":s?"没到":"领取"}</button></div>`}).join("");
 openPanel("全服讨伐",`<div class="bossc">${pic(b.img)}<div><b>${b.n}${elb(b.el)}</b><span>这周大家一起打它</span><p>还剩 ${ends} 天，下周换一只</p></div></div><button class="ob" id="wGo">${left?`去打（今天还能打 ${left} 次）`:"今天打完了，明天再来"}</button>
 <h3>全服一起打了 ${L===undefined?"……":fmt(tot)} 分</h3><div class="pg bigp"><i style="width:${Math.min(100,tot/WG[WG.length-1][0]*100)}%"></i></div>${row(WG,tot,"g")}<h3>我这周打了 ${SV.wk.sum} 分</h3>${row(WM,SV.wk.sum,"m")}<h3>这周出力最多的人</h3>${L===undefined?`<p class="cnt">正在读取……</p>`:rankH(L,"分")}`);
 $("#wGo").onclick=()=>{click();if(CLOUD==="wait")return toast("云存档还在读，等几秒");if(weekLeft()<1)return toast("今天打完了，明天再来");openCard(weekLevel())};
 on("#pB .ub",q=>{const k=q.dataset.k,a=(k[0]==="g"?WG:WM)[+k.slice(1)];if(SV.wk.cl[k])return;if((k[0]==="g"?tot:SV.wk.sum)<a[0])return toast("分数还没到");if(k[0]==="g"&&!SV.wk.sum)return toast("先去打一次，就能领大家的奖励");SV.wk.cl[k]=1;gain(a[1]);upload();AU.play("k_levelup",.7);const tp=$("#pB").scrollTop;drawWeek(L);$("#pB").scrollTop=tp});
 if(L===undefined){const r=await rank(2,"week");if($("#pT").textContent==="全服讨伐"&&!$("#panel").hidden)drawWeek(r)}}
$("#weekB").onclick=()=>{click();if(!SV.all&&cnt(SV.star)<10)return toast("打完第 1 章就能参加");drawWeek()};

/* ---------- 无尽 + 冒险榜 ---------- */
$("#endB").onclick=()=>{click();if(!cleared())return toast("打通普通 100 关后开");openEndless(0)};
async function openEndless(tab){openPanel("无尽模式",`<div class="bossc"><div><b>我的最高：${SV.best} 波</b><p>每 5 波一个首领，29 个轮着来。</p></div></div><button class="ob" id="eGo">开始</button><div class="tabs"><button class="${tab?"":"on"}">无尽榜</button><button class="${tab?"on":""}">星星榜</button></div><div id="eL"><p class="cnt">正在读取……</p></div>`);
 $("#eGo").onclick=()=>{click();openCard(endless())};document.querySelectorAll(".tabs button").forEach((b,i)=>b.onclick=()=>{click();openEndless(i)});const L=await rank(tab?3:1,"all"),b=$("#eL");if(b)b.innerHTML=rankH(L,tab?"星":"波")}

/* ---------- 设置 ---------- */
function vol(){AU.vol(SV.nos?0:.9,SV.nom?0:.38)}
function drawSet(){openPanel("设置",`<div class="up"><div><b>音乐</b></div><button class="tg${SV.nom?"":" on"}" data-k="nom">${SV.nom?"关":"开"}</button></div><div class="up"><div><b>音效</b></div><button class="tg${SV.nos?"":" on"}" data-k="nos">${SV.nos?"关":"开"}</button></div><div class="up"><div><b>云存档</b><p id="clT">${cloudTxt()}</p></div><button class="ub" id="cSync">同步</button></div>${TEST?`<div class="up"><div><b>试玩：全部解锁</b><p>关卡、难度、伙伴全开，战力按关卡推荐来</p></div><button class="tg${SV.all?" on":""}" data-k="all">${SV.all?"开":"关"}</button></div><div class="up"><div><b>试玩：送一堆东西</b><p>弹珠 500、糖果 2000、金币 2000、能量 600</p></div><button class="ub" id="give">领取</button></div>`:""}<div class="up"><div><b>震动</b><p>安卓手机打中怪会震一下</p></div><button class="tg${SV.nov?"":" on"}" data-k="nov">${SV.nov?"关":"开"}</button></div><p class="cnt" id="pk">奶蛙冒险队 v${VER}　奶蛙工作室</p>`);
 let pk=0;$("#pk").onclick=()=>{AU.init();AU.play(pk%2?"gaga":"laugh1",.8);if(++pk===10){SV.st.poke=1;save();achScan()}};
 on(".tg",b=>{SV[b.dataset.k]=SV[b.dataset.k]?0:1;if(b.dataset.k==="all"&&!SV.all){SV.team=SV.team.map((k,i)=>SV.own[k]?k:blankSV().team[i]);fixD()}save();vol();click();drawSet()});$("#cSync").onclick=async()=>{click();if(CLOUD==="off")return toast("在 B站 里打开才有云存档");if(CLOUD==="wait"){cloudLoad();return toast(cloudTxt())}await upload(1);toast(cloudTxt())};if(TEST)$("#give").onclick=()=>{click();gain({mb:500,cd:2000,co:2000,en:600});toast("都给你了")}}
$("#setB").onclick=()=>{click();drawSet()};$("#homeB").onclick=()=>{click();goHome()};$("#hGo").onclick=()=>{click();AU.play("laugh1",.8);goMap(mc)};
for(const[a,b]of[["hA","achB"],["hW","weekB"],["hE","endB"],["hB","bookB"],["hS","setB"]])$("#"+a).onclick=()=>{goMap(mc);$("#"+b).click()};

vol();document.querySelectorAll(".ver").forEach(e=>e.textContent="v"+VER);
/* 等全部脚本读完再画主页：主页要用 feats.js、mail.js 里的东西 */
Promise.all([ready,new Promise(r=>document.readyState==="loading"?document.addEventListener("DOMContentLoaded",r):r())]).then(()=>{window.__built=1;const bt=$("#boot");if(bt)bt.remove();for(let i=0;i<99;i++)if(SV.star[i])mc=Math.floor((i+1)/10);buildBase();goHome();requestAnimationFrame(loop);drawCloud()});cloudLoad();
