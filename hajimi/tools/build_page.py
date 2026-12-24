"""打一份能直接在手机上点的试玩网页 → /home/claude/hjm_page"""
import os,shutil,base64
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));D='/home/claude/hjm_page';shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
f=base64.b64encode(open('assets/hjm.woff','rb').read()).decode();h=open('index.html',encoding='utf8').read();c=open('style.css',encoding='utf8').read().replace('url(assets/hjm.woff)','url(data:font/woff;base64,'+f+')');open(D+'/style.css','w',encoding='utf8').write(c)
h=h.replace('</title>','</title><meta name="claude:search" content="横屏 3D 猫咪打架小游戏：先捏一只自己的猫，再到小城地图上的天台、公园、学校、街道、小巷、菜市场跟十二只猫打架。回合制加卡点按键，有连招、绝招和夸张的表情动作。">');open(D+'/index.html','w',encoding='utf8').write(h)
for q in 'sharp sfx three.min cat scene audio data game mic fight truck ui'.split():shutil.copy(q+'.js',D)
print(sorted(os.listdir(D)),sum(os.path.getsize(D+'/'+x) for x in os.listdir(D))//1024,'KB')
