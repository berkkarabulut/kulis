/* ============ iPHONE: SOL KENARDAN SAĞA ÇEKİNCE GERİ (25 Aralık 2026) ============
   Uygulamada iPhone'un kendi "kenardan çek, geri dön" hareketi yok. Burada geri tuşuyla aynı yolu kullanır (63-geri-tusu.js): önce en üstteki pencere kapanır, sonra bir önceki sekmeye dönülür. Akış'ta açık bir şey yokken hiçbir şey yapmaz.
   - Sohbet ve yasal metin parmağın altında kayar; diğerlerinde kenarda bir ok belirir.
   - Az çekip bırakınca ya da geri itince vazgeçilir.
   - Kenardan başlayan çekiş, altındaki mesajı cevaplama, Eşleş kartı ve yatay listelerden önce gelir; kenardan içeride onlar aynen çalışır.
   - Safari'de ve ana ekrandaki Kulis'te iPhone'un kendi hareketi tutarsa (dokunma kesilir ya da geçmiş geri gider) bizimki çekilir, tutmazsa
     bizimki geri götürür. İkisi birden iki adım geri atamaz (son: 63-geri-tusu.js).
   Android'de telefonun kendi geri hareketi var, orada hiç çalışmaz.
   Test: tests/site/geri-kaydir.mjs ve gerçek iPhone simülatörü (.github/workflows/ios-geri-test.yml) */
const GK_KENAR=32;// soldan kaç pikselde başlayan çekiş geri sayılır
const GK_IPHONE=IOS_UYG||/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
if(GK_IPHONE&&window.kulisGeri){
  let k=null,mesgul=false,vazgec=false,ok=null,pid=null;
  const kok=document.documentElement,gor=e=>!!e&&!e.hidden;
  const YASAK="input[type=range],canvas,.crop-frame,.no-drag,[data-no-drag]";
  const olmaz=t=>{
    if(mesgul||kulisGeri.kapali||kulisGeri.kokte()||(t&&t.closest&&t.closest(YASAK)))return true;
    const v=window.visualViewport;if(v&&v.scale>1.01)return true;
    const u=ustEleman();if(u&&(u.id==="callscr"||ustZorunlu(u)))return true;// arama ve kapatılamayan pencere
    return gor($("#remLoad"))||(gor($("#onb"))&&!$("#msfGeri")&&!$("#msfDuvar"))};// açılış, zorunlu kayıt
  // parmakla birlikte kayacak ekran: sadece geri gelince gerçekten o kapanacaksa
  const kayan=()=>{const u=ustEleman();if(!u||$("#msfDuvar"))return null;if(u.id==="legal")return u;
    return u.id==="chat"&&!SECMOD&&!$("#emoPanel")&&!$("#araBar")&&!$("#dzBar")&&!$("#cvBar")?u:null};
  const birakEkran=(el)=>{if(el){el.style.translate="";el.style.transition="";el.classList.remove("gk-kayan")}kok.classList.remove("gk-cek")};
  const okGizle=()=>{if(ok){ok.style.transition="";ok.style.transform="";ok.style.opacity="";ok.classList.remove("hazir")}};
  const kilitle=()=>{
    k.yon=1;k.ust=ustEleman();k.el=kayan();
    // alttaki mesaj, kart ya da uzun basma başlamıştı: bırakmış gibi yap
    try{k.t.dispatchEvent(new PointerEvent("pointercancel",{bubbles:true,pointerId:pid==null?1:pid}))}catch(x){}
    APK.p=null;APK.bekle=false;// pencereyi aşağı çekme de başlamasın (80-alt-pencere-kaydir.js)
    const a=document.activeElement;if(k.el&&a&&a.blur&&a!==document.body)a.blur();
    if(k.el){k.el.classList.add("gk-kayan");k.el.style.transition="none";kok.classList.add("gk-cek")}
    else{if(!ok){ok=document.createElement("div");ok.id="gkOk";ok.setAttribute("aria-hidden","true");ok.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';document.body.appendChild(ok)}
      ok.style.top=Math.max(70,Math.min(innerHeight-70,k.y0))+"px";ok.style.transition="none"}};
  const esik=()=>k.el?innerWidth*.35:70;
  const ciz=()=>{const d=Math.max(0,k.dx);
    if(k.el)k.el.style.translate=d+"px 0";
    else{const p=Math.min(1,d/70);ok.style.transform=`translate3d(${p*62}px,-50%,0) scale(${.7+p*.3})`;ok.style.opacity=p;ok.classList.toggle("hazir",d>=70)}};
  const bitir=git=>{const s=k;k=null;if(!s||!s.yon)return;
    // çekerken arama geldiyse ya da pencere kendi kapandıysa geri gitme
    git=git&&!kulisGeri.kokte()&&ustEleman()===s.ust;
    const son=()=>{try{track("geri_kaydir",{e:s.ust?s.ust.id||"pencere":"sekme"})}catch(e){}kulisGeri.son=performance.now();kulisGeri.git()};
    if(!s.el){okGizle();if(git)son();return}
    mesgul=true;vazgec=false;s.el.style.transition="translate .22s cubic-bezier(.2,.7,.3,1)";s.el.style.translate=git?"100vw 0":"0px 0";
    setTimeout(()=>{try{if(git&&!vazgec&&ustEleman()===s.ust)son()}finally{birakEkran(s.el);mesgul=false}},230)};
  const dur=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
  addEventListener("pointerdown",e=>{if(e.isPrimary)pid=e.pointerId},{capture:true,passive:true});
  addEventListener("touchstart",e=>{
    if(k){bitir(false);return}// ikinci parmak: vazgeç
    const t=e.touches[0];if(e.touches.length!==1||t.clientX>GK_KENAR||olmaz(e.target))return;
    k={t:e.target,x0:t.clientX,y0:t.clientY,dx:0,yon:0,iz:[[performance.now(),t.clientX]]};
  },{capture:true,passive:true});
  addEventListener("touchmove",e=>{
    if(!k)return;const t=e.touches[0],dx=t.clientX-k.x0,dy=Math.abs(t.clientY-k.y0);k.dx=dx;
    if(!k.yon){
      if(dy>8&&dy>=dx||dx<-6){k=null;return}// dikey kaydırma ya da sola çekiş: karışma
      if(dx<8){if(dx>dy)dur(e);return}
      kilitle()}
    dur(e);const n=performance.now();k.iz.push([n,t.clientX]);while(k.iz.length>2&&n-k.iz[0][0]>100)k.iz.shift();
    ciz();
  },{capture:true,passive:false});
  addEventListener("touchend",e=>{if(!k)return;if(!k.yon){k=null;return}
    dur(e);const a=k.iz[0],b=k.iz[k.iz.length-1],bekledi=performance.now()-b[0]>90,hiz=!bekledi&&b[0]>a[0]?(b[1]-a[1])/(b[0]-a[0]):0;// px/ms
    bitir(hiz>-.2&&(k.dx>=esik()||(hiz>.3&&k.dx>36)))},{capture:true,passive:false});
  addEventListener("touchcancel",()=>bitir(false),{capture:true,passive:true});
  // tarayıcının kendi geri hareketi çalıştı: bizimki vazgeçer (63'teki popstate zaten geri götürdü)
  addEventListener("popstate",()=>{if(k)bitir(false);else if(mesgul)vazgec=true});
}
