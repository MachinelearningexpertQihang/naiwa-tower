"""深渊之下：66MB → 10MB 以内。图用 PIL 重压（透明边也有损），曲子转 opus 单声道、不带紧张加层，小字用系统字体"""
import os,re,io,glob,base64,json,subprocess
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as PP
def go(s):
    s.ori='landscape';N='net.js';W='window.BX'
    s.sub(N,'for(let i=0;i<60&&!window.BX;i++)','for(let i=0;i<0;i++)')
    s.sub(N,'在 B站 里会自动存','存在这台手机上');s.sub(N,'在 B站 里才看得到别人。','更新小红书 App 就能看到别人。')
    s.sub(N,'setInterval(()=>CL.up(),15000);setInterval(()=>CL.sc(),30000)','setInterval(()=>CL.up(),60000);setInterval(()=>CL.sc(),60000)')
    s.sub(N,"+r('up','home','群星工作室','去主页看看')+r('zan','heart','赞赏','请奶蛙喝奶')","+r('xn','home','发笔记','晒晒成绩')+(window.BX&&BX.canReward&&BX.canReward()?r('zan','heart','赞赏','<span id=\"zs\">喜欢就支持一下</span>'):'')")
    s.sub(N,",up(){SX.vox('andi',.7);nav({type:'space',id:'411229659'})}",'')
    s.cut(N,'function zan(){','let RB=1',"let zb=0;function zan(){if(zb)return;zb=1;const e=$('#zs'),t=x=>{if(e)e.textContent=x};SX.vox('andi',.7);TO(BX.reward(),6000).then(()=>t('谢谢你'),()=>t('现在打不开，晚点再试')).then(()=>{zb=0})}\n")
    s.cut(N,'const gate=','\n','const gate=(i,go,no)=>go();')
    s.cut(N,'const nav=r=>','dot=()=>','const ')
    # 选层底图、字体、曲子
    s.sub('snd.js',"if(!/^(rim|mute|fall|last)$/.test(n))try{x=await get(n+'_x')}catch(e){}",'')
    s.sub('snd.js',"const r=await fetch('mus/'+n+'.mp3');if(!r.ok)throw 0;return r.arrayBuffer()",'throw 0');s.sub('snd.js',"await fetch('mus/len.json').then(r=>r.json())",'{}')
    s.sub('gfx.js',"fetch('pk/'+k+'.json').then(r=>{if(!r.ok)throw s;return r.json()})",'Promise.reject(s)');s.sub('gfx.js',"fetch(AP+'props.json').then(r=>r.json())",'{}');s.sub('game.js',"fetch('rooms.json').then(r=>r.json())",'{}')
    s.sub('game.js','Math.min(2,1500/sw)','Math.min(1.5,1500/sw)')
    h=s.F['index.html'];h=re.sub(r"@font-face\{font-family:WA;[^}]*\}","@font-face{font-family:WA;src:local('PingFang SC'),local('Noto Sans CJK SC'),local('Noto Sans SC'),local('Source Han Sans CN')}",h)
    h=re.sub(r'#zn[^}]*\}|\.zn[^{}]*\{[^}]*\}','',h);h=re.sub(r'#bz[^{}]*\{[^}]*\}','',h);s.F['index.html']=h
    p=s.D+'/font/wa.woff';os.path.exists(p) and os.remove(p)
    # 旧安卓（Chrome 61）认不出的写法，前面先放一份老的
    def css(h):
        def decl(m):
            d=m[0]
            def old(d):
                d=re.sub(r'env\([\w-]+(?:,([^()]*))?\)',lambda q:q[1] or '0px',d)
                while True:
                    e=re.sub(r'\b(?:max|min)\(([^(),]+),[^()]*\)',r'\1',d)
                    if e==d:return d
                    d=e
            o=old(d);d2=re.sub(r'env\((safe-area-inset-\w+)\)',r'var(--\1,env(\1,0px))',d);return (o+';'+d2) if o!=d else d
        h=re.sub(r'(?<=[{;])[\w-]+:[^;{}]*(?:env\(|max\(|min\()[^;{}]*',decl,h)
        h=re.sub(r'(?<=[{;])inset:([^;{}]+)',lambda m:(lambda v:f'top:{v[0]};right:{v[1%len(v)]};bottom:{v[2%len(v)] if len(v)!=3 else v[2]};left:{v[3%len(v)] if len(v)!=3 else v[1]}')(m[1].split()),h)
        h=re.sub(r'(display:grid[^}]*?)(?<!-)gap:([^;}]+)',r'\1grid-gap:\2;gap:\2',h);return h
    a,b=s.F['index.html'].split('</style>',1)
    # 老内核的弹性盒没有 gap：量出来不行才加外边距
    a=css(a)+'.ng .sx em>*+*{margin-left:5px}.ng #pg header>*+*{margin-left:16px}.ng #pg .mr>*+*,.ng .pb .ah>*+*{margin-left:12px}.ng .tb>*+*{margin-left:8px}.ng .rr>*+*{margin-left:14px}#gls{position:absolute;top:0;right:0;bottom:0;left:0;z-index:20;display:none;align-items:center;justify-content:center;text-align:center;background:#05080a;color:#d9d3bf;font-size:17px;line-height:1.8}'
    a+='#stage{width:100%;height:100%;background:#0a1216 url(a/title.webp) center/cover}#ti:not(.rdy){opacity:1}#ti:not(.rdy) .go,#ti:not(.rdy) #lv,#ti:not(.rdy) #mo{display:none}#wt{color:#c9a36a;margin-top:14px}#ti.rdy #wt{display:none}'
    b=b.replace('<p class="go">点一下开始</p>','<p class="go">点一下开始</p><p id="wt" role="status">正在往下放绳子……<br>等太久的话，退出去重新打开</p>',1);assert 'id="wt"' in b
    s.F['index.html']=a+'</style>'+b.replace('<div id="pg"></div>','<div id="pg"></div><div id="gls" role="status"></div>',1)
    s.F['xgl.js']='''/* 画不出来、画面丢了、切到后台：都要有话说，不许黑着 */(function(){
var g=document.getElementById("gls"),cv=document.getElementById("cv");function say(t){g.innerHTML=t;g.style.display=t?"flex":"none"}
var f=document.createElement("div");f.style.cssText="position:absolute;visibility:hidden;display:flex;flex-direction:column;row-gap:1px";f.appendChild(document.createElement("div"));f.appendChild(document.createElement("div"));document.body.appendChild(f);if(f.scrollHeight!==1)document.documentElement.classList.add("ng");document.body.removeChild(f);
/* 切到后台就把声音停住 */var AC=window.AudioContext||window.webkitAudioContext,ax=null;if(AC)window.AudioContext=function(o){ax=o?new AC(o):new AC();return ax};
document.addEventListener("visibilitychange",function(){if(!ax)return;try{var p=document.hidden?ax.suspend():ax.resume();p&&p.catch&&p.catch(function(){})}catch(e){}});
var ok=false;try{var c=document.createElement("canvas"),x=c.getContext("webgl2")||c.getContext("webgl");ok=!!x;var q=x&&x.getExtension("WEBGL_lose_context");if(q)q.loseContext()}catch(e){}
if(!ok){say("这台手机画不出这个游戏的画面。<br>更新一下小红书，或者换台手机试试。");window.NOGL=1}
cv.addEventListener("webglcontextlost",function(e){e.preventDefault();window.HOLD=1;say("画面断了一下，正在接回来……<br>等久了就退出去重新打开，走到哪儿都记着。")});
cv.addEventListener("webglcontextrestored",function(){setTimeout(function(){window.HOLD=0;say("")},300)})})();'''
    h=s.F['index.html'];s.F['index.html']=h.replace('<script src="three.min.js">','<script src="xgl.js"></script><script src="three.min.js">',1)
    s.F['xbx.js']=open(XH+'/xbx.js',encoding='utf8').read();h=s.F['index.html'];i=h.index('<script');s.F['index.html']=h[:i]+'<script src="xbx.js"></script>'+h[i:]
    s.allow=[]
