"""B站 包：python3 tools/build_toy.py → naiwa 11-20/naiwa-shenyuan-v版本.zip，解开放在 /tmp/wa_dist。版本号在 net.js 的 VER
曲子转成 js（B站 里不许 fetch 本地 mp3），房间表、长度表、道具表一起装进 data.js；字体只留用到的字"""
import os,sys,re,glob,json,base64,shutil,subprocess,zipfile
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(H);D=os.environ.get('WA_D','/tmp/wa_dist');rd=lambda f:open(f,encoding='utf8').read();V=re.search(r"VER='([^']+)'",rd('net.js'))[1]
TF=['tools/f/MaShanZheng-Regular.ttf'] if 'a' not in sys.argv else ['/usr/share/fonts/opentype/noto/NotoSansCJK-Medium.ttc','--font-number=2']
shutil.rmtree(D,ignore_errors=True);[os.makedirs(D+'/'+d) for d in('mus','a','img','font')]
h=rd('index.html');J=re.findall(r'<script src="([\w.]+\.js)"',h)
T=''.join(sorted({c for f in ['index.html','rooms.json']+[j for j in J if j not in('three.min.js','vox.js')] for c in rd(f) if ord(c)>126}|set(map(chr,range(32,127)))));open('/tmp/wa.txt','w').write(T)
for o,F in(('wa',['/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc','--font-number=2']),('wt',TF)):subprocess.run(['pyftsubset',*F,'--text-file=/tmp/wa.txt','--flavor=woff','--layout-features=','--output-file=font/'+o+'.woff'],check=True);shutil.copy(f'font/{o}.woff',D+'/font')
for f in J:shutil.copy(f,D)
for f in glob.glob('img/*'):shutil.copy(f,D+'/img')
for f in glob.glob('a/*.webp'):shutil.copy(f,D+'/a')
for f in glob.glob('mus/*.mp3'):
    n=os.path.basename(f)[:-4];open(f'{D}/mus/{n}.js','w').write("(window.MU=window.MU||{})['%s']='%s'"%(n,base64.b64encode(open(f,'rb').read()).decode()))
m=lambda f:json.dumps(json.loads(rd(f)),ensure_ascii=False,separators=(',',':'))
open(D+'/data.js','w',encoding='utf8').write(f"window.MJ=1;window.ML={m('mus/len.json')};window.RJ={m('rooms.json')};window.PJ={m('a/props.json')};")
open(D+'/index.html','w',encoding='utf8').write(h.replace('<script src="three.min.js">','<script src="data.js"></script><script src="three.min.js">'))
o=f'../naiwa 11-20/naiwa-shenyuan-v{V}.zip'
if os.path.exists(o):os.remove(o)
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,q in os.walk(D):
        for f in sorted(q):p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print(o,os.path.getsize(o)//1024,'KB，解开',sum(os.path.getsize(os.path.join(r,f)) for r,_,q in os.walk(D) for f in q)//1024,'KB；字',len(T))
