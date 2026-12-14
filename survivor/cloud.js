/* ===================== 奶蛙幸存者 · B站 云存档 =====================
   toy.getCloudStorage / setCloudStorage：打开游戏时把云端存档「合并」进本地（数字取大、对象逐项合并、列表取并集），
   中途存档整份比新旧。之后每 20 秒、切到后台、关页面时上传。还会从 1 号榜读回自己的最远纪录。
   不在 B站 里时全部自动跳过。 */
const SVC={st:"off",last:"",busy:false,
 has(){return !!(window.toy&&toy.getCloudStorage&&toy.setCloudStorage)},
 to(p,ms){return Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))])},
 async wait(){if(!document.querySelector('script[src*="toy-sdk"]'))return false;for(let i=0;i<60&&!window.toy;i++)await new Promise(r=>setTimeout(r,300));return !!window.toy},
 merge(a,b){for(const k in b){const x=a[k],y=b[k];
   if(k==="save"||k==="set"){if(y&&(k==="set"?!x:(y.t||0)>((x&&x.t)||0)))a[k]=y;continue}
   if(typeof y==="number"&&typeof x==="number")a[k]=Math.max(x,y);
   else if(Array.isArray(y)){const s=Array.isArray(x)?x.slice():[];y.forEach(v=>{if(!s.includes(v))s.push(v)});a[k]=s}
   else if(y&&typeof y==="object"){if(!x||typeof x!=="object"||Array.isArray(x))a[k]={};this.merge(a[k],y)}
   else if(x===undefined||x===null)a[k]=y}return a},
 refresh(){try{if(!G&&document.querySelector(".title"))UI.title()}catch(e){}},
 pack(){return JSON.stringify(META).replace(/[\u007f-￿]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0"))},
 async init(){if(this.st!=="off")return;this.st="wait";if(!await this.wait()||!this.has()){this.st="none";return}
  let got=false;
  for(let t=0;t<4&&!got;t++){try{const r=await this.to(toy.getCloudStorage(["sv_m"]),8000);const m=r&&r.sv_m?JSON.parse(r.sv_m):null;
    if(m&&m.n>0&&m.n<=60){const keys=[...Array(m.n)].map((_,i)=>"sv_"+i);const r2=await this.to(toy.getCloudStorage(keys),10000);const o=JSON.parse(keys.map(k=>(r2&&r2[k])||"").join(""));
     if(o&&typeof o==="object"){const before=JSON.stringify(META);this.merge(META,o);if(JSON.stringify(META)!==before){saveMeta();this.refresh();this.toast("已读取云存档")}}}
    got=true}catch(e){await new Promise(r=>setTimeout(r,[2000,6000,15000,30000][t]))}}
  if(!got){this.st="none";return}
  this.st="on";await this.fromRank();this.up();
  setInterval(()=>this.up(),20000);document.addEventListener("visibilitychange",()=>{if(document.hidden)this.up()});addEventListener("pagehide",()=>this.up())},
 async fromRank(){try{if(!toy.getMyRank)return;const me=await this.to(toy.getMyRank({board:1,period:"all"}),8000);const v=me&&+me.score;if(!(v>0))return;
  if(v>(META.lbBest||0)){META.lbBest=v;META.best=Math.max(META.best,v%100);saveMeta();this.refresh()}}catch(e){}},
 toast(t){try{UI.banner(t,"")}catch(e){}},
 async up(){if(this.st!=="on"||this.busy)return;const s=this.pack();if(s===this.last)return;this.busy=true;
  try{const ch=[];for(let i=0;i<s.length;i+=1000)ch.push(s.slice(i,i+1000));if(ch.length>60)return;const items={};ch.forEach((c,i)=>items["sv_"+i]=c);items.sv_m=JSON.stringify({v:1,n:ch.length,t:Date.now()});
   await this.to(toy.setCloudStorage(items),10000);this.last=s}catch(e){}finally{this.busy=false}}};
addEventListener("load",()=>setTimeout(()=>SVC.init(),1200));
