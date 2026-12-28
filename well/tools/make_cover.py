"""封面：先 tools/cover.cjs 拍底图 /tmp/sc/base.png（横 3840）和 /tmp/sc/basev.png（竖），再跑这个。出横、竖、无字图标"""
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
O='../naiwa 11-20/naiwa-shenyuan-';F='tools/f/MaShanZheng-Regular.ttf'
def title(im,x,y,s,gap,vert=0):
    W,H=im.size;f=ImageFont.truetype(F,s);L=Image.new('L',(W,H));d=ImageDraw.Draw(L)
    for i,c in enumerate('深渊之下'):d.text((x if vert else x+i*gap,y+i*gap if vert else y),c,font=f,fill=255,anchor='mm')
    sh=L.filter(ImageFilter.GaussianBlur(s*.22)).point(lambda v:min(255,int(v*1.5)));im.paste((4,8,14),mask=sh);im.paste((244,234,208),mask=L);return im
b=Image.open('/tmp/sc/base.png').convert('RGB');b=ImageEnhance.Brightness(b).enhance(1.14);W,H=b.size
h=b.resize((1920,1080),Image.LANCZOS);title(h,1010,300,170,170).save(O+'cover.jpg',quality=93)
w=int(H*9/16);x=int(W*.452-w/2);v=b.crop((x,0,x+w,H)).resize((1080,1920),Image.LANCZOS);title(v,216,1560,216,216).save(O+'cover-vertical.jpg',quality=93)   # 图标还是菌林那张，不重出
