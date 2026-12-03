import asyncio,subprocess,os,sys
from playwright.async_api import async_playwright
SC=[(0,3.8710),(3.8710,7.7419),(7.7419,13.5484),(13.5484,19.3548),(19.3548,25.1613),(25.1613,34.5)]
FPS=30
only=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 else range(len(SC))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':1080,'height':1920})
    await pg.goto('file:///tmp/reel/v2/reel.html');await pg.wait_for_timeout(800)
    for i in only:
      a,z=SC[i];n=round((z-a)*FPS);tmp=f'/tmp/reel/v2/sahne{i}.tmp.mp4'
      ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r',str(FPS),tmp],stdin=subprocess.PIPE)
      for k in range(n):
        t=a+k/FPS
        await pg.evaluate(f'frame({t:.4f})')
        ff.stdin.write(await pg.screenshot(type='jpeg',quality=92))
      ff.stdin.close();rc=ff.wait()
      if rc==0: os.replace(tmp,f'/tmp/reel/v2/sahne{i}.mp4');print('sahne',i,'ok',n)
      else: print('sahne',i,'HATA')
    await b.close()
asyncio.run(main())
