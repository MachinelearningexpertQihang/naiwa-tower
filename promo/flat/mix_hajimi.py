from snd import *
m=Mix(38.6);x=load('/tmp/ft/m_hajimi_fight.wav');x=np.concatenate([x,x[:SR*12]]);off=35.82-12.4;x=x[int(off*SR):][:m.n].copy()
lo=flt(x,'lowpass',1500);e=m.env([(0,0),(11.6,0),(12.4,1),(60,1)]);x=x*e+lo*(1-e);x*=m.env([(0,0),(.6,.9),(12.3,.9),(12.4,1.0),(35,1.0),(37,.8),(38.5,0)]);m.add(x,0)
m.add(crackle(1.1),11.3,.08);m.add(boom(),12.4,.30);m.add(debris(1.3),12.45,.14)
def raw(f,t,d,v):
    r=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ar','44100','-ac','2','-i',f,'-t',str(d),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout;a=np.frombuffer(r,np.float32).reshape(-1,2).astype(float).copy();m.add(a,t,v,.01,.08)
import json,glob
for k,t,d,s in((0,12.4,3.1,.1),(3,15.53,.9,.05),(4,16.43,.9,.05),(5,17.33,.9,.05),(6,18.22,1.75,0),(7,20.01,2.6,.2),(8,22.7,3.1,0),(10,25.33,3.9,0),(12,29.5,3.9,0)):raw(f'/tmp/hf2/a{k}.raw',t-s,d+s,.42)
m.out('/tmp/ft/hajimi.wav')
