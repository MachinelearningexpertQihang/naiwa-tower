"""Blender 第二版：高模平滑 → 减面 + 展 UV → 从高模烘法线、暗部贴图 → 绑骨骼权重 → horsemesh.js（两档面数，共用一张图）
用法：python3 tools/horse.py && PYTHONPATH=/tmp/bl python3 tools/horse_blender.py"""
import sys,os,base64,json;sys.path.insert(0,'/tmp/bl')
import bpy,numpy as np,cv2
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));sys.path.append(HERE+'/tools');from horse import J
SZ=int(os.environ.get('SZ',2048));z=np.load('/tmp/horse_hi.npz');bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=24;w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.35
def act(o,*m):
    for q in bpy.context.selected_objects:q.select_set(False)
    for q in(*m,o):q.select_set(True)
    bpy.context.view_layer.objects.active=o
def mk(n,k):
    V,F=z[n+'V'],z[n+'F'];m=bpy.data.meshes.new(n);m.from_pydata(np.stack([V[:,0],-V[:,2],V[:,1]],1).tolist(),[],F.tolist());m.update();o=bpy.data.objects.new(n,m);S.collection.objects.link(o);act(o)
    if k:d=o.modifiers.new('s','SMOOTH');d.factor=.5;d.iterations=k;bpy.ops.object.modifier_apply(modifier='s')
    bpy.ops.object.shade_smooth();return o
#      部件：编号 近景面数 远景面数 平滑
PT={'body':(0,13500,3300,2),'hoof':(1,560,150,0),'mane':(2,5200,900,1),'tail':(2,4200,650,1),'cloth':(4,1700,420,2),'saddle':(5,2300,480,2),'girth':(6,260,70,1),'bridle':(7,1500,300,0)}
to=lambda q:np.stack([q[:,0],q[:,2],-q[:,1]],1)
hi={n:mk(n,p[3]) for n,p in PT.items()};SRC={}
for n,o in hi.items():m=o.data;SRC[n]=(to(np.array([v.co for v in m.vertices])),to(np.array([v.normal for v in m.vertices])))
B=[('root',-1),('hip',0),('chest',0),('nk1',2),('nk2',3),('head',4),('tl1',1),('tl2',6),('tl3',7)]
for s in'lr':B+=[('sh'+s,2),('el'+s,len(B)),('kn'+s,len(B)+1),('ff'+s,len(B)+2)]
for s in'lr':B+=[('hp'+s,1),('st'+s,len(B)),('hk'+s,len(B)+1),('hf'+s,len(B)+2)]
JP=[J[n] if n in J else (J[n[:-1]][0]*(1 if n[-1]=='l' else -1),*J[n[:-1]][1:]) for n,_ in B];ix={n:i for i,(n,_) in enumerate(B)}
seg=[('root',J['root'],(0,1.25,.15),.30),('hip',(0,1.28,-.40),(0,1.28,-.72),.27),('chest',(0,1.25,.22),(0,1.26,.48),.29),('nk1',(0,1.42,.56),(0,1.66,.76),.17),('nk2',(0,1.72,.81),(0,1.92,.95),.15),('head',(0,1.97,1.06),(0,1.68,1.43),.14)]
for s,k in(('l',1),('r',-1)):
    g=lambda n:(J[n][0]*k,J[n][1],J[n][2]);seg+=[('sh'+s,(.185*k,1.28,.48),(.192*k,1.05,.42),.14),('el'+s,(.192*k,.97,.41),g('kn'),.085),('kn'+s,(.190*k,.565,.455),g('ff'),.05),('ff'+s,(.190*k,.19,.45),(.190*k,.03,.52),.055),('hp'+s,(.175*k,1.25,-.52),(.195*k,1.03,-.42),.17),('st'+s,(.200*k,.97,-.42),g('hk'),.095),('hk'+s,(.190*k,.565,-.715),g('hf'),.055),('hf'+s,(.190*k,.19,-.67),(.190*k,.03,-.60),.055)]
