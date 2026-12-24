/* 勇者之歌预告片：一拍 0.5 秒。d 秒数；pre 先跑；tick 每帧；draw 不走游戏渲染、自己画；cap [文字,小字,位置,起,止] */
const map=(c,x0,x1,z,ex='')=>({ld:c,pre:`CM.t=5;CM.ch=${c};CM.sel='';window.MAPX=t=>${x0}+(${x1}-${x0})*t;${ex}`,draw:`FL.map(MAPX(u),${z},t)`});
const F=(k,ph,a,sk,o={})=>({n:k,ld:k,pre:`FL.clean();${o.gap?`FL.gap=${o.gap};`:''}FL.start('${k}',{ph:${ph},x:${o.x||100}});FL.hop=${o.hop==null?.012:o.hop};FL.dash=${o.dash||.004};FL.atk('${a}');FL.run(${sk})`,d:1,...o});
module.exports=[
{n:'船',d:2,...map(1,0,46,1.75,`CM.boat={x:158,y:196,f:1};window.BV=52;`),tick:`CM.boat.x+=BV/30`,fade:[1,0],cap:[['奶蛙工作室','','c',.5,1.9]]},
{n:'第一片海',d:1.5,...map(1,560,760,1.18),fade:[.2,0],cap:[['三片大海','','c',.15,1.5]]},
{n:'第二片海',d:1.5,...map(2,60,260,1.18),fade:[.15,0]},
{n:'第三片海',d:1.5,...map(3,20,220,1.18),fade:[.15,0]},
{n:'荷叶林',ld:'w1',d:.75,run:1,pre:`FL.clean();FL.start('w1');CAM.x=700;P.x=880;P.y=150;FL.hop=.02;FL.run(1.2)`},
{n:'星阶',ld:'w9',d:.75,run:1,pre:`FL.clean();FL.start('w9');FL.hop=.01;FL.run(1.45)`},
...['brock','thunder','dragon','king'].map(k=>({n:'亮相'+k,ld:k,d:.5,pre:`G.mode='title';G.t=3`,draw:`FL.slam('${k}',t)`,boom:1})),
F('thunder',3,'storm',.75,{cap:[['27 位首领','','b',.05,2]],capx:1}),
F('lava',3,'crown',.5,{cap:[['27 位首领','','b',-.95,.95]]}),
F('frost',3,'cage',.35),
F('time',3,'pend2',.3),
F('witch',3,'storm',.45),
F('gdragon',3,'spiral',.5),
F('four',2,'fireice',.65),
F('twins',3,'yin',.6),
{n:'冲刺',ld:'dragon',d:1,pre:`FL.clean();FL.start('dragon',{ph:3,x:70});FL.atk('strafe2');FL.run(.62);FL.on=0;P.x=80;IN.shoot=false;IN.l=IN.d=IN.u=false`,tick:`IN.r=true;IN.jump=t<.3||t>.45&&t<.75;if(i===1||i===14)PR.jump=true;if(i===6||i===19)PR.dash=true`,cap:[['冲刺','','b',.05,1]]},
{n:'弹反',ld:'snowk',d:1,pre:`FL.clean();FL.start('snowk',{ph:1,x:120});FL.on=0;B.cd=99;B.co=null;B.pose('cast');IN.r=IN.l=IN.d=IN.u=false;IN.shoot=false;P.face=1;window.PINK=(dt)=>shot(P.x+dt*230+6,P.y-52,-230,0,{s:'star',pink:true,r:8});PINK(.34);PINK(.66);PINK(.98)`,tick:`if(i===1)PR.jump=true;IN.jump=true;const e=EB.find(e=>e.pink&&!e.dead&&Math.abs(e.x-P.x)<22);if(!P.ground&&i>4){if(e){e.y=Math.min(e.y,P.y-6);PR.jump=true}}for(const q of EB)if(q.pink&&!q.dead)q.y+=((P.y-16)-q.y)*.18`,cap:[['弹反','','b',.05,1]]},
{n:'大招',ld:'count',d:2,pre:`FL.clean();FL.start('count',{ph:2,x:110,ex:500});FL.on=0;B.cd=99;B.co=null;B.pose('point');R.sup='beam';IN.r=IN.l=IN.d=IN.u=false;IN.shoot=false;P.face=1;P.ex=500`,tick:`if(i===2)PR.ex=true;if(i>14&&i<50){G.shake=Math.max(G.shake,3);if(B.hp<B.max*.4)B.hp=B.max*.5}`,cap:[['大招','','b',.05,2]]},
...[1,2,3].map((p,i)=>({n:'形态'+p,ld:'sage',d:[.7,.65,.65][i],pre:`FL.clean();FL.start('sage',{ph:${p},x:90});FL.on=0;IN.shoot=true;IN.r=IN.l=IN.d=IN.u=false;B.state='fight';B.co=null;B.cd=99;B.pose('idle');FL.run(.4,1);B.pose('roar')`,tick:`if(i===0){SFX.roar();G.shake=6}`,boom:1,cap:[['一场战斗，三种形态','','b',-[0,.7,1.35][i]+.05,2-[0,.7,1.35][i]]]})),
...[['champ',3,'storm',1.1],['plague',3,'bloom',.9],['hat',3,'double',.6],['bishop',2,'hands',1.1],['snake',3,'lash',.4],['fallen',3,'hole',.9],['duo',3,'rain',.9],['king',3,'gate',1.05]].map(([k,p,a,s])=>F(k,p,a,s,{d:.25})),
{n:'片名',ld:2,d:5,pre:`CM.t=5;G.t=3`,draw:`FL.title(t)`,cap:[]}];
