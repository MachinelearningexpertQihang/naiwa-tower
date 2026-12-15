/* 手机 App 内置浏览器有「最小字号」：用 zoom 缩小的卡牌、卡包，字会被强制放大挤成一团。
   启动时把样式表里卡牌（.pc 315×440）、卡包（.bp 300×500）上小于 1 的 zoom，换成 transform 缩放 + 负边距：占位大小不变，字的计算大小保持原样 */
/* 安卓系统「字体大小」调大后，App 内置浏览器会把所有字号整体放大（textZoom），卡面挤爆。测出放大倍数，把样式表里的 px 字号按比例缩回去 */
(function fixTextZoom(){const p=document.createElement("i");p.style.cssText="position:absolute;left:-999px;top:0;display:inline-block;width:1em;height:1px;font-size:100px;visibility:hidden";document.documentElement.appendChild(p);
 let r=p.getBoundingClientRect().width/100;p.remove();try{const f=parseFloat(localStorage.getItem("nwTZ"));if(f)r=f}catch(e){}
 window.TZ=r;if(!(r>0)||Math.abs(r-1)<.03)return;
 const walk=rs=>{for(const x of rs){if(x.cssRules&&!x.style){walk(x.cssRules);continue}if(!x.style)continue;const fs=x.style.fontSize;const m=fs&&fs.match(/^([\d.]+)px$/);if(m)x.style.setProperty("font-size",(parseFloat(m[1])/r).toFixed(2)+"px",x.style.getPropertyPriority("font-size"))}};
 for(const sh of document.styleSheets){try{walk(sh.cssRules)}catch(e){}}
 new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;for(const e of [n,...n.querySelectorAll("[style*='font']")]){const mm=e.style&&e.style.fontSize.match(/^([\d.]+)px$/);if(mm&&!e.dataset.tz){e.dataset.tz=1;e.style.fontSize=(parseFloat(mm[1])/r).toFixed(2)+"px"}}}}).observe(document.documentElement,{childList:true,subtree:true})})();
(function fixZoom(){const B={pc:[315,440],bp:[300,500]};for(const sh of document.styleSheets){let rs;try{rs=sh.cssRules}catch(e){continue}
 for(const r of rs){if(!r.style||!r.style.zoom)continue;const z=parseFloat(r.style.zoom);if(!(z>0&&z<1))continue;let k=null;
  for(const part of r.selectorText.split(",")){const last=part.trim().split(/[\s>+~]+/).pop();const m=last.match(/\.(pc|bp)(?![\w-])/);if(!m){k=null;break}k=m[1]}
  if(!k)continue;const[w,h]=B[k];r.style.removeProperty("zoom");r.style.setProperty("transform",`scale(${z})`);r.style.setProperty("transform-origin","0 0");
  r.style.setProperty("margin-right",`${(-(1-z)*w).toFixed(1)}px`);r.style.setProperty("margin-bottom",`${(-(1-z)*h).toFixed(1)}px`)}}})();
/* ===================== 奶蛙卡牌铺：TCG · 界面 ===================== */
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const stage=$("#stage");
/* 缩放：取「真正看得见」的区域。部分 App 内置浏览器报的 innerWidth/innerHeight 比可见区域大，按它缩放会把画面放大、两边被切掉 */
function fit(){const de=document.documentElement,vv=window.visualViewport;const ws=[innerWidth,de.clientWidth,vv&&vv.width*(vv.scale||1),screen&&screen.width].filter(v=>v>50),hs=[innerHeight,de.clientHeight,vv&&vv.height*(vv.scale||1)].filter(v=>v>50);
 const W=Math.min(...ws),H=Math.min(...hs);const s=Math.min(W/720,H/1280);stage.style.transform=`translate(-50%,-50%) scale(${s})`;stage.style.left="50%";stage.style.top="50%";stage.style.transformOrigin="50% 50%"}
