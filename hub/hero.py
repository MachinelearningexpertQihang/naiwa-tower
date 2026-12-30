"""游戏厅 4.2 整屏大图：python3 hub/hero.py → hub/cover/h_*.webp（1600×740，左边 45% 留给字）"""
from PIL import Image,ImageDraw,ImageFilter,ImageFont,ImageChops,ImageEnhance
import numpy as np,cv2,glob,random,math,os,sys
H='/home/claude/';OUT=H+'naiwa-tower/hub/cover/';W,HH=1600,740;random.seed(7);F=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc',s,index=2)
CC={}
def ch(k,h,flip=0,er=5,rot=0,dim=1):
    p={'nw':H+'naiwa-tower/promo/adventure/nw.png'}.get(k) or (H+f'naiwa-merge/img/{k}.png' if k[0]=='l' and k[1:].isdigit() else H+f'naiwa-brawl/img/{k}.webp')
    if (p,er) not in CC:
        a=np.array(Image.open(p).convert('RGBA'))
        if er and k!='nw':
            r=er if a.shape[0]>500 else 3;al=np.pad(a[...,3],r);al=cv2.erode(al,cv2.getStructuringElement(2,(2*r+1,2*r+1)))[r:-r,r:-r];a[...,3]=cv2.GaussianBlur(al,(0,0),.9)
        im=Image.fromarray(a);CC[(p,er)]=im.crop(im.getchannel('A').getbbox())
    im=CC[(p,er)];im=im.resize((max(1,int(im.width*h/im.height)),int(h)),Image.LANCZOS)
    if flip:im=im.transpose(0)
    if rot:im=im.rotate(rot,Image.BICUBIC,expand=True)
    if dim!=1:al=im.getchannel('A');im=ImageEnhance.Brightness(im.convert('RGB')).enhance(dim).convert('RGBA');im.putalpha(al)
    return im
def bgi(p,blur=2.2,br=.8,fx=.5,fy=.5,z=1):
    im=Image.open(p).convert('RGB');s=max(W/im.width,HH/im.height)*z;im=im.resize((int(im.width*s)+1,int(im.height*s)+1),Image.LANCZOS);x=int((im.width-W)*fx);y=int((im.height-HH)*fy);im=im.crop((x,y,x+W,y+HH)).filter(ImageFilter.GaussianBlur(blur));return ImageEnhance.Brightness(im).enhance(br).convert('RGBA')
def rays(c0,c1,cx=1130,cy=340,n=18,a=.10):
    y,x=np.mgrid[0:HH,0:W].astype(np.float32);d=np.clip(np.hypot(x-cx,(y-cy)*1.15)/900,0,1)[...,None];r=np.float32(c0)*(1-d)+np.float32(c1)*d;t=(np.sin(np.arctan2(y-cy,x-cx)*n)>0).astype(np.float32)[...,None];t=cv2.GaussianBlur(t,(0,0),1.2)[...,None];return Image.fromarray(np.clip(r+t*255*a*(1-d),0,255).astype(np.uint8)).convert('RGBA')
