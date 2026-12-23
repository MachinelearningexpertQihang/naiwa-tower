/* 画面：低分辨率画布，一格 = 整数个设备像素 */
"use strict";
/* 破绽：{x,y,t,l}，app.js 管出现和点中 */let WP=null;
const V=(()=>{const cv=document.querySelector("#cv"),g=cv.getContext("2d");let lv=null,W=184,H=200,K=6,G=170,TX=130,FX=60,sc=null,rn=-1,fade=0;const im={},ld=n=>{const i=new Image;i.src=`img/${n}.png`;im[n]=i};["gear","f_nw",...N.PAL.map(p=>"f_"+p[0])].forEach(ld);
const P=[],T=[],D=[];let shake=0,treeX=0,sw=-1,swD=.2,face=0,blink=0,zap=0,flash=0,t=0,lean=0,jt=null,hop=0;const rnd=(a,b)=>a+Math.random()*(b-a),FT="12px PX";
function size(){const b=document.querySelector("#sc"),dpr=window.devicePixelRatio||1,w=b.clientWidth,h=b.clientHeight;if(!w||!h)return;K=Math.max(1,Math.round(w*dpr/184));W=Math.ceil(w*dpr/K);H=Math.ceil(h*dpr/K);cv.width=W;cv.height=H;cv.style.width=W*K/dpr+"px";cv.style.height=H*K/dpr+"px";{const u=document.querySelector("#ui");G=H-Math.round((u?u.offsetHeight:150)*dpr/K)-14}TX=Math.round(W*.7);FX=Math.round(W*.33);rn=-1;g.imageSmoothingEnabled=false}
const scale=()=>K/(window.devicePixelRatio||1);
let kn=-1;function realm(r,k=2){r=Math.min(6,r);if(r===rn&&k===kn)return;rn=r;kn=k;sc=ART.scene(r,W,H,G,k);lv=LIVE.get(r,W,H,G)}
/* 弹出的零件 */
const chip=(n,x,y,C,v=1)=>{for(let i=0;i<n&&P.length<140;i++)P.push({x,y,vx:rnd(-46,-8)*v,vy:rnd(-70,-10)*v,g:190,l:rnd(.35,.8),c:C[Math.random()*C.length|0],s:Math.random()<.4?2:1})};
const leaf=n=>{const C=sc.t.T.lf;for(let i=0;i<n&&P.length<140;i++)P.push({x:TX+rnd(-42,42),y:G-rnd(56,110),vx:rnd(-9,9),vy:rnd(6,18),g:7,l:rnd(1.4,2.8),c:C[1+(Math.random()*4|0)],s:2,w:rnd(0,6)})};
const txt=(s,x,y,c,b)=>{if(b)T.length=0;if(T.length>6)T.shift();T.push({s,x,y,c,l:b?.95:.7,b})};
/* 掉东西：蹦一下 → 换上的飞进格子，换不上的碎成木头 */
const drop=(slot,q,up,w,e)=>{if(D.length>7)D.shift();D.push({slot,q,up,w,e,x:TX-14,y:G-46,vx:rnd(-62,-26),vy:rnd(-95,-60),t:0})};
function swing(d){sw=0;swD=d}
function hitFx(o,S){const T0=sc.t.T.tr;treeX=o.crit?3:2;face=o.crit?.5:.16;chip(o.crit?12:5,TX-17,G-30+rnd(-4,4),[T0[2],T0[3],"#f0c888"],o.crit?1.5:1);if(Math.random()<.35)leaf(1);if(o.crit){leaf(5);shake=.22;flash=.05}if(o.e&&o.crit)txt(N.fmt(o.e),TX-22+rnd(-10,10),G-52+rnd(-8,4),o.crit?"#ffe14a":"#fff",o.crit)}
const icon=(slot,i,x,y,s=1)=>g.drawImage(im.gear,((i.e||0)*2+(i.q>=4?1:0))*24,slot*24,24,24,Math.round(x),Math.round(y),24*s,24*s);
const outl=(s,x,y,c)=>{x=Math.round(x);y=Math.round(y);g.fillStyle="#120c22";for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])g.fillText(s,x+a,y+b);g.fillStyle=c;g.fillText(s,x,y)};
function frog(S,x,y,o={}){const f=im.f_nw;if(!f.width)return;const p=sw<0?0:sw/swD;/* 0→.45 抡起，→.6 砸下，→1 收回 */const a=sw<0?Math.sin(t*2.4)*.04-.5:p<.45?-.5-1.5*Math.sin(p/.45*1.57):p<.6?-2+(p-.45)/.15*2.9:.9-(p-.6)/.4*1.4,ln=sw<0?0:p<.45?-2*p/.45:p<.6?4:4*(1-(p-.6)/.4),b=sw<0?Math.round(Math.sin(t*2.4)*.6):0;x=Math.round(x+ln);y=Math.round(y);
 g.fillStyle="#0006";g.fillRect(x-14,y-1,30,3);g.save();if(o.flip){g.translate(x*2,0);g.scale(-1,1)}const bh=f.height+b,bw=f.width,wg=S.run.g.wg;if(wg){/* 翼：左右各一片，跟着呼吸扇，挥斧时张开 */const e=(wg.e||0)*2+(wg.q>=4?1:0),fl=.82+Math.sin(t*3.2)*.16+(p?.22*Math.sin(p*3.14):0);for(const d of[-1,1]){g.save();g.translate(x-1+d*2,y-34);g.scale(d*fl,1);g.drawImage(im.gear,e*24,144,24,24,1,-22,34,34);g.restore()}}if(o.zap&&(t*30|0)%2){g.filter="brightness(0) invert(1)"}g.drawImage(f,0,0,f.width,f.height,x-bw/2|0,y-bh,bw,bh);g.filter="none";
 const G0=S.run.g;if(G0.hd){/* 冠浮在头顶上面，不压脸；星球、日冕、星系这些飘得更高 */const e=G0.hd.e||0;icon(1,G0.hd,x-10,y-bh-(e>0&&e<4?25+Math.round(Math.sin(t*1.7)*1.4):19))}
 /* 斧头：放大一倍，越夸张越好笑 */const q=G0.ax?(G0.ax.e||0)*2+(G0.ax.q>=4?1:0):0;g.translate(x+12,y-28);g.rotate(a);g.drawImage(im.gear,q*24,0,24,24,-5,-26,31,31);g.restore()}
