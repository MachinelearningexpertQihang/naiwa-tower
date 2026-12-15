/* ===== 大数字：一律用 log10 存，能放下远超无量大数的数 ===== */
const Z=-Infinity;
const B={
 of:x=>x>0?Math.log10(x):Z,
 add(a,b){if(a===Z)return b;if(b===Z)return a;const M=a>b?a:b,m=a>b?b:a;return M+Math.log10(1+Math.pow(10,m-M))},
 sub(a,b){if(b===Z)return a;if(b>=a-1e-12)return Z;return a+Math.log10(1-Math.pow(10,b-a))},
 ge:(a,b)=>a>=b-1e-9,
 val:a=>Math.pow(10,a)
};
const UNITS=["","万","亿","兆","京","垓","秭","穰","沟","涧","正","载","极","恒河沙","阿僧祇","那由他","不可思议","无量大数"];
let SCI=false;
/* 中文万进：3 位有效数字 */
function fmt(L,o){if(L===Z||L<0)return"0";
 if(L<4){const v=Math.floor(Math.pow(10,L)+1e-6);return String(v)}
 if(SCI||L>=72){const e=Math.floor(L),m=Math.pow(10,L-e);return m.toFixed(2)+"e"+e}
 let k=Math.floor(L/4);if(k>17)k=17;const m=Math.pow(10,L-4*k);
 const s=m>=100?Math.floor(m).toString():m>=10?(Math.floor(m*10)/10).toFixed(1):(Math.floor(m*100)/100).toFixed(2);
 return s.replace(/\.?0+$/,"")+UNITS[k]}
const unitOf=L=>L<4?0:Math.min(17,Math.floor(L/4));
if(typeof module!=="undefined")module.exports={B,Z,fmt,UNITS,unitOf};
