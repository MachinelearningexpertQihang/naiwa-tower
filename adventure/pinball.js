/* 奶蛙冒险队 · 弹珠台：角度和力度自己选（不做长按自动发）。上半场和下半场都是钉子，中间一只奶蛙抱着桶走来走去，弹进桶里是大奖。
   坐标固定 360×560，画的时候整体缩放；pStep 和画分开，tools/pin.cjs 用它量平均产出 */
"use strict";
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){r=Math.max(0,Math.min(+r||0,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()};
const pc=$("#pcv"),px=pc.getContext("2d"),PB={W:360,H:560};
let P0=null,bet=1,pScale=1;
const PSL=[{k:"cd",n:4},{k:"co",n:3},{k:"cd",n:2},{k:"en",n:1},{k:"cd",n:2},{k:"co",n:3},{k:"cd",n:4}],PC={cd:"#ff8ac8",co:"#ffc53a",en:"#8fd0ff"},PN={cd:"糖果",co:"金币",en:"能量"};
const FLOOR=486,MY=286;
function pinNew(){const pegs=[];for(let r=0;r<4;r++)for(let c=0;c<(r%2?8:7);c++)pegs.push({x:(r%2?29:50)+c*43.3,y:118+r*37,r:5.5,h:0,g:0});
 for(let r=0;r<3;r++)for(let c=0;c<(r%2?7:8);c++)pegs.push({x:(r%2?50:29)+c*43.3,y:352+r*37,r:5.5,h:0,g:0});
 for(const[x,y]of[[62,MY-10],[298,MY-10]])pegs.push({x,y,r:19,h:0,b:1});P0={t:0,pegs,balls:[],parts:[],txt:[],mx:180,mo:0,cool:0,aim:null,fever:0,jk:0,gain:{cd:0,co:0,en:0},hit:PSL.map(()=>0)};glow();return P0}
function glow(){const a=P0.pegs.filter(p=>!p.b);for(let i=0;i<4;i++)a[Math.floor(Math.random()*a.length)].g=1}
function pay(k,n,b,x,y,big){const m=(k==="en"?Math.ceil(Math.sqrt(b.bet)):b.bet)*(P0.fever>0?2:1);n*=m; /* 能量按根号给，不然大注会把扭蛋一下抽空 */P0.gain[k]+=n;SV[k]+=n;P0.txt.push({x,y,s:`${PN[k]} +${n}`,c:PC[k],t:1,big});if(!P0.sim){P0.dirty=1}}
function launch(v){if(P0.cool>0)return;if(!P0.sim){if(SV.mb<bet){AU.k("tick",.5,.7);return toast("弹珠不够，打关卡能赚")}SV.mb-=bet;SV.st.pin=(SV.st.pin||0)+1;P0.dirty=1;AU.twang(v.p);AU.k("whoosh",.4,1.2)}
 P0.cool=.22;const s=170+v.p*560;P0.balls.push({x:180,y:46,vx:v.dx*s,vy:v.dy*s,r:7.5,bet,tr:[],t:0})}
function pStep(dt){const G=P0;G.t+=dt;G.cool-=dt;if(G.fever>0)G.fever-=dt;G.mx=180+Math.sin(G.t*.95)*92;G.mo=Math.max(0,G.mo-dt*2);for(const p of G.pegs)p.h=Math.max(0,p.h-dt*5);for(let i=0;i<7;i++)G.hit[i]=Math.max(0,G.hit[i]-dt*2.5);
 for(const b of G.balls){b.t+=dt;b.tr.push([b.x,b.y]);if(b.tr.length>9)b.tr.shift();const N=4,h=dt/N;for(let q=0;q<N&&!b.dead;q++){b.vy+=680*h;b.x+=b.vx*h;b.y+=b.vy*h;
   if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*.7}if(b.x>360-b.r){b.x=360-b.r;b.vx=-Math.abs(b.vx)*.7}if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)*.6}
   for(const p of G.pegs){const dx=b.x-p.x,dy=b.y-p.y,R=b.r+p.r,d2=dx*dx+dy*dy;if(d2<R*R){const d=Math.sqrt(d2)||1,nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny;b.x=p.x+nx*R;b.y=p.y+ny*R;if(vn<0){const e=p.b?1.9:1.55;b.vx-=e*vn*nx;b.vy-=e*vn*ny;b.vx+=(Math.random()-.5)*36;if(p.b){b.vx+=nx*130;b.vy+=ny*130;if(p.h<.3)pay("co",1,b,p.x,p.y-24)}
       if(!G.sim){if(p.b)AU.k("knock",.6,1.4);else AU.note("marimba",60+[0,2,4,7,9,12,14,16][Math.floor(b.y/70)%8],0,.35,AU.sfx)}p.h=1;if(p.g){p.g=0;pay("cd",1,b,p.x,p.y-14);if(!G.pegs.some(q=>q.g))glow()}}}}
   if(Math.hypot(b.x-G.mx,(b.y-MY+2)*1.25)<19){b.dead=1;G.mo=1;G.jk++;SV.st.jack=(SV.st.jack||0)+1;pay("cd",10,b,G.mx,MY-50,1);pay("co",10,b,G.mx,MY-24,1);pay("en",1,b,G.mx,MY+2,1);if(!G.sim){AU.play("laugh2",.9);AU.play("k_bigkill",.5);for(let i=0;i<26;i++){const a=Math.random()*6.3,v=60+Math.random()*200;G.parts.push({x:G.mx,y:MY,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,t:.9,c:["#ffe14a","#ff8ac8","#8fd0ff","#fff"][i%4]})}}
     if(G.jk%3===0){G.fever=12;G.txt.push({x:180,y:210,s:"奶蛙狂欢！12 秒双倍",c:"#ffe14a",t:2,big:1})}break}
   if(b.y>FLOOR){const i=Math.max(0,Math.min(6,Math.floor(b.x/(360/7)))),s=PSL[i];b.dead=1;G.hit[i]=1;pay(s.k,s.n,b,(i+.5)*360/7,FLOOR-16);if(!G.sim)AU.play("k_coin",.5,1+s.n*.08)}
   if(b.t>14)b.vx+=(Math.random()-.5)*60}}
 G.balls=G.balls.filter(b=>!b.dead);for(const p of G.parts){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt}G.parts=G.parts.filter(p=>p.t>0);for(const t of G.txt){t.t-=dt;t.y-=26*dt}G.txt=G.txt.filter(t=>t.t>0)}
