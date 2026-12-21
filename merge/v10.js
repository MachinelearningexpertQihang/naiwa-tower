/* ===================== 奶蛙挤挤乐 1.0 =====================
   合成手感（顿帧、闪光、玫瑰金碎屑、震动）· 快满的紧张感（红框、倒计时、音乐加速）
   结算页 + 晒成绩卡 · 每日目标 · 排行榜放大 · 信箱 · 赞赏码 · 一大批新音效 */

/* ---------- 新音效 ---------- */
const SX={
 ok(){return SFX.ok()},
 tone(f,t,d,v,type,f2){const o=AC.createOscillator(),g=AC.createGain();o.type=type||"sine";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0004,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.03)},
 nz(t,d,v,type,f,f2,q){const n=AC.createBufferSource();n.buffer=SFX.noise();const fl=AC.createBiquadFilter();fl.type=type||"bandpass";fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q||1;const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0004,t+d);n.connect(fl).connect(g).connect(AC.destination);n.start(t,Math.random()*.1,d+.02)},
 // 合成：亮晶晶的三连音，级别越高越低沉越厚，连合越高音越高
 chime(lv,combo){if(!this.ok())return;const t=AC.currentTime,P=[0,2,4,7,9,12,14,16],base=880*Math.pow(2,-lv/14)*Math.pow(2,Math.min(combo-1,6)*2/12);
  [0,2,4].forEach((k,i)=>{const f=base*Math.pow(2,P[k]/12);this.tone(f,t+i*.045,.32,.07,"sine");this.tone(f*2,t+i*.045,.12,.025,"triangle")});
  if(lv>=5)this.tone(base/2,t,.5,.06,"triangle")},
 // 吸进去一下（合体前的「啾」）
 suck(lv){if(!this.ok())return;const t=AC.currentTime;this.tone(300+lv*20,t,.09,.05,"sine",900+lv*40)},
 // 新奶蛙：小号齐鸣
 fanfare(){if(!this.ok())return;const t=AC.currentTime;[[523,0,.12],[659,.1,.12],[784,.2,.12],[1047,.3,.45]].forEach(([f,d,l])=>{this.tone(f,t+d,l,.06,"square");this.tone(f*1.5,t+d,l,.02,"triangle")})},
 // 投币：叮当
 coin(){if(!this.ok())return;const t=AC.currentTime;this.tone(1975,t,.08,.07,"square");this.tone(2637,t+.07,.5,.06,"square");this.nz(t+.15,.12,.05,"highpass",3000)},
 // 爪子松开：往下掉的哨音
 whoosh(r){if(!this.ok())return;const t=AC.currentTime;this.nz(t,.25,.06,"bandpass",2400,500,2);this.tone(900/r,t,.22,.025,"sine",260/r)},
 // 彩虹奶蛙出场：闪闪
 shimmer(){if(!this.ok())return;const t=AC.currentTime;for(let i=0;i<7;i++)this.tone(1568*Math.pow(2,[0,4,7,12,16,19,24][i]/12),t+i*.05,.25,.03,"sine")},
 // 摇一摇：咔啦咔啦
 rattle(){if(!this.ok())return;const t=AC.currentTime;for(let i=0;i<9;i++)this.nz(t+i*.06,.05,.09,"bandpass",900+Math.random()*1400,0,4);this.tone(70,t,.5,.12,"sine",45)},
 // 按钮
 ui(){if(!this.ok())return;const t=AC.currentTime;this.tone(1200,t,.05,.04,"triangle",1600)},
 // 心跳（快满了）
 beat(){if(!this.ok())return;const t=AC.currentTime;this.tone(70,t,.12,.22,"sine",45);this.tone(65,t+.16,.12,.16,"sine",42)},
 // 倒计时
 tick(n){if(!this.ok())return;const t=AC.currentTime;this.tone(n===1?1046:784,t,.14,.08,"square")},
 // 输了：哇哇哇——
 lose(){if(!this.ok())return;const t=AC.currentTime;[392,370,349,330].forEach((f,i)=>this.tone(f,t+i*.26,i===3?.7:.24,.07,"sawtooth",i===3?f*.85:0))},
 // 新纪录
 record(){if(!this.ok())return;const t=AC.currentTime;[784,988,1175,1568,1175,1568].forEach((f,i)=>this.tone(f,t+i*.09,.2,.06,"square"));this.nz(t+.5,.5,.04,"highpass",5000)},
 // 每日目标完成
 goal(){if(!this.ok())return;const t=AC.currentTime;[1047,1319,1568,2093].forEach((f,i)=>{this.tone(f,t+i*.08,.35,.06,"triangle")});this.coin()},
 // 翻信、开窗：纸张沙沙
 paper(){if(!this.ok())return;const t=AC.currentTime;this.nz(t,.18,.05,"highpass",2500,6000)}};

