import sys;sys.path.insert(0,'/tmp/bl');T=sys.argv[1];OUT0=sys.argv[2]
AV=sys.argv[4:];sys.argv=['/home/claude/naiwa-tower/well/tools/lv1.py','none','none',OUT0,sys.argv[3] if len(sys.argv)>3 else '24','1'];__file__=sys.argv[0]
src=open(__file__).read();exec(src[:src.index("if RM=='vast'")])
from mathutils import Matrix,Euler,Vector
exec(open(H+'/fine.py').read()) if T!='old' else None
exec(open(H+'/mons.py').read())
clear();random.seed(3);ONLYB=1;import time;t=time.time()
def sun():light('SPOT',5200,(-7,-9,13),(1,.93,.80),(0,0,0),spot_size=1.0,spot_blend=.8,shadow_soft_size=.5);o=C.objects[-1];o.rotation_euler=(Vector((6,0,2))-Vector((-7,-9,13))).to_track_quat('-Z','Y').to_euler();light('AREA',900,(6,-11,6),(.45,.60,.78),(1.2,0,0),shape='RECTANGLE',size=14,size_y=6);light('AREA',900,(6,6,10),(.70,.82,.95),(-.6,0,0),shape='RECTANGLE',size=14,size_y=3)
if T in('statue','old'):
    for i in range(4):statue(2+i*4.0,0,0,.72,**({} if T=='old' else dict(kind=i)))
    sun();shoot('t_'+T,0,-.5,16,4.9,100)
if T in('pad','oldpad'):
    pal(4);pad(2.4,0,1.2,2.0,LF,2.4);lotus(6.0,-.3,.6,1.3);pad(6.0,0,.5,1.4,LF2,1.2);pad(10.6,0,2.2,2.6,LF,4);lotus(13.6,0,.4,.9);sun();shoot('t_'+T,0,-1.6,16,5.4,100)
print(T,round(time.time()-t),'秒')
if T[0]=='c' and len(T)==2:
    k,sd=TOADS[int(T[1])];me=toadstone(k,sd,.05).data;v_=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',v_);os.makedirs(CACHE,exist_ok=True);np.savez(f'{CACHE}/toad{k}{sd}.npz',v=v_.reshape(-1,3),f=np.array([list(q.vertices) for q in me.polygons if len(q.vertices)==4],np.int32))

FULL=os.environ.get('FULL')
if T=='cam':
    [soft(m) for m in(STEM,CAP,CAP2,SOIL,BARK)];os.makedirs(OUT0,exist_ok=True)
    for n in AV or PF:
        clear();random.seed(7);globals()[n]();enrich();plight();ONLYB=0 if FULL else 1;t=time.time();shoot('p_'+n,*PF[n],80);print(n,round(time.time()-t))
if T=='mon':   # 怪物加细节重渲：names…（框从 props.json 拿）
    import json;PB=json.load(open(H+'/../a/props.json'));os.makedirs(OUT0,exist_ok=True)
    for n in AV:
        clear();random.seed(7);globals()[n]();enrich();plight();ONLYB=0 if FULL else 1;t=time.time();shoot('p_'+n,*PB[n],80);print(n,round(time.time()-t))
