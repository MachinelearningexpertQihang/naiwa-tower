"""网球奶蛙 → 两档减面模型 lod.js（近 / 中）。骨骼权重和分区从最近的原顶点抄过来，画的时候按原来的部位上色，所以长相不变"""
import sys,json,base64;sys.path.insert(0,'/tmp/bl')
import bpy,numpy as np
from scipy.spatial import cKDTree
s=open('/home/claude/naiwa-tennis/frogmesh.js').read();M=json.loads(s[s.index('{'):s.rindex('}')+1])
D=lambda k,t:np.frombuffer(base64.b64decode(M[k]),t)
P=D('p',np.int16).reshape(-1,3)/10000.;C=D('c',np.uint8).reshape(-1,2);J=D('j',np.uint8).reshape(-1,4);W=D('w',np.uint8).reshape(-1,4);I=D('i',np.uint16).reshape(-1,3)
u,ix,inv=np.unique(np.round(P,5),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();F=inv[I];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];print(len(u),len(F))
b=lambda a:base64.b64encode(a.tobytes()).decode();out={'bones':M['bones'],'l':[]};T=cKDTree(P)
import cv2
ao=cv2.imdecode(np.frombuffer(base64.b64decode(M['ao'].split(',')[1]),np.uint8),0);UV=D('t',np.uint16).reshape(-1,2)/65535.;AO=ao[np.clip(((1-UV[:,1])*(ao.shape[0]-1)).round().astype(int),0,ao.shape[0]-1),np.clip((UV[:,0]*(ao.shape[1]-1)).round().astype(int),0,ao.shape[1]-1)];print('ao',ao.shape,AO.min(),AO.mean())
for tg in (2200,900,300):
    m=bpy.data.meshes.new('f');m.from_pydata(u.tolist(),[],F.tolist());o=bpy.data.objects.new('f',m);bpy.context.scene.collection.objects.link(o)
    q=o.modifiers.new('d','DECIMATE');q.ratio=tg/len(F);q.use_symmetry=True;q.symmetry_axis='X';dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh();e.calc_loop_triangles()
    v=np.array([x.co[:] for x in e.vertices]);f=np.array([t.vertices[:] for t in e.loop_triangles]);d,n=T.query(v)
    print(tg,len(v),len(f),v.min(0),v.max(0),'偏差',d.max().round(3))
    out['l'].append({'n':len(v),'p':b((v*10000).round().astype(np.int16)),'c':b(C[n]),'a':b(AO[n]),'j':b(J[n]),'w':b(W[n]),'i':b(f.astype(np.uint16))})
print()
open('/home/claude/naiwa-gates2/lod.js','w').write('window.FROGLOD='+json.dumps(out)+';')
