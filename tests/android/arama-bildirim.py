# Gelen arama bildirimi gerçek Android emülatöründe: uygulama kapalıyken Cevapla / Reddet çıkıyor mu, zil kanalı doğru mu, kilit ekranında tam ekran açılıyor mu,
# butonlar ne yapıyor, arama bitince kalkıyor mu, uygulama ekrandayken hiç çıkmıyor mu.
import subprocess, sys, time, re
apk, cikis = sys.argv[1], sys.argv[2]; subprocess.run(["mkdir", "-p", cikis]); hata = 0; P = "com.kulistr.app"
def adb(*a, ikili=False):
    r = subprocess.run(["adb", *a], capture_output=True, timeout=120); return r.stdout if ikili else r.stdout.decode("utf8", "ignore")
sh = lambda *a: adb("shell", *a)
def cek(ad): open(f"{cikis}/{ad}.png", "wb").write(adb("exec-out", "screencap", "-p", ikili=True))
def kontrol(ad, ok, n=""):
    global hata; print(("✅ " if ok else "❌ ") + ad + ("" if ok else " — " + str(n)[:900])); hata += 0 if ok else 1
def ara(no):
    sh("am", "broadcast", "-f", "0x10000020", "-n", f"{P}/.AramaDeneme", "--es", "call", no)
    for _ in range(12):
        time.sleep(1)
        if no.endswith("0") and _ > 2 or bildirim(): break
def bildirim():
    x = sh("dumpsys", "notification", "--noredact"); m = [b for b in x.split("NotificationRecord(")[1:] if f"pkg={P}" in b[:200] and "id=4101" in b[:400]]; return m[0] if m else ""
# düşen bildirim ayrı pencerede durur, test aracı onu okuyamaz: bildirim perdesi açılıp oradaki buton aranır
def perdede(yazi):
    sh("cmd", "statusbar", "expand-notifications"); time.sleep(2); return bul(yazi)
