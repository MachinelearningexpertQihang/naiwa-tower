def go(s):
    s.cut('net.js','const nav=','\n','')
    s.sub('net.js','r("up","home","奶蛙工作室","去主页看看")+r("zan","cup2","赞赏","请奶蛙喝奶")','r("xn","home","发笔记","晒晒成绩")+r("xz","cup2","赞赏","喜欢就支持一下")')
    s.cut('net.js','else if(k==="up")nav(','else if(k==="cl")','else if(k==="cl")',True)
    s.cut('net.js','const GB=7;','function askGate','const lock=()=>false;');s.cut('net.js','function askGate(){','gate:1})}','function askGate(){}',True) if False else None
    t=s.F['net.js'];i=t.index('function askGate(){');s.F['net.js']=t[:i]+'function askGate(){}\n'
    s.cut('snd.js','const e=document.createElement("script");','document.head.append(e)','end(null)',True)
    import glob,os
    L=sorted(os.path.basename(f) for f in glob.glob(s.D+'/mus/*.js'));s.F['index.html']=s.F['index.html'].replace('<script src="snd.js">',''.join(f'<script src="mus/{m}"></script>' for m in L)+'<script src="snd.js">')
    s.cut('net.js','{id:"p6"','{id:"p5"','')
    s.allow=['宇宙收藏家']

SH=dict(a=[(r'^mus/',32,24000,3000),(r'^sx',32,24000,3000)],i=[(r'^img/',.85,66,6000)],f=1)
