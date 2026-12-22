/* ============ iPHONE → APP STORE (21 Aralık 2026) ============
   Kulis iPhone uygulaması 21 Aralık 2026'da Apple incelemesine gönderildi. Android'deki Google Play yönlendirmesinin
   (d3-play-yonlendir.js, e1-android-duyuru.js) iPhone karşılığı. Sadece appStoreAcik() iken çalışır:
   04-yardimci.js'te APPSTORE_CANLI=true olunca (Apple onayı) ya da önizleme için ?appstore_dene=1 ile.
   iPhone/iPad'den TARAYICIYLA girenler (uygulamanın içi değil) için:
   1. Altta ince "Kulis App Store'da · İndir" bandı. Kapatılırsa 3 gün çıkmaz. Kayıt/giriş ekranına binmez.
   2. Üyeye bir kez "Kulis artık App Store'da" penceresi (günlük pencere hakkı varsa, ekran boşken).
   3. "Ana ekrana ekle" yerleri (kurucu görevi, ipucu, Profilim kartı, Ayarlar satırı, eski butonlar) App Store'a götürür.
      Görev, uygulamada bir kez açılınca kendiliğinden tamamlanır (57-kurucu-gorev.js: isStandalone, IS_CAP dahil).
   4. Bildirim kartı: "Ana ekrana ekle, oradan aç" yerine "Bildirimler uygulamada anında gelir, indir".
   Sayaçlar (huni + analytics): apsBant, apsTanit, apsTik. */
const APS_BANT="kulis_aps_bant",APS_TANIT="kulis_aps_tanit";
const apsIphoneWeb=()=>{try{const u=navigator.userAgent||"";
  return appStoreAcik()&&isIOS()&&!playUygulamada()&&!/bot|crawl|spider|Lighthouse|Google-InspectionTool|HeadlessChrome/i.test(u)}catch(e){return false}};
function apsLink(yer){return "https://apps.apple.com/tr/app/id"+APPSTORE_ID+"?ct="+encodeURIComponent(yer||"web")}
function apsSay(olay){try{if(typeof msfSay==="function")msfSay(olay)}catch(e){}try{track("aps_"+olay)}catch(e){}}
function apsTiklandi(yer){
  apsSay("apsTik");
  try{if(window.fbq)fbq("trackCustom","AppStoreYonlendirme",{yer,kaynak:(typeof kaynakAl==="function"&&kaynakAl())||"dogrudan"})}catch(e){}
}
function apsGit(yer){apsTiklandi(yer);location.href=apsLink(yer)}

// 1) İnce bant
function apsBantAc(){
  if(document.querySelector(".ply-bant,.uyg-ac"))return;
  try{const t=+localStorage.getItem(APS_BANT)||0;if(Date.now()-t<3*864e5)return}catch(e){}
  const b=document.createElement("div");b.className="ply-bant aps-bant";b.setAttribute("role","region");b.setAttribute("aria-label","Kulis iPhone uygulaması");
  b.innerHTML=`<img src="icons/icon-192.png" width="34" height="34" alt=""><span class="ply-bant-y"><b>Kulis App Store'da</b><small>Ücretsiz, hesabınla aynen devam et</small></span><a class="ply-bant-btn" rel="noopener">İndir</a><button class="ply-bant-x" type="button" aria-label="Kapat">${typeof IC!=="undefined"&&IC.close?IC.close:"×"}</button>`;
  const a=b.querySelector(".ply-bant-btn");a.setAttribute("href",apsLink("bant"));a.addEventListener("click",()=>apsTiklandi("bant"));
  b.querySelector(".ply-bant-x").addEventListener("click",()=>{try{localStorage.setItem(APS_BANT,String(Date.now()))}catch(e){}b.remove()});
  document.body.appendChild(b);apsSay("apsBant");
}
function apsBaslat(){
  if(!apsIphoneWeb())return;
  try{if(/[?&](oobCode|apiKey|mode)=/.test(location.search))return;if(Date.now()-(+sessionStorage.getItem("kulis_gr")||0)<15*6e4)return}catch(e){}
  let n=0;const bekle=()=>{if(++n>600)return;const onb=document.getElementById("onb");
    const mesgul=(onb&&!onb.hidden)||document.getElementById("ckb")||document.getElementById("msfDuvar")||document.querySelector(".scrim.open,.uyg-ac,#remLoad:not([hidden])");
    if(mesgul){setTimeout(bekle,1000);return}apsBantAc()};
  setTimeout(bekle,2500);
}
try{if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>setTimeout(apsBaslat,400));else setTimeout(apsBaslat,400)}catch(e){}

