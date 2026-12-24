import asyncio,subprocess,sys,json
from playwright.async_api import async_playwright
I,N=int(sys.argv[1]),int(sys.argv[2]);FPS=30;D=json.load(open('p.json'))['dur'];tot=int(D*FPS);a=tot*I//N;b=tot*(I+1)//N
async def main():
  async with async_playwright() as p:
    br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=await br.new_page(viewport={'width':1080,'height':1920});await pg.goto('file:///tmp/r/reel.html');await pg.wait_for_timeout(2000)
    ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f image2pipe -framerate {FPS} -c:v mjpeg -i - -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p p{I}.mp4'.split(),stdin=subprocess.PIPE)
    for k in range(a,b):
      await pg.evaluate(f'frame({k/FPS:.5f})');ff.stdin.write(await pg.screenshot(type='jpeg',quality=93))
    ff.stdin.close();ff.wait();await br.close()
asyncio.run(main())
