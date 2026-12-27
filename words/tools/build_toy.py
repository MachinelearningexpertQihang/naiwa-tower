"""python3 tools/build_toy.py 版本号 → download/naiwa-beidanci-v*.zip（只带画好的主题；字体只留用到的分片）"""
import os,re,sys,shutil,zipfile
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));V=sys.argv[1];rd=lambda f:open(f,encoding='utf8').read();assert f'VER="{V}"' in rd('core.js')
T=['index.html','style.css','words.js','core.js','face.js','pack3d.js','net.js','game.js','follow.js','bili.js','mus.js'];need={ord(c) for f in T for c in rd(f)}|set(range(32,127));keep=[];fs=set()
for m in re.finditer(r'@font-face\s*\{([^}]*)\}',rd('fonts.css')):
    b=m.group(1);u=re.search(r'unicode-range:([^;}]+)',b);f=re.search(r'url\(["\']?(fonts/[^)"\']+)',b)
    if not f:continue
    if u and not any(int(a[0].replace('?','0'),16)<=c<=int(a[-1].replace('?','f'),16) for a in [p.strip().upper().replace('U+','').split('-') for p in u.group(1).split(',')] for c in need):continue
    keep.append(m.group(0));fs.add(f.group(1))
D='/tmp/words_dist';shutil.rmtree(D,ignore_errors=True)
for d in('fonts','art','prop','img'):os.makedirs(D+'/'+d)
for f in fs:shutil.copy(f,D+'/fonts/')
open(D+'/fonts.css','w',encoding='utf8').write('\n'.join(keep))
for f in T+['audio.js','vox.js','snd.js','three.min.js','a_food.js']:shutil.copy(f,D)
for a in set(re.findall(r'\["(\w+)",[.\d]+,',rd('face.js')))|{'i5','m4'}:
    if os.path.exists(f'art/{a}.webp'):shutil.copy(f'art/{a}.webp',D+'/art/')
for f in os.listdir('prop'):shutil.copy('prop/'+f,D+'/prop/')
for f in os.listdir('img'):shutil.copy('img/'+f,D+'/img/')
os.makedirs('download',exist_ok=True);o=f'download/naiwa-beidanci-v{V}.zip'
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,q in os.walk(D):
        for f in q:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print(o,os.path.getsize(o)//1024,'KB 字体',len(fs))
