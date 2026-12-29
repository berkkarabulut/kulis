import AVFoundation
import CallKit
import Capacitor
import Foundation
import PushKit
import UIKit

/*
 Gelen arama, WhatsApp gibi (29 Aralık 2026): Kulis kapalıyken ya da telefon kilitliyken iPhone kendi arama ekranını açar ve çalar.
 Sunucu (functions/index.js, voipYolla) bu sürüme aramayı PushKit ile yollar; telefon anahtarı users/{uid}/push kaydında "voip" alanında durur.

 Konuşma Apple'ın aramasında DEĞİL, Kulis'in kendi arama ekranında sürer: Apple'ın araması açıkken web görünümü mikrofonu alamıyor.
 Sıra: Cevapla > uygulama öne gelir > Apple'ın araması kapanır, ses serbest kalır > siteye "?call=..&cevap=1" gider (Android ile aynı yol).

 Apple kuralı: gelen HER arama sinyali ekrana arama olarak bildirilir, yoksa telefon uygulamayı kapatır ve bir daha sinyal yollamaz.
 Geç gelen ya da bozuk sinyal de bildirilir, hemen kapatılır.
 Çin'de arama ekranı (CallKit) yasak: bölgesi Çin olan telefonda hiç açılmaz, düz bildirim gelir.
 Test: .github/workflows/ios-arama-test.yml
*/
final class KulisArama: NSObject, PKPushRegistryDelegate, CXProviderDelegate {
    static let ortak = KulisArama()
    static let sure: TimeInterval = 45
    static let olay = Notification.Name("kulisAramaOlay")
    #if targetEnvironment(simulator)
    static let sunucu = ProcessInfo.processInfo.environment["KULIS_DENEME_SUNUCU"] ?? "https://europe-west1-kulis-1647d.cloudfunctions.net/aramaReddet?"
    #else
    static let sunucu = "https://europe-west1-kulis-1647d.cloudfunctions.net/aramaReddet?"
    #endif
    /// Üye şu an Kulis'te konuşuyor (site söyler): gelen ikinci arama çalıp konuşmayı bölmesin, arayana "başka bir aramada" zaten gidiyor.
    var konusuyor = false

    private struct Arama {
        let id: String
        let uuid: UUID
        let link: String
        let red: String
        let bas: Date
        var cevaplandi = false
    }

    private var kayit: PKPushRegistry?
    private var saglayici: CXProvider?
    private var arama: Arama?
    private var bekleyen: String?
    private var sayac: Timer?
    private(set) var anahtar = ""

    var calan: String { arama.map { $0.cevaplandi ? "" : $0.id } ?? "" }

    static var cinde: Bool {
        if #available(iOS 16.0, *) { return Locale.current.region?.identifier == "CN" }
        return Locale.current.regionCode == "CN"
    }

