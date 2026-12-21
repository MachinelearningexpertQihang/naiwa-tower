/* ===================== 奶蛙卡牌铺：TCG · B站 云存档 + 排行榜 =====================
   云存档：toy.getCloudStorage / setCloudStorage，切成 1000 字一块（和奶蛙之塔、数字门、推币机同一套）
   合并规则：整份取较新的；图鉴取并集（张数取大、闪卡取或），统计取大，奖励取并集
   排行榜：1 粉丝榜 / 2 图鉴榜 / 3 出货榜（SSR 和闪卡数）
   不在 B站 里时全部自动跳过 */
const CL={st:"off",onTxt:"已同步 B站 云存档，换手机也不会丢",sub:"B站 全服",offTxt:"在 B站 里打开游戏，就能看到全服排行榜",last:"",busy:false,
 has(){return !!(window.toy&&toy.getCloudStorage&&toy.setCloudStorage)},
 TO(p,ms){return Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))])},
 async wait(){if(!document.querySelector('script[src*="toy-sdk"]'))return false;for(let i=0;i<60&&!window.toy;i++)await new Promise(r=>setTimeout(r,300));return !!window.toy},
 pack(){return JSON.stringify(S).replace(/[\u007f-￿]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0"))},
 merge(c){if(!c||typeof c!=="object"||c.v!==2)return false;const before=JSON.stringify(S);
  const album=Object.assign({},S.album);for(const id in c.album||{}){const a=album[id],b=c.album[id];album[id]=a?{n:Math.max(a.n||1,b.n||1),sh:(a.sh||b.sh)?1:0,rb:(a.rb||b.rb)?1:0,bw:(a.bw||b.bw)?1:0}:b}
  const stats=Object.assign({},S.stats);for(const k in c.stats||{})if(typeof c.stats[k]==="number"&&typeof stats[k]==="number")stats[k]=Math.max(stats[k],c.stats[k]);
  const rewards=Object.assign({},c.rewards||{},S.rewards);
  /* 2.6.2：签到只往前走——本机今天已经签过（或日期更新），合并后保留本机的签到记录，不让云端旧档把「没签」带回来 */
  const lg0={lastDate:S.lastDate,streak:S.streak,login:S.login&&Object.assign({},S.login)};const dn=d=>{if(!d)return 0;const[a,b,e]=String(d).split("-").map(Number);return a*10000+b*100+e};
  if((c.t||0)>(S.t||0))S=Object.assign(defSave(),c,{up:Object.assign(defSave().up,c.up||{}),pity:Object.assign({ssr:0,sh:0},c.pity||{})});
  Object.assign(S,{album,stats,rewards});
  if(dn(lg0.lastDate)>dn(S.lastDate)||(lg0.lastDate===S.lastDate&&lg0.login&&lg0.login.claimed&&!(S.login&&S.login.claimed))){S.lastDate=lg0.lastDate;S.streak=lg0.streak;S.login=lg0.login}if(stats.bestV===S.stats.bestV&&c.stats&&c.stats.bestV===stats.bestV&&c.stats.bestId){S.stats.bestId=c.stats.bestId;S.stats.bestT=c.stats.bestT}
  if(JSON.stringify(S)===before)return false;try{localStorage.setItem(SKEY,JSON.stringify(S))}catch(e){}return true},
 async init(){if(this.st!=="off")return;this.st="wait";if(!await this.wait()||!this.has()){this.st="none";return}
  let got=false;
  for(let t=0;t<4&&!got;t++){try{const r=await this.TO(toy.getCloudStorage(["nu_m"]),8000);const m=r&&r.nu_m?JSON.parse(r.nu_m):null;
    if(m&&m.n>0&&m.n<=120){const keys=[...Array(m.n)].map((_,i)=>"nu_"+i);const r2=await this.TO(toy.getCloudStorage(keys),10000);const o=JSON.parse(keys.map(k=>(r2&&r2[k])||"").join(""));
     if(this.merge(o)&&!L&&typeof UI!=="undefined"){UI.title();toast("已同步 B站 云存档")}}
    got=true}catch(e){await new Promise(r=>setTimeout(r,[2000,6000,15000,30000][t]))}}
  if(!got){this.st="none";return}
  this.st="on";this.up();this.lbAll();setInterval(()=>this.up(),20000);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)this.up()});addEventListener("pagehide",()=>this.up())},
 async up(){if(this.st!=="on"||this.busy)return;const s=this.pack();if(s===this.last)return;this.busy=true;
  try{const ch=[];for(let i=0;i<s.length;i+=1000)ch.push(s.slice(i,i+1000));if(ch.length>120)return;const items={};ch.forEach((c,i)=>items["nu_"+i]=c);items.nu_m=JSON.stringify({v:1,n:ch.length,t:S.t||0});
   await this.TO(toy.setCloudStorage(items),10000);this.last=s}catch(e){}finally{this.busy=false}this.lbAll()},
 /* ---------- 排行榜 ---------- */
 BOARDS:{1:{n:"粉丝榜",u:"粉丝",v:()=>S.fans},2:{n:"图鉴榜",u:"张",v:()=>Object.keys(S.album).length},3:{n:"出货榜",u:"张",v:()=>(S.stats.ssr||0)+(S.stats.shiny||0)*2},4:{n:"擂台榜",u:"分",v:()=>(S.arena&&S.arena.best)||0}},
 lbOk(){return !!(window.toy&&toy.getRankList&&toy.submitScore)},
 lbAll(){if(!this.lbOk())return;S.lbSent=S.lbSent||{};for(const b in this.BOARDS){const v=Math.min(16777215,Math.floor(this.BOARDS[b].v()||0));if(v<=0||v<=(S.lbSent[b]||0))continue;
   this.TO(toy.submitScore({board:+b,score:v}),10000).then(()=>{S.lbSent[b]=Math.max(S.lbSent[b]||0,v)}).catch(()=>{})}},
 async lbGet(b){const o={list:[],me:null};if(!this.lbOk()){o.off=1;return o}
  try{o.list=await this.TO(toy.getRankList({board:+b,period:"all",limit:50}),8000)||[];o.me=toy.getMyRank?await this.TO(toy.getMyRank({board:+b,period:"all"}),8000).catch(()=>null):null}catch(e){o.err=1}return o}
};
