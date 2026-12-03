import asyncio,sys
from playwright.async_api import async_playwright
TS=[float(x) for x in sys.argv[1].split(',')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':1080,'height':1920})
    await pg.goto('file:///tmp/reel/v2/reel.html');await pg.wait_for_timeout(800)
    for t in TS:
      await pg.evaluate(f'frame({t})');await pg.screenshot(path=f'k_{t}.jpg',type='jpeg',quality=85)
    await b.close()
asyncio.run(main())
