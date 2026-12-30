/* 看奶蛙的腿和手：每个职业走路四帧 + 国王六种坐骑，放大 → /tmp/km/legs.jpg */
const{open}=require('./page.cjs');(async()=>{const{b,p,er}=await open({dpr:2,vp:{width:1000,height:462}});await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=2000;c.height=1750;const G=c.getContext('2d');G.fillStyle='#8a6aa8';G.fillRect(0,0,2000,1750);TU.on=0;S.tut=1;begin(0,'s');W.ppl=[];const out=[];
 VW.__t(G,(g,man_,king_)=>{const J='vil ham bow sic lan shd bum'.split(' ');
  J.forEach((j,r)=>{for(let k=0;k<5;k++){G.save();G.translate(100+(r%2)*1000+k*190,300*Math.floor(r/2)+280);G.scale(3.4,3.4);G.translate(0,-VW.GY);man_({job:j,x:0,dir:k===4?-1:1,v:k?40:0,ph:k*Math.PI/2-.17,id:k,at:k===3?.2:0,c:0,stun:0,hit:0});G.restore()}});
  ['che0','niao','niu','che','yang','yun'].forEach((m,i)=>{S.mount=m;W.sch=i%2?'b':'s';G.save();G.translate(170+i*330,1540);G.scale(3.1,3.1);G.translate(0,-VW.GY);king_({x:0,dir:1,v:60,ph:i*.9+.4,at:0,inv:0,iron:0});G.restore()});
  W.sch='s';for(let i=0;i<3;i++){G.save();G.translate(1250+i*230,1180);G.scale(3.4,3.4);G.translate(0,-VW.GY);king_({x:0,dir:1,v:i?60:0,qp:i*1.5,at:0,inv:0,iron:0},1);G.restore()}});
 return c.toDataURL('image/jpeg',.92)});require('fs').writeFileSync('/tmp/km/legs.jpg',Buffer.from(r.split(',')[1],'base64'));console.log([...new Set(er)].join('\n'));await b.close()})()
