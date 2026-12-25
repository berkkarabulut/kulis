/* ============ TARAYICI / TELEFON GERİ TUŞU ============
   Geri: önce en üstteki pencere (alt sayfa, yönetim, yasal metin, sohbet) kapanır, sonra bir önceki sekmeye dönülür, en sonda siteden çıkılır.
   Uygulama kökte değilken geçmişte tek bir "bekçi" kaydı tutulur; geri basılınca o harcanır, gerekirse yeniden konur. Arama ekranı geri ile kapanmaz. */
{
  let sekmeYigin=[],sonSekme=null,donuyor=false;
  const by=i=>document.getElementById(i),acik=s=>{const e=by(s);return !!(e&&e.classList.contains("open"))};
  const msfAcik=()=>!!by("msfDuvar")||(!!by("msfGeri")&&by("onb")&&!by("onb").hidden);
  // geri ile kapanabilen bir pencere var mı (büyütülmüş fotoğraf, hikâye, önizleme, soru penceresi…)
  const ustAcik=()=>{const e=typeof ustEleman==="function"&&ustEleman();return !!(e&&!ustZorunlu(e))};
  const kokte=()=>!msfAcik()&&!ustAcik()&&!acik("scrim")&&!acik("adm")&&!acik("legal")&&!acik("chat")&&!acik("callscr")&&!sekmeYigin.length&&state.tab==="akis";
  const bekciVar=()=>!!(history.state&&history.state.kg);
  const bekciKoy=()=>{try{if(!kokte()&&!bekciVar())history.pushState({kg:1},"",location.href)}catch(e){}};
  const sonra=()=>setTimeout(bekciKoy,0);
  const r0=render;render=function(){
    if(!donuyor&&sonSekme&&state.tab!==sonSekme){const i=sekmeYigin.lastIndexOf(state.tab);if(i>=0)sekmeYigin.length=i;else sekmeYigin.push(sonSekme);if(state.tab==="akis")sekmeYigin=[];if(sekmeYigin.length>15)sekmeYigin.shift()}
    sonSekme=state.tab;const s=r0.apply(this,arguments);sonra();return s};
  const os0=openSheet;openSheet=function(){const s=os0.apply(this,arguments);sonra();return s};
  if(typeof misafirDuvar==="function"){const md0=misafirDuvar;misafirDuvar=function(){const s=md0.apply(this,arguments);sonra();return s}}
  if(typeof misafirKayit==="function"){const mk0=misafirKayit;misafirKayit=function(){const s=mk0.apply(this,arguments);sonra();return s}}
  const oc0=openChat;openChat=function(){const s=oc0.apply(this,arguments);sonra();return s};
  // yönetim paneli / yasal metin gibi geç yüklenen pencereler için: her dokunuştan sonra bir kez bak
  document.addEventListener("click",()=>{setTimeout(bekciKoy,450)});
  function geriIsle(){
    // misafir: üyelik penceresi ya da misafirin açtığı kayıt ekranı geri ile kapanır, siteden atmaz
    {const d=by("msfDuvar");if(d&&!document.querySelector(".cf-scrim")){d.remove();return}if(ustKapat("geri"))return;const g=by("msfGeri");if(g&&by("onb")&&!by("onb").hidden){g.click();return}}
    if(sekmeYigin.length||state.tab!=="akis"){donuyor=true;try{state.tab=sekmeYigin.pop()||"akis";render();scrollTo(0,0)}finally{donuyor=false}return}
  }
  addEventListener("popstate",e=>{
    if(window.kulisGeri&&performance.now()-kulisGeri.son<800){bekciKoy();return}// aynı çekişi az önce h8-geri-kaydir.js işledi
    if(kokte()){try{history.back()}catch(x){}return}// kökteyiz: kalan bekçi kaydını da geç, siteden çık
    geriIsle();bekciKoy();
  });
  sonSekme=state.tab;sonra();
  // iPhone'da sol kenardan sağa çekme de aynı yolu kullanır (h8-geri-kaydir.js)
  window.kulisGeri={kokte,son:-1e9,git(){geriIsle();bekciKoy()}};
  // Android uygulaması (Capacitor): donanım geri tuşu. Önce açık olan kapanır / bir önceki sekmeye dönülür;
  // Akış ana ekranında hiçbir şey açık değilken "Kulis'ten çıkmak istiyor musun?" diye sorulur (12 Aralık 2026).
  try{const C=window.Capacitor,A=C&&C.isNativePlatform&&C.isNativePlatform()&&C.Plugins&&C.Plugins.App;
    if(A&&A.addListener)A.addListener("backButton",()=>{
      if(!kokte()){geriIsle();bekciKoy();return}
      track("cikis_sor");
      openSheet(`<div class="cikis-sor"><h2>Kulis'ten çıkmak istiyor musun?</h2><div class="cikis-dug"><button class="btn line" id="cikKal">Kal</button><button class="btn" id="cikCik">Çık</button></div></div>`);
      $("#cikKal").onclick=closeSheet;$("#cikCik").onclick=()=>{track("cikis_evet");closeSheet();try{A.exitApp()}catch(e){}};
    })}catch(e){}
}
