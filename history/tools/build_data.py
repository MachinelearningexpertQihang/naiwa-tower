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
TR={}
for k,v in {'伊斯坦布尔与色雷斯':'Istanbul Edirne Kirklareli Tekirdag Kocaeli Yalova','安纳托利亚西部':'Çanakkale Bursa Balikesir Izmir Aydin Mugla Antalya Bilecik Kütahya Manisa Denizli Burdur Usak Sakarya Isparta Afyonkarahisar Düzce Bolu Eskisehir','安纳托利亚中部':'Mersin Adana Ankara Çankiri Karabük Konya Karaman Nigde Kayseri Aksaray Nevsehir Yozgat Kirsehir Kinkkale Osmaniye Çorum Amasya Tokat Sivas Kastamonu Bartın Zinguldak Sinop'}.items():
    for q in v.split():TR[q]=k
TK={'GRC':'希腊','BGR':'保加利亚与西巴尔干','SRB':'保加利亚与西巴尔干','KOS':'保加利亚与西巴尔干','MKD':'保加利亚与西巴尔干','ALB':'保加利亚与西巴尔干','MNE':'保加利亚与西巴尔干','BIH':'保加利亚与西巴尔干','HUN':'匈牙利','ROU':'瓦拉几亚与摩尔多瓦','MDA':'瓦拉几亚与摩尔多瓦','SYR':'叙利亚与黎巴嫩','LBN':'叙利亚与黎巴嫩','PSX':'巴勒斯坦与约旦','ISR':'巴勒斯坦与约旦','JOR':'巴勒斯坦与约旦','IRQ':'伊拉克','EGY':'埃及'}
IN={}
for k,v in {'恒河上游':'Uttar_Pradesh Uttarakhand Delhi Haryana','比哈尔':'Bihar Jharkhand','孟加拉':'West_Bengal Assam Meghalaya Tripura Nagaland Manipur Mizoram','旁遮普与西北':'Punjab Himachal_Pradesh Chandigarh K.P. F.A.T.A. F.C.T.','克什米尔':'Jammu_and_Kashmir Ladakh Northern_Areas Azad_Kashmir Kashmir','信德与俾路支':'Sind Baluchistan','拉贾斯坦':'Rajasthan','古吉拉特':'Gujarat Dadra_and_Nagar_Haveli_and_Daman_and_Diu','中印度':'Madhya_Pradesh Chhattisgarh','德干':'Maharashtra Telangana Goa','奥里萨':'Odisha','南印度':'Andhra_Pradesh Karnataka Kerala Tamil_Nadu Puducherry'}.items():
    for q in v.split():IN[q.replace('_',' ')]=k
def many(fn,minA,cut=None):
    o={}
    for F in ne['features']:
        p=F['properties'];k=fn(p['adm0_a3'],p['name'])
        if k:o.setdefault(k,[]).append(shape(F['geometry']).buffer(.0005))
    o={k:unary_union(v) for k,v in o.items()}
    if cut is not None:o={k:g.difference(cut) for k,g in o.items()}
    return {k:MultiPolygon([p for p in polys(g) if p.area>minA]) for k,g in o.items()}
CHN=china()
# 印度地图：中国一侧以 china.json 的国界为准（藏南、阿克赛钦都画在中国），直接从印度各区里减掉，也不画“阿鲁纳恰尔”
MAPS={'cn':(CHN,albers(25,47,36,104),.0011),
 'jp':(adm('JPN',g(JP,'region'),.012),albers(28,42,36,136),.0007),
 'fr':(adm('FRA',g(FR,'region'),.01),albers(43,50,46.5,2.5),.0007),
 'de':(adm('DEU',g(DE,'name'),.006),albers(48,54,51,10.5),.0005),
 'us':(adm('USA',g(US,'name'),.05),albers(29.5,45.5,38,-96),.0022),
 'tr':(many(lambda a,n:TR.get(n,'安纳托利亚东部与黑海') if a=='TUR' else '汉志' if a=='SAU' and n in('Tabuk','Al Madinah','Makkah') else TK.get(a),.05),albers(27,44,36,33),.0016),
 'in':(many(lambda a,n:IN.get(n) if a in('IND','PAK','KAS') else '孟加拉' if a=='BGD' else None,.05,unary_union(list(CHN.values())).buffer(.02)),albers(12,32,22,80),.0016)}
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
NMS={}
for b in open('tools/names.txt',encoding='utf8').read().split('@')[1:]:
    h,*r=(b.strip()+'\n').split('\n');h,_,base=h.partition(' <');c,y,t=h.split(' ',2);d=dict(NMS[c,int(base)][1]) if base else {};d.update(x.split('=') for x in ' '.join(r).split());NMS[c,int(y)]=(t,d)
MOD=dict(x.split('=') for x in open('tools/modern.txt',encoding='utf8').read().split())
MORE={}
for l in open('tools/more.txt',encoding='utf8').read().strip().split('\n'):
    q=l.split('|');c,y=q[0].split();assert len(q)==4,l;MORE[c,int(y)]=q[1:]
PH={}
for l in open('tools/phase.txt',encoding='utf8').read().strip().split('\n'):
    c,*q=l.split();PH.update({(c,int(a)):b for a,b in zip(q[::2],q[1::2])})
ERA={}
for b in open('tools/eras.txt',encoding='utf8').read().split('@')[1:]:
    h,*r=b.strip().split('\n');ERA[h]=[(lambda q:[q[0],int(q[1]),int(q[2]),q[3]])(x.split('|')) for x in r]
T={}
for c in MAPS:
    T[c]=[];ks=list(OUT[c]['r'])
    for y in open(f'tools/{c}.txt',encoding='utf8').read().split('@')[1:]:
        L=y.strip().split('\n');h=L[0].split('|');e=[]
        for l in L[1:]:
            q=l.split('|');rs=q[0].split()
            for r in rs:assert r in ks,(c,h[0],r)
            e.append([[ks.index(r) for r in rs],q[1],None if q[2]=='?' else int(q[2]),q[3],q[4],q[5],q[6]]+([1] if len(q)>7 else []))
        t0,d=NMS[c,int(h[0])]
        if c in('tr','in'):d={ks[r]:(ks[r]+'/'+ks[r] if q[1]=='史书没细写' or i else q[1]+'/'+MOD.get(q[1],q[1])) for q in e for i,r in enumerate(q[0])}
        assert sorted(r for q in e for r in q[0])==list(range(len(ks))),(c,h[0],'地区重复或漏了')
        assert set(d)==set(ks),(c,h[0],set(ks)^set(d))
        T[c].append({'f':PH[c,int(h[0])],'x':MORE[c,int(h[0])],'p':t0,'m':[d[k].split('/') for k in ks],'y':int(h[0]),'n':h[1],'d':h[2],'t':h[3],'e':e})
open('data.js','w',encoding='utf8').write('/* 由 tools/build_data.py 生成，史料改 tools/*.txt */\nconst MAP='+json.dumps(OUT,ensure_ascii=False,separators=(',',':'))+';\nconst ERA='+json.dumps(ERA,ensure_ascii=False,separators=(',',':'))+';\nconst HIS='+json.dumps(T,ensure_ascii=False,separators=(',',':'))+';\n')
print('data.js',os.path.getsize('data.js')//1024,'KB，条目',sum(len(y['e']) for t in T.values() for y in t),'年份',sum(len(t) for t in T.values()))
# 地图源：echarts@4.9.0 的 map/json/china.json（Apache-2.0）；其他国家 Natural Earth 10m admin-1（公有领域）
