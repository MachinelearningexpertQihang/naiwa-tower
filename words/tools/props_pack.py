"""把 props.py 渲的图压成 prop/*.webp，颜色提一点。python3 tools/props_pack.py /tmp/wp"""
import sys,glob,os
from PIL import Image,ImageEnhance
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# 白盘子、牛奶、蛋白提到真的白
LUT=[min(255,round(255*(1-(1-v/255)**1.38)*1.02)) if v>0 else 0 for v in range(256)]*3
for f in glob.glob(sys.argv[1]+'/*.png'):
    a=Image.open(f).convert('RGBA');al=a.getchannel('A');b=ImageEnhance.Color(a.convert('RGB')).enhance(1.32).point(LUT);b.putalpha(al);b.save(f'{R}/prop/{os.path.basename(f)[:-4]}.webp',quality=88,method=5)
