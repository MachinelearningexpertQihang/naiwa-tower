/* 奶蛙幸存者 1.2：宝箱开奖演出 / 全场哄笑 / 升级换一批和跳过 / 角色结局 / 无尽加强 / 手感和性能 */

/* ---------- 宝箱：开奖演出（排队一个一个开，开的时候游戏暂停） ---------- */
const CHESTQ={q:[],on:false,keep:false};
openChest=function(c){AU.sfx("chest");const big=!!c.big;let evo=null;
 if(big)for(const w of G.weapons){const e=evoOf(w);if(e){evo={w,e};break}}
 const tri=!evo&&Math.random()<(big?.12:.04)+Math.max(0,ST().luck)/600+talentLv('chest')*.04;
 const prizes=[];
 if(evo){evo.w.id=evo.e.to;evo.w.t=5;META.seenW[evo.e.to]=1;prizes.push({w:evo.e.to,from:evo.e.from})}
 else for(let i=0;i<(tri?3:1);i++){const t=big?(Math.random()<.35+G.danger*.05+(tri?.15:0)?4:3):(Math.random()<.4?3:2);
  let ids=[];for(let tt=t;tt>=1&&!ids.length;tt--)ids=Object.keys(ITEMS).filter(k=>ITEMS[k].r===tt&&(!UNLOCK_I[k]||META.unI.includes(k)));const id=pick(ids.length?ids:Object.keys(ITEMS));
  G.items[id]=(G.items[id]||0)+1;META.seenI[id]=1;prizes.push({id})}
 calcStats();try{checkCombos()}catch(e){}
 const m=(big?20+G.wave*2:6+G.wave)*(tri?2:1);G.money+=m;addXp(m);saveMeta();
 for(let k=0;k<(tri?40:14);k++){const a=rnd(0,TAU),s=rnd(40,140);WV.fx.push({x:c.x,y:c.y-8,vx:Math.cos(a)*s,vy:Math.sin(a)*s-60,g:1,t:rnd(.4,.9),c:pick(["#FFD23E","#FFF6C8","#FF8FB1"]),sz:2})}
 CHESTQ.q.push({prizes,money:m,big,tri,evo:!!evo});chestPump()};
UI.chest=function(){};   // 旧的小提示不用了

