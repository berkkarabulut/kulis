// Gerçek iPhone simülatöründe fotoğrafa basılı tutma (26 Aralık 2026): "Save to Photos" menüsü çıkmamalı.
// Önce koruma kapatılıp menünün ÇIKTIĞI görülür (test gerçekten yakalıyor mu), sonra korumalı hâli denenir.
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
    _ = js("document.querySelectorAll('#ckb').forEach(e=>e.remove());state.me={n:'testci',c:COLORS[1],s:signOf(5,12),g:'Erkek',age:'25-34',bio:'',b:{d:12,m:5,y:1996},ad:'Test',soyad:'Kişi',email:'t@ornek.com',provider:'email'};save();$('#onb').hidden=true;render();seedDemo();render();const c=document.createElement('canvas');c.width=c.height=600;const x=c.getContext('2d');x.fillStyle='#3a6';x.fillRect(0,0,600,600);x.fillStyle='#fc8';x.beginPath();x.arc(300,300,180,0,7);x.fill();window.FT=c.toDataURL('image/jpeg',.9);const k=state.chats[0].u;U[k].realAv=FT;U[k].realBn=FT;state.chats[0].msgs.push({me:false,kind:'img',src:FT})"); bek(1.5) }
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
  func senaryo(_ a: XCUIApplication, _ on: String) {
    // web görünümünün üst payı: bir kez dokunup sayfanın gördüğü yerle karşılaştır
    let f = a.webViews.firstMatch.frame; _ = js("window.D0=0;addEventListener('touchstart',e=>D0=e.touches[0].clientY,{once:true,capture:true})")
    a.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: 4, dy: f.minY + 330)).tap(); bek(0.6)
    kay = 330 - (Double(js("return D0")) ?? 330); print("FOTO üst pay", kay, f); _ = js("closeSheet();closeChat&&openIdx>=0&&closeChat()"); bek(0.6)
    let AC = "const s=document.createElement('style');s.id='korumasiz';s.textContent='img,.av,.cf-scrim,.m *{-webkit-touch-callout:default!important;pointer-events:auto!important;-webkit-user-drag:auto!important;-webkit-user-select:auto!important}';document.head.append(s)", KAPA = "document.getElementById('korumasiz')?.remove()"
    for (ad, ac, sec) in [("profil fotoğrafı", "showProfile(state.chats[0].u)", "#sheet .kpr .ust .av img"), ("büyütülen fotoğraf", "zoomImg(FT)", ".cf-scrim img")] {
      let t = "document.querySelectorAll('.cf-scrim').forEach(e=>e.remove());closeSheet()"
      _ = js(t + ";" + AC + ";" + ac); bek(1); let once = tut(a, sec); resim("\(on)-\(ad)-korumasiz"); kapat(a); _ = js(t); bek(0.6)
      kontrol("\(on): \(ad), koruma kapalıyken menü çıkıyor (test görüyor)", once)
      _ = js(KAPA + ";" + ac); bek(1); let sonra = tut(a, sec); resim("\(on)-\(ad)-korumali"); kontrol("\(on): \(ad) kaydedilemiyor", !sonra); kapat(a); _ = js(t); bek(0.6) }
    _ = js("openChat(0)"); bek(1.2); let s = tut(a, ".msgs .m.media img"); resim("\(on)-sohbet"); kontrol("\(on): sohbetteki fotoğraf kaydedilemiyor", !s); kapat(a); _ = js("document.querySelectorAll('.menu').forEach(e=>e.remove());closeSheet();closeChat()"); bek(0.6)
    _ = js("openSheet('<h2>Paylaş</h2><div class=\"sh-prev\"><img src=\"'+FT+'\"></div>')"); bek(1); let p = tut(a, ".sh-prev img"); resim("\(on)-paylas"); kontrol("\(on): kendi paylaşım görseli kaydedilebiliyor", p); kapat(a)
    kontrol("\(on): sayfa hatası yok", js("return JSON.stringify(window.__hata)").contains("[]"), js("return JSON.stringify(window.__hata)")) }
  // Bomboş sayfa: menüyü hangi ayar kapatıyor, hangisi açık bırakıyor (simülatörün kendisi menüyü çıkarıyor mu)
  func bosSayfa(_ a: XCUIApplication, _ on: String) {
    _ = js("setTimeout(()=>location.href='/tests/ios/foto.html',50)"); bek(4)
    for (i, ad) in ["düz resim", "data adresli resim", "callout kapalı", "sadece sürükleme kapalı", "dokunma çerçevede"].enumerated() {
      let m = tut(a, "#r\(i)"); let sec = js("return String(getSelection())"); resim("\(on)-bos-\(i)"); print("FOTO boş sayfa \(on):", ad, "menü", m, "seçilen yazı", sec); kapat(a) } }
  func testUygulama() { let a = XCUIApplication(bundleIdentifier: "com.kulistr.kenartest"); a.launch(); hazirla(); senaryo(a, "uygulama"); bosSayfa(a, "uygulama"); a.terminate(); XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
  func testSafari() { let a = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"); a.activate(); bek(4); hazirla(); senaryo(a, "safari"); bosSayfa(a, "safari"); XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
}
