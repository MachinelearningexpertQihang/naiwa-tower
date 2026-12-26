"""衣服帽子：减面（近、远两档）、暗部烘到顶点、骨骼权重抄奶蛙最近的点 → rider.js"""
import sys,os,base64,json;sys.path.insert(0,'/tmp/bl')
import bpy,numpy as np
from scipy.spatial import cKDTree
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));z=np.load('/tmp/rider_hi.npz')
if not os.path.exists('/tmp/frog_hi.npz'):os.system('python3 '+HERE+'/../tennis/tools/frog.py')
fz=np.load('/tmp/frog_hi.npz');s=open(HERE+'/../tennis/frogmesh.js').read();M=json.loads(s[s.index('{'):s.rindex('}')+1]);D=lambda k,t:np.frombuffer(base64.b64decode(M[k]),t)
FP=D('p',np.int16).reshape(-1,3)/1e4;FJ=D('j',np.uint8).reshape(-1,4);FW=D('w',np.uint8).reshape(-1,4)/255.;WD=np.zeros((len(FP),len(M['bones'])));np.add.at(WD,(np.repeat(np.arange(len(FP)),4),FJ.ravel()),FW.ravel());T0=np.isin(np.arange(WD.shape[1]),[0,1,2,9,10,11,12,13,14]);ok=WD[:,~T0].sum(1)<.12;FPo=FP[ok];WDo=WD[ok];T=cKDTree(FPo)
ss=lambda a,b,q:(lambda t:t*t*(3-2*t))(np.clip((q-a)/(b-a),0,1))
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=28;w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.16
def act(o):
    for q in bpy.context.selected_objects:q.select_set(False)
    o.select_set(True);bpy.context.view_layer.objects.active=o
def mk(n,V,F,k=1):
    m=bpy.data.meshes.new(n);m.from_pydata(np.stack([V[:,0],-V[:,2],V[:,1]],1).tolist(),[],F.tolist());m.update();o=bpy.data.objects.new(n,m);S.collection.objects.link(o);act(o)
    if k:d=o.modifiers.new('s','SMOOTH');d.factor=.5;d.iterations=k;bpy.ops.object.modifier_apply(modifier='s')
    bpy.ops.object.shade_smooth();return o
to=lambda q:np.stack([q[:,0],q[:,2],-q[:,1]],1);b=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode();mt=bpy.data.materials.new('m');sk=mk('skin',fz['V'],fz['F'],0);act(sk);d=sk.modifiers.new('d','DECIMATE');d.ratio=.25;bpy.ops.object.modifier_apply(modifier='d')
items={}
for k in z.files:
    n,i,m,c=k.split('|')
    if c=='V':items.setdefault(n,[]).append((int(i),int(m),z[k],z[k[:-1]+'F']))
TG={'h':(2300,620),'t':(4600,1150),'p':(1700,420)};out={}
for n,ps in items.items():
    ps.sort(key=lambda q:q[0]);area=[len(p[3])**.72 for p in ps];tot=sum(area);R=[]
    for (i,m,V,F) in ps:o=mk(f'{n}{i}',V,F);o.data.materials.append(mt);a=o.data.color_attributes.new('AO','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=a;R.append(o)
    # 暗部：先减到近景面数再烘，点数少、快
    res=[{k:[] for k in'PNAIWF'} for _ in(0,1)];off=[0,0]
    for (i,m,V,F),o,ar in zip(ps,R,area):
        hv=to(np.array([v.co for v in o.data.vertices]));hn=to(np.array([v.normal for v in o.data.vertices]));KT=cKDTree(hv)
        d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,max(60,TG[n[0]][0]*ar/tot)/len(F));act(o);bpy.ops.object.modifier_apply(modifier='d')
    for (i,m,V,F),o,ar in zip(ps,R,area):
        act(o);bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
    for (i,m,V,F),o,ar in zip(ps,R,area):
        for lv in(0,1):
            l=o
            if lv:l=o.copy();l.data=o.data.copy();S.collection.objects.link(l);act(l);d=l.modifiers.new('d','DECIMATE');d.ratio=min(1,TG[n[0]][1]/TG[n[0]][0]*(1.0 if len(o.data.polygons)>90 else 1.6));bpy.ops.object.modifier_apply(modifier='d')
            me=l.data;me.calc_loop_triangles();P=to(np.array([v.co[:] for v in me.vertices]));N=to(np.array([v.normal[:] for v in me.vertices]));A=np.array([c.color[0] for c in me.color_attributes['AO'].data]);Fi=np.array([t.vertices[:] for t in me.loop_triangles])
            if n[0]=='h':W=np.zeros((len(P),WD.shape[1]));W[:,2]=1
            else:q,k=T.query(P,k=8);wq=(1/(q+.01)**2)[...,None];W=(WDo[k]*wq).sum(1)/wq.sum(1);W[:,~T0]=0
            if n[0]=='t' and i%2:   # 袖子：按离肩膀多远分给上臂、小臂、手
                x=np.abs(P[:,0]);W=np.zeros_like(W);e=ss(.485,.645,x);h=ss(.80,.88,x);c=1-ss(.16,.32,x);sd=(P[:,0]<0)*3;R_=np.arange(len(P));W[R_,1]=c*.75;W[R_,3+sd]=(1-c*.75)*(1-e);W[R_,4+sd]=(1-c*.75)*e*(1-h);W[R_,5+sd]=(1-c*.75)*e*h
            r=res[lv];r['P'].append(P);r['N'].append(N);r['A'].append(A);r['I'].append(np.full(len(P),m+(10 if n[0]=='t' and i%2 else 0)));r['W'].append(W);r['F'].append(Fi+off[lv]);off[lv]+=len(P)
            if lv:bpy.data.objects.remove(l)
    out[n]=[]
    for r in res:
        P,N,A,I,W,F=[np.concatenate(r[k]) for k in'PNAIWF'];jj=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,jj,1);w4/=w4.sum(1,keepdims=True);w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1)
        out[n].append({'n':len(P),'p':b((P*10000).round(),'<i2'),'m':b((N*127).round(),'i1'),'a':b((np.clip(A,0,1)*255).round(),'u1'),'z':b(I,'u1'),'j':b(jj,'u1'),'w':b(w8,'u1'),'i':b(F,'<u2')})
    print(n,[(q['n']) for q in out[n]],flush=True)
    for o in R:bpy.data.objects.remove(o)
open(HERE+'/rider.js','w').write('window.RIDER='+json.dumps(out,separators=(',',':'))+';');print(os.path.getsize(HERE+'/rider.js')//1024,'KB')
