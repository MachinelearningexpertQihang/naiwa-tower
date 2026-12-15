/* ===================== 奶蛙牌：凑大钱 · B站 云存档 =====================
   打开游戏时读一次云端：云端的历史总收入比本机多，就用云端那份。之后每 20 秒、切到后台、关页面时上传。不在 B站 里时全部跳过。 */
const SVC={st:"off",last:"",busy:false,
 has(){return !!(window.toy&&toy.getCloudStorage&&toy.setCloudStorage)},
 to(p,ms){return Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))])},
 async wait(){if(!document.querySelector('script[src*="toy-sdk"]'))return false;for(let i=0;i<60&&!window.toy;i++)await new Promise(r=>setTimeout(r,300));return !!window.toy},
 pack(){save();const s=localStorage.getItem(SKEY)||"";return s.replace(/[\u007f-￿]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0"))},
 async init(){if(this.st!=="off")return;this.st="wait";if(!await this.wait()||!this.has()){this.st="none";return}
  let got=false;
  for(let t=0;t<4&&!got;t++){try{const r=await this.to(toy.getCloudStorage(["cq_m"]),8000);const m=r&&r.cq_m?JSON.parse(r.cq_m):null;
    if(m&&m.n>0&&m.n<=60){const keys=[...Array(m.n)].map((_,i)=>"cq_"+i);const r2=await this.to(toy.getCloudStorage(keys),10000);const s=keys.map(k=>(r2&&r2[k])||"").join("");
     const o=JSON.parse(s,(k,v)=>v==="__z"?-Infinity:v);if(o&&o.G&&(o.G.lifeAll||-1)>(G.lifeAll===Z?-1:G.lifeAll)+.01){localStorage.setItem(SKEY,s);load();HUDc={};UI.layout();UI.banner("","已读取云存档",1600)}}
    got=true}catch(e){await new Promise(r=>setTimeout(r,[2000,6000,15000,30000][t]))}}
  if(!got){this.st="none";return}
  this.st="on";this.up();setInterval(()=>this.up(),20000);document.addEventListener("visibilitychange",()=>{if(document.hidden)this.up()});addEventListener("pagehide",()=>this.up())},
 async up(){if(this.st!=="on"||this.busy||!G)return;const s=this.pack();if(s===this.last)return;this.busy=true;
  try{const ch=[];for(let i=0;i<s.length;i+=1000)ch.push(s.slice(i,i+1000));if(ch.length>60)return;const items={};ch.forEach((c,i)=>items["cq_"+i]=c);items.cq_m=JSON.stringify({v:1,n:ch.length,t:Date.now()});
   await this.to(toy.setCloudStorage(items),10000);this.last=s}catch(e){}finally{this.busy=false}}};
addEventListener("load",()=>setTimeout(()=>SVC.init(),1200));
