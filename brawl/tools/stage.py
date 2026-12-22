"""python3 tools/stage.py [场地名…] → stage/名_m.webp 主台、名_0.webp… 小平台、bg/名.jpg 远景。每个场地一套材质。1 格 = 64 像素"""
import sys,os,math,json,subprocess
import numpy as np,cv2,cairocffi as C
from scipy.spatial import cKDTree
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PU=64;R0=np.random.default_rng
ST=json.loads(subprocess.check_output(["node","-e","const S=require('./sim.js').STAGES;console.log(JSON.stringify(S))"]))
hx=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],float)/255
# a 石头暗色 b 石头亮色 t 台面 g 发光 r 边缘光；crk 裂缝发光；cap 盖在上面的东西；hang 垂下来的；dec 立在后面的
TH={"pond":dict(a="16364f",b="4f93a8",t="9fd8d6",g="6ffcff",r="b8ffff",cap="shell",hang="weed",dec="coral"),
"castle":dict(a="241420",b="7a4650",t="a87878",g="ff5a4a",r="ffb0a0",cap="",hang="chain",dec="torch"),
"sky":dict(a="3c4a80",b="a8b8e6",t="e4ebff",g="8fc4ff",r="ffffff",cap="moss",hang="vine",dec="column"),
"lava":dict(a="170d0e",b="54383a",t="7d5a52",g="ff8a2a",r="ffc080",crk=1.0,cap="",hang="drip",dec="spike"),
"ice":dict(a="2a62a8",b="a4dcfa",t="f4fcff",g="aef4ff",r="ffffff",cap="snow",hang="icicle",dec="crystal"),
"gate":dict(a="1a1030",b="5e4590",t="9a80c8",g="d070ff",r="e4b8ff",cap="",hang="chain",dec="lamp"),
"gears":dict(a="5a3214",b="cf9148",t="f6d08a",g="ffd060",r="fff0c0",cap="sand",hang="rope",dec="gear"),
"tea":dict(a="24180f",b="8a5a30",t="c89050",g="ffa83a",r="ffd898",cap="plate",hang="pipe",dec="tank"),
"void":dict(a="140a2c",b="4a3a86",t="8a78d0",g="b06aff",r="d8c0ff",crk=.8,cap="",hang="chain",dec="shard")}
BG={"pond":"sea","castle":"castle","sky":"sky","lava":"lava","ice":"ice","gate":"gate","gears":"gears","tea":"low3","void":"void"}
def fbm(h,w,s,seed,oc=5):
    r=R0(seed);o=np.zeros((h,w),np.float32);a=1;t=0
    for i in range(oc):
        n=r.random((max(2,int(h/s)+2),max(2,int(w/s)+2)),dtype=np.float32);o+=a*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC);t+=a;a*=.52;s=max(1.5,s/2)
    return o/t
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def voro(h,w,cx,cy,seed,jit=.42):
    r=R0(seed);P=[];I=[]
    for j in range(-1,int(h/cy)+2):
        for i in range(-1,int(w/cx)+2):P.append(((i+.5*(j%2)+.5+r.uniform(-jit,jit))*cx,(j+.5+r.uniform(-jit,jit))*cy*1.0))
    P=np.array(P);q=np.array([1,cx/cy]);y,x=np.mgrid[0:h,0:w];wx=fbm(h,w,60,seed+1)*26-13;wy=fbm(h,w,60,seed+2)*26-13
    d,i=cKDTree(P*q).query(np.stack([x+wx,(y+wy)*q[1]],-1).reshape(-1,2),k=2);d=d.reshape(h,w,2);return (d[...,1]-d[...,0]).astype(np.float32),r.random(len(P))[i[:,0].reshape(h,w)].astype(np.float32)
def light(H,k):
    gx=cv2.Sobel(H,cv2.CV_32F,1,0,ksize=3)*k;gy=cv2.Sobel(H,cv2.CV_32F,0,1,ksize=3)*k;n=1/np.sqrt(gx*gx+gy*gy+1);return np.clip((gx*.45+gy*.75)*n*-1*-1*-1+n*.62,0,1.6) if 0 else np.clip((-gx*.42-gy*.72)*-1*n+n*.6,0,1.7)