function pals(S){/* 只站最近来的 3 个，不挤 */const L=N.PAL.filter(p=>S.pal[p[0]]>0).slice(-1);L.forEach((p,i)=>{const f=im["f_"+p[0]];if(!f.width)return;const x=.92*W,dn=9,h=Math.max(0,Math.sin(t*(5+i*.7)+i*2))*3,y=G+dn-h;g.fillStyle="#0005";g.fillRect(x-9|0,G+dn-1,20,2);g.drawImage(f,x-f.width/2|0,y-f.height|0)})}
/* 奶蛙身后：超脱 3 境有光圈，6 境光圈带芒，无敌有金色法相 */
let fx_=null;function aura(x,y,m,iv){const R=ART.R;if(iv&&im.f_nw.width){if(!fx_){const f=im.f_nw,c=document.createElement("canvas");c.width=f.width;c.height=f.height;const q=c.getContext("2d");q.drawImage(f,0,0);q.globalCompositeOperation="source-atop";q.fillStyle="#ffc83cd0";q.fillRect(0,0,c.width,c.height);fx_=c}const h=im.f_nw.height*2.5,w=im.f_nw.width*2.5;g.globalAlpha=.34+.1*Math.sin(t*1.5);g.drawImage(fx_,x-w/2|0,y-h+4+Math.sin(t*.9)*2|0,w|0,h|0);g.globalAlpha=1}
 if(m<3&&!iv)return;const cx=x,cy=y-44,r=iv?27:m>=6?23:20,C=iv?["#fff6c0","#ffd23f"]:["#fff0b0","#f0b040"];for(let i=0;i<72;i++){const a=i/72*6.283;R(g,(i+(t*20|0))%9<2?C[0]:C[1],cx+Math.cos(a)*r,cy+Math.sin(a)*r,1,1);if((m>=6||iv)&&i%6===0){const l=iv?7:4;for(let q=2;q<l;q++)R(g,C[1],cx+Math.cos(a+t*.3)*(r+q),cy+Math.sin(a+t*.3)*(r+q),1,1)}}}
