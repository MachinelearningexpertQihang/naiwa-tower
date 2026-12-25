import re
LT='const LETTERS=[{id:"b1",t:"欢迎来到奶蛙幸存者",p:["跟着感觉跑就行，武器自己会打。每波结束去小店，把奶滴花光再出门。","从第 3 波开始，地图上会有被关着的幸存者，站在笼子旁边一会儿就能救出来，他们会跟着你一起打。","元素碰到一起会起反应。首领宝箱里开得出神话武器。"]}];'
def go(s):
    for f in s.F:
        if f.endswith('.js'):s.F[f]=re.sub(r'/\*.*?\*/','',s.F[f],flags=re.S)
    s.bal('v12.js','const LETTERS=[',LT)
    for f in list(s.F):
        while re.search(r'(?:if\(typeof LETTERS!=="undefined"\))?LETTERS\.unshift\(',s.F[f]):m=re.search(r'(?:if\(typeof LETTERS!=="undefined"\))?LETTERS\.unshift\(',s.F[f]);s.F[f]=s.F[f][:m.start()]+'@@'+s.F[f][m.end()-1:];s.bal(f,'@@','')
    s.F['cloud.js']='const SVC={st:"none",up(){},init(){},refresh(){}};\n'
    s.sub('content.js','奶蛙工作室 · B站 搜「奶蛙幸存者」','奶蛙工作室 · 奶蛙幸存者')
    s.cut('escort.js','if((META.runs||0)<1||META.followed','no:()=>{}})','return',True)
    s.F['game.js']=s.F['game.js'].replace('谢谢关注～接着打！','接着打！')
    s.sub('v12.js','const ZAN_ON=true','const ZAN_ON=false');s.cut('v12.js','UI.zan=function(){','const r2=h(','@@') if False else None
    t=s.F['v12.js'];i=t.index('UI.zan=function(){');s.F['v12.js']=t[:i]+'@@'+t[i+len('UI.zan=function()'):];s.bal('v12.js','@@','UI.zan=function(){};');s.sub('v12.js','${ZAN_ON?`<button class="pb f-dark sm" id="zan">赞赏作者</button>`:""}','')
    s.sub('ui.js','<button class="pb f-dark sm" id="rk">排行榜</button>','')
    s.F['v19.js']=re.sub(r'const css=bili\?.*?;','const css=window.SAFE?SAFE().t:0;',s.F['v19.js'],count=1)
    s.cut('ui.js',' rank(board){',' settings(){',' rank(){},\n');s.sub('ui.js','ok(){return !!(window.BX&&BX.getRankList&&BX.submitScore)}','ok(){return false}');s.cut('v19.js','const IN_BILI=','\n','')
    s.F['v19.js']=re.sub(r'\n const bili=IN_BILI\|\|!!window\.BX;','\n ',s.F['v19.js'])
    s.sub('ui.js','s.querySelector("#rk").onclick=()=>{au();UI.rank(1)};','')
    s.allow=['收藏馆','收藏家','最贵的收藏','三连']
