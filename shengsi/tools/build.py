"""打包：python3 tools/build.py 0.9.0 → naiwa 11-20/naiwa-yongzhe-v0.9.0.zip。只收 index.html 用到的文件"""
import re,sys,os,zipfile,glob
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));v=sys.argv[1];h=open('index.html',encoding='utf8').read();F=['index.html']+[x for x in re.findall(r'src="([^"/][^":]*\.js)"',h)]
F+=glob.glob('assets/hd/*')+glob.glob('assets/pup/*')+glob.glob('assets/map/*.webp')+glob.glob('assets/mus/*.js')+['assets/zan.jpg','assets/font/yzb.woff','assets/font/yzs.woff','assets/font/yzm.woff','assets/sp/npc/andi.webp','assets/sp/npc/maid.webp']
assert f'VER="{v}"' in open('src/net.js',encoding='utf8').read(),'版本号没改'
o=f'../naiwa 11-20/naiwa-yongzhe-v{v}.zip'
bad=[f for f in F if f.endswith('.js') and re.search('茶杯头|cuphead|宝可梦',open(f,encoding='utf8').read(),re.I)];assert not bad,bad
with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED) as z:
    for f in dict.fromkeys(F):assert os.path.exists(f),f;z.write(f)
print(o,len(F),os.path.getsize(o)//1024,'KB')
