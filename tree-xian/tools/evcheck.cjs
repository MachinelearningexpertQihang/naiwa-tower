// 查事件：每个境界数量、id 重复、need 有没有人给、效果字段拼错、哪些选项太亏
const N=require('../num.js'),EV=require('../ev.js');N.setEV(EV);let bad=0;const er=(...a)=>{bad++;console.log('✗',...a)};const c={},ids=new Set,F=new Set;
for(const e of EV){c[e.r]=(c[e.r]||0)+1;if(ids.has(e.id))er('重复',e.id);ids.add(e.id);if(e.c.length<2)er('选项少',e.id);if(e.d.length>75)er('太长',e.id,e.d.length);for(const o of e.c){if((o.p!=null||o.k)&&!o.n)er('没写失败',e.id);if(o.p==null&&!o.k&&o.n)er('没写把握',e.id);for(const r of[o.y,o.n])if(r){for(const k in r[1])if(!'xwldgsbf'.includes(k))er('字段',e.id,k);if(r[1].f)F.add(r[1].f)}}}
for(const e of EV)if(e.need&&!F.has(e.need))er('没人给',e.need);console.log('各境界',c,'共',EV.length,bad?bad+' 处不对':'没问题');
