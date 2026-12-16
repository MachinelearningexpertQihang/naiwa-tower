const {makeBoard}=require('../phys.js');
const N=+process.argv[2]||20000;let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
const O={rand:R,eP:+(process.env.EP||.3),kick:+(process.env.KICK||1.2)};if(process.env.NOB)O.bumps=[];if(process.env.BUMPS)O.bumps=JSON.parse(process.env.BUMPS);if(process.env.SW)O.slotW=JSON.parse(process.env.SW);if(process.env.PK)O.pockets=JSON.parse(process.env.PK);const B=makeBoard(O);if(process.env.NOP)B.paddle=null;if(process.env.GATE&&process.env.GATE)B.gate=JSON.parse(process.env.GATE&&process.env.GATE);const cnt=Array(9).fill(0);const pk={jack:0,mid:0};B.onPocket=(b,q)=>{pk[q.k]++;done=9};let done=-1;let tsum=0,hits=0,stuck=0;
B.onHit=()=>hits++;
for(let i=0;i<N;i++){const x=B.gate[0]+R()*(B.gate[1]-B.gate[0]);B.t=R()*100;const b=B.drop(x);let t=0;done=-1;B.onSlot=(bb,s)=>{done=s};
 while(done<0&&t<40){B.step(1/60);t+=1/60}if(done<0){stuck++;B.balls.length=0;continue}if(done<9)cnt[done]++;tsum+=t}
const p=cnt.map(c=>c/N);console.log('slot %',p.map(x=>(x*100).toFixed(2)).join(' '));
const ring=[p[4],p[3]+p[5],p[2]+p[6],p[1]+p[7],p[0]+p[8]];console.log('rings center→edge %',ring.map(x=>(x*100).toFixed(2)).join(' '));
console.log('jack %',(pk.jack/N*100).toFixed(2),'mid %',(pk.mid/N*100).toFixed(2));console.log('avg fall s',(tsum/N).toFixed(2),'hits/ball',(hits/N).toFixed(1),'stuck',stuck);
