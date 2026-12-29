#!/usr/bin/env python3
"""百度包的封面、图标、首帧图、标题简介：python3 meta.py 游戏 …（先 mk.py 打好包）。图用 hub/cover/h_*.webp 改，画面都在安全区里；图标没有字"""
import sys,os,glob,subprocess,re
from PIL import Image,ImageDraw,ImageFilter,ImageFont
H=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(os.path.dirname(H));CK=R+'/.claude/aiapp-package-check-6/aiapp-package-check/scripts/';FT='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
# 名字(换行用|) 简介 主体在大图里的横向中心(0-1) 图标用谁 图标底色 横屏?
M=dict(shenyuan=('深渊之下','提一盏灯，往坑底走',.60,'@icon',(20,40,46),1),hajimi=('哈基米大乱斗','哈一口气，把对面的猫打上天',.70,'@hajimi',(255,150,60),1),yongzhe=('奶蛙|勇者之歌','一个人，打穿三片海的首领',.66,'v_bdragon2',(70,60,140),1),treexian=('奶蛙|星空修仙传','砍树也能修仙，一路修到真神',.74,'nw',(150,40,50),0),marble=('奶蛙弹珠赛跑','十二颗弹珠冲下去，猜谁第一',.70,'mg',(50,140,230),0),planet=('奶蛙星球扩张','从五厘米长到比宇宙还大',.72,'nw',(90,60,170),0),persona=('奶蛙人格测试','三十六道题，测你是哪只奶蛙',.70,'xsr',(255,190,30),0),history=('奶蛙讲历史','换个年份，看看那里怎么过日子',.62,'m6',(180,50,30),0),
 gates2=('奶蛙数字门 2','过门翻倍，带一万只奶蛙冲锋',.70,'kn',(220,90,40),0),tennis=('奶蛙网球','划一下屏幕，打出完美扣杀',.68,'nw',(30,110,200),0),brawl=('奶蛙大乱斗','十五只奶蛙，见面就开打',.68,'n1',(110,70,160),1),adventure=('奶蛙冒险队','拉开弹弓，守住三条路',.70,'dm',(130,60,190),0),
 snooker=('哈基米台球','一轮一轮打上去，打进世锦赛',.67,'cat0',(20,120,78),0),words=('奶蛙背单词','撕开卡包，抽一张背一个词',.72,'nw',(255,140,40),0),racing=('哈基米赛马','挑一匹马，再挑一只猫骑它',.72,'@racing',(230,150,60),0),
 survivor=('奶蛙幸存者','边跑边打，扛过一波又一波',.74,'v_shielder',(50,110,90),0),coudaqian=('奶蛙凑大钱','凑牌型换大钱，越滚越多',.78,'v_vamp',(30,120,80),0),merge=('奶蛙挤挤乐','两只一样的撞一起，变只大的',.72,'bx',(220,90,170),0),pool=('奶蛙池','一池子奶蛙，看着它满出来',.72,'nw',(240,170,60),0),lottery=('奶蛙刮刮乐','撕开卡包，刮出稀有奶蛙',.70,'xsr',(220,50,40),0))
