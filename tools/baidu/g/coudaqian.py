import re
def go(s):
    for f in s.F:
        if f.endswith('.js'):s.F[f]=re.sub(r'/\*.*?\*/','',s.F[f],flags=re.S)
    s.bal('feat.js','const LETTERS=[','const LETTERS=[{id:"b1",t:"给新来的你",p:["安迪借了你一大笔奶滴。你的任务很简单：翻牌、凑牌型、赚奶滴，把债还清。","牌型越大赚得越多；钱够了就去买升级、开新牌桌、请自动翻牌的帮手。","数字会越变越大，从「万」一路涨到「无量大数」。转生会清空奶滴，但能换来永久的加成。"]}];')
    s.F['cloud.js']='const SVC={st:"none",up(){},init(){}};\n'
    F='feat.js';s.bal(F,'{const _bu=buyUp','');s.bal(F,'{const _sh=LBX.show','');s.cut(F,'const BILI_ONLY=','const LETTERS=','')
    s.cut(F,'UI.zan=function(){','function mailDot(){','');s.sub(F,'<button class="pbtn w" id="bZan">赞赏</button>','');s.cut(F,'$("#bZan").onclick=','UI.zan()};','',True)
    U='ui.js';s.sub(U,'<button class="pbtn w" id="bLb">排行榜</button>','');s.sub(U,'$("#bLb").onclick=()=>{AU.sfx("ui");LBX.show()}','')
    s.sub(U,'const rate=FOLLOWED?1:.5,','const rate=1,');s.sub(U,'<p>${FOLLOWED?"感谢关注！离线收益 100%":"离线收益 50%（关注 UP 主后变成 100%）"}</p>','');s.sub(U,'${FOLLOWED||!window.REV_?"":`<button class="pbtn p" id="fol">关注 UP 主</button>`}','')
    s.cut(U,'if($("#fol"))','里打开")}','',True);
    for f in s.F:s.F[f]=s.F[f].replace('FOLLOWED','FD_') if f.endswith('.js') else s.F[f]
    s.F[U]=s.F[U].replace('let FD_=0','let FD_=1')
    s.sub(U,'ok(){return !!(window.BX&&BX.getRankList&&BX.submitScore)}','ok(){return false}');s.cut(U,' show(b){b=b||1;','setInterval(()=>{try{LBX.submitAll',' show(){}};\n')
    s.sub(U,'if(ROT)[w,hh]=[hh,w];','if(ROT)[w,hh]=[hh,w];const tp=ROT?SAFE().t:0;w-=tp;');s.sub(U,'const ox=(w-SW*K)/2','const ox=tp+(w-SW*K)/2');s.allow=['主播']
