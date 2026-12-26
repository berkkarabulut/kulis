import asyncio,subprocess,sys,json,os,time
from playwright.async_api import async_playwright
I,N=int(sys.argv[1]),int(sys.argv[2]);FPS=25;D=json.load(open('/tmp/r/p.json'))['son'];tot=int(D*FPS)
A,B=(float(sys.argv[3])*FPS,float(sys.argv[4])*FPS) if len(sys.argv)>4 else (0,tot);A,B=int(A),int(min(B,tot));a=A+(B-A)*I//N;b=A+(B-A)*(I+1)//N
async def main():
  async with async_playwright() as p:
    br=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=await br.new_page(viewport={'width':1080,'height':1920});await pg.goto('file:///tmp/r/reel.html');await pg.evaluate('document.fonts.ready');await pg.wait_for_timeout(900)
    o=f'/tmp/r/p{I}.gecici.mp4'
    ff=subprocess.Popen(f'ffmpeg -y -loglevel error -f image2pipe -framerate {FPS} -c:v mjpeg -i - -vf scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p -c:v libx264 -preset veryfast -crf 12 -g 50 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv {o}'.split(),stdin=subprocess.PIPE)
    s=time.time()
    for k in range(a,b):
      t=k/FPS+.0005
      await pg.evaluate(f'hazirla({t}).then(()=>{{frame({t});return new Promise(r=>requestAnimationFrame(()=>r(1)))}})');ff.stdin.write(await pg.screenshot(type='jpeg',quality=95))
      if (k-a)%100==0:print(I,k-a,b-a,round(time.time()-s),flush=True)
    ff.stdin.close();ff.wait();await br.close()
    if ff.returncode==0:os.rename(o,f'/tmp/r/p{I}.mp4')
asyncio.run(main())
