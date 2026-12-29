#!/usr/bin/env python3
"""百度包：python3 mk.py 游戏 …   从最新的 B站 包解开改成百度包，过官方检测，放进 naiwa 11-20baidu/
每款改哪些字、哪些代码写在 g/游戏.py 里；这里是大家都一样的部分：
去 SDK 和关注门、注释去掉、webp 转 png/jpg、声音从 js 里拆成 mp3、六项 viewport、动态图片路径换写法"""
import os,re,sys,json,base64,glob,shutil,zipfile,subprocess,hashlib
import cv2,numpy as np
H=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(os.path.dirname(H));CK=ROOT+'/.claude/aiapp-package-check-6/aiapp-package-check/scripts/'
VP='<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no, viewport-fit=cover">'
BAN=['B站','b站','哔哩','bilibili','hdslb','toy','Toy','赞赏','投币','三连','UP 主','UP主','主播','关注','云存档','云端','全服','抖音','微信','TapTap','FOLLOW','收藏','排行榜','zanshang','zan.jpg']
HJ=dict(hajimi='hajimi',racing='hajimi-racing',snooker='hajimi-snooker',judge='naiwa-judge')
class Pk:
    def __init__(s,g):
        s.g=g;zs=sorted(glob.glob(f'{ROOT}/naiwa 6-10/naiwa-{dict(merge="jijile").get(g,g)}-bilibili-v*.zip' if g in('survivor','coudaqian','merge') else f'{ROOT}/naiwa 11-20/{HJ.get(g,"naiwa-"+g)}-v*.zip'),key=lambda z:[int(x) for x in re.findall(r'\d+',os.path.basename(z).split('-v')[1])]);s.zip=zs[-1];s.ver=os.path.basename(s.zip).split('-v')[1][:-4]
        s.D=f'/tmp/bd2/{g}';shutil.rmtree(s.D,ignore_errors=True);os.makedirs(s.D);zipfile.ZipFile(s.zip).extractall(s.D);s.F={};s.allow=[];s.jpgbg=True;s.raw=set()
        for r,_,q in os.walk(s.D):
            for f in q:
                p=os.path.relpath(os.path.join(r,f),s.D)
                if f.endswith(('.js','.css','.html')) and 'three.min' not in f:s.F[p]=open(os.path.join(r,f),encoding='utf8').read()
        s.F['index.html']=re.sub(r'(\.(?:js|css))\?v=[\d.]+',r'\1',s.F['index.html'])
    def bal(s,f,a,b=''):
        t=s.F[f];i=t.index(a);k=i;d=0;q=None
        while True:
            c=t[k]
            if q:
                if c=='\\':k+=1
                elif c==q:q=None
            elif c in '"\'`':q=c
            elif c in '([{':d+=1
            elif c in ')]}':
                d-=1
                if d==0:break
            k+=1
        k+=1
        if t[k:k+1]==';':k+=1
        s.F[f]=t[:i]+b+t[k:]
    def sub(s,f,a,b,n=1):
        c=s.F[f].count(a);assert c==n if n else c>0,(s.g,f,a[:90],c);s.F[f]=s.F[f].replace(a,b)
    def cut(s,f,a,z,b,inc=False):
        t=s.F[f];assert t.count(a)>=1,(s.g,f,a[:80]);i=t.index(a);j=t.index(z,i+len(a))+(len(z) if inc else 0);s.F[f]=t[:i]+b+t[j:]
    def rx(s,f,a,b,n=1):
        t,c=re.subn(a,lambda m:b,s.F[f],flags=re.S);assert c==n if n else c>0,(s.g,f,a[:90],c);s.F[f]=t
    def rm(s,*fs):
        for f in fs:
            s.F.pop(f,None);p=f'{s.D}/{f}'
            if os.path.exists(p):os.remove(p)
            s.F['index.html']=re.sub(r'<script[^>]*src="%s"[^>]*></script>\n?'%re.escape(f),'',s.F['index.html'])
def bx(s,npc,before):
    s.F['bx.js']=open(H+'/bx.js',encoding='utf8').read()+npc;s.F['index.html']=s.F['index.html'].replace(f'<script src="{before}"',f'<script src="bx.js"></script><script src="{before}"',1);assert 'bx.js' in s.F['index.html']
