"""实时录一段游戏背景音乐（WebAudio 合成的小店爵士），给宣传片当底。"""
import asyncio,base64
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    pg=await (await b.new_context(viewport={'width':405,'height':720})).new_page()
    await pg.route('**/toy-sdk.js',lambda r:r.fulfill(body='',content_type='text/javascript'))
    await pg.goto('http://localhost:8885/index.html');await pg.wait_for_timeout(1500);await pg.mouse.click(200,150);await pg.wait_for_timeout(500)
    await pg.evaluate("""window.__r=(()=>{const c=AC;c.resume();const d=c.createMediaStreamDestination();BGM.g.connect(d);const ch=[];const mr=new MediaRecorder(d.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000});mr.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};mr.start(200);return{mr,ch}})()""")
    await pg.wait_for_timeout(30000)
    b64=await pg.evaluate("""new Promise(r=>{__r.mr.onstop=async()=>{const u=new Uint8Array(await new Blob(__r.ch).arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));r(btoa(s))};__r.mr.stop()})""")
    open('/tmp/promo_lt/bgm.webm','wb').write(base64.b64decode(b64));print('bgm ok');await b.close()
asyncio.run(m())
