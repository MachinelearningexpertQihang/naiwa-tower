def go(s):
    s.ori='landscape';s.rm('zan.js')
    s.F['xt.js']='''(function(){var t0=titleScreen;titleScreen=function(){t0.apply(this,arguments);var L=document.querySelectorAll(".tRow"),r=L[L.length-1];if(!r||r.querySelector("[data-xn]"))return;[["xz","赞赏"],["xn","发笔记"]].forEach(function(q){var b=document.createElement("button");b.className="btn dark sm";b.setAttribute("data-"+q[0],"");b.textContent=q[1];r.appendChild(b)})}})();'''
    s.F['index.html']=s.F['index.html'].replace('</body>','<script src="xt.js"></script></body>');s.sub('mail.js','"<b>不用关注也能玩了</b>：打开就能玩。每局第一次全军覆没时，关注 UP 主可以免费复活一次，已经关注的直接送。",','');s.allow=['关注福利']
SH=dict(f=1)
