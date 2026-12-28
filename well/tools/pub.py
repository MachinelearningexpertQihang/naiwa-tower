"""试玩网页：一间房的图装一包，文件少、传得动。python3 tools/pub.py 目录"""
import sys,os,glob,json,base64,shutil,re
H=os.path.dirname(os.path.abspath(__file__))+'/..';D=sys.argv[1];shutil.rmtree(D,ignore_errors=True);os.makedirs(D+'/pk');os.makedirs(D+'/mus');os.makedirs(D+'/a')
for f in 'three.min.js gfx.js snd.js epic.js deep.js folk.js game.js rooms.json'.split():shutil.copy(f'{H}/{f}',D)
for f in glob.glob(H+'/mus/*'):shutil.copy(f,D+'/mus')
shutil.copy(H+'/a/title.webp',D+'/a');shutil.copy(H+'/a/props.json',D+'/a')
NEED={int(k):v.split() for k,v in re.findall(r"(\d):'([a-z ]+)'",re.search(r'const NEED=\{(.*?)\};',open(H+'/gfx.js').read(),re.S)[1])};B={};K={}
for f in sorted(glob.glob(H+'/a/*.webp')):
    n=os.path.basename(f)[:-5]
    if n=='title':continue
    k=n.split('_')[0] if re.match(r'[a-z]\d_',n) else 'l%d'%min(l for l,v in NEED.items() if n[2:-2] in v) if n[:2]=='p_' else 'far'
    B.setdefault(k,{})[n]='data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode();K[n]=k
for k,v in B.items():json.dump(v,open(f'{D}/pk/{k}.json','w'))
s=open(H+'/index.html',encoding='utf8').read()
s=s.replace('</title>','</title><meta name="claude:search" content="深渊之下，横版剪影解谜小游戏的试玩。提着灯的小奶蛙从坑边一路往下走七层，躲怪物、解机关、捡画，每一层会失去一样东西。画面昏暗精致，手机横着触摸或电脑键盘都能玩。">',1).replace('<script src="gfx.js">','<script>window.PK='+json.dumps(K)+'</script><script src="gfx.js">')
open(D+'/index.html','w',encoding='utf8').write(s)
L=sorted(os.path.relpath(os.path.join(r,x),D) for r,_,q in os.walk(D) for x in q);print(len(L),sum(os.path.getsize(D+'/'+x) for x in L)//1024,'KB',max((os.path.getsize(D+'/'+x)//1024,x) for x in L));print(json.dumps([{'as':x,'path':D+'/'+x} for x in L],separators=(',',':')))
