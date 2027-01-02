# Satın alma eklentisini (@capgo/native-purchases 7.19.3) Kulis'e uydurur. "npm install"dan sonra, "cap add"den önce, capacitor/ klasöründe çalışır.
# 1) Android: Silver'dan Gold'a geçişte eski abonelik Google'a bildirilir, yoksa üye iki abonelik öderdi (oldPurchaseToken).
# 2) iPhone: eklenti açılışta yarım kalan alımı site daha haber almadan kapatıyordu, üyenin aldığı hak kaybolurdu. Artık alımı
#    sunucu doğruladıktan sonra site kapatır (src/js/39-premium-google-play-odemesi.js alimDogrula).
K = "node_modules/@capgo/native-purchases/"
def yama(yol, eski, yeni):
    s = open(K + yol, encoding="utf-8").read()
    if yeni in s: return
    if s.count(eski) != 1: raise SystemExit(f"HATA: {yol} beklenen halde değil, satın alma yaması uygulanamadı")
    open(K + yol, "w", encoding="utf-8").write(s.replace(eski, yeni))
yama("android/src/main/java/ee/forgr/nativepurchases/NativePurchasesPlugin.java",
     "                        BillingFlowParams billingFlowParams = billingFlowBuilder.build();\n",
     """                        String eskiAlim = call.getString("oldPurchaseToken");
                        if (eskiAlim != null && !eskiAlim.isEmpty()) {
                            billingFlowBuilder.setSubscriptionUpdateParams(
                                BillingFlowParams.SubscriptionUpdateParams.newBuilder()
                                    .setOldPurchaseToken(eskiAlim)
                                    .setSubscriptionReplacementMode(
                                        BillingFlowParams.SubscriptionUpdateParams.ReplacementMode.WITH_TIME_PRORATION
                                    )
                                    .build()
                            );
                        }
                        BillingFlowParams billingFlowParams = billingFlowBuilder.build();
""")
yama("ios/Sources/NativePurchasesPlugin/NativePurchasesPlugin.swift",
     "                    await transaction.finish()\n                    try? await Task.sleep(nanoseconds: 500_000_000)\n",
     "                    try? await Task.sleep(nanoseconds: 500_000_000) // Kulis: alımı sunucu doğrulayınca site kapatır\n")
print("Satın alma yaması tamam")
# 3) iPhone: eklenti iOS 15 istiyor. Capacitor'ın hazır projesi 14 diyor ve "cap add ios" daha ilk adımda duruyordu; hazır projenin kendisi 15 yapılır.
import io, re, tarfile
T = "node_modules/@capacitor/cli/assets/ios-pods-template.tar.gz"
with tarfile.open(T) as t: dosyalar = [(m, t.extractfile(m).read() if m.isfile() else None) for m in t.getmembers()]
say = 0; cikti = io.BytesIO()
with tarfile.open(fileobj=cikti, mode="w:gz") as t:
    for m, v in dosyalar:
        if v is not None and m.name.endswith(("Podfile", "project.pbxproj")):
            y = v.replace(b"platform :ios, '14.0'", b"platform :ios, '15.0'").replace(b"IPHONEOS_DEPLOYMENT_TARGET = 14.0;", b"IPHONEOS_DEPLOYMENT_TARGET = 15.0;")
            say += y != v; v = y; m.size = len(v)
        t.addfile(m, io.BytesIO(v) if v is not None else None)
if say: open(T, "wb").write(cikti.getvalue())
icerik = b"".join(v for m, v in dosyalar if v is not None and m.name.endswith("Podfile"))
if not say and b"'15.0'" not in icerik: raise SystemExit("HATA: Capacitor iOS hazır projesi beklenen halde değil")
print("iOS alt sınırı 15")
