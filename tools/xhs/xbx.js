/* 小红书的排行榜和云存储，包成游戏里原来那套接口。旧版 App（9.51 以下）没有就当没有，照样能玩 */
(function(){var MT=window.xhs&&window.xhs.miniTool;if(!MT||!MT.submitScore||!MT.getRankList)return;var rid=null,mem=null,B={};
function rd(){return mem?Promise.resolve(mem):MT.queryCloudStorage({collection:"save",limit:1}).then(function(r){var i=r&&r.items&&r.items[0];rid=i?i.id:null;mem=i&&i.content||{};return mem})}
if(MT.queryCloudStorage&&MT.addCloudStorage&&MT.updateCloudStorage){B.getCloudStorage=function(K){return rd().then(function(m){var o={};(K||Object.keys(m)).forEach(function(k){if(m[k]!=null)o[k]=m[k]});return o})};
B.setCloudStorage=function(o){return rd().then(function(m){var n=Object.assign({},m,o);return(rid?MT.updateCloudStorage({collection:"save",items:[{id:rid,content:n}]}):MT.addCloudStorage({collection:"save",items:[{content:n}]})).then(function(r){var x=r&&r.data&&r.data[0];if(!x||x.status!=="SUCCESS"){mem=null;throw new Error("没存上")}rid=x.id||rid;mem=n})})}}
else{B.getCloudStorage=function(){return Promise.resolve({})};B.setCloudStorage=function(){return Promise.resolve()}}
B.submitScore=function(q){return MT.submitScore({board:q.board,score:Math.max(-1e6,Math.min(1e6,Math.round(q.score)))})};
B.getRankList=function(q){return MT.getRankList({board:q.board,period:q.period||"all"}).then(function(r){return(r&&r.data||[]).slice(0,q.limit||100).map(function(x){return{rank:x.rank,score:x.score,nickname:x.nickname||"没留名",avatar:""}})})};
B.getMyRank=function(q){return MT.getMyRank({board:q.board,period:q.period||"all"}).then(function(r){return r&&r.status==="EXACT"?{ranked:true,rank:r.rank,score:r.score}:{ranked:false}})};window.BX=B})();