function chestPump(){if(CHESTQ.on||!CHESTQ.q.length)return;const C=CHESTQ.q.shift();CHESTQ.on=true;if(!CHESTQ.chain)CHESTQ.keep=PAUSE;CHESTQ.chain=false;PAUSE=true;INPUT.id=null;
 const n=C.prizes.length,gold=C.tri||C.evo;
 const m=h(`<div class="modal chx ${gold?"gold":""}"><div class="chRays"></div><div class="chFlash"></div>
  <div class="chTop"><small>${C.evo?"首领宝箱":C.big?"首领宝箱":"宝箱"}</small></div>
  <div class="chBox ${C.big?"big":""}"><div class="lid"></div><div class="bd"><i></i></div><div class="glow"></div></div>
  <div class="reels n${n}"></div><div class="chRes"></div><div class="chAndi"></div>
  <button class="pb f-btn chOk" hidden>收下</button></div>`);
 ui.append(m);const reels=m.querySelector(".reels"),res=m.querySelector(".chRes");AU.sfx("chestDrop");buzz(30);
 /* 每个转轮：一串随机图标，最后停在奖品上 */
 const CELL=120,SPIN=16;const allI=Object.keys(ITEMS),allW=Object.keys(WEAPONS).filter(k=>WEAPONS[k].evo);
 C.prizes.forEach((p,i)=>{const r=h(`<div class="reel"><div class="strip"></div></div>`),st=r.querySelector(".strip");
  for(let k=0;k<SPIN;k++){const c=h(`<div class="cell"></div>`);if(p.w)c.append(wEl(pick(allW),5));else c.append(iconEl(ITEMS[pick(allI)].ic,5));st.append(c)}
  const fin=h(`<div class="cell fin"></div>`);if(p.w)fin.append(wEl(p.w,6));else fin.append(iconEl(ITEMS[p.id].ic,5));st.append(fin);
  const col=p.w?TIER[5].c:TIER[ITEMS[p.id].r].c;r.style.setProperty("--c",col);reels.append(r)});
 const later=(ms,f)=>setTimeout(()=>{if(m.isConnected)f()},ms);
 later(850,()=>{m.classList.add("open");AU.sfx(gold?"jackpot":"chest");buzz(gold?[60,40,90]:40);shake(gold?8:4);
  if(gold){AU.laugh();const a=m.querySelector(".chAndi");a.append(sprEl("andi",5,"bob"));a.append(h(`<b>${C.evo?"进化啦！嘎嘎嘎！":"三连！发财了嘎！"}</b>`))}});
 later(1100,()=>{reels.classList.add("on");let tick=0;const tk=setInterval(()=>{if(!m.isConnected||tick>22){clearInterval(tk);return}AU.pick(++tick)},70);
  [...reels.children].forEach((r,i)=>{const st=r.querySelector(".strip");st.style.transitionDuration=(1.3+i*.45)+"s";st.style.transform=`translateY(${-SPIN*CELL}px)`;
   later(1300+i*450+60,()=>{r.classList.add("land");AU.sfx(gold?"pickcard":"card");buzz(20)})})});
 const done=1100+1300+(n-1)*450+250;
 later(done,()=>{res.innerHTML=C.prizes.map(p=>{if(p.w){const W=WEAPONS[p.w];return`<div class="chP" style="--c:${TIER[5].c}"><b>进化！${WEAPONS[p.from].n} → ${W.n}</b><p>${W.d}</p></div>`}
   const it=ITEMS[p.id];return`<div class="chP" style="--c:${TIER[it.r].c}"><b>${TIER[it.r].n} · ${it.n}</b><p>${it.d||Object.entries(it.s).map(([k,v])=>STATS[k].n+fmtV(k,v)).join(" ")}</p></div>`}).join("")+`<div class="chM">奶滴 +${C.money}${C.tri?"（三连翻倍）":""}</div>`;
  if(C.tri)UI.banner("三连！","一口气开出三样");if(C.evo)AU.sfx("evolve");
  const ok=m.querySelector(".chOk");ok.hidden=false;const close=()=>{if(!m.isConnected)return;AU.sfx("ui");m.remove();CHESTQ.on=false;if(CHESTQ.q.length){CHESTQ.chain=true;chestPump()}else PAUSE=CHESTQ.keep||!!UI.busy};
  ok.onclick=close;m.onclick=e=>{if(e.target===m||e.target.closest(".chRes"))close()}})}

/* ---------- 奶蛙笑进化：带着「安迪的签名」用满 3 次 → 全场哄笑 ---------- */
{const _l=laughNow;laughNow=function(){const n0=G&&G.laughN||0;_l.apply(this,arguments);if(!G||(G.laughN||0)===n0)return;buzz(50);
 if(G.bigLaugh){const vx=CAM.x,vy=CAM.y;stunAll(3.2,999);AU.voice("laugh");
  for(const e of WV.en.slice()){if(e.x<vx-20||e.x>vx+W+20||e.y<vy-20||e.y>vy+H+20||e.sp<1)continue;hitEnemy(e,e.E.boss?e.max*.04:e.max*.35,null,0,0,0,1)}
  WV.fx.push({ring:1,x:P.x,y:P.y-8,r:260,t:.7,T:.7});WV.fx.push({ring:1,white:1,x:P.x,y:P.y-8,r:190,t:.55,T:.55});shake(10);HS=.18;
  UI.banner("全场哄笑！","整个屏幕的怪都笑翻了");return}
 if(G.items.sign&&G.laughN>=3){G.bigLaugh=1;setTimeout(()=>{AU.sfx("evolve");UI.laughEvo()},900)}}}
