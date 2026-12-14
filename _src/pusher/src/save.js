/* ===================== 奶蛙推币机 · 存档 / 离线补币 / 成就 / 排行榜 =====================
   存档 P：台面上每一枚币（种类、位置、角度、孵化进度……）、手里的币、总分、大奖池、老虎机存着的次数、统计、成就、签到
   - 本地：每 5 秒、切后台、关页面时存
   - B站 云存档：toy.getCloudStorage / setCloudStorage，切成 1000 字一块（和奶蛙之塔、数字门同一套）；每 20 秒、切后台时传
     打开时比较本地和云端：整份取较新的那份；统计数字取大、成就和图鉴取并集，所以成就永远不会丢
   - 离线补币：手里少于 30 枚时，每 3 分钟补 1 枚，最多补到 30 枚；在线时也照样补
   - 排行榜（B站）：1 号推币总榜（累计推下的币，总榜 + 周榜）、2 号大奖王（单次大奖最多币数）、3 号连推王（最长连推）
   不在 B站 里时，云存档和排行榜自动跳过。 */
import {KINDS} from "./sim.js";
const KEY="nwpush3d-save",KL=Object.keys(KINDS);
export const REGEN={sec:600,cap:20};   /* 1.1：10 分钟补 1 枚，最多补到 20 枚（新手开局给 100 枚） */
let X,P,lastLocal="",cloud={st:"off",last:"",busy:false};
export const ACH=[
 /* id, 名字, 说明, 统计项, 目标, 奖励, 是否隐藏 */
 ["fell1","小试身手","推下 100 枚币","fell",100,10],["fell2","推币达人","推下 1000 枚币","fell",1000,30],["fell3","推币大师","推下 10000 枚币","fell",10000,100],["fell4","推币之神","推下 10 万枚币","fell",100000,500],
 ["drop1","投币上瘾","投出 500 枚币","drops",500,20],["drop2","停不下来","投出 5000 枚币","drops",5000,100],
 ["cmb1","连推 10","一口气连推 10 枚","maxCombo",10,10],["cmb2","连推 20","一口气连推 20 枚","maxCombo",20,30],["cmb3","连推 30","一口气连推 30 枚","maxCombo",30,80],
 ["pk1","进洞啦","第一次把币投进中奖口","pocket",1,5],["pk2","神投手","中奖口进洞 100 次","pocket",100,50],
 ["rch","心跳加速","遇到 10 次「就差一个」","reach",10,20],["s7","777！","第一次转出 777","s777",1,30],
 ["jk1","大奖！！","第一次中大奖","jack",1,50],["jk2","大奖专业户","中大奖 10 次","jack",10,200],
 ["hat","鸡窝","孵出 50 只小鸡","hatched",50,30],["gfr","点石成金","法师点出 30 枚金边币","gfrog",30,30],["dog","野狗克星","赶走 10 只野狗","dogs",10,30],
 ["cat","猫猫拽拽","奶猫拽下 30 枚币","catPull",30,30],["geg","金蛋孵金蛙","金蛋孵出金奶蛙币","goldHatch",1,50],["rbw","七彩进洞","七彩币掉进中奖口","rainbowIn",1,30],
 ["gld","金光闪闪","推下 10 枚金奶蛙币","goldFell",10,40],["seen","图鉴全开","见过全部 14 种币","seenN",14,100],["tray","堆成小山","收集槽一次堆满 40 枚","trayFull",1,20],
 ["lg3","常来玩","连续 3 天打开游戏","streak",3,20],["lg7","老朋友","连续 7 天打开游戏","streak",7,50],["lg30","奶蛙家人","连续 30 天打开游戏","streak",30,200],
 ["tm1","限时首胜","第一次赢下限时挑战","tmWins",1,20],["tm5","分秒必争","限时挑战打到第 5 关","tmLv",5,50],["tm10","推币闪电","限时挑战打到第 10 关","tmLv",10,150],
 ["h1","狗狗派对","同时有 10 只野狗在台上","dogParty",1,50,1],["h2","金币瀑布","一次大奖倾泻 200 枚以上","jackMax",200,100,1],["h3","夜猫子","凌晨 0 点到 4 点还在推币","night",1,20,1],["h4","差一点点","连续 3 次「就差一个」","reachRow",3,30,1]];
