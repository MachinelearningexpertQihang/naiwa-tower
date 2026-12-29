"""/tmp/ct/机位_层.png → art/h/机位_层.webp。先跑 tools/hall.cjs jud,wit,clk,pro,def,wide 56 1280 1"""
import glob,os
from PIL import Image,ImageFilter
D=os.path.dirname(os.path.abspath(__file__))+'/../art/h/';os.makedirs(D,exist_ok=True);t=0
for f in sorted(glob.glob('/tmp/ct/*_[bcf].png')):
    a=Image.open(f).convert('RGBA');n=os.path.basename(f)[:-4]
    if n[-1]=='b':
        # 后墙被挡住的地方本来就画全了，直接铺底
        o=Image.new('RGB',a.size,(24,8,8));o.paste(a,(0,0),a);o.save(D+n+'.webp',quality=88,method=6)
    else:a.save(D+n+'.webp',quality=88,method=6,alpha_quality=85)
    t+=os.path.getsize(D+n+'.webp')
print(t//1024,'KB')
