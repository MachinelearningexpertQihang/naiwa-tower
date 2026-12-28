# 天亮的远景：雾里一层层山，太阳刚出来。fard = 白天，fare = 天刚亮
import numpy as np,cv2,sys
W,H=1870,1052;rs=np.random.RandomState(4)
def fbm(w,h,o=6,sx=3,sy=2,g=.55):
    a=np.zeros((h,w),np.float32);k=1.
    for i in range(o):a+=k*cv2.resize(rs.rand(sy*2**i+2,sx*2**i+2).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);k*=g
    return (a-a.min())/(a.max()-a.min())
def mk(name,top,mid,low,sun,sx,sy,k):
    y=np.linspace(0,1,H,dtype=np.float32)[:,None];Y,X=np.mgrid[0:H,0:W].astype(np.float32);X/=W;Y/=H;t,m,l,s=[np.array(c,np.float32) for c in(top,mid,low,sun)]
    a=np.clip(y/.45,0,1)[...,None];b=np.clip((y-.45)/.4,0,1)[...,None];im=np.broadcast_to((t*(1-a)+m*a)*(1-b)+l*b,(H,W,3)).copy()
    d=np.sqrt(((X-sx)*1.78)**2+(Y-sy)**2);im+=s*(np.exp(-(d/.10)**2)*.9+np.exp(-(d/.34)**2)*.5+np.exp(-d/.5)*.25)[...,None]*k
    c=np.clip((fbm(W,H,6,3,5)-.52)*2.6,0,1)*np.clip(1.25-Y*1.9,0,1);im=im*(1-.55*c[...,None])+(s*.75+m*.4)*(.55*c*np.exp(-d*1.1)+.12*c)[...,None]
    fog=l*.9+s*.18
    for i in range(6):
        base=.50+.085*i;r=fbm(W,2,7,3+i*2,1,.52)[0];r=(r-.5)*(.34-.03*i);e=base-r;u=(Y-e[None])
        M=np.clip(u*H/1.6,0,1);col=fog*(1-(i+1)/7.5)+np.array([.10,.12,.15],np.float32)*k*((i+1)/7.5);mist=np.clip(u/.20,0,1)[...,None];rim=np.exp(-(u/.006)**2)[...,None]*s*.25*(1-i/7);c3=col*(1-mist*.75)+fog*mist*.75+rim;n=fbm(W,H,5,14,9)[...,None];c3=c3*(.90+.2*n);im=im*(1-M[...,None])+c3*M[...,None]
    n=fbm(W,H,5,4,6);hz=np.exp(-((Y-.80)/.12)**2)*(.35+.65*n);im=im*(1-.6*hz[...,None])+fog*1.05*.6*hz[...,None]
    im=np.clip(im+rs.normal(0,.006,(H,W,1)),0,1);cv2.imwrite(f'../a/{name}.webp',(im[...,::-1]*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,82])
mk('fard',(.24,.38,.50),(.52,.62,.62),(.74,.72,.60),(.95,.82,.55),.62,.24,.62)
mk('fare',(.13,.18,.30),(.46,.36,.38),(.82,.55,.36),(1.,.66,.34),.36,.44,.75)
