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
    // telefon ya "google.com ile giriş" diye sorar ya da sayfayı Safari'de açar
    let saf = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"), soru = s.alerts.firstMatch; var acildi = ""
    for _ in 0..<30 { if soru.exists { acildi = "soru"; break }; if saf.state == .runningForeground { acildi = "safari"; break }; Thread.sleep(forTimeInterval: 1) }
    if acildi == "soru" { print("GOOGLE soru:", soru.label); XCTAssert(soru.label.lowercased().contains("google")); let b = soru.buttons; b.element(boundBy: b.count - 1).tap() }
    Thread.sleep(forTimeInterval: 14); resim("google-2-sayfa"); print("GOOGLE açılan:", acildi.isEmpty ? "HİÇBİR ŞEY" : acildi)
    XCTAssert(!acildi.isEmpty, "Google'a basınca telefon hiçbir şey açmadı")
    if acildi == "safari" { let y = saf.webViews.staticTexts.allElementsBoundByIndex.prefix(20).map { $0.label }.joined(separator: " | "); print("GOOGLE sayfa:", y); XCTAssert(y.lowercased().contains("sign in") || y.contains("Oturum"), "Google giriş sayfası değil: \(y)"); XCTAssertFalse(y.lowercased().contains("error 40")) }
    // Safari'den dönüş: hesap girmeden "vazgeçti" cevabıyla, AÇIK DURAN uygulamaya dönülür (adresi capacitor-ios.yml simctl ile açar;
    // XCUIApplication.open uygulamayı baştan başlattığı için burada kullanılamaz). Uygulama cevabı alıp e-posta koduna geçmeli, takılmamalı.
    for _ in 0..<15 { if s.alerts.firstMatch.exists { let b = s.alerts.firstMatch.buttons; b.element(boundBy: b.count - 1).tap() }; if a.state == .runningForeground { break }; Thread.sleep(forTimeInterval: 1) }
    print("GOOGLE uygulama önde:", a.state == .runningForeground)
    let kutu = a.webViews.staticTexts["E-posta adresin"].firstMatch, dondu = kutu.waitForExistence(timeout: 20); Thread.sleep(forTimeInterval: 1); resim("google-3-donus")
    print("GOOGLE dönüş:", dondu ? "e-posta ekranı" : "TAKILDI"); XCTAssert(dondu, "Google'dan dönünce uygulama takıldı")
  }
}
