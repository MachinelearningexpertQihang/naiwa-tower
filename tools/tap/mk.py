#!/usr/bin/env python3
"""233 乐园 / TapTap 包（H5，激励视频广告）：python3 mk.py tap|233|both 游戏 …
从最新的 B站 包转，规则借小红书（tools/xhs）和百度（tools/baidu）那两套；广告接在哪、给什么写在 g/游戏.js
TapTap：排行榜编号填在包里的 tap_cfg.js（开发者后台建榜后填），云存档整份上云；广告 H5 不用填广告位
233：榜只记自己（有百度规则的用高手榜），广告走官方 H5 广告 SDK；没有内购"""
import os,re,sys,json,glob,zipfile,shutil
H=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.dirname(H)+'/xhs')
import importlib.util
sp=importlib.util.spec_from_file_location('xmk',os.path.dirname(H)+'/xhs/mk.py');X=importlib.util.module_from_spec(sp);sp.loader.exec_module(X);B=X.B;ROOT=X.ROOT
CK=[1];NAME=dict(json.load(open(H+'/names.json',encoding='utf8')))
MAX=58<<20
def text(s,p):
    W={'tap':'登录 TapTap ','233':'联网'}[p]
    for f in s.F:
        t=s.F[f]
        for a,b in X.TX:t=re.sub(a,b,t)
        if s.g in X.OLD:
            for a,b in X.TO:t=re.sub(a,b,t)
        t=t.replace('更新小红书 App ',W).replace('小红书搜「','搜「').replace('在小红书','').replace('更新一下小红书','更新一下手机系统').replace('小红书','')
        t=re.sub(r'''\+r\((['"])x[zn]\1(?:,(['"]).*?\2)+\)''','',t)
        t=re.sub(r'<button[^<>]*\bdata-x[zn]\b[^<>]*>(?:<span[^<>]*>)?[^<>]*(?:</span>)?</button>','',t)
        s.F[f]=t
def run(g,p):
    s=B.Pk(g);s.ori='portrait';s.p=p;ns={'XH':os.path.dirname(H)+'/xhs'};xp=f'{X.H}/g/{g}.py';bp=f'{B.H}/g/{g}.py'
    local=p=='233' and os.path.exists(bp) and g not in('shenyuan','planet','treexian','adventure')
    if local:src=open(bp,encoding='utf8').read()
    else:
        X.HOOK(s);src=open(xp if os.path.exists(xp) else bp,encoding='utf8').read()
        for a,b in getattr(s,'edit',[]):assert a in src,('规则里没有',a);src=src.replace(a,b)
    exec(src,ns)
    if g=='shenyuan':ns['KQ']={k:(min(1,v[0]*1.55),v[1]+14,min(90,v[2]+14)) for k,v in ns['KQ'].items()};ns['MK']=32
    ns.get('pre',lambda s:0)(s);X.generic(s);ns['go'](s)
    if not local:getattr(s,'after',lambda:0)()
    if g=='shenyuan':ns['xhs'](s)
    elif not local and 'xhs' in ns and g!='judge':ns['xhs'](s)
    if p=='233' and g=='treexian':
        m=re.search(r"s\.bx\('''(.*?)''','([\w./]+)'\)",open(bp,encoding='utf8').read(),re.S);s.bx(m[1],m[2]) if hasattr(s,'bx') and not isinstance(getattr(s,'bx0',0),int) else B.bx(s,m[1],m[2])
    if g=='zhua':
        G=next(f for f in s.F if f.startswith('game.'));t=s.F[G];a='$("mRevive").onclick=()=>{closeModal();doRevive(kind)}';assert t.count(a)==1;t=t.replace(a,'IAA233.bindBtn($("mRevive"),()=>{closeModal();doRevive(kind)})').replace('每关有一次免费复活机会','每关有一次复活机会').replace('记得在 Toy 里玩，登录后进度跟着账号走，换手机也不会丢。','');s.F[G]=t
        s.F['xin1.js']='';h=s.F['index.html'];h=re.sub(r'(id="(?:supportBtn|teaBtn)") data-x[zn]',r'\1 style="display:none!important"',h);s.F['index.html']=h
    if g=='gates':s.F['mail.js']=s.F['mail.js'].replace('点个关注、分享给朋友','分享给朋友')
    text(s,p)
    for f in('xbx.js',):
        s.F.pop(f,None);q=f'{s.D}/{f}';os.path.exists(q) and os.remove(q);s.F['index.html']=re.sub(r'<script src="xbx\.js"></script>','',s.F['index.html'])
    X.noinline(s)
    # 太大的才压
    raw=sum(os.path.getsize(os.path.join(r,f)) for r,_,q in os.walk(s.D) for f in q)
    if raw>95<<20 and g!='shenyuan':
        o=dict(ns.get('SH') or {});o['a']=[(a,56,32000,n) for a,k,r,n in o.get('a',[])];o['i']=[(a,.9,80,30000) for a,*_ in o.get('i',[])];print('  压一压',raw>>20,'MB');X.shrink(s,o)
    # 自己的一层
    s.F['tbx.js']=f'window.TPF="{p}";window.TKEY="{g}";\n'+open(H+'/tbx.js',encoding='utf8').read()
    s.F['ad.js']=open(H+'/ad.js',encoding='utf8').read()
    hook=f'{H}/g/{g}.js';s.F['adc.js']=open(hook,encoding='utf8').read() if os.path.exists(hook) else 'window.ADC={};'
    pre='<script src="tbx.js"></script><script src="ad.js"></script>'
    if p=='tap':
        s.F['tap_cfg.js']='/* 开发者后台建好排行榜，把编号填进引号里：左边是游戏里的榜号，加 w 是周榜、加 d 是日榜。不填就只记自己的成绩 */\nwindow.TAP_LB={"1":"","2":"","3":"","4":"","5":""};\n/* H5 小游戏的激励视频不用填；后台给了广告位编号再填 */\nwindow.TAP_AD={"portrait":"","landscape":""};\n'
        s.F['tapcloud.js']=open(H+'/tapcloud.js',encoding='utf8').read().replace('奶蛙工作室 · 游戏进度','游戏进度');pre='<script src="tap_cfg.js"></script><script src="tapcloud.js"></script>'+pre
    h=s.F['index.html'];i=h.index('<script');h=h[:i]+pre+h[i:];k=h.rindex('</body>');h=h[:k]+'<script src="adc.js"></script>'+h[k:];s.F['index.html']=h
    if s.g=='tennis' and local:pass
    X.finish(s);s.F['xsafe.js']=s.F['xsafe.js'].replace('window.xhs&&window.xhs.miniTool','null')
    if p=='233':h=s.F['index.html'];k=h.rindex('</body>');s.F['index.html']=h[:k]+'<script async src="https://cdn.233xyx.com/h5ad/metah5ad_v1.min.js"></script>'+h[k:]
    if g=='yongzhe':
        for f in('src/c2_flow.js','src/main.js'):s.F[f]=s.F[f].replace('(k.startsWith("bg_")?".jpg":".webp")','".webp"').replace('"assets/map/"+k+".jpg"','"assets/map/"+k+".webp"').replace('assets/hd/sea.jpg','assets/hd/sea.webp')
    if g=='pai':
        t=s.F['game.js'];assert '$("#tZs").onclick=sponsor;' in t;s.F['game.js']=t.replace('$("#tZs").onclick=sponsor;','')
    if g in('hajimi','coudaqian'):# 游戏里有个函数也叫 tap，会把 TapTap 的接口盖掉
        for f in('game.js','core.js','ui.js'):
            if f in s.F:t=re.sub(r'''(?<=[{,])tap(?=,)''','tap:tap_',s.F[f]);s.F[f]=re.sub(r'''(?<![\w.$"'`\-#])tap(?=\()''','tap_',t)
    # 别的平台留下的话和按钮，最后再扫一遍
    for f in s.F:
        t=s.F[f]
        for x,y in((r'\[\["xz","赞赏"\],\["xn","发笔记"\]\]','[]'),(r'\["xz_","赞赏","tea"\],\["xn_","发笔记","home"\],',''),(r'记得在 Toy 里玩，登录后进度跟着账号走，换手机也不会丢。','进度自动保存，关掉再开接着玩。'),(r'有什么想说的，私信 「乔乔的异想大陆」就好。',''),(r'私信发给 「乔乔的异想大陆」，','发给我们的客服，'),(r'<p>作者大大做游戏不易，觉得好玩可以请他喝杯奶茶</p>',''),(r'(id="mTip")',r'\1 style="display:none"'),(r'赞赏弹窗加了作者的话；',''),(r'全服排行榜要在 Toy 里打开才能看到','全服排行榜要联网才能看到'),(r'bilibilitoy\\\.com','example\\.invalid'),(r'\|(?:BiliApp|baiduboxapp)(?=[|/)])|(?<=/)BiliApp\|',''),(r'BiliApp\\/','nwapp\\\\/')):t=re.sub(x,y,t)
        s.F[f]=t
    B.fix(s);bad=X.write(s);out(s,p,bad)
