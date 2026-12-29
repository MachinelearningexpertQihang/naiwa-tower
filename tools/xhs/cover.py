"""老五款、新三款的小红书封面，连同以前的一起打进 naiwa-xhs-covers.zip；发笔记用的小图放 xhs-guide/cv"""
import os,glob,shutil,zipfile,sys
from PIL import Image,ImageDraw,ImageFont,ImageFilter
R=os.path.dirname(os.path.abspath(__file__))+'/../../';W='/tmp/sx/cv/';F='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
def ttl(im,t,x,y,s,anchor):
    d=ImageDraw.Draw(im);f=ImageFont.truetype(F,s,index=2);d.text((x,y+s*.05),t,font=f,fill=(0,0,0),anchor=anchor,stroke_width=s//9,stroke_fill=(20,12,30));d.text((x,y),t,font=f,fill=(255,214,60),anchor=anchor,stroke_width=s//14,stroke_fill=(35,18,40))
sz={k:Image.open(f'{W}奶蛙网球/奶蛙网球 {k}.jpg').size for k in('图标','竖封面','横封面')};print(sz)
def cov(im,w,h,ax=.5,ay=.5):k=max(w/im.width,h/im.height);im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS);x=int((im.width-w)*ax);y=int((im.height-h)*ay);return im.crop((x,y,x+w,y+h))
for a,g,n,cx in(('gates','gates','奶蛙数字门',.72),('poker','pai','奶蛙牌',1),('zhua','zhua','抓奶蛙',1),('tower','tower','奶蛙之塔',1),('unbox','cardshop','奶蛙卡牌铺',.95)):
    s=Image.open(R+f'hub/cover/h_{a}.webp').convert('RGB');d=W+n;os.makedirs(d,exist_ok=True);sq=cov(s,740,740,cx)
    sq.resize(sz['图标'],Image.LANCZOS).save(f'{d}/{n} 图标.jpg',quality=92)
    w,h=sz['横封面'];q=cov(s,w,h,.9);ttl(q,n,int(w*.05),int(h*.24),int(h*.17),'lm');q.save(f'{d}/{n} 横封面.jpg',quality=92)
    w,h=sz['竖封面'];q=sq.resize((w,h)).filter(ImageFilter.GaussianBlur(60)).point(lambda v:int(v*.6));p=sq.resize((w,w),Image.LANCZOS);m=Image.new('L',(w,w),255);md=ImageDraw.Draw(m);[md.line([(0,i),(w,i)],fill=int(255*i/160)) or md.line([(0,w-1-i),(w,w-1-i)],fill=int(255*i/160)) for i in range(160)];q.paste(p,(0,int(h*.33)),m);ttl(q,n,w//2,int(h*.22),int(w*.92/max(4,len(n))),'mm');q.save(f'{d}/{n} 竖封面.jpg',quality=92)
    q.resize((600,round(h*600/w)),Image.LANCZOS).save(R+f'xhs-guide/cv/{g}.jpg',quality=74,optimize=True)
for a,n in(('naiwa-judge','哈基米大法官'),('naiwa-beads','奶蛙拼豆店'),('naiwa-shenyuan','深渊之下'),('hajimi-snooker','哈基米台球')):
    d=W+n;os.makedirs(d,exist_ok=True)
    for k,e in(('图标','icon'),('竖封面','cover-vertical'),('横封面','cover')):shutil.copy(R+f'naiwa 11-20/{a}-{e}.jpg',f'{d}/{n} {k}.jpg')
shutil.rmtree(W+'奶蛙台球',ignore_errors=True)
with zipfile.ZipFile(R+'naiwa 11-20xhs/naiwa-xhs-covers.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted(glob.glob(W+'*/*.jpg')):z.write(f,os.path.relpath(f,W))
print(len(glob.glob(W+'*/')),'款')
