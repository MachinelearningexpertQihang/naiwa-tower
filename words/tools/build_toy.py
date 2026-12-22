"""python3 tools/build_toy.py 版本号 → download/naiwa-words-bilibili-v*.zip（字体只留用到的分片）"""
import os,re,sys,shutil,glob,zipfile,subprocess
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(R);VER=sys.argv[1];subprocess.run([sys.executable,'tools/build_words.py'],check=True)
assert f'VER="{VER}"' in open('core.js',encoding='utf8').read()
T=['core.js','quiz.js','app.js','words.js','follow.js','index.html','style.css','card.css','pack.css'];need={ord(c) for f in T for c in open(f,encoding='utf8').read()}|set(range(32,127))
css=open('fonts.css',encoding='utf8').read();keep=[];files=set()
for m in re.finditer(r'@font-face\{([^}]*)\}',css):
    b=m.group(1);u=re.search(r'unicode-range:([^;}]+)',b);f=re.search(r'url\(fonts/([^)]+)\)',b)
    if not f:continue
    ok=not u
    for part in(u.group(1).split(',') if u else[]):
        a=part.strip().replace('U+','').split('-');lo=int(a[0].replace('?','0'),16);hi=int(a[-1].replace('?','f'),16)
        if any(lo<=c<=hi for c in need):ok=True;break
    if ok:keep.append(m.group(0));files.add(f.group(1))
D='/tmp/words_dist';shutil.rmtree(D,ignore_errors=True);os.makedirs(D+'/fonts')
for f in files:shutil.copy('fonts/'+f,D+'/fonts/')
open(D+'/fonts.css','w',encoding='utf8').write('\n'.join(keep))
for f in T+['audio.js','vox.js','sfx.js','music.js']+glob.glob('a_*.js'):shutil.copy(f,D)
shutil.copytree('art',D+'/art');os.makedirs('download',exist_ok=True);out=f'download/naiwa-words-bilibili-v{VER}.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,fs in os.walk(D):
        for f in fs:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print(out,os.path.getsize(out)//1024,'KB 字体',len(files))
