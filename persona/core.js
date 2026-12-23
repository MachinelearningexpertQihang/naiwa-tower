/* 算分。每题 1~3 分，每个维度两题（外：你会怎么做；里：你心里怎么想）。
   人格 = 一个方向，分数 = 你的答案在这个方向上走了多远。这样每种人格天生机会差不多，不用硬调。 */
"use strict";
(function(G){
const D=typeof module!=="undefined"?{...require("./data.js"),...require("./combo.js")}:{DIM,QS,PS,HD,CB};
const K=D.DIM.map(d=>d[0]);
const NORM=D.PS.map(p=>{let s=0;for(const k in p.k)s+=(p.k[k]-2)**2;return Math.sqrt(s)});
const FULL=D.PS.map(p=>{let s=0;for(const k in p.k)s+=Math.abs(p.k[k]-2);return s});
/* ans[i] = 1~3；返回 {k:{维度:1~3}, o, n} */
function vec(ans){const o={},n={},k={};D.QS.forEach((q,i)=>{(q[1]==="外"?o:n)[q[0]]=ans[i]});for(const d of K)k[d]=(o[d]+n[d])/2;return{k,o,n}}
function fit(k){return D.PS.map((p,i)=>{let s=0;for(const d in p.k)s+=(p.k[d]-2)*(k[d]-2);return{i,id:p.id,s:s/NORM[i],m:s/FULL[i]}}).sort((a,b)=>b.s-a.s)}
/* meta: {pos:[每题点的第几个], ms:总毫秒} */
function hidden(ans,meta,v,f){
 const n=ans.length;
 if(meta&&meta.ms&&meta.ms<n*1000)return"yjx";
 if(meta&&meta.pos&&meta.pos.length===n){for(let p=0;p<3;p++)if(meta.pos.filter(x=>x===p).length>=n-3)return"pp"}
 if(ans.filter(x=>x===2).length>=28)return"c2";
 let d=0;for(const k of K)d+=Math.abs(v.o[k]-v.n[k]);
 if(d>=23)return"dm";
 if(f[0].s<.62)return"hrr";
 return null}
/* 前几名太接近就追问：night/fear/roast 各问一次，三个选项来自前三名 */
const GAP=.28,BONUS=.2;
function need(f){return f[0].s-f[1].s<GAP}
function asks(f){const c=[f[0].i,f[1].i,f[2].i];return[["night","晚上躺下，关了灯，哪一句最像你脑子里会冒出来的？"],["fear","下面哪一句，你最怕听到别人对你说？"],["roast","你最好的朋友喝多了，会怎么吐槽你？"]].map(([k,t],j)=>({t,o:[0,1,2].map(x=>{const i=c[(x+j)%3];return{i,x:D.PS[i][k]}})}))}
function settle(f,picks){const b={};for(const i of picks||[])b[i]=(b[i]||0)+BONUS;return f.map(x=>({...x,s:x.s+(b[x.i]||0)})).sort((a,b)=>b.s-a.s)}
/* 相似度显示成 55~99 */
function pct(m){return Math.max(55,Math.min(99,Math.round(58+m*42)))}
/* 从哪几题看出来的：贡献最大的维度 */
function why(p,k){return Object.keys(p.k).map(d=>({d,c:(p.k[d]-2)*(k[d]-2)})).filter(x=>x.c>0).sort((a,b)=>b.c-a.c).slice(0,3).map(x=>x.d)}
/* 表里不一 */
function faces(v){return K.filter(d=>Math.abs(v.o[d]-v.n[d])===2)}
/* 身上互相打架的地方：挑最明显的几条，一个维度最多出现两次 */
function fights(k,n=4){const u={},o=[];const L=D.CB.map(c=>{const a=(k[c[0]]-2)*c[1],b=(k[c[2]]-2)*c[3];return{c,s:Math.min(a,b)*2+a+b,m:Math.min(a,b)}}).filter(x=>x.m>=.5).sort((x,y)=>y.s-x.s);
 for(const cap of[1,2])for(const x of L){if(o.length>=n)return o;const[p,,q]=x.c;if(o.includes(x.c)||(u[p]||0)>=cap||(u[q]||0)>=cap)continue;u[p]=(u[p]||0)+1;u[q]=(u[q]||0)+1;o.push(x.c)}return o}
/* 不同场合更像谁：把那一组的维度放大再比一次 */
function facet(k,g,ban=[]){const ds=D.DIM.filter(d=>d[1]===g).map(d=>d[0]);let b=null;for(const p of D.PS){if(ban.includes(p.id))continue;let s=0,n=0;const h=ds.filter(d=>d in p.k).length;if(!h)continue;for(const d in p.k){const w=ds.includes(d)?5:.6;s+=w*(p.k[d]-2)*(k[d]-2);n+=w*(p.k[d]-2)**2}s=s/Math.sqrt(n)*(.7+.15*h);if(!b||s>b.s)b={s,id:p.id}}return b.id}
/* 配对码：人格两位 + 18 个维度（2~6） */
const ALL=[...D.PS,...Object.values(D.HD)];
function enc(id,k){const i=ALL.findIndex(p=>p.id===id);return String(i).padStart(2,"0")+K.map(d=>Math.round(k[d]*2)).join("")}
function dec(s){if(!/^\d{2}[2-6]{18}$/.test(s||""))return null;const p=ALL[+s.slice(0,2)];if(!p)return null;const k={};K.forEach((d,i)=>k[d]=+s[2+i]/2);return{p,k}}
function pair(a,b){const df=K.map((d,i)=>({d,i,g:Math.abs(a[d]-b[d])}));let t=0;for(const x of df)t+=x.g;
 const same=df.filter(x=>x.g===0&&Math.abs(a[x.d]-2)>=.5),diff=df.filter(x=>x.g>=1).sort((x,y)=>y.g-x.g);
 return{pct:Math.max(12,Math.min(99,Math.round(108-t/18*62))),same,diff}}
const C={fights,facet,K,vec,fit,hidden,need,asks,settle,pct,why,faces,enc,dec,pair,ALL};
if(typeof module!=="undefined")module.exports=C;else G.C=C;
})(typeof window!=="undefined"?window:globalThis);
