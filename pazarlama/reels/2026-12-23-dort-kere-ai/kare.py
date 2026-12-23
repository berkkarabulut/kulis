# Kontrol kareleri: python3 kare.py v1 1.5,7,20  -> /tmp/b3/v1/k_<t>.jpg (Instagram güvenli alanı kırmızıyla)
import asyncio,sys
from playwright.async_api import async_playwright
V=sys.argv[1];ts=[float(x) for x in sys.argv[2].split(',')];D=f"/tmp/b3/{V}"
GUV="""()=>{const d=document.createElement('div');d.id='guv';d.innerHTML='<div style="position:absolute;left:0;top:0;width:1080px;height:320px;background:rgba(255,0,0,.22)"></div><div style="position:absolute;left:0;top:1520px;width:1080px;height:400px;background:rgba(255,0,0,.22)"></div><div style="position:absolute;left:860px;top:1050px;width:220px;height:650px;background:rgba(255,0,0,.22)"></div><div style="position:absolute;left:0;top:0;width:110px;height:1920px;background:rgba(255,0,0,.12)"></div><div style="position:absolute;left:970px;top:0;width:110px;height:1920px;background:rgba(255,0,0,.12)"></div>';d.style.cssText='position:absolute;inset:0;z-index:99;pointer-events:none';document.body.appendChild(d)}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':1080,'height':1920});err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    await pg.goto(f'file://{D}/reel.html');await pg.wait_for_timeout(2500);await pg.evaluate(GUV)
    for t in ts:
      await pg.evaluate(f'hazirla({t}).then(()=>frame({t}))');await pg.wait_for_timeout(200);await pg.screenshot(path=f'{D}/k_{t}.jpg',type='jpeg',quality=75)
    print(err);await b.close()
asyncio.run(main())
