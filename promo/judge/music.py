"""150 拍，一拍 0.4 秒。全部自己写、自己算。→ /tmp/jp/mus.npy (48k 立体声)"""
import os;S0=open(os.path.dirname(os.path.abspath(__file__))+'/../../judge/tools/tunes.py',encoding='utf8').read().split('def home():')[0];exec(S0.replace('__file__',"'"+os.path.dirname(os.path.abspath(__file__))+"/../../judge/tools/tunes.py'"))
s=T(150,20);b_=s.b;br2=lambda m,d,v:brass([m,m-12],d,v);br5=lambda m,d,v:brass([m,m-5,m-12],d,v)
def groove(b0,b1,C,full=1,k=(0,.5,2,2.5),bl=((0,0),(.5,0),(1,0),(1.5,12)),bl2=((0,0),(.5,0),(1,10),(1.5,12)),gt=1,off=0):
    for b in range(b0,b1):
        c=C[(b-b0)%len(C)].split();q=b*4+off
        for h in range(2):
            lo,v=ch(c[h] if len(c)>h else c[0]);z=q+h*2
            for t,i in(bl2 if h else bl):s.add('bass',bass(lo+i,.17,1,i==12),z+t,1)
            s.add('ep',ep(v,.14,.9),z+.5,1,-.25);s.add('ep',ep(v,.14,.8),z+1.75,1,-.25)
            if gt:
                for t in np.arange(0,2,.25):
                    on=(int(t*4)+b)%8 in(2,3,6);g=gtr([x+12 for x in v[-3:]],.09,1 if on else .32,int(t*4)%2);s.add('gtr',wah(g) if on else g*.7,z+t,1,.45)
        for t in k:s.add('kick',kick(),q+t,1)
        if full:
            for t in(1,3):s.add('snr',snr(),q+t,1);s.add('snr',clap(.7),q+t,1)
            for t in np.arange(0,4,.25):s.add('hat',hat(.9 if (t*2)%2==1 else .45,t==3.5),q+t,1,.2)
def pulse(q0,q1,f_,v=.7,st=.25,tr=(0,0,12,0,7,0,12,0)):
    for i,t in enumerate(np.arange(q0,q1,st)):s.add('str',strs([f_(t)+tr[i%8]],.09,1,.005),t,v*(.6+.4*min(1,(t-q0)/6)) if st==.25 else v,-.4)
