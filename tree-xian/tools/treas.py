"""1.6 至宝和疆域的图：python3 tools/treas.py → img/treas.png（8 列 × 3 行，每格 56×56：绝地至宝 8、至强至宝 8、机械流 7）+ img/land.png（6 列 × 2 行，每格 72×72）+ img/wood.png（灵木 11 种，每格 20×20）"""
import sys,math,random,re,os
src=open(os.path.dirname(os.path.abspath(__file__))+'/mon2.py').read();exec(src[:src.index('def tiangou')])
Wt=['#8090a8','#c8d4e4','#ffffff','#ffffff'];Gd=['#7a4408','#d08a18','#ffd040','#fff6b0'];Bk=['#080610','#1c1830','#3c3460','#7a6cb0'];Cy=['#083a58','#1088b8','#50e0f8','#e8ffff'];Rd=['#580810','#b81c28','#ff5a48','#ffd0b0'];Pu=['#28084c','#6420b0','#b060ff','#f0d0ff'];Gr=['#083c28','#189058','#58e890','#e0ffe8'];St=['#282e3c','#5c6a84','#a8b8d0','#ffffff']
def halo(s,c,r=25,n=16):
    for i in range(n):
        a=i/n*6.283;q=r if i%2 else r-5;s.pg([(28+math.cos(a-.07)*13,28+math.sin(a-.07)*13),(28+math.cos(a)*q,28+math.sin(a)*q),(28+math.cos(a+.07)*13,28+math.sin(a+.07)*13)],c)
def spark(s,P,c='#ffffff'):
    for x,y in P:s.ln([(x-3,y),(x+3,y)],c,1);s.ln([(x,y-3),(x,y+3)],c,1)
def N_(*p):return S(*p,w=56,h=56)
def axe():
    s=N_(Bk,Gd);s.ln([(14,48),(37,14)],'#6a4018',5);s.ln([(14,48),(37,14)],'#d08a18',2);s.pg([(28,6),(47,12),(50,32),(40,28),(30,22)],'#1c1830');s.pg([(33,10),(46,14),(48,27),(38,21)],'#7a6cb0');s.ln([(47,12),(50,32)],'#fff6b0',2);s.bl([(34,17,5,5,1)]);s.ln([(12,45),(19,50)],'#ffd040',3);random.seed(1)
    for i in range(12):s.d.point((random.randint(34,47),random.randint(11,28)),fill='#ffffff')
    return s
def sand():
    s=N_(Gd,Cy);s.pg([(16,10),(40,10),(30,28),(40,46),(16,46),(26,28)],'#104058');s.pg([(20,18),(36,18),(28,27)],'#50e0f8');s.pg([(28,34),(38,45),(18,45)],'#e8ffff');s.ln([(28,27),(28,40)],'#ffffff',1);s.bl([(28,9,16,4,0),(28,47,16,4,0)]);s.ln([(14,10),(14,46)],'#ffd040',2);s.ln([(42,10),(42,46)],'#ffd040',2);s.d.arc((4,4,52,52),200,250,fill='#50e0f8',width=2);s.d.arc((4,4,52,52),20,70,fill='#50e0f8',width=2);return s
def ding():
    s=N_(['#103828','#2c7858','#70c898','#e0ffe8'],Gd)
    for x in(16,28,40):s.ln([(x,36),(x+(x-28)*.2,50)],'#2c7858',5)
    s.bl([(28,30,19,13,0)]);s.d.rectangle((8,16,48,21),fill='#d08a18');s.d.rectangle((8,16,48,18),fill='#ffd040');s.ln([(12,16),(12,7),(19,7),(19,16)],'#ffd040',3);s.ln([(37,16),(37,7),(44,7),(44,16)],'#ffd040',3);s.bl([(28,30,6,6,1)]);s.el(28,30,2,2,'#580810')
    for i in range(5):s.pg([(20+i*4,15),(22+i*4,4+abs(i-2)*2),(24+i*4,15)],'#58e890' if i%2 else '#e0ffe8')
    return s
def pearl(p,rng,inner):
    s=N_(p,Gd);halo(s,p[1],26,20);s.bl([(28,28,16,16,0)]);random.seed(5)
    for i in range(24):a=i*.5;q=1+i*.42;s.d.point((28+math.cos(a)*q,28+math.sin(a)*q*.6),fill=inner)
    s.el(22,21,3,2,'#ffffff');s.d.arc((4,18,52,38),160,380,fill=rng,width=2);return s
