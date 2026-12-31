# Kulis FM telefon kilitliyken çalıyor mu (gerçek Android emülatörü, mağaza paketinin aynısı). Kullanım: radyo-kilit.py paket.apk çıkış-klasörü
import subprocess, sys, time, io, re
from PIL import Image
apk, cikis = sys.argv[1], sys.argv[2]; subprocess.run(["mkdir", "-p", cikis]); hata = 0; P = "com.kulistr.app"
def adb(*a, ikili=False):
    r = subprocess.run(["adb", *a], capture_output=True, timeout=120); return r.stdout if ikili else r.stdout.decode("utf8", "ignore")
def cek(ad):
    try: im = Image.open(io.BytesIO(adb("exec-out", "screencap", "-p", ikili=True))).convert("RGB"); im.load()
    except Exception: return "yok"
    im.save(f"{cikis}/{ad}.png"); w, h = im.size; r, g, b = im.getpixel((w // 2, h // 2))
    for ad_, ok in (("beyaz", min(r, g, b) > 200), ("sari", r > 170 and g > 170 and b < 90), ("mor", r > 130 and b > 130 and g < 90), ("yesil", g > 120 and r < 90 and b < 90), ("mavi", b > 150 and r < 90 and g < 90), ("kirmizi", r > 150 and g < 90 and b < 90)):
        if ok: return ad_
    return f"{r},{g},{b}"
def kontrol(ad, ok, n=""):
    global hata; print(("✅ " if ok else "❌ ") + ad + ("" if ok else " — " + str(n)[:700])); hata += 0 if ok else 1
def bekle(ad, ist, sn=15):
    for _ in range(sn):
        s = cek(ad)
        if s in ist: break
        time.sleep(1)
    return s
def servis(): return adb("shell", "dumpsys", "activity", "services", P)
def onplanda(): t = servis(); return "KulisRadyo" in t and "isForeground=true" in t
def oturum():  # 3 çalıyor, 2 duraklatıldı
    t = adb("shell", "dumpsys", "media_session"); i = t.find("KulisFM"); m = re.search(r"PlaybackState \{state=(?:[A-Z]+\()?(\d)", t[i:i + 2500]) if i >= 0 else None; return m and m[1]
def gunluk(ad):  # kırmızıda sebep kayıttan okunabilsin
    print("--", ad); t = adb("logcat", "-d", "-b", "all", "-t", "12000")
    print("\n".join(x[:260] for x in t.splitlines() if re.search(r"KulisRadyo|MediaSessionService|MediaFocus|wm_(relaunch|destroy|finish|create|on_)|am_(anr|kill|proc_died|proc_start|destroy|low)|lowmemory|config_changed|ANR|lmkd", x) and "FGS: Allowed" not in x)[-7000:])
    m = adb("shell", "dumpsys", "media_session"); i = m.find("Sessions Stack"); print(m[i:i + 1800])
def sebep():  # Android uygulamayı neden kapattı (11 ve sonrası söylüyor)
    print("-- kapanma sebebi:", adb("shell", "dumpsys", "activity", "exit-info", P)[:2500])
# Tuşlar gerçek kulaklıktaki yoldan gider. "input keyevent" uyuyan telefonda tuşu medyaya değil pencereye yolluyor, 5 saniye sonra da "yanıt vermiyor" diye uygulamayı kapattırıyor
def oturumBekle(ist):  # yavaş makinede tuşun işlemesi birkaç saniye sürebiliyor
    for _ in range(15):
        o = oturum()
        if o == ist: break
        time.sleep(1)
    return o
def medya(k): adb("shell", *(["cmd", "media_session"] if SDK >= 30 else ["media"]), "dispatch", k)
SDK = int(adb("shell", "getprop", "ro.build.version.sdk") or 0); CALIYOR = ("yesil", "mavi") if SDK < 28 else ("yesil",)  # mavi: durma görülmedi (durursa sayfa mor olur)
def ac(): adb("shell", "input", "keyevent", "KEYCODE_WAKEUP"); adb("shell", "wm", "dismiss-keyguard"); adb("shell", "am", "start", "-W", "-n", P + "/.MainActivity"); time.sleep(2)
print("Android", adb("shell", "getprop", "ro.build.version.release").strip(), adb("install", "-r", "-g", apk).strip())
# Yeni açılan emülatörde Play Hizmetleri kendini güncelleyip yeniden başlıyor ve ona bağlı bütün uygulamaları kapatıyor (exit-info: DEPENDENCY DIED).
# Radyoyla ilgisi yok, ölçümü bozuyor: testte kapatılır. Emülatörün kendi "yanıt vermiyor" pencereleri de ekranı kapatmasın.
adb("shell", "settings", "put", "global", "hide_error_dialogs", "1"); print(adb("shell", "pm", "disable-user", "--user", "0", "com.google.android.gms").strip()); time.sleep(20); adb("shell", "am", "broadcast", "-a", "android.intent.action.CLOSE_SYSTEM_DIALOGS")
adb("shell", "settings", "put", "secure", "immersive_mode_confirmations", "confirmed"); adb("logcat", "-c")
adb("shell", "am", "start", "-W", "-n", P + "/.MainActivity"); s = bekle("1-acilis", ["kirmizi"], 60); kontrol("Uygulama açıldı", s == "kirmizi", s); time.sleep(3)
w, h = [int(x) for x in adb("shell", "wm", "size").split(":")[-1].strip().split("x")]
bas = lambda ust: adb("shell", "input", "tap", str(w // 2), str(int(h * (.3 if ust else .7))))
kontrol("Radyo açılmadan servis yok", "KulisRadyo" not in servis())
bas(True); s = bekle("2-caliyor", ["mavi"]); kontrol("Radyo çalıyor", s == "mavi", s); time.sleep(2)
kontrol("Android'e 'müzik çalıyor' deniyor (ön plan servisi)", onplanda(), servis()); kontrol("Kilit ekranı oynatıcısı: çalıyor", oturum() == "3", oturum())
adb("shell", "cmd", "statusbar", "expand-notifications"); time.sleep(2); cek("3-bildirim"); adb("shell", "cmd", "statusbar", "collapse"); time.sleep(1)
adb("shell", "input", "keyevent", "KEYCODE_SLEEP"); time.sleep(5); adb("shell", "dumpsys", "battery", "unplug"); adb("shell", "dumpsys", "deviceidle", "force-idle"); time.sleep(150)
v = onplanda(); kontrol("Kilitliyken 2,5 dakika sonra servis duruyor", v, servis())
if not v: sebep(); gunluk("kilitliyken kapandı")
adb("shell", "dumpsys", "deviceidle", "unforce"); adb("shell", "dumpsys", "battery", "reset")
adb("shell", "input", "keyevent", "KEYCODE_WAKEUP"); time.sleep(1); cek("4-kilit-ekrani"); ac(); s = cek("5-kilitten-donus"); kontrol("Ekran kilitliyken müzik hiç durmadı", s in CALIYOR, s)
adb("shell", "input", "keyevent", "KEYCODE_HOME"); time.sleep(60); ac(); s = cek("6-baska-uygulama"); kontrol("Başka uygulamadayken müzik hiç durmadı", s in CALIYOR, s)
adb("shell", "input", "keyevent", "KEYCODE_SLEEP"); time.sleep(3); medya("pause"); o = oturumBekle("2"); kontrol("Kilitliyken durdurma tuşu çalışıyor", o == "2", o)
if o != "2": gunluk("durdurma tuşu")
medya("play"); kontrol("Kilitliyken yeniden başlatma çalışıyor", oturumBekle("3") == "3" and onplanda(), oturum())
medya("pause"); oturumBekle("2"); ac(); s = cek("7-kilitte-durdu"); kontrol("Site de durduğunu biliyor", s == "sari", s)
bas(True); time.sleep(2); bas(False); s = bekle("8-kapali", ["beyaz"]); time.sleep(3); kontrol("Kapatınca bildirim ve servis kalkıyor", s == "beyaz" and "KulisRadyo" not in servis(), servis())
for _ in range(4): bas(True); bas(False)
time.sleep(4); kontrol("Hızlı aç kapa: servis ortada kalmıyor", "KulisRadyo" not in servis(), servis())
bas(True); time.sleep(3); adb("shell", "input", "keyevent", "KEYCODE_HOME"); time.sleep(1); t = adb("shell", "am", "stack", "list") + adb("shell", "dumpsys", "activity", "recents"); eski = int(adb("shell", "getprop", "ro.build.version.sdk")) < 30; m = re.search((r"Stack id=(\d+)[^\n]*\n(?:(?!Stack id=).*\n)*?\s*taskId=\d+: " if eski else r"taskId=(\d+): ") + re.escape(P), t)
if m: adb("shell", "am", "stack", "remove", m[1]); time.sleep(4); t = servis(); kontrol("Uygulama listeden atılınca servis kalkıyor", "isForeground=true" not in t, t)
if m and "isForeground=true" in t: gunluk("listeden atma"); print(t[:2500])
sebep(); c = adb("logcat", "-d", "-b", "crash"); kontrol("Çökme yok", P not in c, c[-700:])
print("\n".join(x for x in adb("logcat", "-d").splitlines() if "KulisRadyo" in x)[-1500:]); print("SONUC", "temiz" if not hata else f"{hata} hata"); sys.exit(1 if hata else 0)
