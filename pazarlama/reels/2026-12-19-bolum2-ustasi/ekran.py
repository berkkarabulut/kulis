# Bölüm 2'yi baz alan 3 videonun gerçek site ekranları (demo modu, koyu tema, 390x844 @3x).
# Kullanım: python3 ekran.py v1|v2|v3   (site http://localhost:8765'te açık olmalı)
import asyncio,json,sys,os,datetime
from playwright.async_api import async_playwright
V=sys.argv[1];OUT=f"/tmp/b2/{V}";os.makedirs(OUT,exist_ok=True)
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
      await shot(pg,"geldi",bb=bb)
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
      MET="Her gece aynı şarkıyı dinlemeden uyuyamıyorum. Kimse bilmiyor hangi şarkı olduğunu."
      await pg.evaluate("""(t)=>{state.myPosts.unshift({id:"mk1",u:"me",cat:"kimse",t,ago:"3 dk",r:{bende:38,saril:21,yok:2},cm:[
        {u:"mavimerdiven",t:"Söyleme. Tahmin edeyim.",ago:"şimdi"}],today:true,day:dayKey(),ts:Date.now()-3*6e4});render();showPost("mk1")}""",MET)
      await pg.wait_for_timeout(900);await pg.evaluate(HIDE);await shot(pg,"yorum")
      await pg.evaluate("()=>closeSheet()");await pg.wait_for_timeout(500)
      await pg.evaluate("""([t,ts])=>{state.requests=[{u:"mavimerdiven",first:"Üç tahmin hakkım var. Bilirsem bana da bir şarkı söylersin.",from:t,ts}];render();showIstekler()}""",[MET,ts(1,49)])
      await pg.wait_for_timeout(900);await pg.evaluate(HIDE);await shot(pg,"istek_liste",tap=await rect(pg,'.istek-li'))
      await pg.evaluate("()=>istekAc(state.requests[0])");await pg.wait_for_timeout(900);await pg.evaluate(HIDE)
      await shot(pg,"istek_ac",tap=await rect(pg,'#istekKabul'))
      await pg.evaluate("()=>document.querySelector('#istekKabul').click()");await pg.wait_for_timeout(1200)
      await pg.evaluate(f"()=>{{const c=state.chats[openIdx];c.msgs.forEach(m=>m.ts={ts(1,49)});drawChat()}}");await pg.evaluate(HIDE);await shot(pg,"sohbet")
      await chat_steps(pg,[("me","Bilemezsin ki 🙂",ts(1,50)),("them","1. Yabancı bir şarkı.",ts(1,50),1),
        ("me","Hayır.",ts(1,51)),("them","2. İçinde yağmur geçen bir şarkı.",ts(1,51),1),
        ("me","Sıcak…",ts(1,52)),("seen",ts(1,52)),("them","3. Bunu bildiğime eminim, söyleyeyim mi?",ts(1,53),2)])
    elif V=="v2":
      MET="Gece 3'te balkonda çay içiyorum. Şehir uyurken kendimi dinliyorum."
      await pg.evaluate("""(t)=>{showMatch({u:"mavimerdiven",t})}""",MET)
      await pg.wait_for_timeout(1500);await pg.evaluate("()=>document.querySelectorAll('.m-kalpler i').forEach(i=>{i.style.animation='none';i.style.opacity='.3';i.style.top=(20+Math.random()*60)+'%'})")
      await shot(pg,"eslesti",tap=await rect(pg,'#mGo1'))
      await pg.evaluate("""([t,ts])=>{document.querySelectorAll('.match-scrim').forEach(x=>x.remove());state.chats=[{u:"mavimerdiven",from:t,match:true,msgs:[],status:"open",unread:false}];openChat(0)}""",[MET,ts(3,4)])
      await pg.wait_for_timeout(900);await pg.evaluate(HIDE);await shot(pg,"sohbet")
      await chat_steps(pg,[("me","Ben de şu an balkondayım.",ts(3,4)),("them","Hangi şehir?",ts(3,5),1),
        ("me","Söylemem 🙂",ts(3,5)),("them","Peki gökyüzüne bak. Ay'ın sağındaki parlak yıldızı görüyor musun?",ts(3,6),1),
        ("me","Görüyorum.",ts(3,7)),("seen",ts(3,7)),("them","Ben de ona bakıyorum.",ts(3,7),1)])
    elif V=="v3":
      MET="Kimse sormuyor ama ben her akşam aynı saatte camdan bakıp bir günü daha bitirdim diyorum."
      gun=[("them","İtirafını okudum. Ben de her akşam aynı saatte camdayım.",ts(22,10,-6)),("me","Saat kaçta?",ts(22,12,-6)),("them","22:10. Yarın da bakarım.",ts(22,13,-6)),
           ("me","22:10. Ben de baktım 🙂",ts(22,10,-5)),("them","Bugün yağmur vardı bizde.",ts(22,11,-5)),
           ("them","Bugün nasıldı?",ts(22,10,-3)),("me","Yorucu. Ama 22:10'u bekledim.",ts(22,14,-3)),
           ("me","Bir haftadır aynı saatte konuşuyoruz farkında mısın?",ts(22,10,-1)),("them","Farkındayım. Hiç kaçırmadım.",ts(22,11,-1))]
      await pg.evaluate("""(t)=>{state.chats=[{u:"mavimerdiven",from:t,msgs:[],status:"open",unread:false}];openChat(0)}""",MET)
      await pg.wait_for_timeout(800)
      for i,(w,m,t) in enumerate(gun):
        await pg.evaluate("([w,t,ts])=>{const c=state.chats[openIdx];c.msgs.push({me:w==='me',t,ts});c.seenO=ts;drawChat()}",[w,m,t]);await pg.wait_for_timeout(120);await pg.evaluate(HIDE)
        await shot(pg,"gece",i=i)
      await chat_steps(pg,[("them","Yedinci akşam. Perdeyi açalım mı?",ts(22,10),1)])
      # gerçek perde isteği kartı (sitede canlıdaki markup'ın aynısı)
      await pg.evaluate("""()=>{const c=state.chats[openIdx];const box=document.querySelector('#msgs');const d=document.createElement('div');d.innerHTML=`<div class="perde-req"><div class="pr-t">${PERDE_IC} Perde isteği</div><div><b>mavimerdiven</b> seninle perdeyi açmak istiyor</div><small>Kabul edersen birbirinizin gerçek fotoğrafını görürsünüz.</small><div class="pr-b"><button class="btn line sm" id="prNo">Şimdi değil</button><button class="btn gold sm" id="prOk">Kabul et</button></div></div>`;box.appendChild(d.firstChild);box.scrollTop=box.scrollHeight;
        const h=document.querySelector('.chat-h');if(h&&!h.querySelector('.pd-pill')){const b=document.createElement('span');b.innerHTML=`<button class="pd-pill onda" id="pdB">${PERDE_IC}<span>Perde isteği</span></button>`;h.insertBefore(b.firstChild,h.querySelector('#cRep'))}}""")
      await pg.wait_for_timeout(300);await shot(pg,"perde",ok=await rect(pg,'#prOk'),no=await rect(pg,'#prNo'))
    json.dump(MAN,open(f"{OUT}/man.json","w"),ensure_ascii=False)
    print(V,len(MAN),"kare",err[:3])
    await b.close()
asyncio.run(main())
