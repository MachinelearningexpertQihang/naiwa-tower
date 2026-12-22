/* ===================== 奶蛙跳动 · 上下滑着刷，滑到就能玩 ===================== */
const VER="0.3.0",MID="411229659",$=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],feed=$("#feed"),BY=Object.fromEntries(LIST.map(g=>[g.id,g]));
const I={heart:'<svg viewBox="0 0 24 24"><path d="M12 21C5.5 15.6 2 12.3 2 8.2 2 5.2 4.3 3 7.1 3c1.900 0 3.700 1 4.900 2.700C13.200 4 15 3 16.900 3 19.700 3 22 5.200 22 8.200c0 4.100-3.500 7.400-10 12.800z"/></svg>',star:'<svg viewBox="0 0 24 24"><path d="M12 1.800l3 6.500 7.100.9-5.200 4.900 1.300 7L12 17.700 5.800 21.100l1.300-7L1.900 9.200 9 8.300z"/></svg>',share:'<svg viewBox="0 0 24 24"><path d="M13.500 4v4.300C6.500 9.200 3 13.900 2 20c2.800-4 6.300-5.800 11.500-5.900v4.400L22.500 11z"/></svg>',play:'<svg viewBox="0 0 24 24"><path d="M6 3.500v17a1 1 0 0 0 1.500.9l14-8.500a1 1 0 0 0 0-1.800l-14-8.500A1 1 0 0 0 6 3.500z"/></svg>',find:'<svg viewBox="0 0 24 24"><path d="M10.500 3a7.500 7.500 0 1 0 4.600 13.400l4.800 4.800 1.600-1.600-4.800-4.800A7.500 7.500 0 0 0 10.500 3zm0 2.300a5.200 5.200 0 1 1 0 10.400 5.200 5.200 0 0 1 0-10.400z"/></svg>',on:'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9zm12.500-1.500v9a5 5 0 0 0 0-9zm0-4.300v2.200a7 7 0 0 1 0 13.200v2.200a9.100 9.100 0 0 0 0-17.600z"/></svg>',off:'<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9zm18.500.900-1.400-1.400-2.300 2.300-2.300-2.300-1.400 1.400 2.300 2.300-2.300 2.300 1.400 1.400 2.300-2.300 2.300 2.300 1.400-1.400-2.300-2.300z"/></svg>'};
/* ---------- 存档：喜欢、收藏、玩过；云端只合并不覆盖 ---------- */
const K="naiwa-jump";let S={v:1,lk:{},fv:{},pl:{},seen:0,snd:1,t:0,ml:0};try{const o=JSON.parse(localStorage.getItem(K));if(o&&o.v===1)S={...S,...o}}catch(e){}
let dirty=0;const save=()=>{S.t=Date.now();dirty=1;try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
/* 每一项记「时间，正数是开、负数是关」，两台手机谁后点听谁的 */
const on=(m,id)=>(m[id]||0)>0,flip=(m,id)=>{m[id]=on(m,id)?-Date.now():Date.now();save();return on(m,id)},mg=(a,b)=>{const o={...a};for(const k in b)if(Math.abs(b[k])>Math.abs(o[k]||0))o[k]=b[k];return o};
const IMG=(g,s)=>(g.p[0]==="~"?"https://i0.hdslb.com/bfs/static/toy/app/"+g.p.slice(1):g.p)+"@"+s+"_1c.webp",num=c=>c>=1e4?(c/1e4).toFixed(c>=1e6?0:1).replace(/\.0$/,"")+"万":""+c;
const waitToy=(ms=8000)=>new Promise(r=>{const a=Date.now(),f=()=>window.toy?r(window.toy):Date.now()-a>ms?r(null):setTimeout(f,120);f()}),played=()=>Object.keys(S.pl).filter(k=>BY[k]).length;
let cloud=0,sent=-1;async function up(){if(!cloud||!dirty)return;dirty=0;try{await toy.setCloudStorage({jump_s:JSON.stringify(S)});const n=played();if(n>0&&n!==sent){await toy.submitScore({board:1,score:n});sent=n}}catch(e){dirty=1}}
(async()=>{const t=await waitToy(20000);if(!t||!t.getCloudStorage)return;for(let i=0;i<3;i++)try{const r=await t.getCloudStorage(["jump_s"]);let c=null;try{c=JSON.parse(r&&r.jump_s)}catch(e){}if(c&&c.v===1){S.lk=mg(S.lk,c.lk||{});S.fv=mg(S.fv,c.fv||{});S.pl=mg(S.pl,c.pl||{});S.seen=Math.max(S.seen,c.seen||0);S.ml=Math.max(S.ml,c.ml||0);save();P.forEach(marks)}cloud=1;up();setInterval(up,20000);break}catch(e){await new Promise(r=>setTimeout(r,3000))}})();
addEventListener("pagehide",()=>up());
/* ---------- 声音 ---------- */
/* 我们自己的声音走 audio.js；框里游戏的声音：刷的时候按住不响，进去玩才放出来 */
const voice=k=>{AU.init();AU.play(k,1)},snd=()=>{AU.on=!!S.snd;AU.vol(S.snd?.9:0,S.snd?.42:0)};
/* 手机上点到谁谁才能出声，点的是我们的壳，所以在同一下手势里替框里的游戏把声音打开（同一个域名，够得着） */
function kid(m=L){try{const w=m&&m.f.contentWindow;return w&&w.document&&w.location.href.startsWith("http")?w:null}catch(e){return null}}
function hook(me){let n=0;const iv=setInterval(()=>{if(me.dead||++n>900)return clearInterval(iv);const w=kid(me);if(!w||w.__jw)return;clearInterval(iv);w.__jw=1;const J=w.__jc=[],M=w.__jm=[];const Z=w.__jz=new Map(),R0=w.requestAnimationFrame.bind(w),C0=w.cancelAnimationFrame.bind(w);let zi=-1;/* 先装好的下一款冻住，不抢性能 */w.requestAnimationFrame=f=>{if(me.ice){Z.set(--zi,f);return zi}return R0(f)};w.cancelAnimationFrame=i=>i<0?Z.delete(i):C0(i);w.__jr=()=>{const q=[...Z.values()];Z.clear();q.forEach(f=>R0(f))};
 try{if(w.navigator.audioSession)w.navigator.audioSession.type="playback"}catch(e){}
 for(const k of["AudioContext","webkitAudioContext"])try{const O=w[k];if(!O)continue;w[k]=new w.Proxy(O,{construct(t,a){const c=new t(...a),r=c.resume.bind(c),q=c.suspend.bind(c),o={c,r,q};J.push(o);c.resume=()=>PLAY&&L===me&&S.snd?r():w.Promise.resolve();if(!(PLAY&&S.snd))q().catch(()=>{});return c}})}catch(e){}
 try{const P0=w.HTMLMediaElement.prototype,pl=P0.play;P0.play=function(){if(!M.includes(this))M.push(this);if(!(PLAY&&S.snd))this.muted=true,this.__jt=1;return pl.call(this)}}catch(e){}},12)}
function kidSnd(on,poke){const w=kid();if(!w||!w.__jw)return;on=on&&S.snd;for(const o of w.__jc){try{o.r().then(()=>{if(!on||!PLAY)o.q()}).catch(()=>{})}catch(e){}}for(const m of w.__jm||[])if(on&&m.__jt){m.muted=false;m.__jt=0}else if(!on&&!m.muted){m.muted=true;m.__jt=1}
 if(on&&poke){const d=w.document.documentElement;for(const k of["pointerdown","pointerup","touchend","click"])try{d.dispatchEvent(new w.Event(k,{bubbles:true}))}catch(e){}}}
addEventListener("pointerup",()=>{snd();AU.init();BGM.start();$("#tapsnd")&&$("#tapsnd").remove();if(!PLAY)kidSnd(0)},true);
let lkN=0,lkT=0;const love=()=>{const n=Date.now();lkN=n-lkT<1600?lkN+1:1;lkT=n;AU.pop(480+Math.min(lkN,8)*70);if(lkN===5||lkN>5&&lkN%4===0)laugh()};
const laugh=()=>voice("laugh"+(1+Math.random()*3|0));
let tT;const toast=t=>{const e=$("#toast");e.textContent=t;e.className="on";clearTimeout(tT);tT=setTimeout(()=>e.className="",2200)};
/* ---------- 一屏一屏：三块来回用；真游戏同一时间只装一个，手机才扛得住 ---------- */
const P=[0,1,2].map(()=>{const s=document.createElement("section");s.className="s";s.innerHTML='<div class="bg"></div><div class="cv"><img alt="" referrerpolicy="no-referrer"><i></i></div><div class="gm"></div><div class="inf"></div><div class="act"></div>';feed.appendChild(s);return{s,i:null,g:null}});
let tab="all",Q=[],cur=0,y=0,H=1,user=0,raf=0;
const pool=t=>LIST.filter(g=>t==="all"||(t==="me"?g.me:!g.me));
/* 玩的人多的更容易排前面，但冷门的也刷得到；没玩过的优先 */
function shuf(a){return a.map(g=>[Math.log10(g.c+30)*.55+(g.me?.8:0)-(S.pl[g.id]?1.2:0)+Math.random()*2.6,g]).sort((x,z)=>z[0]-x[0]).map(q=>q[1])}
/* 往下永远有：放完一轮再洗一轮，别和刚看过的挨着 */
function need(i){while(Q.length<=i+2){let a=shuf(pool(tab));const l=Q.slice(-3).map(g=>g.id);if(a.length>6)a=[...a.filter(g=>!l.includes(g.id)),...a.filter(g=>l.includes(g.id))];Q.push(...a)}}
const slot=i=>P[((i%3)+3)%3];
function marks(o){if(!o.g)return;const l=o.s.querySelector(".lk"),f=o.s.querySelector(".fv");if(!l)return;l.classList.toggle("y",on(S.lk,o.g.id));f.classList.toggle("y",on(S.fv,o.g.id));o.s.querySelector(".av").classList.toggle("y",!!(o.g.me&&FOL))}
function fill(i){const o=slot(i);if(i<0){o.s.style.display="none";o.i=i;o.g=null;return}o.s.style.display="";const g=Q[i];if(o.i===i&&o.g===g)return;o.i=i;o.g=g;const s=o.s;s.className="s";s.querySelector(".gm").innerHTML="";
 s.querySelector(".bg").style.backgroundImage=`url(${IMG(g,"48w_36h")})`;const im=s.querySelector(".cv img");im.removeAttribute("src");im.src=IMG(g,"672w_504h");
 s.querySelector(".inf").innerHTML=`<h3></h3><div class="by"></div>${g.d?`<p>${g.d}</p>`:""}<div class="tg">${g.t.map(t=>"#"+t).join(" ")}<span>${num(g.c)} 次游玩</span></div><button class="play">${I.play}<b>${g.o?"进原版玩":"开始玩"}</b></button>`;s.querySelector("h3").textContent=g.n;s.querySelector(".by").textContent="@"+g.a;
 s.querySelector(".act").innerHTML=`<button class="av" aria-label="看作者"><i></i><b>+</b></button><button class="lk">${I.heart}喜欢</button><button class="fv">${I.star}收藏</button><button class="sh">${I.share}分享</button>`;const av=s.querySelector(".av i");if(g.me)av.innerHTML='<img src="img/logo.webp" alt="">';else av.textContent=(g.a.match(/[\p{L}\p{N}]/u)||["蛙"])[0];marks(o)}
const put=()=>P.forEach(o=>{if(o.i!=null)o.s.style.transform=`translate3d(0,${(o.i-cur)*H+y}px,0)`});
/* ---------- 真游戏：停下来半秒就装进框里。用 B站 自己的网址，它会转到这款游戏的最新版 ----------
   框里拿不到登录身份，云存档和排行榜用不了，所以留「进原版」 */
let L=null,N=null,LT=0,NT=0,PLAY=0;
function drop(m){if(!m)return;m.dead=1;clearTimeout(m.t);clearTimeout(m.z);m.f.remove();m.o.s.classList.remove("ld","ok","bad")}
function kill(){clearTimeout(LT);drop(L);L=null}
function killN(){clearTimeout(NT);drop(N);N=null}
const LOW=(navigator.deviceMemory||4)<3;
function live(){const o=slot(cur),want=$("#page").hidden&&o.g&&!o.g.o;if(L&&L.g===o.g&&L.i===cur&&want)return;clearTimeout(LT);drop(L);L=null;
 if(want&&N&&N.g===o.g&&N.i===cur){L=N;N=null;clearTimeout(L.z);L.ice=0;const w=kid();if(w&&w.__jr)w.__jr();if(!L.ok)o.s.classList.add("ld");ahead();return}
 killN();if(!want)return;LT=setTimeout(()=>{mk(o);ahead()},PLAY?0:160)}
/* 当前这款装好了，再去装下一款（同时最多两款；玩的时候不装，把内存让给正在玩的） */
function ahead(){clearTimeout(NT);if(LOW||PLAY)return;NT=setTimeout(()=>{if(!L||PLAY||N||document.hidden)return;if(!L.ok&&Date.now()-L.at<6000)return ahead();const o=slot(cur+1);if(!o.g||o.g.o||o.i!==cur+1)return;N=build(o,1)},L&&L.ok?350:500)}
function mk(o){drop(L);L=build(o,0)}
function build(o,pre){const f=document.createElement("iframe"),me={o,g:o.g,i:o.i,f,ok:0,t:0,at:Date.now(),ice:0};f.allow="autoplay; fullscreen; gyroscope; accelerometer; magnetometer; pointer-lock; gamepad; clipboard-write";f.title=o.g.n;f.tabIndex=-1;if(!pre)o.s.classList.add("ld");
 const show=()=>{if(me.dead||me.ok)return;clearTimeout(me.t);me.ok=1;o.s.classList.remove("ld","bad");o.s.classList.add("ok");if(me!==L)me.z=setTimeout(()=>{if(me===N)me.ice=1},1600);else ahead()};
 hook(me);
 /* 不等图片音乐全下完：页面画出东西就露出来 */
 let n=0;const iv=setInterval(()=>{if(me.dead||me.ok||++n>300)return clearInterval(iv);const w=kid(me);try{if(w&&w.document.readyState!=="loading"&&w.performance.getEntriesByName("first-contentful-paint").length){clearInterval(iv);setTimeout(show,220)}}catch(e){}},60);
 f.onload=()=>setTimeout(show,120);me.t=setTimeout(()=>{if(me===L&&!me.ok){o.s.classList.remove("ld");o.s.classList.add("bad");if(PLAY)toast("加载有点慢，可以点下面「进原版」")}},15000);
 f.src="https://www.bilibili.com/toy/"+encodeURIComponent(o.g.id)+"/index.html?spm_id_from=naiwajump";o.s.querySelector(".gm").appendChild(f);return me}
function play(){P.forEach(o=>o.s.classList.toggle("on",o.i===cur));if(!raf)live()}
/* 开玩：收起界面，手指交给游戏；底下换成一排「退出 / 喜欢 / 进原版 / 下一个」 */
function enter(){const o=slot(cur),g=o.g;if(!g)return;if(g.o)return launch(g);if(!L||L.g!==g)mk(o);PLAY=1;killN();$("#app").classList.add("play");BGM.hush(1);kidSnd(1,1);L.f.tabIndex=0;try{L.f.focus()}catch(e){}pbar();S.pl[g.id]=Date.now();save();up();if(!S.tp){S.tp=1;save();toast("想存档、上排行榜，点下面「进原版」")}}
function leave(){if(!PLAY)return;PLAY=0;$("#app").classList.remove("play");kidSnd(0);BGM.hush(0);ahead();if(L)L.f.tabIndex=-1;try{document.activeElement.blur();focus()}catch(e){}}
/* 换歌、划一下的声音 */
let lastT="";const sing=g=>{if(!g||lastT===g.id)return;lastT=g.id;tune(g)};
const pbar=()=>{const g=slot(cur).g;$("#pl").classList.toggle("y",on(S.lk,g.id))};
function show(i){cur=Math.max(0,i);need(cur);for(const k of[cur,cur+1,cur-1])fill(k);y=0;put();raf=0;play();sing(slot(cur).g);if(PLAY)enter();S.seen++;if(S.seen%5===0)save()}
function reset(first){Q=[];cur=0;P.forEach(o=>{o.i=null;o.g=null});if(first){Q=[BY[first],...shuf(pool(tab).filter(g=>g.id!==first))]}leave();show(0)}
/* 松手：甩得快或拖过两成半就翻，按手的速度接着走 */
function settle(to,v0){if(to){AU.play("k_whoosh"+(Math.random()*4|0),.5,1.15+Math.random()*.2);const g=Q[cur+to];if(g&&!PLAY)sing(g)}cancelAnimationFrame(raf);const from=y,end=to===0?0:(to>0?-H:H),d=Math.abs(end-from),T=Math.max(150,Math.min(340,d/Math.max(1.6,Math.abs(v0))*1.5)),t0=performance.now();const f=n=>{const u=Math.min(1,(n-t0)/T),e=1-Math.pow(1-u,3);y=from+(end-from)*e;put();if(u<1)raf=requestAnimationFrame(f);else{raf=0;if(to)show(cur+to);else play()}};raf=requestAnimationFrame(f)}
const go=d=>{if(raf||(d<0&&cur===0))return;settle(d,2.4)};
{let p=null,tp=0,tm=0;feed.addEventListener("pointerdown",e=>{if(e.target.closest("button"))return;if(raf)return;p={y:e.clientY,x:e.clientX,ly:e.clientY,lt:e.timeStamp,v:0,mv:0};try{feed.setPointerCapture(e.pointerId)}catch(q){}});
feed.addEventListener("pointermove",e=>{if(!p)return;const d=e.clientY-p.y,n=e.timeStamp,dt=n-p.lt;if(dt>4){p.v=p.v*.4+(e.clientY-p.ly)/dt*.6;p.ly=e.clientY;p.lt=n}if(Math.abs(d)>7)p.mv=1;if(p.mv){y=cur===0&&d>0?d*.3:d;y=Math.max(-H,Math.min(H,y));put()}});
const end=e=>{if(!p)return;const q=p;p=null;user=1;if(!q.mv){tap(e);return}const v=e.timeStamp-q.lt>130?0:q.v;let to=0;if(y<-H*.17||(v<-.35&&y<-12))to=1;else if((y>H*.17||(v>.35&&y>12))&&cur>0)to=-1;settle(to,v)};feed.addEventListener("pointerup",end);feed.addEventListener("pointercancel",end);
/* 点一下开玩，连点两下喜欢 */
function tap(e){const n=performance.now();if(n-tp<300){clearTimeout(tm);tp=n;heart(e);return}tp=n;clearTimeout(tm);tm=setTimeout(enter,290)}
function heart(e){const o=slot(cur),r=feed.getBoundingClientRect(),h=document.createElement("div");h.className="hh";h.style.left=e.clientX-r.left+"px";h.style.top=e.clientY-r.top+"px";h.style.setProperty("--r",(Math.random()*40-20)+"deg");h.innerHTML='<img src="img/logo.webp" alt="" style="width:100%;height:100%;object-fit:contain">';feed.appendChild(h);setTimeout(()=>h.remove(),820);love();if(!on(S.lk,o.g.id)){flip(S.lk,o.g.id);marks(o)}}}
/* 开玩时在底下那条往上/往下滑，也能换游戏 */
{let b=null;const e=$("#pb");e.addEventListener("pointerdown",v=>{b=v.clientY;try{e.setPointerCapture(v.pointerId)}catch(q){}});e.addEventListener("pointerup",v=>{if(b==null)return;const d=v.clientY-b;b=null;if(Math.abs(d)>26)return go(d<0?1:-1);const t=document.elementFromPoint(v.clientX,v.clientY),k=t&&t.closest("#pb button");if(!k)return;const g=slot(cur).g;if(k.id==="px")leave();else if(k.id==="pl"){flip(S.lk,g.id);love();pbar();marks(slot(cur))}else if(k.id==="pn")go(1)});e.addEventListener("click",v=>{if(v.target.closest("#po"))launch(slot(cur).g)})}
let wl=0;addEventListener("wheel",e=>{if(!$("#page").hidden)return;const n=performance.now();if(n-wl<520||Math.abs(e.deltaY)<12)return;wl=n;user=1;go(e.deltaY>0?1:-1)},{passive:true});
addEventListener("keydown",e=>{if(!$("#page").hidden){if(e.key==="Escape")nav("home");return}if(e.key==="ArrowDown"||e.key==="PageDown")go(1);else if(e.key==="ArrowUp"||e.key==="PageUp")go(-1);else if(e.key==="Enter"||e.key===" ")enter();else if(e.key==="Escape")leave();else return;user=1;e.preventDefault()});
/* ---------- 跳进游戏 ---------- */
let busy=0;async function launch(g){if(busy)return;busy=1;setTimeout(()=>busy=0,1500);S.pl[g.id]=Date.now();save();up();const t=await waitToy(2500);if(!t||!t.navigate)return toast("在 B站 里打开，才能进原版")
 for(const[type,id]of[["toy",g.id],["search",g.n]])if(id)try{await t.navigate({type,id});return}catch(e){}toast("没跳过去，在 B站 搜「"+g.n+"」")}
let FOL=0;const relo=async()=>{try{const t=await waitToy();const r=t&&t.getAuthorRelation&&await t.getAuthorRelation();if(r&&r.status==="ok"&&r.data){FOL=r.data.isFollowing?1:0;P.forEach(marks)}}catch(e){}};relo();
async function author(g){const t=await waitToy(2500);if(!t||!t.navigate)return toast("在 B站 里打开才能看作者");try{await t.navigate({type:"space",id:String(g.m||MID)})}catch(e){toast("没跳过去")}}
async function share(g){const t=await waitToy(2500);try{if(!t||!t.share)throw 0;await t.share({path:"index.html?g="+g.id})}catch(e){toast("在 B站 App 里才能分享")}}
feed.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;user=1;const o=slot(cur),g=o.g;if(b.classList.contains("play"))return enter();if(b.classList.contains("av"))return author(g);if(b.classList.contains("sh"))return share(g);if(b.classList.contains("lk")){flip(S.lk,g.id);love()}else if(b.classList.contains("fv"))toast(flip(S.fv,g.id)?"收藏了，在「喜欢」里能找到":"取消收藏");marks(o)});
/* ---------- 二级页 ---------- */
const esc=t=>t.replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";"),card=g=>`<button data-g="${g.id}"><img src="${IMG(g,"336w_252h")}" loading="lazy" alt="" referrerpolicy="no-referrer"><b>${esc(g.n)}</b><span>${num(g.c)} 次 · ${esc(g.a)}</span></button>`,grid=a=>`<div class="gr">${a.map(card).join("")}</div>`;
let fl="全部",kw="";const LET=`<b>0.3：有声音了，也快多了</b><br>每款游戏都配了自己的曲子，划一下换一首；点开玩，就换成游戏自己的声音。右上角可以静音。<br>你在看这款的时候，下一款已经悄悄装好了，滑过去就能玩。<br>有个小彩蛋：连着点赞试试。<br><br><b>奶蛙跳动开张了</b><br>B站 上叫「奶蛙」「奶娃」的 Toy 都收在这儿，一共 ${LIST.length} 款。上下滑着刷，点一下直接玩。<br>想存档、上排行榜，点「进原版」。中间那只奶蛙会随便给你挑一个没玩过的。<br>游戏都归各自的作者，喜欢就去关注他们。名单更新到 ${LDAY}，漏了谁在我们视频下面留言。`;
const hit=()=>{const k=kw.trim().toLowerCase();return LIST.filter(g=>(fl==="全部"||(fl==="没玩过"?!S.pl[g.id]:g.t.includes(fl)))&&(!k||(g.n+g.a).toLowerCase().includes(k)))},res=()=>{const a=hit();return a.length?grid(a):`<div class="no">${kw?"没搜到，换个词试试":"全都玩过了，厉害"}</div>`};
const PG={find(){const T=["全部","没玩过",...[...LIST.flatMap(g=>g.t).reduce((m,t)=>m.set(t,(m.get(t)||0)+1),new Map())].filter(q=>q[1]>2).sort((a,b)=>b[1]-a[1]).map(q=>q[0])];return`<h1>找游戏</h1><input id="kw" type="search" placeholder="搜名字或作者" value="${esc(kw)}" enterkeyhint="search"><div class="fil">${T.map(t=>`<button data-f="${t}" class="${t===fl?"on":""}">${t}</button>`).join("")}</div><div id="res">${res()}</div>`},
 like(){const by=m=>LIST.filter(g=>on(m,g.id)).sort((a,b)=>m[b.id]-m[a.id]),a=by(S.lk),b=by(S.fv);return`<h1>喜欢</h1>${a.length||b.length?"":'<div class="no">还没有喜欢的。<br>刷到好玩的，双击屏幕就行。</div>'}${b.length?"<h4>收藏</h4>"+grid(b):""}${a.length?"<h4>喜欢过</h4>"+grid(a):""}`},
 mine(){const h=LIST.filter(g=>S.pl[g.id]).sort((a,b)=>S.pl[b.id]-S.pl[a.id]);S.ml=1;save();return`<div class="me"><i id="mA"><img src="img/logo.webp" alt=""></i><div><b id="mN">刷奶蛙的人</b><span id="mR">玩得越多，排名越高</span></div></div><div class="st"><div><b>${played()}</b><span>玩过几款</span></div><div><b>${LIST.length}</b><span>一共几款</span></div><div><b>${Object.keys(S.lk).filter(k=>on(S.lk,k)).length}</b><span>喜欢</span></div></div><div class="rowb"><button class="y" id="mF">${FOL?"看看工作室主页":"关注奶蛙工作室"}</button><button id="mV">安迪！</button></div>${h.length?"<h4>最近玩过</h4>"+grid(h):""}<h4>信箱</h4><div class="let">${LET}</div><div class="ver">奶蛙跳动 ${VER} · 奶蛙工作室</div>`}};