// 2) Üyeye bir kez tanıtım penceresi
function apsTanitPenceresi(yer){
  try{localStorage.setItem(APS_TANIT,String(Date.now()));localStorage.setItem(APS_BANT,String(Date.now()))}catch(e){}
  document.querySelectorAll(".aps-bant").forEach(b=>b.remove());
  apsSay("apsTanit");
  openSheet(`<div class="bs-p ad-p">
    <img class="ad-ik" src="icons/icon-192.png" width="76" height="76" alt="">
    <span class="ad-etk">Yeni · iPhone</span>
    <h2>Kulis artık App Store'da</h2>
    <p class="muted">Aynı hesap, aynı sohbetler. Uygulamada mesaj bildirimleri anında gelir, Kulis tek dokunuşla açılır.</p>
    <ul class="bs-l"><li>Hesabın ve sohbetlerin olduğu gibi gelir</li><li>Bildirimler telefon kilitliyken bile gelir</li><li>Ücretsiz, Apple ile tek dokunuşla giriş</li></ul>
    <div class="bs-b"><a class="btn wide ad-indir" rel="noopener">App Store'dan indir</a><button class="btn line wide" id="adSonra" type="button">Sonra</button></div></div>`);
  const a=$(".ad-indir");a.setAttribute("href",apsLink(yer||"tanitim"));a.addEventListener("click",()=>{apsTiklandi(yer||"tanitim");setTimeout(closeSheet,400)});
  $("#adSonra").onclick=()=>closeSheet();
}
{let bitti=false,bas=Date.now();
  const t=setInterval(()=>{
    if(bitti||Date.now()-bas>10*6e4){clearInterval(t);return}
    if(!apsIphoneWeb()){bitti=true;return}
    if(!REMOTE||!state.me||!R.uid||Date.now()-bas<8000)return;
    try{if(localStorage.getItem(APS_TANIT)){bitti=true;return}}catch(e){bitti=true;return}
    if(/^\/beta/.test(location.pathname)&&!/[?&]appstore_dene=1/.test(location.search)){bitti=true;return}
    if(!popupHakki()||!(typeof ekranBos==="function"&&ekranBos()))return;
    bitti=true;popupKullan();apsTanitPenceresi("tanitim");
  },2000);
}

// 3) "Ana ekrana ekle" yerleri App Store'a
try{if(apsIphoneWeb()){
  if(typeof GOREV_LISTE!=="undefined"){const g=GOREV_LISTE.find(x=>x.k==="anaEkran");
    if(g){g.t="Kulis'i telefonuna indir";g.d="App Store'dan Kulis uygulamasını indir ve hesabınla bir kez gir. Görev kendiliğinden tamamlanır.";g.b="App Store'dan indir"}}
  if(typeof gorevYap==="function"){const eski=gorevYap;
    gorevYap=function(k,btn){if(k==="anaEkran"&&apsIphoneWeb()){track("gorev_anaEkran");apsGit("gorev");return}return eski(k,btn)}}
  installApp=function(){apsGit("ana_ekran")};
  if(typeof GIP!=="undefined"){const g=GIP.find(x=>x.k==="anaekran");if(g){g.t="📲 Kulis artık App Store'da";g.d="Uygulamayı indir, hesabınla gir. Bildirimler anında gelir."}}
  const yaz=()=>{
    const a=document.getElementById("pfAna");
    if(a&&!a.dataset.aps){a.dataset.aps=1;const b=a.querySelector("b"),s=a.querySelector("small");if(b)b.textContent="Kulis'i App Store'dan indir";if(s)s.textContent="Aynı hesapla gir, bildirimler anında gelir"}
    const i=document.getElementById("inst");
    if(i&&!i.dataset.aps){i.dataset.aps=1;const b=i.querySelector("b"),s=i.querySelector("small"),g=document.getElementById("instGo");if(b)b.textContent="Kulis App Store'da";if(s)s.textContent="Uygulamayı indir, aynı hesapla gir.";if(g)g.textContent="İndir"}
    const h=document.getElementById("hsAna");
    if(h&&!h.dataset.aps){h.dataset.aps=1;const b=h.querySelector("b"),s=h.querySelector("small");if(b)b.textContent="Uygulamayı indir";if(s)s.textContent="Kulis App Store'da, aynı hesapla gir"}
  };
  new MutationObserver(yaz).observe(document.documentElement,{childList:true,subtree:true});
}}catch(e){}

// 4) Bildirim kartı: iPhone web'de "ana ekrana ekle" yerine uygulama
try{if(apsIphoneWeb()&&typeof pushCard==="function"){const eskiKart=pushCard;
  pushCard=function(where){
    if(typeof pushState==="function"&&pushState()==="ios")return `<div class="push-card">${IC.spark}<span><b>Bildirim almak ister misin?</b>Kulis'in iPhone uygulamasında bildirimler anında gelir.</span><a class="btn" href="${apsLink("bildirim")}" rel="noopener" data-aps="bildirim">İndir</a></div>`;
    return eskiKart(where)};
  document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("[data-aps]");if(a)apsTiklandi(a.dataset.aps)},true);
}}catch(e){}

// 5) Duyuru bildirimi: metninde "App Store" geçen duyuruya dokununca indirme penceresi açılır (22 Aralık 2026)
//    iPhone tarayıcı → App Store, Android tarayıcı → Google Play, bilgisayar → iki mağaza. Uygulamanın içinde eskisi gibi metin görünür.
{const apsEskiGit=bildirimeGit;bildirimeGit=function(n){
  try{
    if(n&&n.type==="duyuru"&&/App Store/i.test(n.text||"")&&!Object.keys(n.go||{}).length&&appStoreAcik()&&!playUygulamada()){
      if(!n.read){n.read=true;if(REMOTE&&window.KDB&&KDB.markNotifsRead)KDB.markNotifsRead([n.id]).catch(()=>{})}
      if(n.did&&REMOTE&&window.KDB&&KDB.duyuruAcildi&&!n._say){n._say=1;KDB.duyuruAcildi(n.did,"bildirim")}
      closeSheet();popupKullan();
      setTimeout(()=>{if(apsIphoneWeb())apsTanitPenceresi("duyuru");else if(playWebAndroid())playTanitPenceresi("duyuru");else openSheet(uygHTML())},350);
      return;
    }
  }catch(e){}
  return apsEskiGit.apply(this,arguments)}}