def dj():return pearl(Bk,'#ffd040','#ffffff')
def eye():
    s=N_(Wt,Cy);halo(s,'#1088b8',27,14);s.pg([(3,28),(16,14),(40,14),(53,28),(40,42),(16,42)],'#d08a18');s.pg([(7,28),(17,17),(39,17),(49,28),(39,39),(17,39)],'#ffffff');s.bl([(28,28,10,10,1)]);s.el(28,28,3,7,'#080610');s.el(25,24,2,2,'#ffffff');return s
def mirror():
    s=N_(Gd,Pu);s.ln([(28,38),(28,52)],'#d08a18',5);s.bl([(28,24,20,20,0)]);s.el(28,24,15,15,'#28084c');s.bl([(28,24,14,14,1)]);s.pg([(18,20),(28,12),(24,24),(18,28)],'#f0d0ff')
    for i in range(8):a=i/8*6.283;s.el(28+math.cos(a)*18,24+math.sin(a)*18,2,2,'#ff5a48')
    return s
def pan():
    s=N_(Gd,Rd);s.bl([(28,28,24,24,0)]);s.el(28,28,19,19,'#1c0a34')
    for i in range(6):a=i/6*6.283+.3;s.ln([(28,28),(28+math.cos(a)*20,28+math.sin(a)*20)],'#ffd040',3);b=a+.52;s.el(28+math.cos(b)*13,28+math.sin(b)*13,3,3,['#50e0f8','#ff5a48','#58e890','#b060ff','#fff6b0','#ffffff'][i])
    s.bl([(28,28,6,6,1)]);return s
def seal():
    s=N_(Rd,Gd);s.pg([(8,34),(28,28),(48,34),(48,48),(28,54),(8,48)],'#7a4408');s.pg([(8,34),(28,40),(28,54),(8,48)],'#ffd040');s.pg([(28,40),(48,34),(48,48),(28,54)],'#d08a18');s.pg([(8,34),(28,28),(48,34),(28,40)],'#fff6b0');s.bl([(28,26,12,8,0),(18,18,7,7,0),(40,24,6,5,0)]);s.ln([(14,12),(10,4)],'#ffd040',2);s.ln([(20,12),(22,3)],'#ffd040',2);s.eye(16,17,2)
    for x in(13,18,23):s.ln([(x,43),(x,49)],'#b81c28',2)
    return s
# 至强至宝
def wan():
    s=N_(Wt,Gd);halo(s,'#d08a18',27,24)
    for i in range(7):a=-1.57+(i-3)*.42;s.ln([(28,40),(28+math.cos(a)*24,40+math.sin(a)*30)],'#8090a8',4);s.ln([(28,40),(28+math.cos(a)*24,40+math.sin(a)*30)],'#ffffff',2)
    s.bl([(28,40,8,8,1)]);s.el(28,40,3,3,'#ff5a48');s.ln([(28,46),(28,54)],'#7a4408',4);return s
def furn():
    s=N_(Bk,Rd)
    for i in range(7):s.pg([(12+i*5,24),(15+i*5,3+abs(i-3)*4),(19+i*5,24)],['#ff5a48','#ffd040','#fff6b0'][i%3])
    s.bl([(28,35,20,14,0)]);s.d.rectangle((9,22,47,27),fill='#ffd040');s.d.rectangle((9,25,47,27),fill='#7a4408');s.el(28,37,9,7,'#580810');s.el(28,38,7,5,'#ff5a48');s.el(28,39,4,3,'#fff6b0')
    for x in(16,40):s.pg([(x-4,46),(x+4,46),(x,54)],'#ffd040')
    return s
def lamp():
    s=N_(Cy,Gd);halo(s,'#1088b8',27,12);s.bl([(28,42,16,7,1)]);s.ln([(28,48),(28,53)],'#7a4408',5);s.d.rectangle((16,52,40,54),fill='#d08a18');s.bl([(28,30,8,10,0)]);s.pg([(21,28),(28,5),(35,28)],'#50e0f8');s.pg([(24,28),(28,12),(32,28)],'#ffffff');spark(s,[(12,14),(45,19),(42,8)]);return s