UI.laughEvo=function(){const m=h(`<div class="modal evofx"><div class="rays"></div><div class="ic"></div><div class="rib big">奶蛙笑进化！</div><div class="nm">全场哄笑</div><p>以后每次奶蛙笑：整个屏幕的怪都笑晕，<br>还会被笑掉三分之一的血</p></div>`);
 m.querySelector(".ic").append(sprEl("andi",6,"bob"));ui.append(m);AU.laugh();buzz([80,50,80]);const k=PAUSE;PAUSE=true;const c=()=>{if(!m.isConnected)return;m.remove();PAUSE=k};m.onclick=c;setTimeout(c,2800)};

/* ---------- 升级：换一批 / 跳过 ---------- */
{const _lc=UI.levelCards;UI.levelCards=function(){_lc.apply(this,arguments);const m=[...ui.querySelectorAll(".modal.lv")].pop();if(!m)return;buzz(15);
 G.lvRoll=G.lvRoll==null?2+talentLv('lvroll'):G.lvRoll;G.lvSkip=G.lvSkip==null?1+talentLv('lvskip'):G.lvSkip;const gain=3+G.wave;
 const row=h(`<div class="lvAct"><button class="pb f-blue sm" id="lvR" ${G.lvRoll>0?"":"disabled"}>换一批 <i>${G.lvRoll}</i></button><button class="pb f-dark sm" id="lvS" ${G.lvSkip>0?"":"disabled"}>跳过 +${gain} 奶滴 <i>${G.lvSkip}</i></button></div>`);
 m.append(row);
 row.querySelector("#lvR").onclick=()=>{if(m.dataset.done||G.lvRoll<=0)return;m.dataset.done=1;G.lvRoll--;AU.sfx("reroll");m.remove();UI.levelCards()};
 row.querySelector("#lvS").onclick=()=>{if(m.dataset.done||G.lvSkip<=0)return;m.dataset.done=1;G.lvSkip--;G.lvQ--;G.money+=gain;AU.sfx("buy");m.remove();
  if(G.lvQ>0)UI.levelCards();else{UI.busy=false;if(UI.afterLv){const f=UI.afterLv;UI.afterLv=null;f()}else{PAUSE=false;P.inv=Math.max(P.inv,.6)}}}}}

/* ---------- 结算：角色结局卡 + 奶蛙币明细 + 离下一个天赋还差多少 ---------- */
{const _ov=UI.over;UI.over=function(win){const c0=META.coins,md=G.mode||"normal",ch=G.char;_ov.apply(this,arguments);
 const earned=META.coins-c0,bonus=Math.round(earned*.1*talentLv('coin'));let endBonus=0,first=false;
 if(win&&md==="normal"&&ENDINGS[ch]){META.ends=META.ends||{};first=!META.ends[ch];META.ends[ch]=Math.max(META.ends[ch]||0,G.danger+1);if(first)endBonus=60}
 META.coins+=bonus+endBonus;saveMeta();
 const s=ui.querySelector(".layer.over");if(!s)return;
 const ea=s.querySelector(".earn b");if(ea)ea.textContent="+"+(earned+bonus+endBonus);
 const parts=[`成绩 +${earned}`];if(bonus)parts.push(`存钱罐 +${bonus}`);if(endBonus)parts.push(`新结局 +${endBonus}`);
 const nx=TALENTS.filter(T=>talentLv(T.k)<T.max&&(!T.req||talentLv(T.req))).map(T=>T.cost[talentLv(T.k)]).sort((a,b)=>a-b)[0];
 const tip=nx==null?"天赋全点满了！":META.coins>=nx?"奶蛙币够点新天赋了，去收藏馆看看！":`离下一个天赋还差 ${nx-META.coins} 奶蛙币`;
 const ed=s.querySelector(".earn");if(ed)ed.after(h(`<div class="earnD">${parts.join(" · ")}<br><b>${tip}</b></div>`));
 if(win&&md==="normal"&&ENDINGS[ch]){const E=ENDINGS[ch];
  const card=h(`<div class="endC ${first?"new":""}"><div class="eT"><small>结局 · ${CHARS[ch].n}</small><b>${E.t}</b></div><div class="eP"></div><div class="eA"><div class="eAv"></div><p>「${E.a}」</p></div>${first?`<div class="eNew">新结局！</div>`:""}</div>`);
  card.querySelector(".eP").append(sprEl(CHARS[ch].spr,6,"bob"));card.querySelector(".eAv").append(sprEl("andi",3));
  const hero=s.querySelector(".hero");(hero||s.firstChild).after(card);if(hero)hero.remove();if(first)setTimeout(()=>{AU.sfx("unlock");AU.laugh()},700)}}}

