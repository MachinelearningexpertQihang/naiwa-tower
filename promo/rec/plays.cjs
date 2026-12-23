// 五款游戏的录屏剧本。bot 每个游戏步调用一次。cap = 顶部大字
const tb=()=>{if(G.phase==='serve'&&!G.srv&&G.phT>.35)toss();if(G.phase==='toss'&&!G.srv&&G.phT>.49)input({type:'up',dx:Math.random()*1.2-.6,pw:.9});
 if(G.phase==='rally'){const o=G.P[0],q=G.plans.find(q=>!q.o.team&&!q.act);if(G.by===1&&q&&q.t-G.t<.065){if(window.__sup&&G.en[0]>=100){G.arm=1;UI.en()}input({type:window.__ty&&Math.random()<.3?window.__ty:'up',dx:Math.random()*1.6-.8,pw:.95})}
 if(G.by===0&&window.__run){const k=G.rally;if(window.__rk!==k){window.__rk=k;window.__rx=(k%4<2?-1:1)*3.2}steer(window.__rx)}}};
const tg=a=>{const[th,op,nm,ai]=a;window.FOLLOW_GATE=null;S.tut=9;S.op.ring=1;S.me=a[4]||'naiwa';UI.begin({mode:'cup',th,op,ai:{...FOES[2].ai,err:0,st:.25,...ai},need:2,name:nm});G.en[0]=a[5]||0;window.__sup=1;window.__run=a[6]};
const rl=()=>G.phase==='rally'&&G.rally>=1;
const T=(th,op,nm,sec,cap,o={})=>({init:tg,arg:[th,op,nm,o.ai,o.me,o.en,o.run],bot:tb,until:o.until||rl,sec,cap,wait:300});
const bb=()=>{};
const B=(sg,ks,sec,cap,o={})=>({init:([sg,ks,o])=>{window.FOLLOW_GATE=null;S.tut=9;UI.mode='vs';UI.go({stage:sg,p:ks.map((k,i)=>({k,tm:i,cpu:o.lv&&i?o.lv:8,st:3})),stock:3,seed:o.seed||11,time:3600,items:1},'乱斗');SM.F.forEach(F=>{F.dmg=o.dmg||30;F.sm=100;F.sup=100})},arg:[sg,ks,o],bot:bb,skip:o.skip||6,sec,cap,wait:500});
const gb=()=>{if(!G||!G.L)return;G.base=999;let fr=99;for(let k=0;k<G.e.n;k++)if(G.e.z[k]<fr)fr=G.e.z[k];window.__sd=window.__sd?fr>27:fr>20;const g=G.L.gates.filter(q=>q.z===20).sort((a,b)=>b.l-a.l)[0];const t=window.__side!=null?window.__side:(window.__sd&&G.item?-3.6:((g&&g.cx)||2.5));window.__tx=(window.__tx==null?t:window.__tx)+(t-(window.__tx==null?t:window.__tx))*.05;G.tx=window.__tx+Math.sin(G.t*2.2)*.5};
const N=(lv,tier,glv,sec,cap,o={})=>({init:([lv,t,gl,o])=>{window.FOLLOW_GATE=null;S.tut=9;S.up={rate:6,pow:6,wall:12,pick:4,coin:0};$("#ui").className="";$("#ui").innerHTML="";$("#pop").className="";PD.g.visible=true;begin(lv);if(t){G.tier=t;setGun(t)}G.glv=gl;window.__side=o.side;window.__tx=null},arg:[lv,tier,glv,o],bot:gb,skip:o.skip||4,mid:o.mid,at:o.at,until:o.until,sec,cap});
const ab=()=>{if(!S)return;S.nestHp=Math.max(S.nestHp,S.nestMax*.7);if(S.pick){window.__pk=(window.__pk||0)+1;if(window.__pk===55){const b=document.querySelector('#pickC button:nth-child(2)');b&&b.click();window.__pk=0}return}window.__pk=0;
 if(S.energy>=100&&S.foes.length>3&&!window.__noult)ult();const A=window.__a||(window.__a={t:0});if(S.aim){A.n++;const u=Math.min(1,A.n/14),e=u*u*(3-2*u);S.aim.x=A.x0+(A.x1-A.x0)*e;S.aim.y=A.y0+(A.y1-A.y0)*e;if(A.n>17)endAim();return}
 if(S.over||S.reload>0||A.w-->0)return;const f=S.foes.filter(f=>!f.dead&&f.y>TOP+30).sort((a,b)=>b.y-a.y),t=S.foes.find(f=>f.boss&&f.y>TOP+40)||f[(Math.random()*Math.min(3,f.length))|0];if(!t)return;let dx=t.x-W/2,dy=t.y+24-(SY-30);const l=Math.hypot(dx,dy);dx/=l;dy/=l;const sx=W/2,sy=SY-20;S.aim={sx,sy,x:sx,y:sy};A.n=0;A.x0=sx;A.y0=sy;A.x1=sx-dx*105;A.y1=sy-dy*105;A.w=10};