def seven():
    s=N_(Pu,Gd);s.bl([(28,28,25,25,0)]);s.el(28,28,21,21,'#10042c');P=[(28+math.cos(-1.57+i*.8976)*15,28+math.sin(-1.57+i*.8976)*15) for i in range(7)]
    for i in range(7):s.ln([P[i],P[(i+3)%7]],'#b060ff',1);s.ln([P[i],P[(i+1)%7]],'#ffd040',1)
    for i,(x,y) in enumerate(P):s.el(x,y,3,3,['#ffd040','#50e0f8','#58e890','#ff5a48','#ffffff','#b060ff','#ffa030'][i]);s.d.point((x,y),fill='#ffffff')
    s.bl([(28,28,5,5,1)]);return s
def bone():
    s=N_(Wt,Rd);
    for i in range(6):s.ln([(28,12+i*6),(12+abs(i-2)*1,15+i*6),(10+i,20+i*5)],'#c8d4e4',3);s.ln([(28,12+i*6),(44-abs(i-2)*1,15+i*6),(46-i,20+i*5)],'#ffffff',3)
    s.bl([(28,8+i*7,5,4.5,0) for i in range(7)]);s.bl([(28,24,5,5,1)]);return s
def flag():
    s=N_(Gd,Pu);s.ln([(12,4),(12,54)],'#7a4408',4);s.ln([(12,4),(12,54)],'#ffd040',2);s.el(12,4,3,3,'#ff5a48');P=[(14,8),(48,10),(42,20),(50,30),(14,34)];s.pg(P,'#6420b0');s.pg([(14,8),(48,10),(42,20),(14,20)],'#b060ff')
    for i in range(8):s.el(20+i%4*7,15+i//4*11,2,2,['#ffd040','#50e0f8','#ff5a48','#58e890','#ffffff','#ffa030','#ff90d0','#e8ffff'][i])
    for x in(18,28,38):s.ln([(x,33),(x-2,42)],'#ffd040',2)
    return s
def box():
    s=N_(['#381808','#784018','#c08040','#ffd8a0'],Gd);
    for i in range(9):a=-2.7+i*.27;s.ln([(28,28),(28+math.cos(a)*25,28+math.sin(a)*25)],'#fff6b0' if i%2 else '#ffd040',2)
    s.d.rectangle((8,30,48,50),fill='#784018');s.d.rectangle((8,30,48,37),fill='#c08040');s.pg([(8,30),(13,22),(43,22),(48,30)],'#381808');s.pg([(12,29),(16,24),(40,24),(44,29)],'#fff6b0')
    for x in(8,26,45):s.d.rectangle((x,30,x+4,50),fill='#ffd040')
    s.el(28,40,4,4,'#ff5a48')
    for x,y,c in((20,19,'#50e0f8'),(29,14,'#58e890'),(37,19,'#b060ff')):s.pg([(x-4,y),(x,y-5),(x+4,y),(x,y+5)],c);s.d.point((x-1,y-2),fill='#ffffff')
    return s
def inv():
    s=N_(Gd,Rd);halo(s,'#b81c28',27,18);s.bl([(28,28,17,17,0)]);s.d.rectangle((18,18,38,38),fill='#b81c28');s.d.rectangle((18,18,38,20),fill='#ff5a48');s.ln([(22,23),(34,23)],'#fff6b0',2);s.ln([(21,28),(35,28)],'#fff6b0',2);s.ln([(28,23),(26,30),(22,35)],'#fff6b0',2);s.ln([(29,28),(30,34),(35,34)],'#fff6b0',2);return s
# 机械流
def gear(s,x,y,r,c,c2,n=10):
    for i in range(n):a=i/n*6.283;s.pg([(x+math.cos(a-.16)*r,y+math.sin(a-.16)*r),(x+math.cos(a-.1)*(r+4),y+math.sin(a-.1)*(r+4)),(x+math.cos(a+.1)*(r+4),y+math.sin(a+.1)*(r+4)),(x+math.cos(a+.16)*r,y+math.sin(a+.16)*r)],c)
    s.el(x,y,r,r,c);s.el(x,y,r-3,r-3,c2)
def m1():s=N_(Cy,St);gear(s,28,28,21,'#5c6a84','#282e3c',12);gear(s,28,28,14,'#d08a18','#7a4408',9);s.bl([(28,28,9,9,0)]);s.el(25,25,3,3,'#ffffff');return s
def m2():
    s=N_(St,Gd);s.ln([(46,8),(34,20),(24,34)],'#5c6a84',11);s.ln([(45,7),(33,19)],'#ffffff',3);gear(s,34,20,8,'#d08a18','#ffd040',8);gear(s,23,34,6,'#5c6a84','#50e0f8',7)
    for x,y in((8,38),(12,48),(24,50)):s.ln([(22,36),((22+x)/2-1,(36+y)/2+3),(x,y)],'#a8b8d0',4);s.el(x,y,2,2,'#50e0f8')
    return s
def m3():
    s=N_(St,Gd);s.d.rounded_rectangle((3,22,53,46),12,fill='#282e3c');s.d.rounded_rectangle((7,26,49,42),8,fill='#5c6a84')
    for i in range(3):gear(s,15+i*13,34,4,'#d08a18','#ffd040',7)
    for i in range(9):s.d.rectangle((5+i*5,20,8+i*5,23),fill='#a8b8d0');s.d.rectangle((5+i*5,45,8+i*5,48),fill='#a8b8d0')
    s.pg([(12,20),(18,8),(40,8),(44,20)],'#a8b8d0');s.d.rectangle((22,11,34,15),fill='#50e0f8');return s
def m4():
    s=N_(St,Cy);s.pg([(4,16),(36,18),(36,34),(4,36)],'#5c6a84');s.pg([(4,16),(36,18),(36,24),(4,24)],'#a8b8d0');s.d.rectangle((1,13,7,39),fill='#282e3c');s.el(4,26,3,8,'#50e0f8');s.bl([(40,28,12,14,0),(40,28,6,6,1)]);s.ln([(38,40),(34,52)],'#d08a18',5)
    for x in(13,20,27):s.d.rectangle((x,17,x+2,35),fill='#ffd040')
    s.ln([(1,26),(-4,26)],'#ffffff',3);return s
def m5():
    s=N_(St,Cy);s.d.rounded_rectangle((3,16,53,40),8,fill='#282e3c')
    for i,(x,y,r) in enumerate(((14,28,8),(30,24,6),(43,31,7),(29,35,3))):s.el(x,y,r,r,'#d08a18');s.el(x,y,r-2,r-2,'#1088b8');s.el(x,y,max(1,r-4),max(1,r-4),'#e8ffff')
    s.ln([(10,16),(6,5)],'#a8b8d0',2);s.ln([(46,16),(50,5)],'#a8b8d0',2);s.el(6,5,2,2,'#ff5a48');s.el(50,5,2,2,'#ff5a48');return s
def m6_():
    s=N_(St,Gd)
    for i in range(6):y=8+i*8;w=9-abs(i-2);s.d.rectangle((28-w,y,28+w,y+5),fill='#5c6a84');s.d.rectangle((28-w,y,28+w,y+1),fill='#ffffff');s.ln([(28-w,y+3),(28-w-9,y+6+i%2*2)],'#d08a18',3);s.ln([(28+w,y+3),(28+w+9,y+6+i%2*2)],'#d08a18',3);s.el(28,y+3,2,2,'#50e0f8')
    s.ln([(28,4),(28,54)],'#50e0f8',1);return s
def m7():
    s=N_(St,Gd);s.bl([(28,36,20,14,0),(15,20,7,7,0),(41,20,7,7,0)]);s.el(15,20,4,4,'#ff5a48');s.el(41,20,4,4,'#ff5a48');s.el(14,19,1,1,'#ffffff');s.el(40,19,1,1,'#ffffff');s.d.rectangle((12,36,44,39),fill='#282e3c')
    for i in range(8):s.d.point((14+i*4,37),fill='#50e0f8')
    for i in range(5):s.pg([(18+i*4,13),(20+i*4,1+abs(i-2)*3),(22+i*4,13)],'#ffd040')
    s.d.rectangle((17,12,39,15),fill='#d08a18');s.el(28,13,2,2,'#50e0f8');return s
T=[axe,sand,ding,dj,eye,mirror,pan,seal,wan,furn,lamp,seven,bone,flag,box,inv,m1,m2,m3,m4,m5,m6_,m7]
o=Image.new('RGBA',(448,168))
for i,f in enumerate(T):o.paste(f().out(),(i%8*56,i//8*56))
o.save('img/treas.png')
# 疆域：0-3 星团，4-7 宇宙国，8-11 真神的小型宇宙；颜色跟着种族
C=[('#9ad8f0','#3c78a0','#1c3c5c'),('#ffc878','#d87028','#7a2c10'),('#cce878','#74a838','#3a6a24'),('#ffd0a0','#c89868','#6a4020'),('#e8dcc0','#9848c8','#2a1040'),('#90e0ff','#f05010','#1848a0'),('#ffd868','#4c3c78','#1c1440'),('#d0fff0','#209078','#104038'),('#ffffff','#ff90d0','#5010a0'),('#fff6c0','#f06a10','#7a0c08'),('#f8f0ff','#8058b8','#186058'),('#fff0a0','#f04010','#08040c')]
L=Image.new('RGBA',(432,144))
for i,(a,b,c) in enumerate(C):
    s=S(w=72,h=72);random.seed(i+3)
    if i<4:
        for k in range(70):q=random.random()**.6*32;t=random.random()*6.28;r=random.choice([0,0,0,1,1,2]);s.el(36+math.cos(t)*q,36+math.sin(t)*q*.8,r,r,random.choice([a,b,'#ffffff']))
        for x,y,r in((26,30,8),(46,38,10),(33,50,5),(48,20,5)):s.P=([c,b,a,'#ffffff'],);s.bl([(x,y,r,r,0)])
        s.d.arc((32,30,60,46),150,390,fill=a,width=2)
    elif i<8:
        for k in range(420):t=k*.075;q=2+k*.075;j=(k%2)*3.14;s.d.rectangle((36+math.cos(t+j)*q,42+math.sin(t+j)*q*.42,37+math.cos(t+j)*q,42+math.sin(t+j)*q*.42),fill=[a,b,'#ffffff',b][k%4])
        for x,h,w in((20,14,8),(29,24,8),(38,30,9),(49,16,8)):s.d.rectangle((x,42-h,x+w,44),fill=b);s.d.rectangle((x,42-h,x+2,44),fill=a);s.pg([(x-2,43-h),(x+w/2,33-h),(x+w+2,43-h)],c);s.d.rectangle((x+w//2,46-h,x+w//2+1,49-h),fill='#ffe14a')
        s.d.rectangle((16,42,60,46),fill=c);s.ln([(42,4),(42,0)],a,1)
    else:
        s.el(36,36,33,33,c)
        for k in range(300):t=k*.12;q=k*.09;s.d.point((36+math.cos(t)*q,38+math.sin(t)*q*.6),fill=[a,b,'#ffffff'][k%3])
        s.el(36,38,4,3,'#ffffff');s.d.arc((3,3,69,69),0,360,fill=b,width=3);s.d.arc((6,6,66,66),200,280,fill='#ffffff',width=3)
        for x,y,r in((20,24,4),(52,28,5),(47,52,3)):s.P=([c,b,a,'#ffffff'],);s.bl([(x,y,r,r,0)])
    L.paste(s.out(),(i%6*72,i//6*72))
L.save('img/land.png')
# 灵木：境界越高越贵气
WC=[('#5a3010','#a86828','#e8b060'),('#4a4038','#98867a','#d8ccc0'),('#6a1808','#e05818','#ffc848'),('#4a2060','#a060d0','#f0b8ff'),('#105040','#30b090','#a8ffe0'),('#285010','#78b838','#e0ff90'),('#3a4458','#98a8c8','#ffffff'),('#104880','#40a8f0','#c8f4ff'),('#600818','#d02840','#ffb0a0'),('#500860','#e040c0','#ffd0f8'),('#805008','#ffc828','#ffffff')]
w=Image.new('RGBA',(220,20))
for i,(c,b,a) in enumerate(WC):
    s=S([c,b,a,'#ffffff'],w=20,h=20);s.pg([(3,7),(13,3),(17,9),(7,14)],b);s.ln([(4,8),(13,4)],a,2);s.pg([(7,14),(17,9),(17,13),(7,18)],c);s.pg([(3,7),(7,14),(7,18),(3,11)],c);s.el(5,12,1,2,a)
    if i>4:s.ln([(9,12),(14,9)],a,1)
    if i>6:spark(s,[(15,4)])
    if i>8:spark(s,[(4,16),(11,2)],a)
    w.paste(s.out(),(i*20,0))
w.save('img/wood.png')
v=Image.new('RGBA',(448,168+144+24),'#241a3c')
for q,y in((o,0),(L,168),(w,314)):v.paste(q,(0,y),q)
v.resize((1344,1008),0).save('/tmp/treas.png')
