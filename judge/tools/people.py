"""3D 猫照片剪下来：四周留一圈米白纸边 → art/p/角色_神情.webp。先跑 tools/cats3.cjs"""
import glob,os
from PIL import Image,ImageFilter
D=os.path.dirname(os.path.abspath(__file__))+'/../art/p/';os.makedirs(D,exist_ok=True);tot=0;F=sorted(glob.glob('/tmp/jd/k_*.png'))
for f in F:
    q=D+os.path.basename(f)[2:-4]+'.webp'
    if not(os.path.exists(q) and os.path.getmtime(q)>os.path.getmtime(f)):
        a=Image.open(f).convert('RGBA').resize((560,656),Image.LANCZOS);o=Image.new('RGBA',(600,676));o.paste(a,(20,20))
        m=o.getchannel('A').point(lambda v:255 if v>150 else 0).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.2))
        b=Image.new('RGBA',o.size,(247,241,228,0));b.putalpha(m);b.alpha_composite(o);b.save(q,quality=86,method=5)
    tot+=os.path.getsize(q)
print(len(F),'张',tot//1024,'KB')