UI.endTab=function(B){const ks=Object.keys(ENDINGS),got=ks.filter(k=>META.ends&&META.ends[k]).length;B.append(h(`<p class="dexn">结局 ${got} / ${ks.length}　每个角色普通模式通关一次就收进来</p>`));
 const g=h(`<div class="endG"></div>`);ks.forEach(k=>{const E=ENDINGS[k],ok=META.ends&&META.ends[k];const e=h(`<button class="endS ${ok?"":"lock"}"><div class="p"></div><b>${ok?E.t:"？？？"}</b><small>${CHARS[k].n}</small></button>`);
  e.querySelector(".p").append(sprEl(CHARS[k].spr,4,ok?"":"sil"));e.onclick=()=>{AU.sfx("ui");if(ok)UI.banner(E.t,"安迪："+E.a);else UI.banner("还没解锁","用「"+CHARS[k].n+"」通关一次普通模式")};g.append(e)});B.append(g)};

/* ---------- 无尽：每 5 波说句话，怪越来越强 ---------- */
{const _sw=startWave;startWave=function(){_sw.apply(this,arguments);if(G.mode!=="endless"||G.wave<=20)return;const w=G.wave;
 setTimeout(()=>{if(!RUN)return;if(ENDLESS_SAY[w])UI.banner(`无尽 · 第 ${w} 波`,"安迪："+ENDLESS_SAY[w]);else if(w%5===1)UI.banner(`无尽 · 第 ${w} 波`,`怪物血量 ×${Math.pow(1.09,w-20).toFixed(1)}　伤害 ×${Math.pow(1.06,w-20).toFixed(1)}`)},2300)}}

/* ---------- 伤害数字开关 ---------- */
{const _tx=addTx;addTx=function(x,y,s,c,big){if(!big&&/^[\d.]+(万|亿)?!*$/.test(String(s))){if(SET.dmgNum===false)return;if(WV&&WV.en.length>50&&Math.random()<.65)return}return _tx.apply(this,arguments)}}

/* ---------- 性能：粒子和奶滴太多时压一压 ---------- */
{let _bigT=0;const _ud=updDrops;updDrops=function(dt){_bigT-=dt;if(WV&&WV.drops.length>110&&_bigT<=0){_bigT=.3;const L=WV.drops;for(let i=0;i<L.length;i++){const a=L[i];if(a.heal||a.mag||a.z<0)continue;for(let j=i+1;j<L.length;j++){const b=L[j];if(b.heal||b.mag||b.z<0)continue;if(Math.abs(a.x-b.x)<42&&Math.abs(a.y-b.y)<42){a.v+=b.v;a.pop=.15;L.splice(j,1);j--}}}}
 if(WV&&WV.fx.length>380)WV.fx.splice(0,WV.fx.length-380);return _ud.apply(this,arguments)}}

/* ---------- 第一次玩：大摇杆提示 ---------- */
{const _hi=UI.hint;UI.hint=function(t,kind){_hi.apply(this,arguments);if(kind==="move"){const e=ui.querySelector(".hint.move");if(e&&!e.querySelector(".stickG"))e.append(h(`<div class="stickG"><i></i></div>`))}}}

