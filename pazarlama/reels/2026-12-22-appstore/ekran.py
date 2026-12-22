# 22 Aralık 2026 App Store seti: gerçek site ekranları (demo modu, koyu tema, 390x844 @3x). python3 ekran.py v1|v2|v3 (site localhost:8765)
import asyncio,json,sys,os,datetime
from playwright.async_api import async_playwright
V=sys.argv[1];OUT=f"/tmp/b3/{V}";os.makedirs(OUT,exist_ok=True);HERE=os.path.dirname(os.path.abspath(__file__))
HIDE="""()=>{[...document.querySelectorAll('body *')].filter(x=>/Burcun her gün yeni/.test(x.textContent)&&x.children.length<6).forEach(x=>x.style.display='none')}"""
def ts(h,m,g=0):
  d=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=3))).replace(hour=h,minute=m,second=0,microsecond=0)+datetime.timedelta(days=g);return int(d.timestamp()*1000)
MAN=[];N=[0]
async def shot(pg,kind,**kw):
  f=f"{OUT}/f{N[0]:03d}.jpg";N[0]+=1;await pg.screenshot(path=f,type='jpeg',quality=90);MAN.append({"f":os.path.basename(f),"k":kind,**kw})
async def orta(pg,sel):
  return await pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",sel)
async def kutu(pg,sel):
  return await pg.evaluate("(s)=>{const a=document.querySelectorAll(s);const e=a[a.length-1];if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}",sel)
async def yaz(pg,sel,go,t,kind="yaz",**kw):
  for k in range(1,len(t)+1):
    await pg.evaluate("([s,v,g])=>{const i=document.querySelector(s);i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));const b=document.querySelector(g);if(b)b.disabled=!v.trim()}",[sel,t[:k],go]);await shot(pg,kind,**kw)
async def itiraf_yaz(pg,t):
  await pg.evaluate("()=>showConfess()");await pg.wait_for_timeout(800);await pg.evaluate(HIDE);await shot(pg,"itiraf_bos")
  await yaz(pg,"#cfIn","#cfGo",t,"itiraf_yaz");await pg.wait_for_timeout(150);await shot(pg,"itiraf_son",go=await orta(pg,"#cfGo"))
  await pg.evaluate("()=>closeSheet()");await pg.wait_for_timeout(500)
async def gonderi(pg,t,r):
  await pg.evaluate("([t,r])=>{state.myPosts.unshift({id:'mk1',u:'me',cat:'kimse',t,ago:'şimdi',r,cm:[],today:true,day:dayKey(),ts:Date.now()-6e4});render();showPost('mk1')}",[t,r])
  await pg.wait_for_timeout(900);await pg.evaluate(HIDE)
async def yorum(pg,u,t,ago="şimdi",r=None):
  await pg.evaluate("([u,t,ago,r])=>{const p=postBul('mk1');p.cm.push({u,t,ago});if(r)p.r=r;showPost('mk1');const s=document.querySelector('#sheet');s.scrollTop=9999}",[u,t,ago,r]);await pg.wait_for_timeout(350);await pg.evaluate(HIDE)
  await shot(pg,"yorum",t=t,bb=await kutu(pg,"#cmListe .cm"))
async def benyorum(pg,t):
  await yaz(pg,"#cmIn","#cmGo",t);go=await orta(pg,"#cmGo")
  await pg.evaluate("(t)=>{const p=postBul('mk1');p.cm.push({u:'me',t,ago:'şimdi'});CM_DUR=null;const i=document.querySelector('#cmIn');if(i)i.value='';showPost('mk1');const s=document.querySelector('#sheet');s.scrollTop=9999}",t);await pg.wait_for_timeout(350);await pg.evaluate(HIDE)
  await shot(pg,"gonder",go=go)
async def sohbet(pg,steps):
  for s in steps:
    if s[0]=="me":
      await yaz(pg,"#mIn","#mGo",s[1]);go=await orta(pg,"#mGo")
      await pg.evaluate("([t,ts])=>{state.chats[openIdx].msgs.push({me:true,t,ts});drawChat();const i=document.querySelector('#mIn');if(i){i.value='';document.querySelector('#mGo').disabled=true}}",[s[1],s[2]]);await pg.wait_for_timeout(150);await shot(pg,"gonder",go=go)
    else:
      await pg.evaluate("()=>{state.chats[openIdx].typing=true;drawChat()}");await pg.wait_for_timeout(120);await shot(pg,"yaziyor")
      await pg.evaluate("([t,ts])=>{const c=state.chats[openIdx];c.typing=false;c.msgs.push({me:false,t,ts});c.seenO=ts;drawChat()}",[s[1],s[2]]);await pg.wait_for_timeout(150);await shot(pg,"geldi",t=s[1])
