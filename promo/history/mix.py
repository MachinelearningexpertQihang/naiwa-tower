import numpy as np,wave,json,subprocess
SR=24000;T=json.load(open('k_B站搜.json'));w=wave.open('k_B站搜.wav');A=np.frombuffer(w.readframes(9**9),'<i2').astype(float)/32768
l=np.load('l1.npy').astype(float);e=np.where(abs(l)>.012)[0];l=l[max(0,e[0]-600):e[-1]+1500];l=l/abs(l).max()*.9;s=int(T[6][0]*SR);A=np.concatenate([A[:s],l]);T[6][1]=round(T[6][0]+len(l)/SR,3);json.dump(T,open('v58.json','w'));END=T[6][1]+1.3;N=int(END*SR);print(T[6],END)
V=np.zeros(N);V[:len(A)]=A[:N]
M=np.zeros(N);X=np.zeros(N);R=np.random.RandomState(2)
def add(B,t,x,g):
    i=int(t*SR);
    if 0<=i<N:n=min(len(x),N-i);B[i:i+n]+=x[:n]*g
def pl(f,d=1.6):
    t=np.arange(int(d*SR))/SR;return (np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-3*t)+.25*np.sin(6.01*np.pi*f*t)*np.exp(-6*t))*np.exp(-2.8*t)*np.minimum(1,t/.004)
def dr(f=70,d=.5):t=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*(f*t+f*.35*(1-np.exp(-18*t))/6))*np.exp(-8*t)+R.randn(len(t))*np.exp(-60*t)*.25
def sw(d=.35):
    n=int(d*SR);x=R.randn(n);y=np.convolve(x,np.ones(9)/9,'same')-np.convolve(x,np.ones(60)/60,'same');return y*np.sin(np.pi*np.arange(n)/n)**2*2
b=60/104;P=[0,3,5,7,10,12,15,17];mel=[0,2,4,3,5,4,2,1,0,3,4,6,5,4,3,2]
for i in range(int(END/b*2)):
    t=i*b/2;k=mel[(i//1)%16]
    if i%8 not in(3,7):add(M,t,pl(220*2**(P[k]/12)),.22)
    if i%8==0:add(M,t,pl(55*2**([0,3,-2,0][(i//8)%4]/12)*1,2.4),.5)
    if t>T[2][0]:
        if i%4==0:add(M,t,dr(62),.6)
        if i%4==2:add(M,t,dr(120,.25),.25)
a=[x[0] for x in T]
for t in(.5,1.1,1.7,a[1]-.1,a[2]-.1,a[4]-.1,a[5]-.1):add(X,t,sw(),.5)
add(X,a[1]+2.28,dr(48,1.2),1.5)
for i in range(22):add(X,a[2]+.7+1.3*(1-(1-i/22)**.33),pl(880+i*30,.12),.12)
add(X,a[2]+2.0,dr(52,1.),1.2)
for i in range(41):add(X,a[3]+i*(a[4]-a[3]-.13)/41,R.randn(500)*np.exp(-np.arange(500)/70),.16)
D=(a[5]-a[4]-.02)/6
for i in range(1,6):add(X,a[4]-.1+i*D,sw(.25),.4);add(X,a[4]-.1+i*D,dr(80,.3),.5)
for q in(.35,1.75,3.25):add(X,a[5]-.1+q,pl(1175,.5),.35);add(X,a[5]-.1+q+.05,pl(1568,.5),.25)
add(X,a[6]-.1,dr(50,1.2),1.2);add(X,T[6][1]-1.6,pl(1318,.8),.3)
env=np.convolve(abs(V),np.ones(3600)/3600,'same');duck=1-.62*np.clip(env/.06,0,1);fd=np.minimum(1,(END-np.arange(N)/SR)/.7)
Z=V*.95+(M*.34*duck+X*.42*(1-.35*np.clip(env/.06,0,1)))*fd;Z=np.tanh(Z*1.05);w=wave.open('mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((Z*32000).astype('<i2').tobytes())
