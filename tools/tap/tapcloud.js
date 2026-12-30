/* ===================== TapTap 云存档（整份 localStorage 打包上云） =====================
   放在 <head> 最前面，比游戏脚本先跑。
   - 游戏照常读写 localStorage；这里记下「本机最后一次写入的时间」
   - 打开时：读 TapTap 云端的存档（名字 naiwa_save）。云端比本机新（换了手机 / 清了数据）→ 写回本机，刷新一次
   - 之后每 90 秒、切到后台时，本机有改动就上传
   不在 TapTap 里（没有 tap.getCloudSaveManager）时什么都不做。 */
(function(){
const K="tapc_t",KU="tapc_up",KID="tapc_uuid",NAME="naiwa_save";
let S;try{S=window.localStorage}catch(e){return}
const proto=Storage.prototype,_set=proto.setItem,_rm=proto.removeItem,_clr=proto.clear;
const bump=()=>{try{_set.call(S,K,String(Date.now()))}catch(e){}};
proto.setItem=function(k,v){_set.call(this,k,v);if(this===S&&!String(k).startsWith("tapc_"))bump()};
proto.removeItem=function(k){_rm.call(this,k);if(this===S&&!String(k).startsWith("tapc_"))bump()};
const localT0=+(S.getItem(K)||0);   /* 游戏脚本还没跑之前的值，用来和云端比新旧 */
const ok=()=>typeof tap!=="undefined"&&tap.getCloudSaveManager&&tap.getFileSystemManager&&tap.env;
const pick=()=>{const o={};for(let i=0;i<S.length;i++){const k=S.key(i);if(k&&!k.startsWith("tapc_"))o[k]=S.getItem(k)}return o};
const P=f=>new Promise((res,rej)=>f({success:res,fail:rej}));
let busy=false,on=false;
async function up(){if(!on||busy)return;const t=+(S.getItem(K)||0);if(t<=+(S.getItem(KU)||0))return;busy=true;
 try{const fs=tap.getFileSystemManager(),cm=tap.getCloudSaveManager(),path=tap.env.USER_DATA_PATH+"/naiwa_save.json";
  await P(o=>fs.writeFile(Object.assign({filePath:path,data:JSON.stringify({t,d:pick()}),encoding:"utf8"},o)));
  const meta={name:NAME,summary:"奶蛙工作室 · 游戏进度",extra:JSON.stringify({t}),playtime:0};const id=S.getItem(KID);
  let r;try{r=id?await cm.updateArchive({archiveUUID:id,archiveMetaData:meta,archiveFilePath:path}):await cm.createArchive({archiveMetaData:meta,archiveFilePath:path})}
  catch(e){r=await cm.createArchive({archiveMetaData:meta,archiveFilePath:path})}
  if(r&&r.uuid)_set.call(S,KID,r.uuid);_set.call(S,KU,String(t))}catch(e){}finally{busy=false}}
async function init(){if(!ok())return;
 try{const cm=tap.getCloudSaveManager();const list=await cm.getArchiveList();const a=(list&&list.saves||[]).filter(s=>s.name===NAME).sort((x,y)=>y.modifiedTime-x.modifiedTime)[0];
  if(a){_set.call(S,KID,a.uuid);let ct=0;try{ct=+JSON.parse(a.extra||"{}").t||0}catch(e){}if(!ct)ct=(a.modifiedTime||0)*1000;
   if(ct>localT0+2000&&!sessionStorage.getItem("tapc_r")){const r=await cm.getArchiveData({archiveUUID:a.uuid,archiveFileId:a.fileId,targetFilePath:tap.env.USER_DATA_PATH+"/naiwa_dl.json"});
    const txt=await P(o=>tap.getFileSystemManager().readFile(Object.assign({filePath:r.filePath,encoding:"utf8"},o)));const o=JSON.parse(txt.data);
    if(o&&o.d){for(const k in o.d)_set.call(S,k,o.d[k]);_set.call(S,K,String(o.t||ct));_set.call(S,KU,String(o.t||ct));sessionStorage.setItem("tapc_r","1");location.reload();return}}}
 }catch(e){}
 on=true;up();setInterval(up,90000);document.addEventListener("visibilitychange",()=>{if(document.hidden)up()});addEventListener("pagehide",up)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(init,300));else setTimeout(init,300);
})();
