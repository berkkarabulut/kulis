# iOS Info.plist ayarları (capacitor-ios.yml çağırır). Kullanım: REV=<REVERSED_CLIENT_ID> python3 info-plist.py Info.plist
import os, plistlib, sys
p = sys.argv[1]
d = plistlib.load(open(p, "rb"))
d["CFBundleDisplayName"] = "Kulis"
d["CFBundleName"] = "Kulis"  # "… Google ile giriş yapmak istiyor" sorusunda bu ad yazıyor, "App" görünüyordu (26 Ara 2026)
# Uygulamanın dili Türkçe: yazılmazsa App Store sayfasında "Dil: İngilizce" görünüyor
d["CFBundleDevelopmentRegion"] = "tr"
d["CFBundleLocalizations"] = ["tr"]
# Apple izin pencerelerinde görünen açıklamalar (Türkçe, sade)
d["NSCameraUsageDescription"] = "Görüntülü arama yapabilmen ve fotoğraf çekip gönderebilmen için kameraya erişmemiz gerekiyor."
d["NSMicrophoneUsageDescription"] = "Sesli ve görüntülü arama yapabilmen, sesli mesaj gönderebilmen için mikrofona erişmemiz gerekiyor."
d["NSPhotoLibraryUsageDescription"] = "Profil fotoğrafı ve sohbette fotoğraf seçebilmen için galerine erişmemiz gerekiyor."
d["NSPhotoLibraryAddUsageDescription"] = "İtiraf kartını galerine kaydedebilmen için izin gerekiyor."
# Sadece standart HTTPS şifrelemesi: ihracat beyanı gerekmez
d["ITSAppUsesNonExemptEncryption"] = False
# voip: gelen aramada telefon çalsın (KulisArama.swift). Bildirimler arka planda gelsin; Kulis FM uygulamadan çıkınca da çalsın
bg = set(d.get("UIBackgroundModes", [])) | {"remote-notification", "audio", "voip"}
d["UIBackgroundModes"] = sorted(bg)
# iPhone sadece dikey; iPad (sürüm 1.1) dört yön: klavyeli iPad yatay kullanılıyor, bölünmüş ekran da dört yönü istiyor
d["UISupportedInterfaceOrientations"] = ["UIInterfaceOrientationPortrait"]
d["UISupportedInterfaceOrientations~ipad"] = ["UIInterfaceOrientationPortrait", "UIInterfaceOrientationPortraitUpsideDown",
                                              "UIInterfaceOrientationLandscapeLeft", "UIInterfaceOrientationLandscapeRight"]
# Google girişi dönüş adresi
rev = os.environ.get("REV", "").strip()
if rev:
    types = d.get("CFBundleURLTypes", [])
    if not any(rev in t.get("CFBundleURLSchemes", []) for t in types):
        types.append({"CFBundleURLSchemes": [rev]})
    d["CFBundleURLTypes"] = types
else:
    print("UYARI: REVERSED_CLIENT_ID yok, iPhone'da Google girişi çalışmaz")
plistlib.dump(d, open(p, "wb"))
print("Info.plist hazır:", sorted(k for k in d if k.startswith(("NS", "UI", "CF", "ITS"))))