function step(dt){t+=dt;if(sw>=0){sw+=dt;if(sw>=swD)sw=-1}face=Math.max(0,face-dt);shake=Math.max(0,shake-dt);flash=Math.max(0,flash-dt);zap=Math.max(0,zap-dt);treeX*=Math.pow(.0001,dt*2);
 for(let i=P.length-1;i>=0;i--){const p=P[i];p.l-=dt;if(p.l<=0){P.splice(i,1);continue}p.vy+=p.g*dt;p.x+=p.vx*dt+(p.w!=null?Math.sin(t*3+p.w)*.3:0);p.y+=p.vy*dt;if(p.y>G+5){p.y=G+5;p.vx=0;p.vy=0}}
 for(let i=T.length-1;i>=0;i--){const q=T[i];q.l-=dt;q.y-=26*dt;if(q.l<=0)T.splice(i,1)}
 for(let i=D.length-1;i>=0;i--){const d=D[i];d.t+=dt;if(d.up&&d.t>.5){/* 飞进格子 */const x1=(d.slot+.5)/7*W,k=(d.t-.5)/.22;if(k>=1){D.splice(i,1);V.onGear&&V.onGear(d);continue}d.x+=(x1-8-d.x)*Math.min(1,k*.5);d.y+=(G+34-d.y)*Math.min(1,k*.5)}else{d.vy+=260*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.y>G-17){d.y=G-17;d.vy*=-.35;d.vx*=.6}if(!d.up&&d.t>.62){chip(4,d.x+8,d.y+10,["#c8843c","#f0b870","#8a5424"],.7);D.splice(i,1)}}}
 if(Math.random()<dt*.5)leaf(1)}
