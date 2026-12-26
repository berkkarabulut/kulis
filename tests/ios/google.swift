// iPhone uygulamasında "Google ile kaydol" gerçekten bir şey açıyor mu (26 Aralık 2026). Paketlenen uygulama canlı siteyle açılır,
// butona parmakla basılır, telefonun "google.com ile giriş" sorusu beklenir. Hesap girilmez. capacitor-ios.yml her derlemede çalıştırır.
import XCTest
final class Google: XCTestCase {
  func resim(_ ad: String) { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/ekran/\(ad).png")) }
  func testGoogle() {
    let a = XCUIApplication(bundleIdentifier: "com.kulistr.app"), s = XCUIApplication(bundleIdentifier: "com.apple.springboard"); a.launch()
    let katil = a.webViews.buttons["Ücretsiz katıl"].firstMatch
    XCTAssert(katil.waitForExistence(timeout: 90), "ana sayfa açılmadı"); Thread.sleep(forTimeInterval: 4)
    let hayir = a.webViews.buttons["Şimdilik hayır"].firstMatch; if hayir.exists { hayir.tap(); Thread.sleep(forTimeInterval: 1) }
    katil.tap()
    let g = a.webViews.buttons["Google ile kaydol"].firstMatch
    XCTAssert(g.waitForExistence(timeout: 15), "Google butonu yok"); resim("google-1-once"); g.tap()
    let soru = s.alerts.firstMatch, cikti = soru.waitForExistence(timeout: 25); resim("google-2-soru")
    print("GOOGLE soru:", cikti ? soru.label : "ÇIKMADI", s.alerts.buttons.allElementsBoundByIndex.map { $0.label })
    XCTAssert(cikti && soru.label.lowercased().contains("google"), "Google'a basınca telefon hiçbir şey açmadı")
    let dugmeler = soru.buttons; dugmeler.element(boundBy: dugmeler.count - 1).tap(); Thread.sleep(forTimeInterval: 14); resim("google-3-sayfa")
    let w = a.webViews.allElementsBoundByIndex.flatMap { $0.staticTexts.allElementsBoundByIndex.prefix(25).map { $0.label } }
    print("GOOGLE sayfa:", w.suffix(30).joined(separator: " | "))
    XCTAssertFalse(w.joined().lowercased().contains("error 40"), "Google hata sayfası gösterdi")
  }
}