addEventListener("resize",fit);addEventListener("orientationchange",()=>setTimeout(fit,300));window.visualViewport&&visualViewport.addEventListener("resize",fit);fit();[200,800,2000].forEach(t=>setTimeout(fit,t));
const esc=s=>String(s).replace(/[<>&]/g,"");
const ICON={inv:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M3 11h18M9 15h6"/><path d="M7 7V4h10v3"/>',album:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M9 7h6"/>',up:'<path d="M3 10l2-6h14l2 6"/><path d="M4 10v10h16V10"/><path d="M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M10 20v-5h4v5"/>',odds:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'};
Object.assign(ICON,{andi:'<ellipse cx="12" cy="14" rx="8" ry="7"/><circle cx="9" cy="11" r="1"/><circle cx="15" cy="11" r="1"/><path d="M10 16q2 1.5 4 0"/>',beacon:'<path d="M6 18a6 6 0 0 1 12 0z"/><path d="M4 21h16M12 4v3M5 8l2 2M19 8l-2 2"/>',wall:'<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M3 15h18M9 3v6M15 9v6M9 15v6"/>',ctr:'<path d="M2 9h20v4H2z"/><path d="M4 13v8M20 13v8M8 13v8M16 13v8"/>',mkt:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',light:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',sign:'<rect x="3" y="7" width="18" height="10" rx="1"/><path d="M8 7l4-4 4 4M7 12h10"/>',safe:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M4 12h16M9 7h1M9 16h1"/>',clerk:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',plant:'<path d="M12 21v-8M12 13c0-4-3-7-7-7 0 4 3 7 7 7zM12 13c0-4 3-7 7-7 0 4-3 7-7 7z"/><path d="M8 21h8"/>',lights:'<path d="M2 5c5 4 15 4 20 0"/><circle cx="6" cy="9" r="1.5"/><circle cx="12" cy="10.5" r="1.5"/><circle cx="18" cy="9" r="1.5"/>',poster:'<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 15l3-3 2 2 3-4"/>',lucky:'<circle cx="12" cy="11" r="7"/><path d="M9 10h.01M15 10h.01M9.5 14c1.5 1 3.5 1 5 0M7 21h10"/>',shop:'<path d="M3 9l2-5h14l2 5M4 9v11h16V9M3 9h18"/><path d="M10 20v-5h4v5"/>'});
function roll(sel,to){const e=$(sel);if(!e)return;const from=+e.dataset.v||0;if(from===to){e.textContent=to;return}e.dataset.v=to;const ch=e.parentNode;if(to>from){ch.classList.remove("bump");void ch.offsetWidth;ch.classList.add("bump")}const t0=performance.now(),d=Math.min(900,250+Math.abs(to-from)*12);(function f(t){const k=Math.min(1,(t-t0)/d);if(+e.dataset.v!==to)return;e.textContent=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)}
const SPOT={egZhua:[80,660],egPush:[220,660],egGates:[360,660],egPoker:[500,660],egTower:[640,660],wp1:[470,470],wp2:[470,470],wp3:[470,470],wp4:[470,470],wp5:[470,470],wp6:[470,470],ct4:[230,598],ct5:[230,598],andi:[442,560],beacon:[200,222],ct1:[230,598],ct2:[230,598],ct3:[230,598],light:[560,120],sign:[380,140],safe:[130,330],clerk:[640,360],mic:[512,545],lights:[96,128],poster:[300,292],plant:[52,565],lucky:[134,565]};
function ITEMS(){return UPS.map(u=>{const l=S.up[u.k],max=l>=u.max,c=max?0:u.cost[l];return{k:u.k,n:u.n,l,max:u.max,cost:c,now:u.d(l),next:max?"":u.d(l+1),st:max?"max":S.coins>=c?"can":"cant"}}).concat(DECO.map(d=>({k:d.k,n:d.n,deco:1,g:d.g,eq:d.g&&(S.equip||{})[d.g]===d.k,d:d.d,cost:d.cost,st:S.deco[d.k]?"max":S.coins>=d.cost?"can":"cant"})))}
/* 前作纪念品：画在柜台玻璃展示窗里 (viewBox 0 0 100 92) */
const EGG_SVG={
 egZhua:`<rect x="20" y="6" width="60" height="84" rx="6" fill="#D9564A"/><rect x="20" y="6" width="60" height="12" rx="6" fill="#F2C14E"/><text x="50" y="15.5" font-size="8" text-anchor="middle" fill="#5A2A1E" font-weight="900">抓奶蛙</text>
  <rect x="26" y="22" width="48" height="40" rx="2" fill="#2A3B40"/><rect x="26" y="22" width="48" height="40" rx="2" fill="url(#gl)"/>
  <g class="claw"><line x1="50" y1="22" x2="50" y2="34" stroke="#C9C2B4" stroke-width="1.5"/><path d="M44 34h12M45 34l-3 6M55 34l3 6" stroke="#C9C2B4" stroke-width="2" fill="none" stroke-linecap="round"/></g>
  ${[[34,56],[43,58],[54,57],[63,55],[39,52],[58,51]].map(([x,y],k)=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="4.5" fill="${["#F2C14E","#E9A83A","#F5D878"][k%3]}"/><circle cx="${x-1.6}" cy="${y-1}" r=".9" fill="#1C1A17"/><circle cx="${x+1.6}" cy="${y-1}" r=".9" fill="#1C1A17"/>`).join("")}
  <rect x="26" y="66" width="48" height="10" rx="2" fill="#B8463B"/><circle cx="62" cy="71" r="3" fill="#F2C14E"/><rect x="34" y="69" width="3" height="6" rx="1" fill="#2A2420"/><rect x="40" y="80" width="20" height="6" rx="1" fill="#2A2420"/>`,
 egPush:`<rect x="16" y="10" width="68" height="80" rx="6" fill="#3E7C78"/><rect x="16" y="10" width="68" height="10" rx="5" fill="#F2D28C"/><text x="50" y="18" font-size="7.5" text-anchor="middle" fill="#3B2C10" font-weight="900">推币机</text>
  <rect x="22" y="24" width="56" height="42" rx="2" fill="#1F3534"/><rect class="pshr" x="26" y="30" width="48" height="8" rx="1" fill="#6FA8A2"/>
  ${[[30,46],[40,48],[52,46],[62,49],[70,45],[35,54],[47,56],[58,55],[68,57]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="5" ry="2.4" fill="#E8B84A" stroke="#B88A2E" stroke-width=".8"/>`).join("")}
  <circle class="pcoin" cx="50" cy="26" r="3.5" fill="#F2D28C" stroke="#B88A2E"/>
  <rect x="22" y="70" width="56" height="8" rx="2" fill="#2C5956"/><rect x="42" y="72" width="16" height="4" rx="1" fill="#14201F"/><rect x="30" y="82" width="40" height="6" rx="1" fill="#2A2420"/>`,
 egGates:`<rect x="14" y="80" width="72" height="8" rx="2" fill="#6B5D4E"/>
  <rect x="18" y="20" width="9" height="62" rx="2" fill="#5B87C9"/><rect x="73" y="20" width="9" height="62" rx="2" fill="#5B87C9"/>
  <rect x="14" y="10" width="72" height="22" rx="4" fill="#3E6FB8" stroke="#BFD6F5" stroke-width="1.5"/><text class="gNum" x="50" y="26.5" font-size="15" text-anchor="middle" fill="#fff" font-weight="900">×2</text>
  <rect x="27" y="32" width="46" height="50" fill="#9CC3F0" opacity=".22"/>
  ${[[38,76],[46,78],[54,76],[62,78],[42,70],[58,70],[50,72]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="4" ry="4.4" fill="#F2C14E"/><circle cx="${x-1.3}" cy="${y-1}" r=".8" fill="#1C1A17"/><circle cx="${x+1.3}" cy="${y-1}" r=".8" fill="#1C1A17"/>`).join("")}`,
 egPoker:`<ellipse cx="50" cy="84" rx="40" ry="5" fill="#1E3B2C"/>
  ${[["♠","#1C1A17",-22],["♥","#C8372D",-11],["♣","#1C1A17",0],["♦","#C8372D",11],["A","#C8372D",22]].map(([s,c,r],k)=>`<g class="pk" style="--r:${r}deg"><rect x="39" y="38" width="22" height="33" rx="3" fill="#FBF7EE" stroke="#BDB3A2" stroke-width=".8"/><text x="42" y="47" font-size="7.5" fill="${c}" font-weight="900">${k===4?"A":s}</text><ellipse cx="50" cy="59" rx="5.5" ry="5" fill="${k===4?"#F2C14E":c==="#1C1A17"?"#8FB8D9":"#F2A1A1"}"/><circle cx="48" cy="58" r=".9" fill="#1C1A17"/><circle cx="52" cy="58" r=".9" fill="#1C1A17"/></g>`).join("")}`,
 egTower:`<ellipse cx="50" cy="86" rx="32" ry="4" fill="#2A2420"/>
  <path d="M30 86 L34 34 H66 L70 86 Z" fill="#C2B39C"/><path d="M34 34 h32 v-6 h-5 v3 h-5 v-3 h-5 v3 h-4 v-3 h-5 v3 h-4 v-3 h-4z" fill="#D6C8B2"/>
  ${[44,56,68,78].map(y=>`<path d="M${33.5+(86-y)*.08} ${y}H${66.5-(86-y)*.08}" stroke="#A39379" stroke-width="1"/>`).join("")}
  <rect class="tw tw1" x="46" y="40" width="8" height="10" rx="4" fill="#2A2420"/><rect class="tw tw2" x="40" y="58" width="6" height="8" rx="3" fill="#2A2420"/><rect class="tw tw3" x="54" y="66" width="6" height="8" rx="3" fill="#2A2420"/>
  <path d="M46 86v-9a4 4 0 0 1 8 0v9z" fill="#4A3B30"/><line x1="50" y1="28" x2="50" y2="8" stroke="#4A3B30" stroke-width="1.5"/><path class="flag" d="M50 8 L64 12 L50 16Z" fill="#C8372D"/>`};
const eggSvg=k=>`<svg viewBox="0 0 100 92"><defs><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${EGG_SVG[k]}</svg>`;
/* 走势线：vals 一串价格；w×h；cls 涨跌颜色；big=1 指数 / 2 大图（带面积和网格） */
function spark(vals,w,h,cls,big){if(!vals||vals.length<2)return"";const mn=Math.min(...vals),mx=Math.max(...vals),rg=(mx-mn)||1,p=big?6:3;
 const pts=vals.map((v,i)=>[p+(w-2*p)*i/(vals.length-1),p+(h-2*p)*(1-(v-mn)/rg)]);const ln=pts.map(q=>q[0].toFixed(1)+","+q[1].toFixed(1)).join(" ");const last=pts[pts.length-1];
 const grid=big===2?[.25,.5,.75].map(f=>`<line x1="0" x2="${w}" y1="${h*f}" y2="${h*f}" class="gr"/>`).join(""):"";
 return`<svg class="spk ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${grid}${big?`<polygon class="ar" points="${p},${h} ${ln} ${w-p},${h}"/>`:""}<polyline points="${ln}"/>${big?`<circle cx="${last[0]}" cy="${last[1]}" r="${big===2?6:4}"/>`:""}</svg>`}
const svg=k=>EGG_SVG[k]?`<span class="eIco">${eggSvg(k)}</span>`:`<svg class="ico" viewBox="0 0 24 24">${ICON[k]||ICON[/^wp/.test(k)?"wall":/^ct/.test(k)?"ctr":"shop"]}</svg>`;
function packHTML(P,o={}){const S_=P.set?SETS[P.set]:{n:"全系列精选",sub:"限定"};
 return`<div class="bp th-${P.theme}"${o.id?` id="${o.id}"`:""}><div class="bpTop"><i class="bpCrimp top"></i><div class="face">NAIWA CARDS</div></div><div class="bpSeam"><i class="bpSlit"></i></div>
 <div class="bpBody"><i class="bpRays"></i>${P.theme==="tower"?'<i class="tw"></i>':""}<i class="bpGlow"></i><img class="bpArt" src="art/${P.art}.webp" draggable="false"><div class="bpLogo"><b>奶蛙卡牌</b><small>${S_.sub||""} · ${S_.n}</small></div><div class="bpName">${P.n}</div><div class="bpBadge">${P.cnt} 张卡牌</div><i class="bpSheen"></i></div><i class="bpCrimp bot"></i></div>`}
/* 小卡：备战区、展示柜、订单这些小尺寸的地方只画「图 + 名字 + HP」。整张卡缩得太小，手机会把字强制放大，图就被挤没了 */
/* 底部抽屉上的小实物：纸箱、卡册、锤子、行情牌 */
const NAV_I={rank:'<path d="M14 8h20v10a10 10 0 0 1-20 0z" fill="#F2C14E"/><path d="M14 8h20v3H14z" fill="#FFE08A"/><path d="M14 11H8a6 6 0 0 0 7 9M34 11h6a6 6 0 0 1-7 9" fill="none" stroke="#D9A21F" stroke-width="3"/><rect x="21" y="27" width="6" height="7" fill="#C8901C"/><rect x="15" y="34" width="18" height="6" rx="1.5" fill="#8A5E2E"/><path d="M24 11l1.6 3.4 3.6.4-2.7 2.5.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.7-2.5 3.6-.4z" fill="#fff" opacity=".9"/>',
 inv:'<rect x="8" y="10" width="11" height="15" rx="1.5" fill="#F3EFE7" transform="rotate(-10 13 17)"/><rect x="17" y="7" width="11" height="15" rx="1.5" fill="#E8473B"/><rect x="26" y="9" width="11" height="15" rx="1.5" fill="#F2C14E" transform="rotate(8 31 16)"/><path d="M5 20h38l-3 22H8z" fill="#C8955A"/><path d="M5 20h38l-2 6H7z" fill="#A9773F"/><rect x="19" y="30" width="10" height="4" rx="1" fill="#8A5E2E"/>',
 album:'<rect x="9" y="6" width="30" height="37" rx="3" fill="#3E5A8C"/><rect x="12" y="6" width="27" height="37" rx="2" fill="#4D6EA8"/><rect x="17" y="12" width="9" height="12" rx="1" fill="#F3EFE7"/><rect x="28" y="12" width="9" height="12" rx="1" fill="#F2C14E"/><rect x="17" y="27" width="9" height="12" rx="1" fill="#B56BFF"/><rect x="28" y="27" width="9" height="12" rx="1" fill="#F3EFE7" opacity=".5"/><g fill="#C9C2B4"><circle cx="11" cy="13" r="2"/><circle cx="11" cy="24" r="2"/><circle cx="11" cy="35" r="2"/></g>',
 up:"art/nv_up.webp",
 ex:'<rect x="5" y="8" width="38" height="30" rx="3" fill="#0E1312"/><rect x="5" y="8" width="38" height="30" rx="3" fill="none" stroke="#5A4635" stroke-width="2"/><path d="M10 31l7-7 5 4 8-10 6 4" fill="none" stroke="#F0503F" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M33 16h4v4" fill="none" stroke="#F0503F" stroke-width="2" stroke-linecap="round"/><rect x="20" y="38" width="8" height="6" fill="#5A4635"/><rect x="14" y="43" width="20" height="3" rx="1" fill="#5A4635"/>'};
const miniCard=(c,o={})=>{const id=c.id||c,I=cardInfo(id),T=TYPES[I.ty],t=c.id?tierOf(c):CARDS[id].r;return`<div class="mc r-${t}${o.bare?" bare":""}" style="--c1:${T.c1};--c2:${T.c2};--ink:${T.ink}"><div class="mcA"><img src="art/${CARDS[id].img}.webp" alt=""></div>${o.bare?"":`<b>${CARDS[id].n}</b><span>${I.hp}</span>`}${c.g?`<em>${c.g}</em>`:""}</div>`};
const cardOf=(c,cls="")=>{const h=cardHTML(c.id,tierOf(c));if(!c.g)return h;
 return h.replace('<div class="pc ','<div class="pc graded g'+c.g+' ').replace(/(<div class="pc [^"]*"[^>]*>)/,`$1<div class="slabL"><div><b>奶蛙鉴定所</b><span>${CARDS[c.id].n}</span><small>NO.${c.cert||"0000"} · ${GRADE_NAME[c.g]}</small></div><em>${c.g}</em></div>`)};
/* ---------- 弹幕 / 礼物 / 提示 / 特效 ---------- */
const DML=[];
function dmSay(s){const box=$("#dm");if(!box||box.children.length>16)return;s=String(s).replace(/\{w\}|\{c\}/g,"这张");const lanes=7;let lane=ri(0,lanes-1);const now=performance.now();for(let k=0;k<lanes;k++){const l=(lane+k)%lanes;if(!DML[l]||now-DML[l]>900){lane=l;break}}DML[lane]=now;
 const e=document.createElement("div");e.className="dmL"+(/！！|SSR|UR！|闪|欧皇|出货|金了/.test(s)?" hl":"");e.textContent=s;e.style.top=(8+lane*40)+"px";box.appendChild(e);const w=e.offsetWidth,dur=rnd(5,7.5);
 e.animate([{transform:`translateX(720px)`},{transform:`translateX(${-w-20}px)`}],{duration:dur*1000,easing:"linear"}).onfinish=()=>e.remove()}
function dmBurst(k,n,O,c){const L_=DM[k]||DM.idle;for(let i=0;i<n;i++)setTimeout(()=>{let s=pick(L_);if(O)s=s.replace(/\{w\}/g,wantText(O).replace(/[「」]/g,""));if(c)s=s.replace(/\{c\}/g,CARDS[c.id].n);dmSay(s)},i*rnd(90,240))}
function giftFrom(who,v){goal("gift");let gift=GIFTS[0];for(const q of GIFTS)if(v>=q.v)gift=q;const cnt=Math.max(1,Math.round(v/gift.v));const e=document.createElement("div");e.className="gift";e.innerHTML=`<b>${esc(who)}</b><span>送出 ${gift.n}</span><i>×${cnt}</i>`;$("#gifts").appendChild(e);setTimeout(()=>e.remove(),3300);SFX.gift();dmBurst("gift",2);UI.top()}
function toast(s){const e=document.createElement("div");e.className="toast";e.textContent=s;const b=$("#toast");if(b.children.length>2)b.firstChild.remove();b.appendChild(e);setTimeout(()=>e.remove(),3600)}
/* 彩纸（画在直播间上的 canvas） */
const PFX={p:[],cv:null,g:null};
function fxLoop(){requestAnimationFrame(fxLoop);if(!PFX.g)return;const g=PFX.g;if(!PFX.p.length){if(PFX.dirty){g.clearRect(0,0,720,780);PFX.dirty=0}return}PFX.dirty=1;g.clearRect(0,0,720,780);const dt=1/60;PFX.p=PFX.p.filter(p=>(p.t+=dt)<p.l);for(const p of PFX.p){p.vy+=900*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.globalAlpha=Math.min(1,(p.l-p.t)*2);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);g.restore()}}
/* ---------- 界面 ---------- */
const UI={
 title(){$("#title").classList.remove("hide");const ids=[byRar("SSR","zhua")[3],byRar("SR","tower")[2],byRar("SSR","tower")[0],byRar("UR","zhua")[5],byRar("SSR","zhua")[10]];const tiers=["FSSR","SR","SSR","UR","FSR"];
  $("#title .fan").innerHTML=ids.map((id,i)=>`<div style="position:absolute;left:50%;top:60px;margin-left:-158px;transform:rotate(${(i-2)*9}deg) translateY(${Math.abs(i-2)*14}px) scale(.9);transform-origin:50% 140%;z-index:${5-Math.abs(i-2)}">${cardHTML(id,tiers[i])}</div>`).join("");
  $("#tStart").textContent=S.day>1?`继续直播 · 第 ${S.day} 天`:"开始直播";$("#shutter").className="shutter";setTimeout(()=>$("#shutter").classList.add("peek"),600);$("#tInfo").textContent=`粉丝 ${S.fans} · ${rankName(S.fans)} · 奶蛙币 ${S.coins}`},
 live(){$("#title").classList.add("hide");UI.top();UI.room();UI.panel();UI.goals();UI.req()},
 top(){roll("#coins",S.coins);roll("#fans",S.fans);$("#rank").textContent=rankName(S.fans);$("#view").textContent=(12+Math.round(S.fans*1.6)+Object.keys(S.deco).length*9+(L?Math.max(0,L.fans)*3:0))+" 人"},
 room(){const st=stageOf(),U=S.up,D=S.deco;
  const best=S.inv.slice().filter(c=>tierRank(c)>=3||c.g).sort((x,y)=>refValue(y)-refValue(x));
  const n=Math.min(5,U.safe+1);let cab;
  if(U.safe===0)cab=`<div class="cab l0" data-k="safe"><div class="slot">${best[0]?cardOf(best[0]):`<div class="none">拆到 SR 以上<br>会摆在这里</div>`}</div><div class="lab">镇店之宝</div></div>`;
  else cab=`<div class="cab" data-k="safe"><div class="cabBox">${Array.from({length:n},(_,k)=>best[k]?`<div class="slot">${miniCard(best[k])}</div>`:`<div class="slot e"></div>`).join("")}</div><div class="lab">展示柜</div></div>`;
  const ps=PACKS.filter(packOpen),row=o=>[0,1,2].slice(0,st===0?2:3).map(k=>packHTML(ps[(k+o)%ps.length])).join("");
  const lamps=U.light===0?`<div class="bulb" style="left:560px"><i></i></div>`:[...Array(Math.min(3,U.light))].map((_,k,A)=>`<div class="lamp" style="left:${A.length===1?560:A.length===2?[160,560][k]:[160,560,360][k]}px;height:${k===2?40:U.light>=4?60:76}px"><i></i></div>`).join("");
  const signT=["","奶蛙卡牌铺","奶蛙卡牌铺","奶蛙卡牌铺<small>NAIWA CARD SHOP · TCG</small>","奶蛙卡牌铺<small>NAIWA CARD SHOP · TCG</small>"][U.sign];
  const micSvg=U.mic?`<svg viewBox="0 0 56 110"><path d="M28 60v40M14 104h28" stroke="${U.mic>=5?"#B88A2E":"#111"}" stroke-width="4" stroke-linecap="round" fill="none"/>${U.mic>=3?'<path d="M28 60 C 28 50, 40 46, 40 40" stroke="#111" stroke-width="3" fill="none"/>':""}<rect x="16" y="${U.mic>=3?6:14}" width="24" height="44" rx="12" fill="${U.mic>=5?"#B88A2E":U.mic>=3?"#2B2B2B":"#3A3A3A"}"/><path d="M18 ${U.mic>=3?20:28}h20M18 ${U.mic>=3?28:36}h20M18 ${U.mic>=3?36:44}h20" stroke="rgba(255,255,255,.25)" stroke-width="2"/>${U.mic>=2?`<circle cx="28" cy="${U.mic>=3?62:66}" r="3" fill="#D9452B"/>`:""}</svg>`:"";
  const lightsSvg=`<svg viewBox="0 0 680 40" preserveAspectRatio="none"><path d="M0 4 Q 170 34 340 8 T 680 4" stroke="#111" stroke-width="2" fill="none"/>${[...Array(15)].map((_,k)=>{const x=20+k*46,y=k<8?4+Math.sin(k/7*Math.PI)*24:8+Math.sin((k-7)/8*Math.PI)*18;return`<circle cx="${x}" cy="${y+6}" r="5" fill="#FFD98E" style="filter:drop-shadow(0 0 6px #FFC86B);animation:blink ${2+k%3*.6}s ${k*.2}s infinite"/>`}).join("")}</svg>`;
  const EQ=S.equip||{};$("#shop").className="st"+st;$("#room").className="st"+st+(EQ.wall?" "+EQ.wall:"")+(EQ.ctr?" "+EQ.ctr:"");
  $("#shop").innerHTML=`<div class="wall"></div><div class="glow" style="--gl:${(.08+U.light*.045).toFixed(3)}"></div>${D.lights?`<div class="deco d-lights" data-k="lights">${lightsSvg}</div>`:""}<div data-k="light">${lamps}</div>
   <div class="sign l${U.sign}" data-k="sign">${signT}</div>${cab}${D.beacon?`<div class="deco d-beacon" data-k="beacon"><i class="beam"></i><svg viewBox="0 0 60 52"><rect x="6" y="40" width="48" height="10" rx="2" fill="#2A2420"/><rect x="10" y="36" width="40" height="6" rx="1" fill="#B88A2E"/><path d="M14 36 a16 16 0 0 1 32 0z" fill="#C8372D"/><path d="M18 34 a12 12 0 0 1 10 -12" stroke="#FFB3A8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg><span>JACKPOT</span></div>`:""}
   ${D.poster&&best[0]?`<div class="deco d-poster" data-k="poster">${cardOf(best[0])}</div>`:D.poster?`<div class="deco d-poster" data-k="poster">${cardHTML("i3"in CARDS?"i3":CARD_IDS[0],"SR")}</div>`:""}
   <div class="shelves"><div class="shelfRow">${row(0)}</div><div class="shelfRow">${row(1)}</div></div>
   ${U.clerk?`<div class="clerk l${U.clerk}" data-k="clerk"><img src="art/yjx.webp"><span>店员 小咪</span></div>`:""}`;
  const A_=typeof arenaS==="function"?arenaS():{best:0};$("#onCounter").innerHTML=`${typeof duelOpen==="function"&&duelOpen()?`<button class="arena" id="arenaBtn"><i>VS</i><b>擂台</b><small>${A_.best?"最高 "+A_.best+" 分":"随时开打"}</small></button>`:""}${U.mic?`<div class="mic" data-k="mic">${micSvg}</div>`:""}${DECO.filter(d=>d.egg&&D[d.k]).length?`<div class="eggs">${DECO.filter(d=>d.egg).map(d=>D[d.k]?`<div class="egg e-${d.egg}" data-k="${d.k}"><div class="eGl">${eggSvg(d.k)}</div><span>${d.gm}</span></div>`:"").join("")}</div>`:""}${D.plant?`<div class="deco d-plant" data-k="plant"><svg viewBox="0 0 110 150"><path d="M30 150h50l6-46H24z" fill="#B5A58E"/><path d="M24 104h62" stroke="#9C8C74" stroke-width="4"/>${[[-50,-80],[-15,-100],[20,-92],[48,-66],[-40,-40],[40,-36]].map(([x,y],k)=>`<path d="M55 104 Q ${55+x*.4} ${104+y*.5}, ${55+x} ${104+y}" stroke="#3E5A45" stroke-width="3" fill="none"/><ellipse cx="${55+x}" cy="${104+y}" rx="${16+k%2*4}" ry="11" transform="rotate(${x*.8} ${55+x} ${104+y})" fill="${k%2?"#4F7258":"#3E5A45"}"/>`).join("")}</svg></div>`:""}${D.andi?`<div class="deco d-andi" data-k="andi"><img src="art/xs.webp"><i></i></div>`:""}${D.lucky?`<div class="deco d-lucky" data-k="lucky"><img src="art/hg.webp"><i></i></div>`:""}`;const ab=$("#arenaBtn");if(ab)ab.onclick=()=>{if(L&&L.open)return;SFX.ui();UI.coachOff();DU.lobby()}
  $$("#onCounter .egg").forEach(e=>e.onclick=ev=>{if(stage.classList.contains("dmode"))return;ev.stopPropagation();UI.eggTap(e)});
  const an=$(".d-andi");if(an)an.onclick=ev=>{if(stage.classList.contains("dmode"))return;ev.stopPropagation();an.classList.remove("hop");void an.offsetWidth;an.classList.add("hop");AU.clip("andi",.9,.95+Math.random()*.15,0);setTimeout(()=>dmSay(pick(["安迪！","安迪安迪","小安迪好可爱","摸摸安迪","安迪在看店"])),300)};
  const bc=$(".d-beacon");if(bc)bc.onclick=ev=>{if(stage.classList.contains("dmode"))return;ev.stopPropagation();UI.beacon(1)}},
 beacon(tap){const b=$(".d-beacon");if(!b)return;b.classList.remove("on");void b.offsetWidth;b.classList.add("on");clearTimeout(UI._bc);UI._bc=setTimeout(()=>b.classList.remove("on"),tap?1600:4200);
  SFX.coin();[0,180,360,540].forEach((t,k)=>setTimeout(()=>SFX.tick&&SFX.tick(),t));if(!tap){setTimeout(()=>SFX.kaching&&SFX.kaching(),300);dmSay(pick(["大奖灯亮了！！","JACKPOT！","叮叮叮叮","推币机警报"]))}},
 eggTap(e){const k=e.dataset.k;e.classList.remove("go");void e.offsetWidth;e.classList.add("go");
  if(k==="egZhua"){SFX.slide&&SFX.slide();setTimeout(()=>{AU.clip("laugh",.7,1.15,0);dmSay(pick(["又没夹住","夹子松了！","这夹子是假的吧","差一点！"]))},900)}
  else if(k==="egPush"){SFX.coin();const v=eggPush();if(v){setTimeout(()=>{SFX.kaching&&SFX.kaching();UI.coinFly("+"+v);toast(`小推币机推下来 ${v} 枚奶蛙币（每天一次）`)},700)}else setTimeout(()=>toast("今天的币已经推完了，明天再来"),500)}
  else if(k==="egGates"){const t=e.querySelector(".gNum"),ops=["+3","×2","−1","÷2","+10","×3"];let n=0;const spin=()=>{t.textContent=pick(ops);SFX.tick&&SFX.tick();if(++n<8)setTimeout(spin,70+n*18);else{const v=t.textContent;dmSay(v[0]==="×"||v==="+10"?"好门！冲！":v[0]==="÷"||v[0]==="−"?"坏门快躲开":"还行")}};spin()}
  else if(k==="egPoker"){SFX.flip&&SFX.flip();setTimeout(()=>SFX.flip&&SFX.flip(),120);setTimeout(()=>dmSay(pick(["同花顺！","炸弹！","压住了！","这手牌好大"])),500)}
  else if(k==="egTower"){AU.clip("gaga",.9,1,0);setTimeout(()=>dmSay(pick(["嘎嘎滴辣虾","塔顶有人！","大魔王在家","灯亮了"])),400)}},
 reno(k,st0,isDeco){$("#sheet").className="";UI.room();UI.top();UI.panel();UI.hots();const st=stageOf(),up=st>st0;const room=$("#room");
  if(up){const f=document.createElement("div");f.className="flash";room.appendChild(f);setTimeout(()=>f.remove(),1000)}
  const el=room.querySelector(`[data-k="${k}"]`);let x=360,y=300;
  if(el){const r=el.getBoundingClientRect(),R0=room.getBoundingClientRect(),sc=R0.width/720;x=(r.left+r.width/2-R0.left)/sc;y=(r.top+r.height/2-R0.top)/sc;el.querySelectorAll(":scope > *").forEach(c=>{c.classList.remove("pop");void c.offsetWidth;c.classList.add("pop")});if(el.classList.contains("sign")){el.classList.add("pop")}else{el.classList.add("pop")}}
  if(!up){const v=document.createElement("div");v.className="renoFx";v.style.setProperty("--x",x+"px");v.style.setProperty("--y",y+"px");room.appendChild(v);setTimeout(()=>v.remove(),2900)}
  const name=isDeco?DECO.find(d=>d.k===k).n:UPS.find(u=>u.k===k).n,lv=isDeco?"":" Lv."+S.up[k];
  const b=document.createElement("div");b.className="renoBan"+(up?" big":"");b.style.top=(up?150:Math.max(110,Math.min(560,y>330?y-250:y+140)))+"px";
  b.innerHTML=up?`<small>店 铺 升 级</small><b>${STAGES[st][1]}</b><span>顾客出价 +${st*8}%</span>`:`<small>装 修 完 成</small><b>${name}${lv}</b>${isDeco?"":`<span>${UPS.find(u=>u.k===k).d(S.up[k])}</span>`}`;
  room.appendChild(b);setTimeout(()=>b.remove(),2900);
  dmBurst("reno",up?7:4);UI.confetti(up?80:30);if(up)AU.clip&&AU.clip("laugh",.9,1,.1)},
 /* ---------- 装修模式 ---------- */
 deco(on){stage.classList.toggle("dmode",on);if(on){const it=ITEMS();UI.dsel=(it.find(x=>x.st==="can")||it.find(x=>x.st!=="max")||it[0]).k;UI.hots();UI.dpanel()}else{$("#hots").innerHTML="";UI.panel()}},
 hots(){if(!stage.classList.contains("dmode"))return;const all=ITEMS(),sel=all.find(x=>x.k===UI.dsel)||all[0];const p=SPOT[sel.k];
  /* 墙面、柜台各只显示一个 + 号：选中的那款，或者下一款没买的 */
  const it=all.filter(x=>{if(!x.g)return true;const grp=all.filter(y=>y.g===x.g);const rep=grp.find(y=>y.k===sel.k)||grp.find(y=>y.st!=="max")||grp[0];return rep.k===x.k});
  $("#hots").innerHTML=`<div class="dVig" style="--x:${p[0]}px;--y:${p[1]}px"></div>`+it.map(x=>{const q=SPOT[x.k];return`<button class="hot ${x.st}${x.k===sel.k?" sel":""}" data-k="${x.k}" style="left:${q[0]}px;top:${q[1]}px"><i>${x.st==="max"?"✓":"+"}</i><span>${x.n}${x.deco?"":" Lv."+x.l}${x.st==="max"?"":`<u>${x.cost}</u>`}</span></button>`}).join("");
  $$("#hots .hot").forEach(b=>b.onclick=e=>{e.stopPropagation();SFX.ui();UI.dsel=b.dataset.k;UI.hots();UI.dpanel()})},
 dpanel(){const P=$("#panel"),it=ITEMS(),x=it.find(q=>q.k===UI.dsel)||it[0],sum=upSum(),st=stageOf(),nx=STAGES[st+1];
  const bar=STAGES.map((s2,q)=>{const lo=s2[0],hi=STAGES[q+1]?STAGES[q+1][0]:21;const f=q<st?1:q>st?0:Math.min(1,(sum-lo)/Math.max(1,hi-lo));return`<div class="${q===st?"on":""}"><i><u style="width:${f*100}%"></u></i><span>${s2[1]}</span></div>`}).join("");
  const pips=x.deco?"":`<div class="lv">${Array.from({length:x.max},(_,q)=>`<i class="${q<x.l?"on":""}"></i>`).join("")}</div>`;
  const dd=x.deco&&DECO.find(q=>q.k===x.k),gu=dd&&GUESTS.find(g=>g.egg===x.k),gmOnly=dd&&dd.gm&&!gu;
  const txt=x.deco?`<p>${x.d}</p><p class="nx" style="${x.st==="max"&&!gu&&!gmOnly?"display:none":""}">${gu?`前作《${gu.gm}》${gu.need?"主题装修":"的纪念品"}。${gu.need?(S.fans>=gu.fans?`摆上之后，「${gu.n}」会来店里`:`摆上它、粉丝到 ${gu.fans}，《${gu.gm}》的「${gu.n}」会来店里`):S.fans>=gu.fans?`「${gu.n}」会更常来店里，出价更高`:`粉丝到 ${gu.fans}，《${gu.gm}》的客人会来店里`}`:gmOnly?`前作《${dd.gm}》主题装修`:"摆进店里，看直播的人更多"}</p>`:x.st==="max"?`<p>${x.now}</p><p style="color:#B88A2E">已经满级</p>`:`<p>现在：${x.now}</p><p class="nx">${x.next}</p>`;
  const bt=x.g&&x.st==="max"?(x.eq?`<button class="btn dBuy" disabled>正在使用</button>`:`<button class="btn red dBuy" id="dEq">换上这款</button>`):x.st==="max"?`<button class="btn dBuy" disabled>${x.deco?"已经摆好了":"已满级"}</button>`:`<button class="btn red dBuy" id="dBuy" ${x.st==="can"?"":"disabled"}>${x.st==="can"?(x.deco?"摆进店里":"装修")+" · "+x.cost+" 币":"还差 "+(x.cost-S.coins)+" 币"}</button>`;
  const bb=q=>`<button class="${q.k===x.k?"on ":""}${q.st}" data-k="${q.k}">${svg(q.k)}${q.n.slice(0,4)}</button>`;
  P.innerHTML=`<div class="dHead"><div><small>店 铺 装 修</small><b>${STAGES[st][1]}</b></div><button class="btn paper" id="dDone">完成</button></div>
  <div class="dStage"><div class="stgBar">${bar}</div><p>${nx?`再装修 ${nx[0]-sum} 次 → 升级为「${nx[1]}」，顾客出价更高`:"已经是最高档次的店"}</p></div>
  <div class="dCard${x.st==="max"?" max":""}"><div class="dIc">${svg(x.k)}</div><div class="dTx"><b>${x.n}${x.deco?"<small>装饰</small>":`<small>Lv.${x.l} / ${x.max}</small>`}</b>${pips}${txt}</div></div>${bt}
  <div class="dBar">${it.filter(q=>!q.deco).map(bb).join("")}<hr>${it.filter(q=>q.deco).map(bb).join("")}</div>`;
  $("#dDone").onclick=()=>{SFX.ui();UI.deco(false)};
  $$(".dBar button").forEach(b=>b.onclick=()=>{SFX.ui();UI.dsel=b.dataset.k;UI.hots();UI.dpanel()});
  const eqb=$("#dEq");if(eqb)eqb.onclick=()=>{SFX.ui();equipDeco(x.k);UI.room();UI.hots();UI.dpanel();UI.reno(x.k,stageOf(),1)};
  const by=$("#dBuy");if(by)by.onclick=()=>{const s0=stageOf();if(x.deco?buyDeco(x.k):buyUp(x.k)){UI.reno(x.k,s0,x.deco)}}},
 goals(){const g=$("#goals");if(!g||!S.goals)return;g.innerHTML=`<b>今日目标</b>${S.goals.list.map(x=>`<p class="${x.done?"ok":""}"><i></i>${GOALS.find(q=>q.k===x.k).t(x.n)}<span>${x.done?"✓":x.p+"/"+x.n}</span></p>`).join("")}`},
 req(){const r=$("#req");if(!r)return;if(!L||!L.req){r.className="";return}const P=PACKS.find(p=>p.k===L.req.pack);r.innerHTML=`<small>观众点单</small><b>${esc(L.req.who)}</b><span>想看你拆「${P.n}」，拆了就打赏</span>`;r.className="on"},
 /* ---------- 新手引导：一层不挡操作的提示，圈出要点的东西 ---------- */
 coach(sel,txt,opt={}){UI.coachOff();if(S.tut>=2&&!opt.force)return;setTimeout(()=>{const el=typeof sel==="string"?$(sel):sel;if(!el)return;const R0=stage.getBoundingClientRect(),sc=R0.width/720,r=el.getBoundingClientRect();
   const x=(r.left-R0.left)/sc,y=(r.top-R0.top)/sc,w=r.width/sc,h=r.height/sc,pad=opt.pad==null?10:opt.pad;
   const c=document.createElement("div");c.id="coach";const below=opt.at?opt.at==="below":y<640;
   c.innerHTML=`<div class="cHole" style="left:${x-pad}px;top:${y-pad}px;width:${w+pad*2}px;height:${h+pad*2}px"></div><div class="cFinger${opt.drag?" drag":""}" style="left:${x+w*(opt.fx==null?.5:opt.fx)}px;top:${y+h*(opt.fy==null?.6:opt.fy)}px"></div><div class="cTip" style="${below?`top:${y+h+pad+22}px`:`top:${y-pad-22}px;transform:translateY(-100%)`}"><img src="art/an.webp"><p>${txt}</p></div>`;
   stage.appendChild(c)},opt.delay||350)},
 coachOff(){const c=$("#coach");if(c)c.remove()},
 /* ---------- 新功能介绍卡（安迪讲解） ---------- */
 intro(o){const d=document.createElement("div");d.className="intro";d.innerHTML=`<div class="inC"><div class="inTop"><img src="art/an.webp"><div><small>${o.tag||"新功能"}</small><b>${o.title}</b></div></div><ol>${o.lines.map(x=>`<li>${x}</li>`).join("")}</ol><button class="btn red" id="inGo">${o.btn}</button>${o.later?`<button class="inLater" id="inLater">${o.later}</button>`:""}</div>`;stage.appendChild(d);SFX.levelup();
  $("#inGo").onclick=()=>{SFX.ui();d.remove();o.go&&o.go()};const lt=$("#inLater");if(lt)lt.onclick=()=>{SFX.ui();d.remove();o.no&&o.no()}},
 /* 开播时检查有没有刚解锁、还没教过的功能，一次只教一样 */
 unlocks(){if($(".intro")||$(".grRev"))return;
  if(duelOpen()&&!S.tutDuelI){S.tutDuelI=1;save();return UI.intro({tag:"第 2 天解锁",title:"客人可以找你对战了",lines:["有的客人不买卡，是来<b>找你打牌</b>的","规则是<b>正统 TCG</b>：每回合贴 1 个能量，贴够了就能用卡面上的招式；打中弱点伤害 ×2","每人 5 张卡，<b>击倒一张得 1 分</b>，先拿 3 分的赢。卡分坦克、战士、刺客、辅助，备战区的卡也在帮忙","赢了有奖金和粉丝，输了也没损失。练习室里有<b>新手课堂</b>，一节一节教"],btn:"知道了，等客人来",go:()=>{if(L)L.forceDuel=1}})}
  if(exOpen()&&!S.tutEx){if(!S.inv.some(c=>!c.lock&&tierRank(c)>=2)){const id=pick(byRar("UR",pick(openSets())));S.inv.push({id,sh:0,u:Date.now()});addAlbum({id,sh:0});newExchange(true);save()}else if(!S.ex.buys.some(o=>o.tut&&!o.done)){newExchange(true);save()}
   return UI.intro({tag:"第 3 天解锁",title:"奶蛙交易所开张了",lines:["游戏里的收藏家会来这里<b>高价收卡</b>，也会<b>出售好卡</b>","你库存里正好有他们要的卡，点一下就能卖掉，比卖给回收商多得多","每天开播都会换一批新挂单"],btn:"带我去看看",go:()=>UI.tutEx()})}
  if(gradeOpen()&&!S.tutGr&&S.inv.some(c=>canGrade(c)&&!c.lock))return UI.intro({tag:"第 4 天解锁",title:"奶蛙鉴定所开张了",lines:["把好卡寄去评级，第二天开播时拿回一张<b>装在硬壳里</b>的卡","分数从 1 到 10，<b>10 分的卡价值翻 5 倍</b>","第一次评级<b>免费</b>，挑一张试试吧"],btn:"挑一张去评级",later:"以后再说",go:()=>UI.tutGr(),no:()=>{S.tutGr=1;save()}})},
 tutEx(){UI.exTab="buy";UI.sheet("ex");const k=S.ex.buys.findIndex(o=>o.tut&&!o.done);
  UI.coach(`#exB${k<0?0:k} [data-exs]`,"这位收藏家想要的，正好是你库存里的卡，出价比回收商高很多。<br>点<b>「卖给他」</b>！",{at:"below",pad:6,force:1});
  UI.onExSold=()=>{UI.onExSold=null;UI.coach('[data-ext="sell"]',"成交！钱已经到账了。<br>再看看隔壁的<b>「收藏家出售」</b>，这里也能买卡。",{at:"below",pad:4,force:1,delay:600});
   UI.onExTab=t=>{if(t!=="sell")return;UI.onExTab=null;S.tutEx=1;save();UI.coach(".exNote","注意标着<b>「比参考价便宜」</b>的卡：低价买下，再卖给求购的人，就能赚差价。<br>交易所每天都会换新挂单，有空就来逛逛！",{at:"below",pad:4,force:1});setTimeout(()=>UI.coachOff(),9000)}}},
 tutGr(){UI.sheet("inv");const L_=S.inv.map((c,i)=>({c,i})).filter(x=>canGrade(x.c)&&!x.c.lock).sort((a,b)=>refValue(b.c)-refValue(a.c));if(!L_.length)return;const cell=$(`#sheet .cell[data-i="${L_[0].i}"]`);if(cell)cell.scrollIntoView({block:"center",inline:"center"});
  UI.coach(cell,"先点开一张你想评级的卡。<br>越稀有的卡，评出高分越值钱！",{at:"below",pad:6,force:1});
  UI.onBig=()=>{if(!$("#bGrade"))return;UI.coach("#bGrade","点<b>「送去评级」</b>，第一次免费。<br>明天开播时，鉴定所就会把它寄回来！",{at:"above",pad:6,force:1,delay:200})};
  UI.onGradeSent=()=>{UI.onBig=null;UI.onGradeSent=null;S.tutGr=1;save();UI.coachOff()}},
 /* ---------- 每日签到 ---------- */
 login(done){const g=S.login;const d=document.createElement("div");d.className="intro login";
  const tile=(R_,k)=>{const st=k<g.d?"past":k===g.d?"today":"next";const ic=R_.t==="coin"?'<i class="lgC"></i>':R_.t==="tk"?'<i class="lgP"></i>':R_.t==="card"?'<i class="lgK sr"></i>':'<i class="lgK ssr"></i>';return`<div class="lgT ${st}${k===6?" big":""}" id="lg${k}"><small>第 ${k+1} 天</small>${ic}<b>${R_.n}</b>${k<g.d?'<em>已领</em>':""}</div>`};
  d.innerHTML=`<div class="inC lgBox"><div class="inTop"><img src="art/an.webp"><div><small>每 日 签 到</small><b>连续开播第 ${g.streak} 天</b></div></div><p class="lgSub">每天开播都能领，断签会从第 1 天重新开始。第 7 天是大奖！</p><div class="lgGrid">${LOGIN.map(tile).join("")}</div><button class="btn red" id="lgGo">领取今天的奖励</button></div>`;
  stage.appendChild(d);SFX.levelup();
  $("#lgGo").onclick=()=>{const r=claimLogin();if(!r){d.remove();return done&&done()}const t=$("#lg"+g.d);t.classList.add("got");t.insertAdjacentHTML("beforeend",'<em class="stampIn">已领</em>');SFX.coin();UI.top();UI.panel();UI.confetti(g.d===6?90:30);
   if(r.card){setTimeout(()=>{const box=d.querySelector(".lgBox");box.innerHTML=`<div class="lgCard"><small>${r.R.n}</small><div class="lgCW">${cardOf(r.card)}</div><b>${CARDS[r.card.id].n}</b><p>已经放进库存</p><button class="btn red" id="lgOk">收下</button></div>`;SFX.reveal(r.R.r);if(r.R.r==="SSR")try{AU.clip("laugh",.9,1,0)}catch(e){}$("#lgOk").onclick=()=>{SFX.ui();d.remove();UI.room();done&&done()}},700)}
   else{toast(`签到成功：${r.R.n}`);setTimeout(()=>{d.remove();done&&done()},900)}}},
 /* ---------- 评级结果开奖 ---------- */
 gradeReveal(list){let k=0;const d=document.createElement("div");d.className="grRev";stage.appendChild(d);const first=!S.tutGrR;
  const show=()=>{const c=list[k];d.innerHTML=`<div class="grT"><small>奶 蛙 鉴 定 所 寄 回 来 了</small><b>评级结果 ${k+1} / ${list.length}</b></div><div class="grCard">${cardOf(c)}</div><div class="grInfo"><b>&nbsp;</b><p>&nbsp;</p></div>${first&&k===0?`<div class="grTip"><img src="art/an.webp"><p>分数越高越值钱：<b>10 分 ×5</b>，9 分 ×2.5，8 分 ×1.6。<br>评级卡会优先摆进展示柜，也能卖给交易所里要高分的收藏家。</p></div>`:""}<button class="btn red" id="grNext" style="visibility:hidden">${k<list.length-1?"下一张":"收进库存"}</button>`;
   const em=d.querySelector(".slabL em");let n=1;em.textContent=1;const step=()=>{if(n<c.g){n++;em.textContent=n;SFX.rub&&SFX.rub(n*8);setTimeout(step,90+n*22)}else{d.querySelector(".grCard").classList.add("hit");SFX.reveal(c.g>=9?"SSR":c.g>=8?"SR":"UR");if(c.g>=9){UI.confetti(c.g>=10?110:60);AU.clip&&AU.clip("laugh",.9,1,0)}
     d.querySelector(".grInfo").innerHTML=`<b class="g${c.g}">${c.g} 分 · ${GRADE_NAME[c.g]}</b><p>${CARDS[c.id].n}　价值 ×${gradeMul(c.g)}　参考价 ${refValue(c)} 币</p>`;$("#grNext").style.visibility="visible"}};setTimeout(step,600);
   $("#grNext").onclick=()=>{SFX.ui();k++;if(k<list.length)show();else{S.tutGrR=1;save();d.remove();UI.room();UI.panel();setTimeout(()=>UI.unlocks(),400)}}};show()},
 txDet(id){const x=S.mkt.list.find(q=>q.id===id);if(!x)return;const old=$(".txDet");if(old)old.remove();const d=document.createElement("div");d.className="txDet";
  const draw=()=>{const c=mkChg(x),cl=c>0.0005?"up":c<-0.0005?"dn":"fl",n=mkOwn(id).length,p=(S.port||{})[id],hi=Math.max(...x.h),lo=Math.min(...x.h),v=RAR[mkTier(id)].v;
   d.innerHTML=`<div class="tdBox"><div class="tdTop"><div class="tdC">${cardHTML(id,mkTier(id))}</div><div class="tdI"><small>${RAR[mkTier(id)].n} · ${SETS[CARDS[id].set].n}</small><b>${CARDS[id].n}</b><strong class="${cl}">${mkPrice(id)}<em>${(c>=0?"+":"")+(c*100).toFixed(1)}%</em></strong>
    <div class="tdS"><span>今开<b>${Math.round(v*(x.o||x.m))}</b></span><span>最高<b>${Math.round(v*hi)}</b></span><span>最低<b>${Math.round(v*lo)}</b></span></div></div><button class="x" id="tdX">×</button></div>
    <div class="tdChart">${spark(x.h,640,210,cl,2)}<div class="tdAx"><span>${x.h.length} 次报价之前</span><span>现在</span></div></div>
    <div class="tdHold">${n?`我持有 <b>${n}</b> 张${p&&p.n?`　平均成本 <b>${Math.round(p.cost/p.n)}</b>　${mkBid(id)>=p.cost/p.n?`<i class="up">卖了能赚 ${Math.round((mkBid(id)-p.cost/p.n)*Math.min(n,p.n))}</i>`:`<i class="dn">现在卖会亏 ${Math.round((p.cost/p.n-mkBid(id))*Math.min(n,p.n))}</i>`}`:""}`:"还没持有这张卡"}</div>
    <div class="tdBtns"><button class="btn red" id="tdBuy" ${S.coins>=mkAsk(id)?"":"disabled"}>买入 1 张<small>${mkAsk(id)} 币</small></button><button class="btn" id="tdSell" ${n?"":"disabled"}>卖出 1 张<small>${mkBid(id)} 币</small></button></div>
    <p class="tdNote">买入价比卖出价高一点（相当于手续费）。价格跟着行情走，低买高卖才赚钱。</p></div>`;
   $("#tdX").onclick=()=>{SFX.ui();d.remove();UI.sheet("mkt")};d.onclick=e=>{if(e.target===d){d.remove();UI.sheet("mkt")}};
   $("#tdBuy").onclick=()=>{const r=mkBuy(id);if(r==="full")return toast("库存满了，先卖掉一些卡");if(r==="ok"){toast(`买入「${CARDS[id].n}」，放进库存了`);UI.top();draw()}};
   $("#tdSell").onclick=()=>{const r=mkSell(id);if(r==="none")return toast("能卖的都上了珍藏锁");if(r==="ok"){toast(`卖出「${CARDS[id].n}」，奶蛙币 +${mkBid(id)}`);UI.top();draw()}}};
  stage.appendChild(d);draw()},
 cam(m,t){const c=$("#cam");if(!c)return;clearTimeout(UI.camT);c.className=m||"";if(t){c.querySelector(".say").textContent=t;c.classList.add("talk")}UI.camT=setTimeout(()=>c.className="",m==="lean"?8000:1800)},
 custIn(){const cu=L.cust,el=$("#cust");if(S.tut<1)setTimeout(()=>UI.coach('.prod[data-pack="basic"]',"第一位顾客想要一张 <b>UR 以上</b>的卡。<br>先从货架上拿一包<b>奶蛙补充包</b>来拆！今天第一包免费。",{delay:900}),10);el.className="";el.innerHTML=`<img src="art/${cu.def.img}.webp">`;void el.offsetWidth;el.className="in";UI.bubble(cu.say);
  if(cu.def.gm){const b=document.createElement("div");b.className="guestBan";b.innerHTML=`<small>稀 客 来 访</small><b>${cu.def.n}</b><span>来自《${cu.def.gm}》</span>`;$("#room").appendChild(b);setTimeout(()=>b.remove(),2800);
   cu.def.dm.forEach((s,i)=>setTimeout(()=>dmSay(s),300+i*260));setTimeout(()=>{SFX.cheer&&SFX.cheer();if(cu.def.k==="g_tower")AU.clip&&AU.clip("gaga",.9,1,0)},350);
   const eg=$(`.egg[data-k="${cu.def.egg}"]`);if(eg){eg.classList.remove("wink");void eg.offsetWidth;eg.classList.add("wink")}}},
 custOut(){$("#cust").className="out";const b=$("#bubble");b.style.transition="none";b.classList.remove("on");void b.offsetWidth;b.style.transition=""},
 bubble(s){const b=$("#bubble");b.textContent=s;b.classList.remove("on");void b.offsetWidth;b.classList.add("on");if(L&&L.cust&&L.cust.happy)$("#cust").classList.add("happy")},
 coinFly(s){const e=document.createElement("div");e.className="fly";e.textContent=s;e.style.left="430px";e.style.top="70px";stage.appendChild(e);setTimeout(()=>e.remove(),1500);UI.top()},
 fanPop(n){const e=document.createElement("div");e.className="fly fan";e.textContent=(n>0?"粉丝 +":"粉丝 ")+n;e.style.left="560px";e.style.top="110px";stage.appendChild(e);setTimeout(()=>e.remove(),1500)},
 confetti(n,cols){cols=cols||["#ffd86a","#ff6ab0","#6aeac0","#fff","#9a6aff"];for(let i=0;i<n;i++)PFX.p.push({x:360+rnd(-80,80),y:300,vx:rnd(-420,420),vy:rnd(-700,-250),r:rnd(0,6),vr:rnd(-10,10),s:rnd(8,14),c:pick(cols),t:0,l:rnd(1.2,2)})},
 panel(){if(stage.classList.contains("dmode"))return UI.dpanel();const P=$("#panel");const cu=L&&L.cust,op=L&&L.open;let h="";
  if(cu&&!cu.leaving){const O=cu.o;const want=O.type==="duel"?`<div class="tWant"><div class="rbadge vs">VS<small>对战</small></div></div>`:O.type==="card"?`<div class="tWant">${cardHTML(O.id,CARDS[O.id].r)}</div>`:O.type==="rar"?`<div class="tWant"><div class="rbadge">${RAR[O.want].n}<small>及以上</small></div></div>`:`<div class="tWant">${packHTML(PACKS.find(p=>p.k===O.pack)).replace('class="bp','class="bpz22 bp')}</div>`;
   const meta=O.type==="duel"?`<span>赢了奖励 <b>${O.pay}</b></span><span>每人 5 张卡 · 先拿 3 分赢</span>`:O.type==="party"?`<span>已付 <b>${O.pay}</b></span><span>手续费 ${O.fee} · 还剩 ${O.left} 包</span>`:`<span>出价 <b>${O.pay}</b></span><span class="hearts">${Array.from({length:cu.patMax},(_,i)=>`<i class="${i<cu.pat?"":"off"}"></i>`).join("")}</span>`;
   h+=`<div class="ticket"><span class="tNo">NO.${String(S.stats.orders+1).padStart(4,"0")}</span><div class="tAv"><img src="art/${cu.def.img}.webp"></div><div class="tInfo"><div class="nm">${cu.def.n}<span class="mood${cu.def.gm?" gst":""}">${cu.def.gm?"来自《"+cu.def.gm+"》":cu.def.mood}</span>${cu.reg?`<span class="tHearts">${"♥".repeat(cu.reg)}<span class="e">${"♥".repeat(5-cu.reg)}</span></span>`:""}</div><div class="want">${O.type==="party"?wantText(O):O.type==="duel"?"想"+wantText(O):"想要"+wantText(O)}</div><div class="meta">${meta}</div></div>${want}</div>`}
  else h+=`<div class="ticket empty">${L&&L.n>=L.max?"今天的顾客都招待完了":"等下一位顾客进店"}</div>`;
  h+=`<div class="shopH"><span>进货</span><span>${S.tickets>0?`免费补充包 ${S.tickets}`:""}</span></div><div class="shop">${PACKS.map(Pk=>{const lock=!packOpen(Pk),party=cu&&cu.o.type==="party",want=party&&Pk.k===cu.o.pack,off=!cu||cu.leaving||op||lock||(party&&!want)||(cu&&cu.o.type==="duel");const free=Pk.k==="basic"&&S.tickets>0&&!party;
   return`<button class="prod${lock?" lock":""}${off&&!lock?" off":""}${want?" want":""}" data-pack="${Pk.k}" ${off?"disabled":""}><div class="pw">${packHTML(Pk)}</div>${lock?`<div class="lk">${svg("lock")}粉丝 ${Pk.fans}</div>`:`<div class="price${free?" free":""}">${party?(want?"顾客已付":"—"):free?"免费":Pk.price+" 币"}</div>`}</button>`}).join("")}</div>`;
  const m=cu&&!cu.leaving&&!op?stockMatch(cu.o):null,duel=cu&&!cu.leaving&&cu.o.type==="duel";
  h+=`<div class="acts">${duel?`<button class="btn red ship" id="aDuel"><span class="shT"><b>接受挑战！</b><small>用你库存里的卡和顾客对战</small></span><i class="shGo">›</i></button>`:`<button class="btn red ship" id="aShip" ${m?"":"disabled"}>${m?`<span class="shC">${miniCard(m.c)}</span><span class="shT"><b>从库存发货</b><small>「${CARDS[m.c.id].n}」· 顾客出价 ${cu.o.pay||"?"} 币</small></span><i class="shGo">›</i>`:`<span class="shT"><b>库存里没有合适的卡</b><small>拆一包进货试试</small></span>`}</button>`}<button class="btn paper" id="aBye" style="flex:none;width:140px" ${cu&&!cu.leaving&&!op?"":"disabled"}>请离开</button></div>`;
  const k=L?L.n/L.max:0,nx=rankNext(S.fans);h+=`<div class="prog"><span>第 ${S.day} 天 · ${L?Math.min(L.n+1,L.max):0}/${L?L.max:0}</span><div class="bar"><i style="width:${k*100}%"></i></div><span>${nx?`距「${nx[1]}」${nx[0]-S.fans} 粉`:"最高段位"}</span></div>`;
  /* 底部：卡片目录柜的四个抽屉（铜框纸标签 + 铜拉手），有新东西就贴红点贴纸 */
  const dUp=UPS.some(u=>S.up[u.k]<u.max&&S.coins>=u.cost[S.up[u.k]])||DECO.some(d=>!S.deco[d.k]&&S.coins>=d.cost),dEx=exOpen()&&S.ex&&S.ex.buys.some(o=>!o.done&&exMatch(o));
  h+=`<div class="nav drw">${[["inv","库存",`${S.inv.length} / ${invCap()}`,0],["album","图鉴",`${Object.keys(S.album).length} / ${CARD_IDS.length}`,0],["arena","擂台",typeof duelOpen==="function"&&duelOpen()?"对战 · 踢馆":"第 2 天开放",typeof duelOpen==="function"&&duelOpen()&&typeof arenaS==="function"&&arenaS().runs<1?1:0],["up","装修",STAGES[stageOf()][1],dUp],["ex","交易所",exOpen()?"今日挂单":"第 3 天开张",dEx],...(CL.st==="none"?[]:[["rank","排行","",0]])].map(([k,n,s,dt])=>`<button data-ov="${k}" class="${dt?"dot":""}${k==="arena"?" nvA":""}">${k==="arena"?`<span class="nvVS"><i>VS</i></span>`:NAV_I[k].startsWith("art/")?`<img class="nvI img" src="${NAV_I[k]}" alt="">`:`<svg class="nvI" viewBox="0 0 48 48">${NAV_I[k]}</svg>`}<span class="lbl"><b>${n}</b><small>${s}</small></span></button>`).join("")}</div>`;
  P.innerHTML=h;UI.top();
  $$(".prod").forEach(b=>b.onclick=()=>{SFX.ui();buyPack(PACKS.find(p=>p.k===b.dataset.pack))});
  const as_=$("#aShip");if(as_)as_.onclick=()=>{SFX.ui();shipStock()};const ad=$("#aDuel");if(ad)ad.onclick=()=>{SFX.ui();UI.coachOff();DU.pick(L.cust)};$("#aBye").onclick=()=>{SFX.ui();dismiss()};
  $$(".nav button").forEach(b=>b.onclick=()=>{SFX.ui();if(b.dataset.ov==="arena"){if(!duelOpen())return toast("第 2 天开放擂台");if(L&&L.open)return toast("先把这包拆完");return DU.lobby()}if(b.dataset.ov==="up")UI.deco(true);else{if(b.dataset.ov==="ex")UI.exTab=UI.exTab||"buy";UI.sheet(b.dataset.ov)}})},
 /* ---------- 撕包 ---------- */
 tear(){const op=L.open,pl=$("#play");pl.className="on";pl.innerHTML=`<div class="ctr">${op.P.n}</div><div class="pk3" id="pk3"><i class="pkShadow"></i><div class="pkTilt" id="pkT">${packHTML(op.P,{id:"tp"})}</div></div><div class="hint">按住虚线，向右划开</div>`;{const b=$("#tp");$("#pkT").classList.add("th-"+op.P.theme);$("#pkT").insertAdjacentHTML("afterbegin",'<i class="pkSide l"></i><i class="pkSide r"></i>');b.insertAdjacentHTML("afterbegin",'<div class="pkPeek"><i></i><i></i><b><img src="art/an.webp" alt=""><em>奶蛙卡牌</em></b></div>');b.querySelector(".bpSeam").insertAdjacentHTML("beforeend",'<i class="pkGap"></i>');b.insertAdjacentHTML("beforeend",'<i class="pkEdge"></i><i class="pkGlare"></i>')}dmBurst("tear",2);if(S.tut<1)UI.coach("#tp .bpSeam","手指按住这条虚线，<b>往右一划</b>，撕开卡包。",{drag:1,fx:.1,fy:.5,pad:16});
  const pk=$("#tp"),top=pk.querySelector(".bpTop"),gap=pk.querySelector(".pkGap"),tl=$("#pkT"),pk3=$("#pk3"),gl=pk.querySelector(".pkGlare");let down=false,p=0,done=false,tick=0,rx=0,ry=0;
  /* 卡包跟着手指轻轻转：只改 transform，手机上不重绘 */
  const tilt=e=>{const r=pk3.getBoundingClientRect();ry=Math.max(-1,Math.min(1,((e.clientX-r.left)/r.width-.5)*2))*11;rx=Math.max(-1,Math.min(1,((e.clientY-r.top)/r.height-.5)*2))*-6;tl.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${p*2.5}deg)`;gl.style.transform=`translateX(${ry*9}px)`};
  const setP=v=>{p=Math.max(p,Math.min(1,v));gap.style.transform=`scaleX(${p})`;top.style.transform=`translateY(${-p*14}px) rotate(${-p*13}deg) skewX(${-p*6}deg)`;const t=Math.floor(p*10);if(t!==tick){tick=t;SFX.tear(p)}};
  const pos=e=>{const r=pk.getBoundingClientRect();return(e.clientX-r.left)/r.width};
  const finish=()=>{if(done)return;done=true;UI.coachOff();SFX.rip();top.style.transition="transform .55s cubic-bezier(.25,.7,.35,1),opacity .55s";top.style.transform="translate(190px,-280px) rotate(58deg)";top.style.opacity="0";gap.style.opacity=0;try{navigator.vibrate&&navigator.vibrate(18)}catch(x){}tl.classList.remove("hold");tl.style.transition="transform .4s";tl.style.transform="";pk3.classList.add("sink");setTimeout(()=>pk.classList.add("peek"),230);const f=document.createElement("i");f.className="flash";pl.appendChild(f);setTimeout(()=>f.remove(),600);dmBurst("tear",2);setTimeout(()=>UI.reveal(),820)};
  pk.onpointerdown=e=>{down=true;pk.classList.add("tearing");tl.classList.add("hold");tl.style.transition="transform .12s";tilt(e);try{navigator.vibrate&&navigator.vibrate(6)}catch(x){}try{pk.setPointerCapture(e.pointerId)}catch(x){}setP(Math.max(.04,pos(e)*.3))};
  pk.onpointermove=e=>{if(!down||done)return;tilt(e);setP(pos(e));if(p>=.85)finish()};
  pk.onpointerup=pk.onpointercancel=()=>{down=false;if(done)return;tl.classList.remove("hold");tl.style.transition="transform .5s";tl.style.transform="";gl.style.transform="";if(p>=.45||p<.06){/* 撕过一半、或者只是点了一下：自动撕完 */let v=p;const tm=setInterval(()=>{v+=.07;setP(v);if(v>=1){clearInterval(tm);finish()}},22)}}},
 /* ---------- 翻牌 ---------- */
 reveal(){const op=L.open,pl=$("#play");const n=op.cards.length;
  pl.innerHTML=`<div class="ctr">${op.P.n} · <span id="rvN">1/${n}</span></div><button class="skip" id="rvSkip">全部翻开</button><div class="stack" id="stk">${op.cards.map((c,i)=>`<div class="rv r${tierRank(c)}" data-i="${i}" style="z-index:${n-i};transform:translate(${Math.min(i,4)*4}px,${Math.min(i,4)*-4}px) rotate(${(i%3-1)*1.2}deg)"><div class="rvIn"><div class="rvF">${cardOf(c)}</div><div class="rvB"><i><img src="art/an.webp"></i><b>奶蛙卡牌</b></div><div class="sqEdge"></div></div></div>`).join("")}</div><div class="hint" id="rvHint">点一下翻牌</div>`;
  let i=0,opened=false,sq=null,fin=0;const cur=()=>pl.querySelector(`.rv[data-i="${i}"]`);
  const fx=(c,el)=>{const t=tierOf(c),R=RAR[t];pl.querySelectorAll(".rays,.tierTag,.hitTag,.newTag,.slam").forEach(x=>x.remove());
   if(R.rank>=3){const r=document.createElement("i");r.className="rays";r.style.setProperty("--rc",R.rank>=5?"#bff8ff":RAR[t].c);pl.appendChild(r);const tg=document.createElement("div");tg.className="tierTag";tg.textContent=R.n;pl.appendChild(tg);
    stage.animate([{transform:stage.style.transform+" translateX(-8px)"},{transform:stage.style.transform+" translateX(8px)"},{transform:stage.style.transform+" translateX(-4px)"},{transform:stage.style.transform}],{duration:R.rank>=4?420:260})}
   if(R.rank>=3)UI.cam("wow",R.rank>=7?"彩虹！！！":R.rank>=5?"闪卡！！！":R.rank>=4?"出了！！":"好耶");else UI.cam("");if(R.rank>=4){const f=document.createElement("div");f.className="flashW";pl.appendChild(f);setTimeout(()=>f.remove(),700);const s=document.createElement("div");s.className="slam s"+R.rank;s.textContent=R.rank>=7?"彩虹！":R.rank>=5?"闪卡！":R.n+"！";pl.appendChild(s);UI.confetti(R.rank>=5?120:80);AU.duck&&AU.duck(2.6)}
   else if(R.rank===3)UI.confetti(25);
   setTimeout(()=>{if(op.hit===i){const h=document.createElement("div");h.className="hitTag";h.textContent="命中订单！";pl.appendChild(h)}if(c.isNew){const nw=document.createElement("div");nw.className="newTag";nw.textContent="NEW";el.querySelector(".rvF").appendChild(nw)}},220)};
  const done=()=>{opened=true;pl.classList.remove("tense");$("#rvHint").textContent=i<n-1?"再点一下，下一张":"再点一下，看整包"};
  const flip=()=>{const c=op.cards[i],el=cur();el.style.transform=`translate(0,0) scale(${RAR[tierOf(c)].rb?1.22:1.08})`;el.classList.add("open");SFX.flip();setTimeout(()=>onFlip(c),180);fx(c,el);done()};
  /* 搓卡：SR 以上先有预兆，再按住往上慢慢搓开，先露出底部的稀有度标记 */
  const prep=()=>{const c=op.cards[i],el=cur(),rk=tierRank(c);if(rk<3)return;sq={p:0,el,c,last:0,base:0};
   setTimeout(()=>{if(!sq||sq.el!==el)return;el.classList.add("omen","sq","o"+Math.min(rk,5));el.style.transform="translate(0,0) scale(1.06)";pl.classList.add("tense");UI.cam("lean","来了来了…");SFX.omen&&SFX.omen(rk);$("#rvHint").textContent="有好东西……按住卡牌，往上慢慢搓开"},260)};
  const setP=p=>{sq.p=Math.max(sq.p,Math.min(100,p));sq.el.style.setProperty("--p",sq.p);if(sq.p-sq.last>=7){sq.last=sq.p;SFX.rub&&SFX.rub(sq.p)}if(sq.p>=64&&!sq.fin){sq.fin=1;sq.el.classList.add("sqDone");sq.el.style.setProperty("--p",100);const c=sq.c,el=sq.el;SFX.flip();setTimeout(()=>onFlip(c),120);fx(c,el);done();sq=null}};
  const stk=$("#stk");let y0=null,moved=false;
  stk.onpointerdown=e=>{if(sq&&sq.el.classList.contains("sq")){y0=e.clientY;moved=false;stk.setPointerCapture(e.pointerId)}};
  stk.onpointermove=e=>{if(y0===null||!sq)return;const sc=stage.getBoundingClientRect().width/720;const d=(y0-e.clientY)/sc;if(d>6)moved=true;if(moved)setP(d/357*100*.95+sq.base)};
  stk.onpointerup=stk.onpointercancel=()=>{if(sq)sq.base=sq.p;y0=null};
  stk.onclick=()=>{UI.coachOff();if(fin)return;if(moved){moved=false;return}if(opened)return next();if(sq){if(!sq.el.classList.contains("sq"))return;sq.base=(sq.base||0);setP(sq.p+24);if(sq)sq.base=sq.p;return}flip()};
  const next=()=>{const el=cur();el.classList.add("gone");pl.querySelectorAll(".rays,.tierTag,.hitTag,.slam").forEach(x=>x.remove());i++;opened=false;if(i>=n){fin=1;return setTimeout(()=>UI.summary(),300)}$("#rvN").textContent=(i+1)+"/"+n;cur().style.transform="translate(0,0)";$("#rvHint").textContent="点一下翻牌";SFX.slide();prep()};
  prep();if(S.tut<1)UI.coach("#stk","点一下翻开卡牌，再点一下看下一张。<br>遇到<b>发光的卡</b>，要按住<b>往上慢慢搓开</b>！",{at:"below",pad:6});
  $("#rvSkip").onclick=e=>{e.stopPropagation();if(fin)return;fin=1;sq=null;pl.classList.remove("tense");for(let k=opened?i+1:i;k<n;k++)onFlip(op.cards[k]);const best=op.cards.slice(i).reduce((a,c)=>tierRank(c)>tierRank(a)?c:a,op.cards[i]);if(tierRank(best)>=3){UI.confetti(50);SFX.reveal(tierOf(best))}UI.summary()}},
 summary(){const op=L&&L.open,pl=$("#play");if(!op){pl.className="";pl.innerHTML="";UI.panel();return}if(op.sumd)return;op.sumd=1;const give=op.hit>=0&&!op.party?op.cards.filter(c=>matchCard(L.cust.o,c)).sort((a,b)=>tierRank(a)-tierRank(b))[0]:null;
  const order=op.cards.map((c,i)=>({c,i})).sort((a,b)=>tierRank(b.c)-tierRank(a.c));
  pl.innerHTML=`<div class="ctr">${op.P.n} · 整包一览</div><div class="sum">${order.map(({c},k)=>`<div class="s${c===give?" hit":""}" style="--i:${k}">${cardOf(c)}${c.isNew?'<span class="newTag" style="font-size:12px">NEW</span>':""}</div>`).join("")}</div>
  <div class="sumBar"><button class="btn" id="sumOk">${op.party?"交给顾客":give?"交给顾客，其余入库":"全部收进库存"}</button></div>`;
  if(S.tut<1)UI.coach("#sumOk",give?"命中订单了！把卡<b>交给顾客</b>，收钱！<br>其余的卡会放进库存，以后有顾客要时可以直接发货。":"这包没出顾客要的卡……先收进库存，<b>再拆一包</b>试试。<br>顾客的耐心有限，三个圆点用完就会走。",{at:"above",pad:8});
  $("#sumOk").onclick=()=>{if(!L.open||!pl.classList.contains("on"))return;UI.coachOff();SFX.ui();pl.className="";pl.innerHTML="";finishPack();UI.room();if(S.tut===1){S.tut=2;save();UI.coach('.nav [data-ov="up"]',"做得好！赚到的钱可以拿来<b>装修店铺</b>：<br>店越高级，来的顾客出手越大方。<br>之后就靠你自己经营啦！",{at:"above",pad:4,delay:1800,force:1});setTimeout(()=>UI.coachOff(),9000)}}},
 showDeliver(c){toast(`交给顾客：「${CARDS[c.id].n}」${RAR[tierOf(c)].n}`)},
 /* ---------- 弹出层 ---------- */
 sheet(k,arg){const sh=$("#sheet");sh.className="on";UI.cur=k;UI.arg=arg||UI.arg;
  const close=`<button class="x" id="shX">×</button>`;const head=(t,s)=>`<div class="shH"><b>${t}</b><span>${s||""}</span>${k==="report"?"":close}</div>`;let h="";
  if(k==="inv"){sh.className="on full";const rows=[["G","评级卡"],["RB","彩虹"],["FS","闪卡"],["BW","黑白"],["SSR","SSR"],["SR","SR"],["UR","UR"],["R","R"]].filter(r=>r[0]!=="G"||gradeOpen()).map(([f,nm])=>{const L_=S.inv.map((c,i)=>({c,i})).filter(x=>f==="G"?x.c.g:x.c.g?false:f==="RB"?x.c.sh===2:f==="FS"?x.c.sh===1:f==="BW"?x.c.sh===3:!x.c.sh&&tierOf(x.c)===f).sort((a,b)=>CARDS[a.c.id].n.localeCompare(CARDS[b.c.id].n,"zh"));return{f,nm,L_}});
   h=`<div class="box"><div class="boxH"><div><small>收 纳 盒</small><b>库存</b></div><div class="boxCap"><i style="width:${Math.min(100,S.inv.length/invCap()*100)}%"></i><span>${S.inv.length} / ${invCap()}</span></div><button class="btn paper xb" id="shX">收起</button></div>
   ${(S.grading||[]).length?`<div class="pend">奶蛙鉴定所正在评级 ${S.grading.length} 张卡，明天开播时寄回来</div>`:""}<div class="boxIn">${rows.map(r=>`<div class="div ${r.f}"><div class="tab"><b>${r.nm}</b><span>${r.L_.length}</span></div><div class="lane">${r.L_.length?r.L_.map(x=>`<div class="cell" data-i="${x.i}">${cardOf(x.c)}${x.c.lock?'<span class="lk"></span>':""}</div>`).join(""):`<p class="none2">还没有</p>`}</div></div>`).join("")}</div>
   <div class="boxF"><span>R 卡回收商不收，可以送给粉丝涨粉（今天 ${S.fanGift}/10）</span><button class="btn red" id="giftR">R 卡送粉丝</button></div></div>`}
  else if(k==="album"){sh.className="on full";const set=UI.albSet||"zhua";const ids=CARD_IDS.filter(id=>CARDS[id].set===set).sort((a,b)=>(SETNO[a][0]-SETNO[b][0]));const per=9,pages=Math.ceil(ids.length/per);let pg=Math.min(UI.albPg||0,pages-1);const got=ids.filter(id=>S.album[id]).length;
   const page=ids.slice(pg*per,pg*per+per),full=page.every(id=>S.album[id]);
   if(full&&!S.rewards["pg"+set+pg]){S.rewards["pg"+set+pg]=1;S.coins+=20;save();setTimeout(()=>{toast("这一页集齐了！奖励 20 奶蛙币");SFX.levelup();UI.top()},400)}
   h=`<div class="binder"><div class="bdH"><div><small>${SETS[set].sub} · 卡 册</small><b>${SETS[set].n}</b></div><div class="bdP"><b>${got}</b><span>/ ${ids.length}</span></div><button class="btn paper xb" id="shX">合上</button></div>
   <div class="bdTabs">${Object.keys(SETS).map(s=>`<button data-set="${s}" class="${s===set?"on":""}">${SETS[s].n}</button>`).join("")}</div>
   <div class="page${full?" full":""}" id="bdPage"><div class="ring"></div>${page.map(id=>{const a=S.album[id];const t=a&&a.bw&&RAR["B"+CARDS[id].r]?"B"+CARDS[id].r:a&&a.rb&&RAR["R"+CARDS[id].r]?"R"+CARDS[id].r:a&&a.sh?(CARDS[id].r==="SR"?"FSR":CARDS[id].r==="SSR"?"FSSR":CARDS[id].r):CARDS[id].r;return`<div class="pocket${a?"":" unk"}" data-id="${a?id:""}">${a?cardHTML(id,t):`<span class="no">${String(SETNO[id][0]).padStart(3,"0")}<br><small>${CARDS[id].r}</small></span>`}${a&&a.n>1?`<span class="cnt">×${a.n}</span>`:""}</div>`}).join("")}${full?'<div class="stamp">本页集齐</div>':""}</div>
   <div class="bdNav"><button class="btn paper" data-pg="-1" ${pg<=0?"disabled":""}>‹</button><span>第 ${pg+1} / ${pages} 页</span><button class="btn paper" data-pg="1" ${pg>=pages-1?"disabled":""}>›</button></div>
   <div class="bdF">${["R","UR","SR","SSR"].map(r=>{const A=byRar(r,set),g=A.filter(id=>S.album[id]).length;return`<div class="${S.rewards[set+r]?"ok":""}"><b>${r}</b><i><u style="width:${g/A.length*100}%"></u></i><span>${g}/${A.length}</span></div>`}).join("")}</div></div>`}
  else if(k==="up"){const sum=upSum(),st=stageOf(),nx=STAGES[st+1];
   const bar=STAGES.map((s2,q)=>{const lo=s2[0],hi=STAGES[q+1]?STAGES[q+1][0]:21;const f=q<st?1:q>st?0:Math.min(1,(sum-lo)/(hi-lo));return`<div class="${q===st?"on":""}"><i><u style="width:${f*100}%"></u></i><span>${s2[1]}</span></div>`}).join("");
   const tile=u=>{const l=S.up[u.k],max=l>=u.max,c=max?0:u.cost[l];return`<div class="ut${max?" max":""}"><div class="pv">${svg(u.k)}</div><div class="lv">${Array.from({length:u.max},(_,q)=>`<i class="${q<l?"on":""}"></i>`).join("")}</div><div class="tx"><b>${u.n}</b><p>${max?u.d(l):`<em>${u.d(l+1)}</em>`}</p><button class="btn" data-up="${u.k}" ${max||S.coins<c?"disabled":""}>${max?"已满级":c+" 币"}</button></div></div>`};
   const dt=d=>`<div class="ut${S.deco[d.k]?" max":""}"><div class="pv">${svg(d.k)}</div><div class="tx"><b>${d.n}</b><p>${d.d}</p>${S.deco[d.k]?`<button class="btn got" disabled>已摆放</button>`:`<button class="btn" data-deco="${d.k}" ${S.coins<d.cost?"disabled":""}>${d.cost} 币</button>`}</div></div>`;
   h=`<div class="sh">${head("店铺装修","奶蛙币 "+S.coins)}<div class="shB"><div class="stg"><small>现在是</small><b>${STAGES[st][1]}</b><div class="stgBar">${bar}</div><p>${nx?`再装修 ${nx[0]-sum} 次，升级为「${nx[1]}」，来的顾客出手更大方`:"已经是最高档次的店了"}</p></div>
   <div class="secT">设备</div><div class="ugrid">${UPS.map(tile).join("")}</div><div class="secT">装饰</div><div class="ugrid">${DECO.map(dt).join("")}</div>
   <p style="margin:24px 0;font:400 13px/1.7 NW Serif;color:#8A847A;text-align:center">${rankName(S.fans)} · 粉丝 ${S.fans}　粉丝越多，解锁的卡包越多</p></div></div>`}
  else if(k==="ex"){sh.className="on full";const tab=UI.exTab||"buy";
   let body;if(!exOpen())body=`<div class="exLock"><b>交易所第 3 天开张</b><p>开张以后，每天都会有游戏里的收藏家来这里挂单：<br>有人<em>高价收卡</em>，有人<em>出售好卡</em>。<br>先把今天的直播做完吧！</p></div>`;
   else if(tab==="buy")body=S.ex.buys.map((o,k2)=>{const m=exMatch(o),have=S.inv.filter(c=>c.id===o.id).length;return`<div class="slip${o.done?" done":""}${o.tut?" tut":""}" id="exB${k2}"><div class="sC">${cardHTML(o.id,CARDS[o.id].r)}</div><div class="sT"><small><img src="art/${o.img}.webp">${o.who} · 求购</small><b>${CARDS[o.id].n}</b><span>${CARDS[o.id].r}${o.minG?` · 要评级 ${o.minG} 分以上`:" · 任何品相都收"}</span>${have?`<i class="${m?"ok":""}">库存里有 ${have} 张${!m&&o.minG?"（分数不够）":""}</i>`:""}</div><div class="sP"><b>${o.price}</b><small>奶蛙币</small>${o.done?`<button class="btn" disabled>已成交</button>`:`<button class="btn red" data-exs="${k2}" ${m?"":"disabled"}>${m?"卖给他":"没有这张"}</button>`}</div></div>`}).join("");
   else body=S.ex.sells.map((o,k2)=>{const rv=refValue(o.c),off=Math.round((1-o.price/rv)*100);return`<div class="slip${o.done?" done":""}" id="exS${k2}"><div class="sC">${cardOf(o.c)}</div><div class="sT"><small><img src="art/${o.img}.webp">${o.who} · 出售</small><b>${CARDS[o.c.id].n}</b><span>${tierOf(o.c)}${o.c.g?` · 评级 ${o.c.g} 分`:""} · 参考价 ${rv}</span>${off>=15?`<i class="deal">比参考价便宜 ${off}%</i>`:off<=-15?`<i class="pricey">比参考价贵 ${-off}%</i>`:""}</div><div class="sP"><b>${o.price}</b><small>奶蛙币</small>${o.done?`<button class="btn" disabled>已买下</button>`:`<button class="btn" data-exb="${k2}" ${S.coins>=o.price?"":"disabled"}>${S.coins>=o.price?"买下":"钱不够"}</button>`}</div></div>`}).join("");
   const nb=exOpen()?S.ex.buys.filter(o=>!o.done&&exMatch(o)).length:0;
   h=`<div class="exW"><div class="boxH"><div><small>奶 蛙 交 易 所</small><b>今日挂单</b></div><div class="chip coin dark"><i></i><b>${S.coins}</b></div><button class="btn paper xb" id="shX">收起</button></div>
   <div class="exTabs"><button data-ext="buy" class="${tab==="buy"?"on":""}">收藏家求购${nb?`<u>${nb}</u>`:""}</button><button data-ext="sell" class="${tab==="sell"?"on":""}">收藏家出售</button><button data-go="mkt">行情</button><button data-go="odds">概率</button><button data-go="rank">排行</button></div>
   <p class="exNote">${tab==="buy"?"你库存里有他们要的卡，就能直接卖掉，通常比回收商给的多得多":"价格低于参考价的，买下来再卖给求购的人，就能赚差价"}<br><span>这里的买家和卖家都是游戏里的收藏家，每天开播时换一批新挂单</span></p>
   <div class="exL">${body}</div></div>`}
  else if(k==="mail"){sh.className="on full";S.mailSeen=MAIL[0].v;save();UI.mailDot();
   h=`<div class="setW mailW"><div class="boxH"><div><small>信 箱</small><b>奶蛙工作室的来信</b></div><button class="btn paper xb" id="shX">收起</button></div>
   <div class="mailL">${MAIL.map((m,i)=>`<article class="letter${i===0?" new":""}"><div class="lH"><span class="lV">${m.v}</span><b>${m.t}</b></div><ul>${m.p.map(x=>`<li>${x}</li>`).join("")}</ul>${i===0?`<p class="lSign">—— 奶蛙工作室 · 安迪</p>`:""}</article>`).join("")}</div></div>`}
  else if(k==="set"){sh.className="on full";h=`<div class="setW"><div class="boxH"><div><small>设 置</small><b>店铺设置</b></div><button class="btn paper xb" id="shX">收起</button></div>
   <div class="setP"><div class="setRow"><b>背景音乐</b><input type="range" min="0" max="100" value="${Math.round(AU.bgVol*100/.8)}" id="setM"><span id="setMv">${Math.round(AU.bgVol*100/.8)}</span></div>
   <div class="setRow"><b>音效</b><input type="range" min="0" max="100" value="${Math.round(AU.sfxVol*100)}" id="setS"><span id="setSv">${Math.round(AU.sfxVol*100)}</span></div>
   <div class="setRow"><b>全部静音</b><button class="setTg${AU.mute?" on":""}" id="setMute"><i></i></button></div>
   <hr><div class="setRow col"><b>重看新手引导</b><p>拆卡、对战、交易所、评级的教学会在用到时重新出现一遍</p><button class="btn paper" id="setTut">重新教我一遍</button></div>
   <hr><div class="setInfo"><p>存档：${CL.st==="on"?(CL.onTxt||"已开启云存档"):"进度保存在这台设备上，清理浏览器数据会丢失"}</p><p>第 ${S.day} 天 · 拆了 ${S.stats.packs||0} 包 · 图鉴 ${Object.keys(S.album).length}/${CARD_IDS.length}</p><p>奶蛙卡牌铺：TCG · 版本 ${VER} · 奶蛙工作室</p></div></div></div>`}
  else if(k==="mkt"){sh.className="on full";const M=S.mkt;const seg=UI.txSeg||"up";const own=id=>mkOwn(id).length;
   const pct=v=>(v>=0?"+":"")+(v*100).toFixed(1)+"%",cls=v=>v>0.0005?"up":v<-0.0005?"dn":"fl";
   const idx=M.idx[M.idx.length-1],ich=idx/(M.open||idx)-1;
   let rows=M.list.slice();if(seg==="up")rows.sort((p,q)=>mkChg(q)-mkChg(p));else if(seg==="dn")rows.sort((p,q)=>mkChg(p)-mkChg(q));else rows=rows.filter(x=>own(x.id)).sort((p,q)=>mkPrice(q.id)*own(q.id)-mkPrice(p.id)*own(p.id));
   const tape=M.list.map(x=>`<span>${CARDS[x.id].n} <b>${mkPrice(x.id)}</b> <i class="${cls(mkChg(x))}">${mkChg(x)>=0?"▲":"▼"}${Math.abs(mkChg(x)*100).toFixed(1)}%</i></span>`).join("");
   h=`<div class="tx"><div class="boxH"><div><small>奶 蛙 卡 牌 交 易 所</small><b>今日行情</b></div><button class="btn paper xb" id="shX">收起</button></div>
   <div class="txNav"><button data-go="ex">收藏家挂单</button><button class="on">行情</button><button data-go="odds">概率</button><button data-go="rank">排行</button></div>
   <div class="txScr"><div class="txIdx"><div><small>奶蛙卡指数</small><b class="${cls(ich)}">${idx}</b><em class="${cls(ich)}">${pct(ich)}</em></div>${spark(M.idx,330,78,cls(ich),1)}</div>
    <div class="txTape"><div class="run">${tape}${tape}</div></div>
    ${M.news?`<div class="txNews"><b>快讯</b><span>${M.news}</span></div>`:""}
    <div class="txSeg">${[["up","涨幅榜"],["dn","跌幅榜"],["own","我持有的"]].map(([s,n])=>`<button data-seg="${s}" class="${s===seg?"on":""}">${n}</button>`).join("")}<span>直播中每来一位客人，行情跳一次</span></div>
    <div class="txHd"><span>卡名</span><span>走势</span><span>现价</span><span>涨跌</span></div>
    <div class="txList">${rows.length?rows.map(x=>{const c=mkChg(x),n=own(x.id);return`<div class="txRow" data-tx="${x.id}"><div class="txC">${miniCard({id:x.id,sh:mkSh(x.id)},{bare:1})}</div><div class="txN"><b>${CARDS[x.id].n}</b><small>${x.t?`<i class="txT ${RAR[x.t].rb?"rb":"fs"}">${RAR[x.t].n}</i>`:CARDS[x.id].r} · ${SETS[CARDS[x.id].set].n}${n?` · <u>持有 ${n}</u>`:""}</small></div>${spark(x.h,120,36,cls(c))}<div class="txP ${cls(c)}">${mkPrice(x.id)}</div><div class="txPct ${cls(c)}">${pct(c)}</div></div>`}).join(""):`<p class="txEmpty">你还没有上市的卡。<br>在涨幅榜、跌幅榜里挑一张买入吧</p>`}</div>
   </div></div>`}
  else if(k==="rank"){const b=UI.rkB||1;h=`<div class="sh">${head("排行榜",CL.sub||"全服")}<div class="tabs"><button data-go="ex">交易所</button><button data-go="mkt">行情</button><button data-go="odds">概率公示</button><button class="on">排行榜</button></div><div class="rkB">${Object.entries(CL.BOARDS).map(([k2,v])=>`<button data-rb="${k2}" class="${+k2===b?"on":""}">${v.n}</button>`).join("")}</div><div class="shB"><div class="rk"><p class="empty">读取中…</p></div></div><div class="shF">我的成绩：${CL.BOARDS[b].v()} ${CL.BOARDS[b].u}</div></div>`;
   setTimeout(async()=>{const o=await CL.lbGet(b);const el=$("#sheet .rk");if(!el||UI.cur!=="rank")return;el.innerHTML=o.off?`<p class="empty">${CL.offTxt||"排行榜暂未开放"}</p>`:o.err?'<p class="empty">读取失败，稍后再试</p>':!o.list.length?'<p class="empty">还没有人上榜，第一名就是你！</p>':UI.rkList(o.list,b)},30)}
  else if(k==="odds"){const sl=P=>{const out=[];let idx=1;for(const[n,o]of P.slots){out.push(`第 ${idx}${n>1?"～"+(idx+n-1):""} 张：`+Object.entries(o).map(([t,p])=>`${t} ${(p*100).toFixed(p<.1?1:0)}%`).join(" / "));idx+=n}return out.join("<br>")};
   h=`<div class="sh">${head("概率公示","每包每个位置的出卡概率")}<div class="tabs"><button data-go="ex">交易所</button><button data-go="mkt">行情</button><button class="on">概率公示</button><button data-go="rank">排行榜</button></div><div class="shB">${PACKS.map(P=>`<div class="odds"><b>${P.n}</b> · ${P.price} 币 · ${P.cnt} 张${packOpen(P)?"":`（粉丝 ${P.fans} 解锁）`}<br><span class="s">${sl(P)}</span><br>SR 变闪卡SR：${(P.sh.SR*100).toFixed(0)}%　SSR 变闪卡SSR：${(P.sh.SSR*100).toFixed(0)}%</div>`).join("")}
   <div class="odds">保底：连续 ${PITY.ssr} 包没出 SSR，下一包最后一张必出 SSR（现在 ${S.pity.ssr}/${PITY.ssr}）<br>连续 ${PITY.shiny} 包没出闪卡，下一包必出闪卡（现在 ${S.pity.sh}/${PITY.shiny}）</div></div></div>`}
  else if(k==="report"){h=`<div class="sh">${head("下播战报","第 "+(S.day-1)+" 天")}<div class="shB rep">
   <div class="row"><span>招待顾客</span><span>${L.n} 位</span></div><div class="row"><span>收入（含打赏）</span><span>${L.earned} 币</span></div><div class="row"><span>其中打赏</span><span>${L.tips} 币</span></div><div class="row"><span>涨粉</span><span>${L.fans>=0?"+":""}${L.fans}</span></div>${L.clerkGift?`<div class="row"><span>店员把多余的 R 卡送给粉丝</span><span>${L.clerkGift} 张</span></div>`:""}${L.overflow?`<div class="row"><span>库存满了直接回收</span><span>${L.overflow} 张</span></div>`:""}<div class="row"><span>现在</span><span>${rankName(S.fans)} · 粉丝 ${S.fans}</span></div>
   ${L.best?`<p class="bestT">今日最欧一抽</p><div style="display:flex;justify-content:center"><div class="zw85">${cardOf(L.best)}</div></div>`:""}</div><div class="shF"><button class="btn" id="nextDay">明天继续开播</button></div></div>`}
  if(["odds","rank"].includes(k)){sh.className="on full";h=h.replace('<div class="sh">',`<div class="sh wall B-${k}">`)}
  sh.innerHTML=h;UI.cur=k;const x=$("#shX");if(x)x.onclick=()=>{SFX.ui();UI.coachOff();UI.onBig=UI.onGradeSent=UI.onExSold=UI.onExTab=null;sh.className="";UI.panel();UI.room()};
  $$("#sheet [data-ext]").forEach(b=>b.onclick=()=>{SFX.ui();UI.exTab=b.dataset.ext;UI.sheet("ex");UI.onExTab&&UI.onExTab(b.dataset.ext)});
  $$("#sheet [data-exs]").forEach(b=>b.onclick=()=>{const k2=+b.dataset.exs,o=S.ex.buys[k2];if(exSell(k2)){UI.coachOff();UI.sheet("ex");UI.top();UI.room();toast(`卖给了${o.who}，奶蛙币 +${o.price}`);UI.confetti(30);UI.onExSold&&UI.onExSold()}});
  $$("#sheet [data-exb]").forEach(b=>b.onclick=()=>{const k2=+b.dataset.exb,o=S.ex.sells[k2];const r=exBuy(k2);if(r==="full")return toast("库存满了，先卖掉一些卡吧");if(r){UI.sheet("ex");UI.top();UI.room();toast(`买下了「${CARDS[o.c.id].n}」，已经放进库存`)}});
  const sm=$("#setM");if(sm){sm.oninput=()=>{AU.unlock();AU.setVol(sm.value/100*.8,null);$("#setMv").textContent=sm.value;if(+sm.value>0)AU.bgmStart()};const ss=$("#setS");ss.oninput=()=>{AU.setVol(null,ss.value/100);$("#setSv").textContent=ss.value};ss.onchange=()=>SFX.coin();
   $("#setMute").onclick=()=>{AU.unlock();AU.setMute(!AU.mute);$("#setMute").classList.toggle("on",AU.mute);$("#snd").classList.toggle("off",AU.mute)};
   $("#setTut").onclick=()=>{SFX.ui();Object.assign(S,{tutDuel:0,tutEx:0,tutGr:0,tutGrR:0,tutDuelI:0});if(S.tut>=2&&!(L&&L.cust))S.tut=0;save();toast("好的！用到的时候会重新教一遍")}}
  $$("#sheet [data-seg]").forEach(b=>b.onclick=()=>{SFX.ui();UI.txSeg=b.dataset.seg;UI.sheet("mkt")});
  $$("#sheet [data-tx]").forEach(b=>b.onclick=()=>{SFX.ui();UI.txDet(b.dataset.tx)});
  $$("#sheet [data-rb]").forEach(b=>b.onclick=()=>{UI.rkB=+b.dataset.rb;UI.sheet("rank")});
  $$("#sheet [data-go]").forEach(b=>b.onclick=()=>{SFX.ui();UI.sheet(b.dataset.go)});
  $$("#sheet .mk[data-id],#sheet .mkPh[data-id]").forEach(b=>b.onclick=()=>UI.big({id:b.dataset.id}));
  $$("#sheet .tabs button[data-f]").forEach(b=>b.onclick=()=>{UI.invF=b.dataset.f;UI.sheet("inv")});
  $$("#sheet .bdTabs button[data-set]").forEach(b=>b.onclick=()=>{SFX.ui();UI.albSet=b.dataset.set;UI.albPg=0;UI.sheet("album")});
  const turn=d=>{const pgE=$("#bdPage");if(!pgE)return;const set=UI.albSet||"zhua",pages=Math.ceil(CARD_IDS.filter(id=>CARDS[id].set===set).length/9),np=(UI.albPg||0)+d;if(np<0||np>=pages)return;SFX.slide();pgE.classList.add(d>0?"outL":"outR");setTimeout(()=>{UI.albPg=np;UI.sheet("album");const p2=$("#bdPage");p2.classList.add(d>0?"inR":"inL")},180)};
  $$("#sheet .bdNav button[data-pg]").forEach(b=>b.onclick=()=>turn(+b.dataset.pg));
  const bp=$("#bdPage");if(bp){let x0=null;bp.onpointerdown=e=>{x0=e.clientX};bp.onpointerup=e=>{if(x0===null)return;const d=e.clientX-x0;x0=null;if(Math.abs(d)>50){bp.dataset.sw=1;turn(d<0?1:-1)}}}
  $$("#sheet .pocket[data-id]").forEach(b=>{if(b.dataset.id)b.onclick=()=>{if(bp&&bp.dataset.sw)return;UI.big({id:b.dataset.id})}});
  $$("#sheet .cell[data-i]").forEach(b=>b.onclick=()=>UI.big({inv:+b.dataset.i}));
  $$("#sheet .cell[data-id]").forEach(b=>{if(b.dataset.id)b.onclick=()=>UI.big({id:b.dataset.id})});
  $$("#sheet [data-up]").forEach(b=>b.onclick=()=>{const st=stageOf();if(buyUp(b.dataset.up))UI.reno(b.dataset.up,st)});
  $$("#sheet [data-deco]").forEach(b=>b.onclick=()=>{if(buyDeco(b.dataset.deco))UI.reno(b.dataset.deco,stageOf(),1)});
  const gr=$("#giftR");if(gr)gr.onclick=()=>{const n=sellAllR();toast(n?`送出 ${n} 张 R 卡，粉丝 +${n}`:"今天送够了，或者没有可送的 R 卡");UI.sheet("inv");UI.top()};
  const nd=$("#nextDay");if(nd)nd.onclick=()=>{SFX.ui();sh.className="";startStream()}},
 report(){const sh=$("#sheet");sh.className="on full";const best=L.best,ratio=L.hits/Math.max(1,L.n);
  const g=ratio>=.85&&L.fans>=10&&best&&tierRank(best)>=4?["S","#F2C46B","完美直播"]:ratio>=.7?["A","#F3EFE7","人气直播"]:ratio>=.45?["B","#9FB8C9","还不错"]:["C","#FF8A70","明天加油"];
  const rows=[["招待顾客",L.n+" 位",""],["成交订单",L.hits+" 单",""],["收入（含打赏）","+"+L.earned,"g"],["其中打赏","+"+L.tips,"g"],["涨粉",(L.fans>=0?"+":"")+L.fans,L.fans<0?"r":""]];
  if(L.clerkGift)rows.push(["店员小咪送出多余的 R 卡",L.clerkGift+" 张",""]);
  sh.innerHTML=`<div class="res"><div class="rT"><small>第 ${S.day-1} 天 · 下 播</small><b>今日战报</b></div><div class="grade" style="--g:${g[1]}">${g[0]}<small>${g[2]}</small></div>
  <div class="rows">${rows.map(r=>`<div class="row"><span>${r[0]}</span><b class="${r[2]}">${r[1]}</b></div>`).join("")}</div>
  ${best?`<div class="bestW"><small>今 日 最 欧 一 抽</small>${cardOf(best)}</div>`:""}<button class="btn red" id="nextDay">明天继续开播</button></div>`;
  const rs=$$(".res .row");rs.forEach((r,k)=>setTimeout(()=>{r.classList.add("on");SFX.coin()},300+k*260));
  const t1=300+rs.length*260;setTimeout(()=>{const b=$(".res .bestW");if(b){b.classList.add("on");SFX.flip()}},t1+100);
  setTimeout(()=>{$(".res .grade").classList.add("on");SFX.reveal(g[0]==="S"?"SSR":g[0]==="A"?"SR":"UR");if(g[0]==="S"){UI.confetti(80);AU.clip("laugh",.9,1,0)}},t1+700);
  $("#nextDay").onclick=()=>{SFX.ui();sh.className="";sh.innerHTML="";startStream()}},
 /* 看大图：能倾斜反光 */
 big(o){const c=o.inv!=null?S.inv[o.inv]:{id:o.id,sh:S.album[o.id]&&S.album[o.id].sh};if(!c)return;const t=tierOf(c);const d=document.createElement("div");d.className="big";
  d.innerHTML=`<div class="pcW">${cardOf(c)}</div>${o.inv!=null?`<div class="acts2"><button class="btn" id="bSell" ${c.lock?"disabled":""}>${t==="R"?"送给粉丝 · 粉丝 +1":"卖给回收商 · +"+sellPrice(c)+(mktMul(c.id)!==1?"（行情 ×"+mktMul(c.id)+"）":"")}</button><button class="btn line" id="bLock">${c.lock?"取消珍藏":"珍藏（不卖）"}</button></div>${gradeOpen()&&canGrade(c)?`<div class="acts2"><button class="btn red" id="bGrade" ${c.lock||S.coins<gradeCost(c)?"disabled":""}>送去评级 · ${gradeCost(c)?gradeCost(c)+" 币":"首次免费"}</button></div>`:c.g?`<p class="bigNote">评级 ${c.g} 分 · ${GRADE_NAME[c.g]} · 价值 ×${gradeMul(c.g)}　参考价 ${refValue(c)} 币</p>`:""}`:""}<button class="btn line" id="bX" style="flex:none;width:200px">关闭</button>`;
  stage.appendChild(d);const pc=d.querySelector(".pc");d.querySelector(".pcW").onpointermove=e=>{const r=pc.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;pc.style.setProperty("--mx",x*100+"%");pc.style.setProperty("--my",y*100+"%");pc.style.transform=`rotateY(${(x-.5)*22}deg) rotateX(${(.5-y)*16}deg)`};
  d.querySelector(".pcW").onpointerleave=()=>{pc.style.transform=""};if(UI.onBig)setTimeout(()=>UI.onBig&&UI.onBig(),50);
  $("#bX").onclick=()=>{d.remove()};if(o.inv!=null){$("#bSell").onclick=()=>{t==="R"?giftCard(o.inv):sellCard(o.inv);d.remove();UI.sheet("inv");UI.top()};$("#bLock").onclick=()=>{c.lock=!c.lock;save();d.remove();UI.sheet("inv")};const bg=$("#bGrade");if(bg)bg.onclick=()=>{if(sendGrade(o.inv)){d.remove();UI.coachOff();UI.sheet("inv");UI.top();toast("已经寄到奶蛙鉴定所，明天开播时就能拿回来");if(UI.onGradeSent)UI.onGradeSent()}}}},
};
/* ---------- 启动 ---------- */
(async()=>{PFX.cv=$("#fx");PFX.g=PFX.cv.getContext("2d");fxLoop();
 try{await Promise.race([Promise.all([document.fonts.load("900 20px 'NW Black'","奶蛙卡牌")]),new Promise(r=>setTimeout(r,2500))])}catch(e){}
 UI.title();CL.init();$("#tStart").onclick=()=>{if($("#title").classList.contains("go"))return;AU.unlock();SFX.ui();AU.bgmStart();const sh_=$("#shutter");sh_.className="shutter up";$("#title").classList.add("go");AU.noise(1,.12,0,900,.7);AU.tone(80,.9,"sawtooth",.04,0,1.6);setTimeout(()=>{$("#title").classList.remove("go");startStream()},1400)};
$("#mailB").onclick=e=>{e.stopPropagation();AU.unlock();SFX.ui();UI.sheet("mail")};
UI.mailDot=()=>$("#mailB").classList.toggle("dot",S.mailSeen!==MAIL[0].v);UI.mailDot();
$("#gear").onclick=e=>{e.stopPropagation();AU.unlock();SFX.ui();UI.sheet("set")};
$("#snd").onclick=e=>{e.stopPropagation();AU.unlock();AU.setMute(!AU.mute);$("#snd").classList.toggle("off",AU.mute);if(!AU.mute)AU.bgmStart()};$("#snd").classList.toggle("off",AU.mute);
document.addEventListener("visibilitychange",()=>{if(!AU.ctx)return;if(document.hidden)AU.ctx.suspend();else AU.ctx.resume()});
 /* 2.3：左上角原来是开播时长，改成店里的钟（ext.js 里的营业时间） */
 setInterval(()=>{if(L&&!$("#title").classList.contains("hide"))return;if(L&&Math.random()<.5)dmSay(pick(DM.idle.concat(DM.enter)));UI.top()},2600)})();
document.addEventListener("pointerdown",()=>AU.unlock(),{once:true});
