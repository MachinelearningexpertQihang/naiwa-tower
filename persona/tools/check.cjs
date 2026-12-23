const C=require('../core.js'),{DIM,QS,PS,HD}=require('../data.js');
const N=100000,R=Math.random;
function run(gen,label){const cnt={},near=[0,0,0];let fu=0;
 for(let t=0;t<N;t++){const a=gen(),v=C.vec(a);let f=C.fit(v.k);let h=C.hidden(a,{pos:a.map(()=>R()*3|0),ms:2e5},v,f);if(!h&&C.need(f)){fu++;const q=C.asks(f);f=C.settle(f,q.map(x=>x.o[R()*3|0].i))}
  const id=h||f[0].id;cnt[id]=(cnt[id]||0)+1}
 console.log('\n'+label,'追问率',(fu/N*100).toFixed(1)+'%');
 console.log([...PS,...Object.values(HD)].map(p=>p.n+' '+((cnt[p.id]||0)/N*100).toFixed(2)).join('  '))}
run(()=>QS.map(()=>1+(R()*3|0)),'乱答');
/* 像真人：每维先抽一个倾向，两题跟着倾向走，偏中间 */
run(()=>{const b={};DIM.forEach(d=>b[d[0]]=2+(R()+R()+R()-1.5)*1.5);return QS.map(q=>Math.max(1,Math.min(3,Math.round(b[q[0]]+(R()+R()-1)*.9))))},'像真人');
/* 按人设答：该人格的维度按目标答（有噪声），其他乱答，能不能认出来 */
let bad=[];for(const p of PS){let ok=0,t3=0;const mis={};for(let t=0;t<3000;t++){const a=QS.map(q=>q[0] in p.k?Math.max(1,Math.min(3,Math.round(p.k[q[0]]+(R()+R()-1)*.7))):1+(R()*3|0));const f=C.fit(C.vec(a).k);if(f[0].id===p.id)ok++;else mis[f[0].id]=(mis[f[0].id]||0)+1;if(f.slice(0,3).some(x=>x.id===p.id))t3++}
 console.log(p.n.padEnd(7,'　'),'第一',(ok/30).toFixed(0)+'%','前三',(t3/30).toFixed(0)+'%',Object.entries(mis).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]+(x[1]/30|0)).join(' '));if(ok<2400)bad.push(p.n)}
console.log('认不准的：',bad.join(' ')||'没有');
