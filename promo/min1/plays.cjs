// 一分钟宣传片剧本，格式见 rec.cjs 开头。bot 每个游戏步调用一次。cap = 顶部大字
const tb=()=>{if(G.phase==='serve'&&!G.srv&&G.phT>.35)toss();if(G.phase==='toss'&&!G.srv&&G.phT>.49)input({type:'up',dx:Math.random()*1.2-.6,pw:.9});
 if(G.phase==='rally'){const o=G.P[0],q=G.plans.find(q=>!q.o.team&&!q.act);if(G.by===1&&q&&q.t-G.t<.065){if(window.__sup&&G.en[0]>=100){G.arm=1;UI.en()}input({type:window.__ty&&Math.random()<.3?window.__ty:'up',dx:Math.random()*1.6-.8,pw:.95})}
 if(G.by===0&&window.__run){const k=G.rally;if(window.__rk!==k){window.__rk=k;window.__rx=(k%4<2?-1:1)*3.2}steer(window.__rx)}}};
const tg=a=>{const[th,op,nm,ai]=a;window.FOLLOW_GATE=null;S.tut=9;S.op.ring=1;S.me=a[4]||'naiwa';UI.begin({mode:'cup',th,op,ai:{...FOES[2].ai,err:0,st:.25,...ai},need:2,name:nm});G.en[0]=a[5]||0;window.__sup=1;window.__run=a[6]};
const rl=()=>G.phase==='rally'&&G.rally>=1;
const T=(th,op,nm,sec,cap,o={})=>({...o.x,init:tg,arg:[th,op,nm,o.ai,o.me,o.en,o.run],bot:tb,until:o.until||rl,sec,cap,wait:300});
const bb=()=>{};
const B=(sg,ks,sec,cap,o={})=>({...o.x,init:([sg,ks,o])=>{window.FOLLOW_GATE=null;S.tut=9;UI.mode='vs';UI.go({stage:sg,p:ks.map((k,i)=>({k,tm:i,cpu:o.lv&&i?o.lv:8,st:3})),stock:3,seed:o.seed||11,time:3600,items:1},'乱斗');SM.F.forEach(F=>{F.dmg=o.dmg||30;F.sm=100;F.sup=100})},arg:[sg,ks,o],bot:bb,skip:o.skip||6,sec,cap,wait:500});
const gb=()=>{if(!G||!G.L)return;G.base=999;let fr=99;for(let k=0;k<G.e.n;k++)if(G.e.z[k]<fr)fr=G.e.z[k];window.__sd=window.__sd?fr>27:fr>20;const g=G.L.gates.filter(q=>q.z===20).sort((a,b)=>b.l-a.l)[0];const t=window.__side!=null?window.__side:(window.__sd&&G.item?-3.6:((g&&g.cx)||2.5));window.__tx=(window.__tx==null?t:window.__tx)+(t-(window.__tx==null?t:window.__tx))*.05;G.tx=window.__tx+Math.sin(G.t*2.2)*.5};
const N=(lv,tier,glv,sec,cap,o={})=>({init:([lv,t,gl,o])=>{window.FOLLOW_GATE=null;S.tut=9;S.up={rate:6,pow:6,wall:12,pick:4,coin:0};$("#ui").className="";$("#ui").innerHTML="";$("#pop").className="";PD.g.visible=true;begin(lv);if(t){G.tier=t;setGun(t)}G.glv=gl;window.__side=o.side;window.__tx=null},arg:[lv,tier,glv,o],bot:gb,skip:o.skip||4,mid:o.mid,at:o.at,until:o.until,sec,cap,...o.x});
const ab=()=>{if(!S)return;S.nestHp=Math.max(S.nestHp,S.nestMax*.7);if(S.pick){window.__pk=(window.__pk||0)+1;if(window.__pk===55){const b=document.querySelector('#pickC button:nth-child(2)');b&&b.click();window.__pk=0}return}window.__pk=0;
 if(S.energy>=100&&S.foes.length>3&&!window.__noult)ult();const A=window.__a||(window.__a={t:0});if(S.aim){A.n++;const u=Math.min(1,A.n/14),e=u*u*(3-2*u);S.aim.x=A.x0+(A.x1-A.x0)*e;S.aim.y=A.y0+(A.y1-A.y0)*e;if(A.n>17)endAim();return}
 if(S.over||S.reload>0||A.w-->0)return;const f=S.foes.filter(f=>!f.dead&&f.y>TOP+30).sort((a,b)=>b.y-a.y),t=S.foes.find(f=>f.boss&&f.y>TOP+40)||f[(Math.random()*Math.min(3,f.length))|0];if(!t)return;let dx=t.x-W/2,dy=t.y+24-(SY-30);const l=Math.hypot(dx,dy);dx/=l;dy/=l;const sx=W/2,sy=SY-20;S.aim={sx,sy,x:sx,y:sy};A.n=0;A.x0=sx;A.y0=sy;A.x1=sx-dx*105;A.y1=sy-dy*105;A.w=10};