/* ---------- 合成手感：顿帧 + 闪光 + 玫瑰金碎屑 + 震动 ---------- */
let HS=0;   // 顿帧到这个时间点为止
{const _s=step;step=function(h){if(performance.now()<HS)return;_s(h)}}
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function flash(a){const f=$("#flash");f.style.transition="none";f.style.opacity=a;requestAnimationFrame(()=>{f.style.transition="opacity .35s";f.style.opacity=0})}
{const _d=doMerges;doMerges=function(){if(!merges.length)return _d();
  const info=merges.filter(m=>!m.andi).map(m=>({x:(m.a.x+m.b.x)/2,y:(m.a.y+m.b.y)/2,lv:m.a.lv}));const hadAndi=merges.some(m=>m.andi);
  _d();if(state==="title")return;
  for(const m of info){const lv=m.lv+1;
   SX.chime(lv,combo||1);burst(m.x,m.y,"#F0BFA8",8+lv*2,LV[Math.min(lv,LV.length-1)].r);burst(m.x,m.y,"#FFC8D6",6+lv,LV[Math.min(lv,LV.length-1)].r);
   if(lv>=2)HS=performance.now()+Math.min(150,30+lv*9);
   if(lv>=4||combo>=3)flash(Math.min(.55,.12+lv*.03+combo*.04));
   vib(lv>=9?[30,40,70]:lv>=5?28:14)}
  if(hadAndi){SX.shimmer();flash(.35);vib(25)}}}

/* ---------- 其他音效挂钩 ---------- */
{const _n=newHeld;newHeld=function(){_n();if(cur<0&&state==="play")SX.shimmer()}}
{const _dr=drop;drop=function(){const h=held;_dr();if(h&&!held&&state==="play")SX.whoosh(h.r)}}
{const _nc=newCard;newCard=function(lv){_nc(lv);SX.fanfare();vib([20,30,20])}}
$("#shake").addEventListener("click",()=>{if(state==="play")SX.rattle();vib([20,40,20,40,20])});
document.addEventListener("click",e=>{const b=e.target.closest("button");if(b&&b.id!=="shake")SX.ui()},true);

/* ---------- 快满了：红框 + 心跳 + 音乐加速 + 3 秒倒计时 ---------- */
let nearK=0,beatT=0,lastN=0,vigV="";
{const _bt=bulbTick;bulbTick=function(now){_bt(now);
  let near=false;if(state==="play")for(const b of balls){if(!b.held&&b.age>1.2&&b.y+b.r>DL-1.8){near=true;break}}
  const dt=1/60;nearK=clamp(nearK+(near||dangerT>0?dt*2:-dt*1.5),0,1);
  const pulse=.5+.5*Math.sin(now/(dangerT>0?110:260));
  {const v=(nearK*(.35+.35*pulse)+(dangerT>0?.25:0)).toFixed(2);if(v!==vigV){vigV=v;$("#vig").style.opacity=v}}
  if(state==="play"&&!SAVE.mute&&music.on)music.bpm=dangerT>0?150:near?132:112;else if(music)music.bpm=112;
  if(near&&state==="play"){beatT-=dt;if(beatT<=0){beatT=dangerT>0?.45:.9;SX.beat()}}
  if(near)dline.material.opacity=Math.max(dline.material.opacity,.5+.5*pulse);
  const c=$("#cdn");if(state==="play"&&dangerT>.15){const n=Math.max(1,Math.ceil((DLIM-dangerT)/DLIM*3));if(n!==lastN){lastN=n;c.textContent=n;c.classList.remove("on");void c.offsetWidth;c.classList.add("on");SX.tick(n);vib(15)}}
  else if(lastN){lastN=0;c.classList.remove("on");c.textContent=""}}}

