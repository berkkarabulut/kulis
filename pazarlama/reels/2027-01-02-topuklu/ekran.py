# Bölüm 2'yi baz alan 3 videonun gerçek site ekranları (demo modu, koyu tema, 390x844 @3x).
# Kullanım: python3 ekran.py v1|v2|v3   (site http://localhost:8765'te açık olmalı)
import asyncio,json,sys,os,datetime
from playwright.async_api import async_playwright
V=sys.argv[1];OUT=f"/home/claude/is/topuk/{V}";os.makedirs(OUT,exist_ok=True)
HIDE="""()=>{[...document.querySelectorAll('body *')].filter(x=>/Burcun her gün yeni/.test(x.textContent)&&x.children.length<6).forEach(x=>x.style.display='none')}"""
def ts(h,m,gun=0):
  d=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=3))).replace(hour=h,minute=m,second=0,microsecond=0)+datetime.timedelta(days=gun)
  return int(d.timestamp()*1000)
MAN=[];N=[0]
async def shot(pg,kind,**kw):
  f=f"{OUT}/f{N[0]:03d}.jpg";N[0]+=1
  await pg.screenshot(path=f,type='jpeg',quality=90);MAN.append({"f":os.path.basename(f),"k":kind,**kw});return f
async def rect(pg,sel):
  return await pg.evaluate(f"()=>{{const e=document.querySelector('{sel}');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}}")
async def kutu(pg,sel=None,metin=None):
  return await pg.evaluate("""([sel,m])=>{let e=null;if(sel)e=document.querySelector(sel);else{const a=[...document.querySelectorAll('body *')].filter(x=>x.offsetParent&&x.textContent.trim().startsWith(m));e=a[a.length-1];
      for(let i=0;i<3&&e&&e.parentElement;i++){const p=e.parentElement;if(p.getBoundingClientRect().height<170)e=p;else break}}
    if(!e)return null;const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}""",[sel,metin])
async def chat_steps(pg,steps):
  # steps: ("me",metin,ts) | ("them",metin,ts,[yazıyor kesik]) | ("seen",ts) | ("js",kod,etiket)
  for s in steps:
    if s[0]=="me":
      t=s[1]
      for k in range(1,len(t)+1):
        await pg.evaluate("(v)=>{const i=document.querySelector('#mIn');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));const g=document.querySelector('#mGo');if(g)g.disabled=!v.trim()}",t[:k])
        await shot(pg,"yaz",ch=k)
      go=await rect(pg,'#mGo')
      await pg.evaluate("([t,ts])=>{const c=state.chats[openIdx];c.msgs.push({me:true,t,ts});drawChat();const i=document.querySelector('#mIn');if(i){i.value='';const g=document.querySelector('#mGo');if(g)g.disabled=true}}",[t,s[2]]);await pg.wait_for_timeout(120)
      await shot(pg,"gonder",go=go)
    elif s[0]=="them":
      for _ in range(s[3] if len(s)>3 else 1):
        await pg.evaluate("()=>{const c=state.chats[openIdx];c.typing=true;drawChat()}");await pg.wait_for_timeout(120)
        await shot(pg,"yaziyor")
        await pg.evaluate("()=>{const c=state.chats[openIdx];c.typing=false;drawChat()}");await pg.wait_for_timeout(80)
        await shot(pg,"durdu")
      await pg.evaluate("([t,ts])=>{const c=state.chats[openIdx];c.typing=false;c.msgs.push({me:false,t,ts});c.seenO=ts;drawChat()}",[s[1],s[2]]);await pg.wait_for_timeout(120)
      bb=await pg.evaluate("()=>{const a=[...document.querySelectorAll('#msgs .m.them')];const r=a[a.length-1].getBoundingClientRect();return [r.x,r.y,r.width,r.height]}")
      await shot(pg,"geldi",bb=bb,t=s[1])
    elif s[0]=="ikisi":
      t=s[1]
      for k in range(1,len(t)+1):
        await pg.evaluate("(v)=>{const i=document.querySelector('#mIn');i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));const g=document.querySelector('#mGo');if(g)g.disabled=!v.trim()}",t[:k])
        await shot(pg,"yaz",ch=k)
      go=await rect(pg,'#mGo')
      await pg.evaluate("([t,u,ts])=>{const c=state.chats[openIdx];c.msgs.push({me:true,t,ts});c.msgs.push({me:false,t:u,ts:ts+1000});c.seenO=ts+2000;drawChat();const i=document.querySelector('#mIn');if(i){i.value='';document.querySelector('#mGo').disabled=true}}",[t,s[3],s[2]]);await pg.wait_for_timeout(150)
      await shot(pg,"ikisi",go=go)
    elif s[0]=="seen":
      await pg.evaluate("(ts)=>{const c=state.chats[openIdx];c.seenO=ts;drawChat()}",s[1]);await pg.wait_for_timeout(120)
      await shot(pg,"goruldu")
    elif s[0]=="js":
      await pg.evaluate(s[1]);await pg.wait_for_timeout(300);await pg.evaluate(HIDE)
      await shot(pg,s[2])