const A=(c,l,sec,cap,o={})=>({init:async([c,l,o])=>{window.FOLLOW_GATE=null;SV.tu=9;SV.all=1;const L=makeLevel(c,l,0);show("");newGame(L);window.__noult=o.noult;BGM.start();need(teamImgs().concat(levelImgs(L)))},arg:[c,l,o],bot:ab,skip:o.skip||9,mid:o.pre?()=>spawn(S.L.boss,1):null,until:o.until,sec,cap,wait:900,at:o.at,...o.x});
const hg=([c,y,pl])=>{window.FOLLOW_GATE=null;if(!document.querySelector('#home').hidden)document.querySelector('#hGo').click();for(const q in HIS)HIS[q].forEach(z=>S.yr[q+z.y]=1);read(false);const i=HIS[c].findIndex(q=>q.y===y);c===C?year(i):country(c,i);if(pl){const e=curY().e.find(e=>e[1].includes(pl));e&&pick(SV[C].ks.indexOf(e[0].split?e[0].split(' ')[0]:e[0][0]))}};
const Hh=(c,y,sec,cap,o={})=>({init:hg,arg:[c,y,o.pl],skip:o.skip||0,sec,cap,wait:120,at:o.at,...o.x,bot:o.scroll?`()=>{const x=document.querySelector('.tx');x.scrollTop+=${o.scroll}/60}`:null});

const TX=(0,eval)('()=>{'+require('./tx.js')+'}');
const TX2=(0,eval)('()=>{'+require('./tx.js')+';const st=document.createElement("style");st.textContent="#ta,#bt,#hint{display:none!important}";document.head.append(st);const o=PREP;PREP=window.PREP=(...a)=>{J=null;document.querySelector("#hp").hidden=true;DU=null;document.querySelector("#dl").hidden=true;return o(...a)}}');
const fn=s=>(0,eval)(`(${s})`);
const Y0=(c,[a,b],sec,cap)=>({init:fn(`async()=>{FL.clean();await FL.load(${c});CM.t=5;CM.ch=${c};CM.sel='';CM.boat={x:${a}+158,y:196,f:1};window.zm=0}`),bot:fn(`()=>{const u=zm++/${sec*30};CM.boat.x+=1.2;YD(()=>FL.map(${a}+${b-a}*u,1.2,0))}`),sec,cap});
const YF=(k,ph,a,sk,sec,cap)=>({init:fn(`async()=>{await FL.load('${k}');FL.clean();FL.gap=170;FL.start('${k}',{ph:${ph},x:100});FL.on=1;FL.hop=.012;FL.dash=.008;FL.parry=1;try{FL.atk('${a}')}catch(e){}FL.run(${sk});B.max=B.hp=1e6}`),bot:fn('()=>YB()'),sec,cap,wait:900});
const YR=(k,sec,cap)=>({init:fn(`async()=>{await FL.load('${k}');FL.clean();FL.start('${k}');FL.on=1;FL.hop=.02;FL.run(1.2)}`),bot:fn('()=>YB()'),sec,cap,wait:900});
const M1=(pre,tick,sec,cap)=>({init:fn(`async()=>{const q=[...document.querySelectorAll('style')].filter(x=>x.textContent.includes('#ui,#hud,#pop,#toast{display:none'));q.forEach(x=>x.disabled=false);F.o={};F.ft=0;F.gg=0;F.cs=null;(F.no||[]).forEach(([s])=>SC.remove(s));F.no=null;MARK.on(0);BL.forEach(b=>b.on(1));window.zi=null;${pre}}`),bot:fn(`()=>MB((i,t)=>{${tick}})`),sec,cap,wait:900});
const P1=(keys,sec,cap)=>({init:fn(`()=>PK(${JSON.stringify(keys)})`),bot:fn('()=>PB()'),sec,cap});

