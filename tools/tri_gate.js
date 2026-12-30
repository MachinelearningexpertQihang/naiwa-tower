
/* ===================== 一键三连门（用户 12-22 20:44 定） =====================
   第一关免费，第二关起：关注 UP 主 + 给视频点赞、投币、收藏，做一次就永久解锁。
   - VIDS 里任意视频都算，三样可以分在不同视频上；「去三连」跳第一个
   - 解锁过就记在本机和云端，之后取消三连也不再拦
   - 不在 B站、没登录、接口查不到：放行，别因为网络把人卡死
   - 只想要三连、不要关注：把 NEED_FOLLOW 改成 false */
(function(){
 var MID="411229659",VIDS=["BV184SuzJE23","BV1qb2kzjEVi","BV1QY27ziEfH","BV1Rg2Ez3EP6","BV1Bw2Ez2EuU","BV1Ka2Fz5Eqd","BV15i2gzHEnZ","BV1uF2MzuE2p","BV18ySJzmEX6","BV1TSSMz1ECK","BV1QPSYzpEfu","BV1MXSYzSEvW","BV1cdS4zWEDo","BV1gnStzTEvL","BV16BStz9ErC","BV1HgUDzEEnd","BV1pTUDznEDf","BV1amUSzNEQ4","BV12ZUSz4EdG","BV1MsUyzyEUD","BV1uHUyz2EDY","BV1MWUyzLEdd","BV1UZU6zvEHw","BV1vNSAzgEPR","BV1neSAznEnG","BV1gXScz8Ehq","BV19nUxzeEz9","BV11QUez5Eh5","BV1oWmZzZENu","BV1bcmUzXEeJ","BV1H5m2zKEgU","BV1A3UuzqE6U","BV1U6C9zoESM","BV11UyTzZEDi","BV1HpCxzvEPg","BV1P6CLzVENH","BV17CCazLEz2","BV17CCazLETW","BV1VDkZzkE4n","BV1nekZzWEzr","BV1rekZzWEQK","BV1SJkxzCE34","BV1NA1CzFEya","BV1Ty1ezgEp6","BV1K11ezzEdn","BV15b1eznEvN","BV1cv1YztEtK","BV1gfyBzpEu8","BV18Dyoz6Ezg","BV1GVy7zYEXx","BV124s567EQb","BV19LWg6LESH","BV1YK4e6nEPd","BV1Gb2LzaEVK","BV1vr4p6oEvp","BV1LU4P6gEg9"]/* 我们发过的全部视频（12-26 查全）；第一个是「去三连」跳去的。发了新视频要加进来 */,NEED_FOLLOW=true,LK="nw_tri_ok",CK="tri_ok";
 var pass=false,sess=false,box=null,root=null,cb=null,st=null,busy=false;try{pass=localStorage.getItem(LK)==="1"}catch(e){}
 function T(){return window.toy||null}
 function tmo(p,ms){return Promise.race([Promise.resolve(p),new Promise(function(_,j){setTimeout(function(){j(new Error("timeout"))},ms)})])}
 function mark(){pass=true;try{localStorage.setItem(LK,"1")}catch(e){}var t=T();if(t&&t.setCloudStorage){var o={};o[CK]="1";try{tmo(t.setCloudStorage(o),8000).catch(function(){})}catch(e){}}}
 function cloud(){var t=T();if(!t||!t.getCloudStorage)return Promise.resolve(false);try{return tmo(t.getCloudStorage([CK]),5000).then(function(r){return !!(r&&r[CK]==="1")},function(){return false})}catch(e){return Promise.resolve(false)}}
 /* 1 做了 0 没做 null 查不到 */
 function fol(){var t=T();if(!NEED_FOLLOW)return Promise.resolve(1);if(!t||!t.getAuthorRelation)return Promise.resolve(null);try{return tmo(t.getAuthorRelation(),6000).then(function(r){return r&&r.status==="ok"&&r.data?(r.data.isAuthor?2:r.data.isFollowing?1:0)/* 2 = 作者本人：没法给自己的视频投币，直接放行（12-24 用户自己被拦住） */:null},function(){return null})}catch(e){return Promise.resolve(null)}}
 function tri(){var t=T();if(!t||!t.getVideoUserActions)return Promise.resolve(null);try{var B=[];for(var i=0;i<VIDS.length;i+=25)B.push(VIDS.slice(i,i+25));return Promise.all(B.map(function(L){return tmo(t.getVideoUserActions({videos:L.map(function(b){return{bvid:b}})}),7000).then(function(r){return(r&&r.items)||[]},function(){return[]})})).then(function(R){var a=null;[].concat.apply([],R).forEach(function(v){if(v.status!=="ok")return;a=a||{l:0,c:0,s:0};if(v.liked)a.l=1;if(v.coinCount>0)a.c=1;if(v.favorited)a.s=1});return a},function(){return null})}catch(e){return Promise.resolve(null)}}
 function look(){return Promise.all([fol(),tri()]).then(function(r){if(r[0]===2)return{f:1,l:1,c:1,s:1};return{f:r[0],l:r[1]?r[1].l:null,c:r[1]?r[1].c:null,s:r[1]?r[1].s:null}})}
 function miss(s){return["f","l","c","s"].filter(function(k){return s[k]===0})}
 function known(s){return["f","l","c","s"].every(function(k){return s[k]===1})}
 var NM={f:"关注",l:"点赞",c:"投币",s:"收藏"};
 /* 放进 shadow root：各游戏自己的样式碰不到它（第一版 .tb .bt 和游戏撞名，排版全散） */
 var CSS=
  "*{box-sizing:border-box;margin:0}.ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:10px;background:rgba(10,6,12,.84);color:#fff;font-family:inherit;font-weight:700;line-height:1.4;-webkit-user-select:none;user-select:none}"+
  ".tb{width:min(90vw,390px);max-height:94vh;overflow-y:auto;padding:22px 20px 16px;border-radius:20px;background:#251e2b;text-align:center}h3{font-size:24px;line-height:1.25;color:#ffd23f}p{margin:8px 0 14px;font-size:15px;line-height:1.55;opacity:.88}"+
  "ul{list-style:none;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:8px}li{padding:11px 0 9px;border-radius:13px;background:#3a3142;font-size:15px;line-height:1.3}li i{display:block;font-style:normal;font-size:12.5px;opacity:.75;margin-top:3px}li.y{background:#2e9e55}li.y i{opacity:1}"+
  "button{display:block;width:100%;margin:10px 0 0;padding:13px 0;border:0;border-radius:14px;font-family:inherit;font-weight:700;line-height:1.3;font-size:18px;color:#fff;cursor:pointer}.frGo,.triGo{background:#f25d8e}.frOk{background:#ffd23f;color:#2b1b00}.frNo{background:none;font-size:15px;padding:9px 0 3px;opacity:.65}.tm{min-height:20px;margin:9px 0 0;font-size:14px;color:#ffb3c6;opacity:1}"+
  "@media(max-height:460px){.tb{width:min(94vw,600px);padding:14px 18px 10px}h3{font-size:20px}p{margin:4px 0 9px;font-size:14px}.bt{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:9px}button{margin:9px 0 0;padding:10px 0;font-size:16px}li{padding:7px 0}.frNo{grid-column:1/-1;padding:4px 0;margin:0}.tm{margin:4px 0 0}}";
 function q(s){return box&&root.querySelector(s)}
 function msg(t){var m=q(".tm");if(m)m.textContent=t||""}
 function paint(){if(!box)return;var ks=(NEED_FOLLOW?["f"]:[]).concat(["l","c","s"]),tr=["l","c","s"].some(function(k){return st[k]===0});
  root.innerHTML='<style>'+CSS+'</style><div class="ov"><div class="tb"><h3>三连一次，永久解锁</h3><p>第一关免费玩过啦。'+(NEED_FOLLOW?"关注 UP 主，再给":"给")+"视频点赞、投币、收藏，<br>做一次就行，后面全部能玩。</p><ul style=\"grid-template-columns:repeat("+ks.length+',1fr)">'+ks.map(function(k){return'<li class="'+(st[k]===0?"":"y")+'">'+NM[k]+"<i>"+(st[k]===0?"还没":"好了")+"</i></li>"}).join("")+'</ul><div class="bt">'+(st.f===0?'<button class="frGo">去关注</button>':"")+(tr?'<button class="triGo">去三连</button>':"")+'<button class="frOk">我弄好了</button><button class="frNo">先不玩了</button></div><div class="tm"></div></div></div>';
  var a=q(".frGo"),b=q(".triGo");if(a)a.onclick=function(){go({type:"space",id:MID},"UP 主主页")};if(b)b.onclick=function(){go({type:"video",id:VIDS[0]},"视频")};q(".frOk").onclick=function(){again(true)};q(".frNo").onclick=function(){done(false)}}
 function go(r,n){var t=T();if(!t||typeof t.navigate!=="function")return msg("请在 B站 App 里打开");try{Promise.resolve(t.navigate(r)).catch(function(){msg("没跳过去，再点一次试试")})}catch(e){msg("没跳过去，再点一次试试")}}
 function done(ok){var c=cb;cb=null;if(ok)sess=true;if(box){box.remove();box=null}if(!c)return;try{ok?c.ok():(c.no&&c.no())}catch(e){setTimeout(function(){throw e},0)}}
 function again(tell){if(busy||!box)return;busy=true;if(tell)msg("正在查…");look().then(function(s){busy=false;if(!box)return;
   /* 已经打勾的不倒退；这次查不到的保持原样 */["f","l","c","s"].forEach(function(k){if(s[k]===1||(s[k]===0&&st[k]===null))st[k]=s[k]});
   if(!miss(st).length){if(known(st))mark();return done(true)}
   if(tell&&["f","l","c","s"].every(function(k){return s[k]===null}))return done(true);
   paint();if(tell)msg("还差"+miss(st).map(function(k){return NM[k]}).join("、")+"。刚点完的话，等几秒再点一次")},function(){busy=false;msg("没查到，再点一次")})}
 /* 12-23：以前点了才开始查，云端和三连一个接一个查，最多干等 12 秒还没提示（讲历史切中国「好一会加载不出来」就是它）。
    现在打开就先查好；真点到的时候最多等 1.5 秒，还没查到这一次先放行，下一次再认 */
 var pre=null,known0=null,at0=0;
 function ask(){if(!pre){at0=Date.now();pre=Promise.all([cloud(),look()]).then(function(r){pre=null;return known0={y:r[0],s:r[1],t:Date.now()}},function(){pre=null;return known0=null})}return pre}
 function show(s){st=s;box=document.createElement("div");box.id="triOv";box.style.cssText="position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000";root=box.attachShadow?box.attachShadow({mode:"open"}):box;["pointerdown","pointerup","touchstart","touchend","mousedown","mouseup","click","wheel","keydown"].forEach(function(n){box.addEventListener(n,function(e){e.stopPropagation()},false)});document.body.appendChild(box);paint()}
 function judge(r,old){if(!r)return done(true);if(r.y){mark();return done(true)}if(!miss(r.s).length){if(known(r.s))mark();return done(true)}show(r.s);if(old)again(false)}
 function gate(o){if(pass||sess||!T()||cb){if(!cb)try{o.ok()}catch(e){setTimeout(function(){throw e},0)}return}
  cb=o;if(known0)return judge(known0,Date.now()-known0.t>4000);var over=false,tm=setTimeout(function(){over=true;var c=cb;cb=null;if(c)try{c.ok()}catch(e){setTimeout(function(){throw e},0)}},Math.max(0,700-(pre?Date.now()-at0:0)));
  ask().then(function(r){if(over)return;clearTimeout(tm);judge(r)})}
 if(!pass){var n0=0,iv=setInterval(function(){if(T()){clearInterval(iv);setTimeout(ask,600)}else if(++n0>40)clearInterval(iv)},250)}
 document.addEventListener("visibilitychange",function(){if(!document.hidden&&box)setTimeout(function(){again(false)},700)});
 /* 有的手机从视频回来不报「回到前台」：再听两个事件，框开着时每 4 秒自己再查一次 */["focus","pageshow"].forEach(function(n){window.addEventListener(n,function(){if(box)setTimeout(function(){again(false)},500)})});setInterval(function(){if(box&&!document.hidden)again(false)},4000);
 window.FOLLOW_GATE=gate;/* 已经过门了没有：游戏拿来判断，别放行后又回门口（讲历史 12-24 死循环） */window.FOLLOW_OK=function(){return pass||sess||!T()};
})();
