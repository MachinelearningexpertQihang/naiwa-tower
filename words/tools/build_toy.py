"""python3 tools/build_toy.py 版本号 → download/naiwa-beidanci-v*.zip（只带画好的主题；字体只留用到的分片）"""
import os,re,sys,shutil,zipfile
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));V=sys.argv[1];rd=lambda f:open(f,encoding='utf8').read();assert f'VER="{V}"' in rd('core.js')
T=['index.html','style.css','words.js','words_exam.js','core.js','face.js','pack3d.js','net.js','game.js','follow.js','bili.js','mus.js'];need={ord(c) for f in T for c in rd(f)}|set(range(32,127));keep=[];fs=set()
import subprocess,json
UU=json.loads(subprocess.check_output(['node','-e','const fs=require("fs");eval(fs.readFileSync("words.js","utf8")+";globalThis.U=UNITS;"+fs.readFileSync("words_exam.js","utf8"));console.log(JSON.stringify(U))']))
OP=re.findall(r'"(\w+)"',re.search(r'OPEN=\[([^\]]*)\]',rd('core.js')).group(1))+[u['k'] for u in UU if u.get('g')];UU=[u for u in UU if u['k'] in OP]
WD={w['w'].replace(' ','_') for u in UU if not u.get('g') for w in u['w']};PC={w['pic'] for u in UU if u.get('g') for w in u['w']};XP=PC-WD;assert all(x[:2]=='x_' for x in XP),XP   # 考试词专用的画
for m in re.finditer(r'@font-face\s*\{([^}]*)\}',rd('fonts.css')):
    b=m.group(1);u=re.search(r'unicode-range:([^;}]+)',b);f=re.search(r'url\(["\']?(fonts/[^)"\']+)',b)
    if not f:continue
    if u and not any(int(a[0].replace('?','0'),16)<=c<=int(a[-1].replace('?','f'),16) for a in [p.strip().upper().replace('U+','').split('-') for p in u.group(1).split(',')] for c in need):continue
    keep.append(m.group(0));fs.add(f.group(1))
D='/tmp/words_dist';shutil.rmtree(D,ignore_errors=True)
for d in('fonts','art','prop','img'):os.makedirs(D+'/'+d)
for f in fs:shutil.copy(f,D+'/fonts/')
open(D+'/fonts.css','w',encoding='utf8').write('\n'.join(keep))
for f in T+['audio.js','vox.js','snd.js','three.min.js']+['a_%s.js'%k for k in OP]:shutil.copy(f,D)
FC=rd('face.js');AC={m[0]:m[1] for m in re.findall(r'(\w+):\["(\w+)",[.\d]+,',FC)};PK={m[0]:m[1] for m in re.findall(r'(\w+):\["[A-Z]+","(\w+)"',FC)}
for w in WD:assert w in AC and os.path.exists(f'prop/{w}.webp'),w
for a in {AC[w] for w in WD}|{PK[k] for k in OP if k in PK}|set(re.search(r'POOL="([^"]*)"',FC).group(1).split())|{'i5'}:
    if os.path.exists(f'art/{a}.webp'):shutil.copy(f'art/{a}.webp',D+'/art/')
for f in [w+'.webp' for w in WD|XP]:shutil.copy('prop/'+f,D+'/prop/')
for f in os.listdir('img'):shutil.copy('img/'+f,D+'/img/')
for k in OP:p=f'{D}/a_{k}.js';h,j=open(p).read().split(']=',1);q=json.loads(j.rstrip(';'));open(p,'w').write(h+']='+json.dumps({a:b for a,b in q.items() if a[-1]!='s'},separators=(',',':'))+';')   # 俗语的录音游戏里没用到，不带
os.makedirs('download',exist_ok=True);o=f'download/naiwa-beidanci-v{V}.zip'
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for r,_,q in os.walk(D):
        for f in q:p=os.path.join(r,f);z.write(p,os.path.relpath(p,D))
print(o,os.path.getsize(o)//1024,'KB 字体',len(fs))
