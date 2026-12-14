"""奶蛙卡牌铺：TCG · 30 秒宣传片录制：用脚本驱动真实游戏，按镜头录画面（CDP screencast）+ 游戏声音（MediaRecorder）"""
import asyncio,base64,json,time,os,sys
from playwright.async_api import async_playwright
OUT='/tmp/promo6';os.makedirs(OUT,exist_ok=True)
BASE='http://localhost:8855/'
REC_JS=r"""
window.__rec={start(){AU.unlock();const c=AU.ctx;if(c.state!=="running")c.resume();const d=c.createMediaStreamDestination();AU.master.connect(d);this.d=d;this.ch=[];this.mr=new MediaRecorder(d.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000});this.mr.ondataavailable=e=>{if(e.data.size)this.ch.push(e.data)};this.mr.start(100);return Date.now()/1000},
 stop(){return new Promise(r=>{this.mr.onstop=async()=>{const b=new Blob(this.ch,{type:'audio/webm'});const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));try{AU.master.disconnect(this.d)}catch(e){}r(btoa(s))};this.mr.stop()})}};
window.__drag=(x,y,dx,dy,ms)=>{const el=document.elementFromPoint(x,y);if(!el)return;const ev=(type,cx,cy)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,clientX:cx,clientY:cy,pointerId:1,pointerType:'touch',isPrimary:true}));ev('pointerdown',x,y);const t0=performance.now();
 (function f(){const k=Math.min(1,(performance.now()-t0)/ms);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;ev('pointermove',x+dx*e,y+dy*e);if(k<1)requestAnimationFrame(f);else{ev('pointerup',x+dx,y+dy);ev('click',x+dx,y+dy)}})()};
window.__cap=(t,top)=>{let e=document.getElementById('promoCap');if(!e){e=document.createElement('div');e.id='promoCap';(document.getElementById('stage')||document.body).appendChild(e);const st=document.createElement('style');st.textContent=`#promoCap{position:absolute;left:0;right:0;top:150px;z-index:500;text-align:center;pointer-events:none;opacity:0}#promoCap.on{opacity:1;animation:capIn .35s cubic-bezier(.2,1.5,.4,1)}#promoCap b i{font-style:normal;color:#F2C14E;margin-right:14px}#promoCap b{display:inline-block;padding:12px 24px 14px;border-radius:6px;background:#1C1A17;color:#fff;font:900 48px/1.1 "NW Black";letter-spacing:2px;box-shadow:0 8px 0 #D9452B,0 18px 34px rgba(0,0,0,.55)}@keyframes capIn{from{transform:scale(1.35);opacity:0}}`;document.head.appendChild(st)}
 e.style.top=(top||150)+'px';e.innerHTML=t?'<b>'+t+'</b>':'';e.className='';void e.offsetWidth;e.className=t?'on':''};
"""
async def scene(pg,name,act,dur):
  cdp=await pg.context.new_cdp_session(pg);frames=[]
  def onf(p):
    frames.append((p['metadata']['timestamp'],p['data']));asyncio.ensure_future(cdp.send('Page.screencastFrameAck',{'sessionId':p['sessionId']}))
  cdp.on('Page.screencastFrame',onf)
  a0=await pg.evaluate("__rec.start()")
  await cdp.send('Page.startScreencast',{'format':'jpeg','quality':92,'maxWidth':1080,'maxHeight':1920,'everyNthFrame':1})
  t0=time.time();await act(t0)
  rem=dur-(time.time()-t0)
  if rem>0:await pg.wait_for_timeout(int(rem*1000)+250)
  await cdp.send('Page.stopScreencast');b64=await pg.evaluate("__rec.stop()");await cdp.detach()
  d=f'{OUT}/{name}';os.system(f'rm -rf {d}');os.makedirs(d)
  for i,(ts,data) in enumerate(frames):open(f'{d}/{i:05d}.jpg','wb').write(base64.b64decode(data))
  L=[]
  for i,(ts,data) in enumerate(frames):
    nx=frames[i+1][0] if i+1<len(frames) else ts+.2
    L.append(f"file '{d}/{i:05d}.jpg'\nduration {max(.001,nx-ts):.4f}")
  L.append(f"file '{d}/{len(frames)-1:05d}.jpg'");open(f'{d}/list.txt','w').write('\n'.join(L))
  open(f'{d}/audio.webm','wb').write(base64.b64decode(b64))
  json.dump({'v0':frames[0][0],'a0':a0,'dur':dur,'n':len(frames)},open(f'{d}/meta.json','w'));print(name,len(frames),'frames',flush=True)
async def at(t0,sec):
  w=sec-(time.time()-t0)
  if w>0:await asyncio.sleep(w)