def surf(cr):
    b=np.frombuffer(cr.get_data(),np.uint8).reshape(cr.get_height(),cr.get_width(),4).astype(np.float32)/255;return b[...,[2,1,0]],b[...,3]
def over(img,al,c,a):# 预乘叠上
    return c+img*(1-a[...,None]),a+al*(1-a)
def island(W,D,k,seed,small):
    t=TH[k];mg=int(1.1*PU);up=int((3.6 if not small else .9)*PU);w=int(W*PU)+mg*2;h=up+int((D+ (1.7 if not small else 1.0))*PU);y,x=np.mgrid[0:h,0:w].astype(np.float32);u=(x-w/2)/PU;v=(y-up)/PU;hw=W/2 # v 向下为正，0=脚踩的线
    r=R0(seed);n1=fbm(h,w,70,seed+3)-.5;n2=fbm(h,w,22,seed+4,3)-.5
    A,B,T,G,RM=[hx(t[q]) for q in"abtgr"];lip=.17 if not small else .12
    # 岩体轮廓：上面直、往下收，底部几个尖
    q=np.abs(u)/hw;L=np.zeros(w,np.float32);xs=np.arange(w);us=(xs-w/2)/PU
    for c,z,p in([(0,1,.62),(-.42,.74,.3),(.4,.8,.32),(-.72,.42,.2),(.74,.46,.2)] if not small else[(0,1,.8),(-.4,.62,.4),(.45,.66,.4)]):L=np.maximum(L,z*np.clip(1-np.abs(us/hw-c)/p,0,1)**.8)
    L=L*D+(.95 if not small else .2);L=L*np.clip((1.0-np.abs(us)/hw)*7+.35,0,1);bot=L[None,:]+n1*1.5*(1 if not small else .5)+n2*.5
    side=hw+.02-ss(.5,D,v)*hw*.16+n1*.8*ss(.2,1.2,v)-np.abs(np.sin(v*3.1+seed))*.12*ss(.3,.8,v)
    body=ss(-.5,.5,(bot-v)*PU/1.2)*ss(-.5,.5,(side-np.abs(u))*PU/1.2)*(v>0)
    e,cid=voro(h,w,62 if not small else 40,44 if not small else 28,seed);nf=fbm(h,w,9,seed+7,3)
    Hh=ss(0,17,e)*7+cid*7+nf*5+fbm(h,w,34,seed+8)*10;S=light(cv2.GaussianBlur(Hh,(0,0),1.0),.2)
    m=np.clip(cid*.55+fbm(h,w,48,seed+9)*.75-.12+(nf-.5)*.3,0,1)[...,None];col=A*(1-m)+B*m;crack=1-ss(0,5,e)
    col=col*(S*1.25+.12)[...,None]*(1-.5*crack)[...,None]*(1.12-.62*ss(.2,D+.6,v))[...,None]
    col+=RM*(ss(.30,0,(side-np.abs(u)))*.34*(u<0)+ss(.24,0,bot-v)*.10)[...,None]
    col+=G*(ss(D*.35,D+.4,v)*.10)[...,None]
    if t.get("crk"):
        q2=fbm(h,w,90,seed+12);g=ss(.44,.62,q2)*t["crk"];col+=G*(crack*g*1.5)[...,None]+hx("fff0b0")*((1-ss(0,2.2,e))*g*.7)[...,None];col+=G*(cv2.GaussianBlur((crack*g).astype(np.float32),(0,0),9)*.8)[...,None]
    img=np.clip(col,0,1.4)*body[...,None];al=body.astype(np.float32)
    # 台沿：一圈切好的石条，外挑一点
    z=.52 if not small else .3;ov=.16;f=((v>=lip-.02)&(v<z)&(np.abs(u)<hw+ov));bw=1.15 if not small else .8;bx=(u+hw+ov)/bw;fx=np.abs(bx-np.round(bx))*bw*PU;fy=np.minimum((v-lip)*PU,(z-v)*PU);ed=np.minimum(fx,fy);idb=R0(seed+5).random(80)[np.clip(np.floor(bx),0,79).astype(int)]
    fc=(A*.35+B*.75)*(.82+.3*idb[...,None]+(nf-.5)[...,None]*.42);fc=fc*(.42+.62*ss(0,4,ed))[...,None]+RM*((np.abs(fy-3)<1.6)*(v<(lip+z)/2)*(fx>3)*.38)[...,None]
    rn=((np.abs(v-(lip+z)/2)<.028)&(fx>bw*PU*.16)&(fx<bw*PU*.40)).astype(np.float32);gl=cv2.GaussianBlur(rn,(0,0),5);fc=fc+G*(rn*1.1+gl*1.5)[...,None]
    img=np.where(f[...,None],np.clip(fc,0,1.35),img);al=np.where(f,1,al)
    sh=np.exp(-((v-z)/.16)**2)*(v>z)*al;img*=(1-.6*sh)[...,None]
    # 台面：一条往里收的透视面
    bk=.24 if not small else .15;p=(lip-v)/(lip+bk);ins=(v<lip)&(v>=-bk)&(np.abs(u)<hw+ov-p*.34);pz=1/(1-p*.45);gx_=u/(1+p*.05);li=np.abs((gx_*.8+seed)%1-.5);l2=np.abs((p*2.0)%1-.5);tn=fbm(h,w,26,seed+20);tc=(T*(.70+.36*p)[...,None])*(.80+.36*tn+.18*(nf-.5))[...,None];tc*=(1-.42*(ss(.03,0,.5-li)+ss(.07,0,.5-l2)).clip(0,1))[...,None];tc+=RM*(ss(.10,0,p)*.45)[...,None];img=np.where(ins[...,None],np.clip(tc,0,1.25),img);al=np.where(ins,1,al)
    img=np.clip(img,0,1).astype(np.float32);al=al.astype(np.float32)
    fr=C.ImageSurface(C.FORMAT_ARGB32,w,h);cr=C.Context(fr);cr.translate(w/2,up);cr.scale(PU,PU);cr.set_line_cap(1);cr.set_line_join(1)
    bkS=C.ImageSurface(C.FORMAT_ARGB32,w,h);cb=C.Context(bkS);cb.translate(w/2,up);cb.scale(PU,PU);cb.set_line_cap(1);cb.set_line_join(1)
    hang(cr,t,hw,z,lambda q:float(np.interp(q*PU+w/2,xs,L)),r,small);cap(cr,t,hw+ov,lip,bk,r,small)
    if not small:deco(cb,t,hw,bk,r)
    ci,ca=surf(fr);img,al=over(img,al,ci,ca);bi,ba=surf(bkS);img=img+bi*(1-al[...,None]);al=al+ba*(1-al)
    out=np.dstack([np.clip(img/np.maximum(al,1e-3)[...,None],0,1),al]);return (out*255).astype(np.uint8),up,mg
