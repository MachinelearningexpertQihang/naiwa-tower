import cv2,numpy as np,os,re
T='/home/claude/naiwa-tower/img/'
pals=re.findall(r'P\("([a-z0-9_]+)"',open('data2.js').read())
boss=['e_bx','e_v_bthunder_f','e_v_lava_f','e_v_bdragon2','e_v_bfallen_f','e_dghw','e_xsk','e_c7','e_v_bfour','e_v_general_f']
mob=['e_imp','e_v_m4','e_ckb','e_dgy','e_hry','e_an','e_plague','e_n4','e_v_ms','e_sne','e_xcs']
for k in pals+boss+mob+['nw','xsr']:
    im=cv2.imread(T+k+'.webp',-1);a=cv2.copyMakeBorder(im[:,:,3],2,2,2,2,cv2.BORDER_CONSTANT);b=cv2.copyMakeBorder(im[:,:,:3],2,2,2,2,cv2.BORDER_REPLICATE)
    f=b.astype(np.float32);B,G,R=f[...,0],f[...,1],f[...,2]
    foe=k.startswith('e_');solid=a>140
    near=((B>G+45)&(R>G+18)&(B>95)&(B>R*.95)) if foe else ((B>188)&(G>188)&(R>188)&(np.max(f,2)-np.min(f,2)<42))
    solid=cv2.erode(np.uint8(solid),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9) if foe else (7,7)))>0
    out=~solid;K=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))
    for _ in range(26 if foe else 16):
        n=(cv2.dilate(out.astype(np.uint8),K)>0)&(near|~solid);n|=out
        if (n==out).all():break
        out=n
    s=np.uint8(~out)*255;s=cv2.morphologyEx(s,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    if foe and k not in('e_v_bfallen_f','e_dghw','e_plague','e_imp'):
        hs=cv2.cvtColor(b,cv2.COLOR_BGR2HSV);mk=np.uint8((hs[...,0]>128)&(hs[...,0]<152)&(hs[...,1]>105)&(hs[...,2]>95)&(s>0))*255;mk=cv2.dilate(mk,np.ones((3,3),np.uint8));b=cv2.inpaint(b,mk,4,cv2.INPAINT_TELEA)
    n,l,st,_=cv2.connectedComponentsWithStats(s);keep=np.zeros_like(s)
    for i in range(1,n):
        if st[i,4]>260:keep[l==i]=255
    e=cv2.erode(keep,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)));e=cv2.GaussianBlur(e,(5,5),0);o=np.dstack([b,e])
    sc=1.9 if k in boss or k in('xsr','nw','kn') else 1
    if sc>1:
        o=cv2.resize(o,None,fx=sc,fy=sc,interpolation=cv2.INTER_CUBIC);g=cv2.GaussianBlur(o[:,:,:3],(0,0),2.2);o[:,:,:3]=cv2.addWeighted(o[:,:,:3],1.4,g,-.4,0)
    ys,xs=np.where(o[:,:,3]>8);cv2.imwrite(f'cin/{k}.png',o[ys.min():ys.max()+1,xs.min():xs.max()+1],[cv2.IMWRITE_PNG_COMPRESSION,3])
c=np.full((840,1800,3),(60,40,30),np.uint8);x=0;y=0
for k in boss+['nw','kn','n1','an','hrr','c3','v_archer','xsr','ct']:
    o=cv2.imread(f'cin/{k}.png',-1);h=410;w=int(o.shape[1]*h/o.shape[0]);o=cv2.resize(o,(w,h),interpolation=cv2.INTER_AREA)
    if x+w>1800:
        x=0;y+=420
        if y>420:break
    al=o[:,:,3:]/255.;c[y:y+h,x:x+w]=(o[:,:,:3]*al+c[y:y+h,x:x+w]*(1-al));x+=w
cv2.imwrite('_c.jpg',c)
