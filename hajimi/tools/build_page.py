"""打一份能直接在手机上点的试玩网页 → /home/claude/hjm_page"""
import os,shutil,base64
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));D='/home/claude/hjm_page';shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
f=base64.b64encode(open('assets/hjm.woff','rb').read()).decode();h=open('index.html',encoding='utf8').read();c=open('style.css',encoding='utf8').read().replace('url(assets/hjm.woff)','url(data:font/woff;base64,'+f+')');open(D+'/style.css','w',encoding='utf8').write(c)
shutil.copytree('img',D+'/img');shutil.copytree('mus',D+'/mus');h=h.replace('<script async src="//s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js"></script><script src="bili.js"></script>','').replace('</title>','</title><meta name="claude:search" content="横屏 3D 猫咪打架游戏：捏一只自己的猫，追过六座城市去救小美。立体小城地图上有天台、公园、学校、街道、小巷、菜市场，回合制加卡点按键，有连招、哈气、老吴、一打多、无尽模式和每日小任务。">');open(D+'/index.html','w',encoding='utf8').write(h)
for q in 'sharp follow vox sfx hits three.min cat scene audio data game mic fight truck net ui'.split():shutil.copy(q+'.js',D)
print(sorted(os.listdir(D)),sum(os.path.getsize(D+'/'+x) for x in os.listdir(D))//1024,'KB')
