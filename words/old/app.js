/* ===================== 奶蛙单词包 · 界面 ===================== */
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
/* 安卓系统字号放大（textZoom）：测出倍数，把样式表里的 px 字号按比例缩回去（卡牌铺同款） */
(function(){const p=document.createElement("i");p.style.cssText="position:absolute;left:-999px;top:0;display:inline-block;width:1em;height:1px;font-size:100px;visibility:hidden";document.documentElement.appendChild(p);const r=p.getBoundingClientRect().width/100;p.remove();window.TZ=r>0?r:1;if(Math.abs(TZ-1)<.03){TZ=1;return}
 const walk=rs=>{for(const x of rs){if(x.cssRules&&!x.style){walk(x.cssRules);continue}const m=x.style&&x.style.fontSize.match(/^([\d.]+)px$/);if(m)x.style.setProperty("font-size",(m[1]/r).toFixed(2)+"px",x.style.getPropertyPriority("font-size"))}};for(const sh of document.styleSheets)try{walk(sh.cssRules)}catch(e){}})();
const fs=n=>`font-size:${(n/TZ).toFixed(1)}px`;
const stage=$("#stage");let SH=1280,SC=1;
function fit(){const de=document.documentElement,vv=window.visualViewport,W=Math.min(...[innerWidth,de.clientWidth,vv&&vv.width*(vv.scale||1)].filter(v=>v>50)),H=Math.min(...[innerHeight,de.clientHeight,vv&&vv.height*(vv.scale||1)].filter(v=>v>50));
 SC=Math.min(W/720,H/1160);SH=Math.min(1640,Math.round(H/SC));stage.style.height=SH+"px";stage.style.setProperty("--sh",SH+"px");stage.style.transform=`translate(-50%,-50%) scale(${SC})`}
addEventListener("resize",fit);window.visualViewport&&visualViewport.addEventListener("resize",fit);fit();[200,900,2500].forEach(t=>setTimeout(fit,t));
const im=(k,l)=>`<img src="art/${k}.webp" draggable="false" alt=""${l?' loading="lazy"':""}>`;
const I={spk:'<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.500-4H4z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>',
 fire:'<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2.500 1-4 2.500-5.500 0 2 .8 3 1.800 3C11.500 9 10 6 12 2z" fill="#FF7A2E"/><path d="M12 12c.5 2 2.600 2.600 2.600 5a2.600 2.600 0 0 1-5.200 0c0-2 2-3 2.600-5z" fill="#FFD84A"/></svg>',
 coin:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#E0A21C"/><circle cx="12" cy="11" r="9" fill="#FFD14A"/><ellipse cx="12" cy="12.500" rx="5.500" ry="4.200" fill="#E0A21C"/><circle cx="9.200" cy="8.800" r="1.700" fill="#E0A21C"/><circle cx="14.800" cy="8.800" r="1.700" fill="#E0A21C"/></svg>',
 heart:'<svg viewBox="0 0 24 24"><path d="M12 21C5 15.500 2.500 12 2.500 8.300A4.800 4.800 0 0 1 12 6.500a4.800 4.800 0 0 1 9.500 1.800C21.500 12 19 15.500 12 21z" fill="#F2506A"/></svg>',
 star:'<svg viewBox="0 0 24 24"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.600 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.600 6.800-.8z" fill="currentColor"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.600"/><circle cx="8" cy="17" r="2.600"/></svg>',
 map:'<svg viewBox="0 0 24 24"><path d="M3 13c0-4 4-7 9-7 2 0 4 .5 5.500 1.300L12 13h9c0 4-4 6.500-9 6.500S3 17 3 13z" fill="currentColor"/></svg>',
 book:'<svg viewBox="0 0 24 24"><rect x="4" y="5" width="10" height="14" rx="2" fill="currentColor" opacity=".55" transform="rotate(-9 9 12)"/><rect x="9" y="5" width="11" height="15" rx="2" fill="currentColor"/></svg>',
 task:'<svg viewBox="0 0 24 24"><path d="M4 10h16v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" fill="currentColor"/><path d="M3 9a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5z" fill="currentColor" opacity=".6"/><rect x="10" y="8" width="4" height="6" rx="1" fill="#fff"/></svg>',
 rank:'<svg viewBox="0 0 24 24"><path d="M9 4h6v16H9z" fill="currentColor"/><path d="M2.500 11H8v9H2.500zM16 14h5.500v6H16z" fill="currentColor" opacity=".6"/></svg>'};
const cst=u=>`--a:${u.c[0]};--b:${u.c[1]};--c:${u.c[2]};--ink:${u.c[3]};--c1:${u.c[0]};--c2:${u.c[1]};--sc:${u.c[1]}`;
/* ---------- 卡包 / 单词卡（版式沿用卡牌铺） ---------- */
const packHTML=(u,n,img,id)=>`<div class="bp"${id?` id="${id}"`:""} style="${cst(u)}"><div class="bpTop"><i class="bpCrimp top"></i><div class="face">NAIWA WORDS</div></div><div class="bpSeam"></div><div class="bpBody"><i class="bpGlow"></i><img class="bpArt" src="art/${img}.webp" draggable="false"><div class="bpLogo"><b>${u.n}</b><small>${u.s}</small></div><div class="bpName">${n}</div><div class="bpBadge">5 个单词</div></div><i class="bpCrimp bot"></i></div>`;
function cardHTML(w,sh=0,z=1){const n=w.w.length,f=n<=6?54:n<=8?46:n<=10?37:n<=12?31:27,cl={R:"r-R",UR:"r-UR",SR:"r-SR holo",SSR:"r-SSR full"}[w.r]+(sh===2?" foil rainbow":sh===1?" foil r-FSR":"");
 return`<div class="cw" style="--z:${z}"><div class="pc wc ${cl}" style="${cst(w.u)}"><div class="pcIn"><div class="pcHead"><span class="pcStage">${w.pos}</span><span class="pcName">${w.u.n}</span><span class="wcR">${RN[w.r]}</span></div><div class="pcArt">${im(w.img)}<i class="pcHolo"></i></div><div class="wcT"><div class="wcW" style="${fs(f)}">${w.w}</div><div class="wcP">${w.p}</div><div class="wcZ">${w.zh}</div></div><div class="pcFoot"><span>奶蛙单词包</span><span>${String(w.u.i*20+w.j+1).padStart(3,"0")} / 240 ${"★".repeat(RK[w.r])}</span></div></div>${sh?'<i class="pcFoil"></i>':""}</div></div>`}