Pk.bx=bx
def generic(s):
    h=s.F['index.html'];h=re.sub(r'<script[^>]*toy-sdk\.js"[^>]*></script>\n?','',h);assert 'viewport' in h;h=re.sub(r'<meta name="viewport"[^>]*>',VP,h);s.F['index.html']=h
    b=next((f for f in s.F if os.path.basename(f)=='bili.js'),None);b and s.rm(b)
    i=s.F['index.html'].index('<script');s.F['index.html']=(lambda x:x[:x.index('<script')]+'<script src="safe.js"></script>'+x[x.index('<script'):])(s.F['index.html'].replace('<script src="safe.js"></script>',''))
    for f in list(s.F):
        if os.path.basename(f)=='follow.js':s.rm(f)
    for f in glob.glob(s.D+'/**/zan*.jpg',recursive=True):os.remove(f)
    for f in s.F:
        if f.endswith(('.css','.html')):s.F[f]=re.sub(r'background[^;{}]*url\([^)]*zan[^)]*\)[^;}]*;?','',s.F[f])
    shutil.copy(H+'/safe.js',s.D+'/safe.js')
    for f in s.F:
        if f.endswith('.js'):s.F[f]=s.F[f].replace('waitToy','waitBx').replace('FOLLOW_GATE','GATE_').replace('FOLLOW_OK','GATE_OK').replace('FOLLOW_REV','REV_');s.F[f]=re.sub(r'\bwindow\.toy\b','window.BX',s.F[f]);s.F[f]=re.sub(r'(?<![\w./"-])toy\.',"BX.",s.F[f])
def sounds(s):
    """js 里的 base64 音频 → au/xx.mp3；同样的只存一份"""
    os.makedirs(s.D+'/au',exist_ok=True);seen={};pre=[]
    for f in list(s.F):
        if not f.endswith('.js'):continue
        def rep(m):
            b=base64.b64decode(m[2]);ext='mp3' if b[:3]==b'ID3' or b[0]==0xff else 'ogg' if b[:4]==b'OggS' else 'wav' if b[:4]==b'RIFF' else None;assert ext in('mp3','wav'),(f,b[:8])
            k=hashlib.md5(b).hexdigest()
            if k not in seen:seen[k]=f'au/{len(seen):03d}.{ext}';open(f'{s.D}/{seen[k]}','wb').write(b);len(b)<120000 and pre.append(seen[k])
            return m[1]+seen[k]+m[1]
        s.F[f]=re.sub(r'(["\'])((?:SUQz|//[tuv]|/\+M|UklGR|T2dn)[A-Za-z0-9+/=]{200,})\1',rep,s.F[f])
    if pre:open(s.D+'/preload.js','w').write('AUP('+json.dumps(pre)+');');s.F['index.html']=s.F['index.html'].replace('</body>','<script src="preload.js"></script></body>')
    print(s.g,'声音',len(seen),'个')
B1='const bin=atob(W[k]);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);c.decodeAudioData(a.buffer,b=>{this.buf[k]=b},()=>{})'
B2='const bin=atob(W[k]),n=bin.length,a=new Uint8Array(n);for(let j=0;j<n;j++)a[j]=bin.charCodeAt(j);let d=0;const nx=()=>{if(!d){d=1;setTimeout(go,16)}};const r=c.decodeAudioData(a.buffer,b=>{this.buf[k]=b;nx()},nx);if(r&&r.catch)r.catch(nx)'
B3='const b=Uint8Array.from(atob(V[k]),c=>c.charCodeAt(0)).buffer;this.ctx.decodeAudioData(b,d=>{this.bufs[k]=d},()=>{})'
B4='const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const p=c.decodeAudioData(u.buffer,cb,()=>{});if(p&&p.then)p.then(cb).catch(()=>{})'
B5='const b=atob(V[k]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);c.decodeAudioData(a.buffer,buf=>this.vox[k]=buf,()=>{})'
DEC={B1:'AUF(W[k]).then(a=>c.decodeAudioData(a,b=>{this.buf[k]=b},()=>{})).catch(()=>{})',B2:'let d=0;const nx=()=>{if(!d){d=1;setTimeout(go,16)}};AUF(W[k]).then(a=>{const r=c.decodeAudioData(a,b=>{this.buf[k]=b;nx()},nx);if(r&&r.catch)r.catch(nx)},nx)',B3:'AUF(V[k]).then(b=>this.ctx.decodeAudioData(b,d=>{this.bufs[k]=d},()=>{})).catch(()=>{})',B4:'AUF(b64).then(u=>{const p=c.decodeAudioData(u,cb,()=>{});if(p&&p.then)p.then(cb).catch(()=>{})}).catch(()=>{})',B5:'AUF(V[k]).then(a=>c.decodeAudioData(a,buf=>this.vox[k]=buf,()=>{})).catch(()=>{})'}
DEC['const b=Uint8Array.from(atob(__VOX[k]),ch=>ch.charCodeAt(0));c.decodeAudioData(b.buffer.slice(0),buf=>this.vox[k]=buf,()=>{})']='AUF(__VOX[k]).then(b=>c.decodeAudioData(b,buf=>this.vox[k]=buf,()=>{})).catch(()=>{})'
DEC['const b=Uint8Array.from(atob(__PV[k]),c=>c.charCodeAt(0)).buffer;AC.decodeAudioData(b,d=>VB[k]=d,()=>{})']='AUF(__PV[k]).then(b=>AC.decodeAudioData(b,d=>VB[k]=d,()=>{})).catch(()=>{})'
def decs(s):
    for f in s.F:
        for a,b in DEC.items():s.F[f]=s.F[f].replace(a,b)
        s.F[f]=re.sub(r'u=Uint8Array\.from\(atob\((\w+)\),q=>q\.charCodeAt\(0\)\)\.buffer,p=o\.decodeAudioData\(u,r,\(\)=>r\(null\)\);p&&p\.catch&&p\.catch\(\(\)=>r\(null\)\)',r'zz=AUF(\1).then(u=>{const p=o.decodeAudioData(u,r,()=>r(null));p&&p.catch&&p.catch(()=>r(null))},()=>r(null))',s.F[f])
