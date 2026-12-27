"""单个 HTML 试玩页：python3 tools/build_page.py 输出.html  只带「吃喝」一包，图、字体、声音全塞进一个文件"""
import os,re,sys,base64,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(R);rd=lambda f:open(f,encoding='utf8').read()
b64=lambda f:base64.b64encode(open(f,'rb').read()).decode()
J=['three.min.js','words.js','vox.js','snd.js','audio.js','mus.js','core.js','face.js','pack3d.js','net.js','game.js']
need={ord(c) for f in ['words.js','core.js','face.js','game.js','net.js','index.html'] for c in rd(f)}|set(range(32,127));css=[]
for m in re.finditer(r'@font-face\s*\{([^}]*)\}',rd('fonts.css')):
    b=m.group(1);u=re.search(r'unicode-range:([^;}]+)',b);ok=not u
    for part in(u.group(1).split(',') if u else[]):
        a=part.strip().replace('U+','').replace('u+','').split('-')
        if any(int(a[0].replace('?','0'),16)<=c<=int(a[-1].replace('?','f'),16) for c in need):ok=True;break
    if ok:css.append(re.sub(r'url\(["\']?(fonts/[^)"\']+)["\']?\)',lambda q:'url(data:font/woff2;base64,'+b64(q.group(1))+')',m.group(0)))
face=rd('face.js');act=set(re.findall(r'\["(\w+)",[.\d]+,',face))|{'i5','m4'}
im={f'art/{a}.webp':'data:image/webp;base64,'+b64(f'art/{a}.webp') for a in act if os.path.exists(f'art/{a}.webp')};im['img/zanshang.jpg']='data:image/jpeg;base64,'+b64('img/zanshang.jpg');im.update({'prop/'+f:'data:image/webp;base64,'+b64('prop/'+f) for f in os.listdir('prop')})
js=lambda s:'<script>'+s.replace('</script','<\\/script')+'</script>'
h=rd('index.html');h=h[:h.index('<script')].replace('<link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="style.css">','<style>'+'\n'.join(css)+rd('style.css')+'</style>')
h+=js('window.INL='+json.dumps(im))+js(rd('a_food.js'))
for f in J:h+=js(rd(f).replace('i.src=u})','i.src=(window.INL&&INL[u])||u})') if f=='face.js' else rd(f))
open(sys.argv[1],'w',encoding='utf8').write(h+'</body></html>');print(os.path.getsize(sys.argv[1])//1024,'KB','字体',len(css),'图',len(im))
