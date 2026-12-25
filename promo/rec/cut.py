"""python3 cut.py 游戏：给录屏配大字和结尾卡 → naiwa 11-20video/naiwa-<游戏>-play.mp4 + -720p
大字按 plays.cjs 里每段的 cap；结尾 2.5 秒：游戏名 + B站 搜"""
import sys,json,subprocess as sp,os
from PIL import Image,ImageDraw,ImageFont
g=sys.argv[1];H=os.path.dirname(os.path.abspath(__file__));O='/tmp/rv/out/'
J=json.loads(sp.check_output(['node','-e',f"const P=require('{H}/plays.cjs')['{g}'];console.log(JSON.stringify({{n:P.name,l:P.line,w:P.w||405,h:P.h||720,s:P.seg.map(s=>[s.sec,s.cap])}}))"]))
W,HH=(1920,1080) if J['w']>J['h'] else (1080,1920)
F=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc',s,index=2)
def text(d,cx,y,t,sz,fill,sw,st='#15100a'):
    f=F(sz)
    while d.textlength(t,font=f)>W*.92:sz-=2;f=F(sz)
    d.text((cx,y),t,font=f,fill=fill,anchor='ma',stroke_width=sw,stroke_fill=st)
caps=[];t=0
for s,c in J['s']:
    if caps and caps[-1][2]==c:caps[-1][1]=t+s
    else:caps.append([t,t+s,c])
    t+=s
fs=[];inp=[]
for i,(a,b,c) in enumerate(caps):
    im=Image.new('RGBA',(W,HH));d=ImageDraw.Draw(im)
    y={'tennis':420,'gates2':1748,'adventure':1010,'history':40,'brawl':152}[g];text(d,W/2,y,c,86 if g!='history' else 74,'#ffd83a' if i%2 else '#ffffff',9);im.save(f'/tmp/rv/c{g}{i}.png');inp+=['-i',f'/tmp/rv/c{g}{i}.png']
E=2.5;im=Image.new('RGB',(W,HH),'#1c140c');bg=f'/tmp/rv/{g}_end.jpg'
sp.run(['ffmpeg','-v','error','-y','-ss',str(max(0,t-1)),'-i',O+g+'.mp4','-frames:v','1',bg]);b=Image.open(bg).convert('RGB').resize((W//24,HH//24)).resize((W,HH),Image.BICUBIC);im=Image.blend(im,b,.35);d=ImageDraw.Draw(im);k=HH/2
text(d,W/2,k-230,J['n'],150,'#ffd83a',10);text(d,W/2,k-20,J['l'],64,'#ffffff',6)
f=F(60);bw=760;d.rounded_rectangle((W/2-bw/2,k+140,W/2+bw/2,k+250),55,fill='#ffffff');d.text((W/2,k+195),'B站 搜 '+J['n'],font=f if d.textlength('B站 搜 '+J['n'],font=f)<bw-60 else F(50),fill='#1c140c',anchor='mm');im.save(f'/tmp/rv/{g}_end.png')
# 3D 游戏每段开头一帧是黑的，用下一帧顶上
st=[];q=0
for s,_ in J['s']:st.append(round(q*30));q+=s
n=len(caps);fl='[0:v]null[v0];' if g not in('tennis','gates2') else '[0:v]split='+str(len(st)+1)+''.join(f'[k{i}]' for i in range(len(st)+1))+';'+''.join(f"[{'k0' if i==0 else f'f{i}'}][k{i+1}]freezeframes=first={b}:last={b}:replace={b+1}[{'v0' if i==len(st)-1 else f'f{i+1}'}];" for i,b in enumerate(st))
for i,(a,b,c) in enumerate(caps):fl+=f"[v{i}][{i+2}:v]overlay=0:'if(lt(t,{a}+.14),(1-(t-{a})/.14)*40,0)':enable='between(t,{a},{b-.02})'[v{i+1}];"
fl+=f'[v{n}]setsar=1,fps=30[m];[{n+2}:v]fps=30,trim=duration={E},setsar=1,format=yuv420p,fade=in:0:5[e];[m]format=yuv420p[m2];[m2][e]concat=n=2:v=1[v];[1:a]asplit[a1][a2];[a2]atrim=1:{1+E},asetpts=PTS-STARTPTS,afade=t=in:d=0.15[a3];[a1][a3]concat=n=2:v=0:a=1,loudnorm=I=-15:TP=-1.5:LRA=9,afade=t=out:st={t+E-1.4}:d=1.4[a]'
out=f'{H}/../../naiwa 11-20video/naiwa-{g}-play.mp4'
if len(sys.argv)>2: # 只换声音，画面不重编
    af=fl[fl.index('[1:a]'):].replace('[1:a]','[0:a]')
    sp.run(['ffmpeg','-v','error','-y','-i',O+g+'.wav','-filter_complex',af,'-map','[a]','-c:a','aac','-b:a','192k','-ar','44100',f'/tmp/rv/{g}.m4a'],check=True)
    for o in(out,out.replace('.mp4','-720p.mp4')):
        sp.run(['ffmpeg','-v','error','-y','-i',o,'-i',f'/tmp/rv/{g}.m4a','-map','0:v','-map','1:a','-c','copy','-movflags','+faststart','/tmp/rv/x.mp4'],check=True);os.replace('/tmp/rv/x.mp4',o) if os.stat('/tmp/rv').st_dev==os.stat(H).st_dev else sp.run(['mv','/tmp/rv/x.mp4',o])
    sys.exit()
sp.run(['ffmpeg','-v','error','-y','-i',O+g+'.mp4','-i',O+g+'.wav',*inp,'-loop','1','-t',str(E),'-i',f'/tmp/rv/{g}_end.png','-filter_complex',fl,'-map','[v]','-map','[a]','-t',str(t+E),'-c:v','libx264','-crf','20','-preset','veryfast','-c:a','aac','-b:a','192k','-ar','44100','-movflags','+faststart',out],check=True)
sp.run(['ffmpeg','-v','error','-y','-i',out,'-vf','scale='+('1280:720' if W>HH else '720:1280'),'-c:v','libx264','-crf','24','-preset','veryfast','-c:a','copy','-movflags','+faststart',out.replace('.mp4','-720p.mp4')],check=True)
print(g,t+E,os.path.getsize(out)//1024,'KB')