const spk=(t,c="")=>`<button class="spk ${c}" data-say="${t}" aria-label="播放">${I.spk}</button>`;
const mark=(w)=>w.ex.replace(new RegExp("\\b("+w.w+"\\w*)","i"),"<mark>$1</mark>");
const study=w=>`<div class="st1">${spk("e")}<div><b>${mark(w)}</b><span>${w.exz}</span></div></div><div class="st1 say">${spk("s")}<div><em>${w.t}</em><b>${w.say}</b><span>${w.sayz}</span></div></div>`;
function bindSay(root,w){root.querySelectorAll("[data-say]").forEach(b=>b.onclick=e=>{e.stopPropagation();VO.say(w,b.dataset.say,b,b.dataset.slow?.72:1)})}
/* ---------- 彩纸 ---------- */
const PF={p:[],on:0};function confetti(n=60){const co=["#FFD14A","#F2506A","#5CC86A","#4AA8F0","#fff","#A06AF0"];const H=1280;for(let i=0;i<n;i++)PF.p.push({x:360+rnd(-90,90),y:H*.42,vx:rnd(-420,420),vy:rnd(-900,-300),r:rnd(0,6),vr:rnd(-8,8),s:rnd(10,20),c:pick(co),t:0,l:rnd(1.2,2.2)});if(PF.on)return;PF.on=1;const g=$("#fx").getContext("2d");
 (function f(){g.clearRect(0,0,720,1280);const d=1/60;PF.p=PF.p.filter(p=>(p.t+=d)<p.l);for(const p of PF.p){p.vy+=1100*d;p.x+=p.vx*d;p.y+=p.vy*d;p.r+=p.vr*d;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.globalAlpha=Math.min(1,(p.l-p.t)*2);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);g.restore()}if(PF.p.length)requestAnimationFrame(f);else{PF.on=0;g.clearRect(0,0,720,1280)}})()}
let tT;function toast(t){const e=$("#toast");e.textContent=t;e.className="on";clearTimeout(tT);tT=setTimeout(()=>e.className="",2400)}
const shake=()=>stage.animate([0,-9,8,-4,0].map(x=>({transform:`translate(calc(-50% + ${x}px),-50%) scale(${SC})`})),{duration:300});

