"""Blender：平滑 → 减面（高、低两档）→ 烘暗部到顶点 → 绑骨骼权重 → horsemesh.js
用法：python3 tools/horse.py && PYTHONPATH=/tmp/bl python3 tools/horse_blender.py"""
import sys,os,base64,json;sys.path.insert(0,'/tmp/bl')
import bpy,numpy as np
from scipy.spatial import cKDTree
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.append(HERE+'/tools');from horse import J
z=np.load('/tmp/horse_hi.npz');bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=64
w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.5
def act(o):
    for q in bpy.context.selected_objects:q.select_set(False)
    o.select_set(True);bpy.context.view_layer.objects.active=o
def mk(n):
    V,F=z[n+'V'],z[n+'F'];m=bpy.data.meshes.new(n);m.from_pydata(np.stack([V[:,0],-V[:,2],V[:,1]],1).tolist(),[],F.tolist());m.update();o=bpy.data.objects.new(n,m);S.collection.objects.link(o);act(o);d=o.modifiers.new('s','SMOOTH');d.factor=.5;d.iterations=1 if n=='hoof' else 3;bpy.ops.object.modifier_apply(modifier='s');bpy.ops.object.shade_smooth();return o
hi={n:mk(n) for n in('body','hoof','mane','tail')}
mt=bpy.data.materials.new('b')
for o in hi.values():
    o.data.materials.append(mt);a=o.data.color_attributes.new('AO','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=a;act(o);bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
to=lambda q:np.stack([q[:,0],q[:,2],-q[:,1]],1)
def arr(o):
    m=o.data;P=to(np.array([v.co for v in m.vertices]));N=to(np.array([v.normal for v in m.vertices]));A=np.array([c.color[0] for c in m.color_attributes['AO'].data]);return P,N,A
SRC={n:arr(o) for n,o in hi.items()}
# ---- 骨骼
B=[('root',-1),('hip',0),('chest',0),('nk1',2),('nk2',3),('head',4),('tl1',1),('tl2',6),('tl3',7)]
for s in'lr':B+=[('sh'+s,2),('el'+s,len(B)),('kn'+s,len(B)+1),('ff'+s,len(B)+2)]
for s in'lr':B+=[('hp'+s,1),('st'+s,len(B)),('hk'+s,len(B)+1),('hf'+s,len(B)+2)]
JP=[]
for n,_ in B:
    if n in J:JP.append(J[n])
    else:a=J[n[:-1]];JP.append((a[0]*(1 if n[-1]=='l' else -1),a[1],a[2]))
ix={n:i for i,(n,_) in enumerate(B)}
seg=[('root',J['root'],(0,1.25,.15),.30),('hip',(0,1.28,-.40),(0,1.28,-.72),.27),('chest',(0,1.25,.22),(0,1.26,.48),.29),('nk1',(0,1.42,.56),(0,1.66,.76),.17),('nk2',(0,1.72,.81),(0,1.92,.95),.15),('head',(0,1.97,1.06),(0,1.68,1.43),.14)]
for s,k in(('l',1),('r',-1)):
    g=lambda n:(J[n][0]*k,J[n][1],J[n][2])
    seg+=[('sh'+s,(.16*k,1.28,.48),(.17*k,1.05,.42),.14),('el'+s,(.17*k,.97,.41),g('kn'),.085),('kn'+s,(.165*k,.565,.455),g('ff'),.05),('ff'+s,(.165*k,.19,.45),(.165*k,.03,.52),.055),
      ('hp'+s,(.15*k,1.25,-.52),(.17*k,1.03,-.42),.17),('st'+s,(.18*k,.97,-.42),g('hk'),.095),('hk'+s,(.165*k,.565,-.715),g('hf'),.055),('hf'+s,(.165*k,.19,-.67),(.165*k,.03,-.60),.055)]
def weights(V,part,F):
    n=len(V);W=np.zeros((n,len(B)))
    if part=='tail':
        t=np.clip((1.42-V[:,1])/.30,0,2);W[:,6]=np.clip(1-t,0,1);W[:,7]=1-abs(t-1);W[:,8]=np.clip(t-1,0,1);W=np.clip(W,0,1)
    elif part=='hoof':
        for i,(x,_,zz) in enumerate(V):W[i,ix[('ff' if zz>0 else 'hf')+('l' if x>0 else 'r')]]=1
    else:
        for nme,a,b,r in seg:
            a=np.array(a);b=np.array(b);t=np.clip(((V-a)@(b-a))/((b-a)@(b-a)),0,1);W[:,ix[nme]]=1/((np.linalg.norm(V-(a+t[:,None]*(b-a)),axis=1)/r)**6+.01)
        x=V[:,0];y=V[:,1];ss=lambda a,b,q:(lambda t:t*t*(3-2*t))(np.clip((q-a)/(b-a),0,1))
        for s,k in(('l',1),('r',-1)):
            sd=ss(-.03,.05,x*k)
            for q in('sh','el','kn','ff','hp','st','hk','hf'):W[:,ix[q+s]]*=sd
            for q in('sh','hp'):W[:,ix[q+s]]*=ss(.02,.14,x*k)*.8
        up=ss(.86,1.02,y)
        for q in('root','hip','chest','nk1'):W[:,ix[q]]*=up
        if part=='mane':
            keep=[ix[q] for q in('chest','nk1','nk2','head')];M=np.zeros_like(W);M[:,keep]=W[:,keep]+1e-6;W=M
        W/=W.sum(1,keepdims=True)
        # 权重沿着网格抹匀，关节处不起折
        from scipy.sparse import coo_matrix
        e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)).tocsr();dg=np.maximum(np.array(A.sum(1)).ravel(),1)
        for _ in range(26):W=.45*W+.55*(A@W)/dg[:,None]
    return W/W.sum(1,keepdims=True)