def images(s):
    J={}
    for p in glob.glob(s.D+'/**/*.webp',recursive=True):
        a=cv2.imread(p,-1);r=os.path.relpath(p,s.D)[:-5];op=a.shape[2]==3 or a[...,3].min()>250
        if op and r in getattr(s,'jpg',[]) or op and any(re.fullmatch(q,r) for q in getattr(s,'jpgre',[])):cv2.imwrite(f'{s.D}/{r}.jpg',a[...,:3],[1,90]);J[r]=1
        else:cv2.imwrite(f'{s.D}/{r}.png',a,[16,9])
        os.remove(p)
    for f in s.F:
        t=s.F[f]
        for r in J:t=t.replace(r+'.webp',r+'.jpg')
        s.F[f]=t.replace('.webp','.png')
def fix(s):
    for f in s.F:
        if f.endswith('.js'):
            t=s.F[f]
            # 模板串里的动态图片路径：检测会当成真文件名去找
            t=re.sub(r'(?<!\w)(?<!P_\+")((?:\./)?(?:img|assets|cover|bg|sky)/[\w/]*?)\$\{',lambda m:'${P_+"'+m[1]+'"}${',t)
            t=t.replace(' referrerpolicy="no-referrer"','').replace('referrerPolicy="no-referrer"','').replace("referrerpolicy='no-referrer'",'')
            s.F[f]=t
def write(s):
    for f,t in s.F.items():
        p=f'{s.D}/{f}'
        if f.endswith('.js'):
            r=subprocess.run(['node','-e','''const e=require("/opt/npm-tools/node_modules/esbuild"),fs=require("fs");const o=e.transformSync(fs.readFileSync(0,"utf8"),{minifyWhitespace:true,charset:"utf8",legalComments:"none",target:"es2019"});process.stdout.write(o.code)'''],input=t,capture_output=True,text=True)
            if r.returncode:print(r.stderr[:1500]);sys.exit(f+' 语法错')
            t=r.stdout
        elif f.endswith('.css'):t=re.sub(r'/\*.*?\*/','',t,flags=re.S)
        s.F[f]=t;os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w',encoding='utf8').write(t)
    n=0
    for f,t in s.F.items():
        for w in BAN:
            for m in re.finditer(re.escape(w),t):
                c=t[max(0,m.start()-40):m.end()+30].replace('\n',' ')
                if any(a in c for a in s.allow):continue
                n+=1
                if n<60:print('  !!',f,w,'|',c)
    return n
def pack(s,n):
    o=f'{ROOT}/naiwa 11-20baidu/{HJ.get(s.g,"naiwa-"+s.g)}-baidu-v{s.ver}.zip'
    if os.path.exists(o):os.remove(o)
    with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
        for r,ds,q in os.walk(s.D):
            ds.sort()
            for f in sorted(q):
                p=os.path.join(r,f);k=os.path.relpath(p,s.D);assert k.isascii(),k;z.write(p,k)
    r=subprocess.run(['python3','-I',CK+'check.py',o],capture_output=True,text=True).stdout;i=r.find('统计');print(r[i:i+2500] if i>=0 else r[-2500:]);subprocess.run(['python3','-I',CK+'check.py',o,'--set-orientation',s.ori],capture_output=True);print('包',o,os.path.getsize(o)>>10,'KB','剩下的字',n)
if __name__=='__main__':
    for g in sys.argv[1:]:
        s=Pk(g);s.ori='portrait';ns={};exec(open(f'{H}/g/{g}.py',encoding='utf8').read(),ns);ns.get('pre',lambda s:0)(s);generic(s);ns['go'](s);decs(s);sounds(s);images(s);fix(s);pack(s,write(s))
