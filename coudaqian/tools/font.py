"""像素字体只留游戏里用到的字：tools/fusion-pixel.ttf → fonts/fp.woff2（Fusion Pixel，SIL OFL 1.1）"""
import glob,os
from fontTools import subset
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT)
txt="".join(open(f,encoding="utf8").read() for f in glob.glob("*.js")+glob.glob("*.css")+["index.html"] if f not in("vox.js","atlas.js"))
chars={c for c in txt if ord(c)>0x7f}|{chr(i) for i in range(0x20,0x7f)}|set("０１２３４５６７８９×·…—「」！？，。：；（）")
os.makedirs("fonts",exist_ok=True)
o=subset.Options();o.flavor="woff2";o.layout_features=[];o.hinting=False
f=subset.load_font("tools/fusion-pixel.ttf",o);s=subset.Subsetter(o);s.populate(text="".join(chars));s.subset(f)
# OFL：改过（子集化）的字体不能再用保留名 Fusion Pixel，改个名
for r in f['name'].names:
    if r.nameID in (1,3,4,6,16,17):
        r.string={1:'Naiwa Pixel',3:'Naiwa Pixel Subset',4:'Naiwa Pixel',6:'NaiwaPixel',16:'Naiwa Pixel',17:'Regular'}[r.nameID]
subset.save_font(f,"fonts/fp.woff2",o)
print("font",len(chars),"字",os.path.getsize("fonts/fp.woff2")//1024,"KB")