/* ---------- 每日目标 ---------- */
const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
function dailyGoal(){const k=today();let h=7;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;
 const G=[...[5,6,7,8,9].map(v=>({k:"lv",v,t:`合出${LV[v].n}`})),...[300,600,1000].map(v=>({k:"score",v,t:`一局拿到 ${v} 分`})),...[3,4].map(v=>({k:"combo",v,t:`打出 连合 ×${v}`}))];
 return G[h%G.length]}
const DG=dailyGoal();
function dState(){if(!SAVE.daily||SAVE.daily.d!==today())SAVE.daily={d:today(),done:0};return SAVE.daily}
function drawDaily(){const s=dState();$("#dTx").textContent=DG.t;$("#dRw").textContent=s.done?"今天完成啦 ✓":"奖励：摇一摇 +1";$("#daily").classList.toggle("done",!!s.done)}
function dCheck(k,v){const s=dState();if(s.done||state!=="play"||DG.k!==k||v<DG.v)return;s.done=1;save();shakes++;$("#shakeN").textContent=shakes;$("#shake").disabled=false;
 setTimeout(()=>{banner("今日目标完成！","摇一摇 +1");SX.goal();vib([30,50,30]);say(`今日目标「${DG.t}」完成！送你一次摇一摇～`)},500);drawDaily()}
{const _r=reach;reach=function(lv){_r(lv);dCheck("lv",lv)}}
{const _a=addScore;addScore=function(n,at){_a(n,at);dCheck("score",score)}}
{const _c=showCombo;showCombo=function(n){_c(n);dCheck("combo",n)}}
{const _rs=restart;restart=function(){_rs();SX.coin();lastN=0;nearK=0;if(!dState().done)setTimeout(()=>{if(state==="play"&&!TUT.on)say(`今日目标：${DG.t}`)},1400)}}
drawDaily();

/* ---------- 安迪的提示：小一点，几秒就淡出 ---------- */
{const _s=say;say=function(t){_s(t);sayT=Math.min(sayT,2.6)}}

/* ---------- 结算页 ---------- */
{const _g=gameOver;gameOver=function(){const was=best;_g();const lv=maxLv;
  $("#oImg").src=`img/l${lv+1}.png`;$("#oMaxN").textContent=LV[lv].n;$("#oLvN").textContent=`第 ${lv+1} 级 / 共 ${LV.length} 级`;
  $("#over .box").classList.toggle("rec",score>was&&score>0);$("#oRankL").textContent="";
  setTimeout(()=>{SX.lose();vib([60,60,120])},150);if(score>was&&score>0)setTimeout(()=>SX.record(),1300);
  if(LB.ok()&&toy.getMyRank)setTimeout(async()=>{try{const me=await LB.to(toy.getMyRank({board:1,period:"all"}),6000);if(me&&me.rank&&state==="over")$("#oRankL").textContent=`你在全站排第 ${me.rank} 名`}catch(e){}},1800);
  topPreview()}}

