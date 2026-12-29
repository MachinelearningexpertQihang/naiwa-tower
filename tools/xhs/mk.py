#!/usr/bin/env python3
"""小红书包：python3 mk.py 游戏 …  从最新的 B站 包转（改字的规则借 tools/baidu/g/*.py），放进 naiwa 11-20xhs/
官方规矩（12-27 查）：zip ≤10MiB、解压 ≤30MiB、≤2000 个文件；只有一个 html；不许内联脚本、onclick、iframe、fetch/XHR、eval、wasm；基线 Chrome 61"""
import os,re,sys,json,glob,zipfile,subprocess,shutil
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(H)+'/baidu');import mk as B
ROOT=B.ROOT
def pick(g):
    n={'racing':'hajimi-racing','hajimi':'hajimi','words':'naiwa-beidanci','snooker':'naiwa-snooker'}.get(g);return n
_G=B.glob.glob
def _glob(p,**k):
    m=re.search(r'naiwa-(racing|words|snooker)-v\*',p)
    return _G(p.replace(m[0][:-1],pick(m[1])+'-v')) if m else _G(p,**k)
# 老六款直接从最新的 B站 包转
OLD={'gates':'naiwa 6-10/naiwa-gates-bilibili-toy-v1.7.zip','pusher':'naiwa 6-10/关注直达主页/naiwa-pusher-bilibili-toy-v1.7.2.zip','pai':'naiwa 6-10/关注直达主页/naiwa-pai-bilibili-toy-v2.8.1.zip','zhua':'naiwa 6-10/zhuanaiwa-bilibili-toy-v12.21.1.zip','tower':'download/naiwa-tower-bilibili-toy-v6.4.3.zip','cardshop':'naiwa 6-10/naiwa-cardshop-tcg-bilibili-v2.6.3.zip'}
_g0=_glob
def _glob2(p,**k):
    m=re.search(r'naiwa-(%s)-v\*'%'|'.join(OLD),p);return [ROOT+'/'+OLD[m[1]]] if m else _g0(p,**k)
B.glob.glob=_glob2
def outline(s):
    '''写在网页里的脚本搬到单独文件'''
    h=s.F['index.html'];n=[0]
    def rep(m):
        n[0]+=1;f=f'xin{n[0]}.js';s.F[f]=m[2];return f'<script src="{f}"></script>'
    h=re.sub(r'<script((?![^>]*\bsrc=)[^>]*)>(.*?)</script>',rep,h,flags=re.S);s.F['index.html']=h
def xall(s):
    """每款都一样的：排行榜、云存储、官方赞赏、发笔记（xbx.js）。原来的赞赏按钮改成 data-xz，发笔记按钮是 data-xn"""
    for f in s.F:
        t=s.F[f]
        for a,b in TX:t=re.sub(a,b,t)
        s.F[f]=t
        if s.g in OLD:
            for a,b in TO:t=re.sub(a,b,t)
            s.F[f]=t
    if 'xbx.js' not in s.F:
        s.F['xbx.js']=open(H+'/xbx.js',encoding='utf8').read();h=s.F['index.html'];i=h.index('<script');s.F['index.html']=h[:i]+'<script src="xbx.js"></script>'+h[i:]
    n,sc=XN.get(s.g,(None,''));div=XD.get(s.g,1);cv=''
    if n:
        p=f'{ROOT}/xhs-guide/cv/{s.g}.jpg'
        if os.path.exists(p):cv='xcv.jpg';shutil.copy(p,s.D+'/xcv.jpg')
    s.F['xbx.js']=f'window.XG={{n:{json.dumps(n or "",ensure_ascii=False)},cv:"{cv}",div:{div},s:function(){{try{{{sc or "return"}}}catch(e){{return""}}}}}};\n'+s.F['xbx.js']
    s.F['index.html']=s.F['index.html'].replace('</head>','<style>[data-xz]{display:none!important}.xz [data-xz]{display:revert!important}[data-xn]{display:none!important}.xn [data-xn]{display:revert!important}</style></head>',1)