export function initSave(ctx){X=ctx}
function blank(){return{v:1,t:0,hand:100,tm:{lv:1,best:0,wins:0},score:0,pool:60,slotQ:0,regenT:Date.now(),stats:{},ach:{},seen:{},login:{day:"",streak:0},intro:0,table:null}}
function readLocal(){try{const s=localStorage.getItem(KEY);return s?JSON.parse(s):null}catch(e){return null}}
export function loadSave(){P=Object.assign(blank(),readLocal()||{});if(!P.tm)P.tm={lv:1,best:0,wins:0};
 /* 兼容 0.4 以前单独存的大奖池 */
 try{const old=+localStorage.getItem("nwpush3d-pool");if(old>P.pool)P.pool=old}catch(e){}
 return P}
export function getP(){return P}
export const stat=(k,n=1)=>{P.stats[k]=(P.stats[k]||0)+n};
export const statMax=(k,v)=>{if(v>(P.stats[k]||0))P.stats[k]=v};
export function markSeen(k){if(!P.seen[k]){P.seen[k]=1;P.stats.seenN=Object.keys(P.seen).length}}
/* ---------- 台面打包 / 恢复 ---------- */
export function snapshot(){const{sim,G,slotState}=X;const tb=[];
 /* 限时挑战进行中：台面是挑战用的临时台面，不存；手里的币存挑战前（已扣入场费）的数 */
 if(X.TM){Object.assign(P,{t:Date.now(),hand:X.TM.lh});return P}
 try{for(const c of sim.coins.values()){if(c.state!=="on")continue;const p=c.b.translation(),q=c.b.rotation();
  tb.push([KL.indexOf(c.k),Math.round(p.x*100),Math.round(p.y*100),Math.round(p.z*100),Math.round(q.x*1000),Math.round(q.y*1000),Math.round(q.z*1000),Math.round(q.w*1000),c.hits||0,(c.fast?1:0)+(c.charge!=null?(c.charge+1)*2:0)])}}catch(e){tb.length=0}   /* 1.5.2：物理引擎坏掉时也能存住手里的币 */
 const ss=slotState();Object.assign(P,{t:Date.now(),hand:G.hand+G.rainQ.length*0,score:G.score,pool:ss.pool,slotQ:ss.queue,table:tb});return P}
export function restoreTable(sim){if(!P.table||!P.table.length)return false;
 for(const r of P.table){const k=KL[r[0]];if(!k)continue;const n=Math.hypot(r[4],r[5],r[6],r[7])||1000;
  const c=sim.add(k,r[1]/100,Math.max(.05,r[2]/100),r[3]/100,{q:{x:r[4]/n,y:r[5]/n,z:r[6]/n,w:r[7]/n}});c.hits=r[8]||0;const f=r[9]||0;if(f&1)c.fast=1;if(f>=2)c.charge=(f>>1)-1;c.born=-9}
 for(let i=0;i<20;i++)sim.step(true);for(const c of[...sim.coins.values()])if(c.state!=="on")sim.remove(c);sim.ev.length=0;return true}
export function saveLocal(force){snapshot();const s=JSON.stringify(P);if(!force&&s===lastLocal)return;try{localStorage.setItem(KEY,s);lastLocal=s}catch(e){}}
/* ---------- 离线补币 / 签到 ---------- */
export function regenTick(){const now=Date.now(),G=X.G;if(G.hand>=REGEN.cap){P.regenT=now;return 0}
 const n=Math.floor((now-P.regenT)/1000/REGEN.sec);if(n<=0)return 0;const add=Math.min(n,REGEN.cap-G.hand);G.hand+=add;P.regenT+=n*REGEN.sec*1000;if(G.hand>=REGEN.cap)P.regenT=now;return add}
export function regenLeft(){return Math.max(0,REGEN.sec-Math.floor((Date.now()-P.regenT)/1000))}
export function dailyLogin(){const d=new Date(),day=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;if(P.login.day===day)return 0;
 const y=new Date(Date.now()-864e5),yd=`${y.getFullYear()}-${y.getMonth()+1}-${y.getDate()}`;P.login.streak=P.login.day===yd?P.login.streak+1:1;P.login.day=day;statMax("streak",P.login.streak);return P.login.streak}
/* ---------- 成就 ---------- */
export function checkAch(){const out=[];const h=new Date().getHours();if(h<4)statMax("night",1);
 for(const a of ACH){const[id,n,,k,goal,rw]=a;if(P.ach[id])continue;if((P.stats[k]||0)>=goal){P.ach[id]=Date.now();X.G.hand+=rw;out.push(a)}}return out}
