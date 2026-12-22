/* 奶蛙冒险队 · 信箱。读过、领过记在 SV.seen["m_"+id]：1 读过，2 领过 */
"use strict";
const MAILS=[
 {id:"v102",t:"1.0.2：弹珠台修好了",d:"12 月 22 日",g:{mb:200,cd:100},b:["队长好！急着修了两个问题：","<b>弹珠台一片空白</b>：有些手机点进去会卡住，现在能正常玩了。","<b>在 B站 里也被拦住</b>：明明在 B站 打开，还提示「请到 B站 里玩」，已经修好。","给大家添麻烦了，这些弹珠拿去弹个痛快！"]},
 {id:"v101",t:"1.0.1：更难了，也更好听了",d:"12 月 22 日",g:{mb:200,cd:150,en:100},b:["队长好！这次改了这些：","<b>难度往上提了一截</b>：怪更硬、走得更快、咬得更疼，每波也更多。打不过就去弹珠台和扭蛋把队伍变强，再回来报仇。","<b>音乐全部重写</b>：14 首，每首 2 到 3 分钟，有主题、副歌和间奏，不再几十秒就重来。","<b>有主页了</b>，信箱也放在主页。","<b>血条和暂停键</b>不会再被手机顶上的灵动岛和按钮挡住。","随信附上一点补给，先把队伍喂饱！"]},
 {id:"hello",t:"来自制作人的一封信",d:"奶蛙工作室",g:{mb:60,en:50},b:["亲爱的队长：","我们是<b>龙井茉莉</b>和<b>乔乔</b>，这个游戏就我们两个人在做。","冒险队有 100 关、29 个首领和 61 个伙伴，大部分都是从《奶蛙之塔》里请来的老熟人。","卡关了、碰到 bug、想到好玩的点子，都欢迎留言，<b>每一条我们都会看</b>。","祝你一路不丢窝，奶蛙越攒越多！"]}];
const mailSt=m=>SV.seen["m_"+m.id]||0,mailNew=()=>MAILS.some(m=>mailSt(m)<2);
const giftT=g=>Object.keys(g).map(k=>`<span>${ic(k)}${g[k]}</span>`).join("");
let backHome=0;const fromHome=()=>{backHome=!$("#home").hidden||backHome};
function drawMail(){fromHome();openPanel("信箱",MAILS.map((m,i)=>`<button class="ml${mailSt(m)<2?" nw":""}" data-i="${i}"><b>${m.t}</b><small>${m.d}　${mailSt(m)===2?"礼物已领":"有礼物"}</small></button>`).join(""));document.querySelectorAll(".ml").forEach(b=>b.onclick=()=>{click();readMail(+b.dataset.i)})}
function readMail(i){const m=MAILS[i];if(!mailSt(m)){SV.seen["m_"+m.id]=1;save()}
 openPanel(m.t,`<div class="let">${m.b.map(p=>`<p>${p}</p>`).join("")}<p class="sg">奶蛙工作室</p></div><div class="cur4 gf">${giftT(m.g)}</div><button class="ob" id="mG" ${mailSt(m)===2?"disabled":""}>${mailSt(m)===2?"领过了":"领取礼物"}</button>`,drawMail);
 $("#mG").onclick=()=>{if(mailSt(m)===2)return;AU.init();SV.seen["m_"+m.id]=2;gain(m.g);upload();AU.play("k_levelup",.7);AU.k("coins",.6);AU.play("laugh1",.8);readMail(i)}}
/* 从主页打开的面板，关掉回主页 */
$("#pX").addEventListener("click",()=>{if(backHome&&$("#panel").hidden){backHome=0;goHome()}});
$("#hM").onclick=()=>{click();drawMail()};
{const g=goHome;goHome=function(){backHome=0;g();$("#hM").classList.toggle("dot",mailNew())}}