/* ---------- 画 ---------- */
let pBase=null;
function pinSize(){const b=pc.parentElement.getBoundingClientRect(),s=Math.max(.35,Math.min((b.width-16)/PB.W,(b.height-18)/PB.H)),d=Math.min(2,devicePixelRatio||1);pScale=s*d;pc.width=PB.W*pScale;pc.height=PB.H*pScale;pc.style.width=PB.W*s+"px";pc.style.height=PB.H*s+"px";
 pBase=document.createElement("canvas");pBase.width=pc.width;pBase.height=pc.height;const g=pBase.getContext("2d");g.scale(pScale,pScale);const bg=IMG["bg_low3"];g.fillStyle="#2a1a3a";g.fillRect(0,0,360,560);if(bg){const k=Math.max(360/bg.width,560/bg.height);g.globalAlpha=.55;g.drawImage(bg,(360-bg.width*k)/2,0,bg.width*k,bg.height*k);g.globalAlpha=1}
 let q=g.createLinearGradient(0,0,0,560);q.addColorStop(0,"rgba(30,14,50,.55)");q.addColorStop(.5,"rgba(30,14,50,.25)");q.addColorStop(1,"rgba(16,6,30,.85)");g.fillStyle=q;g.fillRect(0,0,360,560);
 g.fillStyle="rgba(0,0,0,.35)";g.beginPath();g.roundRect(66,MY-4,228,34,17);g.fill();
 const sw=360/7;PSL.forEach((s,i)=>{const x0=i*sw;q=g.createLinearGradient(0,FLOOR,0,560);q.addColorStop(0,PC[s.k]+"22");q.addColorStop(1,PC[s.k]+"aa");g.fillStyle=q;g.fillRect(x0+3,FLOOR,sw-6,74);g.fillStyle="#fff";g.textAlign="center";g.font="900 21px -apple-system,PingFang SC,sans-serif";g.fillText("+"+s.n,x0+sw/2,FLOOR+38);g.font="800 12px -apple-system,PingFang SC,sans-serif";g.fillText(PN[s.k],x0+sw/2,FLOOR+56)});
 for(let i=1;i<7;i++){q=g.createLinearGradient(i*sw-4,0,i*sw+4,0);q.addColorStop(0,"#8a5a28");q.addColorStop(.5,"#ffd890");q.addColorStop(1,"#6a3c18");g.fillStyle=q;g.beginPath();g.roundRect(i*sw-3.5,FLOOR-14,7,90,4);g.fill()}}
