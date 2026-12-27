/* ===================== 奶蛙背单词 · 卡面（画布现画）=====================
   一张卡两张图：脸（颜色）+ 工艺（红=金属箔 绿=镭射 蓝=凸起），闪光在 pack3d.js 的着色器里算。1000×1397，标准卡 63×88 */
const CW=1000,CH=1397,IMG={},
img=u=>IMG[u]||(IMG[u]=new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u})),
cv=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c},
rr=(g,x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)},
seedR=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}};
const EN='"Lexend",sans-serif',ZH='"NW Black","PingFang SC",sans-serif',ZT='"NW Serif","PingFang SC",sans-serif';
const RAR={R:{n:"入门",s:"●",f:["#f3efe6","#b9b2a3","#ffffff","#8f887a","#e9e4d8"]},UR:{n:"常用",s:"◆",f:["#eef5ff","#86a4dc","#ffffff","#5c7cc0","#dbe7ff"]},SR:{n:"进阶",s:"★",f:["#f8ecff","#b07ae8","#ffffff","#7d47c4","#ecd6ff"]},SSR:{n:"稀有",s:"★★",f:["#fff6cf","#e2ad34","#fffdf0","#b07a14","#ffe694"]}};
/* 混排折行：英文按词、中文按字 */
function wrap(g,t,w){const P=t.match(/[A-Za-z0-9'’\-,.!?:;%$]+|\s+|[^A-Za-z0-9\s]/g)||[],L=[];let s="";for(const p of P){if(s&&g.measureText(s+p).width>w&&!/^[，。！？、）.,!?]$/.test(p)){L.push(s.trimEnd());s=p.trim()?p:""}else s+=p}if(s.trim())L.push(s);return L}
/* 例句里把这个词描出来 */
function rich(g,t,x,y,w,lh,word,c1,c2,max=3){const L=wrap(g,t,w).slice(0,max),re=new RegExp("("+word.replace(/[^a-z ]/gi,"")+"\\w*)","i");L.forEach((l,i)=>{let X=x;for(const p of l.split(re)){if(!p)continue;g.fillStyle=re.test(p)?c2:c1;g.fillText(p,X,y+i*lh);X+=g.measureText(p).width}});return y+L.length*lh}
/* 吃喝：每个词谁出场、多高、偏哪边 */
const ACT={egg:["ck",.80,-.05],milk:["c7",.86,.31],hungry:["i4",.86,0],cake:["m4",.74,-.20],tea:["m6",.84,.20],bread:["i5",.84,.05],apple:["fcap",.84,.04],soup:["m3",.84,0],spicy:["xcf",.60,0],coffee:["n2",.82,.06],dessert:["c1",.84,.17],snack:["n3",.86,.13],delicious:["m4",.80,0],takeout:["n1",.86,.27],leftovers:["fj",.80,.02],recipe:["e_dghw",.90,.1],craving:["i4",.86,-.10],appetite:["m2",.90,0],starving:["hs",.82,0],binge:["e_dm",.90,-.02]};
const PAL=[["#ffe9b0","#ffb765","#e8743a"],["#ffe0cf","#ff9d86","#d9503f"],["#e4f6d2","#9fd77c","#4f9a4a"],["#d9f1ff","#86c6ee","#3f7fc4"],["#f3e2ff","#c39af0","#7b49bd"],["#fff3c4","#ffd257","#e29a1f"]];
/* 背景：暖墙、窗光、灯串虚焦 */
function room(g,w,h,r,P,full){let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,P[0]);q.addColorStop(.55,P[1]);q.addColorStop(1,P[2]);g.fillStyle=q;g.fillRect(0,0,w,h);
 g.save();g.globalCompositeOperation="soft-light";for(let i=0;i<3;i++){const x=w*(.05+i*.3+r()*.08);g.fillStyle="rgba(255,255,255,.42)";g.beginPath();g.moveTo(x,-10);g.lineTo(x+w*.16,-10);g.lineTo(x+w*.52,h);g.lineTo(x+w*.24,h);g.fill()}g.restore();
 q=g.createRadialGradient(w*.5,h*.36,10,w*.5,h*.36,w*.62);q.addColorStop(0,"rgba(255,255,255,.75)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,w,h);
 for(let i=0;i<26;i++){const x=r()*w,y=r()*h*(full?.5:.75),s=w*(.012+r()*r()*.055),a=.10+r()*.26;q=g.createRadialGradient(x,y,s*.72,x,y,s);q.addColorStop(0,`rgba(255,250,225,${a})`);q.addColorStop(.8,`rgba(255,255,240,${a*1.5})`);q.addColorStop(1,"rgba(255,255,240,0)");g.fillStyle=q;g.beginPath();g.arc(x,y,s,0,7);g.fill()}}
/* 一幅插图：场景 + 坐在桌后的奶蛙 + 桌上的实物。只画奶蛙和实物的剪影时给 sil */
/* 桌子后沿在渲染图里的高度 */const TBL=.60;
async function scene(g,W,w,h,o={}){const r=seedR(W.w),A=ACT[W.w]||[W.img,.84,0],pr=await img("prop/"+W.w+".webp"),fr=await img("art/"+A[0]+".webp"),P=o.full?(W.r==="SSR"?["#fff3b8","#ffb52e","#a83f0a"]:["#ffe0f6","#bd74ec","#43208c"]):PAL[r()*PAL.length|0];if(!o.sil)room(g,w,h,r,P,o.full);
 const pw=w*(o.pw||1.06),ph=pr?pw*pr.height/pr.width:0,py=o.py!=null?o.py:h-ph*.985,ty=py+ph*TBL;/* ty：桌子后沿 */
 if(fr){const top=o.top||h*.05,H=(ty-top)*(1+(A[1]>.7?.42:.10)),s=H/fr.height,x=w/2+A[2]*w-fr.width*s/2,y=top;g.save();if(!o.sil){g.shadowColor="rgba(60,20,0,.35)";g.shadowBlur=w*.035;g.shadowOffsetY=w*.012}g.drawImage(fr,x,y,fr.width*s,H);g.restore()}
 if(pr)g.drawImage(pr,(w-pw)/2,py,pw,ph);return P}
/* 复习时中文上盖一层刮刮银 */
const veil=(g,x,y,w,h)=>{g.save();const q=g.createLinearGradient(x,y,x+w,y+h);["#b9bcc6","#eef0f4","#9a9eaa","#dfe2e8"].forEach((c,i)=>q.addColorStop(i/3,c));g.fillStyle=q;rr(g,x,y,w,h,h*.22);g.fill();g.restore()};
const metal=(g,x,y,w,h,F)=>{const q=g.createLinearGradient(x,y,x+w,y+h);F.forEach((c,i)=>q.addColorStop(i/(F.length-1),c));return q};
async function face(W,foil,hide){const c=cv(CW,CH),g=c.getContext("2d"),m=cv(CW/2,CH/2),k=m.getContext("2d"),R=RAR[W.r],full=W.r==="SR"||W.r==="SSR",gold=W.r==="SSR";k.scale(.5,.5);k.fillStyle="#000";k.fillRect(0,0,CW,CH);
 const mk=(f,col,op="lighter")=>{k.save();k.globalCompositeOperation=op;k.fillStyle=k.strokeStyle=col;f(k);k.restore()};
 /* 边框 */g.fillStyle=metal(g,0,0,CW,CH,foil?["#ff9ad1","#ffe07a","#9ff3b8","#7fc4ff","#c79bff","#ff9ad1"]:R.f);g.fillRect(0,0,CW,CH);mk(k=>{k.fillRect(0,0,CW,CH)},"#ff0000");if(foil)mk(k=>k.fillRect(0,0,CW,CH),"#009000");
 const B=38;g.save();rr(g,B,B,CW-B*2,CH-B*2,34);g.clip();mk(k=>{rr(k,B,B,CW-B*2,CH-B*2,34);k.fill()},"#000","source-over");
 const ink="#2a1a10";let P;
 if(full){P=await scene(g,W,CW,CH,{full:1,py:CH*.085,pw:1.24,top:232});
  /* 桌子往下接一片深色，放字 */const t=g.createLinearGradient(0,CH*.62,0,CH*.755);const D=gold?"46,20,4":"38,16,62";t.addColorStop(0,`rgba(${D},0)`);t.addColorStop(1,`rgba(${D},1)`);g.fillStyle=t;g.fillRect(0,CH*.60,CW,CH*.4);const u=g.createLinearGradient(0,0,0,230);u.addColorStop(0,`rgba(${D},.72)`);u.addColorStop(1,`rgba(${D},0)`);g.fillStyle=u;g.fillRect(0,0,CW,230);
  mk(k=>{const q=k.createLinearGradient(0,CH*.56,0,CH*.72);q.addColorStop(0,gold?"#00d000":"#00b000");q.addColorStop(1,"#000000");k.fillStyle=q;k.fillRect(0,0,CW,CH*.72)},"#000");/* 人和东西那块镭射减弱，不然看不清 */{const s=cv(CW,CH);await scene(s.getContext("2d"),W,CW,CH,{full:1,py:CH*.085,pw:1.24,top:232,sil:1});const z=s.getContext("2d");z.globalCompositeOperation="source-in";z.fillStyle="#002600";z.fillRect(0,0,CW,CH);k.save();k.drawImage(s,0,0);k.restore()}
 }else{const q=g.createLinearGradient(0,0,CW,CH);const T=PAL[seedR(W.w)()*PAL.length|0];q.addColorStop(0,"#fffdf6");q.addColorStop(1,T[0]);g.fillStyle=q;g.fillRect(0,0,CW,CH);
  /* 细底纹 */g.save();g.globalAlpha=.05;g.fillStyle=T[2];for(let y=0;y<CH;y+=44)for(let x=(y/44%2)*22;x<CW;x+=44){g.beginPath();g.arc(x,y,5,0,7);g.fill()}g.restore();
  const s=cv(872,600);P=await scene(s.getContext("2d"),W,872,600);g.save();g.shadowColor="rgba(60,30,0,.4)";g.shadowBlur=18;g.shadowOffsetY=6;rr(g,64,182,872,600,20);g.fillStyle="#fff";g.fill();g.restore();g.save();rr(g,64,182,872,600,20);g.clip();g.drawImage(s,64,182);g.restore();
  g.lineWidth=8;g.strokeStyle=metal(g,64,182,872,600,R.f);rr(g,64,182,872,600,20);g.stroke();mk(k=>{k.lineWidth=8;rr(k,64,182,872,600,20);k.stroke()},"#ff0080");if(W.r==="UR"||foil)mk(k=>{rr(k,64,182,872,600,20);k.fill()},foil?"#007000":"#002800")}
 /* 单词 */let fs=full?132:104;g.textBaseline="alphabetic";do{g.font=`800 ${fs}px ${EN}`;fs-=4}while(g.measureText(W.w).width>(full?760:690));const wy=full?178:146,wx=78;
 if(full){g.save();g.shadowColor="rgba(0,0,0,.55)";g.shadowBlur=20;g.shadowOffsetY=6;const q=g.createLinearGradient(0,wy-100,0,wy+20);(gold?["#fffbe0","#ffd257","#c98a14","#ffe99a"]:["#ffffff","#e2c4ff","#a970f0","#f3e4ff"]).forEach((c,i)=>q.addColorStop(i/3,c));g.fillStyle=q;g.fillText(W.w,wx,wy);g.restore();mk(k=>{k.font=g.font;k.fillText(W.w,wx,wy)},"#ff00ff")}
 else{g.fillStyle=ink;g.fillText(W.w,wx,wy)}
 /* 右上：稀有度 */g.textAlign="right";g.font=`900 34px ${ZH}`;const rn=R.n,rw=g.measureText(rn).width+44;const rx=CW-76-rw,ry=full?84:88;g.fillStyle=metal(g,rx,ry,rw,56,R.f);rr(g,rx,ry,rw,56,28);g.fill();mk(k=>{rr(k,rx,ry,rw,56,28);k.fill()},"#ff0060");g.fillStyle=ink;g.textAlign="center";g.fillText(rn,rx+rw/2,ry+41);g.textAlign="left";
 /* 中文 + 音标 */const zy=full?1000:940,c1=full?"#fff":ink,c2=full?(gold?"#ffd86a":"#e0b8ff"):P[2];{let z=74;g.font=`500 42px "NW Serif",${EN}`;const pw=g.measureText(`${W.pos}  ${W.p}`).width;do{g.font=`900 ${z}px ${ZH}`;z-=3}while(g.measureText(W.zh).width>CW-190-pw)}g.fillStyle=c1;if(hide)veil(g,76,zy-66,330,84);else g.fillText(W.zh,76,zy);const zw=hide?200:g.measureText(W.zh).width;g.font=`500 42px "NW Serif",${EN}`;g.fillStyle=full?"rgba(255,255,255,.86)":"#6a5644";g.textAlign="right";g.fillText(`${W.pos}  ${W.p}`,CW-78,zy-4);g.textAlign="left";
 g.fillStyle=c2;rr(g,76,zy+26,Math.min(zw,240),7,4);g.fill();
 /* 例句、俗语 */let y=zy+100;for(let z=45;z>=38;z--){g.font=`500 ${z}px ${EN}`;if(g.measureText(W.ex).width<=CW-156)break;if(z===38)g.font=`500 45px ${EN}`}y=rich(g,W.ex,76,y,CW-156,55,W.w,c1,c2);g.font=`500 36px ${ZT}`;g.fillStyle=full?"rgba(255,255,255,.80)":"#7a6654";for(const l of wrap(g,W.exz,CW-156).slice(0,2)){hide?veil(g,76,y-30,g.measureText(l).width,38):g.fillText(l,76,y);y+=44}
 y+=16;g.fillStyle=full?"rgba(255,255,255,.22)":"rgba(90,50,20,.18)";g.fillRect(76,y-34,CW-152,2);y+=22;g.font=`900 28px ${ZH}`;const lw=g.measureText(W.t).width+28;g.fillStyle=c2;rr(g,76,y-32,lw,42,10);g.fill();g.fillStyle=full?"#2a1208":"#fff";g.fillText(W.t,90,y);
 g.font=`500 36px ${EN}`;g.fillStyle=c1;const sl=wrap(g,W.say,CW-156-lw-18);g.fillText(sl[0],76+lw+18,y);y+=46;const rest=wrap(g,sl.slice(1).join(" "),CW-156);for(const l of rest.slice(0,2)){g.fillText(l,76,y);y+=46}g.font=`500 32px ${ZT}`;g.fillStyle=full?"rgba(255,255,255,.80)":"#7a6654";for(const l of wrap(g,W.sayz,CW-156).slice(0,2)){hide?veil(g,76,y-28,g.measureText(l).width,34):g.fillText(l,76,y);y+=40}
 /* 页脚 */g.font=`500 25px ${ZT}`;g.fillStyle=full?"rgba(255,255,255,.7)":"#8a7664";g.fillText("插画 奶蛙工作室",76,CH-66);g.textAlign="right";g.font=`800 27px ${EN}`;const no=`${String(W.j+1).padStart(3,"0")}/${String(W.u.w.length).padStart(3,"0")}`;g.fillText(no,CW-(R.s.length>1?158:122),CH-65);g.font=`900 36px ${ZH}`;g.fillStyle=full?(gold?"#ffd86a":"#e0b8ff"):ink;g.fillText(R.s,CW-76,CH-62);mk(k=>{k.font=g.font;k.textAlign="right";k.fillText(R.s,CW-76,CH-62)},full?"#ff0080":"#000");g.textAlign="left";
 g.restore();return{c,m}}
/* 第一张盖在上面的介绍卡 */
async function cover(U){const c=cv(CW,CH),g=c.getContext("2d"),m=cv(CW/2,CH/2),k=m.getContext("2d");k.scale(.5,.5);let q=g.createLinearGradient(0,0,CW,CH);q.addColorStop(0,U.c[1]);q.addColorStop(1,U.c[2]);g.fillStyle=q;g.fillRect(0,0,CW,CH);k.fillStyle="#200000";k.fillRect(0,0,CW,CH);
 g.lineWidth=k.lineWidth=10;g.strokeStyle=U.c[0];k.strokeStyle="#ff0080";for(const x of[g,k]){rr(x,44,44,CW-88,CH-88,34);x.stroke()}
 
 g.beginPath();g.arc(CW/2,610,300,0,7);g.fillStyle=U.c[0];g.fill();k.fillStyle="#ff0060";k.beginPath();k.arc(CW/2,610,300,0,7);k.fill();const f=await img("art/i5.webp");if(f){const h=520;g.save();g.beginPath();g.arc(CW/2,610,284,0,7);g.clip();g.fillStyle="#fff3d0";g.fillRect(0,0,CW,CH);k.fillStyle="#000";k.beginPath();k.arc(CW/2,610,284,0,7);k.fill();g.drawImage(f,CW/2-f.width*h/f.height/2,400,f.width*h/f.height,h);g.restore()}
 g.textAlign=k.textAlign="center";g.fillStyle="#fff";g.font=`900 118px ${ZH}`;g.fillText("奶蛙背单词",CW/2,1075);g.font=`500 50px ${ZT}`;g.fillStyle=U.c[0];g.fillText("按住往上搓，看下一张",CW/2,1168);g.font=`800 34px ${EN}`;g.fillText("ONE PACK  FIVE WORDS",CW/2,1262);return{c,m}}
/* 卡包正面 1024×1660：g 颜色，k 工艺 */
async function wrapper(U){const w=1024,h=1660,c=cv(w,h),g=c.getContext("2d"),m=cv(w/2,h/2),k=m.getContext("2d");k.scale(.5,.5);k.fillStyle="#b00000";k.fillRect(0,0,w,h);const C=U.c;
 let q=g.createLinearGradient(0,0,w*.5,h);q.addColorStop(0,C[0]);q.addColorStop(.42,C[1]);q.addColorStop(1,C[2]);g.fillStyle=q;g.fillRect(0,0,w,h);
 /* 放射光 */g.save();g.translate(w/2,h*.47);for(let i=0;i<28;i++){g.rotate(Math.PI/14);g.fillStyle=i%2?"rgba(255,255,255,.10)":"rgba(255,255,255,.22)";g.beginPath();g.moveTo(0,0);g.lineTo(-95,-1300);g.lineTo(95,-1300);g.fill()}g.restore();q=g.createRadialGradient(w/2,h*.44,40,w/2,h*.44,560);q.addColorStop(0,"rgba(255,252,226,.95)");q.addColorStop(1,"rgba(255,240,190,0)");g.fillStyle=q;g.fillRect(0,0,w,h);
 /* 顶上品牌条 */g.textAlign=k.textAlign="center";g.fillStyle="#fff";g.font=k.font=`900 52px ${ZH}`;g.save();g.shadowColor=C[3];g.shadowBlur=0;g.shadowOffsetY=5;g.letterSpacing="14px";g.fillText("奶蛙背单词",w/2+7,318);g.restore();
 /* 主图：奶蛙 + 一桌子吃的 */const f=await img("art/m4.webp"),p=await img("prop/binge.webp"),bg=await img("prop/delicious.webp");
 if(f){const H=560;g.save();g.shadowColor="rgba(90,20,0,.45)";g.shadowBlur=50;g.shadowOffsetY=18;g.drawImage(f,w/2-f.width*H/f.height/2,400,f.width*H/f.height,H);g.restore();k.fillStyle="#200000";k.beginPath();k.ellipse(w/2,700,300,310,0,0,7);k.fill()}
 if(p){const pw=1180,ph=pw*p.height/p.width;const t=cv(pw,ph),z=t.getContext("2d");z.drawImage(p,0,0,pw,ph);z.globalCompositeOperation="destination-in";const a=z.createLinearGradient(0,0,0,ph);a.addColorStop(0,"#000");a.addColorStop(.86,"#000");a.addColorStop(1,"rgba(0,0,0,0)");z.fillStyle=a;z.fillRect(0,0,pw,ph);g.drawImage(t,(w-pw)/2,560);k.fillStyle="#180000";k.fillRect(0,840,w,h*.24)}
 /* 下半：大字 */q=g.createLinearGradient(0,1130,0,1330);q.addColorStop(0,"rgba(0,0,0,0)");q.addColorStop(1,C[3]);g.fillStyle=q;g.fillRect(0,1130,w,h);g.fillStyle=C[3];g.fillRect(0,1330,w,h);
 const E={food:"FOOD"}[U.k]||U.k.toUpperCase();g.font=k.font=`800 250px ${EN}`;g.lineJoin=k.lineJoin="round";g.lineWidth=34;g.strokeStyle=C[3];g.strokeText(E,w/2,1330);q=g.createLinearGradient(0,1140,0,1340);["#fffdf0","#ffe07a","#f0a020","#ffe9a0"].forEach((x,i)=>q.addColorStop(i/3,x));g.fillStyle=q;g.fillText(E,w/2,1330);k.fillStyle="#ff00ff";k.fillText(E,w/2,1330);
 g.fillStyle="#fff";g.font=`900 74px ${ZH}`;g.fillText(U.n,w/2-150,1440);g.font=`500 40px ${ZT}`;g.fillStyle=C[0];g.textAlign="left";g.fillText("一包 5 张　共 20 词",w/2-40,1436);
 return{c,m}}