def enc(a):
    f,sc,q,aq,mx=a;im=Image.open(f);w,h=im.size;k=min(sc,mx/max(w,h));im=im.resize((max(2,round(w*k)),max(2,round(h*k))),Image.LANCZOS);b=io.BytesIO();im.save(b,'webp',quality=q,alpha_quality=aq,method=6);open(f,'wb').write(b.getvalue());return b.tell()
# 种类: (缩放, 画质, 透明边画质)
KQ={'play_b':(.46,42,38),'play_a':(.34,32,36),'play_n':(.36,38,40),'mid_b':(.41,40,28),'mid_a':(.32,32,30),'mid_n':(.32,34,30),'prop_b':(.68,54,55),'prop_a':(.5,42,40),'prop_n':(.5,44,40),'other':(.6,50,50),'far':(.55,48,40)}
MK=12
def opus(b,k):
    return subprocess.run(['ffmpeg','-v','error','-i','-','-map','0:a','-ac','1','-af','highpass=f=70','-c:a','libopus','-b:a',f'{k}k','-vbr','on','-application','audio','-frame_duration','60','-f','ogg','-'],input=b,capture_output=True,check=True).stdout
def xhs(s):
    T={}
    J=[]
    for f in glob.glob(s.D+'/a/*.webp'):
        n=os.path.basename(f)[:-5];k='far' if re.match(r'(far|fg)',n) else 'prop_'+n[-1] if n.startswith('p_') else '_'.join(n.split('_')[-2:]);k=k if k in KQ else 'other';J.append((f,)+KQ[k]+(2048,));T.setdefault(k,[]).append(len(J)-1)
    with PP(2) as p:R=list(p.map(enc,J))
    print('  图',{k:round(sum(R[i] for i in v)/1048576,2) for k,v in T.items()},'共',round(sum(R)/1048576,2),'MB')
    tot=0
    for f in list(s.F):
        m=re.fullmatch(r'mus/(\w+)\.js',f)
        if not m:continue
        if m[1].endswith('_x'):s.F.pop(f);os.remove(f'{s.D}/{f}');continue
        b=base64.b64decode(re.search(r"='([^']+)'",s.F[f])[1]);o=opus(b,MK);tot+=len(o);assert len(o)<1<<20;s.F[f]="(window.MU=window.MU||{})['%s']='%s'"%(m[1],base64.b64encode(o).decode())
    print('  曲子',round(tot/1048576,2),'MB')
    q=s.D+'/img/naiwa.webp';os.path.exists(q) and os.remove(q)
    p=s.D+'/three.min.js';t=open(p,encoding='utf8').read();assert t.count('new XMLHttpRequest')==1;open(p,'w',encoding='utf8').write(t.replace('new XMLHttpRequest','null').replace('fetch(t,a).then(','Promise.reject(t).then(').replace('fetch() not','not'))
SH=dict(f=1)
