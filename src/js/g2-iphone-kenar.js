/* ============ iPHONE UYGULAMASI: SAAT ŞERİDİ (22 Aralık 2026) ============
   Uygulamada sayfa, saatin ve pilin durduğu şeridin altından başlıyor ama kaydırınca içerik o şeridin içinden de geçiyordu:
   itiraf yazıları saatin üstüne biniyor, kayıt ekranı açıkken arkadaki akış hem üstten hem klavyenin arkasından görünüyordu.
   Şeridi sayfanın rengindeki sabit bir kapak örter (62-iphone-kenar.css). Tarayıcıda ve Android'de hiç eklenmez.
   Test: gerçek iPhone simülatörü, .github/workflows/ios-kenar-test.yml */
if(IOS_UYG){try{
  document.documentElement.classList.add("ios-uyg");
  // iOS 17'den beri saat, arkasındaki renge göre siyah ya da beyaz yazılıyor. Daha eskisinde telefonun kendi moduna bakıyor: orada kapak da telefona uyar
  if(/iPhone OS 1[0-6]_/.test(navigator.userAgent))document.documentElement.classList.add("ios-eski");
  const ustO=document.createElement("div"),altO=document.createElement("div");ustO.id="ustOrt";altO.id="altOrt";
  for(const o of [ustO,altO]){o.setAttribute("aria-hidden","true");document.body.appendChild(o)}
  // klavye açılınca iPhone görünen alanı aşağı kaydırıyor, sayfanın boyu ise aynı kalıyor: kapak onunla gitsin; kayıt ekranı da klavyenin
  // üstünde kalan yere otursun, yoksa "Geri" ve kapatma işareti yukarıda, "Kod gönder" klavyenin altında kalıyor
  const vv=window.visualViewport;
  if(vv){
    const otur=()=>{const ky=vv.scale<=1.01,kay=ky?Math.max(0,vv.offsetTop):0,o=$("#onb"),g=document.getElementById("msfGeri");
      ustO.style.transform=kay?`translateY(${kay}px)`:"";
      const dar=ky&&o&&!o.hidden&&innerHeight-vv.height>80;
      if(o){o.style.top=dar?kay+"px":"";o.style.bottom=dar?"auto":"";o.style.height=dar?vv.height+"px":""}
      if(g){g.style.top="";if(dar&&kay)g.style.top=(parseFloat(getComputedStyle(g).top)||10)+kay+"px"}};
    vv.addEventListener("resize",otur);vv.addEventListener("scroll",otur);
    // iPhone klavye otururken alanı bazen haber vermeden kaydırıyor: kutuya girince birkaç kez daha bakılır
    addEventListener("focusin",()=>[150,400,800,1400].forEach(ms=>setTimeout(otur,ms)));addEventListener("focusout",()=>[150,500].forEach(ms=>setTimeout(otur,ms)));
    try{new MutationObserver(otur).observe($("#onb"),{attributes:true,attributeFilter:["hidden"]})}catch(e){}
  }
}catch(e){}}