function pinDraw(){const G=P0,g=px;g.setTransform(1,0,0,1,0,0);g.drawImage(pBase,0,0);g.setTransform(pScale,0,0,pScale,0,0);
 if(G.fever>0){g.fillStyle=`hsla(${G.t*200%360},90%,60%,.16)`;g.fillRect(0,0,360,560)}
 G.hit.forEach((h,i)=>{if(h>0){g.globalAlpha=h*.7;g.fillStyle="#fff";g.fillRect(i*360/7+3,FLOOR,360/7-6,74);g.globalAlpha=1}});
 for(const p of G.pegs){const r=p.r*(1+p.h*.35);g.fillStyle="rgba(0,0,0,.35)";g.beginPath();g.arc(p.x+1.5,p.y+3,r,0,6.3);g.fill();if(p.g||p.h>0){const q=g.createRadialGradient(p.x,p.y,1,p.x,p.y,r*3.2);q.addColorStop(0,p.g?"rgba(255,140,200,.75)":"rgba(255,240,180,.7)");q.addColorStop(1,"rgba(255,200,120,0)");g.fillStyle=q;g.beginPath();g.arc(p.x,p.y,r*3.2,0,6.3);g.fill()}
  const q=g.createRadialGradient(p.x-r*.35,p.y-r*.4,r*.1,p.x,p.y,r);if(p.b){q.addColorStop(0,"#fff");q.addColorStop(.35,"#ffd23e");q.addColorStop(1,"#c0660a")}else if(p.g){q.addColorStop(0,"#fff");q.addColorStop(1,"#ff6ab4")}else{q.addColorStop(0,"#fff");q.addColorStop(1,"#b59ad8")}g.fillStyle=q;g.beginPath();g.arc(p.x,p.y,r,0,6.3);g.fill();if(p.b){g.fillStyle="#6a3000";g.font="900 11px -apple-system,PingFang SC,sans-serif";g.textAlign="center";g.fillText("金币",p.x,p.y+4)}}
 // 抱着桶的奶蛙：桶口就是大奖
 {const i=IMG.nw,x0=G.mx,k=1+G.mo*.14;if(i){const w=62*k,h=w*i.height/i.width;g.drawImage(i,x0-w/2,MY+28-h,w,h)}const y0=MY-2,R=23*k;let q=g.createLinearGradient(x0-R,0,x0+R,0);q.addColorStop(0,"#9a1f3a");q.addColorStop(.45,"#ff6a86");q.addColorStop(1,"#7a1428");g.fillStyle=q;g.beginPath();g.moveTo(x0-R,y0);g.lineTo(x0-R*.74,y0+30);g.quadraticCurveTo(x0,y0+37,x0+R*.74,y0+30);g.lineTo(x0+R,y0);g.closePath();g.fill();
  g.fillStyle="#2a0610";g.strokeStyle="#ffd23e";g.lineWidth=3.5;g.beginPath();g.ellipse(x0,y0,R,8*k,0,0,6.3);g.fill();g.stroke();g.fillStyle="#fff3b0";g.font="900 13px -apple-system,PingFang SC,sans-serif";g.textAlign="center";g.fillText("大奖",x0,y0+25)}
 for(const b of G.balls){b.tr.forEach((t,i)=>{g.globalAlpha=i/9*.35;g.fillStyle="#bfeaff";g.beginPath();g.arc(t[0],t[1],b.r*i/9,0,6.3);g.fill()});g.globalAlpha=1;const q=g.createRadialGradient(b.x-2.5,b.y-3,1,b.x,b.y,b.r);q.addColorStop(0,"#fff");q.addColorStop(.4,"#8fe0ff");q.addColorStop(1,"#2a7ac8");g.fillStyle=q;g.beginPath();g.arc(b.x,b.y,b.r,0,6.3);g.fill()}
 // 发射口：弹弓架在顶上，手指在哪边就往哪边弹
 const v=pinVec();if(v){const s=170+v.p*560;let x0=180,y0=46,vx=v.dx*s,vy=v.dy*s;for(let i=0;i<13;i++){x0+=vx*.03;y0+=vy*.03;vy+=680*.03;if(x0<8||x0>352)vx=-vx*.7;g.globalAlpha=1-i/14;g.fillStyle="#fff";g.beginPath();g.arc(x0,y0,3,0,6.3);g.fill()}g.globalAlpha=1;g.fillStyle="rgba(0,0,0,.5)";g.beginPath();g.roundRect(120,8,120,10,5);g.fill();g.fillStyle=`hsl(${120-v.p*110},90%,60%)`;g.beginPath();g.roundRect(120,8,120*v.p,10,5);g.fill()}
 g.save();g.translate(180,46);if(v)g.rotate(Math.atan2(-v.dx,v.dy));g.strokeStyle="#4a2608";g.lineWidth=11;g.lineCap="round";g.beginPath();g.moveTo(-22,8);g.lineTo(-18,-14);g.moveTo(22,8);g.lineTo(18,-14);g.stroke();g.strokeStyle="#b07a44";g.lineWidth=6;g.stroke();const pl=v?v.p*22:0;g.strokeStyle="#e04a3a";g.lineWidth=4;g.beginPath();g.moveTo(-20,2);g.lineTo(0,-pl);g.lineTo(20,2);g.stroke();const q=g.createRadialGradient(-2,-pl-2,1,0,-pl,8);q.addColorStop(0,"#fff");q.addColorStop(1,"#4aa8e8");g.fillStyle=q;g.beginPath();g.arc(0,-pl,7.5,0,6.3);g.fill();g.restore();
 for(const p of G.parts){g.globalAlpha=Math.min(1,p.t*2);g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,3.5,0,6.3);g.fill()}
 g.textAlign="center";for(const t of G.txt){g.globalAlpha=Math.min(1,t.t*2);g.font=`900 ${t.big?20:15}px -apple-system,PingFang SC,sans-serif`;g.lineWidth=4;g.strokeStyle="rgba(20,6,30,.85)";const X=Math.max(50,Math.min(310,t.x));g.strokeText(t.s,X,t.y);g.fillStyle=t.c;g.fillText(t.s,X,t.y)}g.globalAlpha=1}
