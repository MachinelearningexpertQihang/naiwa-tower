SKIP=['const CL={', '<button id="nRank">', 'on("#nRank"', ' async rank(b=4){', ',c:["级别榜"']
KEEP={'<button id="nZan">': '<button data-xz>赞赏</button><button data-xn>发笔记</button>'}

def post(s):
    import re
    # 球场里有个变量也叫 BX，会把排行榜接口盖掉
    for f in s.F:
        if f.endswith('.js'):s.F[f]=re.sub(r'\bBX\.(?=[a-z])','XHB.',s.F[f].replace('window.BX','window.XHB'))
