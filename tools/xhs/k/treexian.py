SKIP=['/* ---------- 云存档（0.4', 'data-m="rank">', 'if(!T||!T.getRankList', '还没有人上榜', '我还没上榜', '的真玩家', '这个境界暂时', '找同境的玩家', '<img referrerpolicy', 'BX', 'panel("排行榜"', ',["cloud"']
KEEP={'<button class="bt" data-m="zan">': '<button class="bt" data-xz>赞赏</button><button class="bt" data-xn>发笔记</button>'}
EDIT=[("    s.F['app.js']=s.F['app.js'].replace('天骄榜上全是真玩家','天骄榜上一个比一个能打')\n", '')]
