import asyncio,subprocess,sys,os
from playwright.async_api import async_playwright
FPS=30;DUR=52.0;N=int(sys.argv[2]);I=int(sys.argv[1])
tot=int(DUR*FPS);a=tot*I//N;b=tot*(I+1)//N
async def main():
  async with async_playwright() as p:
    br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=await br.new_page(viewport={'width':1080,'height':1920})
    await pg.goto('file:///tmp/mk/w/reel.html');await pg.wait_for_timeout(3000)
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',f'p{I}_tmp.mp4'],stdin=subprocess.PIPE)
    for k in range(a,b):
      await pg.evaluate(f'frame({k/FPS:.5f})')
      ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
    ff.stdin.close();r=ff.wait();await br.close()
    if r==0:os.rename(f'p{I}_tmp.mp4',f'p{I}.mp4')
asyncio.run(main())
