/* 233 / TapTap 公共层：排行榜、存档接口、声音读取。window.TPF = "tap" | "233"，__TAPLB = 后台建好的排行榜编号 */
(function(){var F=window.TPF,L=window.TAP_LB||{},B={},K="lb_"+(window.TKEY||"x");
function rd(){try{return JSON.parse(localStorage.getItem(K))||{}}catch(e){return{}}}
function keep(b,v){var d=rd();if(!(d[b]>=v)){d[b]=v;try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}}}
function M(){return typeof tap!=="undefined"&&tap.getLeaderboardManager?tap.getLeaderboardManager():null}
function id(b,p){return(p==="week"&&L[b+"w"])||(p==="day"&&L[b+"d"])||L[b]||""}
function call(fn,a){return new Promise(function(ok,no){var t=setTimeout(function(){no(new Error("timeout"))},8000);try{M()[fn](Object.assign({},a,{callback:{onSuccess:function(r){clearTimeout(t);ok(r)},onFailure:function(c,m){clearTimeout(t);no(new Error(c+":"+m))}}}))}catch(e){clearTimeout(t);no(e)}})}
function nm(e){var u=e&&(e.user||e.player)||{};return u.name||u.nickname||e&&(e.nickname||e.userName||e.name)||"玩家"}
function av(e){var u=e&&(e.user||e.player)||{};u=u.avatar||u.avatarUrl||"";return typeof u==="string"?u:u.url||""}
function sc(e){return+((e&&(e.score!=null?e.score:e.scoreValue))||0)}
B.submitScore=function(q){var v=Math.max(0,Math.floor(+q.score||0)),i=id(q.board);keep(q.board,v);if(F!=="tap"||!i||!M())return Promise.resolve({status:"ok"});return call("submitScores",{scores:[{leaderboardId:i,score:v}]}).then(function(){return{status:"ok"}})};
function me(b){var v=rd()[b]||0;return v>0?[{rank:1,nickname:"我",score:v,avatar:"",me:1}]:[]}
B.getRankList=function(q){var i=id(q.board,q.period);if(F!=="tap"||!i||!M())return Promise.resolve(me(q.board));
 return call("loadLeaderboardScores",{leaderboardId:i,collection:"public",maxSize:Math.min(200,q.limit||50)}).then(function(r){var a=(r&&(r.scores||r.list||(r.data&&(r.data.scores||r.data.list))))||[];return a.map(function(e,k){return{rank:e.rank||k+1,nickname:nm(e),score:sc(e),avatar:av(e)}})})};
B.getMyRank=function(q){var i=id(q.board,q.period),m=me(q.board)[0];if(F!=="tap"||!i||!M())return Promise.resolve(m?{ranked:true,rank:1,score:m.score}:{ranked:false});
 return call("loadCurrentPlayerLeaderboardScore",{leaderboardId:i,collection:"public"}).then(function(r){var d=r&&(r.data||r.score&&typeof r.score==="object"&&r.score||r);return d&&(d.rank||d.score!=null)?{ranked:!!d.rank,rank:d.rank,score:sc(d)}:{ranked:false}})};
/* 进度就在 localStorage 里；TapTap 由 tapcloud.js 整份上云，这里当没有旧档 */
B.getCloudStorage=function(){return Promise.resolve({})};B.setCloudStorage=function(){return Promise.resolve()};B.removeCloudStorage=function(){return Promise.resolve()};
B.isSupport=function(k){return Promise.resolve(typeof B[k]==="function")};B.canReward=function(){return false};B.reward=function(){return Promise.reject()};
if(!window.BX)window.BX=window.XHB=B;
/* 声音：base64 直接解，文件名就去包里读 */
var C={};function get(f){return new Promise(function(ok,no){var n=0;(function go(){var r=new XMLHttpRequest();r.open("GET","./"+f);r.responseType="arraybuffer";r.onload=function(){r.response&&r.response.byteLength>100?ok(r.response):bad()};r.onerror=bad;function bad(){++n<4?setTimeout(go,500*n):no(new Error(f))}r.send()})()})}
window.AUF=function(f){if(!/^[\w./-]{1,80}\.(mp3|ogg|wav)$/.test(f))return Promise.resolve().then(function(){var b=atob(f.replace(/^data:[^,]*,/,"")),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer});
 if(!C[f])C[f]=get(f).catch(function(e){delete C[f];throw e});return C[f].then(function(b){return b.slice(0)})};window.AUP=function(){};window.P_=window.P_||""})();