async function who(){const t=await waitToy(3000);if(!t)return;try{const r=await t.getUserProfile();const d=r&&(r.data||r);if(d&&d.nickname&&$("#mN"))$("#mN").textContent=d.nickname}catch(e){}try{const r=await t.getMyRank({board:1});if(r&&r.ranked&&$("#mR"))$("#mR").textContent="全站第 "+r.rank+" 名"}catch(e){}}
function nav(n){const p=$("#page");$$("#nav [data-n]").forEach(b=>b.classList.toggle("on",b.dataset.n===n));$("#top").hidden=n!=="home";p.hidden=n==="home";if(n!=="home")leave();if(n!=="home"){p.innerHTML=PG[n]();p.scrollTop=0;p.dataset.n=n;if(n==="mine")who()}play()}
$("#page").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;user=1;if(b.dataset.f){fl=b.dataset.f;$$(".fil button").forEach(q=>q.classList.toggle("on",q===b));$("#res").innerHTML=res()}else if(b.dataset.g){tab="all";$$("#tabs button").forEach(q=>q.classList.toggle("on",q.dataset.t==="all"));nav("home");reset(b.dataset.g)}else if(b.id==="mF")author({me:1});else if(b.id==="mV")voice("andi")});
$("#page").addEventListener("input",e=>{if(e.target.id==="kw"){kw=e.target.value;$("#res").innerHTML=res()}});
$("#nav").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;user=1;if(b.id==="dice"){b.classList.remove("go");void b.offsetWidth;b.classList.add("go");laugh();const a=LIST.filter(g=>!S.pl[g.id]&&g!==slot(cur).g),c=a.length?a:LIST;nav("home");reset(c[Math.random()*c.length|0].id)}else if(b.dataset.n==="home"&&$("#page").hidden)go(1);else nav(b.dataset.n)});
$("#tabs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b||b.dataset.t===tab)return;user=1;tab=b.dataset.t;$$("#tabs button").forEach(q=>q.classList.toggle("on",q===b));S.seen=Math.max(1,S.seen);reset()});
$("#find").innerHTML=I.find;$("#find").onclick=()=>nav("find");const sd=()=>$("#snd").innerHTML=S.snd?I.on:I.off;sd();$("#snd").onclick=()=>{S.snd=S.snd?0:1;save();sd();snd();toast(S.snd?"声音打开了":"静音了")};
function size(){window.SAFE&&SAFE();H=feed.clientHeight||1;put()}addEventListener("resize",size);
document.addEventListener("visibilitychange",()=>{if(document.hidden){up();kidSnd(0)}else{relo();if(PLAY)kidSnd(1)}});
snd();{const e=document.createElement("div");e.id="tapsnd";e.innerHTML=I.on+"点一下，打开声音";$("#app").appendChild(e)}
size();const g0=new URLSearchParams(location.search).get("g");const fst=S.seen<1;reset(BY[g0]?g0:null);
if(fst){const t=document.createElement("div");t.className="tip";t.innerHTML='<svg viewBox="0 0 48 48"><path d="M10 28L24 14L38 28M10 40L24 26L38 40"/></svg>往上滑，看下一个';feed.appendChild(t);const x=()=>{t.remove();feed.removeEventListener("pointerdown",x)};feed.addEventListener("pointerdown",x);setTimeout(x,4500)}