/* 晒成绩卡：一张竖版图片，长按保存 */
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
async function shareCard(){const W=720,H=1080,c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d");
 try{await document.fonts.load('40px PX')}catch(e){}
 const F=(s)=>`${s}px PX,"PingFang SC","Microsoft YaHei",sans-serif`;
 const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#2A1726");bg.addColorStop(.55,"#5A2E45");bg.addColorStop(1,"#C98E9E");g.fillStyle=bg;g.fillRect(0,0,W,H);
 for(let i=0;i<22;i++){const x=Math.random()*W,y=Math.random()*H*.7,r=20+Math.random()*60,rg=g.createRadialGradient(x,y,0,x,y,r);rg.addColorStop(0,"rgba(255,210,200,.18)");rg.addColorStop(1,"rgba(255,210,200,0)");g.fillStyle=rg;g.fillRect(x-r,y-r,2*r,2*r)}
 g.textAlign="center";g.fillStyle="#F3C3AE";g.font=F(26);g.fillText("奶 蛙 工 作 室",W/2,86);
 g.shadowColor="rgba(255,150,180,.8)";g.shadowBlur=24;g.fillStyle="#FFF1F4";g.font=F(78);g.fillText("奶蛙挤挤乐",W/2,176);g.shadowBlur=0;
 rr(g,60,226,W-120,560,40);g.fillStyle="rgba(255,248,246,.94)";g.fill();
 const sp=g.createRadialGradient(W/2,470,20,W/2,470,260);sp.addColorStop(0,"#FFE3EA");sp.addColorStop(1,"rgba(255,227,234,0)");g.fillStyle=sp;g.fillRect(60,226,W-120,560);
 const im=await new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=`img/l${maxLv+1}.png`});
 if(im){const h=330,w=Math.min(420,h*im.width/im.height),hh=w*im.height/im.width;g.drawImage(im,W/2-w/2,300+(330-hh)/2,w,hh)}
 g.fillStyle="#A9506A";g.font=F(30);g.fillText("我在娃娃机里挤出了",W/2,692);
 g.fillStyle="#3A1E2E";g.font=F(58);g.fillText(LV[maxLv].n+"！",W/2,756);
 g.fillStyle="#F3C3AE";g.font=F(28);g.fillText("这局得分",W/2,870);g.fillStyle="#FFFFFF";g.font=F(96);g.fillText(String(score),W/2,962);
 g.fillStyle="rgba(255,240,244,.85)";g.font=F(24);g.fillText(`第 ${maxLv+1} 级 / 共 ${LV.length} 级 · ${today()}`,W/2,1010);
 g.fillStyle="rgba(58,30,46,.8)";g.font=F(22);g.fillText("B站搜索 乔乔 奶蛙工作室 一起来挤奶蛙",W/2,1054);
 return c.toDataURL("image/png")}
$("#oShare").onclick=async()=>{audio();modal("晒成绩",`<p class="rkTip">正在生成……</p>`);const u=await shareCard();$("#mBody").innerHTML=`<img class="shareImg" src="${u}" alt="成绩卡"><p class="shareTip">长按图片保存，发动态晒一晒～</p>`};

