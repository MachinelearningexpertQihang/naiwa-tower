/* 奶蛙冒险队 · 信箱 + 排行榜（1.0.1）。读过、领过记在 SV.seen["m_"+id]：1 读过，2 领过；合并只往前走，换手机不会重复领 */
"use strict";
const MAILS=[
 {id:"v106",t:"1.0.6：弹珠金币不会再丢",d:"12 月 26 日",g:{mb:60,en:30},b:["队长好！","<b>更新以后弹珠、金币没了</b>：打开游戏时云端偶尔读回来是空的，游戏把你当成了新玩家，还把空存档存了上去。现在读到空的会反复再读，存档也在云端轮流存两份，坏一份还有一份。","<b>弹珠台</b>：一直连着弹的时候以前不存，现在每几秒存一次。","<b>已经丢了的</b>：进主页会按你打过的关，把队伍和窝的等级补回来，营地的金币也补一份。","<b>三连完还是进不去</b>：以前只认三条视频，现在我们发过的视频都算，点赞、投币、收藏分在几条视频上也行。","对不起，让你白攒了。"]},
 {id:"v105",t:"1.0.5：修好丢进度",d:"12 月 25 日",g:{mb:60,en:50},b:["队长好！","<b>进度丢了</b>：打到第二章以后，存档太长，云端一直没存上，再进来就从头开始了。现在能存上，没连上会一直重试，主页底下写着存到云端没有。","<b>已经丢了的</b>：上过星星榜的，进游戏会按榜上的星数把关卡补回来，首通奖励一起补。伙伴没有记录，补不了，对不起。","<b>两倍速</b>：打仗时点暂停下面的「1倍」，再点一下变回来。","<b>出怪</b>：场上打空了，下一只马上来，不用干等。"]},
 {id:"v102",t:"1.0.2：弹珠台修好了",d:"12 月 22 日",g:{mb:200,cd:100},b:["队长好！急着修了两个问题：","<b>弹珠台一片空白</b>：有些手机点进去会卡住，现在能正常玩了。","<b>在 B站 里也被拦住</b>：明明在 B站 打开，还提示「请到 B站 里玩」，已经修好。","给大家添麻烦了，这些弹珠拿去弹个痛快！"]},
 {id:"v101",t:"1.0.1：更难了，也更好听了",d:"12 月 22 日",g:{mb:200,cd:150,en:100},b:["队长好！这次改了这些：","<b>难度往上提了一截</b>：怪更硬、走得更快、咬得更疼，每波也更多。打不过就去弹珠台和扭蛋把队伍变强，再回来报仇。","<b>音乐全部重写</b>：14 首，每首 2 到 3 分钟，有主题、副歌和间奏，不再几十秒就重来。","<b>有主页了</b>，信箱和排行榜也都放在主页。","<b>血条和暂停键</b>不会再被手机顶上的灵动岛和按钮挡住。","随信附上一点补给，先把队伍喂饱！"]},
 {id:"hello",t:"来自制作人的一封信",d:"奶蛙工作室",g:{mb:60,en:50},b:["亲爱的队长：","我们是<b>龙井茉莉</b>和<b>乔乔</b>，这个游戏就我们两个人在做。","冒险队有 100 关、29 个首领和 61 个伙伴，大部分都是从《奶蛙之塔》里请来的老熟人。","卡关了、碰到 bug、想到好玩的点子，都欢迎留言，<b>每一条我们都会看</b>。","祝你一路不丢窝，奶蛙越攒越多！"]}];
const mailSt=m=>SV.seen["m_"+m.id]||0,mailNew=()=>MAILS.some(m=>mailSt(m)<2);
const giftT=g=>Object.keys(g).map(k=>`<span>${ic(k)}${g[k]}</span>`).join("");
let backHome=0;const fromHome=()=>{backHome=!$("#home").hidden||backHome};
function drawMail(){fromHome();openPanel("信箱",MAILS.map((m,i)=>`<button class="ml${mailSt(m)<2?" nw":""}" data-i="${i}"><b>${m.t}</b><small>${m.d}　${mailSt(m)===2?"礼物已领":"有礼物"}</small></button>`).join(""));document.querySelectorAll(".ml").forEach(b=>b.onclick=()=>{click();readMail(+b.dataset.i)})}
function readMail(i){const m=MAILS[i];if(!mailSt(m)){SV.seen["m_"+m.id]=1;save()}
 openPanel(m.t,`<div class="let">${m.b.map(p=>`<p>${p}</p>`).join("")}<p class="sg">奶蛙工作室</p></div><div class="cur4 gf">${giftT(m.g)}</div><button class="ob" id="mG" ${mailSt(m)===2?"disabled":""}>${mailSt(m)===2?"领过了":"领取礼物"}</button>`,drawMail);
 $("#mG").onclick=()=>{if(CLOUD==="wait")return toast("云存档还在读，等几秒再领");if(mailSt(m)===2)return;AU.init();SV.seen["m_"+m.id]=2;gain(m.g);upload();AU.play("k_levelup",.7);AU.k("coins",.6);AU.play("laugh1",.8);readMail(i)}}
/* 排行榜：3 号总星、1 号无尽、2 号本周讨伐 */
const RKS=[["总星星",3,"all","星"],["无尽",1,"all","波"],["本周讨伐",2,"week","分"]];
async function drawRank(t=0){fromHome();const[,bd,per,u]=RKS[t];openPanel("排行榜",`<div class="tabs">${RKS.map((r,i)=>`<button class="${i===t?"on":""}">${r[0]}</button>`).join("")}</div><p class="cnt" id="myR"></p><div id="rkL"><p class="cnt">正在读取……</p></div>`);
 document.querySelectorAll("#pB .tabs button").forEach((b,i)=>b.onclick=()=>{click();drawRank(i)});
 const box=$("#rkL"),L=await rank(bd,per);if(!box.isConnected)return;box.innerHTML=rankH(L,u);const T=window.toy;if(T&&T.getMyRank)try{const r=await tmo(T.getMyRank({board:bd,period:per}),5000),e=$("#myR");if(e&&box.isConnected)e.textContent=r&&r.ranked?`我排第 ${r.rank} 名，${r.score} ${u}`:"我还没上榜"}catch(e){}}
/* 从主页打开的面板，关掉回主页 */
$("#pX").addEventListener("click",()=>{if(backHome&&$("#panel").hidden){backHome=0;goHome()}});
$("#hM").onclick=()=>{click();drawMail()};$("#hR").onclick=()=>{click();drawRank()};
{const g=goHome;goHome=function(){backHome=0;g();$("#hM").classList.toggle("dot",mailNew())}}
