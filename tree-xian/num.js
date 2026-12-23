/* 奶蛙砍树修仙 · 数值和规则（不碰画面，机器人 tools/sim.cjs 直接用）
   境界名单独放 REALM，想换体系只改这一张表 */
"use strict";
(function(G){
const REALM=["学徒级","行星级","恒星级","宇宙级","域主级","界主级","不朽级"],NUM="一二三四五六七八九".split("");
const PLACE=["小区楼下","一整颗星球","太阳边上","星云深处","自己的领域","体内小世界","宇宙尽头"];
const Q=[["白","#d8d8d0"],["绿","#6fd45a"],["蓝","#4aa8ff"],["紫","#b56bff"],["橙","#ff9a2e"],["红","#ff4b4b"],["金","#ffe14a"],["彩","#ff7ae0"]],QM=[1,1.6,2.6,4.2,7,12,20,36];
const SLOT=[["ax","斧头",["塑料玩具斧","折叠凳","平底锅","消防斧","菜刀绑竹竿","大魔王的叉子","电锯没插电","开天小板斧"]],["hd","头",["一次性浴帽","锅盖","纸箱","安迪的头盔","半个西瓜皮","红绿灯","长老的发套","会发光的电饭煲"]],["bd","身",["大裤衩","秋衣","快递袋","雨披","奶奶织的毛衣","外卖员马甲","凉席铠甲","星空被套"]],["ft","脚",["一只袜子","人字拖","雨靴","溜冰鞋","恐龙拖鞋","弹簧鞋","风火平衡车","踩着两朵云"]],["hn","手",["塑料袋","橡胶手套","烤箱手套","拳击手套","一只龙虾钳","机械手","功夫护腕","无敌大巴掌"]],["rg","挂件",["皮筋","门禁卡","钥匙扣","煮鸡蛋","空调遥控器","小区车位证","迷你神树","奶蛙本蛙手办"]]];
/* 伙伴：到了第几阶来投奔，每级加多少 */
const PAL=[["ck","奶鸡",11,"exp",.10,"经验"],["ct","奶猫",14,"crit",.012,"暴击率"],["dg","奶狗",17,"wood",.15,"木头"],["ms","奶鼠",20,"off",.06,"离线收益"],["hr","奶马",24,"spd",.03,"自动砍的速度"],["eg","奶蛋",29,"luck",.004,"好东西的概率"],["m6","奶蛙长老",35,"exp",.18,"经验"],["an","安迪",42,"all",.12,"所有收益"]];
const MAX=63,OFFH=8;
/* 经验表：tools/calib.cjs 算的，先定每一阶要砍多少斧，再乘机器人砍到那时候的力气；40 阶以后按比例往上推 */
const NEED=/*N*/[40,147,439,1270,3930,8690,23200,50700,96700,1270000,4400000,12600000,32600000,84300000,224000000,578000000,1500000000,3960000000,7440000000,14100000000,27400000000,54600000000,101000000000,198000000000,376000000000,715000000000,1390000000000,5090000000000,10000000000000,20400000000000,41200000000000,86500000000000,167000000000000,348000000000000,675000000000000,2150000000000000,7930000000000000,15300000000000000]/*N*/;
const need=s=>s<NEED.length?NEED[s]:Math.round(NEED[NEED.length-1]*Math.pow(NG,s-NEED.length+1)),NG=/*G*/2.288/*G*/;
const lv=s=>Math.pow(1.32,s),wl=s=>Math.pow(1.2,s);
const fresh=()=>({s:0,x:0,w:0,g:{},up:{tree:0,str:0,spd:0},n:0});
const mk=()=>({v:1,rev:0,run:fresh(),max:0,fruit:0,reb:0,pal:{},hits:0,best:0,t:0,seen:{},ml:{},pass:0,vs:.9,vm:.4,cd:0});
function palSum(S,k){let t=0;for(const p of PAL)if(p[3]===k)t+=(S.pal[p[0]]||0)*p[4];return t}
const E={
 atk:S=>{let p=2;for(const k in S.run.g)p+=S.run.g[k].p;return p*Math.pow(1.16,S.run.up.str)},
 all:S=>(1+.6*S.fruit)*(1+palSum(S,"all")),
 exp:S=>E.atk(S)*E.all(S)*(1+palSum(S,"exp")),
 crit:S=>.06+palSum(S,"crit"),
 luck:S=>Math.min(.66,.25+S.run.up.tree*.011+palSum(S,"luck")),
 rate:S=>(1.2+S.run.up.spd*.12)*(1+palSum(S,"spd")),
 wood:S=>wl(S.run.s)*(1+palSum(S,"wood"))*(1+palSum(S,"all"))*(1+.25*S.fruit),
 off:S=>.5+palSum(S,"off"),
 auto:S=>S.max>=9,
 power:S=>Math.round(E.exp(S)*(1+E.crit(S)*2)*10)};
const UP={tree:["浇水","神树长得好，掉的东西更好",30,1.62,40],str:["练力气","每一斧都更疼",18,1.42,999],spd:["磨斧头","自己砍得更快",70,1.75,20]};
const cost=(S,k)=>Math.round(UP[k][2]*Math.pow(UP[k][3],S.run.up[k])),palCost=(S,i)=>Math.round(400*Math.pow(1.2,PAL[i][2])*Math.pow(1.7,S.pal[PAL[i][0]]||0));
const buy=(S,k)=>{const c=cost(S,k);if(S.run.w<c||S.run.up[k]>=UP[k][4])return false;S.run.w-=c;S.run.up[k]++;return true};
const buyPal=(S,i)=>{const p=PAL[i],c=palCost(S,i);if(S.max<p[2]||S.run.w<c)return false;S.run.w-=c;S.pal[p[0]]=(S.pal[p[0]]||0)+1;return true};
/* 到顶了：九阶满，等渡劫（只有大境界卡，小阶自动升） */
const ready=S=>S.run.s<MAX&&S.run.s%9===8&&S.run.x>=need(S.run.s);
/* 品质封顶：学徒级最多紫，每升一个大境界多开一档 */
const qcap=S=>Math.min(7,3+(S.run.s/9|0));
/* 砍一斧。返回这一斧发生了什么 */
function hit(S,R){R=R||Math.random;const r=S.run,o={};S.hits++;r.n++;const c=R()<E.crit(S);o.crit=c;o.e=E.exp(S)*(c?3:1);
 r.x+=o.e;r.w+=E.wood(S)*.25;
 if(r.n<=3||R()<.34){const slot=r.n<=3?r.n-1:Math.floor(R()*6),u=E.luck(S);let q=0;const top=qcap(S);while(q<top&&R()<u)q++;const k=SLOT[slot][0],g={q,p:lv(r.s)*QM[q]*(.85+R()*.3)};o.slot=slot;o.q=q;const a=r.g[k];if(!a||g.p>a.p){r.g[k]=g;o.up=1;if(a)o.w=E.wood(S)*(a.q+1)}else o.w=E.wood(S)*(q+1);if(o.w)r.w+=o.w}
 while(r.x>=need(r.s)){if(r.s%9===8&&r.s<MAX){r.x=need(r.s);break}r.x-=need(r.s);r.s++;o.lvl=1}
 if(r.s>S.max){S.max=r.s}return o}
function ascend(S){if(!ready(S))return false;S.run.x=0;S.run.s++;if(S.run.s>S.max)S.max=S.run.s;return true}
/* 转生：宇宙级开始。道果按这一世走到多远给，第二次走得更远才划算 */
const fruits=S=>S.run.s<27?0:Math.floor(3+Math.pow(S.run.s-27,1.2));
function rebirth(S){const f=fruits(S);if(!f)return 0;S.fruit+=f;S.reb++;S.run=fresh();S.run.s=0;return f}
function offline(S,sec){sec=Math.min(sec,OFFH*3600);if(!E.auto(S)||sec<60)return null;const a={s:S.run.s,w:S.run.w,h:S.hits},n=Math.floor(sec*E.rate(S)*E.off(S));let up=0,best=-1;for(let i=0;i<n;i++){const o=hit(S);if(o.up){up++;if(o.q>best)best=o.q}}return{sec,n,ds:S.run.s-a.s,w:S.run.w-a.w,up,best}}
const name=s=>s>=MAX?`不朽级 第${s-MAX+1}层`:`${REALM[s/9|0]} ${NUM[s%9]}阶`;
const fmt=v=>{if(v<1e4)return String(Math.floor(v));const U=["万","亿","兆","京","垓","秭","穰","沟","涧","正","载"];let i=-1;while(v>=1e4&&i<U.length-1){v/=1e4;i++}return(v<10?v.toFixed(2):v<100?v.toFixed(1):Math.floor(v))+U[i]};
const N={qcap,NEED,REALM,PLACE,NUM,Q,QM,SLOT,PAL,MAX,OFFH,UP,need,E,cost,palCost,buy,buyPal,ready,hit,ascend,fruits,rebirth,offline,name,fmt,mk,fresh};
if(typeof module!=="undefined")module.exports=N;else G.N=N;
})(typeof window!=="undefined"?window:globalThis);