def bul(yazi):
    for _ in range(4):
        sh("uiautomator", "dump", "/sdcard/u.xml"); x = sh("cat", "/sdcard/u.xml")
        for m in re.finditer(r"<node[^>]*>", x):
            n = m[0]
            if re.search(r'(text|content-desc)="(%s)"' % yazi, n, re.I):
                a = [int(q) for q in re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', n).groups()]; return (a[0] + a[2]) // 2, (a[1] + a[3]) // 2
        time.sleep(1)
    return None
odak = lambda: " ".join(x.strip() for x in sh("dumpsys", "window").splitlines() if "mCurrentFocus" in x or "mFocusedApp" in x)
sdk = int(sh("getprop", "ro.build.version.sdk").strip() or 0); print("Android API", sdk); print(adb("install", "-r", "-g", apk).strip()); sh("settings", "put", "global", "hide_error_dialogs", "1")
CEV, RED = "Cevapla|Answer|Yanıtla", "Reddet|Decline"
sh("am", "start", "-W", "-n", f"{P}/.MainActivity"); time.sleep(10); ara("aaaaaaaaaa0"); kontrol("Uygulama ekrandayken telefon bildirimi çıkmıyor (site gösteriyor)", not bildirim())
kontrol("Kabuk siteye bu sürümü söylüyor", bool(bul("kopru:1"))); sh("input", "keyevent", "KEYCODE_HOME"); time.sleep(4); ara("aaaaaaaaaa1"); b = bildirim(); print("  kayıt:", adb("logcat", "-d", "-s", "KulisArama").strip().splitlines()[-3:], "| bildirim deposu:", sh("dumpsys", "notification", "--noredact").count("pkg=" + P), odak()[:160]); cek("1-ana-ekran")
if not b: print("  GÜNLÜK\n" + "\n".join("   G " + x[:260] for x in adb("logcat", "-d", "-b", "all").splitlines() if re.search(r"NotificationService|NotifAttention|KulisArama|kulistr|NotificationManager|KeyguardCoordinator|HeadsUp", x))[-9000:])
kontrol("Ana ekrandayken arama bildirimi geliyor, zil kanalında, susana kadar çalıyor", "kulis_cagri" in b and "INSISTENT" in b.upper() or ("kulis_cagri" in b and re.search(r"flags=0x[0-9a-f]*[4-7c-f]\b", b) is not None), b[:900])
k = sh("dumpsys", "notification", "--noredact"); i = k.find("mId='kulis_cagri'"); kontrol("Kanal telefonun zil sesini kullanıyor", i > 0 and "ringtone" in k[i:i + 700].lower(), k[i:i + 500])
c, r = perdede(CEV), bul(RED); cek("1b-perde"); kontrol("Cevapla ve Reddet butonları görünüyor", bool(c and r), (c, r, re.findall(r'(?:text|content-desc)="([^"]+)"', sh("cat", "/sdcard/u.xml"))[:40]))
if r: sh("input", "tap", *map(str, r)); time.sleep(3); kontrol("Reddet: bildirim kalkıyor, uygulama açılmıyor", not bildirim() and P not in odak(), odak())
ara("aaaaaaaaaa2"); sh("cmd", "statusbar", "collapse"); sh("am", "broadcast", "-f", "0x10000020", "-n", f"{P}/.AramaDeneme", "--es", "bitti", "baskaarama0"); time.sleep(1); v = bool(bildirim()); sh("am", "broadcast", "-f", "0x10000020", "-n", f"{P}/.AramaDeneme", "--es", "bitti", "aaaaaaaaaa2"); time.sleep(2); kontrol("Arama bitince susuyor, başka aramanın bitmesi susturmuyor", v and not bildirim(), v)
ara("aaaaaaaaaa3"); c = perdede(CEV); adb("logcat", "-c")
if c: sh("input", "tap", *map(str, c)); time.sleep(6); cek("2-cevapla"); u = bul("ACIKKEN https://kulistr.com/.call=aaaaaaaaaa3&amp;cevap=1"); kontrol("Cevapla: uygulama açılıyor, bildirim kalkıyor, siteye doğru bağlantı gidiyor", P + "/.MainActivity" in odak() and not bildirim() and bool(u), (odak(), re.findall(r'text="([^"]+)"', sh("cat", "/sdcard/u.xml"))[:10]))
else: kontrol("Cevapla butonu bulundu", False)
for tur in range(4):  # uygulamadan çıkar çıkmaz gelen arama
    sh("cmd", "statusbar", "collapse"); sh("am", "start", "-W", "-n", f"{P}/.MainActivity"); time.sleep(3); sh("input", "keyevent", "KEYCODE_HOME"); time.sleep(2); adb("logcat", "-c"); n = "bbbbbbbbbb%d" % (tur + 1); ara(n); v = bool(bildirim()); kontrol(f"Uygulamadan çıkınca gelen arama ({tur + 1})", v)
    if not v: print("  GÜNLÜK\n" + "\n".join("   G " + x[:260] for x in adb("logcat", "-d", "-b", "all").splitlines() if re.search(r"Notif|KulisArama|kulistr", x))[-7000:])
    sh("am", "broadcast", "-f", "0x10000020", "-n", f"{P}/.AramaDeneme", "--es", "bitti", n); time.sleep(1)
# Cevapla art arda: her seferinde uygulama açılmalı (28 Aralık 2026, Android 14'te bir kez açmadı)
for tur in range(6):
    sh("cmd", "statusbar", "collapse"); sh("input", "keyevent", "KEYCODE_HOME"); time.sleep(3); n = "dddddddddd%d" % (tur + 1); adb("logcat", "-c"); ara(n); c = perdede(CEV); time.sleep(1); c2 = bul(CEV)
    if c2: sh("input", "tap", *map(str, c2))
    time.sleep(6); od = odak(); bl = bool(bildirim()); ok = P + "/.MainActivity" in od and not bl; kontrol(f"Cevapla art arda {tur + 1}: uygulama açılıyor", ok, (c, c2, bl, od[:200]))
    if c != c2: print("   buton yer değiştirdi:", c, c2)
    if not ok: print("  GÜNLÜK\n" + "\n".join("   G " + x[:240] for x in adb("logcat", "-d", "-b", "all").splitlines() if re.search(r"KulisArama|kulistr|ActivityTaskManager|Background activity|input_interaction", x))[-6000:])
    sh("am", "broadcast", "-f", "0x10000020", "-n", f"{P}/.AramaDeneme", "--es", "bitti", n); time.sleep(1)
# süreç öldürülmüşken (uygulama hiç açık değil)
sh("cmd", "statusbar", "collapse"); sh("input", "keyevent", "KEYCODE_HOME"); time.sleep(2); sh("am", "kill", P); time.sleep(2); ara("aaaaaaaaaa4"); kontrol("Uygulama kapalıyken de bildirim geliyor", "kulis_cagri" in bildirim()); c = perdede(CEV); c and sh("input", "tap", *map(str, c)); time.sleep(10); u = bul("(ACILISTA|ACIKKEN) https://kulistr.com/.call=aaaaaaaaaa4&amp;cevap=1"); kontrol("Kapalı uygulamada Cevapla: uygulama açılıyor, bağlantı siteye gidiyor", bool(u) and not bildirim(), (c, odak(), re.findall(r'text="([^"]+)"', sh("cat", "/sdcard/u.xml"))[:10])); sh("input", "keyevent", "KEYCODE_HOME"); time.sleep(2); sh("am", "broadcast", "-f", "0x10000020", "-n", f"{P}/.AramaDeneme", "--es", "bitti", "aaaaaaaaaa4"); time.sleep(1)
# ekran kapalıyken
sh("input", "keyevent", "KEYCODE_SLEEP"); time.sleep(3); ara("aaaaaaaaaa5"); time.sleep(3); cek("3-kilit"); o = odak(); u = "mWakefulness=Awake" in sh("dumpsys", "power"); kontrol("Ekran kapalıyken: ekran açılıyor, tam ekran arama geliyor", u and "KulisArama$Ekran" in o, (u, o))
r = bul(RED); kontrol("Kilit ekranında Reddet var ve çalışıyor", bool(r))
if r: sh("input", "tap", *map(str, r)); time.sleep(3); kontrol("Kilit ekranında reddedince kapanıyor", not bildirim() and "KulisArama$Ekran" not in odak(), odak())
# Google tam ekran iznini vermezse (Android 14+): zil ve butonlar yine çıkmalı
if sdk >= 34:
    sh("input", "keyevent", "KEYCODE_WAKEUP"); sh("wm", "dismiss-keyguard"); time.sleep(2); sh("appops", "set", "--uid", P, "USE_FULL_SCREEN_INTENT", "deny"); iz = sh("appops", "get", P, "USE_FULL_SCREEN_INTENT").strip(); print("  izin:", iz); kontrol("İzin gerçekten kapandı", "deny" in iz or "ignore" in iz, iz)
    sh("input", "keyevent", "KEYCODE_HOME"); time.sleep(2); ara("cccccccccc1"); b = bildirim(); c, r = perdede(CEV), bul(RED); kontrol("Tam ekran izni yokken: bildirim, zil, Cevapla ve Reddet var", "kulis_cagri" in b and bool(c and r), (b[:300], c, r))
    if r: sh("input", "tap", *map(str, r)); time.sleep(3); kontrol("Tam ekran izni yokken Reddet çalışıyor", not bildirim())
    sh("cmd", "statusbar", "collapse"); sh("input", "keyevent", "KEYCODE_SLEEP"); time.sleep(3); ara("cccccccccc2"); time.sleep(2); kontrol("İzin yokken tam ekran açılmıyor (test gerçekten izinsiz)", "KulisArama$Ekran" not in odak(), odak()); u = "mWakefulness=Awake" in sh("dumpsys", "power"); print("  kilitliyken ekran açıldı mı:", u, "| bildirim:", bool(bildirim()), "| odak:", odak()[:120]); sh("input", "keyevent", "KEYCODE_WAKEUP"); time.sleep(2); c, r = bul(CEV), bul(RED); kontrol("Tam ekran izni yokken kilit ekranında Cevapla ve Reddet var", bool(c and r), (c, r, re.findall(r'(?:text|content-desc)="([^"]+)"', sh("cat", "/sdcard/u.xml"))[:25]))
c = adb("logcat", "-d", "-b", "crash"); kontrol("Çökme yok", P not in c, c[-900:])
print("SONUC", "temiz" if not hata else f"{hata} hata"); sys.exit(1 if hata else 0)