D=lambda t:62
# 0–8：一槌，绷着往上爬
s.add('crash',crash(1),0,1.2);s.add('bass',bass(26,3,1),0,1.2);s.add('kick',kick(1),0,1.4)
pulse(1,8,lambda t:50 if t<4 else 53 if t<6 else 57,.75);s.add('str',strs([50,57,62],3*b_*2.6,1,2.2),0,.6);s.add('str',strs([62,65,69],1.6,1,1.2),4,.8)
for t in(1,2,3,4,5,5.5,6,6.5,7,7.25,7.5,7.75):s.add('kick',kick(.8),t,.9)
for i,t in enumerate(np.arange(6,8,.25)):s.add('snr',snr(.3+.08*i),t,1)
# 8–16：一拍一张脸
groove(2,4,['Dm9','Bb^7 A7#9']);s.add('crash',crash(1),8,1.2)
for i,n in enumerate([[62,65,69],[62,65,69],[64,67,72],[62,65,69],[58,62,65],[62,65,70],[61,64,67],[61,64,69]]):s.add('br',brass([x+12 for x in n]+[n[0]],.13,1),8+i,1,.2)
mel(s,'str',lambda m,d,v:strs([m,m+12],d,v*1.6,.02),'D6:1 A5:1 C6:.5 D6:1.5 Bb5:1 D6:1 C#6:.5 E6:1.5',8,.8,.3)
# 16–28：压低，心跳，一架琴；最后四拍滚起来
for q in range(16,26,2):s.add('kick',kick(.8),q,1.1);s.add('kick',kick(.5),q+.55,.9)
s.add('bass',bass(38,2.2,.9),16);s.add('bass',bass(34,2.2,.9),20);s.add('bass',bass(33,1.4,.9),24)
s.add('str',strs([50,53,57],8*b_,1,2.5),16,.55);s.add('str',strs([61,64,67,70],4*b_,1,1.3),24,1.1)
mel(s,'pn',pn,'A5:1 F5:1 D5:1 E5:.5 F5:.5 G5:1 E5:1 C#5:1',17,.9,.1);pulse(20,28,lambda t:[62,63,64,65,66,67,68,69][int(t-20)],.6)
for i,t in enumerate(np.r_[np.arange(24,26,.5),np.arange(26,27.5,.25)]):s.add('snr',snr(.25+.07*i),t,1)
# 28–44：炸
groove(7,11,['Dm9','F^7','Gm7','A7#9']);[s.add('crash',crash(1),q,1.3 if q==28 else .9) for q in(28,32,36,40)]
[s.add('kick',kick(.8),q,1) for q in range(28,44)]
A='D6:1.5 C6:.5 A5:1 F5:1 A5:1 C6:1 F6:2 F6:1 D6:1 Bb5:1 D6:1 A5:1 C#6:1 E6:2';mel(s,'br',br5,A,28,1.05);mel(s,'str',lambda m,d,v:strs([m+12,m],d,v*1.9,.015),A,28,1,.25);mel(s,'lead',lead,A,28,.55,-.25);pulse(28,44,lambda t:[50,53,55,57][int((t-28)//4)],.8)
# 44–52：对质，左一句右一句
groove(11,13,['Gm7','Eb^7 D7#9'],k=(0,.75,1.5,2.5));s.add('crash',crash(1),44,1)
mel(s,'br',br2,'G5:.5 Bb5:.5 D6:1',44,1.05,-.7);mel(s,'lead',lead,'D6:.5 F6:.5 G6:1',46,1.1,.7);mel(s,'br',br2,'G5:.25 G5:.25 Bb5:.5 C6:1',48,1.05,-.7);mel(s,'lead',lead,'C6:.5 A5:.5 F#5:.5 D6:.5',50,1.1,.7)
for i,t in enumerate(np.arange(51,52,.25)):s.add('snr',snr(.5+.1*i),t,1)
# 52–58：出去跑
groove(13,14,['Em9'],k=(0,1.5,2.5));groove(14,15,['A13'],k=(0,1.5));
mel(s,'fl',fl,'B5:.5 G5:.5 E5:.5 G5:.5 B5:.5 D6:.5 E6:1 C#6:.5 E6:.5 A6:1',52,1.2,.2)
# 58–70：敲槌，越敲越快
for k_ in('bass','ep','gtr','snr','hat','kick'):
    i=int((58*b_-.01)*SR);j=int(72*b_*SR);x=s.t[k_];x[i:j]*=0
T0=[58,59,60,61,62,62.5,63,63.5,64,64.25,64.5,64.75,65,65.25,65.5,65.75]+list(np.arange(66,69.6,.125))
for i,t in enumerate(T0):s.add('kick',kick(.9),t,1);s.add('snr',snr(.35+.5*i/len(T0)),t,1);s.add('snr',rim(1),t,1)
up=[38,38,39,39,40,40,41,42,43,44,45,46]
for i,q in enumerate(range(58,70)):s.add('bass',bass(up[i],b_*.9,1),q,1.1);s.add('str',strs([up[i]+24,up[i]+27,up[i]+31],b_*1.02,1,.02),q,.5+.05*i);s.add('br',brass([up[i]+24,up[i]+30],b_*.8 if i<8 else b_*.4,1),q,.35+.06*i,.1);i>7 and s.add('br',brass([up[i]+25,up[i]+31],b_*.4,1),q+.5,.9,.1)
pulse(62,70,lambda t:up[int(t-58)]+24,.9)
i=int(70*b_*SR);j=int(71*b_*SR)
for x in s.t.values():n=int(.05*SR);x[i:i+n]*=np.linspace(1,0,n)[:,None];x[i+n:]*=0
# 71：最后一槌
s.add('kick',kick(1),71,1.6);s.add('crash',crash(1.2),71,1.6);s.add('bass',bass(26,2.6,1),71,1.6);s.add('br',brass([50,57,62,65,69,74,77],1.1,1),71,1.25);s.add('str',strs([62,69,74,77,81],2.4,1,.01),71,1.3);s.add('pn',pn(38,2.5,1),71,1.2);s.add('pn',pn(50,2.5,1),71,1.2)
m=np.zeros((s.n,2));wet=np.zeros((s.n,2));k=np.abs(s.t['kick'][:,0]);w=int(.08*SR);e=np.convolve(k,np.ones(w)/w,'full')[:s.n];kd=1-.3*np.minimum(1,e/(e.max()+1e-9)*1.8)
for k,x in s.t.items():
    g=MX[k]*(1 if k in('kick','snr','hat','rim') else kd[:,None]);m+=x*g;wet+=x*g*dict(bass=0,kick=.02,snr=.3,hat=.1,ep=.5,gtr=.3,str=.8,br=.6,rim=.5,lead=.7,fl=1,pn=.8,crash=.5,shk=.2)[k]
m+=verb(wet,1.6,.2);m=flt(m.T,'highpass',38).T;m=m+.2*flt(m.T,'bandpass',(900,4000)).T
from scipy.signal import resample_poly
m=resample_poly(m,3,2,axis=0)[:int(31.4*48000)];np.save('/tmp/jp/mus.npy',m.astype(np.float32));print(len(m)/48000,np.abs(m).max())
