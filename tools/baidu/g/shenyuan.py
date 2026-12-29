import os,re,glob,base64,cv2,numpy as np,json
from concurrent.futures import ThreadPoolExecutor as PP
def pre(s):
    """图：不透明的出 jpg；带透明的拆成 jpg + 一张只有透明度的 png，进游戏时合起来（整张 png 要 200MB）。曲子：js 里解出来放成 mp3"""
    J=[1,78,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,0x111111,cv2.IMWRITE_JPEG_OPTIMIZE,1]
    def one(f):
        a=cv2.imread(f,-1);n=os.path.basename(f)[:-5];o=f[:-5]+'.jpg';al=a.shape[2]==4 and a[...,3].min()<250
        if al:
            A=a[...,3];c=a[...,:3].copy()
            # 全透明的地方颜色没用，填成边上的颜色，压得小、边也不脏
            m=(A>0).astype(np.float32);w=cv2.GaussianBlur(m,(0,0),6);b=cv2.GaussianBlur(c.astype(np.float32)*m[...,None],(0,0),6)/np.maximum(w,1e-3)[...,None];c=np.where(m[...,None]>0,c,np.clip(b,0,255)).astype(np.uint8)
            cv2.imwrite(o,c,J)
            from PIL import Image
            Image.merge('LA',(Image.new('L',(A.shape[1],A.shape[0]),0),Image.fromarray(A))).save(f[:-5]+'_m.png',optimize=True)
        else:cv2.imwrite(o,a[...,:3],[1,80 if n[-2:]=='_n' else 74,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,0x111111 if n[-2:]=='_n' else 0x221111,cv2.IMWRITE_JPEG_OPTIMIZE,1])
        os.remove(f);return n if al else None
    with PP(2) as p:s.AA=sorted(x for x in p.map(one,glob.glob(s.D+'/a/*.webp')) if x)
    for f in glob.glob(s.D+'/mus/*.js'):
        t=open(f).read();i=t.index("='")+2;n=os.path.basename(f)[:-3];open(f'{s.D}/mus/{n}.mp3','wb').write(base64.b64decode(t[i:t.rindex("'")]));os.remove(f);s.F.pop(f'mus/{n}.js',None)
