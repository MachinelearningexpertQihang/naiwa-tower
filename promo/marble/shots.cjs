/* 弹珠赛跑宣传片：竖屏 1080×1920，144 拍，一小节 5/3 秒，17 小节。d=小节数；cap=[开始(小节),结束,文字,样式] */
const M=(th,k,c,n)=>({d:1,n,pre:`await F.seek(${th},'${k}','${c}',${n.off||0})`});
const mod=(th,k,c,name,off=2,o='{}')=>({d:1,n:name,pre:`F.seek(${th},'${k}','${c}',${off});F.o=${o}`,tick:'F.chase(i)',cap:[[.06,1,name,'mod'],[0,1,'赛道每场都不一样','top']]});
const S=[
{d:2,n:'起跑',pre:"F.grid(0,'dry')",tick:"F.start(i,t)",cap:[[.15,.98,'十二颗弹珠','big']]},
{d:2,n:'冲下去',pre:"F.seekS(0,'dry',30);F.o={bk:8.6,up:4.6,fw:9}",tick:'F.chase(i)',cap:[[.2,2,'谁是第一？','big']]},
mod(2,'ham','hot','铁锤林',1,'{bk:9,up:4.8,fw:8}'),mod(1,'zig','snow','之字门',3),mod(3,'spin','dry','大转盘',2),mod(4,'sld','dry','推推板',3),mod(7,'gap','storm','断桥',12,'{bk:8.6,up:4.6,fw:7,zap:1}'),mod(5,'bump','dry','弹力柱',3),
{d:1,n:'选',pre:"F.row(6)",tick:'F.pick(t)',cap:[[.05,1,'选一颗，押它赢','big']]},
{d:1,n:'养',pre:"F.solo(6)",tick:'F.grow(t)',cap:[[.05,1,'养一颗自己的','big']]},
{d:3,n:'冲线',pre:"F.finish(4)",tick:'F.line(i,t)',cap:[[1.35,3,'猜中，翻倍拿','big']]},
{d:3,n:'片名',pre:"F.title(0)",tick:'F.end(i,t)',cap:[[.4,3,'每天送 5 颗弹珠','mid'],[1.0,3,'B站 搜「奶蛙游戏厅」','low']]},
{d:2,n:'大乱斗',pre:"F.brawl(5)",tick:'F.fight(i,t)',cap:[[0,2,'每日大乱斗','title'],[.12,1,'弹珠榜前十二名开打','sub'],[1,2,'第一名拿 3 颗弹珠','sub']]},
{d:2,n:'投币',pre:"await F.coin(1)",tick:'F.drop(i,t)',cap:[[.06,2,'投 1 枚硬币','big1'],[.36,2,'换 3 颗弹珠','big2']]}];
S.forEach((s,i)=>s.id=i);/* 播放顺序：推推板、养 没用上 */module.exports=[0,1,2,3,4,6,7,8,10,12,13,11].map(i=>S[i]);
