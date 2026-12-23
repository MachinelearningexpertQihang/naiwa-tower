/* ===================== 奶蛙人格测试 ===================== */
"use strict";
const VER="0.3.1",$=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],NQ=QS.length;
Object.assign(TR,{ph:{k:60,s:"M",b:112,a:[1,6,4,5,1,6,2,5],bb:[4,5,3,6,4,5,1,1],c:[6,4,1,5,6,4,5,5],lead:"pizzicato_strings",l2:"kalimba",arp:"marimba",g:1,v:3.1},pq:{k:57,s:"d",b:96,a:[1,4,1,4,1,4,5,1],bb:[4,1,4,5,6,4,5,5],c:[1,4,1,4,6,4,5,1],lead:"marimba",l2:"pizzicato_strings",arp:"kalimba",g:1,v:2.6},pr:{k:65,s:"M",b:88,a:[1,5,6,4,1,5,4,5],bb:[4,5,3,6,4,5,1,1],c:[6,3,4,1,2,3,4,5],lead:"kalimba",l2:"flute",arp:"orchestral_harp",g:1,v:2.9}});BGM.key=BGM.want="ph";
/* ---------- 存档：图鉴、配对过的人只增不减；最近一次结果按 rev 取新的 ---------- */
const KEY="naiwa-persona";let S={v:1,rev:0,n:0,got:{},pals:{},ml:{},last:null,vs:.9,vm:.4};
const merge=(a,b)=>{const n=Object.assign({},a,(b.rev||0)>(a.rev||0)?b:{});for(const k of["got","pals","ml"])n[k]={...a[k],...b[k]};n.n=Math.max(a.n||0,b.n||0);n.last=n.last||a.last||b.last;n.rev=Math.max(a.rev||0,b.rev||0);return n};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&o.v===1)S=merge(S,o)}catch(e){}
let CLD="wait",upT=0;const tmo=(p,ms)=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(1),ms))]),waitToy=ms=>new Promise(r=>{const t0=Date.now(),f=()=>window.toy?r(toy):Date.now()-t0>ms?r(null):setTimeout(f,120);f()});
function save(now){S.rev++;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}clearTimeout(upT);upT=setTimeout(up,now?50:2500)}
async function up(){if(CLD!=="ok")return;try{await tmo(toy.setCloudStorage({ps1:JSON.stringify(S)}),6000)}catch(e){}}
(async()=>{const t=await waitToy(5000);if(!t||!t.getCloudStorage){CLD="off";return}for(let i=0;i<3;i++)try{const r=await tmo(t.getCloudStorage(["ps1"]),6000);if(r&&r.ps1)S=merge(S,JSON.parse(r.ps1));CLD="ok";home();up();return}catch(e){await new Promise(r=>setTimeout(r,4000))}})();
const submit=async(board,score)=>{const t=await waitToy(2500);if(t&&t.submitScore)try{await t.submitScore({board,score})}catch(e){}};
let tT;const toast=t=>{const e=$("#toast");e.textContent=t;e.className="on";clearTimeout(tT);tT=setTimeout(()=>e.className="",2000)},click=()=>{AU.init();AU.k("click",.45);BGM.start()};
const show=id=>{for(const k of["home","quiz","calc","res"])$("#"+k).hidden=k!==id};
const bg=c=>{document.documentElement.style.setProperty("--c",c);document.body.style.background=c};
/* 朋友发来的配对码 */
let INV=null;try{const q=new URLSearchParams(location.search).get("p")||((/[?&#]p=(\d{20})/.exec(location.hash||"")||[])[1]);if(q)INV={code:q,...C.dec(q)};if(!INV||!INV.p)INV=null}catch(e){}
/* ---------- 主页：一群奶蛙挤在一起 ---------- */
const CR=[["m6",15,.62,0],["n1",84,.66,0],["pot",50,.6,0],["hg",33,.62,1],["v_lava",68,.64,1],["ct",10,.47,2],["dg",90,.45,2],["nw",50,.6,3],["ck",28,.4,4],["xsr",72,.42,4],["eg",50,.27,5]];
$("#crowd").innerHTML=CR.map(([i,x,h,z],n)=>`<img src="img/${i}.webp" alt="" style="left:${x}%;height:${h*100}%;z-index:${z};bottom:${[30,24,16,6,-3,-5][z]}%;animation-delay:${-n*.7}s">`).join("");
function home(){$("#hs").textContent=INV?`有只${INV.p.n}在等你。测完看看你俩合不合`:"三十六道题，按第一反应点，别想太久";$("#hGo").textContent=CUR?`接着答，还剩 ${NQ-CUR.a.length} 题`:S.n?"再测一次":"开始";$("#hLa").hidden=!S.last;const v=$("#hIv");v.hidden=!(INV&&S.last);v.textContent=INV?`看我和${INV.p.n}合不合`:"";$("#hM").classList.toggle("dot",MAILS.some(m=>!S.ml[m.id]))}
function toHome(){show("home");bg("#ffc91f");BGM.set("ph");home()}
/* ---------- 出题顺序：两题问同一件事的隔开 18 题；选项顺序也打乱（固定的，返回上一题不会变） ---------- */
const ORD=(()=>{const o=[],D=18,st=Array.from({length:D},(_,i)=>i*5%D);for(let r=0;r<2;r++)st.forEach((d,i)=>{const k=DIM[d][0],w=(i+r)%2?"里":"外";o.push(QS.findIndex(q=>q[0]===k&&q[1]===w))});return o})();
const PM=[[0,1,2],[2,1,0],[1,0,2],[2,0,1],[0,2,1],[1,2,0]],GC=["#ffc91f","#ffa3b8","#93d46f","#86bdff","#ff9a66","#bda6ff"];
const QF=["nw","ct","dg","hr","ck","eg","ms","sna","an","m6","n1","n2","pot","gb","m5","xsr","n3","hg","kn","mg","v_lava","m4","xs","timefrog"];
/* CUR：答到一半退出，回来接着答 */
let CUR=null;try{CUR=JSON.parse(localStorage.getItem(KEY+"-cur"))}catch(e){}const keep=()=>{try{CUR?localStorage.setItem(KEY+"-cur",JSON.stringify(CUR)):localStorage.removeItem(KEY+"-cur")}catch(e){}};
let lock=0,t0=0,ASK=null;
function start(){const go=()=>{if(!CUR)CUR={a:[],p:[],ms:0};keep();ASK=null;show("quiz");BGM.set("pq");put(1)};if(S.n>=1&&!CUR&&window.FOLLOW_GATE)FOLLOW_GATE({title:"关注主播，接着测",desc:"第一次免费～<br>关注 {who}，<br>想测几次测几次！",noTxt:"先不测了",ok:go,no(){}});else go()}
function put(first){const n=ASK?ASK.i:CUR.a.length,q=$("#qC"),f=$("#qF"),fill=()=>{let t,o,h;if(ASK){const k=ASK.q[n];t=k.t;o=k.o.map(v=>v.x);h=`加问 ${n+1} / 3，你卡在几只奶蛙中间了`}else{const k=QS[ORD[n]],m=PM[n*7%6];t=k[2];o=m.map(j=>k[3+j][0]);h=`${n+1} / ${NQ}`}
  $("#qT").textContent=h;$("#qC h2").textContent=t;$("#qO").innerHTML=o.map(v=>`<button></button>`).join("");$$("#qO button").forEach((b,i)=>{b.textContent=ASK?`「${o[i]}」`:o[i];b.onclick=()=>ans(i,b)});
  $("#qP").innerHTML=`<i style="width:${ASK?100:n/NQ*100}%"></i>`;$("#qB").disabled=!ASK&&!n||!!ASK;const g=ASK?"#ffc91f":GC[DIM.find(d=>d[0]===QS[ORD[n]][0])[1]];$("#quiz").style.background=g;bg(g);f.src=`img/${ASK?PS[ASK.q[0].o[n].i].id:QF[n*7%24]}.webp`;f.className="dn";q.className="i";void q.offsetWidth;q.className="";f.className="";t0=Date.now();lock=0;
  /* 下一题的图先读好 */if(!ASK&&n<NQ-1)new Image().src=`img/${QF[(n+1)*7%24]}.webp`};
 if(first)return fill();q.className="o";setTimeout(fill,150)}
const SCL=[0,2,4,7,9];
function ans(i,b){if(lock)return;lock=1;AU.init();BGM.start();b.className="on";$("#qF").className="h";const n=ASK?ASK.i:CUR.a.length;AU.note("marimba",60+SCL[n%5]+12*(n/5%3|0),0,1.3,AU.sfx);
 if(ASK){ASK.pk.push(ASK.q[n].o[i].i);ASK.i++;return setTimeout(()=>ASK.i<3?put():finish(ASK.f,ASK.pk),330)}
 CUR.a.push(QS[ORD[n]][3+PM[n*7%6][i]][1]);CUR.p.push(i);CUR.ms+=Math.min(60000,Date.now()-t0);keep();
 setTimeout(()=>{if(CUR.a.length<NQ){if(CUR.a.length===18)toast("一半了，后面更狠");return put()}const r=calc();if(!r.h&&C.need(r.f)){ASK={i:0,pk:[],q:C.asks(r.f),f:r.f};return put()}finish(r.f,[])},300)}
const byQ=()=>{const a=[];ORD.forEach((q,i)=>a[q]=CUR.a[i]);return a};
function calc(){const a=byQ(),v=C.vec(a),f=C.fit(v.k);return{a,v,f,h:C.hidden(a,{pos:CUR.p,ms:CUR.ms},v,f)}}
$("#qB").onclick=()=>{if(lock||ASK||!CUR.a.length)return;click();CUR.a.pop();CUR.p.pop();keep();put()};
$("#qX").onclick=()=>{click();if(ASK){ASK=null;CUR.a.pop();CUR.p.pop();keep()}toHome();toast("答到哪了都记着，随时回来接着答")};
/* ---------- 出结果 ---------- */
function finish(f,pk){const r=calc(),g=C.settle(f,pk),id=r.h||g[0].id;S.last={a:r.a,id,pc:C.pct(g[0].m),nx:g.filter(x=>x.id!==id).slice(0,2).map(x=>x.id)};S.n++;const nw=!S.got[id];S.got[id]=S.got[id]||Date.now();CUR=null;ASK=null;keep();save(1);submit(1,Object.keys(S.got).length);
 show("calc");$("#calc").style.background="";bg("#fff");const im=$("#calc img"),L=[...QF].sort(()=>Math.random()-.5);let i=0,d=70;new Image().src=`img/${id}.webp`;AU.play("k_whoosh0",.4);
 const st=()=>{im.src=`img/${L[i%24]}.webp`;AU.play("k_tick0",.5,1+i*.02);i++;d*=1.115;if(d<430)setTimeout(st,d);else setTimeout(()=>{result(S.last,nw);AU.play("k_boomx1",.5,1.2);AU.play(id==="an"?"andi":["laugh1","laugh2","laugh3"][Math.random()*3|0],.9);BGM.set("pr")},420)};st()}
const P=id=>C.ALL.find(p=>p.id===id),esc=s=>String(s==null?"":s).replace(/[<>&"]/g,"");
const qa=(a,i)=>`<b>${QS[i][2]}</b>你选了：${QS[i].slice(3).find(o=>o[1]===a[i])[0]}`,qi=(d,w)=>QS.findIndex(q=>q[0]===d&&q[1]===w);
function result(L){const p=P(L.id),v=C.vec(L.a);show("res");bg(p.c);const R=$("#res");R.scrollTop=0;
 const wy=p.hid?null:C.why(p,v.k).map(d=>{const i=qi(d,"里"),j=qi(d,"外"),t=p.k[d]-2;return(L.a[i]-2)*t>0?i:j}),fc=C.faces(v).slice(0,3),FT=C.fights(v.k),FB=[p.id];
 R.innerHTML=`<div class="po"><div class="tp"><button id="rH">主页</button><button id="rA">再测一次</button></div><small>你是</small><h1${p.n.length>5?` style="font-size:min(13.4vw,72px)"`:""}>${p.n}</h1><h2>${p.t}${p.hid?"（隐藏款）":`　${L.pc}% 像`}</h2><img src="img/${p.id}.webp" alt="${p.n}"></div>
 <div class="on1"><h2>${p.one}</h2></div><div class="bd">
 ${INV?`<button class="go" id="rI" style="margin-top:18px">看我和${INV.p.n}合不合</button>`:""}
 <p style="margin-top:14px">${p.a}</p><p>${p.b}</p><p>${p.d}</p>
 <h3>你的口头禅</h3><div class="qs">${p.say.map(t=>`<span>「${t}」</span>`).join("")}</div><h3>翻翻你的手机</h3><ul class="ph">${p.ph.map(t=>`<li>${t}</li>`).join("")}</ul>${p.fear?`<h3>你最怕听到的话</h3><p>「${p.fear}」</p><h3>朋友在背后怎么说你</h3><p>「${p.roast}」</p>`:""}
 ${FT.length?`<h3>你身上互相打架的地方</h3><p class="sb">这几条是按你自己的答案拼的，和你同一只的人看到的不一样。</p>${FT.map(c=>`<div class="ft1"><b>${c[4]}</b><p>${c[5]}</p></div>`).join("")}`:""}
 <h3>换个场合，你是另一只</h3>${[[1,"喜欢一个人的时候"],[2,"和朋友在一起"],[3,"上班上学"],[4,"扛不住的时候"]].map(([g,t])=>{const q=P(C.facet(v.k,g,FB));FB.push(q.id);return`<button class="fc" data-p="${q.id}"><img src="img/${q.id}.webp" alt="" style="background:${q.c}"><span><small>${t}</small><b>${q.n}</b>${q.one}</span></button>`}).join("")}
 <h3>你喜欢一个人的时候</h3><p>${p.love}</p><h3>你也有反常的时候</h3><p>${p.flip}</p>
 <h3>怎么看出来的</h3>${wy?wy.map(i=>`<div class="wy">${qa(L.a,i)}</div>`).join(""):`<p>${p.how}。</p>`}
 ${fc.length?`<h3>你做的，和你想的</h3><p>同一件事我们问了你两遍，一遍问你会怎么做，一遍问你心里怎么想。这${["","一","两","三"][fc.length]}件事，两遍对不上：</p>${fc.map(d=>`<div class="wy"><b>${DIM.find(x=>x[0]===d)[2]}</b><i>做</i>${QS[qi(d,"外")][2]}${ot(L.a,qi(d,"外"))}<br><i>想</i>${QS[qi(d,"里")][2]}${ot(L.a,qi(d,"里"))}</div>`).join("")}`:""}
 <h3>十八项，一项一项看</h3>${GRP.map((g,i)=>`<div class="dm"><h4>${g}</h4>${DIM.filter(d=>d[1]===i).map(d=>{const k=v.k[d[0]];return`<div><em><b>${d[2]}</b><s><i style="width:${8+(k-1)*46}%"></i></s></em><p>${k<1.9?d[3]:k>2.1?d[4]:Math.abs(v.o[d[0]]-v.n[d[0]])===2?"做的是一套，想的是另一套。":"看情况，两边都有一点。"}</p></div>`}).join("")}</div>`).join("")}
 ${p.hid?"":`<h3>你和谁</h3><div class="pr">${[[p.best,"最合得来"],[p.worst,"最容易吵起来"]].map(([i,t])=>`<button data-p="${i}" style="background:${P(i).c}"><img src="img/${i}.webp" alt=""><small>${t}</small>${P(i).n}</button>`).join("")}</div><p class="sb" style="margin-top:14px">你身上还有一点${L.nx.map(i=>P(i).n+"（"+P(i).t+"）").join("和")}。</p>`}
 <div class="tip"><b>${p.tip}</b></div><p class="sb" style="margin-top:22px">仅供娱乐，不是心理诊断。过几个月再测，可能就是另一只了。</p></div>
 <div class="ft"><div><button class="go w" id="rP">存成图片</button><button class="go" id="rF">叫朋友来对一对</button></div></div>`;
 $("#rH").onclick=()=>{click();toHome()};$("#rA").onclick=()=>{click();start()};$("#rP").onclick=()=>{click();pic()};$("#rF").onclick=()=>{click();friend()};if($("#rI"))$("#rI").onclick=()=>{click();duo(INV)};$$(".pr button,.fc").forEach(b=>b.onclick=()=>{click();card(b.dataset.p)})}
const ot=(a,i)=>`　<b style="display:inline">${QS[i].slice(3).find(o=>o[1]===a[i])[0]}</b>`;
/* ---------- 分享 ---------- */
const mine=()=>C.enc(S.last.id,C.vec(S.last.a).k);let QRC={};
async function qr(){const code=mine(),path="index.html?p="+code;if(QRC[code])return QRC[code];const o={code,path,url:"",b:null};const t=await waitToy(1500);if(t&&t.getQrCode)try{const r=await tmo(t.getQrCode({path,size:320}),6000);o.url=r&&r.url||"";o.b=r&&r.base64||null;if(o.b)QRC[code]=o}catch(e){}return o}
async function pic(){panel("存成图片","<p>正在画……</p>");const q=await qr(),u=await PIC.draw(P(S.last.id),S.last.pc,q.b,C.fights(C.vec(S.last.a).k,3).map(c=>c[4]));if($("#pan").hidden)return;$("#pB").innerHTML=`<img class="im" src="${u}" alt="我的结果"><button class="go" id="sv">存到相册</button><p class="sb">存不了的话，长按图片保存，或者直接截图。</p>`;
 $("#sv").onclick=async()=>{click();try{if(window.toy&&toy.saveImageToAlbum){await toy.saveImageToAlbum({base64Data:u,hintMsg:"把结果存到相册"});return toast("存好了")}throw 0}catch(e){try{const a=document.createElement("a");a.href=u;a.download="奶蛙人格.jpg";a.click()}catch(e){}toast("没存上的话，长按图片保存")}}}
async function friend(){panel("叫朋友来对一对",`<p>朋友从你的链接进来，测完就能看到你俩哪里合得来、哪件事最容易吵起来。</p><button class="go" id="sh">发给朋友</button><div id="qx"></div><h3>他已经测过了？</h3><p>让他在这一页把配对码发给你，粘到这里。</p><input id="ci" inputmode="numeric" maxlength="24" placeholder="20 位数字" style="width:100%;padding:13px 16px;border:0;border-radius:14px;background:#f4f2ee;font:inherit;-webkit-user-select:auto;user-select:auto"><button class="go w" id="cg" style="background:#ffe48a">看结果</button><p class="sb">你的配对码：<span style="-webkit-user-select:all;user-select:all">${mine()}</span></p>`);
 $("#cg").onclick=()=>{click();const c=($("#ci").value.match(/\d/g)||[]).join(""),d=C.dec(c);d?duo({code:c,...d}):toast("配对码不对，再看看")};
 let q=null;const pq=qr().then(r=>{q=r;if(r.b&&$("#qx"))$("#qx").innerHTML=`<img class="qr" src="${/^data:/.test(r.b)?r.b:"data:image/png;base64,"+r.b}" alt="二维码"><p style="text-align:center">或者让他扫这个</p>`});
 $("#sh").onclick=async()=>{click();try{if(window.toy&&toy.isSupport&&await toy.isSupport("share")){await toy.share({path:"index.html?p="+mine()});return}}catch(e){}await pq;const tx=`我测出来是${P(S.last.id).n}（${P(S.last.id).t}），你来测测，看我俩合不合`;try{await navigator.clipboard.writeText(q&&q.url?tx+" "+q.url:tx+"。B站 搜「奶蛙人格测试」，配对码 "+mine());toast("复制好了，去发给他")}catch(e){toast("截个图，让他扫码进来")}}}
/* 两个人合不合 */
function duo(o){const L=S.last,a=C.vec(L.a).k,me=P(L.id),r=C.pair(a,o.k),x=r.pct;if(o.code!==mine()&&!S.pals[o.code]){S.pals[o.code]=1;save(1);submit(2,Object.keys(S.pals).length)}
 const sp=me.best===o.p.id?`${me.n}碰上${o.p.n}，本来就是最合得来的一对。`:me.worst===o.p.id?`${me.n}碰上${o.p.n}，出了名的容易吵。能处到现在，不容易。`:me.id===o.p.id?"两只一样的。优点一样，毛病也一样，谁也别说谁。":x>=80?"想的都差不多，省了很多解释。":x>=62?"大方向一样，小事上会互相看不惯。":x>=45?"经常听不懂对方在气什么，但聊起来有意思。":"完全两种人。能玩到一起，说明是真喜欢对方。";
 const hi=(d,k)=>DIM.find(q=>q[0]===d)[k[d]>2?4:3].replace(/^你(?!俩)/,"");
 panel("你俩合不合",`<div class="vs"><div><img src="img/${me.id}.webp" alt=""><b>${me.n}</b><small>你</small></div><strong>${x}%</strong><div><img src="img/${o.p.id}.webp" alt=""><b>${o.p.n}</b><small>他</small></div></div><p>${sp}</p>
 ${r.diff.length?`<h3>最容易为这个吵</h3><ul>${r.diff.slice(0,3).map(d=>`<li>${DIM[d.i][2]}：${DIM[d.i][5]}。</li>`).join("")}</ul>`:""}${r.same.length?`<h3>这几件事你俩一模一样</h3><ul>${r.same.slice(0,3).map(d=>`<li>${DIM[d.i][2]}：${hi(d.d,a)}</li>`).join("")}</ul>`:""}
 <button class="go w" id="dc" style="background:${o.p.c}">看看${o.p.n}是什么样的</button>`);$("#dc").onclick=()=>{click();card(o.p.id,()=>duo(o))};AU.play(x>=62?"laugh2":"gaga",.7)}
/* ---------- 图鉴 ---------- */
function card(id,b){const p=P(id);panel(`${p.n}　${p.t}`,`<div style="background:${p.c};border-radius:20px;padding:14px 0 0;text-align:center"><img src="img/${p.id}.webp" alt="" style="height:170px;max-width:90%;object-fit:contain;display:block;margin:auto"></div><h3 style="font-size:22px;line-height:1.5">${p.one}</h3><p>${p.a}</p><p>${p.b}</p><p>${p.d}</p><h3>喜欢一个人的时候</h3><p>${p.love}</p><h3>反常的时候</h3><p>${p.flip}</p><h3>口头禅</h3><div class="qs">${p.say.map(t=>`<span>「${t}」</span>`).join("")}</div><h3>手机里有</h3><ul class="ph">${p.ph.map(t=>`<li>${t}</li>`).join("")}</ul>`,b)}
function book(){const L=[...PS,...Object.values(HD)],n=Object.keys(S.got).length;panel("图鉴",`<p>一共 29 只，你测到过 ${n} 只。最后 5 只是隐藏款，测到了才能看。</p><div class="gd">${L.map(p=>{const g=S.got[p.id],u=p.hid&&!g;return`<button data-i="${p.id}" class="${g?"got":""}${u?" un":""}" ${u?"":`style="background:${p.c}"`}><img src="img/${p.id}.webp" alt="">${u?"？？？":p.n}<small>${u?"隐藏款":p.t}</small></button>`}).join("")}</div>`);$$(".gd button").forEach(b=>b.onclick=()=>{click();if(b.classList.contains("un"))return toast("得测到它才能看");card(b.dataset.i,book)})}
/* ---------- 面板、信箱、榜 ---------- */
let bk=null;const panel=(t,h,b)=>{bk=b||null;$("#pT").textContent=t;$("#pB").innerHTML=h;$("#pB").scrollTop=0;$("#pan").hidden=false};const shut=()=>{click();if(bk)return bk();$("#pan").hidden=true;home()};$("#pX").onclick=shut;$("#pan").onclick=e=>{if(e.target.id==="pan"){bk=null;shut()}};
const MAILS=[{id:"a",t:"欢迎来测你是哪只奶蛙",d:"0.1 版",b:["你好呀，我们是<b>龙井茉莉</b>和<b>乔乔</b>。","36 道题，一半问你会怎么做，一半问你心里怎么想。两边对不上，结果里会告诉你。","一共 24 只奶蛙，外加 5 只隐藏款。答到一半退出去也没事，回来接着答。","哪句说得特别准，或者特别不准，留言告诉我们，我们改。"]}];
function mail(i){if(i==null){panel("信箱",MAILS.map((m,q)=>`<button class="ml${S.ml[m.id]?"":" dot"}" data-i="${q}">${m.t}<small>${m.d}</small></button>`).join(""));return $$(".ml").forEach(e=>e.onclick=()=>{click();mail(+e.dataset.i)})}const m=MAILS[i];S.ml[m.id]=1;save();panel(m.t,m.b.map(p=>`<p>${p}</p>`).join("")+"<p>奶蛙工作室</p>",()=>mail())}
async function rank(t=0){const D=[["测到的奶蛙",1,"只"],["对过的朋友",2,"个"]][t];panel("排行榜",`<div class="tb"><button>测到的奶蛙</button><button>对过的朋友</button></div><p id="my"></p><div id="rl"><p>正在读取……</p></div>`);$$(".tb button").forEach((b,i)=>{b.className=i===t?"on":"";b.onclick=()=>{click();rank(i)}});const L=$("#rl"),T=await waitToy(2500);if(!T||!T.getRankList){L.innerHTML="<p>在 B站 里打开才能看排行榜</p>";return}
 try{const r=await tmo(T.getRankList({board:D[1],period:"all",limit:50}),6000);if(!L.isConnected)return;L.innerHTML=(r||[]).map(x=>`<div class="rk"><i>${x.rank}</i><img referrerpolicy="no-referrer" src="${esc(x.avatar).replace(/^\/\//,"https://")}" alt=""><b>${esc(x.nickname)}</b><span>${x.score} ${D[2]}</span></div>`).join("")||"<p>还没有人上榜，你来当第一个</p>";const q=await tmo(T.getMyRank({board:D[1],period:"all"}),5000);if(L.isConnected)$("#my").textContent=q&&q.ranked?`我排第 ${q.rank} 名，${q.score} ${D[2]}`:"我还没上榜"}catch(e){if(L.isConnected)L.innerHTML="<p>没读到，过一会儿再试</p>"}}
$("#hGo").onclick=()=>{click();start()};$("#hLa").onclick=()=>{click();result(S.last);BGM.set("pr")};$("#hIv").onclick=()=>{click();duo(INV)};$("#hB").onclick=()=>{click();book()};$("#hM").onclick=()=>{click();mail()};$("#hR").onclick=()=>{click();rank()};
$("#hZ").onclick=()=>{click();panel("请作者喝杯奶茶",`<div class="zn"><p>喜欢的话，给我们加点糖。<br>不赞赏也完全不影响玩。</p><img src="img/zanshang.jpg" alt="赞赏码"><p>截图后用微信「扫一扫」，从相册里选这张图</p></div>`)};
$("#hS").onclick=()=>{click();panel("声音",`<label class="sl">音乐<input type="range" max="100" id="vm" value="${S.vm*100}"></label><label class="sl">音效<input type="range" max="100" id="vs" value="${S.vs*100}"></label><button class="go" id="ad">安迪！</button>`);$("#vm").oninput=$("#vs").oninput=()=>{S.vm=$("#vm").value/100;S.vs=$("#vs").value/100;AU.vol(S.vs,S.vm);save()};$("#ad").onclick=()=>{AU.init();AU.play("andi",1)}};
const rs=()=>{if(window.SAFE)SAFE()};addEventListener("resize",rs);rs();AU.vS=S.vs;AU.vM=S.vm;$("#ver").textContent="奶蛙工作室　v"+VER;toHome();
document.addEventListener("visibilitychange",()=>{if(document.hidden){BGM.stop();up()}else BGM.start()});addEventListener("pointerup",()=>{AU.init();BGM.start()},true);
