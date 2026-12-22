"""网球奶蛙 → 三档减面模型 lod.js（贴脸 / 近 / 中）。
法线、分区、骨骼权重都从高清原模型抄（按最近的面插值），暗部用原来的贴图；所以减了面身上也是圆的。
用法：PYTHONPATH=/tmp/bl python3 tools/lod.py"""
import sys,json,base64,os
import bpy,numpy as np
from scipy.spatial import cKDTree
HERE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(HERE+'/frogmesh.js').read();M=json.loads(s[s.index('{'):s.rindex('}')+1])
D=lambda k,t:np.frombuffer(base64.b64decode(M[k]),t)
P=D('p',np.int16).reshape(-1,3)/10000.;NN=D('m',np.int8).reshape(-1,3)/127.;UV=D('t',np.uint16).reshape(-1,2)/65535.;C=D('c',np.uint8).reshape(-1,2);J=D('j',np.uint8).reshape(-1,4);W=D('w',np.uint8).reshape(-1,4);I=D('i',np.uint16).reshape(-1,3)
u,inv=np.unique(np.round(P,5),axis=0,return_inverse=True);inv=inv.ravel();F=inv[I];ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);F=F[ok];FI=I[ok]
# 稠密权重表，方便插值
WD=np.zeros((len(P),len(M['bones'])));np.add.at(WD,(np.repeat(np.arange(len(P)),4),J.ravel()),W.ravel()/255.)
bary=np.array([[1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[0,.5,.5],[.5,0,.5],[1/3,1/3,1/3],[.6,.2,.2],[.2,.6,.2],[.2,.2,.6]])
tri=lambda A:np.einsum('bk,fkc->fbc',bary,A[FI].astype(float)).reshape(-1,A.shape[1])
SP,SN,SC,SW=tri(P),tri(NN),tri(C),tri(WD);T=cKDTree(SP)
b=lambda a,t:base64.b64encode(np.ascontiguousarray(a).astype(t).tobytes()).decode();out={'bones':M['bones'],'l':[]}
for tg,uvs in((5200,1),(2200,1),(560,0)):
    m=bpy.data.meshes.new('f');m.from_pydata(u.tolist(),[],F.tolist());L=m.uv_layers.new(name='u');L.data.foreach_set('uv',UV[FI.ravel()].ravel());o=bpy.data.objects.new('f',m);bpy.context.scene.collection.objects.link(o)
    # 脸和手脚多留点面：权重越小越不减
    g=o.vertex_groups.new(name='k');keep=((u[:,1]>1.66)&(u[:,2]>.05))|(abs(u[:,0])>.74)|((u[:,1]<.22))
    for i,k in enumerate(keep):g.add([i],.25 if k else 1.,'REPLACE')
    q=o.modifiers.new('d','DECIMATE');q.ratio=tg/len(F);q.vertex_group='k';q.vertex_group_factor=1.0;dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg).to_mesh();e.calc_loop_triangles()
    vc=np.array([x.co[:] for x in e.vertices]);lu=e.uv_layers[0].data;key={};vv=[];uu=[];ix=[]
    for t in e.loop_triangles:
        for l in t.loops:
            a=e.loops[l].vertex_index;c=lu[l].uv;k=(a,round(c[0]*2048),round(c[1]*2048)) if uvs else a
            if k not in key:key[k]=len(vv);vv.append(a);uu.append((c[0],c[1]))
            ix.append(key[k])
    v=vc[vv];d,n=T.query(v,k=3);wq=1/(d+1e-4)[...,None];mean=lambda A:(A[n]*wq).sum(1)/wq.sum(1);nr=mean(SN);nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9;w=mean(SW);jj=np.argsort(-w,1)[:,:4];w4=np.take_along_axis(w,jj,1);w4/=w4.sum(1,keepdims=True)
    import cv2
    ao=cv2.imdecode(np.frombuffer(base64.b64decode(M['ao'].split(',')[1]),np.uint8),0);h=ao.shape[0]
    AOv=ao[np.clip(((1-UV[:,1])*(h-1)).round().astype(int),0,h-1),np.clip((UV[:,0]*(h-1)).round().astype(int),0,h-1)];TA=cKDTree(P);A=AOv[TA.query(v)[1]]
    print(tg,'点',len(v),'面',len(ix)//3,'最大偏差',d[:,0].max().round(3))
    r={'n':len(v),'p':b((v*10000).round(),'<i2'),'m':b((nr*127).round(),'i1'),'c':b(mean(SC).round(),'u1'),'a':b(A,'u1'),'j':b(jj,'u1'),'w':b((w4*255).round(),'u1'),'i':b(np.array(ix),'<u2')}
    if uvs:r['t']=b((np.clip(np.array(uu),0,1)*65535).round(),'<u2')
    out['l'].append(r)
open(HERE+'/lod.js','w').write('window.FROGLOD='+json.dumps(out,separators=(',',':'))+';');print(os.path.getsize(HERE+'/lod.js')//1024,'KB')
