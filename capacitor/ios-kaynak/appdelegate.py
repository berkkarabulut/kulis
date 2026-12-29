# AppDelegate.swift: bildirim anahtarını (APNs) Capacitor'a ilet (Firebase Messaging iOS'ta bunu istiyor)
import sys
p = sys.argv[1]; s = open(p).read()
if "capacitorDidRegisterForRemoteNotifications" not in s:
    ek = '''
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
'''
    i = s.rstrip().rfind("}")
    s = s[:i] + ek + s[i:]
# Google girişi Safari'de açılırsa dönüş adresi uygulamaya gelir: Google'a haber verilmezse giriş yarıda kalır (26 Aralık 2026)
if "GIDSignIn" not in s:
    s = s.replace("import Capacitor\n", "import Capacitor\nimport GoogleSignIn\n", 1)
    don = "return ApplicationDelegateProxy.shared.application(app, open: url, options: options)"
    assert s.count(don) == 1 and "import GoogleSignIn" in s, "AppDelegate şablonu değişmiş"
    s = s.replace(don, "if GIDSignIn.sharedInstance.handle(url) { return true }\n        " + don, 1)
# Klavyenin üstündeki ok ve tik çubuğu (Safari'nin form çubuğu) kalksın; iPad'deki kısayol çubuğu da boşalsın.
# Web görünümü oluşmadan önce, uygulama açılırken bir kez çalışır.
if "klavyeCubugunuKaldir" not in s:
    s = s.replace("import Capacitor\n", "import Capacitor\nimport WebKit\nimport ObjectiveC\n", 1)
    bas = "didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {\n"
    assert bas in s and "import WebKit" in s, "AppDelegate şablonu değişmiş"
    s = s.replace(bas, bas + "        klavyeCubugunuKaldir()\n", 1)
    # Sayfa en üstteyken saat şeridinin arkasında uygulamanın kendi rengi görünüyor: sitenin theme-color rengine uysun (açık temada lacivert kalıyordu)
    akt = "func applicationDidBecomeActive(_ application: UIApplication) {\n"
    assert akt in s and "var window: UIWindow?" in s, "AppDelegate şablonu değişmiş"
    s = s.replace(akt, akt + "        ustRengiBagla()\n", 1)
    s = s.replace("var window: UIWindow?\n", "var window: UIWindow?\n    private var temaGozcu: NSKeyValueObservation?\n", 1)
    i = s.rstrip().rfind("}")
    s = s[:i] + '''
    private func ustRengiBagla() {
        guard #available(iOS 15.0, *), temaGozcu == nil,
              let ekran = window?.rootViewController as? CAPBridgeViewController, let web = ekran.webView else { return }
        temaGozcu = web.observe(\\.themeColor, options: [.initial, .new]) { [weak ekran] gorunum, _ in
            guard let renk = gorunum.themeColor else { return }
            DispatchQueue.main.async {
                gorunum.backgroundColor = renk
                gorunum.scrollView.backgroundColor = renk
                ekran?.view.backgroundColor = renk
            }
        }
    }
''' + s[i:]
    s = s.rstrip() + '''

private func klavyeCubugunuKaldir() {
    _ = WKWebView.self
    guard let sinif = NSClassFromString(["WK", "Content", "View"].joined()) else { return }
    let cubuk = #selector(getter: UIResponder.inputAccessoryView)
    if let m = class_getInstanceMethod(sinif, cubuk) {
        let bos: @convention(block) (AnyObject) -> UIView? = { _ in nil }
        class_replaceMethod(sinif, cubuk, imp_implementationWithBlock(bos), method_getTypeEncoding(m))
    }
    let yardimci = #selector(getter: UIResponder.inputAssistantItem)
    if let m = class_getInstanceMethod(sinif, yardimci) {
        typealias Alici = @convention(c) (AnyObject, Selector) -> UITextInputAssistantItem
        let eski = unsafeBitCast(method_getImplementation(m), to: Alici.self)
        let yeni: @convention(block) (AnyObject) -> UITextInputAssistantItem = { nesne in
            let o = eski(nesne, yardimci)
            o.leadingBarButtonGroups = []
            o.trailingBarButtonGroups = []
            return o
        }
        class_replaceMethod(sinif, yardimci, imp_implementationWithBlock(yeni), method_getTypeEncoding(m))
    }
}
'''
# Ekran görüntüsü alınınca siteye haber ver (25 Aralık 2026). Site sohbet açıksa karşı tarafa bildirir: src/js/h9-ekran-goruntusu.js
if "ekranGoruntusuBagla" not in s:
    bas = "didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {\n"
    assert bas in s, "AppDelegate şablonu değişmiş"
    s = s.replace(bas, bas + "        ekranGoruntusuBagla()\n", 1)
    ek = '''
    private func ekranGoruntusuBagla() {
        NotificationCenter.default.addObserver(forName: UIApplication.userDidTakeScreenshotNotification, object: nil, queue: .main) { [weak self] _ in
            guard let ekran = self?.window?.rootViewController as? CAPBridgeViewController, let web = ekran.webView else { return }
            web.evaluateJavaScript("window.kulisEkranAlindi && window.kulisEkranAlindi()", completionHandler: nil)
        }
    }

'''
    i = s.index("    func applicationDidBecomeActive(")
    s = s[:i] + ek.lstrip("\n") + s[i:]
# Gelen arama ekranı (29 Aralık 2026): uygulama arka planda sinyalle açılınca da hazır olmalı, o yüzden en başta kurulur (KulisArama.swift)
if "KulisArama.ortak" not in s:
    bas = "didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {\n"
    assert bas in s, "AppDelegate şablonu değişmiş"
    s = s.replace(bas, bas + "        KulisArama.ortak.baslat()\n", 1)
open(p, "w").write(s)
print("AppDelegate hazır")
