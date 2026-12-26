"""赛马配乐（1.2.0 重写）：python3 tools/music.py [曲名…]  → mus/曲名.js
渲染引擎借勇者之歌的 shengsi/tools/epic.py（fluidsynth 分组渲染 + 厅堂混响 + 手机喇叭母带），曲子在 tools/race_songs.py。
每首两层：主层一直响；加层（合唱、小号、密鼓）在最后直道推上来。查谱：python3 tools/music.py check"""
import os,sys,re,json,base64,subprocess
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));EP=HERE+'/../shengsi/tools/'
src=open(EP+'epic.py',encoding='utf8').read();src=src.replace('os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))','os.chdir(HERE)')
src=src.replace("exec(open('tools/epic_songs.py',encoding='utf8').read())","exec(open(EP+'epic_songs.py',encoding='utf8').read());exec(open(HERE+'/tools/race_songs.py',encoding='utf8').read())")
src=src[:src.index("if __name__")]
q='n=int(round(L*SR));res=[]';assert q in src;src=src.replace(q,"n=int(round(L*SR));res=[]\n    if name in('win','post'):L=len(A[0])/SR;n=len(A[0])   # 只响一遍的不把尾巴折回开头")
src=src.replace("KD=mk();","""def hoof():
    n=int(.25*SR);t=np.arange(n)/SR;w=lambda f,d,a:np.sin(2*np.pi*f*t)*env(n,.0006,d)*a;H={}
    H['hf']=w(620,.028,.8)+w(1130,.016,.5)+nz(n,500,2600)*env(n,.0006,.012)*.7;H['hg']=w(480,.032,.8)+w(910,.018,.5)+nz(n,400,2200)*env(n,.0006,.014)*.7
    H['shk']=nz(n,4500,13000)*np.exp(-((t-.028)/.016)**2)*.6;H['tam']=nz(n,5500,15000)*env(n,.001,.05)*.5+w(7300,.06,.12)+w(8900,.05,.1);H['brs']=nz(n,1200,8000)*env(n,.004,.06)*.6
    m=int(.4*SR);q=np.arange(m)/SR;f=52+90*np.exp(-q/.022);H['kk']=(np.sin(2*np.pi*np.cumsum(f)/SR)*env(m,.001,.13)*.9+nz(m,900,3500)*env(m,.0005,.006)*.35)
    return {k:v.astype(np.float32) for k,v in H.items()}
KD=mk();""",1)
# 加几样乡村乐器和马蹄
src=src.replace("KD=mk();","P.update({'gtr':(25,-.3,.22,1.0,90),'bjo':(105,.35,.22,.85,160),'hmc':(22,.1,.4,.8,200),'fid':(110,-.2,.36,.85,190),'abs':(32,0,.12,1.15,35),'picc':(72,-.3,.45,.6,400),'acc':(21,.25,.3,.6,140),'xyl':(13,-.35,.4,.7,300),'whis':(78,.15,.5,.7,300)})\nKD=mk();KD.update(hoof());")
src=src.replace("KP={'big'","KP={'hf':(.15,.2,.55),'hg':(-.15,.2,.5),'shk':(.35,.15,.30),'tam':(-.35,.25,.32),'brs':(.1,.25,.34),'kk':(0,.12,.62),'big'")

exec(src)
if __name__=='__main__':
    os.chdir(HERE)
    if 'check' in sys.argv:
        NM="c c# d d# e f f# g g# a a# b".split()
        for n,ps in CHK.items():
            bad=[]
            for pi,(ch,tune) in enumerate(ps):
                M,nb=mel(tune);ch=ch.split()
                if len(ch)!=nb:bad.append(f'段{pi+1} 和弦{len(ch)} 小节{nb}')
                for q in tune.split('|'):
                    if len(q.split())!=8:bad.append(f'段{pi+1} 格数{len(q.split())}:{q}')
                for p,m,d in M:
                    i=int(p);r,q,_=chd(ch[i%len(ch)]);T=[(r+x)%12 for x in q];pc=m%12;st=abs((p-i)*4-round((p-i)*4))<1e-6 and round((p-i)*4)%2==0
                    if st and d>=.24 and pc not in T and any((pc-t)%12 in(1,11) for t in T) and not any((pc-t)%12==2 for t in T):bad.append(f'段{pi+1} 第{i+1}小节 {ch[i%len(ch)]} 上的 {NM[pc]}')
            print(n,'; '.join(bad) or '✓')
        sys.exit()
    os.makedirs('mus',exist_ok=True)
    for n in [a for a in sys.argv[1:]] or RACE:
        SONGS[n]=RACE[n];L=out(n);b=lambda p:base64.b64encode(open(p,'rb').read()).decode() if os.path.exists(p) else ''
        open(f'mus/{n}.js','w').write(f'(window.__M=window.__M||{{}}).{n}=["{b(f"assets/mus/{n}.mp3")}","{b(f"assets/mus/{n}_x.mp3")}",{round(L,5)}];')
