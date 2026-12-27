import re
def net(s):
    """单词、台球共用的那一套：去掉赞赏、主页，换成小红书的字"""
    N='net.js'
    s.F[N]=s.F[N].replace('在 B站 里会自动存','存在这台手机上').replace('在 B站 里才看得到别人。','更新小红书 App 就能看到别人。')
    s.rx(N,r'\+r\("up","home","奶蛙工作室","去主页看看"\)\+r\("zan","heart","赞赏","请奶蛙喝奶"\)','')
    s.rx(N,r'else if\(k==="up"\)nav\(\{type:"space",id:"411229659"\}\);else pZan\(\)','')
    s.cut(N,'function pZan(){','let RB=1;','');s.cut(N,'const nav=','\n','')
    s.sub(N,'for(let i=0;i<60&&!window.BX;i++)','for(let i=0;i<0;i++)')
    s.F['xbx.js']=open(__import__('os').path.join(XH,'xbx.js'),encoding='utf8').read();i=s.F['index.html'].index('<script');s.F['index.html']=s.F['index.html'][:i]+'<script src="xbx.js"></script>'+s.F['index.html'][i:]