    func baslat() {
        guard !KulisArama.cinde, kayit == nil else { return }
        let a = CXProviderConfiguration()
        a.supportsVideo = true
        a.maximumCallGroups = 1
        a.maximumCallsPerCallGroup = 1
        a.supportedHandleTypes = [.generic]
        a.includesCallsInRecents = false // takma adlar telefonun arama geçmişine düşmesin
        if let r = UIImage(named: "KulisAramaSimge") { a.iconTemplateImageData = r.pngData() }
        let s = CXProvider(configuration: a)
        s.setDelegate(self, queue: .main)
        saglayici = s
        let k = PKPushRegistry(queue: .main)
        k.delegate = self
        k.desiredPushTypes = [.voIP]
        kayit = k
        NotificationCenter.default.addObserver(self, selector: #selector(oneGeldi), name: UIApplication.didBecomeActiveNotification, object: nil)
        #if targetEnvironment(simulator)
        // Simülatör testi (tests/ios/arama.swift): sinyal gelmiş gibi yap. Telefona giden pakette bu satırlar yoktur.
        let o = ProcessInfo.processInfo.environment
        if let v = o["KULIS_DENEME_ARAMA"]?.data(using: .utf8), let d = try? JSONSerialization.jsonObject(with: v) as? [String: Any] {
            UIApplication.shared.beginBackgroundTask(expirationHandler: nil) // gerçek aramada iPhone uygulamayı ayakta tutuyor
            DispatchQueue.main.asyncAfter(deadline: .now() + (Double(o["KULIS_DENEME_SURE"] ?? "") ?? 6)) { [weak self] in
                self?.geldi(d) { NSLog("KulisArama deneme bitti") }
            }
        }
        #endif
    }

    // MARK: telefon anahtarı

    func pushRegistry(_ registry: PKPushRegistry, didUpdate pushCredentials: PKPushCredentials, for type: PKPushType) {
        anahtar = pushCredentials.token.map { String(format: "%02x", $0) }.joined()
        duyur("anahtar")
    }

    func pushRegistry(_ registry: PKPushRegistry, didInvalidatePushTokenFor type: PKPushType) {
        anahtar = ""
        duyur("anahtar")
    }

    func pushRegistry(_ registry: PKPushRegistry, didReceiveIncomingPushWith payload: PKPushPayload, for type: PKPushType, completion: @escaping () -> Void) {
        geldi(payload.dictionaryPayload, bitti: completion)
    }

    // MARK: gelen arama

    func geldi(_ d: [AnyHashable: Any], bitti: @escaping () -> Void) {
        guard let s = saglayici else { bitti(); return }
        func yazi(_ k: String) -> String { d[k] as? String ?? "" }
        let id = yazi("call")
        let gecerli = id.range(of: "^[A-Za-z0-9]{10,40}$", options: .regularExpression) != nil
        let yas = (d["ts"] as? NSNumber).map { Date().timeIntervalSince1970 - $0.doubleValue / 1000 } ?? 0
        // aynı arama ikinci kez geldi ya da başka bir arama zaten çalıyor
        let mesgul = arama != nil || konusuyor
        let gecGeldi = yas > KulisArama.sure
        let uuid = arama?.id == id ? arama!.uuid : UUID()
        let video = yazi("tur") == "video"
        // Kilitliyken iPhone uygulamayı sadece görüntülü aramada kendiliğinden açıyor. Sesli aramada da Kulis açılsın diye kilitliyken görüntülü
        // gibi bildirilir, addaki "sesli arama" yazısı doğrusunu söyler. Kamera açılmaz: türü site belirler.
        let kilitli = !UIApplication.shared.isProtectedDataAvailable
        var kim = yazi("kim").isEmpty ? "Kulis" : String(yazi("kim").prefix(60))
        if kilitli && !video { kim += " (sesli arama)" }
        let g = CXCallUpdate()
        g.remoteHandle = CXHandle(type: .generic, value: kim)
        g.localizedCallerName = kim
        g.hasVideo = video || kilitli
        g.supportsDTMF = false
        g.supportsHolding = false
        g.supportsGrouping = false
        g.supportsUngrouping = false
        let calacak = gecerli && !mesgul && !gecGeldi
        if calacak {
            arama = Arama(id: id, uuid: uuid, link: KulisArama.adres(yazi("link")), red: yazi("red"), bas: Date())
        }
        ekranaBildir(uuid, g) { [weak self] hata in
            DispatchQueue.main.async {
                guard let self = self else { bitti(); return }
                if !calacak {
                    if self.arama?.uuid != uuid { s.reportCall(with: uuid, endedAt: nil, reason: .unanswered) }
                } else if let hata = hata {
                    // Rahatsız Etme açık ya da kişi engelli: telefon çalmaz
                    NSLog("KulisArama gösterilmedi: %@", String(describing: hata))
                    if self.arama?.uuid == uuid { self.arama = nil; self.duyur("durum") }
                } else {
                    NSLog("KulisArama çalıyor")
                    self.duyur("durum")
                    self.izle()
                }
                bitti()
            }
        }
    }

    private func ekranaBildir(_ uuid: UUID, _ g: CXCallUpdate, _ son: @escaping (Error?) -> Void) {
        #if targetEnvironment(simulator)
        // Simülatörde Apple'ın arama ekranı yok: test ekranı atlar, butonun yaptığını doğrudan çağırır (KULIS_DENEME_BAS: "cevap", "red" ya da boş)
        son(nil)
        guard let s = saglayici, let b = ProcessInfo.processInfo.environment["KULIS_DENEME_BAS"], !b.isEmpty else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) { [weak self] in
            if b == "cevap" { self?.provider(s, perform: CXAnswerCallAction(call: uuid)) } else { self?.provider(s, perform: CXEndCallAction(call: uuid)) }
        }
        #else
        saglayici?.reportNewIncomingCall(with: uuid, update: g, completion: son)
        #endif
    }

    /// Sadece kendi adresimiz açılır.
    static func adres(_ l: String) -> String {
        guard let u = URL(string: l), u.scheme == "https", u.host == "kulistr.com" else { return "https://kulistr.com/" }
        return u.absoluteString
    }

    // MARK: arayan vazgeçti mi, başka cihazdan cevaplandı mı

    private func izle() {
        sayac?.invalidate()
        sayac = Timer.scheduledTimer(withTimeInterval: 2, repeats: true) { [weak self] _ in self?.sor() }
    }

    private func sor() {
        guard let a = arama else { sayac?.invalidate(); sayac = nil; return }
        if Date().timeIntervalSince(a.bas) > KulisArama.sure { kapat(a.id, .unanswered); return }
        istek(a.red, ek: "&d=1") { [weak self] durum in
            guard let self = self, let s = self.arama, s.id == a.id, let durum = durum, !durum.isEmpty, durum != "ring" else { return }
            self.kapat(a.id, durum == "accept" ? .answeredElsewhere : .remoteEnded)
        }
    }

