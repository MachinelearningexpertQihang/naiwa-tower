"""python3 tools/build_toy.py 版本号"""
import os,re,sys,shutil,zipfile
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));V=sys.argv[1];assert f'VER="{V}"' in open('core.js',encoding='utf8').read()
T=['index.html','style.css','core.js','sim.js','fine.js','horse.js','scene.js','game.js','ui.js','drama.js','tour.js','more.js','follow.js','bili.js','sharp.js','mus.js'];need={ord(c) for f in T for c in open(f,encoding='utf8').read()}|set(range(32,127))
css=open('fonts.css',encoding='utf8').read();keep=[];fs=set()
for m in re.finditer(r'@font-face\{([^}]*)\}',css):
    b=m.group(1);u=re.search(r'unicode-range:([^;}]+)',b);f=re.search(r'url\(fonts/([^)]+)\)',b)
    if not f or "'Lex'" in b:continue
    if u and not any(int(a[0].replace('?','0'),16)<=c<=int(a[-1].replace('?','f'),16) for a in [p.strip().replace('U+','').split('-') for p in u.group(1).split(',')] for c in need):continue
    keep.append(m.group(0));fs.add(f.group(1))
D='/tmp/racing_dist';shutil.rmtree(D,ignore_errors=True);os.makedirs(D+'/fonts')
for f in fs:shutil.copy('../gates2/fonts/'+f,D+'/fonts')
open(D+'/fonts.css','w',encoding='utf8').write('\n'.join(keep))
for f in T+['audio.js','sfx.js','vox.js','music.js','three.min.js','horsemesh.js','rcat.js','rider.js','propsmesh.js','lmmesh.js','vmesh.js']:shutil.copy(f,D)
shutil.copytree('img',D+'/img');shutil.copytree('mus',D+'/mus');os.makedirs('download',exist_ok=True);o=f'download/hajimi-racing-v{V}.zip'
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,q in os.walk(D):
        for f in q:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print(o,os.path.getsize(o)//1024,'KB')
