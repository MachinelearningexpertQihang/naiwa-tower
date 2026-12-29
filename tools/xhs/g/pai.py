def go(s):
    s.ori='landscape';G='game.js'
    s.sub(G,'<button class="tZs" id="tZs"><img src="img/zanshang.jpg"><span>赞赏作者</span></button>','<button class="tZs" id="tZs" data-xz><span>赞赏作者</span></button><button class="tZs" data-xn style="margin-top:64px"><span>发笔记</span></button>')
    s.cut(G,'function sponsor(){','/* 信箱：给新人','function sponsor(){}\n');s.F['v24.js']=s.F['v24.js'].replace('''"<span class='lt2'>· 在 B站 里玩，关注一下我们就能开局。</span>",''','');s.allow=['三连对','对子','三连']
SH=dict(f=1)
