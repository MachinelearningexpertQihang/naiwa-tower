/* 哈基米一分半介绍片：只有字幕。字段同 ../hajimi/shots.cjs；cap 第四项 t = 字放上面（下面有游戏自己的对话框时用） */
const OLD=require('../hajimi/shots.cjs'),old=(n,o={})=>({...OLD.find(s=>s.n===n),...o});
const BAT=(n,v,fo='')=>`SV.pr=${n};SV.st={pow:${v},spd:${v},agi:${v},mus:${v}};SV.look=breed(0);SV.sw=0;{const g=stage(${n});${fo};fight({kind:"main",n:${n},pl:g.pl,c:g.c,foes:g.foes,g,tag:"",done(){}})}`;
const GO=`ui.onclick=null;ui.innerHTML='';`,one=(pl,c,br)=>`g.pl='${pl}';g.c=${c};g.foes=[g.foes[0]];g.foes[0].look=breed(${br})`,HA_=(n,v,pl,c,br)=>({pre:BAT(n,v,one(pl,c,br)),warm:3.7});
const TK=(L,o)=>`SV.name='哈基米';SV.look=breed(0);SV.sw=0;TALK.zz=Object.assign(${JSON.stringify(L)},${JSON.stringify(o)});talk('zz',()=>{})`,NX=`ui.onclick&&ui.onclick({target:ui})`,NOSK=`document.querySelectorAll('.sk').forEach(e=>e.remove())`;
const PRO=`SV.look=breed(0);SV.sw=0;window.talk=(i,c)=>c();talk=(i,c)=>c();prolog()`;
const CT=(a,b,fr=26)=>({pre:`SV.look=breed(0);clearF();world('map',${a});document.body.className='mp';ui.innerHTML='';`,warm:.2,tick:`ui.innerHTML='';{const L=[${a},${b}],k=Math.min(1,i/${fr*2}|0);if(i%${fr*2}===0){world('map',L[k]);cam.dr=0;cam.go([k?-3:3,13.5,16],[k?-1:1,1.0,-.6],36,99);cam.go([k?2:-2,10.6,12.6],[k?1:-1,1.1,-.8],34,1.1,.03)}}`});
const S=[
/* 初心 */
{n:'互扇',d:5.4,pre:BAT(8,16,one('roof',0,29)),warm:3.7,auto:1,at:[[0,GO+`F.B.mx=F.B.hp=1e6;F.run.sg=4;slap(F,F.A,F.B).then(()=>back(F.A)).then(()=>slap(F,F.A,F.B))`]],tick:`rg.style.opacity=0`,cap:[[.15,2.6,'最近看到很多*搞笑的猫咪打架视频*'],[2.75,5.4,'要是把它们做进游戏里，会怎么样？']]},
{n:'对望',d:3.4,pre:`SV.look=breed(0);SV.sw=0;talk('start',()=>{});cam.go([-.1,1.1,4.2],[.25,.8,0],30,99);`,warm:.5,at:[[0,`CATS[2].g.visible=false;CATS[1].mood('happy','w',9);spark('heart',CATS[1].head(),3,{v:1,up:2,g:1,z:.25,l:1.2})`],[1.2,`CATS[0].mood('happy','w',9);AU.squeak(1.3);cam.go([-.3,1.05,3.5],[.1,.8,0],28,.8)`]],tick:`ui.innerHTML=''`,cap:[[.1,3.3,'小猫咪会不会也有*英雄救美*的故事？']]},
{n:'城市',d:4.9,...CT(0,4,36),cap:[[.1,2.2,'在城市的角落里'],[2.35,4.9,'也许正发生着一场场*我们不知道的战斗*']]},
{n:'片名',d:2.6,...HA_(60,30,'park',1,20),auto:1,at:[[0,GO+`F.B.mx=F.B.hp=1e6;hiss(F,F.A)`]],tick:`document.querySelectorAll('.wd').forEach(e=>e.remove())`,cap:[[.05,2.6,'所以我们做了']],ttl:[.5,2.6]},
/* 故事开头 */
{n:'小美',d:3.6,pre:`SV.look=breed(0);SV.sw=0;talk('start',()=>{});cam.go([-.1,1.1,4.2],[.25,.8,0],30,99);`,warm:.5,at:[[.9,`{const x=CATS[1],p=x.g.position,x0=p.x;AU.up(.6);AU.yelp(1);x.mood('hurt','a',3);x.set(UP({L:[.7,1.5,.1],R:[-.7,1.5,.1]}),24);tw(.55,u=>{p.x=x0+u*7;p.y=Math.sin(u*3.1)*1.3;x.g.rotation.z=-u*9})}`],[1.45,`CATS[0].mood('wide','o',3);CATS[0].c.sqv+=4;CATS[0].c.puff=.5;AU.squeak(.8);cam.go([-.5,1.15,2.6],[-.95,.95,.4],28,7)`],[2.3,`CATS[0].mood('angry','hiss',3);AU.hiss();CATS[0].c.puff=1;cam.sh=.6`]],tick:`ui.innerHTML=''`,cap:[[.1,1.6,'小美被面包车抓走了'],[1.75,3.5,'你要一路打过去，*把她救回来*']]},
{n:'新手关打',d:2.9,pre:PRO,warm:3.9,auto:1,at:[[0,GO+`F.run.sg=2;slap(F,F.A,F.B)`]],tick:`rg.style.opacity=0`,cap:[[.1,2.8,'刚开局，你强得离谱']]},
{n:'新手关输',d:7.7,pre:PRO,warm:3.9,at:[[0,GO+`F.A.hp=F.A.mx*.8;proEnd(F)`]],cap:[[2.75,5.1,'可惜对面是*最后一座城*的老大','t'],[5.7,7.6,'一身本事全没了，从头练','t']]},
/* 玩法 */
{n:'出拳',d:4.8,pre:BAT(20,20,one('market',1,13)),warm:3.7,auto:1,at:[[0,GO+`F.B.mx=F.B.hp=1e6;F.run.sg=3;slap(F,F.A,F.B)`]],cap:[[.1,2.2,'出拳：圈合上的时候*点一下*'],[2.35,4.7,'点得越准，打得越疼']]},
{n:'躲',d:4.0,pre:BAT(26,24,one('park',2,16)+`;g.foes[0].seq=['three']`),warm:3.7,auto:1,at:[[0,GO+`foeTurn(F)`]],cap:[[.1,1.9,'他出手，你就*躲*'],[2.0,4.0,'下腰、转圈、化成一滩，都算']]},
{n:'绝招',d:3.8,pre:BAT(30,26,one('street',2,7)),warm:3.7,at:[[0,GO+`cutin(F.A,'兔子蹬').then(()=>DO.kick(F,F.A,F.B))`]],cap:[[.75,3.7,'绝招分属性，用他*最怕*的那一招']]},
{n:'乱挠',d:4.9,pre:BAT(40,28,one('school',3,24)),warm:3.7,at:[[0,GO+`F.B.down=1;F.B.set(belly(),30);allout(F)`],[.04,`{const b=ui.querySelector('[data-k=y]');b&&b.click()}`]],tick:`if(MASH&&i%3===0)tap()`,cap:[[.2,2.9,'打趴了，扑上去*一顿乱挠*']]},
{n:'小哈',d:.95,...HA_(6,8,'roof',0,11),at:[[0,GO+`hiss(F,F.A)`]],cap:[[0,.95,'哈气：*小哈*']]},
{n:'中哈',d:.95,...HA_(24,16,'park',1,20),at:[[0,GO+`hiss(F,F.A)`]],cap:[[0,.95,'*中哈*']]},
{n:'特大哈',d:1.7,...HA_(98,44,'street',4,24),at:OLD.find(s=>s.n==='特大哈').at,cap:[[0,1.7,'*特大哈*']]},
old('老吴',{d:2.8,cap:[[.05,.95,'叫一声*老吴*'],[1,2.8,'全场都得捂耳朵']]}),
/* 绝境 */
{n:'绝境',d:10.1,pre:BAT(8,14,one('alley',0,30)),warm:3.7,at:[[0,GO+`F.A.hp=0;F.awk=F.awk||awkOf(8);peril(F)`]],tick:`if(MASH&&i%4===0)tap()`,cap:[[.2,2.0,'有几招，是*快撑不住的时候*想起来的','t'],[4.9,6.4,'猛点屏幕，站起来','t']]},
/* 剧情 */
{n:'煤气',d:5.3,pre:TK([["瘸腿老狸","猫的真本事不是练出来的，是快被打死的时候想起来的。"],["m","（想起来什么了？）"],["瘸腿老狸","想起来我煤气没关。"]],{w:'alley',c:0}),warm:.4,at:[[2.3,NX],[3.5,NX]],tick:NOSK,cap:[[.1,2.2,'一路上会碰到很多怪猫','t'],[2.35,5.2,'说的话都不太正经','t']]},
{n:'雪人',d:4.6,pre:TK([["","暴风雪。走着走着，路没了。"],["m","（好困。就睡一会儿。）","dark"],["雪人","醒醒。你躺我身上了。","lit"],["雪人","嘴里一直念鱼干鱼干，我还以为你是来要账的。"]],{w:'park',c:3}),warm:.3,at:[[0,NX],[1.2,NX],[2.4,NX]],tick:NOSK,cap:[]},
{n:'鱼干',d:4.7,pre:TK([["保镖乙","知道里头养一只猫，一个月花多少钱吗？"],["保镖乙","你给得起？"],["m","（掏出半条鱼干。从桂花镇带来的，一路没舍得吃。）"]],{w:'park',c:5}),warm:.4,at:[[1.5,NX],[2.5,NX]],tick:NOSK,cap:[[2.6,4.6,'也有认真的时候','t']]},
/* 细节 */
{...old('脸肿'),cap:[[.1,1.25,'打输了，脸会肿'],[1.4,2.9,'揉一揉就好了']]},
{n:'捏猫',d:3.9,pre:`SV.look=breed(0);SV.sw=0;SV.name='哈基米';maker()`,warm:.7,at:[3,7,11,16,20,24,29,13].map((b,i)=>[.45*i+.1,`{const e=ui.querySelector('[data-k=b${b}]');e&&e.click()}`]),tick:`document.querySelectorAll('.nm,.sm').forEach(e=>e.remove())`,cap:[[.1,1.7,'猫长什么样','l'],[1.8,3.8,'*你自己捏*','l']]},
{...old('六座城'),cap:[[.1,2.1,'六座城，*一百一十四关*'],[2.2,4.4,'打不过就回去练，练好再来']]},
/* 结尾 */
old('车灯',{d:3.6,cap:[[.1,1.6,'最后拦在路上的'],[1.75,3.4,'是一辆大货车']]}),
old('大运',{d:2.5,cap:[[.1,2.4,'*大运*','xl']]}),
old('哈牛魔',{cap:[[.05,2.3,'但你已经会*哈牛魔*了']]}),
old('收尾',{d:4.6})];
S.forEach(s=>{if(s.skip)s.warm2=s.skip});module.exports=S;
