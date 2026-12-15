/* 奶蛙池 · 播放量小服务（腾讯云「Web 函数」直接能跑，也能在任何装了 Node 的电脑上跑（12 以上都行））
   作用：奶蛙池每 30 秒来问一次「这条视频现在多少播放」，这里去 B站 查好告诉它。
   - 不用装任何依赖，一个文件
   - 只查你允许的视频（ALLOW），别人拿去查别的视频会被拒绝
   - 同一条视频 60 秒内只查一次 B站，再多人打开奶蛙池也不会给 B站 添麻烦
   返回：{"ok":1,"bvid":"BV...","title":"...","view":12345,"coin":678,"like":900,"t":1734250000000}

   本地试：node index.js  然后打开 http://localhost:9000/view?bvid=你的BV号
   腾讯云 Web 函数：入口就是这个文件，监听 9000 端口（下面已经写好了） */
const http=require("http");

/* 只允许查这些视频：把你那条视频的 BV 号填进去（可以填好几个，用逗号隔开）。
   也可以不改代码，在云函数「环境变量」里加 ALLOW=BV1xxxx */
const ALLOW=(process.env.ALLOW||"").split(",").map(s=>s.trim()).filter(Boolean);
const CACHE_MS=60*1000;
const UPSTREAM=process.env.UPSTREAM||"https://api.bilibili.com/x/web-interface/view?bvid=";   // 测试时可以换成假的
const cache=new Map();

function getJSON(url){return new Promise((ok,bad)=>{const lib=url.startsWith("https")?require("https"):require("http");   // 不用 fetch：Node 12/14/16/18/20 都能跑
  const rq=lib.get(url,{headers:{"User-Agent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36","Referer":"https://www.bilibili.com/"},timeout:8000},r=>{let d="";r.setEncoding("utf8");r.on("data",c=>d+=c);r.on("end",()=>{try{ok(JSON.parse(d))}catch(e){bad(new Error("bad json"))}})});
  rq.on("timeout",()=>rq.destroy(new Error("timeout")));rq.on("error",bad)})}
async function getView(bvid){
  const c=cache.get(bvid);if(c&&Date.now()-c.t<CACHE_MS)return c;
  const j=await getJSON(UPSTREAM+encodeURIComponent(bvid));
  if(!j||j.code!==0||!j.data||!j.data.stat)throw new Error("bili "+(j&&j.code)+" "+(j&&j.message));
  const st=j.data.stat;const v={ok:1,bvid,title:j.data.title,view:st.view,coin:st.coin||0,like:st.like||0,t:Date.now()};
  cache.set(bvid,v);return v}

function send(res,code,obj){res.writeHead(code,{"Content-Type":"application/json; charset=utf-8","Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET, OPTIONS","Cache-Control":"no-store"});res.end(JSON.stringify(obj))}

http.createServer(async(req,res)=>{
  if(req.method==="OPTIONS")return send(res,204,{});
  const u=new URL(req.url,"http://x");
  if(u.pathname!=="/view"&&u.pathname!=="/")return send(res,404,{ok:0,err:"not found"});
  const bvid=(u.searchParams.get("bvid")||"").trim();
  if(!/^BV[0-9A-Za-z]{10}$/.test(bvid))return send(res,400,{ok:0,err:"bvid 格式不对"});
  if(ALLOW.length&&!ALLOW.includes(bvid))return send(res,403,{ok:0,err:"这个视频不在允许列表里"});
  try{send(res,200,await getView(bvid))}
  catch(e){const c=cache.get(bvid);if(c)return send(res,200,Object.assign({},c,{stale:1}));send(res,502,{ok:0,err:String(e.message||e)})}   // B站 暂时查不到就先给上次的数字
}).listen(process.env.PORT||9000,()=>console.log("奶蛙池播放量服务已启动：端口",process.env.PORT||9000));