const A=(c,l,sec,cap,o={})=>({init:async([c,l,o])=>{window.FOLLOW_GATE=null;SV.tu=9;SV.all=1;const L=makeLevel(c,l,0);show("");newGame(L);window.__noult=o.noult;BGM.start();need(teamImgs().concat(levelImgs(L)))},arg:[c,l,o],bot:ab,skip:o.skip||9,mid:o.pre?()=>spawn(S.L.boss,1):null,until:o.until,sec,cap,wait:900,at:o.at});
const hg=([c,y,pl])=>{window.FOLLOW_GATE=null;for(const q in HIS)HIS[q].forEach(z=>S.yr[q+z.y]=1);read(false);const i=HIS[c].findIndex(q=>q.y===y);c===C?year(i):country(c,i);if(pl){const e=curY().e.find(e=>e[1].includes(pl));e&&pick(SV[C].ks.indexOf(e[0].split?e[0].split(' ')[0]:e[0][0]))}};
const Hh=(c,y,sec,cap,o={})=>({init:hg,arg:[c,y,o.pl],skip:o.skip||0,sec,cap,wait:120,at:o.at,bot:o.scroll?`()=>{const x=document.querySelector('.tx');x.scrollTop+=${o.scroll}/60}`:null});
module.exports={
 tennis:{boot:()=>{const r=R.render.bind(R);R.render=(a,b)=>window.__skip?0:r(a,b);PR=1.7;size()},name:'奶蛙网球',line:'手指一划，就是一拍',seg:[
  T('hard',['mint','berry'],'薄荷兄弟',6,'一根手指打网球',{run:1}),
  T('grass',['coco','berry'],'草地双雄',4.5,'左右拖，自己跑位',{run:1}),
  T('clay',['kungfu','ninja'],'功夫刺客',4.5,'能量满了放大招',{en:100,until:()=>G.phase==='rally'&&G.by===1}),
  T('ice',['ice','ice'],'极光双冰',4.5,'五座球场，越打越难',{me:'mint'}),
  T('night',['king','ninja'],'魔王组合',7.5,'一路打进世界锦标赛',{en:92,run:1,me:'kungfu'})]},
 gates2:{boot:()=>{const r=R.render.bind(R);R.render=(a,b)=>window.__skip?0:r(a,b);DPR=1.6;fit()},name:'奶蛙数字门 2',line:'左边打道具，右边过门翻倍',seg:[
  N(0,0,0,5.5,'推着大炮挡红蛙',{side:2.5,skip:3}),
  N(1,1,1,5.5,'穿过门，一只变一群',{side:2.5,skip:3}),
  N(4,1,1,5.5,'左边打道具，换大炮',{side:-3.6,skip:3}),
  N(19,3,3,5.5,'炮越大，场面越大',{skip:5}),
  N(7,3,3,5.5,'最后还有大首领',{side:2.5,skip:5,mid:()=>{G.boss={x:2.5,z:23,h:1e5,m:1e5,hit:0,ph:1};SND.boss&&SND.boss()},at:{45:()=>{G.boss&&(G.boss.h=6e4)},85:()=>{G.boss&&(G.boss.h=2e4)},122:()=>{G.boss&&(G.boss.h=1)}}})]},
 brawl:{w:768,h:432,sc:2.5,name:'奶蛙大乱斗',line:'15 只奶蛙，把对手打飞',seg:[
  B('sky',['naiwa','mint'],5.5,'把对手打飞出场就赢'),
  B('tea',['kungfu','ninja'],5,'15 只奶蛙，招式都不一样',{seed:5}),
  B('gears',['coco','ar'],5,'打得越伤，飞得越远',{dmg:70,seed:23}),
  B('lava',['king','ice','rb','kn'],6,'四只一起乱斗',{dmg:50,seed:8}),
  B('castle',['hat','king'],6,'礼帽先生 对 奶蛙大魔王',{dmg:60,seed:31})]},
 adventure:{name:'奶蛙冒险队',line:'拉开弹弓，守住三条路',seg:[
  A(0,2,5.5,'拉开弹弓，打飞怪物'),
  A(1,6,5.5,'守住三条路',{skip:14}),
  A(3,5,5.5,'61 个伙伴，随你搭配',{skip:18}),
  A(5,7,5.5,'大招一放，全屏清场',{skip:16,noult:1,at:{35:()=>{S.energy=100;S.foes.length>1&&(window.__noult=0)}}}),
  A(4,9,6,'100 关，还有大首领',{pre:1,noult:1,until:()=>S&&S.foes.some(f=>f.boss&&f.y>TOP+60),skip:6})]},
 history:{name:'奶蛙讲历史',line:'94 个年份，看普通人怎么过日子',seg:[
  {init:()=>{UI_=0;location.hash='';document.querySelector('#toHome')&&document.querySelector('#toHome').click()},sec:2.2,cap:'普通人的日子怎么过？'},
  {init:()=>{document.querySelector('#hGo').click()},sec:.6,cap:'点开地图看'},
  Hh('cn',742,4.2,'盛唐：点开地图看',{at:{50:()=>pick(SV[C].ks.indexOf('广东')),88:()=>pick(SV[C].ks.indexOf('陕西'))}}),
  {init:()=>read(true),sec:4.6,cap:'背景、生活、生存，都写清楚',bot:"()=>{const x=document.querySelector('.tx');window.__y=(window.__y||0)+1.15;x.scrollTop=__y}"},
  Hh('cn',884,3.4,'142 年后的唐末',{}),
  Hh('jp',1783,2.6,'日本 1783'),
  Hh('fr',1348,2.4,'法国 1348'),
  Hh('de',1923,2.4,'德国 1923'),
  Hh('tr',1453,2.2,'奥斯曼 1453'),
  Hh('cn',1942,3,'7 个地方，94 个年份')]}};