def lg(c,x0,y0,x1,y1,st):
    g=C.LinearGradient(x0,y0,x1,y1)
    for p,co,a in st:g.add_color_stop_rgba(p,*co,a)
    c.set_source(g)
def rg(c,x,y,r,co,a):
    g=C.RadialGradient(x,y,0,x,y,r);g.add_color_stop_rgba(0,*co,a);g.add_color_stop_rgba(1,*co,0);c.set_source(g);c.arc(x,y,r,0,7);c.fill()
def hang(c,t,hw,z,L,r,small):
    k=t["hang"];G,A,B,RM=[hx(t[q]) for q in"gabr"];n=int(hw*(2.6 if not small else 2.4));sc=1 if not small else .55
    for i in range(n):
        x=-hw+ (i+r.uniform(.2,.8))*2*hw/n;l=(r.uniform(.4,1.1)+(r.random()<.3)*r.uniform(.3,1.1))*sc
        if k in("vine","weed"):
            co=[hx("4f8f5a"),hx("7fbf6a")] if k=="vine" else [hx("2f8f86"),hx("58d0a8")];c.set_line_width(.045);c.set_source_rgba(*co[0],1);c.move_to(x,z-.12);q=r.uniform(-.2,.2);c.curve_to(x+q,z+l*.3,x-q,z+l*.7,x+q*.6,z+l);c.stroke()
            for j in range(int(l*7)):
                u=(j+.5)/int(l*7);px=x+q*math.sin(u*3);py=z+l*u-.05;c.save();c.translate(px,py);c.rotate((1 if j%2 else -1)*.9+r.uniform(-.3,.3));c.scale(.12*sc+.03,.055*sc+.015);c.arc((1 if j%2 else -1)*.8,0,1,0,7);c.restore();c.set_source_rgba(*(co[j%2]*(.75+.35*r.random())).clip(0,1),1);c.fill()
        elif k=="icicle":
            for q in range(3):
                X=x+r.uniform(-.25,.25);l2=l*r.uniform(.35,1);wd=.05+l2*.075;c.move_to(X-wd,z-.06);c.line_to(X+wd,z-.06);c.line_to(X+wd*.1,z+l2);c.close_path();lg(c,X-wd,0,X+wd,0,[(0,hx("ffffff"),.95),(.45,hx("a8e4ff"),.9),(1,hx("4f98d8"),.95)]);c.fill()
        elif k in("chain","rope"):
            if i%2:continue
            y=z-.05;m=0
            while y<z+l*1.25:
                if k=="chain":c.save();c.translate(x,y);c.scale(.075 if m%2 else .03,.10);c.arc(0,0,1,0,7);c.restore();c.set_line_width(.036);c.set_source_rgba(*(A*.4+B*.7).clip(0,1),1);c.stroke_preserve();c.set_line_width(.012);c.set_source_rgba(*RM,.55);c.stroke();y+=.135
                else:c.set_line_width(.07);c.set_source_rgba(*(hx("8a5a2a")*(1 if m%2 else 1.35)).clip(0,1),1);c.move_to(x-.02,y);c.line_to(x+.02,y+.07);c.stroke();y+=.07
                m+=1
            if r.random()<.6:
                yy=y+.18;rg(c,x,yy,.55,G,.5);c.rectangle(x-.13,yy-.16,.26,.34);c.set_source_rgba(*(A*.5),1);c.fill();c.rectangle(x-.085,yy-.11,.17,.24);lg(c,0,yy-.1,0,yy+.14,[(0,hx("fff6d0"),1),(1,G,1)]);c.fill()
        elif k=="drip":
            if i%2:continue
            wd=.05+r.random()*.05;rg(c,x,z+l*.5,l*.55,G,.35);c.move_to(x-wd*1.8,z-.1);c.curve_to(x-wd*.4,z+.15,x-wd*.7,z+l*.7,x-wd*.8,z+l);c.arc(x,z+l,wd*.9,math.pi,0) if 0 else c.curve_to(x-wd,z+l+wd*2,x+wd,z+l+wd*2,x+wd*.8,z+l);c.curve_to(x+wd*.7,z+l*.7,x+wd*.4,z+.15,x+wd*1.8,z-.1);c.close_path();lg(c,0,z,0,z+l,[(0,hx("fff0a0"),1),(.4,hx("ff9a2a"),1),(1,hx("e0380a"),1)]);c.fill()
        elif k=="pipe":
            if i%3:continue
            for X in(x,):
                c.set_line_width(.2*sc+.02);c.move_to(X,z-.05);c.line_to(X,z+l*.7);c.curve_to(X,z+l*.7+.3,X+.1,z+l*.7+.3,X+.45,z+l*.7+.3);lg(c,X-.1,0,X+.12,0,[(0,hx("4a2c14"),1),(.35,hx("f0b870"),1),(1,hx("5a3416"),1)]);c.stroke()
                for yy in(z+.12,z+l*.5):c.rectangle(X-.15,yy,.3,.08);lg(c,X-.15,0,X+.15,0,[(0,hx("6a4220"),1),(.4,hx("ffd898"),1),(1,hx("5a3416"),1)]);c.fill()
