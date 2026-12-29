"""单个 HTML 试玩页：python3 tools/page.py 输出.html"""
import re,sys,base64,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(R);rd=lambda f:open(f,encoding='utf8').read();J=['vox.js','pat.js','mus.js','snd.js','bead.js','core.js','game.js','shop.js','ui.js','net.js']
need={ord(c) for f in ['index.html','style.css','pat.js','core.js','game.js','shop.js','ui.js','net.js'] for c in rd(f)}|set(range(32,127));css=[]
for m in re.finditer(r'@font-face\s*\{([^}]*)\}',rd('../words/fonts.css')):
    b=m.group(1)
    if "'NW Black'" not in b:continue
    u=re.search(r'unicode-range:([^;}]+)',b);ok=not u
    for part in(u.group(1).split(',') if u else[]):
        a=part.strip().upper().replace('U+','').split('-')
        if any(int(a[0].replace('?','0'),16)<=c<=int(a[-1].replace('?','F'),16) for c in need):ok=True;break
    if ok:css.append(re.sub(r'url\(["\']?(fonts/[^)"\']+)["\']?\)',lambda q:'url(data:font/woff2;base64,'+base64.b64encode(open('../words/'+q.group(1),'rb').read()).decode()+')',m.group(0)))
h=rd('index.html');h=h.replace('<link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="style.css">','<style>'+'\n'.join(css)+rd('style.css')+'</style>')
h=h.replace('<script src="//s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js"></script><script src="bili.js"></script>','<script>window.INL='+__import__('json').dumps({d+'/'+f:'data:image/'+('jpeg' if f[-3:]=='jpg' else 'webp')+';base64,'+base64.b64encode(open(d+'/'+f,'rb').read()).decode() for d in('art','img') for f in os.listdir(d)})+'</script>').replace('<script src="follow.js"></script>','')
h=h.replace('</title>','</title><meta name="claude:search" content="奶蛙拼豆店试玩：竖屏拼豆小游戏。选颜色划过钉板放豆子，盖纸熨平，揭开变成钥匙扣。也能在空白板上自己拼。perler beads, fuse beads, pixel art game.">',1)
for f in J:h=h.replace(f'<script src="{f}"></script>','<script>'+rd(f).replace('</script','<\\/script')+'</script>')
open(sys.argv[1],'w',encoding='utf8').write(h);print(os.path.getsize(sys.argv[1])//1024,'KB 字体',len(css))
