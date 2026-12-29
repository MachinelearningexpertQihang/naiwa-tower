import re
def go(s):
    s.ori='landscape';G='game.js';t=s.F[G]
    t,c=re.subn(r'<button class="zsBtn" id="zsBtn"><img src="zanshang.jpg" alt=""><span>赞赏作者</span></button>','<button class="zsBtn" id="zsBtn" data-xz><span>赞赏作者</span></button>',t);assert c==1;t=t.replace('<img src="zanshang.jpg" alt="赞赏码"><p>微信扫一扫</p>','');s.F[G]=t
    s.allow=[]
SH=dict(a=[(r'.',28,24000,3000)],i=[(r'.',.75,66,12000)],f=1)

_go=go
def go(s):
    _go(s)
    # 图鉴原来是运行时改自己的源码再 eval，沙箱不许 → 打包时直接改好
    for f in('v63.js','v64.js'):
        t=s.F[f];e=t.index('codex=(0,eval)');i=t.rfind('const src=codex.toString();',0,e);seg=t[i:e]
        R=re.findall(r'\.replace\(`([^`]*)`,\s*`([^`]*)`\)',seg);assert len(R)==2,len(R)
        for a,b in R:s.sub('game.js',a,b)
        j=t.index('}catch(e){console.warn(e)}',e);s.F[f]=t[:i]+t[j:]