/* 雷劫 */
function bolt(x,seed){let y=0,a=x+ART.hs(seed,1)*16-8;while(y<G+2){const h=9,b=y>G-16?x:x+(ART.hs(seed,y)-.5)*26;for(let i=0;i<h;i++){const u=a+(b-a)*i/h;g.fillStyle="#7a5cff";g.fillRect(u-4|0,y+i,9,1);g.fillStyle="#cfe0ff";g.fillRect(u-2|0,y+i,5,1);g.fillStyle="#fff";g.fillRect(u-1|0,y+i,3,1)}a=b;y+=h}}
function draw(S,J){if(!sc)return;const R=ART.R;g.font=FT;g.textAlign="center";g.setTransform(1,0,0,1,0,0);if(shake>0)g.translate(Math.round(rnd(-2,2)),Math.round(rnd(-2,2)));if(lv){g.drawImage(lv.bg,0,0);lv.draw(g,t,kn)}else g.drawImage(sc.bg,0,0);
 if(J){g.fillStyle="#0a0620b8";g.fillRect(-3,-3,W+6,H+6);/* 劫云 */for(let i=0;i<16;i++){const x=i*W/14-8+Math.sin(t*1.3+i)*3,r=16+ART.hs(i,2)*12;R(g,"#1c1440",x-r,-6,r*2,r+8+(i%3)*4);R(g,(t*14|0)%23===i?"#8a78ff":"#33286a",x-r+3,-6,r*2-6,r+(i%3)*4)}
  J.B.forEach(b=>{const x=b.n?W*.74:W*.26;if(b.t<b.w){const k=b.t/b.w;g.globalAlpha=.25+.55*k;g.fillStyle=(t*20|0)%2?"#ff4a6a":"#ffd23f";g.fillRect(x-24|0,G+1,48,5);g.globalAlpha=.12+.2*k;g.fillRect(x-(10+12*k)|0,0,20+24*k|0,G);g.globalAlpha=1}else if(b.t<b.w+.17)bolt(x,b.s)});frog(S,J.x,G+4-J.y,{zap:J.z>0,flip:J.lane===1});J.B.forEach(b=>{if(b.t>=b.w&&b.t<b.w+.06){g.fillStyle="#ffffff90";g.fillRect(-3,-3,W+6,H+6)}})}
 else{const s=sc.t,mk=N.marks(S),iv=N.isInv(S),ox=Math.round(treeX*Math.sin(t*70)),x=TX-s.cx,y=G+5-s.by;g.drawImage(s.tr,x+Math.round(ox*.4),y);/* 砍口：这一阶砍到哪了 */const k=Math.min(1,S.run.x/N.need(S.run.s)),d=Math.round(k*13);if(d>0)for(let i=0;i<d;i++){const h=Math.max(1,Math.round((d-i)*.75));R(g,i>d-3?"#8a5424":"#f0c888",TX-17+i,G-17-h/2,1,h)}const bob=Math.round(Math.sin(t*1.1));g.drawImage(s.lf,x+ox,y+bob-5);
  /* 灵果：超脱几境就结几颗 */for(let i=0;i<mk;i++){const a=[-30,12,-10,30,-22,4,22,-38,38][i],b=[8,2,26,14,30,40,34,-2,-4][i],X=TX+a+ox|0,Y=G-50-(22+b)*s.q+bob|0,p=Math.sin(t*2+i)>.6;R(g,"#7a3a10",X-1,Y-1,5,5);R(g,"#ffb020",X,Y,3,3);R(g,p?"#fff":"#ffe890",X,Y,1,1);if(p){R(g,"#fff6c0",X-3,Y+1,2,1);R(g,"#fff6c0",X+4,Y+1,2,1)}}
  aura(FX+14,G+5,mk,iv);if(WP){const u=1-WP.t/WP.l,r=6+u*13,p=(t*8|0)%2;for(let i=0;i<40;i++){const a=i/40*6.283;R(g,u<.35?"#ff5a4a":"#ffe14a",WP.x+Math.cos(a)*r,WP.y+Math.sin(a)*r,1,1)}R(g,"#7a1a10",WP.x-4,WP.y-4,9,9);R(g,p?"#fff":"#ffe14a",WP.x-3,WP.y-3,7,7);R(g,p?"#ffe14a":"#ff7a3a",WP.x-1,WP.y-1,3,3)}
  pals(S);frog(S,FX+16,G+5)}
 for(const p of P){g.fillStyle=p.c;g.fillRect(p.x|0,p.y|0,p.s,p.s)}for(const d of D){if(d.q>3){g.globalAlpha=.35;g.fillStyle=N.Q[d.q][1];g.fillRect(d.x-1|0,d.y-1|0,26,26);g.globalAlpha=1}icon(d.slot,d,d.x,d.y)}
 for(const q of T){if(q.b){g.font="24px PX";outl(q.s,q.x,q.y,q.c);g.font=FT}else outl(q.s,q.x,q.y,q.c)}
 if(flash>0){g.fillStyle="#ffffff70";g.fillRect(-3,-3,W+6,H+6)}}
return{size,realm,step,draw,swing,hitFx,drop,leaf,chip,txt,scale,burst:()=>{leaf(30);shake=.4;flash=.12},get W(){return W},get H(){return H},get G(){return G},get TX(){return TX},shakeIt:v=>shake=v,face:v=>face=v}})();
