/* ===================== 练习题 =====================
   a 听音选词  b 看词选义  c 看义选词  d 例句填空  e 拼单词  f 排句子  g 听俗语选意思 */
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const QZ={
 others(w,n,key){const same=w.u.w.filter(x=>x!==w&&x[key]!==w[key]),pos=shuf(same.filter(x=>x.pos===w.pos)),rest=shuf(same.filter(x=>x.pos!==w.pos));return[...pos,...rest].slice(0,n)},
 toks(w){return w.ex.replace(/[.?!]+$/,"").split(" ")},
 can(w,t){if(t==="d")return new RegExp("\\b"+w.w+"\\b","i").test(w.ex);if(t==="e")return w.w.length>=3&&w.w.length<=9&&!w.w.includes(" ");if(t==="f"){const n=this.toks(w).length;return n>=3&&n<=8}return true},
 make(w,t){const q={w,t};
  if(t==="a"||t==="c")q.op=shuf([w,...this.others(w,3,"w")]);
  if(t==="b")q.op=shuf([w,...this.others(w,3,"zh")]);
  if(t==="g")q.op=shuf([w,...shuf(w.u.w.filter(x=>x!==w)).slice(0,2)]);
  if(t==="d")q.op=shuf([w,...this.others(w,3,"w")]);
  if(t==="e"){const ex="aeioutrnslcd".split("").filter(c=>!w.w.toLowerCase().includes(c));q.ti=shuf([...w.w,...shuf(ex).slice(0,w.w.length<6?2:1)])}
  if(t==="f"){const T=this.toks(w),low=T.map((x,i)=>i===0&&!/^I('|$)/.test(x)?x[0].toLowerCase()+x.slice(1):x);const bank=[...new Set(w.u.w.filter(x=>x!==w).map(x=>x.w))].filter(x=>!x.includes(" ")&&!low.includes(x));q.an=low;q.ti=shuf([...low,...shuf(bank).slice(0,2)])}
  return q},
 pick(w,ts){const c=shuf(ts).filter(t=>this.can(w,t));return this.make(w,c[0]||"b")},
 lesson(ws){return[...shuf(ws).map((w,i)=>this.make(w,"bac"[i%3])),...shuf(ws).map((w,i)=>{const o=["d","e","f","g","d"];return this.pick(w,[o[i%5]].filter(t=>this.can(w,t)).length?[o[i%5]]:["d","e","f"])})]},
 exam(u){return shuf(u.w).slice(0,12).map(w=>this.pick(w,["a","c","d","e","f","g"]))},
 review(ids){return shuf(ids).map(id=>this.pick(WORDS[id],["a","b","c","d","e","f","g"]))}};
