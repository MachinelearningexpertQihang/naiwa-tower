"""试玩网页 → /home/claude/planet_page（图片合进 im.js，字体塞进 css）"""
import os,glob,base64,json,shutil
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));D='/home/claude/planet_page';shutil.rmtree(D,ignore_errors=True);os.makedirs(D);B=lambda f:base64.b64encode(open(f,'rb').read()).decode();R=lambda f:open(f,encoding='utf8').read();W=lambda f,s:open(D+'/'+f,'w',encoding='utf8').write(s)
W('im.js','window.IMG='+json.dumps({os.path.basename(f)[:-5]:'data:image/webp;base64,'+B(f) for f in glob.glob('img/*.webp')}))
c=R('style.css')
for f in('yzb','yzs'):c=c.replace(f'url({f}.woff)',f'url(data:font/woff;base64,{B(f+".woff")})')
c=c.replace('url(img/neb0.webp)','url(data:image/webp;base64,'+B('img/neb0.webp')+')');assert 'url(img' not in c;W('style.css',c);v=R('view.js');a='"img/"+k+".webp"';assert v.count(a)==1;W('view.js',v.replace(a,'IMG[k]'));W('index.html',R('index.html').replace('<script src="num.js">','<script src="im.js"></script><script src="num.js">'))
for f in('num.js','glyph.js','sx.js','snd.js','game.js'):shutil.copy(f,D)
print({f:os.path.getsize(D+'/'+f)>>10 for f in os.listdir(D)})