    private func istek(_ url: String, ek: String, son: @escaping (String?) -> Void) {
        guard url.hasPrefix(KulisArama.sunucu), let u = URL(string: url + ek) else { son(nil); return }
        var r = URLRequest(url: u, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 8)
        r.httpMethod = "POST"
        URLSession.shared.dataTask(with: r) { v, c, _ in
            let tamam = (c as? HTTPURLResponse).map { $0.statusCode < 300 } ?? false
            DispatchQueue.main.async { son(tamam ? String(data: v ?? Data(), encoding: .utf8) : nil) }
        }.resume()
    }

    private func kapat(_ id: String, _ sebep: CXCallEndedReason) {
        guard let a = arama, a.id == id else { return }
        birak()
        saglayici?.reportCall(with: a.uuid, endedAt: nil, reason: sebep)
        duyur("durum")
    }

    private func birak() {
        arama = nil
        sayac?.invalidate()
        sayac = nil
    }

    /// Site aramayı kendi ekranından cevapladı, reddetti ya da arama bitti: telefon sussun.
    func siteBitirdi(_ id: String) { kapat(id, .answeredElsewhere) }

    // MARK: Cevapla ve Reddet

    func providerDidReset(_ provider: CXProvider) { birak(); duyur("durum") }

    func provider(_ provider: CXProvider, perform action: CXAnswerCallAction) {
        guard let a = arama, a.uuid == action.callUUID else { action.fail(); return }
        arama?.cevaplandi = true
        NSLog("KulisArama cevaplandı")
        action.fulfill()
        duyur("durum")
        if UIApplication.shared.applicationState == .active { siteyeGec(a.id) }
    }

    func provider(_ provider: CXProvider, perform action: CXEndCallAction) {
        guard let a = arama, a.uuid == action.callUUID else { action.fulfill(); return }
        birak()
        NSLog("KulisArama reddedildi")
        action.fulfill()
        duyur("durum")
        // cevaplayıp uygulamaya geçmeden kapattıysa da arayan beklemesin
        var is_ = UIBackgroundTaskIdentifier.invalid
        let son = { if is_ != .invalid { UIApplication.shared.endBackgroundTask(is_); is_ = .invalid } }
        is_ = UIApplication.shared.beginBackgroundTask(expirationHandler: son)
        istek(a.red, ek: "") { _ in son() }
    }

    func provider(_ provider: CXProvider, didActivate audioSession: AVAudioSession) {}
    func provider(_ provider: CXProvider, didDeactivate audioSession: AVAudioSession) { linkiVer() }

    @objc private func oneGeldi() {
        if let a = arama, a.cevaplandi { siteyeGec(a.id) }
    }

    private func siteyeGec(_ id: String) {
        guard let a = arama, a.id == id, a.cevaplandi else { return }
        bekleyen = a.link + (a.link.contains("?") ? "&" : "?") + "cevap=1"
        birak()
        saglayici?.reportCall(with: a.uuid, endedAt: nil, reason: .remoteEnded)
        // ses serbest kalınca (didDeactivate) geçilir; haber gelmezse en geç 1 saniyede
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) { [weak self] in self?.linkiVer() }
    }

    private func linkiVer() {
        guard let l = bekleyen, let u = URL(string: l) else { return }
        bekleyen = nil
        NSLog("KulisArama siteye geçti")
        _ = ApplicationDelegateProxy.shared.application(UIApplication.shared, open: u, options: [:])
    }

    private func duyur(_ ne: String) {
        NotificationCenter.default.post(name: KulisArama.olay, object: nil, userInfo: ["ne": ne])
    }
}

/// Siteyle konuşan parça: window.Capacitor.Plugins.KulisArama
@objc(KulisAramaPlugin)
public class KulisAramaPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "KulisAramaPlugin"
    public let jsName = "KulisArama"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "durum", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "bitir", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "konusuyor", returnType: CAPPluginReturnPromise)
    ]

    override public func load() {
        NotificationCenter.default.addObserver(forName: KulisArama.olay, object: nil, queue: .main) { [weak self] n in
            self?.notifyListeners(n.userInfo?["ne"] as? String ?? "durum", data: KulisAramaPlugin.bilgi())
        }
    }

    private static func bilgi() -> [String: Any] { ["anahtar": KulisArama.ortak.anahtar, "calan": KulisArama.ortak.calan] }

    @objc func durum(_ call: CAPPluginCall) { DispatchQueue.main.async { call.resolve(KulisAramaPlugin.bilgi()) } }

    @objc func bitir(_ call: CAPPluginCall) {
        let id = call.getString("id") ?? ""
        DispatchQueue.main.async { KulisArama.ortak.siteBitirdi(id); call.resolve() }
    }

    @objc func konusuyor(_ call: CAPPluginCall) {
        let v = call.getBool("v") ?? false
        DispatchQueue.main.async { KulisArama.ortak.konusuyor = v; call.resolve() }
    }
}
