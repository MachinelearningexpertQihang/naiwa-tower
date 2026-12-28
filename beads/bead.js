/* 豆子怎么画、钉板怎么画。每颗豆 = 预先画好的小图，按颜色和化开程度存着 */
const PC={};PAL.forEach(([k,n,h],i)=>PC[k]={k,n,h,i,r:[1,3,5].map(a=>parseInt(h.slice(a,a+2),16))});
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=(c,a=1)=>`rgba(${c.map(v=>Math.max(0,Math.min(255,v))|0).join()},${a})`,LV=10;
const BD=(()=>{let S=0,M=new Map();
// m 0..1 化开；b 0..1 烤焦
function draw(g,x,y,s,k,m,b){let c=PC[k].r;const lum=(c[0]*.3+c[1]*.59+c[2]*.11)/255;if(b>0)c=mixc(c,[96,58,30],b*.62);const hi=mixc(c,[255,255,255],.42),lo=mixc(c,lum>.8?[196,164,128]:[18,8,24],lum<.14?.35:.30),cx=x+s/2,cy=y+s/2,r=s*(.455+.075*m),q=s*(.455-.20*m*m);   // q 圆角
 const P=()=>{g.beginPath();g.roundRect(cx-r,cy-r,r*2,r*2,Math.min(r,q))};
 if(m<.5){g.save();g.globalAlpha=(.5-m)*.7;g.fillStyle='#7a5230';g.beginPath();g.ellipse(cx+s*.05,cy+s*.09,r,r,0,0,7);g.fill();g.restore()}
 let gr=g.createLinearGradient(cx-r*.7,cy-r,cx+r*.6,cy+r);gr.addColorStop(0,css(mixc(c,hi,.62-.42*m)));gr.addColorStop(.45,css(c));gr.addColorStop(1,css(mixc(c,lo,.75-.5*m)));P();g.fillStyle=gr;g.fill();
 // 顶上一圈平台
 if(m<.92){g.globalAlpha=1-m;g.beginPath();g.arc(cx,cy,r*.80,0,7);g.fillStyle=css(mixc(c,hi,.16));g.fill();g.globalAlpha=1}
 const h=s*.205*(1-m*.97);if(h>s*.02){g.beginPath();g.arc(cx,cy,h,0,7);g.fillStyle=css(mixc(lo,[40,22,14],.35));g.fill();if(m<.35){g.beginPath();g.arc(cx+h*.10,cy+h*.16,h*.66,0,7);g.fillStyle='#efe3cf';g.fill();g.beginPath();g.arc(cx,cy+h*.02,h*.52,0,7);g.fillStyle='#fffaf0';g.fill()}g.beginPath();g.arc(cx,cy,h,.5,2.4);g.lineWidth=s*.03;g.strokeStyle=css(hi,.75);g.stroke()}
 // 高光：没化时是一小弯，化开后是一片
 g.lineCap='round';g.beginPath();g.arc(cx,cy,r*(.70-.05*m),3.5-.1*m,4.5+.1*m);g.lineWidth=s*(.075+.02*m);g.strokeStyle=`rgba(255,255,255,${lum<.2?.34:.62-.22*m})`;g.stroke();
 if(m>.5){g.save();P();g.clip();g.globalAlpha=(m-.5)*.34;g.fillStyle='#fff';g.beginPath();g.ellipse(cx-s*.12,cy-s*.2,s*.34,s*.16,-.6,0,7);g.fill();g.restore()}
 if(b>.3){g.globalAlpha=(b-.3)*.9;g.fillStyle='#3a2012';for(const[a,d,e]of[[.3,.32,.09],[.64,.6,.12],[.42,.74,.07],[.72,.26,.06]]){g.beginPath();g.arc(x+s*a,y+s*d,s*e,0,7);g.fill()}g.globalAlpha=1}}
function sp(k,s,m,b){s=Math.round(s);if(s!==S){S=s;M.clear()}m=Math.round(Math.max(0,Math.min(1,m))*LV);b=Math.round(Math.max(0,Math.min(1,b))*4);const id=k+m+'_'+b;let c=M.get(id);if(!c){c=document.createElement('canvas');c.width=c.height=Math.ceil(s*1.24);draw(c.getContext('2d'),s*.12,s*.12,s,k,m/LV,b/4);M.set(id,c)}return c}
return{draw,put(g,k,x,y,s,m=0,b=0){g.drawImage(sp(k,s,m,b),x-s*.12,y-s*.12,s*1.24,s*1.24)},
 // 小图（卡片用）
 thumb(cv,grid,px=320,m=0){const n=grid.length,g=cv.getContext('2d');cv.width=cv.height=px;const s=px/n;g.clearRect(0,0,px,px);grid.forEach((r,y)=>[...r].forEach((k,x)=>{if(k!=='.')draw(g,x*s,y*s,s,k,m,0)}))},
 heap(cv,k){const g=cv.getContext('2d');cv.width=156;cv.height=138;const P=[[30,86],[66,92],[102,84],[14,64],[48,62],[84,60],[112,58],[32,38],[66,34],[98,36],[62,12]];g.save();g.beginPath();g.ellipse(80,118,66,14,0,0,7);g.fillStyle='#00000014';g.fill();g.restore();P.forEach(([x,y],i)=>{g.save();g.translate(x+20,y+20);g.rotate(i*1.7);g.scale(1,i%3===1?.72:.94);draw(g,-20,-20,40,k,0,0);g.restore()})}}})();
