// Sayfa en alta inince alt menü ve arka plan yerinden oynuyor mu (26 Aralık 2026). Gerçek simülatörde parmakla sürükler.
// Sayfaya komutlar tests/ios/sunucu.mjs üzerinden gider. Derleme, video ve ölçüm: .github/workflows/ios-alt-test.yml
import XCTest
final class Alt: XCTestCase {
  func js(_ k: String) -> String {
    var r = URLRequest(url: URL(string: "http://127.0.0.1:8765/__calistir")!); r.httpMethod = "POST"; r.httpBody = k.data(using: .utf8); r.timeoutInterval = 30
    var s = "HATA"; let b = expectation(description: "js")
    URLSession.shared.dataTask(with: r) { d, _, e in s = d.flatMap { String(data: $0, encoding: .utf8) } ?? "HATA \(String(describing: e))"; b.fulfill() }.resume()
    wait(for: [b], timeout: 35); return s }
  func bek(_ s: Double) { Thread.sleep(forTimeInterval: s) }
  let OLC = "const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.top),Math.round(b.bottom)]};const p=u=>{const d=document.createElement('div');d.style.cssText='position:absolute;visibility:hidden;height:'+u;document.body.append(d);const h=d.offsetHeight;d.remove();return h};return JSON.stringify({ih:innerHeight,vv:Math.round(visualViewport.height),ch:document.documentElement.clientHeight,y:Math.round(scrollY),sh:document.documentElement.scrollHeight,svh:p('100svh'),lvh:p('100lvh'),dvh:p('100dvh'),vh:p('100vh'),alt:p('env(safe-area-inset-bottom)'),ekran:screen.width+'x'+screen.height,nav:r('.nav-in'),balon:r('.ds-balon'),tab:state.tab})"
  func hazirla() {
    let H = "return typeof misafirKayit==='function'&&typeof state!=='undefined'&&document.readyState==='complete'"
    for _ in 0..<60 { if js(H) == "true" { break }; bek(2) }
    _ = js("localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_yenilik_gordu','2026-12-13');setTimeout(()=>location.reload(),50)"); bek(6)
    for _ in 0..<40 { if js(H) == "true" { break }; bek(1.5) }; bek(2)
    _ = js("document.querySelectorAll('#ckb').forEach(e=>e.remove());state.me={n:'testci',c:COLORS[1],s:signOf(5,12),g:'Erkek',age:'25-34',bio:'',b:{d:12,m:5,y:1996},ad:'Test',soyad:'Kişi',email:'t@ornek.com',provider:'email'};save();$('#onb').hidden=true;render();seedDemo();render()"); bek(1.5) }
  func sur(_ a: XCUIApplication, _ y: Double, _ y2: Double, hiz: XCUIGestureVelocity = .slow, tut: Double = 0.3) {
    a.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: y)).press(forDuration: 0.03, thenDragTo: a.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: y2)), withVelocity: hiz, thenHoldForDuration: tut); bek(0.5) }
  func kos(_ ad: String, _ hazirlik: String) {
    let yatay = ProcessInfo.processInfo.environment["YATAY"] == "1"
    let a = XCUIApplication(bundleIdentifier: "com.kulistr.kenartest"); a.launch(); if yatay { XCUIDevice.shared.orientation = .landscapeLeft }; hazirla()
    // kısa sayfa
    _ = js("const s=document.createElement('style');s.id='uz';s.textContent='#view{min-height:0!important}';document.head.append(s);state.tab='mesajlar';render();scrollTo(0,0)"); bek(1)
    print("ALT \(ad) kısa", js(OLC))
    _ = js(hazirlik); _ = js("document.querySelector('#uz').textContent='#view{min-height:'+(screen.height+screen.width*.1)+'px!important}.nav-in{background:#00FF00!important}'"); bek(1)
    print("ALT \(ad) üst", js(OLC)); print("ALT BASLA \(ad)")
    sur(a, 0.6, 0.45); print("ALT \(ad) orta", js(OLC))
    sur(a, 0.6, 0.2); sur(a, 0.6, 0.2); sur(a, 0.6, 0.3); print("ALT \(ad) alt", js(OLC)); sur(a, 0.4, 0.5); print("ALT \(ad) altın biraz üstü", js(OLC)); sur(a, 0.6, 0.35, hiz: .fast, tut: 0); bek(1); print("ALT \(ad) alt 2", js(OLC))
    let k = "return JSON.stringify([...document.querySelectorAll('.nav .nb')].map(e=>{const b=e.getBoundingClientRect();return [(b.left+b.width/2)/innerWidth,b.bottom,b.top,e.dataset.tab]}))"; print("ALT \(ad) butonlar", js(k))
    // en alttayken menünün en alt satırına basınca çalışıyor mu
    let ust = Double(js("return document.querySelector('.nav-in').getBoundingClientRect().bottom")) ?? 0, ih = Double(js("return innerHeight")) ?? 0
    let bas = Double(js("return document.querySelector('.nav .nb').getBoundingClientRect().left+20")) ?? 0
    let ustPay = a.frame.height - ih - (Double(js("return screen.height>innerHeight+40&&\(ih)<\(a.frame.height)-60?0:0")) ?? 0); print("ALT \(ad) çerçeve", a.frame, "menü altı", ust, "ustPay", ustPay)
    for (yer, d) in [("ortası", 34.0), ("en altı", 5.0)] {
      _ = js("state.tab='mesajlar';render();scrollTo(0,99999)"); bek(0.6)
      let r = (Double(js("return document.querySelector('.nav-in').getBoundingClientRect().bottom")) ?? 0) + (Double(js("return window.__ust||0")) ?? 0)
      a.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: bas, dy: r + USTPAY(a) - d)).tap(); bek(0.8); print("ALT \(ad) menünün \(yer) basınca →", js("return state.tab")) }
    a.terminate() }
  func USTPAY(_ a: XCUIApplication) -> Double { a.frame.width > 700 ? 32 : 62 }
  func testSimdiki() { kos("simdiki", "return 1") }
  func testSvh() { kos("svh", "const s=document.createElement('style');s.textContent='.nav{top:0;bottom:auto;height:100svh;align-items:flex-end;padding-bottom:4px!important}html.yilbasi body::before,#karTuval,#kenarSus{bottom:auto!important;height:100lvh!important}';document.head.append(s)") }
  func testPiksel() { kos("piksel", "const e=innerHeight;const s=document.createElement('style');s.textContent='.nav{top:0;bottom:auto;height:'+e+'px;align-items:flex-end;padding-bottom:4px!important}html.yilbasi body::before,#karTuval,#kenarSus{bottom:auto!important;height:'+(e+40)+'px!important}';document.head.append(s)") }
}