async def fresh(pg,setup=""):
  await pg.goto(BASE+'index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('nwunbox-vol',JSON.stringify({m:0,s:.9}))");await pg.reload();await pg.wait_for_timeout(1800)
  await pg.evaluate(REC_JS);await pg.evaluate("AU.unlock();AU.setVol(0,.9);window.__t0=toast;toast=(...a)=>{if(window.__toastOk)__t0(...a)};S.goals=null;const st=document.createElement('style');st.textContent='#goals{display:none!important}';document.head.appendChild(st)")
  if setup:await pg.evaluate(setup)

async def main(which):
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);ctx=await b.new_context(viewport={'width':720,'height':1280},device_scale_factor=1.5);pg=await ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    BASIC="S.tut=2;S.tutDuelI=1;S.tutDuel=1;S.tutEx=1;S.tutGr=1;S.tutGrR=1;S.login={d:0,claimed:1};S.lastDate=today();S.mainForce=1;S.lessons={1:1,2:1};S.arena={best:520,fl:{n:6,h:2,x:0},runs:3};S.gyms={fire:1};S.branches={fire:1};"
    INV="(()=>{const want=[['fire','UR'],['asn','UR'],['sup','UR'],['tank','SR'],['war','SR'],['ice','UR'],['grass','SR']];const ids=CARD_IDS.slice().sort();for(const id of ids.filter(i=>CARDS[i].r!=='R').slice(0,60))S.inv.push({id,sh:0,u:Math.random()*1e9|0});})();"
    async def shop(setup="",day=12):
      await fresh(pg,BASIC+f"S.day={day};S.fans=3200;S.coins=900;"+INV+setup+"save();")
      await pg.click('#tStart');await pg.wait_for_timeout(2600)
      await pg.evaluate("document.querySelectorAll('.intro,.login,.xm,.coach').forEach(x=>x.remove());if(L.cust){L.cust.leaving=1;$('#cust').className='out';$('#bubble').classList.remove('on')}")
      await pg.wait_for_timeout(900);await pg.evaluate("L.cust=null;UI.panel()")
    PICK="""(()=>{window.__pk=function(f){return CARD_IDS.slice().sort().find(id=>f(cardInfo(id),CARDS[id]))}})()"""
    async def battle(me,op,extra=""):
      # me/op: JS 表达式，返回 5 个卡 id
      await pg.evaluate(PICK)
      await pg.evaluate(f"""(()=>{{const me={me},op={op};DU.ctx={{opTeam:op}};DU.cu={{def:{{n:'挑战者·奶狗',img:'dg'}},o:{{pay:30}}}};const r=Math.random;Math.random=()=>.1;DU.el=null;DU.start(me.map(id=>({{id,sh:0,u:'p'+id}})),DU.cu);Math.random=r}})()""")
      for _ in range(30):
        if await pg.evaluate("DU.B&&DU.B.turn==='me'"):break
        await pg.wait_for_timeout(200)
      await pg.evaluate("document.querySelectorAll('.dBan').forEach(x=>x.remove());const B=DU.B;B.noAtk=false;B.me.attached=1;B.me.team.forEach(f=>f.en=4);"+extra+"DU.draw()")
      await pg.wait_for_timeout(600)
    CAPY=1150
    # ---------- 1 开场：回合横幅 ----------
    if 'hook' in which:
      await shop()
      await battle("[__pk((i,c)=>i.ty==='fire'&&c.r==='SR'),__pk((i,c)=>i.role==='sup'&&c.r==='UR'),__pk((i,c)=>i.role==='tank'&&c.r==='UR'),__pk((i,c)=>i.role==='asn'&&c.r==='UR'),__pk((i,c)=>i.role==='war'&&c.r==='UR')]","CARD_IDS.slice().sort().filter(i=>CARDS[i].r==='UR').slice(20,25)")
      async def a(t0):
        await pg.evaluate(f"__cap('2.3 · 对战大改！',{CAPY})");await at(t0,.3);await pg.evaluate("DU.banner('me');SFX.door&&SFX.door()")
      await scene(pg,'b_hook',a,2.8)
    # ---------- 2 组卡：羁绊、召唤师 ----------
    if 'team' in which:
      await shop("S.up.clerk=1;")
      await pg.evaluate("S.sum='andi';const fr=CARD_IDS.filter(i=>CARDS[i].fam==='frog'&&CARDS[i].r==='UR').slice(0,3);fr.forEach((id,k)=>S.inv.push({id,sh:0,u:'f'+k}));S.decks=[fr.concat(CARD_IDS.filter(i=>CARDS[i].r==='SR').slice(0,2))];S.deckLast=0;save();DU.pick({def:{n:'挑战者·奶狗',img:'dg'},o:{pay:30},say:'来一局！'})")
      await pg.wait_for_timeout(800)
      async def a(t0):
        await pg.evaluate("__cap('5 张上场，先拿 3 分赢',1110)");await at(t0,1.4);await pg.evaluate("document.querySelector('[data-sum=\"mimi\"]').click()")
        await at(t0,2.3);await pg.evaluate("__cap('带一位召唤师',1110)")
      await scene(pg,'b_team',a,3.2)
    # ---------- 3 属性克制 ----------
    if 'weak' in which:
      await shop()
      await battle("[__pk((i,c)=>i.ty==='fire'&&c.r==='SR'&&i.moves.some(m=>parseInt(m.dmg)>=40)),...CARD_IDS.slice().sort().filter(i=>CARDS[i].r==='UR').slice(0,4)]","[__pk((i,c)=>i.ty==='ice'&&c.r==='SR'),...CARD_IDS.slice().sort().filter(i=>CARDS[i].r==='UR').slice(5,9)]")
      async def a(t0):
        await pg.evaluate(f"__cap('火克冰 · 弱点伤害 ×2',{CAPY})");await at(t0,.9)
        await pg.evaluate("(()=>{const f=DU.act(DU.B.me);const i=f.I.moves.length-1;DU.use('me',i)})()")
      await scene(pg,'b_weak',a,3.2)
    # ---------- 4 刺客打备战区 ----------
    if 'asn' in which:
      await shop()
      await battle("[__pk((i,c)=>i.role==='asn'&&c.r==='SR'),...CARD_IDS.slice().sort().filter(i=>CARDS[i].r==='UR').slice(0,4)]","CARD_IDS.slice().sort().filter(i=>CARDS[i].r==='UR'&&cardInfo(i).role==='sup').slice(0,5)","enterAct(DU.B.me,DU.B.me.team.findIndex(f=>f.I.role==='asn'));DU.B.op.team.forEach((f,k)=>{if(k!==DU.B.op.a)f.hp=20});")
      async def a(t0):
        await pg.evaluate(f"__cap('刺客：直接打备战区',{CAPY})");await at(t0,.6);await pg.evaluate("DU.use('me',0)")
        await at(t0,1.5);await pg.evaluate("(()=>{const o=DU.B.op;const k=o.team.findIndex((x,k)=>k!==o.a&&!x.ko);DU.use('me',0,k)})()")
      await scene(pg,'b_asn',a,3.4)
    # ---------- 5 召唤师大招 ----------
    if 'ult' in which:
      await shop()
      await battle("[__pk((i,c)=>i.role==='tank'&&c.r==='SR'),...CARD_IDS.slice().sort().filter(i=>CARDS[i].r==='UR').slice(0,4)]","CARD_IDS.slice().sort().filter(i=>CARDS[i].r==='UR').slice(30,35)","DU.B.me.team.forEach(f=>f.hp=Math.round(f.max*.35));")
      async def a(t0):
        await pg.evaluate(f"__cap('召唤师大招：全队回血！',{CAPY})");await at(t0,.8);await pg.evaluate("DU.ult('me')")
      await scene(pg,'b_ult',a,3.0)
    # ---------- 6 击倒变灰 → 胜利 ----------
    if 'win' in which:
      await shop()
      await battle("[__pk((i,c)=>i.role==='war'&&c.r==='SSR'),...CARD_IDS.slice().sort().filter(i=>CARDS[i].r==='UR').slice(0,4)]","CARD_IDS.slice().sort().filter(i=>CARDS[i].r==='UR').slice(10,15)","DU.B.me.pz=2;DU.act(DU.B.op).hp=10;DU.B.op.team.forEach((f,k)=>{if(k===1||k===2){f.ko=1;f.hp=0}});")
      async def a(t0):
        await pg.evaluate(f"__cap('击倒变灰 · 拿满 3 分就赢',{CAPY})");await at(t0,.6);await pg.evaluate("(()=>{const f=DU.act(DU.B.me);DU.use('me',f.I.moves.length-1)})()")
      await scene(pg,'b_win',a,4.0)
    # ---------- 7 踢馆 ----------
    if 'gym' in which:
      await shop()
      await pg.evaluate("DU.gyms()");await pg.wait_for_timeout(700)
      async def a(t0):
        await pg.evaluate("__cap('踢馆主线 · 四家卡牌馆',1150)");await at(t0,1.2);await pg.evaluate("document.querySelector('#duel .gyList').scrollTo({top:520,behavior:'smooth'})")
      await scene(pg,'b_gym',a,3.0)
    # ---------- 8 酒馆 ----------
    if 'tav' in which:
      await shop()
      await pg.evaluate("tavS().cp=260;DU.tavern()");await pg.wait_for_timeout(700)
      async def a(t0):
        await pg.evaluate("__cap('卡牌酒馆 · 赢了换卡',1150)")
      await scene(pg,'b_tav',a,2.4)
    # ---------- 片尾 ----------
    if 'end' in which:
      await pg.goto(BASE+'promo/end6.html');await pg.wait_for_timeout(300);await pg.evaluate(REC_JS)
      await pg.evaluate("document.body.innerHTML=document.body.innerHTML")
      async def a(t0):
        await at(t0,.6);await pg.evaluate("AU.clip('laugh',1,1,0)")
      await scene(pg,'b_end',a,3.4)
    # ---------- 背景音乐：新对战曲 ----------
    if 'bgm' in which:
      await fresh(pg);await pg.evaluate("AU.mute=false;AU.setVol(.5,0);AU.bgmStart();AU.bgMode='';AU.bgmMode('duel')");await pg.wait_for_timeout(500)
      async def a(t0):pass
      await scene(pg,'bgm',a,32)
    print('errs',errs[:5])
    await b.close()
asyncio.run(main(sys.argv[1:]))