TO=[(r'''["'`][^"'`\n]*B站关注我们：[^"'`\n]*["'`],?''',''),(r'<p>B站搜索<b>[^\n]*?关注我们。</p>',''),(r'B站 ?搜索?「','小红书搜「'),(r'在 B站 (?=搜「|给我们留言|留言)','在小红书'),(r'登录 B站 后','登录以后'),(r'请登录 B站 ','请登录后'),(r'B站 ?','')]
TX=[(r' media="print" onload="this\.media=\'all\'"',''),(r'''document\.querySelector\((['"])script\[src\*="toy-sdk"\]\1\)''','window.BX'),(r'(?:在|到) ?B站 ?(?:App )?里(?:打开游戏)?(?=[，<]*(?:br>)?[，]?(?:就能|才能|才看|才会|会存|打开|会自动))','更新小红书 App '),(r'你的 B站 账号','你的账号'),(r'不在 B站 里','没连上云端'),(r'全站排行榜','排行榜'),(r'''(?:const|let) a=document\.createElement\(["']a["']\);a\.href=u;a\.download=[^;]*;a\.click\(\);?''',''),(r'([(,=?:&|!]\s*)toy(?=[),;&|?])',r'\1window.BX'),(r''' onerror=(?:"[^"<>]*"|'[^'<>]*')''','')]
# 名字，晒成绩时写的一行（在游戏里现算）
XN={};XD={}
exec(open(H+'/names.py',encoding='utf8').read())
def generic(s):
    B.generic(s);h=s.F['index.html'];h=re.sub(r'<script src="safe\.js"></script>','',h);os.path.exists(s.D+'/safe.js') and os.remove(s.D+'/safe.js');s.F['index.html']=h;outline(s)
    for f in s.F:
        if f.endswith('.js'):s.F[f]=re.sub(r'\btypeof toy\b','typeof window.BX',s.F[f])
def finish(s):
    h=s.F['index.html'];L=re.findall(r'<script[^>]*src="([^"]+)"[^>]*></script>',h);h=re.sub(r'<script[^>]*src="[^"]+"[^>]*></script>\s*','',h);assert '<script' not in h,h[h.index('<script'):][:300]
    L=[x[2:] if x.startswith('./') else x for x in L];assert all('//' not in x for x in L),L
    i=h.rindex('</body>');h=h[:i]+'<script src="xfiles.js"></script><script src="xsafe.js"></script>'+h[i:];s.F['index.html']=h
    s.F['xfiles.js']='window.__FILES='+json.dumps(L)+';';s.F['xsafe.js']=open(H+'/xsafe.js',encoding='utf8').read().replace('__KEY__','nw_'+s.g)