def go(s):
    s.ori='landscape';N='net.js';G='gfx.js'
    s.cut(N,"const CL={st:'off'","const land=","const CL={init(){},async up(){},async sc(){for(const b of[1,2,3]){const v=Math.max(0,Math.floor(RK[b].v()));if(v>0)BX.submitScore({board:b,score:v})}}};\ndocument.addEventListener('visibilitychange',()=>{if(document.hidden)save()});addEventListener('pagehide',save);\n")
    s.cut(N,'const CX={h(t)','const CL=','');s.cut(N,'const land=','\n','const land=()=>{};')
    s.cut(N,'const nav=r=>','dot=()=>','const ')
    s.sub(N,"+r('cl','cloud','云存档',CL.say())+r('up','home','群星工作室','去主页看看')+r('zan','heart','赞赏','请奶蛙喝奶')",'')
    s.sub(N,"r('rk','rank','排行榜','看看别人')","r('rk','rank','高手榜','谁下得最深')");s.sub(N,',rk:()=>rank(),zan,',',rk:()=>rank(),')
    s.cut(N,",cl(){CL.last=''","})[e.dataset.m]",'');s.cut(N,'function zan(){','let RB=1','')
    s.sub(N,"page('排行榜'","page('高手榜'")
    t=s.F[N];i=t.index("if(!window.");j=t.index("return}",i)+7;assert 'getRankList' in t[i:j],t[i:j][:200];s.F[N]=t[:i]+t[j:]
    s.cut(N,'const gate=','\n','const gate=(i,go,no)=>go();');s.sub(N,'还没有人上榜，你来当第一。','这儿还空着。')
    s.cut(N,'const LET=[','const f=(...a)','const LET=['+json.dumps(dict(id='b1',d='开张',t='坑边',b='镇上每个人都少一样东西，没人提这事，你自己看。<br><br>坑很深，十层，八十六间。左边按住拖是走，推轻一点就是蹑手蹑脚。右边是跳，还有一个伸手，亮了就能按。底下有一条细细的体力，跑久了会累，站一站就回来。<br><br>往上爬太急会难受，找个烛火歇一会儿就好。有些东西靠耳朵，有些靠光，有些你一动它就动。都不用打。<br><br>路上有画，捡齐了，最后会多走一间。<br><br>走到哪儿都记着，下次接着走。'),ensure_ascii=False)+'];\n') if 'const LET=[' in s.F[N] else None
    # 曲子和图
    s.cut('snd.js','const raw=async n=>','const dec=b=>',"const raw=n=>AUF('mus/'+n+'.mp3');\n");s.sub('snd.js',"window.ML||await fetch('mus/len.json').then(r=>r.json())",'window.ML')
    s.cut('snd.js','const a=atob(__PV[k])','s=A.createBufferSource()','const u=await A.decodeAudioData(await AUF(__PV[k])),')
    s.cut(G,"const PC={};async function bag","async function load0",'')
    s.cut(G,'async function load0(s){','\n',"""const AA=new Set(window.ALP),one=u=>new Promise((k,e)=>{const i=new Image();i.onload=()=>k(i);i.onerror=()=>e(u);i.src=u});
/* 带透明的图拆成两张存：颜色一张、透明度一张，这里合起来 */async function load0(s){const f=AP+s;if(!AA.has(s))return one(f+'.jpg');const[a,m]=await Promise.all([one(f+'.jpg'),one(f+'_m.png')]),c=document.createElement('canvas');c.width=a.width;c.height=a.height;const g=c.getContext('2d');g.drawImage(a,0,0);g.globalCompositeOperation='destination-in';g.drawImage(m,0,0);return c}""")
    s.sub(G,"await(window.PJ?PJ:fetch(AP+'props.json').then(r=>r.json()))",'PJ');s.rx('game.js',r"await\(window\.RJ\?RJ:fetch\('rooms\.json'\)\.then\(r=>r\.json\(\)\)\)",'RJ')
    s.F['data.js']+='window.ALP='+json.dumps(s.AA)+';';s.sub('index.html','url(a/title.webp)','url(a/title.jpg)');s.sub(N,'--bg:url(a/far${FB[i]}.webp)','--bg:url(${"a/far"+FB[i]+".jpg"})')
    h=s.F['index.html'];h=re.sub(r'\.zn[^{}]*\{[^}]*\}|#bz[^{}]*\{[^}]*\}','',h);s.F['index.html']=h
    s.F['net.js']+='''\n/* 切到后台就把声音停住，回来接着响 */(function(){})();'''
    s.F['hush.js']='''(function(){var AC=window.AudioContext||window.webkitAudioContext,ax=null;if(AC)window.AudioContext=function(o){ax=o?new AC(o):new AC();return ax};document.addEventListener("visibilitychange",function(){if(!ax)return;try{var p=document.hidden?ax.suspend():ax.resume();p&&p.catch&&p.catch(function(){})}catch(e){}})})();'''
    s.F['index.html']=s.F['index.html'].replace('<script src="data.js">','<script src="hush.js"></script><script src="data.js">',1)
    s.bx('''window.BX=BXM("wa-top",b=>{const N=["不回头的阿九","坑边的老蛙","染布婆婆","点灯的","背绳子的","采菌子的双胞胎","只剩一只鞋的","唱歌走调的","找妹妹的","数台阶的","画地图的","不怕黑的小满","卖风铃的","睡在吊桶里的","胆小的大个子","半路折回来的","捡贝壳的","丢了影子的","第一次来的","看热闹的"],S=b===1?[86,81,73,65,61,57,52,48,43,39,35,31,26,22,18,14,10,7,4,2]:b===2?[2710,2964,3180,3355,3602,3911,4230,4588,4920,5333,5802,6340,6911,7520,8233,9010,9900,11020,12600,15100].map(v=>1e6-v):[7,7,6,6,5,5,5,4,4,4,3,3,3,2,2,2,1,1,1,1];return N.map((n,i)=>[n,S[i]])});''',N)
    s.allow=[]
