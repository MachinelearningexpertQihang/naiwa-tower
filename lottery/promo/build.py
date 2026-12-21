"""奶蛙刮刮乐宣传片合成：帧 → 每段 mp4 → 拼接；声音在 numpy 里混：背景音乐 + 游戏音效 mp3 + 合成的 beep + 刮卡沙沙声。"""
import json,os,subprocess,sys
import numpy as np
OUT='/tmp/promo_lt';SFXD='/home/claude/naiwa-lottery/sfx';SR=48000
ORDER=['s1_home','s2_scratch','s3_big','s4_verify','s5_multi','s6_rich','s7_get','s8_end']
def run(c):
  r=subprocess.run(c,shell=True,capture_output=True,text=True)
  if r.returncode:print(r.stderr[-2000:]);sys.exit(1)
def load(path):
  r=subprocess.run(['ffmpeg','-v','error','-i',path,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True)
  return np.frombuffer(r.stdout,dtype=np.float32).copy()
segs=[];ev=[];off=0.0
for n in ORDER:
  d=f'{OUT}/{n}';m=json.load(open(f'{d}/meta.json'));nf=m['n'];dur=nf/30
  tmp=f'{OUT}/{n}.tmp.mp4';dst=f'{OUT}/{n}.mp4'
  run(f"ffmpeg -y -loglevel error -framerate 30 -i {d}/%05d.jpg -frames:v {nf} -vf scale=1080:1920:flags=lanczos,format=yuv420p -c:v libx264 -preset veryfast -crf 17 -r 30 {tmp}")
  os.replace(tmp,dst);segs.append(dst)
  for e in m['ev']:
    t=off+(e[1]-m['t0'])/1000
    if off-.05<=t<=off+dur:ev.append([t]+e)
  off+=dur
total=off
open(f'{OUT}/concat.txt','w').write('\n'.join(f"file '{s}'" for s in segs))
run(f"ffmpeg -y -loglevel error -f concat -safe 0 -i {OUT}/concat.txt -c copy {OUT}/joined.mp4")
N=int(total*SR)+SR;mix=np.zeros(N,np.float32)
bg=load(f'{OUT}/bgm.webm')[:N]
fade=np.ones(len(bg),np.float32);fl=int(1.2*SR);end=min(len(bg),int(total*SR));fade[end-fl:end]=np.linspace(1,0,fl);fade[end:]=0
mix[:len(bg)]+=bg*fade*1.1
cache={}
def put(t,a):
  i=int(max(0,t)*SR);j=min(N,i+len(a));mix[i:j]+=a[:j-i]
def tone(f,d,v,ty):
  n=int((d+.05)*SR);tt=np.arange(n)/SR;ph=2*np.pi*f*tt
  w={'sine':np.sin(ph),'triangle':2/np.pi*np.arcsin(np.sin(ph)),'square':np.sign(np.sin(ph))*.6}.get(ty,np.sin(ph))
  env=np.minimum(tt/.01,1)*np.exp(-tt/max(d/7,1e-3));return (w*env*v).astype(np.float32)
scr_on=None;last={}
for e in sorted(ev,key=lambda x:x[0]):
  t,kind=e[0],e[1]
  if kind=='sfx':
    k,v,r=e[3],e[4],e[5]
    if t-last.get(k,-9)<.06:continue
    last[k]=t
    if k not in cache:
      p=f'{SFXD}/{k}.mp3'
      if not os.path.exists(p):continue
      cache[k]=load(p)
    a=cache[k]
    if r!=1:a=np.interp(np.arange(0,len(a),r),np.arange(len(a)),a).astype(np.float32)
    put(t,a*v)
  elif kind=='beep':
    f,dd,v,ty,at=e[3],e[4],e[5],e[6],e[7];put(t+at,tone(f,dd,v,ty))
  elif kind=='scr':
    if e[3] and scr_on is None:scr_on=t
    elif not e[3] and scr_on is not None:
      n=int((t-scr_on)*SR);nz=np.random.uniform(-1,1,n).astype(np.float32)
      sp=np.fft.rfft(nz);fr=np.fft.rfftfreq(n,1/SR);sp*=np.exp(-((fr-3200)/1800)**2);nz=np.fft.irfft(sp,n).astype(np.float32)
      nz/=np.abs(nz).max()+1e-9;env=np.minimum(1,np.minimum(np.arange(n)/(.03*SR),(n-np.arange(n))/(.05*SR)))
      put(scr_on,nz*env*.22);scr_on=None
mix=mix[:int(total*SR)];pk=np.abs(mix).max();mix=mix/max(pk,1e-6)*.95
open(f'{OUT}/mix.f32','wb').write(mix.astype(np.float32).tobytes())
run(f"ffmpeg -y -loglevel error -f f32le -ar {SR} -ac 1 -i {OUT}/mix.f32 -af loudnorm=I=-15:TP=-1.5:LRA=11,aresample={SR} -ac 2 -c:a aac -b:a 160k {OUT}/a.m4a")
run(f"ffmpeg -y -loglevel error -i {OUT}/joined.mp4 -i {OUT}/a.m4a -map 0:v -map 1:a -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a copy -shortest -movflags +faststart {OUT}/final.tmp.mp4")
os.replace(f'{OUT}/final.tmp.mp4',f'{OUT}/final.mp4')
print('final',round(total,1),'s',round(os.path.getsize(f'{OUT}/final.mp4')/1048576,2),'MB',len(ev),'events')
