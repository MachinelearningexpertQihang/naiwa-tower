import re,os,glob,base64,json
def pre(s):
    h=s.F['index.html'];m=re.search(r'<script>\(function\(\)\{var W=window,K="nwWd".*?</script>',h,re.S);h=h.replace(m[0],'')
    s.F['index.html']=h
    for f in('naiwa.html','nettest.html','sw.js'):s.F.pop(f,None);os.path.exists(s.D+'/'+f) and os.remove(s.D+'/'+f)
def go(s):
    G=next(f for f in s.F if f.startswith('game.'));t=s.F[G]
    i=t.index('const NT_HTML="');j=t.index('window.openNT=()=>{',i);k=t.index('window.closeNT=',j);t=t[:i]+'window.openNT=()=>{};'+t[k:]
    S={os.path.basename(p)[:-4]:base64.b64encode(open(p,'rb').read()).decode() for p in glob.glob(s.D+'/sfx/*.mp3')}
    for p in glob.glob(s.D+'/sfx/*'):os.remove(p)
    s.F['sfxd.js']='window.__SFD='+json.dumps(S)+';';a='fetch("sfx/"+n+".mp3").then(r=>r.ok?r.arrayBuffer():null)';assert t.count(a)==1
    t=t.replace(a,'Promise.resolve().then(()=>{const b=atob(__SFD[n]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer})')
    t=t.replace('navigator.clipboard&&navigator.clipboard.writeText','false').replace('document.execCommand("copy");','').replace('已复制，去私信我们吧','长按上面的字就能复制').replace('已复制，去存起来吧','长按上面的字就能复制')
    t=re.sub(r'await navigator\.clipboard\.writeText\([^)]*\)','throw 0',t);t=re.sub(r'navigator\.clipboard\.writeText\((\w+(?:\+" "\+url)?)\)','Promise.resolve()',t)
    t=t.replace('const ZAN="zanshang.jpg"','const ZAN=""');s.F[G]=t
    h=s.F['index.html'];h=h.replace('id="supportBtn"','id="supportBtn" data-xz').replace('id="teaBtn"','id="teaBtn" data-xn').replace('aria-label="请作者喝杯奶茶"','aria-label="发笔记"')
    h=re.sub(r'<div class="modal" id="tipModal" hidden>.*?</div></div>\s*(?=<script)','<div class="modal" id="tipModal" hidden><div class="card"><button class="btn" type="button" id="tipClose">好的</button><img id="zanImg" alt=""></div></div>\n',h,flags=re.S)
    h=h.replace('请喝奶茶','发笔记').replace('请我喝奶茶','发笔记');s.F['index.html']=h.replace('<script src="'+G,'<script src="sfxd.js"></script><script src="'+G,1)
    c=next(f for f in s.F if f.startswith('style.'));s.F[c]+='#mChal,.dl-copy{display:none!important}'
    s.F[G]=re.sub(r'，用浏览器的话也可以直接打开：<a href="\'\+TOWER_URL\+\'"[^>]*>\'\+TOWER_URL\+"</a>','',s.F[G]) if False else re.sub(r'，用浏览器的话也可以直接打开：<a href="\'\+TOWER_URL.*?</a>','',s.F[G])
    s.F[G]=s.F[G].replace('记得在 Toy 里玩，登录后','登录后')
    for f in s.F:
        if f.endswith('.js'):s.F[f]=re.sub(r'https?://(?!www\.w3\.org)[^\s"\'<>)`]*','',s.F[f])
    s.allow=['关注','全服']
