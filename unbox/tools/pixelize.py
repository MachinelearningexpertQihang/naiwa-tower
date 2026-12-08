"""把高清角色图转成像素画：缩到指定高度、alpha 二值化、调色板量化、1 像素深色描边
用法：python3 pixelize.py 输入.webp 输出.png [高度=96] [颜色数=28]"""
import sys
from PIL import Image,ImageFilter
import numpy as np
def pixelize(src,dst,H=96,K=28):
    im=Image.open(src).convert('RGBA')
    bb=im.getbbox();im=im.crop(bb)
    w=max(1,round(im.width*H/im.height))
    # 先用高质量缩小，再锐化一点
    sm=im.resize((w,H),Image.LANCZOS)
    a=np.array(sm).astype(np.float32)
    alpha=a[...,3]
    mask=alpha>110
    rgb=Image.fromarray(np.clip(a[...,:3],0,255).astype(np.uint8),'RGB').filter(ImageFilter.UnsharpMask(radius=1,percent=60,threshold=2))
    q=rgb.quantize(colors=K,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
    out=np.zeros((H,w,4),np.uint8);out[...,:3]=np.array(q);out[...,3]=np.where(mask,255,0)
    # 描边：透明像素里紧挨着实心像素的，涂成深色
    pad=np.pad(mask,1)
    nb=pad[:-2,1:-1]|pad[2:,1:-1]|pad[1:-1,:-2]|pad[1:-1,2:]
    edge=(~mask)&nb
    O=np.zeros((H+2,w+2,4),np.uint8);O[1:-1,1:-1]=out
    pad2=np.pad(mask,1)
    m2=np.pad(mask,1);nb2=np.zeros_like(m2)
    nb2[1:,:]|=m2[:-1,:];nb2[:-1,:]|=m2[1:,:];nb2[:,1:]|=m2[:,:-1];nb2[:,:-1]|=m2[:,1:]
    e2=(~m2)&nb2
    O[e2]=[29,26,34,255]
    # 实心区域最外一圈稍微压暗，让轮廓更清楚
    Image.fromarray(O,'RGBA').save(dst)
if __name__=='__main__':
    pixelize(sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 96,int(sys.argv[4]) if len(sys.argv)>4 else 28)