/* ---------- 后期伤害爆炸：狂热 / 超暴击 / 炸尸连锁 / 连爆 ---------- */
/* 狂热：连杀越多伤害越高（每杀 +0.4%，最多 +100%），断了连杀就清零 */
function frenzyMul(){return 1+Math.min(1,STREAK.n*.004)}
function fmtDmg(v){return v>=1e8?(v/1e8).toFixed(1)+"亿":v>=1e4?(v/1e4).toFixed(v>=1e5?0:1)+"万":""+v}
function dmgSz(v,crit,sc){const b=12+Math.min(12,Math.max(0,Math.log10(Math.max(1,v))-1)*4);return Math.round(sc?b+12:crit?b+6:b)}
/* 炸尸：过量伤害超过怪一半血时，尸体炸开，把多出来的伤害溅给旁边的怪（一帧最多炸 10 次，不会无限连锁卡死） */
const OKB={n:0,f:0,kills:[],last:0};
function overkill(e,over,w,dot){if(e.E.boss||e.E.mini)return;const evo=w&&WEAPONS[w.id]&&WEAPONS[w.id].evo;if(!(G.wave>=8||evo))return;if(over<e.max*.5)return;
 const fr=performance.now()|0;if(fr-OKB.f>16){OKB.f=fr;OKB.n=0}if(OKB.n>=10)return;OKB.n++;
 const R=Math.min(46,22+Math.log10(over+1)*6);WV.fx.push({ring:1,x:e.x,y:e.y-6,r:R,t:.25,T:.25});WV.fx.push({blast:1,x:e.x,y:e.y-6,r:R*.7,t:.1,T:.1});
 if(!SET.lite)for(let i=0;i<10;i++){const a=rnd(0,TAU),v=rnd(60,170);WV.fx.push({x:e.x,y:e.y-6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,g:1,t:rnd(.25,.5),c:i%3?e.E.col:"#FFF6C8",sz:2})}
 AU.sfx("boom");const sp=over*.5;near(e.x,e.y,R+14,o=>{if(o!==e&&o.hp>0&&hyp(o.x-e.x,o.y-e.y)<R+o.r)hitEnemy(o,sp,null,(o.x-e.x)/20,(o.y-e.y)/20,10,1)})}
/* 连爆：半秒内炸死 12 只以上，屏幕上跳一个大字 */
{const _k=kill;kill=function(e,w){_k.apply(this,arguments);if(!WV||!P)return;const now=performance.now();OKB.kills.push(now);while(OKB.kills.length&&now-OKB.kills[0]>500)OKB.kills.shift();
 const n=OKB.kills.length;if(n>=12&&now-OKB.last>1200){OKB.last=now;addTx(P.x,P.y-46,`×${n} 连爆！`,n>=30?"#FF4A3A":"#FFD23E",1,n>=30?34:28);shake(n>=30?8:5);HS=Math.max(HS,.06);buzz(40);AU.sfx("streak")}}}
/* 狂热条：画在左上角血条下面 */
{const _d=draw;draw=function(dt){_d.apply(this,arguments);if(!RUN||!WV||!G||TITLE.on)return;const m=frenzyMul();if(m<1.1)return;
 cx.setTransform(1,0,0,1,0,0);const x=8,y=HUD_H/2+22,k=(m-1),fl=(TIME*8|0)%2;
 cx.fillStyle="#1D1A22";cx.fillRect(x,y,92,14);cx.fillStyle=k>.66?(fl?"#FF4A3A":"#FF8A3D"):k>.33?"#FF8A3D":"#F2C14E";cx.fillRect(x+2,y+2,88*k,10);
 txt(`狂热 ×${m.toFixed(1)}`,x+46,y+1,"#FFF6C8","center",12)}}

/* ---------- 赞赏码 + 信箱（商店包打包时会把 ZAN_ON 改成 false 并删掉赞赏码图片） ---------- */
const ZAN_ON=true;
const LETTERS=[
 {id:"v12",t:"1.2 更新：开宝箱、全场哄笑、伤害爆炸",p:[
  "这次更新的东西有点多，挑几个最好玩的说：",
  "· <b>开宝箱</b>变成了开奖：转轮停下才知道是什么，运气好一次开出三样。首领宝箱还可能直接让你的武器进化。",
  "· 1.1 的五把新武器也能<b>进化</b>了。带着「安迪的签名」用满三次奶蛙笑，会进化成<b>全场哄笑</b>。",
  "· 后期连杀会叠<b>狂热</b>，伤害越打越高；还有超暴击、炸尸连锁、「×49 连爆」。",
  "· 收藏馆多了 9 个天赋和 8 张<b>角色结局卡</b>，每个角色通关一次就能收一张。",
  "· 升级时可以<b>换一批</b>或<b>跳过</b>；设置里能关掉伤害数字。",
  "玩得开心！有 bug 或者想法都告诉我们。"]},
 {id:"hello",t:"给新来的你",p:[
  "欢迎来到《奶蛙幸存者》！",
  "一波一波的怪会冲过来，你只管走位，武器会自己打。每波打完去安迪的小店买武器和装备，两把一样的武器能合成更强的。",
  "攒满奶蛙笑就点右下角的按钮，全场的怪都会被笑晕。",
  "打不过也没关系，每局结束都会发奶蛙币，可以去收藏馆点天赋，下一局会更强。",
  "游戏还在一点点做。有什么想法、遇到 bug，都欢迎告诉我们。"]}];
