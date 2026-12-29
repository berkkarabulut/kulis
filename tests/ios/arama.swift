// Gelen arama (29 Aralık 2026): uygulama gerçek paketin koduyla açılır, sayfası deneme sayfasıdır (arama.html), sinyal uygulamanın içinden taklit edilir.
// Simülatörde Apple'ın arama ekranı yok; ekranın kendisi ve gerçek sinyal sadece telefonda denenir, buradaki butona basma da taklittir.
import XCTest
final class Arama: XCTestCase {
  let a = XCUIApplication(bundleIdentifier: "com.kulistr.app"), id = "simulatordeneme1"
  override func setUp() { continueAfterFailure = true; durum("ring"); try? "".write(toFile: "/tmp/arama-istek.txt", atomically: true, encoding: .utf8) }
  override func tearDown() { a.terminate(); Thread.sleep(forTimeInterval: 2) }
  func durum(_ x: String) { try? x.write(toFile: "/tmp/arama-durum.txt", atomically: true, encoding: .utf8) }
  func istek() -> String { (try? String(contentsOfFile: "/tmp/arama-istek.txt", encoding: .utf8)) ?? "" }
  func resim(_ ad: String) { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/ekran/\(ad).png")) }
  func ac(_ tur: String = "voice", sure: Int = 6, yas: Double = 0, bas: String = "") {
    a.launchEnvironment = ["KULIS_DENEME_SUNUCU": "http://localhost:8799/red?", "KULIS_DENEME_SURE": "\(sure)", "KULIS_DENEME_BAS": bas,
      "KULIS_DENEME_ARAMA": "{\"call\":\"\(id)\",\"kim\":\"geceyarisi\",\"tur\":\"\(tur)\",\"link\":\"https://kulistr.com/?call=\(id)\",\"red\":\"http://localhost:8799/red?c=\(id)&t=x\",\"ts\":\(Int((Date().timeIntervalSince1970 - yas) * 1000))}"]
    a.launch(); XCTAssert(yazi("eklenti: var").waitForExistence(timeout: 30), "eklenti sayfada yok")
  }
  func yazi(_ x: String) -> XCUIElement { a.webViews.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", x)).firstMatch }
  func bekle(_ x: Double) { Thread.sleep(forTimeInterval: x) }
  func test1Acikken() { ac(sure: 14, bas: "cevap"); XCTAssert(yazi("BASLADI").waitForExistence(timeout: 25), "çalmadı")
    XCTAssert(yazi("call=\(id)&cevap=1").waitForExistence(timeout: 12), "link siteye gitmedi"); resim("1-acikken"); XCTAssert(yazi("BASLADI SUSTU").exists, "site sustu haberini almadı"); XCTAssertFalse(istek().contains("RED"), "cevaplanan arama reddedildi") }
  func test2Arkada() { ac(bas: "cevap"); XCUIDevice.shared.press(.home); bekle(13); XCTAssertFalse(istek().contains("RED")); a.activate(); XCTAssert(yazi("call=\(id)&cevap=1").waitForExistence(timeout: 12), "öne gelince link siteye gitmedi"); resim("2-arkada") }
  func test3Reddet() { ac("video", bas: "red"); XCUIDevice.shared.press(.home); for _ in 0..<30 where !istek().contains("RED") { bekle(1) }; XCTAssert(istek().contains("POST RED \(id)"), "ret sunucuya gitmedi"); a.activate(); XCTAssert(yazi("link: yok").waitForExistence(timeout: 8), "reddedilen arama siteye geçti") }
  func test4ArayanVazgecti() { ac(); XCTAssert(yazi("BASLADI").waitForExistence(timeout: 20), "çalmadı"); bekle(5); XCTAssert(istek().contains("SOR"), "sormuyor"); XCTAssertFalse(yazi("SUSTU").exists, "erken sustu"); durum("end"); XCTAssert(yazi("SUSTU").waitForExistence(timeout: 8), "arayan vazgeçti, telefon susmadı"); XCTAssert(yazi("link: yok").exists); XCTAssertFalse(istek().contains("RED")) }
  func test5GecGelen() { ac(yas: 90); bekle(10); XCTAssertFalse(yazi("BASLADI").exists, "eski arama çaldı"); XCTAssert(a.state == .runningForeground, "uygulama kapandı") }
  func test6SiteBitirdi() { ac(); XCTAssert(yazi("BASLADI").waitForExistence(timeout: 20)); bekle(1); a.webViews.buttons["Siteden bitir"].firstMatch.tap(); XCTAssert(yazi("SUSTU").waitForExistence(timeout: 6), "site bitirince telefon susmadı"); XCTAssertFalse(istek().contains("RED")) }
  func test7ArkadaVazgecti() { ac(bas: "cevap"); XCUIDevice.shared.press(.home); bekle(11); durum("end")
    // uygulama "end" cevabını gerçekten aldı mı: simülatör arka planda uyutabiliyor, yeni bir soru gelene kadar beklenir
    let once = istek().components(separatedBy: "SOR").count; for _ in 0..<25 where istek().components(separatedBy: "SOR").count == once { bekle(1) }; bekle(2)
    print("ARAMA yeni soru:", istek().components(separatedBy: "SOR").count - once); a.activate(); bekle(4)
    XCTAssert(yazi("link: yok").exists, "biten arama siteye geçti") }
  func test8Suresi() { ac(); XCTAssert(yazi("BASLADI").waitForExistence(timeout: 20)); XCTAssert(yazi("SUSTU").waitForExistence(timeout: 55), "45 saniyede susmadı") }
  func test9KonusurkenCalmaz() { ac(sure: 9); a.webViews.buttons["Konusuyor"].firstMatch.tap(); bekle(12); XCTAssertFalse(yazi("BASLADI").exists, "konuşurken çaldı") }
}
