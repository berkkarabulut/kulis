# iPhone simülatöründe saat şeridi ve klavye arkası testi (22 Aralık 2026).
# Sayfanın içine pembe işaret koyar: işaret saat şeridinde ya da klavyenin çevresinde görünürse sızıntı var demektir.
import subprocess, sys, time, json, urllib.request, os
from PIL import Image
U, CIK = sys.argv[1], sys.argv[2]; os.makedirs(CIK, exist_ok=True)
def js(k): return json.loads(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8765/__calistir", k.encode()), timeout=30).read())
def cek(ad):
    p = f"{CIK}/{ad}.png"; subprocess.run(["xcrun", "simctl", "io", U, "screenshot", p], check=True, capture_output=True); return Image.open(p).convert("RGB")
kalan = []; n = 0
def pembe(im, y0, y1):
    w, h = im.size; c = im.crop((0, int(h*y0), w, int(h*y1))).resize((200, 200), Image.NEAREST)
    return sum(1 for r, g, b in zip(*[iter(c.tobytes())]*3) if r > g + 70 and b > g + 60 and r > 120)
def bak(ad, bolgeler, bekle_sizma=False, sure=1.2):
    global n; time.sleep(sure); im = cek(ad); s = {k: pembe(im, *v) for k, v in bolgeler.items()}; n += 1
    ok = (max(s.values()) > 200) if bekle_sizma else (max(s.values()) == 0)
    print(("✅" if ok else "❌"), ad, s, flush=True)
    if not ok: kalan.append(ad)
for i in range(60):
    try:
        if js("return typeof misafirKayit==='function'&&typeof state!=='undefined'&&document.readyState==='complete'") is True: break
    except Exception: pass
    time.sleep(2)
else: print("SAYFA AÇILMADI"); cek("acilmadi"); sys.exit(1)
time.sleep(4)
print(js("return JSON.stringify({ios:IOS_UYG,sinif:document.documentElement.className,ih:innerHeight,vv:visualViewport.height,ust:!!document.querySelector('#ustOrt')})"))
UST = {"saat": (0, .055)}
cek("00-acilis")
# pembe işaret: bütün akış kartları
js("const s=document.createElement('style');s.id='isaret';s.textContent='#view{min-height:4000px}#view,#view *{background:#FF00FF!important;color:#FF00FF!important}';document.head.append(s);const c=document.querySelector('#ckb');if(c)c.remove();window.scrollTo(0,600)")
KAPAT = "const s=document.createElement('style');s.id='oncesi';s.textContent='#ustOrt,#altOrt{display:none!important}.shell,.nav{visibility:visible!important}';document.head.append(s)"
AC = "document.querySelector('#oncesi').remove()"
js(KAPAT); bak("01-oncesi-akis", UST, True); js(AC)
bak("02-akis", UST)
for y in (0, 1500, 2600, 300): js(f"window.scrollTo(0,{y})"); bak(f"03-kaydir-{y}", UST, sure=.5)
js("window.scrollTo(0,600);openSheet('<h2>Deneme</h2><p>Pencere</p><textarea id=\"dnm\" style=\"width:100%;height:90px\"></textarea><p>son</p>')")
bak("04-pencere", UST)
js("document.querySelector('#dnm').focus()"); bak("05-pencere-klavye", UST, sure=2.5)
js("document.activeElement.blur();closeSheet()"); time.sleep(1.5)
# zorlama: kaydır, pencere aç/kapat, kayarken çek. Kapak bir kere bile kaybolmamalı
for i in range(14):
    y = [600, 40, 1700, 900, 2500, 300, 1200][i % 7]
    if i % 3 == 0: js(f"window.scrollTo(0,{y});openSheet('<h2>Deneme</h2><p>Pencere</p>')"); bak(f"zor-{i:02}-pencere", UST, sure=.4 + (i % 4) * .4); js("closeSheet()"); time.sleep(.5)
    elif i % 3 == 1: js(f"window.scrollTo({{top:{y},behavior:'smooth'}})"); bak(f"zor-{i:02}-kayarken", UST, sure=.05)
    else: js(f"window.scrollTo(0,{y})"); bak(f"zor-{i:02}-kaydi", UST, sure=.2 + (i % 4) * .5)
js("window.scrollTo(0,600);const d=document.querySelector('#msfDuvar');if(d)d.remove();showYenilikler(true)"); bak("neler-yeni", UST); js("ynkKapat('x')"); time.sleep(.6)
for sec, ad in (("cf-scrim", "soru"), ("md-on", "foto"), ("hk-v", "hikaye")):
    js(f"const d=document.createElement('div');d.className='{sec}';d.id='dnmKat';document.body.append(d)"); bak("kat-" + ad, UST, sure=.8); js("document.querySelector('#dnmKat').remove()")
js("window.scrollTo(0,600);misafirKayit()"); bak("06-kayit", {**UST, "geri kalan": (.055, 1)}, sure=2)
js("const k=document.querySelector('#kim');if(k)k.focus();return !!k"); bak("07-kayit-klavye", {**UST, "geri kalan": (.055, 1)}, sure=2.5)
print("klavye:", js("return JSON.stringify({ih:innerHeight,vv:visualViewport.height,off:visualViewport.offsetTop,onb:document.querySelector('#onb').getBoundingClientRect().height,odak:document.activeElement.id})"))
YER = """const v=visualViewport,ic=s=>{const e=document.querySelector(s);if(!e)return s+' yok';const r=e.getBoundingClientRect(),ust=v.offsetTop,alt=ust+v.height;return r.top>=ust-1&&r.bottom<=alt+1?true:s+' '+Math.round(r.top)+'-'+Math.round(r.bottom)+' / '+Math.round(ust)+'-'+Math.round(alt)};return ['#msfGeri','#obN','#%s'].map(ic)"""
y = js(YER % "kim"); print("klavye açıkken kapat, Kod gönder, kutu ekranda:", y)
if y != [True, True, True]: kalan.append("kayıtta klavye açıkken buton ekran dışı")
js(KAPAT); bak("08-oncesi-kayit-klavye", UST, True); js(AC)
js("document.activeElement.blur()"); time.sleep(1.5)
if js("return document.querySelector('#onb').style.height") != "": kalan.append("klavye kapanınca kayıt ekranı küçük kaldı")
bak("09-kayit-klavye-kapandi", {**UST, "geri kalan": (.055, 1)})
js("const x=document.querySelector('#msfGeri');if(x)x.click();return !!x"); time.sleep(1.5)
print("kapandı:", js("return document.querySelector('#onb').hidden+' akış görünür: '+getComputedStyle(document.querySelector('.shell')).visibility"))
if js("return getComputedStyle(document.querySelector('.shell')).visibility") != "visible": kalan.append("kayıttan dönünce akış gizli kaldı")
js("window.scrollTo(0,900)"); bak("10-kayittan-donus", UST)
# sohbet ekranı: gerçek pencere, içine yazı kutusu
js("const c=document.querySelector('#chat');c.classList.add('open');document.documentElement.classList.add('sohbet-acik');document.querySelector('#chatIn').innerHTML='<div class=\"chat-h\"><b>Deneme</b></div><div id=\"msgs\" class=\"msgs\" style=\"flex:1\"></div><div class=\"composer\"><textarea id=\"dm2\" rows=\"1\" style=\"width:100%\"></textarea></div>'")
bak("11-sohbet", {**UST, "geri kalan": (.055, 1)})
js("document.querySelector('#dm2').focus()"); bak("12-sohbet-klavye", {**UST, "geri kalan": (.055, 1)}, sure=2.5)
js("document.activeElement.blur();document.querySelector('#chat').classList.remove('open');document.documentElement.classList.remove('sohbet-acik','klavye-acik');document.querySelector('#chatIn').innerHTML=''"); time.sleep(1)
js("document.documentElement.setAttribute('data-theme','light');window.scrollTo(0,900)"); bak("13-acik-tema", UST)
js("document.querySelector('#isaret').remove()")
# saat okunuyor mu: telefonun modu x Kulis teması x ekran (22 Aralık 2026, Berk sordu)
def saat(ad):
    global n; time.sleep(1.8); im = cek(ad); w, h = im.size; c = im.crop((int(w*.12), int(h*.024), int(w*.29), int(h*.052))); px = list(zip(*[iter(c.tobytes())]*3)); n += 1
    par = lambda p: sum(k*((v/12.92) if v <= .03928 else ((v+.055)/1.055)**2.4) for k, v in zip((.2126, .7152, .0722), (x/255 for x in p)))
    from collections import Counter
    zemin = Counter(px).most_common(1)[0][0]; L = par(zemin); oran = max((max(L, par(p))+.05)/(min(L, par(p))+.05) for p in set(px))
    ok = oran >= 4.5; print("✅" if ok else "❌", ad, "zemin", zemin, "karşıtlık %.1f" % oran, flush=True)
    if not ok: kalan.append(ad)
for tel in ("dark", "light"):
    subprocess.run(["xcrun", "simctl", "ui", U, "appearance", tel], check=True); time.sleep(2)
    for tema in ("acik", "koyu", "sistem"):
        k = f"saat-telefon_{'koyu' if tel == 'dark' else 'acik'}-kulis_{tema}"
        js(f"setTheme('{tema}');window.scrollTo(0,900)"); saat(k + "-akis")
        js("window.openSheet('<h2>Deneme</h2><p>Pencere</p>')"); saat(k + "-pencere"); js("closeSheet()"); time.sleep(.6)
        js("misafirKayit(false)"); saat(k + "-kayit"); js("document.activeElement&&document.activeElement.blur();const x=document.querySelector('#msfGeri');if(x)x.click()"); time.sleep(1.2)
subprocess.run(["xcrun", "simctl", "ui", U, "appearance", "dark"], check=True); js("setTheme('sistem')"); time.sleep(2)
js("document.documentElement.removeAttribute('data-theme');window.scrollTo(0,350)"); time.sleep(1); cek("14-gercek-akis")
js("misafirKayit(false)"); time.sleep(2); cek("15-gercek-kayit"); js("const k=document.querySelector('#kim');k&&k.focus()"); time.sleep(2.5); cek("16-gercek-kayit-klavye")
js("document.activeElement.blur()"); time.sleep(1)
# kod yazma adımı
js("ob.kim='deneme@ornek.com';ob.step=0;document.querySelector('#kim').value='deneme@ornek.com';document.querySelector('#kim').dispatchEvent(new Event('input',{bubbles:true}));window.KDB=Object.assign(window.KDB||{},{kodGonder:async()=>({ref:'a'.repeat(40),hedef:'deneme@ornek.com',sure:600})});document.querySelector('#obN').click()"); time.sleep(3)
js("const k=document.querySelector('#epIn');k&&k.focus()"); time.sleep(2.5); cek("17-kod-klavye")
y = js(YER % "epIn"); print("kod adımı:", y, js("const v=visualViewport,o=document.querySelector('#onb');return JSON.stringify({vv:v.height,off:v.offsetTop,ih:innerHeight,sy:scrollY,top:o.style.top,boy:o.style.height})")); cek("18-kod-klavye-olcum")
if y != [True, True, True]: kalan.append("kod adımında klavye açıkken buton ekran dışı")
print("sayfa hataları:", js("return JSON.stringify(window.__hata.slice(0,8))"))
print(f"{n-len(kalan)}/{n} geçti", "KALAN: " + ", ".join(kalan) if kalan else ""); sys.exit(1 if kalan else 0)
