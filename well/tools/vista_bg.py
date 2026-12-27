"""游戏第一间房身后的远景：全景去掉近处木台、主角和水母。PYTHONPATH=/tmp/bl python3 vista_bg.py 目录 采样，再跑 vista_fog.py"""
import os,re
_h=os.path.dirname(os.path.abspath(__file__));t=open(_h+'/vista.py').read()
i=t.index('# 近处：坑边挑出去');j=t.index('# 灯水母，远远几只');k=t.index('def light(t,e,p,c',j)
t=t[:i]+'X,Z=1.15,.0\n'+t[k:]
t=re.sub(r"light\('POINT',62,.*?\);",'',t,1).replace('resolution_x=1600','resolution_x=2000').replace('resolution_y=900','resolution_y=1125')
exec(compile(t,_h+'/vista.py','exec'))
