"""python3 tools/build_toy.py 版本号 [zip]：字体子集 + 音效；带 zip 再打包到 ../naiwa 11-20/"""
import os,sys,re,json,subprocess,zipfile,glob
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));V=sys.argv[1];assert f'VER="{V}"' in open('app.js',encoding='utf8').read()
F=['index.html','style.css','bili.js','follow.js','sx.js','audio.js','items.js','mon.js','num.js','wj.js','hai.js','dalu.js','art.js','live.js','ev.js','view.js','fight.js','story.js','duel.js','day.js','app.js','ach.js','ex.js','hx.js','lun.js','dx.js']
t=''.join(sorted(set(''.join(open(f,encoding='utf8').read() for f in F if f!='sx.js'))|set(map(chr,range(32,127)))));t=''.join(c for c in t if c.isprintable() or c=='　')
os.makedirs('font',exist_ok=True);subprocess.run(['pyftsubset','../pachinko/tools/fusion-pixel.ttf','--text='+t,'--flavor=woff','--output-file=font/px.woff'],check=True)
from fontTools.ttLib import TTFont
f=TTFont('font/px.woff');c=f.getBestCmap();U=f['head'].unitsPerEm/12
# 这套字体的逗号句号是居中的（繁体写法），挪到左下角
if 'glyf' in f:
    for ch in '，。、；：！？':
        n=c.get(ord(ch));gl=f['glyf'][n] if n else None
        if gl and gl.numberOfContours>0:
            dx=round(U*1-gl.xMin);dy=round(-U*1-gl.yMin) if ch in '，。、' else 0;gl.coordinates.translate((dx,dy));gl.recalcBounds(f['glyf']);f['hmtx'][n]=(f['hmtx'][n][0],gl.xMin)
    f.save('font/px.woff')
else:print('不是 glyf 字体，标点没挪')
print('字体里没有的字：',''.join(x for x in t if ord(x) not in c))
m={}
for p in('../adventure/sx.js','../history/sx.js'):
    for k,v in re.findall(r'"([\w/#-]+)": ?"([^"]{200,})"',open(p,encoding='utf8').read()):m.setdefault(k,v)
keep=[k for k in m if re.match(r'ins/(acoustic_bass|marimba|pizzicato|kalimba|celesta|orchestral_harp|cello|taiko|woodblock|flute)|k_(knock|rock|schwing|punchH|punch|glass|firew|clank|crit|click|combo|levelup|bell|coin|coins|boss|thud|whoosh|boomx|tick0|bigkill|sub|place)\d*$|laugh|andi|gaga',k)]
open('sx.js','w').write('window.__AV_SX='+json.dumps({k:m[k] for k in keep})+';');print('音效',len(keep),os.path.getsize('sx.js')//1024,'KB')
if 'zip' in sys.argv:
    o=f'../naiwa 11-20/naiwa-treexian-v{V}.zip'
    with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
        for f in F+sorted(glob.glob('font/*')+glob.glob('img/*')):z.write(f)
    print(o,os.path.getsize(o)//1024,'KB')
