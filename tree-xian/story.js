/* ===================== 主线（1.1.0） =====================
   线索：老树砍不断，根往下连着一层层世界，最底下卡着一只手。以前有个砍柴的走到过这儿，没回来。
   每个大境界一段，三阶、六阶各一句。[谁, 说什么]；谁：nw 奶蛙 tree 老树，其他是道友的图名，hand 造物之手 */
"use strict";
const WHO={nw:"奶蛙",tree:"老树",ck:"奶鸡",ct:"奶猫",dg:"奶狗",ms:"奶鼠",hr:"奶马",eg:"奶蛋",m6:"奶蛙长老",an:"安迪",hand:"造物之手",j0:"扫地的老头",j1:"豆腐大娘",j2:"守城的兵",j3:"带孩子的爹",j4:"修鞋的",j5:"算账的掌柜",j6:"守井的姑娘",j7:"抄书的先生",j8:"旧画",hd:"门环"};
const TALE=[
["柴火",[["nw","家里没柴了，今天多砍几斧。"],["tree","你昨天也这么说。砍吧，第二天我又长回来了。"],["nw","你会说话？"],["tree","砍满九圈，我告诉你我为什么砍不断。"]]],
["根",[["nw","山呢？我刚才还在山上。"],["tree","你把第一圈砍穿了，这是我的根扎到的地方。"],["nw","你的根扎到了别的星星上？"],["tree","往下还有很多层。最底下卡着个东西，我也想知道是什么。"]]],
["烫",[["nw","这一圈怎么是热的。"],["tree","这截根泡在太阳里，泡了好几万年。"],["dg","等等我！山下的柴涨价了，大家都来找你了。"],["nw","那你们帮我捡，我来砍。"]]],
["云里",[["ct","你走以后，山上那棵树还在长。"],["nw","那棵也是它。"],["tree","以前也有人砍到过这儿，拿的也是柴斧。"],["nw","后来呢？"],["tree","后来他接着往下砍了。"]]],
["地盘",[["tree","从这儿起，砍下来的地方都算你的。"],["nw","我要地方干嘛，我要柴。"],["hr","我跑了一圈，有人在边上立界碑，说这块是他家的。"],["nw","去跟他说一声，我砍完就走。"]]],
["肚子里",[["nw","我肚子里怎么有个村子？"],["ms","还有集市，我刚逛完，东西不贵。"],["tree","你砍得太久，这些世界就在你身体里长出来了。"],["tree","小心一点，里面有一只和你长得一模一样的。"]]],
["到头了",[["m6","到头了。我年轻的时候走到这儿，就回去了。"],["nw","为什么回去？"],["m6","到饭点了。"],["tree","那个砍柴的没回去。他从这儿翻了出去。"]]],
["一把旧斧头",[["an","你看，河边插着一把斧头。"],["nw","跟我的一样，柄上也缠了布。"],["tree","是他的。他渡河的时候嫌沉，放下了。"],["nw","那他拿什么砍？"],["tree","用手。"]]],
["等人的兵",[["nw","这些兵站在这儿等谁？"],["tree","等他。他在这儿当过霸主，当了三天，嫌椅子硬，又走了。"],["nw","没跟他们说一声？"],["tree","没有。你去说吧，不过他们得先打输了才听。"]]],
["很多棵树",[["nw","每个泡泡里都有一棵你。"],["tree","每棵树底下，都有一个说要砍柴的你。"],["nw","他们砍到哪儿了？"],["tree","大部分昨天就回家了。砍到这一圈的，只有他，和你。"]]],
["最后一圈",[["tree","到底了。卡在我根底下的，就是他的手。"],["nw","他在下面干嘛？"],["tree","他当了神，想把我连根拔起来看看，结果手卡住了，卡了很久。"],["nw","那我把你砍断，他不就出来了。"],["tree","是啊。所以我一直在等一个砍得断的人。"]]]];
const TEND=["回家",[["hand","出来了，谢谢。手都麻了。"],["nw","你就是那个砍柴的？"],["hand","是。我出门的时候，家里也没柴了。"],["tree","那我呢，还砍吗？"],["nw","明天再来。今天的够烧了。"]]];
/* 三阶、六阶：一句闲话 */
const MUT=[[["tree","手法不错，就是慢了点。"],["nw","斧头好像变轻了。"]],[["tree","这颗星星以前有海。"],["nw","站在这儿能看见家里那座山。"]],[["tree","出汗了吧，我也是。"],["dg","我尾巴尖有点糊了。"]],[["nw","云里有鲸鱼在叫。"],["ms","我藏了点灵木，你别告诉别人。"]],[["hr","地方太大了，巡一圈要三天。"],["tree","他当年在这儿坐了很久。"]],[["nw","村里给我立了个像，不太像。"],["eg","我在你肚子里，算不算被你吃了？"]],[["m6","再往前，我就没走过了。"],["tree","你听，外面有水声。"]],[["nw","河里漂过去一块木头，是我砍的。"],["tree","他那把斧头别捡，沉。"]],[["an","当霸主累不累？"],["nw","椅子是真的硬。"]],[["tree","旁边那个泡泡里，你今天睡过头了。"],["nw","还有一个我，斧头拿反了。"]],[["tree","手动了一下，他听见你了。"],["nw","别急，还有几斧。"]]];
const face=(k,r)=>k==="tree"?`<canvas width="60" height="60" data-t="${r}"></canvas>`:k==="hand"?mi(10,5):k==="hd"?m6(117):/^j\d$/.test(k)?`<i class="ju" style="background-position:${k[1]*100/9}% 0"></i>`:`<img src="img/f_${k}.png" alt="">`;
const leafs=()=>$$("#ta canvas").forEach(c=>{const t=ART.scene(+c.dataset.t,184,190,148).t,g=c.getContext("2d");g.imageSmoothingEnabled=false;const w=Math.min(t.lf.width,96);g.drawImage(t.tr,(t.tr.width-w)/2,0,w,w,0,0,60,60);g.drawImage(t.lf,(t.lf.width-w)/2,0,w,w,0,0,60,60)});
let TA=null;
/* 说话：点一下下一句，能跳过。砍树照常进行 */
function tell(t,r,done){const[ti,L]=t;TA={L,i:-1,r,done};const e=$("#ta");e.hidden=false;e.innerHTML=`<div class="tc"><div class="tf"></div><div class="tt"><b></b><p></p></div></div><div class="tn"><span>${ti}</span><button>跳过</button></div>`;e.querySelector("button").onclick=v=>{v.stopPropagation();click();tEnd()};e.onclick=()=>{click();tNext()};tNext()}
function tNext(){if(!TA)return;const l=TA.L[++TA.i];if(!l)return tEnd();const e=$("#ta");e.querySelector(".tf").innerHTML=face(l[0],TA.r);e.querySelector("b").textContent=WHO[l[0]];e.querySelector("p").textContent=l[1];const c=e.querySelector(".tc");c.classList.remove("on");void c.offsetWidth;c.classList.add("on");leafs();AU.k("click",.35,l[0]==="tree"?.6:1.25)}
function tEnd(){const d=TA&&TA.done;TA=null;$("#ta").hidden=true;$("#ta").innerHTML="";if(d)d()}
/* 到了新地方讲一段；打怪、渡劫、开着面板的时候先等着 */
function tale(){if(TA||!playing||J||F||DU||WK||open_()||tab>=0||S.run.dead)return;const r=realmOf();if(!S.sty[r]&&r===N.ri(S.max)){S.sty[r]=1;save();return tell(TALE[r],r)}if(S.mon["10_5"]&&!S.sty.end){S.sty.end=1;save();return tell(TEND,10)}}
let mtT;function mutter(){const s=S.run.s,k=s%9;if((k!==3&&k!==6)||s>98||s!==S.max)return;const l=MUT[realmOf()][k===3?0:1],e=$("#mt");clearTimeout(mtT);mtT=setTimeout(()=>{if(F||J||DU||TA)return;e.innerHTML=`<b>${WHO[l[0]]}</b>${l[1]}`;e.className="on";mtT=setTimeout(()=>e.className="",4200)},2300)}
function taleList(){const m=N.ri(S.max);panel("剧情",TALE.map((t,r)=>`<button class="ml" data-r="${r}" ${r>m?"disabled":""}>${r>m?"？？？":t[0]}<small>${N.PLACE[r]}</small></button>`).join("")+(S.sty.end?`<button class="ml" data-r="e">${TEND[0]}<small>结局</small></button>`:"")+[[S.clan.on,CLT,6,"奶蛙族"],[S.sty.top,TOPT,10,"万族榜"],...VT.map((v,i)=>[S.vd>i,v,10,"闯轮回"]),...BT.map((v,i)=>[S.jb>i,v,10,`界兽 ${N.K9[i]}阶`]),[S.jb>7,VEND,10,"真结局"]].map((q,i)=>q[0]?`<button class="ml" data-x="${i}">${q[1][0]}<small>${q[3]}</small></button>`:"").join(""));$$("#pB .ml").forEach(b=>b.onclick=()=>{click();$("#pan").hidden=true;sheet(-1);if(b.dataset.x!=null){const q=[CLT,TOPT,...VT,...BT,VEND][+b.dataset.x];return tell(q,+b.dataset.x?10:6)}const r=b.dataset.r;r==="e"?tell(TEND,10):tell(TALE[+r],+r)})}
