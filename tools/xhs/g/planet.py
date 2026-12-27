def go(s):
    s.cut('net.js','/* 云存档切块','const CL=','');s.cut('net.js','const CL={','/* 身高跨度','const CL={say(){return"存在这台手机上"},init(){},up(){},sc(){}};\n');s.cut('net.js','let RB=4,','/* ---------- 信箱','function pRank(){}\n')
    s.cut('net.js','{id:"p3"','{id:"p1"','');s.cut('net.js','const nav=','\n','')
    s.sub('net.js','`<button class="mr" data-m="cl"><i>${gl("cloud")}</i><b>云存档</b><em id="cst">${CL.say()}</em></button>`+r("up","home","奶蛙工作室","去主页看看")+r("zan","cup2","赞赏","请奶蛙喝奶")+','')
    s.cut('net.js','else if(k==="up")nav(','})}','')
    s.cut('net.js','const GB=7;','function askGate','const lock=()=>false;');s.cut('net.js','function askGate(){','gate:1})}','function askGate(){}',True) if False else None
    t=s.F['net.js'];i=t.index('function askGate(){');s.F['net.js']=t[:i]+'function askGate(){}\n'
    s.sub('game.js','rank:"排行榜",','rank:"",');s.sub('index.html','<button class="rb" id="rl_rank" aria-label="排行榜"></button>','<button class="rb" id="rl_rank" hidden></button>');s.F['style.css']+='#rl_rank{display:none!important}'
    s.cut('snd.js','const e=document.createElement("script");','document.head.append(e)','end(null)',True)
    import glob,os
    L=sorted(os.path.basename(f) for f in glob.glob(s.D+'/mus/*.js'));s.F['index.html']=s.F['index.html'].replace('<script src="snd.js">',''.join(f'<script src="mus/{m}"></script>' for m in L)+'<script src="snd.js">')
    s.cut('net.js','{id:"p6"','{id:"p5"','')
    s.allow=['宇宙收藏家']

SH=dict(a=[(r'^mus/',32,24000,3000),(r'^sx',32,24000,3000)],i=[(r'^img/',.85,66,6000)],f=1)
