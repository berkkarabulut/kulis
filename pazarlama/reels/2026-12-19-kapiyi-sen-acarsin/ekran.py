import asyncio,json
from playwright.async_api import async_playwright
MET="Herkesin derdini dinliyorum ama benimkini soran yok. Bir kere de biri bana “sen nasılsın” desin istiyorum."
HIDE="""()=>{[...document.querySelectorAll('body *')].filter(x=>/Burcun her gün yeni/.test(x.textContent)&&x.children.length<6).forEach(x=>x.style.display='none')}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,locale='tr-TR',service_workers='block',is_mobile=True,has_touch=True)
    await ctx.add_init_script("try{localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_tema','koyu');localStorage.setItem('kulis_cerez','0');localStorage.setItem('arcana_consent','no')}catch(e){}")
    pg=await ctx.new_page()
    await pg.goto('http://localhost:8765/');await pg.wait_for_timeout(1800)
    await pg.evaluate("()=>{const b=document.querySelector('#ckNo');b&&b.click()}")
    await pg.evaluate("""()=>{state.me={n:"ayisigi",c:COLORS[4]||COLORS[0],s:signOf(8,14),g:"Kadın",age:"25-29",bio:"",b:{d:14,m:8,y:1998},ad:"A",soyad:"B",email:"a@ornek.com",provider:"email"};save();document.querySelector('#onb').hidden=true;render();seedDemo();}""")
    await pg.wait_for_timeout(1200)
    await pg.add_style_tag(content="textarea,input{caret-color:transparent!important} .toast,#toast,.ipb{display:none!important}")
    # A) itiraf yaz
    await pg.evaluate("()=>showConfess()");await pg.wait_for_timeout(700)
    await pg.evaluate(HIDE);await pg.wait_for_timeout(300)
    cuts=list(range(0,len(MET)+1))
    for i,k in enumerate(cuts):
      await pg.fill('#cfIn',MET[:k]);await pg.wait_for_timeout(15)
      await pg.screenshot(path=f'ty_{i:02d}.jpg',type='jpeg',quality=92)
    await pg.evaluate("()=>document.activeElement.blur()");await pg.wait_for_timeout(300)
    await pg.screenshot(path='ty_son.jpg',type='jpeg',quality=93)
    r=await pg.evaluate("()=>{const r=document.querySelector('#cfGo').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    meta={"ty":len(cuts),"paylas":r}
    await pg.evaluate("()=>closeSheet()");await pg.wait_for_timeout(500)
    # B) yorumlar
    await pg.evaluate("""(t)=>{state.myPosts.unshift({id:"mk1",u:"me",cat:"kimse",t,ago:"8 sa",r:{bende:146,saril:203,yok:12},cm:[
      {u:"sessizlimon",t:"Ben de hep dinleyen taraftayım. O yüzden buradan soruyorum: sen nasılsın? 🤍",ago:"7 sa"},
      {u:"kirmiziceket",t:"Güçlü arkadaş olmak çok yorucu. Seni çok iyi anladım.",ago:"5 sa"},
      {u:"gecekusu",t:"Bu itiraf resmen benim. İyi ki yazmışsın.",ago:"2 sa"}],today:true,day:dayKey(),ts:Date.now()-8*36e5});render();showPost("mk1")}""",MET)
    await pg.wait_for_timeout(900);await pg.evaluate(HIDE)
    await pg.screenshot(path='yorum.jpg',type='jpeg',quality=93)
    await pg.evaluate("()=>closeSheet()");await pg.wait_for_timeout(500)
    # C) mesaj istekleri
    await pg.evaluate("""(t)=>{const n=Date.now();state.requests=[
      {u:"mavimerdiven",first:"İtirafını okudum. Ben de hep dinleyen tarafım, anlıyorum seni. Sen nasılsın?",from:t,ts:n-20*6e4},
      {u:"yorgunkaptan",first:"slm",from:null,ts:n-95*6e4},
      {u:"eskiplak",first:"neden cevap vermiyosun",from:null,ts:n-3*36e5}];render();showIstekler()}""",MET)
    await pg.wait_for_timeout(900);await pg.evaluate(HIDE)
    await pg.screenshot(path='istek_liste.jpg',type='jpeg',quality=93)
    await pg.evaluate("()=>istekAc(state.requests[0])");await pg.wait_for_timeout(900);await pg.evaluate(HIDE)
    await pg.screenshot(path='istek_ac.jpg',type='jpeg',quality=93)
    r=await pg.evaluate("()=>{const r=document.querySelector('#istekKabul').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    meta["kabul"]=r
    r=await pg.evaluate("()=>{const r=document.querySelectorAll('.istek-li');return [...r].map(x=>{const b=x.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})}")
    await pg.evaluate("()=>document.querySelector('#istekKabul').click()");await pg.wait_for_timeout(1200);await pg.evaluate(HIDE)
    await pg.screenshot(path='sohbet.jpg',type='jpeg',quality=93)
    json.dump(meta,open('meta.json','w'));print(meta)
    await b.close()
asyncio.run(main())
