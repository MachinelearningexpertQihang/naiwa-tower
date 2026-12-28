/* 小红书的排行榜和云存储，包成游戏里原来那套接口。旧版 App（9.51 以下）没有就当没有，照样能玩 */
(function(){var MT=window.xhs&&window.xhs.miniTool;if(!MT||!MT.submitScore||!MT.getRankList)return;var rid=null,mem=null,B={};
function rd(){return mem?Promise.resolve(mem):MT.queryCloudStorage({collection:"save",limit:1}).then(function(r){var i=r&&r.items&&r.items[0];rid=i?i.id:null;mem=i&&i.content||{};return mem})}
if(MT.queryCloudStorage&&MT.addCloudStorage&&MT.updateCloudStorage){B.getCloudStorage=function(K){return rd().then(function(m){var o={};(K||Object.keys(m)).forEach(function(k){if(m[k]!=null)o[k]=m[k]});return o})};
B.setCloudStorage=function(o){return rd().then(function(m){var n=Object.assign({},m,o);return(rid?MT.updateCloudStorage({collection:"save",items:[{id:rid,content:n}]}):MT.addCloudStorage({collection:"save",items:[{content:n}]})).then(function(r){var x=r&&r.data&&r.data[0];if(!x||x.status!=="SUCCESS"){mem=null;throw new Error("没存上")}rid=x.id||rid;mem=n})})}}
else{B.getCloudStorage=function(){return Promise.resolve({})};B.setCloudStorage=function(){return Promise.resolve()}}
B.submitScore=function(q){return MT.submitScore({board:q.board,score:Math.max(-1e6,Math.min(1e6,Math.round(q.score)))})};
/* 2002 = 榜单还没备好，歇一下再要，别当空榜 */function LIST(o,n){return MT.getRankList(o).catch(function(e){if(e&&e.errCode===2002&&n<3)return new Promise(function(r){setTimeout(r,500<<n)}).then(function(){return LIST(o,n+1)});throw e})}
B.getRankList=function(q){return LIST({board:q.board,period:q.period||"all"},0).then(function(r){return(r&&r.data||[]).slice(0,q.limit||100).map(function(x){return{rank:x.rank,score:x.score,nickname:x.nickname||"没留名",avatar:""}})})};
B.getMyRank=function(q){return MT.getMyRank({board:q.board,period:q.period||"all"}).then(function(r){return r&&r.status==="EXACT"?{ranked:true,rank:r.rank,score:r.score}:{ranked:false}})};/* 官方赞赏：9.53.3 起才有，老版本调了会一直没回音，所以先看版本 */
function V(o){return Math.floor((Number(o&&o.miniToolEnv&&o.miniToolEnv.buildVersion)||0)/1000)}var ver=V(window.xhs.launchOptions);if(!ver&&MT.getLaunchOptions)try{Promise.resolve(MT.getLaunchOptions()).then(function(o){ver=V(o)},function(){})}catch(e){}
B.canReward=function(){return ver>=9533&&typeof MT.rewardAuthor==="function"};B.reward=function(){return MT.rewardAuthor()};
window.BX=B})();
