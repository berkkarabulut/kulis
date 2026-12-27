import asyncio,subprocess,sys,json
from playwright.async_api import async_playwright
I,N=int(sys.argv[1]),int(sys.argv[2]);FPS=30;D=json.load(open('p.json'))['dur'];tot=int(D*FPS);a=tot*I//N;b=tot*(I+1)//N
async def main():
  async with async_playwright() as p:
    br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=await br.new_page(viewport={'width':1080,'height':1920},device_scale_factor=2);await pg.goto('file:///home/claude/is/mars/reel.html');await pg.wait_for_timeout(2000)
    ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f image2pipe -framerate {FPS} -c:v mjpeg -i - -vf scale=1080:1920:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p -c:v libx264 -preset faster -crf 13 -maxrate 4600k -bufsize 10M -aq-mode 3 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv p{I}.mp4'.split(),stdin=subprocess.PIPE)
    for k in range(a,b):
      await pg.evaluate(f'frame({k/FPS:.5f})');ff.stdin.write(await pg.screenshot(type='jpeg',quality=96))
    ff.stdin.close();ff.wait();await br.close()
asyncio.run(main())