/* ---------- 排行榜：首页大按钮 + 前三名预览 + 领奖台 ---------- */
async function topPreview(){if(!LB.ok()){$("#tTop").textContent="在 B站 App 里打开就能上榜";return}
 try{const L=await LB.to(toy.getRankList({board:1,period:"all",limit:3}),6000)||[];if(!L.length){$("#tTop").textContent="还没有人上榜，快来当第一名！";return}
  const esc=t=>String(t||"奶蛙").replace(/[<>&"]/g,"").slice(0,8);$("#tTop").textContent=`第一名 ${esc(L[0].nickname)} · ${L[0].score} 分`}catch(e){}}
LB.show=async function(){modal("🏆 全站排行榜",`<p class="rkTip">正在读取……</p>`);SX.paper();if(!this.ok()){$("#mBody").innerHTML=`<p class="rkTip">在 B站 App 里打开<br>就能看到全站排行榜啦</p>`;return}
 try{const L=await this.to(toy.getRankList({board:1,period:"all",limit:50}),8000)||[];let me=null;try{me=toy.getMyRank?await this.to(toy.getMyRank({board:1,period:"all"}),6000):null}catch(e){}
  const esc=t=>String(t||"奶蛙").replace(/[<>&"]/g,"").slice(0,12),M=["🥇","🥈","🥉"];
  const pod=L.length?`<div class="pod">${[1,0,2].map(i=>L[i]?`<div class="p${i+1}"><i>${M[i]}</i><span>${esc(L[i].nickname)}</span><em>${L[i].score}</em><div class="st">${i+1}</div></div>`:"<div></div>").join("")}</div>`:"";
  const rest=L.slice(3).map((r,i)=>`<div class="rk"><i>${r.rank||i+4}</i><span>${esc(r.nickname)}</span><em>${r.score}</em></div>`).join("");
  $("#mBody").innerHTML=(L.length?pod+rest:`<p class="rkTip">还没有人上榜，<br>你来当第一名吧！</p>`)+(me&&me.score?`<div class="rk me"><i>${me.rank||"-"}</i><span>我</span><em>${me.score}</em></div>`:`<div class="rk me"><i>-</i><span>我（还没上榜，玩一局试试）</span><em>${best||0}</em></div>`)}
 catch(e){$("#mBody").innerHTML=`<p class="rkTip">排行榜暂时打不开，等一下再试</p>`}};

/* ---------- 信箱 + 赞赏码 ---------- */
const LETTERS=[
 {id:"v124",t:"1.2.4：红线放宽到 3 秒，被炸飞的不算",p:[
  "奶蛙过了红线，要停满 <b>3 秒</b>才会结束（以前是 2.5 秒）。屏幕中间照样倒数 3、2、1，还来得及挤掉它！",
  "合成时的冲击波把旁边的奶蛙<b>炸飞</b>过红线，飞在空中的这一下不算，等它落下来还停在红线上面才开始倒数。"]},
 {id:"v123",t:"1.2.3：红线放宽到 2.5 秒",p:[
  "奶蛙过了红线，要停满 <b>2.5 秒</b>才会结束（1.2.1 是 1.5 秒）。屏幕中间照样倒数 3、2、1，还来得及挤掉它！"]},
 {id:"v121",t:"1.2.1：红线更严格、可以提前结束",p:[
  "<b>红线更严格了</b>：奶蛙碰到红线 1.5 秒就结束（以前要 3 秒）；奶蛙身子都过线了更快，0.75 秒。屏幕中间会倒数 3、2、1，赶紧挤掉它！",
  "<b>可以带着分数提前结束</b>：点右上角暂停 →「结束这局，记下分数」，分数照样进排行榜、算最高分。"]},
 {id:"v12",t:"1.2：娃娃机大翻新",p:[
  "<b>新爪子</b>：换成了真正的 UFO 娃娃机爪——圆盘机身、一圈会变色的灯、三根弯弯的镀铬爪，抓着奶蛙晃来晃去。",
  "<b>机器更好看了</b>：招牌一圈跑马灯泡，柜子里三束射灯，后墙挂了霓虹灯；摇杆会跟着爪子歪，投放时大按钮会按下去。",
  "<b>主页变成全屏</b>：娃娃机就在背后慢慢转。顶上的分数栏也往下挪了，不会再被 B站 的栏挡住。"]},
 {id:"v11",t:"1.1：奶蛙变成亚克力立牌啦",p:[
  "娃娃机里抓的，当然要是周边！",
  "这一版每只奶蛙都变成了一块<b>透明亚克力立牌</b>：沿着角色轮廓切出来，有厚度、有一圈透明的边，斜着的反光条会随着它们晃动闪一闪。",
  "滚动、被撞的时候，立牌会<b>轻轻转一点</b>，能看到侧面的厚度。",
  "收集齐 14 块立牌，从奶蛙蛋一路挤到奶蛙大魔王吧！"]},
 {id:"v10",t:"1.0 来啦：合成更爽、每日目标、晒成绩",p:[
  "《奶蛙挤挤乐》1.0 正式上线！这一版加了很多东西：",
  "· <b>合成更爽</b>：合体那一下会顿一顿、闪一下、撒玫瑰金碎屑，手机还会震（安卓）。连合越多，奶蛙笑得越大声。",
  "· <b>快满了会提醒</b>：边框变红、心跳、音乐加速，过线以后还有 <b>3 秒倒计时</b>，来得及抢救。",
  "· <b>每日目标</b>：每天换一个，完成了送一次摇一摇。",
  "· 结算页能看到这局合到了哪只奶蛙，点「晒成绩」生成一张卡片，长按保存发动态。",
  "· 右上角有<b>暂停</b>了，可以<b>保存并回主页</b>，下次打开点「继续上一局」接着玩；直接关掉也会自动存档。",
  "· 奶蛙们<b>瘦身</b>了：后面几级不会再大到塞满娃娃机。",
  "· 首页的<b>全站排行榜</b>变大了，看看你排第几！"]},
 {id:"hello",t:"给新来的你",p:[
  "欢迎来到《奶蛙挤挤乐》！",
  "左右拖动，爪子跟着你走；松手，奶蛙就掉进娃娃机。两只一样的奶蛙挤在一起，会变成更大的一只。",
  "从奶蛙蛋一路挤到<b>奶蛙大魔王</b>，一共 14 级。中途会掉下<b>彩虹奶蛙</b>，碰到谁谁就升一级。",
  "奶蛙堆过红线太久，这局就结束了。卡住的时候记得按<b>摇一摇</b>。",
  "B站搜索<b>乔乔 奶蛙工作室</b>、<b>龙井茉莉 奶蛙工作室</b>，继续关注我们。有 bug 或想法都欢迎告诉我们！"]}];
function mailUnread(){const r=SAVE.mail||{};return LETTERS.some(l=>!r[l.id])}
function mailDot(){const b=$("#tMail");b.classList.toggle("dot",mailUnread())}
function mail(){const r=SAVE.mail||{};modal("信箱",`<div class="mlL">${LETTERS.map((L,i)=>`<button class="mlI ${r[L.id]?"":"new"}" data-i="${i}">${r[L.id]?"":"<i></i>"}${L.t}</button>`).join("")}</div>`);
 document.querySelectorAll("#mBody .mlI").forEach(b=>b.onclick=()=>letter(LETTERS[+b.dataset.i]))}
function letter(L){SAVE.mail=SAVE.mail||{};SAVE.mail[L.id]=1;save();mailDot();SX.paper();
 modal("信箱",`<div class="letter"><div class="ltH"><b>${L.t}</b><span>来自 奶蛙工作室</span></div>${L.p.map(x=>`<p>${x}</p>`).join("")}<div class="ltS">—— 奶蛙工作室</div><button class="sub" id="ltB">返回信箱</button></div>`);$("#ltB").onclick=mail}
function zan(){SX.paper();modal("赞赏作者",`<div class="zsBox"><img src="img/zanshang.jpg" alt="赞赏码"><small>微信扫一扫</small>
 <p>《奶蛙挤挤乐》是我们两个人下班后一点一点做出来的：每只奶蛙、每一声「啵叽」、这台娃娃机的每一颗灯，都是自己画、自己调的。</p>
 <p>如果你喜欢这个游戏，可以扫上面的码<b>支持</b>我们。也非常欢迎<b>提建议</b>，每一条我们都会认真看。</p>
 <p>B站搜索<b>乔乔 奶蛙工作室</b>、<b>龙井茉莉 奶蛙工作室</b>，继续关注我们。</p></div>`)}
$("#tMail").onclick=()=>{audio();mail()};$("#tZan").onclick=()=>{audio();zan()};mailDot();
{const _t=toTitle;toTitle=function(){_t();drawDaily();mailDot();topPreview();music.bpm=112;vigV="0";$("#vig").style.opacity=0}}
topPreview();

/* ---------- 存档：中途退出，下次接着玩 ---------- */
const RKEY="naiwa-merge-run";
const RUN={get(){try{const o=JSON.parse(localStorage.getItem(RKEY)||"null");return o&&o.v===1&&o.balls?o:null}catch(e){return null}},
 clear(){try{localStorage.removeItem(RKEY)}catch(e){}},
 save(){if(TUT.on||!(state==="play"||state==="pause"||state==="gate"))return;
  const o={v:1,score,maxLv,shakes,drops,andiAt,cur,nxt,t:Date.now(),balls:balls.filter(b=>!b.held&&!b.dead).map(b=>[b.andi?-1:b.lv,+b.x.toFixed(2),+b.y.toFixed(2)])};
  if(!o.balls.length&&!score)return;try{localStorage.setItem(RKEY,JSON.stringify(o))}catch(e){}}};
setInterval(()=>{if(state==="play")RUN.save()},2500);
addEventListener("pagehide",()=>RUN.save());document.addEventListener("visibilitychange",()=>{if(document.hidden)RUN.save()});
{const _g=gameOver;gameOver=function(){RUN.clear();_g()}}
{const _r=restart;restart=function(){RUN.clear();_r()}}
function resumeRun(){const o=RUN.get();if(!o)return restart();
 restart();
 for(const b of balls)if(!b.held){scene.remove(b.o);scene.remove(b.sh);b.dead=true}balls=balls.filter(b=>!b.dead);
 score=o.score;$("#score").textContent=score;maxLv=o.maxLv;shakes=o.shakes;$("#shakeN").textContent=shakes;$("#shake").disabled=shakes<=0;drops=o.drops;andiAt=o.andiAt;drawChain();
 for(const[lv,x,y]of o.balls){const b=mkBall(lv<0?0:lv,x,y,lv<0);b.age=5}
 if(held){scene.remove(held.o);scene.remove(held.sh);balls=balls.filter(b=>b!==held);held=null}cur=o.cur;nxt=o.nxt;newHeld();RUN.save();
 setTimeout(()=>say(`接着上一局，现在 ${score} 分！`),300)}
function drawResume(){const o=RUN.get();$("#start").innerHTML=o?`继续上一局<small>${o.score} 分 · 最大 ${LV[o.maxLv].n}</small>`:"开始游戏";$("#tNew").hidden=!o}
{const st=$("#start").onclick;$("#start").onclick=()=>{if(!RUN.get())return st();audio();gateThen(()=>{music.start();$("#title").classList.add("hide");resumeRun()})}}
$("#tNew").onclick=()=>{RUN.clear();drawResume()};
{const _t=toTitle;toTitle=function(){_t();drawResume()}}
drawResume();
/* 暂停 */
function pause(){if(state!=="play"||TUT.on)return;state="pause";RUN.save();$("#pSc").textContent=`当前 ${score} 分 · 最大 ${LV[maxLv].n}`;$("#pauseM").hidden=false}
$("#pause").onclick=()=>{audio();pause()};
$("#pGo").onclick=()=>{$("#pauseM").hidden=true;if(state==="pause")state="play"};
$("#pSave").onclick=()=>{state="play";RUN.save();$("#pauseM").hidden=true;toTitle()};
$("#pEnd").onclick=()=>{$("#pauseM").hidden=true;state="play";gameOver();$("#oT").textContent="收工啦！"};
$("#pNew").onclick=()=>{$("#pauseM").hidden=true;state="play";restart()};
/* 1.2.4：屏幕角落显示版本号 */
try{const v=document.createElement("div");v.id="verTag";v.textContent="v1.2.4";v.style.cssText="position:fixed;right:6px;bottom:calc(4px + env(safe-area-inset-bottom));font:10px/1 sans-serif;color:rgba(255,255,255,.55);text-shadow:0 1px 1px rgba(0,0,0,.5);pointer-events:none;z-index:50";document.body.appendChild(v)}catch(e){}