const E={end:1};
const av=()=>{AU.vM=0;if(AU.mus)AU.mus.gain.value=0},as=()=>{AU.vS=0;if(AU.sfx)AU.sfx.gain.value=0},bv=()=>{AU.bgVol=0;if(AU.bg){AU.bg.gain.cancelScheduledValues(0);AU.bg.gain.value=0}},bs=()=>{AU.sfxVol=0;if(AU.sfx)AU.sfx.gain.value=0};
module.exports={
adventure:{name:'奶蛙冒险队',line:'拉开弹弓，守住三条路',y:87,mute:av,mus:{mute:as,init:async()=>{window.FOLLOW_GATE=null;SV.tu=9;const L=makeLevel(3,9,0);show("");newGame(L);BGM.start()},bot:()=>{S.nestHp=S.nestMax;S.energy=0;S.pick=null;S.over=0},skip:3},seg:[
 A(0,2,5.5,'怪物从*三条路*冲过来'),
 A(1,6,5.5,'拉开*弹弓*，松手打飞它们',{skip:14}),
 {init:()=>{S=null;SV.own&&0;goHome();show('panel');drawBook()},sec:5,cap:'*61 个伙伴*，每个打法都不一样',bot:()=>{const e=document.querySelector('#pB');if(e){window.zzy=(window.zzy||0)+1.6;e.scrollTop=zzy;(e.parentElement||e).scrollTop=zzy}},wait:900},
 A(2,4,5.5,'配好一队再出发',{skip:16}),
 A(3,5,5.5,'*十章地图*，一百关',{skip:18}),
 {init:()=>{const b=document.querySelector('#pinB')||document.querySelector('#hGo');SV.coin=99999;SV.mb=999;goHome();document.querySelector('#hGo').click();document.querySelector('#pinB').click()},sec:5,cap:'打累了，去*弹珠台*换奖励',bot:()=>{window.zzp=(window.zzp||0)+1;if(zzp%38===1){try{const a=-1.1+Math.random()*2.2;launch({p:.5+Math.random()*.4,dx:Math.sin(a)*.6,dy:Math.cos(a)})}catch(e){}}},skip:2,wait:900},
 A(5,7,5.5,'能量攒满放*大招*，全屏清场',{skip:16,noult:1,at:{35:()=>{S.energy=100;S.foes.length>1&&(window.__noult=0)}}}),
 A(4,9,6,'每章最后，都有*大首领*',{pre:1,noult:1,until:()=>S&&S.foes.some(f=>f.boss&&f.y>TOP+60),skip:6}),
 A(5,9,6,'普通、困难、噩梦，再加无尽',{pre:1,until:()=>S&&S.foes.some(f=>f.boss&&f.y>TOP+80),skip:8}),
 A(0,9,5,'',{pre:1,noult:1,skip:8,x:E})]},
gates2:{name:'奶蛙\n数字门 2',line:'左边打道具，右边过门翻倍',y:92,boot:()=>{const r=R.render.bind(R);R.render=(a,b)=>window.__skip?0:r(a,b);DPR=1.6;fit()},mute:av,mus:{mute:as,init:()=>{window.FOLLOW_GATE=null;S.tut=9;S.up={rate:6,pow:6,wall:12,pick:4,coin:0};begin(12);$("#ui").className="";$("#ui").innerHTML=""},bot:()=>{if(G&&G.L){G.base=999;G.t=Math.min(G.t,20)}},skip:4},seg:[
 N(0,0,0,5.5,'*红蛙大军*冲过来了',{side:2.5,skip:3}),
 N(1,1,1,5.5,'推着大炮，*左右拖*着打',{side:2.5,skip:3}),
 N(2,1,1,5.5,'右边有门，*穿过去就翻倍*',{side:2.5,skip:4}),
 N(5,2,2,5.5,'一只变一群，一群变一片',{side:2.5,skip:6}),
 N(4,1,1,5.5,'左边打*道具*，大炮越换越大',{side:-3.6,skip:3}),
 N(9,3,3,5.5,'顾左边，还是顾右边？',{skip:5}),
 N(19,3,3,5.5,'越往后，场面越大',{skip:5}),
 N(27,3,3,5,'40 关打完，还有*无尽*',{skip:5}),
 N(7,3,3,6,'每几关一个*大首领*',{side:2.5,skip:5,mid:()=>{G.boss={x:2.5,z:23,h:1e5,m:1e5,hit:0,ph:1};SND.boss&&SND.boss()},at:{45:()=>{G.boss&&(G.boss.h=6e4)},85:()=>{G.boss&&(G.boss.h=2e4)},138:()=>{G.boss&&(G.boss.h=1)}}}),
 N(14,3,3,5,'',{skip:6,x:E})]},
tennis:{name:'奶蛙网球',line:'手指一划，就是一拍',y:22,boot:()=>{const r=R.render.bind(R);R.render=(a,b)=>window.__skip?0:r(a,b);PR=1.7;size()},mute:bv,mus:{mute:bs,init:tg,arg:['grass',['mint','berry'],'薄荷兄弟'],bot:tb,skip:4},seg:[
 T('hard',['mint','berry'],'薄荷兄弟',5.5,'手指一划，就是*一拍*',{run:1}),
 T('grass',['coco','berry'],'草地双雄',5.5,'左右拖，奶蛙跟着*跑位*',{run:1}),
 T('hard',['berry','coco'],'莓果队',5.5,'往哪划，球就往哪飞'),
 T('clay',['kungfu','ninja'],'功夫刺客',5.5,'能量满了，放*大招*',{en:100,until:()=>G.phase==='rally'&&G.by===1}),
 T('ice',['ice','ice'],'极光双冰',5.5,'*五座球场*，一座比一座难',{me:'mint'}),
 {init:()=>{$('#hud').innerHTML='';UI.ladder()},sec:4.5,y:80,cap:'5 站 20 场，打进*世界锦标赛*',wait:900},
 {init:()=>{$('#hud').innerHTML='';UI.face()},sec:4.5,y:52,cap:'自己的奶蛙，*自己捏*',wait:900},
 T('night',['king','ninja'],'魔王组合',6,'最后等着你的，是*奶蛙大魔王*',{en:92,run:1,me:'kungfu'}),
 T('clay',['king','king'],'双魔王',5.5,'体力见底会累趴，救球别太拼',{en:60,run:1}),
 T('night',['king','ice'],'魔王',5,'',{en:92,run:1,x:E})]},
brawl:{w:768,h:432,sc:2.5,name:'奶蛙大乱斗',line:'15 只奶蛙，把对手打飞',y:11,boot:()=>{const e=document.createElement('style');e.textContent='#pad{display:none!important}';document.head.append(e)},mute:bv,mus:{mute:bs,init:([sg,ks])=>{window.FOLLOW_GATE=null;S.tut=9;UI.mode='vs';UI.go({stage:sg,p:ks.map((k,i)=>({k,tm:i,cpu:3,st:99})),stock:99,seed:11,time:3600,items:0},'乱斗')},arg:['lava',['naiwa','mint']],bot:bb,skip:5},seg:[
 B('sky',['naiwa','mint'],5.5,'把对手*打飞出场*就赢'),
 B('gears',['coco','ar'],5.5,'伤得越重，*飞得越远*',{dmg:70,seed:23}),
 B('tea',['kungfu','ninja'],5.5,'*15 只奶蛙*，招式都不一样',{seed:5}),
 B('castle',['sh','gen'],5.5,'盾卫 对 赤纹将军',{seed:9,dmg:60}),
 {init:()=>{UI.pick('vs');for(const e of document.querySelectorAll('*'))if(!e.children.length&&/^(返回|对战：选你的奶蛙)$/.test(e.textContent.trim()))e.style.visibility='hidden'},sec:4.5,cap:'挑一只，就能开打',wait:900,y:3},
 B('lava',['king','ice','rb','kn'],6,'四只一起*乱斗*',{dmg:50,seed:8}),
 B('sky',['bis','ar'],5.5,'骸骨主教 对 神射手',{dmg:60,seed:17}),
 B('tea',['rb','coco'],5.5,'能量满了，放*大招*',{dmg:80,seed:41}),
 B('castle',['hat','king'],6,'礼帽先生 对 *奶蛙大魔王*',{dmg:60,seed:31}),
 B('lava',['naiwa','king','ninja','mint'],5,'',{dmg:60,seed:12,x:E})]},
history:{name:'奶蛙讲历史',line:'94 个年份，看普通人怎么过日子',y:3.4,mute:av,mus:{mute:as,init:hg,arg:['cn',742],skip:2},seg:[
 {init:()=>{UI_=0;location.hash='';document.querySelector('#toHome')&&document.querySelector('#toHome').click()},sec:3.5,cap:'古代*普通人*的日子怎么过？'},
 Hh('cn',742,5.5,'盛唐：点开*地图*看各地',{at:{60:()=>pick(SV[C].ks.indexOf('广东')),115:()=>pick(SV[C].ks.indexOf('陕西'))}}),
 {init:()=>{window.__y=0;read(true)},sec:6,cap:'背景、生活、生存，都写清楚',bot:"()=>{const x=document.querySelector('.tx');window.__y=(window.__y||0)+.9;x.scrollTop=__y}"},
 Hh('cn',884,5,'142 年后，*唐末*'),
 Hh('jp',1783,4.5,'日本，1783 年'),
 Hh('fr',1348,4.5,'法国，1348 年'),
 Hh('tr',1453,4.5,'奥斯曼，1453 年'),
 Hh('de',1923,4.5,'德国，1923 年'),
 Hh('cn',1942,5,'每个朝代，*从兴盛到末年*'),
 {init:()=>{read(false);const L=HIS[C],n=L.length;window.zzi=0;window.zzn=n},sec:6.5,cap:'*7 个地方，94 个年份*',bot:()=>{window.zzk=(window.zzk||0)+1;if(zzk%36===1){const c=['cn','jp','fr','de','tr'][zzi%5],i=(zzi*3)%HIS[c].length;zzi++;try{c===C?year(i,0,0,1):country(c,i)}catch(e){}}}},
 Hh('cn',742,5,'',{x:E})]},
treexian:{name:'奶蛙\n星空修仙传',line:'从后山老林，一路修到真神',y:24,mute:av,mus:{mute:as,init:()=>{PREP(9,6);AU.init&&AU.init();BGM.start()},skip:2,bot:()=>{BGM.key=BGM.want='t9_1'}},boot:TX2,seg:[
 {init:()=>PREP(0,2,0),bot:()=>{window.zt=(window.zt||0)+1;zt%22===0&&chop(1)},sec:5,cap:'*砍树*，也能修仙'},
 {init:()=>{PREP(3,6,5);S.run.g={ax:S.run.g.ax};N.wear(S,S.run.g);all();sgP=1e12;window.EQ=i=>{const k=N.SLOT[i][0];S.run.g[k]={q:5,p:99,e:3,k:4,a:[]};N.wear(S,S.run.g);V.drop(i,5,1,0,3);sgT=1e9;sgP=E.power(S)}},bot:()=>{window.zt=(window.zt||0)+1;zt%14===0&&chop(1)},at:Object.fromEntries([1,2,3,4,5,6].map((i,k)=>[12+k*20,`EQ(${i})`])),sec:6,cap:'154 件法宝，七件凑成*一个阵*'},
 {init:()=>{PREP(1,6)},bot:()=>{window.zt=(window.zt||0)+1;zt%14===0&&chop(1)},at:Object.fromEntries([2,3,4,5,6,7,8,9,10].map((r,k)=>[18+k*17,`PREP(${r},6);V.burst()`])),sec:6,cap:'*11 个境界*，从后山修到神国'},
 {init:()=>{PREP(1,8);S.run.x=N.need(S.run.s);S.sk={};S.eq=[];skBar();begin(0);J.hp=3;J.mx=3;hearts();J.nx=99},skip:.4,bot:()=>{if(J)J.over=0},at:{4:()=>J.B.push({n:0,t:0,w:.6,s:1}),16:()=>jump(1),34:()=>J.B.push({n:1,t:0,w:.6,s:2}),46:()=>jump(0),66:()=>J.B.push({n:0,t:0,w:.5,s:2}),76:()=>jump(1),96:()=>J.B.push({n:1,t:0,w:.5,s:2}),106:()=>jump(0)},sec:4.5,cap:'每过一关，都要躲*天劫*'},
 {init:()=>{FOE(1,4);F.in=0;V.MO.in=1;F.c=99},bot:()=>{window.zt=(window.zt||0)+1;if(F){F.hp=Math.max(F.hp,F.mx*.3);F.T=30;zt%10===0&&chop(1)}},at:{45:`FOE(3,3);F.in=0;V.MO.in=1;F.c=99;shoot('bug',3)`,90:`FOE(5,3);F.in=0;V.MO.in=1;F.c=99;shoot('rock',2)`,135:`FOE(2,7);F.in=0;V.MO.in=1;F.c=99;shoot('plane',2)`},sec:6,cap:'*88 种怪*，每族打法不一样'},
 {init:()=>{FOE(4,5);F.in=0;V.MO.in=1;F.c=99},bot:()=>{window.zt=(window.zt||0)+1;if(F){F.hp=Math.max(F.hp,F.mx*.25);F.T=30;F.hh=3;zt%8===0&&chop(1)}},at:{30:'useSk(3)',80:'useSk(7)',130:'useSk(10)'},sec:6,cap:'打赢就能学*斗技*'},
 {init:()=>{FOE(7,5);F.in=0;V.MO.in=1;F.c=99},bot:()=>{window.zt=(window.zt||0)+1;if(F){F.hp=Math.max(F.hp,F.mx*.2);F.T=30;F.hh=4;zt%8===0&&chop(1)}},at:{40:"shoot('fire',3)",95:'useSk(10)'},sec:5.5,cap:'每个境界一个*关底大首领*'},
 {init:()=>{PREP(8,5);duel({nickname:'隔壁道友',avatar:'',s:77,p:E.power(S)*1.1})},skip:1,bot:()=>{if(DU){DU.op=Math.max(DU.op,8);DU.me=Math.max(DU.me,8)}},sec:5.5,cap:'还能跟*榜上的人*对决'},
 {init:()=>{FOE(9,5);F.in=0;V.MO.in=1;F.ph=3;F.rg=1;V.MO.rage=1;F.c=99},bot:()=>{window.zt=(window.zt||0)+1;if(F){F.hp=Math.max(F.hp,F.mx*.2);F.T=30;F.hh=4;zt%7===0&&chop(1)}},at:{20:'useSk(3)',70:'useSk(7)',120:'useSk(10)'},sec:6,cap:'一路打上去，成为*真神*'},
 {init:()=>{PREP(10,6);S.fa=9;S.fr={9:1}},bot:()=>{window.zt=(window.zt||0)+1;zt%26===0&&chop(1)},sec:5,end:1}]},
persona:{name:'奶蛙人格测试',line:'36 道题，看你是哪只',y:4,mute:av,mus:{mute:as,init:()=>{AU.init();BGM.start()},skip:2},seg:[
 {init:()=>{window.FOLLOW_GATE=null;S.n=0;toHome()},sec:4.5,cap:'测测你是*哪只奶蛙*'},
 {init:()=>{document.querySelector('#hGo').click();const n=ORD.indexOf(27);CUR.a=ORD.slice(0,n).map(()=>2);CUR.p=CUR.a.map(()=>1);put(1)},at:{70:"document.querySelectorAll('#qO button')[0].click()",130:"document.querySelectorAll('#qO button')[2].click()",190:"document.querySelectorAll('#qO button')[1].click()"},sec:8,cap:'*36 道题*，按第一反应点'},
 {init:()=>{const n=ORD.indexOf(20)<0?12:ORD.indexOf(20);CUR.a=ORD.slice(0,n).map(()=>1);CUR.p=CUR.a.map(()=>1);put(1)},at:{70:"document.querySelectorAll('#qO button')[1].click()",130:"document.querySelectorAll('#qO button')[0].click()"},sec:6,cap:'一半问你做什么，一半问你*心里怎么想*'},
 {init:()=>{S.last={a:QS.map((_,i)=>1+i%3),id:'n3',pc:93,nx:['m5','nw']};result(S.last);window.zy=0},bot:()=>{zy+=1;if(zy>70)document.querySelector('#res').scrollTop=(zy-70)*2.1},sec:8,cap:'测出来，说说你是*什么样的人*'},
 {init:()=>{S.last={a:QS.map((_,i)=>1+i*5%3),id:'kn',pc:88,nx:['gb','n2']};result(S.last);const h=[...document.querySelectorAll('#res h3')].find(h=>h.textContent.startsWith('朋友在背后'));window.zy=0;window.zh=h?h.offsetTop-190:900;document.querySelector('#res').scrollTop=zh},bot:()=>{zy+=1;document.querySelector('#res').scrollTop=zh+zy*.9},sec:7,cap:'*朋友在背后*怎么说你'},
 {init:()=>{for(const p of C.ALL)S.got[p.id]=1;book();window.zy=0},bot:()=>{zy+=1.3;const e=document.querySelector('#pB');(e.scrollHeight>e.clientHeight?e:e.parentElement).scrollTop=zy},sec:6.5,cap:'一共 *29 只*，有 5 只藏着'},
 {init:()=>{document.querySelector('#pan').hidden=true;const a=QS.map((_,i)=>1+(i*7%3));S.last={a,id:'n3',pc:93,nx:['m5','nw']};result(S.last);const k={...C.vec(a).k};let q=0;for(const d in k)if(q++%4===0)k[d]=4-k[d];duo({code:'1',p:P('m5'),k});for(let e=document.querySelector('#pB');e;e=e.parentElement)e.scrollTop=0},sec:6.5,cap:'叫上朋友，看你俩*合不合*'},
 {init:()=>{document.querySelector('#pan').hidden=true;S.last={a:QS.map((_,i)=>1+i*2%3),id:'v_lava',pc:91,nx:['mg','hr']};result(S.last);window.zy=0},bot:()=>{zy+=1;if(zy>90)document.querySelector('#res').scrollTop=(zy-90)*1.6},sec:6.5,cap:'换个场合，你可能是*另一只*'},
 {init:()=>{document.querySelector('#pan').hidden=true;toHome()},sec:5,end:1}]},
yongzhe:{w:960,h:540,sc:2,hz:30,name:'奶蛙勇者之歌',line:'一个人，走完三片海',y:93,lib:'../yongzhe/lib.js',mv:1.1,mute:()=>{AU.unlock&&AU.unlock();MUS.set('none')},mus:{mute:()=>{AU.sfxOn=false},init:async()=>{FL.on=0;AU.unlock();for(const e of['pointerdown'])dispatchEvent(new Event(e));MUS.set('MUSKEY',1);await new Promise(r=>r())},bot:()=>{},skip:3},
 boot:()=>{document.body.classList.add('nofight');const e=document.createElement('style');e.textContent='#touch,#stick,.pad{display:none!important}';document.head.append(e);window.YB=()=>{FL.tick();if(!window.__skip)render()};window.YD=f=>{if(!window.__skip){f()}else CM.t+=1/30}},seg:[
 Y0(1,[0,220],5,'这片海上，有*三片海域*'),Y0(3,[20,260],4,'每座岛上，都有一位*首领*'),
 YF('brock',2,'spikes2',.4,4.5,'一座岛，一场*硬仗*'),YF('thunder',3,'storm',.75,5,'*27 位首领*，招式各不相同'),YF('lava',3,'crown',.3,3,''),
 YR('w1',4.5,'路上还有*九段险路*'),YF('frost',3,'cage',.35,4.5,'跳、冲刺、贴身*弹反*'),YF('snowk',3,'ball',.3,4,'粉色的招，能*拍回去*'),
 YF('time',3,'pend2',.3,4.5,'首领会换样子，*越打越凶*'),YF('twins',3,'yin',.6,4.5,'双生首领，一次打两个'),YF('dragon',1,'breath',.5,4.5,'*黑龙*一口，吐满全场'),YF('gdragon',3,'spiral',.5,4.5,''),YF('king',3,'finale',.4,5,'最后，去见*奶蛙大魔王*'),
 {init:()=>{G.mode='title';G.t=3;G.mt=9},bot:()=>{G.t+=1/30;window.__skip||titleDraw(9)},sec:5,end:1}]},
marble:{hz:30,name:'奶蛙弹珠赛跑',line:'押一颗，看它冲线',y:80,lib:'../marble/lib.js',mute:bv,mus:{mute:bs,init:()=>{AU.unlock();AU.bgmMode('race');AU.bgmStart&&AU.bgmStart()},skip:2,bot:()=>{}},
 boot:async()=>{window.__stop=1;OD.job++;odds=()=>{};fit=()=>{};PR=1.6;size();const r=R3.render.bind(R3);R3.render=(a,b)=>window.__skip?0:r(a,b);const c=document.getElementById('CAP');c&&c.remove();const s=[...document.querySelectorAll('style')].pop();F.cap=()=>{};F.log={push:([i,k,v,p])=>{if(k==='c')SF.clack(v*.8,.5,p||0);else if(k==='h')SF.ham();else if(k==='f')SF.win();else SF.coin(4)}};window.MB=f=>{F.I=window.zi=(window.zi==null?0:zi+1);f(zi,zi/30)}},seg:[
 M1(`F.grid(0,'dry')`,'F.start(i,t)',5.5,'*十二颗弹珠*，一起冲下去'),
 M1(`F.seek(2,'ham','hot',1);F.o={bk:9,up:4.8,fw:8}`,'F.chase(i)',5,'*大锤*砸过来'),
 M1(`F.seek(3,'spin','dry',2)`,'F.chase(i)',4.5,'大转盘、之字门、断桥……'),
 M1(`F.seek(1,'zig','snow',3)`,'F.chase(i)',4.5,'赛道*每场都不一样*'),
 M1(`F.row(6)`,'F.pick(t*.42)',4,'挑一颗，*押它赢*'),
 M1(`F.seek(7,'gap','storm',12);F.o={bk:8.6,up:4.6,fw:7,zap:1}`,'F.chase(i)',5,'下雪、刮风、*打雷*，都会变'),
 {init:async()=>{window.zz9=1;BL.forEach(b=>b.on(1));S.n=9;S.tut=1;S.free=12;S.co=3000;S.pend=null;S.next=null;const s=document.getElementById('zzhide');[...document.querySelectorAll('style')].filter(x=>x.textContent.includes('#ui,#hud,#pop,#toast{display:none')).forEach(x=>x.disabled=true);window.FOLLOW_GATE=null;mkNext();S.next.od=PX.price(S.next.L,S.next.L.map(()=>3),S.next.L.map(()=>10),40);save();UI.bet();UI.sel=[S.next.L.length-1,1];UI.fn=4;UI.list();UI.panel()},sec:5,y:6,cap:'押几颗自己定，敢*全押*吗？',at:{70:()=>{UI.fn=8;UI.panel()},105:()=>{UI.fn=12;UI.panel()}},bot:()=>{props(0,1/30);window.__skip||R3.render(SC,CAM)}},
 M1(`F.solo(6)`,'F.grow(t*.42)',4,'自己那颗，*越养越强*'),
 M1(`F.finish(4)`,'F.line(i,t)',6,'猜中*翻倍拿*，垫底赔双份'),
 M1(`F.brawl(5)`,'F.fight(i,t*.7)',5.5,'榜上前十二名，*每天大乱斗*'),
 {...M1(`F.title(0)`,'F.end(i,t)',5,''),end:1}]},
planet:{hz:30,name:'奶蛙星球扩张',line:'从 5 厘米，长到比宇宙还大',y:80,mute:()=>{A.set('mu',false)},mus:{mute:()=>{A.on=false;if(A.fx)A.fx.gain.value=0},init:()=>{A.ui&&A.ui();document.querySelector('#sc').dispatchEvent(new PointerEvent('pointerdown',{clientX:200,clientY:400,bubbles:true}))},skip:3,bot:()=>{}},
 boot:()=>{window.FOLLOW_GATE=null;for(const b of N.B)V.im(b.k);const e=document.createElement('style');e.textContent='#foe,#cd{display:none!important}';document.head.append(e);const L10=Math.log10;
  window.PK=(keys)=>{open('');window.zp=0;const L=keys.map(([t,h])=>[t,L10(typeof h==='number'?h:N.B.find(b=>b.k===h[0]).s*h[1])]);window.zpi=-1;window.PB=()=>{const t=zp++/30;let i=0;while(i<L.length-2&&L[i+1][0]<=t)i++;const[a,x]=L[i],[b,y]=L[i+1],u=Math.max(0,Math.min(1,(t-a)/(b-a))),h=10**(x+(y-x)*(u*u*(3-2*u)));prev=Math.min(1.7e53,N.MH(h));const q=idx(prev);if(zpi>=0&&q>zpi){V.over(q-1);A.over();const o=N.B[q-1];cap('比'+o.n+'还大了','')}else if(zp%9===0){V.poke();A.tap&&A.tap()}zpi=q;hud()}};
  window.zzreal=(b,n)=>{prev=null;S.b=S.far=S.seen=b;S.m=N.B[b-1].M*1.2;S.w=N.B[b].M*50;S.n=S.n.map((_,i)=>i<n?20+i%5:0);N.dirty(S);sh=N.H(S.m);S.t=9999}},seg:[
 P1([[0,.05],[2.2,['egg',1.1]],[5.5,['ball',1.05]]],5.5,'一只奶蛙，只有 *5 厘米*'),
 P1([[0,['ball',1.2]],[3,['bus',1.1]],[5.5,['pyramid',.9]]],5.5,'喂它一口，它就*长大一点*'),
 P1([[0,['pyramid',.95]],[2.2,['tower',.9]],[3.4,['tower',1.15]],[5.5,['everest',1.1]]],5.5,'比东方明珠大，比*珠峰*大'),
 {init:()=>{zzreal(20,8);open('fat')},sec:5,y:4,cap:'学会新办法，长得更快',at:{40:()=>{const b=document.querySelectorAll('.g .bt')[3];b&&b.closest('.g').click()},70:()=>{const b=document.querySelectorAll('.g .bt')[2];b&&b.closest('.g').click()},100:()=>{const b=document.querySelectorAll('.g .bt')[1];b&&b.closest('.g').click()}}},
 P1([[0,['moon',.55]],[2.4,['moon',1.15]],[5.5,['earth',1.1]]],5.5,'一口气，长得比*地球*还大'),
 {init:()=>{zzreal(40,14);S.w=1e60;const T=N.T.slice();for(let k=0;k<30;k++)for(const u of T)if(N.lv(S,u.id)<1&&N.tOk(S,u)&&u.s<4)N.tBuy(S,u);open('tree')},sec:5,y:4,cap:'*成长树*，往五个方向点',at:{50:()=>document.querySelector('#tz').click()}},
 P1([[0,['jupiter',.6]],[2.4,['sun',.8]],[3.6,['sun',1.15]],[5.5,1e13]],5.5,'比*太阳*还大'),
 {init:()=>{zzreal(40,14);S.mo=N.MO.slice(0,3).map(m=>m.k);dress();open('star')},sec:4.5,y:4,cap:'吃过的星球，*戴在身上*'},
 P1([[0,1e19],[2.6,['milky',.8]],[3.8,['milky',1.15]],[6,['cosmos',.8]]],6,'把*银河*比下去'),
 P1([[0,['cosmos',.85]],[2,['cosmos',1.12]],[5,['cosmos',1.2]]],4.5,'最后，比*整个宇宙*还大'),
 {...P1([[0,['sun',1.2]],[5,['sun',1.4]]],5,''),end:1}]},
};
