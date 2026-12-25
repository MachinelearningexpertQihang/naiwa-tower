/* ============ B站 那一套：云存档、排行榜、信箱、赞赏 ============ 关注和三连在 tri.js，只能 B站 玩在 bili.js */
const VER="1.3.1",TMO=(p,ms)=>Promise.race([Promise.resolve(p),new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))]);
const LET=[{id:"v131",t:"1.3.1：进度不会再丢了",d:"12 月 25 日",gift:3,b:["有人打赢了首领，再进来又从头开始。原因是开局没连上云端，那一整局就不往云端存，排行榜也不交分。","现在连不上会一直重试，连上了马上补存、补交。","首领一倒下就存档，不用等结算画面。","主页左下角写着进度存到云端没有。进度按难度分开算，换了难度看着像从头开始，海图上会提醒你。"]},{id:"v130",t:"1.3：跳冲，和一套新按键",d:"12 月 24 日",gift:3,b:["跳起来，摇杆往斜上推，再按「冲」，就能斜着往上冲，比光跳高出一大截。","在地上冲到一半按「跳」，会带着冲劲飞出去，跨得更远。","这两样一开始就能用，教程里多了一步，主页的「新手教程」随时能练。","按键全部重画，透明了，不再挡着首领。大招外圈是攒了多少，冲刺外圈是还要等多久。","首领的血量回调了一些，岩甲也硬了一点。"]},{id:"v120",t:"1.2：这一次，他自己回来了",d:"12 月 24 日",gift:5,b:["剧情全部重写。奶蛙就是当年一个人守住城门的那位勇者，关了十年，现在回来了。","配乐全部换成管弦乐，一共二十首。首领每换一个形态，合唱和战鼓会压上来。","第一场之前多了新手教程，主页的「新手教程」随时能再练。","冲刺更远，冲的时候打不中你；跳得更高，走得更快。石头砸碎以后的碎渣不再伤人。","岩甲好打了一些，简单和普通多给一条命。","多了成就，打到就送奶蛙币。"]},{id:"v110",t:"1.1：首领会变样子，多了两座岛",d:"12 月 24 日",gift:3,b:["海图上多了两座支线岛。打赢深海守卫，附近会漂来一条海盗船；打赢黑龙，能找到他的弟弟。不打也不影响通关。","黑龙和雷霆换了新样子。","界面和所有对话都重做了。以前那些听不懂的话，现在都改成大白话。","首领每换一个形态，个头、颜色、身上的光都会变。有的胀大一圈，有的反而缩小了，更不好打。","恶魔难度里它们还会再站起来一次，那是最后的样子。"]},{id:"v100",t:"勇者之歌 1.0：出海",d:"12 月 24 日",gift:5,b:["三片海、二十五位首领、九段险路，都在这儿了。","简单和普通随便选。打通一个，困难就开；打通困难，恶魔才开。真正的结局在恶魔里。","粉色的东西，跳起来再按一下跳，能拍回去，还攒大招。","进度会自动存到云端，换手机接着打。","这五枚奶蛙币，拿去找猫耳姑娘买点东西。"]}];
const RKG={C:1,B:2,"B+":3,A:4,"A+":5,S:6};
const NET={st:"off",dirty:0,last:"",sent:{},
 /* 航程分：首领 2 分、险路 1 分，乘难度（1 到 4） */
 far(){let n=0;SAVE.pg.forEach((p,d)=>{for(const k in p)n+=(/^w\d/.test(k)?1:2)*(d+1)});return n},
 esses(){let n=0;SAVE.pg.forEach(p=>{for(const k in p)if(p[k]==="S")n++});return n},
 win(k,t){SAVE.tm=SAVE.tm||{};if(k==="king"){const s=Math.max(1,Math.round(t));if(!SAVE.tm.king||s<SAVE.tm.king)SAVE.tm.king=s}setTimeout(()=>this.up(),50)},
 merge(c){const m=SAVE,mx=(a,b)=>Math.max(a||0,b||0),pg=[0,1,2,3].map(d=>{const a=(m.pg||[])[d]||{},b=(c.pg||[])[d]||{},o={...b};for(const k in a)if(!o[k]||(RKG[a[k]]||0)>(RKG[o[k]]||0))o[k]=a[k];return o}),nw=(c.rev||0)>(m.rev||0);
  for(const k of["cleared","owned","talked"])m[k]={...(c[k]||{}),...(m[k]||{})};m.pg=pg;for(const k of["seen0","sh2","v10"])m[k]=mx(m[k],c[k]);for(const k of["o2","o3"])m[k]=!!(m[k]||c[k]);m.ml=[...new Set([...(m.ml||[]),...(c.ml||[])])];m.tm=m.tm||{};m.ach=[...new Set([...(m.ach||[]),...(c.ach||[])])];m.tut=mx(m.tut,c.tut);m.dies=mx(m.dies,c.dies);m.pars=mx(m.pars,c.pars);if(c.tm&&c.tm.king)m.tm.king=Math.min(m.tm.king||1e9,c.tm.king);
  m.sum=mx(m.sum,c.sum);m.spent=mx(m.spent,c.spent);m.coins=m._c=Math.max(0,m.sum-m.spent);if(nw&&(G.mode==="title"||G.mode==="boot")){m.eq=c.eq||m.eq;m.diff=c.diff==null?m.diff:c.diff;m.ch=c.ch||m.ch}m.rev=mx(m.rev,c.rev);saveMeta();if(typeof CM!=="undefined")CM.last=""},
 /* 1.3.1 重写（用户 12-25：打赢一个首领又从头开始，榜也不对）。以前开局读云端失败四次就整局放弃：不存云、不交分，而 B站 每次更新换地址，本机存档跟着丢。
    现在：读不到就越等越久地一直重试；切成 900 字一块（单个值有长度上限）；存档先走、交分后走；被限流（307044）就退避 */
 CN_:8,keys(){return["yz_s","yz_h",...Array.from({length:this.CN_},(_,i)=>"yz_"+i)]},
 enc(o){const t=encodeURIComponent(JSON.stringify(o)).replace(/%22/g,"~").replace(/%2C/g,"!"),n=Math.ceil(t.length/900),K={};for(let i=0;i<n;i++)K["yz_"+i]=t.slice(i*900,i*900+900);K.yz_h=[n,this.hsh(t),t.length].join(",");return n<=this.CN_?K:null},
 hsh(t){let h=0;for(let i=0;i<t.length;i++)h=h*31+t.charCodeAt(i)|0;return h},
 dec(r){const L=[];if(r.yz_s)try{L.push(JSON.parse(r.yz_s))}catch(e){}if(r.yz_h){const[n,h,l]=r.yz_h.split(",").map(Number);let t="";for(let i=0;i<n;i++)t+=r["yz_"+i]||"";if(t.length===l&&this.hsh(t)===h)try{L.push(JSON.parse(decodeURIComponent(t.replace(/~/g,"%22").replace(/!/g,"%2C"))))}catch(e){}else throw new Error("碎了")}return L.filter(c=>c&&c.v===1)},
 async init(){for(let i=0;i<200&&!window.toy;i++)await new Promise(r=>setTimeout(r,300));const t=window.toy;if(!t||!t.getCloudStorage){this.st="none";return}
  for(let i=0;;i++){try{const r=await TMO(t.getCloudStorage(this.keys()),8000),L=this.dec(r||{});for(const c of L)this.take(c);this.st="on";break}catch(e){this.st="retry";this.err=e;await new Promise(r=>setTimeout(r,Math.min(30000,1500*Math.pow(1.8,i))))}}
  this.dirty=1;this.up();setInterval(()=>this.up(),15000);addEventListener("pagehide",()=>this.up(1));document.addEventListener("visibilitychange",()=>{if(document.hidden)this.up(1)})},
 /* 云端的存档来晚了：本机这局还没打过东西，就连难度、海域一起接过来，直接回海图 */
 take(c){const lf=this.far();this.merge(c);const cf=this.far();if(lf>0||!cf)return;SAVE.diff=c.diff||0;SAVE.ch=c.ch||1;SAVE.seen0=1;SAVE.eq=Object.assign(SAVE.eq,c.eq||{});saveMeta();if(["tale","scene","diff","chart"].includes(G.mode)&&!(R&&R.wn)){CM.last="";mapEnter();toast2("找回你的存档了")}},
 /* 存档和交分分开：哪个没成都下次接着来。now=1 是要切走了，不等退避 */
 async up(now){if(this.st!=="on")return false;const T=Date.now();if(!this.sv&&this.dirty&&(now||T>=(this.nx||0))){this.sv=1;this.dirty=0;const s=JSON.stringify(SAVE);if(s!==this.last)try{const K=this.enc(SAVE);if(!K)throw new Error("太大");await TMO(toy.setCloudStorage(K),8000);this.last=s;this.at=Date.now();this.bk=0}catch(e){this.dirty=1;this.bk=Math.min(5,(this.bk||0)+1);const w=1500*Math.pow(2,this.bk);this.nx=Date.now()+w;setTimeout(()=>this.up(),w+50)}this.sv=0;if(this.dirty&&!this.bk)setTimeout(()=>this.up(),300)}
  if(this.busy||!toy.submitScore)return true;this.busy=1;try{const k=SAVE.tm&&SAVE.tm.king;for(const[b,v]of[[1,this.far()],[2,this.esses()],[3,k?Math.max(1,100000-k):0]])if(v>0&&this.sent[b]!==v&&Date.now()>=(this.sn||0))try{await TMO(toy.submitScore({board:b,score:v}),6000);this.sent[b]=v;this.sb=0;await new Promise(r=>setTimeout(r,250))}catch(e){this.sb=Math.min(5,(this.sb||0)+1);this.sn=Date.now()+2000*Math.pow(2,this.sb)}}finally{this.busy=0}return true},
 /* 给玩家看的一句话 */
 say(){return this.st==="on"?this.bk?"云端没存上，正在重试":this.at?"进度已存到云端":"连上云端了":this.st==="retry"?"没连上云端，正在重试，先存在这台手机":this.st==="none"?"不在 B站 里，只存在这台手机":"正在连云端"},
 /* ---------- 三个页面 ---------- */
 el(){return document.getElementById("pg")},
 show(h){const e=this.el();e.innerHTML=`<div class="bx">${h}</div>`;e.className="on"+(ROT?" rot":"");G.mode="page";const x=e.querySelector(".x");if(x)x.onclick=()=>{SFX.ui();this.close()}},
 close(){this.el().className="";this.el().innerHTML="";go("title")},
 page(p,a){SFX.card();this[p](a)},hd:t=>`<div class="hd"><h2>${t}</h2><button class="x">关上</button></div>`,
 fresh(){return LET.some(l=>!(SAVE.ml||[]).includes(l.id))},
 mail(i){const got=id=>(SAVE.ml||[]).includes(id);if(i==null){this.show(this.hd("信箱")+`<div class="ls">${LET.map((l,q)=>`<button class="lt ${got(l.id)?"":"dt"}" data-i="${q}"><b>${l.t}</b><i>${l.d}</i></button>`).join("")}</div>`);this.el().querySelectorAll(".lt").forEach(e=>e.onclick=()=>this.page("mail",+e.dataset.i));return}
  const l=LET[i],h=got(l.id);this.show(this.hd(l.t)+`<div class="ls">${l.b.map(s=>`<p>${s}</p>`).join("")}</div><div class="tb_"><button class="go" id="gf">${h||!l.gift?"看完了":"收下 "+l.gift+" 枚奶蛙币"}</button></div>`);document.getElementById("gf").onclick=()=>{if(!got(l.id)){SAVE.ml=[...(SAVE.ml||[]),l.id];SAVE.coins+=l.gift||0;saveMeta();this.up();SFX.kaching();vox("laugh1",.9)}this.mail()}},
 /* 成就、赞赏 */
 ach(){const A=SAVE.ach||[];this.show(this.hd(`成就 ${A.length} / ${ACHS.length}`)+`<div class="ls">${ACHS.map(a=>{const y=A.includes(a[0]);return`<div class="ac${y?" y":""}"><b>${a[1]}</b><span>${a[2]}</span><i>${y?"已达成":"+1 奶蛙币"}</i></div>`}).join("")}</div>`)},
 zan(){this.show(this.hd("请我们喝杯奶茶")+`<div class="zn"><div class="qr" role="img" aria-label="微信赞赏码"></div><p>做游戏的就我们两个人，喜欢的话加点糖。</p><p>先截图，打开微信扫一扫，从相册里选它。</p><p class="em">不赞赏也完全不影响玩。</p></div>`)},
 BD:[null,["航程榜","分","每打赢一场就加分，难度越高加得越多"],["评级榜","个 S","四个难度里拿到的 S 加在一起"],["速战榜","","打赢奶蛙大魔王用的时间，越短越靠前"]],
 fmt(b,v){if(b===3){const s=Math.max(0,100000-v);return Math.floor(s/60)+" 分 "+s%60+" 秒"}return v+" "+this.BD[b][1]},
 async rank(b=1){const id=this.rk=(this.rk||0)+1,E=s=>String(s==null?"":s).replace(/[<>&"]/g,"");this.show(this.hd("排行榜")+`<div class="tb_">${[1,2,3].map(q=>`<button data-b="${q}" class="${q===b?"on":""}">${this.BD[q][0]}</button>`).join("")}</div><div class="ls"><div class="em">正在读……</div></div><div class="me">${this.BD[b][2]}</div>`);this.el().querySelectorAll("[data-b]").forEach(e=>e.onclick=()=>this.page("rank",+e.dataset.b));
  const t=window.toy,ok=()=>id===this.rk&&this.el().querySelector(".me"),ls=()=>this.el().querySelector(".ls");if(!t||!t.getRankList){if(ok())ls().innerHTML=`<div class="em">在 B站 里打开才看得到</div>`;return}
  try{await Promise.race([this.up(),new Promise(r=>setTimeout(r,2500))]);const L=await TMO(t.getRankList({board:b,limit:50}),8000);if(!ok())return;ls().innerHTML=L&&L.length?L.map(r=>{const a=/^(https?:)?\/\//.test(r.avatar||"")?E(r.avatar).replace(/^\/\//,"https://"):"";return`<div class="rk"><em>${+r.rank}</em>${a?`<img referrerpolicy="no-referrer" src="${a}">`:"<u></u>"}<b>${E(r.nickname)}</b><span>${this.fmt(b,+r.score)}</span></div>`}).join(""):`<div class="em">还没有人上榜，你来当第一个</div>`}catch(e){if(ok())ls().innerHTML=`<div class="em">没读出来，过一会儿再看</div>`}
  try{const m=await TMO(t.getMyRank({board:b}),6000);if(ok()&&m)ok().textContent=m.ranked?`你排第 ${m.rank} 名　${this.fmt(b,m.score)}`:"你还没上榜。"+this.BD[b][2]}catch(e){}}};
window.NET=NET;addEventListener("keydown",e=>{if(G.mode==="page"&&e.code==="Escape")NET.close()});
/* 主页下面两排小按钮 */
function homeRow(){[["信箱",2],["排行榜",3],["成就",4],["赞赏",5]].forEach(([s,i],q)=>{const w=62,x=20+(q%2)*66-(q>>1)*6,y=211+(q>>1)*23,on=MENU.i===i;MENU.rects.push({x,y,w,h:21,i});plaque(x,y,w,19,s,{on,size:12.5});if(i===2&&NET.fresh())oval(x+w-2,y+1,3.6,3.6,0,"#ff3b47",1,"#fff")});MENU.items=[0,1,2,3,4,5]}
