"""python3 tools/build_toy.py 版本号 [zip] → 字体子集 + 音效；带 zip 再打包 download/naiwa-persona-vX.zip"""
import os,sys,re,json,subprocess,zipfile,glob
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));V=sys.argv[1];app=open('app.js',encoding='utf8').read();assert f'VER="{V}"' in app
F=['index.html','style.css','bili.js','follow.js','sx.js','audio.js','data.js','combo.js','core.js','pic.js','app.js']
# 字体：只收用到的字
t=''.join(sorted(set(''.join(open(f,encoding='utf8').read() for f in F if f!='sx.js'))|set(map(chr,range(32,127)))|set('　，。！？、：；「」『』（）…—～％×《》')));t=''.join(c for c in t if c.isprintable() or c=='　')
os.makedirs('font',exist_ok=True);N='/usr/share/fonts/opentype/noto/'
for o,f in(('b','NotoSansCJK-Black.ttc'),('t','NotoSansCJK-Medium.ttc' if os.path.exists(N+'NotoSansCJK-Medium.ttc') else 'NotoSansCJK-Regular.ttc')):
    n=next(i for i in range(12) if 'SC' in subprocess.run(['python3','-c',f"from fontTools.ttLib import TTFont;print(TTFont('{N+f}',fontNumber={i})['name'].getDebugName(4))"],capture_output=True,text=True).stdout)
    subprocess.run(['pyftsubset',N+f,f'--font-number={n}','--text='+t,'--flavor=woff',f'--output-file=font/{o}.woff','--layout-features=chws'],check=True)
# 音效：只收用到的
m=dict(re.findall(r'"([\w/#-]+)": ?"([^"]*)"',open('../history/sx.js',encoding='utf8').read()))
keep=[k for k in m if re.match(r'ins/(acoustic_bass|marimba|pizzicato|kalimba|orchestral_harp|cello|celesta|flute|taiko|woodblock)|k_(click|tick0|whoosh0|boomx1)$|laugh|andi|gaga',k)]
open('sx.js','w').write('window.__AV_SX='+json.dumps({k:m[k] for k in keep})+';')
if 'zip' in sys.argv:
    os.makedirs('download',exist_ok=True);o=f'download/naiwa-persona-v{V}.zip'
    with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
        for f in F+sorted(glob.glob('font/*')+glob.glob('img/*')):z.write(f)
    print(o,os.path.getsize(o)//1024,'KB')
