// Gerçek iPhone simülatöründe parmakla sol kenardan çekme (25 Aralık 2026): Kulis uygulaması ve Safari.
// Sayfaya komutlar tests/ios/sunucu.mjs üzerinden gider. Derleme ve çalıştırma: .github/workflows/ios-geri-test.yml
import XCTest
final class Geri: XCTestCase {
  func js(_ k: String) -> String {
    var r = URLRequest(url: URL(string: "http://127.0.0.1:8765/__calistir")!); r.httpMethod = "POST"; r.httpBody = k.data(using: .utf8); r.timeoutInterval = 30
    var s = "HATA"; let b = expectation(description: "js")
    URLSession.shared.dataTask(with: r) { d, _, e in s = d.flatMap { String(data: $0, encoding: .utf8) } ?? "HATA \(String(describing: e))"; b.fulfill() }.resume()
    wait(for: [b], timeout: 35); return s }
  func bek(_ s: Double) { Thread.sleep(forTimeInterval: s) }
  var kalan: [String] = [], n = 0
  func kontrol(_ ad: String, _ ok: Bool, _ not: String = "") { n += 1; print("GERI \(ok ? "✅" : "❌") \(ad) \(ok ? "" : not)"); if !ok { kalan.append(ad) } }
  func resim(_ ad: String) { let p = XCUIScreen.main.screenshot().pngRepresentation; try? p.write(to: URL(fileURLWithPath: "/tmp/ekran/\(ad).png")) }
  func cek(_ a: XCUIApplication, _ x: Double, _ y: Double, _ x2: Double, _ y2: Double? = nil, hiz: XCUIGestureVelocity = .default, tut: Double = 0) {
    let o = a.coordinate(withNormalizedOffset: .zero), w = a.frame.width, h = a.frame.height
    o.withOffset(CGVector(dx: x, dy: h * y)).press(forDuration: 0.03, thenDragTo: o.withOffset(CGVector(dx: x2 < 1 ? w * x2 : x2, dy: h * (y2 ?? y))), withVelocity: hiz, thenHoldForDuration: tut); bek(1.1) }
  let D = "return [openIdx>=0&&$('#chat').classList.contains('open')?'sohbet':'-',$('#scrim').classList.contains('open')?'pencere':'-',state.tab,$('#chat').style.translate?'iz':'-'].join()"
  func d() -> String { js(D).replacingOccurrences(of: "\"", with: "") }
  func hazirla() {
    let H = "return typeof misafirKayit==='function'&&typeof state!=='undefined'&&document.readyState==='complete'"
    for _ in 0..<60 { if js(H) == "true" { break }; bek(2) }
    _ = js("localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_yenilik_gordu','2026-12-13');setTimeout(()=>location.reload(),50)"); bek(6)
    for _ in 0..<40 { if js(H) == "true" { break }; bek(1.5) }; bek(2)
    _ = js("document.querySelectorAll('#ckb').forEach(e=>e.remove());state.me={n:'testci',c:COLORS[1],s:signOf(5,12),g:'Erkek',age:'25-34',bio:'',b:{d:12,m:5,y:1996},ad:'Test',soyad:'Kişi',email:'t@ornek.com',provider:'email'};save();$('#onb').hidden=true;render();seedDemo();render();window.PS=0;addEventListener('popstate',()=>PS++)"); bek(1.5)
    print("GERI sayfa", js("return JSON.stringify({ios:IOS_UYG,ua:navigator.userAgent.slice(-70),en:innerWidth,boy:innerHeight,sohbet:state.chats.length,geri:typeof kulisGeri})")) }
  func sohbetAc(_ a: XCUIApplication) { _ = js("closeSheet();if(openIdx>=0)closeChat();state.tab='akis';render();state.tab='mesajlar';render();scrollTo(0,0)"); bek(0.5)
    a.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.45)).press(forDuration: 0.01, thenDragTo: a.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.47))); bek(0.4)
    _ = js("closeSheet();openChat(0)"); bek(0.9) }
  func testUygulama() {
    let a = XCUIApplication(bundleIdentifier: "com.kulistr.kenartest"); a.launch(); hazirla()
    for (ad, x) in [("ekranın tam kenarından", 1.0), ("kenarın biraz içinden", 14.0), ("28 pikselden", 28.0)] {
      sohbetAc(a); let o = d(); cek(a, x, 0.5, 0.75); kontrol("uygulama: \(ad) çekince sohbet kapanıyor, Mesajlar'a dönüyor", o.hasPrefix("sohbet") && d() == "-,-,mesajlar,-", o + " → " + d()) }
    sohbetAc(a); cek(a, 3, 0.4, 0.2, hiz: .slow, tut: 0.4); kontrol("uygulama: az çekince açık kalıyor", d() == "sohbet,-,mesajlar,-", d())
    cek(a, 3, 0.4, 0.35, hiz: .fast); kontrol("uygulama: hızlı ve kısa çekince kapanıyor", d() == "-,-,mesajlar,-", d())
    sohbetAc(a); _ = js("$('#mIn').focus()"); bek(2.5); resim("klavye"); cek(a, 3, 0.35, 0.75); resim("klavye-sonra"); kontrol("uygulama: klavye açıkken kapanıyor", d() == "-,-,mesajlar,-", d())
    kontrol("uygulama: klavyeden sonra sayfa yerli yerinde", js("return getComputedStyle($('.shell')).visibility+getComputedStyle($('.nav')).visibility+Math.round(visualViewport.offsetTop)+$('#chat').style.transform").contains("visiblevisible0\""), js("return getComputedStyle($('.shell')).visibility+getComputedStyle($('.nav')).visibility+Math.round(visualViewport.offsetTop)+$('#chat').style.transform"))
    sohbetAc(a); _ = js("$('#gifB')?$('#gifB').click():openSheet('<h2>Deneme</h2><p>yazı</p>');if(!$('#scrim').classList.contains('open'))openSheet('<h2>Deneme</h2><p>yazı</p>')"); bek(0.8); let p0 = d(); cek(a, 3, 0.7, 0.6)
    kontrol("uygulama: pencere açıkken sadece pencere kapanıyor", p0.contains("pencere") && d() == "sohbet,-,mesajlar,-", p0 + " → " + d())
    _ = js("closeChat();closeSheet();state.tab='ben';render()"); bek(0.5); cek(a, 3, 0.5, 0.6); let b1 = d(); cek(a, 3, 0.5, 0.6); let b2 = d(); cek(a, 3, 0.5, 0.6); resim("akis")
    kontrol("uygulama: Profil → Mesajlar → Akış, sonra duruyor", b1 == "-,-,mesajlar,-" && b2 == "-,-,akis,-" && d() == "-,-,akis,-", [b1, b2, d()].joined(separator: " → "))
    _ = js("scrollTo(0,0)"); bek(0.4); cek(a, 10, 0.75, 14, 0.35); kontrol("uygulama: kenardan yukarı kaydırınca sayfa kayıyor", (Double(js("return scrollY")) ?? 0) > 60, js("return scrollY"))
    kontrol("uygulama: sayfa hatası yok", js("return JSON.stringify(window.__hata)").contains("[]"), js("return JSON.stringify(window.__hata)"))
    a.terminate(); XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
  func testSafari() {
    let a = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"); a.activate(); bek(4); hazirla(); sohbetAc(a); resim("safari-1")
    // 1) Safari'nin kendi hareketi: boş sayfada ve Kulis'te (bizimki kapalıyken). Bilgi amaçlı, simülatörün parmağı her zaman kenar sayılmıyor
    for acik in [false, true] { for x in [0.0, 1.0, 14.0] { sohbetAc(a); _ = js("kulisGeri.kapali=\(!acik);PS=0;window.OL=[];for(const t of ['touchstart','touchmove','touchend','touchcancel'])if(!window.OLB)addEventListener(t,e=>OL.push(t[5]),{capture:true,passive:true});window.OLB=1"); let o = d(); cek(a, x, 0.5, 0.8); bek(1); let s = d(), ps = js("return PS+' '+OL.join('')")
        print("GERI safari bizimki \(acik ? "açık" : "kapalı") x=\(x):", o, "→", s, "popstate ve olaylar", ps)
        if acik { kontrol("safari: \(Int(x)). pikselden çekince tek adım geri", o == "sohbet,-,mesajlar,-" && s == "-,-,mesajlar,-", o + " → " + s + " " + ps) } } }
    resim("safari-2")
    _ = js("if(openIdx>=0)closeChat();state.tab='akis';render();state.tab='mesajlar';render();state.tab='ben';render()"); bek(1); cek(a, 1, 0.5, 0.8); let b1 = d(); cek(a, 1, 0.5, 0.8); let b2 = d()
    kontrol("safari: Profil → Mesajlar → Akış, siteden çıkmıyor", b1 == "-,-,mesajlar,-" && b2 == "-,-,akis,-", b1 + " → " + b2)
    sohbetAc(a); if a.buttons["Back"].exists { a.buttons["Back"].tap() } else { a.coordinate(withNormalizedOffset: CGVector(dx: 0.1, dy: 0.935)).tap() }; bek(1.2); kontrol("safari: alttaki geri oku tek adım geri", d() == "-,-,mesajlar,-", d())
    _ = js("setTimeout(()=>location.href='/tests/ios/duz.html',50)"); bek(3); a.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.3)).tap(); bek(2)
    for x in [0.0, 1.0] { let o = js("return location.hash"); cek(a, x, 0.5, 0.8); bek(1); print("GERI boş sayfa x=\(x):", o, "→", js("return location.pathname+location.hash+' '+OL.join('')")) }
    XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
}