const UI={tab:"map",bk:"all",
 refresh(){this.top();this.tabs();if(!$("#play").classList.contains("on")&&!$("#quiz").classList.contains("on"))this.main(1)},
 top(){const L=lim();$("#top").innerHTML=`<div class="tp fire${S.st.last===today()?"":" off"}" data-t="task">${I.fire}<b>${S.st.n}</b></div><div class="tp" data-t="task">${I.coin}<b>${coin()}</b></div><div class="tp cap" id="capB"><span>今日新词</span><b>${S.day.nw}<i>/${L}</i></b><u><s style="width:${Math.min(100,S.day.nw/L*100)}%"></s></u></div><button id="gear" aria-label="设置">${I.gear}<small>${VER}</small></button>`;
  $$("#top [data-t]").forEach(e=>e.onclick=()=>{SFX.ui();this.go("task")});$("#capB").onclick=()=>{SFX.ui();this.capSheet()};$("#gear").onclick=()=>{SFX.ui();this.setSheet()}},
 tabs(){const q=QUESTS.some(x=>S.day[x.k]>=x.m&&!S.day.cl[x.k])||MILE.some(m=>S.st.best>=m[0]&&!S.mile[m[0]]),d=dueW().length;
  $("#tabs").innerHTML=[["map","学习"],["book","单词本"],["task","奖励"],["rank","排行"]].map(([k,n])=>`<button data-k="${k}" class="${this.tab===k?"on":""}">${I[k]}<span>${n}</span>${k==="task"&&q?"<i></i>":k==="book"&&d?`<em>${d>99?"99+":d}</em>`:""}</button>`).join("");$$("#tabs button").forEach(b=>b.onclick=()=>{SFX.ui();this.go(b.dataset.k)})},
 go(k){this.tab=k;this.tabs();this.main()},
 main(keep){const m=$("#main"),y=m.scrollTop;m.className="m-"+this.tab;this[this.tab]();if(keep)m.scrollTop=y},
 /* ---------- 池塘地图 ---------- */
 map(){const m=$("#main"),cur=curNode(),X=[360,500,420,240,200,330];let h="",i=0;
  for(const u of UNITS){const got=u.w.filter(w=>S.w[w.id]&&S.w[w.id][0]>0).length,open=cur<0||u.i*6<=cur;
   h+=`<section class="unit${open?"":" lk"}" style="${cst(u)};--w:hsl(${174+u.i*8} 56% ${40-u.i*.9}%);--w2:hsl(${182+u.i*8} 60% ${34-u.i*.9}%)"><header><div><b>${u.i+1}. ${u.n}</b><span>${u.s}</span></div><em>${got}<small>/20</small></em></header>`;
   [0,1,"c",2,3,"x"].forEach((t,q)=>{const n=NODES[i],d=nodeDone(n),on=i===cur,x=X[q],y=250+q*200,st=t==="x"?S.ex[u.k]||0:t==="c"?0:S.lv[n.id]||0;
    const nm=t==="c"?"宝箱":t==="x"?"单元考试":"第 "+(LV[t]&&t+1)+" 包";
    let ob;if(t==="c")ob=`<div class="chest${d?" got":""}">${im("e_v_mimic2",1)}</div>`;else if(t==="x")ob=`<div class="exam">${im(u.img,1)}</div>`;else ob=`<div class="mp${d?" torn":""}"><i class="cd"></i><i class="cd b"></i><div>${im(u.w[LV[t][4]].img,1)}</div><s></s></div>`;
    h+=`<button class="nd${d?" ok":on?" cur":" no"}" data-i="${i}" style="left:${x}px;top:${y}px"><i class="pad"></i>${ob}${on?`<div class="go">${t==="c"?"打开":t==="x"?"开考":S.lv[n.id]===0?"继续":"开始"}</div>`:""}<span class="nm">${st?`<i class="sts">${[1,2,3].map(k=>`<u class="${k<=st?"y":""}">${I.star}</u>`).join("")}</i>`:nm}</span></button>`;i++});
   h+=`</section>`}
  const d=dueW().length;m.innerHTML=`<div class="pond">${h}<div class="end">${im("an",1)}<b>240 个词都在这儿了</b><span>新的主题还在写，先去单词本复习吧</span></div></div>${d>=5?`<button id="rvB">${I.book}<b>${d} 个词该复习了</b><span>复习不占今日名额</span></button>`:""}`;
  $$(".nd").forEach(b=>b.onclick=()=>{SFX.pop();this.node(+b.dataset.i)});if($("#rvB"))$("#rvB").onclick=()=>{SFX.ui();RUN.review()};
  const c=$(".nd.cur");if(c){const u=c.closest(".unit");m.scrollTop=u.offsetTop+c.offsetTop-m.clientHeight*.52}},
 node(i){const n=NODES[i],cur=curNode(),d=nodeDone(n);if(cur>=0&&i>cur)return toast("先把前面的荷叶跳完");
  if(n.t==="c"){if(d)return toast("这个宝箱开过了");S.ch[n.u.k]=1;earn(60);save();SFX.kaching();confetti(70);AU.clip("laugh",.8,1,.2);toast("奶蛙币 +60");return this.refresh2()}
  if(n.t==="x")return this.sheet(`<div class="lvI">${im(n.u.img)}</div><h2>${n.u.n} · 单元考试</h2><p>12 道题，只有 3 颗心。<br>考过了送这个主题一张彩虹卡，解锁下一个主题。</p><button class="btn go1" id="s1">${d?"再考一次":"开考"}</button>`,()=>{$("#s1").onclick=()=>{SFX.ui();this.close();RUN.exam(n)}});
  const ws=LV[n.t].map(j=>n.u.w[j]);
  if(d||S.lv[n.id]===0)this.sheet(`<div class="lvC">${ws.map(w=>`<button data-w="${w.id}">${cardHTML(w,S.w[w.id]?S.w[w.id][2]:0,.4)}</button>`).join("")}</div><h2>${n.u.n} · 第 ${n.t+1} 包</h2><p>${d?"已经学过了，再练一遍可以冲三颗星。":"卡已经拆出来了，把练习做完才算过关。"}</p><button class="btn go1" id="s1">${d?"再练一次":"开始练习"}</button>`,()=>{$("#s1").onclick=()=>{SFX.ui();this.close();RUN.lesson(n)};$$("[data-w]").forEach(b=>b.onclick=()=>this.word(b.dataset.w))});
  else RUN.open(n)},
 refresh2(){this.top();this.tabs();this.main()},
 /* ---------- 单词本 ---------- */
 book(){const m=$("#main"),d=dueW(),un=this.bk==="all"?UNITS:[UK[this.bk]],nf=Object.values(S.w).filter(a=>a[2]).length;
  m.innerHTML=`<div class="bkH"><div class="bkN"><b>${learned()}</b><span>个词已经背过<br>${nf} 张闪卡</span></div><button class="btn sm" id="bR" ${learned()<4?"disabled":""}>${d.length?`复习 ${d.length} 个`:"随便练练"}</button></div><button id="foil"><div class="fpk">${packHTML(UNITS[11],"复习闪卡包","n3")}</div><div><b>复习闪卡包</b><span>从背过的词里抽 5 张重新拆，必出闪卡，还有机会出彩虹卡。</span></div><em>${I.coin}60</em></button>
  <div class="chips"><button data-u="all" class="${this.bk==="all"?"on":""}">全部</button>${UNITS.map(u=>`<button data-u="${u.k}" class="${this.bk===u.k?"on":""}">${u.n}</button>`).join("")}</div>
  ${un.map(u=>{const g=u.w.filter(w=>S.w[w.id]).length;if(!g&&this.bk==="all")return"";return`<h3>${u.n}<span>${g}/20</span></h3><div class="grid">${u.w.map(w=>{const a=S.w[w.id];return a?`<button data-w="${w.id}">${cardHTML(w,a[2],.66)}<i class="bx">${[1,2,3,4].map(k=>`<u class="${a[0]>=k?"y":""}"></u>`).join("")}</i></button>`:`<div class="unk"><b>?</b></div>`}).join("")}</div>`}).join("")||`<div class="emp">${im("fj")}<b>单词本还是空的</b><span>去拆第一包单词吧</span></div>`}`;
  $("#bR").onclick=()=>{SFX.ui();RUN.review()};$("#foil").onclick=()=>{SFX.ui();RUN.foil()};
  $$(".chips button").forEach(b=>b.onclick=()=>{SFX.ui();this.bk=b.dataset.u;const s=$(".chips").scrollLeft;this.main();$(".chips").scrollLeft=s});$$(".grid [data-w]").forEach(b=>b.onclick=()=>{SFX.flip();this.word(b.dataset.w)})},
 word(id){const w=WORDS[id],a=S.w[id]||[0,0,0],df=a[1]-today();this.sheet(`<div class="wdC">${cardHTML(w,a[2],1.02)}</div><div class="wdS">${spk("w","big")}<button class="spk slow" data-say="w" data-slow="1">慢速</button><span>${a[0]>=4?"已经记牢":a[0]?df<=0?"今天该复习":df+" 天后复习":"还没练过"}</span></div>${study(w)}`,()=>{bindSay($("#sheet"),w);VO.say(w,"w",$("#sheet .big"))},"tall")},
 /* ---------- 奖励：连续打卡 + 每日任务 ---------- */
 task(){const m=$("#main"),t=today(),wd=(new Date().getDay()+6)%7,nx=MILE.find(x=>S.st.best<x[0]);
  m.innerHTML=`<div class="stk"><div class="stkB">${I.fire}<b>${S.st.n}</b><span>天连续打卡</span></div><div class="wk">${"一二三四五六日".split("").map((n,i)=>{const d=t-wd+i,ok=S.st.n>0&&d<=S.st.last&&d>S.st.last-S.st.n;return`<div class="${ok?"y":""}${d===t?" td":""}"><i>${ok?I.fire:""}</i><span>${n}</span></div>`}).join("")}</div><p>${S.st.last===t?"今天已经打卡，明天继续。":"今天做完一次练习就算打卡。"}${nx?`连续 ${nx[0]} 天送 ${nx[1]} 币。`:""}</p></div>
  <button class="row" id="fzB"><div class="ic">${im("e_timefrog")}</div><div><b>补卡券 ×${S.st.fz}</b><span>忘记打卡时自动用掉，保住连续天数。最多带 3 张</span></div><em class="${coin()<100||S.st.fz>=3?"off":""}">${I.coin}100</em></button>
  <h3>每日任务<span>明天刷新</span></h3>${QUESTS.map(q=>{const v=Math.min(q.m,S.day[q.k]),ok=v>=q.m,cl=S.day.cl[q.k];return`<div class="row q"><div><b>${q.n}</b><u><s style="width:${v/q.m*100}%"></s><i>${v}/${q.m}</i></u></div><button class="btn sm" data-q="${q.k}" ${ok&&!cl?"":"disabled"}>${cl?"已领":"+"+q.c+" 币"}</button></div>`}).join("")}
  <h3>打卡里程碑</h3><div class="mil">${MILE.map(x=>{const ok=S.st.best>=x[0],g=S.mile[x[0]];return`<button data-m="${x[0]}" class="${g?"g":ok?"ok":""}"><b>${x[0]} 天</b><span>${g?"已领":x[1]+" 币"}</span></button>`}).join("")}</div>`;
  $("#fzB").onclick=()=>{if(S.st.fz>=3)return toast("最多带 3 张");if(!pay(100))return toast("奶蛙币不够，去过关赚一点");S.st.fz++;save();SFX.gift();toast("补卡券 +1");this.refresh()};
  $$("[data-q]").forEach(b=>b.onclick=()=>{const q=QUESTS.find(x=>x.k===b.dataset.q);if(S.day.cl[q.k]||S.day[q.k]<q.m)return;S.day.cl[q.k]=1;earn(q.c);save();CL.up();SFX.coin();confetti(30);this.refresh()});
  $$("[data-m]").forEach(b=>b.onclick=()=>{const x=MILE.find(z=>z[0]===+b.dataset.m);if(S.st.best<x[0])return toast(`连续打卡 ${x[0]} 天就能领`);if(S.mile[x[0]])return;S.mile[x[0]]=1;earn(x[1]);save();CL.up();SFX.kaching();confetti(80);AU.clip("laugh",.8);this.refresh()})},
 /* ---------- 排行 ---------- */
 async rank(b){b=b||this.rb||1;this.rb=b;const m=$("#main"),N=["","词汇榜","经验榜","打卡榜"],un=["","词","经验","天"];
  m.innerHTML=`<div class="chips c3">${[1,2,3].map(k=>`<button data-b="${k}" class="${k===b?"on":""}">${N[k]}</button>`).join("")}</div><div id="rkL"><div class="emp">${im("fj")}<b>正在读取排行榜</b></div></div>`;$$("[data-b]").forEach(e=>e.onclick=()=>{SFX.ui();this.rank(+e.dataset.b)});
  const L=$("#rkL"),non=(a,c)=>L.innerHTML=`<div class="emp">${im("fj")}<b>${a}</b><span>${c}</span></div>`;if(!window.toy||!toy.getRankList)return non("在 B站 里才看得到排行榜","现在的进度照常保存");
  try{const[r,me]=await Promise.all([TO(toy.getRankList({board:b,period:"all",limit:50}),8000),TO(toy.getMyRank({board:b}),8000).catch(()=>null)]);if(this.rb!==b||this.tab!=="rank")return;if(!r||!r.length)return non("还没有人上榜","背完第一包，你就是第一名");const es=s=>String(s||"").replace(/[<>&"]/g,"");
   L.innerHTML=`<div class="me">${me&&me.ranked?`我排第 <b>${me.rank}</b> 名，${me.score} ${un[b]}`:"我还没上榜"}</div>`+r.map(x=>`<div class="rk r${x.rank}"><b>${x.rank}</b><img referrerpolicy="no-referrer" src="${es(x.avatar).replace(/^\/\//,"https://")}"><span>${es(x.nickname)}</span><em>${x.score} ${un[b]}</em></div>`).join("")}catch(e){non("没读到排行榜","检查一下网络，再点一次")}},
 /* ---------- 弹层 ---------- */
 sheet(h,cb,c=""){const s=$("#sheet");s.innerHTML=`<div class="bg"></div><div class="bx1 ${c}"><button class="x" aria-label="关闭">×</button>${h}</div>`;s.className="on";const cl=()=>{SFX.ui();this.close()};s.querySelector(".bg").onclick=cl;s.querySelector(".x").onclick=cl;cb&&cb()},
 close(){VO.stop();$("#sheet").className="";$("#sheet").innerHTML=""},
 capSheet(full){const t=S.tri;this.sheet(`<div class="lvI">${im(full?"i5":"m6")}</div><h2>${full?`今天的 ${lim()} 个新词背完了`:`今天背了 ${S.day.nw} 个新词`}</h2><p>${t?"你已经三连过，每天能背 100 个新词。":"每天能背 50 个新词。<br>给我们的视频一键三连，每天能背 <b>100</b> 个，长期有效。"}<br>复习不占名额，想练随时练。</p>${t?"":`<button class="btn pink" id="tG">去一键三连</button><button class="btn go1" id="tC">我三连好了</button>`}<button class="btn ln" id="tR">去复习</button><div class="msg" id="tM"></div>`,()=>{
   if(!t){$("#tG").onclick=()=>{SFX.ui();if(!window.toy||!toy.navigate)return $("#tM").textContent="请在 B站 App 里打开";try{Promise.resolve(toy.navigate({type:"video",id:TRI_VIDEOS[0]})).catch(()=>$("#tM").textContent="没跳过去，再点一次试试")}catch(e){}};
    $("#tC").onclick=async()=>{SFX.ui();$("#tM").textContent="正在确认";const r=await checkTri();if(!$("#tM"))return;if(r==="yes"){this.close();CL.up();SFX.levelup();confetti(90);AU.clip("laugh",.9);toast("感谢三连！每天能背 100 个新词了");return this.refresh()}
     $("#tM").textContent=r==="?"?"现在查不到，稍后再点一次":"还差："+[r.liked?"":"点赞",r.coinCount>0?"":"投币",r.favorited?"":"收藏"].filter(Boolean).join("、")}}
   $("#tR").onclick=()=>{SFX.ui();this.close();RUN.review()}})},
 setSheet(){this.sheet(`<h2>设置</h2><label class="rg">音乐<input type="range" id="vM" min="0" max="100" value="${Math.round(AU.bgVol*100)}"></label><label class="rg">音效<input type="range" id="vS" min="0" max="100" value="${Math.round(AU.sfxVol*100)}"></label><button class="btn ln" id="aA">翻卡自动念例句：${S.op.auto?"开":"关"}</button><button class="btn ln" id="aD">安迪！</button><div class="msg">奶蛙单词包 ${VER} · 奶蛙工作室<br>${CL.st==="on"?"进度已同步到 B站 云端":"进度保存在这台手机"}</div>`,()=>{$("#vM").oninput=e=>AU.setVol(e.target.value/100);$("#vS").oninput=e=>AU.setVol(null,e.target.value/100);$("#aA").onclick=()=>{S.op.auto=S.op.auto?0:1;save();$("#aA").textContent="翻卡自动念例句："+(S.op.auto?"开":"关")};$("#aD").onclick=()=>AU.clip("andi",1)})}};

/* ===================== 一次学习：拆包 → 翻卡 → 练习 → 结算 ===================== */
const RUN={
 open(n){const go=()=>{roll_();if(S.day.nw+5>lim())return UI.capSheet(1);const ws=LV[n.t].map(j=>n.u.w[j]);VO.load(n.u.k);
   this.tear({u:n.u,name:"第 "+(n.t+1)+" 包",img:ws[4].img,ws,sh:ws.map(()=>{const r=Math.random();return r<.02?2:r<.12?1:0}),rip:()=>{S.day.nw+=5;S.day.pk++;S.lv[n.id]=0;ws.forEach(w=>{if(!S.w[w.id])S.w[w.id]=[0,0,0]});save()},done:()=>this.lesson(n)})};
  if(owned()===0||!window.FOLLOW_GATE)return go();
  FOLLOW_GATE({title:"关注主播，接着拆",desc:"第一包是免费试拆～<br>关注 {who}，<br>后面的单词包每天都能拆！",noTxt:"先不拆了",ok:go,no(){}})},
 foil(){const ids=Object.keys(S.w).filter(id=>S.w[id][0]>0&&S.w[id][2]<2);if(ids.length<5)return toast("背过 5 个词才能拆");if(coin()<60)return toast("奶蛙币不够，去过关赚一点");
  const ws=shuf(ids).slice(0,5).map(i=>WORDS[i]).sort((a,b)=>RK[a.r]-RK[b.r]);ws.forEach(w=>VO.load(w.u.k));const sh=ws.map(()=>{const r=Math.random();return r<.06?2:r<.3?1:0});if(!sh.some(x=>x))sh[4]=1;
  this.tear({u:UNITS[11],name:"复习闪卡包",img:"n3",ws,sh,rip(){pay(60);save()},done:()=>{UI.refresh2()}})},
 /* 撕包：和卡牌铺同一套，全程只改 transform */
 tear(o){this.o=o;const pl=$("#play");pl.className="on scene enter";pl.style.setProperty("--sc",o.u.c[1]);pl.innerHTML=`<i class="scRay"></i><i class="scSp"></i><button class="x" id="plX">×</button><div class="ctr">${o.u.n}<span>${o.name}</span></div><div class="pk3" id="pk3"><i class="pkShadow"></i><div class="pkTilt" id="pkT" style="${cst(o.u)}"><i class="pkSide l"></i><i class="pkSide r"></i>${packHTML(o.u,o.name,o.img,"tp")}</div></div><div class="hint">按住虚线，向右划开</div>`;setTimeout(()=>pl.classList.remove("enter"),600);
  const pk=$("#tp");pk.insertAdjacentHTML("afterbegin",`<div class="pkPeek"><i></i><i></i><b>${im("an")}<em>奶蛙单词包</em></b></div>`);pk.querySelector(".bpSeam").insertAdjacentHTML("beforeend",'<i class="pkGap"></i>');pk.insertAdjacentHTML("beforeend",'<i class="pkEdge"></i><i class="pkGlare"></i>');
  const top=pk.querySelector(".bpTop"),gap=pk.querySelector(".pkGap"),tl=$("#pkT"),pk3=$("#pk3"),gl=pk.querySelector(".pkGlare");let down=false,p=0,done=false,tick=0;
  $("#plX").onclick=()=>{if(done)return;SFX.ui();pl.className="";pl.innerHTML="";UI.refresh2()};
  const tilt=e=>{const r=pk3.getBoundingClientRect(),y=clamp(((e.clientX-r.left)/r.width-.5)*2,-1,1)*11,x=clamp(((e.clientY-r.top)/r.height-.5)*2,-1,1)*-6;tl.style.transform=`rotateX(${x}deg) rotateY(${y}deg) rotateZ(${p*2.5}deg)`;gl.style.transform=`translateX(${y*9}px)`};
  const setP=v=>{p=Math.max(p,Math.min(1,v));gap.style.transform=`scaleX(${p})`;top.style.transform=`translateY(${-p*14}px) rotate(${-p*13}deg) skewX(${-p*6}deg)`;const t=Math.floor(p*10);if(t!==tick){tick=t;SFX.tear(p)}};
  const pos=e=>{const r=pk.getBoundingClientRect();return(e.clientX-r.left)/r.width};
  const fin=()=>{if(done)return;done=true;o.rip();SFX.rip();top.style.transition="transform .55s cubic-bezier(.25,.7,.35,1),opacity .55s";top.style.transform="translate(190px,-280px) rotate(58deg)";top.style.opacity="0";gap.style.opacity=0;try{navigator.vibrate&&navigator.vibrate(18)}catch(x){}tl.classList.remove("hold");tl.style.transition="transform .4s";tl.style.transform="";pk3.classList.add("sink");setTimeout(()=>pk.classList.add("peek"),230);const f=document.createElement("i");f.className="flash";pl.appendChild(f);setTimeout(()=>f.remove(),600);setTimeout(()=>this.reveal(),820)};
  pk.onpointerdown=e=>{down=true;pk.classList.add("tearing");tl.classList.add("hold");tl.style.transition="transform .12s";tilt(e);try{pk.setPointerCapture(e.pointerId)}catch(x){}setP(Math.max(.04,pos(e)*.3))};
  pk.onpointermove=e=>{if(!down||done)return;tilt(e);setP(pos(e));if(p>=.85)fin()};
  pk.onpointerup=pk.onpointercancel=()=>{if(!down)return;down=false;if(done)return;tl.classList.remove("hold");tl.style.transition="transform .5s";tl.style.transform="";if(p>=.4||p<.32){let v=p;const tm=setInterval(()=>{v+=.07;setP(v);if(v>=1){clearInterval(tm);fin()}},22)}}},
 reveal(){const o=this.o,pl=$("#play"),n=o.ws.length;let i=0,open=false,sq=null;const rk=k=>o.sh[k]===2?5:o.sh[k]?Math.max(4,RK[o.ws[k].r]):RK[o.ws[k].r];
  pl.innerHTML=`<i class="scRay"></i><i class="scSp"></i><div class="dots">${o.ws.map(()=>"<i></i>").join("")}</div><div class="stack" id="stk">${o.ws.map((w,k)=>`<div class="rv r${rk(k)}" data-i="${k}" style="z-index:${n-k};transform:translate(${k*5}px,${k*-5}px) rotate(${(k%3-1)*1.2}deg)"><div class="rvIn"><div class="rvF">${cardHTML(w,o.sh[k],1.2)}</div><div class="rvB"><i>${im("an")}</i><b>奶蛙单词包</b></div><div class="sqEdge"></div></div></div>`).join("")}</div><div class="hint h2" id="rvH">点一下翻开</div><div id="std"></div>`;
  const cur=()=>pl.querySelector(`.rv[data-i="${i}"]`),dots=()=>pl.querySelectorAll(".dots i").forEach((e,k)=>e.className=k<i?"y":k===i?"on":"");
  const show=async()=>{open=true;const k=i,w=o.ws[k],R=rk(k),sh=o.sh[k],el=cur();pl.classList.remove("tense");pl.classList.add("rd");$("#rvH").textContent="";
   if(S.w[w.id]&&sh>S.w[w.id][2]){S.w[w.id][2]=sh;save()}
   pl.querySelectorAll(".rays,.slam").forEach(x=>x.remove());SFX.reveal(sh===2?"FSSR":sh?"FSR":w.r);
   if(R>=3){const r=document.createElement("i");r.className="rays";r.style.setProperty("--rc",R>=5?"#bff8ff":R>=4?"#ffc93c":"#b56bff");pl.prepend(r)}
   if(R>=4){const s=document.createElement("div");s.className="slam s"+R;s.textContent=sh===2?"彩虹卡！":sh?"闪卡！":"稀有词！";pl.appendChild(s);confetti(R>=5?110:60);shake();AU.clip("laugh",.8,1,.25)}
   const st=$("#std");st.innerHTML=`<div class="stH">${spk("w","big")}<button class="spk slow" data-say="w" data-slow="1">慢速</button><span>${w.zh}</span></div>${study(w)}<button class="btn go1" id="nx">${i<n-1?"记住了，下一张":o.name==="复习闪卡包"?"收好":"开始练习"}</button>`;st.className="on";bindSay(st,w);$("#nx").onclick=next;
   setTimeout(async()=>{if(i!==k||!open)return;const go=await VO.say(w,"w",st.querySelector(".big"));if(go&&S.op.auto&&i===k&&open){await new Promise(r=>setTimeout(r,350));if(i===k&&open)VO.say(w,"e",st.querySelector('[data-say="e"]'))}},R>=4?900:380)};
  const flip=()=>{const el=cur();el.style.transform="translate(0,0)";el.classList.add("open");SFX.flip();setTimeout(show,180)};
  const setP=v=>{sq.p=Math.max(sq.p,Math.min(100,v));sq.el.style.setProperty("--p",sq.p);if(sq.p-sq.last>=7){sq.last=sq.p;SFX.rub(sq.p)}if(sq.p>=64){sq.el.classList.add("sqDone");sq.el.style.setProperty("--p",100);sq=null;SFX.flip();setTimeout(show,120)}};
  const prep=()=>{dots();const el=cur(),R=rk(i);if(R<3)return;sq={p:0,last:0,base:0,el};setTimeout(()=>{if(!sq||sq.el!==el)return;el.classList.add("omen","sq","o"+Math.min(R,5));el.style.transform="translate(0,0) scale(1.03)";pl.classList.add("tense");SFX.omen(R);$("#rvH").textContent="有好东西，按住往上慢慢搓开"},260)};
  const next=()=>{if(!open)return;VO.stop();SFX.slide();cur().classList.add("gone");pl.querySelectorAll(".rays,.slam").forEach(x=>x.remove());pl.classList.remove("rd");$("#std").className="";open=false;i++;if(i>=n){setTimeout(()=>{pl.className="";pl.innerHTML="";o.done()},260);return}cur().style.transform="translate(0,0)";$("#rvH").textContent="点一下翻开";prep()};
  const stk=$("#stk");let y0=null,mv=false;
  stk.onpointerdown=e=>{mv=false;if(sq&&sq.el.classList.contains("sq")){y0=e.clientY;try{stk.setPointerCapture(e.pointerId)}catch(x){}}};
  stk.onpointermove=e=>{if(y0===null||!sq)return;const d=(y0-e.clientY)/SC;if(d>6)mv=true;if(mv)setP(d/500*100+sq.base)};
  stk.onpointerup=stk.onpointercancel=()=>{if(sq)sq.base=sq.p;y0=null};
  stk.onclick=()=>{if(mv){mv=false;return}if(open){VO.say(o.ws[i],"w",$("#std .big"));return}if(sq){if(!sq.el.classList.contains("sq"))return;setP(sq.p+24);if(sq)sq.base=sq.p;return}if(i<n&&!cur().classList.contains("open"))flip()};prep()},
 /* ---------- 练习 ---------- */
 lesson(n){this.quiz({kind:"lv",n,title:n.u.n+" · 第 "+(n.t+1)+" 包",qs:QZ.lesson(LV[n.t].map(j=>n.u.w[j])),hp:5,again:()=>this.lesson(n)})},
 exam(n){this.quiz({kind:"ex",n,title:n.u.n+" · 单元考试",qs:QZ.exam(n.u),hp:3,again:()=>this.exam(n)})},
 review(){let ids=dueW().slice(0,10);const all=Object.keys(S.w).filter(i=>S.w[i][0]>0);if(all.length<4)return toast("先拆一包，背几个词再来");if(ids.length<8)ids=ids.concat(shuf(all.filter(i=>!ids.includes(i))).slice(0,8-ids.length));this.quiz({kind:"rv",title:"复习",qs:QZ.review(ids),hp:5,again:()=>this.review()})},
 quiz(z){this.z=z;Object.assign(z,{i:0,h:z.hp,bad:{},wr:0,cb:0,mc:0,ok:0,tot:z.qs.length,seen:{}});[...new Set(z.qs.map(q=>q.w.u.k))].forEach(k=>VO.load(k));$("#quiz").className="on";
  $("#quiz").innerHTML=`<div class="qT"><button class="x" id="qX">×</button><u><s id="qP"></s></u><div class="hp" id="qH"></div></div><div id="qB"></div><div id="qF"></div>`;
  $("#qX").onclick=()=>{SFX.ui();UI.sheet(`<div class="lvI">${im("hs")}</div><h2>现在走，这次练习不算</h2><p>词卡已经收好了，下次可以接着练。</p><button class="btn go1" id="s1">继续做题</button><button class="btn ln" id="s2">先走了</button>`,()=>{$("#s1").onclick=()=>{SFX.ui();UI.close()};$("#s2").onclick=()=>{SFX.ui();UI.close();this.end()}})};this.q()},
 end(){VO.stop();$("#quiz").className="";$("#quiz").innerHTML="";UI.refresh2()},
 hud(){const z=this.z;$("#qP").style.width=z.ok/z.tot*100+"%";$("#qH").innerHTML=I.heart+`<b>${z.h}</b>`},
 q(){const z=this.z;if(z.i>=z.qs.length)return this.win();const q=z.qs[z.i],w=q.w,B=$("#qB");let dn=false;this.hud();$("#qF").className="";
  const T={a:"听一听，是哪个词？",b:"这个词是什么意思？",c:"用英语怎么说？",d:"把句子补完整",e:"拼出这个单词",f:"把句子排好",g:"这句话是什么意思？"}[q.t];
  const ask=(h,c="")=>`<div class="ask ${c}"><div class="frg">${im(w.img)}</div><div class="bub">${h}</div></div>`;let h=`<h2>${q.re?'<i class="re">错题再来</i>':""}${T}</h2>`;
  const ops=f=>`<div class="ops">${q.op.map((x,k)=>`<button data-k="${k}">${f(x)}</button>`).join("")}</div>`;
  if(q.t==="a")h+=`<div class="lis">${spk("w","huge")}<button class="spk slow" data-say="w" data-slow="1">慢速</button></div>`+ops(x=>`<b class="en">${x.w}</b>`);
  if(q.t==="b")h+=ask(`${spk("w")}<div><b class="en">${w.w}</b><span>${w.p}</span></div>`)+ops(x=>x.zh);
  if(q.t==="c")h+=ask(`<div><b>${w.zh}</b><span>${w.pos}</span></div>`)+ops(x=>`<b class="en">${x.w}</b>`);
  if(q.t==="d")h+=ask(`<div><b class="en s">${w.ex.replace(new RegExp("\\b"+w.w+"\\b","i"),'<i class="bk" id="bk">&nbsp;</i>')}</b><span>${w.exz}</span></div>`,"w")+ops(x=>`<b class="en">${x.w}</b>`);
  if(q.t==="g")h+=ask(`${spk("s")}<div><b class="en s">${w.say}</b></div>`,"w")+ops(x=>x.sayz).replace('"ops"','"ops one"');
  if(q.t==="e")h+=ask(`${spk("w")}<div><b>${w.zh}</b><span>${w.pos}</span></div>`)+`<div class="ans e" id="an">${[...w.w].map(()=>"<i></i>").join("")}</div><div class="til e" id="ti">${q.ti.map((c,k)=>`<button data-k="${k}">${c}</button>`).join("")}</div>`;
  if(q.t==="f")h+=ask(`<div><b class="s">${w.exz}</b></div>`,"w")+`<div class="ans f" id="an"></div><div class="til f" id="ti">${q.ti.map((c,k)=>`<button data-k="${k}">${c}</button>`).join("")}</div><button class="btn go1" id="ck" disabled>检查</button>`;
  B.innerHTML=h;B.scrollTop=0;B.animate([{transform:"translateX(60px)",opacity:0},{transform:"none",opacity:1}],{duration:220,easing:"ease-out"});bindSay(B,w);
  if(q.t==="a"||q.t==="b"||q.t==="e")setTimeout(()=>{if(z.qs[z.i]===q&&!dn)VO.say(w,"w",B.querySelector(".spk"))},260);if(q.t==="g")setTimeout(()=>{if(z.qs[z.i]===q&&!dn)VO.say(w,"s",B.querySelector(".spk"))},260);
  const res=ok=>{if(dn)return;dn=true;this.judge(q,ok)};
  B.querySelectorAll(".ops button").forEach(b=>b.onclick=()=>{if(dn)return;const x=q.op[+b.dataset.k],ok=x===w;b.classList.add(ok?"ok":"no");B.querySelectorAll(".ops button").forEach(e=>{if(q.op[+e.dataset.k]===w)e.classList.add("ok");e.disabled=true});if(q.t==="d")$("#bk").textContent=w.w;res(ok)});
  if(q.t==="e"){const s=[];const dr=()=>{$("#an").innerHTML=[...w.w].map((_,k)=>`<i class="${s[k]!=null?"y":""}" data-p="${k}">${s[k]!=null?q.ti[s[k]]:""}</i>`).join("");B.querySelectorAll("#ti button").forEach(e=>e.classList.toggle("u",s.includes(+e.dataset.k)));$$("#an i").forEach(e=>e.onclick=()=>{if(dn)return;const p=+e.dataset.p;if(s[p]==null)return;s.splice(p,1);SFX.tick();dr()})};
   B.querySelectorAll("#ti button").forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(dn||s.includes(k)||s.length>=w.w.length)return;s.push(k);SFX.pop();dr();if(s.length===w.w.length){const ok=s.map(x=>q.ti[x]).join("")===w.w;$("#an").classList.add(ok?"ok":"no");res(ok)}});dr()}
  if(q.t==="f"){const s=[];const dr=()=>{$("#an").innerHTML=s.map(k=>`<button data-k="${k}">${q.ti[k]}</button>`).join("");B.querySelectorAll("#ti button").forEach(e=>e.classList.toggle("u",s.includes(+e.dataset.k)));$("#ck").disabled=s.length<1;$$("#an button").forEach(e=>e.onclick=()=>{if(dn)return;s.splice(s.indexOf(+e.dataset.k),1);SFX.tick();dr()})};
   B.querySelectorAll("#ti button").forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(dn||s.includes(k))return;s.push(k);SFX.pop();dr()});$("#ck").onclick=()=>{const ok=s.map(x=>q.ti[x]).join(" ")===q.an.join(" ");$("#an").classList.add(ok?"ok":"no");$("#ck").style.visibility="hidden";res(ok)};dr()}},
 judge(q,ok){const z=this.z,w=q.w,F=$("#qF");if(ok){z.ok++;z.cb++;z.mc=Math.max(z.mc,z.cb);AU.mel("marimba",[72,76,79,84].map(x=>x+Math.min(4,z.cb-1)),.05,.4)||SFX.coin();if(z.cb===5||z.cb===10){confetti(40);AU.clip("laugh",.7,1,.1)}}else{z.cb=0;z.wr++;z.h--;z.bad[w.id]=1;SFX.miss();shake();z.qs.push(Object.assign(QZ.make(w,q.t),{re:1}))}
  z.seen[w.id]=1;this.hud();const sen=q.t==="g",ful=q.t==="d"||q.t==="f";
  F.innerHTML=`<div class="fI">${im(ok?(z.cb>=5?"m3":"m4"):"fj")}<div><b>${ok?(z.cb>=3?`连对 ${z.cb} 题！`:pick(["答对了","漂亮","就是它"])):"正确答案"}</b><span class="en">${sen?w.say:ful?w.ex:w.w+" "+w.p}</span><span>${sen?w.sayz:ful?w.exz:w.zh}</span></div></div><button class="btn ${ok?"go1":"red"}" id="qN">${ok?"继续":z.h>0?"知道了":"看看结果"}</button>`;F.className="on "+(ok?"ok":"no");
  setTimeout(()=>{if(F.classList.contains("on")&&this.z===z)VO.say(w,sen?"s":ful?"e":"w")},ok?380:520);
  $("#qN").onclick=()=>{VO.stop();SFX.ui();if(z.h<=0)return this.fail();z.i++;this.q()}},
 fail(){const z=this.z;$("#qF").className="";$("#qB").innerHTML=`<div class="fin">${im("hs")}<h1>心用完了</h1><p>答对了 ${z.ok} / ${z.tot} 题，再来一次肯定行。</p><button class="btn go1" id="f1">再来一次</button><button class="btn ln" id="f2">先休息</button></div>`;$("#f1").onclick=()=>{SFX.ui();z.again()};$("#f2").onclick=()=>{SFX.ui();this.end()}},
 win(){const z=this.z,st=z.wr===0?3:z.wr<=2?2:1;roll_();for(const id in z.seen)grade(id,!z.bad[id]);
  const first=z.kind==="lv"?!(S.lv[z.n.id]>0):z.kind==="ex"?!(S.ex[z.n.u.k]>0):false;let xp=z.kind==="ex"?25:z.kind==="lv"?15:10,co=z.kind==="ex"?40:z.kind==="lv"?10+st*5:10;if(z.wr===0)xp+=5;if(!first&&z.kind!=="rv")co=5;let ex="";
  if(z.kind==="lv")S.lv[z.n.id]=Math.max(S.lv[z.n.id]||0,st);if(z.kind==="ex"){if(first){const c=z.n.u.w.filter(w=>S.w[w.id]&&S.w[w.id][2]<2),w=c[c.length-1];if(w){S.w[w.id][2]=2;ex=cardHTML(w,2,.62)}}S.ex[z.n.u.k]=Math.max(S.ex[z.n.u.k]||0,st)}
  S.xp+=xp;S.day.xp+=xp;if(z.wr===0)S.day.pf++;if(z.kind==="rv")S.day.rv++;earn(co);const sk=doStreak();save();CL.up();
  SFX.levelup();confetti(st===3?120:70);AU.clip("laugh",.9,1,.3);$("#qP").style.width="100%";$("#qF").className="";
  $("#qB").innerHTML=`<div class="fin">${ex?`<div class="exC">${ex}</div>`:im(st===3?"n3":"i5")}<div class="big3">${[1,2,3].map(k=>`<u class="${k<=st?"y":""}" style="--d:${k*.18}s">${I.star}</u>`).join("")}</div><h1>${z.kind==="ex"?(first?"单元通过，送你彩虹卡":"考试通过"):z.kind==="rv"?"复习完成":st===3?"一题没错！":"过关！"}</h1><div class="res"><div><b>+${xp}</b><span>经验</span></div><div><b>+${co}</b><span>奶蛙币</span></div><div><b>${z.mc}</b><span>最长连对</span></div></div>${sk?`<div class="skN">${I.fire}<b>连续打卡 ${S.st.n} 天</b></div>`:""}<p>${z.kind==="rv"?`还有 ${dueW().length} 个词等着复习`:`今天背了 ${S.day.nw} / ${lim()} 个新词`}</p><button class="btn go1" id="f1">继续</button></div>`;$("#f1").onclick=()=>{SFX.ui();UI.tab="map";this.end()}}};
roll_();if(S.st.saved){setTimeout(()=>toast(`补卡券用掉 ${S.st.saved||1} 张，连续天数保住了`),900);delete S.st.saved;save()}
UI.refresh2();CL.init();setInterval(()=>{if(S.day.d<today()){roll_();UI.refresh()}},30000);
