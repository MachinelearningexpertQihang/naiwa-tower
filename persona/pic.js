/* 结果长图：宽 1080、高按字数，存相册用。画法：先量字再定位置，不会叠 */
"use strict";
const PIC={im:s=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s}),
 wrap(x,t,w){const L=[];let l="";for(const c of t){if(x.measureText(l+c).width>w){if(/[，。！？、；：」）]/.test(c)){l+=c;continue}L.push(l);l=c}else l+=c}if(l)L.push(l);return L},
 async draw(p,pc,qr){try{await document.fonts.load('900 60px "NW Black"',"奶");await document.fonts.load('400 30px "NW Text"',"奶")}catch(e){}
  const c=document.createElement("canvas"),x=c.getContext("2d"),B=s=>`900 ${s}px "NW Black","PingFang SC",sans-serif`,T=s=>`400 ${s}px "NW Text","PingFang SC",sans-serif`;
  /* 先排字，算出总高，再定画布 */const op=[];let y=826;const put=(t,f,h,b)=>{x.font=f;for(const l of this.wrap(x,t,868)){op.push([l,f,y]);y+=h}y+=b};
  put(p.one,B(48),68,16);put(p.real,T(33),54,26);for(const[k,t]of[["恋爱时",p.love],["上班时",p.work],["崩溃时",p.brk]]){put(k,B(34),50,0);put(t,T(33),54,26)}
  const q0=y+8,H=q0+240+48;c.width=1080;c.height=H;x.textBaseline="top";x.fillStyle=p.c;x.fillRect(0,0,1080,H);x.fillStyle="#1b1712";x.textAlign="center";
  x.font=T(38);x.fillText("我测出来是",540,58);let fs=150;x.font=B(fs);while(x.measureText(p.n).width>940)x.font=B(fs-=6);x.fillText(p.n,540,112);x.font=B(46);x.fillText(p.hid?`${p.t}　隐藏款`:`${p.t}　${pc}% 像`,540,112+fs*1.22);
  const f=await this.im(`img/${p.id}.webp`),y0=112+fs*1.22+74;if(f){const k=Math.min(820/f.width,(776-y0)/f.height);x.drawImage(f,540-f.width*k/2,778-f.height*k,f.width*k,f.height*k)}
  x.fillStyle="#fff";x.beginPath();x.roundRect(48,776,984,H-824,48);x.fill();x.fillStyle="#1b1712";x.textAlign="left";for(const[l,g,v]of op){x.font=g;x.fillText(l,106,v)}
  x.fillStyle="#eceae5";x.fillRect(106,q0,868,3);x.fillStyle="#1b1712";x.font=B(44);x.fillText("你是哪只奶蛙？",106,q0+44);x.font=T(31);x.fillText(qr?"扫码来测，测完看我俩合不合":"B站 搜「奶蛙人格测试」",106,q0+112);x.globalAlpha=.55;x.font=T(25);x.fillText("奶蛙工作室　仅供娱乐",106,q0+164);x.globalAlpha=1;
  const q=qr&&await this.im(/^data:/.test(qr)?qr:"data:image/png;base64,"+qr);if(q)x.drawImage(q,784,q0+22,190,190);return c.toDataURL("image/jpeg",.92)}};
