"""分轨 st_*.npy + sfx.npy → music.wav（总声音）。改配比只动 G"""
import numpy as np,subprocess;from scipy.signal import butter,sosfilt,sosfiltfilt;from scipy.ndimage import maximum_filter1d,uniform_filter1d
SR=44100;n=int(60*SR);t=np.arange(n)/SR;r=lambda x:np.sqrt((x**2).mean());L=lambda k:np.load(f'/tmp/sy/{k}.npy').astype(float)[:n];w=lambda a,b:slice(int(a*SR),int(b*SR))
eq=lambda x,f:(lambda F,q:np.fft.irfft(F*10**(f(q)/20)[:,None],len(x),axis=0))(np.fft.rfft(x,axis=0),np.fft.rfftfreq(len(x),1/SR)+1e-3)
# 名字: (目标响度dB, 在哪一段量)
G={'st_harp':(-25,0,6),'st_flt':(-23.5,30.5,36),'st_low':(-19.5,39,52),'st_pad':(-24,39,52),'st_mel':(-19.5,39,52),'st_sho':(-22,39,52),'st_hrn':(-20.5,39,52),'st_bra':(-20.5,39,52),'st_cho':(-20.5,39,52),'st_per':(-16.5,39,52),'sfx':(-27.5,9,36)}
a=np.zeros((n,2))
for k,(d,p,q) in G.items():
    x=L(k);x*=10**(d/20)/r(x[w(p,q)])
    if k=='st_pad' or k=='st_flt' or k=='st_cho':x=eq(x,lambda f:-3.5*np.exp(-np.log2(f/650)**2/.6)+3/(1+(3000/f)**2))
    if k in('st_mel','st_sho','st_bra'):x=eq(x,lambda f:-2*np.exp(-np.log2(f/500)**2/.6)+5/(1+(2600/f)**2))
    if k!='sfx':x*=np.interp(t,[0,52.45,52.6,55.4,55.5,60],[1,1,.55,.55,1,1])[:,None]
    else:x*=np.interp(t,[0,38.8,39.2,52.3,52.6,60],[1,1,.8,.8,1.5,1.5])[:,None]
    a+=x
a=eq(a,lambda f:-4/(1+(f/42)**3)-30/(1+(f/25)**6)+4.5/(1+(2400/f)**2)-8/(1+(16000/f)**6))
e=np.sqrt(sosfiltfilt(butter(1,1.0,'low',fs=SR,output='sos'),(a**2).mean(1)).clip(1e-9));a*=np.minimum((e/.17)**-.22,1.55)[:,None]
W=int(.004*SR);a*=1.12;lim=np.minimum(1,.90/maximum_filter1d(np.abs(a).max(1),2*W+1));lim=uniform_filter1d(-maximum_filter1d(-lim,W),W);a*=lim[:,None]
a*=np.interp(t,[0,.05,58.6,60],[0,1,1,0])[:,None]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','/tmp/sy/music.wav'],input=a.astype(np.float32).tobytes())
print('限幅最多压 %.1f dB，超过 1dB 的时间 %.1f%%'%(20*np.log10(lim.min()),100*(lim<.89).mean()));print([float(round(20*np.log10(r(a[w(q,q+1.5)])+1e-9),1)) for q in np.arange(0,60,1.5)])
def cen(x):X=np.abs(np.fft.rfft(x.mean(1)))**2;q=np.fft.rfftfreq(len(x),1/SR);return [float(round(10*np.log10(X[(q>=l)&(q<h)].sum()/X.sum()+1e-9),1)) for l,h in((20,60),(60,150),(150,400),(400,1000),(1000,3000),(3000,8000),(8000,16000))]
for x,y in((0,9),(13,18),(24,28),(29,36),(39,48),(48,52)):print(x,y,cen(a[w(x,y)]))