/* ---------- B站：云存档 ---------- */
function hasToy(){return !!(window.toy&&toy.getCloudStorage&&toy.setCloudStorage)}
const TO=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))]);
async function waitToy(){if(!document.querySelector('script[src*="toy-sdk"]'))return false;for(let i=0;i<60&&!window.toy;i++)await new Promise(r=>setTimeout(r,300));return !!window.toy}
const pack=o=>JSON.stringify(o).replace(/[\u007f-￿]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0"));
/* 云端存档 c 合进本地 P：整份取较新的；统计取大、成就/图鉴取并集；返回是否要用云端的台面重开 */
function mergeCloud(c){if(!c||typeof c!=="object")return false;const newer=(c.t||0)>(P.t||0);
 const stats={...P.stats},ach={...P.ach},seen={...P.seen};for(const k in c.stats||{})stats[k]=Math.max(stats[k]||0,c.stats[k]);Object.assign(ach,c.ach||{});Object.assign(seen,c.seen||{});
 if(newer){const keep=P.login.streak>(c.login&&c.login.streak||0)?P.login:c.login;P=Object.assign(blank(),c,{stats,ach,seen,login:keep||P.login})}else Object.assign(P,{stats,ach,seen,score:Math.max(P.score,c.score||0)});
 P.stats.seenN=Object.keys(P.seen).length;return newer&&!!(c.table&&c.table.length)}
export async function cloudInit(onRestore){if(cloud.st!=="off")return;cloud.st="wait";if(!await waitToy()||!hasToy()){cloud.st="none";return}
 let got=false;for(let t=0;t<4&&!got;t++){try{const r=await TO(toy.getCloudStorage(["np_m"]),8000);const m=r&&r.np_m?JSON.parse(r.np_m):null;
   if(m&&m.n>0&&m.n<=80){const keys=[...Array(m.n)].map((_,i)=>"np_"+i);const r2=await TO(toy.getCloudStorage(keys),10000);const o=JSON.parse(keys.map(k=>(r2&&r2[k])||"").join(""));
    if(mergeCloud(o))onRestore(P)}
   got=true}catch(e){await new Promise(r=>setTimeout(r,[2000,6000,15000,30000][t]))}}
 if(!got){cloud.st="none";return}cloud.st="on";cloudUp();setInterval(cloudUp,20000);
 document.addEventListener("visibilitychange",()=>{if(document.hidden)cloudUp()});addEventListener("pagehide",cloudUp);lbResend()}
export async function cloudUp(){if(cloud.st!=="on"||cloud.busy)return;snapshot();const s=pack(P);if(s===cloud.last)return;cloud.busy=true;
 try{const ch=[];for(let i=0;i<s.length;i+=1000)ch.push(s.slice(i,i+1000));if(ch.length>80)return;const items={};ch.forEach((c,i)=>items["np_"+i]=c);items.np_m=JSON.stringify({v:1,n:ch.length,t:P.t});
  await TO(toy.setCloudStorage(items),10000);cloud.last=s}catch(e){}finally{cloud.busy=false}}
export function cloudOn(){return cloud.st==="on"}
/* ---------- B站：排行榜 ---------- */
/* 1.5：B站 Toy 只允许 1/2/3 号榜（传 4 会直接报错，以前的「限时挑战」榜一直是空的）。连推王下掉，3 号榜给限时挑战 */
export const BOARDS={1:{n:"推币总榜",k:"fell",u:"枚",per:["all","week"]},2:{n:"大奖王",k:"jackMax",u:"枚",per:["all"]},3:{n:"限时挑战",k:"tmBest",u:"分",per:["all","week"]}};
function lbOk(){return !!(window.toy&&toy.getRankList&&toy.submitScore)}
export function lbSubmit(b){if(!BOARDS[b]||!lbOk())return;if(!P.lbV2){P.lbV2=1;if(P.lbSent)delete P.lbSent[3];if(P.lbPend){delete P.lbPend[3];delete P.lbPend[4]}}const v=Math.min(16777215,Math.floor(P.stats[BOARDS[b].k]||0));if(v<=0)return;P.lbPend=P.lbPend||{};if(v<=(P.lbSent&&P.lbSent[b]||0))return;P.lbPend[b]=v;
 TO(toy.submitScore({board:+b,score:v}),10000).then(()=>{P.lbSent=P.lbSent||{};P.lbSent[b]=Math.max(P.lbSent[b]||0,v);if(P.lbPend[b]<=v)delete P.lbPend[b]}).catch(()=>{})}
export function lbResend(){for(const b in BOARDS)lbSubmit(b)}
export async function lbGet(b,per){const o={list:[],me:null};if(!lbOk()){o.off=1;return o}
 try{o.list=await TO(toy.getRankList({board:+b,period:per,limit:50}),8000)||[];o.me=toy.getMyRank?await TO(toy.getMyRank({board:+b,period:per}),8000).catch(()=>null):null}catch(e){o.err=1}return o}
