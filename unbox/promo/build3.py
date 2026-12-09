"""把录好的镜头合成为同规格的 mp4（1080×1920，30fps，H.264 + AAC），再拼接、垫背景音乐"""
import json,os,subprocess,sys
OUT='/tmp/promo3'
ORDER=[('a_vs',.25,3.0),('s2_title',.4,1.5),('w_weak',.3,4.4),('p_prac',.2,2.3),('d_daily',.2,2.6),('d_clear',.1,2.2),('q_quiz',.3,3.0),('q_reveal',.4,1.9),('f_fut',.2,2.5),('f_due',.4,2.5),('s8_end',0,3.1)]
def run(c):
  r=subprocess.run(c,shell=True,capture_output=True,text=True)
  if r.returncode:print(r.stderr[-1500:]);sys.exit(1)
def scene(name,st,dur):
  d=f'{OUT}/{name}';m=json.load(open(f'{d}/meta.json'));off=max(0,m['v0']-m['a0'])
  tmp=f'{OUT}/{name}.tmp.mp4';dst=f'{OUT}/{name}.mp4'
  run(f"ffmpeg -y -loglevel error -f concat -safe 0 -i {d}/list.txt -ss {off+st:.3f} -i {d}/audio.webm -map 0:v -map 1:a -vf \"trim=start={st},setpts=PTS-STARTPTS,fps=30,scale=1080:1920:flags=lanczos,format=yuv420p,fade=t=in:st=0:d=0.1\" -af \"apad,atrim=0:{dur},aresample=48000\" -t {dur} -c:v libx264 -preset veryfast -crf 18 -r 30 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -ac 2 {tmp}")
  os.replace(tmp,dst);return dst
if __name__=='__main__':
  only=sys.argv[1:]
  for n,st,dur in ORDER:
    if (not only or n in only) and os.path.exists(f'{OUT}/{n}/meta.json'):print('scene',scene(n,st,dur))
  if not only:
    open(f'{OUT}/concat.txt','w').write('\n'.join(f"file '{OUT}/{n}.mp4'" for n,_,_ in ORDER))
    run(f"ffmpeg -y -loglevel error -f concat -safe 0 -i {OUT}/concat.txt -c copy {OUT}/joined.mp4")
    total=sum(d for _,_,d in ORDER)
    run(f"ffmpeg -y -loglevel error -i {OUT}/joined.mp4 -i {OUT}/bgm.webm -filter_complex \"[1:a]aresample=48000,atrim=0:{total},afade=t=in:d=0.4,afade=t=out:st={total-1.6}:d=1.6,volume=0.6[m];[0:a]volume=1.0[s];[s][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]\" -map 0:v -map \"[a]\" -c:v copy -c:a aac -b:a 192k -movflags +faststart {OUT}/final.tmp.mp4")
    os.replace(f'{OUT}/final.tmp.mp4',f'{OUT}/final.mp4')
    run(f"ffmpeg -y -loglevel error -i {OUT}/final.mp4 -af loudnorm=I=-15:TP=-1.5:LRA=11,aresample=48000 -c:v copy -c:a aac -b:a 192k -movflags +faststart {OUT}/final_ln.tmp.mp4");os.replace(f'{OUT}/final_ln.tmp.mp4',f'{OUT}/final_ln.mp4');print('final',total)
