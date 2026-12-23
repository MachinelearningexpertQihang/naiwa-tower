/* 结果长图：宽 1080、高按字数，存相册用。先排版（只量字、记下要画什么），算出总高再画，不会叠 */
"use strict";
const PIC={im:s=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s}),
 wrap(x,t,w){const L=[];let l="";for(const c of t){if(x.measureText(l+c).width>w){if(/[，。！？、；：」）]/.test(c)){l+=c;continue}L.push(l);l=c}else l+=c}if(l)L.push(l);return L},
 async draw(p,pc,qr,ft){try{await document.fonts.load('900 60px "NW Black"',"奶");await document.fonts.load('400 30px "NW Text"',"奶")}catch(e){}
  const c=document.createElement("canvas"),x=c.getContext("2d"),B=s=>`900 ${s}px "NW Black","PingFang SC",sans-serif`,T=s=>`400 ${s}px "NW Text","PingFang SC",sans-serif`;
  const op=[],X=100,W=880;let y=832;const txt=(t,f,h,X0=X,W0=W,col)=>{x.font=f;for(const l of this.wrap(x,t,W0)){op.push({t:l,f,x:X0,y,col});y+=h}},box=(X0,y0,w,h,col,r=32)=>op.push({b:1,x:X0,y:y0,w,h,col,r}),tint=(k=>{const n=parseInt(p.c.slice(1),16);return"rgb("+[n>>16,n>>8&255,n&255].map(v=>Math.round(255-(255-v)*k)).join()+")"})(.24);
  txt(p.one,B(50),70);y+=18;txt(p.b,T(33),55);y+=34;
  /* 两栏：口头禅 / 手机里有 */{const y0=y,w=[336,526],b0=op.length;let H=0;[[X,w[0],"口头禅",p.say.map(t=>`「${t}」`)],[X+w[0]+18,w[1],"手机里有",p.ph]].forEach(([X0,w0,h,L])=>{y=y0+28;txt(h,B(34),56,X0+28,w0-50);for(const t of L){txt(t,T(30),44,X0+28,w0-50);y+=10}H=Math.max(H,y-y0+14)});op.splice(b0,0,{b:1,x:X,y:y0,w:w[0],h:H,col:tint,r:32},{b:1,x:X+w[0]+18,y:y0,w:w[1],h:H,col:tint,r:32});y=y0+H+36}
  if(p.fear)for(const[h,t]of[["最怕听到",p.fear],["朋友背后说我",p.roast]]){const y0=y;txt(h,B(34),52,X,230);y=y0;txt(`「${t}」`,T(33),52,X+230,W-230);y+=14}
  if(ft&&ft.length){y+=22;txt("我身上互相打架的地方",B(34),58);for(const t of ft){op.push({b:1,x:X+4,y:y+15,w:14,h:14,col:p.c,r:7});txt(t,T(33),52,X+36,W-36);y+=6}}
  const im=[];if(p.best){y+=26;const y0=y;[[p.best,"和我最合得来"],[p.worst,"和我最容易吵"]].forEach(([id,h],i)=>{const q=[...PS].find(z=>z.id===id),X0=X+i*449;box(X0,y0,431,176,q.c);im.push([id,X0+18,y0+14,140,150]);y=y0+40;txt(h,T(28),44,X0+178,240);txt(q.n,B(34),50,X0+178,250)});y=y0+176}
  const q0=y+44,H=q0+232+48;c.width=1080;c.height=H;x.textBaseline="top";x.fillStyle=p.c;x.fillRect(0,0,1080,H);x.fillStyle="#1b1712";x.textAlign="center";
  x.font=T(38);x.fillText("我测出来是",540,58);let fs=150;x.font=B(fs);while(x.measureText(p.n).width>940)x.font=B(fs-=6);x.fillText(p.n,540,112);x.font=B(46);x.fillText(p.hid?`${p.t}　隐藏款`:`${p.t}　${pc}% 像`,540,112+fs*1.22);
  const put=async(id,X0,Y0,w,h,by)=>{const f=await this.im(`img/${id}.webp`);if(!f)return;const k=Math.min(w/f.width,h/f.height);x.drawImage(f,X0+(w-f.width*k)/2,Y0+(by?h-f.height*k:(h-f.height*k)/2),f.width*k,f.height*k)};
  const y1=112+fs*1.22+74;await put(p.id,130,y1,820,778-y1,1);
  x.fillStyle="#fff";x.beginPath();x.roundRect(48,776,984,H-824,48);x.fill();x.textAlign="left";
  for(const o of op)if(o.b){x.fillStyle=o.col;x.beginPath();x.roundRect(o.x,o.y,o.w,o.h,o.r);x.fill()}for(const o of op)if(!o.b){x.fillStyle="#1b1712";x.font=o.f;x.fillText(o.t,o.x,o.y)}for(const a of im)await put(...a);
  x.fillStyle="#eceae5";x.fillRect(X,q0,W,3);x.fillStyle="#1b1712";x.font=B(44);x.fillText("你是哪只奶蛙？",X,q0+44);x.font=T(31);x.fillText(qr?"扫码来测，测完看我俩合不合":"B站 搜「奶蛙人格测试」",X,q0+112);x.globalAlpha=.55;x.font=T(25);x.fillText("奶蛙工作室　仅供娱乐",X,q0+164);x.globalAlpha=1;
  const q=qr&&await this.im(/^data:/.test(qr)?qr:"data:image/png;base64,"+qr);if(q)x.drawImage(q,790,q0+22,190,190);return c.toDataURL("image/jpeg",.92)}};
