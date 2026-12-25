# Android projesinde kod sıkıştırmayı (R8) açar. "npx cap add android"dan sonra, capacitor/ klasöründen çalıştırılır.
# Google Play 15 Şubat 2027'den itibaren 10 MB'tan büyük kodda bunu şart koşuyor (sıkıştırmasız 10,8 MB'tı).
# Kaynak sıkıştırma (shrinkResources) bilerek kapalı: bizde kazancı küçük, simge/bildirim resmini silme riski var.
import shutil
G = "android/app/build.gradle"; s = open(G).read()
eski = "minifyEnabled false\n            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'"
yeni = "minifyEnabled true\n            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro', 'proguard-kulis.pro'"
if s.count(eski) != 1: raise SystemExit("HATA: build.gradle beklenen halde değil, sıkıştırma açılamadı")
open(G, "w").write(s.replace(eski, yeni)); shutil.copy("yamalar/proguard-kulis.pro", "android/app/proguard-kulis.pro")
print("Kod sıkıştırma açık")
