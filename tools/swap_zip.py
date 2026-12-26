"""只换改过的文件，从旧包打新包：python3 tools/swap_zip.py 旧包 新包 源码目录（旧包里没有对应源码的文件原样留着）"""
import zipfile,os,sys
a,b,d=sys.argv[1:]
with zipfile.ZipFile(a) as x,zipfile.ZipFile(b,'w',zipfile.ZIP_DEFLATED) as z:
    for f in x.namelist():
        if f.endswith('/'):continue
        q=os.path.join(d,f);o=x.read(f);n=open(q,'rb').read() if os.path.exists(q) and f.endswith(('.js','.html','.css')) and f!='fonts.css' else o;z.writestr(f,n)
        if n!=o:print(' 换',f)
print(b,os.path.getsize(b)>>10,'KB')