def glow(c,cx,cy,r,col,a=.8):
    s=np.zeros((HH//4,W//4),np.float32);cv2.circle(s,(int(cx/4),int(cy/4)),int(r/7),1,-1);s=cv2.GaussianBlur(s,(0,0),r/14);s=cv2.resize(s/s.max(),(W,HH))[...,None]*a;b=np.array(c.convert('RGB')).astype(np.float32);c.paste(Image.fromarray(np.clip(b+np.float32(col)*s,0,255).astype(np.uint8)))
def put(c,im,cx,by,sh=1,rim=None):
    x,y=int(cx-im.width/2),int(by-im.height)
    if sh:
        s=Image.new('RGBA',c.size,(0,0,0,0));d=ImageDraw.Draw(s);w=im.width*.42;d.ellipse((cx-w,by-w*.16,cx+w,by+w*.13),fill=(0,0,0,150));c.alpha_composite(s.filter(ImageFilter.GaussianBlur(12)))
    if rim:
        a=im.getchannel('A');g=Image.new('RGBA',(im.width+80,im.height+80),rim+(0,));m=Image.new('L',g.size,0);m.paste(a,(40,40));m=m.filter(ImageFilter.GaussianBlur(14));g.putalpha(m.point(lambda v:int(v*.75)));ov(c,g,x-40,y-40)
    ov(c,im,x,y)
def ov(c,im,x,y):
    L=Image.new('RGBA',c.size,(0,0,0,0));L.paste(im,(int(x),int(y)));c.alpha_composite(L)
def coin(r,rot=0):
    s=r*4;im=Image.new('RGBA',(s,s),(0,0,0,0));d=ImageDraw.Draw(im);d.ellipse((0,0,s-1,s-1),fill=(176,104,16,255));d.ellipse((s*.03,s*.02,s*.97,s*.95),fill=(255,205,70,255));d.ellipse((s*.13,s*.12,s*.87,s*.85),fill=(214,146,30,255));d.ellipse((s*.16,s*.155,s*.84,s*.835),fill=(255,190,54,255));n=ch('nw',s*.56);im.alpha_composite(n,(int(s/2-n.width/2),int(s*.2)));d=ImageDraw.Draw(im);d.arc((s*.07,s*.06,s*.93,s*.91),200,280,fill=(255,246,200,255),width=int(s*.03));im=im.resize((r*2,max(8,int(r*2*(.35+.65*abs(math.cos(rot)))))),Image.LANCZOS);return im.rotate(math.degrees(rot)*.6,Image.BICUBIC,expand=True)
def card(k,w,rot,bg,frame=(255,214,110),lab=None,suit=None):
    s=2;h=int(w*1.42);im=Image.new('RGBA',(w*s,h*s),(0,0,0,0));d=ImageDraw.Draw(im);d.rounded_rectangle((0,0,w*s-1,h*s-1),int(w*.09*s),fill=frame+(255,));q=int(w*.045*s)
    g=np.linspace(0,1,h*s)[:,None,None];ar=(np.float32(bg[0])*(1-g)+np.float32(bg[1])*g);ar=np.repeat(ar,w*s,1).astype(np.uint8);m=Image.new('L',(w*s,h*s),0);ImageDraw.Draw(m).rounded_rectangle((q,q,w*s-q,h*s-q),int(w*.06*s),fill=255);im.paste(Image.fromarray(ar),(0,0),m)
    c=ch(k,h*s*(.72 if not suit else .62));
    if c.width>w*s*.92:c=c.resize((int(w*s*.92),int(c.height*w*s*.92/c.width)))
    im.alpha_composite(c,(int(w*s/2-c.width/2),int(h*s*(.17 if not suit else .2))));d=ImageDraw.Draw(im)
    if suit:d.text((w*.13*s,h*.03*s),suit[0],font=F(int(w*.26*s)),fill=suit[1])
    elif lab:d.rounded_rectangle((w*.2*s,h*.86*s,w*.8*s,h*.96*s),int(w*.05*s),fill=(0,0,0,150));d.text((w*s/2,h*.908*s),lab,font=F(int(w*.095*s)),fill=(255,236,170),anchor='mm')
    im=im.resize((w,h),Image.LANCZOS);sh=Image.new('RGBA',(w+60,h+60),(0,0,0,0));ImageDraw.Draw(sh).rounded_rectangle((30,38,w+30,h+38),20,fill=(0,0,0,150));sh=sh.filter(ImageFilter.GaussianBlur(12));sh.alpha_composite(im,(30,30));return sh.rotate(rot,Image.BICUBIC,expand=True)
def fin(c,k,dark=.62):
    x=np.linspace(0,1,W,dtype=np.float32)[None,:,None];y=np.linspace(0,1,HH,dtype=np.float32)[:,None,None];a=np.array(c.convert('RGB')).astype(np.float32);m=1-dark*np.clip(1-x/.62,0,1)**.8;m=m*(1-.5*np.clip((y-.62)/.38,0,1)**1.5);a*=m;Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(OUT+f'h_{k}.webp',quality=84,method=6)
G=H+'naiwa-gates/img/bg/'
def gates2():fin(Image.open(H+'naiwa-tower/site/img/h_gates2.jpg'),'gates2',.45)
def tennis():fin(Image.open(H+'naiwa-tower/site/img/h_tennis.jpg'),'tennis',.45)
def brawl():
    c=bgi(G+'throne.jpg',2,.85,fy=.6);glow(c,1080,380,520,(120,70,200),.55);put(c,ch('ninja',470,0,dim=.8),800,640,1);put(c,ch('king',690),1370,728,1,(255,60,60));put(c,ch('kungfu',560),1010,722,1,(255,220,120));fin(c,'brawl')
def adventure():
    c=bgi(H+'naiwa-poker/img/bg_castle.jpg',2.2,.95,fy=.7);glow(c,1240,300,420,(150,70,220),.5);put(c,ch('hat',700),1330,722,1,(190,110,255));put(c,ch('mg',420,1),1010,716,1);k=ch('kn',300,1,rot=24);put(c,k,850,440,0,(200,230,255));put(c,ch('nw',330),800,724,1);fin(c,'adventure',.5)
def lottery():
    c=rays((196,34,48),(54,6,26));glow(c,1160,360,480,(255,190,60),.7);random.seed(3)
    for i in range(16):q=coin(random.randint(26,46),random.uniform(-1.2,1.2));ov(c,q.filter(ImageFilter.GaussianBlur(3)) if i%3==0 else q,random.randint(720,1560),random.randint(-20,640))
    put(c,card('general',200,14,((90,20,40),(200,60,50)),(255,214,110),'刮一刮'),880,640,0);put(c,ch('rainbow',650),1200,728,1,(255,240,190))
    for x,y,r,t in((1010,690,64,.5),(1420,700,74,-.6),(1500,620,50,.9),(930,722,44,-.2)):ov(c,coin(r,t),x-r,y-r)
    fin(c,'lottery',.45)
def pile(c,x0,x1,base,rows,ks,h0,dim=1):
    for r in range(rows-1,-1,-1):
        n=int((x1-x0)/(h0*.62))-r
        for i in range(n):k=ks[(i*5+r*3)%len(ks)];im=ch(k,h0*random.uniform(.9,1.1),random.random()<.5,3,random.uniform(-16,16),dim*(1-.07*r));put(c,im,x0+(x1-x0)*(i+.5+r*.25*(1 if r%2 else -1))/n,base-r*h0*.56,0)
MK=['l%d'%i for i in range(1,15)]
def merge():
    c=rays((255,170,208),(150,44,110),a=.08);glow(c,1160,300,420,(255,240,250),.5);random.seed(5);pile(c,680,1640,760,3,MK,210);put(c,ch('l14',470,0,3),1180,560,0,(255,255,255));fin(c,'merge',.5)
def survivor():
    c=bgi(G+'swamp.jpg',2.5,.7,fy=.6);glow(c,1190,420,460,(70,220,160),.45);random.seed(9)
    for i in range(40):
        a=random.uniform(0,6.28);d=random.uniform(330,640);x=1190+math.cos(a)*d;y=520+math.sin(a)*d*.33
        if y<520:put(c,ch(MK[i%14],110+(y-300)*.35,x>1190,3,0,.55),x,y,1)
    put(c,ch('shield',600),1190,704,1,(255,230,140))
    for x,h,k in((820,230,'l5'),(960,260,'l9'),(1430,270,'l7'),(1560,250,'l11')):put(c,ch(k,h,x>1190,3,0,.8),x,755,1)
    fin(c,'survivor')
def cash():
    c=rays((40,120,84),(8,28,26),a=.05);glow(c,1200,320,460,(255,190,70),.55);S=[('A',(200,30,40)),('K',(30,30,40)),('Q',(200,30,40)),('J',(30,30,40))]
    for i,(k,x) in enumerate((('nw',760),('king',890),('mg',1010),('kn',1120))):put(c,card(k,190,18-i*9,((255,252,240),(244,232,206)),(255,255,255),suit=S[i]),x,540-(i*18),0)
    put(c,ch('vamp',670),1330,728,1,(255,200,90));random.seed(2)
    for i in range(26):r=random.randint(34,60);ov(c,coin(r,random.uniform(-.8,.8)),random.randint(700,1560),random.randint(620,700))
    fin(c,'cash',.4)
def unbox():
    c=rays((110,70,210),(22,12,62),a=.07);glow(c,1160,360,500,(160,140,255),.6);L=[('kungfu',((250,230,190),(180,110,60)),'武道家'),('mg',((60,90,200),(20,24,80)),'魔法师'),('rainbow',((255,240,250),(190,170,255)),'彩虹卡'),('king',((120,20,40),(30,4,14)),'大魔王'),('archer',((250,190,90),(130,60,20)),'神射手')]
    for i in(0,4,1,3,2):k,b,n=L[i];t=i-2;put(c,card(k,300 if i==2 else 262,-t*11,b,(255,226,140) if i!=2 else (255,255,255),n),1150+t*178,700+abs(t)*22-(30 if i==2 else 0),0,(255,220,150) if i==2 else None)
    fin(c,'unbox',.45)
def tower():
    c=bgi(H+'naiwa-poker/img/bg_castle.jpg',1.6,1.0,fy=.3,z=1.1);glow(c,1260,300,440,(230,40,40),.5);put(c,ch('king',760),1290,790,1,(255,50,50));put(c,ch('kn',330),850,722,1);put(c,ch('mg',340),1000,730,1);put(c,ch('nw',300),1480,732,1);fin(c,'tower',.5)
def gates():
    c=bgi(G+'sky.jpg',2,.95,fy=.5);random.seed(4)
    for x,t,col in((960,'×2',(60,150,255)),(1330,'+50',(60,220,120))):
        g=Image.new('RGBA',(330,300),(0,0,0,0));d=ImageDraw.Draw(g);d.rounded_rectangle((8,8,322,300),26,fill=col+(120,),outline=(255,255,255,235),width=9);d.text((165,140),t,font=F(140),fill=(255,255,255),anchor='mm',stroke_width=8,stroke_fill=tuple(int(v*.45) for v in col));glow(c,x,280,260,col,.45);ov(c,g,x-165,120)
    for r in range(6):
        h=110+r*36;n=13-r
        for i in range(n):put(c,ch('nw',h,random.random()<.15),1150+(i-(n-1)/2)*h*.56+random.uniform(-8,8),430+r*66+random.uniform(-6,6),r>3)
    fin(c,'gates',.5)
def poker():
    c=bgi(H+'naiwa-poker/img/bg_arena.jpg',2,.95,fy=.4);glow(c,1180,360,440,(140,80,230),.45);S=[('A',(200,30,40)),('A',(30,30,40)),('A',(200,30,40)),('A',(30,30,40))]
    put(c,ch('coco',700),1370,735,1,(255,200,110))
    for i,k in enumerate(('hat','general','rainbow','ninja')):put(c,card(k,230,21-i*14,((255,253,244),(240,230,214)),(255,255,255),suit=S[i]),810+i*120,650-(22 if i in(1,2) else 0),0)
    fin(c,'poker')
def pusher():
    c=rays((110,60,190),(20,8,50),a=.08);glow(c,1180,420,480,(255,190,70),.7);random.seed(11)
    for y in range(8):
        for i in range(17-y//2):r=42+y*5;ov(c,coin(r,random.uniform(-1.15,1.15)),620+i*66+random.uniform(-22,22)+y*5,430+y*42+random.uniform(-14,14))
    put(c,ch('nw',470),1180,560,0,(255,230,150))
    for i in range(24):r=random.randint(56,78);ov(c,coin(r,random.uniform(-.9,.9)),random.randint(640,1560),random.randint(500,690))
    fin(c,'pusher',.45)
def zhua():
    c=rays((214,196,255),(122,92,214),a=.10);glow(c,1170,300,460,(255,255,255),.55);random.seed(8);pile(c,640,1660,770,3,MK[::-1],190);put(c,ch('nw',560),1170,650,0,(255,255,255));pile(c,820,1520,790,1,MK,200);fin(c,'zhua',.6)
def history():
    c=rays((92,40,34),(20,14,20),a=.0);m=Image.open('/tmp/hero/map.png').convert('RGBA');m=m.crop(m.getchannel('A').getbbox());m=m.resize((int(m.width*545/m.height),545),Image.LANCZOS);glow(c,1130,360,480,(210,80,40),.6);ov(c,m,1130-m.width/2,120);put(c,ch('nw',300),730,722,1,(255,230,170));fin(c,'history',.4)
def pool():
    im=Image.open('/tmp/hero/pool.png').convert('RGB');w=1040;h=int(w*HH/W);x=200;y=250;im=im.crop((x,y,x+w,y+h)).resize((W,HH),Image.LANCZOS).filter(ImageFilter.UnsharpMask(2,60)).convert('RGBA');put(im,ch('nw',560),1290,735,1,(255,240,190));fin(im,'pool',.62)
def yongzhe():
    """勇者之歌：和游戏主页同一张黑龙图，底图由 shengsi/tools/make_title.py 出"""
    fin(Image.open(OUT+'h_yongzhe_src.webp'),'yongzhe',.45)
def marble():
    """弹珠赛跑：游戏里实拍，node hub/marble_hero.cjs 3:dry:44:6.5:4.2"""
    c=Image.open(OUT+'h_marble_src.jpg').convert('RGB');c.crop((560,60,1600,645)).resize((640,360),Image.LANCZOS).save(OUT+'marble.webp',quality=86,method=6);fin(c,'marble',.5)
def hajimi():
    """哈基米大乱斗：游戏里实拍，node hub/hajimi_hero.cjs"""
    c=Image.open(OUT+'h_hajimi_src.jpg').convert('RGB');c.crop((600,90,1600,653)).resize((640,360),Image.LANCZOS).save(OUT+'hajimi.webp',quality=86,method=6);fin(c,'hajimi',.5)
def racing():
    """哈基米赛马：游戏里实拍，node hub/racing_hero.cjs"""
    c=Image.open(OUT+'h_racing_src.jpg').convert('RGB');c.crop((560,60,1600,645)).resize((640,360),Image.LANCZOS).save(OUT+'racing.webp',quality=86,method=6);fin(c,'racing',.5)
def snooker():
    """奶蛙台球：游戏里实拍，node hub/snooker_hero.cjs"""
    c=Image.open(OUT+'h_snooker_src.jpg').convert('RGB');c.crop((560,0,1600,585)).resize((640,360),Image.LANCZOS).save(OUT+'snooker.webp',quality=86,method=6);fin(c,'snooker',.45)
def words():
    """奶蛙背单词：四包卡，node hub/words_hero.cjs"""
    c=Image.open(OUT+'h_words_src.jpg').convert('RGB');c.crop((660,170,1600,699)).resize((640,360),Image.LANCZOS).save(OUT+'words.webp',quality=86,method=6);fin(c.crop((0,80,1600,820)),'words',.45)
def persona():
    """四条斜色带，一条一只奶蛙：人格测试的结果页就是一只一个颜色"""
    c=Image.new('RGBA',(W*2,HH*2),(36,24,16,255));d=ImageDraw.Draw(c);B=[('ct',(255,157,107)),('m5',(127,209,199)),('xsr',(255,138,216)),('n1',(143,183,255))]
    x0=730;w=222;sk=70
    for i,(k,col) in enumerate(B):
        a=(x0+i*w)*2;b=(x0+(i+1)*w)*2 if i<3 else W*2+400;d.polygon([(a+sk*2,0),(b+sk*2,0),(b-sk*2,HH*2),(a-sk*2,HH*2)],fill=col+(255,))
    c=c.resize((W,HH),Image.LANCZOS)
    for i,h in((3,540),(1,470),(0,360),(2,430)):
        k=B[i][0];a=np.array(Image.open(H+f'naiwa-tower/persona/img/{k}.webp').convert('RGBA'));al=np.pad(a[...,3],5);al=cv2.erode(al,cv2.getStructuringElement(2,(11,11)))[5:-5,5:-5];a[...,3]=cv2.GaussianBlur(al,(0,0),.9);im=Image.fromarray(a);im=im.crop(im.getchannel('A').getbbox());im=im.resize((int(im.width*h/im.height),h),Image.LANCZOS)
        put(c,im,x0+i*w+[70,92,96,70][i],[728,735,728,735][i],1)
    c.convert('RGB').crop((560,60,1600,645)).resize((640,360),Image.LANCZOS).save(OUT+'persona.webp',quality=86,method=6);fin(c,'persona',.55)
def planet():
    """星球扩张：封面的无字版（planet/tools/make_cover.py 去掉写字那行）→ cover/h_planet_src.jpg"""
    c=Image.open(OUT+'h_planet_src.jpg').convert('RGB');c.crop((800,215,1840,800)).resize((640,360),Image.LANCZOS).save(OUT+'planet.webp',quality=86,method=6);q=c.resize((1600,900),Image.LANCZOS).crop((0,20,1600,760));fin(q,'planet',.45)
def shenyuan():
    """深渊之下：石蛙托着小蛙，node hub/shenyuan_hero.cjs"""
    c=Image.open(OUT+'h_shenyuan_src.jpg').convert('RGB');c.crop((560,20,1600,605)).resize((640,360),Image.LANCZOS).save(OUT+'shenyuan.webp',quality=86,method=6);fin(c,'shenyuan',.72)
def beads():
    """奶蛙拼豆店：真豆子摆的，node hub/beads_hero.cjs"""
    c=Image.open(OUT+'h_beads_src.jpg').convert('RGB');c.crop((560,78,1600,663)).resize((640,360),Image.LANCZOS).save(OUT+'beads.webp',quality=86,method=6);fin(c,'beads',.66)
def judge():
    """哈基米大法官：游戏里的立体法庭 + 三只真猫（检察官拍桌，两边吓一跳）"""
    J=H+'naiwa-tower/judge/art/';c=bgi(J+'h/ttl_b.webp',2.5,.92,fy=.25).convert('RGBA')
    def q(n,h):
        a=Image.open(J+f'p/{n}.webp').convert('RGBA');a=a.crop(a.getchannel('A').getbbox());return a.resize((int(a.width*h/a.height),h),Image.LANCZOS)
    glow(c,1140,300,460,(255,200,120),.35);put(c,q('lu_x',430),905,752,0,(255,190,120));put(c,q('yan_x',450),1375,752,0,(255,190,120));put(c,q('fang_a',610),1140,790,0,(255,225,170))
    c.convert('RGB').crop((560,120,1600,705)).resize((640,360),Image.LANCZOS).save(OUT+'judge.webp',quality=86,method=6);fin(c,'judge',.6)
def kingdom():
    """奶蛙守护王国：真游戏里拍，node hub/kingdom_hero.cjs"""
    c=Image.open(OUT+'h_kingdom_src.jpg').convert('RGB');c.crop((640,40,1600,580)).resize((640,360),Image.LANCZOS).save(OUT+'kingdom.webp',quality=86,method=6);fin(c,'kingdom',.6)
if __name__=='__main__':
    for n in(sys.argv[1:] or 'brawl adventure lottery merge survivor cash unbox tower gates poker pusher zhua yongzhe'.split()):globals()[n]();print(n,os.path.getsize(OUT+f'h_{n}.webp')//1024,'KB',flush=True)