def cap(c,t,hw,lip,bk,r,small):
    k=t["cap"]
    if k in("snow","sand","moss"):
        co={"snow":["ffffff","cfeaff","8fc4ee"],"sand":["fff0c0","f0c878","b87c38"],"moss":["b8e08a","6fae5a","3f7a48"]}[k];c.move_to(-hw-.03,lip-.04)
        x=-hw-.03;ps=[]
        while x<hw:
            s=r.uniform(.16,.55);d=r.uniform(.05,.34 if k!="sand" else .2)*(1 if not small else .6);ps.append((x,s,d));x+=s
        for x,s,d in ps:x2=min(x+s,hw+.03);c.curve_to(x+s*.12,lip+d*1.25,x2-s*.12,lip+d*1.25,x2,lip+.01)
        c.line_to(hw+.03,lip-.07);c.line_to(-hw-.03,lip-.07);c.close_path();lg(c,0,lip-.07,0,lip+.34,[(0,hx(co[0]),1),(.45,hx(co[1]),1),(1,hx(co[2]),1)]);c.fill()
        for i in range(int(hw*9)):
            x=r.uniform(-hw+.4,hw-.4);y=lip-r.uniform(.04,lip+bk-.04)
            if k=="moss":
                c.set_line_width(.022);c.set_source_rgba(*(hx(co[1])*r.uniform(.8,1.3)).clip(0,1),.95)
                for q in(-1,0,1):c.move_to(x,y);c.line_to(x+q*.05,y-r.uniform(.07,.17));c.stroke()
                if r.random()<.10:c.arc(x,y-.16,.04,0,7);c.set_source_rgba(*hx(["ffffff","ffd0f0","ffe88a"][r.integers(3)]),1);c.fill()
            else:c.save();c.translate(x,y);c.scale(r.uniform(.1,.42),.03);c.arc(0,0,1,0,7);c.restore();c.set_source_rgba(*hx(co[0]),.5);c.fill()
    if k=="shell":
        for i in range(int(hw*3)):
            x=r.uniform(-hw+.3,hw-.3);y=lip-r.uniform(.03,lip+bk-.05);s=r.uniform(.05,.12);co=hx(["ff9ac0","ffd8a0","ffffff","c8a0ff"][r.integers(4)]);c.save();c.translate(x,y);c.scale(s,s*.6);c.arc(0,0,1,math.pi,0);c.close_path();c.restore();c.set_source_rgba(*co,1);c.fill()
    if k=="plate":
        x=-hw+.18
        while x<hw:c.arc(x,lip+.05,.035,0,7);c.set_source_rgba(*hx("ffe0a0"),1);c.fill();x+=.42
