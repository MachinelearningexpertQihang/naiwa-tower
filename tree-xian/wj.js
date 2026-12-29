/* 1.4.0 的规则和数据（不碰画面，机器人能直接用）：天骄和称号、闯轮回三步、界兽八阶、绝地和宇宙至宝、奶蛙族、弟子、寻仇
   用户 12-26 定：称号「某某境无敌」要那个境界超脱、满淬、再打赢全部天骄；轮回分三步，每步能磨练，对应三阶界兽；至宝在绝地里 */
"use strict";
(function(G){const N=typeof module!=="undefined"?require("./num.js"):G.N,{MON,stdAt,E}=N,RACE=N.MS.RACE,K9="一二三四五六七八九";
/* ---------- 天骄：每个境界九位，第九位最强。天骄台上道果、至宝这些永久加成都不算，只比这一境练出来的本事 ---------- */
const TJN=["石阿满 林小柴 赵铁肩 白药 孟听雨 顾长亭 沈照 陆青衫 叶无樵","沙里飞 荒九 石敢当 莫回头 风二娘 霍星野 秦月 燕孤城 独孤行","赤霄 炎生 祝红莲 金不换 丹阳子 曜 离火 洛焚天 东方晓","云无咎 星河客 楚眠 夜航船 温不醉 闻人雪 司空星 慕容渊 谢长空","界山 镇岳 江独钓 韩千里 宁不语 封疆 萧半城 姬无夜 帝子昭","怀古 苏万象 庄生 须弥子 芥子僧 季沧海 方寸 太叔衡 一念生","长生王 不夜王 枯荣王 断水王 逆命王 白骨王 剑冢王 人间王 永劫王","渡川尊者 听潮尊者 观星尊者 执灯尊者 无妄尊者 摘月尊者 碎空尊者 天问尊者 太初尊者","铁衣霸主 横江霸主 焚城霸主 苍狼霸主 血旗霸主 裂土霸主 万骨霸主 吞天霸主 无双霸主","千面之主 镜湖之主 因果之主 虚实之主 岁月之主 万法之主 大梦之主 归墟之主 诸天之主","曙光真神 长夜真神 刑天真神 织命真神 审判真神 混沌真神 终末真神 造化父神 万灵母皇"].map(s=>s.split(" "));
const TJW=[20,120,60,180,260,110,45,24,14,9,9],tjPw=(r,k)=>stdAt(r*9+8)*.5*Math.pow(TJW[r]/.5,k/8);
/* 称号：每个「境界无敌」收益 +20%；榜上显示最高的那个 */
const RN2=["学徒境","行星境","恒星境","宇宙境","域主境","界主境","不朽境","尊者境","霸主境","宇宙之主境","真神境"],TTN=[...RN2.map(t=>t+"无敌"),"虚空真神","守界者"];
const top=S=>{if(S.jb>=8)return 13;if(S.vd>=3)return 12;let t=0;for(let r=0;r<11;r++)if(N.ttl(S,r))t=r+1;return t};
/* 三号榜一个数里塞进：最高称号、一共几个境界无敌、第几世。老分数小于一万，照样认得 */
const sc3=S=>top(S)*1e6+N.ttls(S)*1e4+Math.min(9999,S.reb+1),un3=v=>({t:Math.min(13,Math.floor(v/1e6)),n:Math.floor(v%1e6/1e4),reb:v%1e4});
/* ---------- 闯轮回：三步，每步先看那几个境界超脱没有，再打赢那时候的自己 ---------- */
const STEP=[{n:"前世路",rs:[0,1,2,3],at:98,h:5.5,jb:0,m:"前世的你",d:"拿着第一把柴斧，还不知道后面有这么远。"},{n:"今生路",rs:[4,5,6,7],at:104,h:7.5,jb:3,m:"今生的你",d:"你会的他都会，你刚学的他也会。"},{n:"来世路",rs:[8,9,10],at:111,h:9.5,jb:6,m:"来世的你",d:"他比你多走了一步，回头等你跟上来。"}];
const stepMiss=(S,k)=>STEP[k].rs.filter(r=>N.cz9(S,r)<9),/* 1.6：第一次闯要先是宇宙海第一；每一步的走法都得在蛙之世界里学会 */walkOk=(S,k)=>!N.X6||(S.vd||0)>k||N.has6(S,"wk",k),seaOk=S=>!N.X6||(S.vd||0)>0||N.X6(S).sea===1,stepOpen=(S,k)=>S.max>=N.MAX&&(S.vd||0)>=k&&(S.jb||0)>=STEP[k].jb&&seaOk(S)&&walkOk(S,k);
/* 1.6：连打三场不回血，要的灵魂一步比一步高 */const stepM=(k,w=2)=>({wv:w,soul:[900,1050,1200][k],r2:10,i:5,mir:k+1,sp:w===2?8:.5,race:"hun",wy:[["yao"],["yao","chong"],["hun","huo"]][k],n:["刚上路的你","走到一半的你",STEP[k].m][w],d:["他还不知道会输。","他开始怕了，所以更狠。",STEP[k].d][w],at:STEP[k].at-[4,2,0][w],h:[2.6,3.4,STEP[k].h*1.15][w],T:[55,60,95][w],pk:[2,2.5,3][w],hh:5});
/* 磨练：走完一步，那一步能磨 9 重，每重根骨 ×1.15 */
const mlCost=(S,k)=>Math.round(E.wood(S)*600*Math.pow(1.9,(S.ml3[k]||0))*(1+k*1.5)),mlUp=(S,k)=>{const c=mlCost(S,k);if((S.vd||0)<=k||S.ml3[k]>=9||S.run.w<c)return 0;S.run.w-=c;S.ml3[k]++;return 1};
/* ---------- 界兽：一只，打一次进化一次，一共八阶 ---------- */
const BE=[["刚醒","还没睡明白，张嘴就啃。",["chong"]],["生口","嘴长全了，一口一颗星。",["shou"]],["生足","长出十二只脚，会追人了。",["chong","yao"]],["生翼","翅膀一扇，三个宇宙熄灯。",["zhi","huo"]],["生鳞","每片鳞都是一个被它吃空的世界。",["ji","yin"]],["生首","又长出两个头，三张嘴一起吃。",["hun","huo"]],["吞星","身子里装着一整条天河，还在消化。",["lei","shou","ji"]],["完全体","所有世界加起来，只够它吃一顿。",["hun","huo","yao","chong"]]];
const BAT=[99,101,103,106,109,112,116,120],beast=k=>({r2:10,i:5,jb:k,sp:6+k*2,race:"shou",wy:BE[k-1][2],n:`界兽 ${K9[k-1]}阶`,sn:BE[k-1][0],d:BE[k-1][1],at:BAT[k-1],h:5+k*1.55,T:k===8?160:95,pk:4,hh:k>5?6:5});
const beOpen=(S,k)=>(S.vd||0)>=Math.ceil(k/3)&&(S.jb||0)>=k-1;
/* 护体界壳：打第 k 阶，前 k 样没到顶的，每样让你的伤害只剩两成 */
const cnt=o=>Object.keys(o||{}).length,ASP=[["斗技",S=>[Object.keys(S.sk||{}).filter(k=>k<11).length,11],"十一门全学会"],["异火",S=>[cnt(S.fr),N.FR.length],"十一朵全降服"],["道心",S=>[+E.dao(S).toFixed(3),1.9],"道心到 1.9"],["阵法",S=>[S.run.kd,14],"身上是七星阵"],["法宝",S=>[N.SLOT.reduce((a,t)=>a+Math.min(9,S.run.sl[t[0]]||0),0),63],"七件全淬到九阶"],["盟友",S=>[Object.values(S.rc||{}).filter(c=>c>=3).length,Object.keys(RACE).length],"十五族全结盟"],["灵物",S=>[Object.keys(S.rel||{}).length,99],"九十九样集齐"],["无敌",S=>[N.REALM.filter((_,r)=>S.inv[r]).length,11],"十一个境界都做到过同境无敌"]];
const aspOk=(S,i)=>{const[a,b]=ASP[i][1](S);return a>=b},shell=(S,k)=>ASP.slice(0,k).filter((_,i)=>!aspOk(S,i)).length;
/* ---------- 绝地：八处，连打三场不回血，最后拿宇宙至宝 ---------- */
const GEM=[["鸿蒙斧胎","世上第一把斧头，还没开刃。","根骨 ×2"],["时之沙漏","倒过来，这一刻再过一遍。","自动砍 ×1.5"],["万象鼎","丢一根柴进去，出来三根。","灵木 ×3"],["定界珠","握着它，天塌下来也有地方站。","寿元上限 ×2，天劫多扛 2 道"],["照见天眼","看什么都先看见裂缝。","暴击倍数 +5"],["诸天镜","照一照，对面就矮一截。","对怪物伤害 ×2"],["轮回盘","转一圈，想起来好多事。","道心 +0.15，不受快慢影响"],["开天印","盖在哪儿，哪儿就是新的开头。","所有收益 ×3"]];
const JD=[["断斧渊",8,82],["无昼海",9,86],["倒悬神庭",10,90],["碎界原",5,95],["万眼窟",4,100],["归墟之眼",6,105],["轮回井",3,110],["开天故地",10,116]],jdOpen=(S,k)=>S.max>=81&&(k===0||S.gem[k-1]);
const jdM=(k,w)=>{const[n,r,at]=JD[k],i=[8,7,5][w],m=MON[r][i];return{...m,r2:r,i,sp:w===2?10:.5,jd:k,wv:w,at:at-[4,2,0][w],h:w===2?7+k*.4:3,T:w===2?80:40,pk:w===2?3:1.3,hh:5}};
/* ---------- 寻仇：打赢以后，它的师父、亲人可能找上门 ---------- */
const REL=["师父","大哥","亲娘","师兄","爷爷","师姐","舅舅","干爹"],SAY=["听说是你动的手？","他昨晚没回家吃饭。","我就这么一个徒弟。","你打他的时候，想没想过有今天？","把东西还来，人就算了。","我找了你三个宇宙。"];
const venge=(S,m,R=Math.random)=>{if(m.sp||m.rv||m.rep||R()>.16)return null;const a=REL[R()*REL.length|0];return{r2:m.r2,i:m.i===5?2:m.i,rv:a,n:m.n+"的"+a,d:SAY[R()*SAY.length|0],up:2+(R()*4|0),k:R()*360|0}};
const rvM=v=>({...MON[v.r2][v.i],r2:v.r2,i:v.i,rv:v.rv,n:v.n,d:v.d,up:v.up,h:MON[v.r2][v.i].h*1.5,pk:1.8,hue:v.k});
/* ---------- 奶蛙族：不朽以后开宗立族，从万族榜第 16 名往上打 ---------- */
const WAR=["jun","ye","chong","zhi","huo","yin","shi","ji","lei","yao","sha","jing","hun","yan","shou"],WN=["第一","第二","第三","第四","第五","第六","第七","第八","第九","第十","第十一","第十二","第十三","第十四","第十五","第十六"];
const clanCap=S=>Math.floor(100*Math.pow(10,.45*S.clan.lv+(Math.min(120,S.max)-54)/18)),clanUp=(S,dt)=>{const c=S.clan;if(!c.on)return;const m=clanCap(S);if(c.n<m)c.n=Math.min(m,c.n+Math.max(.05,m/1200)*dt)};
const clanPw=S=>E.power(S)*(1+.1*N.clanW(S))*(1+.01*S.dis.reduce((a,d)=>a+d.lv,0))*(N.hrW?Math.sqrt(N.hrW(S)):1),warPw=i=>stdAt(56+i*4)*1.6;
/* 庇护：你比来的人强三倍，他到山门口看一眼就走；不然族人要遭殃 */const guard=(S,m)=>E.power(S)>=3*N.monPw(m);
/* ---------- 弟子 ---------- */
const DN="小满 阿柴 青苗 豆包 石头 小雨 半夏 阿荣 米粒 麦子 小寒 木生 阿光 团子 竹节 十七".split(" "),DK=[["砍法","自动砍",.004],["悟性","暴击倍数",.02],["心法","修为",.004]],AP=["平平","尚可","聪慧","天才","妖孽"],DMAX=40;
const disMax=S=>S.clan.on?1+Math.min(3,Math.floor(S.clan.lv/4)):0,disCost=S=>Math.round(E.wood(S)*900),disNeed=l=>Math.round(30*Math.pow(1.08,l))/* 1.7.1（玩家：全收集快完了第一个还没出师）：总修为砍到三分之一，师父境界越高教得越快 */,disSp=S=>1+Math.max(0,Math.min(150,S.max)-54)/45;
const disNew=(S,k,R=Math.random)=>{const u=R(),ap=u<.3?1:u<.62?2:u<.86?3:u<.97?4:5,L=DN.filter(n=>!S.dis.some(d=>d.n===n));return{n:L[R()*L.length|0],ap,k,lv:1,x:0,cd:0}};
const disX=(S,d,v)=>{let u=0;d.x+=v;while(d.lv<DMAX&&d.x>=disNeed(d.lv)){d.x-=disNeed(d.lv);d.lv++;u++}return u};
const disTick=(S,dt)=>{for(const d of S.dis){d.cd=Math.max(0,(d.cd||0)-dt);if(d.lv<DMAX)disX(S,d,dt*(.6+.2*d.ap)*disSp(S))}};
const TEACH=[["斧头别握太死。","明白了，手松一点。"],["先看哪儿有裂缝。","好像真的有。"],["砍不动就歇会儿。","师父你也歇会儿？"],["你站太近了。","……退好了。"],["这一斧不错。","再来一斧！"],["别学我，我当年乱砍的。","那我也乱砍试试。"],["闭上眼，听声音。","听见肚子叫了。"],["今天到这儿。","再练十下！"]];
/* 渡劫的几样帮手 */const pillCost=S=>Math.round(E.wood(S)*500*Math.pow(3,S.run.pill||0));
Object.assign(N,{walkOk,seaOk,TJN,TJW,tjPw,RN2,TTN,top,sc3,un3,STEP,stepMiss,stepOpen,stepM,mlCost,mlUp,BE,beast,beOpen,ASP,aspOk,shell,GEM,JD,jdOpen,jdM,venge,rvM,WAR,WN,clanCap,clanUp,clanPw,warPw,guard,DN,DK,AP,DMAX,disMax,disCost,disNeed,disSp,disNew,disX,disTick,TEACH,pillCost,K9,me:S=>S.vd>=3&&S.run.s>=N.MAX?`虚空真神 第${S.run.s-N.MAX+1}层`:N.name(S.run.s)});
if(typeof module!=="undefined")module.exports=N})(typeof window!=="undefined"?window:globalThis);
