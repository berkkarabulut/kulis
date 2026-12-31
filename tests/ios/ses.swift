// Gerçek iPhone simülatöründe sesli mesaj (26 Aralık 2026): dinleme, sıradakine geçme, sessiz modu, parmakla kayıt ve kilit.
// Mac makinesinde mikrofon yok: kayıtta mikrofonun yerine sayfanın ürettiği ton konur, kaydeden ve çeviren iPhone'un kendi motorudur.
// Sayfaya komutlar tests/ios/sunucu.mjs üzerinden gider. Derleme ve çalıştırma: .github/workflows/ios-ses-test.yml
import XCTest
final class Ses: XCTestCase {
  func js(_ k: String) -> String {
    var r = URLRequest(url: URL(string: "http://127.0.0.1:8765/__calistir")!); r.httpMethod = "POST"; r.httpBody = k.data(using: .utf8); r.timeoutInterval = 30
    var s = "HATA"; let b = expectation(description: "js")
    URLSession.shared.dataTask(with: r) { d, _, e in s = d.flatMap { String(data: $0, encoding: .utf8) } ?? "HATA \(String(describing: e))"; b.fulfill() }.resume()
    wait(for: [b], timeout: 35); return s }
  func bek(_ s: Double) { Thread.sleep(forTimeInterval: s) }
  var kalan: [String] = []
  func kontrol(_ ad: String, _ ok: Bool, _ not: String = "") { print("SES \(ok ? "✅" : "❌") \(ad) \(not)"); if !ok { kalan.append(ad) } }
  func resim(_ ad: String) { let p = XCUIScreen.main.screenshot().pngRepresentation; try? p.write(to: URL(fileURLWithPath: "/tmp/ekran/\(ad).png")) }
  // sayfadaki öğenin ekrandaki yeri (uygulamada ve Safari'de web görünümünün konumu eklenir)
  func yer(_ a: XCUIApplication, _ s: String) -> XCUICoordinate {
    let t = js("const r=document.querySelector(\(s)).getBoundingClientRect();return (r.x+r.width/2)+' '+(r.y+r.height/2)").replacingOccurrences(of: "\"", with: "").split(separator: " ").compactMap { Double($0) }
    return a.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: (t.first ?? 0) + kx, dy: (t.last ?? 0) + ky)) }
  // sayfanın ekrandaki kayması (üstteki saat çubuğu): bir dokunuşla ölçülür
  var kx = 0.0, ky = 0.0
  func ayarla(_ a: XCUIApplication) { _ = js("window.DOK=null;addEventListener('pointerdown',e=>{DOK=[e.clientX,e.clientY]},{once:true,capture:true})"); let x = 200.0, y = 420.0
    a.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y)).tap(); bek(0.6)
    let t = js("return DOK?DOK.join(' '):''").replacingOccurrences(of: "\"", with: "").split(separator: " ").compactMap { Double($0) }; if t.count == 2 { kx = x - t[0]; ky = y - t[1] }; print("SES kayma", kx, ky); _ = js("closeSheet()"); bek(0.4) }
  func hazirla() {
    let H = "return typeof misafirKayit==='function'&&typeof state!=='undefined'&&document.readyState==='complete'"
    for _ in 0..<60 { if js(H) == "true" { break }; bek(2) }
    _ = js("localStorage.setItem('kulis_remote','0');localStorage.setItem('kulis_yenilik_gordu','2026-12-13');setTimeout(()=>location.reload(),50)"); bek(6)
    for _ in 0..<40 { if js(H) == "true" { break }; bek(1.5) }; bek(2)
    _ = js("""
    document.querySelectorAll('#ckb').forEach(e=>e.remove());state.me={n:'testci',c:COLORS[1],s:signOf(5,12),g:'Erkek',age:'25-34',bio:'',b:{d:12,m:5,y:1996},ad:'Test',soyad:'Kişi',email:'t@ornek.com',provider:'email'};save();$('#onb').hidden=true;render();seedDemo();state.premium=true;render();closeSheet();openChat(0);
    window.ton=(t)=>{const n=16000*t,v=new DataView(new ArrayBuffer(44+n*2)),y=(o,s)=>[...s].forEach((k,i)=>v.setUint8(o+i,k.charCodeAt(0)));y(0,'RIFF');v.setUint32(4,36+n*2,true);y(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);y(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.sin(i/8)*9000,true);return URL.createObjectURL(new Blob([v.buffer],{type:'audio/wav'}))};
    window.LOG=[];window.gonderilen=[];window.MDV=!!navigator.mediaDevices;if(!navigator.mediaDevices)Object.defineProperty(navigator,'mediaDevices',{value:{},configurable:true});navigator.mediaDevices.getUserMedia=async()=>{const c=window.TC=window.TC||new AudioContext();await c.resume();const o=c.createOscillator(),d=c.createMediaStreamDestination(),g=c.createGain();g.gain.value=.4;o.connect(g);g.connect(d);o.start();LOG.push('mik '+(navigator.audioSession?navigator.audioSession.type:'yok'));return d.stream};
    window.KDB=window.KDB||{};sesGonder=async(c,parca,dur,dl)=>{try{const b=await sesBirlestir(parca);gonderilen.push({n:parca.length,tip:b.type,ham:parca[0].type,dur,dl:dl.length,b})}catch(e){gonderilen.push({hata:String(e)})}};
    """); bek(1.5)
    print("SES sayfa", js("return JSON.stringify({ua:navigator.userAgent,oturum:!!navigator.audioSession,webm:new Audio().canPlayType('audio/webm;codecs=opus'),mikrofonVar:window.MDV,kayit:['audio/mp4','audio/webm;codecs=opus'].map(t=>MediaRecorder.isTypeSupported(t))})")) }
  func dene(_ a: XCUIApplication, _ ad: String) {
    // 1) gelen sesler: dokun, sonuna kadar çalsın, sıradakine geçsin
    _ = js("const c=state.chats[0];c.msgs.push({id:'w1',me:false,kind:'voice',src:ton(2),dur:2,ts:Date.now()},{id:'w2',me:false,kind:'voice',src:ton(2),dur:2,ts:Date.now()});SES.konum={};window.IZ=[];drawChat();sohbetEnAlta();sesOge().addEventListener('timeupdate',()=>IZ.push([SES.mid,+SES.a.currentTime.toFixed(2),navigator.audioSession?navigator.audioSession.type:'yok']));['ended','error'].forEach(k=>SES.a.addEventListener(k,()=>IZ.push([k,SES.a.error&&SES.a.error.code])))"); bek(1); resim(ad + "-1-balon")
    yer(a, "'#msgs .m[data-mid=\"w1\"] .pl'").tap(); bek(1); resim(ad + "-2-caliyor"); bek(5)
    let iz = js("return JSON.stringify([IZ.filter(x=>x[0]==='w1').length,IZ.filter(x=>x[0]==='w2').length,Math.max(0,...IZ.filter(x=>x[0]==='w2').map(x=>x[1])),IZ.filter(x=>x[0]==='ended').length,[...new Set(IZ.filter(x=>x[1]>0.2&&x[0][0]==='w').map(x=>x[2]))],IZ.filter(x=>x[0]==='error').length,SES.src,navigator.audioSession&&navigator.audioSession.type])"); print("SES iz", iz)
    let v = js("const w=k=>IZ.filter(x=>x[0]===k&&x[1]>0.2);return w('w1').length>0&&w('w2').length>0&&IZ.filter(x=>x[0]==='ended').length>=2&&!SES.src")
    kontrol("\(ad): dokununca çalıyor, bitince sıradakine geçiyor, sonuna kadar", v == "true", iz)
    kontrol("\(ad): çalarken ses oturumu 'playback' (sessizde de duyulur), bitince eski hâline dönüyor", js("return !navigator.audioSession||(IZ.filter(x=>x[1]>0.2&&x[0][0]==='w').every(x=>x[2]==='playback')&&navigator.audioSession.type==='ambient')") == "true", iz)
    // 2) parmakla kayıt: basılı tut, bırak
    _ = js("LOG.length=0;gonderilen.length=0"); let m = yer(a, "'#chatIn .ses-mic'"); m.press(forDuration: 3.2); bek(2.5)
    let k1 = js("return JSON.stringify(gonderilen.map(x=>({...x,b:x.b&&x.b.size})).concat(LOG))")
    let olc = "const x=gonderilen[gonderilen.length-1];if(!x||!x.b)return JSON.stringify({ok:false,x:x&&x.hata});const ab=await x.b.arrayBuffer(),d=await new Promise((ok,no)=>{const c=new OfflineAudioContext(1,1,16000);c.decodeAudioData(ab,ok,no)});let t=0;const k=d.getChannelData(0);for(const v of k)t=Math.max(t,Math.abs(v));return JSON.stringify({ok:Math.abs(d.duration-x.dur)<=1&&t>.05,sn:+d.duration.toFixed(2),dur:x.dur,tepe:+t.toFixed(2),tip:x.tip,ham:x.ham,n:x.n})"
    let o1 = js(olc); kontrol("\(ad): basılı tut bırak, kayıt gidiyor; süresi doğru, içinde ses var", o1.contains("ok\\\":true"), o1 + " " + k1); resim(ad + "-3-kayit-sonrasi")
    kontrol("\(ad): mikrofon 'ambient' modunda açılmıyor", !k1.contains("mik ambient"), k1)
    // 3) yukarı kaydır: kilitlen, duraklat, dinle, devam et, gönder
    m.press(forDuration: 1.0, thenDragTo: m.withOffset(CGVector(dx: 0, dy: -110)), withVelocity: .slow, thenHoldForDuration: 0.2); bek(1); resim(ad + "-4-kilitli")
    let kl = js("return ($('#kyt')||{dataset:{}}).dataset.mod||'yok'"); kontrol("\(ad): yukarı kaydırınca kilitleniyor", kl.contains("kilitli"), kl)
    if kl.contains("kilitli") {
      yer(a, "'.kyt-dd'").tap(); bek(1); yer(a, "'.kyt-oy'").tap(); bek(0.9); let c = js("return $('#kyt').classList.contains('cal')+' '+$('.kyt-sure').textContent"); resim(ad + "-5-duraklat-dinle"); kontrol("\(ad): duraklatılan kayıt dinleniyor", c.contains("true"), c); bek(2.5)
      yer(a, "'.kyt-dd'").tap(); bek(2); yer(a, "'.kyt-git'").tap(); bek(2.5); let o2 = js(olc); kontrol("\(ad): iki parçalı kayıt tek ses olarak gidiyor", o2.contains("ok\\\":true") && o2.contains("n\\\":2"), o2) }
    // 4) sola kaydır: iptal
    let once = js("return gonderilen.length"); m.press(forDuration: 1.0, thenDragTo: m.withOffset(CGVector(dx: -190, dy: 0)), withVelocity: .slow, thenHoldForDuration: 0.1); bek(1.2); kontrol("\(ad): sola kaydırınca iptal", js("return gonderilen.length") == once && js("return !!$('#kyt')") == "false")
    // 5) dalgada sarma
    _ = js("state.chats[0].msgs.push({id:'w3',me:false,kind:'voice',src:ton(20),dur:20,ts:Date.now()});drawChat();sohbetEnAlta()"); bek(1); let d = yer(a, "'#msgs .m[data-mid=\"w3\"] .ses-dalga'"); d.withOffset(CGVector(dx: -40, dy: 0)).press(forDuration: 0.05, thenDragTo: d.withOffset(CGVector(dx: 30, dy: 0))); bek(0.6); yer(a, "'#msgs .m[data-mid=\"w3\"] .pl'").tap(); bek(1.5)
    let sr = js("return SES.a.currentTime"); resim(ad + "-6-sarma"); kontrol("\(ad): dalgada sarılan yerden çalıyor", (Double(sr) ?? 0) > 10, sr); _ = js("sesKapat()")
    // 6) canlıdaki eski kayıtlar gibi boşluklu webm: iPhone ne yapıyor (bilgi), çevirince düzeliyor mu
    print("SES boşluklu webm:", js("const b=await(await fetch('/tests/ios/bosluklu.webm')).blob(),a=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/webm'})));a.muted=true;a.play().catch(e=>a.h=String(e));await new Promise(r=>setTimeout(r,5000));return JSON.stringify({konum:a.currentTime,sure:String(a.duration),bitti:a.ended,hata:a.h||(a.error&&a.error.code)})"))
    kontrol("\(ad): sayfa hatası yok", js("return JSON.stringify(window.__hata)").contains("[]"), js("return JSON.stringify(window.__hata)")) }
  func testUygulama() { let a = XCUIApplication(bundleIdentifier: "com.kulistr.kenartest"); a.launch(); hazirla(); ayarla(a); dene(a, "uygulama"); a.terminate(); XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
  // 28 Aralık 2026: gelen aramada zil. Komutlar sayfaya parmak dokunuşu olmadan gider, yani gerçek gelen arama gibi
  func zil(_ a: XCUIApplication, _ ad: String) {
    let kur = "if(!window.ZK){window.ZK=1;window.ANL=[];const b=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...x){if(d===this.context.destination&&!(this instanceof AnalyserNode)){const n=this.context.createAnalyser();n.fftSize=2048;ANL.push(n);b.call(this,n);b.call(n,d);return d}return b.call(this,d,...x)}}"
    let eski = "const c=new (window.AudioContext||webkitAudioContext)();await new Promise(r=>setTimeout(r,900));const s=c.state,t=c.currentTime;c.close();return s+' '+t.toFixed(2)"
    let cal = "ANL.length=0;Object.assign(CALL,{id:'z',phase:'incoming',peer:'x'});ringStart(false);let m=0;const f=new Float32Array(2048);for(let i=0;i<110;i++){await new Promise(r=>setTimeout(r,40));for(const n of ANL.slice(-6)){n.getFloatTimeDomainData(f);for(const x of f)m=Math.max(m,Math.abs(x))}}const y=CALL.zil.yol,o=JSON.stringify({yol:y,tepe:+m.toFixed(2),motor:SES_CTX&&SES_CTX.state});ringStop();for(const k in CALL)delete CALL[k];CALL.id=null;return o"
    hazirla(); _ = js(kur); print("SES \(ad) dokunmadan önce, eski yöntem:", js(eski)); let z0 = js(cal); print("SES \(ad) hiç dokunmadan zil:", z0)
    ayarla(a); bek(1); print("SES \(ad) dokunduktan sonra, eski yöntem:", js(eski)); let z1 = js(cal); kontrol("\(ad): dokunulmuş sayfada gelen arama zili çalıyor", z1.contains("motor\\\",") && !z1.contains("tepe\\\":0,"), z1)
    XCUIDevice.shared.press(.home); bek(4); a.activate(); bek(3); let z2 = js(cal); print("SES \(ad) ana ekrandan dönünce zil:", z2); a.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)).tap(); bek(1); _ = js("closeSheet()"); let z3 = js(cal); kontrol("\(ad): ana ekrandan dönüp dokununca zil çalıyor", !z3.contains("yol\\\":\\\"\\\"") , z3) }
  func testZil() { let a = XCUIApplication(bundleIdentifier: "com.kulistr.kenartest"); a.launch(); zil(a, "uygulama"); a.terminate(); XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
  func testZilSafari() { let a = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"); a.activate(); zil(a, "safari"); a.terminate(); XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
  // 30 Aralık 2026: Kulis FM ekran kilitlenince de çalsın. Eski hâl ("ambient") da ölçülür: orada durduğunu görmezsek test bir şey kanıtlamıyor demektir
  func radyo(_ a: XCUIApplication, _ ad: String) {
    hazirla(); ayarla(a); print("SES \(ad) oturum:", js("return navigator.audioSession?navigator.audioSession.type:'yok'"))
    _ = js("closeSheet();closeChat();FM_KANAL.kendi.url=location.origin+'/__yayin';R.fm='kendi';state.tab='akis';render();fmAkisHap();document.querySelector('.fm-akis-i').scrollIntoView({block:'center'})"); bek(1)
    yer(a, "'.fm-akis-i'").tap(); for _ in 0..<20 { bek(2); if js("return FM.caliyor") == "true" { break } }; bek(2); resim(ad + "-radyo")
    kontrol("\(ad): radyo parmakla açılıyor", js("return FM.caliyor") == "true", js("return JSON.stringify([FM.caliyor,FM.yukleniyor,FM.ses&&FM.ses.error&&FM.ses.error.code])"))
    func olc(_ kilit: Bool) -> Double {
      _ = js("window.B0=[Date.now(),FM.ses.currentTime]"); bek(0.3)
      if kilit { XCUIDevice.shared.perform(NSSelectorFromString("pressLockButton")) } else { XCUIDevice.shared.press(.home) }
      bek(25); resim(ad + (kilit ? "-kilit" : "-ana-ekran"))
      if kilit { XCUIDevice.shared.press(.home); bek(1.5); XCUIDevice.shared.press(.home); bek(1.5) }
      a.activate(); bek(2)
      let t = js("return String(((FM.ses.currentTime-B0[1])/((Date.now()-B0[0])/1000)).toFixed(2))").replacingOccurrences(of: "\"", with: ""); print("SES \(ad) kilit=\(kilit) çalma oranı:", t, js("return navigator.audioSession?navigator.audioSession.type:'yok'")); return Double(t) ?? -1 }
    let o1 = olc(false); kontrol("\(ad): ana ekrana çıkınca radyo sürüyor", o1 > 0.85, "\(o1)")
    let o2 = olc(true); kontrol("\(ad): ekran kilitlenince radyo sürüyor", o2 > 0.85, "\(o2)")
    _ = js("if(navigator.audioSession)navigator.audioSession.type='ambient';if(FM.ses.paused)FM.ses.play()"); bek(2); print("SES \(ad) ESKİ HÂL kilitte (düşük çıkmalı):", olc(true)) }
  func testRadyo() { let a = XCUIApplication(bundleIdentifier: "com.kulistr.kenartest"); a.launch(); radyo(a, "uygulama"); a.terminate(); XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
  func testRadyoSafari() { let a = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari"); a.activate(); radyo(a, "safari"); a.terminate(); XCTAssert(kalan.isEmpty, kalan.joined(separator: "; ")) }
}
