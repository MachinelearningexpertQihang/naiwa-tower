/* 奶蛙冒险队 1.0 · 成就：新增的条目、分类、称号、达成弹窗 */
"use strict";
const st=k=>()=>SV.st[k]||0,sl_=()=>SV.slot.reduce((a,b)=>a+b,0),ca_=()=>sumS(SV.camp);
[[10,"噩梦开始了"],[50,"不怕做噩梦"],[100,"噩梦终结者"]].forEach(([g,n])=>A_("n"+g,n,`噩梦难度打过 ${g} 关`,()=>cnt(SV.hell),g,[g*12,g*12,90]));
[[1,"一口没咬到"],[20,"滴水不漏"],[60,"铜墙铁壁"]].forEach(([g,n])=>A_("pf"+g,n,`窝满血过关 ${g} 次`,st("perf"),g,[g*5+20,g*5+20,30]));
[[3,"一箭三雕"],[5,"一穿一串"],[8,"保龄球全中"]].forEach(([g,n])=>A_("o"+g,n,`一发打倒 ${g} 只怪`,st("shot"),g,[g*20,g*15,30]));
[[8,"彩虹开道"],[15,"寸草不生"]].forEach(([g,n])=>A_("ul"+g,n,`一次大招打倒 ${g} 只怪`,st("ultK"),g,[g*10,g*10,30]));
[[100,"看准了打"],[2000,"刀刀暴击"]].forEach(([g,n])=>A_("cr"+g,n,`打出 ${g} 次暴击`,st("crit"),g,[60+g/10,60+g/10,30]));
[[200,"知己知彼"],[3000,"五行大师"]].forEach(([g,n])=>A_("be"+g,n,`弹手打出 ${g} 次克制`,st("beat"),g,[60+g/15,60+g/15,30]));
[[10,"会拐弯"],[100,"台球高手"]].forEach(([g,n])=>A_("wa"+g,n,`弹墙以后打倒 ${g} 只怪`,st("wallK"),g,[g+40,g+30,30]));
[[10,"接招"],[80,"碎给你看"]].forEach(([g,n])=>A_("sm"+g,n,`撞碎首领扔的东西 ${g} 个`,st("smash"),g,[g*2+30,g*2+30,30]));
[[30,"越来越强"],[150,"练出来了"],[350,"满身肌肉"]].forEach(([g,n])=>A_("lv"+g,n,`七个位置加起来 ${g} 级`,sl_,g,[g,g,40]));
[[15,"安营扎寨"],[60,"营地升级"],[150,"豪华营地"]].forEach(([g,n])=>A_("ca"+g,n,`营地一共升 ${g} 级`,ca_,g,[g*2,g*2,40]));
A_("l6","全明星阵容","六个出战位置都是史诗或传说",()=>SV.team.filter(k=>PAL[k].r>1).length,6,[200,200,90]);
A_("zlose","没关系，再来","窝被攻破过一次",st("lose"),1,[60,40,20]);A_("znoult","不靠大招","打倒首领过关，一次大招都没放",st("noult"),1,[120,80,40]);A_("zmono","清一色","六个伙伴全是同一种属性，打赢一关",st("mono"),1,[120,120,60]);A_("zpoke","别戳啦","在设置里把版本号点了 10 下",st("poke"),1,[10,10,10]);
const ACAT=[["闯关",["c","h","n","s","b","e","w","pf"]],["战斗",["k","x","o","ul","cr","be","wa","sm","i","r","g"]],["收集",["p","f","m","mod","u","j","lv","ca","l","d"]],["隐藏",["zlose","znoult","zmono","zpoke"]]];
const catOf=a=>{const k=a.id.replace(/\d+$/,"");return ACAT.findIndex(c=>c[1].includes(k))};
/* 称号：领过的成就越多，称号越高；每升一档能领一份礼 */
const TITLE=[[0,"见习队长"],[8,"小队长"],[20,"冒险队长"],[35,"大队长"],[50,"传奇队长"],[70,"奶蛙之王"]];
const titleI=()=>{const n=cnt(SV.ach);let i=0;while(TITLE[i+1]&&n>=TITLE[i+1][0])i++;return i},titleGift=i=>({mb:i*80,cd:i*80,en:i*50});
const tier=a=>{const same=ACH.filter(q=>q.id.replace(/\d+$/,"")===a.id.replace(/\d+$/,"")),i=same.indexOf(a);return same.length<2?2:i===same.length-1?2:i};
const medal=(a,on_=1)=>`<i class="md t${tier(a)}${on_?"":" x"}">★</i>`;
/* 达成弹窗：排队一个一个出；老存档第一次进来，已经达成的不补弹 */
const AP={q:[],on:0};{const d=document.createElement("div");d.id="ap";document.body.appendChild(d)}
function apNext(){if(AP.on||!AP.q.length)return;if(!GD.el.hidden){setTimeout(apNext,1500);return}AP.on=1;const a=AP.q.shift(),d=$("#ap");d.innerHTML=`${medal(a)}<div><small>成就达成</small><b>${a.n}</b><span>${a.d}</span></div>`;d.className="on t"+tier(a)+(S?" mini":"");AU.play("k_levelup",.6,1.2);AU.play("k_bell",.5,1.5);setTimeout(()=>{d.className="";setTimeout(()=>{AP.on=0;apNext()},350)},2300)}
function achScan(){if(SV.all)return;const first=!SV.seen.a0;SV.seen.a0=1;for(const a of ACH){const k="a_"+a.id;if(SV.ach[a.id]||SV.seen[k]||a.v()<a.g)continue;SV.seen[k]=1;if(!first)AP.q.push(a)}apNext()}
/* 战斗里能当场破的记录：连击、一发几只、大招几只 */
function achLive(){if(!S||S.sim||S.over||SV.all)return;const T=SV.st;let c=0;for(const[k,v]of[["combo",S.best],["shot",S.shotMax],["ultK",S.ultMax]])if(v>(T[k]||0)){T[k]=v;c=1}if(c)achScan()}
setInterval(()=>{if(S&&!S.over)achLive();else if(!S&&CLOUD!=="wait"&&window.__built)achScan()},700);
