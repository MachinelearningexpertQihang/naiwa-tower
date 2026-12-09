/* ===================== 奶蛙卡牌 · 卡面数据生成 =====================
   版式照标准集换式卡牌：阶段、名字、HP、属性 → 插画 → 图鉴信息 → 招式 → 弱点/抗性/撤退 → 图鉴说明 → 插画师、系列、编号、稀有度
   同一张卡每次生成都一样（按卡的 id 当随机种子） */
const TYPES={
 milk:{n:"奶",c1:"#fff3d6",c2:"#e8cf9a",ink:"#7a5a2a"},
 water:{n:"水",c1:"#d6ecff",c2:"#6fb3e8",ink:"#1f4f86"},
 fire:{n:"火",c1:"#ffe0cc",c2:"#f08a5a",ink:"#8a2a12"},
 ice:{n:"冰",c1:"#e8fbff",c2:"#8fd6ee",ink:"#1f6a86"},
 thunder:{n:"雷",c1:"#fff8c8",c2:"#f2cf3a",ink:"#7a5a00"},
 grass:{n:"草",c1:"#e6f7d6",c2:"#8fcf6a",ink:"#2f6a1f"},
 dark:{n:"暗",c1:"#e6def2",c2:"#7a68a0",ink:"#2a1f42"},
 light:{n:"光",c1:"#fffbe6",c2:"#f5dc8a",ink:"#7a6010"},
};
const WEAK={milk:"dark",water:"thunder",fire:"water",ice:"fire",thunder:"grass",grass:"fire",dark:"light",light:"dark"};
const RESIST={water:"fire",fire:"grass",grass:"water",ice:"water",dark:"milk",light:"thunder"};
const MOVES={
 milk:["撞一下","肚皮弹","打滚","喷奶","呱呱叫","圆滚滚冲撞","弹舌头","奶拳","坐扁你","打嗝"],
 water:["泡泡","水枪","跳水","潮汐","吐泡泡","大浪","水花拍","泥浆喷射","漩涡"],
 fire:["火花","烫一下","熔岩拳","火焰喷射","烤一烤","沸腾冲撞","火球","炭火踢"],
 ice:["冰锥","冻住","寒气","雪球","冰霜吐息","冰面滑铲","暴风雪","冰封"],
 thunder:["电一下","雷鸣","落雷","静电","十万伏特奶","闪电拳","电光一闪"],
 grass:["藤鞭","撒孢子","光合作用","叶片刀","缠绕","蘑菇爆炸","花粉"],
 dark:["偷袭","影子爪","噩梦","诅咒","夜袭","吸血","暗影球","鬼脸"],
 light:["闪光","星光","祝福","流星","圣光拳","月光","许愿"],
};
const FX=["抛 1 次硬币，正面的话对手的奶蛙陷入麻痹。","这只奶蛙回复 20 点 HP。","给对手备战区的 1 只奶蛙也造成 10 点伤害。","下个对手的回合，这只奶蛙受到的伤害 -20。","抛 2 次硬币，每次正面多造成 20 点伤害。","对手的奶蛙陷入睡眠。","从牌库抽 1 张卡。","这只奶蛙也受到 10 点伤害。","对手的奶蛙陷入中毒。","如果对手的奶蛙有伤害，多造成 30 点伤害。"];
const SPECIES={frog:"奶蛙",cat:"奶猫",chick:"奶鸡",horse:"奶马",dog:"奶狗",mouse:"奶鼠",egg:"奶蛋",snake:"奶蛇",magic:"奶蛙",blood:"奶蛙"};
function seeded(s){let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function typeOf(c){const n=c.n+c.d;
 if(/冰|雪|霜|极光|冻/.test(c.n))return"ice";if(/熔岩|火|焰|炎|锅炉|烫|沸/.test(c.n))return"fire";if(/雷|电/.test(c.n))return"thunder";
 if(/幽灵|鬼|月夜|伯爵|吸血|诅咒|深渊|魔|影|暗|夜|骸骨|瘟疫|女巫/.test(c.n))return"dark";if(/星|光|天使|金|神|圣|宇宙|时之|彩虹/.test(c.n))return"light";
 if(/草|苔|蘑菇|森|叶|花|莲/.test(c.n))return"grass";if(/水|海|泥沼|沼泽|湿|泡|鱼|潮/.test(c.n))return"water";
 const r=seeded(c.id)();return r<.55?"milk":r<.7?"water":r<.8?"grass":r<.9?"thunder":"light"}
const GEN={};
function cardInfo(id){if(GEN[id])return GEN[id];const c=CARDS[id],R=seeded(id),ty=typeOf(c),rk={R:1,UR:2,SR:3,SSR:4}[c.r];
 const hp=[0,[50,80],[70,100],[90,130],[150,230]][rk];const HP=Math.round((hp[0]+R()*(hp[1]-hp[0]))/10)*10;
 const pool=MOVES[ty].slice();const pickM=()=>pool.splice(Math.floor(R()*pool.length),1)[0]||"撞一下";
 const nm=rk>=3||R()<.4?2:1;const moves=[];
 for(let i=0;i<nm;i++){const strong=i===nm-1;const base=[0,30,40,55,90][rk]*(strong?1:.5)*(1+R()*.6);const dmg=Math.max(10,Math.round(base/10)*10);
  const cost=Math.max(1,Math.min(4,Math.round(dmg/30)+(strong?0:0)));const costs=[];for(let k=0;k<cost;k++)costs.push(k===0||R()<.6?ty:"any");
  moves.push({n:pickM(),dmg:dmg+(R()<.2&&strong?"+":""),cost:costs,fx:R()<(strong?.55:.35)?FX[Math.floor(R()*FX.length)]:""})}
 const sp=SPECIES[c.fam]||"奶蛙";const H=(.2+R()*(rk*.35)).toFixed(1),W=(1+R()*rk*6).toFixed(1);
 const boss=c.set==="tower"&&rk===4;
 const info={ty,hp:HP,moves,weak:WEAK[ty],resist:R()<.45?RESIST[ty]:null,retreat:Math.min(4,Math.max(0,Math.round(rk*.7+R()*1.2)-1)),
  stage:boss?"首领":rk>=4?"二阶进化":rk===3?"一阶进化":"基础",dex:`${TYPES[ty].n}属性${sp} · 身高 ${H}m · 体重 ${W}kg`};
 GEN[id]=info;return info}
/* 系列编号：按稀有度、名字排序 */
const SETNO={};for(const s of Object.keys(SETS)){const L_=CARD_IDS.filter(k=>CARDS[k].set===s).sort((a,b)=>({R:0,UR:1,SR:2,SSR:3}[CARDS[a].r]-{R:0,UR:1,SR:2,SSR:3}[CARDS[b].r])||CARDS[a].n.localeCompare(CARDS[b].n,"zh"));L_.forEach((k,i)=>SETNO[k]=[i+1,L_.length])}
const RSYM={R:"●",UR:"◆",BR:"◐",BUR:"◈",SR:"★",SSR:"★★",FSR:"★",FSSR:"★★★",RSR:"✦",RSSR:"✦✦"};
const tyIcon=t=>`<i class="ty ty-${t}">${t==="any"?"":TYPES[t].n}</i>`;
/* 一张卡的 HTML。tier：R UR SR SSR FSR FSSR */
function cardHTML(id,tier,o={}){const c=CARDS[id],I=cardInfo(id),T=TYPES[I.ty],no=SETNO[id]||[0,0];tier=tier||c.r;
 const cls=`pc t-${I.ty} r-${tier}${tier==="SR"||tier==="FSR"?" holo":""}${tier==="SSR"||tier==="FSSR"?" full":""}${tier==="FSR"||tier==="FSSR"?" foil":""}${tier==="FSSR"?" rainbow":""}${tier==="RSR"||tier==="RSSR"?" sa":""}${tier==="BR"||tier==="BUR"?" bw":""}`;
 const mv=I.moves.map(m=>`<div class="mv"><span class="mvC">${m.cost.map(tyIcon).join("")}</span><b class="mvN">${m.n}</b><em class="mvD">${m.dmg}</em>${m.fx?`<p class="mvF">${m.fx}</p>`:""}</div>`).join("");
 return`<div class="${cls}" style="--c1:${T.c1};--c2:${T.c2};--ink:${T.ink}"><div class="pcIn">
 <div class="pcHead"><span class="pcStage">${I.stage}</span><b class="pcName">${c.n}</b><span class="pcHp"><small>HP</small>${I.hp}</span>${tyIcon(I.ty)}</div>
 <div class="pcArt"><img src="art/${c.img}.webp" alt="" draggable="false" loading="lazy"><i class="pcHolo"></i></div>
 <div class="pcDex">${I.dex}</div>
 <div class="pcMoves">${mv}</div>
 <div class="pcWRR"><span>弱点 ${tyIcon(I.weak)}×2</span><span>抗性 ${I.resist?tyIcon(I.resist)+"-30":"—"}</span><span>撤退 ${I.retreat?Array(I.retreat).fill(tyIcon("any")).join(""):"—"}</span></div>
 <div class="pcFlav">${c.d||""}</div>
 <div class="pcFoot"><span>插画 奶蛙工作室</span><span class="pcSet"><i class="setSym s-${c.set}"></i>${String(no[0]).padStart(3,"0")}/${no[1]}<b class="rsym">${RSYM[tier]}</b></span></div>
 </div><i class="pcFoil"></i><i class="pcGlare"></i></div>`}
