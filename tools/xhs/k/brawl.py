SKIP=['const CL={', 'on("#bR2"', ' zan(){']
KEEP={'<button id="bR2">': '<button id="bR2">排行榜</button><button data-xz>赞赏</button><button data-xn>发笔记</button>'}
def post(s):s.cut0('ui.js',' zan(){',' async rank(b=1)','')
