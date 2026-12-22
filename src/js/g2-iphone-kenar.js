/* ============ iPHONE UYGULAMASI: SAAT ŞERİDİ (22 Aralık 2026) ============
   Uygulamada sayfa, saatin ve pilin durduğu şeridin altından başlıyor ama kaydırınca içerik o şeridin içinden de geçiyordu:
   itiraf yazıları saatin üstüne biniyor, kayıt ekranı açıkken arkadaki akış hem üstten hem klavyenin arkasından görünüyordu.
   Şeridi sayfanın rengindeki sabit bir kapak örter (62-iphone-kenar.css). Tarayıcıda ve Android'de hiç eklenmez.
   Test: gerçek iPhone simülatörü, .github/workflows/ios-kenar-test.yml */
if(IOS_UYG){try{
  document.documentElement.classList.add("ios-uyg");
  const ustO=document.createElement("div"),altO=document.createElement("div");ustO.id="ustOrt";altO.id="altOrt";
  for(const o of [ustO,altO]){o.setAttribute("aria-hidden","true");document.body.appendChild(o)}
  // klavye açılınca iPhone görünen alanı aşağı kaydırabiliyor: kapak onunla gitsin
  const vv=window.visualViewport;
  if(vv){const otur=()=>{ustO.style.transform=vv.offsetTop>0&&vv.scale<=1.01?`translateY(${vv.offsetTop}px)`:""};vv.addEventListener("resize",otur);vv.addEventListener("scroll",otur)}
}catch(e){}}