async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,locale='tr-TR',timezone_id='Europe/Istanbul',service_workers='block',is_mobile=True,has_touch=True)
    await ctx.add_init_script("try{localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_tema','koyu');localStorage.setItem('kulis_cerez','0');localStorage.setItem('arcana_consent','no')}catch(e){}")
    pg=await ctx.new_page()
    err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    await pg.goto('http://localhost:8765/');await pg.wait_for_timeout(1800)
    await pg.evaluate("()=>{const b=document.querySelector('#ckNo');b&&b.click()}")
    await pg.evaluate("""()=>{state.me={n:"ayisigi",c:COLORS[4]||COLORS[0],s:signOf(5,5),g:"Kadın",age:"25-29",bio:"",b:{d:14,m:8,y:1998},ad:"A",soyad:"B",email:"a@ornek.com",provider:"email"};save();document.querySelector('#onb').hidden=true;render();seedDemo();
      state.chats=[];state.requests=[];
      mesajOkunduMu=function(c,ts){return !!(c&&c.seenO&&ts&&c.seenO>=ts)};}""")
    await pg.wait_for_timeout(1000)
    await pg.add_style_tag(content="textarea,input{caret-color:transparent!important} .toast,#toast,.ipb,.ipucu,.g-ipucu,.sohbet-ipucu{display:none!important} .typing i{animation:none!important;opacity:.85}")
    if V=="v1":
      MET="Üst komşum her gece 2'de evde topukluyla yürüyor. Bir yıldır yüzünü görmedim, adımlarından tanıyorum."
      await pg.evaluate("""()=>{U.sessizadim={...U.mavimerdiven,n:"sessizadim",g:"Kadın"}}""")
      await pg.evaluate("""(t)=>{state.myPosts.unshift({id:"mk1",u:"me",cat:"kimse",t,ago:"12 dk",r:{bende:41,saril:9,yok:6},cm:[
        {u:"sessizadim",t:"ben de her gece 2'de topukluyla yürüyorum 😅",ago:"şimdi"}],today:true,day:dayKey(),ts:Date.now()-12*6e4});render();showPost("mk1")}""",MET)
      await pg.wait_for_timeout(900);await pg.evaluate(HIDE);await shot(pg,"yorum",kutu=await kutu(pg,metin=MET[:24]))
      await pg.evaluate("()=>closeSheet()");await pg.wait_for_timeout(500)
      await pg.evaluate("""([t,ts])=>{state.chats=[{u:"sessizadim",from:t,msgs:[],status:"open",unread:false}];openChat(0)}""",[MET,ts(2,4)])
      await pg.wait_for_timeout(900);await pg.evaluate(HIDE);await shot(pg,"sohbet",kutu=await kutu(pg,".origin"))
      await chat_steps(pg,[("me","gece 2'de niye topuklu giyiyosun",ts(2,5)),("them","düğün var alıştırma yapıyorum",ts(2,5),1),
        ("me","bizimki 1 yıldır yapıyo",ts(2,6)),("them","ne düğünmüş be 😂",ts(2,6),1),
        ("me","yere iki kere vursana",ts(2,7)),("seen",ts(2,7)),("them","niye",ts(2,7),1),("me","vur sen",ts(2,8)),("seen",ts(2,8)),
        ("js","()=>{const c=state.chats[openIdx];c.typing=false;drawChat()}","bekle"),
        ("me","yok artık",ts(2,9)),("them","noldu",ts(2,9),1),("me","şimdi sen dinle",ts(2,9)),("seen",ts(2,9)),
        ("them","HAYIR",ts(2,10),2),("them","sen benim alt komşum musun",ts(2,10),1),
        ("me","memnun oldum 😄",ts(2,11)),
        ("them","yarın asansörde görürsek tanımıyoruz",ts(2,12),1),("me","terlikle gel ama",ts(2,12)),("seen",ts(2,12))])
    json.dump(MAN,open(f"{OUT}/man.json","w"),ensure_ascii=False)
    print(V,len(MAN),"kare",err[:3])
    await b.close()
asyncio.run(main())
