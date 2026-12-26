import asyncio
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files']);g=await b.new_page(viewport={'width':3200,'height':1320})
    await g.goto('file:///home/claude/kulis/pazarlama/reels/2026-12-25-doktor/gazete.html');await g.wait_for_timeout(1200)
    for i in range(3):await g.locator(f'#g{i}').screenshot(path=f'/tmp/d/g{i}.png')
    await g.screenshot(path='/tmp/d/gz.jpg',type='jpeg',quality=80,scale='css');await b.close()
asyncio.run(m())
