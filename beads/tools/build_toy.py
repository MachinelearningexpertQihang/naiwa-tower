"""python3 tools/build_toy.py 版本号 → ../naiwa 11-20/naiwa-beads-v*.zip"""
import os,re,sys,shutil,zipfile
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));V=sys.argv[1];rd=lambda f:open(f,encoding='utf8').read();assert f"VER='{V}'" in rd('core.js')
import base64,json
open('mus.js','w').write('window.__MUS={len:'+rd('mus/len.json')+','+','.join(k+':"'+base64.b64encode(open(f'mus/{k}.mp3','rb').read()).decode()+'"' for k in('shop','bead','deco'))+'}')
T=['index.html','style.css','bili.js','vox.js','pat.js','mus.js','snd.js','bead.js','core.js','game.js','shop.js','ui.js','net.js','follow.js'];ref=re.findall(r'src="([\w.]+\.js)"',rd('index.html'));assert set(ref)<=set(T),set(ref)-set(T)
need={ord(c) for f in T if f not in('vox.js','mus.js') for c in rd(f)}|set(range(32,127));keep=[];fs=set()
for m in re.finditer(r'@font-face\s*\{([^}]*)\}',rd('../words/fonts.css')):
    b=m.group(1);u=re.search(r'unicode-range:([^;}]+)',b);f=re.search(r'url\(["\']?(fonts/[^)"\']+)',b)
    if not f or "'NW Black'" not in b:continue
    if u and not any(int(a[0].replace('?','0'),16)<=c<=int(a[-1].replace('?','F'),16) for a in [p.strip().upper().replace('U+','').split('-') for p in u.group(1).split(',')] for c in need):continue
    keep.append(m.group(0));fs.add(f.group(1))
D='/tmp/beads_dist';shutil.rmtree(D,ignore_errors=True);[os.makedirs(D+'/'+d) for d in('fonts','art','img')]
for f in fs:shutil.copy('../words/'+f,D+'/fonts/')
open(D+'/fonts.css','w',encoding='utf8').write('\n'.join(keep))
for f in T:shutil.copy(f,D)
for d in('art','img'):[shutil.copy(d+'/'+f,D+'/'+d) for f in os.listdir(d)]
o=f'../naiwa 11-20/naiwa-beads-v{V}.zip'
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,q in os.walk(D):
        for f in q:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print(o,os.path.getsize(o)//1024,'KB 字体',len(fs))