CV=dict(coudaqian='cash')
def txt(im,s,box,size,al='l'):
    d=ImageDraw.Draw(im);L=s.split('|');x0,y0,x1,y1=box
    while size>40:
        f=ImageFont.truetype(FT,size,index=2);w=max(d.textlength(t,font=f) for t in L)
        if w<=x1-x0 and len(L)*size*1.12<=y1-y0:break
        size-=4
    y=y0
    for t in L:
        w=d.textlength(t,font=f);x=x0 if al=='l' else (x0+x1-w)/2;d.text((x,y),t,font=f,fill='#fff',stroke_width=max(6,size//13),stroke_fill='#160c24');y+=size*1.12
    return y
def meta(g):
    n,intro,cx,ic,col,land=M[g];O=f'/tmp/bd2/m_{g}';os.makedirs(O,exist_ok=True);A=Image.open(f'{R}/hub/cover/h_{CV.get(g,g)}.webp').convert('RGB');
    if g=='history':  # 封面不放裁掉一截的地图：换成人物
        A=Image.composite(Image.new('RGB',(1600,740),(38,12,12)),Image.new('RGB',(1600,740),(214,84,40)),Image.radial_gradient('L').resize((2600,1500)).crop((200,300,1800,1040)))
        for p,h,x,y in((R+'/brawl/img/naiwa.webp',690,790,60),(R+'/img/m6.webp',450,930,290)):a=Image.open(p).convert('RGBA');a=a.crop(a.getbbox());a=a.resize((int(a.width*h/a.height),h),Image.LANCZOS);A.paste(a,(x-(0 if 'm6' in p else a.width//2),y),a)
    W,Hh=A.size;T=n if '|' in n or len(n)<5 else n[:2]+'|'+n[2:] if n.startswith('奶蛙') else n
    # 横：铺满高，主体在右，标题在左
    s=1080/Hh;w=1920/s;x=min(max(0,cx*W-w*.68),W-w);c=A.crop((int(x),0,int(x+w),Hh)).resize((1920,1080),Image.LANCZOS)
    m=Image.linear_gradient('L').rotate(90).resize((1920,1080)).point(lambda v:int(max(0,(v-120))*1.25)).transpose(Image.FLIP_LEFT_RIGHT) if False else None
    sh=Image.new('L',(1920,1),0)
    for i in range(1920):sh.putpixel((i,0),int(190*max(0,1-i/1000)))
    c=Image.composite(Image.new('RGB',c.size,(10,6,22)),c,sh.resize((1920,1080)));txt(c,T,(262,330 if '|' in T else 440,980,900),190);c.save(O+'/h.jpg',quality=92)
    # 竖：主体裁出来放下面，上面接模糊的底
    hw=.62*Hh*(1.12);x=min(max(0,cx*W-hw/2),W-hw);sub=A.crop((int(x),0,int(x+hw),Hh));k=1080/sub.width;sub=sub.resize((1080,int(sub.height*k)),Image.LANCZOS);v=A.crop((int(x),0,int(x+hw),Hh)).resize((1080,1920)).filter(ImageFilter.GaussianBlur(60));v=Image.blend(v,Image.new('RGB',v.size,(10,6,22)),.45)
    y0=1680-sub.height if sub.height<1240 else 500;y0=max(470,min(y0,560));mk=Image.new('L',sub.size,255);q=ImageDraw.Draw(mk)
    for i in range(170):q.line((0,i,1080,i),fill=int(i*1.5))
    for i in range(140):q.line((0,sub.height-1-i,1080,sub.height-1-i),fill=int(i*1.8))
    v.paste(sub,(0,y0),mk);txt(v,T,(70,262,1010,640),178,'c');v.save(O+'/v.jpg',quality=92)
    # 图标：一只主角 + 光
    I=Image.new('RGB',(1024,1024),col);gl=Image.radial_gradient('L').resize((1500,1500)).crop((238,238,1262,1262));I=Image.composite(Image.new('RGB',I.size,tuple(int(z*.38) for z in col)),Image.new('RGB',I.size,tuple(min(255,int(z*1.25+25)) for z in col)),gl)
    if ic=='@hajimi':
        z=A.crop((int(.60*W),int(.115*Hh),int(.60*W)+int(.58*Hh),int(.695*Hh)));I=z.resize((1024,1024),Image.LANCZOS)
    elif ic=='@icon':I=Image.open(f'{R}/naiwa 11-20/naiwa-{g}-icon.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS)
    elif ic=='@racing':
        I=A.crop((1050,170,1430,550)).resize((1024,1024),Image.LANCZOS)
    else:
        p=next(f for f in(f'{R}/brawl/img/{dict(nw="naiwa",bx="king",n1="kungfu",xsr="rainbow",dm="hat",v_shielder="shield",v_vamp="vamp",kn="kn",mg="mg").get(ic,ic)}.webp',f'{R}/img/{ic}.webp','/tmp/catb/'+ic.replace('cat','u')+'.png') if os.path.exists(f));a=Image.open(p).convert('RGBA');a=a.crop(a.getbbox());k=min(840/a.height,900/a.width);a=a.resize((int(a.width*k),int(a.height*k)),Image.LANCZOS)
        if ic in('cat0','nw','xsr','kn','dm','v_shielder','mg','bx'):k=1.45;a=a.resize((int(a.width*k),int(a.height*k)),Image.LANCZOS);y=90
        else:y=1024-a.height-80
        s=Image.new('RGBA',I.size);s.paste((0,0,0,130),((1024-a.width)//2+10,y+26),a);I=Image.alpha_composite(I.convert('RGBA'),s.filter(ImageFilter.GaussianBlur(22)));s=Image.new('RGBA',I.size);s.paste(a,((1024-a.width)//2,y),a);I=Image.alpha_composite(I,s).convert('RGB')
    I.save(O+'/i.jpg',quality=93)
if __name__=='__main__':
    for g in sys.argv[1:]:
        meta(g)
        z=sorted(glob.glob(f'{R}/naiwa 11-20baidu/{dict(hajimi="hajimi",racing="hajimi-racing").get(g,"naiwa-"+g)}-baidu-v*.zip'),key=os.path.getmtime)
        if not z or os.environ.get('PIC'):continue
        z=z[-1];O=f'/tmp/bd2/m_{g}';n,intro=M[g][:2];env=dict(os.environ,CHROME_PATH=H+'/chrome.sh')
        r=subprocess.run(['python3',CK+'screenshot.py',z,'--wait',os.environ.get('WAIT','6')],capture_output=True,text=True,env=env);print(g,(r.stdout+r.stderr)[-260:])
        r=subprocess.run(['python3',CK+'pack_meta.py',z,'--title',n.replace('|','').replace(' ',''),'--intro',intro,'--source-mode','adapt','--icon',O+'/i.jpg','--cover-9-16',O+'/v.jpg','--cover-16-9',O+'/h.jpg'],capture_output=True,text=True);print('\n'.join(l for l in (r.stdout+r.stderr).split('\n') if '首帧' in l or 'rror' in l or '不' in l[:4]))
