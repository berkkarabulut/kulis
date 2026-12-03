import asyncio,base64
from playwright.async_api import async_playwright
ME='''()=>{state.me={n:"gecekusu",c:COLORS[0],s:signOf(5,12),g:"Kadın",age:"25-29",bio:"",b:{d:12,m:5,y:1999},ad:"A",soyad:"B",email:"a@ornek.com",provider:"email"};save();document.querySelector('#onb').hidden=true;render();seedDemo();}'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=3,locale='tr-TR',service_workers='block',is_mobile=True,has_touch=True)
    await ctx.add_init_script("try{localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_tema','koyu')}catch(e){}")
    pg=await ctx.new_page()
    # 1) linke gelen kişinin gördüğü soru sayfası
    await pg.goto('http://localhost:8799/?soru=gecekusu');await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{const b=document.querySelector('#ckNo');b&&b.click();if(!document.querySelector('#soruS')&&typeof soruSayfasi==='function')soruSayfasi()}")
    await pg.wait_for_timeout(500)
    if await pg.query_selector('#soruIn'):
      await pg.fill('#soruIn','Gizlice kimden hoşlanıyorsun? 👀')
    await pg.wait_for_timeout(300);await pg.screenshot(path='s_soru_sayfa.jpg',type='jpeg',quality=92)
    # 2) uygulamada gelen sorular
    pg2=await ctx.new_page();await pg2.goto('http://localhost:8799/');await pg2.wait_for_timeout(1500)
    await pg2.evaluate("()=>{const b=document.querySelector('#ckNo');b&&b.click()}")
    await pg2.evaluate(ME);await pg2.wait_for_timeout(600)
    await pg2.evaluate("""()=>{const n=Date.now();SORULAR=[
      {id:'a',t:'Gizlice kimden hoşlanıyorsun? 👀',ts:n-2*60e3},
      {id:'b',t:'Hiç birine söyleyemediğin bir duygun oldu mu?',ts:n-9*60e3},
      {id:'c',t:'En son ne zaman ağladın?',ts:n-26*60e3},
      {id:'d',t:'Benimle kahve içer miydin?',ts:n-58*60e3},
      {id:'e',t:'Seni en çok ne güldürür?',ts:n-2*3600e3}];showSorular()}""")
    await pg2.wait_for_timeout(600);await pg2.screenshot(path='s_sorular.jpg',type='jpeg',quality=92)
    # 3) hikâye görseli
    data=await pg2.evaluate("async()=>{const cv=await soruStory();return cv.toDataURL('image/jpeg',.92)}")
    open('s_story.jpg','wb').write(base64.b64decode(data.split(',')[1]))
    # 4) cevap yazma
    await pg2.evaluate("()=>{closeSheet();showConfess({q:'Benimle kahve içer miydin?'})}");await pg2.wait_for_timeout(500)
    ta=await pg2.query_selector('#cfIn')
    if ta: await pg2.fill('#cfIn','Önce bir burcunu söyle, sonra konuşuruz ☕')
    await pg2.wait_for_timeout(300);await pg2.screenshot(path='s_cevap.jpg',type='jpeg',quality=92)
    await b.close()
asyncio.run(main())
