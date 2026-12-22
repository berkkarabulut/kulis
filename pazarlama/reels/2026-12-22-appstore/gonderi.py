import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':1080,'height':1350},device_scale_factor=2);await pg.goto('file:///tmp/b3/post/gonderi.html');await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/b3/post/gonderi.png');await b.close()
asyncio.run(main())