function mailUnread(){const r=META.mailRead||{};return LETTERS.some(l=>!r[l.id])}
UI.mail=function(){const r=META.mailRead=META.mailRead||{};const m=h(`<div class="modal"><div class="box f-panel mailB"><div class="ttl f-cream">信箱</div><div class="mlL"></div><button class="pb f-dark" id="ok">关上</button></div></div>`);ui.append(m);
 const L=m.querySelector(".mlL");LETTERS.forEach(Lt=>{const b=h(`<button class="pb f-${r[Lt.id]?"dark":"btn"} mlI">${r[Lt.id]?"":"<i class='dot'></i>"}${Lt.t}</button>`);b.onclick=()=>{AU.sfx("ui");r[Lt.id]=1;saveMeta();UI.letter(Lt,()=>{m.remove();UI.mail()})};L.append(b)});
 m.querySelector("#ok").onclick=()=>{AU.sfx("ui");m.remove();const d=$("#mail .dot");if(d&&!mailUnread())d.remove()}};
UI.letter=function(Lt,back){const m=h(`<div class="modal"><div class="box letter"><div class="ltH"><b>${Lt.t}</b><span>来自 奶蛙工作室</span></div>${Lt.p.map(x=>`<p>${x}</p>`).join("")}${window.BILI_LINE?`<p>${window.BILI_LINE}</p>`:""}<div class="ltS">—— 奶蛙工作室</div><button class="pb f-btn" id="ok">收好了</button></div></div>`);ui.append(m);
 m.querySelector("#ok").onclick=()=>{AU.sfx("ui");m.remove();back&&back()}};
UI.zan=function(){const m=h(`<div class="modal"><div class="box f-panel zanB"><div class="ttl f-cream">赞赏作者</div><img src="art/zanshang.jpg" alt="赞赏码"><small>微信扫一扫</small>
 <p>《奶蛙幸存者》是我们下班后一点一点做出来的：每只怪、每把武器、安迪的每句话，都是自己画、自己调的。</p><p>如果你喜欢这个游戏，可以扫上面的码<b>支持</b>我们。也非常欢迎<b>提建议</b>，每一条我们都会认真看。</p>${window.BILI_LINE?`<p>${window.BILI_LINE}</p>`:""}
 <button class="pb f-btn" id="ok">关闭</button></div></div>`);ui.append(m);m.querySelector("#ok").onclick=()=>{AU.sfx("ui");m.remove()}};
function titleRow(){const s=ui.querySelector(".layer.title");if(!s||s.querySelector("#mail"))return;const row=s.querySelectorAll(".trow")[0];if(!row)return;
 const r2=h(`<div class="trow"><button class="pb f-dark sm" id="mail">信箱${mailUnread()?"<i class='dot'></i>":""}</button>${ZAN_ON?`<button class="pb f-dark sm" id="zan">赞赏作者</button>`:""}</div>`);row.after(r2);
 r2.querySelector("#mail").onclick=()=>{AU.unlock();AU.sfx("ui");UI.mail()};if(ZAN_ON)r2.querySelector("#zan").onclick=()=>{AU.unlock();AU.sfx("ui");UI.zan()}}
{const _t=UI.title;UI.title=function(){_t.apply(this,arguments);titleRow()}}titleRow();
