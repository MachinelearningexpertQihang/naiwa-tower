CLN='const CL={dirty:0,init(){},up(){}};\n'
def go(s):
    U='ui.js';s.cut('game.js','/* 云存档：先读再写','const earn=',CLN)
    s.cut(U,'const LET=[','/* 头像 =','const LET=[{id:"b1",t:"奶蛙数字门 2 开炮",d:"开张",g:200,b:[["左边","台子上的道具有数字，用奶蛙把它撞到 0，它就归你：双管炮、九管炮、奶瓶炸弹、巨蛙。"],["右边","奶蛙穿过门会变多，和红蛙大军撞在一起，一只换一只。"],["怎么赢","贪左边，右边就会被压下来。红蛙冲到你面前会撞掉城墙。"],["五个世界","40 关，每 8 关一个首领，最后等着你的是奶蛙大魔王。"],["无尽模式","40 秒一波，一波比一波多，隔三波来一个首领。"]],e:"开炮吧。"}];\n')
    s.sub(U,'<button id="nU">${ic("heart")}主页</button>','');s.cut(U,'this.btn("#nU",','}});','',True);s.sub(U,'<button id="nR">排行<small>${stars()} 星</small></button>','');s.sub(U,'this.btn("#nR",()=>this.rank());','')
    s.cut(U,'if(lv===0||!window.GATE_)return f();','})}','return f()}',True);s.cut(U,' async rank(b=1){',' mail(){','')
    s.F['style.css']+='.home .r3{grid-template-columns:1fr 1fr!important}'
