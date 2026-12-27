import numpy as np,wave
O='/tmp/x40/'
def rd(n):
    w=wave.open(O+n+'.wav');a=np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float32)/32768;b=np.zeros((44100*40,2),np.float32);b[:len(a)]=a[:len(b)];return b
fx,m0,m1,m2=[rd(n) for n in('fx','m0','m1','m2')];t=np.arange(44100*40)/44100
def sg(m,a,b,s,fi=.05,fo=.35):# 从 m 的 s 秒处取，放在 a–b
    e=np.clip((t-a)/fi,0,1)*np.clip((b-t)/fo,0,1);i=np.clip(((t-a+s)*44100).astype(int),0,len(m)-1);return m[i]*e[:,None]
rm=lambda x:float(np.sqrt((x**2).mean())+1e-6)
N=[m*(.12/rm(m[44100*4:44100*30])) for m in(m0,m1,m2)];mu=sg(N[0],0,4.1,8,.25)*.8+sg(N[1],4,32.05,5.58)+sg(N[1],32,40,16,.3,1.0)*.72
f=fx*(.11/rm(fx));x=mu*1.05+f*.9;x=np.tanh(x*1.15)
for a in(0,4,9,15,22,24.2,32,37):print(a,round(rm(mu[int(a*44100):int((a+2)*44100)]),3),round(rm(f[int(a*44100):int((a+2)*44100)]),3))
x*=np.clip((40-t)/.6,0,1)[:,None];w=wave.open(O+'mix.wav','w');w.setnchannels(2);w.setsampwidth(2);w.setframerate(44100);w.writeframes((x*31000).astype(np.int16).tobytes())
