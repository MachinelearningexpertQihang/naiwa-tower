from snd import *
m=Mix(45.5);a=load('well/mus/home.mp3');b=load('well/mus/home_x.mp3');off=1.95
A=a[int(off*SR):][:m.n].copy();B=b[int(off*SR):][:m.n].copy()
A*=m.env([(0,0),(.8,1.5),(15.6,1.5),(16.1,1.05),(33.4,1.05),(34.3,0),(35.6,0),(37.5,.9),(44,1),(45.4,0)])
B*=m.env([(0,0),(15.9,0),(16.3,.62),(29,.62),(29.4,.4),(33.4,.45),(34.2,0),(37.2,0),(38.5,.75),(41.7,.7),(42.4,0),(45.5,0)])
m.add(A,0);m.add(B,0)
m.add(crackle(1.65),14.4,.10);m.add(boom(),16.1,.34);m.add(debris(1.5),16.15,.16);m.add(wind(6.6,1,260,1300),16.2,.10,.5,.8);m.add(splash(),29.0,.26)
t=T_(7);r=flt(nz(7),'lowpass',110)*(.3+.7*np.minimum(1,t/3));m.add(np.stack([r,r],1),35.3,.32,1.5,1.2);m.add(boom(),41.6,.16)
m.out('/tmp/ft/shenyuan.wav')