def shrink(s,o):
    """压到 10MB 以内：a=(码率k, 采样率, 只压比这长的 base64)，i=(缩放, webp 质量, 只压比这大的字节)，f=1 字体只留用到的字"""
    from concurrent.futures import ThreadPoolExecutor as TP
    import base64,hashlib
    def mp3(b,k,r):
        if not b:return b
        if r=='opus':
            i=b.find(b'\xff',10);ch=b[i+3]>>6 if i>0 else 0;k=10 if ch==3 else k  # 单声道的是加层，压狠一点
            x=subprocess.run(['ffmpeg','-v','error','-i','-','-map','0:a','-ac','1','-c:a','libopus','-b:a',f'{k}k','-vbr','off','-application','audio','-frame_duration','60','-f','ogg','-'],input=b,capture_output=True).stdout;return x if len(x)>200 else b
        x=subprocess.run(['ffmpeg','-v','error','-i','-','-map','0:a','-ac','1','-ar',str(r),'-c:a','libmp3lame','-b:a',f'{k}k','-compression_level','2','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=b,capture_output=True).stdout
        return x if 200<len(x)<len(b)*.95 else b
    for rx,k,r,mn in o.get('a',[]):
        fs=[f for f in s.F if re.search(rx,f)];J={};q=re.compile(r'(?:SUQz|//[tuv]|/\\+M|UklGR)[A-Za-z0-9+/=]{%d,}'%mn)
        for f in fs:
            for m in q.finditer(s.F[f]):J[m[0]]=0
        with TP(2) as p:
            for a,b in zip(list(J),p.map(lambda x:mp3(base64.b64decode(x+'='*(-len(x)%4)) if len(x.rstrip('='))%4!=1 else b'',k,r),list(J))):J[a]=base64.b64encode(b).decode() if b else a
        for f in fs:s.F[f]=q.sub(lambda m:J[m[0]],s.F[f])
        for p in glob.glob(s.D+'/**/*.mp3',recursive=True):
            if re.search(rx,os.path.relpath(p,s.D)):b=open(p,'rb').read();open(p,'wb').write(mp3(b,k,r))
        print('  声音',rx,len(J))
    if o.get('i'):
        import cv2
        for rx,sc,ql,mn in o['i']:
            for p in glob.glob(s.D+'/**/*.*',recursive=True):
                k=os.path.relpath(p,s.D);e=k.rsplit('.',1)[1]
                if e not in('webp','png','jpg') or not re.search(rx,k) or os.path.getsize(p)<mn:continue
                a=cv2.imread(p,-1)
                if a is None:continue
                n=os.path.getsize(p)
                if sc<1:a=cv2.resize(a,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA)
                ok,b=cv2.imencode('.'+e,a,[cv2.IMWRITE_WEBP_QUALITY,ql] if e=='webp' else [cv2.IMWRITE_JPEG_QUALITY,ql] if e=='jpg' else [cv2.IMWRITE_PNG_COMPRESSION,9])
                if ok and len(b)<n:open(p,'wb').write(b.tobytes())
    if o.get('f'):
        from fontTools import subset,ttLib
        U={ord(c) for t in s.F.values() for c in t}|set(range(32,127))
        for p in glob.glob(s.D+'/**/*.wof*',recursive=True):
            n=os.path.getsize(p);f=ttLib.TTFont(p);op=subset.Options();op.flavor=f.flavor;op.layout_features=['*'];op.notdef_outline=True;op.hinting=False
            z=subset.Subsetter(op);z.populate(unicodes=U);z.subset(f);f.save(p+'.t');(os.replace(p+'.t',p) if os.path.getsize(p+'.t')<n else os.remove(p+'.t'))
def fonts(s):
    """字体不许 data:，拆成文件"""
    import base64,hashlib
    for f in list(s.F):
        if not f.endswith(('.css','.html')):continue
        up='../'*f.count('/')
        def rep(m):
            b=base64.b64decode(m[2]);k='xf_'+hashlib.md5(b).hexdigest()[:8]+('.woff2' if b[:4]==b'wOF2' else '.woff');open(s.D+'/'+k,'wb').write(b);return f'url({up}{k})'
        s.F[f]=re.sub(r'''url\((["']?)data:(?:font|application)/[\w.+-]+;(?:charset=[\w-]+;)?base64,([A-Za-z0-9+/=]+)\1\)''',rep,s.F[f])
def noinline(s):
    """内联 onclick 改成 data-oc，统一代理（沙箱不许行内事件）"""
    C={}
    for f in s.F:
        if f.endswith(('.js','.html')):
            def rep(m):
                C.setdefault(m[1],len(C));return f'data-oc="{C[m[1]]}"'
            s.F[f]=re.sub(r'\bonclick="((?:[\w.]+\((?:[\w\'",]*)\);?)+)"',rep,s.F[f])
    if C:
        s.F['xoc.js']='(function(){var F={'+','.join(f'{i}:function(){{{c}}}' for c,i in C.items())+'};document.addEventListener("click",function(e){var t=e.target&&e.target.closest&&e.target.closest("[data-oc]");if(t)F[t.getAttribute("data-oc")]()})})();';s.F['index.html']=s.F['index.html'].replace('</body>','<script src="xoc.js"></script></body>');print(s.g,'行内事件改了',list(C))
def write(s):
    bad=[]
    for f,t in s.F.items():
        p=f'{s.D}/{f}'
        if f.endswith('.js'):
            r=subprocess.run(['node','-e','const e=require("/opt/npm-tools/node_modules/esbuild"),fs=require("fs");const o=e.transformSync(fs.readFileSync(0,"utf8"),{minifyWhitespace:true,charset:"utf8",legalComments:"none",target:"es2017"});process.stdout.write(o.code)'],input=t,capture_output=True,text=True)
            if r.returncode:print(r.stderr[:1500]);sys.exit(f+' 语法错')
            t=r.stdout
        elif f.endswith('.css'):t=re.sub(r'/\*.*?\*/','',t,flags=re.S)
        else:t=re.sub(r'<!--.*?-->','',t,flags=re.S)
        s.F[f]=t;os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf8').write(t)
        for n,q in (('联网',r'\bfetch\(|new XMLHttpRequest|new WebSocket|sendBeacon|EventSource\('),('eval',r'\beval\(|new Function\('),('iframe',r'<iframe|createElement\(["\']iframe'),('内联事件',r'<[a-z]+[^<>`]*\son(?:click|load|error|touchstart|input|change)='),('跳转',r'window\.open\(|_blank|location\.href\s*='),('外链',r'https?://(?!www\.w3\.org)[\w.]+|["\'(]//[\w-]+\.[\w.]+/'),('剪贴板',r'navigator\.clipboard|execCommand'),('全屏',r'requestFullscreen'),('陀螺仪',r'DeviceOrientation|devicemotion'),('下载',r'\.download\s*=')):
            for m in re.finditer(q,t):bad.append((n,f,t[max(0,m.start()-50):m.end()+50].replace('\n',' ')))
        for w in B.BAN+['百度']:
            for m in re.finditer(r'(?<![A-Za-z0-9+/])'+re.escape(w)+r'(?![A-Za-z0-9+/])' if w.isascii() else re.escape(w),t):
                c=t[max(0,m.start()-40):m.end()+30].replace('\n',' ')
                if not any(a in c for a in s.allow) and w not in('排行榜','云端','云存档','收藏','全服','赞赏','主播'):bad.append(('字 '+w,f,c))
    return bad
OKX={'.html','.css','.js','.png','.jpg','.jpeg','.gif','.webp','.svg','.mp3','.m4a','.aac','.wav','.mp4','.woff','.woff2','.json'}
def pack(s,bad):
    o=f'{ROOT}/naiwa 11-20xhs/{"hajimi" if s.g=="hajimi" else "hajimi-racing" if s.g=="racing" else "hajimi-snooker" if s.g=="snooker" else "hajimi-judge" if s.g=="judge" else "naiwa-"+s.g}-xhs-v{s.ver}.zip'
    if os.path.exists(o):os.remove(o)
    n=raw=0
    with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for r,ds,q in os.walk(s.D):
            ds.sort()
            for f in sorted(q):
                p=os.path.join(r,f);k=os.path.relpath(p,s.D);e=os.path.splitext(f)[1].lower()
                if e not in OKX:print('  不收的类型，没带',k);continue
                assert k.isascii(),k;z.write(p,k);n+=1;raw+=os.path.getsize(p)
    sz=os.path.getsize(o);seen=set()
    for b in bad:
        k=(b[0],b[1],b[2][:60])
        if k in seen:continue
        seen.add(k)
        if len(seen)<=25:print('  !!',*b)
    print(('✗ 太大' if sz>10<<20 or raw>30<<20 or n>2000 else '✓'),s.g,s.ver,f'{sz/1048576:.1f}MB 解压 {raw/1048576:.1f}MB {n} 个文件，要看的 {len(seen)} 处')
def HOOK(s):
    """百度规则里有几条在这儿不要（排行榜、云存储小红书有真的）：SKIP = 开头匹配就跳过；KEEP = 换成别的内容"""
    f=f'{H}/k/{s.g}.py'
    if not os.path.exists(f):return
    ns={};exec(open(f,encoding='utf8').read(),ns);SK=ns.get('SKIP',[]);KP=ns.get('KEEP',{});used=set()
    for m in('sub','cut','rx','bal','bx'):
        setattr(s,m+'0',getattr(s,m))
        def w(o=getattr(s,m),m=m):
            def g(*a,**k):
                key=str(a[1]) if len(a)>1 and m!='bx' else 'BX'
                for x in SK:
                    if key.startswith(x):used.add(x);return
                for x,v in KP.items():
                    if key.startswith(x):
                        used.add(x)
                        if m in('sub','rx'):a=(a[0],a[1],v)+tuple(a[3:])
                        else:a=(a[0],a[1],a[2],v)+tuple(a[4:])
                return o(*a,**k)
            return g
        setattr(s,m,w())
    s.edit=ns.get('EDIT',[]);s.after=lambda:([print('  没用上的规则',x) for x in list(SK)+list(KP) if x not in used],ns.get('post',lambda s:0)(s))
def run(g):
    s=B.Pk(g);s.ori='portrait';ns={'XH':H};own=f'{H}/g/{g}.py';HOOK(s);p=own if os.path.exists(own) else f'{B.H}/g/{g}.py';src=open(p,encoding='utf8').read()
    for a,b in getattr(s,'edit',[]):assert a in src,('规则里没有',a);src=src.replace(a,b)
    exec(src,ns);ns.get('pre',lambda s:0)(s);generic(s);ns['go'](s);getattr(s,'after',lambda:0)();ns.get('xhs',lambda s:0)(s);xall(s);fonts(s);noinline(s);ns.get('SH') and shrink(s,ns['SH']);finish(s);B.fix(s);pack(s,write(s))
if __name__=='__main__':
    for g in sys.argv[1:]:
        try:run(g)
        except BaseException as e:import_=__import__('traceback').print_exc();print('✗',g,type(e).__name__,str(e)[:400])
