"""史料 txt + 地图 → data.js。用法 python3 tools/build_data.py（地图源在 /tmp/geo，见文末说明）"""
import json,glob,math,os,re
from shapely.geometry import shape,Polygon,MultiPolygon
from shapely.ops import unary_union
import shapely
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));G='/tmp/geo/'
def albers(p1,p2,p0,l0):
    r=math.radians;a,b,c,l=r(p1),r(p2),r(p0),r(l0);n=(math.sin(a)+math.sin(b))/2;C=math.cos(a)**2+2*n*math.sin(a);q=lambda f:math.sqrt(C-2*n*math.sin(f))/n;r0=q(c)
    def f(x,y):
        t=n*(r(x)-l);d=q(r(y));return d*math.sin(t),-(r0-d*math.cos(t))
    return f
def decode(s,off):
    out=[];px,py=off
    for i in range(0,len(s),2):
        x=ord(s[i])-64;y=ord(s[i+1])-64;x=(x>>1)^(-(x&1));y=(y>>1)^(-(y&1));x+=px;y+=py;px,py=x,y;out.append((x/1024,y/1024))
    return out
def polys(g):return [g] if g.geom_type=='Polygon' else [p for p in getattr(g,'geoms',[]) if p.geom_type=='Polygon']
def proj(g,f):return MultiPolygon([Polygon([f(*c[:2]) for c in p.exterior.coords]) for p in polys(g)])
def china():
    d=json.load(open(glob.glob(G+'x_echarts*/package/map/json/china.json')[0]));o={}
    for F in d['features']:
        g=F['geometry'];cs=g['coordinates'];of=g['encodeOffsets'];ps=[]
        if g['type']=='Polygon':cs=[cs];of=[of]
        for c,q in zip(cs,of):ps.append(Polygon(decode(c[0],q[0])).buffer(0))
        o[F['properties']['name']]=unary_union(ps)
    return o
ne=json.load(open(G+'adm1.json'))
def adm(code,key,minA):
    o={}
    for F in ne['features']:
        p=F['properties']
        if p['adm0_a3']!=code:continue
        k=key(p)
        if k:o.setdefault(k,[]).append(shape(F['geometry']).buffer(0))
    o={k:unary_union(v) for k,v in o.items()}
    if code=='JPN':o={k:g if k=='冲绳' else unary_union([p for p in polys(g) if p.centroid.y>30 and p.centroid.x<147]) for k,g in o.items()}
    return {k:MultiPolygon([p for p in polys(g) if p.area>minA]) for k,g in o.items()}
JP={'Hokkaido':'北海道','Tohoku':'东北','Kanto':'关东','Chubu':'中部','Kinki':'近畿','Chugoku':'山阳山阴','Shikoku':'四国','Kyushu':'九州','Okinawa':'冲绳'}
FR={'Provence-Alpes-Côte-d\'Azur':'普罗旺斯','Île-de-France':'法兰西岛','Occitanie':'奥克西塔尼','Nouvelle-Aquitaine':'新阿基坦','Auvergne-Rhône-Alpes':'奥弗涅罗讷','Bourgogne-Franche-Comté':'勃艮第','Grand Est':'大东部','Hauts-de-France':'上法兰西','Normandie':'诺曼底','Bretagne':'布列塔尼','Pays de la Loire':'卢瓦尔','Centre-Val de Loire':'中央卢瓦尔','Corse':'科西嘉'}
DE={'Sachsen':'萨克森','Bayern':'巴伐利亚','Rheinland-Pfalz':'莱法萨尔','Saarland':'莱法萨尔','Schleswig-Holstein':'石荷汉堡','Hamburg':'石荷汉堡','Niedersachsen':'下萨克森不来梅','Bremen':'下萨克森不来梅','Nordrhein-Westfalen':'北威州','Baden-Württemberg':'巴登符腾堡','Hessen':'黑森','Thüringen':'图林根','Sachsen-Anhalt':'萨克森-安哈尔特','Brandenburg':'勃兰登堡柏林','Berlin':'勃兰登堡柏林','Mecklenburg-Vorpommern':'梅克伦堡'}
US={}
for k,v in {'新英格兰':'Maine New_Hampshire Vermont Massachusetts Rhode_Island Connecticut','中部海岸':'New_York New_Jersey Pennsylvania Delaware Maryland District_of_Columbia','东南沿海':'Virginia West_Virginia North_Carolina South_Carolina Georgia Florida','南方腹地':'Kentucky Tennessee Alabama Mississippi Louisiana Arkansas','中西部':'Ohio Michigan Indiana Illinois Wisconsin Minnesota Iowa Missouri','大平原':'North_Dakota South_Dakota Nebraska Kansas Oklahoma','西南':'Texas New_Mexico Arizona','落基山':'Montana Idaho Wyoming Colorado Utah Nevada','太平洋沿岸':'Washington Oregon California'}.items():
    for s in v.split():US[s.replace('_',' ')]=v and k