ss=lambda a,b,q:(lambda t:t*t*(3-2*t))(np.clip((q-a)/(b-a),0,1))
def weights(V,part,F):
    n=len(V);W=np.zeros((n,len(B)));x,y,zz=V.T
    if part=='tail':t=np.clip((1.42-y)/.30,0,2);W[:,6]=np.clip(1-t,0,1);W[:,7]=np.clip(1-abs(t-1),0,1);W[:,8]=np.clip(t-1,0,1)
    elif part=='hoof':
        for i in range(n):W[i,ix[('ff' if zz[i]>0 else 'hf')+('l' if x[i]>0 else 'r')]]=1
    elif part=='bridle':W[:,ix['head']]=1
    else:
        for nme,a,b,r in seg:a=np.array(a);b=np.array(b);t=np.clip(((V-a)@(b-a))/((b-a)@(b-a)),0,1);W[:,ix[nme]]=1/((np.linalg.norm(V-(a+t[:,None]*(b-a)),axis=1)/r)**6+.01)
        for s,k in(('l',1),('r',-1)):
            sd=ss(-.03,.05,x*k)
            for q in('sh','el','kn','ff','hp','st','hk','hf'):W[:,ix[q+s]]*=sd
            for q in('sh','hp'):W[:,ix[q+s]]*=ss(.02,.14,x*k)*.8
        up=ss(.86,1.02,y)
        for q in('root','hip','chest','nk1'):W[:,ix[q]]*=up
        # 肚皮归身子管：两条腿中间那段、正中线上的皮不许被腿扯出尖角
        hi=ss(.74,.86,y);mid=1-hi*(1-ss(.05,.135,np.abs(x)*k))
        fr=(1-hi*(1-ss(.20,.33,zz)))*mid;hd=(1-hi*ss(-.36,-.20,zz))*mid
        for s in 'lr':
            for q in('sh','el'):W[:,ix[q+s]]*=fr
            for q in('hp','st'):W[:,ix[q+s]]*=hd
        keep={'mane':('chest','nk1','nk2','head'),'cloth':('root','hip','chest'),'saddle':('root','chest'),'girth':('root','chest')}.get(part)
        if keep:keep=[ix[q] for q in keep];M=np.zeros_like(W);M[:,keep]=W[:,keep]+1e-6;W=M
        W/=W.sum(1,keepdims=True)
        if part=='body':
            e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);e=np.concatenate([e,e[:,::-1]]);A=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(n,n)).tocsr();dg=np.maximum(np.array(A.sum(1)).ravel(),1)
            for _ in range(70):W=.4*W+.6*(A@W)/dg[:,None]
    return W/W.sum(1,keepdims=True)
WS={n:weights(SRC[n][0],n,z[n+'F']) for n in SRC}
# 近景低模 + UV
low={}
def dec(o,n,tg):
    l=o.copy();l.data=o.data.copy();S.collection.objects.link(l);act(l)
    if n=='body':
        g=l.vertex_groups.new(name='k');V=to(np.array([v.co for v in l.data.vertices]));keep=((V[:,1]>1.58)&(V[:,2]>.95))|(V[:,1]<.75)
        for i,k in enumerate(keep):g.add([i],.30 if k else 1.,'REPLACE')
    d=l.modifiers.new('d','DECIMATE');d.ratio=min(1,tg/len(l.data.polygons))
    if n=='body':d.vertex_group='k'
    bpy.ops.object.modifier_apply(modifier='d');return l
for n,o in hi.items():
    l=low[n]=dec(o,n,PT[n][1]);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.15,island_margin=.003);bpy.ops.object.mode_set(mode='OBJECT')
act(low['body'],*[l for n,l in low.items() if n!='body']);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(margin=.0025,rotate=True);bpy.ops.object.mode_set(mode='OBJECT')
mt=bpy.data.materials.new('b');mt.use_nodes=True;tn=mt.node_tree.nodes.new('ShaderNodeTexImage')
for l in low.values():l.data.materials.clear();l.data.materials.append(mt)
def bake(kind,name,sz):
    im=bpy.data.images.new(name,sz,sz,alpha=False);im.colorspace_settings.name='Non-Color';tn.image=im;mt.node_tree.nodes.active=tn;first=True
    # 暗部要看得见别的部件（鞍压在身上那圈），法线只看自己
    for n in PT:
        for m,h in hi.items():h.hide_render=(m!=n) if kind=='NORMAL' else (PT[n][0]<4 and PT[m][0]>3)   # 光背的马身上不许印着鞍的影子
        for m,l in low.items():l.hide_render=True
        low[n].hide_render=False;act(low[n],hi[n]);bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.010,max_ray_distance=.028,margin=6,use_clear=first);first=False
    im.filepath_raw=f'/tmp/{name}.png';im.file_format='PNG';im.save()
