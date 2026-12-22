/* ===================== 关注 UP 主 → 复活一次（B站 Toy） =====================
   以前是「关注才能玩」，现在改成：谁都能直接玩；第一次死掉的时候弹一个框：
   - 还没关注：「关注 UP 主，免费复活一次」→ 去关注 → 回来点「我关注好了」→ 复活
   - 已经关注了：直接「感谢关注！送你一次复活」
   - 不想关注：点「不用了」照常结算
   每局只弹一次。不在 B站 里（或 SDK 不可用）就不弹，照常结算。
   用法：FOLLOW_REV.offer({ok:复活函数, no:不复活函数, what:"复活"})  → 返回 true 表示弹了框（游戏先暂停等结果） */
(function(){
 var MID="411229659"; // 作者 UID；留空就按作者昵称搜索
 var box=null,busy=false,nick="",avatar="",cb=null,state="";
 function inToy(){try{return !!(window.toy&&typeof toy.getAuthorRelation==="function")}catch(e){return false}}
 function tmo(p,ms){return Promise.race([p,new Promise(function(_,j){setTimeout(function(){j(new Error("timeout"))},ms)})])}
 // "yes" 已关注 / "no" 没关注 / "?" 查不到
 function rel(){if(!inToy())return Promise.resolve("?");
  return tmo(toy.getAuthorRelation(),6000).then(function(r){if(!r||r.status!=="ok"||!r.data)return "?";return (r.data.isFollowing||r.data.isAuthor)?"yes":"no"},function(){return "?"})}
 function loadAuthor(){var t=window.toy;if(!t||typeof t.getAuthorProfile!=="function"||nick)return;
  tmo(t.getAuthorProfile(),6000).then(function(r){if(r&&r.status==="ok"&&r.data){nick=r.data.nickname||"";avatar=r.data.avatar||"";paint()}},function(){})}
 function esc(s){return String(s||"").replace(/[<>&"]/g,"")}
 function css(){if(document.getElementById("frCss"))return;var s=document.createElement("style");s.id="frCss";s.textContent=
  "#frOv{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(10,6,10,.82);font-family:inherit;color:#fff;-webkit-user-select:none;user-select:none;touch-action:none;animation:frIn .25s ease-out}"+
  "@keyframes frIn{from{opacity:0}to{opacity:1}}"+
  "#frOv .frB{width:min(86vw,400px);padding:24px 20px 18px;border-radius:18px;background:#2a2026;box-shadow:0 0 0 3px #ffd86a,0 12px 40px rgba(0,0,0,.6);text-align:center}"+
  "#frOv .frAv{width:80px;height:80px;margin:0 auto 10px;border-radius:50%;overflow:hidden;background:#ffd86a;box-shadow:0 0 0 3px #fff;display:flex;align-items:center;justify-content:center;font-size:38px;color:#2a2026}"+
  "#frOv .frAv img{width:100%;height:100%;object-fit:cover}"+
  "#frOv h3{margin:4px 0 6px;font-size:23px;color:#ffd86a}#frOv p{margin:0 0 14px;font-size:15px;line-height:1.55;opacity:.9}"+
  "#frOv button{display:block;width:100%;margin:9px 0 0;padding:12px 0;border:0;border-radius:12px;font:inherit;font-size:18px;cursor:pointer}"+
  "#frOv .frGo{background:#fb7299;color:#fff;box-shadow:0 4px 0 #c9456e}#frOv .frOk{background:#ffd86a;color:#2a2026;box-shadow:0 4px 0 #c9a23a}#frOv .frNo{background:transparent;color:#bbb;font-size:15px;padding:8px 0}"+
  "#frOv .frMsg{min-height:18px;margin:8px 0 0;font-size:14px;color:#ffb3c6}";
  (document.head||document.documentElement).appendChild(s)}
 function paint(){if(!box)return;var av=avatar?String(avatar).replace(/^\/\//,"https://"):"";var who=nick?esc(nick):"UP 主",what=esc(cb&&cb.what||"复活");
  var head='<div class="frB"><div class="frAv">'+(av?'<img referrerpolicy="no-referrer" src="'+esc(av)+'">':'蛙')+'</div>';
  if(cb&&cb.gate){box.innerHTML=head+'<h3>'+esc(cb.title||"解锁全部关卡")+'</h3><p>'+(cb.desc?String(cb.desc).replace("{who}",'<b style="color:#ffd86a">'+who+'</b>'):'第 1 关是免费试玩～<br>关注 <b style="color:#ffd86a">'+who+'</b>，<br>后面所有关卡和无尽模式都能一直玩！')+'</p><p style="opacity:.7;font-size:13px">关注完回到这里，点「我关注好了」</p><button class="frGo">去关注</button><button class="frOk">我关注好了</button><button class="frNo">'+esc(cb.noTxt||"先不玩了")+'</button><div class="frMsg"></div></div>'}
  else if(state==="yes")box.innerHTML=head+'<h3>感谢关注 '+who+'！</h3><p>老粉福利：送你一次免费'+what+'。</p><button class="frOk">'+what+'！</button><button class="frNo">不用了</button><div class="frMsg"></div></div>';
  else box.innerHTML=head+'<h3>关注 '+who+'，免费'+what+'一次</h3><p>点个关注，马上'+what+'接着玩。<br>关注完回到这里，点「我关注好了」。</p><button class="frGo">去关注</button><button class="frOk">我关注好了</button><button class="frNo">'+esc(cb&&cb.noTxt||"不用了，直接结算")+'</button><div class="frMsg"></div></div>';
  var g=box.querySelector(".frGo");if(g)g.onclick=go;
  box.querySelector(".frOk").onclick=function(){if(state==="yes"&&!(cb&&cb.gate))return done(true);recheck()};
  box.querySelector(".frNo").onclick=function(){done(false)}}
 function msg(t){var m=box&&box.querySelector(".frMsg");if(m)m.textContent=t||""}
 function go(){var t=window.toy;if(!t||typeof t.navigate!=="function")return msg("请在 B站 App 里打开");
  var req=MID?{type:"space",id:String(MID)}:nick?{type:"search",id:nick}:null;if(!req)return msg("正在读取 UP 主信息，稍等再点");
  try{Promise.resolve(t.navigate(req)).catch(function(){msg("没跳过去，请到 UP 主主页点关注")})}catch(e){msg("没跳过去，请到 UP 主主页点关注")}}
 function recheck(){if(busy)return;busy=true;msg("正在确认……");
  rel().then(function(r){busy=false;if(r==="no"){msg("还没看到关注，关注好了再点一次");return}
   if(r==="yes")FOL=1;done(true)})}   // 查到了，或者接口查不到（别让网络问题坑玩家）：都给复活
 function done(ok){var c=cb;cb=null;if(box){box.remove();box=null}if(!c)return;try{ok?c.ok():c.no()}catch(e){}}
 function offer(o){if(!inToy()||(cb&&!o.gate))return false;
  if(o.quiet&&!o._q&&!o.gate){o._q=1;cb={};rel().then(function(r){cb=null;if(r==="no")offer(o);else{try{o.ok()}catch(e){}}});return true}   // quiet：已关注（或查不到）就不弹框直接给
  cb=o;state="";css();box=document.createElement("div");box.id="frOv";
  ["pointerdown","pointerup","touchstart","touchend","mousedown","mouseup","click","wheel","keydown"].forEach(function(ev){box.addEventListener(ev,function(e){e.stopPropagation()},false)});
  document.body.appendChild(box);paint();loadAuthor();
  rel().then(function(r){if(!box)return;if(cb&&cb.gate&&r!=="no"){if(r==="yes")FOL=1;return done(true)}state=r==="yes"?"yes":"";paint()});return true}
 /* 1.6：关注门槛 —— 第 1 关免费，之后要关注才能玩。只在 B站 里生效（233 / TapTap 没有这个 SDK，直接放行）。
    查不到关注状态（网络问题）也放行，不让玩家因为网络卡住。确认关注过一次，这次打开游戏就不再查 */
 var FOL=0;
 function gate(o){if(!inToy()||FOL){try{o.ok()}catch(e){}return}
  if(cb)return;cb={};rel().then(function(r){cb=null;if(r!=="no"){if(r==="yes")FOL=1;try{o.ok()}catch(e){}return}
   o.gate=1;offer(o)})}
 document.addEventListener("visibilitychange",function(){if(!document.hidden&&box&&state!=="yes")rel().then(function(r){if(r==="yes"&&box){if(cb&&cb.gate){FOL=1;return done(true)}state="yes";paint()}})});
 window.FOLLOW_REV={offer:offer,avail:inToy};window.FOLLOW_GATE=gate;
})();
