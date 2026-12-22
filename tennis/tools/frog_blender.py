"""Blender 部分：平滑 → 减面 → UV → 从高模烘 AO + 法线 → 绑骨骼权重 → frogmesh.js   （bpy 装在 /tmp/bl：pip install --target /tmp/bl bpy）"""
import sys,os,base64,json;sys.path.insert(0,'/tmp/bl')
import bpy,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.append(HERE);S0=int(os.environ.get('SZ',1024));NT=int(os.environ.get('NT',13000))
z=np.load('/tmp/frog_hi.npz');V,F=z['V'],z['F']
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene;S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=40
def mk(n):
    m=bpy.data.meshes.new(n);m.from_pydata(np.stack([V[:,0],-V[:,2],V[:,1]],1).tolist(),[],F[:,::-1].tolist());m.update();o=bpy.data.objects.new(n,m);S.collection.objects.link(o);return o
def act(o,*more):
    for q in bpy.context.selected_objects:q.select_set(False)
    for q in more:q.select_set(True)
    o.select_set(True);bpy.context.view_layer.objects.active=o
hi=mk('hi');act(hi);md=hi.modifiers.new('s','SMOOTH');md.factor=.5;md.iterations=2;bpy.ops.object.modifier_apply(modifier='s');bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');bpy.ops.object.shade_smooth()
lo=hi.copy();lo.data=hi.data.copy();lo.name='lo';S.collection.objects.link(lo);act(lo);md=lo.modifiers.new('d','DECIMATE');md.ratio=NT/len(F);md.use_symmetry=False;bpy.ops.object.modifier_apply(modifier='d');bpy.ops.object.shade_smooth()
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.25,island_margin=.006);bpy.ops.object.mode_set(mode='OBJECT')
mt=bpy.data.materials.new('b');mt.use_nodes=True;N=mt.node_tree;tn=N.nodes.new('ShaderNodeTexImage');lo.data.materials.clear();lo.data.materials.append(mt)
def bake(kind,name):
    im=bpy.data.images.new(name,S0,S0,alpha=False,float_buffer=False);im.colorspace_settings.name='Non-Color';tn.image=im;N.nodes.active=tn;act(lo,hi);bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.02,max_ray_distance=.06,margin=10);im.filepath_raw=f'/tmp/{name}.png';im.file_format='PNG';im.save()
w=bpy.data.worlds.new('w');S.world=w;w.light_settings.distance=.55
bake('AO','frog_ao');S.cycles.samples=4;bake('NORMAL','frog_nm')
m=lo.data;m.calc_loop_triangles();uv=m.uv_layers.active.data;P=np.array([v.co for v in m.vertices]);NN=np.array([v.normal for v in m.vertices]);key={};vv=[];uu=[];ix=[]
for t in m.loop_triangles:
    for l in t.loops:
        a=m.loops[l].vertex_index;u=uv[l].uv;k=(a,round(u[0]*4096),round(u[1]*4096))
        if k not in key:key[k]=len(vv);vv.append(a);uu.append((u[0],u[1]))
        ix.append(key[k])
to=lambda q:np.stack([q[:,0],q[:,2],-q[:,1]],1)
V=to(P)[vv];Nn=to(NN)[vv];UV=np.array(uu);F=np.array(ix).reshape(-1,3)
from frog import J,sdf,body,cap
x,y,zz=V.T;ax=abs(x);sst=lambda a,b,q:(lambda t:t*t*(3-2*t))(np.clip((q-a)/(b-a),0,1))
Pm=np.stack([ax,y,zz],1);arm=np.minimum(cap(Pm,(.245,1.345,-.012),J['ell'],.150,.128),cap(Pm,J['ell'],(.830,.879,.055),.128,.066))
armv=sst(.045,.004,arm-np.minimum(body(V),.03)*0)*(ax>.3);armv=np.where(ax>.52,1,armv)
hand=sst(.755,.855,ax)*(y>.6)
B=['hip','chest','head','shl','ell','hal','shr','elr','har','thl','knl','fol','thr','knr','for'];PA=[-1,0,1,1,3,4,1,6,7,0,9,10,0,12,13]
seg=[('hip',(0,.96,0),.47),('chest',(0,1.42,0),.36),('head',(0,1.88,.05),.22)]
for s in'lr':
    k=1 if s=='l' else-1;seg+=[('sh'+s,J['el'+s],.15),('el'+s,J['ha'+s],.11),('ha'+s,(.965*k,.75,.1),.08)]
for s in'lr':
    k=1 if s=='l' else-1;seg+=[('th'+s,J['kn'+s],.17),('kn'+s,J['fo'+s],.11),('fo'+s,(.24*k,.04,.2),.1)]
W=[]
for a,b,r in seg:
    a=np.array(J[a]);b=np.array(b);t=np.clip(((V-a)@(b-a))/((b-a)@(b-a)),0,1);W.append(np.linalg.norm(V-(a+t[:,None]*(b-a)),axis=1)/r)
W=np.array(W).T;W=1/(W**5+.02);side=np.sign(x)
for i,s in((3,1),(4,1),(5,1),(9,1),(10,1),(11,1),(6,-1),(7,-1),(8,-1),(12,-1),(13,-1),(14,-1)):W[side!=s,i]*=.0 if i not in(9,12) else .15
for i in(4,5,7,8):W[:,i]*=sst(.36,.5,ax)
for i in(0,1,2,9,10,11,12,13,14):W[:,i]*=1-sst(.5,.6,ax)
ii=np.argsort(-W,axis=1)[:,:4];w=np.take_along_axis(W,ii,1);w/=w.sum(1,keepdims=True);w8=np.round(w*255).astype(int);w8[:,0]+=255-w8.sum(1)
import cv2
ao=cv2.imread('/tmp/frog_ao.png',0);nm=cv2.imread('/tmp/frog_nm.png')
ao=cv2.bilateralFilter(ao,9,18,5);nm=cv2.GaussianBlur(nm,(3,3),0);ao=cv2.resize(ao,(768,768),interpolation=cv2.INTER_AREA)
im=lambda a,q:'data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',a,[cv2.IMWRITE_WEBP_QUALITY,q])[1].tobytes()).decode()
b=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode()
o={'n':len(V),'p':b(np.round(V*10000),'<i2'),'m':b(np.round(Nn*127),'i1'),'t':b(np.round(np.clip(UV,0,1)*65535),'<u2'),'c':b(np.round(np.stack([armv,hand],1)*255),'u1'),'j':b(ii,'u1'),'w':b(w8,'u1'),'i':b(F,'<u2'),'ao':im(ao,82),'nm':im(nm,86),'bones':[[q,PA[k],*J[q]] for k,q in enumerate(B)]}
open(HERE+'/../frogmesh.js','w').write('window.FROGMESH='+json.dumps(o,separators=(',',':'))+';');print(len(V),len(F),os.path.getsize(HERE+'/../frogmesh.js'))