def yazi():
  import base64,glob
  c=""
  for ad,kl in(("Newsreader","newsreader"),("Figtree","figtree")):
    for st in("normal","italic"):
      for alt,ur in(("latin-ext","U+0100-02BA,U+1E00-1E9F,U+20A0-20C0"),("latin","U+0000-00FF,U+0131,U+0152-0153,U+2000-206F,U+20AC,U+2191")):
        f=glob.glob(f"/tmp/yazi/*{kl}*/package/files/{kl}-{alt}-wght-{st}.woff2")
        if f:c+="@font-face{font-family:'%s';font-style:%s;font-weight:200 900;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(ad,st,base64.b64encode(open(f[0],'rb').read()).decode(),ur)
  return c
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,locale='tr-TR',timezone_id='Europe/Istanbul',service_workers='block',is_mobile=True,has_touch=True)
    if V=="v3":
      m=await ctx.new_page();await m.goto(f"file://{HERE}/mesaj.html");await m.wait_for_timeout(600);await shot(m,"o_bos")
      for j,t in enumerate(["özledim","uyuyor musun","bugün bizim şarkı çaldı","neyse"]):
        for k in range(1,len(t)+1):await m.evaluate("(t)=>yaz(t)",t[:k]);await shot(m,"o_yaz",j=j)
        await m.evaluate("(t)=>{yaz(t);document.querySelectorAll('.k').forEach(k=>k.classList.remove('on'))}",t);await shot(m,"o_dur",j=j,t=t)
        for k in range(len(t)-1,-1,-1):await m.evaluate("(t)=>yaz(t,true)",t[:k]);await shot(m,"o_sil",j=j)
      await m.evaluate("()=>{yaz('');document.getElementById('sa').textContent='02:19'}");await shot(m,"o_son")
    await ctx.add_init_script("try{localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_tema','koyu');localStorage.setItem('kulis_cerez','0');localStorage.setItem('arcana_consent','no')}catch(e){}")
    pg=await ctx.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    await pg.goto('http://localhost:8765/');await pg.wait_for_timeout(2000);await pg.evaluate("()=>{const b=document.querySelector('#ckNo');b&&b.click()}")
    await pg.evaluate("""()=>{state.me={n:"ayisigi",c:COLORS[4]||COLORS[0],s:signOf(5,5),g:"Kadın",age:"25-29",bio:"",b:{d:14,m:8,y:1998},ad:"A",soyad:"B",email:"a@ornek.com",provider:"email"};save();document.querySelector('#onb').hidden=true;render();seedDemo();state.chats=[];state.requests=[];mesajOkunduMu=function(c,ts){return !!(c&&c.seenO&&ts&&c.seenO>=ts)}}""")
    await pg.add_style_tag(content=yazi())
    await pg.evaluate("()=>{const r=/Annem|annem|Spotify|Kardeş/;[POSTS,typeof state!=='undefined'?state.posts:null].forEach(a=>{if(Array.isArray(a))for(let i=a.length-1;i>=0;i--)if(r.test(a[i].t))a.splice(i,1)});render()}") if True else None
    await pg.wait_for_timeout(1000);await pg.add_style_tag(content="textarea,input{caret-color:transparent!important} .toast,#toast,.ipb,.ipucu,.g-ipucu,.sohbet-ipucu,#dstB,.ply-bant,.aps-bant{display:none!important} .typing i{animation:none!important;opacity:.85}")
    if V=="v1":
      M="Herkes beni çok konuşkan sanıyor. Eve gelince kimseyle konuşmak istemiyorum."
      await shot(pg,"akis");await itiraf_yaz(pg,M);await gonderi(pg,M,dict(bende=0,saril=0,yok=0));await shot(pg,"gonderi",kutu=await kutu(pg,"#sheet article.it"))
      await yorum(pg,"gecekusu","ben eve gelince telefonu bile sessize alıyorum",r=dict(bende=3,saril=1,yok=0))
      await yorum(pg,"sessizlimon","bunu ben mi yazdım acaba",r=dict(bende=9,saril=4,yok=0))
      await benyorum(pg,"yalnız değilmişim ya")
      await yorum(pg,"gecekusu","değilsin 🌙",r=dict(bende=14,saril=8,yok=0))
    elif V=="v2":
      M="Bu sabah metroda karşımda biri sessizce ağlıyordu. Çantamda peçete vardı, uzatamadım. Bütün gün aklımdan çıkmadı."
      await gonderi(pg,M,dict(bende=12,saril=31,yok=0));await shot(pg,"gonderi",kutu=await kutu(pg,"#sheet article.it"))
      await yorum(pg,"kirmiziceket","kimse uzatmıyo zaten, herkes görüp kafasını çeviriyo")
      await yorum(pg,"mavimerdiven","yeşil atkılı mıydı")
      await benyorum(pg,"evet nerden bildin")
      await yorum(pg,"mavimerdiven","o bendim")
      await pg.evaluate("()=>closeSheet()");await pg.wait_for_timeout(400)
      await pg.evaluate("([t,ts])=>{state.chats=[{u:'mavimerdiven',from:t,msgs:[],status:'open',unread:false}];openChat(0)}",[M,0]);await pg.wait_for_timeout(900);await pg.evaluate(HIDE);await shot(pg,"sohbet")
      await sohbet(pg,[("them","peçete hâlâ duruyo mu 😅",ts(23,31)),("me","çantamda",ts(23,31)),("them","yarın yine 8.12 ye bincem",ts(23,32)),("me","ben de",ts(23,33))])
    else:
      M="Gece ikide sana yazıp yazıp siliyorum."
      await itiraf_yaz(pg,M);await gonderi(pg,M,dict(bende=0,saril=0,yok=0));await shot(pg,"gonderi",kutu=await kutu(pg,"#sheet article.it"))
      await yorum(pg,"yorgunkaptan","ben de şu an aynısını yapıyorum",r=dict(bende=6,saril=2,yok=0))
      await yorum(pg,"gecekusu","az önce üçüncüyü sildim",r=dict(bende=17,saril=9,yok=0))
      await yorum(pg,"eskiplak","gönderme, sabah pişman oluyosun 😄",r=dict(bende=28,saril=15,yok=0))
      await benyorum(pg,"göndermedim")
    json.dump(MAN,open(f"{OUT}/man.json","w"),ensure_ascii=False);print(V,len(MAN),"kare",err[:3],[ (m["k"],m.get("go")) for m in MAN if m.get("go") or m["k"]=="itiraf_son"]);await b.close()
asyncio.run(main())