def fac(c,pts,base,kk):# 一块带棱面的晶体
    (bx,by),(tx,ty),w=pts;dx,dy=tx-bx,ty-by;l=math.hypot(dx,dy);nx,ny=-dy/l*w,dx/l*w;m=.72;a=(bx-nx,by-ny);b=(bx+nx,by+ny);a2=(bx+dx*m-nx,by+dy*m-ny);b2=(bx+dx*m+nx,by+dy*m+ny);md=(bx+nx*.25*kk,by+ny*.25*kk);md2=(bx+dx*m*.96+nx*.25*kk,by+dy*m*.96+ny*.25*kk)
    for p,q in(((a,md,md2,a2),1.25),((md,b,b2,md2),.62),((a2,md2,(tx,ty)),1.5),((md2,b2,(tx,ty)),.85)):
        c.move_to(*p[0]);[c.line_to(*z) for z in p[1:]];c.close_path();c.set_source_rgba(*(base*q).clip(0,1),.96);c.fill_preserve();c.set_line_width(.012);c.set_source_rgba(1,1,1,.45);c.stroke()
def deco(c,t,hw,bk,r):
    k=t["dec"];G,A,B,T,RM=[hx(t[q]) for q in"gabtr"];y0=-bk+.05
    def col(x,h,w):
        lg(c,x-w,0,x+w,0,[(0,(A*.6+B*.5).clip(0,1),1),(.3,(B*1.05).clip(0,1),1),(.55,(A*.3+B*.7),1),(1,A*.8,1)]);c.rectangle(x-w,y0-h,2*w,h);c.fill()
        for q in range(5):X=x-w+w*2*(q+.5)/5;c.set_line_width(.025);c.set_source_rgba(*(A*.6),.6);c.move_to(X,y0-h+.05);c.line_to(X,y0);c.stroke()
        for yy,ww,hh in((y0-.16,1.32,.18),(y0-.02,1.5,.1)):c.rectangle(x-w*ww,yy-hh/2,2*w*ww,hh);lg(c,x-w*ww,0,x+w*ww,0,[(0,A,1),(.3,(B*1.15).clip(0,1),1),(1,A*.9,1)]);c.fill()
    for sd in(-1,1):
        X=sd*(hw-1.0)
        if k=="column":
            h=2.6 if sd<0 else 1.7;col(X,h,.27)
            if sd<0:c.rectangle(X-.44,y0-h-.2,.88,.22);lg(c,X-.44,0,X+.44,0,[(0,A,1),(.3,(T).clip(0,1),1),(1,A,1)]);c.fill()
            else:c.move_to(X-.27,y0-h+.02);c.line_to(X-.12,y0-h-.24);c.line_to(X+.02,y0-h-.06);c.line_to(X+.16,y0-h-.3);c.line_to(X+.27,y0-h+.02);c.close_path();c.set_source_rgba(*B,1);c.fill()
            for i in range(3):fac(c,((X+.55*-sd+i*.16-.1,y0),(X+.55*-sd+(i-1)*.36,y0-[.75,1.05,.6][i]),.1),hx("7fb4ff"),1)
        elif k in("crystal","shard"):
            b=hx("8fd8ff") if k=="crystal" else hx("8a50e8");rg(c,X,y0-.8,1.7,G,.35)
            for dx,ln,w,rt in((-.55,1.1,.13,-.35),(.5,1.25,.15,.32),(-.2,1.8,.2,-.1),(.2,2.3,.23,.08)):fac(c,((X+dx,y0+.02),(X+dx+ln*math.sin(rt),y0-ln*math.cos(rt)),w),b*r.uniform(.85,1.1),1)
        elif k=="spike":
            for dx,ln,w,rt in((-.5,1.0,.2,-.3),(.45,1.3,.22,.25),(0,2.0,.3,.02)):fac(c,((X+dx,y0+.02),(X+dx+ln*math.sin(rt),y0-ln*math.cos(rt)),w),(A*.4+B*.75).clip(0,1),1)
            for i in range(5):yy=y0-.15-i*.3;c.set_line_width(.04);c.move_to(X-.12+r.uniform(-.1,.1),yy);c.line_to(X+r.uniform(-.1,.15),yy-.2);c.set_source_rgba(*G,1);c.stroke()
            rg(c,X,y0-.5,1.1,G,.35)
        elif k in("torch","lamp"):
            col(X,1.75,.15);c.move_to(X-.34,y0-2.02);c.line_to(X+.34,y0-2.02);c.line_to(X+.2,y0-1.72);c.line_to(X-.2,y0-1.72);c.close_path();lg(c,X-.34,0,X+.34,0,[(0,A,1),(.35,(B*1.25).clip(0,1),1),(1,A,1)]);c.fill();rg(c,X,y0-2.3,1.5,G,.45)
        elif k=="coral":
            cs=[hx("ff7aa8"),hx("ff9a6a"),hx("b88aff")]
            def br(x,y,a,l,w,d,co):
                x2=x+math.cos(a)*l;y2=y-math.sin(a)*l;c.set_line_width(w);c.set_source_rgba(*(co*(.68+.09*(5-d))).clip(0,1),1);c.move_to(x,y);c.line_to(x2,y2);c.stroke();c.set_line_width(w*.3);c.set_source_rgba(1,1,1,.32);c.move_to(x-w*.2,y);c.line_to(x2-w*.2,y2);c.stroke()
                if d:[br(x2,y2,a+q+r.uniform(-.2,.2),l*.76,w*.7,d-1,co) for q in(-.45,.42)]
                else:c.arc(x2,y2,w*.8,0,7);c.set_source_rgba(*(co*1.25).clip(0,1),1);c.fill()
            br(X,y0,1.57,.62,.17,4,cs[0 if sd<0 else 2]);br(X-sd*.95,y0,1.57,.36,.11,3,cs[1]);rg(c,X,y0-1,1.6,G,.15)
        elif k=="gear":
            Rr=1.15 if sd<0 else .85;cy=y0-Rr*.62
            for R1,co in((Rr,hx("6a3f1a")),(Rr*.95,hx("c08a44"))):
                for i in range(48):a=i/48*6.283+.1;q=R1*(1 if (i//2)%2 else .84);c.line_to(X+math.cos(a)*q,cy+math.sin(a)*q)
                c.close_path();lg(c,X-Rr,cy-Rr,X+Rr,cy+Rr,[(0,(co*1.4).clip(0,1),1),(1,co*.55,1)]);c.fill()
            for q,co in((.62,"5a3416"),(.56,"d8a458"),(.22,"4a2a10"),(.15,"ffd070")):c.arc(X,cy,Rr*q,0,7);c.set_source_rgba(*hx(co),1);c.fill()
            for i in range(6):a=i*1.047;c.set_line_width(.1);c.set_source_rgba(*hx("8a5a28"),1);c.move_to(X+math.cos(a)*Rr*.2,cy+math.sin(a)*Rr*.2);c.line_to(X+math.cos(a)*Rr*.56,cy+math.sin(a)*Rr*.56);c.stroke()
        elif k=="tank":
            h=2.1 if sd<0 else 1.5;w=.42;rg(c,X,y0-h*.5,1.5,G,.35);c.rectangle(X-w,y0-h,2*w,h);lg(c,X-w,0,X+w,0,[(0,hx("7a3a08"),1),(.3,hx("ffc060"),1),(.6,hx("ff9a2a"),1),(1,hx("6a2c06"),1)]);c.fill()
            for i in range(9):c.arc(X+r.uniform(-.3,.3),y0-r.uniform(.2,h-.2),r.uniform(.03,.08),0,7);c.set_source_rgba(1,.95,.7,.7);c.fill()
            for yy in(y0-h,y0-h*.5,y0-.06):c.rectangle(X-w-.06,yy-.1,2*w+.12,.2);lg(c,X-w,0,X+w,0,[(0,hx("4a2c14"),1),(.3,hx("f0c080"),1),(1,hx("4a2c14"),1)]);c.fill()
            c.rectangle(X-w*.8,y0-h+.15,.07,h-.3);c.set_source_rgba(1,1,1,.5);c.fill()
def bgf(k):# 远景：留住原画，轻轻虚一点、压暗一点，让前面的角色跳出来
    im=cv2.imread("/home/claude/naiwa-tower/bg/"+BG[k]+".jpg").astype(np.float32)/255;h,w=im.shape[:2];s=cv2.GaussianBlur(im,(0,0),1.5);y=np.linspace(0,1,h)[:,None,None];b=cv2.GaussianBlur(im,(0,0),5);m=ss(.55,.95,y);s=s*(1-m)+b*m;gl=np.clip(cv2.GaussianBlur(np.clip(s-.62,0,1),(0,0),18),0,1);s=s*(.90-.20*m)+gl*.55;cv2.imwrite("bg/%s.jpg"%k,(np.clip(s,0,1)*255).astype(np.uint8),[1,86])
if __name__=="__main__":
    META={}
    for n,k in enumerate(TH):
        if len(sys.argv)>1 and k not in sys.argv[1:]:continue
        s=ST[k];a,b=s["main"];im,up,mg=island(b-a,4.3,k,11+n*37,0);Image.fromarray(im).save(f"stage/{k}_m.webp",quality=88,method=6);print(k,im.shape,os.path.getsize(f"stage/{k}_m.webp")//1024,"KB",end=" ")
        for i,p in enumerate(s["pl"]):im,u2,_=island(p[1]-p[0],.75,k,300+n*37+i*5,1);Image.fromarray(im).save(f"stage/{k}_{i}.webp",quality=88,method=6)
        bgf(k);print(os.path.getsize(f"bg/{k}.jpg")//1024)
