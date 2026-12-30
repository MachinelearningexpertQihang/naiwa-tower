/* 同一间栽了三回：可以直接去下一间 */
{let rm=-1,n=0,was=0;const st=()=>{try{return GM.h&&GM.h.st}catch(e){return""}};setInterval(()=>{if(!window.GM||!GM.r)return;const i=GM.r.i;if(i!==rm){rm=i;n=0;was=0}const d=st()==="dead"||st()==="grab";if(d&&!was)n++;was=d},120);
 const can=()=>{const R=RJ.rooms[rm],N=RJ.rooms[rm+1];return!!R&&!!N&&!/^(z|e|u_t)/.test(R.id)&&!/^z4/.test(N.id)};
 window.ADC={n:6,at:"left:14px;top:14px",home:()=>GM.mode==="play"&&n>=3&&can()&&!document.querySelector("#pg.on"),txt:()=>"跳过这一间",ok(){GM.load(GM.r.i+1);return"到下一间了"}}}
