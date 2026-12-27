"""渲好的墙调色：python3 tools/grade.py 目录 馆号 → art/h*_*.webp（饱和、对比、暗角里带一点色）"""
import sys,cv2,numpy as np,os,glob
def grade(a,sat=1.10,con=.09):
    x=(a.astype(np.float32)/255)**.88;x=x+(x*x*(3-2*x)-x)*con*2;l=(x@np.float32([.114,.587,.299]))[...,None];x=l+(x-l)*sat;return (np.clip(x,0,1)*255).astype(np.uint8)
if __name__=='__main__':
    D,V=sys.argv[1:3];H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for f in 'nsewfc':
        p=f'{D}/h{V}_{f}.png'
        if os.path.exists(p):a=grade(cv2.imread(p));cv2.imwrite(f'{H}/art/h{V}_{f}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,82])
