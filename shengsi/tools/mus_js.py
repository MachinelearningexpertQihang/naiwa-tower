"""assets/mus/*.mp3 → *.js（B站 里 fetch 不到本地 mp3，只能用 script 标签带进来）"""
import glob,base64,os,json
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));T=0
for f in sorted(glob.glob('assets/mus/*.len')):
    n=os.path.basename(f)[:-4];b=lambda p:base64.b64encode(open(p,'rb').read()).decode() if os.path.exists(p) else '';o=f'assets/mus/{n}.js'
    open(o,'w').write(f'(window.__M=window.__M||{{}}).{n}=["{b(f"assets/mus/{n}.mp3")}","{b(f"assets/mus/{n}_x.mp3")}",{json.load(open(f))}];');T+=os.path.getsize(o)
print(len(glob.glob('assets/mus/*.js')),'首',T//1024,'KB')