miss=set()
def g(m,f):
    def q(p):
        k=m.get(p[f]);
        if not k:miss.add(p[f])
        return k
    return q
MAPS={'cn':(china(),albers(25,47,36,104),.0011),
 'jp':(adm('JPN',g(JP,'region'),.012),albers(28,42,36,136),.0007),
 'fr':(adm('FRA',g(FR,'region'),.01),albers(43,50,46.5,2.5),.0007),
 'de':(adm('DEU',g(DE,'name'),.006),albers(48,54,51,10.5),.0005),
 'us':(adm('USA',g(US,'name'),.05),albers(29.5,45.5,38,-96),.0022)}
print('没用上的地区',miss)
OUT={}
for c,(m,f,tol) in MAPS.items():
    ks=list(m);gs=[proj(m[k],f) for k in ks]
    if c=='jp':# 冲绳挪近一点，画在右下小框里
        i=ks.index('冲绳');a=gs[i].bounds;B=unary_union([x for j,x in enumerate(gs) if j!=i]).bounds;z=(B[2]-B[0])*.26/(a[2]-a[0]);gs[i]=shapely.transform(gs[i],lambda p:(p-[a[2],a[3]])*z+[B[2],B[3]-(B[3]-B[1])*.02])
    if tol:gs=list(shapely.coverage_simplify([shapely.make_valid(x) for x in gs],tol)) 
    b=unary_union(gs).bounds;W=1000;s=W/(b[2]-b[0]);H=(b[3]-b[1])*s
    R={}
    for k,x in zip(ks,gs):
        ps=sorted(polys(x),key=lambda p:-p.area);d=''
        for i,p in enumerate(ps):
            if i and p.area*s*s<14:continue
            pt=[(round((X-b[0])*s,1),round((Y-b[1])*s,1)) for X,Y in p.exterior.coords[:-1]];d+='M'+'L'.join('%g,%g'%q for q in pt)+'Z'
        q=ps[0].representative_point() if not ps[0].contains(ps[0].centroid) else ps[0].centroid;R[k]=[d,round((q.x-b[0])*s),round((q.y-b[1])*s),round(math.sqrt(ps[0].area)*s)]
    OUT[c]={'w':W,'h':round(H),'r':R};print(c,len(R),'高',round(H),'字节',sum(len(v[0]) for v in R.values()))
T={}
for c in MAPS:
    T[c]=[];ks=list(OUT[c]['r'])
    for y in open(f'tools/{c}.txt',encoding='utf8').read().split('@')[1:]:
        L=y.strip().split('\n');h=L[0].split('|');e=[]
        for l in L[1:]:
            q=l.split('|');rs=q[0].split()
            for r in rs:assert r in ks,(c,h[0],r)
            e.append([[ks.index(r) for r in rs],q[1],None if q[2]=='?' else int(q[2]),q[3],q[4],q[5],q[6]]+([1] if len(q)>7 else []))
        T[c].append({'y':int(h[0]),'n':h[1],'d':h[2],'t':h[3],'e':e})
open('data.js','w',encoding='utf8').write('/* 由 tools/build_data.py 生成，史料改 tools/*.txt */\nconst MAP='+json.dumps(OUT,ensure_ascii=False,separators=(',',':'))+';\nconst HIS='+json.dumps(T,ensure_ascii=False,separators=(',',':'))+';\n')
print('data.js',os.path.getsize('data.js')//1024,'KB，条目',sum(len(y['e']) for t in T.values() for y in t),'年份',sum(len(t) for t in T.values()))
# 地图源：echarts@4.9.0 的 map/json/china.json（Apache-2.0）；其他国家 Natural Earth 10m admin-1（公有领域）
