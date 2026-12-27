"""奶蛙台球的声音：python3 tools/sound.py → snd.js。撞球、库边、落袋、掌声都是合成的；配乐是球房里那种小爵士，两层：贝斯鼓刷吉他一直有，颤音琴旋律只在主页响"""
import os
HR=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));_f=HR+'/../words/tools/sound.py';_s=open(_f,encoding='utf8').read();_n=__name__;__file__=_f;exec(compile(_s.split("if __name__=='__main__':")[0],_f,'exec'),globals())
MA='a5 - - g5 f5 - d5 -|c5 - e5 - g5 - - bb5|a5 - f5 - c5 - - -|. . f5 a5 c6 - a5 -|bb5 - - a5 g5 - f5 -|e5 - g5 - bb5 - d6 -|c6 - a5 - - - - -|. . c5 d5 f5 - g5 -';CA='Dm7 Gm7 F Dm7 Gm7 C7 F C7'
MB_='f5 - - e5 d5 - f5 -|g5 - - f5 d5 - - -|e5 - g5 - bb5 - a5 g5|a5 - - - - - . .|d6 - - c6 bb5 - g5 -|f5 - d5 - bb4 - d5 -|e5 - - g5 c6 - bb5 -|a5 - - - . . . .';CB_='BbM7 Gm7 C7 Am7 BbM7 Gm7 C7 F'
def lounge(bpm=92):
    def f():
        s=Song(bpm,4);B=s.bar;e=B/8;sw=e*.34;b0=0;prev=[53,57,60,65];bal(abs=1.5,gtr=1.1,vib=1.5,celt=.7)
        for ch,tune,ld in[(CA,MA,'vib'),(CB_,MB_,'vib'),(CA,MA,'gtr'),(CB_,MB_,'vib')]:
            ch=ch.split();M,nb=mel(tune)
            for i in range(nb):
                t=(b0+i)*B;r,qq,bs=chd(ch[i]);tn=[(r+x)%12 for x in qq];v=[]
                for p in prev:v.append(min((near(x,p) for x in tn),key=lambda m:abs(m-p)+(9 if m in v else 0)))
                prev=[near(x%12,c) for x,c in zip(v,(53,58,62,67))];S=sorted(set(prev));rt=near(bs,41);nx=near(chd(ch[(i+1)%nb])[2],rt)
                for k,m in enumerate([rt,near(tn[1],rt+3),near(tn[2%len(tn)],rt+5),nx+(1 if nx<rt+5 else -1)]):s.n('abs',t+k*2*e,m,e*1.9,88 if k in(0,2) else 76)
                for k in(1,4) if i%2 else (0,3,6):
                    for j,m in enumerate(S):s.n('gtr',t+k*e+(sw if k%2 else 0)+j*.006,m,e*1.1,46)
                for k in range(8):
                    if k%2==0 or k in(3,7):s.dr('brs',t+k*e+(sw if k%2 else 0),.9 if k in(2,6) else .5)
                s.dr('kk',t,.35);s.dr('hf',t+2*e,.35);s.dr('hf',t+6*e,.35)
            for p,m,d in M:
                t=(b0+p)*B+(sw if round(p*8)%2 else 0);s.n(ld,t,m,d*B*1.1+.15,78,1)
                if d>=.36:s.n('celt',t+d*B*.5,m+12,.6,34,1)
            b0+=nb
        return s,b0
    return f
nz=lambda L:R_.normal(0,1,int(L*SR));tt=lambda L:np.arange(int(L*SR))/SR
def mod(L,F):t=tt(L);return sum(a*np.sin(2*np.pi*f*t+R_.random()*6)*np.exp(-t/d) for f,d,a in F)*np.minimum(1,t/.00035)
def clap1():L=.09;t=tt(L);return bp(nz(L),R_.uniform(700,1100),R_.uniform(2200,3400))*(np.exp(-t/.010)+.25*np.exp(-t/.035))
def crowd(L,n,ramp):
    y=np.zeros(int((L+.2)*SR))
    for _ in range(n):i=int(ramp()*L*SR);c=clap1()*R_.uniform(.3,1);y[i:i+len(c)]+=c[:len(y)-i]
    return y
def fx():
    X={}
    for k in range(4):f=R_.uniform(.96,1.05);X[f'b{k}']=mod(.09,[(3650*f,.0052,1),(5480*f,.0036,.7),(8150*f,.002,.45),(1180*f,.0075,.35),(2300*f,.004,.4)])+.25*np.pad(bp(nz(.004),2500,12000),(0,int(.09*SR)-int(.004*SR)))
    for k in range(2):t=tt(.22);X[f'c{k}']=mod(.22,[(92+k*9,.05,1),(171,.032,.6),(310,.016,.35)])+.5*bp(nz(.22),180,900)*np.exp(-t/.018)
    t=tt(.12);X['q']=mod(.12,[(1450,.006,.8),(2680,.004,.6),(520,.012,.7),(210,.022,.6)])+.3*bp(nz(.12),900,6000)*np.exp(-t/.004)
    for k in range(2):
        L=.75;t=tt(L);y=mod(L,[(118-k*8,.07,1),(205,.045,.6),(66,.09,.7)])+.6*bp(nz(L),120,700)*np.exp(-t/.05)
        for j,(o,g) in enumerate(((.10,.4),(.17,.28),(.23,.18))):i=int(o*SR);q=mod(.08,[(1900,.006,.6),(480,.016,1)])*g;y[i:i+len(q)]+=q
        y+=.12*bp(nz(L),250,900)*np.where(t>.2,np.exp(-(t-.2)/.18),0);X[f'p{k}']=y
    X['clap']=crowd(1.5,130,lambda:R_.beta(1.3,2.6));X['clap2']=crowd(2.8,420,lambda:R_.beta(1.3,2.0))
    L=3.4;n=int((L+.2)*SR);t=np.arange(n)/SR;v=sum(bp(nz(L+.2)[:n],f*.8,f*1.2)*a*(1+.4*np.sin(2*np.pi*R_.uniform(3,6)*t+R_.random()*6)) for f,a in((520,1),(860,.9),(1250,.6),(2400,.3)));v=v/abs(v).max()*np.minimum(1,t/.25)*np.exp(-np.maximum(0,t-.9)/1.0);c=crowd(L,700,lambda:R_.beta(1.4,1.8));X['cheer']=v*1.1+c/abs(c).max()
    return X
if _n=='__main__':
    os.chdir(W);SONGS['lounge']=lounge()
    for t,c in((MA,CA),(MB_,CB_)):assert mel(t)[1]==len(c.split()),mel(t)[1]
    L=out('lounge');b=lambda p:base64.b64encode(open(p,'rb').read()).decode();o={}
    for k,v in fx().items():o[k]=enc(bp(v,55,15000,1),f'{W}/s_{k}.mp3','64k')
    M=music_fx()
    for k in('ok','no','up','r3','r4'):o[k]=enc(M[k],f'{W}/s_{k}.mp3','72k')
    P_=paper();o['ui']=enc(P_['ui'],f'{W}/s_ui.mp3','64k')
    open(HR+'/snd.js','w').write('/* tools/sound.py 生成 */(window.__M=window.__M||{}).pack=["'+b('assets/mus/lounge.mp3')+'","'+b('assets/mus/lounge_x.mp3')+f'",{round(L,5)}];window.__PP='+json.dumps(o)+';')
    print(os.path.getsize(HR+'/snd.js')//1024,'KB',len(o),{k:round(float(np.sqrt(np.mean(np.asarray(v)**2))/np.abs(v).max()),3) for k,v in fx().items()})
