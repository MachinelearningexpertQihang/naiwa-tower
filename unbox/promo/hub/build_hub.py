"""奶蛙游戏厅 30 秒宣传片：每个游戏一段（编号 + 名字 + 一句话 + 实机画面），开场、结尾"""
import asyncio,json,os,subprocess
from PIL import Image,ImageDraw
from playwright.async_api import async_playwright
O='/tmp/hubv';os.makedirs(O,exist_ok=True)
S='/home/claude/videos/seg';P='/home/claude'
L1=[60,650,960,540];L2=[60,1250,960,540];PT=[211,640,658,1170];GT=[124,640,831,1170]
SEG=[ # 名字, 时长, [(洞, 源, 开始, 裁切)]
 ("tower",4,[(L1,f"{S}/tower_3.mp4",.8,None),(L2,f"{S}/tower_5.mp4",.3,None)]),
 ("poker",4,[(L1,f"{S}/pai_4.mp4",0,None),(L2,f"{S}/pai_3.mp4",.5,None)]),
 ("zhua",4,[(PT,f"{S}/zhua_3.mp4",.2,None)]),
 ("gates",4,[(GT,f"{P}/naiwa-gates/promo/v2/数字门_宣传片_B站_30秒.mp4",5.0,"crop=1080:1400:0:520")]),
 ("pusher",4,[(L1,f"{P}/pusher3d/promo/naiwa-pusher-trailer.mp4",5.2,None),(L2,f"{P}/pusher3d/promo/naiwa-pusher-trailer.mp4",17.6,None)]),
 ("unbox",5,[(PT,"/tmp/hubp/unbox/u.mp4",2.0,"crop=810:1440:135:140")]),
]
def run(c):r=subprocess.run(c,shell=True,capture_output=True,text=True);assert r.returncode==0,r.stderr[-800:]
async def shots():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1080,'height':1920})
    for k,_,cl in SEG+[("intro",0,[]),("end",0,[])]:
      H=[c[0] for c in cl];await pg.goto('http://localhost:8855/promo/hub/ov.html?k='+k+'&holes='+json.dumps(H));await pg.wait_for_timeout(900)
      await pg.screenshot(path=f'{O}/{k}.png')
      im=Image.open(f'{O}/{k}.png').convert('RGBA');m=Image.new('L',im.size,255);d=ImageDraw.Draw(m)
      for x,y,w,h in H:d.rounded_rectangle([x,y,x+w-1,y+h-1],radius=28,fill=0)
      im.putalpha(m);im.save(f'{O}/{k}.png')
    await b.close()
asyncio.run(shots())
V="-c:v libx264 -crf 24 -preset medium -pix_fmt yuv420p -r 30"
files=[]
def seg(k,dur,cl):
  ins=f"-f lavfi -i color=c=black:s=1080x1920:r=30:d={dur} ";fc="";last="0:v"
  for i,(h,src,ss,crop) in enumerate(cl):
    ins+=f'-ss {ss} -t {dur} -i "{src}" ';x,y,w,hh=h
    pre=(crop+",") if crop else ""
    fc+=f"[{i+1}:v]{pre}scale={w}:{hh}:force_original_aspect_ratio=increase,crop={w}:{hh},fps=30,tpad=stop_mode=clone:stop_duration=2[c{i}];[{last}][c{i}]overlay={x}:{y}:shortest=0[b{i}];";last=f"b{i}"
  n=len(cl)+1;ins+=f"-loop 1 -t {dur} -i {O}/{k}.png "
  fc+=f"[{n}:v]format=rgba[ov];[{last}][ov]overlay=0:0,trim=duration={dur},setpts=PTS-STARTPTS,fade=t=in:st=0:d=0.12:color=white,format=yuv420p[v]"
  out=f"{O}/s_{k}.mp4";run(f'ffmpeg -y -v error {ins} -filter_complex "{fc}" -map "[v]" {V} -an {out}.tmp.mp4 && mv {out}.tmp.mp4 {out}');files.append(out)
def still(k,dur,zoom):
  out=f"{O}/s_{k}.mp4"
  z=f"zoompan=z='1+{zoom}*on/({dur}*30)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={int(dur*30)}:s=1080x1920:fps=30,"
  run(f'ffmpeg -y -v error -loop 1 -framerate 30 -i {O}/{k}.png -vf "format=rgb24,{z}trim=duration={dur},fade=t=in:st=0:d=0.25,format=yuv420p" {V} -an {out}.tmp.mp4 && mv {out}.tmp.mp4 {out}');files.append(out)
still("intro",2.6,.06)
for k,d,cl in SEG:seg(k,d,cl)
still("end",3.6,.04)
open(f'{O}/list.txt','w').write('\n'.join(f"file '{f}'" for f in files))
run(f"ffmpeg -y -v error -f concat -safe 0 -i {O}/list.txt -c copy {O}/joined.mp4")
tot=2.6+sum(d for _,d,_ in SEG)+3.6
# 声音：游戏里的「海岛小铺」BGM + 开场奶蛙笑声
run(f"""ffmpeg -y -v error -i {O}/joined.mp4 -i /tmp/hubp/bgm.wav -i {O}/laugh.mp3 -filter_complex "[1:a]atrim=0:{tot},asetpts=PTS-STARTPTS,loudnorm=I=-15:TP=-1.5,afade=t=in:d=0.3,afade=t=out:st={tot-1.5}:d=1.5[m];[2:a]adelay=200|200,volume=1.3[l];[m][l]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest {O}/hub_promo.mp4""")
print('ok',tot)
