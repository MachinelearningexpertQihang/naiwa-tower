"""封面：先 tools/cover.cjs 拍底图 /tmp/sc/base.png（横 3840）和 /tmp/sc/basev.png（竖），再跑这个。出横、竖、无字图标"""
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
O='../naiwa 11-20/naiwa-shenyuan-';F='/usr/share/fonts/opentype/noto/NotoSerifCJK-SemiBold.ttc'
def title(im,x,y,s,gap,vert=0):
    W,H=im.size;f=ImageFont.truetype(F,s,index=2);L=Image.new('L',(W,H));d=ImageDraw.Draw(L)
    for i,c in enumerate('深渊之下'):d.text((x if vert else x+i*gap,y+i*gap if vert else y),c,font=f,fill=255,anchor='mm')
    sh=L.filter(ImageFilter.GaussianBlur(s*.22)).point(lambda v:min(255,int(v*1.5)));im.paste((4,8,14),mask=sh);im.paste((244,234,208),mask=L);return im
b=Image.open('/tmp/sc/base.png').convert('RGB');b=ImageEnhance.Brightness(b).enhance(1.08)
h=b.resize((1920,1080),Image.LANCZOS);title(h,560,330,190,212).save(O+'cover.jpg',quality=93)
v=Image.open('/tmp/sc/basev.png').convert('RGB');v=ImageEnhance.Brightness(v).enhance(1.08);W,H=v.size;w=int(H*9/16);cx=int(W*.36);x=max(0,min(W-w,cx-w//2));v=v.crop((x,0,x+w,H)).resize((1080,1920),Image.LANCZOS);title(v,201,520,210,226).save(O+'cover-vertical.jpg',quality=93)
W,H=b.size;s=int(H*.42);cx,cy=int(W*.392),int(H*.63);b.crop((cx-s//2,cy-s//2,cx+s//2,cy+s//2)).resize((1024,1024),Image.LANCZOS).save(O+'icon.jpg',quality=93)
