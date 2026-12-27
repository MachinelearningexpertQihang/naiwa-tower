import re,os
def go(s):
    C='core.js';U='ui.js'
    s.sub(C,'for(let i=0;i<60&&!window.BX;i++)','for(let i=0;i<0;i++)')
    s.cut(C,'/* ---------- 三连送名马','const dayN=','async function tri3(){return null}\n')
    s.sub(U,'["nZan","赞赏","tea"],["nUp","主页","home"],','');s.sub(U,'if($("#nTri"))$("#nTri").onclick=goTri;','');s.sub(U,'this.on("#nZan",()=>this.zan());','')
    s.rx(U,r'this\.on\("#nUp",\(\)=>\{.*?\}\)\},','},')
    s.rx(U,r' triBar\(\)\{return`.*?`\},','triBar(){return""},');s.rx(U,r',?\s*zan\(\)\{this\.pop\(.*?this\.close\(\)\}\}\};','};')
    s.rx(U,r'document\.addEventListener\("visibilitychange",\(\)=>\{if\(!document\.hidden&&UI\.wt\).*?\},900\)\}\);','')
    s.F['more.js']=s.F['more.js'].replace('在 B站 里才看得到别人的成绩。<br>没有榜也能跑，对手先用马场的马','更新小红书 App 就能看到别人的成绩。<br>没有榜也能跑，对手先用马场的马').replace('在 B站 里才看得到排行榜','更新小红书 App 才看得到排行榜')
    s.F['scene.js']=s.F['scene.js'].replace('"关注奶蛙工作室"','"一起来赛马"')
    s.F['xbx.js']=open(XH+'/xbx.js',encoding='utf8').read();i=s.F['index.html'].index('<script');s.F['index.html']=s.F['index.html'][:i]+'<script src="xbx.js"></script>'+s.F['index.html'][i:]
    s.rx('more.js',r'avt=x=>`<img [^`]*`','avt=x=>`<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="">`');s.sub('ui.js',',["三连送马","给我们的视频点赞、投币、收藏，送一匹名马。"]','')
    s.allow=['三连中','连续猜中']
SH=dict(a=[(r'^(music|sfx|vox)',32,32000,3000),(r'^mus/',40,32000,3000)],i=[(r'.',1,72,20000)])
