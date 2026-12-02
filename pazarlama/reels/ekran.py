import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,locale='tr-TR',service_workers='block',is_mobile=True,has_touch=True)
    await ctx.add_init_script("try{localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_tema','koyu')}catch(e){}")
    pg=await ctx.new_page()
    await pg.goto('http://localhost:8799/');await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{const b=document.querySelector('#ckNo');b&&b.click()}")
    await pg.evaluate("""()=>{state.me={n:"gecekusu",c:COLORS[0],s:signOf(5,12),g:"Kadın",age:"25-29",bio:"",b:{d:12,m:5,y:1999},ad:"A",soyad:"B",email:"a@ornek.com",provider:"email"};save();document.querySelector('#onb').hidden=true;render();seedDemo();}""")
    await pg.wait_for_timeout(800)
    async def shot(name): 
      await pg.wait_for_timeout(500); await pg.screenshot(path=f'{name}.jpg',type='jpeg',quality=92)
    await pg.evaluate("()=>{state.tab='akis';render();scrollTo(0,0)}"); await shot('s_akis')
    await pg.evaluate("()=>{showConfess()}"); await pg.wait_for_timeout(300)
    await pg.fill('#cfIn','Bölümümü sevmiyorum ama babam üzülmesin diye kimseye söylemedim.'); await shot('s_itiraf')
    await pg.evaluate("()=>{try{closeSheet()}catch(e){};state.tab='kesfet';render();scrollTo(0,0)}"); await shot('s_kesfet')
    await pg.evaluate("()=>{state.tab='mesajlar';render();openChat(0)}"); await shot('s_sohbet')
    await pg.evaluate("()=>{closeChat();state.tab='ben';render();scrollTo(0,0)}"); await shot('s_profil')
    await b.close()
asyncio.run(main())
