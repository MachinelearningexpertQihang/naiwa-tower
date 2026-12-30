"""python3 tools/build_toy.py 版本号 → ../naiwa 11-20/naiwa-kingdom-v*.zip"""
import os,re,sys,shutil,subprocess,zipfile
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));V=sys.argv[1];rd=lambda f:open(f,encoding='utf8').read();assert f"VER='{V}'" in rd('data.js')
T=['index.html','style.css','bili.js','vox.js','data.js','mon.js','sim.js','view.js','snd.js','net.js','game.js','follow.js'];ref=re.findall(r'src="([\w.]+\.js)"',rd('index.html'));assert set(ref)<=set(T),set(ref)-set(T)
D='/tmp/kingdom_dist';shutil.rmtree(D,ignore_errors=True);[os.makedirs(D+'/'+d) for d in('fonts','art','img','mus')]
tx='/tmp/kingdom.txt';open(tx,'w').write(''.join(rd(f) for f in T if f!='vox.js')+''.join(map(chr,range(32,127))))
subprocess.run(['pyftsubset','/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc','--font-number=2','--text-file='+tx,'--flavor=woff',"--layout-features=",f'--output-file={D}/fonts/NW.woff'],check=True)
open(D+'/fonts.css','w').write("@font-face{font-family:NW;src:url(fonts/NW.woff);font-display:swap}")
for f in T:shutil.copy(f,D)
for d in('art','img','mus'):[shutil.copy(d+'/'+f,D+'/'+d) for f in os.listdir(d)]
os.makedirs('../naiwa 11-20',exist_ok=True);o=f'../naiwa 11-20/naiwa-kingdom-v{V}.zip'
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,q in os.walk(D):
        for f in q:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print(o,os.path.getsize(o)//1024,'KB')
