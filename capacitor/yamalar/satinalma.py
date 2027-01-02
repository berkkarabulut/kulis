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