bake('NORMAL','h_nm',SZ);print('法线好了',flush=True);bake('AO','h_ao',SZ//2);print('暗部好了',flush=True)
b=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode()
def eyes(sub):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16 if sub else 8,ring_count=12 if sub else 5,radius=1);m=bpy.context.object.data;m.calc_loop_triangles();return np.array([v.co[:] for v in m.vertices]),np.array([t.vertices[:] for t in m.loop_triangles])
out={'bones':[[n,p,*[round(float(q),4) for q in JP[i]]] for i,(n,p) in enumerate(B)],'l':[]}
for lv in(1,2):
    C={k:[] for k in'PNUIWF'};off=0
    for n in PT:
        l=low[n] if lv==1 else dec(low[n],n,PT[n][2]);m=l.data;m.calc_loop_triangles();uv=m.uv_layers.active.data;P0=to(np.array([v.co[:] for v in m.vertices]));key={};vv=[];uu=[];ii=[]
        N0=to(np.array([v.normal[:] for v in m.vertices]))
        for t in m.loop_triangles:
            for q in t.loops:
                a=m.loops[q].vertex_index;u=uv[q].uv;k=(a,round(u[0]*8192),round(u[1]*8192))
                if k not in key:key[k]=len(vv);vv.append(a);uu.append((u[0],u[1]))
                ii.append(key[k])
        P=P0[vv];V,N=SRC[n];q,k=cKDTree(V).query(P,k=4);wq=(1/(q+1e-4))[...,None];W=(WS[n][k]*wq).sum(1)/wq.sum(1)
        nr=N0[vv];C['P'].append(P);C['N'].append(nr);C['U'].append(np.array(uu));C['I'].append(np.full(len(P),PT[n][0]));C['W'].append(W);C['F'].append(np.array(ii).reshape(-1,3)+off);off+=len(P)
    ep,ef=eyes(lv==1)
    for s in(1,-1):
        P=ep*[.030,.0375,.0385]+[.1010*s,1.957,1.166];C['P'].append(P);C['N'].append(ep);C['U'].append(np.full((len(P),2),.0));C['I'].append(np.full(len(P),3));W=np.zeros((len(P),len(B)));W[:,ix['head']]=1;C['W'].append(W);C['F'].append(ef+off);off+=len(P)
    V,N,U,I,W,F=[np.concatenate(C[k]) for k in'PNUIWF'];jj=np.argsort(-W,1)[:,:4];w4=np.take_along_axis(W,jj,1);w4/=w4.sum(1,keepdims=True);w8=np.round(w4*255).astype(int);w8[:,0]+=255-w8.sum(1);print('点',len(V),'面',len(F));assert len(V)<65536
    out['l'].append({'n':len(V),'p':b((V*10000).round(),'<i2'),'m':b((N*127).round(),'i1'),'t':b((np.clip(U,0,1)*65535).round(),'<u2'),'z':b(I,'u1'),'j':b(jj,'u1'),'w':b(w8,'u1'),'i':b(F,'<u2')})
nm=cv2.imread('/tmp/h_nm.png');ao=cv2.imread('/tmp/h_ao.png',0);ao=cv2.bilateralFilter(ao,7,20,4)
cv2.imwrite(HERE+'/img/h_nm.webp',nm,[cv2.IMWRITE_WEBP_QUALITY,88]);cv2.imwrite(HERE+'/img/h_ao.webp',ao,[cv2.IMWRITE_WEBP_QUALITY,84])
im=lambda n:'data:image/webp;base64,'+base64.b64encode(open(HERE+'/img/'+n,'rb').read()).decode();out['nm']=im('h_nm.webp');out['ao']=im('h_ao.webp');[os.remove(HERE+'/img/'+n) for n in('h_nm.webp','h_ao.webp')]
open(HERE+'/horsemesh.js','w').write('window.HORSEMESH='+json.dumps(out,separators=(',',':'))+';');print([os.path.getsize(HERE+q)//1024 for q in('/horsemesh.js',)],'KB','暗部平均',ao[ao>0].mean())
