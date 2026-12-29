"""打 B站 包：python3 tools/build_toy.py → naiwa 11-20/naiwa-judge-v版本.zip，解开的在 /tmp/judge_dist"""
import os,re,shutil,zipfile
D=os.path.dirname(os.path.abspath(__file__))+'/../';O='/tmp/judge_dist';V=re.search(r"VER='([\d.]+)'",open(D+'core.js').read()).group(1)
if os.path.isdir(O):shutil.rmtree(O)
os.makedirs(O)
F=['index.html','style.css','fonts.css']+[f for f in os.listdir(D) if f.endswith('.js')]
h=open(D+'index.html').read();miss=[s for s in re.findall(r'(?:src|href)="([\w./-]+)"',h) if s not in F and not s.startswith('//')];assert not miss,miss
for f in F:shutil.copy(D+f,O)
for d in('fonts','img','art/p','art/s','art/h'):shutil.copytree(D+d,O+'/'+d)
shutil.copy(D+'art/gavel.webp',O+'/art/')
z=D+f'../naiwa 11-20/naiwa-judge-v{V}.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as Z:
    for r,_,fs in os.walk(O):
        for f in fs:Z.write(r+'/'+f,os.path.relpath(r+'/'+f,O))
print(os.path.normpath(z),os.path.getsize(z)//1024,'KB')
