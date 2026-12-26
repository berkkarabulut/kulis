import asyncio,json
from playwright.async_api import async_playwright
Y=['','birinden<br>hoşlanıyormuş','konuşu-<br>yorlarmış','sevgili<br>olmuşlar','salon<br>tutulmuş','evlenmişler,<br>bize haber<br>yok','ikiz<br>bekliyorlarmış','adam<br>Almanya’ya<br>kaçmış','boşanı-<br>yorlarmış','ikizler<br>kimde<br>kalacak?']
Y[2]='bayağı<br>konuşuyorlarmış';Y[8]='şimdi de<br>boşanıyorlarmış'
P={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8],7:[0,2,3,4,5,6,8],8:[0,1,2,3,5,6,7,8],9:list(range(9))}
F="@font-face{font-family:A;src:url(file:///usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf)}*{margin:0;box-sizing:border-box}"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=await b.new_page(viewport={'width':1024,'height':1766})
    open('t.html','w').write('<html><meta charset=utf-8></html>');await pg.goto('file:///home/claude/is/sahne/t.html')
    for i in range(1,10):
      g=''.join(f'<i style="left:{512+(k%3-1)*225-62}px;top:{1340+(k//3-1)*190-62}px"></i>' for k in P[i])
      await pg.set_content(f'<style>{F}body{{background:#fff;width:1024px;height:1766px}}i{{position:absolute;width:124px;height:124px;border-radius:50%;background:radial-gradient(circle at 50% 62%,#000 0 55%,#000 100%);box-shadow:0 5px 0 #fff}}</style>{g}<div style="position:absolute;left:90px;right:90px;top:1010px;height:12px;border-radius:6px;background:#777"></div>')
      await pg.screenshot(path=f'pip{i}.png')
      await pg.set_content(f'<style>{F}body{{background:#fff;width:1024px;height:1766px}}#t{{position:absolute;left:0;width:1024px;top:50px;height:930px;display:grid;place-items:center;text-align:center;font:400 300px/1.13 A;letter-spacing:.005em}}</style><div id=t><span>{Y[i]}</span></div>')
      s=await pg.evaluate("async()=>{await document.fonts.load('300px A','ş');await document.fonts.ready;const s=document.querySelector('span'),t=document.querySelector('#t');let f=400;do{f-=4;t.style.fontSize=f+'px'}while(s.offsetWidth>930||s.offsetHeight>905);return f}")
      print(i,s);await pg.screenshot(path=f'yaz{i}.png')
    # telefon
    pg=await b.new_page(viewport={'width':480,'height':1000},device_scale_factor=2)
    for k in range(3):
      ek={0:'',1:'<div class="m o" style="padding:22px 26px"><u></u><u></u><u></u></div>',2:'<div class="m o" style="font-size:62px">söz 🤐</div>'}[k]
      await pg.set_content(f'''<meta charset=utf-8><style>*{{margin:0;box-sizing:border-box}}body{{width:480px;height:1000px;background:#000;font-family:"DM Sans","Noto Color Emoji"}}#s{{position:absolute;inset:14px;border-radius:54px;overflow:hidden;background:linear-gradient(#241226,#160b1a);color:#fff}}
#h{{height:150px;padding:62px 24px 0;display:flex;gap:16px;align-items:center;background:#ffffff12;font-weight:700;font-size:33px}}#h b{{width:62px;height:62px;border-radius:50%;background:linear-gradient(140deg,#ffb37e,#e25c7e);display:grid;place-items:center;font-size:32px}}
#c{{position:absolute;left:18px;right:18px;top:190px;display:flex;flex-direction:column;gap:14px}}.m{{padding:18px 26px 20px;border-radius:34px;font-size:46px;line-height:1.16;font-weight:700;max-width:400px}}.b{{align-self:flex-end;background:#f0744f;border-bottom-right-radius:10px}}.o{{align-self:flex-start;background:#4a3350;border-bottom-left-radius:10px}}u{{display:inline-block;width:18px;height:18px;border-radius:50%;background:#fff;opacity:.6;margin:0 6px}}</style><div id=s><div id=h><b>B</b><div>Buse <span style="font-weight:500;opacity:.7;font-size:27px"><br>{"yazıyor…" if k==1 else "çevrimiçi"}</span></div></div><div id=c><div class="m b">kimseye söyleme ama</div><div class="m b">birinden hoşlanıyorum</div>{ek}</div></div>''')
      await pg.wait_for_timeout(200);await pg.screenshot(path=f'tel{k}.png')
    await b.close()
asyncio.run(main())
