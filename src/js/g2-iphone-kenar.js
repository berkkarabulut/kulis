/* ============ iPHONE UYGULAMASI: SAAT ŞERİDİ (22 Aralık 2026) ============
   Uygulamada sayfa, saatin ve pilin durduğu şeridin altından başlıyor ama kaydırınca içerik o şeridin içinden de geçiyordu:
   itiraf yazıları saatin üstüne biniyor, kayıt ekranı açıkken arkadaki akış hem üstten hem klavyenin arkasından görünüyordu.
   Şeridi sayfanın rengindeki sabit bir kapak örter (62-iphone-kenar.css). Tarayıcıda ve Android'de hiç eklenmez.
   Test: gerçek iPhone simülatörü, .github/workflows/ios-kenar-test.yml */
var KULIS_EB=0;/* iPhone uygulamasında sayfanın sabit boyu; başka yerde 0 */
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
  // (26 Aralık 2026) Sayfa en alta inince iPhone görünen alanı alttaki çizginin payı kadar (iPad 20-25, iPhone 34 piksel) kısaltıyor; alt kenara tutunan
  // menü, destek balonu ve arka plan o an yukarı zıplıyordu. Artık üstten ölçülen, hiç değişmeyen boya (--eb) tutunurlar: css/62-iphone-kenar.css.
  // clientHeight hep kısa boyu verir (innerHeight ikisi arasında gidip gelir). Yazarken ölçülmez. Test: .github/workflows/ios-alt-test.yml
  {const k=document.documentElement,yaz=()=>{const e=document.activeElement;return !!e&&/^(INPUT|TEXTAREA)$/.test(e.tagName)};
    const olc=()=>{const h=k.clientHeight;if(h<240||(yaz()&&KULIS_EB))return;if(h!==KULIS_EB){KULIS_EB=h;k.style.setProperty("--eb",h+"px");k.classList.add("alt-sabit")}};
    olc();addEventListener("resize",olc);addEventListener("orientationchange",()=>[100,500].forEach(ms=>setTimeout(olc,ms)));
    addEventListener("focusout",()=>[200,700].forEach(ms=>setTimeout(olc,ms)));try{new ResizeObserver(olc).observe(k)}catch(e){}}
  // Uygulama 1.1'den itibaren klavyenin üstündeki ok ve tik çubuğu yok (AppDelegate). Sürümü tarayıcı kimliğindeki "KulisIOS/11" söyler
  const uygS=+((navigator.userAgent.match(/KulisIOS\/(\d+)/)||[])[1]||10),kok=document.documentElement;
  const yazi=e=>!!e&&(e.tagName==="TEXTAREA"||e.isContentEditable||(e.tagName==="INPUT"&&!/^(checkbox|radio|button|submit|file|range|color)$/.test(e.type)));
  if(uygS<11){
    // 1.0 + harici klavye: yazarken ekran küçülmüyorsa klavye dışarıda demektir, çubuk yazı kutusunun üstüne biner
    let tam=0;const bak=()=>{const v=vv?vv.height:innerHeight;tam=Math.max(tam,innerHeight,v);kok.classList.toggle("cubuk-ustte",yazi(document.activeElement)&&v>tam*.85)};
    addEventListener("focusin",()=>[600,1200].forEach(ms=>setTimeout(bak,ms)));addEventListener("focusout",()=>setTimeout(bak,60));
    if(vv)vv.addEventListener("resize",bak);addEventListener("orientationchange",()=>{tam=0});
  }else{
    // Sayfa en üstteyken saatin arkasını uygulama boyuyor, rengi theme-color'dan alıyor: kapakla hep aynı olsun
    const tm=$("#themeColor");let son="";const renk=()=>{if(document.hidden||!tm)return;const r=getComputedStyle(ustO).backgroundColor;if(r&&(r!==son||tm.content!==r)){son=r;tm.content=r}};
    renk();setInterval(renk,300);
    // Çubuk gidince klavyeyi kapatan tik de gitti: boş yere ya da mesajlara dokununca, listeyi aşağı çekince klavye kapanır
    let y0=0,x0=0,dl=null;
    document.addEventListener("touchstart",e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;dl=e.target},{passive:true});
    const kapat=e=>{const a=document.activeElement;if(!yazi(a)||!dl||!dl.closest)return;
      if(dl.closest("input,textarea,select,button,a,label,[contenteditable],[role=button],[role=dialog] [data-basi],.composer,.emo-panel,#emoPanel"))return;
      const t=e.changedTouches[0],dy=t.clientY-y0,dx=t.clientX-x0;
      if((Math.abs(dy)<8&&Math.abs(dx)<8)||(dy>60&&Math.abs(dx)<60))a.blur()};
    document.addEventListener("touchend",kapat,{passive:true});
  }
}catch(e){}}
