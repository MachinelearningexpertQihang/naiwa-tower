"""打成一个能直接打开的网页：python3 build_page.py 输出.html"""
import base64,glob,json,os,re,sys
H=os.path.dirname(os.path.abspath(__file__))+'/..';r=lambda f:open(H+'/'+f,encoding='utf8').read()
A={os.path.basename(f)[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(H+'/a/*.webp'))}
t=r('index.html').replace('url(a/title.webp)','url('+A.pop('title')+')')
M={os.path.basename(f)[:-4]:'data:audio/mpeg;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(H+'/mus/*.mp3'))}
d='<script>window.MU='+json.dumps(M)+';window.ML='+r('mus/len.json')+';window.AS='+json.dumps(A)+';window.PJ='+r('a/props.json')+';window.RJ='+r('rooms.json')+'</script>'
t=re.sub(r'<script src="([^"]+)"></script>',lambda m:(d if m[1]=='gfx.js' else '')+'<script>'+r(m[1]).replace('</script','<\\/script')+'</script>',t)
open(sys.argv[1],'w',encoding='utf8').write(t);print(len(t)//1024,'KB')
