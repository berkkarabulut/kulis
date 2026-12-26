// Gerçek iPhone simülatöründe fotoğrafa basılı tutma (26 Aralık 2026): "Save to Photos" menüsü çıkmamalı.
// Korumasız resimde menünün ÇIKTIĞI da görülür: test gerçekten yakalıyor mu belli olsun.
// Sayfaya komutlar tests/ios/sunucu.mjs üzerinden gider. Derleme ve çalıştırma: .github/workflows/ios-foto-test.yml
import XCTest
final class Foto: XCTestCase {
  func js(_ k: String) -> String {
    var r = URLRequest(url: URL(string: "http://127.0.0.1:8765/__calistir")!); r.httpMethod = "POST"; r.httpBody = k.data(using: .utf8); r.timeoutInterval = 30
    var s = "HATA"; let b = expectation(description: "js")
    URLSession.shared.dataTask(with: r) { d, _, e in s = d.flatMap { String(data: $0, encoding: .utf8) } ?? "HATA \(String(describing: e))"; b.fulfill() }.resume()
    wait(for: [b], timeout: 35); return s }
  func bek(_ s: Double) { Thread.sleep(forTimeInterval: s) }
  var kalan: [String] = []
  func kontrol(_ ad: String, _ ok: Bool, _ not: String = "") { print("FOTO \(ok ? "✅" : "❌") \(ad) \(ok ? "" : not)"); if !ok { kalan.append(ad) } }
  func resim(_ ad: String) { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/ekran/\(ad).png")) }
  func hazirla() {
    let H = "return typeof misafirKayit==='function'&&typeof state!=='undefined'&&document.readyState==='complete'"
    for _ in 0..<60 { if js(H) == "true" { break }; bek(2) }
    _ = js("localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_yenilik_gordu','2026-12-13');setTimeout(()=>location.reload(),50)"); bek(6)
    for _ in 0..<40 { if js(H) == "true" { break }; bek(1.5) }; bek(2)
}
  // sayfadaki öğenin ekrandaki yeri: web görünümünün çerçevesi + sayfa içi konum
  func tut(_ a: XCUIApplication, _ sec: String) -> Bool {
    let r = js("const e=document.querySelector(\"\(sec)\");if(!e)return 'yok';e.scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,400));const k=e.getBoundingClientRect();return [(k.left+k.width/2)/innerWidth,k.top+k.height/2].join()").replacingOccurrences(of: "\"", with: "").split(separator: ",").compactMap { Double($0) }
    guard r.count == 2 else { kalan.append("öğe yok: " + sec); print("FOTO ❌ öğe yok", sec); return false }
    let f = a.webViews.firstMatch.frame
    _ = js("window.DK='';if(!window.DKB){window.DKB=1;addEventListener('touchstart',e=>{const t=e.touches[0];DK=Math.round(t.clientX)+','+Math.round(t.clientY)+' '+e.target.tagName+'.'+e.target.className},{capture:true,passive:true})}")
    a.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: f.minX + f.width * r[0], dy: f.minY + kay + r[1])).press(forDuration: 1.6); bek(1.2)
    let m = a.descendants(matching: .any).matching(NSPredicate(format: "label IN %@", ["Save to Photos", "Save Image", "Add to Photos", "Copy Subject", "Share…", "Share..."])).firstMatch.exists
    print("FOTO dokunulan", js("return DK"), "beklenen", r[1], "menü", m); return m }
  var kay = 0.0
  func kapat(_ a: XCUIApplication) { a.coordinate(withNormalizedOffset: CGVector(dx: 0.96, dy: 0.97)).tap(); bek(1) }
  // Aynı resim, sitenin gerçek stiliyle (tests/ios/foto.html): korumasızda menü ÇIKMALI, korumalıda ÇIKMAMALI
  func karsilastir(_ a: XCUIApplication, _ on: String) {
    _ = js("setTimeout(()=>location.href='/tests/ios/foto.html',50)"); for _ in 0..<30 { bek(2); if js("return !!document.querySelector('#r4')") == "true" { break } }; bek(2)
    for (i, (ad, bekle)) in [("korumasız resim", true), ("korumalı resim", false), ("profil fotoğrafı", false), ("büyütülmüş fotoğraf", false), ("korumasız resim (tekrar)", true)].enumerated() {
      let m = tut(a, "#r\(i)"); let sec = js("return String(getSelection())"); resim("\(on)-karsi-\(i)")
      kontrol("\(on): \(ad) menü \(bekle ? "çıkıyor" : "çıkmıyor")", m == bekle, "menü \(m)"); if !bekle { kontrol("\(on): \(ad) yazı seçilmiyor", sec == "\"\"", sec) }
      a.coordinate(withNormalizedOffset: CGVector(dx: 0.9, dy: 0.12)).tap(); bek(1.2); _ = js("getSelection().removeAllRanges()") } }
  func testUygulama() { let a = XCUIApplication(bundleIdentifier: "com.kulistr.kenartest"); a.launch(); hazirla(); hazirla(); karsilastir(a, "uygulama"); a.terminate(); XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
  func testSafari() { let a = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"); a.activate(); bek(4); hazirla(); karsilastir(a, "safari"); XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
}
