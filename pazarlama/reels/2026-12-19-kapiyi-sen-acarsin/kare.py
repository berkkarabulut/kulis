import asyncio,sys
from playwright.async_api import async_playwright
ts=[float(x) for x in sys.argv[1].split(',')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':1080,'height':1920})
    err=[];pg.on('pageerror',lambda e:err.append(str(e)))
    await pg.goto('file:///tmp/mk/w/reel.html');await pg.wait_for_timeout(2500)
    for t in ts:
      await pg.evaluate(f'frame({t})');await pg.wait_for_timeout(150)
      await pg.screenshot(path=f'k_{t}.jpg',type='jpeg',quality=80)
    print(err);await b.close()
asyncio.run(main())
