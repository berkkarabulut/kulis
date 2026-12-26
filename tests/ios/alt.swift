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
    a.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: y)).press(forDuration: 0.03, thenDragTo: a.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: y2)), withVelocity: hiz, thenHoldForDuration: tut); bek(1.3) }
  var kalan: [String] = [], n = 0
  func kontrol(_ ad: String, _ ok: Bool, _ not: String = "") { n += 1; print("ALT \(ok ? "✅" : "❌") \(ad) \(ok ? "" : not)"); if !ok { kalan.append(ad) } }
  func resim(_ ad: String) { let p = XCUIScreen.main.screenshot().pngRepresentation; try? p.write(to: URL(fileURLWithPath: "/tmp/ekran/\(ad).png")) }
  // alt menü ve üstünde duran parçaların yeri (üst,alt): sayfa neredeyse neresi olursa olsun aynı kalmalı
  let YER = "const r=s=>{const e=document.querySelector(s);if(!e)return s+' yok';const b=e.getBoundingClientRect(),y=window.__y=window.__y||{};/* o ekranda gizliyse son yeri */if(b.width)y[s]=Math.round(b.top)+'-'+Math.round(b.bottom);return s+' '+y[s]};dsBalonGuncelle();return ['.nav-in','.ds-balon','#dFm','#dYt','#dGip','#dSs'].map(r).join(' | ')"
  func num(_ k: String) -> Double { Double(js(k)) ?? -1 }
  func uzat(_ on: Bool) { _ = js("document.querySelector('#uz').textContent=" + (on ? "'#view{min-height:'+(innerHeight+260)+'px!important}'" : "'#view{min-height:0!important}'")); bek(0.4) }
  func kos(_ ad: String, _ yon: UIDeviceOrientation) {
    let a = XCUIApplication(bundleIdentifier: "com.kulistr.kenartest"); a.launch(); XCUIDevice.shared.orientation = yon; bek(2); hazirla()
    // simülatör bazen dönmüyor: dönene kadar yeniden dene
    let yan = yon != .portrait; for _ in 0..<6 { if (js("return innerWidth>innerHeight") == "true") == yan { break }; XCUIDevice.shared.orientation = .portrait; bek(2); XCUIDevice.shared.orientation = yon; bek(3) }
    kontrol("\(ad): ekran doğru yönde", (js("return innerWidth>innerHeight") == "true") == yan)
    print("ALT \(ad) ölçü", js(OLC), a.frame, js("return 'eb '+KULIS_EB+' '+document.documentElement.className"))
    kontrol("\(ad): sabit boy ölçüldü", num("return KULIS_EB") > 240 && js("return document.documentElement.classList.contains('alt-sabit')") == "true")
    _ = js("dsKarsilaKapat(true);const s=document.createElement('style');s.id='uz';document.head.append(s);const e=(i,c,t)=>{const d=document.createElement('div');d.id=i;d.className=c;d.innerHTML=t;document.body.append(d)};e('dFm','fm-chip','<b>Kulis FM</b>');e('dYt','fm-yt gor','');e('dGip','gip acik','<span class=gip-m><b>İpucu</b><p>deneme</p></span>');e('dSs','sec-bar ss-bar','<b>3 seçildi</b>')")
    var ilk = ""
    for t in ["mesajlar", "akis", "kesfet", "ben"] {
      _ = js("state.tab='\(t)';render();scrollTo(0,0)"); uzat(true); bek(1.6)  // destek balonu kayarken küçülüyor, eski boyuna dönsün
      let o0 = js(YER); if ilk.isEmpty { ilk = o0; print("ALT \(ad) yerler", o0) }
      kontrol("\(ad) \(t): en üstte menü yerinde", o0 == ilk, o0)
      sur(a, 0.55, 0.45); let y1 = num("return scrollY"), o1 = js(YER); kontrol("\(ad) \(t): kayarken menü yerinde", o1 == ilk, "\(y1) " + o1)
      for _ in 0..<12 { if num("return document.documentElement.scrollHeight-scrollY-document.documentElement.clientHeight") < 2 { break }; sur(a, 0.65, 0.2, hiz: .fast, tut: 0) }
      if t == "kesfet" { _ = js("scrollTo(0,99999)"); bek(0.8) }  // Keşfet'te parmak Eşleş kartını tutuyor
      sur(a, 0.6, 0.35); let k = num("return document.documentElement.scrollHeight-scrollY-document.documentElement.clientHeight"), ih = num("return innerHeight"), o2 = js(YER)
      kontrol("\(ad) \(t): en alta inildi", k < 2, "\(k)"); kontrol("\(ad) \(t): en altta menü yerinde", o2 == ilk, "ih \(ih) " + o2); if t == "mesajlar" || t == "akis" { _ = js("for(const i of ['dFm','dYt','dGip','dSs'])document.getElementById(i).style.visibility='hidden'"); bek(1); resim("\(ad)-\(t)-alt") }
      sur(a, 0.4, 0.5); let o3 = js(YER); kontrol("\(ad) \(t): biraz yukarı çıkınca menü yerinde", o3 == ilk, o3); if t == "mesajlar" || t == "akis" { bek(1); resim("\(ad)-\(t)-orta"); _ = js("for(const i of ['dFm','dYt','dGip','dSs'])document.getElementById(i).style.visibility=''") } }
    _ = js("state.tab='mesajlar';render();scrollTo(0,0)"); uzat(false); bek(1.6); let o4 = js(YER); kontrol("\(ad): kısa sayfada menü yerinde", o4 == ilk, o4)
    // klavye açılıp kapanınca
    let eb = js("return KULIS_EB"); _ = js("showConfess()"); bek(1); _ = js("const t=document.querySelector('#sheet textarea,.sheet textarea');t&&t.focus()"); bek(2.5); resim("\(ad)-klavye")
    kontrol("\(ad): klavye açıkken boy değişmiyor", js("return KULIS_EB") == eb, js("return KULIS_EB+' '+innerHeight+' '+document.documentElement.clientHeight")); _ = js("document.activeElement.blur();sheetGuard=null;closeSheet()"); bek(2)
    _ = js("document.querySelectorAll('.cf-scrim').forEach(e=>e.remove())"); let o5 = js(YER); kontrol("\(ad): klavye kapanınca menü yerinde", o5 == ilk && js("return KULIS_EB") == eb, o5)
    _ = js("openChat(0)"); bek(1); _ = js("document.querySelector('#mIn').focus()"); bek(2); _ = js("document.activeElement.blur();closeChat()"); bek(2); let o6 = js(YER); kontrol("\(ad): sohbetten dönünce menü yerinde", o6 == ilk, o6)
    // en alttayken menüye parmakla basınca (ekran görüntüsündeki yer = sayfadaki yer + üst pay)
    for i in ["dFm", "dYt", "dGip", "dSs"] { _ = js("document.getElementById('\(i)').remove()") }
    let ust = a.frame.height > a.frame.width && a.frame.width < 700 ? 62.0 : (yon == .portrait ? 32.0 : 32.0)
    for (yer, d) in [("ortasına", 34.0), ("en altına", 6.0)] { for uzun in [true, false] {
      _ = js("state.tab='mesajlar';render()"); uzat(uzun); _ = js("scrollTo(0,99999)"); bek(1)
      let x = num("return document.querySelector('.nav .nb').getBoundingClientRect().left+20"), y = num("return document.querySelector('.nav-in').getBoundingClientRect().bottom")
      a.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y + ust - d)).tap(); bek(0.8); let t = js("return state.tab"); kontrol("\(ad): \(uzun ? "uzun" : "kısa") sayfada menünün \(yer) basılıyor", t == "\"akis\"", t) } }
    kontrol("\(ad): balona basınca destek açılıyor", { _ = js("scrollTo(0,99999)"); bek(1.2); let x = num("const b=$('#dsBalon').getBoundingClientRect();return b.left+29"), y = num("return $('#dsBalon').getBoundingClientRect().top+29"); a.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y + ust)).tap(); bek(1); return js("return !!$('#dsIc')") == "true" }())
    kontrol("\(ad): sayfa hatası yok", js("return JSON.stringify(window.__hata)").contains("[]"), js("return JSON.stringify(window.__hata)"))
    print("ALT \(ad) \(n - kalan.count)/\(n)"); a.terminate(); XCUIDevice.shared.orientation = .portrait; XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
  func testDik() { kos("dik", .portrait) }
  func testYatay() { if UIDevice.current.userInterfaceIdiom == .pad { kos("yatay", .landscapeLeft) } }
}
