import asyncio
from playwright.async_api import async_playwright
I=dict(itiraf='<path d="M4 20l1-4.6L15.8 4.6a2.2 2.2 0 0 1 3.1 0l.5.5a2.2 2.2 0 0 1 0 3.1L8.6 19z"/><path d="M13.6 6.8l3.6 3.6"/>',
eslesme='<path d="M12 20s-7.2-4.4-7.2-10A4.1 4.1 0 0 1 12 7.4 4.1 4.1 0 0 1 19.2 10c0 5.6-7.2 10-7.2 10z"/>',
perde='<path d="M3 3.5h18"/><path d="M5 3.500v15.500c2.700 0 4.300-2.200 4.300-5.600V3.500"/><path d="M19 3.500v15.500c-2.700 0-4.300-2.200-4.300-5.600V3.500"/>',
oyun='<path d="M7 7h10a4 4 0 0 1 4 4l.6 5a2.500 2.500 0 0 1-4.400 1.800L15.500 16h-7l-1.700 1.800A2.500 2.500 0 0 1 2.400 16L3 11a4 4 0 0 1 4-4z"/><path d="M8 10v3M6.500 11.500h3"/><circle cx="15.800" cy="10.500" r=".5" fill="currentColor"/><circle cx="17.500" cy="12.500" r=".5" fill="currentColor"/>',
bildirim='<path d="M6 9a6 6 0 0 1 12 0c0 6 2.500 7.500 2.500 7.500h-17S6 15 6 9z"/><path d="M10 20a2 2 0 0 0 4 0"/>')
R=dict(itiraf="255,138,101",eslesme="255,107,138",perde="214,70,84",oyun="180,140,255",bildirim="232,194,122")
Y=dict(itiraf="#FFC4AE",eslesme="#FFBACB",perde="#FFB3B8",oyun="#E0D0FF",bildirim="#FFE6B0")
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=await b.new_page(viewport={'width':192,'height':192})
    for k in I:
      await pg.set_content(f'<body style="margin:0;width:192px;height:192px;display:grid;place-items:center;color:{Y[k]};background:radial-gradient(circle at 42% 34%,rgba({R[k]},.5),#121a2c 78%)"><svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{I[k]}</svg>')
      await pg.screenshot(path=f'/home/claude/kulis/icons/hikaye/{k}3_k.jpg',type='jpeg',quality=90)
    await b.close()
asyncio.run(main())
