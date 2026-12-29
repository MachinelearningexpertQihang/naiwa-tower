import re,os
def net(s):
    """单词、台球、大法官、拼豆店共用的那一套：主页换成发笔记，赞赏换官方的"""
    N='net.js'
    t=s.F[N].replace('在 B站 里会自动存','存在这台手机上').replace('在 B站 里才看得到别人。','更新小红书 App 就能看到别人。')
    t,c=re.subn(r'''(\+r\((['"]))up(\2,(?:['"]home['"],)?)['"].*?\)(?=\+r\()''',lambda m:m[1]+'xn'+m[3]+'"发笔记","晒晒成绩")',t);assert c==1,c
    t,c=re.subn(r'''(\+r\((['"]))zan(\2,(?:['"]heart['"],)?)['"].*?\)''',lambda m:m[1]+'xz'+m[3]+'"赞赏","喜欢就支持一下")',t);assert c==1,c
    t,c=re.subn(r'''else if\(k===(['"])up\1\)nav\(\{type:(['"])space\2,id:(['"])411229659\3\}\);''',';',t);assert c==1,c
    if "else panel('赞赏'" in t:i=t.index("else panel('赞赏'");j=t.index("{back:pMore})",i)+13;t=t[:i]+t[j:]
    t=re.sub(r'''else (?:pZan\(\)|sheet_\('赞赏'.*?\));?(?=\})''','',t)
    if 'function pZan(){' in t:i=t.index('function pZan(){');j=t.index('let RB=1',i);t=t[:i]+t[j:]
    t=re.sub(r'const nav=r=>\{if\(window\.BX&&BX\.navigate\)[^\n;]*?\.catch\(\(\)=>\{\}\)\}[;,]?',lambda m:'const ' if m[0].endswith(',') else '',t)
    t=re.sub(r'for\(let i=0;i<60&&!window\.BX;i\+\+\)','for(let i=0;i<0;i++)',t);s.F[N]=t
