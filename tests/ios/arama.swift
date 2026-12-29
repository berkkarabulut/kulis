// Gelen arama (29 Aralık 2026): uygulama gerçek paketin koduyla açılır, sayfası deneme sayfasıdır (arama.html), sinyal uygulamanın içinden taklit edilir.
import XCTest
final class Arama: XCTestCase {
  let s = XCUIApplication(bundleIdentifier: "com.apple.springboard"), cs = XCUIApplication(bundleIdentifier: "com.apple.InCallService")
  let a = XCUIApplication(bundleIdentifier: "com.kulistr.app"), id = "simulatordeneme1"
  override func setUp() { continueAfterFailure = true; durum("ring"); try? "".write(toFile: "/tmp/arama-istek.txt", atomically: true, encoding: .utf8) }
  override func tearDown() { a.terminate(); Thread.sleep(forTimeInterval: 2) }
  func durum(_ x: String) { try? x.write(toFile: "/tmp/arama-durum.txt", atomically: true, encoding: .utf8) }
  func istek() -> String { (try? String(contentsOfFile: "/tmp/arama-istek.txt", encoding: .utf8)) ?? "" }
  func resim(_ ad: String) { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/ekran/\(ad).png")) }
  func ac(_ tur: String = "voice", sure: Int = 6, yas: Double = 0) {
    a.launchEnvironment = ["KULIS_DENEME_SUNUCU": "http://localhost:8799/red?", "KULIS_DENEME_SURE": "\(sure)",
      "KULIS_DENEME_ARAMA": "{\"call\":\"\(id)\",\"kim\":\"geceyarisi\",\"tur\":\"\(tur)\",\"link\":\"https://kulistr.com/?call=\(id)\",\"red\":\"http://localhost:8799/red?c=\(id)&t=x\",\"ts\":\(Int((Date().timeIntervalSince1970 - yas) * 1000))}"]
    a.launch(); XCTAssert(yazi("eklenti: var").waitForExistence(timeout: 30), "eklenti sayfada yok")
  }
  func yazi(_ x: String) -> XCUIElement { a.webViews.staticTexts.matching(NSPredicate(format: "label CONTAINS %@", x)).firstMatch }
  func butonlar() -> String { [("sb", s), ("ics", cs)].map { "\($0.0)[\($0.1.state.rawValue)]: " + ($0.1.state.rawValue > 2 ? $0.1.buttons.allElementsBoundByIndex.prefix(25).map { $0.label }.joined(separator: "|") : "kapalı") }.joined(separator: " ## ") }
  func bul(_ adlar: [String], _ sn: Double) -> XCUIElement? { let son = Date().addingTimeInterval(sn); let p = NSPredicate(format: "label IN[c] %@ OR identifier IN[c] %@", adlar, adlar)
    while Date() < son { for u in [s, cs] where u.state.rawValue > 2 { let b = u.buttons.matching(p).firstMatch; if b.exists { return b } }; Thread.sleep(forTimeInterval: 0.4) }; return nil }
  let evet = ["Accept", "Answer", "Kabul Et", "Yanıtla", "Cevapla"], hayir = ["Decline", "Reddet", "End", "Bitir"]
  func basildi(_ ad: String, _ l: [String]) -> Bool { let b = bul(l, 20); resim(ad); print("ARAMA \(ad) butonlar:", butonlar()); guard let b = b else { XCTFail("\(ad): buton yok"); return false }; b.tap(); return true }
  func test1Acikken() { ac(); guard basildi("1-acikken", evet) else { return }
    let l = yazi("call=\(id)&cevap=1"); XCTAssert(l.waitForExistence(timeout: 12), "link siteye gitmedi"); resim("1-acikken-sonra"); XCTAssert(yazi("BASLADI SUSTU").exists, "site zil haberini almadı"); XCTAssertFalse(istek().contains("RED"), "cevaplanan arama reddedildi") }
  func test2Arkada() { ac(); XCUIDevice.shared.press(.home); guard basildi("2-arkada", evet) else { return }
    Thread.sleep(forTimeInterval: 4); resim("2-arkada-sonra"); print("ARAMA uygulama durumu:", a.state.rawValue); if a.state != .runningForeground { print("ARAMA kendiliğinden öne gelmedi"); a.activate() }
    XCTAssert(yazi("call=\(id)&cevap=1").waitForExistence(timeout: 12), "link siteye gitmedi") }
  func test3Reddet() { ac("video"); XCUIDevice.shared.press(.home); guard basildi("3-reddet", hayir) else { return }; Thread.sleep(forTimeInterval: 4); print("ARAMA istek:", istek().replacingOccurrences(of: "\n", with: ",")); XCTAssert(istek().contains("POST RED \(id)"), "ret sunucuya gitmedi") }
  func test4ArayanVazgecti() { ac(); XCTAssert(yazi("BASLADI").waitForExistence(timeout: 20), "çalmadı"); Thread.sleep(forTimeInterval: 4); XCTAssert(istek().contains("SOR"), "sormuyor"); XCTAssertFalse(yazi("SUSTU").exists, "erken sustu"); durum("end"); XCTAssert(yazi("SUSTU").waitForExistence(timeout: 8), "arayan vazgeçti, telefon susmadı"); resim("4-vazgecti"); XCTAssert(yazi("link: yok").exists) }
  func test5GecGelen() { ac(yas: 90); Thread.sleep(forTimeInterval: 10); XCTAssertFalse(yazi("BASLADI").exists, "eski arama çaldı"); XCTAssert(a.state == .runningForeground, "uygulama kapandı") }
  func test6SiteBitirdi() { ac(); XCTAssert(yazi("BASLADI").waitForExistence(timeout: 20)); Thread.sleep(forTimeInterval: 1); let b = a.webViews.buttons["Siteden bitir"].firstMatch; b.tap(); XCTAssert(yazi("SUSTU").waitForExistence(timeout: 6), "site bitirince telefon susmadı"); resim("6-site") }
  func test7Kilitli() { ac(sure: 10); let c = XCUIDevice.shared; c.perform(NSSelectorFromString("pressLockButton")); Thread.sleep(forTimeInterval: 12); resim("7-kilitli"); print("ARAMA kilitli butonlar:", butonlar()) }
}
