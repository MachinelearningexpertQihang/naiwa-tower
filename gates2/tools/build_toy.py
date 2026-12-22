"""python3 tools/build_toy.py 版本号"""
import os,re,sys,shutil,zipfile
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));V=sys.argv[1];assert f'VER="{V}"' in open('game.js',encoding='utf8').read()
T=['index.html','style.css','sim.js','world.js','game.js','ui.js','boot.js','follow.js','bili.js'];need={ord(c) for f in T for c in open(f,encoding='utf8').read()}|set(range(32,127))
css=open('fonts.css',encoding='utf8').read();keep=[];fs=set()
for m in re.finditer(r'@font-face\{([^}]*)\}',css):
    b=m.group(1);u=re.search(r'unicode-range:([^;}]+)',b);f=re.search(r'url\(fonts/([^)]+)\)',b)
    if not f or 'NW Black' not in b:continue
    if u and not any(int(a[0].replace('?','0'),16)<=c<=int(a[-1].replace('?','f'),16) for a in [p.strip().replace('U+','').split('-') for p in u.group(1).split(',')] for c in need):continue
    keep.append(m.group(0));fs.add(f.group(1))
D='/tmp/gates2_dist';shutil.rmtree(D,ignore_errors=True);os.makedirs(D+'/fonts')
for f in fs:shutil.copy('fonts/'+f,D+'/fonts')
open(D+'/fonts.css','w',encoding='utf8').write('\n'.join(keep))
for f in T+['audio.js','music.js','sx.js','vox.js','three.min.js','zanshang.jpg']:shutil.copy(f,D)
shutil.copytree('img',D+'/img');shutil.copytree('sf',D+'/sf');os.makedirs('download',exist_ok=True);o=f'download/naiwa-gates2-v{V}.zip'
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,q in os.walk(D):
        for f in q:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print(o,os.path.getsize(o)//1024,'KB',len(fs),'字体')