def out(s,p,bad):
    d=f'{ROOT}/naiwa 11-20{"taptap" if p=="tap" else "233"}';os.makedirs(d,exist_ok=True);o=f'{d}/{NAME[s.g][0]}-{"taptap" if p=="tap" else "233"}-v{s.ver}.zip'
    if os.path.exists(o):os.remove(o)
    n=raw=0;h=s.F['index.html']
    with zipfile.ZipFile(o,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for r,ds,q in os.walk(s.D):
            ds.sort()
            for f in sorted(q):
                a=os.path.join(r,f);k=os.path.relpath(a,s.D);assert k.isascii(),k;z.write(a,k);n+=1;raw+=os.path.getsize(a)
    L=[]
    for w,f,c in bad:
        if w in('联网','外链','跳转','剪贴板','全屏','下载','iframe','eval','内联事件','陀螺仪','字 百度'):
            if f in('tbx.js','ad.js') or w!='外链' or '233xyx' in c:continue
        if w=='字 TapTap' and p=='tap':continue
        if f in('tap_cfg.js',):continue
        L.append((w,f,c))
    for t in('小红书','data-xz','data-xn'):
        for f,x in s.F.items():
            for m in list(re.finditer(t,x))[:3]:
                if '[data-x' not in x[m.start()-2:m.end()]:L.append((t,f,x[max(0,m.start()-40):m.end()+30].replace('\n',' ')))
    q=set()
    for b in L:
        if (b[0],b[2][:50]) not in q:
            q.add((b[0],b[2][:50]));len(q)<16 and print('  !!',*b)
    sz=os.path.getsize(o);print('✗ 太大' if sz>MAX else '✓',p,s.g,s.ver,f'{sz/1048576:.1f}MB {n} 个文件，要看的 {len(q)}',flush=True)
if __name__=='__main__':
    P=['tap','233'] if sys.argv[1]=='both' else [sys.argv[1]]
    for g in(sys.argv[2:] or list(NAME)):
        for p in P:
            try:run(g,p)
            except BaseException as e:__import__('traceback').print_exc();print('✗',p,g,type(e).__name__,str(e)[:300],flush=True)