WS={n:weights(SRC[n][0],n,z[n+'F']) for n in SRC}
b=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode()
def eyes(sub):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12 if sub else 8,ring_count=8 if sub else 5,radius=1);m=bpy.context.object.data;m.calc_loop_triangles();P=np.array([v.co[:] for v in m.vertices]);F=np.array([t.vertices[:] for t in m.loop_triangles]);return P,F
out={'bones':[[n,p,*[round(float(q),4) for q in JP[i]]] for i,(n,p) in enumerate(B)],'l':[]}
ID={'body':0,'hoof':1,'mane':2,'tail':2}
for tg in({'body':8600,'hoof':420,'mane':1900,'tail':1500},{'body':2300,'hoof':150,'mane':480,'tail':360}):
    PV=[];PN=[];PA=[];PI=[];PW=[];FF=[];off=0
    for n,o in hi.items():
        l=o.copy();l.data=o.data.copy();S.collection.objects.link(l);act(l)
        if n=='body':
            g=l.vertex_groups.new(name='k');V=SRC[n][0];keep=((V[:,1]>1.58)&(V[:,2]>.95))|(V[:,1]<.75)
            for i,k in enumerate(keep):g.add([i],.35 if k else 1.,'REPLACE')
        d=l.modifiers.new('d','DECIMATE');d.ratio=tg[n]/len(z[n+'F'])
        if n=='body':d.vertex_group='k'
        bpy.ops.object.modifier_apply(modifier='d');m=l.data;m.calc_loop_triangles();P=to(np.array([v.co[:] for v in m.vertices]));F=np.array([t.vertices[:] for t in m.loop_triangles])
        V,N,A=SRC[n];q,k=cKDTree(V).query(P,k=4);wq=(1/(q+1e-4))[...,None];mean=lambda X:(X[k]*wq).sum(1)/wq.sum(1);nr=mean(N);nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9
        PV.append(P);PN.append(nr);PA.append(mean(A[:,None])[:,0]);PI.append(np.full(len(P),ID[n]));PW.append(mean(WS[n]));FF.append(F+off);off+=len(P)
    ep,ef=eyes(tg['body']>5000)
    for s in(1,-1):
        P=ep*[.030,.036,.036]+[.101*s,1.957,1.165];PV.append(P);PN.append(ep);PA.append(np.ones(len(P)));PI.append(np.full(len(P),3));W=np.zeros((len(P),len(B)));W[:,ix['head']]=1;PW.append(W);FF.append(ef+off);off+=len(P)
    V=np.concatenate(PV);N=np.concatenate(PN);A=np.concatenate(PA);I=np.concatenate(PI);W=np.concatenate(PW);F=np.concatenate(FF)
    jj=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,jj,1);w4/=w4.sum(1,keepdims=True);w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1)
    print('点',len(V),'面',len(F),'暗部',A.min().round(2),A.mean().round(2))
    out['l'].append({'n':len(V),'p':b((V*10000).round(),'<i2'),'m':b((N*127).round(),'i1'),'a':b((np.clip(A,0,1)*255).round(),'u1'),'z':b(I,'u1'),'j':b(jj,'u1'),'w':b(w8,'u1'),'i':b(F,'<u2')})
open(HERE+'/horsemesh.js','w').write('window.HORSEMESH='+json.dumps(out,separators=(',',':'))+';');print(os.path.getsize(HERE+'/horsemesh.js')//1024,'KB')