const pinPt=e=>{const r=pc.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*360,y:(e.clientY-r.top)/r.height*560}};
function pinVec(){const a=P0&&P0.aim;if(!a)return null;const dx=a.x-180,dy=a.y-46,l=Math.hypot(dx,dy);if(l<26)return null;let an=Math.atan2(dx,dy);an=Math.max(-1.45,Math.min(1.45,an));return{dx:Math.sin(an),dy:Math.cos(an),p:Math.min(1,(l-26)/270)}}
pc.addEventListener("pointerdown",e=>{AU.init();if(!P0)return;P0.aim=pinPt(e);try{pc.setPointerCapture(e.pointerId)}catch(_){}});pc.addEventListener("pointermove",e=>{if(P0&&P0.aim)P0.aim=pinPt(e)});
pc.addEventListener("pointerup",()=>{const v=pinVec();if(P0)P0.aim=null;if(v)launch(v)});pc.addEventListener("pointercancel",()=>{if(P0)P0.aim=null});
let pLast=0,pUI=0;function pinLoop(t){if(!P0||$("#pin").hidden){P0=null;return}requestAnimationFrame(pinLoop);const dt=Math.max(0,Math.min(.034,(t-pLast)/1000));pLast=t;pStep(dt);pinDraw();if(t-pUI>120){pUI=t;$("#pCur").innerHTML=cur4()}if(P0.dirty&&(!P0.balls.length||t-(P0.sv||0)>4000)){P0.sv=t;P0.dirty=0;save()}}
function drawBet(){$("#bets").innerHTML=[1,5,20,100].map(b=>`<button class="${b===bet?"on":""}" data-b="${b}">${b} 颗</button>`).join("");on("#bets button",b=>{click();bet=+b.dataset.b;drawBet()})}
$("#pinB").onclick=async()=>{click();await Promise.race([need(["bg_low3","nw"]),new Promise(r=>setTimeout(r,2500))]);show("pin");BGM.set("pin");pinNew();drawBet();$("#pCur").innerHTML=cur4();pinSize();pLast=performance.now();requestAnimationFrame(pinLoop);if(!SV.seen.pin){SV.seen.pin=1;save();if(SV.tu>=9)toast("按住往下拖：方向是角度，拖得越远越用力")}};
$("#pinX").onclick=()=>{click();if(P0&&P0.dirty)save();P0=null;goMap()};addEventListener("resize",()=>{if(P0)pinSize()});
