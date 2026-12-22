# iPad + klavye çubuğu testi (22 Aralık 2026). Gerçek simülatörde uygulama kabuğunu açar, demo üyeyle gezer.
# Kullanım: python ipad.py <yeni.app> <eski.app> <çıktı klasörü>
import json, os, plistlib, re, shutil, subprocess, sys, time, urllib.request
from PIL import Image
YENI, ESKI, CIK = sys.argv[1:4]; os.makedirs(CIK, exist_ok=True); kalan = []; n = 0
sim = lambda *a, **k: subprocess.run(["xcrun", "simctl", *a], capture_output=True, text=True, **k)
def js(k):
    try: return json.loads(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8765/__calistir", k.encode()), timeout=30).read())
    except Exception as e: return "HATA " + str(e)
def kontrol(ad, ok, not_=""):
    global n; n += 1; print("✅" if ok else "❌", ad, not_, flush=True)
    if not ok: kalan.append(ad)
d = json.loads(sim("list", "devices", "available", "-j").stdout)["devices"]
def sec(kalip):
    l = [([int(x) for x in re.findall(r"\d+", k.split("iOS")[-1])], x["name"], x["udid"]) for k in d if "iOS" in k for x in d[k] if re.search(kalip, x["name"])]
    m = max(l); print("cihaz:", m, flush=True); return m[2]
TEL, PAD = sec(r"^iPhone 1[67] Pro$"), sec(r"^iPad Pro.*13|^iPad Pro.*12\.9")
def cek(U, ad):
    p = f"{CIK}/{ad}.png"; sim("io", U, "screenshot", p); return Image.open(p).convert("RGB")
def klavye(U, harici):
    # harici klavye ayarı Simulator uygulamasından okunuyor
    subprocess.run(["osascript", "-e", 'quit app "Simulator"'], capture_output=True); time.sleep(2)
    pl = os.path.expanduser("~/Library/Preferences/com.apple.iphonesimulator.plist")
    subprocess.run(["defaults", "write", "com.apple.iphonesimulator", "ConnectHardwareKeyboard", "-bool", "true" if harici else "false"])
    for c in (f"Delete :DevicePreferences:{U}:ConnectHardwareKeyboard", f"Add :DevicePreferences:{U}:ConnectHardwareKeyboard bool {'true' if harici else 'false'}"): subprocess.run(["/usr/libexec/PlistBuddy", "-c", c, pl], capture_output=True)
    subprocess.run(["killall", "cfprefsd"], capture_output=True)
    subprocess.run(["open", "-a", "Simulator", "--args", "-CurrentDeviceUDID", U]); time.sleep(12)
def ac(U, app, bid):
    for b in (Y, E): sim("terminate", U, b); sim("uninstall", U, b)
    sim("install", U, app); r = sim("launch", U, bid); print("açılış:", (r.stdout + r.stderr).strip()[-200:], flush=True)
    hazir = "return typeof misafirKayit==='function'&&typeof state!=='undefined'&&document.readyState==='complete'"
    for _ in range(60):
        if js(hazir) is True: break
        time.sleep(2)
    else: cek(U, "acilmadi"); kontrol("sayfa açıldı", False); return False
    js("localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_yenilik_gordu','2026-12-13');setTimeout(()=>location.reload(),50)"); time.sleep(6)
    for _ in range(40):
        if js(hazir) is True: break
        time.sleep(1.5)
    time.sleep(2)
    js("""document.querySelectorAll('#ckb').forEach(e=>e.remove());state.me={n:'testci',c:COLORS[1],s:signOf(5,12),g:'Erkek',age:'25-34',bio:'',b:{d:12,m:5,y:1996},ad:'Test',soyad:'Kişi',email:'t@ornek.com',provider:'email'};save();$('#onb').hidden=true;render();seedDemo();render()"""); time.sleep(1.5)
    print(js("return JSON.stringify({ua:navigator.userAgent.slice(-60),en:innerWidth,boy:innerHeight,sinif:document.documentElement.className})"), flush=True); return True
OLC = """const v=visualViewport,b=document.querySelector('.composer .box').getBoundingClientRect();return JSON.stringify({odak:document.activeElement.id,ih:innerHeight,ekran:(innerWidth>innerHeight*1.2&&screen.height>screen.width?screen.width:screen.height),vv:Math.round(v.height),off:Math.round(v.offsetTop),kutuUst:Math.round(b.top),kutuAlt:Math.round(b.bottom),cubuk:document.documentElement.classList.contains('cubuk-ustte')})"""
def sohbet(U, ad, harici):
    js("state.tab='mesajlar';render();openChat(0)"); time.sleep(1.5); cek(U, ad + "-sohbet")
    js("document.querySelector('#mIn').focus()"); time.sleep(3)
    for _ in range(3):  # klavye beklenen halde değilse Simulator menüsünden değiştir (Connect Hardware Keyboard, cmd+shift+K)
        ekranda = js("const a=window.__tam=(innerWidth>820&&innerWidth>innerHeight*1.2?Math.min(screen.width,screen.height):Math.max(screen.width,screen.height));return visualViewport.height<a*.82")
        if ekranda is not harici: break
        r = subprocess.run(["osascript", "-e", 'tell application "Simulator" to activate', "-e", "delay 1", "-e", 'tell application "System Events" to keystroke "k" using {command down, shift down}'], capture_output=True, text=True); print("  klavye değiştirildi", r.stderr.strip()[-160:], flush=True)
        time.sleep(3); js("document.querySelector('#mIn').blur()"); time.sleep(1); js("document.querySelector('#mIn').focus()"); time.sleep(3)
    js("document.querySelector('#mIn').value='';document.execCommand('insertText',false,'ne yazdigim gorunuyor')"); time.sleep(1.5)
    ham = js(OLC); cek(U, ad + "-yazarken")
    try: o = json.loads(ham)
    except Exception: kontrol(ad + ": ölçüm", False, str(ham)[:200]); return {"vv": 0, "ih": 0, "kutuAlt": 0, "cubuk": False}
    print("  ölçüm:", o, flush=True)
    kontrol(ad + ": yazı kutusu odakta", o["odak"] == "mIn"); kontrol(ad + ": kutu görünen alanda", o["kutuAlt"] <= o["vv"] + o["off"] + 1, f"{o['kutuAlt']} / {o['vv'] + o['off']}")
    kontrol(ad + (": ekran klavyesi yok (harici)" if harici else ": ekran klavyesi açık"), (o["vv"] > o["ekran"] * .82) == harici, f"{o['vv']}/{o['ekran']}")
    js("document.activeElement.blur();document.querySelector('#mIn').value='';closeChat()"); time.sleep(1.2); return o
def serit(U, ad):
    js("state.tab='akis';render();const s=document.createElement('style');s.id='isaret';s.textContent='#view{min-height:4000px}#view,#view *{background:#FF00FF!important;color:#FF00FF!important}';document.head.append(s);window.scrollTo(0,700)"); time.sleep(1.5)
    im = cek(U, ad + "-serit"); w, h = im.size; olcek = w / js("return innerWidth"); ust = h - js("return innerHeight") * olcek
    c = im.crop((0, 0, w, max(20, int(ust * .8) if ust > 10 else int(h * .015)))).resize((200, 60), Image.NEAREST)
    p = sum(1 for r, g, b in zip(*[iter(c.tobytes())] * 3) if r > g + 70 and b > g + 60 and r > 120)
    kontrol(ad + ": saat şeridi temiz", p == 0, str(p)); js("document.querySelector('#isaret').remove();window.scrollTo(0,0)")
def ust_renk(U, ad):
    # sayfa en üstteyken saatin arkası sayfanın rengiyle aynı mı
    for tema in ("acik", "koyu"):
        js(f"setTheme('{tema}');state.tab='mesajlar';render();window.scrollTo(0,0)"); time.sleep(1.6); im = cek(U, f"{ad}-ust-{tema}"); w, h = im.size
        a = im.getpixel((int(w * .42) if ad.startswith("ipad") else 30, int(h * .008))); beklenen = (241, 247, 245) if tema == "acik" else (11, 18, 32)
        kontrol(f"{ad}: üst bant {tema} temada sayfa renginde", all(abs(x - y) < 14 for x, y in zip(a, beklenen)), str(a))
    js("setTheme('sistem')"); time.sleep(.8)
def gez(U, ad):
    for t in ("akis", "kesfet", "mesajlar", "ben"): js(f"state.tab='{t}';render();window.scrollTo(0,0)"); time.sleep(1.2); cek(U, f"{ad}-{t}")
    kontrol(ad + ": yana kayma yok", js("return document.documentElement.scrollWidth<=innerWidth") is True)
Y, E = "com.kulistr.kenartest", "com.kulistr.kenartest.eski"
# 1) iPad: yeni sürüm, harici klavye, dik (kullanıcının durumu)
sim("boot", PAD); klavye(PAD, True); sim("bootstatus", PAD, "-b"); sim("ui", PAD, "appearance", "light")
if ac(PAD, YENI, Y):
    en = js("return innerWidth"); kontrol("iPad: tam ekran (telefon kutusu değil)", isinstance(en, (int, float)) and en > 900, str(en))
    gez(PAD, "ipad-dik"); ust_renk(PAD, "ipad-dik"); serit(PAD, "ipad-dik"); sohbet(PAD, "ipad-harici", True)
# 2) iPad: şu anki sürüm 1.0, harici klavye: kutu çubuğun üstünde mi (geçici çözüm)
if ac(PAD, ESKI, E):
    o = sohbet(PAD, "ipad-eski-harici", True); kontrol("eski sürüm: kutu çubuğun üstüne kalktı", o["cubuk"] and o["ih"] - o["kutuAlt"] >= 60, str(o["ih"] - o["kutuAlt"]))
# 3) iPad yatay: aynı uygulama sadece yatay açılacak şekilde
YATAY = "/tmp/yatay.app"; shutil.rmtree(YATAY, ignore_errors=True); shutil.copytree(YENI, YATAY, symlinks=True); ip = YATAY + "/Info.plist"; pl = plistlib.load(open(ip, "rb"))
pl["UISupportedInterfaceOrientations~ipad"] = ["UIInterfaceOrientationLandscapeLeft", "UIInterfaceOrientationLandscapeRight"]; pl["UIRequiresFullScreen"] = True; plistlib.dump(pl, open(ip, "wb"))
if ac(PAD, YATAY, Y):
    print("yatay mı:", js("return innerWidth+'x'+innerHeight")); gez(PAD, "ipad-yatay"); sohbet(PAD, "ipad-yatay-harici", True)
# 4) iPad: ekran klavyesi
klavye(PAD, False)
if ac(PAD, YENI, Y): sohbet(PAD, "ipad-ekran-klavyesi", False)
print("sayfa hataları:", js("return JSON.stringify(window.__hata.slice(0,8))"))
subprocess.run(["osascript", "-e", 'quit app "Simulator"'], capture_output=True); sim("shutdown", PAD)
# 5) iPhone: ekran klavyesi, çubuk yok; harici klavye
sim("boot", TEL); klavye(TEL, False); sim("bootstatus", TEL, "-b"); sim("ui", TEL, "appearance", "dark")
if ac(TEL, ESKI, E): eski = sohbet(TEL, "iphone-eski", False)
if ac(TEL, YENI, Y):
    yeni = sohbet(TEL, "iphone-yeni", False); kontrol("iPhone: çubuk kalktı, yer kazanıldı", yeni["vv"] - eski["vv"] >= 30 and eski["vv"] > 0, f"{eski['vv']} -> {yeni['vv']}")
    ust_renk(TEL, "iphone"); serit(TEL, "iphone"); js("state.me=null;$('#onb').hidden=false;startOnb()"); time.sleep(1.5); cek(TEL, "iphone-kayit")
print(f"{n - len(kalan)}/{n} geçti", "KALAN: " + ", ".join(kalan) if kalan else ""); sys.exit(1 if kalan else 0)
